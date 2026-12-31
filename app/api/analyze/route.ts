import { NextResponse } from "next/server";
import { analyzeFood, analyzeNutritionLabel, analyzeText } from "@/lib/gemini";

export const runtime = "nodejs";

type AnalyzeBody = {
  mode?: string;
  images?: unknown;
  base64?: string;
  description?: string;
  name?: string;
  amount?: string;
  items?: unknown;
  details?: string;
};

type MenuItemInput = {
  name?: unknown;
  amount?: unknown;
};

const MAX_IMAGE_LENGTH = 6_000_000;
const MAX_TOTAL_IMAGE_LENGTH = 4_000_000;
const MAX_IMAGES = 8;
const MAX_TEXT_ITEMS = 12;

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let body: AnalyzeBody;
  try {
    body = (await request.json()) as AnalyzeBody;
  } catch {
    return jsonError("รูปแบบคำขอไม่ถูกต้อง", 400);
  }

  try {
    switch (body.mode) {
      case "food":
      case "label": {
        const rawImages = Array.isArray(body.images)
          ? body.images
          : typeof body.base64 === "string"
            ? [body.base64]
            : [];
        if (rawImages.length === 0) {
          return jsonError("ไม่พบรูปภาพสำหรับวิเคราะห์", 400);
        }
        if (rawImages.length > MAX_IMAGES) {
          return jsonError(`เพิ่มรูปได้ไม่เกิน ${MAX_IMAGES} รูปต่อการวิเคราะห์`, 400);
        }
        if (rawImages.some((image) => typeof image !== "string" || image.length === 0)) {
          return jsonError("รูปแบบรูปภาพไม่ถูกต้อง", 400);
        }
        const images = rawImages as string[];
        if (images.some((image) => image.length > MAX_IMAGE_LENGTH)) {
          return jsonError("รูปภาพมีขนาดใหญ่เกินไป", 413);
        }
        if (images.reduce((sum, image) => sum + image.length, 0) > MAX_TOTAL_IMAGE_LENGTH) {
          return jsonError("รูปภาพรวมกันมีขนาดใหญ่เกินไป", 413);
        }
        const description = typeof body.description === "string" ? body.description : "";
        if (body.mode === "food") {
          return NextResponse.json(await analyzeFood(images, description));
        }
        return NextResponse.json(await analyzeNutritionLabel(images, description));
      }
      case "text": {
        const rawItems: MenuItemInput[] = Array.isArray(body.items)
          ? (body.items as MenuItemInput[])
          : typeof body.name === "string"
            ? [{ name: body.name, amount: body.amount }]
            : [];
        if (rawItems.length > MAX_TEXT_ITEMS) {
          return jsonError(`เพิ่มเมนูได้ไม่เกิน ${MAX_TEXT_ITEMS} รายการต่อการวิเคราะห์`, 400);
        }
        const items = rawItems
          .map((item) => ({
            name: typeof item?.name === "string" ? item.name.trim() : "",
            amount: typeof item?.amount === "string" ? item.amount.trim() : "",
          }))
          .filter((item) => item.name.length > 0);
        if (items.length === 0) return jsonError("กรุณาระบุชื่ออาหาร", 400);
        if (items.some((item) => item.name.length > 120 || item.amount.length > 80)) {
          return jsonError("ชื่ออาหารหรือปริมาณยาวเกินไป", 400);
        }
        return NextResponse.json(
          await analyzeText(items, typeof body.details === "string" ? body.details : "")
        );
      }
      default:
        return jsonError("โหมดวิเคราะห์ไม่ถูกต้อง", 400);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "เกิดข้อผิดพลาดในการวิเคราะห์ กรุณาลองใหม่อีกครั้ง";
    const status = /rate limit|ถี่เกินไป/i.test(message) ? 429 : /รูปภาพมีขนาดใหญ่/.test(message) ? 413 : 502;
    return jsonError(message, status);
  }
}
