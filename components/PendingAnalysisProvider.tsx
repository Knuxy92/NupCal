"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { AnalyzeJobRequest } from "@/lib/analyzeRequest";
import { tryParseAnalysisResult } from "@/lib/analysisResult";
import type { AIAnalysisResult } from "@/lib/config";
import {
  JobApiError,
  createAnalysisJob,
  deleteAnalysisJob,
  getAnalysisJob,
} from "@/lib/jobClient";
import type { AnalysisJobStatusResponse } from "@/lib/jobClient";
import {
  MAX_ACTIVE_PENDING_ANALYSES,
  SAVE_FAILED_ERROR_CODE,
  SAVE_FAILED_ERROR_MESSAGE,
  deletePendingAnalysis,
  finalizePendingAnalysis,
  listPendingAnalyses,
  putPendingAnalysis,
  updatePendingAnalysis,
} from "@/lib/storage";
import type {
  Meal,
  PendingAnalysis,
  PendingAnalysisPatch,
} from "@/lib/storage";

export interface PendingAnalysisContextValue {
  drafts: PendingAnalysis[];
  isLoaded: boolean;
  mealsVersion: number;
  submitAnalysis: (request: AnalyzeJobRequest, mealType: "meal" | "snack") => Promise<Meal>;
  retryDraft: (id: string) => Promise<void>;
  cancelDraft: (id: string) => Promise<void>;
  dismissDraft: (id: string) => Promise<void>;
}

export class PendingAnalysisSubmitError extends Error {
  readonly draftId: string;
  readonly dismissDraft: boolean;
  readonly code: string;
  readonly status?: number;
  readonly retryAfterSeconds?: number;

  constructor(
    message: string,
    options: {
      draftId: string;
      dismissDraft: boolean;
      code: string;
      status?: number;
      retryAfterSeconds?: number;
    }
  ) {
    super(message);
    this.name = "PendingAnalysisSubmitError";
    this.draftId = options.draftId;
    this.dismissDraft = options.dismissDraft;
    this.code = options.code;
    if (options.status !== undefined) this.status = options.status;
    if (options.retryAfterSeconds !== undefined) {
      this.retryAfterSeconds = options.retryAfterSeconds;
    }
    Object.setPrototypeOf(this, PendingAnalysisSubmitError.prototype);
  }
}

const PendingAnalysisContext = createContext<PendingAnalysisContextValue | null>(null);

const GENERIC_FAILED_MESSAGE = "วิเคราะห์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
const INVALID_RESULT_MESSAGE = "ได้รับคำตอบจากเซิร์ฟเวอร์ไม่ครบถ้วน กรุณาลองใหม่อีกครั้ง";
const INTERRUPTED_MESSAGE = "การส่งงานไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
const EXPIRED_MESSAGE = "ตรวจสอบสถานะไม่ทันแล้ว";
const ACTIVE_LIMIT_MESSAGE = "มีงานระหว่างดำเนินการครบ 3 รายการ กรุณารอให้เสร็จก่อน";
const SAVE_FAILED_MESSAGE = SAVE_FAILED_ERROR_MESSAGE;
const SAVED_TOAST_MESSAGE = "บันทึกมื้ออาหารแล้ว";
const INITIAL_POLL_DELAY_MS = 1500;
const MAX_POLL_DELAY_MS = 5000;
const MAX_NETWORK_POLL_DELAY_MS = 15000;
const TOAST_DURATION_MS = 4000;

function isActiveStatus(status: PendingAnalysis["status"]): boolean {
  return status === "submitting" || status === "queued" || status === "running";
}

function createDraftId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "draft_" + Date.now() + "_" + Math.random().toString(36).slice(2, 10);
}

function applyPatchLocally(current: PendingAnalysis, patch: PendingAnalysisPatch): PendingAnalysis {
  const next: PendingAnalysis = {
    ...current,
    ...patch,
    updatedAt: patch.updatedAt ?? Date.now(),
  };
  if (patch.jobId === undefined && "jobId" in patch) delete next.jobId;
  if (patch.runId === undefined && "runId" in patch) delete next.runId;
  if (patch.jobToken === undefined && "jobToken" in patch) delete next.jobToken;
  if (patch.errorCode === undefined && "errorCode" in patch) delete next.errorCode;
  if (patch.errorMessage === undefined && "errorMessage" in patch) delete next.errorMessage;
  if (patch.expiresAt === undefined && "expiresAt" in patch) delete next.expiresAt;
  return next;
}

function errorSummary(error: unknown): string {
  if (error instanceof Error) return error.message || error.name;
  return "unknown error";
}

interface PendingWaiter {
  resolve: (meal: Meal) => void;
  reject: (error: PendingAnalysisSubmitError) => void;
}

export function PendingAnalysisProvider({ children }: { children: ReactNode }) {
  const [drafts, setDrafts] = useState<PendingAnalysis[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [mealsVersion, setMealsVersion] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const draftsRef = useRef<PendingAnalysis[]>([]);
  const mountedRef = useRef(false);
  const initializedRef = useRef(false);
  const initPromiseRef = useRef<Promise<void> | null>(null);
  const refreshingRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);
  const waitersRef = useRef<Map<string, PendingWaiter>>(new Map());

  const genRef = useRef<Map<string, number>>(new Map());
  const pollTimersRef = useRef<Map<string, number>>(new Map());
  const pollDelayRef = useRef<Map<string, number>>(new Map());
  const pollInFlightRef = useRef<Map<string, number>>(new Map());
  const pollControllersRef = useRef<Map<string, AbortController>>(new Map());
  const pollDraftRef = useRef<(id: string, gen: number) => Promise<void>>(async () => {});
  const initializeRef = useRef<(() => Promise<void>) | null>(null);
  const ensureInitializedRef = useRef<() => Promise<void>>(async () => {});
  const commitDrafts = useCallback((nextDrafts: PendingAnalysis[]) => {
    const sorted = [...nextDrafts].sort((a, b) => b.createdAt - a.createdAt);
    draftsRef.current = sorted;
    if (mountedRef.current) setDrafts(sorted);
  }, []);

  const upsertLocalDraft = useCallback(
    (updated: PendingAnalysis) => {
      commitDrafts([updated, ...draftsRef.current.filter((item) => item.id !== updated.id)]);
    },
    [commitDrafts]
  );

  const removeLocalDraft = useCallback(
    (id: string) => {
      commitDrafts(draftsRef.current.filter((item) => item.id !== id));
    },
    [commitDrafts]
  );

  const takeWaiter = useCallback((id: string): PendingWaiter | null => {
    const waiter = waitersRef.current.get(id) ?? null;
    if (waiter) waitersRef.current.delete(id);
    return waiter;
  }, []);

  const persistPatch = useCallback(
    async (id: string, patch: PendingAnalysisPatch): Promise<PendingAnalysis | null> => {
      const normalizedPatch: PendingAnalysisPatch = {
        ...patch,
        updatedAt: patch.updatedAt ?? Date.now(),
      };
      try {
        const updated = await updatePendingAnalysis(id, normalizedPatch);
        if (!updated) {
          removeLocalDraft(id);
          return null;
        }
        upsertLocalDraft(updated);
        return updated;
      } catch (error) {
        console.error("อัปเดตสถานะงานวิเคราะห์ไม่สำเร็จ:", errorSummary(error));
        const current = draftsRef.current.find((item) => item.id === id);
        if (!current) return null;
        const fallback = applyPatchLocally(current, normalizedPatch);
        upsertLocalDraft(fallback);
        return fallback;
      }
    },
    [removeLocalDraft, upsertLocalDraft]
  );

  const clearToastTimer = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const showToast = useCallback(
    (message: string) => {
      clearToastTimer();
      if (!mountedRef.current) return;
      setToast(message);
      toastTimerRef.current = window.setTimeout(() => {
        toastTimerRef.current = null;
        if (mountedRef.current) setToast(null);
      }, TOAST_DURATION_MS);
    },
    [clearToastTimer]
  );

  const clearPollTimer = useCallback((id: string) => {
    const timer = pollTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      pollTimersRef.current.delete(id);
    }
  }, []);

  const getGeneration = useCallback((id: string): number => {
    const existing = genRef.current.get(id);
    if (existing !== undefined) return existing;
    genRef.current.set(id, 1);
    return 1;
  }, []);

  const stopPolling = useCallback(
    (id: string) => {
      genRef.current.set(id, getGeneration(id) + 1);
      clearPollTimer(id);
      const controller = pollControllersRef.current.get(id);
      if (controller) {
        controller.abort();
        pollControllersRef.current.delete(id);
      }
      pollInFlightRef.current.delete(id);
      pollDelayRef.current.delete(id);
    },
    [clearPollTimer, getGeneration]
  );

  const schedulePoll = useCallback(
    (id: string, delay: number, gen: number) => {
      clearPollTimer(id);
      if (!mountedRef.current || genRef.current.get(id) !== gen) return;
      const timer = window.setTimeout(() => {
        if (pollTimersRef.current.get(id) === timer) pollTimersRef.current.delete(id);
        void pollDraftRef.current(id, gen);
      }, Math.max(0, delay));
      pollTimersRef.current.set(id, timer);
    },
    [clearPollTimer]
  );

  const scheduleNextStatusPoll = useCallback(
    (id: string, gen: number) => {
      if (!mountedRef.current || genRef.current.get(id) !== gen) return;
      const previous = pollDelayRef.current.get(id) ?? INITIAL_POLL_DELAY_MS;
      const next = previous < 3000 ? 3000 : MAX_POLL_DELAY_MS;
      pollDelayRef.current.set(id, next);
      schedulePoll(id, next, gen);
    },
    [schedulePoll]
  );

  const scheduleNextNetworkPoll = useCallback(
    (id: string, gen: number) => {
      if (!mountedRef.current || genRef.current.get(id) !== gen) return;
      const previous = pollDelayRef.current.get(id) ?? INITIAL_POLL_DELAY_MS;
      const next = Math.min(Math.max(previous * 2, 3000), MAX_NETWORK_POLL_DELAY_MS);
      pollDelayRef.current.set(id, next);
      schedulePoll(id, next, gen);
    },
    [schedulePoll]
  );
  const markDraftFailed = useCallback(
    async (id: string, code: string, message: string) => {
      stopPolling(id);
      const safeCode = code || "ANALYSIS_FAILED";
      const safeMessage = message?.trim() || GENERIC_FAILED_MESSAGE;
      await persistPatch(id, {
        status: "failed",
        errorCode: safeCode,
        errorMessage: safeMessage,
      });
      const waiter = takeWaiter(id);
      if (waiter) {
        waiter.reject(
          new PendingAnalysisSubmitError(safeMessage, {
            draftId: id,
            dismissDraft: true,
            code: safeCode,
          })
        );
      }
    },
    [persistPatch, stopPolling, takeWaiter]
  );

  const markDraftExpired = useCallback(
    async (id: string, code: string) => {
      stopPolling(id);
      const safeCode = code || "EXPIRED";
      await persistPatch(id, {
        status: "expired",
        errorCode: safeCode,
        errorMessage: EXPIRED_MESSAGE,
      });
      const waiter = takeWaiter(id);
      if (waiter) {
        waiter.reject(
          new PendingAnalysisSubmitError(EXPIRED_MESSAGE, {
            draftId: id,
            dismissDraft: true,
            code: safeCode,
          })
        );
      }
    },
    [persistPatch, stopPolling, takeWaiter]
  );

  const cleanupDeletedJob = useCallback((runId?: string, jobToken?: string) => {
    if (!runId || !jobToken) return;
    void deleteAnalysisJob(runId, jobToken).catch((error) => {
      console.warn("ลบงานวิเคราะห์หลังบันทึกไม่สำเร็จ:", errorSummary(error));
    });
  }, []);

  const finalizeCompletedDraft = useCallback(
    async (id: string, rawResult: AIAnalysisResult) => {
      stopPolling(id);
      const draft = draftsRef.current.find((item) => item.id === id);
      if (!draft) return;
      const result = tryParseAnalysisResult(rawResult);
      if (!result) {
        await markDraftFailed(id, "INVALID_RESULT", INVALID_RESULT_MESSAGE);
        return;
      }
      let meal: Meal | null = null;
      try {
        meal = await finalizePendingAnalysis(id, result, draft.request, draft.mealType);
      } catch (error) {
        console.error("บันทึกมื้ออาหารจากงานวิเคราะห์ไม่สำเร็จ:", errorSummary(error));
        await persistPatch(id, {
          status: "failed",
          errorCode: SAVE_FAILED_ERROR_CODE,
          errorMessage: SAVE_FAILED_MESSAGE,
        });
        const waiter = takeWaiter(id);
        if (waiter) {
          waiter.reject(
            new PendingAnalysisSubmitError(SAVE_FAILED_MESSAGE, {
              draftId: id,
              dismissDraft: false,
              code: SAVE_FAILED_ERROR_CODE,
            })
          );
        }
        return;
      }
      removeLocalDraft(id);
      if (meal) {
        if (mountedRef.current) setMealsVersion((value) => value + 1);
        showToast(SAVED_TOAST_MESSAGE);
        const waiter = takeWaiter(id);
        waiter?.resolve(meal);
      } else {
        if (mountedRef.current) setMealsVersion((value) => value + 1);
        const waiter = takeWaiter(id);
        waiter?.reject(
          new PendingAnalysisSubmitError("มื้อนี้ถูกบันทึกแล้ว", {
            draftId: id,
            dismissDraft: true,
            code: "ALREADY_FINALIZED",
          })
        );
      }
      cleanupDeletedJob(draft.runId, draft.jobToken);
    },
    [cleanupDeletedJob, markDraftFailed, persistPatch, removeLocalDraft, showToast, stopPolling, takeWaiter]
  );
  const pollDraft = useCallback(
    async (id: string, gen: number) => {
      if (!mountedRef.current || genRef.current.get(id) !== gen) return;
      if (pollInFlightRef.current.get(id) === gen) return;
      const draft = draftsRef.current.find((item) => item.id === id);
      if (!draft || !isActiveStatus(draft.status) || !draft.runId || !draft.jobToken) return;
      if (draft.expiresAt !== undefined && draft.expiresAt <= Date.now()) {
        await markDraftExpired(id, "EXPIRED");
        return;
      }

      pollInFlightRef.current.set(id, gen);
      const controller = new AbortController();
      pollControllersRef.current.set(id, controller);
      let response: AnalysisJobStatusResponse;
      try {
        response = await getAnalysisJob(draft.runId, draft.jobToken, {
          signal: controller.signal,
        });
      } catch (error) {
        if (pollControllersRef.current.get(id) === controller) {
          pollControllersRef.current.delete(id);
        }
        if (pollInFlightRef.current.get(id) === gen) pollInFlightRef.current.delete(id);
        if (!mountedRef.current || genRef.current.get(id) !== gen) return;
        if (controller.signal.aborted) return;
        if (error instanceof JobApiError) {
          if (
            error.status === 401 ||
            error.status === 403 ||
            error.status === 404 ||
            error.status === 410
          ) {
            await markDraftExpired(id, error.code || "EXPIRED");
            return;
          }
          if (error.status === 429) {
            const retryMs = error.retryAfterSeconds
              ? Math.max(1000, Math.ceil(error.retryAfterSeconds * 1000))
              : MAX_POLL_DELAY_MS;
            const delay = Math.min(retryMs, 60000);
            if (genRef.current.get(id) === gen) schedulePoll(id, delay, gen);
            return;
          }
          if (error.status >= 400 && error.status < 500) {
            await markDraftFailed(
              id,
              error.code || "ANALYSIS_FAILED",
              error.message || GENERIC_FAILED_MESSAGE
            );
            return;
          }
        }
        scheduleNextNetworkPoll(id, gen);
        return;
      }

      if (pollControllersRef.current.get(id) === controller) {
        pollControllersRef.current.delete(id);
      }
      if (pollInFlightRef.current.get(id) === gen) pollInFlightRef.current.delete(id);
      if (!mountedRef.current || genRef.current.get(id) !== gen) return;

      if (response.status === "completed") {
        await finalizeCompletedDraft(id, response.result);
        return;
      }
      if (response.status === "failed") {
        await markDraftFailed(id, response.code, response.message);
        return;
      }

      const latest = draftsRef.current.find((item) => item.id === id);
      if (!latest || !isActiveStatus(latest.status)) return;
      const shouldPersist =
        latest.status !== response.status &&
        !(latest.status === "running" && response.status === "queued");
      if (shouldPersist) {
        const updated = await persistPatch(id, { status: response.status });
        if (!updated) return;
        if (genRef.current.get(id) !== gen) return;
      }
      scheduleNextStatusPoll(id, gen);
    },
    [
      finalizeCompletedDraft,
      markDraftExpired,
      markDraftFailed,
      persistPatch,
      scheduleNextNetworkPoll,
      scheduleNextStatusPoll,
      schedulePoll,
    ]
  );

  useEffect(() => {
    pollDraftRef.current = pollDraft;
  }, [pollDraft]);

  const postJobAndMarkQueued = useCallback(
    async (
      draft: PendingAnalysis
    ): Promise<{ ok: true } | { ok: false; error: PendingAnalysisSubmitError }> => {
      let job;
      try {
        job = await createAnalysisJob(draft.request);
      } catch (error) {
        const current = draftsRef.current.find((item) => item.id === draft.id);
        if (!current) {
          return {
            ok: false,
            error: new PendingAnalysisSubmitError("ยกเลิกงานแล้ว", {
              draftId: draft.id,
              dismissDraft: true,
              code: "CANCELLED",
            }),
          };
        }
        if (error instanceof JobApiError) {
          const definite =
            (error.status >= 400 && error.status < 500) || error.status === 503;
          if (definite) {
            const code = error.code || "SUBMIT_FAILED";
            const message = error.message || GENERIC_FAILED_MESSAGE;
            await persistPatch(draft.id, {
              status: "failed",
              errorCode: code,
              errorMessage: message,
            });
            return {
              ok: false,
              error: new PendingAnalysisSubmitError(message, {
                draftId: draft.id,
                dismissDraft: true,
                code,
                status: error.status,
                retryAfterSeconds: error.retryAfterSeconds,
              }),
            };
          }
        }
        await persistPatch(draft.id, {
          status: "failed",
          errorCode: "SUBMIT_INTERRUPTED",
          errorMessage: INTERRUPTED_MESSAGE,
        });
        const status = error instanceof JobApiError ? error.status : undefined;
        return {
          ok: false,
          error: new PendingAnalysisSubmitError(INTERRUPTED_MESSAGE, {
            draftId: draft.id,
            dismissDraft: false,
            code: "SUBMIT_INTERRUPTED",
            status,
          }),
        };
      }

      const latest = draftsRef.current.find((item) => item.id === draft.id);
      if (!latest) {
        cleanupDeletedJob(job.runId, job.jobToken);
        return {
          ok: false,
          error: new PendingAnalysisSubmitError("ยกเลิกงานแล้ว", {
            draftId: draft.id,
            dismissDraft: true,
            code: "CANCELLED",
          }),
        };
      }

      const updated = await persistPatch(draft.id, {
        status: "queued",
        jobId: job.jobId,
        runId: job.runId,
        jobToken: job.jobToken,
        expiresAt: job.expiresAt,
        errorCode: undefined,
        errorMessage: undefined,
      });
      if (!updated) {
        cleanupDeletedJob(job.runId, job.jobToken);
        return {
          ok: false,
          error: new PendingAnalysisSubmitError("ยกเลิกงานแล้ว", {
            draftId: draft.id,
            dismissDraft: true,
            code: "CANCELLED",
          }),
        };
      }

      const gen = getGeneration(draft.id);
      pollDelayRef.current.set(draft.id, INITIAL_POLL_DELAY_MS);
      schedulePoll(draft.id, INITIAL_POLL_DELAY_MS, gen);
      return { ok: true };
    },
    [cleanupDeletedJob, getGeneration, persistPatch, schedulePoll]
  );

  const submitAnalysis = useCallback(
    async (request: AnalyzeJobRequest, mealType: "meal" | "snack"): Promise<Meal> => {
      await ensureInitializedRef.current();
      const activeCount = draftsRef.current.filter((item) => isActiveStatus(item.status)).length;
      if (activeCount >= MAX_ACTIVE_PENDING_ANALYSES) {
        throw new Error(ACTIVE_LIMIT_MESSAGE);
      }
      const now = Date.now();
      const draft: PendingAnalysis = {
        id: createDraftId(),
        mode: request.mode,
        mealType,
        request,
        status: "submitting",
        createdAt: now,
        updatedAt: now,
      };
      try {
        await putPendingAnalysis(draft);
      } catch (error) {
        console.error("บันทึกงานวิเคราะห์ไม่สำเร็จ:", errorSummary(error));
        throw new Error("บันทึกงานวิเคราะห์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      }
      upsertLocalDraft(draft);
      const outcome = await postJobAndMarkQueued(draft);
      if (!outcome.ok) throw outcome.error;
      return new Promise<Meal>((resolve, reject) => {
        waitersRef.current.set(draft.id, { resolve, reject });
      });
    },
    [postJobAndMarkQueued, upsertLocalDraft]
  );

  const retryDraft = useCallback(
    async (id: string): Promise<void> => {
      await ensureInitializedRef.current();
      const draft = draftsRef.current.find((item) => item.id === id);
      if (!draft || isActiveStatus(draft.status)) return;
      const activeCount = draftsRef.current.filter((item) => isActiveStatus(item.status)).length;
      if (activeCount >= MAX_ACTIVE_PENDING_ANALYSES) {
        await persistPatch(id, { errorMessage: ACTIVE_LIMIT_MESSAGE });
        return;
      }
      stopPolling(id);
      const reset = await persistPatch(id, {
        status: "submitting",
        jobId: undefined,
        runId: undefined,
        jobToken: undefined,
        errorCode: undefined,
        errorMessage: undefined,
        expiresAt: undefined,
        updatedAt: Date.now(),
      });
      if (!reset) return;
      const outcome = await postJobAndMarkQueued(reset);
      if (!outcome.ok) {
        console.warn("เริ่มงานวิเคราะห์ใหม่ไม่สำเร็จ:", outcome.error.code);
      }
    },
    [persistPatch, postJobAndMarkQueued, stopPolling]
  );

  const cancelDraft = useCallback(
    async (id: string): Promise<void> => {
      const draft = draftsRef.current.find((item) => item.id === id);
      if (!draft) return;
      stopPolling(id);
      if (draft.runId && draft.jobToken) {
        try {
          await deleteAnalysisJob(draft.runId, draft.jobToken);
        } catch (error) {
          console.warn("ลบงานวิเคราะห์บนเซิร์ฟเวอร์ไม่สำเร็จ:", errorSummary(error));
        }
      }
      try {
        await deletePendingAnalysis(id);
      } catch (error) {
        console.error("ลบรายการวิเคราะห์ไม่สำเร็จ:", errorSummary(error));
      }
      removeLocalDraft(id);
      const waiter = takeWaiter(id);
      if (waiter) {
        waiter.reject(
          new PendingAnalysisSubmitError("ยกเลิกงานแล้ว", {
            draftId: id,
            dismissDraft: true,
            code: "CANCELLED",
          })
        );
      }
    },
    [removeLocalDraft, stopPolling, takeWaiter]
  );

  const dismissDraft = useCallback(
    async (id: string): Promise<void> => {
      stopPolling(id);
      try {
        await deletePendingAnalysis(id);
      } catch (error) {
        console.error("ล้างรายการวิเคราะห์ไม่สำเร็จ:", errorSummary(error));
      }
      removeLocalDraft(id);
      const waiter = takeWaiter(id);
      if (waiter) {
        waiter.reject(
          new PendingAnalysisSubmitError("ปิดรายการแล้ว", {
            draftId: id,
            dismissDraft: true,
            code: "DISMISSED",
          })
        );
      }
    },
    [removeLocalDraft, stopPolling, takeWaiter]
  );

  const initialize = useCallback(async (): Promise<void> => {
    if (initializedRef.current) return;
    try {
      const stored = await listPendingAnalyses();
      const now = Date.now();
      const reconciled: PendingAnalysis[] = [];
      for (const draft of stored) {
        let next = draft;
        if (draft.status === "submitting") {
          const patch: PendingAnalysisPatch = {
            status: "failed",
            errorCode: "SUBMIT_INTERRUPTED",
            errorMessage: INTERRUPTED_MESSAGE,
            updatedAt: now,
          };
          try {
            next = (await updatePendingAnalysis(draft.id, patch)) ?? applyPatchLocally(draft, patch);
          } catch (error) {
            console.warn("อัปเดตงานที่ส่งไม่สำเร็จ:", errorSummary(error));
            next = applyPatchLocally(draft, patch);
          }
        } else if (
          isActiveStatus(draft.status) &&
          draft.expiresAt !== undefined &&
          draft.expiresAt <= now
        ) {
          const patch: PendingAnalysisPatch = {
            status: "expired",
            errorCode: "EXPIRED",
            errorMessage: EXPIRED_MESSAGE,
            updatedAt: now,
          };
          try {
            next = (await updatePendingAnalysis(draft.id, patch)) ?? applyPatchLocally(draft, patch);
          } catch (error) {
            console.warn("อัปเดตงานที่หมดอายุไม่สำเร็จ:", errorSummary(error));
            next = applyPatchLocally(draft, patch);
          }
        }
        reconciled.push(next);
      }
      initializedRef.current = true;
      commitDrafts(reconciled);
      if (mountedRef.current) setIsLoaded(true);
    } catch (error) {
      console.error("โหลดรายการวิเคราะห์ไม่สำเร็จ:", errorSummary(error));
      initializedRef.current = true;
      if (mountedRef.current) setIsLoaded(true);
    }
  }, [commitDrafts]);

  const ensureInitialized = useCallback(async (): Promise<void> => {
    if (initializedRef.current) return;
    if (!initPromiseRef.current) {
      const initializer = initializeRef.current;
      initPromiseRef.current = initializer ? initializer() : Promise.resolve();
    }
    await initPromiseRef.current;
  }, []);

  const resumeActivePolls = useCallback(() => {
    if (!mountedRef.current) return;
    for (const draft of draftsRef.current) {
      if (!isActiveStatus(draft.status) || !draft.runId || !draft.jobToken) continue;
      if (pollTimersRef.current.has(draft.id) || pollInFlightRef.current.has(draft.id)) continue;
      const gen = getGeneration(draft.id);
      pollDelayRef.current.set(draft.id, INITIAL_POLL_DELAY_MS);
      void pollDraftRef.current(draft.id, gen);
    }
  }, [getGeneration]);

  const refreshDrafts = useCallback(async () => {
    if (!mountedRef.current || refreshingRef.current) return;
    if (initPromiseRef.current) await initPromiseRef.current;
    if (!mountedRef.current || refreshingRef.current) return;
    refreshingRef.current = true;
    try {
      const stored = await listPendingAnalyses();
      if (!mountedRef.current) return;
      const previous = draftsRef.current;
      const localMap = new Map(previous.map((item) => [item.id, item]));
      const merged = stored.map((item) => {
        const local = localMap.get(item.id);
        return local && local.updatedAt > item.updatedAt ? local : item;
      });
      const storedIds = new Set(stored.map((item) => item.id));
      const removed = previous.filter((item) => !storedIds.has(item.id));
      for (const item of removed) {
        stopPolling(item.id);
        const waiter = takeWaiter(item.id);
        if (waiter) {
          waiter.reject(
            new PendingAnalysisSubmitError("รายการนี้ถูกดำเนินการในแท็บอื่นแล้ว", {
              draftId: item.id,
              dismissDraft: true,
              code: "REMOVED_REMOTE",
            })
          );
        }
      }
      commitDrafts(merged);
      if (removed.some((item) => isActiveStatus(item.status)) && mountedRef.current) {
        setMealsVersion((value) => value + 1);
      }
      for (const item of merged) {
        if (!isActiveStatus(item.status) || !item.runId || !item.jobToken) continue;
        if (pollInFlightRef.current.has(item.id)) continue;
        clearPollTimer(item.id);
        const gen = getGeneration(item.id);
        pollDelayRef.current.set(item.id, INITIAL_POLL_DELAY_MS);
        void pollDraftRef.current(item.id, gen);
      }
    } catch (error) {
      console.warn("ตรวจสอบรายการวิเคราะห์ล่าสุดไม่สำเร็จ:", errorSummary(error));
    } finally {
      refreshingRef.current = false;
    }
  }, [clearPollTimer, commitDrafts, getGeneration, stopPolling, takeWaiter]);

  useEffect(() => {
    ensureInitializedRef.current = ensureInitialized;
    initializeRef.current = initialize;
  }, [ensureInitialized, initialize]);

  useEffect(() => {
    mountedRef.current = true;
    if (!initPromiseRef.current) {
      initPromiseRef.current = initialize();
    }
    void initPromiseRef.current.then(() => {
      if (!mountedRef.current) return;
      if (initializedRef.current) {
        setDrafts(draftsRef.current);
        setIsLoaded(true);
      }
      resumeActivePolls();
    });
    const handleVisibility = () => {
      if (document.visibilityState === "visible") void refreshDrafts();
    };
    const handleFocus = () => {
      void refreshDrafts();
    };
    const handleOnline = () => {
      void refreshDrafts();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("online", handleOnline);
    return () => {
      mountedRef.current = false;
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("online", handleOnline);
      for (const timer of pollTimersRef.current.values()) window.clearTimeout(timer);
      pollTimersRef.current.clear();
      for (const controller of pollControllersRef.current.values()) controller.abort();
      pollControllersRef.current.clear();
      pollInFlightRef.current.clear();
      pollDelayRef.current.clear();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
    };
  }, [initialize, refreshDrafts, resumeActivePolls]);

  const value = useMemo<PendingAnalysisContextValue>(
    () => ({ drafts, isLoaded, mealsVersion, submitAnalysis, retryDraft, cancelDraft, dismissDraft }),
    [cancelDraft, dismissDraft, drafts, isLoaded, mealsVersion, retryDraft, submitAnalysis]
  );

  return (
    <PendingAnalysisContext.Provider value={value}>
      {children}
      {toast ? (
        <div className="pending-toast" role="status" aria-live="polite" aria-atomic="true">
          <span className="pending-toast-check" aria-hidden="true">✓</span>
          <span>{toast}</span>
        </div>
      ) : null}
    </PendingAnalysisContext.Provider>
  );
}

export function usePendingAnalyses(): PendingAnalysisContextValue {
  const context = useContext(PendingAnalysisContext);
  if (!context) {
    throw new Error("usePendingAnalyses must be used within PendingAnalysisProvider");
  }
  return context;
}

export default PendingAnalysisProvider;
