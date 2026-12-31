import type { AnalyzeJobRequest } from "@/lib/analyzeRequest";
import type { AIAnalysisResult } from "@/lib/config";
import { tryParseAnalysisResult } from "@/lib/analysisResult";

export interface CreateAnalysisJobResponse {
  jobId: string;
  runId: string;
  jobToken: string;
  expiresAt: number;
}

export type AnalysisJobStatusResponse =
  | { status: "queued" | "running" }
  | { status: "completed"; result: AIAnalysisResult }
  | { status: "failed"; code: string; message: string };

export class JobApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryAfterSeconds?: number;

  constructor(
    message: string,
    options: { status: number; code: string; retryAfterSeconds?: number; cause?: unknown }
  ) {
    super(message);
    this.name = "JobApiError";
    this.status = options.status;
    this.code = options.code;
    if (options.retryAfterSeconds !== undefined) {
      this.retryAfterSeconds = options.retryAfterSeconds;
    }
    if (options.cause !== undefined) {
      (this as Error & { cause?: unknown }).cause = options.cause;
    }
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

const GENERIC_ERROR_MESSAGE = "วิเคราะห์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
const NETWORK_ERROR_MESSAGE = "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง";
const ABORTED_MESSAGE = "ยกเลิกการเชื่อมต่อแล้ว";
const INVALID_RESPONSE_MESSAGE = "ได้รับคำตอบจากเซิร์ฟเวอร์ไม่ครบถ้วน กรุณาลองใหม่อีกครั้ง";
const INVALID_RESULT_MESSAGE = "ได้รับคำตอบจากเซิร์ฟเวอร์ไม่ครบถ้วน กรุณาลองใหม่อีกครั้ง";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function parseRetryAfter(value: string | null): number | undefined {
  if (value === null) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const seconds = Number(trimmed);
    return Number.isFinite(seconds) ? seconds : undefined;
  }
  const timestamp = Date.parse(trimmed);
  if (!Number.isFinite(timestamp)) return undefined;
  return Math.max(0, Math.ceil((timestamp - Date.now()) / 1000));
}

function isAbortLike(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  if (!error || typeof error !== "object") return false;
  return (error as { name?: unknown }).name === "AbortError";
}

function toNetworkError(error: unknown, signal?: AbortSignal): JobApiError {
  if (isAbortLike(error, signal)) {
    return new JobApiError(ABORTED_MESSAGE, { status: 0, code: "ABORTED", cause: error });
  }
  return new JobApiError(NETWORK_ERROR_MESSAGE, {
    status: 0,
    code: "NETWORK_ERROR",
    cause: error,
  });
}

async function fetchOrThrow(url: string, init: RequestInit, signal?: AbortSignal): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (error) {
    throw toNetworkError(error, signal);
  }
}

async function toHttpError(response: Response): Promise<JobApiError> {
  const data = await readJson(response);
  const record = isRecord(data) ? data : null;
  const code =
    record && typeof record.code === "string" && record.code.trim()
      ? record.code.trim()
      : `HTTP_${response.status}`;
  const message =
    record && typeof record.error === "string" && record.error.trim()
      ? record.error.trim()
      : GENERIC_ERROR_MESSAGE;
  return new JobApiError(message, {
    status: response.status,
    code,
    retryAfterSeconds: parseRetryAfter(response.headers.get("Retry-After")),
  });
}

function invalidResponse(): JobApiError {
  return new JobApiError(INVALID_RESPONSE_MESSAGE, { status: 502, code: "INVALID_RESPONSE" });
}

function invalidResult(): JobApiError {
  return new JobApiError(INVALID_RESULT_MESSAGE, { status: 502, code: "INVALID_RESULT" });
}

export async function createAnalysisJob(
  request: AnalyzeJobRequest,
  options?: { signal?: AbortSignal }
): Promise<CreateAnalysisJobResponse> {
  const signal = options?.signal;
  const response = await fetchOrThrow(
    "/api/analyze/jobs",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ request }),
      signal,
    },
    signal
  );

  if (!response.ok) {
    throw await toHttpError(response);
  }

  const data = await readJson(response);
  if (!isRecord(data)) throw invalidResponse();

  const { jobId, runId, jobToken, expiresAt } = data;
  if (
    typeof jobId !== "string" ||
    !jobId.trim() ||
    typeof runId !== "string" ||
    !runId.trim() ||
    typeof jobToken !== "string" ||
    !jobToken.trim() ||
    typeof expiresAt !== "number" ||
    !Number.isFinite(expiresAt)
  ) {
    throw invalidResponse();
  }

  return { jobId, runId, jobToken, expiresAt };
}

export async function getAnalysisJob(
  runId: string,
  jobToken: string,
  options?: { signal?: AbortSignal }
): Promise<AnalysisJobStatusResponse> {
  const signal = options?.signal;
  const response = await fetchOrThrow(
    `/api/analyze/jobs/${encodeURIComponent(runId)}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${jobToken}` },
      cache: "no-store",
      signal,
    },
    signal
  );

  if (!response.ok) {
    throw await toHttpError(response);
  }
  if (response.status === 204) {
    throw invalidResponse();
  }

  const data = await readJson(response);
  if (!isRecord(data)) throw invalidResponse();

  switch (data.status) {
    case "queued":
    case "running":
      return { status: data.status };
    case "completed": {
      const result = tryParseAnalysisResult(data.result);
      if (!result) throw invalidResult();
      return { status: "completed", result };
    }
    case "failed": {
      const code =
        typeof data.code === "string" && data.code.trim() ? data.code.trim() : "ANALYSIS_FAILED";
      const message =
        typeof data.message === "string" && data.message.trim()
          ? data.message.trim()
          : GENERIC_ERROR_MESSAGE;
      return { status: "failed", code, message };
    }
    default:
      throw invalidResponse();
  }
}

export async function deleteAnalysisJob(
  runId: string,
  jobToken: string,
  options?: { signal?: AbortSignal }
): Promise<void> {
  const signal = options?.signal;
  const response = await fetchOrThrow(
    `/api/analyze/jobs/${encodeURIComponent(runId)}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${jobToken}` },
      cache: "no-store",
      signal,
    },
    signal
  );

  if (response.ok || response.status === 404) return;
  throw await toHttpError(response);
}
