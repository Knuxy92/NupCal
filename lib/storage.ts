/**
 * storage.ts — จัดการ IndexedDB สำหรับเก็บข้อมูลมื้ออาหาร
 *
 * ฟีเจอร์:
 * - เก็บรูปภาพ (blob) + metadata
 * - ลบอัตโนมัติเมื่อเกินจำนวนวันที่กำหนด (จาก config)
 * - CRUD operations ครบ
 * - pending analysis drafts (v2) + atomic finalize
 */

import { STORAGE_CONFIG, type AIAnalysisResult, type MealItem } from "@/lib/config";
import type { AnalyzeJobRequest } from "@/lib/analyzeRequest";

const DB_NAME = "nupcal-db";
const DB_VERSION = 2;
const STORE_NAME = "meals";
const PENDING_STORE_NAME = "pendingAnalyses";

// โครงสร้างข้อมูลมื้ออาหาร
export interface Meal {
  id: string;
  imageData: string; // base64 ของรูปที่บีบอัดแล้ว (รูปแรก)
  imageDatas?: string[]; // base64 ของทุกรูปตามลำดับ (index 0 = รูปแรก)
  createdAt: number; // timestamp
  calories?: number; // แคลอรี่
  type?: "meal" | "snack"; // ประเภทอาหาร (มื้อหลัก/ขนม)
  protein?: number; // โปรตีน (กรัม)
  carbs?: number; // คาร์บ (กรัม)
  fat?: number; // ไขมัน (กรัม)
  description?: string; // ชื่อ/คำอธิบายอาหาร
  artId?: string; // id ของภาพวาด SVG จาก lib/art
  items?: MealItem[]; // รายการอาหารที่วิเคราะห์ได้
}

export type PendingAnalysisStatus =
  | "submitting"
  | "queued"
  | "running"
  | "failed"
  | "expired";

export interface PendingAnalysis {
  id: string;
  jobId?: string;
  runId?: string;
  jobToken?: string;
  mode: AnalyzeJobRequest["mode"];
  mealType: "meal" | "snack";
  request: AnalyzeJobRequest;
  status: PendingAnalysisStatus;
  errorCode?: string;
  errorMessage?: string;
  createdAt: number;
  updatedAt: number;
  expiresAt?: number;
}

export const MAX_ACTIVE_PENDING_ANALYSES = 3;

export const SAVE_FAILED_ERROR_CODE = "SAVE_FAILED";
export const SAVE_FAILED_ERROR_MESSAGE = "บันทึกมื้ออาหารไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";

interface ErrorWithCause extends Error {
  cause?: unknown;
}

function describeError(error: unknown): string {
  if (typeof DOMException !== "undefined" && error instanceof DOMException) {
    return error.message ? `${error.name}: ${error.message}` : error.name;
  }
  if (error instanceof Error) {
    return error.message ? `${error.name}: ${error.message}` : error.name;
  }
  if (error === undefined || error === null) return "unknown error";
  return String(error);
}

function idbError(context: string, cause?: unknown): Error {
  const message = cause === undefined ? context : `${context}: ${describeError(cause)}`;
  const error = new Error(message) as ErrorWithCause;
  if (cause !== undefined) error.cause = cause;
  return error;
}

function isAnalyzeMode(value: unknown): value is AnalyzeJobRequest["mode"] {
  return value === "food" || value === "label" || value === "text";
}

function isPendingStatus(value: unknown): value is PendingAnalysisStatus {
  return (
    value === "submitting" ||
    value === "queued" ||
    value === "running" ||
    value === "failed" ||
    value === "expired"
  );
}

function isMealType(value: unknown): value is "meal" | "snack" {
  return value === "meal" || value === "snack";
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function assertPendingId(id: string, operation: string): void {
  if (typeof id !== "string" || id.length === 0) {
    throw new Error(`Invalid pending analysis id for ${operation}: expected a non-empty string`);
  }
}

function readOptionalString(value: unknown, field: string): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string") {
    throw new Error(`Invalid pending analysis draft: "${field}" must be a string`);
  }
  return value;
}

function normalizePendingRequest(raw: unknown): AnalyzeJobRequest {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error("Invalid pending analysis request: expected an object");
  }
  const request = raw as Record<string, unknown>;
  const mode = request.mode;
  if (mode === "food" || mode === "label") {
    if (!Array.isArray(request.images) || !request.images.every((image): image is string => typeof image === "string")) {
      throw new Error(`Invalid pending analysis request: "${mode}" mode requires an images string array`);
    }
    const images = [...request.images];
    const description = readOptionalString(request.description, "request.description");
    return description === undefined
      ? { mode, images }
      : { mode, images, description };
  }
  if (mode === "text") {
    if (!Array.isArray(request.items)) {
      throw new Error('Invalid pending analysis request: "text" mode requires an items array');
    }
    const items: { name: string; amount?: string }[] = [];
    for (const rawItem of request.items) {
      if (typeof rawItem !== "object" || rawItem === null || Array.isArray(rawItem)) {
        throw new Error("Invalid pending analysis request: text item must be an object");
      }
      const item = rawItem as Record<string, unknown>;
      if (typeof item.name !== "string") {
        throw new Error("Invalid pending analysis request: text item name must be a string");
      }
      const normalizedItem: { name: string; amount?: string } = { name: item.name };
      if (item.amount !== undefined) {
        if (typeof item.amount !== "string") {
          throw new Error("Invalid pending analysis request: text item amount must be a string");
        }
        normalizedItem.amount = item.amount;
      }
      items.push(normalizedItem);
    }
    const details = readOptionalString(request.details, "request.details");
    return details === undefined
      ? { mode: "text", items }
      : { mode: "text", items, details };
  }
  throw new Error("Invalid pending analysis request: unknown mode");
}

function normalizePendingAnalysisDraft(draft: PendingAnalysis): PendingAnalysis {
  if (typeof draft !== "object" || draft === null || Array.isArray(draft)) {
    throw new Error("Invalid pending analysis draft: expected an object");
  }
  if (typeof draft.id !== "string" || draft.id.length === 0) {
    throw new Error("Invalid pending analysis draft: id must be a non-empty string");
  }
  if (!isAnalyzeMode(draft.mode)) {
    throw new Error("Invalid pending analysis draft: unknown mode");
  }
  if (!isMealType(draft.mealType)) {
    throw new Error("Invalid pending analysis draft: mealType must be meal or snack");
  }
  if (!isPendingStatus(draft.status)) {
    throw new Error("Invalid pending analysis draft: unknown status");
  }
  if (!isFiniteNumber(draft.createdAt)) {
    throw new Error("Invalid pending analysis draft: createdAt must be a finite number");
  }
  if (!isFiniteNumber(draft.updatedAt)) {
    throw new Error("Invalid pending analysis draft: updatedAt must be a finite number");
  }
  const request = normalizePendingRequest(draft.request);
  if (request.mode !== draft.mode) {
    throw new Error(`Invalid pending analysis draft: mode "${draft.mode}" does not match request mode "${request.mode}"`);
  }
  const normalized: PendingAnalysis = {
    id: draft.id,
    mode: request.mode,
    mealType: draft.mealType,
    request,
    status: draft.status,
    createdAt: draft.createdAt,
    updatedAt: draft.updatedAt,
  };
  const jobId = readOptionalString(draft.jobId, "jobId");
  if (jobId !== undefined) normalized.jobId = jobId;
  const runId = readOptionalString(draft.runId, "runId");
  if (runId !== undefined) normalized.runId = runId;
  const jobToken = readOptionalString(draft.jobToken, "jobToken");
  if (jobToken !== undefined) normalized.jobToken = jobToken;
  const errorCode = readOptionalString(draft.errorCode, "errorCode");
  if (errorCode !== undefined) normalized.errorCode = errorCode;
  const errorMessage = readOptionalString(draft.errorMessage, "errorMessage");
  if (errorMessage !== undefined) normalized.errorMessage = errorMessage;
  if (draft.expiresAt !== undefined) {
    if (!isFiniteNumber(draft.expiresAt)) {
      throw new Error("Invalid pending analysis draft: expiresAt must be a finite number");
    }
    normalized.expiresAt = draft.expiresAt;
  }
  return normalized;
}

export type PendingAnalysisPatch = Partial<
  Pick<
    PendingAnalysis,
    | "jobId"
    | "runId"
    | "jobToken"
    | "status"
    | "errorCode"
    | "errorMessage"
    | "updatedAt"
    | "expiresAt"
  >
>;

function txError(tx: IDBTransaction, fallback: string): Error {
  return idbError(fallback, tx.error ?? undefined);
}

/** คืน draft ทั้งหมด เรียงใหม่ → เก่า */
export async function listPendingAnalyses(): Promise<PendingAnalysis[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PENDING_STORE_NAME, "readonly");
    const request = tx.objectStore(PENDING_STORE_NAME).getAll();
    request.onsuccess = () => {
      try {
        const drafts = (request.result as PendingAnalysis[])
          .map((draft) => normalizePendingAnalysisDraft(draft))
          .sort((a, b) => b.createdAt - a.createdAt);
        resolve(drafts);
      } catch (error) {
        reject(error);
      }
    };
    request.onerror = () => reject(idbError("อ่าน pending analyses ไม่สำเร็จ", request.error));
    tx.oncomplete = () => db.close();
    tx.onerror = () => db.close();
    tx.onabort = () => db.close();
  });
}

/** อ่าน draft ตาม id */
export async function getPendingAnalysis(id: string): Promise<PendingAnalysis | null> {
  assertPendingId(id, "getPendingAnalysis");
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PENDING_STORE_NAME, "readonly");
    const request = tx.objectStore(PENDING_STORE_NAME).get(id);
    request.onsuccess = () => {
      try {
        resolve(request.result ? normalizePendingAnalysisDraft(request.result as PendingAnalysis) : null);
      } catch (error) {
        reject(error);
      }
    };
    request.onerror = () => reject(idbError("อ่าน pending analysis ไม่สำเร็จ", request.error));
    tx.oncomplete = () => db.close();
    tx.onerror = () => db.close();
    tx.onabort = () => db.close();
  });
}

/** เพิ่มหรือเขียนทับ draft */
export async function putPendingAnalysis(draft: PendingAnalysis): Promise<PendingAnalysis> {
  const normalized = normalizePendingAnalysisDraft(draft);
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PENDING_STORE_NAME, "readwrite");
    tx.objectStore(PENDING_STORE_NAME).put(normalized);
    tx.oncomplete = () => {
      db.close();
      resolve(normalized);
    };
    tx.onerror = () => {
      db.close();
      reject(txError(tx, "บันทึก pending analysis ไม่สำเร็จ"));
    };
    tx.onabort = () => {
      db.close();
      reject(txError(tx, "บันทึก pending analysis ไม่สำเร็จ"));
    };
  });
}

/** อัปเดตเฉพาะ field ที่กำหนด; ถ้าไม่มี draft คืน null */
export async function updatePendingAnalysis(
  id: string,
  patch: PendingAnalysisPatch
): Promise<PendingAnalysis | null> {
  assertPendingId(id, "updatePendingAnalysis");
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PENDING_STORE_NAME, "readwrite");
    const store = tx.objectStore(PENDING_STORE_NAME);
    const request = store.get(id);
    let updated: PendingAnalysis | null = null;

    request.onerror = () => reject(idbError("อ่าน pending analysis ไม่สำเร็จ", request.error));
    request.onsuccess = () => {
      if (!request.result) return;
      try {
        const current = normalizePendingAnalysisDraft(request.result as PendingAnalysis);
        const merged: PendingAnalysis = {
          ...current,
          ...patch,
          id: current.id,
          createdAt: current.createdAt,
          updatedAt: patch.updatedAt ?? Date.now(),
        };
        updated = normalizePendingAnalysisDraft(merged);
        store.put(updated);
      } catch (error) {
        try {
          tx.abort();
        } catch {
          // transaction already finished
        }
        reject(error);
      }
    };

    tx.oncomplete = () => {
      db.close();
      resolve(updated);
    };
    tx.onerror = () => {
      db.close();
      reject(txError(tx, "อัปเดต pending analysis ไม่สำเร็จ"));
    };
    tx.onabort = () => {
      db.close();
      reject(txError(tx, "อัปเดต pending analysis ไม่สำเร็จ"));
    };
  });
}

/** ลบ draft */
export async function deletePendingAnalysis(id: string): Promise<void> {
  assertPendingId(id, "deletePendingAnalysis");
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PENDING_STORE_NAME, "readwrite");
    tx.objectStore(PENDING_STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(txError(tx, "ลบ pending analysis ไม่สำเร็จ"));
    };
    tx.onabort = () => {
      db.close();
      reject(txError(tx, "ลบ pending analysis ไม่สำเร็จ"));
    };
  });
}

function buildMealFromResult(
  result: AIAnalysisResult,
  request: AnalyzeJobRequest,
  mealType: "meal" | "snack"
): Meal {
  const now = Date.now();
  const id = `meal_${now}_${Math.random().toString(36).slice(2, 8)}`;
  const base: Meal = {
    ...result,
    id,
    createdAt: now,
    type: mealType,
    imageData: request.mode === "text" ? "" : (request.images[0] ?? ""),
  };
  if (request.mode !== "text") {
    base.imageDatas = [...request.images];
  }
  return base;
}

/**
 * บันทึก meal และลบ draft ใน transaction เดียวกัน
 * คืน null ถ้า draft ถูกลบ/ไม่มีอยู่แล้ว (กันบันทึกซ้ำจากหลายแท็บ)
 */
export async function finalizePendingAnalysis(
  draftId: string,
  result: AIAnalysisResult,
  request: AnalyzeJobRequest,
  mealType: "meal" | "snack"
): Promise<Meal | null> {
  assertPendingId(draftId, "finalizePendingAnalysis");
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAME, PENDING_STORE_NAME], "readwrite");
    const pendingStore = tx.objectStore(PENDING_STORE_NAME);
    const mealsStore = tx.objectStore(STORE_NAME);
    const getRequest = pendingStore.get(draftId);
    let savedMeal: Meal | null = null;

    getRequest.onerror = () => reject(idbError("อ่าน pending analysis ไม่สำเร็จ", getRequest.error));
    getRequest.onsuccess = () => {
      if (!getRequest.result) return;
      try {
        const meal = buildMealFromResult(result, request, mealType);
        mealsStore.put(meal);
        pendingStore.delete(draftId);
        savedMeal = meal;
      } catch (error) {
        try {
          tx.abort();
        } catch {
          // transaction already finished
        }
        reject(error);
      }
    };

    tx.oncomplete = () => {
      db.close();
      resolve(savedMeal);
    };
    tx.onerror = () => {
      db.close();
      reject(txError(tx, "บันทึกมื้ออาหารไม่สำเร็จ"));
    };
    tx.onabort = () => {
      db.close();
      reject(txError(tx, "บันทึกมื้ออาหารไม่สำเร็จ"));
    };
  });
}

/** เปิด IndexedDB connection */
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt", { unique: false });
      }
      if (!db.objectStoreNames.contains(PENDING_STORE_NAME)) {
        const store = db.createObjectStore(PENDING_STORE_NAME, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(idbError("เปิดฐานข้อมูลไม่สำเร็จ", request.error));
  });
}

/** บันทึกมื้ออาหารใหม่ */
export async function saveMeal(
  imageData: string,
  metadata?: {
    description?: string;
    calories?: number;
    type?: "meal" | "snack";
    protein?: number;
    carbs?: number;
    fat?: number;
    artId?: string;
    items?: MealItem[];
    imageDatas?: string[];
  }
): Promise<Meal> {
  const db = await openDB();
  const meal: Meal = {
    id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    imageData,
    createdAt: Date.now(),
    type: "meal",
    ...metadata,
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(meal);
    tx.oncomplete = () => {
      db.close();
      resolve(meal);
    };
    tx.onerror = () => {
      db.close();
      reject(txError(tx, "บันทึกมื้ออาหารไม่สำเร็จ"));
    };
    tx.onabort = () => {
      db.close();
      reject(txError(tx, "บันทึกมื้ออาหารไม่สำเร็จ"));
    };
  });
}

/** คืนมื้ออาหารที่เพิ่งลบกลับเข้า IndexedDB (ใช้กับ Undo) */
export async function restoreMeal(meal: Meal): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(meal);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(txError(tx, "คืนมื้ออาหารไม่สำเร็จ"));
    };
    tx.onabort = () => {
      db.close();
      reject(txError(tx, "คืนมื้ออาหารไม่สำเร็จ"));
    };
  });
}

/** ดึงมื้ออาหารทั้งหมด (เรียงจากใหม่ → เก่า) */
export async function getMeals(): Promise<Meal[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => {
      const meals = (request.result as Meal[]).sort((a, b) => b.createdAt - a.createdAt);
      resolve(meals);
    };
    request.onerror = () => reject(idbError("อ่านมื้ออาหารไม่สำเร็จ", request.error));
    tx.oncomplete = () => db.close();
    tx.onerror = () => db.close();
    tx.onabort = () => db.close();
  });
}

/** ดึงมื้ออาหารของวันนี้ */
export async function getTodayMeals(): Promise<Meal[]> {
  const allMeals = await getMeals();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  return allMeals.filter((meal) => meal.createdAt >= todayStart.getTime());
}

/** ลบมื้ออาหารตาม ID */
export async function deleteMeal(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(txError(tx, "ลบมื้ออาหารไม่สำเร็จ"));
    };
    tx.onabort = () => {
      db.close();
      reject(txError(tx, "ลบมื้ออาหารไม่สำเร็จ"));
    };
  });
}

/** ลบรูปที่เก่ากว่าจำนวนวันที่กำหนด (จาก .env) */
export async function cleanupExpired(): Promise<number> {
  const db = await openDB();
  const expiryTime = Date.now() - STORAGE_CONFIG.expiryDays * 24 * 60 * 60 * 1000;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();
    let deletedCount = 0;

    request.onerror = () => reject(idbError("อ่านมื้ออาหารไม่สำเร็จ", request.error));
    request.onsuccess = () => {
      const meals = request.result as Meal[];
      for (const meal of meals) {
        if (meal.createdAt < expiryTime) {
          store.delete(meal.id);
          deletedCount++;
        }
      }
    };

    tx.oncomplete = () => {
      db.close();
      resolve(deletedCount);
    };
    tx.onerror = () => {
      db.close();
      reject(txError(tx, "ล้างมื้ออาหารไม่สำเร็จ"));
    };
    tx.onabort = () => {
      db.close();
      reject(txError(tx, "ล้างมื้ออาหารไม่สำเร็จ"));
    };
  });
}
