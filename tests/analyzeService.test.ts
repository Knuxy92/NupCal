import { describe, expect, test } from "bun:test";
import { ANALYSIS_RESULT_ERROR_MESSAGE } from "../lib/analysisResult";
import { AnalyzeRequestError, type AnalyzeJobRequest } from "../lib/analyzeRequest";
import {
  AnalyzeServiceError,
  classifyAnalyzeError,
  runAnalyzeRequest,
} from "../lib/analyzeService";

function expectSafeMessage(error: AnalyzeServiceError, rawFragments: string[]) {
  expect(error.message.length).toBeGreaterThan(0);
  for (const fragment of rawFragments) {
    expect(error.message.includes(fragment)).toBe(false);
  }
}

describe("classifyAnalyzeError", () => {
  test("marks transient network, 5xx, timeout, empty-answer and unknown errors retryable", () => {
    const cases: [unknown, AnalyzeServiceError["code"]][] = [
      [new Error("fetch failed"), "UPSTREAM_UNAVAILABLE"],
      [
        new Error(
          '{"error":{"code":503,"message":"The model is overloaded","status":"UNAVAILABLE"}}'
        ),
        "UPSTREAM_UNAVAILABLE",
      ],
      [new Error("502 Bad Gateway"), "UPSTREAM_UNAVAILABLE"],
      [new Error("504 Gateway Timeout"), "UPSTREAM_TIMEOUT"],
      [new Error("request timeout"), "UPSTREAM_TIMEOUT"],
      [new Error("ETIMEDOUT"), "UPSTREAM_TIMEOUT"],
      [new Error("ไม่ได้คำตอบจาก AI"), "EMPTY_RESPONSE"],
      [new Error("unexpected provider glitch"), "ANALYSIS_FAILED"],
      [{ status: 500, message: "boom" }, "UPSTREAM_UNAVAILABLE"],
      [new Error("outer", { cause: new Error("ECONNRESET") }), "UPSTREAM_UNAVAILABLE"],
    ];

    for (const [error, code] of cases) {
      const classified = classifyAnalyzeError(error);
      expect(classified).toBeInstanceOf(AnalyzeServiceError);
      expect(classified.code).toBe(code);
      expect(classified.retryable).toBe(true);
    }
  });

  test("marks rate limit, auth, config, validation and invalid result errors non-retryable with safe messages", () => {
    const cases: {
      error: unknown;
      code: AnalyzeServiceError["code"];
      rawFragments: string[];
    }[] = [
      {
        error: new Error("เรียก Gemini ถี่เกินไป (rate limit) กรุณารอสักครู่แล้วลองอีกครั้ง"),
        code: "RATE_LIMITED",
        rawFragments: ["Gemini", "rate limit"],
      },
      {
        error: new Error(
          '{"error":{"code":429,"message":"Resource exhausted: quota exceeded","status":"RESOURCE_EXHAUSTED"}}'
        ),
        code: "RATE_LIMITED",
        rawFragments: ["429", "quota", "RESOURCE_EXHAUSTED"],
      },
      {
        error: new Error("API Key ของ Gemini ไม่ถูกต้องหรือไม่มีสิทธิ์ใช้งาน"),
        code: "AUTH_FAILED",
        rawFragments: ["Gemini", "API Key", "ไม่มีสิทธิ์"],
      },
      {
        error: new Error("401 Unauthorized"),
        code: "AUTH_FAILED",
        rawFragments: ["401", "Unauthorized"],
      },
      {
        error: new Error("เซิร์ฟเวอร์ยังไม่ได้ตั้งค่า GEMINI_API_KEY"),
        code: "CONFIG_ERROR",
        rawFragments: ["GEMINI_API_KEY", "ยังไม่ได้ตั้งค่า"],
      },
      {
        error: new Error("ไม่พบโมเดลที่ตั้งค่าไว้ ตรวจสอบ GEMINI_MODEL"),
        code: "CONFIG_ERROR",
        rawFragments: ["GEMINI_MODEL", "ไม่พบโมเดล"],
      },
      {
        error: new Error(
          '{"error":{"code":400,"message":"Invalid JSON payload received","status":"INVALID_ARGUMENT"}}'
        ),
        code: "INVALID_REQUEST",
        rawFragments: ["400", "INVALID_ARGUMENT", "Invalid JSON"],
      },
      {
        error: new Error("เพิ่มรูปได้ไม่เกิน 8 รูปต่อการวิเคราะห์"),
        code: "INVALID_REQUEST",
        rawFragments: ["8 รูป"],
      },
      {
        error: new AnalyzeRequestError("INVALID_REQUEST", "รายละเอียดยาวเกินไป"),
        code: "INVALID_REQUEST",
        rawFragments: ["รายละเอียดยาวเกินไป"],
      },
      {
        error: new Error(ANALYSIS_RESULT_ERROR_MESSAGE),
        code: "INVALID_RESULT",
        rawFragments: ["Gemini", "model"],
      },
    ];

    for (const { error, code, rawFragments } of cases) {
      const classified = classifyAnalyzeError(error);
      expect(classified.code).toBe(code);
      expect(classified.retryable).toBe(false);
      expectSafeMessage(classified, rawFragments);
    }
  });

  test("classifies status properties and plain error shapes", () => {
    const status429 = classifyAnalyzeError({ status: 429, message: "too many requests" });
    expect(status429.code).toBe("RATE_LIMITED");
    expect(status429.retryable).toBe(false);

    const status503 = classifyAnalyzeError({ status: 503, message: "unavailable" });
    expect(status503.code).toBe("UPSTREAM_UNAVAILABLE");
    expect(status503.retryable).toBe(true);

    const stringError = classifyAnalyzeError("503 Service Unavailable");
    expect(stringError.code).toBe("UPSTREAM_UNAVAILABLE");
    expect(stringError.retryable).toBe(true);

    const timeout408 = classifyAnalyzeError(new Error("408 Request Timeout"));
    expect(timeout408.code).toBe("UPSTREAM_TIMEOUT");
    expect(timeout408.retryable).toBe(true);

    const other4xx = classifyAnalyzeError(new Error("418 I'm a teapot"));
    expect(other4xx.code).toBe("INVALID_REQUEST");
    expect(other4xx.retryable).toBe(false);

    const model404 = classifyAnalyzeError({ status: 404, message: "not found" });
    expect(model404.code).toBe("CONFIG_ERROR");
    expect(model404.retryable).toBe(false);
  });

  test("returns existing AnalyzeServiceError unchanged", () => {
    const original = new AnalyzeServiceError("UPSTREAM_UNAVAILABLE", true);
    expect(classifyAnalyzeError(original)).toBe(original);
  });

  test("never exposes raw provider details in safe message", () => {
    const classified = classifyAnalyzeError(
      new Error("Gemini API Error (gemini-helium): secret GEMINI_API_KEY sk-123")
    );
    expect(classified.code).toBe("CONFIG_ERROR");
    expectSafeMessage(classified, ["Gemini", "gemini-helium", "GEMINI_API_KEY", "sk-123"]);
  });
});

describe("runAnalyzeRequest", () => {
  test("rejects unknown runtime modes as non-retryable invalid request", async () => {
    const badRequest = { mode: "other", images: [] } as unknown as AnalyzeJobRequest;
    let caught: unknown;
    try {
      await runAnalyzeRequest(badRequest);
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(AnalyzeServiceError);
    const serviceError = caught as AnalyzeServiceError;
    expect(serviceError.code).toBe("INVALID_REQUEST");
    expect(serviceError.retryable).toBe(false);
    expect(serviceError.message).toBe("รูปแบบคำขอไม่ถูกต้อง");
  });

  test("dispatches each mode and classifies pre-network validation failures safely", async () => {
    const requests: AnalyzeJobRequest[] = [
      { mode: "food", images: [] },
      { mode: "label", images: [] },
      { mode: "text", items: [] },
    ];

    for (const request of requests) {
      let caught: unknown;
      try {
        await runAnalyzeRequest(request);
      } catch (error) {
        caught = error;
      }
      expect(caught).toBeInstanceOf(AnalyzeServiceError);
      const serviceError = caught as AnalyzeServiceError;
      expect(serviceError.code).toBe("INVALID_REQUEST");
      expect(serviceError.retryable).toBe(false);
      expect(serviceError.message).toBe("รูปแบบคำขอไม่ถูกต้อง");
    }
  });
});
