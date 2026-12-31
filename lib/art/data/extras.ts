import type { ArtEntry } from "../types";

/**
 * Extra dish illustrations (burgers, pizza, sandwiches, bowls, breakfast).
 * Style: 120x100 flat hand-drawn illustration, ink outlines, pastel fills.
 */
export const EXTRAS_ART: ArtEntry[] = [
  {
    id: "extra-burger",
    name: "เบอร์เกอร์",
    category: "other",
    keywords: ["เบอร์เกอร์", "burger", "hamburger", "ชีสเบอร์เกอร์"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="60" cy="84" rx="40" ry="6" fill="#E9D2BA"/>
      <path d="M24 63h72c0 12-8 19-19 19H43c-11 0-19-7-19-19Z" fill="#F2D88C" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M20 55c0-4 3-7 7-7h66c4 0 7 3 7 7v7c0 5-4 8-9 8H29c-5 0-9-3-9-8Z" fill="#7A4A2E" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M19 50c5-5 11-5 16-1s10 4 15 0 10-4 15 0 10 4 15 0 10-4 16 0l-2 7H22Z" fill="#7FA570" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M21 52 37 48 39 61 46 54 82 54 85 50 99 55v5c0 4-3 7-7 7H28c-4 0-7-3-7-7Z" fill="#F2B84B" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="33" cy="50" r="6.5" fill="#D97958" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="33" cy="50" r="2.6" fill="#F3C6B1"/>
      <circle cx="88" cy="50" r="6.5" fill="#D97958" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="88" cy="50" r="2.6" fill="#F3C6B1"/>
      <path d="M21 41c0-16 16-27 39-27s39 11 39 27c0 5-3 8-8 8H29c-5 0-8-3-8-8Z" fill="#F2D88C" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="45" cy="26" rx="3.6" ry="1.8" transform="rotate(-22 45 26)" fill="#FFF9EE" stroke="#211E18" stroke-width="1.1"/>
      <ellipse cx="62" cy="22" rx="3.6" ry="1.8" transform="rotate(4 62 22)" fill="#FFF9EE" stroke="#211E18" stroke-width="1.1"/>
      <ellipse cx="77" cy="28" rx="3.6" ry="1.8" transform="rotate(24 77 28)" fill="#FFF9EE" stroke="#211E18" stroke-width="1.1"/>
    `,
  },
  {
    id: "extra-pizza",
    name: "พิซซ่า",
    category: "other",
    keywords: ["พิซซ่า", "pizza", "พิซซ่าชีส", "pizza slice"],
    bg: "#E7EFDD",
    svg: `
      <ellipse cx="60" cy="86" rx="30" ry="5" fill="#E9D2BA"/>
      <path d="M19 30c8-11 24-16 41-16s33 5 41 16l-6 14H25Z" fill="#D9B55B" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M31 26c8-6 18-9 29-9s21 3 29 9" fill="none" stroke="#F2D88C" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
      <path d="M25 44h70L62.5 86c-1.3 2.2-3.7 2.2-5 0Z" fill="#F2D88C" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M26 44h68l-4 8c-3 4-7 4-9 0-3 5-8 5-11 0-3 6-9 6-12 0-3 5-8 5-11 0-2 4-6 4-9 0Z" fill="#F2B84B" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="41" cy="56" r="7" fill="#D97958" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="39" cy="54" r="1.5" fill="#7A4A2E" opacity=".6"/>
      <circle cx="60" cy="68" r="6" fill="#D97958" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="61" cy="67" r="1.4" fill="#7A4A2E" opacity=".6"/>
      <circle cx="79" cy="55" r="6.5" fill="#D97958" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="80" cy="53" r="1.5" fill="#7A4A2E" opacity=".6"/>
      <path d="M50 75c0-7 5-12 11-11 0 7-4 11-11 11Z" fill="#7FA570" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M64 62c5-4 10-4 13 0-4 5-9 5-13 0Z" fill="#7FA570" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
    `,
  },
  {
    id: "extra-sandwich",
    name: "แซนด์วิช",
    category: "other",
    keywords: ["แซนด์วิช", "sandwich", "toast", "แซนวิชแฮมไข่"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="84" rx="44" ry="7" fill="#E9D2BA"/>
      <path d="M78 28 104 76H52Z" fill="#F2D88C" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M55 71h47l1 6c-4 4-7 3-9 0-4 4-8 4-11 0-4 4-8 4-11 0-4 4-8 3-10-1-4 2-6 0-7-5Z" fill="#7FA570" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M66 60l16-7 4 6-17 8Z" fill="#F3B6C2" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M46 26 72 76H18Z" fill="#F2D88C" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M21 70c5-4 9-4 13 0s8 4 12 0 8-4 12 0 6 4 10 1l2 5H22Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="39" cy="60" r="7" fill="#FFFDF6" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="39" cy="60" r="2.8" fill="#F2B84B" stroke="#211E18" stroke-width="1.2"/>
      <path d="M49 62l10-5 3 6-10 5Z" fill="#F3B6C2" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "extra-steak",
    name: "สเต็ก",
    category: "other",
    keywords: ["สเต็ก", "steak", "beef steak", "สเต็กเนื้อ"],
    bg: "#F8E4D4",
    svg: `
      <ellipse cx="60" cy="83" rx="40" ry="7" fill="#E9D2BA"/>
      <path d="M18 58c3-15 15-26 35-27 22-1 41 7 48 20 5 10-2 19-14 21-12 2-21-3-31 0-11 3-24 4-33-1-6-3-8-8-5-13Z" fill="#D97958" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M26 62c14 7 38 7 64-3" fill="none" stroke="#F3C6B1" stroke-width="2" stroke-linecap="round" opacity=".6"/>
      <path d="M36 43l-5 18M52 39l-6 20M68 41l-6 17" fill="none" stroke="#7A4A2E" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
      <path d="M88 24c7 11 8 26 3 42" fill="none" stroke="#4F8A67" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M88 30c-6-1-10-5-10-9 5-1 9 2 10 9Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M92 40c6-2 9-6 9-11-5 1-9 5-9 11Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M92 53c-6-1-10-5-10-9 5 0 9 3 10 9Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="27" cy="72" r="7.5" fill="#D97958" stroke="#211E18" stroke-width="1.6"/>
      <path d="M23 64c2-3 6-3 8 0-3 2-6 2-8 0Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M23 70c1-2 3-3 5-3" fill="none" stroke="#F3C6B1" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },
  {
    id: "extra-garden-salad",
    name: "สลัดผัก",
    category: "other",
    keywords: ["สลัดผัก", "สลัด", "garden salad", "salad"],
    bg: "#E5EFE2",
    svg: `
      <ellipse cx="60" cy="86" rx="35" ry="6" fill="#D9E3CF"/>
      <path d="M17 50h86c-2 23-19 36-43 36S19 73 17 50Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="50" rx="43" ry="10" fill="#C6E3D1" stroke="#211E18" stroke-width="1.8"/>
      <path d="M26 49c1-11 8-19 18-20 4-6 12-7 18-2 7-5 17-3 20 4 7 0 12 6 11 14-3 8-11 12-22 12H40c-7 0-12-4-14-8Z" fill="#7FA570" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M34 46c3-6 9-9 15-7M56 40c4-4 9-5 14-2M74 45c4-2 8-1 11 2" fill="none" stroke="#C6E3D1" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>
      <circle cx="38" cy="46" r="6.5" fill="#D97958" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="38" cy="46" r="2.6" fill="#F3C6B1"/>
      <circle cx="53" cy="49" r="5.5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="53" cy="49" r="2.8" fill="#E5EFE2"/>
      <circle cx="64" cy="43" r="5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="64" cy="43" r="2.5" fill="#E5EFE2"/>
      <circle cx="69" cy="51" r="2.8" fill="#F2D88C" stroke="#211E18" stroke-width="1.2"/>
      <circle cx="74" cy="45" r="2.8" fill="#F2D88C" stroke="#211E18" stroke-width="1.2"/>
      <circle cx="76" cy="52" r="2.8" fill="#F2D88C" stroke="#211E18" stroke-width="1.2"/>
      <ellipse cx="86" cy="37" rx="7.5" ry="10" transform="rotate(14 86 37)" fill="#FFFDF6" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="86" cy="38" r="4.2" fill="#F2B84B" stroke="#211E18" stroke-width="1.2"/>
    `,
  },
  {
    id: "extra-yogurt-bowl",
    name: "โยเกิร์ตโฮมเมด",
    category: "other",
    keywords: ["โยเกิร์ต", "yogurt", "yoghurt bowl", "โยเกิร์ตผลไม้"],
    bg: "#F4E4E6",
    svg: `
      <ellipse cx="60" cy="85" rx="36" ry="6" fill="#E9D2BA"/>
      <path d="M20 47h80c-2 21-16 34-40 34S22 68 20 47Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M24 59c11 5 24 7 36 7s25-2 36-7" fill="none" stroke="#F3B6C2" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="60" cy="47" rx="39" ry="10" fill="#FFF9EE" stroke="#211E18" stroke-width="1.8"/>
      <path d="M42 47c3-5 10-6 15-3s10 2 13-3 9-5 13-2" fill="none" stroke="#E9D8C5" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M62 40c2-8 9-12 16-10-1 8-7 12-16 10Z" fill="#7FA570" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M62 40c-2-6-7-9-12-7 1 6 6 9 12 7Z" fill="#7FA570" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="39" cy="43" r="5" fill="#6F9FBE" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="48" cy="41" r="4.2" fill="#6F9FBE" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="68" cy="42" r="5" fill="#F3B6C2" stroke="#211E18" stroke-width="1.5"/>
      <path d="M76 41c0-6 5-10 11-8 6 1 8 6 5 11-2 4-7 6-10 4-3-1-5-3-6-7Z" fill="#D97958" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="83" cy="38" r="1.2" fill="#F2D88C"/>
      <circle cx="87" cy="42" r="1.2" fill="#F2D88C"/>
      <circle cx="82" cy="43" r="1.2" fill="#F2D88C"/>
      <rect x="26" y="53" width="9" height="5" rx="2" transform="rotate(-14 26 53)" fill="#D9B55B" stroke="#211E18" stroke-width="1.3"/>
      <circle cx="38" cy="55" r="3.2" fill="#D9B55B" stroke="#211E18" stroke-width="1.3"/>
      <circle cx="32" cy="61" r="2.8" fill="#D9B55B" stroke="#211E18" stroke-width="1.3"/>
    `,
  },
  {
    id: "extra-smoothie",
    name: "สมูทตี้",
    category: "other",
    keywords: ["สมูทตี้", "smoothie", "ผลไม้ปั่น", "berry smoothie"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="88" rx="28" ry="6" fill="#E9D2BA"/>
      <path d="M40 20h40l-5 61c-.3 4-4 6.5-8 6.5H53c-4 0-7.7-2.5-8-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M43 36h34l-4 45c-.2 2.4-2.2 4-4.6 4H52.6c-2.4 0-4.4-1.6-4.6-4Z" fill="#F3B6C2"/>
      <path d="M45 48c8 4 22 4 30 0" fill="none" stroke="#FFF9EE" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
      <path d="M46 29l3 34" fill="none" stroke="#FFFDF6" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
      <ellipse cx="60" cy="20" rx="20" ry="4.5" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <path d="M67 36 82 12" fill="none" stroke="#211E18" stroke-width="6" stroke-linecap="round"/>
      <path d="M67 36 82 12" fill="none" stroke="#D97958" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="33" cy="24" r="8" fill="#F2D88C" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="33" cy="24" r="4.2" fill="#FFF9EE" stroke="#211E18" stroke-width="1.2"/>
      <path d="M47 23c4-5 9-5 13-1-4 4-9 5-13 1Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "extra-miso-soup",
    name: "ซุปมิโซะ",
    category: "other",
    keywords: ["ซุปมิโซะ", "มิโซะ", "miso soup", "ซุปเต้าเจี้ยว"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="60" cy="84" rx="34" ry="6" fill="#E9D2BA"/>
      <path d="M18 46h84c-3 22-19 36-42 36S21 68 18 46Z" fill="#7A4A2E" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M22 61c11 6 25 9 38 9s27-3 38-9" fill="none" stroke="#D9B55B" stroke-width="2" stroke-linecap="round" opacity=".75"/>
      <ellipse cx="60" cy="46" rx="40" ry="10" fill="#C78B58" stroke="#211E18" stroke-width="2"/>
      <path d="M38 47c6-4 13-4 19 0s13 4 20 0 8-3 12-1" fill="none" stroke="#E7B97A" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
      <rect x="36" y="41" width="11" height="9" rx="2" transform="rotate(-12 41.5 45.5)" fill="#FFF9EE" stroke="#211E18" stroke-width="1.4"/>
      <rect x="66" y="43" width="12" height="9" rx="2" transform="rotate(10 72 47.5)" fill="#FFF9EE" stroke="#211E18" stroke-width="1.4"/>
      <rect x="51" y="36" width="10" height="8" rx="2" transform="rotate(8 56 40)" fill="#FFF9EE" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="50" cy="51" r="2.5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.2"/>
      <circle cx="83" cy="43" r="2.4" fill="#C6E3D1" stroke="#211E18" stroke-width="1.2"/>
      <circle cx="62" cy="51" r="2.4" fill="#C6E3D1" stroke="#211E18" stroke-width="1.2"/>
      <path d="M44 31c-4-6 4-8 0-14M60 29c-4-6 4-8 0-14M76 31c-4-6 4-8 0-14" fill="none" stroke="#211E18" stroke-width="1.8" stroke-linecap="round" opacity=".45"/>
    `,
  },
  {
    id: "extra-oatmeal",
    name: "ข้าวโอ๊ต",
    category: "other",
    keywords: ["ข้าวโอ๊ต", "oatmeal", "oats", "oatmeal bowl"],
    bg: "#EFE6D6",
    svg: `
      <ellipse cx="60" cy="85" rx="36" ry="6" fill="#E9D2BA"/>
      <path d="M20 48h80c-2 21-16 34-40 34S22 69 20 48Z" fill="#B9DAEE" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="48" rx="39" ry="10" fill="#F6E7CF" stroke="#211E18" stroke-width="2"/>
      <path d="M34 50c3 2 6 2 9 0M52 47c3 2 6 2 9 0M66 52c3 2 6 2 9 0M44 43c3-2 6-2 9 0" fill="none" stroke="#D9B55B" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
      <path d="M60 50c7-6 15-5 20 1 3 3 7 4 10 1" fill="none" stroke="#F2B84B" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="35" cy="44" r="6.8" fill="#F2D88C" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="35" cy="44" r="3.2" fill="#FFF9EE"/>
      <circle cx="45" cy="39" r="6.2" fill="#F2D88C" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="45" cy="39" r="2.9" fill="#FFF9EE"/>
      <circle cx="82" cy="42" r="5" fill="#F3B6C2" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="73" cy="45" r="4" fill="#6F9FBE" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="64" cy="42" r="4" fill="#6F9FBE" stroke="#211E18" stroke-width="1.4"/>
      <path d="M84 53c4-5 10-5 14 0-4 4-10 4-14 0Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "extra-breakfast",
    name: "อาหารเช้า",
    category: "other",
    keywords: ["อาหารเช้า", "breakfast", "eggs", "จานอาหารเช้า"],
    bg: "#F8E4D4",
    svg: `
      <ellipse cx="60" cy="86" rx="42" ry="6" fill="#E9D2BA"/>
      <ellipse cx="60" cy="62" rx="44" ry="22" fill="#FFFDF6" stroke="#211E18" stroke-width="2.2"/>
      <ellipse cx="60" cy="62" rx="34" ry="15" fill="#FFF9EE" stroke="#211E18" stroke-width="1.4"/>
      <path d="M25 43c0-4 3-7 7-7h19c4 0 7 3 7 7v15c0 4-3 7-7 7H32c-4 0-7-3-7-7Z" fill="#D9B55B" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M30 45c0-3 2-5 5-5h15c3 0 5 2 5 5v11c0 3-2 5-5 5H35c-3 0-5-2-5-5Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M55 46c-2-8 5-15 13-14 5-7 15-6 19 0 8-1 13 5 10 11-2 6-10 9-17 8-6 4-14 3-18-1-4-1-7-3-7-4Z" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="72" cy="44" r="7" fill="#F2B84B" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="69.5" cy="41.5" r="2.2" fill="#FFF9EE" opacity=".85"/>
      <path d="M79 68c1-9 9-16 18-14 6 1 8 7 3 11-5 4-12 6-18 6-2 0-3-1-3-3Z" fill="#D97958" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M86 62c4-4 9-5 13-3" fill="none" stroke="#F3C6B1" stroke-width="2" stroke-linecap="round"/>
      <circle cx="43" cy="72" r="6.5" fill="#D97958" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="54" cy="75" r="5.5" fill="#D97958" stroke="#211E18" stroke-width="1.6"/>
      <path d="M43 66c2-4 6-4 8-1-3 2-6 2-8 1Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
    `,
  },
];