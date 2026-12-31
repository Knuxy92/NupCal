import { getRun } from "workflow/api";
import { parseAnalysisResult } from "@/lib/analysisResult";
import {
  errorResponse,
  getClientIp,
  isSameOrigin,
  isValidRunId,
  jsonResponse,
  logJobEvent,
  methodNotAllowed,
  rateLimitResponse,
} from "@/lib/jobHttp";
import { extractBearerToken, verifyJobToken } from "@/lib/jobToken";
import {
  authFailureRateLimit,
  deleteRateLimit,
  pollRateLimit,
} from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UNAUTHORIZED_MESSAGE = "ไม่ได้รับอนุญาต";
const NOT_FOUND_MESSAGE = "ไม่พบงานนี้";
const SERVICE_UNAVAILABLE_MESSAGE = "ระบบไม่พร้อมใช้งานชั่วคราว กรุณาลองใหม่อีกครั้ง";
const FAILED_MESSAGE = "วิเคราะห์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";

interface RouteContext {
  params: Promise<{ runId: string }>;
}

function isMissingRunError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const name = (error as { name?: unknown }).name;
  return (
    name === "WorkflowRunNotFoundError" ||
    name === "RunExpiredError" ||
    name === "RunNotFoundError"
  );
}

async function restrictInvalidAuth(request: Request): Promise<Response | null> {
  const limited = rateLimitResponse(await authFailureRateLimit(getClientIp(request)));
  return limited;
}

async function authorize(
  request: Request,
  runId: string,
): Promise<{ token: string } | Response> {
  if (!isSameOrigin(request)) {
    return errorResponse(403, "FORBIDDEN", "ไม่สามารถส่งคำขอจากต้นทางนี้ได้");
  }
  if (!isValidRunId(runId)) {
    const limited = await restrictInvalidAuth(request);
    if (limited) return limited;
    return errorResponse(401, "UNAUTHORIZED", UNAUTHORIZED_MESSAGE);
  }
  const token = extractBearerToken(request.headers.get("authorization"));
  if (!token) {
    const limited = await restrictInvalidAuth(request);
    if (limited) return limited;
    return errorResponse(401, "UNAUTHORIZED", UNAUTHORIZED_MESSAGE);
  }
  const verified = verifyJobToken(token, { expectedRunId: runId });
  if (!verified.ok) {
    if (verified.reason === "CONFIG") {
      logJobEvent("token_config_error", { route: request.method });
      return errorResponse(503, "SERVICE_UNAVAILABLE", SERVICE_UNAVAILABLE_MESSAGE);
    }
    const limited = await restrictInvalidAuth(request);
    if (limited) return limited;
    return errorResponse(401, "UNAUTHORIZED", UNAUTHORIZED_MESSAGE);
  }
  return { token };
}

export async function GET(request: Request, context: RouteContext) {
  const { runId } = await context.params;
  const auth = await authorize(request, runId);
  if (auth instanceof Response) return auth;

  const limited = rateLimitResponse(await pollRateLimit(getClientIp(request), auth.token));
  if (limited) return limited;

  let status: string;
  try {
    const run = getRun(runId);
    status = await run.status;
  } catch (error) {
    if (isMissingRunError(error)) {
      return errorResponse(404, "NOT_FOUND", NOT_FOUND_MESSAGE);
    }
    logJobEvent("status_failed", { route: "GET" });
    return errorResponse(503, "SERVICE_UNAVAILABLE", SERVICE_UNAVAILABLE_MESSAGE);
  }

  if (status === "pending") {
    return jsonResponse({ status: "queued" }, 200);
  }
  if (status === "running") {
    return jsonResponse({ status: "running" }, 200);
  }
  if (status === "completed") {
    let raw: unknown;
    try {
      const run = getRun(runId);
      raw = await run.returnValue;
    } catch (error) {
      if (isMissingRunError(error)) {
        return errorResponse(404, "NOT_FOUND", NOT_FOUND_MESSAGE);
      }
      logJobEvent("result_read_failed", { route: "GET" });
      return errorResponse(503, "SERVICE_UNAVAILABLE", SERVICE_UNAVAILABLE_MESSAGE);
    }
    try {
      const result = parseAnalysisResult(raw);
      return jsonResponse({ status: "completed", result }, 200);
    } catch {
      logJobEvent("result_invalid", { route: "GET" });
      return jsonResponse(
        { status: "failed", code: "INVALID_RESULT", message: FAILED_MESSAGE },
        200,
      );
    }
  }
  if (status === "failed" || status === "cancelled") {
    return jsonResponse(
      { status: "failed", code: "ANALYSIS_FAILED", message: FAILED_MESSAGE },
      200,
    );
  }
  logJobEvent("unknown_status", { route: "GET" });
  return jsonResponse(
    { status: "failed", code: "ANALYSIS_FAILED", message: FAILED_MESSAGE },
    200,
  );
}

export async function DELETE(request: Request, context: RouteContext) {
  const { runId } = await context.params;
  const auth = await authorize(request, runId);
  if (auth instanceof Response) return auth;

  const limited = rateLimitResponse(
    await deleteRateLimit(getClientIp(request), auth.token),
  );
  if (limited) return limited;

  try {
    const run = getRun(runId);
    let status: string;
    try {
      status = await run.status;
    } catch (error) {
      if (isMissingRunError(error)) {
        return new Response(null, {
          status: 204,
          headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
        });
      }
      throw error;
    }

    if (status === "pending" || status === "running") {
      try {
        await run.cancel();
      } catch (error) {
        if (!isMissingRunError(error)) throw error;
      }
    }

    try {
      await run.delete();
    } catch (error) {
      if (!isMissingRunError(error)) throw error;
    }

    logJobEvent("job_deleted", { route: "DELETE" });
    return new Response(null, {
      status: 204,
      headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  } catch (error) {
    if (isMissingRunError(error)) {
      return new Response(null, {
        status: 204,
        headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
      });
    }
    logJobEvent("delete_failed", { route: "DELETE" });
    return errorResponse(503, "SERVICE_UNAVAILABLE", SERVICE_UNAVAILABLE_MESSAGE);
  }
}

export function POST() {
  return methodNotAllowed("GET, DELETE");
}

export function PUT() {
  return methodNotAllowed("GET, DELETE");
}

export function PATCH() {
  return methodNotAllowed("GET, DELETE");
}

export function OPTIONS() {
  return methodNotAllowed("GET, DELETE");
}
