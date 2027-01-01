const THAI_MONTHS_SHORT = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
export const MAX_THB_SATANG = 999_999_999;

export function satangToInput(satang: number): string {
  const sign = satang < 0 ? "-" : "";
  const abs = Math.abs(satang);
  const whole = Math.floor(abs / 100);
  const fraction = abs % 100;
  return fraction === 0 ? `${sign}${whole}` : `${sign}${whole}.${String(fraction).padStart(2, "0")}`;
}

export function formatTHB(satang: number, options?: { showSymbol?: boolean; signed?: boolean }): string {
  const sign = satang < 0 ? "-" : options?.signed && satang > 0 ? "+" : "";
  const abs = Math.abs(satang);
  const whole = Math.floor(abs / 100);
  const fraction = abs % 100;
  const grouped = whole.toLocaleString("en-US");
  const amount = fraction === 0 ? grouped : `${grouped}.${String(fraction).padStart(2, "0")}`;
  return `${sign}${amount}${options?.showSymbol === false ? "" : " ฿"}`;
}

export function parseTHBInput(raw: string): { ok: true; satang: number } | { ok: false; error: string } {
  const trimmed = raw.trim().replace(/,/g, "");
  if (!trimmed) return { ok: false, error: "กรอกจำนวนเงิน" };
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return { ok: false, error: "กรอกตัวเลขได้ไม่เกิน 2 ตำแหน่ง" };
  const [wholePart, fractionPart = ""] = trimmed.split(".");
  const whole = Number(wholePart);
  const fraction = Number(fractionPart.padEnd(2, "0"));
  const satang = whole * 100 + fraction;
  if (!Number.isSafeInteger(satang) || satang <= 0) return { ok: false, error: "จำนวนเงินต้องมากกว่า 0" };
  if (satang > MAX_THB_SATANG) return { ok: false, error: "จำนวนเงินเกินกำหนด" };
  return { ok: true, satang };
}

export function parseSignedTHBInput(raw: string): { ok: true; satang: number } | { ok: false; error: string } {
  const trimmed = raw.trim().replace(/,/g, "");
  if (!trimmed) return { ok: false, error: "กรอกจำนวนเงิน" };
  if (!/^-?\d+(\.\d{1,2})?$/.test(trimmed)) return { ok: false, error: "กรอกตัวเลขได้ไม่เกิน 2 ตำแหน่ง" };
  const negative = trimmed.startsWith("-");
  const abs = negative ? trimmed.slice(1) : trimmed;
  if (!/^\d+(\.\d{1,2})?$/.test(abs)) return { ok: false, error: "กรอกตัวเลขได้ไม่เกิน 2 ตำแหน่ง" };
  const [wholePart, fractionPart = ""] = abs.split(".");
  const whole = Number(wholePart);
  const fraction = Number(fractionPart.padEnd(2, "0"));
  const satang = whole * 100 + fraction;
  if (!Number.isSafeInteger(satang) || satang > MAX_THB_SATANG) return { ok: false, error: "จำนวนเงินเกินกำหนด" };
  if (satang === 0) return { ok: true, satang: 0 };
  return { ok: true, satang: negative ? -satang : satang };
}

export function formatThaiDate(value: string, includeYear = false): string {
  const [year, month, day] = value.split("-").map(Number);
  const base = `${day} ${THAI_MONTHS_SHORT[month - 1] ?? ""}`;
  return includeYear ? `${base} ${year + 543}` : base;
}

export function formatPercent(bps: number): string {
  const whole = Math.floor(bps / 100);
  const fraction = bps % 100;
  return fraction === 0 ? `${whole}%` : `${whole}.${String(fraction).padStart(2, "0").replace(/0$/, "")}%`;
}
