import type { ArtCategory, ArtEntry } from "./types";
import { FALLBACK_ART } from "./data/fallback";
import { RICE_A_ART } from "./data/rice-a";
import { RICE_B_ART } from "./data/rice-b";
import { NOODLE_A_ART } from "./data/noodle-a";
import { NOODLE_B_ART } from "./data/noodle-b";
import { SOUP_A_ART } from "./data/soup-a";
import { SOUP_B_ART } from "./data/soup-b";
import { STIR_ART } from "./data/stir";
import { STIR_B_ART } from "./data/stir-b";
import { GRILL_A_ART } from "./data/grill-a";
import { GRILL_B_ART } from "./data/grill-b";
import { DESSERT_A_ART } from "./data/dessert-a";
import { DESSERT_B_ART } from "./data/dessert-b";
import { DRINK_A_ART } from "./data/drink-a";
import { DRINK_B_ART } from "./data/drink-b";
import { DRINK_C_ART } from "./data/drink-c";
import { DRINK_D_ART } from "./data/drink-d";
import { SNACK_A_ART } from "./data/snack-a";
import { SNACK_B_ART } from "./data/snack-b";
import { SNACK_C_ART } from "./data/snack-c";
import { SNACK_D_ART } from "./data/snack-d";
import { SNACK_E_ART } from "./data/snack-e";
import { SNACK_F_ART } from "./data/snack-f";
import { EXTRAS_ART } from "./data/extras";

export type { ArtCategory, ArtEntry } from "./types";

export const ART_CATALOG: ArtEntry[] = [
  ...RICE_A_ART,
  ...RICE_B_ART,
  ...NOODLE_A_ART,
  ...NOODLE_B_ART,
  ...SOUP_A_ART,
  ...SOUP_B_ART,
  ...STIR_ART,
  ...STIR_B_ART,
  ...GRILL_A_ART,
  ...GRILL_B_ART,
  ...DESSERT_A_ART,
  ...DESSERT_B_ART,
  ...DRINK_A_ART,
  ...DRINK_B_ART,
  ...DRINK_C_ART,
  ...DRINK_D_ART,
  ...SNACK_A_ART,
  ...SNACK_B_ART,
  ...SNACK_C_ART,
  ...SNACK_D_ART,
  ...SNACK_E_ART,
  ...SNACK_F_ART,
  ...EXTRAS_ART,
  ...FALLBACK_ART,
];

export const ART_BY_ID: Record<string, ArtEntry> = Object.fromEntries(
  ART_CATALOG.map((entry) => [entry.id, entry]),
);

export const FALLBACK_ART_ID = "fallback-meal";
export const FALLBACK_LABEL_ID = "fallback-label";
export const OTHER_ART_ID = "other";

const CATEGORY_ORDER: ArtCategory[] = [
  "rice",
  "noodle",
  "soup",
  "stir",
  "grill",
  "salad",
  "dessert",
  "snack",
  "drink",
  "other",
];

/** Non-fallback illustration ids grouped by category, for the AI prompt. */
export const ART_PROMPT_CATALOG = CATEGORY_ORDER.map((category) => {
  const ids = ART_CATALOG.filter(
    (entry) => entry.category === category && !entry.id.startsWith("fallback-"),
  ).map((entry) => entry.id);
  return ids.length ? `${category}: ${ids.join(", ")}` : "";
})
  .filter(Boolean)
  .join("\n");

function normalizeText(value?: string): string {
  return (value || "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s\-_.,/()]+/g, "");
}

interface KeywordHit {
  id: string;
  keyword: string;
}

const KEYWORD_INDEX: KeywordHit[] = ART_CATALOG.filter(
  (entry) => !entry.id.startsWith("fallback-"),
).flatMap((entry) => {
  const baseName = entry.name.replace(/\([^)]*\)/g, " ");
  const terms = [baseName, entry.name, ...entry.keywords]
    .map(normalizeText)
    .filter((term) => term.length >= 2);
  return Array.from(new Set(terms)).map((keyword) => ({ id: entry.id, keyword }));
});

const CATEGORY_MATCHERS: { category: ArtCategory; pattern: RegExp }[] = [
  { category: "drink", pattern: /น้ำ|ชา|กาแฟ|นม|โกโก้|สมูทตี้|โซดา|อัดลม|น้ำผลไม้|juice|tea|coffee|milk|soda|latte|americano|cocoa|smoothie|drink/i },
  { category: "noodle", pattern: /ก๋วยเตี๋ยว|บะหมี่|เส้น|ราเมง|อุด้ง|สปาเก็ตตี้|พาสต้า|มาม่า|noodle|ramen|udon|pasta|spaghetti/i },
  { category: "dessert", pattern: /ขนม|เค้ก|ไอศกรีม|ของหวาน|บัวลอย|ลอดช่อง|ทับทิมกรอบ|เฉาก๊วย|ฝอยทอง|dessert|cake|icecream|pudding|bakery|pie|donut|cookie/i },
  { category: "soup", pattern: /ต้ม|แกง|ซุป|โจ๊ก|ข้าวต้ม|พะโล้|มัสมั่น|soup|curry|congee|porridge|stew/i },
  { category: "grill", pattern: /ย่าง|ปิ้ง|ทอด|ยำ|ลาบ|ส้มตำ|หมูกระทะ|จิ้มจุ่ม|สะเต๊ะ|grill|bbq|salad|satay|fried/i },
  { category: "stir", pattern: /ผัด|ทอด|คั่ว|stir|fry/i },
  { category: "rice", pattern: /ข้าว|rice|ข้าวมัน|ข้าวผัด|ข้าวหมก|ข้าวคลุก/i },
];

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function matchArtByText(text?: string): string | null {
  const normalized = normalizeText(text);
  if (!normalized) return null;

  let bestId: string | null = null;
  let bestScore = 0;
  for (const { id, keyword } of KEYWORD_INDEX) {
    if (!normalized.includes(keyword)) continue;
    const score = keyword.length;
    if (score > bestScore) {
      bestScore = score;
      bestId = id;
    }
  }
  return bestId;
}

function inferCategory(text: string, type?: "meal" | "snack"): ArtCategory | null {
  for (const { category, pattern } of CATEGORY_MATCHERS) {
    if (pattern.test(text)) return category;
  }
  if (type === "snack") return "dessert";
  return null;
}

function pickRandomArt(
  input: ResolveArtInput,
  forceFallbackPool: boolean,
): string {
  const text = input.description || "";
  const category = forceFallbackPool ? null : inferCategory(text, input.type);
  let pool = category
    ? ART_CATALOG.filter(
        (entry) => entry.category === category && !entry.id.startsWith("fallback-"),
      )
    : [];
  if (pool.length === 0) {
    pool = FALLBACK_ART.filter((entry) => entry.id !== FALLBACK_LABEL_ID);
  }
  const seed = `${input.seed || ""}|${text}|${input.artId || ""}`;
  return pool[hashString(seed) % pool.length].id;
}

export interface ResolveArtInput {
  /** Art id returned by AI or previously stored with the meal. */
  artId?: string | null;
  description?: string;
  type?: "meal" | "snack";
  /** Stable per-meal value (for example meal id/createdAt) for random fallback. */
  seed?: string;
  forceLabel?: boolean;
}

export function resolveMealArtId(input: ResolveArtInput): string {
  if (input.forceLabel) return FALLBACK_LABEL_ID;
  const explicit = (input.artId || "").trim();
  if (explicit && explicit !== OTHER_ART_ID && ART_BY_ID[explicit]) {
    return explicit;
  }

  const text = input.description || "";
  if (/ฉลากโภชนาการ|nutrition\s*facts|nutrition\s*label/i.test(text)) {
    return FALLBACK_LABEL_ID;
  }

  const byText = matchArtByText(text);
  if (byText) return byText;

  return pickRandomArt(input, explicit === OTHER_ART_ID || !text.trim());
}

export function getArtEntry(id?: string | null): ArtEntry {
  if (id && ART_BY_ID[id]) return ART_BY_ID[id];
  return ART_BY_ID[FALLBACK_ART_ID] ?? FALLBACK_ART[FALLBACK_ART.length - 1];
}

export function getArtBackground(id?: string | null): string {
  return getArtEntry(id).bg;
}
