import { AnalyzeRequestError, type AnalyzeJobRequest } from "@/lib/analyzeRequest";
import {
  ANALYSIS_RESULT_ERROR_MESSAGE,
  parseAnalysisResult,
} from "@/lib/analysisResult";
import type { AIAnalysisResult } from "@/lib/config";
import { analyzeFood, analyzeNutritionLabel, analyzeText } from "@/lib/gemini";

export type AnalyzeServiceErrorCode =
  | "INVALID_REQUEST"
  | "RATE_LIMITED"
  | "AUTH_FAILED"
  | "CONFIG_ERROR"
  | "INVALID_RESULT"
  | "EMPTY_RESPONSE"
  | "UPSTREAM_TIMEOUT"
  | "UPSTREAM_UNAVAILABLE"
  | "ANALYSIS_FAILED";

const SAFE_MESSAGES: Record<AnalyzeServiceErrorCode, string> = {
  INVALID_REQUEST: "รูปแบบคำขอไม่ถูกต้อง",
  RATE_LIMITED: "เรียกวิเคราะห์ถี่เกินไป กรุณารอสักครู่แล้วลองอีกครั้ง",
  AUTH_FAILED: "ระบบวิเคราะห์ยังไม่พร้อมใช้งาน กรุณาลองใหม่ภายหลัง",
  CONFIG_ERROR: "ระบบวิเคราะห์ยังไม่พร้อมใช้งาน กรุณาลองใหม่ภายหลัง",
  INVALID_RESULT: ANALYSIS_RESULT_ERROR_MESSAGE,
  EMPTY_RESPONSE: "ได้รับคำตอบไม่ครบถ้วน กรุณาลองใหม่อีกครั้ง",
  UPSTREAM_TIMEOUT: "การวิเคราะห์ใช้เวลานานเกินไป กรุณาลองใหม่อีกครั้ง",
  UPSTREAM_UNAVAILABLE: "ระบบวิเคราะห์ไม่พร้อมใช้งานชั่วคราว กรุณาลองใหม่อีกครั้ง",
  ANALYSIS_FAILED: "วิเคราะห์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
};

export class AnalyzeServiceError extends Error {
  readonly code: AnalyzeServiceErrorCode;
  readonly retryable: boolean;

  constructor(
    code: AnalyzeServiceErrorCode,
    retryable: boolean,
    message: string = SAFE_MESSAGES[code]
  ) {
    super(message);
    this.name = "AnalyzeServiceError";
    this.code = code;
    this.retryable = retryable;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static is(value: unknown): value is AnalyzeServiceError {
    if (value instanceof AnalyzeServiceError) return true;
    if (typeof value !== "object" || value === null) return false;
    const record = value as Record<string, unknown>;
    return (
      record.name === "AnalyzeServiceError" &&
      typeof record.code === "string" &&
      typeof record.retryable === "boolean"
    );
  }
}

const RATE_LIMIT_PATTERN =
  /(?:\b429\b|RESOURCE_EXHAUSTED|TOO_MANY_REQUESTS|RATE_LIMIT|rate[-_ ]?limit(?:ed|ing)?|too many requests|quota|exceeded.*quota|ถี่เกินไป|โควต้า|เกินโควต้า|จำกัดการใช้งาน)/i;

const AUTH_PATTERN =
  /(?:\b(?:401|403)\b|API_KEY_INVALID|API_KEY_EXPIRED|PERMISSION_DENIED|UNAUTHENTICATED|invalid api key|api key not valid|api key expired|api key.*(?:invalid|ไม่ถูกต้อง)|ไม่มีสิทธิ์ใช้งาน|ไม่ถูกต้องหรือไม่มีสิทธิ์)/i;

const MODEL_NOT_FOUND_PATTERN =
  /(?:\b404\b|NOT_FOUND|ไม่พบโมเดล|model[_\s-]?not[_\s-]?found|model.*not found)/i;

const CONFIG_PATTERN =
  /(?:GEMINI_API_KEY|ยังไม่ได้ตั้งค่า|missing api key|api key.*(?:missing|not configured|required)|no api key|API_KEY_MISSING)/i;

const VALIDATION_PATTERN =
  /(?:\b4(?!08)\d\d\b|INVALID_ARGUMENT|BAD_REQUEST|FAILED_PRECONDITION|OUT_OF_RANGE|INVALID_REQUEST|invalid request|invalid argument|payload too large|request too large|ไม่พบรูปภาพสำหรับวิเคราะห์|เพิ่มรูปได้ไม่เกิน|กรุณาระบุชื่ออาหาร|เพิ่มเมนูได้ไม่เกิน|รูปแบบคำขอ|รูปแบบรายการอาหาร|ชื่ออาหารหรือปริมาณยาวเกินไป|รายละเอียดยาวเกินไป)/i;

const TIMEOUT_PATTERN =
  /(?:timeout|timed out|\b408\b|ETIMEDOUT|DEADLINE_EXCEEDED|AbortError|request aborted|operation was aborted|ใช้เวลานานเกินไป)/i;

const TRANSIENT_PATTERN =
  /(?:HTTP\s*5\d\d|status(?:Code)?["'\s:=]+5\d\d|["']?code["']?\s*[:=]\s*5\d\d|\b(?:500|502|503|504)\b|INTERNAL_SERVER_ERROR|INTERNAL_ERROR|SERVICE_UNAVAILABLE|BAD_GATEWAY|GATEWAY_TIMEOUT|UNAVAILABLE|service unavailable|bad gateway|gateway timeout|internal server error|server error|overloaded|temporarily unavailable|ECONNRESET|ECONNREFUSED|ECONNABORTED|ENOTFOUND|EAI_AGAIN|EPIPE|EHOSTUNREACH|ENETUNREACH|ENETDOWN|socket hang up|fetch failed|network|UND_ERR|connection reset|connection refused|connection closed|other side closed)/i;

const EMPTY_RESPONSE_PATTERN =
  /(?:ไม่ได้คำตอบจาก AI|empty response|empty answer|empty content|no answer|no content|no text|response.*empty|returned no text)/i;

function collectErrorSignals(error: unknown, depth = 0): string {
  if (depth > 3) return "";
  if (typeof error === "string") return error;
  if (error === null || error === undefined) return "";
  if (typeof error !== "object") return String(error);

  const record = error as Record<string, unknown>;
  const parts: string[] = [];
  for (const key of ["name", "message", "code", "status", "statusCode"]) {
    const value = record[key];
    if (typeof value === "string" || typeof value === "number") {
      parts.push(`${key} ${value}`);
    }
  }
  if (record.cause !== undefined && record.cause !== error) {
    const causeSignal = collectErrorSignals(record.cause, depth + 1);
    if (causeSignal) parts.push(causeSignal);
  }
  return parts.join(" | ");
}

export function classifyAnalyzeError(error: unknown): AnalyzeServiceError {
  if (error instanceof AnalyzeServiceError) return error;
  if (
    error instanceof AnalyzeRequestError ||
    (error instanceof Error && error.name === "AnalyzeRequestError")
  ) {
    return new AnalyzeServiceError("INVALID_REQUEST", false);
  }

  const signal = collectErrorSignals(error);

  if (signal.includes(ANALYSIS_RESULT_ERROR_MESSAGE)) {
    return new AnalyzeServiceError("INVALID_RESULT", false);
  }
  if (RATE_LIMIT_PATTERN.test(signal)) {
    return new AnalyzeServiceError("RATE_LIMITED", false);
  }
  if (AUTH_PATTERN.test(signal)) {
    return new AnalyzeServiceError("AUTH_FAILED", false);
  }
  if (MODEL_NOT_FOUND_PATTERN.test(signal)) {
    return new AnalyzeServiceError("CONFIG_ERROR", false);
  }
  if (CONFIG_PATTERN.test(signal)) {
    return new AnalyzeServiceError("CONFIG_ERROR", false);
  }
  if (VALIDATION_PATTERN.test(signal)) {
    return new AnalyzeServiceError("INVALID_REQUEST", false);
  }
  if (EMPTY_RESPONSE_PATTERN.test(signal)) {
    return new AnalyzeServiceError("EMPTY_RESPONSE", true);
  }
  if (TIMEOUT_PATTERN.test(signal)) {
    return new AnalyzeServiceError("UPSTREAM_TIMEOUT", true);
  }
  if (TRANSIENT_PATTERN.test(signal)) {
    return new AnalyzeServiceError("UPSTREAM_UNAVAILABLE", true);
  }
  return new AnalyzeServiceError("ANALYSIS_FAILED", true);
}

function assertNever(value: never): never {
  void value;
  throw new AnalyzeServiceError("INVALID_REQUEST", false);
}

async function dispatchAnalyzeRequest(request: AnalyzeJobRequest): Promise<unknown> {
  if (typeof request !== "object" || request === null) {
    throw new AnalyzeServiceError("INVALID_REQUEST", false);
  }

  switch (request.mode) {
    case "food":
      return analyzeFood(request.images, request.description);
    case "label":
      return analyzeNutritionLabel(request.images, request.description);
    case "text":
      return analyzeText(request.items, request.details ?? "");
    default:
      return assertNever(request);
  }
}

export async function runAnalyzeRequest(
  request: AnalyzeJobRequest
): Promise<AIAnalysisResult> {
  try {
    const raw = await dispatchAnalyzeRequest(request);
    return parseAnalysisResult(raw);
  } catch (error) {
    throw classifyAnalyzeError(error);
  }
}
