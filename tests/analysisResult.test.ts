import { describe, expect, test } from "bun:test";
import {
  ANALYSIS_RESULT_ERROR_MESSAGE,
  isValidAnalysisResult,
  parseAnalysisResult,
  tryParseAnalysisResult,
} from "../lib/analysisResult";

function validResult() {
  return {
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
  };
}

describe("parseAnalysisResult", () => {
  test("returns normalized valid result", () => {
    expect(parseAnalysisResult(validResult())).toEqual(validResult());
  });

  test("normalizes items with existing client defaults and filters invalid entries", () => {
    const parsed = parseAnalysisResult({
      description: "มื้อกลางวัน",
      calories: 600,
      protein: 25,
      carbs: 70,
      fat: 20,
      artId: "lunch",
      items: [
        {
          name: "  ข้าวผัด  ",
          amount: "  1 จาน  ",
          calories: 400,
          protein: 15,
          carbs: 50,
          fat: 12,
          artId: "  fried-rice  ",
        },
        {
          name: "ไข่ต้ม",
          amount: "   ",
          calories: 70,
          protein: 6,
          carbs: 1,
          fat: 5,
          artId: "   ",
        },
        { name: "", calories: 10, protein: 1, carbs: 1, fat: 1, artId: "x" },
        { name: "ไม่มีพิกัด", calories: "10", protein: 1, carbs: 1, fat: 1, artId: "x" },
        { name: "ติดลบ?", calories: 10, protein: 1, carbs: 1, fat: 1, artId: "x", extra: true },
        null,
        "bad",
      ],
    });

    expect(parsed).toEqual({
      description: "มื้อกลางวัน",
      calories: 600,
      protein: 25,
      carbs: 70,
      fat: 20,
      artId: "lunch",
      items: [
        {
          name: "ข้าวผัด",
          amount: "1 จาน",
          calories: 400,
          protein: 15,
          carbs: 50,
          fat: 12,
          artId: "fried-rice",
        },
        {
          name: "ไข่ต้ม",
          calories: 70,
          protein: 6,
          carbs: 1,
          fat: 5,
          artId: "other",
        },
        {
          name: "ติดลบ?",
          calories: 10,
          protein: 1,
          carbs: 1,
          fat: 1,
          artId: "x",
        },
      ],
    });
  });

  test("drops items when absent, non-array, or all invalid", () => {
    for (const items of [undefined, null, "bad", {}, [], [{ name: "bad" }]]) {
      const parsed = parseAnalysisResult({ ...validResult(), items });
      expect(parsed.items).toBeUndefined();
      expect("items" in parsed).toBe(false);
    }
  });

  test("omits top-level artId when absent and keeps optional string artId", () => {
    const withoutArtId = { ...validResult(), artId: undefined };
    const parsed = parseAnalysisResult(withoutArtId);
    expect("artId" in parsed).toBe(false);

    const withEmptyArtId = parseAnalysisResult({ ...validResult(), artId: "" });
    expect(withEmptyArtId.artId).toBe("");
  });

  test("truncates items to the first 12 entries", () => {
    const items = Array.from({ length: 15 }, (_, index) => ({
      name: `item ${index}`,
      calories: index + 1,
      protein: 1,
      carbs: 1,
      fat: 1,
      artId: "other",
    }));
    const parsed = parseAnalysisResult({ ...validResult(), items });
    expect(parsed.items).toHaveLength(12);
    expect(parsed.items?.map((item) => item.name)).toEqual(
      Array.from({ length: 12 }, (_, index) => `item ${index}`)
    );
  });

  test("does not mutate the input object", () => {
    const input = validResult();
    const snapshot = structuredClone(input);
    parseAnalysisResult(input);
    expect(input).toEqual(snapshot);
  });

  test("rejects invalid results with the Thai client-compatible message", () => {
    const base = validResult();
    const invalidInputs: unknown[] = [
      null,
      undefined,
      "result",
      123,
      [],
      { ...base, description: undefined },
      { ...base, description: 123 },
      { ...base, calories: undefined },
      { ...base, calories: "550" },
      { ...base, calories: Number.NaN },
      { ...base, protein: Number.POSITIVE_INFINITY },
      { ...base, carbs: Number.NEGATIVE_INFINITY },
      { ...base, fat: "15" },
      { ...base, artId: 123 },
      { ...base, artId: null },
    ];

    for (const input of invalidInputs) {
      expect(() => parseAnalysisResult(input)).toThrow(ANALYSIS_RESULT_ERROR_MESSAGE);
    }
    expect(ANALYSIS_RESULT_ERROR_MESSAGE).toBe(
      "ได้รับคำตอบจากเซิร์ฟเวอร์ไม่ครบถ้วน กรุณาลองใหม่อีกครั้ง"
    );
  });
});

describe("tryParseAnalysisResult and isValidAnalysisResult", () => {
  test("safe variant returns result or null without throwing", () => {
    expect(tryParseAnalysisResult(validResult())).toEqual(validResult());
    expect(tryParseAnalysisResult(null)).toBeNull();
    expect(tryParseAnalysisResult({ calories: 1 })).toBeNull();
    expect(tryParseAnalysisResult("bad")).toBeNull();
  });

  test("type guard reflects parse validity", () => {
    expect(isValidAnalysisResult(validResult())).toBe(true);
    expect(isValidAnalysisResult({ ...validResult(), items: "bad" })).toBe(true);
    expect(isValidAnalysisResult({ ...validResult(), items: [] })).toBe(true);
    expect(isValidAnalysisResult({ ...validResult(), protein: Number.NaN })).toBe(false);
    expect(isValidAnalysisResult({ ...validResult(), description: null })).toBe(false);
    expect(isValidAnalysisResult(null)).toBe(false);
    expect(isValidAnalysisResult([])).toBe(false);
  });
});
