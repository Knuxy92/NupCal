import { AnalyzeRequestError, parseLegacyAnalyzeRequest } from "@/lib/analyzeRequest";
import { AnalyzeServiceError, runAnalyzeRequest } from "@/lib/analyzeService";
import {
  errorResponse,
  getClientIp,
  isSameOrigin,
  JobHttpError,
  jsonResponse,
  logJobEvent,
  methodNotAllowed,
  rateLimitResponse,
  readBoundedJsonBody,
} from "@/lib/jobHttp";
import { submitRateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GENERIC_FAILURE = "วิเคราะห์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";

function serviceErrorStatus(code: AnalyzeServiceError["code"]): number {
  if (code === "RATE_LIMITED") return 429;
  if (code === "INVALID_REQUEST") return 400;
  return 502;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return errorResponse(403, "FORBIDDEN", "ไม่สามารถส่งคำขอจากต้นทางนี้ได้");
  }

  let parsedRequest;
  let bodyBytes: number;
  try {
    const body = await readBoundedJsonBody(request);
    bodyBytes = body.bytes;
    parsedRequest = parseLegacyAnalyzeRequest(body.value);
  } catch (error) {
    if (error instanceof JobHttpError || error instanceof AnalyzeRequestError) {
      return errorResponse(error.status, error.code, error.message);
    }
    return errorResponse(400, "INVALID_REQUEST", "รูปแบบคำขอไม่ถูกต้อง");
  }

  try {
    const limited = rateLimitResponse(
      await submitRateLimit(getClientIp(request), bodyBytes),
    );
    if (limited) return limited;

    const result = await runAnalyzeRequest(parsedRequest);
    return jsonResponse(result, 200);
  } catch (error) {
    if (error instanceof AnalyzeServiceError) {
      const status = serviceErrorStatus(error.code);
      const headers = status === 429 ? { "Retry-After": "60" } : undefined;
      return errorResponse(status, error.code, error.message, headers);
    }
    logJobEvent("analyze_failed", { route: "POST", mode: parsedRequest.mode });
    return errorResponse(502, "ANALYSIS_FAILED", GENERIC_FAILURE);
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
