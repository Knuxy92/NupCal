import type { ArtEntry } from "../types";

/**
 * Thai desserts and snacks, set B.
 * Style: 120x100 flat hand-drawn illustration, ink outlines, pastel fills.
 */
export const DESSERT_B_ART: ArtEntry[] = [
  {
    id: "dessert-foi-thong",
    name: "ฝอยทอง",
    category: "dessert",
    keywords: ["ฝอยทอง", "ขนมฝอยทอง", "foi thong", "foi thong Thai", "golden threads", "egg yolk threads"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="60" cy="83" rx="35" ry="6" fill="#E9D2BA"/>
      <path d="M24 55h72c-3 18-15 27-36 27S27 73 24 55Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M35 76c7 3 16 5 25 5s18-2 25-5" fill="none" stroke="#D9B55B" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="60" cy="55" rx="36" ry="7" fill="#E9C97E" stroke="#211E18" stroke-width="1.8"/>
      <path d="M31 53c2-11 12-21 29-21s27 10 29 21c-16 5-42 5-58 0Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M36 48c8-6 19-9 30-7M40 52c10-5 22-6 34-2M48 38c7-4 15-4 23-1M45 44c8-4 17-4 25-2" fill="none" stroke="#D9A93E" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M43 41c5-3 10-4 15-3M54 36c3-1 6-2 9-2" fill="none" stroke="#FFF0BE" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M84 52c7 2 12 8 14 15M86 51c5 2 9 5 11 10" fill="none" stroke="#E0B44E" stroke-width="2" stroke-linecap="round"/>
      <path d="M62 34c5-5 12-5 16 0-5 5-12 5-16 0Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "dessert-khao-lam",
    name: "ข้าวหลาม",
    category: "dessert",
    keywords: ["ข้าวหลาม", "ข้าวหลามหนองมน", "khao lam", "khao larm", "bamboo sticky rice", "grilled sticky rice"],
    bg: "#E7EFDD",
    svg: `
      <ellipse cx="60" cy="83" rx="42" ry="6" fill="#E9D2BA"/>
      <path d="M20 80c13-8 28-10 44-7-11 8-28 12-44 7Z" fill="#C6E3D1" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="26" y="40" width="60" height="26" rx="9" transform="rotate(-24 56 53)" fill="#9DBB84" stroke="#211E18" stroke-width="2"/>
      <path d="M46 41c3 7 3 17 0 24M65 41c3 7 3 17 0 24" transform="rotate(-24 56 53)" fill="none" stroke="#6C955F" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M34 45c2 5 2 11 0 16" transform="rotate(-24 56 53)" fill="none" stroke="#F2D88C" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      <ellipse cx="86" cy="53" rx="8" ry="13" transform="rotate(-24 56 53)" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8"/>
      <ellipse cx="86.5" cy="53" rx="5.2" ry="10" transform="rotate(-24 56 53)" fill="#9B7BB5"/>
      <circle cx="85" cy="50" r="1.4" transform="rotate(-24 56 53)" fill="#6F4E8C"/>
      <circle cx="88" cy="55" r="1.4" transform="rotate(-24 56 53)" fill="#6F4E8C"/>
      <circle cx="84.5" cy="56" r="1.2" transform="rotate(-24 56 53)" fill="#C9B2DC"/>
      <path d="M48 36c-3-5 3-7 0-12M60 32c-3-5 3-7 0-11" fill="none" stroke="#211E18" stroke-width="1.6" stroke-linecap="round" opacity=".4"/>
      <path d="M64 72c5-3 11-3 15 1-4 4-11 4-15-1Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "dessert-khao-tom-mud",
    name: "ข้าวต้มมัด",
    category: "dessert",
    keywords: ["ข้าวต้มมัด", "ข้าวต้มมัดไส้กล้วย", "khao tom mud", "khao tom mat", "sticky rice banana leaf", "banana sticky rice"],
    bg: "#F8E4D4",
    svg: `
      <ellipse cx="60" cy="83" rx="40" ry="6" fill="#E9D2BA"/>
      <rect x="22" y="22" width="30" height="54" rx="14" transform="rotate(-12 37 49)" fill="#9DBB84" stroke="#211E18" stroke-width="2"/>
      <path d="M31 32c2 10 2 24 0 36" transform="rotate(-12 37 49)" fill="none" stroke="#6C955F" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M22 40c9 4 19 4 28 0M22 58c9 4 19 4 28 0" transform="rotate(-12 37 49)" fill="none" stroke="#D9B55B" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M40 78c2-12 12-21 29-21s27 9 29 21c-17 6-41 6-58 0Z" fill="#8FB07A" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M46 72c1-8 10-14 22-14 13 0 23 5 25 13-12 5-35 6-47 1Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <ellipse cx="71" cy="67" rx="14" ry="4.6" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <path d="M60 67h22" fill="none" stroke="#D9B55B" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M50 78c3-2 6-3 9-3M82 76c3 1 6 2 8 3" fill="none" stroke="#6C955F" stroke-width="1.6" stroke-linecap="round"/>
    `,
  },  {
    id: "snack-kluay-thod",
    name: "กล้วยทอด",
    category: "dessert",
    keywords: ["กล้วยทอด", "กล้วยแขก", "กล้วยชุบแป้งทอด", "kluay thod", "fried banana", "banana fritters"],
    bg: "#E5EFE2",
    svg: `
      <ellipse cx="60" cy="85" rx="30" ry="5.5" fill="#E9D2BA"/>
      <ellipse cx="45" cy="40" rx="12.5" ry="18.5" transform="rotate(-20 45 40)" fill="#EFC96E" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="74" cy="38" rx="12.5" ry="18" transform="rotate(18 74 38)" fill="#EFC96E" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="59" cy="33" rx="13" ry="19" fill="#F2D88C" stroke="#211E18" stroke-width="2"/>
      <path d="M53 24c3 5 3 13 0 18M64 25c3 5 3 12 0 17M40 34c2 3 2 8 0 11M70 32c2 3 2 8 0 11" fill="none" stroke="#D9A93E" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="57" cy="40" r="1.4" fill="#FFFCF3"/>
      <circle cx="64" cy="43" r="1.3" fill="#FFFCF3"/>
      <circle cx="61" cy="28" r="1.3" fill="#FFFCF3"/>
      <circle cx="43" cy="36" r="1.3" fill="#FFFCF3"/>
      <circle cx="47" cy="47" r="1.2" fill="#FFFCF3"/>
      <circle cx="74" cy="34" r="1.3" fill="#FFFCF3"/>
      <circle cx="78" cy="43" r="1.2" fill="#FFFCF3"/>
      <path d="M34 44c10 5 42 5 52 0l-20 38c-2 3-6 3-8 0Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M44 57c10 4 24 4 34-2M52 71c6 2 14 2 20-2" fill="none" stroke="#F3C6B1" stroke-width="3" stroke-linecap="round"/>
    `,
  },
  {
    id: "snack-khanom-tokyo",
    name: "ขนมโตเกียว",
    category: "dessert",
    keywords: ["ขนมโตเกียว", "ขนมโตเกียวไส้กรอก", "khanom tokyo", "tokyo crepe", "tokyo pancake roll", "crepe roll"],
    bg: "#F4E4E6",
    svg: `
      <ellipse cx="60" cy="84" rx="36" ry="5.5" fill="#E9D2BA"/>
      <rect x="24" y="40" width="58" height="28" rx="14" transform="rotate(-20 53 54)" fill="#F2D88C" stroke="#211E18" stroke-width="2"/>
      <path d="M42 42c3 8 3 17 0 24M56 41c3 8 3 18 0 25" transform="rotate(-20 53 54)" fill="none" stroke="#D9A93E" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
      <ellipse cx="82" cy="54" rx="6.5" ry="14" transform="rotate(-20 53 54)" fill="#F7E2A8" stroke="#211E18" stroke-width="1.8"/>
      <rect x="78" y="47.5" width="25" height="13" rx="6.5" transform="rotate(-20 53 54)" fill="#D97958" stroke="#211E18" stroke-width="2"/>
      <path d="M86 51c2 2 2 5 0 7" transform="rotate(-20 53 54)" fill="none" stroke="#F3C6B1" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M36 51l6-5 6 5 6-5 6 5 6-5" transform="rotate(-20 53 54)" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M40 58l6-4 6 4 6-4 6 4 5-4" transform="rotate(-20 53 54)" fill="none" stroke="#D97958" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="20" y="38" width="25" height="32" rx="4" transform="rotate(-20 53 54)" fill="#B9DAEE" stroke="#211E18" stroke-width="2"/>
      <path d="M28 40c2 9 2 19 0 28" transform="rotate(-20 53 54)" fill="none" stroke="#FFFDF6" stroke-width="2" stroke-linecap="round" opacity=".9"/>
    `,
  },
  {
    id: "snack-patonggo",
    name: "ปาท่องโก๋",
    category: "dessert",
    keywords: ["ปาท่องโก๋", "ปาท่องโก๋นมข้น", "patonggo", "pathongko", "fried dough sticks", "youtiao"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="60" cy="85" rx="38" ry="5.5" fill="#E9D2BA"/>
      <rect x="20" y="36" width="62" height="22" rx="11" transform="rotate(-34 51 47)" fill="#F2D88C" stroke="#211E18" stroke-width="2"/>
      <path d="M33 42c6-3 13-4 20-3" transform="rotate(-34 51 47)" fill="none" stroke="#FFF0BE" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M51 37v20" transform="rotate(-34 51 47)" fill="none" stroke="#D9A93E" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>
      <rect x="38" y="36" width="62" height="22" rx="11" transform="rotate(30 69 47)" fill="#EFC96E" stroke="#211E18" stroke-width="2"/>
      <path d="M51 42c6-3 13-4 20-3" transform="rotate(30 69 47)" fill="none" stroke="#FFF0BE" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M69 37v20" transform="rotate(30 69 47)" fill="none" stroke="#D9A93E" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>
      <path d="M36 72h48c-2 9-10 14-24 14s-22-5-24-14Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="72" rx="24" ry="6" fill="#FFF6DC" stroke="#211E18" stroke-width="1.8"/>
      <path d="M50 72c4-3 10-3 14 0s8 2 10-1" fill="none" stroke="#E9C97E" stroke-width="2" stroke-linecap="round"/>
    `,
  },
  {
    id: "snack-roti",
    name: "โรตี",
    category: "dessert",
    keywords: ["โรตี", "โรตีใส่ไข่", "โรตีนมข้น", "roti", "rotee", "egg roti", "roti pancake"],
    bg: "#EFE6D6",
    svg: `
      <ellipse cx="60" cy="80" rx="42" ry="8.5" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="80" rx="33" ry="6" fill="#FFFDF6" stroke="#E9D2BA" stroke-width="1.4"/>
      <rect x="25" y="36" width="70" height="36" rx="9" transform="rotate(-4 60 54)" fill="#F2B84B" stroke="#211E18" stroke-width="2"/>
      <rect x="25" y="33" width="70" height="34" rx="9" transform="rotate(-4 60 50)" fill="#F2D88C" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="43" cy="45" rx="5.5" ry="2.4" transform="rotate(-4 60 50)" fill="#D9A93E" opacity=".75"/>
      <ellipse cx="73" cy="44" rx="6" ry="2.6" transform="rotate(-4 60 50)" fill="#D9A93E" opacity=".75"/>
      <ellipse cx="59" cy="57" rx="4.5" ry="2" transform="rotate(-4 60 50)" fill="#C98F45" opacity=".6"/>
      <path d="M31 43c5 8 10 8 14 0s9-8 14 0 9 8 14 0 9-8 14 0 8 6 11 2" fill="none" stroke="#FFFDF6" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M73 50c1 3 1 5 0 7" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round"/>
    `,
  },  {
    id: "dessert-icecream-coconut",
    name: "ไอติมกะทิสด",
    category: "dessert",
    keywords: ["ไอติมกะทิสด", "ไอติมกะทิ", "ไอศกรีมกะทิ", "ไอศกรีมมะพร้าว", "coconut ice cream", "ice cream"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="84" rx="30" ry="5.5" fill="#E9D2BA"/>
      <rect x="82" y="16" width="7" height="28" rx="3.5" transform="rotate(22 85.5 30)" fill="#F2D88C" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="48" cy="40" r="15.5" fill="#FFFCF3" stroke="#211E18" stroke-width="2"/>
      <circle cx="72" cy="38" r="15.5" fill="#FFF6E0" stroke="#211E18" stroke-width="2"/>
      <path d="M40 46c4 5 11 6 16 2M65 44c4 5 11 5 16 1" fill="none" stroke="#EADFCB" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M39 37c4 6 8 6 11 0s7-6 11 0 7 6 11 0 7-6 11 0" fill="none" stroke="#F2D88C" stroke-width="3" stroke-linecap="round"/>
      <circle cx="70" cy="27" r="2.2" fill="#C98F45"/>
      <circle cx="78" cy="33" r="2.2" fill="#C98F45"/>
      <circle cx="64" cy="40" r="2.1" fill="#D9A066"/>
      <circle cx="44" cy="31" r="2.1" fill="#C98F45"/>
      <path d="M42 42c2-2 5-2 7 0M78 42c2-2 5-2 7 0" fill="none" stroke="#E3CFA4" stroke-width="2" stroke-linecap="round"/>
      <path d="M32 52h56l-6 24c-1 4-4 6-8 6H46c-4 0-7-2-8-6Z" fill="#F3C6B1" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M37 63c14 4 32 4 46 0" fill="none" stroke="#FFF9EE" stroke-width="3.2" stroke-linecap="round"/>
    `,
  },
  {
    id: "dessert-khanom-mor-kaeng",
    name: "ขนมหม้อแกง",
    category: "dessert",
    keywords: ["ขนมหม้อแกง", "ขนมหม้อแกงเผือก", "khanom mor kaeng", "khanom mo kaeng", "pumpkin custard", "Thai custard"],
    bg: "#E7EFDD",
    svg: `
      <ellipse cx="60" cy="82" rx="36" ry="5.5" fill="#E9D2BA"/>
      <path d="M21 51c2 16 15 26 39 26s37-10 39-26Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M29 61c8 6 19 9 31 9s23-3 31-9" fill="none" stroke="#F3C6B1" stroke-width="3.2" stroke-linecap="round"/>
      <ellipse cx="60" cy="51" rx="39" ry="13" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="51" rx="34" ry="10" fill="#F2D88C" stroke="#211E18" stroke-width="1.8"/>
      <ellipse cx="48" cy="48" rx="7" ry="2.6" fill="#D9A93E" opacity=".85"/>
      <ellipse cx="71" cy="53" rx="8" ry="2.8" fill="#C98F45" opacity=".7"/>
      <ellipse cx="62" cy="46" rx="4" ry="1.6" fill="#D9A93E" opacity=".8"/>
      <ellipse cx="39" cy="54" rx="4" ry="1.5" fill="#D9A93E" opacity=".7"/>
      <path d="M44 45c5-2 11-3 17-3" fill="none" stroke="#FFF0BE" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M48 38c-3-5 3-7 0-12M70 36c-3-5 3-7 0-11" fill="none" stroke="#211E18" stroke-width="1.6" stroke-linecap="round" opacity=".38"/>
    `,
  },
  {
    id: "dessert-coconut-jelly",
    name: "วุ้นกะทิ",
    category: "dessert",
    keywords: ["วุ้นกะทิ", "วุ้น", "วุ้นมะพร้าว", "coconut jelly", "wun gathi", "coconut milk jelly", "agar jelly"],
    bg: "#F4E4E6",
    svg: `
      <ellipse cx="60" cy="84" rx="26" ry="4" fill="#E9D2BA"/>
      <ellipse cx="60" cy="77" rx="44" ry="9" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <rect x="24" y="55" width="28" height="18" rx="5" transform="rotate(-8 38 58)" fill="#C6E3D1" stroke="#211E18" stroke-width="2"/>
      <rect x="24" y="45" width="28" height="19" rx="5" transform="rotate(-8 38 58)" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <path d="M30 52c3-2 7-2 10-1" transform="rotate(-8 38 58)" fill="none" stroke="#DCEBE0" stroke-width="2" stroke-linecap="round"/>
      <rect x="66" y="53" width="28" height="18" rx="5" transform="rotate(7 80 56)" fill="#CFE3EC" stroke="#211E18" stroke-width="2"/>
      <rect x="66" y="43" width="28" height="19" rx="5" transform="rotate(7 80 56)" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <path d="M72 50c3-2 7-2 10-1" transform="rotate(7 80 56)" fill="none" stroke="#DCEBE0" stroke-width="2" stroke-linecap="round"/>
      <rect x="44" y="61" width="32" height="19" rx="6" transform="rotate(-3 60 63)" fill="#C6E3D1" stroke="#211E18" stroke-width="2"/>
      <rect x="44" y="50" width="32" height="20" rx="6" transform="rotate(-3 60 63)" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <path d="M51 57c4-2 9-2 13-1" transform="rotate(-3 60 63)" fill="none" stroke="#DCEBE0" stroke-width="2" stroke-linecap="round"/>
      <path d="M68 46c6-5 13-5 17 0-5 5-12 5-17 0Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
];