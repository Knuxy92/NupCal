export type AnalyzeJobRequest =
  | { mode: "food"; images: string[]; description?: string }
  | { mode: "label"; images: string[]; description?: string }
  | { mode: "text"; items: { name: string; amount?: string }[]; details?: string };

export const MAX_IMAGES = 8;
export const MAX_IMAGE_LENGTH = 6_000_000;
export const MAX_TOTAL_IMAGE_LENGTH = 4_000_000;
export const MAX_TEXT_ITEMS = 12;
export const MAX_TEXT_ITEM_NAME_LENGTH = 120;
export const MAX_TEXT_ITEM_AMOUNT_LENGTH = 80;
export const MAX_DESCRIPTION_LENGTH = 500;
export const MAX_DETAILS_LENGTH = 1000;

export class AnalyzeRequestError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status: 400 | 413 = 400) {
    super(message);
    this.name = "AnalyzeRequestError";
    this.code = code;
    this.status = status;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

type UnknownRecord = Record<string, unknown>;
type AnalyzeMode = AnalyzeJobRequest["mode"];
type TextItem = { name: string; amount?: string };
type ImageMime = "jpeg" | "png" | "webp";

const INVALID_REQUEST_MESSAGE = "รูปแบบคำขอไม่ถูกต้อง";
const INVALID_IMAGE_MESSAGE = "รูปแบบรูปภาพไม่ถูกต้อง";
const INVALID_TEXT_ITEM_MESSAGE = "รูปแบบรายการอาหารไม่ถูกต้อง";
const TEXT_BOUNDS_MESSAGE = "ชื่ออาหารหรือปริมาณยาวเกินไป";

const DATA_URL_PREFIX = /^data:image\/(jpeg|png|webp);base64,/;
const BASE64_PAYLOAD = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

function fail(code: string, message: string, status: 400 | 413 = 400): never {
  throw new AnalyzeRequestError(code, message, status);
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asRecord(input: unknown): UnknownRecord {
  if (!isRecord(input)) fail("INVALID_REQUEST", INVALID_REQUEST_MESSAGE);
  return input;
}

function hasOwn(record: UnknownRecord, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

function assertAllowedKeys(record: UnknownRecord, allowed: readonly string[]): void {
  for (const key of Object.keys(record)) {
    if (!allowed.includes(key)) fail("UNKNOWN_KEY", INVALID_REQUEST_MESSAGE);
  }
}

function parseMode(value: unknown): AnalyzeMode {
  if (value === "food" || value === "label" || value === "text") return value;
  fail("INVALID_MODE", "โหมดวิเคราะห์ไม่ถูกต้อง");
}

function parseBase64Payload(payload: string): string {
  if (payload.length === 0 || !BASE64_PAYLOAD.test(payload)) {
    fail("INVALID_IMAGE", INVALID_IMAGE_MESSAGE);
  }
  try {
    return atob(payload);
  } catch {
    fail("INVALID_IMAGE", INVALID_IMAGE_MESSAGE);
  }
}

function matchesMagic(mime: ImageMime, bytes: string): boolean {
  switch (mime) {
    case "jpeg":
      return (
        bytes.length >= 3 &&
        bytes.charCodeAt(0) === 0xff &&
        bytes.charCodeAt(1) === 0xd8 &&
        bytes.charCodeAt(2) === 0xff
      );
    case "png":
      return (
        bytes.length >= 4 &&
        bytes.charCodeAt(0) === 0x89 &&
        bytes.charCodeAt(1) === 0x50 &&
        bytes.charCodeAt(2) === 0x4e &&
        bytes.charCodeAt(3) === 0x47
      );
    case "webp":
      return (
        bytes.length >= 12 &&
        bytes.slice(0, 4) === "RIFF" &&
        bytes.slice(8, 12) === "WEBP"
      );
  }
}

function parseImages(value: unknown): string[] {
  if (value === undefined) fail("MISSING_IMAGES", "ไม่พบรูปภาพสำหรับวิเคราะห์");
  if (!Array.isArray(value)) fail("INVALID_IMAGES", INVALID_IMAGE_MESSAGE);
  if (value.length === 0) fail("MISSING_IMAGES", "ไม่พบรูปภาพสำหรับวิเคราะห์");
  if (value.length > MAX_IMAGES) {
    fail("TOO_MANY_IMAGES", `เพิ่มรูปได้ไม่เกิน ${MAX_IMAGES} รูปต่อการวิเคราะห์`);
  }

  const parsed: { image: string; mime: ImageMime; payload: string }[] = [];
  let totalPayloadLength = 0;

  for (const rawImage of value) {
    if (typeof rawImage !== "string" || rawImage.length === 0) {
      fail("INVALID_IMAGE", INVALID_IMAGE_MESSAGE);
    }
    const match = rawImage.match(DATA_URL_PREFIX);
    if (!match) fail("INVALID_IMAGE", INVALID_IMAGE_MESSAGE);

    const mime = match[1] as ImageMime;
    const payload = rawImage.slice(match[0].length);
    if (payload.length > MAX_IMAGE_LENGTH) {
      fail("IMAGE_TOO_LARGE", "รูปภาพมีขนาดใหญ่เกินไป", 413);
    }
    totalPayloadLength += payload.length;
    if (totalPayloadLength > MAX_TOTAL_IMAGE_LENGTH) {
      fail("TOTAL_IMAGES_TOO_LARGE", "รูปภาพรวมกันมีขนาดใหญ่เกินไป", 413);
    }
    if (payload.length === 0 || !BASE64_PAYLOAD.test(payload)) {
      fail("INVALID_IMAGE", INVALID_IMAGE_MESSAGE);
    }
    parsed.push({ image: rawImage, mime, payload });
  }

  for (const entry of parsed) {
    const bytes = parseBase64Payload(entry.payload);
    if (!matchesMagic(entry.mime, bytes)) fail("INVALID_IMAGE", INVALID_IMAGE_MESSAGE);
  }

  return parsed.map((entry) => entry.image);
}

function parseOptionalDescription(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string") fail("INVALID_DESCRIPTION", INVALID_REQUEST_MESSAGE);
  const trimmed = value.trim();
  if (trimmed.length > MAX_DESCRIPTION_LENGTH) {
    fail("INVALID_DESCRIPTION", `รายละเอียดยาวเกินไป (สูงสุด ${MAX_DESCRIPTION_LENGTH} ตัวอักษร)`);
  }
  return trimmed.length > 0 ? trimmed : undefined;
}

function parseOptionalDetails(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string") fail("INVALID_DETAILS", INVALID_REQUEST_MESSAGE);
  const trimmed = value.trim();
  if (trimmed.length > MAX_DETAILS_LENGTH) {
    fail("INVALID_DETAILS", `รายละเอียดยาวเกินไป (สูงสุด ${MAX_DETAILS_LENGTH} ตัวอักษร)`);
  }
  return trimmed.length > 0 ? trimmed : undefined;
}

function parseTextItem(raw: unknown): TextItem | null {
  if (!isRecord(raw)) fail("INVALID_TEXT_ITEM", INVALID_TEXT_ITEM_MESSAGE);
  assertAllowedKeys(raw, ["name", "amount"]);

  if (typeof raw.name !== "string") fail("INVALID_TEXT_ITEM", INVALID_TEXT_ITEM_MESSAGE);
  let amount: string | undefined;
  if (raw.amount !== undefined) {
    if (typeof raw.amount !== "string") fail("INVALID_TEXT_ITEM", INVALID_TEXT_ITEM_MESSAGE);
    const trimmedAmount = raw.amount.trim();
    if (trimmedAmount.length > MAX_TEXT_ITEM_AMOUNT_LENGTH) {
      fail("INVALID_TEXT_ITEM", TEXT_BOUNDS_MESSAGE);
    }
    if (trimmedAmount.length > 0) amount = trimmedAmount;
  }

  const name = raw.name.trim();
  if (name.length > MAX_TEXT_ITEM_NAME_LENGTH) fail("INVALID_TEXT_ITEM", TEXT_BOUNDS_MESSAGE);
  if (name.length === 0) return null;

  const item: TextItem = { name };
  if (amount !== undefined) item.amount = amount;
  return item;
}

function parseTextItems(raw: unknown): TextItem[] {
  if (!Array.isArray(raw)) fail("INVALID_ITEMS", INVALID_TEXT_ITEM_MESSAGE);
  if (raw.length > MAX_TEXT_ITEMS) {
    fail("TOO_MANY_ITEMS", `เพิ่มเมนูได้ไม่เกิน ${MAX_TEXT_ITEMS} รายการต่อการวิเคราะห์`);
  }

  const items: TextItem[] = [];
  for (const rawItem of raw) {
    const item = parseTextItem(rawItem);
    if (item) items.push(item);
  }
  if (items.length === 0) fail("EMPTY_TEXT_ITEMS", "กรุณาระบุชื่ออาหาร");
  return items;
}

function parseLegacyTextAliasFields(record: UnknownRecord): void {
  if (record.name !== undefined) {
    if (typeof record.name !== "string") {
      fail("INVALID_TEXT_ITEM", INVALID_TEXT_ITEM_MESSAGE);
    }
    if (record.name.trim().length > MAX_TEXT_ITEM_NAME_LENGTH) {
      fail("INVALID_TEXT_ITEM", TEXT_BOUNDS_MESSAGE);
    }
  }
  if (record.amount !== undefined) {
    if (typeof record.amount !== "string") {
      fail("INVALID_TEXT_ITEM", INVALID_TEXT_ITEM_MESSAGE);
    }
    if (record.amount.trim().length > MAX_TEXT_ITEM_AMOUNT_LENGTH) {
      fail("INVALID_TEXT_ITEM", TEXT_BOUNDS_MESSAGE);
    }
  }
}

function parseLegacySingleTextItem(record: UnknownRecord): TextItem[] {
  if (record.name === undefined) fail("EMPTY_TEXT_ITEMS", "กรุณาระบุชื่ออาหาร");
  parseLegacyTextAliasFields(record);

  const name = (record.name as string).trim();
  if (name.length === 0) fail("EMPTY_TEXT_ITEMS", "กรุณาระบุชื่ออาหาร");

  const item: TextItem = { name };
  const amount = typeof record.amount === "string" ? record.amount.trim() : "";
  if (amount.length > 0) item.amount = amount;
  return [item];
}

function buildMediaRequest(
  mode: "food" | "label",
  images: string[],
  description: string | undefined
): AnalyzeJobRequest {
  if (mode === "food") {
    return description === undefined
      ? { mode: "food", images }
      : { mode: "food", images, description };
  }
  return description === undefined
    ? { mode: "label", images }
    : { mode: "label", images, description };
}

function buildTextRequest(items: TextItem[], details: string | undefined): AnalyzeJobRequest {
  return details === undefined ? { mode: "text", items } : { mode: "text", items, details };
}

export function parseAnalyzeJobRequest(input: unknown): AnalyzeJobRequest {
  const record = asRecord(input);
  const mode = parseMode(record.mode);

  if (mode === "text") {
    assertAllowedKeys(record, ["mode", "items", "details"]);
    const items = parseTextItems(record.items);
    return buildTextRequest(items, parseOptionalDetails(record.details));
  }

  assertAllowedKeys(record, ["mode", "images", "description"]);
  const images = parseImages(record.images);
  return buildMediaRequest(mode, images, parseOptionalDescription(record.description));
}

export function parseLegacyAnalyzeRequest(input: unknown): AnalyzeJobRequest {
  const record = asRecord(input);
  const mode = parseMode(record.mode);

  if (mode === "text") {
    assertAllowedKeys(record, ["mode", "items", "details", "name", "amount"]);
    const details = parseOptionalDetails(record.details);
    const items =
      record.items !== undefined
        ? (() => {
            const parsed = parseTextItems(record.items);
            parseLegacyTextAliasFields(record);
            return parsed;
          })()
        : parseLegacySingleTextItem(record);
    return buildTextRequest(items, details);
  }

  assertAllowedKeys(record, ["mode", "images", "description", "base64"]);
  const description = parseOptionalDescription(record.description);

  let images: string[];
  if (record.images !== undefined) {
    images = parseImages(record.images);
    if (hasOwn(record, "base64") && record.base64 !== undefined && typeof record.base64 !== "string") {
      fail("INVALID_IMAGE", INVALID_IMAGE_MESSAGE);
    }
  } else if (record.base64 !== undefined) {
    if (typeof record.base64 !== "string") fail("INVALID_IMAGE", INVALID_IMAGE_MESSAGE);
    images = parseImages([record.base64]);
  } else {
    fail("MISSING_IMAGES", "ไม่พบรูปภาพสำหรับวิเคราะห์");
  }

  return buildMediaRequest(mode, images, description);
}
