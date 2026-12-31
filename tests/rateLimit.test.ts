import { beforeEach, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import {
  RATE_LIMIT_DEFAULTS,
  authFailureRateLimit,
  deleteRateLimit,
  hashTokenKey,
  isBackgroundAnalysisEnabled,
  pollRateLimit,
  resetInMemoryRateLimiter,
  submitRateLimit,
  type RateLimitEnv,
  type RateLimitResult,
} from "../lib/rateLimit";

const NOW = Date.UTC(2026, 4, 15, 10, 30, 0); // 2026-05-15T10:30:00Z
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const UPSTASH_URL = "https://fake-upstash.example";
const UPSTASH_TOKEN = "upstash-test-token";

type FakeBehavior =
  | "ok"
  | "network-error"
  | "http-503"
  | "error-field"
  | "bad-json"
  | "bad-result"
  | "hang"
  | "throw-once"
  | ((callIndex: number) => FakeBehavior);

interface RecordedRequest {
  url: string;
  authorization: string | undefined;
  keys: string[];
  args: string[];
  allowed: boolean;
}

interface FakeUpstash {
  store: Map<string, number>;
  requests: RecordedRequest[];
  fetch: typeof fetch;
  env: RateLimitEnv;
}

/**
 * Minimal Upstash REST simulator implementing the EVAL semantics our Lua script
 * relies on: check every (limit, amount) first; only increment when all pass.
 */
function createFakeUpstash(behavior: FakeBehavior = "ok"): FakeUpstash {
  const store = new Map<string, number>();
  const requests: RecordedRequest[] = [];
  let callIndex = 0;

  const fetchImpl = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    callIndex += 1;
    const currentBehavior =
      typeof behavior === "function"
        ? behavior(callIndex)
        : behavior === "throw-once"
          ? callIndex === 1
            ? "network-error"
            : "ok"
          : behavior;

    if (currentBehavior === "network-error") throw new Error("connect ECONNREFUSED");
    if (currentBehavior === "http-503") {
      return new Response("upstream unavailable", { status: 503 });
    }
    if (currentBehavior === "error-field") {
      return new Response(JSON.stringify({ error: "ERR eval failed" }), { status: 200 });
    }
    if (currentBehavior === "bad-json") {
      return new Response("not-json", { status: 200 });
    }
    if (currentBehavior === "bad-result") {
      return new Response(JSON.stringify({ result: ["oops"] }), { status: 200 });
    }
    if (currentBehavior === "hang") {
      return await new Promise<Response>((_, reject) => {
        const signal = init?.signal;
        if (signal?.aborted) {
          reject(new Error("aborted"));
          return;
        }
        signal?.addEventListener("abort", () => reject(new Error("aborted")), { once: true });
      });
    }

    const headers = (init?.headers ?? {}) as Record<string, string>;
    const authorization = headers.Authorization ?? headers.authorization;
    const json = (result: unknown, status = 200) =>
      new Response(JSON.stringify({ result }), {
        status,
        headers: { "Content-Type": "application/json" },
      });

    let command: unknown;
    try {
      command = JSON.parse(String(init?.body));
    } catch {
      return new Response(JSON.stringify({ error: "bad request body" }), { status: 400 });
    }
    if (!Array.isArray(command) || command[0] !== "EVAL" || typeof command[1] !== "string") {
      return new Response(JSON.stringify({ error: "expected EVAL" }), { status: 400 });
    }
    const numKeys = Number(command[2]);
    if (!Number.isInteger(numKeys) || numKeys < 1 || command.length !== 3 + numKeys + numKeys * 3) {
      return new Response(JSON.stringify({ error: "bad EVAL arity" }), { status: 400 });
    }
    const keys = command.slice(3, 3 + numKeys) as string[];
    const args = command.slice(3 + numKeys) as string[];
    const rules = keys.map((key, i) => ({
      key,
      ttlMs: Number(args[i * 3]),
      amount: Number(args[i * 3 + 1]),
      limit: Number(args[i * 3 + 2]),
    }));
    if (rules.some((r) => !Number.isFinite(r.ttlMs) || !Number.isFinite(r.amount) || !Number.isFinite(r.limit))) {
      return new Response(JSON.stringify({ error: "bad EVAL args" }), { status: 400 });
    }

    const current = rules.map((rule) => store.get(rule.key) ?? 0);
    let violated = -1;
    for (let i = 0; i < rules.length; i++) {
      if (current[i] + rules[i].amount > rules[i].limit) {
        violated = i;
        break;
      }
    }
    let result: number[];
    if (violated >= 0) {
      result = [0, violated + 1];
      requests.push({ url: String(input), authorization, keys, args, allowed: false });
      return json(result);
    }
    const remaining: number[] = [];
    for (let i = 0; i < rules.length; i++) {
      const newValue = current[i] + rules[i].amount;
      store.set(rules[i].key, newValue);
      remaining.push(rules[i].limit - newValue);
    }
    result = [1, 0, ...remaining];
    requests.push({ url: String(input), authorization, keys, args, allowed: true });
    return json(result);
  };

  return {
    store,
    requests,
    fetch: fetchImpl as typeof fetch,
    env: {
      NODE_ENV: "production",
      UPSTASH_REDIS_REST_URL: UPSTASH_URL,
      UPSTASH_REDIS_REST_TOKEN: UPSTASH_TOKEN,
    },
  };
}

function withFake(
  fake: FakeUpstash,
  overrides: RateLimitEnv = {},
  now = NOW,
): { env: RateLimitEnv; fetch: typeof fetch; now: number } {
  return { env: { ...fake.env, ...overrides }, fetch: fake.fetch, now };
}

function storeValue(fake: FakeUpstash, keyPart: string): number | undefined {
  const key = [...fake.store.keys()].find((k) => k.includes(keyPart));
  return key === undefined ? undefined : fake.store.get(key);
}

function expectServiceUnavailable(result: RateLimitResult, now = NOW): void {
  expect(result.allowed).toBe(false);
  expect(result.code).toBe("SERVICE_UNAVAILABLE");
  expect(result.limit).toBe(0);
  expect(result.remaining).toBe(0);
  expect(result.retryAfterSeconds).toBeGreaterThan(0);
  expect(result.resetAt).toBe(now + result.retryAfterSeconds * 1000);
}

const neverFetch = (async () => {
  throw new Error("fetch must not be called");
}) as unknown as typeof fetch;

beforeEach(() => {
  resetInMemoryRateLimiter();
});

describe("production fails closed on Redis config or errors", () => {
  test("missing Upstash env returns SERVICE_UNAVAILABLE for every operation", async () => {
    const options = { env: { NODE_ENV: "production" } as RateLimitEnv, fetch: neverFetch, now: NOW };
    expectServiceUnavailable(await submitRateLimit("203.0.113.1", 1000, options));
    expectServiceUnavailable(await pollRateLimit("203.0.113.1", "token.abc", options));
    expectServiceUnavailable(await deleteRateLimit("203.0.113.1", "token.abc", options));
    expectServiceUnavailable(await authFailureRateLimit("203.0.113.1", options));
  });

  test("supports Marketplace KV_REST_API_* names when UPSTASH_* is absent", async () => {
    const fake = createFakeUpstash();
    const result = await submitRateLimit("203.0.113.1", 1000, {
      env: {
        NODE_ENV: "production",
        KV_REST_API_URL: UPSTASH_URL,
        KV_REST_API_TOKEN: UPSTASH_TOKEN,
      },
      fetch: fake.fetch,
      now: NOW,
    });
    expect(result.allowed).toBe(true);
    expect(fake.requests).toHaveLength(1);
  });

  test("missing token, missing URL, invalid URL, or bad protocol fail closed", async () => {
    const badEnvs: RateLimitEnv[] = [
      { NODE_ENV: "production", UPSTASH_REDIS_REST_URL: UPSTASH_URL },
      { NODE_ENV: "production", UPSTASH_REDIS_REST_URL: UPSTASH_URL, UPSTASH_REDIS_REST_TOKEN: "  " },
      { NODE_ENV: "production", UPSTASH_REDIS_REST_TOKEN: UPSTASH_TOKEN },
      { NODE_ENV: "production", UPSTASH_REDIS_REST_URL: "not a url", UPSTASH_REDIS_REST_TOKEN: UPSTASH_TOKEN },
      { NODE_ENV: "production", UPSTASH_REDIS_REST_URL: "ftp://fake.example", UPSTASH_REDIS_REST_TOKEN: UPSTASH_TOKEN },
      { NODE_ENV: "production", UPSTASH_REDIS_REST_URL: "   ", UPSTASH_REDIS_REST_TOKEN: UPSTASH_TOKEN },
    ];
    for (const env of badEnvs) {
      const result = await submitRateLimit("203.0.113.1", 1000, { env, fetch: neverFetch, now: NOW });
      expectServiceUnavailable(result);
    }
  });

  test("Redis network error fails closed (production and misconfigured dev)", async () => {
    const fake = createFakeUpstash("network-error");
    const result = await submitRateLimit("203.0.113.1", 1000, withFake(fake));
    expectServiceUnavailable(result);

    const devResult = await submitRateLimit("203.0.113.1", 1000, {
      env: { ...fake.env, NODE_ENV: "development" },
      fetch: fake.fetch,
      now: NOW,
    });
    expectServiceUnavailable(devResult);
  });

  test("HTTP error, Upstash error field, bad JSON, and malformed results fail closed", async () => {
    for (const behavior of ["http-503", "error-field", "bad-json", "bad-result"] as const) {
      const fake = createFakeUpstash(behavior);
      const result = await authFailureRateLimit("203.0.113.1", withFake(fake));
      expectServiceUnavailable(result);
      expect(fake.requests).toHaveLength(0);
    }
  });

  test("request timeout aborts hung fetch and fails closed", async () => {
    const fake = createFakeUpstash("hang");
    const started = Date.now();
    const result = await pollRateLimit("203.0.113.1", "token.abc", {
      ...withFake(fake),
      timeoutMs: 25,
    });
    expectServiceUnavailable(result);
    expect(Date.now() - started).toBeLessThan(2000);
  });

  test("a failed call never succeeds silently and does not fall back to memory", async () => {
    const fake = createFakeUpstash("throw-once");
    const first = await submitRateLimit("203.0.113.1", 1000, withFake(fake));
    expectServiceUnavailable(first);
    const second = await submitRateLimit("203.0.113.1", 1000, withFake(fake));
    expect(second.allowed).toBe(true);
  });
});

describe("development/test in-memory fallback", () => {
  test("uses in-memory limiter only when Upstash env is absent (fetch not called)", async () => {
    for (const env of [{}, { NODE_ENV: "test" }, { NODE_ENV: "development" }] as RateLimitEnv[]) {
      resetInMemoryRateLimiter();
      const options = { env, fetch: neverFetch, now: NOW };
      for (let i = 0; i < 6; i++) {
        const result = await submitRateLimit("198.51.100.9", 2048, options);
        expect(result.allowed).toBe(true);
        expect(result.limit).toBe(6);
        expect(result.remaining).toBe(5 - i);
        expect(result.code).toBeUndefined();
        expect(result.retryAfterSeconds).toBe(0);
        expect(result.resetAt).toBe(NOW + 5 * MINUTE);
      }
      const denied = await submitRateLimit("198.51.100.9", 2048, options);
      expect(denied).toEqual({
        allowed: false,
        code: "RATE_LIMITED",
        limit: 6,
        remaining: 0,
        resetAt: NOW + 5 * MINUTE,
        retryAfterSeconds: 300,
      });
    }
  });

  test("denied in-memory request consumes none of the other budgets", async () => {
    const options = {
      env: { ANALYZE_IP_LIMIT: "2", ANALYZE_DAILY_JOBS: "3" } as RateLimitEnv,
      fetch: neverFetch,
      now: NOW,
    };
    expect((await submitRateLimit("198.51.100.1", 100, options)).allowed).toBe(true);
    expect((await submitRateLimit("198.51.100.1", 100, options)).allowed).toBe(true);
    const deniedIp = await submitRateLimit("198.51.100.1", 100, options);
    expect(deniedIp.allowed).toBe(false);
    expect(deniedIp.code).toBe("RATE_LIMITED");

    const thirdJob = await submitRateLimit("198.51.100.2", 100, options);
    expect(thirdJob.allowed).toBe(true);
    const deniedDaily = await submitRateLimit("198.51.100.3", 100, options);
    expect(deniedDaily.allowed).toBe(false);
    expect(deniedDaily.code).toBe("DAILY_JOB_QUOTA");
    expect(deniedDaily.limit).toBe(3);
    expect(deniedDaily.remaining).toBe(0);
  });

  test("reset helper clears in-memory state and windows roll over with the clock", async () => {
    const options = { env: {} as RateLimitEnv, fetch: neverFetch, now: NOW };
    for (let i = 0; i < 6; i++) {
      expect((await submitRateLimit("198.51.100.3", 100, options)).allowed).toBe(true);
    }
    expect((await submitRateLimit("198.51.100.3", 100, options)).allowed).toBe(false);

    resetInMemoryRateLimiter();
    expect((await submitRateLimit("198.51.100.3", 100, options)).allowed).toBe(true);

    for (let i = 0; i < 5; i++) {
      expect((await submitRateLimit("198.51.100.3", 100, options)).allowed).toBe(true);
    }
    expect((await submitRateLimit("198.51.100.3", 100, options)).allowed).toBe(false);

    const nextWindow = { env: {} as RateLimitEnv, fetch: neverFetch, now: NOW + 5 * MINUTE };
    expect((await submitRateLimit("198.51.100.3", 100, nextWindow)).allowed).toBe(true);
  });
});
describe("Upstash submit limits and global budgets", () => {
  test("sends one atomic EVAL per submit with hashed keys and documented defaults", async () => {
    const fake = createFakeUpstash();
    const result = await submitRateLimit("203.0.113.7", 5000, withFake(fake));

    expect(result.allowed).toBe(true);
    expect(result.limit).toBe(6);
    expect(result.remaining).toBe(5);
    expect(result.resetAt).toBe(NOW + 5 * MINUTE);
    expect(result.retryAfterSeconds).toBe(0);
    expect(result.code).toBeUndefined();

    expect(fake.requests).toHaveLength(1);
    const request = fake.requests[0];
    expect(request.url).toBe(UPSTASH_URL);
    expect(request.authorization).toBe(`Bearer ${UPSTASH_TOKEN}`);
    expect(request.keys).toHaveLength(5);
    expect(request.args).toHaveLength(15);
    expect(request.keys.some((k) => k.includes("203.0.113.7"))).toBe(false);
    expect(request.keys.some((k) => k.includes(":submit:ip:"))).toBe(true);
    expect(request.keys.some((k) => k.includes(":jobs:day:20260515"))).toBe(true);
    expect(request.keys.some((k) => k.includes(":jobs:month:202605"))).toBe(true);
    expect(request.keys.some((k) => k.includes(":bytes:day:20260515"))).toBe(true);
    expect(request.keys.some((k) => k.includes(":bytes:month:202605"))).toBe(true);

    const triples = [0, 1, 2, 3, 4].map((i) => request.args.slice(i * 3, i * 3 + 3));
    expect(triples.map((t) => Number(t[0])).every((ttl) => ttl > 0)).toBe(true);
    expect(triples.map((t) => t[1])).toEqual(["1", "1", "1", "5000", "5000"]);
    expect(triples.map((t) => t[2])).toEqual([
      "6",
      "40",
      "600",
      String(10 * 1024 * 1024),
      String(250 * 1024 * 1024),
    ]);
    expect(fake.store.size).toBe(5);
  });

  test("per-IP limit 6 per 5 minutes; denied request increments nothing", async () => {
    const fake = createFakeUpstash();
    const options = withFake(fake);
    for (let i = 0; i < 6; i++) {
      const result = await submitRateLimit("203.0.113.10", 100, options);
      expect(result.allowed).toBe(true);
      expect(result.limit).toBe(6);
      expect(result.remaining).toBe(5 - i);
      expect(result.resetAt).toBe(NOW + 5 * MINUTE);
    }
    const sizeBeforeDeny = fake.store.size;
    const denied = await submitRateLimit("203.0.113.10", 100, options);
    expect(denied).toEqual({
      allowed: false,
      code: "RATE_LIMITED",
      limit: 6,
      remaining: 0,
      resetAt: NOW + 5 * MINUTE,
      retryAfterSeconds: 300,
    });
    expect(fake.store.size).toBe(sizeBeforeDeny);
    expect(storeValue(fake, ":jobs:day:")).toBe(6);
    expect(storeValue(fake, ":bytes:day:")).toBe(600);

    const otherIp = await submitRateLimit("203.0.113.11", 100, options);
    expect(otherIp.allowed).toBe(true);
    expect(storeValue(fake, ":jobs:day:")).toBe(7);

    const nextWindow = withFake(fake, {}, NOW + 5 * MINUTE);
    const afterReset = await submitRateLimit("203.0.113.10", 100, nextWindow);
    expect(afterReset.allowed).toBe(true);
    // New 5-minute IP bucket allows the request again (1 hit in the new bucket).
    const ip10Hash = createHash("sha256").update("203.0.113.10", "utf8").digest("hex");
    const ipKeys = [...fake.store.keys()].filter((k) =>
      k.includes(`:submit:ip:${ip10Hash}:`),
    );
    expect(ipKeys).toHaveLength(2);
    expect(ipKeys.map((k) => fake.store.get(k))).toEqual([6, 1]);
    expect(afterReset.resetAt).toBe(Date.UTC(2026, 4, 16));
  });

  test("daily job budget 40/day (env override) denies atomically and resets at UTC midnight", async () => {
    const fake = createFakeUpstash();
    const options = withFake(fake, { ANALYZE_DAILY_JOBS: "2", ANALYZE_IP_LIMIT: "10" });
    const midnight = Date.UTC(2026, 4, 16);

    const first = await submitRateLimit("203.0.113.20", 100, options);
    expect(first.allowed).toBe(true);
    expect(first.limit).toBe(2);
    expect(first.remaining).toBe(1);
    expect(first.resetAt).toBe(midnight);

    const second = await submitRateLimit("203.0.113.21", 100, options);
    expect(second.allowed).toBe(true);
    expect(second.limit).toBe(2);
    expect(second.remaining).toBe(0);
    expect(second.resetAt).toBe(midnight);

    const sizeBeforeDeny = fake.store.size;
    const denied = await submitRateLimit("203.0.113.22", 100, options);
    expect(denied).toEqual({
      allowed: false,
      code: "DAILY_JOB_QUOTA",
      limit: 2,
      remaining: 0,
      resetAt: midnight,
      retryAfterSeconds: (midnight - NOW) / 1000,
    });
    expect(fake.store.size).toBe(sizeBeforeDeny);
    expect(storeValue(fake, ":jobs:day:")).toBe(2);
    expect(storeValue(fake, ":bytes:day:")).toBe(200);

    const nextDay = withFake(fake, { ANALYZE_DAILY_JOBS: "2", ANALYZE_IP_LIMIT: "10" }, midnight);
    const afterMidnight = await submitRateLimit("203.0.113.23", 100, nextDay);
    expect(afterMidnight.allowed).toBe(true);
    expect(storeValue(fake, ":jobs:day:20260516")).toBe(1);
  });

  test("monthly job budget 600/month (env override) persists across days and resets on UTC month rollover", async () => {
    const fake = createFakeUpstash();
    const overrides = {
      ANALYZE_DAILY_JOBS: "100",
      ANALYZE_MONTHLY_JOBS: "3",
      ANALYZE_IP_LIMIT: "10",
    };
    const options = withFake(fake, overrides);
    const monthReset = Date.UTC(2026, 5, 1);

    for (let i = 0; i < 3; i++) {
      const result = await submitRateLimit(`203.0.113.${30 + i}`, 100, options);
      expect(result.allowed).toBe(true);
    }
    const denied = await submitRateLimit("203.0.113.40", 100, options);
    expect(denied).toEqual({
      allowed: false,
      code: "MONTHLY_JOB_QUOTA",
      limit: 3,
      remaining: 0,
      resetAt: monthReset,
      retryAfterSeconds: (monthReset - NOW) / 1000,
    });
    expect(storeValue(fake, ":jobs:day:")).toBe(3);
    expect(storeValue(fake, ":jobs:month:")).toBe(3);

    const nextDay = withFake(fake, overrides, NOW + DAY);
    const stillBlocked = await submitRateLimit("203.0.113.41", 100, nextDay);
    expect(stillBlocked.allowed).toBe(false);
    expect(stillBlocked.code).toBe("MONTHLY_JOB_QUOTA");
    expect(stillBlocked.resetAt).toBe(monthReset);
    expect(stillBlocked.retryAfterSeconds).toBe((monthReset - (NOW + DAY)) / 1000);
    expect(fake.store.has("nupcal:{rl}:v1:jobs:day:20260516")).toBe(false);

    const nextMonth = withFake(fake, overrides, monthReset);
    const afterMonth = await submitRateLimit("203.0.113.42", 100, nextMonth);
    expect(afterMonth.allowed).toBe(true);
    expect(storeValue(fake, ":jobs:month:202606")).toBe(1);
  });

  test("daily and monthly byte budgets are atomic and count request body bytes", async () => {
    const fake = createFakeUpstash();
    const overrides = {
      ANALYZE_DAILY_BYTES: "1000",
      ANALYZE_MONTHLY_BYTES: "1500",
      ANALYZE_DAILY_JOBS: "100",
      ANALYZE_MONTHLY_JOBS: "100",
      ANALYZE_IP_LIMIT: "10",
    };
    const dayReset = Date.UTC(2026, 4, 16);
    const monthReset = Date.UTC(2026, 5, 1);
    const options = withFake(fake, overrides);

    const first = await submitRateLimit("203.0.113.60", 600, options);
    expect(first.allowed).toBe(true);
    expect(first.limit).toBe(1000);
    expect(first.remaining).toBe(400);
    expect(first.resetAt).toBe(dayReset);
    expect(storeValue(fake, ":bytes:day:")).toBe(600);

    const sizeBeforeDeny = fake.store.size;
    const deniedDaily = await submitRateLimit("203.0.113.60", 600, options);
    expect(deniedDaily).toEqual({
      allowed: false,
      code: "DAILY_BYTE_QUOTA",
      limit: 1000,
      remaining: 0,
      resetAt: dayReset,
      retryAfterSeconds: (dayReset - NOW) / 1000,
    });
    expect(fake.store.size).toBe(sizeBeforeDeny);
    expect(storeValue(fake, ":jobs:day:")).toBe(1);
    expect(storeValue(fake, ":bytes:day:")).toBe(600);
    expect(storeValue(fake, ":bytes:month:")).toBe(600);

    const day2Now = NOW + DAY;
    const day2 = withFake(fake, overrides, day2Now);
    const secondDay = await submitRateLimit("203.0.113.61", 600, day2);
    expect(secondDay.allowed).toBe(true);
    expect(secondDay.limit).toBe(1500);
    expect(secondDay.remaining).toBe(300);
    expect(secondDay.resetAt).toBe(monthReset);
    expect(storeValue(fake, ":bytes:day:20260516")).toBe(600);
    expect(storeValue(fake, ":bytes:month:")).toBe(1200);

    const deniedMonthly = await submitRateLimit("203.0.113.61", 400, day2);
    expect(deniedMonthly).toEqual({
      allowed: false,
      code: "MONTHLY_BYTE_QUOTA",
      limit: 1500,
      remaining: 0,
      resetAt: monthReset,
      retryAfterSeconds: (monthReset - day2Now) / 1000,
    });
    expect(storeValue(fake, ":bytes:day:20260516")).toBe(600);
    expect(storeValue(fake, ":bytes:month:")).toBe(1200);
    expect(storeValue(fake, ":jobs:day:20260516")).toBe(1);

    const toMonthlyLimit = await submitRateLimit("203.0.113.61", 300, day2);
    expect(toMonthlyLimit.allowed).toBe(true);
    expect(toMonthlyLimit.limit).toBe(1500);
    expect(toMonthlyLimit.remaining).toBe(0);
    expect(toMonthlyLimit.resetAt).toBe(monthReset);
    expect(storeValue(fake, ":bytes:month:")).toBe(1500);
    expect(storeValue(fake, ":bytes:day:20260516")).toBe(900);

    const oneByteOver = await submitRateLimit("203.0.113.61", 1, day2);
    expect(oneByteOver.allowed).toBe(false);
    expect(oneByteOver.code).toBe("MONTHLY_BYTE_QUOTA");
    expect(storeValue(fake, ":bytes:day:20260516")).toBe(900);

    const zeroBytes = await submitRateLimit("203.0.113.61", 0, day2);
    expect(zeroBytes.allowed).toBe(true);
    expect(storeValue(fake, ":bytes:month:")).toBe(1500);

    const nextMonth = withFake(fake, overrides, monthReset);
    const afterReset = await submitRateLimit("203.0.113.62", 1000, nextMonth);
    expect(afterReset.allowed).toBe(true);
    expect(storeValue(fake, ":bytes:month:202606")).toBe(1000);
  });

  test("env numeric overrides trim whitespace and fall back to defaults when invalid", async () => {
    const fake = createFakeUpstash();
    const options = withFake(fake, {
      ANALYZE_IP_LIMIT: " 2 ",
      ANALYZE_DAILY_JOBS: "abc",
      ANALYZE_MONTHLY_JOBS: "0",
      ANALYZE_DAILY_BYTES: "-5",
      ANALYZE_MONTHLY_BYTES: "1.5",
    });
    expect((await submitRateLimit("203.0.113.70", 10, options)).allowed).toBe(true);
    expect((await submitRateLimit("203.0.113.70", 10, options)).allowed).toBe(true);
    const denied = await submitRateLimit("203.0.113.70", 10, options);
    expect(denied.allowed).toBe(false);
    expect(denied.code).toBe("RATE_LIMITED");
    expect(denied.limit).toBe(2);
    const args = fake.requests[0].args;
    expect(args[2]).toBe("2");
    expect(args[5]).toBe("40");
    expect(args[8]).toBe("600");
    expect(args[11]).toBe(String(10 * 1024 * 1024));
    expect(args[14]).toBe(String(250 * 1024 * 1024));
  });

  test("concurrent submits cannot exceed the per-IP limit", async () => {
    const fake = createFakeUpstash();
    const options = withFake(fake);
    const results = await Promise.all(
      Array.from({ length: 10 }, () => submitRateLimit("203.0.113.80", 100, options)),
    );
    expect(results.filter((r) => r.allowed)).toHaveLength(6);
    const denied = results.filter((r) => !r.allowed);
    expect(denied).toHaveLength(4);
    expect(denied.every((r) => r.code === "RATE_LIMITED")).toBe(true);
    expect(storeValue(fake, ":jobs:day:")).toBe(6);
  });
});
describe("Upstash poll, delete, and auth-failure limits", () => {
  test("poll: 90/min per token hash + 180/min per IP, raw tokens hashed and never used as keys", async () => {
    const fake = createFakeUpstash();
    const options = withFake(fake);
    const rawTokenA = "raw-token-A.payload";
    for (let i = 0; i < 90; i++) {
      const result = await pollRateLimit("203.0.113.30", rawTokenA, options);
      expect(result.allowed).toBe(true);
    }
    const deniedToken = await pollRateLimit("203.0.113.30", rawTokenA, options);
    expect(deniedToken).toEqual({
      allowed: false,
      code: "RATE_LIMITED",
      limit: 90,
      remaining: 0,
      resetAt: NOW + MINUTE,
      retryAfterSeconds: 60,
    });
    expect(storeValue(fake, ":poll:token:")).toBe(90);
    expect(storeValue(fake, ":poll:ip:")).toBe(90);

    const tokenB = hashTokenKey("raw-token-B.payload");
    for (let i = 0; i < 90; i++) {
      const result = await pollRateLimit("203.0.113.30", tokenB, options);
      expect(result.allowed).toBe(true);
    }
    expect(storeValue(fake, ":poll:ip:")).toBe(180);

    const rawTokenC = "raw-token-C.payload";
    const tokenCHash = hashTokenKey(rawTokenC);
    const deniedIp = await pollRateLimit("203.0.113.30", rawTokenC, options);
    expect(deniedIp).toEqual({
      allowed: false,
      code: "RATE_LIMITED",
      limit: 180,
      remaining: 0,
      resetAt: NOW + MINUTE,
      retryAfterSeconds: 60,
    });
    expect(storeValue(fake, ":poll:ip:")).toBe(180);
    expect(fake.store.has(`nupcal:{rl}:v1:poll:token:${tokenCHash}:${Math.floor(NOW / MINUTE)}`)).toBe(false);

    expect((await pollRateLimit("203.0.113.31", rawTokenC, options)).allowed).toBe(true);

    const nextMinute = withFake(fake, {}, NOW + MINUTE);
    const afterReset = await pollRateLimit("203.0.113.30", rawTokenA, nextMinute);
    expect(afterReset.allowed).toBe(true);
    expect(afterReset.limit).toBe(90);
    expect(afterReset.resetAt).toBe(NOW + 2 * MINUTE);

    const raw = "raw-token-X.payload";
    const hash = hashTokenKey(raw);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).toBe(createHash("sha256").update(raw, "utf8").digest("hex"));

    const freshRaw = createFakeUpstash();
    await pollRateLimit("203.0.113.40", raw, withFake(freshRaw));
    const keysRaw = freshRaw.requests[0].keys;
    expect(keysRaw.some((k) => k.includes(raw))).toBe(false);
    expect(keysRaw.some((k) => k.includes(`:poll:token:${hash}:`))).toBe(true);

    const freshHash = createFakeUpstash();
    await pollRateLimit("203.0.113.40", hash, withFake(freshHash));
    expect(freshHash.requests[0].keys).toEqual(keysRaw);
  });

  test("delete: 20 per 5 minutes per token hash + 60 per minute per IP", async () => {
    const fake = createFakeUpstash();
    const options = withFake(fake);
    const tokenA = hashTokenKey("delete-token-A");
    for (let i = 0; i < 20; i++) {
      const result = await deleteRateLimit("203.0.113.50", tokenA, options);
      expect(result.allowed).toBe(true);
    }
    const deniedToken = await deleteRateLimit("203.0.113.50", tokenA, options);
    expect(deniedToken).toEqual({
      allowed: false,
      code: "RATE_LIMITED",
      limit: 20,
      remaining: 0,
      resetAt: NOW + 5 * MINUTE,
      retryAfterSeconds: 300,
    });
    expect(storeValue(fake, ":delete:ip:")).toBe(20);

    for (const name of ["delete-token-B", "delete-token-C"]) {
      for (let i = 0; i < 20; i++) {
        const result = await deleteRateLimit("203.0.113.50", hashTokenKey(name), options);
        expect(result.allowed).toBe(true);
      }
    }
    expect(storeValue(fake, ":delete:ip:")).toBe(60);

    const fourthHash = hashTokenKey("delete-token-D");
    const deniedIp = await deleteRateLimit("203.0.113.50", fourthHash, options);
    expect(deniedIp).toEqual({
      allowed: false,
      code: "RATE_LIMITED",
      limit: 60,
      remaining: 0,
      resetAt: NOW + MINUTE,
      retryAfterSeconds: 60,
    });
    expect(storeValue(fake, ":delete:ip:")).toBe(60);
    expect(
      [...fake.store.keys()].some((k) => k.includes(`:delete:token:${fourthHash}:`)),
    ).toBe(false);

    const nextMinute = withFake(fake, {}, NOW + MINUTE);
    expect((await deleteRateLimit("203.0.113.50", fourthHash, nextMinute)).allowed).toBe(true);

    const nextFiveMinutes = withFake(fake, {}, NOW + 5 * MINUTE);
    expect((await deleteRateLimit("203.0.113.50", tokenA, nextFiveMinutes)).allowed).toBe(true);
  });

  test("auth failures: 60/min per IP with reset on the next minute", async () => {
    const fake = createFakeUpstash();
    const options = withFake(fake);
    for (let i = 0; i < 60; i++) {
      const result = await authFailureRateLimit("203.0.113.90", options);
      expect(result.allowed).toBe(true);
      expect(result.limit).toBe(60);
      expect(result.remaining).toBe(59 - i);
    }
    const denied = await authFailureRateLimit("203.0.113.90", options);
    expect(denied).toEqual({
      allowed: false,
      code: "RATE_LIMITED",
      limit: 60,
      remaining: 0,
      resetAt: NOW + MINUTE,
      retryAfterSeconds: 60,
    });
    expect(storeValue(fake, ":authfail:ip:")).toBe(60);
    expect((await authFailureRateLimit("203.0.113.91", options)).allowed).toBe(true);

    const nextMinute = withFake(fake, {}, NOW + MINUTE);
    expect((await authFailureRateLimit("203.0.113.90", nextMinute)).allowed).toBe(true);
  });
});

describe("kill switch and locked defaults", () => {
  test("isBackgroundAnalysisEnabled reads BACKGROUND_ANALYSIS_ENABLED (default true)", () => {
    expect(isBackgroundAnalysisEnabled({})).toBe(true);
    expect(isBackgroundAnalysisEnabled({ BACKGROUND_ANALYSIS_ENABLED: "true" })).toBe(true);
    expect(isBackgroundAnalysisEnabled({ BACKGROUND_ANALYSIS_ENABLED: "1" })).toBe(true);
    expect(isBackgroundAnalysisEnabled({ BACKGROUND_ANALYSIS_ENABLED: "" })).toBe(true);
    expect(isBackgroundAnalysisEnabled({ BACKGROUND_ANALYSIS_ENABLED: "false" })).toBe(false);
    expect(isBackgroundAnalysisEnabled({ BACKGROUND_ANALYSIS_ENABLED: " FALSE " })).toBe(false);
    expect(isBackgroundAnalysisEnabled({ BACKGROUND_ANALYSIS_ENABLED: "False" })).toBe(false);

    const previous = process.env.BACKGROUND_ANALYSIS_ENABLED;
    try {
      delete process.env.BACKGROUND_ANALYSIS_ENABLED;
      expect(isBackgroundAnalysisEnabled()).toBe(true);
      process.env.BACKGROUND_ANALYSIS_ENABLED = "false";
      expect(isBackgroundAnalysisEnabled()).toBe(false);
    } finally {
      if (previous === undefined) delete process.env.BACKGROUND_ANALYSIS_ENABLED;
      else process.env.BACKGROUND_ANALYSIS_ENABLED = previous;
    }
  });

  test("default limits match plan section 5.5", () => {
    expect(RATE_LIMIT_DEFAULTS).toMatchObject({
      submitPerIp: 6,
      submitWindowSeconds: 300,
      dailyJobs: 40,
      monthlyJobs: 600,
      dailyBytes: 10 * 1024 * 1024,
      monthlyBytes: 250 * 1024 * 1024,
      pollPerToken: 90,
      pollPerIp: 180,
      pollWindowSeconds: 60,
      deletePerToken: 20,
      deletePerTokenWindowSeconds: 300,
      deletePerIp: 60,
      deletePerIpWindowSeconds: 60,
      authFailurePerIp: 60,
      authFailureWindowSeconds: 60,
    });
  });
});