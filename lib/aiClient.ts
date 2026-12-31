import type { AIAnalysisResult, MealItem } from "@/lib/config";

export interface MenuTextItem {
  name: string;
  amount?: string;
}

export type AnalyzeRequest =
  | { mode: "food"; images: string[]; description?: string }
  | { mode: "label"; images: string[]; description?: string }
  | { mode: "text"; items: MenuTextItem[]; details?: string };

const MAX_MEAL_ITEMS = 12;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function parseMealItem(raw: unknown): MealItem | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  const name = typeof data.name === "string" ? data.name.trim() : "";
  if (
    !name ||
    !isFiniteNumber(data.calories) ||
    !isFiniteNumber(data.protein) ||
    !isFiniteNumber(data.carbs) ||
    !isFiniteNumber(data.fat)
  ) {
    return null;
  }
  const artId =
    typeof data.artId === "string" && data.artId.trim() ? data.artId.trim() : "other";
  const item: MealItem = {
    name,
    calories: data.calories,
    protein: data.protein,
    carbs: data.carbs,
    fat: data.fat,
    artId,
  };
  if (typeof data.amount === "string" && data.amount.trim()) {
    item.amount = data.amount.trim();
  }
  return item;
}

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

  const result = data as AIAnalysisResult;
  if (Array.isArray(result.items)) {
    const items = result.items
      .slice(0, MAX_MEAL_ITEMS)
      .map(parseMealItem)
      .filter((item): item is MealItem => item !== null);
    result.items = items.length > 0 ? items : undefined;
  } else {
    result.items = undefined;
  }
  return result;
}
