/**
 * gemini.ts — เรียก Gemini ผ่าน @google/genai SDK พร้อม structured output
 */

import { GoogleGenAI, Type } from "@google/genai";
import type { AIAnalysisResult } from "./config";
import { ART_PROMPT_CATALOG } from "./art";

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

const responseJsonSchema = {
  type: Type.OBJECT,
  properties: {
    description: {
      type: Type.STRING,
      description: "ชื่ออาหารสั้นๆ ชัดเจน",
    },
    calories: {
      type: Type.INTEGER,
      description: "แคลอรี่รวมโดยประมาณ",
    },
    protein: {
      type: Type.INTEGER,
      description: "โปรตีนรวมโดยประมาณ (กรัม)",
    },
    carbs: {
      type: Type.INTEGER,
      description: "คาร์โบไฮเดรตรวมโดยประมาณ (กรัม)",
    },
    fat: {
      type: Type.INTEGER,
      description: "ไขมันรวมโดยประมาณ (กรัม)",
    },
    artId: {
      type: Type.STRING,
      description: 'รหัสภาพวาดที่ใกล้เคียงที่สุดจากรายการที่ให้มา หรือ "other" ถ้าไม่มีรูปที่ตรง',
    },
  },
  required: ["description", "calories", "protein", "carbs", "fat", "artId"],
  propertyOrdering: ["description", "calories", "protein", "carbs", "fat", "artId"],
} as const;

const toNonNegativeInt = (value: unknown): number => {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.round(num) : 0;
};

const ART_GUIDE = `\n- Choose artId from the artwork catalog below: select the single closest matching illustration id for the dish, copying it exactly. If no illustration fits, use "other".\nAvailable artwork ids (category: ids):\n${ART_PROMPT_CATALOG}`;

function normalizeResult(raw: unknown): AIAnalysisResult {
  const data = (raw ?? {}) as Record<string, unknown>;
  return {
    description: String(data.description ?? "").trim() || "อาหาร",
    calories: toNonNegativeInt(data.calories),
    protein: toNonNegativeInt(data.protein),
    carbs: toNonNegativeInt(data.carbs),
    fat: toNonNegativeInt(data.fat),
    artId: String(data.artId ?? "").trim() || "other",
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
  images: InlineImage[] = []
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

      return normalizeResult(JSON.parse(resultText));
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
- Identify the dish and visible portion size. Treat the images as primary evidence; apply any user notes when provided.
- ${many ? "The user provided multiple photos (up to 8) of the SAME single meal, possibly from different angles, with different items, or showing more of the portion. Combine ALL photos as evidence for one meal and do not double count the same dish or portion appearing in several photos. If different photos clearly show different parts of one meal, sum them into one total." : "The user provided one photo for this meal."}
- Estimate calories (kcal), protein (g), carbohydrates (g), and fat (g) for the full portion shown. Account for cooking oil, sauces, dressings, toppings, and hidden fats.
- If the image is unclear or contains multiple items, choose the most likely interpretation and estimate the total edible portion. If no food is shown, use description "ไม่สามารถระบุอาหารจากภาพได้" and 0 for all nutrients.
- description must be a short, natural Thai dish name, including preparation details when clear (e.g. "ข้าวมันไก่ไม่เอาหนัง"). Do not add commentary.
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
- ${many ? "The user provided multiple nutrition-label photos (up to 8) as part of the SAME meal or snack, usually one photo per product. Extract the values for EACH distinct product and SUM all of them into one combined total. Do not double count if the same product label appears in more than one photo. If there is only one product across several photos of the same label, use its values once." : "The user provided one nutrition-label photo."}
- Read digits carefully. If a nutrient is not explicitly listed but is clearly inferable from the panel, use the closest printed value; if truly unavailable, use 0.
- description must be the shortest Thai product name visible on the package${many ? ", summarizing all distinct products concisely separated by \"+\" (for example \"นมจืด + ขนมปัง\")" : ""}. If no name is legible, use "อาหารจากฉลากโภชนาการ". Do not add commentary.
- Set artId to "fallback-label" for every nutrition-label image.
- Return integers only and never negative values.
Return only JSON matching the provided schema.`;

  let userText = many
    ? `ดึงข้อมูลโภชนาการจากฉลากทั้ง ${images.length} รูปนี้ แล้วรวมเป็นยอดรวมของมื้อนี้`
    : `ดึงข้อมูลโภชนาการจากฉลากในภาพนี้`;
  if (userDescription && userDescription.trim() !== "") {
    userText += `\nข้อมูลเพิ่มเติมจากผู้ใช้: "${userDescription}"\nกรุณานำข้อมูลเพิ่มเติมนี้มาพิจารณาประกอบการอ่านฉลากด้วย`;
  }
  const result = await callGeminiAPI(systemPrompt, userText, images);
  return { ...result, artId: "fallback-label" };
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
  const many = items.length > 1;
  const systemPrompt = `You are an expert nutritionist estimating nutrition from a text description.
- Estimate calories (kcal), protein (g), carbohydrates (g), and fat (g) for the stated foods and amounts.
- Use standard Thai and international food-composition averages; adjust for the given amounts and preparation details.
- If an amount is missing, assume one typical serving. For vague or mixed dishes, make a reasonable composite estimate including typical cooking oil and sauces.
- ${many ? "The user listed multiple menu items eaten together as ONE meal. Estimate each item separately using its own amount, then SUM calories, protein, carbohydrates, and fat across all items into one combined total. description must concisely summarize all items in Thai separated by \"+\" (for example \"ข้าวมันไก่ + ลาเต้เย็น\"). Choose artId for the main/primary dish among the items." : "description must be a concise, natural Thai dish name."} Do not add commentary.
- Return integers only and never negative values.${ART_GUIDE}
Return only JSON matching the provided schema.`;

  const lines = items
    .map((item, index) => `${index + 1}. "${item.name}" — ปริมาณ: "${item.amount?.trim() || "1 หน่วยปกติ (หนึ่งเสิร์ฟ)"}"`)
    .join("\n");
  const userText = `ผู้ใช้ได้กรอกข้อมูลอาหารมาดังนี้
รายการอาหาร (${items.length} รายการ):
${lines}
รายละเอียดเพิ่มเติม: "${description || '-'}"

กรุณาประเมินและกะปริมาณแคลอรี่ (Calories), โปรตีน, คาร์โบไฮเดรต, และไขมัน รวมทั้งหมดของรายการอาหารข้างต้น อย่างสมเหตุสมผลที่สุด ตามปริมาณและรายละเอียดที่ให้มา`;

  return callGeminiAPI(systemPrompt, userText);
}
