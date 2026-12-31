import type { AIAnalysisResult } from "@/lib/config";

export interface MenuTextItem {
  name: string;
  amount?: string;
}

export type AnalyzeRequest =
  | { mode: "food"; images: string[]; description?: string }
  | { mode: "label"; images: string[]; description?: string }
  | { mode: "text"; items: MenuTextItem[]; details?: string };

export async function requestAnalysis(payload: AnalyzeRequest): Promise<AIAnalysisResult> {
  let response: Response;
  try {
    response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง");
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "error" in data && typeof data.error === "string"
        ? data.error
        : "วิเคราะห์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
    throw new Error(message);
  }

  if (!data || typeof data !== "object" || !("calories" in data)) {
    throw new Error("ได้รับคำตอบจากเซิร์ฟเวอร์ไม่ครบถ้วน กรุณาลองใหม่อีกครั้ง");
  }

  return data as AIAnalysisResult;
}
