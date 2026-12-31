import type { ArtEntry } from "../types";

export const RICE_B_ART: ArtEntry[] = [
  {
    id: "rice-kapi",
    name: "ข้าวคลุกกะปิ",
    category: "rice",
    keywords: ["ข้าวคลุกกะปิ", "ข้าวคลุกกะปิไข่เจียว", "khao kluk kapi", "shrimp paste rice", "kapi rice"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="60" cy="68" rx="44" ry="20" fill="#FFF9EE" stroke="#211E18" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="60" cy="66" rx="35" ry="14" fill="#F1EADB" stroke="#211E18" stroke-width="1.4"/>
      <path d="M31 64c2-14 14-24 30-24 13 0 24 8 28 23-15 7-43 8-58 1Z" fill="#D9A56E" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M39 56c6-4 12-4 18 0M59 51c5-3 10-3 15 0M47 64c6-3 12-3 18 0" fill="none" stroke="#7A4A2E" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>
      <path d="M36 51c4-4 9-5 14-4M33 57c5-4 10-5 15-4M40 45c4-4 9-4 13-3" fill="none" stroke="#F2D88C" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M34 54c5-3 10-4 15-3M41 42c4-2 8-2 12-1" fill="none" stroke="#D9B55B" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M62 44c5-2 10-2 15 1M59 48c6-2 12-2 18 1M64 52c5-2 10-2 15 1" fill="none" stroke="#7FA570" stroke-width="3" stroke-linecap="round"/>
      <circle cx="88" cy="58" r="7.5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="88" cy="58" r="4" fill="#EAF3E1" stroke="#211E18" stroke-width="1.4"/>
      <path d="M39 60c4-4 9-4 13 0M42 65c3-3 7-3 10 0" fill="none" stroke="#C97A9B" stroke-width="2" stroke-linecap="round"/>
      <path d="M54 38c5-4 11-4 16 0" fill="none" stroke="#D97958" stroke-width="4" stroke-linecap="round"/>
      <path d="M68 36c2-3 4-5 7-6" fill="none" stroke="#4F8A67" stroke-width="2" stroke-linecap="round"/>
    `,
  },
  {
    id: "rice-boiled-pork",
    name: "ข้าวต้มหมูสับ",
    category: "rice",
    keywords: ["ข้าวต้มหมูสับ", "ข้าวต้ม", "ข้าวต้มหมู", "boiled rice", "rice porridge", "rice soup"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="60" cy="86" rx="33" ry="4.5" fill="#E7D2B8"/>
      <path d="M18 46h84c-2 22-18 38-42 38S20 68 18 46Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M25 61c10 9 23 14 35 14s25-5 35-14" fill="none" stroke="#B9DAEE" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="60" cy="46" rx="42" ry="10" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8"/>
      <ellipse cx="60" cy="46" rx="36" ry="7.2" fill="#F7EFD9" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="35" cy="47" rx="4" ry="2.1" transform="rotate(18 35 47)" fill="#FFFCF3" stroke="#D9C6A2" stroke-width="1.4"/>
      <ellipse cx="80" cy="43" rx="4" ry="2.1" transform="rotate(-20 80 43)" fill="#FFFCF3" stroke="#D9C6A2" stroke-width="1.4"/>
      <ellipse cx="86" cy="48" rx="4" ry="2.1" transform="rotate(-12 86 48)" fill="#FFFCF3" stroke="#D9C6A2" stroke-width="1.4"/>
      <path d="M47 44c1-4 5-5 8-3 3-2 7 0 7 4 0 4-4 6-8 5-4 1-8-2-7-6Z" fill="#F3C6B1" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M63 44c2-3 5-4 8-2 3 0 5 3 4 5-2 3-6 4-10 2-3-1-3-3-2-5Z" fill="#D98E6C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="73" y="41" width="9" height="4" rx="2" transform="rotate(-16 73 41)" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <rect x="38" y="42" width="9" height="4" rx="2" transform="rotate(14 38 42)" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="45" cy="50" r="2.2" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="62" cy="51.5" r="2.2" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="80" cy="49.5" r="2.1" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <path d="M49 34c-4-6 4-9 0-15M72 34c-4-6 4-9 0-15" fill="none" stroke="#211E18" stroke-width="1.6" stroke-linecap="round" opacity=".4"/>
    `,
  },  {
    id: "rice-jok",
    name: "โจ๊กหมูใส่ไข่",
    category: "rice",
    keywords: ["โจ๊กหมูใส่ไข่", "โจ๊กหมู", "โจ๊ก", "โจ๊กไข่", "โจ๊กหมูไข่", "congee", "jok"],
    bg: "#F4E4E6",
    svg: `
      <ellipse cx="60" cy="86" rx="33" ry="4.5" fill="#E5CBD2"/>
      <path d="M16 50h88c-2 20-18 34-44 34S18 70 16 50Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M24 65c10 9 23 14 36 14s26-5 36-14" fill="none" stroke="#F3B6C2" stroke-width="2.8" stroke-linecap="round"/>
      <ellipse cx="60" cy="50" rx="44" ry="10" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8"/>
      <ellipse cx="60" cy="50" rx="38" ry="7.5" fill="#F7EFE0" stroke="#211E18" stroke-width="1.4"/>
      <path d="M29 52c7-4 14-4 21 0s14 4 21 0 11-3 15 0" fill="none" stroke="#FFFCF3" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M43 49c-1-5 4-8 10-6 3-4 9-4 13-1 4-2 9 0 10 4 1 4-3 7-8 6-6 2-16 2-25-3Z" fill="#FFFDF6" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="60" cy="49" r="5.2" fill="#F2B84B" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="58.5" cy="47.5" r="1.6" fill="#FFE7A8"/>
      <circle cx="34" cy="49" r="4.2" fill="#D98E6C" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="84" cy="50" r="4.4" fill="#D98E6C" stroke="#211E18" stroke-width="1.6"/>
      <rect x="47" y="41" width="9" height="3.6" rx="1.8" transform="rotate(-12 47 41)" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <rect x="72" y="40.5" width="9" height="3.6" rx="1.8" transform="rotate(10 72 40.5)" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="40" cy="54" r="2.2" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="72" cy="55" r="2.2" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="80" cy="54" r="2.2" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <path d="M48 36c-4-6 4-9 0-15M72 36c-4-6 4-9 0-15" fill="none" stroke="#211E18" stroke-width="1.6" stroke-linecap="round" opacity=".4"/>
    `,
  },
  {
    id: "rice-biryani",
    name: "ข้าวหมกไก่",
    category: "rice",
    keywords: ["ข้าวหมกไก่", "ข้าวหมก", "ข้าวหมกไก่ราดแกง", "khao mok gai", "biryani", "chicken biryani", "biryani rice"],
    bg: "#E7EFDD",
    svg: `
      <ellipse cx="58" cy="68" rx="42" ry="20" fill="#FFF9EE" stroke="#211E18" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="58" cy="66" rx="34" ry="14" fill="#F1EADB" stroke="#211E18" stroke-width="1.4"/>
      <path d="M27 64c3-13 15-23 31-23 14 0 25 9 29 22-14 7-45 8-60 1Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M38 56c4-2 8-2 12 0M48 63c5-2 11-2 16 0M33 62c3-1 6-1 9 0" fill="none" stroke="#D9B55B" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M51 48c-2-8 4-14 13-14 8 0 14 5 15 11-1 7-8 11-16 11-7 0-11-3-12-8Z" fill="#D98E52" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M57 41c4-3 10-3 14-1" fill="none" stroke="#F3C6B1" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M79 45l10 5" fill="none" stroke="#211E18" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M79 45l10 5" fill="none" stroke="#FFFCF3" stroke-width="3.8" stroke-linecap="round"/>
      <circle cx="91" cy="49" r="2.4" fill="#FFFCF3" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="90" cy="52.5" r="2.4" fill="#FFFCF3" stroke="#211E18" stroke-width="1.4"/>
      <path d="M32 45c5-3 8 2 13-2M35 51c5-2 9 1 13-2" fill="none" stroke="#A9662F" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="29" cy="65" r="6" fill="#C6E3D1" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="29" cy="65" r="2.6" fill="#EAF3E1" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="40" cy="72" r="4.8" fill="#C6E3D1" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="40" cy="72" r="2" fill="#EAF3E1" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="86" cy="73" rx="10.5" ry="4.8" fill="#F2B84B" stroke="#211E18" stroke-width="1.6"/>
      <path d="M80 73c3-2 6-2 9 0s5 1 8-1" fill="none" stroke="#D97958" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },  {
    id: "rice-omurice",
    name: "ข้าวห่อไข่",
    category: "rice",
    keywords: ["ข้าวห่อไข่", "โอโมริไซส์", "ข้าวห่อไข่ราดซอสมะเขือเทศ", "omurice", "omelet rice", "omu rice"],
    bg: "#F8E4D4",
    svg: `
      <ellipse cx="60" cy="62" rx="44" ry="25" fill="#FFF9EE" stroke="#211E18" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="60" cy="62" rx="35" ry="18" fill="#FFFDF6" stroke="#211E18" stroke-width="1.4"/>
      <path d="M31 61c0-15 12-27 29-27 15 0 27 10 29 24 1 12-11 20-29 20-18 0-29-6-29-17Z" fill="#F2D88C" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M36 64c13 8 37 8 51 0" fill="none" stroke="#D9B55B" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M43 44c5-4 12-5 18-4" fill="none" stroke="#FFF3D0" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M40 54c6-7 12 5 19-1s11 5 19-3" fill="none" stroke="#D97958" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="80" cy="64" r="2" fill="#D97958"/>
      <circle cx="72" cy="69" r="1.8" fill="#D97958"/>
      <circle cx="86" cy="45" r="4" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="91" cy="54" r="3.5" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="80" cy="38" r="3.5" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
    `,
  },
  {
    id: "rice-green-curry",
    name: "ข้าวแกงเขียวหวาน",
    category: "rice",
    keywords: ["ข้าวแกงเขียวหวาน", "ข้าวราดแกงเขียวหวาน", "แกงเขียวหวานราดข้าว", "green curry rice", "green curry", "kaeng khiao wan"],
    bg: "#E5EFE2",
    svg: `
      <ellipse cx="60" cy="68" rx="44" ry="20" fill="#FFF9EE" stroke="#211E18" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="60" cy="66" rx="35" ry="14" fill="#FFFDF6" stroke="#211E18" stroke-width="1.4"/>
      <path d="M25 62c1-12 9-20 20-20 10 0 18 7 20 19-9 6-30 7-40 1Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M31 54c3-2 6-2 9 0M30 60c4-2 8-2 12 0M40 48c3-2 6-2 9 0" fill="none" stroke="#D9C6A2" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="70" cy="62" rx="24" ry="11.5" fill="#A9C98F" stroke="#211E18" stroke-width="1.8"/>
      <path d="M52 64c6-4 11-4 17 0s12 3 18-2" fill="none" stroke="#6F9A66" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M52 58c0-4 4-7 9-6 4-2 8 0 8 4 0 4-4 6-9 6-4 0-8-1-8-4Z" fill="#F3C6B1" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M62 66c1-3 5-4 8-3 4 0 6 2 5 5-2 3-6 4-10 2-3-1-4-2-3-4Z" fill="#F3C6B1" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="82" cy="57.5" r="4.5" fill="#DCEBCB" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="88" cy="64" r="3.5" fill="#DCEBCB" stroke="#211E18" stroke-width="1.4"/>
      <path d="M64 50c2-6 8-9 14-8-1 6-6 9-14 8Z" fill="#6F9A66" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M82 52c1-5 5-7 10-7 0 5-4 8-10 7Z" fill="#6F9A66" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="54" cy="69" rx="3.8" ry="1.8" transform="rotate(-20 54 69)" fill="#D97958" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="78" cy="68" rx="3.8" ry="1.8" transform="rotate(20 78 68)" fill="#D97958" stroke="#211E18" stroke-width="1.4"/>
      <path d="M50 39c-4-6 4-9 0-16M72 38c-4-6 4-9 0-16" fill="none" stroke="#211E18" stroke-width="1.6" stroke-linecap="round" opacity=".4"/>
    `,
  },  {
    id: "rice-sushi",
    name: "ข้าวปั้นซูชิ",
    category: "rice",
    keywords: ["ข้าวปั้นซูชิ", "ซูชิ", "ข้าวปั้นหน้าปลาแซลมอน", "nigiri", "sushi", "sushi rice"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="85" rx="43" ry="4" fill="#C9DEEA"/>
      <rect x="16" y="67" width="88" height="15" rx="6" fill="#D9B58A" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M22 76c7-2 12-2 18 0M80 76c7-2 12-2 18 0" fill="none" stroke="#A97C4F" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M22 63c0-8 7-14 18-14s18 6 18 14c0 4-6 7-18 7s-18-3-18-7Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M23 60c4-10 15-17 29-14 6 1 9 6 7 11-2 5-9 8-19 8-8 0-15-2-17-5Z" fill="#F1AE96" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M30 57c5-2 10-3 15-2M38 51c5-2 10-2 15 0M31 62c5-1 10-2 15-1" fill="none" stroke="#FFF3E8" stroke-width="2" stroke-linecap="round"/>
      <path d="M61 65c0-8 7-14 18-14s18 6 18 14c0 4-6 7-18 7s-18-3-18-7Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M61 60c1-9 9-15 20-14 6 1 10 5 12 9-5 6-15 10-32 5Z" fill="#F3C6B1" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M67 52c1 4 0 8-2 10M75 49c1 5 0 8-2 11M83 50c1 4 0 7-2 9" fill="none" stroke="#D97958" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M90 47c4-4 9-4 11 0 0 5-5 8-12 7Z" fill="#F2B09A" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="60" cy="75.5" r="4" fill="#9DBF7E" stroke="#211E18" stroke-width="1.4"/>
    `,
  },
  {
    id: "rice-teriyaki",
    name: "ข้าวหน้าหมูเทริยากิ",
    category: "rice",
    keywords: ["ข้าวหน้าหมูเทริยากิ", "ข้าวเทริยากิ", "ข้าวหน้าหมู", "เทริยากิด้ง", "teriyaki rice", "teriyaki pork rice", "donburi"],
    bg: "#EFE6D6",
    svg: `
      <ellipse cx="60" cy="87" rx="33" ry="4.5" fill="#E0D1B9"/>
      <path d="M18 53h84c-3 20-18 32-42 32S21 73 18 53Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M25 64c10 8 22 12 35 12s25-4 35-12" fill="none" stroke="#B9DAEE" stroke-width="2.8" stroke-linecap="round"/>
      <ellipse cx="60" cy="53" rx="42" ry="11" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8"/>
      <path d="M27 52c0-11 10-20 23-18 6-7 18-7 25-1 10-3 20 4 20 15 0 8-11 11-34 11-20 0-34-1-34-7Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M32 51c3-2 6-2 9 0M80 52c3-2 6-2 9 0M50 57c4-2 8-2 12 0" fill="none" stroke="#D9C6A2" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="29" y="38" width="32" height="11" rx="5.5" transform="rotate(18 45 43.5)" fill="#A9663F" stroke="#211E18" stroke-width="1.8"/>
      <rect x="59" y="38" width="32" height="11" rx="5.5" transform="rotate(-18 75 43.5)" fill="#9E5D37" stroke="#211E18" stroke-width="1.8"/>
      <rect x="43" y="39" width="34" height="12" rx="6" transform="rotate(-3 60 45)" fill="#B87346" stroke="#211E18" stroke-width="1.8"/>
      <path d="M50 45c6 1 13 1 20 0" fill="none" stroke="#E7B48B" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M50 41l2-0.5M57 41.5l2-0.5M64 42l2-0.5M81 40l2-0.4M39 46l2 0.4" fill="none" stroke="#FFF3D8" stroke-width="2" stroke-linecap="round"/>
      <circle cx="40" cy="50.5" r="2.8" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="82" cy="49" r="2.6" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="67" cy="56" r="2.5" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
    `,
  },
];