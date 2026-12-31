import { describe, expect, test } from "bun:test";
import {
  AnalyzeRequestError,
  MAX_DESCRIPTION_LENGTH,
  MAX_DETAILS_LENGTH,
  MAX_IMAGES,
  MAX_IMAGE_LENGTH,
  MAX_TEXT_ITEMS,
  MAX_TEXT_ITEM_AMOUNT_LENGTH,
  MAX_TEXT_ITEM_NAME_LENGTH,
  MAX_TOTAL_IMAGE_LENGTH,
  parseAnalyzeJobRequest,
  parseLegacyAnalyzeRequest,
} from "../lib/analyzeRequest";

function toDataUrl(mime: "jpeg" | "png" | "webp", bytes: number[]): string {
  return `data:image/${mime};base64,${Buffer.from(bytes).toString("base64")}`;
}

const TINY_PNG = toDataUrl("png", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const TINY_JPEG = toDataUrl("jpeg", [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
const TINY_WEBP = toDataUrl("webp", [
  ...Buffer.from("RIFF"),
  0,
  0,
  0,
  0,
  ...Buffer.from("WEBP"),
]);

function expectRequestError(
  fn: () => unknown,
  status: 400 | 413 = 400,
  code?: string
): AnalyzeRequestError {
  let caught: unknown = null;
  try {
    fn();
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(AnalyzeRequestError);
  const error = caught as AnalyzeRequestError;
  expect(error.status).toBe(status);
  expect(error.code.length).toBeGreaterThan(0);
  expect(error.message).toMatch(/[\u0E00-\u0E7F]/);
  if (code) expect(error.code).toBe(code);
  return error;
}

describe("parseAnalyzeJobRequest", () => {
  test("accepts canonical food and label requests and trims description", () => {
    expect(
      parseAnalyzeJobRequest({
        mode: "food",
        images: [TINY_PNG, TINY_JPEG],
        description: "  ข้าวผัด  ",
      })
    ).toEqual({
      mode: "food",
      images: [TINY_PNG, TINY_JPEG],
      description: "ข้าวผัด",
    });

    expect(
      parseAnalyzeJobRequest({ mode: "label", images: [TINY_WEBP], description: "   " })
    ).toEqual({ mode: "label", images: [TINY_WEBP] });
  });

  test("accepts canonical text and normalizes items", () => {
    expect(
      parseAnalyzeJobRequest({
        mode: "text",
        items: [
          { name: "  ข้าวผัด  ", amount: "  1 จาน  " },
          { name: "   ", amount: "1" },
          { name: "ไข่ต้ม", amount: "   " },
        ],
        details: "  ไม่ใส่ผัก  ",
      })
    ).toEqual({
      mode: "text",
      items: [{ name: "ข้าวผัด", amount: "1 จาน" }, { name: "ไข่ต้ม" }],
      details: "ไม่ใส่ผัก",
    });
  });

  test("omits empty optional fields", () => {
    expect(parseAnalyzeJobRequest({ mode: "food", images: [TINY_PNG] })).toEqual({
      mode: "food",
      images: [TINY_PNG],
    });
    expect(
      parseAnalyzeJobRequest({ mode: "food", images: [TINY_PNG], description: "  " })
    ).toEqual({ mode: "food", images: [TINY_PNG] });
    expect(
      parseAnalyzeJobRequest({ mode: "text", items: [{ name: "rice" }], details: "  " })
    ).toEqual({ mode: "text", items: [{ name: "rice" }] });
  });

  test("rejects invalid containers and modes", () => {
    for (const value of [null, undefined, "text", 123, true, []]) {
      expectRequestError(() => parseAnalyzeJobRequest(value));
    }
    expectRequestError(() => parseAnalyzeJobRequest({}));
    expectRequestError(() => parseAnalyzeJobRequest({ mode: "photo" }));
    expectRequestError(() => parseAnalyzeJobRequest({ mode: 1 }));
    expectRequestError(() => parseAnalyzeJobRequest({ mode: null }));
  });

  test("rejects unknown keys at top level and inside text items", () => {
    expectRequestError(
      () => parseAnalyzeJobRequest({ mode: "food", images: [TINY_PNG], model: "x" }),
      400,
      "UNKNOWN_KEY"
    );
    expectRequestError(
      () => parseAnalyzeJobRequest({ mode: "label", images: [TINY_PNG], items: [] }),
      400,
      "UNKNOWN_KEY"
    );
    expectRequestError(
      () =>
        parseAnalyzeJobRequest({
          mode: "text",
          items: [{ name: "rice" }],
          description: "x",
        }),
      400,
      "UNKNOWN_KEY"
    );
    expectRequestError(
      () => parseAnalyzeJobRequest({ mode: "text", items: [{ name: "rice", calories: 100 }] }),
      400,
      "UNKNOWN_KEY"
    );
    expectRequestError(
      () => parseAnalyzeJobRequest({ mode: "text", items: [{ name: "rice", url: "https://x" }] }),
      400,
      "UNKNOWN_KEY"
    );
  });

  test("rejects wrong types for description and details", () => {
    expectRequestError(() =>
      parseAnalyzeJobRequest({ mode: "food", images: [TINY_PNG], description: 123 })
    );
    expectRequestError(() =>
      parseAnalyzeJobRequest({ mode: "label", images: [TINY_PNG], description: null })
    );
    expectRequestError(() =>
      parseAnalyzeJobRequest({ mode: "text", items: [{ name: "rice" }], details: 123 })
    );
    expectRequestError(() =>
      parseAnalyzeJobRequest({ mode: "text", items: [{ name: "rice" }], details: [] })
    );
  });

  test("rejects description and details over their bounds", () => {
    const atLimit = parseAnalyzeJobRequest({
      mode: "food",
      images: [TINY_PNG],
      description: "a".repeat(MAX_DESCRIPTION_LENGTH),
    });
    expect(atLimit.mode).toBe("food");
    if (atLimit.mode !== "text") {
      expect(atLimit.description).toHaveLength(MAX_DESCRIPTION_LENGTH);
    }
    expectRequestError(() =>
      parseAnalyzeJobRequest({
        mode: "food",
        images: [TINY_PNG],
        description: "a".repeat(MAX_DESCRIPTION_LENGTH + 1),
      })
    );
    expectRequestError(() =>
      parseAnalyzeJobRequest({
        mode: "text",
        items: [{ name: "rice" }],
        details: "a".repeat(MAX_DETAILS_LENGTH + 1),
      })
    );
  });

  test("rejects invalid text item shapes and bounds", () => {
    for (const bad of [null, "rice", 1, [], { amount: "1" }, { name: 1 }, { name: null }]) {
      expectRequestError(() =>
        parseAnalyzeJobRequest({ mode: "text", items: [bad] })
      );
    }
    expectRequestError(() =>
      parseAnalyzeJobRequest({ mode: "text", items: [{ name: "rice", amount: 1 }] })
    );
    expectRequestError(() =>
      parseAnalyzeJobRequest({ mode: "text", items: [{ name: "  " }] })
    );
    expectRequestError(() => parseAnalyzeJobRequest({ mode: "text", items: [] }));
    expectRequestError(() => parseAnalyzeJobRequest({ mode: "text" }));
    expectRequestError(() => parseAnalyzeJobRequest({ mode: "text", items: "rice" }));
    expectRequestError(() =>
      parseAnalyzeJobRequest({
        mode: "text",
        items: [{ name: "a".repeat(MAX_TEXT_ITEM_NAME_LENGTH + 1) }],
      })
    );
    expectRequestError(() =>
      parseAnalyzeJobRequest({
        mode: "text",
        items: [{ name: "rice", amount: "a".repeat(MAX_TEXT_ITEM_AMOUNT_LENGTH + 1) }],
      })
    );
    expect(
      parseAnalyzeJobRequest({
        mode: "text",
        items: [
          {
            name: "a".repeat(MAX_TEXT_ITEM_NAME_LENGTH),
            amount: "a".repeat(MAX_TEXT_ITEM_AMOUNT_LENGTH),
          },
        ],
      })
    ).toEqual({
      mode: "text",
      items: [
        {
          name: "a".repeat(MAX_TEXT_ITEM_NAME_LENGTH),
          amount: "a".repeat(MAX_TEXT_ITEM_AMOUNT_LENGTH),
        },
      ],
    });
    expectRequestError(() =>
      parseAnalyzeJobRequest({
        mode: "text",
        items: Array.from({ length: MAX_TEXT_ITEMS + 1 }, (_, i) => ({ name: `item ${i}` })),
      })
    );
  });

  test("accepts valid tiny PNG, JPEG and WebP data URLs", () => {
    const request = parseAnalyzeJobRequest({
      mode: "food",
      images: [TINY_PNG, TINY_JPEG, TINY_WEBP],
    });
    expect(request.mode).toBe("food");
    if (request.mode === "food") {
      expect(request.images).toEqual([TINY_PNG, TINY_JPEG, TINY_WEBP]);
    }
  });

  test("rejects invalid image counts and types", () => {
    expectRequestError(() => parseAnalyzeJobRequest({ mode: "food", images: [] }));
    expectRequestError(() => parseAnalyzeJobRequest({ mode: "label", images: [] }));
    expectRequestError(() => parseAnalyzeJobRequest({ mode: "food" }));
    expectRequestError(() => parseAnalyzeJobRequest({ mode: "food", images: TINY_PNG }));
    expectRequestError(() => parseAnalyzeJobRequest({ mode: "food", images: [TINY_PNG, 1] }));
    expectRequestError(() => parseAnalyzeJobRequest({ mode: "food", images: [""] }));
    expectRequestError(() =>
      parseAnalyzeJobRequest({ mode: "label", images: Array(MAX_IMAGES + 1).fill(TINY_PNG) })
    );
    expect(
      parseAnalyzeJobRequest({ mode: "label", images: Array(MAX_IMAGES).fill(TINY_PNG) }).mode
    ).toBe("label");
  });

  test("rejects non-allowed data URLs and non-data URLs", () => {
    const invalidImages = [
      "http://example.com/a.png",
      "https://example.com/a.jpg",
      "file:///tmp/a.png",
      "data:image/svg+xml;base64,PHN2Zy8+",
      "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwA",
      "data:text/html;base64,PGh0bWw+",
      "data:image/png;base64,PHN2Zy8+",
      "data:image/png,raw",
      "data:image/png;base64,",
      TINY_PNG.slice(TINY_PNG.indexOf(",") + 1),
      `${TINY_PNG}extra`,
      "data:image/png;base64,not base64!!",
      "data:image/png;base64,AAA",
      "data:image/PNG;base64,iVBORw0KGgo=",
    ];
    for (const image of invalidImages) {
      expectRequestError(() => parseAnalyzeJobRequest({ mode: "food", images: [image] }));
    }
  });

  test("rejects MIME and magic byte mismatches", () => {
    const pngBytes = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    const jpegBytes = [0xff, 0xd8, 0xff, 0xe0];
    const webpBytes = [...Buffer.from("RIFF"), 0, 0, 0, 0, ...Buffer.from("WEBP")];
    const mismatches = [
      toDataUrl("jpeg", pngBytes),
      toDataUrl("png", jpegBytes),
      toDataUrl("webp", pngBytes),
      toDataUrl("png", [...Buffer.from("RIFF"), 0, 0, 0, 0, ...Buffer.from("WEBP")]),
      toDataUrl("jpeg", [0xff, 0xd8]),
      toDataUrl("png", [0x89, 0x50, 0x4e]),
      toDataUrl("webp", [...Buffer.from("RIFF"), 0, 0, 0, 0]),
      toDataUrl("webp", [...Buffer.from("RIFX"), 0, 0, 0, 0, ...Buffer.from("WEBP")]),
      toDataUrl("webp", [...Buffer.from("RIFF"), 0, 0, 0, 0, ...Buffer.from("WEBQ")]),
      toDataUrl("jpeg", webpBytes),
    ];
    for (const image of mismatches) {
      expectRequestError(() => parseAnalyzeJobRequest({ mode: "food", images: [image] }));
      expectRequestError(() => parseAnalyzeJobRequest({ mode: "label", images: [image] }));
    }
  });

  test("enforces per-image and total base64 payload size limits", () => {
    expectRequestError(
      () =>
        parseAnalyzeJobRequest({
          mode: "food",
          images: [`data:image/webp;base64,${"A".repeat(MAX_IMAGE_LENGTH + 1)}`],
        }),
      413,
      "IMAGE_TOO_LARGE"
    );

    const halfPayload = `${Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]).toString("base64")}${"A".repeat(2_000_000 - 8)}`;
    const payloads = [
      `data:image/png;base64,${halfPayload}`,
      `data:image/png;base64,${"A".repeat(MAX_TOTAL_IMAGE_LENGTH - halfPayload.length + 1)}`,
    ];
    expect(payloads.join("").length).toBeGreaterThan(MAX_TOTAL_IMAGE_LENGTH);
    expectRequestError(
      () => parseAnalyzeJobRequest({ mode: "food", images: payloads }),
      413,
      "TOTAL_IMAGES_TOO_LARGE"
    );
  });
});

describe("parseLegacyAnalyzeRequest", () => {
  test("accepts canonical payloads and normalizes them like the jobs parser", () => {
    expect(
      parseLegacyAnalyzeRequest({
        mode: "food",
        images: [TINY_PNG],
        description: "  lunch ",
      })
    ).toEqual({ mode: "food", images: [TINY_PNG], description: "lunch" });
    expect(
      parseLegacyAnalyzeRequest({
        mode: "text",
        items: [{ name: " rice ", amount: " 1 cup " }],
        details: " hot ",
      })
    ).toEqual({
      mode: "text",
      items: [{ name: "rice", amount: "1 cup" }],
      details: "hot",
    });
  });

  test("accepts legacy base64 string for food and label", () => {
    expect(parseLegacyAnalyzeRequest({ mode: "food", base64: TINY_PNG })).toEqual({
      mode: "food",
      images: [TINY_PNG],
    });
    expect(
      parseLegacyAnalyzeRequest({ mode: "label", base64: TINY_JPEG, description: " label " })
    ).toEqual({
      mode: "label",
      images: [TINY_JPEG],
      description: "label",
    });
  });

  test("accepts legacy top-level name and amount for text", () => {
    expect(
      parseLegacyAnalyzeRequest({
        mode: "text",
        name: "  ข้าวผัด  ",
        amount: "  1 จาน  ",
        details: "  ไม่ใส่ผัก  ",
      })
    ).toEqual({
      mode: "text",
      items: [{ name: "ข้าวผัด", amount: "1 จาน" }],
      details: "ไม่ใส่ผัก",
    });
    expect(parseLegacyAnalyzeRequest({ mode: "text", name: "rice", amount: "   " })).toEqual({
      mode: "text",
      items: [{ name: "rice" }],
    });
    expect(parseLegacyAnalyzeRequest({ mode: "text", name: "rice" })).toEqual({
      mode: "text",
      items: [{ name: "rice" }],
    });
  });

  test("rejects unknown keys for every legacy mode", () => {
    expectRequestError(
      () => parseLegacyAnalyzeRequest({ mode: "food", base64: TINY_PNG, extra: true }),
      400,
      "UNKNOWN_KEY"
    );
    expectRequestError(
      () => parseLegacyAnalyzeRequest({ mode: "food", base64: TINY_PNG, name: "rice" }),
      400,
      "UNKNOWN_KEY"
    );
    expectRequestError(
      () => parseLegacyAnalyzeRequest({ mode: "label", images: [TINY_PNG], model: "x" }),
      400,
      "UNKNOWN_KEY"
    );
    expectRequestError(
      () => parseLegacyAnalyzeRequest({ mode: "text", name: "rice", base64: TINY_PNG }),
      400,
      "UNKNOWN_KEY"
    );
    expectRequestError(
      () => parseLegacyAnalyzeRequest({ mode: "text", name: "rice", extra: 1 }),
      400,
      "UNKNOWN_KEY"
    );
    expectRequestError(
      () =>
        parseLegacyAnalyzeRequest({
          mode: "text",
          items: [{ name: "rice", calories: 100 }],
        }),
      400,
      "UNKNOWN_KEY"
    );
  });

  test("rejects invalid legacy aliases and applies strict validation", () => {
    expectRequestError(() => parseLegacyAnalyzeRequest({ mode: "food", base64: 123 }));
    expectRequestError(() => parseLegacyAnalyzeRequest({ mode: "food", base64: [TINY_PNG] }));
    expectRequestError(() =>
      parseLegacyAnalyzeRequest({ mode: "food", base64: "https://example.com/a.png" })
    );
    expectRequestError(() =>
      parseLegacyAnalyzeRequest({ mode: "food", base64: `${TINY_PNG}!` })
    );
    expect(
      parseLegacyAnalyzeRequest({ mode: "food", images: [TINY_PNG], base64: TINY_JPEG })
    ).toEqual({ mode: "food", images: [TINY_PNG] });
    expectRequestError(() =>
      parseLegacyAnalyzeRequest({ mode: "label", images: [TINY_PNG], base64: 123 })
    );
    expectRequestError(() => parseLegacyAnalyzeRequest({ mode: "food" }));
    expectRequestError(() => parseLegacyAnalyzeRequest({ mode: "text" }));
    expectRequestError(() => parseLegacyAnalyzeRequest({ mode: "text", name: 123 }));
    expectRequestError(() => parseLegacyAnalyzeRequest({ mode: "text", name: "   " }));
    expectRequestError(() =>
      parseLegacyAnalyzeRequest({ mode: "text", name: "a".repeat(MAX_TEXT_ITEM_NAME_LENGTH + 1) })
    );
    expectRequestError(() =>
      parseLegacyAnalyzeRequest({
        mode: "text",
        name: "rice",
        amount: "a".repeat(MAX_TEXT_ITEM_AMOUNT_LENGTH + 1),
      })
    );
    expectRequestError(() =>
      parseLegacyAnalyzeRequest({ mode: "text", name: "rice", amount: 1 })
    );
    expectRequestError(() =>
      parseLegacyAnalyzeRequest({ mode: "text", items: [], name: "rice" })
    );
    expectRequestError(() => parseLegacyAnalyzeRequest({ mode: "text", items: null }));
  });

  test("legacy image payload limits return 413 like canonical validation", () => {
    expectRequestError(
      () =>
        parseLegacyAnalyzeRequest({
          mode: "food",
          base64: `data:image/png;base64,${"A".repeat(MAX_IMAGE_LENGTH + 1)}`,
        }),
      413,
      "IMAGE_TOO_LARGE"
    );
  });
});
