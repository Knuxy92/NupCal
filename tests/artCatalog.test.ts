import { describe, expect, test } from "bun:test";
import { ART_CATALOG } from "../lib/art";

const SNACK_MENUS = [
  "นักเก็ตไก่",
  "ไก่ป๊อป",
  "ไก่คาราอาเกะ",
  "ชิกเก้นสติ๊ก",
  "ปีกไก่นิวออร์ลีนส์",
  "ปีกไก่ทอดน้ำปลา",
  "ไก่ทอดซอสเกาหลี",
  "เอ็นข้อไก่ทอด",
  "หนังไก่ทอดกรอบ",
  "ไส้กรอกทอด",
  "เบคอนพันเห็ดเข็มทอง",
  "เฟรนช์ฟรายส์",
  "วาฟเฟิลฟรายส์",
  "เคอร์ลี่ฟรายส์",
  "มันฝรั่งเวดจ์",
  "แฮชบราวน์",
  "มันฝรั่งโครเก็ต",
  "ชีสบอล",
  "มอสซาเรลล่าชีสสติ๊ก",
  "หอมทอด",
  "นาโชส์",
  "ฟิชฟิงเกอร์",
  "นักเก็ตปลา",
  "ปลาทิพย์",
  "คาลามารี",
  "กุ้งชุบแป้งทอด",
  "กุ้งเทมปุระ",
  "ทอดมันกุ้ง",
  "โดนัทกุ้ง",
  "ทอดมันปลากราย",
  "ปูอัดทอดกรอบ",
  "ลูกชิ้นทอด",
  "หมูยอทอด",
  "เกี๊ยวซ่า",
  "เกี๊ยวทอด",
  "ปอเปี๊ยะทอด",
  "ถุงทอง",
  "ทาโกะยากิ",
  "คอร์นด็อกเกาหลี",
  "ต็อกบกกีทอดเสียบไม้",
  "เห็ดเข็มทองทอดกรอบ",
  "กุยช่ายทอด",
  "เต้าหู้ทอด",
  "เผือกทอด",
  "ข้าวโพดทอด",
  "ขนมปังกระเทียม",
  "ขนมปังกระเทียมชีส",
  "ขนมปังหน้าหมู",
  "มินิพิซซ่า",
  "พิซซ่าพัฟ",
  "กะหรี่พัฟ",
  "พายไก่",
  "พายทูน่า",
  "พายผักโขม",
  "ถั่วแระญี่ปุ่น",
  "ยำสาหร่าย",
  "ไก่ทอดไร้กระดูก",
  "ไก่ทอดราดซอส",
  "ไก่ทอดไร้กระดูกราดซอส",
];

describe("snack art catalog", () => {
  test("includes all requested snack menus in the snack category", () => {
    const snackNames = new Set(
      ART_CATALOG.filter((entry) => entry.category === "snack").map((entry) => entry.name),
    );
    for (const name of SNACK_MENUS) expect(snackNames.has(name)).toBe(true);
    expect(snackNames.has("ป๊อปคอร์น")).toBe(true);
  });

  test("has unique ids and valid inner SVG markup", () => {
    const ids = ART_CATALOG.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of ART_CATALOG.filter((item) => item.category === "snack")) {
      expect(entry.id.startsWith("snack-")).toBe(true);
      expect(entry.keywords[0]).toBe(entry.name);
      expect(entry.svg).not.toMatch(/<svg|<text|<script|<style/i);
      expect(entry.svg).toContain("<");
    }
  });
});
