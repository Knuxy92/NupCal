import type { RateLimitResult } from "@/lib/rateLimit";

export const MAX_ANALYZE_BODY_BYTES = 4_500_000;
export const MAX_RUN_ID_LENGTH = 200;

const BASE_HEADERS = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
} as const;

export class JobHttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "JobHttpError";
    this.status = status;
    this.code = code;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function jsonResponse(
  body: unknown,
  status: number,
  extraHeaders?: Record<string, string>,
): Response {
  const headers = new Headers(BASE_HEADERS);
  headers.set("Content-Type", "application/json; charset=utf-8");
  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      headers.set(key, value);
    }
  }
  return new Response(JSON.stringify(body), { status, headers });
}

export function errorResponse(
  status: number,
  code: string,
  error: string,
  extraHeaders?: Record<string, string>,
): Response {
  return jsonResponse({ code, error }, status, extraHeaders);
}

export function methodNotAllowed(allow: string): Response {
  return errorResponse(405, "METHOD_NOT_ALLOWED", "ไม่รองรับวิธีนี้", { Allow: allow });
}

export function isSameOrigin(request: Request): boolean {
  const originHeader = request.headers.get("origin");
  if (originHeader === null) return true;
  if (!originHeader || originHeader === "null") return false;

  let originHost: string;
  try {
    originHost = new URL(originHeader).host.toLowerCase();
  } catch {
    return false;
  }
  if (!originHost) return false;

  const requestHosts = new Set<string>();
  try {
    requestHosts.add(new URL(request.url).host.toLowerCase());
  } catch {
    return false;
  }
  const forwardedHost = request.headers.get("x-forwarded-host");
  if (forwardedHost) {
    const first = forwardedHost.split(",")[0]?.trim().toLowerCase();
    if (first) requestHosts.add(first);
  }
  return requestHosts.has(originHost);
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 100);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 100);
  return "unknown";
}

export function isValidRunId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= MAX_RUN_ID_LENGTH &&
    /^[A-Za-z0-9_.-]+$/.test(value)
  );
}

interface BoundedBody {
  value: unknown;
  bytes: number;
}

export async function readBoundedJsonBody(
  request: Request,
  maxBytes: number = MAX_ANALYZE_BODY_BYTES,
): Promise<BoundedBody> {
  const contentType = request.headers.get("content-type");
  const mediaType = contentType?.split(";")[0]?.trim().toLowerCase();
  if (mediaType !== "application/json") {
    throw new JobHttpError(400, "INVALID_REQUEST", "รูปแบบคำขอไม่ถูกต้อง");
  }
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    const parsedLength = Number(declaredLength);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      throw new JobHttpError(413, "PAYLOAD_TOO_LARGE", "ข้อมูลคำขอมีขนาดใหญ่เกินไป");
    }
  }

  const chunks: Uint8Array[] = [];
  let total = 0;
  const appendChunk = (chunk: Uint8Array) => {
    total += chunk.byteLength;
    if (total > maxBytes) {
      throw new JobHttpError(413, "PAYLOAD_TOO_LARGE", "ข้อมูลคำขอมีขนาดใหญ่เกินไป");
    }
    chunks.push(chunk);
  };

  if (request.body) {
    const reader = request.body.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) appendChunk(value);
      }
    } catch (error) {
      await reader.cancel().catch(() => {});
      if (error instanceof JobHttpError) throw error;
      throw new JobHttpError(400, "INVALID_REQUEST", "รูปแบบคำขอไม่ถูกต้อง");
    }
  } else {
    const buffer = new Uint8Array(await request.arrayBuffer());
    appendChunk(buffer);
  }

  if (total === 0) {
    throw new JobHttpError(400, "INVALID_REQUEST", "รูปแบบคำขอไม่ถูกต้อง");
  }

  let parsed: unknown;
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(concatChunks(chunks, total));
    parsed = JSON.parse(text);
  } catch {
    throw new JobHttpError(400, "INVALID_REQUEST", "รูปแบบคำขอไม่ถูกต้อง");
  }
  return { value: parsed, bytes: total };
}

function concatChunks(chunks: Uint8Array[], total: number): Uint8Array {
  if (chunks.length === 1) return chunks[0];
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}

const RATE_LIMIT_MESSAGES: Record<string, string> = {
  RATE_LIMITED: "เรียกใช้งานถี่เกินไป กรุณารอสักครู่แล้วลองอีกครั้ง",
  DAILY_JOB_QUOTA: "ใช้งานวิเคราะห์ครบจำนวนของวันนี้แล้ว กรุณาลองใหม่พรุ่งนี้",
  MONTHLY_JOB_QUOTA: "ใช้งานวิเคราะห์ครบจำนวนของเดือนนี้แล้ว",
  DAILY_BYTE_QUOTA: "ปริมาณข้อมูลวิเคราะห์วันนี้ครบแล้ว กรุณาลองใหม่พรุ่งนี้",
  MONTHLY_BYTE_QUOTA: "ปริมาณข้อมูลวิเคราะห์เดือนนี้ครบแล้ว",
  SERVICE_UNAVAILABLE: "ระบบไม่พร้อมใช้งานชั่วคราว กรุณาลองใหม่อีกครั้ง",
};

export function rateLimitResponse(result: RateLimitResult): Response | null {
  if (result.allowed) return null;
  const code = result.code ?? "RATE_LIMITED";
  const status = code === "SERVICE_UNAVAILABLE" ? 503 : 429;
  const retryAfter = Math.max(1, Math.ceil(result.retryAfterSeconds || 30));
  return errorResponse(
    status,
    code,
    RATE_LIMIT_MESSAGES[code] ?? "เรียกใช้งานถี่เกินไป กรุณารอสักครู่แล้วลองอีกครั้ง",
    { "Retry-After": String(retryAfter) },
  );
}

export function logJobEvent(
  event: string,
  fields: Record<string, string | number | boolean | undefined> = {},
): void {
  const metadata: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value === "string" && value.length > 120) continue;
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      metadata[key] = value;
    }
  }
  console.warn(`[analyze-jobs] ${event}`, JSON.stringify(metadata));
}
