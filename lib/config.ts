/**
 * config.ts — อ่านค่าคอนฟิกจาก .env
 *
 * รวมศูนย์ค่าต่าง ๆ ไว้ที่เดียว ไม่ hardcode
 */

export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || "NupCal",
  description:
    process.env.NEXT_PUBLIC_APP_DESCRIPTION ||
    "นับแคลอรี่ง่าย ๆ แค่ถ่ายรูป",
  accentColor: process.env.NEXT_PUBLIC_ACCENT_COLOR || "#84cc16",
} as const;

export const IMAGE_CONFIG = {
  maxSizeMB: Number(process.env.NEXT_PUBLIC_IMAGE_MAX_SIZE_MB) || 0.5,
  maxDimension: Number(process.env.NEXT_PUBLIC_IMAGE_MAX_DIMENSION) || 800,
  format: (process.env.NEXT_PUBLIC_IMAGE_FORMAT || "image/webp") as string,
} as const;

export const STORAGE_CONFIG = {
  expiryDays: Number(process.env.NEXT_PUBLIC_EXPIRY_DAYS) || 7,
} as const;

export const AI_CONFIG = {
  apiUrl: process.env.NEXT_PUBLIC_AI_API_URL || "https://generativelanguage.googleapis.com/v1beta/models",
  model: process.env.NEXT_PUBLIC_AI_API_MODEL || "gemini-2.5-flash",
  apiKey: process.env.NEXT_PUBLIC_AI_API_KEY || "",
} as const;
