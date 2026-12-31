import { FatalError } from "workflow";
import type { AnalyzeJobRequest } from "@/lib/analyzeRequest";
import type { AIAnalysisResult } from "@/lib/config";
import { classifyAnalyzeError, runAnalyzeRequest } from "@/lib/analyzeService";

export async function analyzeMealStep(
  request: AnalyzeJobRequest
): Promise<AIAnalysisResult> {
  "use step";

  try {
    return await runAnalyzeRequest(request);
  } catch (error) {
    const classified = classifyAnalyzeError(error);
    if (!classified.retryable) {
      throw new FatalError(classified.message);
    }
    throw new Error(classified.message);
  }
}

analyzeMealStep.maxRetries = 1;

export async function analyzeMealWorkflow(
  request: AnalyzeJobRequest
): Promise<AIAnalysisResult> {
  "use workflow";

  return await analyzeMealStep(request);
}
