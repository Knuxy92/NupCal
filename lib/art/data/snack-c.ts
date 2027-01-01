import type { ArtEntry } from "../types";

export const SNACK_C_ART: ArtEntry[] = [
  {
    id: "snack-nachos",
    name: "นาโชส์",
    category: "snack",
    keywords: ["นาโชส์", "nachos", "tortilla chips", "ชีสนาโชส์"],
    bg: "#F6E7C6",
    svg: `
      <ellipse cx="60" cy="85" rx="44" ry="6" fill="#E9D2BA"/>
      <path d="M14 56h92c-3 18-17 28-46 28S17 74 14 56Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="56" rx="46" ry="9" fill="#F2D88C" stroke="#211E18" stroke-width="1.8"/>
      <path d="M24 56 34 26l14 24Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M40 54 56 22l12 28Z" fill="#F6E3A1" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M60 54 78 27l10 26Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M78 58 92 34l8 24Z" fill="#F6E3A1" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M34 52 46 34l8 20Z" fill="#F2B84B" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M36 46c8-6 18-7 26-4M52 50c8-5 18-5 26-1M72 54c5-3 11-3 15-1" fill="none" stroke="#F2B84B" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M30 40c4-2 8-1 10 2M58 34c5-2 10-1 12 2M82 40c3-2 7-1 9 1" fill="none" stroke="#F6E3A1" stroke-width="2" stroke-linecap="round"/>
      <circle cx="48" cy="46" r="5.5" fill="#D97958" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="48" cy="46" r="2.2" fill="#F3C6B1"/>
      <circle cx="76" cy="48" r="5" fill="#D97958" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="76" cy="48" r="2" fill="#F3C6B1"/>
      <ellipse cx="62" cy="60" rx="5" ry="3" transform="rotate(-18 62 60)" fill="#7FA570" stroke="#211E18" stroke-width="1.2"/>
      <ellipse cx="40" cy="61" rx="4.5" ry="2.8" transform="rotate(14 40 61)" fill="#7FA570" stroke="#211E18" stroke-width="1.2"/>
      <path d="M56 48c2-2 5-2 7 0" fill="none" stroke="#4F8A67" stroke-width="2" stroke-linecap="round"/>
    `,
  },
  {
    id: "snack-fish-fingers",
    name: "ฟิชฟิงเกอร์",
    category: "snack",
    keywords: ["ฟิชฟิงเกอร์", "fish fingers", "fish sticks", "ปลาชุบแป้งทอด"],
    bg: "#E4EEF4",
    svg: `
      <ellipse cx="60" cy="86" rx="42" ry="6" fill="#E9D2BA"/>
      <ellipse cx="60" cy="66" rx="46" ry="14" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="66" rx="35" ry="8.5" fill="#F3EAD8"/>
      <rect x="20" y="52" width="54" height="13" rx="6.5" transform="rotate(-12 20 52)" fill="#F2C25E" stroke="#211E18" stroke-width="1.8"/>
      <rect x="24" y="61" width="56" height="13" rx="6.5" transform="rotate(-2 24 61)" fill="#F6D383" stroke="#211E18" stroke-width="1.8"/>
      <rect x="22" y="47" width="52" height="12" rx="6" transform="rotate(8 22 47)" fill="#EFB54E" stroke="#211E18" stroke-width="1.8"/>
      <rect x="58" y="55" width="50" height="13" rx="6.5" transform="rotate(-9 58 55)" fill="#F2C25E" stroke="#211E18" stroke-width="1.8"/>
      <path d="M34 49l6-2M46 46l7 1M72 49l8-2M82 47l8 1M40 64l8 1M56 62l9 1" fill="none" stroke="#D99B3E" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M44 74l7 1M68 73l8-1" fill="none" stroke="#F6D383" stroke-width="2" stroke-linecap="round"/>
      <path d="M88 30c9 2 14 9 12 17-5-1-10-5-12-12Z" fill="#F6E3A1" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M90 32c6 3 9 8 9 13" fill="none" stroke="#FFFDF6" stroke-width="2" stroke-linecap="round"/>
      <path d="M92 28c6-4 13-5 18-3-2 6-7 10-14 10Z" fill="#BFD9A0" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
    `,
  },
  {
    id: "snack-fish-nuggets",
    name: "นักเก็ตปลา",
    category: "snack",
    keywords: ["นักเก็ตปลา", "fish nuggets", "fish bites", "ปลาชุบเกล็ดขนมปัง"],
    bg: "#F8E9D3",
    svg: `
      <ellipse cx="60" cy="86" rx="42" ry="6" fill="#E9D2BA"/>
      <path d="M16 66c0-8 8-12 20-12h48c12 0 20 4 20 12 0 10-12 16-31 16H47c-19 0-31-6-31-16Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M26 70c6-4 12-4 18 0s12 4 18 0 12-4 18 0 10 3 14 0" fill="none" stroke="#E9D2BA" stroke-width="2" stroke-linecap="round"/>
      <path d="M26 58c1-8 7-14 15-14 7 0 11 5 11 11 0 4-4 6-13 6-6 0-10-1-13-3Z" fill="#F2C25E" stroke="#211E18" stroke-width="1.8"/>
      <path d="M48 54c0-9 7-15 16-14 8 1 13 7 12 14-1 5-8 7-15 6-7-1-13-2-13-6Z" fill="#F6D383" stroke="#211E18" stroke-width="1.8"/>
      <path d="M72 56c1-8 7-12 14-11 6 1 10 6 9 12-1 5-6 7-12 6-6-1-11-2-11-7Z" fill="#EFB54E" stroke="#211E18" stroke-width="1.8"/>
      <path d="M36 42c0-7 5-11 10-11s8 4 8 9c0 4-4 6-9 6-4 0-8-1-9-4Z" fill="#F2C25E" stroke="#211E18" stroke-width="1.7"/>
      <circle cx="37" cy="40" r="1.1" fill="#D99B3E"/>
      <circle cx="46" cy="37" r="1.1" fill="#D99B3E"/>
      <circle cx="56" cy="50" r="1.2" fill="#D99B3E"/>
      <circle cx="66" cy="52" r="1.2" fill="#D99B3E"/>
      <circle cx="60" cy="45" r="1" fill="#D99B3E"/>
      <circle cx="80" cy="52" r="1.1" fill="#D99B3E"/>
      <circle cx="86" cy="57" r="1" fill="#D99B3E"/>
      <path d="M78 70c5-2 11-2 16 0" fill="none" stroke="#D97958" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M32 72c4-2 9-2 12 0" fill="none" stroke="#7FA570" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: "snack-pla-thip",
    name: "ปลาทิพย์",
    category: "snack",
    keywords: ["ปลาทิพย์", "pla thip", "deep fried fish fillet", "ปลาชุบแป้งทอดกรอบ"],
    bg: "#EDF2E0",
    svg: `
      <ellipse cx="60" cy="86" rx="43" ry="6" fill="#E9D2BA"/>
      <ellipse cx="60" cy="68" rx="46" ry="14" fill="#E7F3C9" stroke="#211E18" stroke-width="2"/>
      <path d="M14 68c10-5 22-7 46-7s36 2 46 7" fill="none" stroke="#4F8A67" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M22 60c2-10 10-18 22-17 10 1 16 8 15 16-1 6-8 9-19 9-9 0-16-2-18-8Z" fill="#F2C25E" stroke="#211E18" stroke-width="1.8"/>
      <path d="M46 50c1-10 9-17 21-16 11 1 17 9 15 17-1 6-9 8-20 7-9-1-15-3-16-8Z" fill="#EFB54E" stroke="#211E18" stroke-width="1.8"/>
      <path d="M68 58c2-8 9-13 18-12 8 1 12 7 11 14-1 6-8 9-17 8-8-1-13-4-12-10Z" fill="#F6D383" stroke="#211E18" stroke-width="1.8"/>
      <path d="M30 51c4-3 9-4 14-3M42 55c5-2 10-2 14-1M56 43c5-3 10-3 15-2M68 48c5-2 10-2 14-1M78 55c4-2 8-2 12-1" fill="none" stroke="#D99B3E" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M34 44c2-2 5-3 8-3M62 36c3-2 6-2 9-1M86 50c2-1 4-1 6 0" fill="none" stroke="#F6E3A1" stroke-width="2" stroke-linecap="round"/>
      <circle cx="86" cy="30" r="10" fill="#FFF9EE" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="86" cy="30" r="6.5" fill="#9B5A3C"/>
      <path d="M83 29h6M88 26l-2 7" fill="none" stroke="#D97958" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M22 71c4-2 8-2 12 0M78 73c4-1 8-1 12 0" fill="none" stroke="#4F8A67" stroke-width="2" stroke-linecap="round"/>
    `,
  },
  {
    id: "snack-calamari",
    name: "คาลามารี",
    category: "snack",
    keywords: ["คาลามารี", "calamari", "fried squid", "ปลาหมึกชุบแป้งทอด"],
    bg: "#E9E4F2",
    svg: `
      <ellipse cx="60" cy="86" rx="43" ry="6" fill="#E9D2BA"/>
      <ellipse cx="58" cy="67" rx="46" ry="14" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="58" cy="67" rx="34" ry="8" fill="#F3EAD8"/>
      <circle cx="36" cy="52" r="13" fill="#F2C25E" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="36" cy="52" r="5.5" fill="#FFF9EE" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="58" cy="44" r="14" fill="#F6D383" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="58" cy="44" r="6" fill="#FFF9EE" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="82" cy="50" r="13" fill="#EFB54E" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="82" cy="50" r="5.5" fill="#FFF9EE" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="48" cy="62" r="12" fill="#F2C25E" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="48" cy="62" r="5" fill="#FFF9EE" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="70" cy="62" r="12" fill="#F6D383" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="70" cy="62" r="5" fill="#FFF9EE" stroke="#211E18" stroke-width="1.5"/>
      <path d="M28 42c2-3 4-4 7-4M50 32c2-2 5-3 8-2M74 38c2-3 5-4 8-3M40 54l4-4M62 47l4-4M86 52l-4-4M52 64l4-4M74 64l4-4" fill="none" stroke="#D99B3E" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M16 40c8 4 10 10 6 15-4-1-8-6-9-13Z" fill="#F6E3A1" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M18 42c5 3 7 7 6 11" fill="none" stroke="#FFFDF6" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M100 48c6 1 10 4 11 8-4 1-8-2-11-8Z" fill="#BFD9A0" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "snack-fried-shrimp",
    name: "กุ้งชุบแป้งทอด",
    category: "snack",
    keywords: ["กุ้งชุบแป้งทอด", "fried battered shrimp", "battered shrimp", "กุ้งทอด"],
    bg: "#FBE7DC",
    svg: `
      <ellipse cx="60" cy="86" rx="43" ry="6" fill="#E9D2BA"/>
      <ellipse cx="60" cy="67" rx="46" ry="14" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="67" rx="34" ry="8" fill="#F3EAD8"/>
      <path d="M22 60c0-6 6-10 14-10 9 0 16 4 18 9 1 4-3 7-10 7-11 0-19-2-22-6Z" fill="#F2C25E" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M54 58c5-2 11-1 15 3l-5 1 6 4-8-1 3 5-10-6c-2-2-3-4-1-6Z" fill="#E98C6C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M40 42c2-7 10-12 19-11 9 1 14 6 13 12-1 5-8 8-17 8-8 0-16-4-15-9Z" fill="#F6D383" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M72 43c5-3 12-3 17 0l-5 2 6 4-8-1 2 6-11-6c-2-2-3-3-1-5Z" fill="#E98C6C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M66 61c1-6 7-10 15-9 8 1 13 6 11 11-1 5-7 7-14 6-7 0-13-3-12-8Z" fill="#EFB54E" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M92 62c4-4 10-5 15-3l-4 3 7 2-8 1 4 5-11-3c-3-2-4-4-3-5Z" fill="#E98C6C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M30 58c4-2 9-2 13 0M46 55l6-1M48 40c4-3 10-4 15-3M76 40c4-2 8-2 12-1M72 62c4-2 9-2 13 0" fill="none" stroke="#D99B3E" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M56 46c2-2 5-3 7-3M80 64c2-1 5-1 7 0" fill="none" stroke="#F6E3A1" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M94 30c8 0 14 5 14 12 0 4-3 7-7 7s-7-3-8-8Z" fill="#F6E3A1" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M96 33c5 1 8 4 9 8" fill="none" stroke="#FFFDF6" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M16 34c4-4 9-5 13-3-1 5-5 8-10 8Z" fill="#BFD9A0" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "snack-shrimp-tempura",
    name: "กุ้งเทมปุระ",
    category: "snack",
    keywords: ["กุ้งเทมปุระ", "shrimp tempura", "tempura", "เทมปุระกุ้ง"],
    bg: "#F1E8D4",
    svg: `
      <ellipse cx="60" cy="87" rx="38" ry="5" fill="#E9D2BA"/>
      <path d="M22 64h76l-8 16c-2 4-6 5-10 5H40c-4 0-8-1-10-5Z" fill="#F6E3A1" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M30 68c10 3 20 3 30 0s20-3 30 0M34 76c8 2 16 2 26 0s16-2 24 0" fill="none" stroke="#D9B55B" stroke-width="1.4" stroke-linecap="round"/>
      <rect x="31" y="24" width="15" height="42" rx="7.5" transform="rotate(-24 38 45)" fill="#F6D383" stroke="#211E18" stroke-width="1.8"/>
      <path d="M30 27c-6-4-9-9-8-14 5 2 9 6 11 11 2-4 6-7 11-6 0 5-4 9-9 11Z" fill="#E98C6C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="52" y="20" width="16" height="46" rx="8" transform="rotate(4 60 43)" fill="#F2C25E" stroke="#211E18" stroke-width="1.8"/>
      <path d="M53 22c1-6 4-10 8-12 2 4 2 8 0 12 3-3 7-4 10-2-3 3-7 5-11 6Z" fill="#E98C6C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="72" y="26" width="15" height="42" rx="7.5" transform="rotate(22 79 47)" fill="#EFB54E" stroke="#211E18" stroke-width="1.8"/>
      <path d="M85 28c4-6 10-9 15-8 0 5-3 9-8 11 4 0 8 1 10 4-4 2-9 2-14-1Z" fill="#E98C6C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M30 44c3-2 6-2 8 0M36 54c2-1 4-1 6 0M56 38c3-2 6-1 8 1M60 50c3-2 6-1 8 1M74 46c3-2 6-2 8 0M78 56c2-1 5-1 7 0" fill="none" stroke="#D99B3E" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="46" cy="70" r="1.6" fill="#F6D383"/>
      <circle cx="62" cy="72" r="1.4" fill="#F6D383"/>
      <circle cx="74" cy="70" r="1.5" fill="#F6D383"/>
      <path d="M94 68c4-3 9-2 11 2-4 2-8 1-11-2Z" fill="#7FA570" stroke="#211E18" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="18" cy="70" r="6" fill="#FFF9EE" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="18" cy="70" r="3.4" fill="#9B5A3C"/>
    `,
  },
  {
    id: "snack-shrimp-cake",
    name: "ทอดมันกุ้ง",
    category: "snack",
    keywords: ["ทอดมันกุ้ง", "shrimp cake", "tord man kung", "fried shrimp patty"],
    bg: "#E8F0DE",
    svg: `
      <ellipse cx="60" cy="86" rx="42" ry="6" fill="#E9D2BA"/>
      <ellipse cx="58" cy="68" rx="46" ry="13" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="58" cy="68" rx="34" ry="7.5" fill="#F3EAD8"/>
      <ellipse cx="34" cy="58" rx="17" ry="10" transform="rotate(-14 34 58)" fill="#E8A94F" stroke="#211E18" stroke-width="1.8"/>
      <ellipse cx="58" cy="54" rx="18" ry="10.5" transform="rotate(4 58 54)" fill="#F0BC63" stroke="#211E18" stroke-width="1.8"/>
      <ellipse cx="82" cy="58" rx="17" ry="10" transform="rotate(14 82 58)" fill="#E8A94F" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="28" cy="56" r="2.4" fill="#E98C6C"/>
      <circle cx="38" cy="60" r="2" fill="#E98C6C"/>
      <circle cx="52" cy="51" r="2.4" fill="#E98C6C"/>
      <circle cx="64" cy="57" r="2" fill="#E98C6C"/>
      <circle cx="78" cy="56" r="2.4" fill="#E98C6C"/>
      <circle cx="88" cy="60" r="2" fill="#E98C6C"/>
      <circle cx="44" cy="53" r="1.4" fill="#7FA570"/>
      <circle cx="60" cy="60" r="1.4" fill="#7FA570"/>
      <circle cx="74" cy="52" r="1.4" fill="#7FA570"/>
      <path d="M24 54c2-3 5-5 8-6M50 48c3-3 7-4 10-4M74 53c3-3 7-4 10-4" fill="none" stroke="#F6D383" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="103" cy="34" r="9" fill="#D97958" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="103" cy="34" r="5" fill="#F3C6B1"/>
    `,
  },
  {
    id: "snack-shrimp-donut",
    name: "โดนัทกุ้ง",
    category: "snack",
    keywords: ["โดนัทกุ้ง", "shrimp donut", "กุ้งทอดรูปโดนัท", "donut shrimp cake"],
    bg: "#FCE8D6",
    svg: `
      <ellipse cx="60" cy="86" rx="42" ry="6" fill="#E9D2BA"/>
      <ellipse cx="52" cy="66" rx="44" ry="14" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="52" cy="66" rx="33" ry="8.5" fill="#F3EAD8"/>
      <ellipse cx="52" cy="50" rx="30" ry="23" fill="#F2C25E" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="50" cy="48" rx="11" ry="8.5" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8"/>
      <path d="M54 45c2-7 7-13 14-17 2 5 2 10-1 15 4-2 8-2 11 1-4 3-9 4-14 4Z" fill="#E98C6C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M30 40c2-6 6-10 11-12M28 50c0-3 1-5 2-7M68 34c4 2 8 5 10 9M78 54c-1 4-3 7-6 9M34 64c4 3 9 5 14 5M64 66c5-1 9-3 12-6" fill="none" stroke="#D99B3E" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="38" cy="42" r="1.3" fill="#D99B3E"/>
      <circle cx="66" cy="40" r="1.3" fill="#D99B3E"/>
      <circle cx="44" cy="66" r="1.3" fill="#D99B3E"/>
      <path d="M30 58c3-2 7-1 9 2-3 2-7 1-9-2Z" fill="#7FA570" stroke="#211E18" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="99" cy="43" r="11" fill="#FFF9EE" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="99" cy="43" r="7.5" fill="#D97958"/>
      <path d="M95 42l3-2M101 45l4-3" fill="none" stroke="#F6E3A1" stroke-width="1.4" stroke-linecap="round"/>
    `,
  },
  {
    id: "snack-fish-cake",
    name: "ทอดมันปลากราย",
    category: "snack",
    keywords: ["ทอดมันปลากราย", "fish cake", "tord man pla", "Thai fish cake"],
    bg: "#E6EFDC",
    svg: `
      <ellipse cx="60" cy="86" rx="42" ry="6" fill="#E9D2BA"/>
      <ellipse cx="56" cy="68" rx="44" ry="13" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="56" cy="68" rx="32" ry="8" fill="#F3EAD8"/>
      <ellipse cx="32" cy="57" rx="16" ry="9.5" transform="rotate(-16 32 57)" fill="#D99B57" stroke="#211E18" stroke-width="1.8"/>
      <ellipse cx="54" cy="55" rx="16.5" ry="10" transform="rotate(6 54 55)" fill="#E3B06B" stroke="#211E18" stroke-width="1.8"/>
      <ellipse cx="76" cy="58" rx="15" ry="9" transform="rotate(16 76 58)" fill="#D99B57" stroke="#211E18" stroke-width="1.8"/>
      <ellipse cx="47" cy="65" rx="15" ry="8" transform="rotate(-6 47 65)" fill="#E3B06B" stroke="#211E18" stroke-width="1.8"/>
      <rect x="24" y="55" width="5" height="2.4" rx="1.2" transform="rotate(20 24 55)" fill="#7FA570"/>
      <rect x="36" y="60" width="5" height="2.4" rx="1.2" transform="rotate(-12 36 60)" fill="#7FA570"/>
      <rect x="48" y="50" width="5" height="2.4" rx="1.2" transform="rotate(14 48 50)" fill="#7FA570"/>
      <rect x="60" y="58" width="5" height="2.4" rx="1.2" transform="rotate(-20 60 58)" fill="#7FA570"/>
      <rect x="70" y="54" width="5" height="2.4" rx="1.2" transform="rotate(8 70 54)" fill="#7FA570"/>
      <rect x="82" y="60" width="5" height="2.4" rx="1.2" transform="rotate(-16 82 60)" fill="#7FA570"/>
      <circle cx="42" cy="65" r="1.2" fill="#D97958"/>
      <circle cx="58" cy="53" r="1.2" fill="#D97958"/>
      <circle cx="76" cy="57" r="1.2" fill="#D97958"/>
      <path d="M30 44c4-4 9-6 14-6-1 5-5 9-11 10-2 0-4-1-3-4Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M36 42l4-1M32 46l4-2" fill="none" stroke="#BFD9A0" stroke-width="1.2" stroke-linecap="round"/>
      <circle cx="100" cy="32" r="11" fill="#FFF9EE" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="100" cy="32" r="7.5" fill="#E7F3C9"/>
      <path d="M95 31c2-2 4-2 6 0M100 35c2-2 4-2 6 0" fill="none" stroke="#7FA570" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="97" cy="29" r="1.4" fill="#D97958"/>
    `,
  },
];
