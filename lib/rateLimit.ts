import { createHash } from "node:crypto";

export type RateLimitCode =
  | "RATE_LIMITED"
  | "DAILY_JOB_QUOTA"
  | "MONTHLY_JOB_QUOTA"
  | "DAILY_BYTE_QUOTA"
  | "MONTHLY_BYTE_QUOTA"
  | "SERVICE_UNAVAILABLE";

/**
 * Result returned by every route-ready limiter function.
 * - `allowed: true` → `retryAfterSeconds` is 0; `limit`/`remaining`/`resetAt`
 *   describe the tightest layer (lowest remaining ratio).
 * - `allowed: false` with `code === "SERVICE_UNAVAILABLE"` → route maps to 503.
 * - `allowed: false` with any other `code` → route maps to 429 and sets
 *   `Retry-After: retryAfterSeconds`.
 */
export interface RateLimitResult {
  allowed: boolean;
  code?: RateLimitCode;
  limit: number;
  remaining: number;
  /** Unix epoch milliseconds when the reported/violated fixed window resets. */
  resetAt: number;
  /** Whole seconds for an HTTP `Retry-After` header (0 when allowed). */
  retryAfterSeconds: number;
}

export type RateLimitEnv = Readonly<Record<string, string | undefined>>;

export interface RateLimitOptions {
  /** Env source; defaults to `process.env`. Tests should inject an object instead of mutating process.env. */
  env?: RateLimitEnv;
  /** Fetch implementation for Upstash REST (tests). Defaults to global fetch. */
  fetch?: typeof fetch;
  /** Clock override in epoch milliseconds (number or function). */
  now?: number | (() => number);
  /** Upstash request timeout in ms. Defaults to 3000. */
  timeoutMs?: number;
}

export const RATE_LIMIT_DEFAULTS = {
  submitPerIp: 6,
  submitWindowSeconds: 300,
  pollPerToken: 90,
  pollPerIp: 180,
  pollWindowSeconds: 60,
  deletePerToken: 20,
  deletePerTokenWindowSeconds: 300,
  deletePerIp: 60,
  deletePerIpWindowSeconds: 60,
  authFailurePerIp: 60,
  authFailureWindowSeconds: 60,
  dailyJobs: 40,
  monthlyJobs: 600,
  dailyBytes: 10 * 1024 * 1024,
  monthlyBytes: 250 * 1024 * 1024,
} as const;

export const RATE_LIMIT_FETCH_TIMEOUT_MS = 3000;
export const RATE_LIMIT_SERVICE_UNAVAILABLE_RETRY_AFTER_SECONDS = 30;

// Hash tag keeps every key of one EVAL in the same Redis Cluster slot.
const KEY_PREFIX = "nupcal:{rl}:v1";
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;

/**
 * Atomic check-then-increment. KEYS = rule keys, ARGV = triples of
 * (ttlMs, amount, limit) per key. Returns {0, violatedIndex} when any rule
 * would exceed its limit (nothing incremented), otherwise {1, 0, remaining...}.
 */
const LUA_EVAL_SCRIPT = `
local n = #KEYS
for i = 1, n do
  local amount = tonumber(ARGV[(i - 1) * 3 + 2])
  local limit = tonumber(ARGV[(i - 1) * 3 + 3])
  local current = tonumber(redis.call('GET', KEYS[i]) or '0')
  if current + amount > limit then
    return {0, i}
  end
end
local out = {1, 0}
for i = 1, n do
  local ttlMs = tonumber(ARGV[(i - 1) * 3 + 1])
  local amount = tonumber(ARGV[(i - 1) * 3 + 2])
  local limit = tonumber(ARGV[(i - 1) * 3 + 3])
  local newValue = tonumber(redis.call('INCRBY', KEYS[i], amount))
  if newValue == amount then
    redis.call('PEXPIRE', KEYS[i], ttlMs)
  end
  out[#out + 1] = limit - newValue
end
return out
`.trim();

interface LimitRule {
  key: string;
  limit: number;
  amount: number;
  resetAt: number;
  code: RateLimitCode;
}

interface LimitValues {
  submitPerIp: number;
  dailyJobs: number;
  monthlyJobs: number;
  dailyBytes: number;
  monthlyBytes: number;
}

type EvaluationOutcome =
  | { ok: true; allowed: boolean; violatedIndex: number; remaining: number[] }
  | { ok: false };

function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

/** Hashes a raw job token into the Redis-safe token key (never store raw tokens). */
export function hashTokenKey(token: string): string {
  return sha256Hex(token);
}

function normalizeTokenKey(tokenOrHash: string): string {
  if (typeof tokenOrHash !== "string") return sha256Hex("");
  return SHA256_HEX_RE.test(tokenOrHash) ? tokenOrHash : sha256Hex(tokenOrHash);
}

function ipHash(ip: string): string {
  const normalized = typeof ip === "string" ? ip.trim().toLowerCase() : "";
  return sha256Hex(normalized.length > 0 ? normalized : "unknown");
}

function utcDayWindow(now: number): { tag: string; resetAt: number } {
  const date = new Date(now);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const tag = `${year}${String(month + 1).padStart(2, "0")}${String(day).padStart(2, "0")}`;
  return { tag, resetAt: Date.UTC(year, month, day + 1) };
}

function utcMonthWindow(now: number): { tag: string; resetAt: number } {
  const date = new Date(now);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const tag = `${year}${String(month + 1).padStart(2, "0")}`;
  return { tag, resetAt: Date.UTC(year, month + 1, 1) };
}

function fixedWindow(now: number, windowSeconds: number): { bucket: number; resetAt: number } {
  const windowMs = windowSeconds * 1000;
  const bucket = Math.floor(now / windowMs);
  return { bucket, resetAt: (bucket + 1) * windowMs };
}

function resolveNow(option: number | (() => number) | undefined): number | null {
  let value: number;
  try {
    value = typeof option === "function" ? option() : option ?? Date.now();
  } catch {
    return null;
  }
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null;
  return Math.floor(value);
}

function readPositiveInt(env: RateLimitEnv, name: string, fallback: number): number {
  const raw = env[name];
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return fallback;
  const value = Number(trimmed);
  return Number.isSafeInteger(value) && value > 0 ? value : fallback;
}

function resolveLimits(env: RateLimitEnv): LimitValues {
  return {
    submitPerIp: readPositiveInt(env, "ANALYZE_IP_LIMIT", RATE_LIMIT_DEFAULTS.submitPerIp),
    dailyJobs: readPositiveInt(env, "ANALYZE_DAILY_JOBS", RATE_LIMIT_DEFAULTS.dailyJobs),
    monthlyJobs: readPositiveInt(env, "ANALYZE_MONTHLY_JOBS", RATE_LIMIT_DEFAULTS.monthlyJobs),
    dailyBytes: readPositiveInt(env, "ANALYZE_DAILY_BYTES", RATE_LIMIT_DEFAULTS.dailyBytes),
    monthlyBytes: readPositiveInt(env, "ANALYZE_MONTHLY_BYTES", RATE_LIMIT_DEFAULTS.monthlyBytes),
  };
}

function serviceUnavailable(now: number): RateLimitResult {
  const retryAfterSeconds = RATE_LIMIT_SERVICE_UNAVAILABLE_RETRY_AFTER_SECONDS;
  return {
    allowed: false,
    code: "SERVICE_UNAVAILABLE",
    limit: 0,
    remaining: 0,
    resetAt: now + retryAfterSeconds * 1000,
    retryAfterSeconds,
  };
}

type UpstashConfig =
  | { status: "ok"; url: string; token: string }
  | { status: "absent" }
  | { status: "invalid" };

function resolveUpstashConfig(env: RateLimitEnv): UpstashConfig {
  const upstashUrl = typeof env.UPSTASH_REDIS_REST_URL === "string" ? env.UPSTASH_REDIS_REST_URL.trim() : "";
  const upstashToken = typeof env.UPSTASH_REDIS_REST_TOKEN === "string" ? env.UPSTASH_REDIS_REST_TOKEN.trim() : "";
  const hasUpstash = upstashUrl.length > 0 || upstashToken.length > 0;
  const rawUrl = hasUpstash ? upstashUrl : env.KV_REST_API_URL;
  const rawToken = hasUpstash ? upstashToken : env.KV_REST_API_TOKEN;
  const url = typeof rawUrl === "string" ? rawUrl.trim() : "";
  const token = typeof rawToken === "string" ? rawToken.trim() : "";
  if (url.length === 0 && token.length === 0) return { status: "absent" };
  if (url.length === 0 || token.length === 0) return { status: "invalid" };
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { status: "invalid" };
  }
  const isLoopback =
    parsed.hostname === "localhost" ||
    parsed.hostname === "127.0.0.1" ||
    parsed.hostname === "[::1]" ||
    parsed.hostname === "::1";
  if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && isLoopback)) {
    return { status: "invalid" };
  }
  return { status: "ok", url: url.replace(/\/+$/, ""), token };
}

function normalizeTimeout(timeoutMs: number | undefined): number {
  if (typeof timeoutMs !== "number" || !Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    return RATE_LIMIT_FETCH_TIMEOUT_MS;
  }
  return timeoutMs;
}

function toIntegerOrNull(value: unknown): number | null {
  if (typeof value === "number" && Number.isSafeInteger(value)) return value;
  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) ? parsed : null;
  }
  return null;
}

async function evaluateUpstash(
  config: { url: string; token: string },
  rules: LimitRule[],
  now: number,
  fetchImpl: typeof fetch,
  timeoutMs: number,
): Promise<EvaluationOutcome> {
  const keys = rules.map((rule) => rule.key);
  const args: string[] = [];
  for (const rule of rules) {
    const ttlMs = Math.max(1000, Math.ceil(rule.resetAt - now) + 1000);
    args.push(String(ttlMs), String(rule.amount), String(rule.limit));
  }
  const body = JSON.stringify(["EVAL", LUA_EVAL_SCRIPT, keys.length, ...keys, ...args]);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(config.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body,
      signal: controller.signal,
    });
    if (!response || typeof response !== "object" || !response.ok) return { ok: false };
    let data: unknown;
    try {
      data = await response.json();
    } catch {
      return { ok: false };
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) return { ok: false };
    const record = data as Record<string, unknown>;
    if ("error" in record && record.error) return { ok: false };
    const result = record.result;
    if (!Array.isArray(result) || result.length < 2) return { ok: false };
    const allowedFlag = toIntegerOrNull(result[0]);
    const violatedFlag = toIntegerOrNull(result[1]);
    if (allowedFlag === 0) {
      if (violatedFlag === null || violatedFlag < 1 || violatedFlag > rules.length) {
        return { ok: false };
      }
      return { ok: true, allowed: false, violatedIndex: violatedFlag - 1, remaining: [] };
    }
    if (allowedFlag !== 1 || violatedFlag !== 0 || result.length !== rules.length + 2) {
      return { ok: false };
    }
    const remaining: number[] = [];
    for (let i = 0; i < rules.length; i++) {
      const value = toIntegerOrNull(result[i + 2]);
      if (value === null || value < 0) return { ok: false };
      remaining.push(value);
    }
    return { ok: true, allowed: true, violatedIndex: -1, remaining };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

interface MemoryEntry {
  value: number;
  expiresAt: number;
}

const memoryStore = new Map<string, MemoryEntry>();
let warnedMemoryFallback = false;

/** Clears the non-production in-memory limiter (tests only). */
export function resetInMemoryRateLimiter(): void {
  memoryStore.clear();
}

function readMemory(key: string, now: number): number {
  const entry = memoryStore.get(key);
  if (!entry) return 0;
  if (entry.expiresAt <= now) {
    memoryStore.delete(key);
    return 0;
  }
  return entry.value;
}

function pruneMemory(now: number): void {
  if (memoryStore.size <= 500) return;
  for (const [key, entry] of memoryStore) {
    if (entry.expiresAt <= now) memoryStore.delete(key);
  }
}

function evaluateMemory(rules: LimitRule[], now: number): EvaluationOutcome {
  pruneMemory(now);
  const current = rules.map((rule) => readMemory(rule.key, now));
  for (let i = 0; i < rules.length; i++) {
    if (current[i] + rules[i].amount > rules[i].limit) {
      return { ok: true, allowed: false, violatedIndex: i, remaining: [] };
    }
  }
  const remaining: number[] = [];
  for (let i = 0; i < rules.length; i++) {
    const rule = rules[i];
    const newValue = current[i] + rule.amount;
    memoryStore.set(rule.key, { value: newValue, expiresAt: rule.resetAt });
    remaining.push(rule.limit - newValue);
  }
  return { ok: true, allowed: true, violatedIndex: -1, remaining };
}

function warnMemoryFallbackOnce(): void {
  if (warnedMemoryFallback) return;
  warnedMemoryFallback = true;
  console.warn(
    "[rateLimit] Upstash Redis is not configured; using in-memory limiter (non-production only)",
  );
}

async function runLimited(
  rules: LimitRule[],
  now: number,
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const env: RateLimitEnv = options.env ?? process.env;
  const production = env.NODE_ENV === "production";
  const upstash = resolveUpstashConfig(env);
  let outcome: EvaluationOutcome;

  if (upstash.status === "ok") {
    const fetchImpl: typeof fetch = options.fetch ?? globalThis.fetch;
    if (typeof fetchImpl !== "function") return serviceUnavailable(now);
    outcome = await evaluateUpstash(
      { url: upstash.url, token: upstash.token },
      rules,
      now,
      fetchImpl,
      normalizeTimeout(options.timeoutMs),
    );
  } else if (upstash.status === "invalid" || production) {
    // Production always fails closed without complete Upstash config.
    // Partial/invalid config also fails closed in development.
    return serviceUnavailable(now);
  } else {
    if (!warnedMemoryFallback) warnMemoryFallbackOnce();
    outcome = evaluateMemory(rules, now);
  }

  if (!outcome.ok) return serviceUnavailable(now);

  if (!outcome.allowed) {
    const rule = rules[outcome.violatedIndex];
    if (!rule) return serviceUnavailable(now);
    return {
      allowed: false,
      code: rule.code,
      limit: rule.limit,
      remaining: 0,
      resetAt: rule.resetAt,
      retryAfterSeconds: Math.max(1, Math.ceil((rule.resetAt - now) / 1000)),
    };
  }

  let tightest = 0;
  for (let i = 1; i < rules.length; i++) {
    const bestRatio = outcome.remaining[tightest] / rules[tightest].limit;
    const ratio = outcome.remaining[i] / rules[i].limit;
    if (ratio < bestRatio) tightest = i;
  }
  const chosen = rules[tightest];
  return {
    allowed: true,
    limit: chosen.limit,
    remaining: Math.max(0, outcome.remaining[tightest]),
    resetAt: chosen.resetAt,
    retryAfterSeconds: 0,
  };
}

/**
 * Kill switch: reads `BACKGROUND_ANALYSIS_ENABLED` (default true).
 * Any value other than case-insensitive `false` keeps background analysis enabled.
 */
export function isBackgroundAnalysisEnabled(env: RateLimitEnv = process.env): boolean {
  const raw = env.BACKGROUND_ANALYSIS_ENABLED;
  if (typeof raw !== "string") return true;
  return raw.trim().toLowerCase() !== "false";
}

/**
 * POST /api/analyze/jobs and legacy POST /api/analyze.
 * One atomic Upstash call checks+increments: per-IP (6/5min), global jobs
 * (40/day + 600/month), global body bytes (10MB/day + 250MB/month).
 * Denied requests increment nothing. `bodyBytes` is the request body size in bytes.
 */
export async function submitRateLimit(
  ip: string,
  bodyBytes: number,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const now = resolveNow(options.now);
  if (now === null) return serviceUnavailable(Date.now());
  if (typeof bodyBytes !== "number" || !Number.isFinite(bodyBytes) || bodyBytes < 0) {
    return serviceUnavailable(now);
  }
  const bytes = Math.ceil(bodyBytes);
  const env: RateLimitEnv = options.env ?? process.env;
  const limits = resolveLimits(env);
  const ipKey = ipHash(ip);
  const ipWindow = fixedWindow(now, RATE_LIMIT_DEFAULTS.submitWindowSeconds);
  const day = utcDayWindow(now);
  const month = utcMonthWindow(now);
  const rules: LimitRule[] = [
    {
      key: `${KEY_PREFIX}:submit:ip:${ipKey}:${ipWindow.bucket}`,
      limit: limits.submitPerIp,
      amount: 1,
      resetAt: ipWindow.resetAt,
      code: "RATE_LIMITED",
    },
    {
      key: `${KEY_PREFIX}:jobs:day:${day.tag}`,
      limit: limits.dailyJobs,
      amount: 1,
      resetAt: day.resetAt,
      code: "DAILY_JOB_QUOTA",
    },
    {
      key: `${KEY_PREFIX}:jobs:month:${month.tag}`,
      limit: limits.monthlyJobs,
      amount: 1,
      resetAt: month.resetAt,
      code: "MONTHLY_JOB_QUOTA",
    },
    {
      key: `${KEY_PREFIX}:bytes:day:${day.tag}`,
      limit: limits.dailyBytes,
      amount: bytes,
      resetAt: day.resetAt,
      code: "DAILY_BYTE_QUOTA",
    },
    {
      key: `${KEY_PREFIX}:bytes:month:${month.tag}`,
      limit: limits.monthlyBytes,
      amount: bytes,
      resetAt: month.resetAt,
      code: "MONTHLY_BYTE_QUOTA",
    },
  ];
  return runLimited(rules, now, options);
}

/**
 * GET /api/analyze/jobs/[runId] status polling.
 * Checks+increments per token-hash (90/min) and per IP (180/min) atomically.
 * `tokenKey` may be a raw job token (hashed internally) or an already-computed
 * SHA-256 hex digest (from `hashTokenKey`); a raw token is never used as a Redis key.
 */
export async function pollRateLimit(
  ip: string,
  tokenKey: string,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const now = resolveNow(options.now);
  if (now === null) return serviceUnavailable(Date.now());
  const tokenHash = normalizeTokenKey(tokenKey);
  const ipKey = ipHash(ip);
  const window = fixedWindow(now, RATE_LIMIT_DEFAULTS.pollWindowSeconds);
  const rules: LimitRule[] = [
    {
      key: `${KEY_PREFIX}:poll:token:${tokenHash}:${window.bucket}`,
      limit: RATE_LIMIT_DEFAULTS.pollPerToken,
      amount: 1,
      resetAt: window.resetAt,
      code: "RATE_LIMITED",
    },
    {
      key: `${KEY_PREFIX}:poll:ip:${ipKey}:${window.bucket}`,
      limit: RATE_LIMIT_DEFAULTS.pollPerIp,
      amount: 1,
      resetAt: window.resetAt,
      code: "RATE_LIMITED",
    },
  ];
  return runLimited(rules, now, options);
}

/**
 * DELETE /api/analyze/jobs/[runId].
 * Checks+increments per token-hash (20/5min) and per IP (60/min) atomically.
 * `tokenKey` accepts a raw token or an already-computed SHA-256 hex digest.
 */
export async function deleteRateLimit(
  ip: string,
  tokenKey: string,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const now = resolveNow(options.now);
  if (now === null) return serviceUnavailable(Date.now());
  const tokenHash = normalizeTokenKey(tokenKey);
  const ipKey = ipHash(ip);
  const tokenWindow = fixedWindow(
    now,
    RATE_LIMIT_DEFAULTS.deletePerTokenWindowSeconds,
  );
  const ipWindow = fixedWindow(now, RATE_LIMIT_DEFAULTS.deletePerIpWindowSeconds);
  const rules: LimitRule[] = [
    {
      key: `${KEY_PREFIX}:delete:token:${tokenHash}:${tokenWindow.bucket}`,
      limit: RATE_LIMIT_DEFAULTS.deletePerToken,
      amount: 1,
      resetAt: tokenWindow.resetAt,
      code: "RATE_LIMITED",
    },
    {
      key: `${KEY_PREFIX}:delete:ip:${ipKey}:${ipWindow.bucket}`,
      limit: RATE_LIMIT_DEFAULTS.deletePerIp,
      amount: 1,
      resetAt: ipWindow.resetAt,
      code: "RATE_LIMITED",
    },
  ];
  return runLimited(rules, now, options);
}

/**
 * Failed/missing/invalid bearer auth attempts: per IP 60/min atomically.
 */
export async function authFailureRateLimit(
  ip: string,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const now = resolveNow(options.now);
  if (now === null) return serviceUnavailable(Date.now());
  const ipKey = ipHash(ip);
  const window = fixedWindow(now, RATE_LIMIT_DEFAULTS.authFailureWindowSeconds);
  const rules: LimitRule[] = [
    {
      key: `${KEY_PREFIX}:authfail:ip:${ipKey}:${window.bucket}`,
      limit: RATE_LIMIT_DEFAULTS.authFailurePerIp,
      amount: 1,
      resetAt: window.resetAt,
      code: "RATE_LIMITED",
    },
  ];
  return runLimited(rules, now, options);
}