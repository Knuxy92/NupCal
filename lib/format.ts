import { STORAGE_CONFIG } from "@/lib/config";

const DAY_MS = 24 * 60 * 60 * 1000;

const THAI_WEEKDAYS = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];
const THAI_MONTHS = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

export function thaiDateParts(date: Date) {
  return {
    weekday: THAI_WEEKDAYS[date.getDay()],
    day: String(date.getDate()),
    month: THAI_MONTHS[date.getMonth()],
    year: String(date.getFullYear() + 543),
  };
}

function dateParts(date: Date) {
  return thaiDateParts(date);
}

export function formatThaiDateChip(date: Date): string {
  const p = dateParts(date);
  return `${p.weekday} ${p.day} ${p.month} · ${p.year}`;
}

export function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function formatMealDate(timestamp: number): string {
  const p = dateParts(new Date(timestamp));
  return `${p.weekday} ${p.day} ${p.month} · ${formatTime(timestamp)}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(value || 0));
}

export function daysLeft(createdAt: number, expiryDays = STORAGE_CONFIG.expiryDays): number {
  const expiryDate = createdAt + expiryDays * DAY_MS;
  return Math.max(0, Math.ceil((expiryDate - Date.now()) / DAY_MS));
}

export type DayGroup = "today" | "yesterday" | "earlier";

export function dayGroupOf(timestamp: number): DayGroup {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - DAY_MS;
  if (timestamp >= todayStart) return "today";
  if (timestamp >= yesterdayStart) return "yesterday";
  return "earlier";
}
