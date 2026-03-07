/**
 * gemini.ts — ฟังก์ชันสำหรับเรียก Gemini API ผ่าน REST API (Fetch)
 */

import { AI_CONFIG } from "./config";

// กำหนด Schema สำหรับ Output ที่จะได้จาก AI
const responseSchema = {
  type: "OBJECT",
  properties: {
    description: {
      type: "STRING",
      description: "ชื่ออาหารสั้นๆ ชัดเจน",
    },
    calories: {
      type: "INTEGER",
      description: "แคลอรี่รวมโดยประมาณ",
    },
    protein: {
      type: "INTEGER",
      description: "โปรตีนรวมโดยประมาณ (กรัม)",
    },
    carbs: {
      type: "INTEGER",
      description: "คาร์โบไฮเดรตรวมโดยประมาณ (กรัม)",
    },
    fat: {
      type: "INTEGER",
      description: "ไขมันรวมโดยประมาณ (กรัม)",
    },
  },
  required: ["description", "calories", "protein", "carbs", "fat"],
};

export interface AIAnalysisResult {
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

/** ฟังก์ชันช่วยเหลือส่งคำขอไป Gemini REST API */
async function callGeminiAPI(systemPrompt: string, userText: string, base64Data?: string): Promise<AIAnalysisResult> {
  const { apiUrl, model, apiKey } = AI_CONFIG;
  if (!apiKey) {
    throw new Error("ยังไม่ได้ตั้งค่า API Key ของ Gemini");
  }

  // รูปแบบ URL: https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=API_KEY
  const endpoint = `${apiUrl}/${model}:generateContent?key=${apiKey}`;

  const parts: any[] = [];

  // แนบรูปภาพถ้ามี
  if (base64Data) {
    parts.push({
      inlineData: {
        data: base64Data,
        mimeType: "image/jpeg",
      },
    });
  }

  // แนบข้อความ Prompt
  parts.push({ text: userText });

  const body = {
    system_instruction: {
      parts: [
        { text: systemPrompt }
      ]
    },
    contents: [
      {
        role: "user",
        parts: parts,
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: responseSchema,
    },
  };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API Error Response:", errorText);
      throw new Error(`API Error: ${response.status} - ทวีคูณข้อผิดพลาดในการเชื่อมต่อ`);
    }

    const data = await response.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!resultText) {
      throw new Error("ไม่ได้คำตอบจาก AI");
    }

    return JSON.parse(resultText) as AIAnalysisResult;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("เกิดข้อผิดพลาดในการวิเคราะห์ กรุณาลองใหม่อีกครั้ง");
  }
}

/** 1. โหมดถ่ายรูปอาหาร */
export async function analyzeFood(
  base64Image: string,
  userDescription?: string
): Promise<AIAnalysisResult> {
  const base64Data = base64Image.split(",")[1] || base64Image;
  const systemPrompt = `คุณคือนักโภชนาการที่เชี่ยวชาญการกะปริมาณแคลอรี่และสารอาหารจากภาพถ่าย กรุณาวิเคราะห์ภาพอาหารนี้และประเมินค่าโภชนาการทั้งหมด กลับมาเป็นรูปแบบ JSON ตามที่กำหนดไว้`;
  
  let userText = `ช่วยวิเคราะห์อาหารในภาพนี้ให้หน่อย`;
  if (userDescription && userDescription.trim() !== "") {
    userText += `\nข้อมูลเพิ่มเติมจากผู้ใช้เกี่ยวกับอาหารจานนี้: "${userDescription}"\nกรุณานำข้อมูลเพิ่มเติมนี้มาพิจารณาประกอบการวิเคราะห์ด้วย เช่น หากผู้ใช้บอกว่า "ไม่ใส่น้ำตาล" คาร์โบไฮเดรตควรจะน้อยลง หรือหากระบุส่วนผสมพิเศษให้รวมเข้าไปด้วย`;
  }

  return callGeminiAPI(systemPrompt, userText, base64Data);
}

/** 2. โหมดถ่ายตารางโภชนาการ */
export async function analyzeNutritionLabel(
  base64Image: string
): Promise<AIAnalysisResult> {
  const base64Data = base64Image.split(",")[1] || base64Image;
  const systemPrompt = `คุณคือผู้เชี่ยวชาญด้านการอ่านฉลากโภชนาการ
กรุณาอ่านข้อมูลจาก "ตารางข้อมูลโภชนาการ (Nutrition Facts)" ในภาพนี้
ให้ดึงข้อมูล แคลอรี่ (Calories), โปรตีน (Protein), คาร์โบไฮเดรตทั้งหมด (Total Carbohydrate), และ ไขมันทั้งหมด (Total Fat)
และสรุปชื่อที่สั้นที่สุดที่พอจะระบุได้จากภาพ (ถ้าไม่เห็นชื่อชัดเจน ให้ใช้คำว่า "อาหารจากฉลากโภชนาการ")
ให้ดึงข้อมูลเป็นต่อ 1 หน่วยบริโภค หรือตามที่ฉลากระบุไว้ (เอาที่ชัดเจนที่สุด)
ผลลัพธ์ที่ตอบกลับต้องเป็น JSON Schema ตามที่กำหนด`;

  const userText = `ดึงข้อมูลโภชนาการจากฉลากในภาพนี้`;

  return callGeminiAPI(systemPrompt, userText, base64Data);
}

/** 3. โหมดพิมพ์ข้อความล้วน */
export async function analyzeText(
  name: string,
  amount: string,
  description: string
): Promise<AIAnalysisResult> {
  const systemPrompt = `คุณคือนักโภชนาการ ประเมินแคลอรี่และสารอาหารจากข้อความล้วนๆ โดยคาดเดาจากมาตรฐานทั่วไปของเมนูนั้นๆ และตอบกลับเป็น JSON Schema ตามที่กำหนดให้ตรงไปตรงมา`;

  const userText = `ผู้ใช้ได้กรอกข้อมูลอาหารมาดังนี้
ชื่ออาหาร: "${name}"
ปริมาณ: "${amount || '1 จาน ปกติ'}"
รายละเอียดเพิ่มเติม: "${description || '-'}"

กรุณาประเมินและกะปริมาณแคลอรี่ (Calories), โปรตีน, คาร์โบไฮเดรต, และไขมัน อย่างสมเหตุสมผลที่สุด ตามปริมาณและรายละเอียดที่ให้มา`;

  return callGeminiAPI(systemPrompt, userText);
}
