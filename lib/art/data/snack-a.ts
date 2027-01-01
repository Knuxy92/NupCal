import type { ArtEntry } from "../types";

export const SNACK_A_ART: ArtEntry[] = [
  {
    id: "snack-chicken-nuggets",
    name: "นักเก็ตไก่",
    category: "snack",
    keywords: ["นักเก็ตไก่", "chicken nuggets", "nuggets", "ไก่ชุบแป้งทอด"],
    bg: "#F7E9CF",
    svg: `
      <ellipse cx="60" cy="86" rx="42" ry="6" fill="#EAD5B5"/>
      <ellipse cx="60" cy="62" rx="44" ry="18" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="60" rx="34" ry="12" fill="#F1EADB"/>
      <path d="M22 48c-4-9 1-17 11-18 9-1 16 4 17 11 1 8-4 15-13 16-8 1-12-2-15-9Z" fill="#E6B65C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M44 44c-3-8 3-16 12-17 9-1 17 3 18 11 1 9-5 16-14 17-8 1-13-3-16-11Z" fill="#E6B65C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M70 49c-3-8 2-15 11-16 8-1 15 3 16 10 1 8-3 14-11 15-8 1-13-1-16-9Z" fill="#E6B65C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M30 62c-2-7 3-13 11-14 8-1 14 3 15 9 1 7-4 12-11 13-8 1-13-1-15-8Z" fill="#EAC06C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M54 63c-2-7 3-13 11-14 8-1 15 3 16 9 1 7-4 12-12 13-7 1-13-1-15-8Z" fill="#EAC06C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M28 41c3-4 8-6 13-5M51 35c4-4 10-5 15-3M76 40c3-3 8-4 12-2" fill="none" stroke="#F8DE9F" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M36 59c3-3 7-4 10-3M60 60c3-3 7-4 11-2" fill="none" stroke="#F8DE9F" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="40" cy="44" r="1.3" fill="#C98F3D"/>
      <circle cx="62" cy="38" r="1.3" fill="#C98F3D"/>
      <circle cx="84" cy="42" r="1.3" fill="#C98F3D"/>
      <circle cx="48" cy="60" r="1.2" fill="#C98F3D"/>
      <circle cx="72" cy="60" r="1.2" fill="#C98F3D"/>
      <circle cx="30" cy="73" r="1.6" fill="#E6B65C"/>
      <circle cx="92" cy="74" r="1.4" fill="#E6B65C"/>
      <path d="M92 68c4-3 8-2 10 2-4 2-8 1-10-2Z" fill="#8FBF7A" stroke="#211E18" stroke-width="1.2"/>
    `,
  },
  {
    id: "snack-popcorn-chicken",
    name: "ไก่ป๊อป",
    category: "snack",
    keywords: ["ไก่ป๊อป", "popcorn chicken", "ไก่ป๊อปทอด", "ไก่ชุบแป้งป๊อป"],
    bg: "#FBE7D3",
    svg: `
      <ellipse cx="60" cy="86" rx="36" ry="6" fill="#F0D2B4"/>
      <path d="M-9 1c-3-4-1-9 4-10 1-4 7-5 10-1 5-1 8 4 5 8 1 5-4 8-8 6-4 3-9 2-11-3Z" transform="translate(46 35) rotate(-8)" fill="#E2AE55" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M-9 1c-3-4-1-9 4-10 1-4 7-5 10-1 5-1 8 4 5 8 1 5-4 8-8 6-4 3-9 2-11-3Z" transform="translate(62 29) rotate(12)" fill="#E2AE55" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M-9 1c-3-4-1-9 4-10 1-4 7-5 10-1 5-1 8 4 5 8 1 5-4 8-8 6-4 3-9 2-11-3Z" transform="translate(78 36) rotate(-4)" fill="#E2AE55" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M-9 1c-3-4-1-9 4-10 1-4 7-5 10-1 5-1 8 4 5 8 1 5-4 8-8 6-4 3-9 2-11-3Z" transform="translate(54 22) rotate(20)" fill="#EAC06C" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M-9 1c-3-4-1-9 4-10 1-4 7-5 10-1 5-1 8 4 5 8 1 5-4 8-8 6-4 3-9 2-11-3Z" transform="translate(52 45) rotate(6)" fill="#EAC06C" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M-9 1c-3-4-1-9 4-10 1-4 7-5 10-1 5-1 8 4 5 8 1 5-4 8-8 6-4 3-9 2-11-3Z" transform="translate(68 44) rotate(-14)" fill="#E6B65C" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M34 52h52l-7 32H41Z" fill="#F3B6C2" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M39 62h42l-2 11H41Z" fill="#FFF9EE" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M48 67h8M60 67h8M72 67h4" fill="none" stroke="#F3B6C2" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="30" y="46" width="60" height="9" rx="4.5" fill="#F9D6DC" stroke="#211E18" stroke-width="1.9"/>
      <path d="M-9 1c-3-4-1-9 4-10 1-4 7-5 10-1 5-1 8 4 5 8 1 5-4 8-8 6-4 3-9 2-11-3Z" transform="translate(90 60) rotate(28)" fill="#EAC06C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M32 72c-5-3-9-1-10 4 4 2 8 1 10-4Z" fill="#8FBF7A" stroke="#211E18" stroke-width="1.2"/>
      <circle cx="50" cy="32" r="1.4" fill="#C98F3D"/>
      <circle cx="66" cy="37" r="1.4" fill="#C98F3D"/>
      <circle cx="56" cy="46" r="1.3" fill="#C98F3D"/>
      <circle cx="90" cy="55" r="1.2" fill="#C98F3D"/>
      <circle cx="30" cy="80" r="1.6" fill="#E2AE55"/>
      <circle cx="88" cy="80" r="1.4" fill="#E2AE55"/>
    `,
  },
  {
    id: "snack-chicken-karaage",
    name: "ไก่คาราอาเกะ",
    category: "snack",
    keywords: ["ไก่คาราอาเกะ", "karaage", "chicken karaage", "ไก่ทอดญี่ปุ่น"],
    bg: "#E7EFDD",
    svg: `
      <ellipse cx="60" cy="87" rx="40" ry="5" fill="#CFE0BF"/>
      <ellipse cx="60" cy="62" rx="46" ry="22" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="61" rx="36" ry="15" fill="#F3EEE2"/>
      <path d="M26 64c6-4 12 2 18-2s12 2 19-1M30 68c6-3 13 2 19-1s12 1 17-2" fill="none" stroke="#8FBF7A" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M82 16c12 1 21 9 22 20H82Z" fill="#F6E27A" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M86 21c7 2 12 7 14 12H86Z" fill="#FBEBA8"/>
      <path d="M30 44c-2-6 2-11 8-11 3-4 9-4 12 0 6 0 9 5 7 10 2 5-3 9-8 8-4 3-10 2-12-2-5 1-8-1-7-5Z" fill="#E0A94E" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M58 40c-1-5 3-9 8-8 4-4 10-3 12 1 5 1 6 6 3 10 1 5-4 8-8 6-4 3-10 2-11-2-4 0-5-4-4-7Z" fill="#E0A94E" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M42 58c-2-5 2-10 8-9 3-4 9-4 12 0 5 0 8 5 6 9 1 5-4 9-8 7-4 3-10 2-12-2-4 1-7-1-6-5Z" fill="#E5B45C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M66 60c-2-5 2-10 8-9 3-4 9-4 12 0 5 0 8 5 6 9 1 5-4 9-8 7-4 3-10 2-12-2-4 1-7-1-6-5Z" fill="#E5B45C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M36 40c3-3 7-4 10-2M64 36c3-2 7-2 10 0M48 54c3-3 7-3 10-2M72 56c3-2 7-2 10-1" fill="none" stroke="#F6D896" stroke-width="2" stroke-linecap="round"/>
      <circle cx="46" cy="34" r="1.3" fill="#B57E33"/>
      <circle cx="70" cy="42" r="1.3" fill="#B57E33"/>
      <circle cx="56" cy="62" r="1.3" fill="#B57E33"/>
      <circle cx="80" cy="62" r="1.3" fill="#B57E33"/>
      <circle cx="60" cy="74" r="1.5" fill="#E0A94E"/>
      <circle cx="40" cy="75" r="1.3" fill="#E0A94E"/>
      <path d="M92 62c4-3 8-2 10 2-4 2-8 1-10-2Z" fill="#8FBF7A" stroke="#211E18" stroke-width="1.2"/>
    `,
  },
  {
    id: "snack-chicken-stick",
    name: "ชิกเก้นสติ๊ก",
    category: "snack",
    keywords: ["ชิกเก้นสติ๊ก", "chicken stick", "ไก่เสียบไม้", "ไก่ทอดไม้ปิ้ง"],
    bg: "#F2E4EF",
    svg: `
      <ellipse cx="60" cy="86" rx="38" ry="5" fill="#E2CDDD"/>
      <path d="M-36 0H38" transform="translate(58 66) rotate(-28)" stroke="#C99A5B" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M-32 -8c18-3 42-4 60-1 7 1 8 9 1 12-16 5-42 5-61 2-6-1-6-11 0-13Z" transform="translate(58 66) rotate(-28)" fill="#E2AE55" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-22 -4c12-2 26-3 38-2" transform="translate(58 66) rotate(-28)" fill="none" stroke="#F6D896" stroke-width="2" stroke-linecap="round"/>
      <path d="M-36 0H38" transform="translate(60 54) rotate(-18)" stroke="#C99A5B" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M-32 -8c18-3 42-4 60-1 7 1 8 9 1 12-16 5-42 5-61 2-6-1-6-11 0-13Z" transform="translate(60 54) rotate(-18)" fill="#EAC06C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-22 -4c12-2 26-3 38-2" transform="translate(60 54) rotate(-18)" fill="none" stroke="#F8DE9F" stroke-width="2" stroke-linecap="round"/>
      <path d="M-36 0H38" transform="translate(62 42) rotate(-8)" stroke="#C99A5B" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M-32 -8c18-3 42-4 60-1 7 1 8 9 1 12-16 5-42 5-61 2-6-1-6-11 0-13Z" transform="translate(62 42) rotate(-8)" fill="#E2AE55" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-22 -4c12-2 26-3 38-2" transform="translate(62 42) rotate(-8)" fill="none" stroke="#F6D896" stroke-width="2" stroke-linecap="round"/>
      <path d="M-10 -6l4 5M2 -6l4 5M14 -6l4 5" transform="translate(58 66) rotate(-28)" fill="none" stroke="#B57E33" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M-10 -6l4 5M2 -6l4 5M14 -6l4 5" transform="translate(60 54) rotate(-18)" fill="none" stroke="#B57E33" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M-10 -6l4 5M2 -6l4 5M14 -6l4 5" transform="translate(62 42) rotate(-8)" fill="none" stroke="#B57E33" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="34" cy="28" r="2" fill="#D97958"/>
      <circle cx="102" cy="40" r="1.8" fill="#D97958"/>
      <circle cx="100" cy="66" r="2" fill="#8FBF7A"/>
      <path d="M24 34c3-2 7-2 9 1" fill="none" stroke="#D9B55B" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },
  {
    id: "snack-new-orleans-wings",
    name: "ปีกไก่นิวออร์ลีนส์",
    category: "snack",
    keywords: ["ปีกไก่นิวออร์ลีนส์", "New Orleans wings", "buffalo wings", "ปีกไก่ซอส"],
    bg: "#F4DCD6",
    svg: `
      <ellipse cx="60" cy="86" rx="42" ry="6" fill="#E6CBC2"/>
      <ellipse cx="60" cy="62" rx="46" ry="22" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="61" rx="36" ry="15" fill="#F3E9DF"/>
      <path d="M82 30h18c0 8-4 12-9 12s-9-4-9-12Z" fill="#FFFDF6" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <ellipse cx="91" cy="30" rx="9" ry="3.5" fill="#F6EFD9" stroke="#211E18" stroke-width="1.4"/>
      <rect x="20" y="66" width="28" height="6" rx="3" transform="rotate(-20 20 66)" fill="#9CC48A" stroke="#211E18" stroke-width="1.4"/>
      <rect x="24" y="72" width="28" height="6" rx="3" transform="rotate(-10 24 72)" fill="#B4D4A0" stroke="#211E18" stroke-width="1.4"/>
      <path d="M-16 4c-3-9 3-18 13-19 9-1 16 4 18 11 2 8-4 15-13 16-8 1-14-2-18-8Z" transform="translate(42 46) rotate(-18)" fill="#C4653F" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="-19" cy="4" rx="5" ry="4" transform="translate(42 46) rotate(-18)" fill="#FFF9EE" stroke="#211E18" stroke-width="1.3"/>
      <path d="M-6 -8c4-3 10-4 14-2" transform="translate(42 46) rotate(-18)" fill="none" stroke="#E39A6E" stroke-width="2" stroke-linecap="round"/>
      <path d="M-16 4c-3-9 3-18 13-19 9-1 16 4 18 11 2 8-4 15-13 16-8 1-14-2-18-8Z" transform="translate(68 44) rotate(14)" fill="#C96A45" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="-19" cy="4" rx="5" ry="4" transform="translate(68 44) rotate(14)" fill="#FFF9EE" stroke="#211E18" stroke-width="1.3"/>
      <path d="M-6 -8c4-3 10-4 14-2" transform="translate(68 44) rotate(14)" fill="none" stroke="#E39A6E" stroke-width="2" stroke-linecap="round"/>
      <path d="M-16 4c-3-9 3-18 13-19 9-1 16 4 18 11 2 8-4 15-13 16-8 1-14-2-18-8Z" transform="translate(48 62) rotate(8)" fill="#BF5E3B" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="-19" cy="4" rx="5" ry="4" transform="translate(48 62) rotate(8)" fill="#FFF9EE" stroke="#211E18" stroke-width="1.3"/>
      <path d="M-6 -8c4-3 10-4 14-2" transform="translate(48 62) rotate(8)" fill="none" stroke="#DE9468" stroke-width="2" stroke-linecap="round"/>
      <path d="M-16 4c-3-9 3-18 13-19 9-1 16 4 18 11 2 8-4 15-13 16-8 1-14-2-18-8Z" transform="translate(74 62) rotate(-6)" fill="#C96A45" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="-19" cy="4" rx="5" ry="4" transform="translate(74 62) rotate(-6)" fill="#FFF9EE" stroke="#211E18" stroke-width="1.3"/>
      <path d="M-6 -8c4-3 10-4 14-2" transform="translate(74 62) rotate(-6)" fill="none" stroke="#E39A6E" stroke-width="2" stroke-linecap="round"/>
      <circle cx="36" cy="30" r="1.6" fill="#D97958"/>
      <circle cx="52" cy="26" r="1.4" fill="#D97958"/>
      <circle cx="66" cy="30" r="1.4" fill="#D97958"/>
      <path d="M96 68c4-3 8-2 10 2-4 2-8 1-10-2Z" fill="#8FBF7A" stroke="#211E18" stroke-width="1.2"/>
    `,
  },
  {
    id: "snack-fish-sauce-wings",
    name: "ปีกไก่ทอดน้ำปลา",
    category: "snack",
    keywords: ["ปีกไก่ทอดน้ำปลา", "fish sauce wings", "ปีกไก่ทอด", "ไก่ทอดน้ำปลา"],
    bg: "#FBF0CF",
    svg: `
      <ellipse cx="60" cy="86" rx="42" ry="6" fill="#EBDDB4"/>
      <ellipse cx="60" cy="62" rx="46" ry="22" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="61" rx="36" ry="15" fill="#EDE7DA"/>
      <rect x="88" y="20" width="12" height="22" rx="3" fill="#B5713F" stroke="#211E18" stroke-width="1.6"/>
      <rect x="91" y="14" width="6" height="7" rx="1.5" fill="#D97958" stroke="#211E18" stroke-width="1.4"/>
      <rect x="90" y="26" width="8" height="8" rx="1.5" fill="#FFF9EE" stroke="#211E18" stroke-width="1"/>
      <path d="M-16 4c-3-9 3-18 13-19 9-1 16 4 18 11 2 8-4 15-13 16-8 1-14-2-18-8Z" transform="translate(42 46) rotate(-16)" fill="#E2AE55" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-6 -8c4-3 10-4 14-2" transform="translate(42 46) rotate(-16)" fill="none" stroke="#F8DE9F" stroke-width="2" stroke-linecap="round"/>
      <path d="M-16 4c-3-9 3-18 13-19 9-1 16 4 18 11 2 8-4 15-13 16-8 1-14-2-18-8Z" transform="translate(68 44) rotate(12)" fill="#E5B45C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-6 -8c4-3 10-4 14-2" transform="translate(68 44) rotate(12)" fill="none" stroke="#F8DE9F" stroke-width="2" stroke-linecap="round"/>
      <path d="M-16 4c-3-9 3-18 13-19 9-1 16 4 18 11 2 8-4 15-13 16-8 1-14-2-18-8Z" transform="translate(48 62) rotate(10)" fill="#DDA64C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-6 -8c4-3 10-4 14-2" transform="translate(48 62) rotate(10)" fill="none" stroke="#F6D896" stroke-width="2" stroke-linecap="round"/>
      <path d="M-16 4c-3-9 3-18 13-19 9-1 16 4 18 11 2 8-4 15-13 16-8 1-14-2-18-8Z" transform="translate(76 62) rotate(-6)" fill="#E2AE55" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M-6 -8c4-3 10-4 14-2" transform="translate(76 62) rotate(-6)" fill="none" stroke="#F8DE9F" stroke-width="2" stroke-linecap="round"/>
      <circle cx="34" cy="64" r="2.2" fill="#FFF3D0" stroke="#211E18" stroke-width="1"/>
      <circle cx="40" cy="70" r="1.8" fill="#FFF3D0" stroke="#211E18" stroke-width="1"/>
      <circle cx="88" cy="68" r="2.2" fill="#FFF3D0" stroke="#211E18" stroke-width="1"/>
      <circle cx="94" cy="72" r="1.7" fill="#FFF3D0" stroke="#211E18" stroke-width="1"/>
      <path d="M28 34c6-4 11 2 16-1" fill="none" stroke="#D97958" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 30c4-3 8-1 11 2" fill="none" stroke="#D97958" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M20 78c5-2 10-1 14 2" fill="none" stroke="#8FBF7A" stroke-width="2.6" stroke-linecap="round"/>
    `,
  },
  {
    id: "snack-korean-fried-chicken",
    name: "ไก่ทอดซอสเกาหลี",
    category: "snack",
    keywords: ["ไก่ทอดซอสเกาหลี", "Korean fried chicken", "ไก่ทอดเกาหลี", "yangnyeom chicken"],
    bg: "#F8DCE0",
    svg: `
      <ellipse cx="60" cy="86" rx="40" ry="6" fill="#EBC4CB"/>
      <path d="M18 52h84c-2 22-18 34-42 34S20 74 18 52Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M26 64c4 12 14 18 34 18s30-6 34-18" fill="none" stroke="#F3DDE0" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="60" cy="52" rx="42" ry="10" fill="#FFF9EE" stroke="#211E18" stroke-width="1.8"/>
      <ellipse cx="60" cy="53" rx="36" ry="8" fill="#C4473A"/>
      <path d="M31 47c-2-6 3-12 10-12 4-3 10-2 12 2 5 0 8 4 6 8-8 4-20 6-28 2Z" fill="#D65A45" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M50 49c-2-6 3-12 10-12 4-3 10-2 12 2 5 0 8 4 6 8-8 4-20 6-28 2Z" fill="#CE5140" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M68 47c-2-6 3-12 10-12 4-3 10-2 12 2 5 0 8 4 6 8-8 4-20 6-28 2Z" fill="#D65A45" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M42 56c-2-6 3-12 10-12 4-3 10-2 12 2 5 0 8 4 6 8-8 4-20 6-28 2Z" fill="#C94B3B" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M60 57c-2-6 3-12 10-12 4-3 10-2 12 2 5 0 8 4 6 8-8 4-20 6-28 2Z" fill="#D65A45" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M38 43c3-2 6-3 9-2M58 44c3-2 6-3 9-2M76 43c3-2 6-2 9-1M48 53c3-2 6-2 9-1M66 54c3-2 6-2 9-1" fill="none" stroke="#F0967C" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="46" cy="42" rx="1.6" ry="1" fill="#FFF3D0"/>
      <ellipse cx="62" cy="40" rx="1.6" ry="1" fill="#FFF3D0"/>
      <ellipse cx="80" cy="42" rx="1.6" ry="1" fill="#FFF3D0"/>
      <ellipse cx="55" cy="52" rx="1.6" ry="1" fill="#FFF3D0"/>
      <ellipse cx="74" cy="53" rx="1.6" ry="1" fill="#FFF3D0"/>
      <path d="M54 37l5-2M64 36l5 1" fill="none" stroke="#8FBF7A" stroke-width="2" stroke-linecap="round"/>
      <path d="M30 34l2 3M86 32l2 3M92 40l2 3" fill="none" stroke="#FFF3D0" stroke-width="1.6" stroke-linecap="round"/>
    `,
  },
  {
    id: "snack-chicken-knee-cartilage",
    name: "เอ็นข้อไก่ทอด",
    category: "snack",
    keywords: ["เอ็นข้อไก่ทอด", "fried chicken cartilage", "เอ็นข้อไก่", "chicken knee cartilage"],
    bg: "#E9E4F2",
    svg: `
      <ellipse cx="60" cy="86" rx="42" ry="6" fill="#D3CBE3"/>
      <ellipse cx="58" cy="62" rx="44" ry="21" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="58" cy="61" rx="34" ry="14" fill="#F0EBF7"/>
      <circle cx="38" cy="48" r="11" fill="#E3B15A" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="38" cy="48" r="4" fill="#F7E6BE" stroke="#211E18" stroke-width="1.3"/>
      <circle cx="60" cy="42" r="11" fill="#E3B15A" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="60" cy="42" r="4" fill="#F7E6BE" stroke="#211E18" stroke-width="1.3"/>
      <circle cx="82" cy="48" r="10" fill="#E8BA68" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="82" cy="48" r="3.6" fill="#F7E6BE" stroke="#211E18" stroke-width="1.3"/>
      <circle cx="46" cy="62" r="11" fill="#E8BA68" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="46" cy="62" r="4" fill="#F7E6BE" stroke="#211E18" stroke-width="1.3"/>
      <circle cx="68" cy="62" r="11" fill="#DDA94E" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="68" cy="62" r="4" fill="#F7E6BE" stroke="#211E18" stroke-width="1.3"/>
      <circle cx="54" cy="34" r="6" fill="#EAC06C" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="70" cy="32" r="5.5" fill="#E3B15A" stroke="#211E18" stroke-width="1.6"/>
      <path d="M33 42c2-3 5-5 8-5M55 36c2-3 5-4 8-4M77 42c2-3 4-4 7-4M41 56c2-3 5-4 8-4M63 56c2-3 5-4 8-4" fill="none" stroke="#F8DE9F" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="30" cy="68" r="4.2" fill="#E3B15A" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="88" cy="66" r="4" fill="#DDA94E" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="96" cy="74" r="2.4" fill="#E8BA68" stroke="#211E18" stroke-width="1.2"/>
      <circle cx="22" cy="76" r="2.2" fill="#E8BA68" stroke="#211E18" stroke-width="1.2"/>
      <path d="M92 34c5-3 10-2 12 2-5 2-9 1-12-2Z" fill="#8FBF7A" stroke="#211E18" stroke-width="1.2"/>
      <path d="M24 46c-3 3-3 7 0 10" fill="none" stroke="#D97958" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: "snack-crispy-chicken-skin",
    name: "หนังไก่ทอดกรอบ",
    category: "snack",
    keywords: ["หนังไก่ทอดกรอบ", "crispy chicken skin", "หนังไก่ทอด", "chicken skin"],
    bg: "#FDF1D6",
    svg: `
      <ellipse cx="60" cy="86" rx="42" ry="6" fill="#EFDCB3"/>
      <path d="M16 58 104 58 92 84H28Z" fill="#FFF9EE" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M22 66h76M26 74h68" fill="none" stroke="#E8D4A8" stroke-width="2" stroke-linecap="round"/>
      <path d="M24 50c0-12 10-20 22-17 5-8 19-8 24-1 11-4 22 3 22 13 7 5 4 13-4 14-5 5-15 5-21 1-6 5-18 5-24 0-8 4-19 1-19-10Z" fill="#EBC06A" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M36 42c4-5 11-7 16-5M58 38c5-4 12-5 17-2M76 48c4-2 8-1 11 2" fill="none" stroke="#F8DE9F" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="44" cy="50" r="2.2" fill="#D9A84F"/>
      <circle cx="62" cy="52" r="2" fill="#D9A84F"/>
      <circle cx="80" cy="52" r="2.2" fill="#D9A84F"/>
      <path d="M60 46c2-3 5-3 7 0" fill="none" stroke="#D9A84F" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M34 76c4-8 12-11 20-10-1 6-5 10-11 12-3 1-7 0-9-2Z" fill="#E8BA68" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M40 72c3-3 7-4 10-4" fill="none" stroke="#F8DE9F" stroke-width="2" stroke-linecap="round"/>
      <path d="M62 78c3-7 10-10 17-9 0 6-4 10-9 12-3 1-6 0-8-3Z" fill="#EBC06A" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M67 74c3-2 6-3 9-3" fill="none" stroke="#F8DE9F" stroke-width="2" stroke-linecap="round"/>
      <path d="M18 40c3-2 6-1 8 1M92 34c3-2 7-2 9 1" fill="none" stroke="#D97958" stroke-width="2" stroke-linecap="round"/>
      <circle cx="28" cy="32" r="2" fill="#EBC06A" stroke="#211E18" stroke-width="1.1"/>
      <circle cx="94" cy="72" r="2.2" fill="#EBC06A" stroke="#211E18" stroke-width="1.1"/>
      <circle cx="24" cy="80" r="1.8" fill="#EBC06A" stroke="#211E18" stroke-width="1.1"/>
    `,
  },
  {
    id: "snack-fried-sausage",
    name: "ไส้กรอกทอด",
    category: "snack",
    keywords: ["ไส้กรอกทอด", "fried sausage", "ไส้กรอกปิ้ง", "sausage"],
    bg: "#FCE3E3",
    svg: `
      <ellipse cx="60" cy="86" rx="42" ry="6" fill="#EDCACA"/>
      <ellipse cx="60" cy="62" rx="46" ry="22" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="61" rx="36" ry="15" fill="#F5E9E4"/>
      <path d="M-38 0H40" transform="translate(56 56) rotate(-20)" stroke="#C99A5B" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="-32" y="-9" width="64" height="18" rx="9" transform="translate(56 56) rotate(-20)" fill="#D97958" stroke="#211E18" stroke-width="1.8"/>
      <path d="M-16 -7l5 6M-4 -7l5 6M8 -7l5 6M20 -7l4 5" transform="translate(56 56) rotate(-20)" fill="none" stroke="#8E3F2C" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M-22 -4c8-2 16-2 24-1" transform="translate(56 56) rotate(-20)" fill="none" stroke="#F3B6A0" stroke-width="2" stroke-linecap="round"/>
      <rect x="-32" y="-9" width="64" height="18" rx="9" transform="translate(54 68) rotate(0)" fill="#D97958" stroke="#211E18" stroke-width="1.8"/>
      <path d="M-16 -7l5 6M-4 -7l5 6M8 -7l5 6M20 -7l4 5" transform="translate(54 68) rotate(0)" fill="none" stroke="#8E3F2C" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M-22 -4c8-2 16-2 24-1" transform="translate(54 68) rotate(0)" fill="none" stroke="#F3B6A0" stroke-width="2" stroke-linecap="round"/>
      <rect x="-32" y="-9" width="64" height="18" rx="9" transform="translate(60 58) rotate(14)" fill="#E08B68" stroke="#211E18" stroke-width="1.8"/>
      <path d="M-16 -7l5 6M-4 -7l5 6M8 -7l5 6M20 -7l4 5" transform="translate(60 58) rotate(14)" fill="none" stroke="#8E3F2C" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M-22 -4c8-2 16-2 24-1" transform="translate(60 58) rotate(14)" fill="none" stroke="#F3B6A0" stroke-width="2" stroke-linecap="round"/>
      <rect x="-32" y="-9" width="64" height="18" rx="9" transform="translate(74 62) rotate(-8)" fill="#D97958" stroke="#211E18" stroke-width="1.8"/>
      <path d="M-16 -7l5 6M-4 -7l5 6M8 -7l5 6M20 -7l4 5" transform="translate(74 62) rotate(-8)" fill="none" stroke="#8E3F2C" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M-22 -4c8-2 16-2 24-1" transform="translate(74 62) rotate(-8)" fill="none" stroke="#F3B6A0" stroke-width="2" stroke-linecap="round"/>
      <circle cx="92" cy="30" r="9" fill="#FFFDF6" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="92" cy="30" r="5.5" fill="#D97958" stroke="#211E18" stroke-width="1.2"/>
      <path d="M33 44l1 3M33 52l1-3M29 48h3M37 48h-3" fill="none" stroke="#D97958" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M34 74c4-3 8-2 10 2-4 2-8 1-10-2Z" fill="#8FBF7A" stroke="#211E18" stroke-width="1.2"/>
      <circle cx="26" cy="64" r="1.4" fill="#D9A84F"/>
      <circle cx="88" cy="76" r="1.4" fill="#D9A84F"/>
    `,
  },
];
