import type { ArtEntry } from "../types";

export const RICE_A_ART: ArtEntry[] = [
  {
    id: "rice-krapao",
    name: "ข้าวกะเพรา (หมู/ไก่/เนื้อ/ทะเล + ไข่ดาว)",
    category: "rice",
    keywords: ["ข้าวกะเพรา", "ผัดกะเพรา", "กะเพรา", "ข้าวกะเพราหมู", "ข้าวกะเพราไก่", "krapao", "basil rice"],
    bg: "#F8E4D4",
    svg: `
      <ellipse cx="60" cy="66" rx="44" ry="21" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="64" rx="34" ry="13" fill="#F1EADB"/>
      <path d="M25 61c3-11 15-18 29-19 11-1 21 3 27 10 5 7 2 15-7 19-11 4-28 4-38 0-8-3-13-8-11-10Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M31 61c1-8 9-14 19-15 9-1 17 2 22 8 5 6 2 12-6 15-9 3-22 3-30 0-5-2-6-5-5-8Z" fill="#B86843" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M38 49c-7-1-11-5-11-10 6 0 11 4 11 10Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M45 55c-6-4-8-9-5-14 5 3 8 8 5 14Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M50 46c3-6 9-9 15-8-1 6-6 11-15 8Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M58 63c4-6 11-8 17-5-3 6-9 9-17 5Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="43" cy="62" r="3.4" fill="#D95845" stroke="#211E18" stroke-width="1.2"/>
      <circle cx="64" cy="57" r="3.2" fill="#D95845" stroke="#211E18" stroke-width="1.2"/>
      <path d="M35 58c3 1 5 2 8 1M50 53c3 0 6 0 9-2M55 66c3 1 6 0 8-1" fill="none" stroke="#8A4B2E" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M62 38c1-9 9-15 19-14 8 1 12 7 11 14-1 6-7 10-14 10-8 0-15-3-16-10Z" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="78" cy="37" r="6" fill="#F2B84B" stroke="#211E18" stroke-width="1.4"/>
      <path d="M75 35c1-2 3-3 5-3" fill="none" stroke="#FFF3D0" stroke-width="1.6" stroke-linecap="round"/>
    `,
  },
  {
    id: "rice-fried",
    name: "ข้าวผัด",
    category: "rice",
    keywords: ["ข้าวผัด", "fried rice", "ข้าวผัดหมู", "ข้าวผัดไก่", "ข้าวผัดกุ้ง"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="60" cy="67" rx="44" ry="21" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="65" rx="34" ry="12.5" fill="#F1EADB"/>
      <path d="M27 62c2-13 14-23 30-24 17-2 31 7 35 21 3 9-5 15-17 17-18 3-38 0-45-5-3-2-4-5-3-9Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M37 62c4 2 8 2 12 0M52 48c4-1 8 0 12 2M66 68c4 0 8 1 11 3M73 47c3 1 6 2 8 4" fill="none" stroke="#D9B55B" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M39 51c4-5 10-5 14-1-3 5-10 6-14 1Z" fill="#FFF1C9" stroke="#D9B55B" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M65 55c5-4 11-3 14 1-4 4-10 4-14-1Z" fill="#FFF1C9" stroke="#D9B55B" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="48" cy="65" r="3.4" fill="#7FA570" stroke="#211E18" stroke-width="1.2"/>
      <circle cx="59" cy="51" r="3.2" fill="#7FA570" stroke="#211E18" stroke-width="1.2"/>
      <circle cx="79" cy="60" r="3.4" fill="#7FA570" stroke="#211E18" stroke-width="1.2"/>
      <rect x="65" y="64" width="8" height="7" rx="2" transform="rotate(18 65 64)" fill="#D97958" stroke="#211E18" stroke-width="1.2"/>
      <rect x="35" y="57" width="7" height="7" rx="2" transform="rotate(-14 35 57)" fill="#D97958" stroke="#211E18" stroke-width="1.2"/>
      <path d="M50 43c3 2 5 4 6 7M43 68c4-2 8-2 11 0M82 50c3 1 5 3 6 5" fill="none" stroke="#4F8A67" stroke-width="2.6" stroke-linecap="round"/>
    `,
  },
  {
    id: "rice-chicken",
    name: "ข้าวมันไก่",
    category: "rice",
    keywords: ["ข้าวมันไก่", "chicken rice", "khao man gai", "ข้าวมันไก่ต้ม", "khao mun gai"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="67" rx="44" ry="21" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="65" rx="34" ry="12.5" fill="#F1EADB"/>
      <path d="M25 61c2-10 14-18 29-19 13-1 25 4 30 13 5 8 0 16-10 19-12 4-27 3-37-1-8-3-13-7-12-12Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="34" y="35" width="31" height="12" rx="6" transform="rotate(-14 49.5 41)" fill="#F3DDB2" stroke="#211E18" stroke-width="1.5"/>
      <rect x="42" y="41" width="33" height="12" rx="6" transform="rotate(-3 58.5 47)" fill="#F6E3B8" stroke="#211E18" stroke-width="1.5"/>
      <rect x="46" y="49" width="31" height="12" rx="6" transform="rotate(8 61.5 55)" fill="#F3DDB2" stroke="#211E18" stroke-width="1.5"/>
      <path d="M38 41c7-4 14-5 21-3M46 47c7-2 14-2 20 0M52 56c6-2 12-1 17 2" fill="none" stroke="#FFF3D9" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="30" cy="69" r="7" fill="#C6E3D1" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="30" cy="69" r="3.6" fill="#E7EFDD" stroke="#4F8A67" stroke-width="1.2"/>
      <circle cx="42" cy="76" r="5.5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="42" cy="76" r="2.8" fill="#E7EFDD" stroke="#4F8A67" stroke-width="1.1"/>
      <circle cx="94" cy="53" r="8.5" fill="#FFF9EE" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="94" cy="53" r="5.4" fill="#7A4A2E" stroke="#211E18" stroke-width="1.3"/>
      <circle cx="92.5" cy="52" r="1.4" fill="#D97958"/>
      <path d="M67 34c2-5 5-8 10-10" fill="none" stroke="#4F8A67" stroke-width="2" stroke-linecap="round"/>
      <path d="M70 31c-3-3-4-6-2-9 3 2 5 5 2 9Z" fill="#7FA570" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M76 26c1-4 4-7 8-7-1 4-3 7-8 7Z" fill="#7FA570" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
    `,
  },
  {
    id: "rice-red-pork",
    name: "ข้าวหมูแดงหมูกรอบ",
    category: "rice",
    keywords: ["ข้าวหมูแดง", "หมูแดงหมูกรอบ", "ข้าวหมูกรอบ", "red pork rice", "moo dang"],
    bg: "#F4E4E6",
    svg: `
      <ellipse cx="60" cy="67" rx="44" ry="21" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="65" rx="34" ry="12.5" fill="#F1EADB"/>
      <path d="M24 61c2-10 13-18 27-20 12-2 24 2 31 11 6 7 4 15-4 20-9 6-27 7-40 3-9-3-15-8-14-14Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="26" y="35" width="30" height="10" rx="5" transform="rotate(-14 41 40)" fill="#D97958" stroke="#211E18" stroke-width="1.5"/>
      <rect x="34" y="41" width="31" height="10" rx="5" transform="rotate(-2 49.5 46)" fill="#E08863" stroke="#211E18" stroke-width="1.5"/>
      <rect x="33" y="50" width="29" height="10" rx="5" transform="rotate(10 47.5 55)" fill="#D97958" stroke="#211E18" stroke-width="1.5"/>
      <path d="M31 41c6 0 12-2 19-5M39 47c7 0 13-1 19-3M39 57c6 0 12-1 17-3" fill="none" stroke="#F3C6B1" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="69" y="46" width="24" height="13" rx="4" fill="#F2D88C" stroke="#211E18" stroke-width="1.5"/>
      <path d="M72 54.5c6 1 12 1 18 0" fill="none" stroke="#F3C6B1" stroke-width="5" stroke-linecap="round"/>
      <rect x="74" y="61" width="22" height="12" rx="4" fill="#F2D88C" stroke="#211E18" stroke-width="1.5"/>
      <path d="M77 67.8c5 1 10 1 16 0" fill="none" stroke="#F3C6B1" stroke-width="4.6" stroke-linecap="round"/>
      <ellipse cx="31" cy="69" rx="8.5" ry="6.5" fill="#FFFDF6" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="31" cy="69" r="3.6" fill="#F2B84B" stroke="#211E18" stroke-width="1.1"/>
      <circle cx="46" cy="75" r="6" fill="#C6E3D1" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="46" cy="75" r="3" fill="#E7EFDD" stroke="#4F8A67" stroke-width="1.1"/>
      <circle cx="57" cy="78" r="5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.3"/>
      <circle cx="57" cy="78" r="2.5" fill="#E7EFDD" stroke="#4F8A67" stroke-width="1"/>
      <path d="M63 46c5 5 6 12 2 18M88 48c3 4 3 8 1 12" fill="none" stroke="#8C4324" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
    `,
  },
  {
    id: "rice-pork-leg",
    name: "ข้าวขาหมู",
    category: "rice",
    keywords: ["ข้าวขาหมู", "ขาหมู", "pork leg rice", "khao kha moo"],
    bg: "#EFE6D6",
    svg: `
      <ellipse cx="60" cy="67" rx="44" ry="21" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="65" rx="34" ry="12.5" fill="#F1EADB"/>
      <path d="M25 62c3-11 15-18 29-19 13-1 24 4 29 13 5 8 0 16-10 19-12 4-29 4-39 0-8-3-11-8-9-13Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M35 53c3-9 14-15 27-16 13 0 24 5 28 14 3 8-4 14-14 16-10 2-23 1-32-3-7-4-11-7-9-11Z" fill="#7A4A2E" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="37" y="34" width="24" height="17" rx="6" transform="rotate(-10 49 42.5)" fill="#A96745" stroke="#211E18" stroke-width="1.6"/>
      <rect x="59" y="35" width="25" height="17" rx="6" transform="rotate(12 71.5 43.5)" fill="#9A5B3C" stroke="#211E18" stroke-width="1.6"/>
      <rect x="47" y="48" width="26" height="16" rx="6" transform="rotate(4 60 56)" fill="#B57452" stroke="#211E18" stroke-width="1.6"/>
      <path d="M42 40c5-2 10-3 15-2M64 41c5 1 10 3 14 6M52 54c5-1 10-1 15 1" fill="none" stroke="#F3C6B1" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>
      <path d="M31 60c10 5 23 8 37 6 8-1 15-4 19-9" fill="none" stroke="#5A3626" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      <ellipse cx="31" cy="72" rx="8" ry="6" fill="#FFFDF6" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="31" cy="72" r="3.3" fill="#F2B84B" stroke="#211E18" stroke-width="1.1"/>
      <path d="M85 64c4-5 10-6 15-3-2 6-8 9-15 3Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M87 72c4-4 9-4 13-1-3 5-8 6-13 1Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "rice-omelet",
    name: "ข้าวไข่เจียวหมูสับ",
    category: "rice",
    keywords: ["ข้าวไข่เจียว", "ไข่เจียวหมูสับ", "omelet rice", "thai omelet"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="60" cy="67" rx="44" ry="21" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="65" rx="34" ry="12.5" fill="#F1EADB"/>
      <path d="M25 62c2-11 14-18 29-19 13-1 24 4 29 13 5 8 0 16-10 19-12 4-28 4-38 0-8-3-11-8-10-13Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M28 58c-3-10 4-20 15-24 11-4 26-4 36 2 8 5 12 13 8 21-3 8-14 12-27 12-15 0-29-3-32-11Z" fill="#F2D88C" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M34 55c9-8 23-12 39-9 7 1 12 4 15 9M43 41c6-2 12-3 19-2" fill="none" stroke="#D9B55B" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M40 51c2 1 4 1 5 2M50 45c2 1 4 2 5 2M61 55c2 1 4 1 6 1M70 46c2 0 4 1 5 2M78 57c2 0 3 1 4 2M53 62c2 0 4 0 5-1M44 60c1 1 3 1 4 1" fill="none" stroke="#A96745" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M46 55c2 1 3 1 5 0M66 50c2 0 3-1 5-2M73 61c2 0 3-1 4-2" fill="none" stroke="#4F8A67" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="95" cy="59" rx="8.5" ry="7" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8"/>
      <ellipse cx="95" cy="59" rx="5.3" ry="4" fill="#D97958" stroke="#211E18" stroke-width="1.2"/>
      <path d="M92 58c1-1 3-1 4 0" fill="none" stroke="#F3C6B1" stroke-width="1.4" stroke-linecap="round"/>
    `,
  },
  {
    id: "rice-garlic-pork",
    name: "ข้าวหมูกระเทียมพริกไทย",
    category: "rice",
    keywords: ["ข้าวหมูกระเทียม", "หมูกระเทียมพริกไทย", "garlic pork rice", "moo tod kratiem"],
    bg: "#E5EFE2",
    svg: `
      <ellipse cx="60" cy="67" rx="44" ry="21" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="65" rx="34" ry="12.5" fill="#F1EADB"/>
      <path d="M25 61c2-10 14-18 29-19 13-1 25 4 30 13 5 8 0 16-10 19-12 4-28 3-38-1-8-3-13-7-11-12Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="36" y="37" width="24" height="15" rx="6" transform="rotate(-10 48 44.5)" fill="#C98B58" stroke="#211E18" stroke-width="1.6"/>
      <rect x="58" y="36" width="24" height="15" rx="6" transform="rotate(12 70 43.5)" fill="#D9A066" stroke="#211E18" stroke-width="1.6"/>
      <rect x="40" y="51" width="24" height="15" rx="6" transform="rotate(7 52 58.5)" fill="#B87648" stroke="#211E18" stroke-width="1.6"/>
      <rect x="61" y="50" width="23" height="15" rx="6" transform="rotate(-8 72.5 57.5)" fill="#C98B58" stroke="#211E18" stroke-width="1.6"/>
      <path d="M44 45h.1M51 41h.1M66 42h.1M73 46h.1M55 57h.1M66 56h.1M77 60h.1M48 61h.1" fill="none" stroke="#F2D88C" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M47 49h.1M58 40h.1M69 48h.1M60 61h.1M80 54h.1" fill="none" stroke="#FFF1C9" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M41 54h.1M53 46h.1M64 50h.1M72 63h.1M49 43h.1M82 61h.1" fill="none" stroke="#211E18" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="90" cy="68" r="7" fill="#C6E3D1" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="90" cy="68" r="3.5" fill="#E7EFDD" stroke="#4F8A67" stroke-width="1.2"/>
      <circle cx="80" cy="75" r="5.5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="80" cy="75" r="2.7" fill="#E7EFDD" stroke="#4F8A67" stroke-width="1.1"/>
      <path d="M64 35c2-4 5-7 9-9" fill="none" stroke="#4F8A67" stroke-width="2" stroke-linecap="round"/>
      <path d="M67 31c-4-2-5-5-4-8 4 1 6 4 4 8Z" fill="#7FA570" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M72 27c1-4 4-7 8-7-1 4-3 7-8 7Z" fill="#7FA570" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M65 34c4-3 8-3 11 0-3 3-7 4-11 0Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.2" stroke-linejoin="round"/>
    `,
  },
  {
    id: "rice-kale-crispy",
    name: "ข้าวคะน้าหมูกรอบ",
    category: "rice",
    keywords: ["ข้าวคะน้าหมูกรอบ", "คะน้าหมูกรอบ", "kale crispy pork", "khana moo krob"],
    bg: "#E7EFDD",
    svg: `
      <ellipse cx="60" cy="67" rx="44" ry="21" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="65" rx="34" ry="12.5" fill="#F1EADB"/>
      <path d="M25 61c2-10 14-18 29-19 13-1 25 4 30 13 5 8 0 16-10 19-12 4-28 3-38-1-8-3-13-7-11-12Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M31 59c4-9 16-15 29-14 12 1 21 7 23 15 2 7-5 12-15 13-13 2-26 0-33-4-4-3-5-6-4-10Z" fill="#F3E2BD" stroke="#D9B55B" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M29 67c5-8 12-15 21-21M43 66c5-5 11-9 19-11M60 62c5-4 11-7 18-8" fill="none" stroke="#211E18" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M29 67c5-8 12-15 21-21M43 66c5-5 11-9 19-11M60 62c5-4 11-7 18-8" fill="none" stroke="#C6E3D1" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M33 54c-4-9 2-19 11-23 4 7 4 16-2 22-3 2-6 3-9 1Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M47 48c0-8 6-15 14-17 2 7-1 14-7 18-3 1-5 1-7-1Z" fill="#7FA570" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M63 47c4-7 11-10 18-8-2 7-7 11-14 12-2 0-4-1-4-4Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="47" y="58" width="24" height="12" rx="4" transform="rotate(-6 59 64)" fill="#F3C6B1" stroke="#211E18" stroke-width="1.5"/>
      <rect x="48.5" y="57" width="21" height="5" rx="2.5" transform="rotate(-6 59 64)" fill="#F2D88C" stroke="#211E18" stroke-width="1.3"/>
      <rect x="61" y="64" width="25" height="12" rx="4" transform="rotate(5 73.5 70)" fill="#F3C6B1" stroke="#211E18" stroke-width="1.5"/>
      <rect x="62.5" y="63" width="22" height="5" rx="2.5" transform="rotate(5 73.5 70)" fill="#F2D88C" stroke="#211E18" stroke-width="1.3"/>
      <rect x="36" y="65" width="22" height="11" rx="4" transform="rotate(-10 47 70.5)" fill="#F3C6B1" stroke="#211E18" stroke-width="1.5"/>
      <rect x="37.5" y="64" width="19" height="4.6" rx="2.3" transform="rotate(-10 47 70.5)" fill="#F2D88C" stroke="#211E18" stroke-width="1.3"/>
      <path d="M36 61h.1M52 48h.1M68 58h.1M54 70h.1M79 48h.1" fill="none" stroke="#FFF1C9" stroke-width="2.6" stroke-linecap="round"/>
    `,
  },
  {
    id: "rice-prik-gang",
    name: "ข้าวผัดพริกแกง",
    category: "rice",
    keywords: ["ข้าวผัดพริกแกง", "ผัดพริกแกง", "prik gang fried rice", "curry paste fried rice"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="60" cy="67" rx="44" ry="21" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="65" rx="34" ry="12.5" fill="#F1EADB"/>
      <path d="M27 63c1-12 13-22 29-24 17-2 31 6 35 19 3 9-4 15-16 17-19 3-40 0-48-6-2-1-2-4 0-6Z" fill="#D97958" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M38 64c3-1 5-2 8-4M54 46c3 0 6 1 8 2M56 62c3 1 6 1 9 0M77 52c3 1 5 2 7 4" fill="none" stroke="#F3C6B1" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="35" y="51" width="18" height="6" rx="3" transform="rotate(-24 44 54)" fill="#7FA570" stroke="#211E18" stroke-width="1.3"/>
      <rect x="65" y="44" width="17" height="6" rx="3" transform="rotate(18 73.5 47)" fill="#7FA570" stroke="#211E18" stroke-width="1.3"/>
      <rect x="68" y="63" width="18" height="6" rx="3" transform="rotate(-12 77 66)" fill="#7FA570" stroke="#211E18" stroke-width="1.3"/>
      <path d="M45 44c-4-5-2-10 3-13 3 5 2 10-3 13Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M74 55c4-4 9-4 12 0-4 4-8 4-12 0Z" fill="#4F8A67" stroke="#211E18" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M48 66c3-4 7-5 11-2-3 4-7 5-11 2Z" fill="#7FA570" stroke="#211E18" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="58" cy="53" r="4.4" fill="#D95845" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="58" cy="53" r="1.8" fill="#F3C6B1"/>
      <circle cx="64" cy="64" r="4" fill="#D95845" stroke="#211E18" stroke-width="1.5"/>
      <circle cx="64" cy="64" r="1.7" fill="#F3C6B1"/>
      <circle cx="93" cy="59" r="6.3" fill="#C6E3D1" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="93" cy="59" r="3.1" fill="#E7EFDD" stroke="#4F8A67" stroke-width="1.1"/>
    `,
  },
];
