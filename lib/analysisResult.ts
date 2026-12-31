import type { AIAnalysisResult, MealItem } from "@/lib/config";

export const MAX_MEAL_ITEMS = 12;
export const ANALYSIS_RESULT_ERROR_MESSAGE =
  "ได้รับคำตอบจากเซิร์ฟเวอร์ไม่ครบถ้วน กรุณาลองใหม่อีกครั้ง";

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

export function parseAnalysisResult(input: unknown): AIAnalysisResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new Error(ANALYSIS_RESULT_ERROR_MESSAGE);
  }
  const data = input as Record<string, unknown>;
  if (
    typeof data.description !== "string" ||
    !isFiniteNumber(data.calories) ||
    !isFiniteNumber(data.protein) ||
    !isFiniteNumber(data.carbs) ||
    !isFiniteNumber(data.fat)
  ) {
    throw new Error(ANALYSIS_RESULT_ERROR_MESSAGE);
  }

  const result: AIAnalysisResult = {
    description: data.description,
    calories: data.calories,
    protein: data.protein,
    carbs: data.carbs,
    fat: data.fat,
  };

  if (data.artId !== undefined) {
    if (typeof data.artId !== "string") throw new Error(ANALYSIS_RESULT_ERROR_MESSAGE);
    result.artId = data.artId;
  }

  if (Array.isArray(data.items)) {
    const items = data.items
      .slice(0, MAX_MEAL_ITEMS)
      .map(parseMealItem)
      .filter((item): item is MealItem => item !== null);
    if (items.length > 0) result.items = items;
  }

  return result;
}

export function tryParseAnalysisResult(input: unknown): AIAnalysisResult | null {
  try {
    return parseAnalysisResult(input);
  } catch {
    return null;
  }
}

export function isValidAnalysisResult(input: unknown): input is AIAnalysisResult {
  return tryParseAnalysisResult(input) !== null;
}
