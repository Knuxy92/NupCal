/**
 * config.ts — อ่านค่าคอนฟิกจาก .env
 *
 * รวมศูนย์ค่าต่าง ๆ ไว้ที่เดียว ไม่ hardcode
 */

function toNumber(value: string | undefined, fallback: number): number {
  if (value === undefined || value.trim() === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || "NupCal",
  description:
    process.env.NEXT_PUBLIC_APP_DESCRIPTION ||
    "นับแคลอรี่ง่าย ๆ แค่ถ่ายรูป",
  accentColor: process.env.NEXT_PUBLIC_ACCENT_COLOR || "#84cc16",
} as const;

export const IMAGE_CONFIG = {
  maxSizeMB: toNumber(process.env.NEXT_PUBLIC_IMAGE_MAX_SIZE_MB, 0.5),
  maxDimension: toNumber(process.env.NEXT_PUBLIC_IMAGE_MAX_DIMENSION, 800),
  format: process.env.NEXT_PUBLIC_IMAGE_FORMAT || "image/webp",
} as const;

export const STORAGE_CONFIG = {
  expiryDays: toNumber(process.env.NEXT_PUBLIC_EXPIRY_DAYS, 7),
} as const;


export interface MealItem {
  name: string;
  amount?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  artId: string;
}

export interface AIAnalysisResult {
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Chosen illustration id from lib/art catalog, or "other" for fallback. */
  artId?: string;
  items?: MealItem[];
}
