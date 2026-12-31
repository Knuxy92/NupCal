import type { ArtEntry } from "../types";

export const DRINK_D_ART: ArtEntry[] = [
  {
    id: "drink-latte",
    name: "ลาเต้ (ลาเต้เย็น)",
    category: "drink",
    keywords: ["ลาเต้", "ลาเต้เย็น", "กาแฟนม", "iced latte", "latte", "coffee latte", "cafe latte"],
    bg: "#F3E4D2",
    svg: `
      <ellipse cx="60" cy="90" rx="25" ry="5" fill="#E4CFB8"/>
      <path d="M42 16h36l-5 67c-.3 4-4 6.5-8 6.5H55c-4 0-7.7-2.5-8-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M45 36h30l-4 45c-.2 2.4-2.4 4-4.8 4H53.8c-2.4 0-4.6-1.6-4.8-4Z" fill="#E8D3B9"/>
      <path d="M45 36h30l-1.7 19.5H46.7Z" fill="#C58B5C"/>
      <path d="M46.4 48c6-4 12-4 18 0 4 2.5 7 2.5 9.5 1.5l-.9 10H46Z" fill="#A96B45"/>
      <rect x="49" y="39" width="11" height="11" rx="2.2" transform="rotate(-11 49 39)" fill="#FFF4DE" stroke="#211E18" stroke-width="1.2"/>
      <rect x="62" y="38" width="11" height="11" rx="2.2" transform="rotate(13 62 38)" fill="#FFF4DE" stroke="#211E18" stroke-width="1.2"/>
      <rect x="55" y="51" width="10" height="10" rx="2" transform="rotate(-5 55 51)" fill="#F7E8D3" stroke="#211E18" stroke-width="1.2"/>
      <path d="M75 20 86 8" fill="none" stroke="#D98E6C" stroke-width="4" stroke-linecap="round"/>
      <path d="M75 20 86 8" fill="none" stroke="#211E18" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
      <path d="M48 28v12" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <path d="M61 78c-3-2-6-1-6 2 0 2.4 3 4 6 6 3-2 6-3.6 6-6 0-3-3-4-6-2Z" fill="#C58B5C" opacity=".8"/>
    `,
  },
  {
    id: "drink-cappuccino",
    name: "คาปูชิโน่",
    category: "drink",
    keywords: ["คาปูชิโน่", "คาปูชิโน", "cappuccino", "capuccino", "กาแฟร้อน"],
    bg: "#F4E7D8",
    svg: `
      <ellipse cx="60" cy="84" rx="37" ry="7" fill="#E4D1BB"/>
      <ellipse cx="58" cy="81" rx="28" ry="5" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8"/>
      <path d="M77 47c10-2 16 4 15 12-1 7-7 11-17 10" fill="none" stroke="#211E18" stroke-width="5" stroke-linecap="round"/>
      <path d="M77 47c10-2 16 4 15 12-1 7-7 11-17 10" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round"/>
      <path d="M32 43h49l-5 27c-1 7-7 11-14 11H51c-7 0-13-4-14-11Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M35.5 48h42l-.8 4.5h-40Z" fill="#D9A878"/>
      <ellipse cx="56.5" cy="47" rx="20" ry="4.6" fill="#E8C39C" stroke="#211E18" stroke-width="1.4"/>
      <path d="M56.5 55c-3-4-11-4-11 1 0 4 6 6 11 10 5-4 11-6 11-10 0-5-8-5-11-1Z" fill="#FFFDF6"/>
      <path d="M33 32c-2-4 3-6 1-11M44 30c-2-4 3-6 1-11M66 30c-2-4 3-6 1-11M78 33c-2-4 3-6 1-11" fill="none" stroke="#C9B6A0" stroke-width="2" stroke-linecap="round" opacity=".8"/>
    `,
  },
  {
    id: "drink-mocha",
    name: "มอคค่า",
    category: "drink",
    keywords: ["มอคค่า", "มอคค่าเย็น", "mocha", "cafe mocha", "café mocha"],
    bg: "#EFE0D0",
    svg: `
      <ellipse cx="60" cy="87" rx="31" ry="6" fill="#DECAB4"/>
      <path d="M82 48c11-2 18 4 17 13-1 8-7 12-19 11" fill="none" stroke="#211E18" stroke-width="5" stroke-linecap="round"/>
      <path d="M82 48c11-2 18 4 17 13-1 8-7 12-19 11" fill="none" stroke="#F7E6D6" stroke-width="3" stroke-linecap="round"/>
      <path d="M30 42h50l-4 30c-1 7-7 11-14 11H48c-7 0-13-4-14-11Z" fill="#F7E6D6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M34 52h42l-1 6H35Z" fill="#8E5B3D"/>
      <path d="M36 58c8 6 34 6 38 0l-1 5c-8 5-28 5-36 0Z" fill="#A86D4A" opacity=".7"/>
      <ellipse cx="55" cy="42" rx="20" ry="5" fill="#FFFDF6" stroke="#211E18" stroke-width="1.6"/>
      <path d="M38 37c4-9 12-12 18-12s13 3 17 12c-6-3-11-2-17-2s-12-1-18 2Z" fill="#FFF9F1" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M50 28c-1-4 2-7 5-9M58 26c-1-4 2-7 5-9" fill="none" stroke="#FFF9F1" stroke-width="3" stroke-linecap="round"/>
      <path d="M45 34c6 3 14 3 20 0" fill="none" stroke="#C28A5F" stroke-width="2" stroke-linecap="round"/>
      <path d="M57 18c5 2 8 5 8 8" fill="none" stroke="#6B3E27" stroke-width="2" stroke-linecap="round"/>
      <circle cx="55" cy="25" r="2" fill="#6B3E27"/>
      <path d="M48 63v10" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".85"/>
    `,
  },
  {
    id: "drink-espresso",
    name: "เอสเพรสโซ่",
    category: "drink",
    keywords: ["เอสเพรสโซ่", "เอสเพรสโซ", "เอสเปรสโซ", "espresso", "espresso shot"],
    bg: "#EFDCBF",
    svg: `
      <ellipse cx="60" cy="83" rx="31" ry="6" fill="#DCC6A8"/>
      <ellipse cx="58" cy="80" rx="24" ry="4.5" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8"/>
      <path d="M75 51c8-2 13 3 12 10-1 6-5 9-13 8" fill="none" stroke="#211E18" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M75 51c8-2 13 3 12 10-1 6-5 9-13 8" fill="none" stroke="#FFFDF6" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M38 50h40l-4 21c-1 6-6 9-12 9H54c-6 0-11-3-12-9Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="58" cy="51" rx="17" ry="4" fill="#6B3E27" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="58" cy="50.5" rx="13" ry="2.8" fill="#C08A52"/>
      <path d="M48 48c4-2 16-2 20 0" fill="none" stroke="#E8BE86" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M42 60v11" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round"/>
      <path d="M28 88c5-13 15-18 26-15-4 9-12 14-26 15Z" fill="#8E5B3D" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M34 82c5-4 9-6 13-7" fill="none" stroke="#C08A52" stroke-width="1.6" stroke-linecap="round"/>
    `,
  },
  {
    id: "drink-iced-coffee",
    name: "กาแฟเย็น",
    category: "drink",
    keywords: ["กาแฟ", "กาแฟเย็น", "กาแฟดำเย็น", "กาแฟใส่นม", "iced coffee", "thai iced coffee", "cold brew"],
    bg: "#E9DCCB",
    svg: `
      <ellipse cx="60" cy="90" rx="25" ry="5" fill="#D8C4AE"/>
      <path d="M42 14h36l-5 69c-.3 4-4 6.5-8 6.5H55c-4 0-7.7-2.5-8-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M45 34h30l-4 47c-.2 2.4-2.4 4-4.8 4H53.8c-2.4 0-4.6-1.6-4.8-4Z" fill="#5E3A28"/>
      <path d="M46.5 58h27l-3 23c-.2 2.4-2.4 4-4.8 4H53.8c-2.4 0-4.6-1.6-4.8-4Z" fill="#C99A6E"/>
      <path d="M46 65c5-4 10 4 15 0s8-4 12-1l-2.5 17H47Z" fill="#B07C53" opacity=".8"/>
      <rect x="50" y="37" width="11" height="11" rx="2.2" transform="rotate(-12 50 37)" fill="#E9D3BB" stroke="#211E18" stroke-width="1.2"/>
      <rect x="62" y="36" width="11" height="11" rx="2.2" transform="rotate(13 62 36)" fill="#F3E3D1" stroke="#211E18" stroke-width="1.2"/>
      <rect x="54" y="50" width="10" height="10" rx="2" transform="rotate(-6 54 50)" fill="#D8B896" stroke="#211E18" stroke-width="1.2"/>
      <path d="M77 18 85 6" fill="none" stroke="#211E18" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M77 18 85 6" fill="none" stroke="#F2D88C" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M48 26v10" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
    `,
  },
];
