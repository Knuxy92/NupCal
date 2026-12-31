import { afterEach, describe, expect, test } from "bun:test";
import {
  JobApiError,
  createAnalysisJob,
  deleteAnalysisJob,
  getAnalysisJob,
} from "../lib/jobClient";

type FetchHandler = (
  input: Parameters<typeof fetch>[0],
  init?: Parameters<typeof fetch>[1]
) => Response | Promise<Response>;

const originalFetch = globalThis.fetch;

function mockFetch(handler: FetchHandler) {
  globalThis.fetch = ((input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) =>
    Promise.resolve(handler(input, init))) as typeof fetch;
}

async function captureJobError(promise: Promise<unknown>): Promise<JobApiError> {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(JobApiError);
    return error as JobApiError;
  }
  throw new Error("Expected JobApiError");
}

const RUN_ID = "run_abc/123";

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("createAnalysisJob", () => {
  test("posts wrapped request and returns validated job fields", async () => {
    let seenUrl = "";
    let seenInit: RequestInit | undefined;
    mockFetch(async (input, init) => {
      seenUrl = String(input);
      seenInit = init as RequestInit;
      return Response.json(
        { jobId: "job_12345678", runId: "run_1", jobToken: "tok.sig", expiresAt: 1234567890 },
        { status: 201 }
      );
    });

    const request = {
      mode: "food" as const,
      images: ["data:image/png;base64,รูป"],
      description: "ข้าวผัด",
    };
    const response = await createAnalysisJob(request, { signal: new AbortController().signal });

    expect(seenUrl).toBe("/api/analyze/jobs");
    expect(seenInit?.method).toBe("POST");
    expect(seenInit?.headers).toEqual({ "Content-Type": "application/json" });
    expect(JSON.parse(String(seenInit?.body))).toEqual({ request });
    expect(response).toEqual({
      jobId: "job_12345678",
      runId: "run_1",
      jobToken: "tok.sig",
      expiresAt: 1234567890,
    });
  });

  test("throws JobApiError with status, code, message, and Retry-After seconds", async () => {
    mockFetch(
      () =>
        new Response(JSON.stringify({ code: "RATE_LIMITED", error: "ลองใหม่ภายหลัง" }), {
          status: 429,
          headers: { "Retry-After": "120" },
        })
    );

    const error = await captureJobError(createAnalysisJob({ mode: "text", items: [{ name: "rice" }] }));
    expect(error.status).toBe(429);
    expect(error.code).toBe("RATE_LIMITED");
    expect(error.message).toBe("ลองใหม่ภายหลัง");
    expect(error.retryAfterSeconds).toBe(120);
  });

  test("falls back to generic code and Thai message for unreadable errors", async () => {
    mockFetch(() => new Response("not json", { status: 503 }));

    const error = await captureJobError(createAnalysisJob({ mode: "text", items: [{ name: "rice" }] }));
    expect(error.status).toBe(503);
    expect(error.code).toBe("HTTP_503");
    expect(error.message).toBe("วิเคราะห์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
  });

  test("parses HTTP-date Retry-After", async () => {
    const retryDate = new Date(Date.now() + 120_000).toUTCString();
    mockFetch(
      () =>
        new Response(JSON.stringify({ code: "RATE_LIMITED", error: "busy" }), {
          status: 429,
          headers: { "Retry-After": retryDate },
        })
    );

    const error = await captureJobError(createAnalysisJob({ mode: "text", items: [{ name: "rice" }] }));
    expect(error.retryAfterSeconds).toBeDefined();
    expect(error.retryAfterSeconds!).toBeGreaterThanOrEqual(115);
    expect(error.retryAfterSeconds!).toBeLessThanOrEqual(121);
  });

  test("rejects invalid success shape with 502 INVALID_RESPONSE", async () => {
    for (const payload of [
      null,
      [],
      { jobId: "job_1", runId: "run_1", jobToken: "tok", expiresAt: "soon" },
      { jobId: "", runId: "run_1", jobToken: "tok", expiresAt: 1 },
      { jobId: "job_1", runId: "run_1", jobToken: "tok" },
    ]) {
      mockFetch(() => Response.json(payload, { status: 201 }));
      const error = await captureJobError(
        createAnalysisJob({ mode: "text", items: [{ name: "rice" }] })
      );
      expect(error.status).toBe(502);
      expect(error.code).toBe("INVALID_RESPONSE");
    }
  });

  test("maps network rejection and AbortError", async () => {
    mockFetch(() => {
      throw new TypeError("fetch failed");
    });
    const network = await captureJobError(createAnalysisJob({ mode: "text", items: [{ name: "rice" }] }));
    expect(network.status).toBe(0);
    expect(network.code).toBe("NETWORK_ERROR");
    expect(network.message).toBe("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง");

    mockFetch(() => {
      throw new DOMException("aborted", "AbortError");
    });
    const aborted = await captureJobError(createAnalysisJob({ mode: "text", items: [{ name: "rice" }] }));
    expect(aborted.status).toBe(0);
    expect(aborted.code).toBe("ABORTED");
    expect(aborted.message).toBe("ยกเลิกการเชื่อมต่อแล้ว");
  });
});

describe("getAnalysisJob", () => {
  test("sends bearer token and no-store, encodes runId, returns queued/running", async () => {
    let seenUrl = "";
    let seenInit: RequestInit | undefined;
    mockFetch(async (input, init) => {
      seenUrl = String(input);
      seenInit = init as RequestInit;
      return Response.json({ status: "running" });
    });

    await expect(getAnalysisJob(RUN_ID, "tok.en")).resolves.toEqual({ status: "running" });
    expect(seenUrl).toBe("/api/analyze/jobs/run_abc%2F123");
    expect(seenInit?.method).toBe("GET");
    expect(seenInit?.headers).toEqual({ Authorization: "Bearer tok.en" });
    expect(seenInit?.cache).toBe("no-store");
  });

  test("parses completed result with shared parser", async () => {
    mockFetch(() =>
      Response.json({
        status: "completed",
        result: {
          description: "ข้าวผัด",
          calories: 550,
          protein: 20,
          carbs: 70,
          fat: 15,
          artId: "fried-rice",
          items: [
            {
              name: " ข้าวผัด ",
              amount: " 1 จาน ",
              calories: 550,
              protein: 20,
              carbs: 70,
              fat: 15,
              artId: " fried-rice ",
            },
          ],
        },
      })
    );

    const response = await getAnalysisJob("run_1", "tok");
    expect(response).toEqual({
      status: "completed",
      result: {
        description: "ข้าวผัด",
        calories: 550,
        protein: 20,
        carbs: 70,
        fat: 15,
        artId: "fried-rice",
        items: [
          {
            name: "ข้าวผัด",
            amount: "1 จาน",
            calories: 550,
            protein: 20,
            carbs: 70,
            fat: 15,
            artId: "fried-rice",
          },
        ],
      },
    });
  });

  test("throws 502 INVALID_RESULT when completed result is invalid", async () => {
    mockFetch(() => Response.json({ status: "completed", result: { description: "x" } }));

    const error = await captureJobError(getAnalysisJob("run_1", "tok"));
    expect(error.status).toBe(502);
    expect(error.code).toBe("INVALID_RESULT");
  });

  test("returns failed with fallbacks for missing code and message", async () => {
    mockFetch(() => Response.json({ status: "failed" }));
    await expect(getAnalysisJob("run_1", "tok")).resolves.toEqual({
      status: "failed",
      code: "ANALYSIS_FAILED",
      message: "วิเคราะห์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
    });

    mockFetch(() => Response.json({ status: "failed", code: "PROVIDER_ERROR", message: "ล้มเหลว" }));
    await expect(getAnalysisJob("run_1", "tok")).resolves.toEqual({
      status: "failed",
      code: "PROVIDER_ERROR",
      message: "ล้มเหลว",
    });
  });

  test("rejects 204, invalid JSON, and unknown status as 502 INVALID_RESPONSE", async () => {
    for (const makeResponse of [
      () => new Response(null, { status: 204 }),
      () => new Response("not json", { status: 200 }),
      () => Response.json({ status: "done" }),
      () => Response.json(null),
    ]) {
      mockFetch(makeResponse);
      const error = await captureJobError(getAnalysisJob("run_1", "tok"));
      expect(error.status).toBe(502);
      expect(error.code).toBe("INVALID_RESPONSE");
    }
  });

  test("preserves HTTP auth/not-found errors and retry-after", async () => {
    mockFetch(
      () =>
        new Response(JSON.stringify({ code: "NOT_FOUND", error: "ไม่พบงาน" }), {
          status: 404,
          headers: { "Retry-After": "5" },
        })
    );

    const error = await captureJobError(getAnalysisJob("run_1", "tok"));
    expect(error.status).toBe(404);
    expect(error.code).toBe("NOT_FOUND");
    expect(error.message).toBe("ไม่พบงาน");
    expect(error.retryAfterSeconds).toBe(5);
  });
});

describe("deleteAnalysisJob", () => {
  test("uses DELETE with bearer token and resolves on 2xx and 404", async () => {
    let seenInit: RequestInit | undefined;
    mockFetch((_input, init) => {
      seenInit = init as RequestInit;
      return new Response(null, { status: 204 });
    });

    await expect(deleteAnalysisJob("run_1", "tok")).resolves.toBeUndefined();
    expect(seenInit?.method).toBe("DELETE");
    expect(seenInit?.headers).toEqual({ Authorization: "Bearer tok" });
    expect(seenInit?.cache).toBe("no-store");

    mockFetch(() => new Response(JSON.stringify({ code: "NOT_FOUND", error: "gone" }), { status: 404 }));
    await expect(deleteAnalysisJob("run_1", "tok")).resolves.toBeUndefined();
  });

  test("throws JobApiError for non-2xx non-404", async () => {
    mockFetch(
      () =>
        new Response(JSON.stringify({ code: "RATE_LIMITED", error: "ช้าเกินไป" }), {
          status: 429,
          headers: { "Retry-After": "30" },
        })
    );

    const error = await captureJobError(deleteAnalysisJob("run_1", "tok"));
    expect(error.status).toBe(429);
    expect(error.code).toBe("RATE_LIMITED");
    expect(error.message).toBe("ช้าเกินไป");
    expect(error.retryAfterSeconds).toBe(30);
  });
});
