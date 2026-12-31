/**
 * gemini.ts — เรียก Gemini ผ่าน @google/genai SDK พร้อม structured output
 */

import { GoogleGenAI, Type } from "@google/genai";
import type { AIAnalysisResult, MealItem } from "./config";
import { ART_BY_ID, ART_PROMPT_CATALOG, FALLBACK_LABEL_ID, OTHER_ART_ID } from "./art";

export type { AIAnalysisResult } from "./config";

function readThinkingBudget(): number {
  const raw = process.env.GEMINI_THINKING_BUDGET ?? process.env.NEXT_PUBLIC_AI_THINKING_BUDGET;
  if (raw === undefined || raw.trim() === "") return 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

const AI_MODEL = process.env.GEMINI_MODEL || "gemini-helium";
const AI_FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.8-flash";
const AI_KEY = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_AI_API_KEY || "";
const AI_THINKING_BUDGET = readThinkingBudget();
const MAX_MEAL_ITEMS = 12;

const responseJsonSchema = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      description: "รายการอาหารหรือเครื่องดื่มแต่ละอย่างในมื้อนี้ เรียงตามลำดับ รายการแรกคือรายการหลัก",
      items: {
        type: Type.OBJECT,
        properties: {
          name: {
            type: Type.STRING,
            description: "ชื่ออาหารหรือเครื่องดื่มสั้น ๆ เป็นภาษาไทย",
          },
          amount: {
            type: Type.STRING,
            description: "ปริมาณ เช่น 1 จาน, 1 แก้ว (ถ้าทราบหรือเป็นหนึ่งหน่วยบริโภคปกติ)",
          },
          calories: {
            type: Type.INTEGER,
            description: "แคลอรี่ของรายการนี้โดยประมาณ",
          },
          protein: {
            type: Type.INTEGER,
            description: "โปรตีนของรายการนี้โดยประมาณ (กรัม)",
          },
          carbs: {
            type: Type.INTEGER,
            description: "คาร์โบไฮเดรตของรายการนี้โดยประมาณ (กรัม)",
          },
          fat: {
            type: Type.INTEGER,
            description: "ไขมันของรายการนี้โดยประมาณ (กรัม)",
          },
          artId: {
            type: Type.STRING,
            description: 'รหัสภาพวาดที่ใกล้เคียงที่สุดของรายการนี้จากรายการที่ให้มา หรือ "other" ถ้าไม่มีรูปที่ตรง',
          },
        },
        required: ["name", "calories", "protein", "carbs", "fat", "artId"],
        propertyOrdering: ["name", "amount", "calories", "protein", "carbs", "fat", "artId"],
      },
    },
    description: {
      type: Type.STRING,
      description: "ชื่อทุกรายการเรียงต่อกันด้วย + เช่น ข้าวผัด + น้ำโค้ก",
    },
    calories: {
      type: Type.INTEGER,
      description: "แคลอรี่รวมของทุกรายการ",
    },
    protein: {
      type: Type.INTEGER,
      description: "โปรตีนรวมของทุกรายการ (กรัม)",
    },
    carbs: {
      type: Type.INTEGER,
      description: "คาร์โบไฮเดรตรวมของทุกรายการ (กรัม)",
    },
    fat: {
      type: Type.INTEGER,
      description: "ไขมันรวมของทุกรายการ (กรัม)",
    },
    artId: {
      type: Type.STRING,
      description: 'รหัสภาพวาดหลักของมื้อนี้ ต้องตรงกับ artId ของรายการแรก หรือ "other" ถ้าไม่มีรูปที่ตรง',
    },
  },
  required: ["items", "description", "calories", "protein", "carbs", "fat", "artId"],
  propertyOrdering: ["items", "description", "calories", "protein", "carbs", "fat", "artId"],
} as const;

const toNonNegativeInt = (value: unknown): number => {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.round(num) : 0;
};

const cleanText = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const normalizeArtId = (value: unknown, fallbackArtId: string): string => {
  const id = cleanText(value);
  return id && ART_BY_ID[id] ? id : fallbackArtId;
};

const ART_GUIDE = `
- Choose artId from the artwork catalog below: select a single closest matching illustration id for each item and for the top-level artId, copying it exactly. The top-level artId must match the first item's artId. If no illustration fits, use "${OTHER_ART_ID}".
Available artwork ids (category: ids):
${ART_PROMPT_CATALOG}`;

function normalizeItem(
  raw: unknown,
  forceArtId: string | undefined,
  fallbackArtId: string
): MealItem | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  const name = cleanText(data.name);
  if (!name) return null;
  const amount = cleanText(data.amount);
  const item: MealItem = {
    name,
    calories: toNonNegativeInt(data.calories),
    protein: toNonNegativeInt(data.protein),
    carbs: toNonNegativeInt(data.carbs),
    fat: toNonNegativeInt(data.fat),
    artId: forceArtId ?? normalizeArtId(data.artId, fallbackArtId),
  };
  if (amount) item.amount = amount;
  return item;
}

function sumItems(items: MealItem[]) {
  return items.reduce(
    (totals, item) => ({
      calories: totals.calories + item.calories,
      protein: totals.protein + item.protein,
      carbs: totals.carbs + item.carbs,
      fat: totals.fat + item.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function normalizeResult(
  raw: unknown,
  options: { fallbackArtId?: string; forceArtId?: string } = {}
): AIAnalysisResult {
  const fallbackArtId = normalizeArtId(options.fallbackArtId, OTHER_ART_ID);
  const data = (raw ?? {}) as Record<string, unknown>;
  const rawItems = Array.isArray(data.items) ? data.items : [];
  const items = rawItems
    .map((entry) => normalizeItem(entry, options.forceArtId, fallbackArtId))
    .filter((entry): entry is MealItem => entry !== null)
    .slice(0, MAX_MEAL_ITEMS);

  if (items.length > 0) {
    const totals = sumItems(items);
    return {
      description: items.map((item) => item.name).join(" + "),
      ...totals,
      artId: options.forceArtId ?? items[0].artId,
      items,
    };
  }

  const description = cleanText(data.description) || "อาหาร";
  const calories = toNonNegativeInt(data.calories);
  const protein = toNonNegativeInt(data.protein);
  const carbs = toNonNegativeInt(data.carbs);
  const fat = toNonNegativeInt(data.fat);
  const artId = options.forceArtId ?? normalizeArtId(data.artId, fallbackArtId);
  const item: MealItem = { name: description, calories, protein, carbs, fat, artId };
  return { description, calories, protein, carbs, fat, artId, items: [item] };
}

function collapseToSingleItem(result: AIAnalysisResult): AIAnalysisResult {
  const artId = result.artId || OTHER_ART_ID;
  return {
    ...result,
    artId,
    items: [
      {
        name: result.description,
        calories: result.calories,
        protein: result.protein,
        carbs: result.carbs,
        fat: result.fat,
        artId,
      },
    ],
  };
}

function extractImage(dataUrl: string): { data: string; mimeType: string } {
  const match = dataUrl.match(/^data:([^;,]+);base64,([\s\S]*)$/);
  if (match) return { mimeType: match[1], data: match[2] };
  return { mimeType: "image/jpeg", data: dataUrl };
}

type InlineImage = { data: string; mimeType: string };

function geminiErrorMessage(safeMessage: string): string {
  if (/429|RESOURCE_EXHAUSTED|quota|rate limit/i.test(safeMessage)) {
    return "เรียก Gemini ถี่เกินไป (rate limit) กรุณารอสักครู่แล้วลองอีกครั้ง";
  }
  if (/401|403|API_KEY_INVALID|PERMISSION_DENIED|invalid api key/i.test(safeMessage)) {
    return "API Key ของ Gemini ไม่ถูกต้องหรือไม่มีสิทธิ์ใช้งาน";
  }
  if (/404|NOT_FOUND/i.test(safeMessage)) {
    return "ไม่พบโมเดลที่ตั้งค่าไว้ ตรวจสอบ GEMINI_MODEL";
  }
  return "เกิดข้อผิดพลาดในการวิเคราะห์ กรุณาลองใหม่อีกครั้ง";
}

async function callGeminiAPI(
  systemPrompt: string,
  userText: string,
  images: InlineImage[] = [],
  normalizeOptions: { fallbackArtId?: string; forceArtId?: string } = {}
): Promise<AIAnalysisResult> {
  const apiKey = AI_KEY;
  const thinkingBudget = AI_THINKING_BUDGET;
  if (!apiKey) {
    throw new Error("เซิร์ฟเวอร์ยังไม่ได้ตั้งค่า GEMINI_API_KEY");
  }

  const parts: { inlineData?: { data: string; mimeType: string }; text?: string }[] = [];
  for (const image of images) {
    parts.push({ inlineData: { data: image.data, mimeType: image.mimeType } });
  }
  parts.push({ text: userText });

  const candidates = Array.from(
    new Set([AI_MODEL, AI_FALLBACK_MODEL].map((model) => model.trim()).filter(Boolean))
  );
  const ai = new GoogleGenAI({ apiKey });
  let lastSafeMessage = "";

  for (let index = 0; index < candidates.length; index += 1) {
    const model = candidates[index];
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts }],
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseJsonSchema,
          ...(thinkingBudget !== undefined ? { thinkingConfig: { thinkingBudget } } : {}),
        },
      });

      const resultText = response.text;
      if (!resultText) {
        throw new Error("ไม่ได้คำตอบจาก AI");
      }

      return normalizeResult(JSON.parse(resultText), normalizeOptions);
    } catch (error) {
      const rawMessage = error instanceof Error ? error.message : String(error);
      const safeMessage = apiKey ? rawMessage.split(apiKey).join("***") : rawMessage;
      lastSafeMessage = safeMessage;
      console.error(`Gemini API Error (${model}):`, safeMessage);
      if (index < candidates.length - 1) {
        console.warn(`Gemini model ${model} failed, retrying with ${candidates[index + 1]}`);
      }
    }
  }

  throw new Error(geminiErrorMessage(lastSafeMessage));
}

/** 1. โหมดถ่ายรูปอาหาร (สูงสุด 8 รูปต่อการวิเคราะห์ 1 ครั้ง) */
export async function analyzeFood(
  base64Images: string | string[],
  userDescription?: string
): Promise<AIAnalysisResult> {
  const list = Array.isArray(base64Images) ? base64Images : [base64Images];
  if (list.length === 0) throw new Error("ไม่พบรูปภาพสำหรับวิเคราะห์");
  if (list.length > 8) throw new Error("เพิ่มรูปได้ไม่เกิน 8 รูปต่อการวิเคราะห์");
  const images = list.map(extractImage);
  const many = images.length > 1;
  const systemPrompt = `You are an expert nutritionist estimating energy and macronutrients from food photos.
- Identify each distinct food or drink item visible in the photos and estimate its portion size. Treat the images as primary evidence; apply any user notes when provided.
- ${many ? "The user provided multiple photos (up to 8) of the SAME single meal, possibly from different angles, with different items, or showing more of the portion. Combine ALL photos as evidence for one meal and do not double count the same dish or portion appearing in several photos. If different photos clearly show different items of one meal, list each distinct item separately." : "The user provided one photo for this meal. If the photo contains several distinct foods or drinks, list each one separately."}
- Return 1 to 12 entries in the items array, one entry per distinct food or drink. If a photo contains several foods or drinks, separate them into individual items instead of merging them into one item. Use short, natural Thai names for each item, including preparation details when clear (e.g. \"ข้าวมันไก่ไม่เอาหนัง\"). Include amount when it is clear or a typical serving.
- Estimate calories (kcal), protein (g), carbohydrates (g), and fat (g) for each item's full portion. Account for cooking oil, sauces, dressings, toppings, and hidden fats. Then set the top-level calories, protein, carbs, and fat to the sum of all items.
- description must join the item names with \"+\" in the same order (for example \"ข้าวผัด + น้ำโค้ก\"). Do not add commentary.
- If the image is unclear, list your best distinct items. If no food is shown, use description \"ไม่สามารถระบุอาหารจากภาพได้\", an empty items array, and 0 for all nutrients.
- Use realistic everyday averages. Return integers only and never negative values.${ART_GUIDE}
Return only JSON matching the provided schema.`;

  let userText = many
    ? `ช่วยวิเคราะห์อาหารจากภาพทั้ง ${images.length} รูปนี้ให้หน่อย โดยถือว่าเป็นอาหารมื้อเดียวกัน`
    : `ช่วยวิเคราะห์อาหารในภาพนี้ให้หน่อย`;
  if (userDescription && userDescription.trim() !== "") {
    userText += `\nข้อมูลเพิ่มเติมจากผู้ใช้เกี่ยวกับอาหารจานนี้: "${userDescription}"\nกรุณานำข้อมูลเพิ่มเติมนี้มาพิจารณาประกอบการวิเคราะห์ด้วย เช่น หากผู้ใช้บอกว่า "ไม่ใส่น้ำตาล" คาร์โบไฮเดรตควรจะน้อยลง หรือหากระบุส่วนผสมพิเศษให้รวมเข้าไปด้วย`;
  }

  return callGeminiAPI(systemPrompt, userText, images);
}

/** 2. โหมดถ่ายตารางโภชนาการ (สูงสุด 8 รูปต่อการวิเคราะห์ 1 ครั้ง) */
export async function analyzeNutritionLabel(
  base64Images: string | string[],
  userDescription?: string
): Promise<AIAnalysisResult> {
  const list = Array.isArray(base64Images) ? base64Images : [base64Images];
  if (list.length === 0) throw new Error("ไม่พบรูปภาพสำหรับวิเคราะห์");
  if (list.length > 8) throw new Error("เพิ่มรูปได้ไม่เกิน 8 รูปต่อการวิเคราะห์");
  const images = list.map(extractImage);
  const many = images.length > 1;
  const systemPrompt = `You are an expert at reading nutrition labels. Extract data from the Nutrition Facts table visible in the photos.
- Find Calories, Protein, Total Carbohydrate, and Total Fat. Use the values per serving as printed; if only per-100g values are shown, use those. Do not rescale unless the label clearly gives a different single serving.
- ${many ? "The user provided multiple nutrition-label photos (up to 8) as part of the SAME meal or snack, usually one photo per product. For EACH distinct product, create one item. Do not double count if the same product label appears in more than one photo. If there is only one product across several photos of the same label, include it once." : "The user provided one nutrition-label photo. If it shows several distinct products, create one item per product."}
- Return 1 to 12 entries in the items array, one entry per distinct product. Use the shortest Thai product name visible on the package as the item name, or \"อาหารจากฉลากโภชนาการ\" if no name is legible. Put the serving text in amount when visible.
- Set every item's artId to \"${FALLBACK_LABEL_ID}\" and the top-level artId to \"${FALLBACK_LABEL_ID}\".
- Set the top-level calories, protein, carbs, and fat to the sum of all items.
- description must join the item names with \"+\" in the same order (for example \"นมจืด + ขนมปัง\"). Do not add commentary.
- Read digits carefully. If a nutrient is not explicitly listed but is clearly inferable from the panel, use the closest printed value; if truly unavailable, use 0.
- If no label is legible, use description \"อาหารจากฉลากโภชนาการ\", an empty items array, and 0 for all nutrients.
- Return integers only and never negative values.
Return only JSON matching the provided schema.`;

  let userText = many
    ? `ดึงข้อมูลโภชนาการจากฉลากทั้ง ${images.length} รูปนี้ แยกเป็นรายการต่อผลิตภัณฑ์ แล้วรวมเป็นยอดรวมของมื้อนี้`
    : `ดึงข้อมูลโภชนาการจากฉลากในภาพนี้`;
  if (userDescription && userDescription.trim() !== "") {
    userText += `\nข้อมูลเพิ่มเติมจากผู้ใช้: "${userDescription}"\nกรุณานำข้อมูลเพิ่มเติมนี้มาพิจารณาประกอบการอ่านฉลากด้วย`;
  }
  return callGeminiAPI(systemPrompt, userText, images, {
    fallbackArtId: FALLBACK_LABEL_ID,
    forceArtId: FALLBACK_LABEL_ID,
  });
}

export interface TextFoodItem {
  name: string;
  amount?: string;
}

/** 3. โหมดพิมพ์ข้อความล้วน (รองรับหลายเมนูในมื้อเดียว) */
export async function analyzeText(
  items: TextFoodItem[],
  description: string
): Promise<AIAnalysisResult> {
  if (items.length === 0) throw new Error("กรุณาระบุชื่ออาหาร");
  if (items.length > 12) throw new Error("เพิ่มเมนูได้ไม่เกิน 12 รายการต่อการวิเคราะห์");
  const systemPrompt = `You are an expert nutritionist estimating nutrition from a text description.
- The user listed ${items.length} menu item(s) eaten together as ONE meal. Evaluate each listed row separately and return exactly ${items.length} entries in items, in the SAME order as the user's list. Do not merge, split, omit, duplicate, or add rows. Use the user's name for each item and include amount when provided or when a typical serving is needed.
- Estimate calories (kcal), protein (g), carbohydrates (g), and fat (g) for each item using the stated amount and preparation details. Use standard Thai and international food-composition averages; adjust for the given amounts and preparation details. If an amount is missing, assume one typical serving. For vague or mixed dishes, make a reasonable composite estimate including typical cooking oil and sauces.
- Set the top-level calories, protein, carbs, and fat to the sum of all items.
- description must join the item names with \"+\" in the same order (for example \"ข้าวมันไก่ + ลาเต้เย็น\"). Do not add commentary.
- The top-level artId must match the first item's artId. Return integers only and never negative values.${ART_GUIDE}
Return only JSON matching the provided schema.`;

  const lines = items
    .map((item, index) => `${index + 1}. "${item.name}" — ปริมาณ: "${item.amount?.trim() || "1 หน่วยปกติ (หนึ่งเสิร์ฟ)"}"`)
    .join("\n");
  const userText = `ผู้ใช้ได้กรอกข้อมูลอาหารมาดังนี้
รายการอาหาร (${items.length} รายการ):
${lines}
รายละเอียดเพิ่มเติม: "${description || "-"}"

กรุณาประเมินแต่ละรายการแยกกัน (แคลอรี่, โปรตีน, คาร์โบไฮเดรต, ไขมัน) ตามปริมาณและรายละเอียดที่ให้มา แล้วรวมยอดทั้งหมดของทุกรายการ`;

  const result = await callGeminiAPI(systemPrompt, userText);
  const resultItems = result.items;
  if (!resultItems || resultItems.length !== items.length) {
    return collapseToSingleItem(result);
  }
  const alignedItems = resultItems.map((item, index) => {
    const input = items[index];
    const inputName = input.name.trim();
    const inputAmount = input.amount?.trim();
    const aligned: MealItem = {
      ...item,
      name: inputName || item.name,
    };
    if (inputAmount) aligned.amount = inputAmount;
    return aligned;
  });
  const firstItem = alignedItems[0];
  return {
    ...result,
    description: alignedItems.map((item) => item.name).join(" + "),
    artId: firstItem?.artId ?? result.artId,
    items: alignedItems,
  };
}
