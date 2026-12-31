import type { ArtEntry } from "../types";

/**
 * Generic fallback art used when no dish-specific illustration matches.
 * Style: 120x100 flat hand-drawn illustration, ink outlines, pastel fills.
 */
export const FALLBACK_ART: ArtEntry[] = [
  {
    id: "fallback-rice",
    name: "ข้าวจานรวม",
    category: "other",
    keywords: ["ข้าว", "rice", "rice dish"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="60" cy="70" rx="45" ry="22" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="68" rx="33" ry="14" fill="#F1EADB"/>
      <path d="M27 58c2-16 14-27 28-27 8 0 14 5 14 14 0 9-7 17-18 21-8 3-17 1-24-8Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.6"/>
      <path d="M50 48c11-7 25-4 32 4 5 6 3 12-3 15-9 4-21 2-29-3-7-5-6-12 0-16Z" fill="#E2B57E" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="83" cy="68" r="7" fill="#86A66F" stroke="#211E18" stroke-width="1.2"/>
      <circle cx="83" cy="68" r="3.6" fill="#C9DDB7"/>
      <path d="M35 59c5-3 9-2 12 2" fill="none" stroke="#6C955F" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="45" cy="68" r="3" fill="#D97958" stroke="#211E18" stroke-width="1"/>
    `,
  },
  {
    id: "fallback-noodle",
    name: "ก๋วยเตี๋ยวรวม",
    category: "other",
    keywords: ["ก๋วยเตี๋ยว", "บะหมี่", "เส้น", "noodle", "noodles"],
    bg: "#F7E3D2",
    svg: `
      <ellipse cx="60" cy="86" rx="34" ry="6" fill="#E9D2BA"/>
      <path d="M15 47h90c-2 24-19 37-45 37S17 71 15 47Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2"/>
      <ellipse cx="60" cy="47" rx="43" ry="10" fill="#C98B5A" stroke="#211E18" stroke-width="1.8"/>
      <path d="M25 47c9-6 18-6 27 0s18 6 27 0 11-3 14-1" fill="none" stroke="#F1D9A8" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M34 52c7-4 14-4 21 0M60 43c8 5 17 5 25 1" fill="none" stroke="#FFF6E2" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="50" cy="45" r="7" fill="#FFF6E2" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="50" cy="45" r="3" fill="#F2B84B"/>
      <path d="M72 38c5-3 10-2 13 3-5 3-10 2-13-3Z" fill="#7FA570" stroke="#211E18" stroke-width="1.2"/>
      <path d="M80 58c5 0 9 3 11 7" fill="none" stroke="#D97958" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M78 18 64 44M91 20 77 44" fill="none" stroke="#211E18" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
  {
    id: "fallback-soup",
    name: "ซุปและแกงรวม",
    category: "other",
    keywords: ["ต้ม", "แกง", "ซุป", "soup", "curry"],
    bg: "#E5EFE2",
    svg: `
      <ellipse cx="60" cy="87" rx="37" ry="6" fill="#E9D2BA"/>
      <path d="M14 48h92c-2 24-20 37-46 37S16 72 14 48Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2"/>
      <ellipse cx="60" cy="48" rx="44" ry="11" fill="#D98E6C" stroke="#211E18" stroke-width="1.8"/>
      <path d="M34 48c5-7 12-8 18-2 5-7 15-6 19 1 5-4 10-4 14 0" fill="none" stroke="#7FA570" stroke-width="3" stroke-linecap="round"/>
      <circle cx="42" cy="46" r="5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.2"/>
      <path d="M65 42c5-4 10-4 14 0-4 5-10 5-14 0Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.2"/>
      <path d="M84 40c4 2 6 5 6 9" fill="none" stroke="#D97958" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M38 34c-4-7 4-9 0-16M52 33c-4-7 4-9 0-16M66 34c-4-7 4-9 0-16" fill="none" stroke="#211E18" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>
    `,
  },
  {
    id: "fallback-stir",
    name: "ผัดรวม",
    category: "other",
    keywords: ["ผัด", "ทอด", "stir", "stir fry", "fried"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="60" cy="75" rx="45" ry="17" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="73" rx="34" ry="11" fill="#F1EADB"/>
      <path d="M28 66c4-15 18-25 34-21 13 3 23 13 25 25-17 8-42 7-59-4Z" fill="#C6E3D1" stroke="#211E18" stroke-width="1.8"/>
      <path d="M41 55c4-9 14-13 23-8-1 8-10 14-23 8Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <path d="M62 58c8-6 17-4 22 3-6 6-16 6-22-3Z" fill="#D97958" stroke="#211E18" stroke-width="1.4"/>
      <path d="M48 66c6-4 12-4 18 0M70 68c4-3 8-2 11 1" fill="none" stroke="#2D281F" stroke-width="2" stroke-linecap="round" opacity=".5"/>
      <rect x="71" y="47" width="13" height="8" rx="4" transform="rotate(-18 71 47)" fill="#F2D88C" stroke="#211E18" stroke-width="1.3"/>
      <path d="M83 24c7 3 10 9 10 16" fill="none" stroke="#211E18" stroke-width="2" stroke-linecap="round" opacity=".55"/>
    `,
  },
  {
    id: "fallback-grill",
    name: "ปิ้งย่างและยำรวม",
    category: "other",
    keywords: ["ย่าง", "ยำ", "ลาบ", "ส้มตำ", "grill", "grilled", "salad"],
    bg: "#F8E4D4",
    svg: `
      <ellipse cx="60" cy="82" rx="42" ry="11" fill="#E9D2BA" stroke="#211E18" stroke-width="1.6"/>
      <path d="M23 71c3-17 16-28 33-28 15 0 27 8 34 22 4 7-1 12-9 12H35c-8 0-13-2-12-6Z" fill="#D97958" stroke="#211E18" stroke-width="2"/>
      <path d="M35 58c9-8 24-11 39-5M31 66c13-8 29-10 45-4" fill="none" stroke="#8C4324" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>
      <path d="M48 39c7-8 19-8 25 2" fill="none" stroke="#7FA570" stroke-width="3" stroke-linecap="round"/>
      <circle cx="81" cy="45" r="7" fill="#F2D88C" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="81" cy="45" r="3" fill="#D9B55B"/>
      <path d="M27 39c5-4 10-4 14 0M31 31c4-3 8-2 11 2" fill="none" stroke="#FFF9EE" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
    `,
  },
  {
    id: "fallback-drink",
    name: "เครื่องดื่มรวม",
    category: "other",
    keywords: ["น้ำ", "ชา", "กาแฟ", "นม", "drink", "tea", "coffee", "juice"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="88" rx="26" ry="6" fill="#E9D2BA"/>
      <path d="M42 20h36l-5 61c-.3 4-4 6.5-8 6.5H55c-4 0-7.7-2.5-8-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <path d="M45 40h30l-4 41c-.2 2.2-2.2 3.6-4.5 3.6H53.5c-2.3 0-4.3-1.4-4.5-3.6Z" fill="#D98E52"/>
      <rect x="50" y="25" width="9" height="9" rx="2" transform="rotate(-12 50 25)" fill="#E1EEF5" stroke="#211E18" stroke-width="1.2"/>
      <rect x="63" y="23" width="10" height="10" rx="2" transform="rotate(13 63 23)" fill="#E1EEF5" stroke="#211E18" stroke-width="1.2"/>
      <path d="M67 13 57 34" fill="none" stroke="#4F8A67" stroke-width="4" stroke-linecap="round"/>
      <path d="M47 27v11" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
    `,
  },
  {
    id: "fallback-dessert",
    name: "ขนมหวานรวม",
    category: "other",
    keywords: ["ขนม", "หวาน", "dessert", "sweet", "ice cream"],
    bg: "#F4E4E6",
    svg: `
      <ellipse cx="60" cy="85" rx="30" ry="7" fill="#E9D2BA" stroke="#211E18" stroke-width="1.4"/>
      <path d="M27 56h66c-3 19-15 29-33 29S30 75 27 56Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <path d="M31 56c1-10 8-17 18-17 4 0 7 2 10 5 4-6 11-8 18-6 7 2 12 8 13 18Z" fill="#F3C6B1" stroke="#211E18" stroke-width="1.8"/>
      <path d="M37 52c10-7 19-8 28-2 7-3 14-2 20 2" fill="none" stroke="#D98E6C" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="47" cy="39" r="4" fill="#D97958" stroke="#211E18" stroke-width="1.2"/>
      <path d="M45 28c4-4 9-5 14-2" fill="none" stroke="#6C955F" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="67" cy="45" r="3" fill="#F2D88C"/>
      <circle cx="80" cy="49" r="3" fill="#F2D88C"/>
    `,
  },
  {
    id: "fallback-snack",
    name: "ของว่างรวม",
    category: "other",
    keywords: ["ของว่าง", "ขบเคี้ยว", "snack", "snacks"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="60" cy="82" rx="38" ry="10" fill="#E9D2BA" stroke="#211E18" stroke-width="1.4"/>
      <path d="M28 72 36 38c2-8 8-11 15-8l20 11c7 4 9 10 7 18l-5 16c-2 5-6 7-11 6l-29-4c-4-.6-6-2.5-5-5Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <path d="M34 36c10 8 20 13 32 16M30 53c12 7 24 11 37 13M28 66c13 5 25 8 38 8" fill="none" stroke="#F2D88C" stroke-width="5" stroke-linecap="round"/>
      <circle cx="46" cy="31" r="7" fill="#F2D88C" stroke="#211E18" stroke-width="1.5"/>
      <path d="M42 29c3-3 6-4 9-2M41 34c2 1 5 2 8 2" fill="none" stroke="#D9B55B" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="78" cy="42" r="6" fill="#D97958" stroke="#211E18" stroke-width="1.4"/>
      <path d="M76 40c2-2 4-2 6-1" fill="none" stroke="#FFE8D6" stroke-width="1.4" stroke-linecap="round"/>
    `,
  },
  {
    id: "fallback-label",
    name: "ฉลากโภชนาการ",
    category: "other",
    keywords: ["ฉลากโภชนาการ", "nutrition label", "nutrition facts", "ฉลาก"],
    bg: "#E7EFDD",
    svg: `
      <rect x="30" y="15" width="60" height="72" rx="7" transform="rotate(-3 60 51)" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <path d="M40 28h40M40 36h28" fill="none" stroke="#211E18" stroke-width="3" stroke-linecap="round"/>
      <path d="M40 48h40M40 56h40M40 64h26" fill="none" stroke="#211E18" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>
      <path d="M73 70v10M78 70v10M82 70v10M86 70v8" fill="none" stroke="#211E18" stroke-width="2" stroke-linecap="round"/>
      <circle cx="76" cy="22" r="8" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <path d="M72 22c2-4 6-5 8-2M80 23c-1 4-4 5-8 4" fill="none" stroke="#D9B55B" stroke-width="1.6" stroke-linecap="round"/>
    `,
  },
  {
    id: "fallback-meal",
    name: "อาหารทั่วไป",
    category: "other",
    keywords: ["อาหาร", "food", "meal"],
    bg: "#F4EDE1",
    svg: `
      <ellipse cx="60" cy="66" rx="38" ry="25" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="66" rx="26" ry="16" fill="#F1EADB"/>
      <path d="M44 61c4-8 13-12 22-9 8 2 12 8 10 14-9 5-22 4-32-5Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.6"/>
      <path d="M50 55c5-5 13-5 19-1" fill="none" stroke="#D9B55B" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M32 22v20M37 22v20M34.5 22v20M34.5 42v28" fill="none" stroke="#211E18" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>
      <path d="M85 22c-5 7-5 15 0 20v28" fill="none" stroke="#211E18" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>
    `,
  },
];
