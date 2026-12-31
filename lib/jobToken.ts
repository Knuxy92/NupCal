import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const JOB_TOKEN_VERSION = 1 as const;
export const JOB_TOKEN_DEFAULT_TTL_SECONDS = 86_400;
export const JOB_TOKEN_MIN_SECRET_LENGTH = 32;

export type JobTokenMode = "food" | "label" | "text";

const JOB_TOKEN_MODES: readonly JobTokenMode[] = ["food", "label", "text"];
const CLAIM_KEYS = ["v", "runId", "jobId", "mode", "iat", "exp"] as const;
const BASE64URL_RE = /^[A-Za-z0-9_-]+$/;

/**
 * Claims carried in a signed job token. `iat` / `exp` are Unix epoch seconds.
 * A token authorizes exactly one analysis run (`runId` + `jobId` + `mode`).
 */
export interface JobTokenClaims {
  v: 1;
  runId: string;
  jobId: string;
  mode: JobTokenMode;
  iat: number;
  exp: number;
}

export interface JobTokenInput {
  runId: string;
  jobId: string;
  mode: JobTokenMode;
}

export interface SignJobTokenOptions {
  /** Override `JOB_TOKEN_SECRET` (tests only; must still be >= 32 chars). */
  secret?: string;
  /** Unix epoch seconds used as `iat`. Defaults to current time. */
  now?: number;
  /** Lifetime in seconds. Defaults to 24h (86400). */
  ttl?: number;
}

export interface VerifyJobTokenOptions {
  /** Override `JOB_TOKEN_SECRET` (tests only; must still be >= 32 chars). */
  secret?: string;
  /** Unix epoch seconds used for the expiry check. Defaults to current time. */
  now?: number;
  expectedRunId?: string;
  expectedMode?: JobTokenMode;
  expectedJobId?: string;
}

export type JobTokenFailureReason = "INVALID" | "EXPIRED" | "CONFIG";

export type JobTokenVerifyResult =
  | { ok: true; claims: JobTokenClaims }
  | { ok: false; reason: JobTokenFailureReason };

export interface SignedJobToken {
  token: string;
  /** Expiry as Unix epoch milliseconds (ready for `PendingAnalysis.expiresAt` / JSON). */
  expiresAt: number;
}

/** Thrown by `signJobToken` when the secret is missing or shorter than 32 chars. */
export class JobTokenConfigError extends Error {
  readonly code = "JOB_TOKEN_CONFIG";
  constructor() {
    super("JOB_TOKEN_SECRET is missing or too short (minimum 32 characters)");
    this.name = "JobTokenConfigError";
  }
}

function resolveSecret(explicitSecret: string | undefined): string | null {
  const secret = explicitSecret !== undefined ? explicitSecret : process.env.JOB_TOKEN_SECRET;
  if (typeof secret !== "string") return null;
  if (secret.length < JOB_TOKEN_MIN_SECRET_LENGTH) return null;
  if (secret.trim().length === 0) return null;
  return secret;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isJobTokenMode(value: unknown): value is JobTokenMode {
  return (
    typeof value === "string" && (JOB_TOKEN_MODES as readonly string[]).includes(value)
  );
}

function isEpochSecond(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function normalizeNow(now: number | undefined): number | null {
  if (now === undefined) return Math.floor(Date.now() / 1000);
  if (typeof now !== "number" || !Number.isFinite(now) || now < 0) return null;
  return Math.floor(now);
}

/**
 * Generates the display/reference job id: `job_` + 8 lowercase hex chars.
 * This id is NOT an authorization credential; use the signed job token for auth.
 */
export function createJobId(): string {
  return `job_${randomBytes(4).toString("hex")}`;
}

/**
 * Signs a compact job token: `base64url(payload).base64url(HMAC-SHA256(payload))`.
 * Secret comes from `options.secret` or `JOB_TOKEN_SECRET`. Fails closed by
 * throwing `JobTokenConfigError` when the secret is missing or shorter than 32 chars.
 */
export function signJobToken(
  input: JobTokenInput,
  options: SignJobTokenOptions = {},
): SignedJobToken {
  const secret = resolveSecret(options.secret);
  if (secret === null) throw new JobTokenConfigError();
  if (!input || typeof input !== "object") {
    throw new TypeError("job token input is required");
  }
  const { runId, jobId, mode } = input;
  if (!isNonEmptyString(runId)) throw new TypeError("runId must be a non-empty string");
  if (!isNonEmptyString(jobId)) throw new TypeError("jobId must be a non-empty string");
  if (!isJobTokenMode(mode)) throw new TypeError("mode must be one of food, label, text");

  const now = normalizeNow(options.now);
  if (now === null) {
    throw new RangeError("now must be a non-negative finite number of seconds");
  }
  const ttl = options.ttl === undefined ? JOB_TOKEN_DEFAULT_TTL_SECONDS : options.ttl;
  if (typeof ttl !== "number" || !Number.isSafeInteger(ttl) || ttl <= 0) {
    throw new RangeError("ttl must be a positive integer number of seconds");
  }
  const exp = now + ttl;
  if (!Number.isSafeInteger(exp)) throw new RangeError("token expiry is out of range");

  const claims: JobTokenClaims = { v: JOB_TOKEN_VERSION, runId, jobId, mode, iat: now, exp };
  const payloadPart = Buffer.from(JSON.stringify(claims), "utf8").toString("base64url");
  const signaturePart = createHmac("sha256", secret)
    .update(payloadPart, "ascii")
    .digest("base64url");
  return { token: `${payloadPart}.${signaturePart}`, expiresAt: exp * 1000 };
}

function isCanonicalBase64Url(part: string): boolean {
  if (part.length === 0 || !BASE64URL_RE.test(part)) return false;
  try {
    return Buffer.from(part, "base64url").toString("base64url") === part;
  } catch {
    return false;
  }
}

function parseClaims(raw: unknown): JobTokenClaims | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length !== CLAIM_KEYS.length) return null;
  for (const key of CLAIM_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(record, key)) return null;
  }
  if (record.v !== JOB_TOKEN_VERSION) return null;
  if (!isNonEmptyString(record.runId) || !isNonEmptyString(record.jobId)) return null;
  if (!isJobTokenMode(record.mode)) return null;
  if (!isEpochSecond(record.iat) || !isEpochSecond(record.exp)) return null;
  if (record.exp <= record.iat) return null;
  return {
    v: JOB_TOKEN_VERSION,
    runId: record.runId,
    jobId: record.jobId,
    mode: record.mode,
    iat: record.iat,
    exp: record.exp,
  };
}

/**
 * Verifies a job token. Never throws; returns `{ ok: false, reason }` where
 * `reason` is `CONFIG` (secret missing/short), `EXPIRED`, or `INVALID`
 * (bad format/signature/claims, or failed runId/mode/jobId binding).
 * `expectedRunId` must be the runId from the request path.
 */
export function verifyJobToken(
  token: unknown,
  options: VerifyJobTokenOptions = {},
): JobTokenVerifyResult {
  let secret: string | null;
  try {
    secret = resolveSecret((options ?? {}).secret);
  } catch {
    return { ok: false, reason: "CONFIG" };
  }
  if (secret === null) return { ok: false, reason: "CONFIG" };

  try {
    const opts = options ?? {};
    if (typeof token !== "string") return { ok: false, reason: "INVALID" };
    const parts = token.split(".");
    if (parts.length !== 2) return { ok: false, reason: "INVALID" };
    const payloadPart = parts[0];
    const signaturePart = parts[1];
    if (!isCanonicalBase64Url(payloadPart) || !isCanonicalBase64Url(signaturePart)) {
      return { ok: false, reason: "INVALID" };
    }
    const providedSignature = Buffer.from(signaturePart, "base64url");
    if (providedSignature.length !== 32) return { ok: false, reason: "INVALID" };
    const expectedSignature = createHmac("sha256", secret)
      .update(payloadPart, "ascii")
      .digest();
    if (!timingSafeEqual(providedSignature, expectedSignature)) {
      return { ok: false, reason: "INVALID" };
    }

    let rawClaims: unknown;
    try {
      rawClaims = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
    } catch {
      return { ok: false, reason: "INVALID" };
    }
    const claims = parseClaims(rawClaims);
    if (!claims) return { ok: false, reason: "INVALID" };

    const now = normalizeNow(opts.now);
    if (now === null) return { ok: false, reason: "INVALID" };
    if (now >= claims.exp) return { ok: false, reason: "EXPIRED" };

    if (opts.expectedRunId !== undefined && claims.runId !== opts.expectedRunId) {
      return { ok: false, reason: "INVALID" };
    }
    if (opts.expectedMode !== undefined && claims.mode !== opts.expectedMode) {
      return { ok: false, reason: "INVALID" };
    }
    if (opts.expectedJobId !== undefined && claims.jobId !== opts.expectedJobId) {
      return { ok: false, reason: "INVALID" };
    }
    return { ok: true, claims };
  } catch {
    return { ok: false, reason: "INVALID" };
  }
}

/**
 * Extracts the token from an `Authorization: Bearer <token>` header value.
 * The scheme is matched case-insensitively; returns null when absent/malformed.
 */
export function extractBearerToken(headerValue: string | null | undefined): string | null {
  if (typeof headerValue !== "string") return null;
  const match = /^Bearer[ \t]+(\S+)$/i.exec(headerValue.trim());
  return match ? match[1] : null;
}