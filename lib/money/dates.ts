const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function toLocalDateString(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function todayString(now: number = Date.now()): string {
  return toLocalDateString(new Date(now));
}

export function isValidDateString(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function parseLocalDate(value: string): Date {
  if (!isValidDateString(value)) throw new Error(`วันที่ไม่ถูกต้อง: ${value}`);
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(value: string, days: number): string {
  const date = parseLocalDate(value);
  date.setDate(date.getDate() + days);
  return toLocalDateString(date);
}

export function addMonthsClamped(value: string, months: number): string {
  const [year, month, day] = value.split("-").map(Number);
  const targetMonthIndex = month - 1 + months;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const targetMonth = ((targetMonthIndex % 12) + 12) % 12;
  const lastDay = new Date(targetYear, targetMonth + 1, 0).getDate();
  return `${targetYear}-${pad2(targetMonth + 1)}-${pad2(Math.min(day, lastDay))}`;
}

export function advanceDueDate(dueOn: string, frequency: "weekly" | "monthly"): string {
  return frequency === "weekly" ? addDays(dueOn, 7) : addMonthsClamped(dueOn, 1);
}

export function startOfWeek(value: string): string {
  const date = parseLocalDate(value);
  const weekday = date.getDay();
  const diff = weekday === 0 ? -6 : 1 - weekday;
  date.setDate(date.getDate() + diff);
  return toLocalDateString(date);
}

export function endOfWeek(value: string): string {
  return addDays(startOfWeek(value), 6);
}

export function startOfMonth(value: string): string {
  const [year, month] = value.split("-").map(Number);
  return `${year}-${pad2(month)}-01`;
}

export function endOfMonth(value: string): string {
  const [year, month] = value.split("-").map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  return `${year}-${pad2(month)}-${pad2(lastDay)}`;
}

export function getPeriodRange(period: "weekly" | "monthly", reference: string): { start: string; end: string } {
  return period === "weekly"
    ? { start: startOfWeek(reference), end: endOfWeek(reference) }
    : { start: startOfMonth(reference), end: endOfMonth(reference) };
}

export function dayLabel(value: string): string {
  const date = parseLocalDate(value);
  return date.toLocaleDateString("th-TH", { weekday: "short", day: "numeric", month: "short" });
}
