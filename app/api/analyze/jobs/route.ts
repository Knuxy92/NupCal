import { start } from "workflow/api";
import { analyzeMealWorkflow } from "@/workflows/analyzeMeal";
import { AnalyzeRequestError, parseAnalyzeJobRequest } from "@/lib/analyzeRequest";
import {
  JobHttpError,
  errorResponse,
  getClientIp,
  isSameOrigin,
  isValidRunId,
  jsonResponse,
  logJobEvent,
  methodNotAllowed,
  rateLimitResponse,
  readBoundedJsonBody,
} from "@/lib/jobHttp";
import { createJobId, JobTokenConfigError, signJobToken } from "@/lib/jobToken";
import { isBackgroundAnalysisEnabled, submitRateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return errorResponse(403, "FORBIDDEN", "ไม่สามารถส่งคำขอจากต้นทางนี้ได้");
  }
  if (!isBackgroundAnalysisEnabled()) {
    return errorResponse(
      503,
      "BACKGROUND_DISABLED",
      "ระบบวิเคราะห์เบื้องหลังปิดอยู่ กรุณาลองใหม่ภายหลัง",
    );
  }

  let parsedRequest;
  let bodyBytes: number;
  try {
    const body = await readBoundedJsonBody(request);
    bodyBytes = body.bytes;
    if (!isRecord(body.value)) {
      return errorResponse(400, "INVALID_REQUEST", "รูปแบบคำขอไม่ถูกต้อง");
    }
    const keys = Object.keys(body.value);
    if (keys.some((key) => key !== "request")) {
      return errorResponse(400, "UNKNOWN_KEY", "รูปแบบคำขอไม่ถูกต้อง");
    }
    if (!Object.prototype.hasOwnProperty.call(body.value, "request")) {
      return errorResponse(400, "INVALID_REQUEST", "รูปแบบคำขอไม่ถูกต้อง");
    }
    parsedRequest = parseAnalyzeJobRequest(body.value.request);
  } catch (error) {
    if (error instanceof JobHttpError) {
      return errorResponse(error.status, error.code, error.message);
    }
    if (error instanceof AnalyzeRequestError) {
      return errorResponse(error.status, error.code, error.message);
    }
    return errorResponse(400, "INVALID_REQUEST", "รูปแบบคำขอไม่ถูกต้อง");
  }

  try {
    const limited = rateLimitResponse(
      await submitRateLimit(getClientIp(request), bodyBytes),
    );
    if (limited) return limited;

    try {
      signJobToken({
        runId: "preflight",
        jobId: "preflight",
        mode: parsedRequest.mode,
      });
    } catch (error) {
      if (error instanceof JobTokenConfigError) {
        logJobEvent("token_config_error", { route: "POST" });
        return errorResponse(
          503,
          "SERVICE_UNAVAILABLE",
          "ระบบไม่พร้อมใช้งานชั่วคราว กรุณาลองใหม่อีกครั้ง",
        );
      }
      throw error;
    }

    let run;
    try {
      run = await start(analyzeMealWorkflow, [parsedRequest]);
    } catch {
      logJobEvent("start_failed", { route: "POST", mode: parsedRequest.mode });
      return errorResponse(
        502,
        "JOB_START_FAILED",
        "เริ่มวิเคราะห์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
      );
    }

    if (!run || !isValidRunId(run.runId)) {
      logJobEvent("invalid_run_id", { route: "POST" });
      return errorResponse(
        502,
        "JOB_START_FAILED",
        "เริ่มวิเคราะห์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
      );
    }

    const jobId = createJobId();
    const signed = signJobToken({
      runId: run.runId,
      jobId,
      mode: parsedRequest.mode,
    });
    logJobEvent("job_created", { route: "POST", mode: parsedRequest.mode, jobId });
    return jsonResponse(
      {
        jobId,
        runId: run.runId,
        jobToken: signed.token,
        expiresAt: signed.expiresAt,
      },
      201,
    );
  } catch (error) {
    if (error instanceof JobTokenConfigError) {
      logJobEvent("token_config_error", { route: "POST" });
      return errorResponse(
        503,
        "SERVICE_UNAVAILABLE",
        "ระบบไม่พร้อมใช้งานชั่วคราว กรุณาลองใหม่อีกครั้ง",
      );
    }
    logJobEvent("internal_error", { route: "POST" });
    return errorResponse(
      503,
      "SERVICE_UNAVAILABLE",
      "ระบบไม่พร้อมใช้งานชั่วคราว กรุณาลองใหม่อีกครั้ง",
    );
  }
}

export function GET() {
  return methodNotAllowed("POST");
}

export function PUT() {
  return methodNotAllowed("POST");
}

export function PATCH() {
  return methodNotAllowed("POST");
}

export function DELETE() {
  return methodNotAllowed("POST");
}

export function OPTIONS() {
  return methodNotAllowed("POST");
}
