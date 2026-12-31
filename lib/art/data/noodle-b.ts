import type { ArtEntry } from "../types";

/**
 * Noodle dishes, set B: Thai-Chinese classics, hot pots, and Japanese/Italian noodle bowls.
 * Style: 120x100 flat hand-drawn illustration, ink outlines, pastel fills.
 */
export const NOODLE_B_ART: ArtEntry[] = [
  {
    id: "noodle-kua-gai",
    name: "ก๋วยเตี๋ยวคั่วไก่",
    category: "noodle",
    keywords: ["ก๋วยเตี๋ยวคั่วไก่", "คั่วไก่", "kua gai", "kua gai noodles"],
    bg: "#F8E4D4",
    svg: `
      <ellipse cx="60" cy="87" rx="38" ry="5.5" fill="#E9D2BA"/>
      <ellipse cx="60" cy="68" rx="45" ry="20" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="66" rx="33" ry="13.5" fill="#F6ECDC"/>
      <path d="M84 59c6-8 15-8 18-1 2 6-4 12-12 12-5 0-9-4-6-11Z" fill="#C6E3D1" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M27 62c0-9 10-16 22-17 11-1 18-6 27-3 8 3 12 9 10 15-2 7-11 11-24 12-12 1-23 2-31-1-3-1-4-3-4-6Z" fill="#EBCB8E" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M36 56c7-5 14-6 21-5M50 48c6 3 13 3 20-1M62 64c7-2 13-5 17-10" fill="none" stroke="#7A4A2E" stroke-width="2.4" stroke-linecap="round" opacity=".65"/>
      <path d="M33 62c8-2 14-1 21 2M57 55c8 2 15 1 22-3" fill="none" stroke="#F7E2B0" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="40" y="40" width="17" height="10" rx="5" transform="rotate(-10 40 40)" fill="#F3C6B1" stroke="#211E18" stroke-width="1.6"/>
      <path d="M44 43c4-1 8-1 11 1" fill="none" stroke="#D98E6C" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="78" cy="50" rx="8" ry="6" transform="rotate(15 78 50)" fill="#F0B596" stroke="#211E18" stroke-width="1.6"/>
      <path d="M84 60c-1-5 3-9 8-9s8 4 7 8c-1 4-5 7-9 6-3-1-5-2-6-5Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="90" cy="56" r="3.2" fill="#F2B84B"/>
      <path d="M40 66c4-5 9-5 13-2-2 5-8 6-13 2Z" fill="#F3B6C2" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M44 62l4 1M46 65l3 1" fill="none" stroke="#D97958" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M33 48c5-4 11-4 15-1M38 44c3-3 7-4 11-3" fill="none" stroke="#4F8A67" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M46 30c-4-5 3-8 0-14M66 28c-4-5 3-8 0-14" fill="none" stroke="#211E18" stroke-width="1.8" stroke-linecap="round" opacity=".4"/>
    `,
  },
  {
    id: "noodle-khanomjeen",
    name: "ขนมจีนน้ำยา",
    category: "noodle",
    keywords: ["ขนมจีน", "ขนมจีนน้ำยา", "ขนมจีนน้ำยากะทิ", "wasser"],
    bg: "#E5EFE2",
    svg: `
      <ellipse cx="60" cy="85" rx="36" ry="4.5" fill="#E9D2BA"/>
      <ellipse cx="60" cy="69" rx="44" ry="18" fill="#F2E4C8" stroke="#211E18" stroke-width="2"/>
      <path d="M22 70c11 5 24 7 38 7s27-2 38-7M28 78c9 4 20 6 32 6s23-2 32-6" fill="none" stroke="#D9B55B" stroke-width="2" stroke-linecap="round"/>
      <path d="M33 76l3 5M45 79l2 5M56 80l1 5M66 80l-1 5M78 79l-2 5M88 76l-3 5" fill="none" stroke="#D9B55B" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
      <ellipse cx="42" cy="61" rx="24" ry="15" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8"/>
      <path d="M25 61c4-8 14-11 24-8 8 2 11 8 7 12-4 4-13 5-20 2-5-2-7-5-5-8M36 54c6-3 13-3 19 1" fill="none" stroke="#D9C9A8" stroke-width="2" stroke-linecap="round"/>
      <path d="M52 64c-2-6 4-12 13-14 9-2 20 0 25 5 4 5 0 10-8 12-9 2-21 2-27-1-2-1-3-1-3-2Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M62 58c5-3 12-3 18 0" fill="none" stroke="#E0A94E" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="66" y="56" width="13" height="7" rx="3.5" transform="rotate(-12 66 56)" fill="#F3C6B1" stroke="#211E18" stroke-width="1.4"/>
      <path d="M26 69c5 2 10 2 15 0" fill="none" stroke="#4F8A67" stroke-width="3" stroke-linecap="round"/>
      <path d="M34 48c4-5 10-6 14-2-4 5-10 6-14 2ZM52 41c5-4 11-4 15 0-4 4-10 5-15 0Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="86" cy="63" r="5.5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="86" cy="63" r="2.4" fill="#A9C48E"/>
      <path d="M82 51c5 1 8 4 8 8" fill="none" stroke="#D97958" stroke-width="3" stroke-linecap="round"/>
    `,
  },
  {
    id: "noodle-khaosoi",
    name: "ข้าวซอยไก่",
    category: "noodle",
    keywords: ["ข้าวซอย", "ข้าวซอยไก่", "khao soi", "khao soi gai"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="60" cy="87" rx="34" ry="5" fill="#E9D2BA"/>
      <path d="M16 50h88c-2 22-19 35-44 35S18 72 16 50Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="50" rx="43" ry="10" fill="#E3A857" stroke="#211E18" stroke-width="1.8"/>
      <path d="M29 50c6-4 12-4 18 0s12 4 18 0 9-3 14-1" fill="none" stroke="#F8E5BC" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M34 55c5-3 10-3 15 0M64 47c5 3 11 3 16 0" fill="none" stroke="#FFF6E2" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="45" cy="46" rx="10" ry="6.5" transform="rotate(-15 45 46)" fill="#D98E52" stroke="#211E18" stroke-width="1.6"/>
      <path d="M53 42l6-2" fill="none" stroke="#FFF6E2" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M56 36c0-6 5-11 12-11s12 5 12 11-5 9-12 9-12-3-12-9Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M60 34c3-4 8-5 11-2 3 3 7 3 10 0M61 39c4 3 10 3 15-1" fill="none" stroke="#D9A94E" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M27 45c3-4 9-5 13-2-3 5-9 6-13 2Z" fill="#A9C48E" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M84 46c2-6 8-9 14-7-1 6-7 10-14 7Z" fill="#C6E3D1" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M85 45c3-4 7-6 11-6" fill="none" stroke="#4F8A67" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M58 29c3-5 9-6 13-3-3 5-9 6-13 3Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M74 21c-3-4 2-6 0-9M88 24c-3-4 2-6 0-9" fill="none" stroke="#211E18" stroke-width="1.8" stroke-linecap="round" opacity=".4"/>
    `,
  },
  {
    id: "noodle-suki",
    name: "สุกี้",
    category: "noodle",
    keywords: ["สุกี้", "สุกี้น้ำ", "สุกี้แห้ง", "suki"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="87" rx="38" ry="4.5" fill="#E9D2BA"/>
      <path d="M16 48h88c-2 23-19 36-44 36S18 71 16 48Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="48" rx="43" ry="10.5" fill="#EBCB8E" stroke="#211E18" stroke-width="1.8"/>
      <path d="M30 50c5-7 11-7 16-1 4-6 11-6 16 0s11 5 15 1" fill="none" stroke="#B9DAEE" stroke-width="4.6" stroke-linecap="round" opacity=".85"/>
      <path d="M30 50c5-7 11-7 16-1 4-6 11-6 16 0s11 5 15 1" fill="none" stroke="#FFFDF6" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M28 43c1-5 5-8 10-7 3 4 1 9-4 10-3 0-5-1-6-3Z" fill="#C6E3D1" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="68" cy="44" r="5" fill="#E89A62" stroke="#211E18" stroke-width="1.4"/>
      <path d="M64 44h8M68 40v8" fill="none" stroke="#F6D4B4" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M44 40c6-4 13-2 16 4-5 3-12 2-16-4Z" fill="#C99A6E" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M48 41l8 2" fill="none" stroke="#7A4A2E" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M82 52c-1-4 2-8 7-8 4 0 7 4 6 8-1 4-4 6-7 6-3 0-5-2-6-6Z" fill="#FFFCF3" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="88" cy="51" r="3" fill="#F2B84B"/>
      <path d="M36 55c4-2 8-2 12 1M58 57c4-2 8-2 12 1" fill="none" stroke="#4F8A67" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M42 34c-4-5 3-8 0-14M62 32c-4-5 3-8 0-14M80 34c-3-4 2-7 0-11" fill="none" stroke="#211E18" stroke-width="1.8" stroke-linecap="round" opacity=".4"/>
      <ellipse cx="89" cy="81" rx="13" ry="6" fill="#FFF9EE" stroke="#211E18" stroke-width="1.8"/>
      <ellipse cx="89" cy="80.5" rx="8.5" ry="3.4" fill="#D97958"/>
      <circle cx="86" cy="80" r="1.2" fill="#F2D88C"/>
    `,
  },
  {
    id: "noodle-hoytod",
    name: "หอยทอด",
    category: "noodle",
    keywords: ["หอยทอด", "หอยทอดกรอบ", "hoy tod", "oyster omelette"],
    bg: "#EFE6D6",
    svg: `
      <ellipse cx="60" cy="86" rx="40" ry="5" fill="#E9D2BA"/>
      <ellipse cx="60" cy="68" rx="44" ry="20" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="66" rx="33" ry="14" fill="#F5EBDC"/>
      <path d="M28 64c-3-10 6-20 19-23 12-3 26-2 34 4 7 5 8 13 3 18-7 6-20 8-33 6-11-1-20-1-23-5Z" fill="#F2D88C" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M33 58c5-6 12-8 19-7M46 44c7-3 15-3 22-1M70 66c6-3 11-7 12-12M36 68c5 2 10 2 15 1" fill="none" stroke="#D9A94E" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="42" cy="57" rx="5" ry="3.8" transform="rotate(-10 42 57)" fill="#D98E52" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="55" cy="51" rx="5" ry="3.8" transform="rotate(8 55 51)" fill="#D98E52" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="70" cy="54" rx="5" ry="3.8" transform="rotate(-6 70 54)" fill="#D98E52" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="64" cy="64" rx="5" ry="3.8" transform="rotate(12 64 64)" fill="#D98E52" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="47" cy="65" rx="5" ry="3.8" transform="rotate(-4 47 65)" fill="#D98E52" stroke="#211E18" stroke-width="1.4"/>
      <path d="M35 61c6-4 12-3 16 1s10 3 14-1 8-5 12-3" fill="none" stroke="#D97958" stroke-width="3" stroke-linecap="round"/>
      <path d="M84 61c4-2 8-2 11 1M86 67c3-2 7-2 10 0" fill="none" stroke="#FFFDF6" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="95" cy="62" r="2" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <path d="M38 48c2-5 7-8 12-8M58 43c3-3 7-4 11-3" fill="none" stroke="#4F8A67" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
  {
    id: "noodle-ramen",
    name: "ราเมง",
    category: "noodle",
    keywords: ["ราเมง", "ราเมน", "ramen", "ラーメン"],
    bg: "#F4E4E6",
    svg: `
      <ellipse cx="60" cy="87" rx="35" ry="5" fill="#E9D2BA"/>
      <path d="M16 46h88c-2 23-19 36-44 36S18 69 16 46Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M21 60c11 6 25 9 39 9s28-3 39-9" fill="none" stroke="#D97958" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="60" cy="46" rx="43" ry="10.5" fill="#DBAE76" stroke="#211E18" stroke-width="1.8"/>
      <path d="M33 49c6-3 12-3 18 0M48 43c6 3 12 3 18 0" fill="none" stroke="#F7E2B0" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="72" y="25" width="13" height="22" rx="2" transform="rotate(10 72 25)" fill="#33402F" stroke="#211E18" stroke-width="1.6"/>
      <rect x="83" y="27" width="11" height="19" rx="2" transform="rotate(18 83 27)" fill="#2E3A2B" stroke="#211E18" stroke-width="1.6"/>
      <ellipse cx="41" cy="44" rx="10" ry="7" transform="rotate(-12 41 44)" fill="#FFFCF3" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="41" cy="44" r="4" fill="#F2B84B"/>
      <ellipse cx="75" cy="51" rx="9" ry="6.5" transform="rotate(14 75 51)" fill="#FFFCF3" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="75" cy="51" r="3.5" fill="#F2B84B"/>
      <ellipse cx="57" cy="51" rx="10.5" ry="5.8" transform="rotate(-8 57 51)" fill="#F3C6B1" stroke="#211E18" stroke-width="1.6"/>
      <path d="M52 52c2-3 6-4 10-2" fill="none" stroke="#D98E6C" stroke-width="2" stroke-linecap="round"/>
      <circle cx="30" cy="50" r="5.5" fill="#FFFDF6" stroke="#211E18" stroke-width="1.4"/>
      <path d="M27 51c1-3 4-4 6-2-1 2-3 3-6 2Z" fill="none" stroke="#F3B6C2" stroke-width="2" stroke-linecap="round"/>
      <path d="M60 41c3-2 6-2 9 0M62 46c2-1 4-1 6 0" fill="none" stroke="#4F8A67" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M36 28c-4-5 3-8 0-13M52 26c-4-5 3-8 0-13" fill="none" stroke="#211E18" stroke-width="1.8" stroke-linecap="round" opacity=".4"/>
    `,
  },
  {
    id: "noodle-udon",
    name: "อุด้ง",
    category: "noodle",
    keywords: ["อุด้ง", "udon", "อุด้งน้ำ", "udon noodles"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="60" cy="87" rx="35" ry="5" fill="#E9D2BA"/>
      <path d="M16 48h88c-2 23-19 35-44 35S18 71 16 48Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M21 61c11 6 25 9 39 9s28-3 39-9" fill="none" stroke="#6F9FBE" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="60" cy="48" rx="43" ry="10.5" fill="#EBCB8E" stroke="#211E18" stroke-width="1.8"/>
      <path d="M30 50c6 5 12 5 18 0s12-5 18 0 10 4 14 1" fill="none" stroke="#211E18" stroke-width="7.4" stroke-linecap="round"/>
      <path d="M30 50c6 5 12 5 18 0s12-5 18 0 10 4 14 1" fill="none" stroke="#FFFCF3" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M34 57c6 4 12 4 18 0s12-4 18 0 8 3 12 1" fill="none" stroke="#211E18" stroke-width="7.4" stroke-linecap="round"/>
      <path d="M34 57c6 4 12 4 18 0s12-4 18 0 8 3 12 1" fill="none" stroke="#FFFCF3" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M62 42c8-7 19-8 27-3 4 3 4 8-1 11-6 4-16 5-24 2-4-2-5-7-2-10Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M88 41c4-4 8-4 11-1-2 5-7 7-11 5Z" fill="#F3C6B1" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M69 40c5-3 11-3 16 0M67 46c6 2 13 2 19-1" fill="none" stroke="#D9A94E" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="38" cy="43" r="3" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="46" cy="45" r="2.6" fill="#7FA570" stroke="#211E18" stroke-width="1.4"/>
      <path d="M28 62c0-6 5-9 10-9s9 3 9 9Z" fill="#F3B6C2" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M36 31c-4-5 3-8 0-13M51 29c-4-5 3-8 0-13" fill="none" stroke="#211E18" stroke-width="1.8" stroke-linecap="round" opacity=".4"/>
    `,
  },
  {
    id: "noodle-pasta",
    name: "สปาเก็ตตี้",
    category: "noodle",
    keywords: ["สปาเก็ตตี้", "พาสต้า", "spaghetti", "pasta"],
    bg: "#E7EFDD",
    svg: `
      <ellipse cx="60" cy="86" rx="38" ry="4.5" fill="#E9D2BA"/>
      <ellipse cx="60" cy="68" rx="44" ry="20" fill="#FFF9EE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="66" rx="32" ry="13.5" fill="#F5EBDC"/>
      <path d="M33 65c-1-8 10-15 26-15 17-1 30 5 31 13 1 8-12 12-29 12-16 1-27-3-28-10Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M38 64c8-5 16-6 25-3M52 54c8 2 16 2 25-1M46 70c10-3 20-3 30 0" fill="none" stroke="#D9B55B" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M44 58c4-6 14-9 24-7 8 2 13 7 11 12-2 4-10 5-18 4-9-1-18-3-17-9Z" fill="#D97958" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M53 56c5-3 11-3 16 0" fill="none" stroke="#F3C6B1" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M64 49c3-6 10-8 15-5-2 6-9 9-15 5Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M60 52c-5-3-8-8-6-13 6 2 9 7 6 13Z" fill="#A9C48E" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="70" y="58" width="9" height="5" rx="2" transform="rotate(-15 70 58)" fill="#FFF6DE" stroke="#211E18" stroke-width="1.4"/>
      <rect x="47" y="64" width="9" height="5" rx="2" transform="rotate(12 47 64)" fill="#FFF6DE" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="88" cy="73" r="4" fill="#D97958" stroke="#211E18" stroke-width="1.4"/>
      <path d="M86 72c1-1 3-2 4-1" fill="none" stroke="#F3C6B1" stroke-width="1.4" stroke-linecap="round"/>
    `,
  },
];
