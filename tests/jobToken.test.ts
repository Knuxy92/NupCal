import { describe, expect, test } from "bun:test";
import { createHmac } from "node:crypto";
import {
  JOB_TOKEN_DEFAULT_TTL_SECONDS,
  JOB_TOKEN_MIN_SECRET_LENGTH,
  JobTokenConfigError,
  createJobId,
  extractBearerToken,
  signJobToken,
  verifyJobToken,
  type JobTokenClaims,
  type JobTokenMode,
} from "../lib/jobToken";

const SECRET = "test-secret-0123456789-abcdefghijklmnopqrstuvwxyz";
const OTHER_SECRET = "other-secret-0123456789-abcdefghijklmnopqrstuvwxyz";
const NOW = 1_800_000_000;

function signRaw(payload: unknown, secret = SECRET): string {
  const payloadPart = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = createHmac("sha256", secret)
    .update(payloadPart, "ascii")
    .digest("base64url");
  return `${payloadPart}.${signature}`;
}

function decodePayload(token: string): unknown {
  const payloadPart = token.split(".")[0];
  return JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
}

function withEnvSecret<T>(value: string | undefined, fn: () => T): T {
  const previous = process.env.JOB_TOKEN_SECRET;
  try {
    if (value === undefined) delete process.env.JOB_TOKEN_SECRET;
    else process.env.JOB_TOKEN_SECRET = value;
    return fn();
  } finally {
    if (previous === undefined) delete process.env.JOB_TOKEN_SECRET;
    else process.env.JOB_TOKEN_SECRET = previous;
  }
}

describe("createJobId", () => {
  test("produces job_ + 8 lowercase hex chars", () => {
    const ids = Array.from({ length: 50 }, () => createJobId());
    for (const id of ids) {
      expect(id).toMatch(/^job_[0-9a-f]{8}$/);
    }
    expect(new Set(ids).size).toBeGreaterThan(40);
  });
});

describe("signJobToken", () => {
  test("signs default 24h claims with payload.signature format", () => {
    const signed = signJobToken(
      { runId: "run_abc123", jobId: "job_deadbeef", mode: "food" },
      { secret: SECRET, now: NOW },
    );

    expect(signed.expiresAt).toBe((NOW + JOB_TOKEN_DEFAULT_TTL_SECONDS) * 1000);
    expect(signed.expiresAt).toBe((NOW + 86_400) * 1000);

    const parts = signed.token.split(".");
    expect(parts).toHaveLength(2);
    expect(parts[0]).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(parts[1]).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(Buffer.from(parts[1], "base64url").length).toBe(32);

    expect(decodePayload(signed.token)).toEqual({
      v: 1,
      runId: "run_abc123",
      jobId: "job_deadbeef",
      mode: "food",
      iat: NOW,
      exp: NOW + 86_400,
    } satisfies JobTokenClaims);

    const expectedSignature = createHmac("sha256", SECRET)
      .update(parts[0], "ascii")
      .digest("base64url");
    expect(parts[1]).toBe(expectedSignature);
  });

  test("supports custom ttl and all modes", () => {
    for (const mode of ["food", "label", "text"] as const) {
      const signed = signJobToken(
        { runId: `run_${mode}`, jobId: "job_0123abcd", mode },
        { secret: SECRET, now: NOW, ttl: 120 },
      );
      expect(signed.expiresAt).toBe((NOW + 120) * 1000);
      const verified = verifyJobToken(signed.token, {
        secret: SECRET,
        now: NOW + 119,
        expectedRunId: `run_${mode}`,
        expectedMode: mode,
      });
      expect(verified.ok).toBe(true);
      if (verified.ok) {
        expect(verified.claims.exp).toBe(NOW + 120);
        expect(verified.claims.mode).toBe(mode);
      }
    }
  });

  test("reads JOB_TOKEN_SECRET from env when no secret option is passed", () => {
    const signed = withEnvSecret(SECRET, () =>
      signJobToken({ runId: "run_env", jobId: "job_aaaaaaaa", mode: "label" }, { now: NOW }),
    );
    const verified = withEnvSecret(SECRET, () =>
      verifyJobToken(signed.token, { now: NOW + 1, expectedRunId: "run_env" }),
    );
    expect(verified.ok).toBe(true);
  });

  test("accepts a secret of exactly the minimum length", () => {
    const exact = "s".repeat(JOB_TOKEN_MIN_SECRET_LENGTH);
    const signed = signJobToken(
      { runId: "run_min", jobId: "job_bbbbbbbb", mode: "text" },
      { secret: exact, now: NOW },
    );
    const verified = verifyJobToken(signed.token, { secret: exact, now: NOW });
    expect(verified.ok).toBe(true);
  });

  test("rejects invalid inputs", () => {
    const base = { runId: "run_x", jobId: "job_cccccccc", mode: "food" as JobTokenMode };
    expect(() => signJobToken({ ...base, runId: "" }, { secret: SECRET, now: NOW })).toThrow(TypeError);
    expect(() => signJobToken({ ...base, runId: "   " }, { secret: SECRET, now: NOW })).toThrow(TypeError);
    expect(() => signJobToken({ ...base, jobId: "" }, { secret: SECRET, now: NOW })).toThrow(TypeError);
    expect(() =>
      signJobToken({ ...base, mode: "video" as unknown as JobTokenMode }, { secret: SECRET, now: NOW }),
    ).toThrow(TypeError);
    expect(() => signJobToken(base, { secret: SECRET, now: -1 })).toThrow(RangeError);
    expect(() => signJobToken(base, { secret: SECRET, now: Number.NaN })).toThrow(RangeError);
    expect(() => signJobToken(base, { secret: SECRET, now: NOW, ttl: 0 })).toThrow(RangeError);
    expect(() => signJobToken(base, { secret: SECRET, now: NOW, ttl: -10 })).toThrow(RangeError);
    expect(() => signJobToken(base, { secret: SECRET, now: NOW, ttl: 1.5 })).toThrow(RangeError);
  });
});

describe("job token secret config fails closed", () => {
  test("sign throws JobTokenConfigError when env secret is missing or short", () => {
    const input = { runId: "run_x", jobId: "job_cccccccc", mode: "food" as const };

    withEnvSecret(undefined, () => {
      expect(() => signJobToken(input, { now: NOW })).toThrow(JobTokenConfigError);
    });
    withEnvSecret("x".repeat(JOB_TOKEN_MIN_SECRET_LENGTH - 1), () => {
      expect(() => signJobToken(input, { now: NOW })).toThrow(JobTokenConfigError);
    });
    withEnvSecret("   ", () => {
      expect(() => signJobToken(input, { now: NOW })).toThrow(JobTokenConfigError);
    });
    expect(() => signJobToken(input, { secret: "", now: NOW })).toThrow(JobTokenConfigError);
    expect(() => signJobToken(input, { secret: "short", now: NOW })).toThrow(JobTokenConfigError);
    expect(() =>
      signJobToken(input, { secret: " ".repeat(40), now: NOW }),
    ).toThrow(JobTokenConfigError);
  });

  test("config error message never includes the secret value", () => {
    const shortSecret = "super-short-leak-me";
    try {
      signJobToken(
        { runId: "run_x", jobId: "job_cccccccc", mode: "food" },
        { secret: shortSecret, now: NOW },
      );
      expect.unreachable("should throw");
    } catch (error) {
      expect(error).toBeInstanceOf(JobTokenConfigError);
      expect((error as JobTokenConfigError).code).toBe("JOB_TOKEN_CONFIG");
      expect(String((error as Error).message)).not.toContain(shortSecret);
    }
  });

  test("verify returns CONFIG (never throws) when secret is missing/short", () => {
    const signed = signJobToken(
      { runId: "run_x", jobId: "job_cccccccc", mode: "food" },
      { secret: SECRET, now: NOW },
    );
    withEnvSecret(undefined, () => {
      expect(verifyJobToken(signed.token, { now: NOW })).toEqual({ ok: false, reason: "CONFIG" });
    });
    withEnvSecret("too-short", () => {
      expect(verifyJobToken(signed.token, { now: NOW })).toEqual({ ok: false, reason: "CONFIG" });
    });
    expect(verifyJobToken(signed.token, { secret: "", now: NOW })).toEqual({
      ok: false,
      reason: "CONFIG",
    });
    expect(verifyJobToken(signed.token, { secret: "x".repeat(31), now: NOW })).toEqual({
      ok: false,
      reason: "CONFIG",
    });
    expect(verifyJobToken("not-even-a-token", { secret: "short", now: NOW })).toEqual({
      ok: false,
      reason: "CONFIG",
    });
  });
});

describe("verifyJobToken", () => {
  test("accepts a valid token and returns exactly the claims", () => {
    const signed = signJobToken(
      { runId: "run_valid", jobId: "job_1234abcd", mode: "label" },
      { secret: SECRET, now: NOW },
    );
    const result = verifyJobToken(signed.token, {
      secret: SECRET,
      now: NOW + 10,
      expectedRunId: "run_valid",
      expectedMode: "label",
      expectedJobId: "job_1234abcd",
    });
    expect(result).toEqual({
      ok: true,
      claims: {
        v: 1,
        runId: "run_valid",
        jobId: "job_1234abcd",
        mode: "label",
        iat: NOW,
        exp: NOW + 86_400,
      },
    });
  });

  test("expires exactly at exp and is valid one second before", () => {
    const signed = signJobToken(
      { runId: "run_exp", jobId: "job_1234abcd", mode: "text" },
      { secret: SECRET, now: NOW, ttl: 60 },
    );
    expect(verifyJobToken(signed.token, { secret: SECRET, now: NOW }).ok).toBe(true);
    expect(verifyJobToken(signed.token, { secret: SECRET, now: NOW + 59 }).ok).toBe(true);
    expect(verifyJobToken(signed.token, { secret: SECRET, now: NOW + 60 })).toEqual({
      ok: false,
      reason: "EXPIRED",
    });
    expect(verifyJobToken(signed.token, { secret: SECRET, now: NOW + 999_999 })).toEqual({
      ok: false,
      reason: "EXPIRED",
    });
  });

  test("enforces expectedRunId, expectedMode, and expectedJobId binding", () => {
    const signed = signJobToken(
      { runId: "run_A", jobId: "job_11112222", mode: "food" },
      { secret: SECRET, now: NOW },
    );
    expect(
      verifyJobToken(signed.token, { secret: SECRET, now: NOW, expectedRunId: "run_B" }),
    ).toEqual({ ok: false, reason: "INVALID" });
    expect(
      verifyJobToken(signed.token, { secret: SECRET, now: NOW, expectedMode: "label" }),
    ).toEqual({ ok: false, reason: "INVALID" });
    expect(
      verifyJobToken(signed.token, { secret: SECRET, now: NOW, expectedJobId: "job_99999999" }),
    ).toEqual({ ok: false, reason: "INVALID" });
    expect(
      verifyJobToken(signed.token, {
        secret: SECRET,
        now: NOW,
        expectedRunId: "run_A",
        expectedMode: "food",
        expectedJobId: "job_11112222",
      }).ok,
    ).toBe(true);
  });

  test("rejects a tampered payload even when new payload is well-formed", () => {
    const signed = signJobToken(
      { runId: "run_A", jobId: "job_11112222", mode: "food" },
      { secret: SECRET, now: NOW },
    );
    const original = decodePayload(signed.token) as JobTokenClaims;
    const signature = signed.token.split(".")[1];

    const tamperedClaims: JobTokenClaims[] = [
      { ...original, runId: "run_B" },
      { ...original, jobId: "job_ffffffff" },
      { ...original, mode: "label" },
      { ...original, exp: original.exp + 86_400 },
      { ...original, iat: original.iat - 100 },
    ];
    for (const claims of tamperedClaims) {
      const payloadPart = Buffer.from(JSON.stringify(claims), "utf8").toString("base64url");
      const tampered = `${payloadPart}.${signature}`;
      expect(verifyJobToken(tampered, { secret: SECRET, now: NOW })).toEqual({
        ok: false,
        reason: "INVALID",
      });
    }
  });

  test("rejects a tampered signature, wrong secret, and signature length changes", () => {
    const signed = signJobToken(
      { runId: "run_A", jobId: "job_11112222", mode: "food" },
      { secret: SECRET, now: NOW },
    );
    const [payloadPart, signaturePart] = signed.token.split(".");

    const flippedChar = signaturePart[0] === "A" ? "B" : "A";
    const flipped = `${payloadPart}.${flippedChar}${signaturePart.slice(1)}`;
    expect(verifyJobToken(flipped, { secret: SECRET, now: NOW })).toEqual({
      ok: false,
      reason: "INVALID",
    });

    expect(verifyJobToken(signed.token, { secret: OTHER_SECRET, now: NOW })).toEqual({
      ok: false,
      reason: "INVALID",
    });

    const otherSigned = signJobToken(
      { runId: "run_A", jobId: "job_11112222", mode: "food" },
      { secret: OTHER_SECRET, now: NOW },
    );
    expect(verifyJobToken(otherSigned.token, { secret: SECRET, now: NOW })).toEqual({
      ok: false,
      reason: "INVALID",
    });

    expect(
      verifyJobToken(`${payloadPart}.${signaturePart.slice(0, -1)}`, { secret: SECRET, now: NOW }),
    ).toEqual({ ok: false, reason: "INVALID" });
    expect(
      verifyJobToken(`${payloadPart}.${signaturePart}A`, { secret: SECRET, now: NOW }),
    ).toEqual({ ok: false, reason: "INVALID" });
  });

  test("checks signature before expiry (tampered expired token is INVALID)", () => {
    const signed = signJobToken(
      { runId: "run_A", jobId: "job_11112222", mode: "food" },
      { secret: SECRET, now: NOW, ttl: 10 },
    );
    const [payloadPart, signaturePart] = signed.token.split(".");
    const flippedChar = signaturePart[0] === "A" ? "B" : "A";
    const tampered = `${payloadPart}.${flippedChar}${signaturePart.slice(1)}`;
    expect(verifyJobToken(tampered, { secret: SECRET, now: NOW + 100 })).toEqual({
      ok: false,
      reason: "INVALID",
    });
  });

  test("rejects malformed token formats without throwing", () => {
    const malformed: unknown[] = [
      "",
      "abc",
      ".",
      "a.b.c",
      "a..b",
      "eyJhIjoxfQ", // no dot
      "eyJhIjoxfQ.", // empty signature
      ".c2ln",
      "not base64!.c2ln",
      "eyJhIjoxfQ==.c2ln",
      "eyJhIjoxfQ.c2ln", // valid b64url shape but bad signature length
      "eyJhIjoxfQ." + "A".repeat(43),
      "eyJhIjoxfQ." + "A".repeat(44),
      "a".repeat(500),
      null,
      undefined,
      123,
      {},
      ["a.b"],
      Buffer.from("abc").toString("base64url"),
    ];
    for (const token of malformed) {
      expect(verifyJobToken(token, { secret: SECRET, now: NOW })).toEqual({
        ok: false,
        reason: "INVALID",
      });
    }
  });

  test("rejects signed payloads with invalid claims shape/version", () => {
    const base: JobTokenClaims = {
      v: 1,
      runId: "run_A",
      jobId: "job_11112222",
      mode: "food",
      iat: NOW,
      exp: NOW + 86_400,
    };
    const badClaims: unknown[] = [
      { ...base, v: 2 },
      { ...base, v: "1" },
      { ...base, runId: "" },
      { ...base, runId: 123 },
      { ...base, jobId: "   " },
      { ...base, jobId: null },
      { ...base, mode: "video" },
      { ...base, iat: "1800000000" },
      { ...base, iat: NOW + 0.5 },
      { ...base, exp: NOW + 86_400.5 },
      { ...base, exp: NOW - 1 },
      { ...base, exp: NOW },
      { ...base, iat: -1 },
      { ...base, extra: true },
      (() => {
        const copy: Record<string, unknown> = { ...base };
        delete copy.jobId;
        return copy;
      })(),
      [base],
      "claims",
      null,
    ];
    for (const claims of badClaims) {
      const token = signRaw(claims);
      expect(verifyJobToken(token, { secret: SECRET, now: NOW })).toEqual({
        ok: false,
        reason: "INVALID",
      });
    }
  });

  test("rejects a valid-HMAC token whose payload is not JSON or not an object", () => {
    const secret = SECRET;
    const makeToken = (rawPayload: string) => {
      const payloadPart = Buffer.from(rawPayload, "utf8").toString("base64url");
      const signature = createHmac("sha256", secret)
        .update(payloadPart, "ascii")
        .digest("base64url");
      return `${payloadPart}.${signature}`;
    };
    for (const raw of ["{not json", "", "null", "true", "[1,2]", "\"str\"", "42"]) {
      expect(verifyJobToken(makeToken(raw), { secret: SECRET, now: NOW })).toEqual({
        ok: false,
        reason: "INVALID",
      });
    }
  });

  test("never throws on hostile options/input", () => {
    const signed = signJobToken(
      { runId: "run_A", jobId: "job_11112222", mode: "food" },
      { secret: SECRET, now: NOW },
    );
    expect(verifyJobToken(signed.token, { secret: SECRET, now: Number.NaN })).toEqual({
      ok: false,
      reason: "INVALID",
    });
    expect(verifyJobToken(signed.token, null as unknown as undefined)).toEqual({
      ok: false,
      reason: "CONFIG",
    });
    expect(
      verifyJobToken(signed.token, { secret: { toString: () => SECRET } as unknown as string }),
    ).toEqual({ ok: false, reason: "CONFIG" });
  });
});

describe("extractBearerToken", () => {
  test("parses Authorization Bearer headers", () => {
    expect(extractBearerToken("Bearer abc.def")).toBe("abc.def");
    expect(extractBearerToken("bearer abc.def")).toBe("abc.def");
    expect(extractBearerToken("BEARER   abc.def  ")).toBe("abc.def");
    expect(extractBearerToken("Bearer\tabc.def")).toBe("abc.def");
  });

  test("returns null for missing or malformed headers", () => {
    for (const value of [
      null,
      undefined,
      "",
      "   ",
      "abc.def",
      "Basic abc.def",
      "Bearer",
      "Bearer ",
      "Bearer a b",
      "Bearerabc.def",
      "Token abc.def",
    ]) {
      expect(extractBearerToken(value)).toBeNull();
    }
  });
});