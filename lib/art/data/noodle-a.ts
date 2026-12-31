import type { ArtEntry } from "../types";

/**
 * Noodle dishes, set A: soups, stir-fries and gravy noodles.
 * Style: 120x100 flat hand-drawn illustration, ink outlines, pastel fills.
 */
export const NOODLE_A_ART: ArtEntry[] = [
  {
    id: "noodle-clear",
    name: "ก๋วยเตี๋ยวน้ำใส",
    category: "noodle",
    keywords: ["ก๋วยเตี๋ยวน้ำใส", "ก๋วยเตี๋ยวน้ำ", "clear noodle soup", "noodle soup"],
    bg: "#E7EFDD",
    svg: `
      <ellipse cx="60" cy="86" rx="34" ry="6" fill="#E9D2BA"/>
      <path d="M16 47h88c-2 24-19 38-44 38S18 71 16 47Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="47" rx="43" ry="10" fill="#EFE0B8" stroke="#211E18" stroke-width="1.8"/>
      <path d="M28 48c8-5 15-5 23 0s15 5 23 0 12-4 17-1M32 54c7-4 14-4 21 0s14 4 22 0" fill="none" stroke="#FFFCF3" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="42" cy="44" r="6" fill="#D9A77A" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="54" cy="45" r="4.5" fill="#D9A77A" stroke="#211E18" stroke-width="1.4"/>
      <path d="M69 42c3-3 6-2 8 1M73 51c3-3 7-2 9 1" fill="none" stroke="#FFFDF6" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="64" cy="53" r="1.8" fill="#D9B55B"/>
      <circle cx="79" cy="45" r="1.8" fill="#D9B55B"/>
      <path d="M30 38c4-4 9-4 13-1M46 37c4-3 8-3 11 0" fill="none" stroke="#4F8A67" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M34 33c-4-6 4-8 0-14M46 32c-4-6 4-8 0-14" fill="none" stroke="#211E18" stroke-width="1.5" stroke-linecap="round" opacity=".4"/>
      <path d="M86 14 66 42M97 17 77 43" fill="none" stroke="#211E18" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: "noodle-tomyum",
    name: "ก๋วยเตี๋ยวต้มยำ",
    category: "noodle",
    keywords: ["ก๋วยเตี๋ยวต้มยำ", "ก๋วยเตี๋ยวต้มยำน้ำข้น", "tomyum noodles"],
    bg: "#F8E4D4",
    svg: `
      <ellipse cx="60" cy="86" rx="35" ry="6" fill="#E9D2BA"/>
      <path d="M16 47h88c-2 24-19 38-44 38S18 71 16 47Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="47" rx="43" ry="10" fill="#E3834F" stroke="#211E18" stroke-width="1.8"/>
      <path d="M27 49c7-4 13-4 20 0s13 4 20 0 10-3 14-1M33 54c8-4 16-3 24 1" fill="none" stroke="#F2D88C" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M35 48c-4-9 3-17 12-16 6 1 9 5 8 9-1 4-7 4-11 5-4 1-5 4-4 6Z" fill="#F3C6B1" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M55 34l8-5-2 7 6 2-8 3Z" fill="#F3C6B1" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M43 36c3 1 5 3 5 6" fill="none" stroke="#D98E6C" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="75" cy="54" r="2.8" fill="#D9A96A" stroke="#211E18" stroke-width="1"/>
      <circle cx="82" cy="50" r="2.4" fill="#D9A96A" stroke="#211E18" stroke-width="1"/>
      <circle cx="68" cy="57" r="2.2" fill="#D9A96A" stroke="#211E18" stroke-width="1"/>
      <path d="M64 55c7 0 13-4 16-10 2 7-2 14-9 15-4 1-6-1-7-5Z" fill="#D97958" stroke="#211E18" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M78 44c1-3 3-5 6-6" fill="none" stroke="#4F8A67" stroke-width="2" stroke-linecap="round"/>
      <circle cx="85" cy="36" r="8" fill="#C6E3D1" stroke="#4F8A67" stroke-width="2"/>
      <path d="M85 28v16M77 36h16M80 31l10 10M90 31 80 41" fill="none" stroke="#FFFDF6" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M48 53c4-4 9-4 13-1" fill="none" stroke="#4F8A67" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: "noodle-boat",
    name: "ก๋วยเตี๋ยวเรือน้ำตก",
    category: "noodle",
    keywords: ["ก๋วยเตี๋ยวเรือ", "ก๋วยเตี๋ยวน้ำตก", "boat noodles", "boat noodle"],
    bg: "#EFE6D6",
    svg: `
      <ellipse cx="60" cy="84" rx="32" ry="6" fill="#E2D2BC"/>
      <path d="M23 46h74c-2 22-16 35-37 35S25 68 23 46Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M31 66c8 9 19 12 29 12s21-3 29-12" fill="none" stroke="#D97958" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="60" cy="46" rx="36" ry="9" fill="#6E4A32" stroke="#211E18" stroke-width="1.8"/>
      <path d="M34 48c6-4 12-4 18 0s12 4 18 0 10-3 14-1" fill="none" stroke="#F2D88C" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M34 43c2-6 10-8 17-5 3 5-2 10-9 10-5 0-8-1-8-5Z" fill="#B56A52" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M49 40c3-5 11-6 16-2 2 4-3 8-10 8-4 0-6-2-6-6Z" fill="#C77B5A" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M39 40c5-2 8-2 11 0" fill="none" stroke="#F3C6B1" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="76" cy="40" r="5" fill="#C98B5A" stroke="#211E18" stroke-width="1.3"/>
      <circle cx="84" cy="47" r="4.2" fill="#C98B5A" stroke="#211E18" stroke-width="1.3"/>
      <path d="M58 55c5-2 10-6 13-12" fill="none" stroke="#4F8A67" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M71 43c4-5 10-5 13-1-3 4-9 5-13 1Z" fill="#7FA570" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M62 48c-2-5 1-9 6-9 2 4 0 8-6 9Z" fill="#7FA570" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="46" cy="53" r="2.8" fill="#D97958" stroke="#211E18" stroke-width="1"/>
      <circle cx="64" cy="54" r="2.2" fill="#D97958" stroke="#211E18" stroke-width="1"/>
    `,
  },
  {
    id: "noodle-wonton",
    name: "บะหมี่เกี๊ยวหมูแดง",
    category: "noodle",
    keywords: ["บะหมี่เกี๊ยว", "เกี๊ยวหมูแดง", "wonton noodles", "bamee"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="60" cy="86" rx="34" ry="6" fill="#E9D2BA"/>
      <path d="M16 47h88c-2 24-19 38-44 38S18 71 16 47Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="47" rx="43" ry="10" fill="#EFDDAE" stroke="#211E18" stroke-width="1.8"/>
      <path d="M27 48c7-5 13 4 20 0s13 4 20 0 11-4 15-1M31 53c6-4 12 3 18 0s12 4 18 0" fill="none" stroke="#F2D88C" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M36 41c2-6 10-9 17-6l6 3c3 2 2 6-1 7-7 3-16 3-22-4Z" fill="#D97958" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M56 40c5-4 12-4 16 0 2 3-1 7-6 8-5 1-10-2-10-8Z" fill="#E08A68" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M43 39c4-2 8-2 12 0M62 42c3-1 6-1 8 0" fill="none" stroke="#F3C6B1" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M72 50c-1-7 4-11 10-10 5 1 8 6 5 10-3 4-11 5-15 0Z" fill="#FFF6E2" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M76 45c3 1 5 3 6 6" fill="none" stroke="#D9B55B" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M54 55c-1-5 3-8 8-7 4 1 5 5 2 7-3 2-7 2-10 0Z" fill="#FFF6E2" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M58 51c2 1 3 2 4 4" fill="none" stroke="#D9B55B" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="33" cy="53" r="2" fill="#7FA570"/>
      <circle cx="46" cy="55" r="1.8" fill="#7FA570"/>
      <circle cx="86" cy="54" r="2" fill="#7FA570"/>
      <path d="M87 15 68 41M98 18 79 42" fill="none" stroke="#211E18" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: "noodle-yentafo",
    name: "เย็นตาโฟ",
    category: "noodle",
    keywords: ["เย็นตาโฟ", "yen ta fo", "yentafo"],
    bg: "#F4E4E6",
    svg: `
      <ellipse cx="60" cy="86" rx="34" ry="6" fill="#E9D2BA"/>
      <path d="M16 47h88c-2 24-19 38-44 38S18 71 16 47Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="47" rx="43" ry="10" fill="#E07A86" stroke="#211E18" stroke-width="1.8"/>
      <path d="M28 49c7-4 14-4 21 0s14 4 21 0 10-3 14-1M32 54c6-3 12-3 18 0" fill="none" stroke="#F2D88C" stroke-width="3" stroke-linecap="round"/>
      <circle cx="38" cy="43" r="6" fill="#FFF6E2" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="48" cy="46" r="4.5" fill="#FFF6E2" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="74" cy="41" r="6.5" fill="#F3C6B1" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="74" cy="41" r="2.6" fill="#E07A86" stroke="#211E18" stroke-width="1"/>
      <circle cx="84" cy="49" r="5.5" fill="#F3C6B1" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="84" cy="49" r="2.2" fill="#E07A86" stroke="#211E18" stroke-width="1"/>
      <rect x="52" y="50" width="11" height="9" rx="2" transform="rotate(-10 52 50)" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <path d="M62 38c5 2 8 6 10 11" fill="none" stroke="#4F8A67" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M62 37c1-5 6-7 10-4-1 5-6 7-10 4Z" fill="#7FA570" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M70 45c4-3 9-2 11 2-4 3-8 2-11-2Z" fill="#7FA570" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="59" cy="42" r="2.2" fill="#D97958" stroke="#211E18" stroke-width="1"/>
    `,
  },
  {
    id: "noodle-padthai",
    name: "ผัดไทย",
    category: "noodle",
    keywords: ["ผัดไทย", "pad thai", "phad thai"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="60" cy="76" rx="35" ry="7" fill="#E9D2BA"/>
      <ellipse cx="60" cy="62" rx="44" ry="24" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2"/>
      <ellipse cx="60" cy="61" rx="35" ry="17" fill="#FFFDF6"/>
      <path d="M29 60c1-12 11-22 26-24 14-2 28 4 34 15 4 7-1 13-11 15-16 4-38 3-49-6Z" fill="#E0A45C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M34 54c8-6 15 2 23-2s14 1 21-3M39 62c8-5 16 2 24-1s11 0 16-2" fill="none" stroke="#F2D88C" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M41 46c-3-7 3-13 11-12 5 1 7 4 6 7-1 3-5 3-8 4-3 1-4 3-3 5Z" fill="#F3C6B1" stroke="#211E18" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M55 36l7-4-2 6 5 2-7 2Z" fill="#F3C6B1" stroke="#211E18" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M68 44c4-4 10-4 13 1-4 4-9 5-13-1Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M74 55c3-4 7-3 8 1M79 61c3-4 7-4 9 0" fill="none" stroke="#FFFDF6" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M84 66c0-10 8-16 18-13-2 8-9 13-18 13Z" fill="#C6E3D1" stroke="#4F8A67" stroke-width="2" stroke-linejoin="round"/>
      <path d="M88 63c4-3 8-5 11-8" fill="none" stroke="#FFFDF6" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="74" cy="35" r="2.8" fill="#D9A96A" stroke="#211E18" stroke-width="1"/>
      <circle cx="81" cy="38" r="2.4" fill="#D9A96A" stroke="#211E18" stroke-width="1"/>
      <circle cx="69" cy="40" r="2.2" fill="#D9A96A" stroke="#211E18" stroke-width="1"/>
      <path d="M58 56c2-2 5-2 7 0" fill="none" stroke="#4F8A67" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: "noodle-padsee-ew",
    name: "ผัดซีอิ๊ว",
    category: "noodle",
    keywords: ["ผัดซีอิ๊ว", "pad see ew", "phat si iu"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="76" rx="35" ry="7" fill="#E2D2BC"/>
      <ellipse cx="60" cy="62" rx="44" ry="24" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2"/>
      <ellipse cx="60" cy="61" rx="35" ry="17" fill="#FFFDF6"/>
      <path d="M29 57c8-8 15 4 23-3s14 4 22-1 10-2 13 1" fill="none" stroke="#6E4A32" stroke-width="6.2" stroke-linecap="round"/>
      <path d="M34 66c8-7 16 3 25-3s13 2 19-1" fill="none" stroke="#7A4A2E" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M44 48c6-5 13-2 19-6s12-1 17 3" fill="none" stroke="#8A5638" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M38 56c6-5 10 1 16-2" fill="none" stroke="#A66B45" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M52 40c4-5 12-6 17-2 3 3 0 7-5 8-6 1-12 0-12-6Z" fill="#D98E6C" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M68 64c4-4 11-4 14 0 2 3-2 6-7 6-4 0-8-2-7-6Z" fill="#D98E6C" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M32 43c6 4 10 9 12 16" fill="none" stroke="#7FA570" stroke-width="3" stroke-linecap="round"/>
      <path d="M31 42c-3-6 1-11 7-11 3 5 0 10-7 11Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M84 60c3-2 6-4 9-6" fill="none" stroke="#7FA570" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M86 58c2-6 8-9 13-6-1 6-6 9-13 6Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M38 62c3-6 11-8 17-4 4 3 1 8-5 9-5 1-11 0-12-5Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M41 61c4-3 8-3 11-1" fill="none" stroke="#FFF6E2" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: "noodle-radna",
    name: "ราดหน้า",
    category: "noodle",
    keywords: ["ราดหน้า", "rad na", "lad na"],
    bg: "#E5EFE2",
    svg: `
      <ellipse cx="60" cy="76" rx="35" ry="7" fill="#E2D2BC"/>
      <ellipse cx="60" cy="62" rx="44" ry="24" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2"/>
      <ellipse cx="60" cy="61" rx="35" ry="17" fill="#FFFDF6"/>
      <path d="M26 58c9-6 17 4 26-1s17 5 26 1 9-1 12 1" fill="none" stroke="#F2D88C" stroke-width="6" stroke-linecap="round"/>
      <path d="M31 67c8-5 16 3 24-1s15 3 22 0" fill="none" stroke="#E8C979" stroke-width="5" stroke-linecap="round"/>
      <path d="M28 58c1-10 12-17 24-15 7-4 19-4 26 1 11 0 18 7 16 15-1 7-9 11-18 10-5 4-13 5-19 2-8 4-18 3-23-2-7 0-10-5-6-11Z" fill="#C78B58" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M38 53c7-5 15-6 22-4M62 45c7-1 13 1 18 5" fill="none" stroke="#F2D9AE" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
      <path d="M43 52c4-5 11-6 16-2 3 3 0 7-5 8-5 1-11 0-11-6Z" fill="#E0A078" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M66 56c4-4 11-4 14 0 2 3-2 6-6 6-4 1-9-1-8-6Z" fill="#E0A078" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="82" cy="48" r="4.5" fill="#E89A5C" stroke="#211E18" stroke-width="1.2"/>
      <circle cx="36" cy="63" r="4" fill="#E89A5C" stroke="#211E18" stroke-width="1.2"/>
      <path d="M54 64c3-5 9-6 13-3-2 5-8 7-13 3Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M64 63c3-2 6-3 9-4" fill="none" stroke="#7FA570" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
];
