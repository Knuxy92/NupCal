import type { ArtEntry } from "../types";

export const DRINK_A_ART: ArtEntry[] = [
  {
    id: "drink-thai-tea",
    name: "ชาไทย (ชาเย็น)",
    category: "drink",
    keywords: ["ชาไทย", "ชาเย็น", "Thai tea", "thai iced tea"],
    bg: "#F8E4D4",
    svg: `
      <ellipse cx="60" cy="88" rx="28" ry="5" fill="#E9D2BA"/>
      <path d="M42 21h36l-4 58c-.3 4-3.5 6.5-7.5 6.5H53.5c-4 0-7.2-2.5-7.5-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M45 37h30l-3.4 42c-.2 2.2-2.1 3.7-4.4 3.7H52.8c-2.3 0-4.2-1.5-4.4-3.7Z" fill="#D98E52"/>
      <path d="M46 36c5-3 9 2 14 0s9-3 14 0" fill="none" stroke="#FFF9EE" stroke-width="4" stroke-linecap="round"/>
      <path d="M52 51c4 5 10 3 12-1 2-4 7-4 9 0" fill="none" stroke="#FFF9EE" stroke-width="2.8" stroke-linecap="round"/>
      <rect x="50" y="25" width="10" height="10" rx="2.5" transform="rotate(-12 50 25)" fill="#FFF3DF" stroke="#211E18" stroke-width="1.4"/>
      <rect x="62" y="29" width="10" height="10" rx="2.5" transform="rotate(14 62 29)" fill="#FFF3DF" stroke="#211E18" stroke-width="1.4"/>
      <rect x="52" y="61" width="9" height="9" rx="2.5" transform="rotate(10 52 61)" fill="#F7D9B8" stroke="#211E18" stroke-width="1.4"/>
      <path d="M68 13 57 41" fill="none" stroke="#4F8A67" stroke-width="4" stroke-linecap="round"/>
      <path d="M69.2 13.5 60.5 34.5" fill="none" stroke="#A8CDB4" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>
      <path d="M48 27v9" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <circle cx="80" cy="58" r="2.2" fill="#B9DAEE" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="40" cy="45" r="2" fill="#B9DAEE" stroke="#211E18" stroke-width="1.4"/>
    `,
  },
  {
    id: "drink-black-tea-iced",
    name: "ชาดำเย็น",
    category: "drink",
    keywords: ["ชาดำเย็น", "ชาดำ", "iced black tea", "black tea"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="88" rx="29" ry="5" fill="#E9D2BA"/>
      <path d="M41 23h38l-4 56c-.3 4-3.8 6.5-7.8 6.5H52.8c-4 0-7.5-2.5-7.8-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M44 34h32l-3.4 45c-.2 2.2-2.1 3.7-4.4 3.7H51.8c-2.3 0-4.2-1.5-4.4-3.7Z" fill="#C9863F"/>
      <path d="M47 42c5-2 9 2 14 0s9-2 13 0" fill="none" stroke="#E8B36C" stroke-width="2" stroke-linecap="round" opacity=".7"/>
      <rect x="48" y="30" width="11" height="11" rx="2.5" transform="rotate(-10 48 30)" fill="#F3D9B8" stroke="#211E18" stroke-width="1.4"/>
      <rect x="61" y="29" width="11" height="11" rx="2.5" transform="rotate(12 61 29)" fill="#F3D9B8" stroke="#211E18" stroke-width="1.4"/>
      <rect x="54" y="47" width="11" height="11" rx="2.5" transform="rotate(-6 54 47)" fill="#F3D9B8" stroke="#211E18" stroke-width="1.4"/>
      <path d="M69 12 58 38" fill="none" stroke="#6F9FBE" stroke-width="4" stroke-linecap="round"/>
      <path d="M70.5 12.5 61 34" fill="none" stroke="#D3E8F4" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
      <path d="M47 26v11" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <path d="M52 64c3 3 7 3 10 0M54 72c3 2 6 2 8 0" fill="none" stroke="#A8672F" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
      <circle cx="83" cy="64" r="2.2" fill="#B9DAEE" stroke="#211E18" stroke-width="1.4"/>
    `,
  },
  {
    id: "drink-lemon-tea",
    name: "ชามะนาว",
    category: "drink",
    keywords: ["ชามะนาว", "ชามะนาวหวาน", "lemon tea", "iced lemon tea"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="58" cy="88" rx="28" ry="5" fill="#E9D2BA"/>
      <path d="M38 22h38l-4 58c-.3 4-3.5 6.5-7.5 6.5H49.5c-4 0-7.2-2.5-7.5-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M41 36h32l-3.4 43c-.2 2.2-2.1 3.7-4.4 3.7H48.8c-2.3 0-4.2-1.5-4.4-3.7Z" fill="#EAB949"/>
      <rect x="44" y="29" width="10" height="10" rx="2.5" transform="rotate(-12 44 29)" fill="#FFF3C4" stroke="#211E18" stroke-width="1.4"/>
      <rect x="57" y="27" width="10" height="10" rx="2.5" transform="rotate(10 57 27)" fill="#FFF3C4" stroke="#211E18" stroke-width="1.4"/>
      <rect x="49" y="45" width="10" height="10" rx="2.5" transform="rotate(-5 49 45)" fill="#FFF3C4" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="60" cy="62" r="9" fill="#F2D88C" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="60" cy="62" r="5.5" fill="#FFF3B0"/>
      <path d="M60 56.5v11M54.5 62h11M56 58l8 8M64 58l-8 8" fill="none" stroke="#D9A93F" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M75 12 65 37" fill="none" stroke="#4F8A67" stroke-width="4" stroke-linecap="round"/>
      <circle cx="84" cy="26" r="10" fill="#F2D88C" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="84" cy="26" r="6.5" fill="#FFF6C8"/>
      <path d="M84 19.5v13M77.5 26h13M79.4 21.4l9.2 9.2M88.6 21.4l-9.2 9.2" fill="none" stroke="#D9A93F" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M43 25v9" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
    `,
  },
  {
    id: "drink-oliang",
    name: "โอเลี้ยง",
    category: "drink",
    keywords: ["โอเลี้ยง", "กาแฟโบราณ", "oliang", "traditional iced coffee"],
    bg: "#EFE6D6",
    svg: `
      <ellipse cx="60" cy="88" rx="28" ry="5" fill="#E9D2BA"/>
      <path d="M42 20h36l-4 59c-.3 4-3.5 6.5-7.5 6.5H53.5c-4 0-7.2-2.5-7.5-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M45 32h30l-3.4 47c-.2 2.2-2.1 3.7-4.4 3.7H52.8c-2.3 0-4.2-1.5-4.4-3.7Z" fill="#5E3B26"/>
      <path d="M47 39c4-2 8 1 12 0s8-2 12 0" fill="none" stroke="#8A5C3D" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      <rect x="48" y="26" width="11" height="11" rx="2.5" transform="rotate(-11 48 26)" fill="#B9906C" stroke="#211E18" stroke-width="1.4"/>
      <rect x="61" y="28" width="11" height="11" rx="2.5" transform="rotate(13 61 28)" fill="#B9906C" stroke="#211E18" stroke-width="1.4"/>
      <rect x="53" y="45" width="11" height="11" rx="2.5" transform="rotate(-4 53 45)" fill="#B9906C" stroke="#211E18" stroke-width="1.4"/>
      <path d="M69 12 58 40" fill="none" stroke="#D97958" stroke-width="4" stroke-linecap="round"/>
      <path d="M70.5 12.5 61 35" fill="none" stroke="#F3C6B1" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>
      <path d="M48 24v10" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <ellipse cx="28" cy="77" rx="8" ry="5.5" transform="rotate(-24 28 77)" fill="#8A5A3C" stroke="#211E18" stroke-width="1.6"/>
      <path d="M24 75c3 1 5 2 8 5" fill="none" stroke="#4D2E1C" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="37" cy="84" rx="6.5" ry="4.5" transform="rotate(18 37 84)" fill="#8A5A3C" stroke="#211E18" stroke-width="1.6"/>
      <path d="M34 84c2 0 4 0 6-1" fill="none" stroke="#4D2E1C" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="82" cy="57" r="2.2" fill="#B9DAEE" stroke="#211E18" stroke-width="1.4"/>
    `,
  },
  {
    id: "drink-pink-milk",
    name: "นมเย็น (นมชมพู)",
    category: "drink",
    keywords: ["นมเย็น", "นมชมพู", "pink milk", "nom yen"],
    bg: "#F4E4E6",
    svg: `
      <ellipse cx="60" cy="88" rx="27" ry="5" fill="#E9D2BA"/>
      <path d="M43 21h34l-4 58c-.3 4-3.5 6.5-7.5 6.5H54.5c-4 0-7.2-2.5-7.5-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M46 35h28l-3.2 44c-.2 2.2-2.1 3.7-4.4 3.7H53.6c-2.3 0-4.2-1.5-4.4-3.7Z" fill="#F0A6B8"/>
      <path d="M46 35c4 3 8-2 14 0s8 3 14 0v-5c-4 3-8-2-14 0s-8 3-14 0Z" fill="#F8D4DC"/>
      <path d="M53 55c3 5 9 5 12 0 2-4 5-4 7 0" fill="none" stroke="#FFF9EE" stroke-width="3" stroke-linecap="round"/>
      <rect x="49" y="28" width="10" height="10" rx="2.5" transform="rotate(-10 49 28)" fill="#FFF1F4" stroke="#211E18" stroke-width="1.4"/>
      <rect x="62" y="27" width="10" height="10" rx="2.5" transform="rotate(12 62 27)" fill="#FFF1F4" stroke="#211E18" stroke-width="1.4"/>
      <rect x="54" y="64" width="10" height="10" rx="2.5" transform="rotate(8 54 64)" fill="#F9C6D2" stroke="#211E18" stroke-width="1.4"/>
      <path d="M67 13 57 39" fill="none" stroke="#4F8A67" stroke-width="4" stroke-linecap="round"/>
      <path d="M68.5 13.5 60.5 34" fill="none" stroke="#A8CDB4" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
      <path d="M49 25v9" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <path d="M77 26c3-4 7-4 9 0-2 4-6 4-9 0Z" fill="#C6E3D1" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "drink-chrysanthemum",
    name: "น้ำเก๊กฮวย",
    category: "drink",
    keywords: ["น้ำเก๊กฮวย", "เก๊กฮวย", "เก๊กฮวยเย็น", "chrysanthemum tea"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="54" cy="88" rx="27" ry="5" fill="#E9D2BA"/>
      <path d="M36 22h36l-4 58c-.3 4-3.5 6.5-7.5 6.5H47.5c-4 0-7.2-2.5-7.5-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M39 34h30l-3.4 45c-.2 2.2-2.1 3.7-4.4 3.7H46.8c-2.3 0-4.2-1.5-4.4-3.7Z" fill="#EBC15F"/>
      <path d="M43 41c4-2 8 1 12 0s8-2 10 0" fill="none" stroke="#F7DF9C" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      <rect x="41" y="27" width="10" height="10" rx="2.5" transform="rotate(-12 41 27)" fill="#FBF0CF" stroke="#211E18" stroke-width="1.4"/>
      <rect x="54" y="28" width="10" height="10" rx="2.5" transform="rotate(12 54 28)" fill="#FBF0CF" stroke="#211E18" stroke-width="1.4"/>
      <path d="M47 25v10" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <ellipse cx="86.2" cy="24.5" rx="4.4" ry="2.6" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="84.7" cy="28.2" rx="4.4" ry="2.6" transform="rotate(45 84.7 28.2)" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="81" cy="29.7" rx="4.4" ry="2.6" transform="rotate(90 81 29.7)" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="77.3" cy="28.2" rx="4.4" ry="2.6" transform="rotate(135 77.3 28.2)" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="75.8" cy="24.5" rx="4.4" ry="2.6" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="77.3" cy="20.8" rx="4.4" ry="2.6" transform="rotate(225 77.3 20.8)" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="81" cy="19.3" rx="4.4" ry="2.6" transform="rotate(90 81 19.3)" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <ellipse cx="84.7" cy="20.8" rx="4.4" ry="2.6" transform="rotate(315 84.7 20.8)" fill="#F2D88C" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="81" cy="24.5" r="3.2" fill="#F2B84B" stroke="#211E18" stroke-width="1.4"/>
      <path d="M48 58c2-5 7-6 10-3-2 5-6 6-10 3Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "drink-roselle",
    name: "น้ำกระเจี๊ยบ",
    category: "drink",
    keywords: ["น้ำกระเจี๊ยบ", "กระเจี๊ยบ", "roselle tea", "roselle juice"],
    bg: "#E7EFDD",
    svg: `
      <ellipse cx="58" cy="88" rx="28" ry="5" fill="#E9D2BA"/>
      <path d="M39 22h36l-4 58c-.3 4-3.5 6.5-7.5 6.5H50.5c-4 0-7.2-2.5-7.5-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M42 31h30l-3.4 48c-.2 2.2-2.1 3.7-4.4 3.7H49.8c-2.3 0-4.2-1.5-4.4-3.7Z" fill="#B8434E"/>
      <path d="M45 40c4 2 8-2 12 0s8 2 11 0" fill="none" stroke="#D97982" stroke-width="2" stroke-linecap="round" opacity=".75"/>
      <rect x="44" y="25" width="10" height="10" rx="2.5" transform="rotate(-10 44 25)" fill="#F2C4C9" stroke="#211E18" stroke-width="1.4"/>
      <rect x="57" y="27" width="10" height="10" rx="2.5" transform="rotate(12 57 27)" fill="#F2C4C9" stroke="#211E18" stroke-width="1.4"/>
      <rect x="48" y="49" width="10" height="10" rx="2.5" transform="rotate(7 48 49)" fill="#DE8C95" stroke="#211E18" stroke-width="1.4"/>
      <path d="M45 24v10" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <circle cx="60" cy="71" r="2.2" fill="#F3B6C2" opacity=".75"/>
      <circle cx="67" cy="63" r="1.8" fill="#F3B6C2" opacity=".75"/>
      <circle cx="53" cy="65" r="1.6" fill="#F3B6C2" opacity=".75"/>
      <path d="M73 30c5-7 13-9 21-7-2 8-10 12-21 7Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M76 30c6-3 11-5 16-6" fill="none" stroke="#4F8A67" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M76 30c-2 7 0 12 4 15 4-5 4-10 1-15Z" fill="#B8434E" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M82 31c5 1 9 5 10 10-6 0-11-3-13-8Z" fill="#C9575C" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "drink-longan",
    name: "น้ำลำไย",
    category: "drink",
    keywords: ["น้ำลำไย", "ลำไย", "longan juice", "longan drink"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="62" cy="88" rx="29" ry="5" fill="#E9D2BA"/>
      <path d="M42 22h36l-4 58c-.3 4-3.5 6.5-7.5 6.5H53.5c-4 0-7.2-2.5-7.5-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M45 35h30l-3.4 44c-.2 2.2-2.1 3.7-4.4 3.7H52.8c-2.3 0-4.2-1.5-4.4-3.7Z" fill="#F3D98E"/>
      <rect x="48" y="27" width="10" height="10" rx="2.5" transform="rotate(-12 48 27)" fill="#FBF0CF" stroke="#211E18" stroke-width="1.4"/>
      <rect x="62" y="29" width="10" height="10" rx="2.5" transform="rotate(12 62 29)" fill="#FBF0CF" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="54" cy="53" r="7.5" fill="#FFF9EE" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="55" cy="54" r="3" fill="#7A4A2E"/>
      <circle cx="63" cy="67" r="7" fill="#FFF9EE" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="64" cy="68" r="2.8" fill="#7A4A2E"/>
      <path d="M69 12 58 38" fill="none" stroke="#D98E6C" stroke-width="4" stroke-linecap="round"/>
      <path d="M70.5 12.5 61 34" fill="none" stroke="#F3C6B1" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>
      <path d="M48 25v10" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <circle cx="27" cy="76" r="9.5" fill="#C48F5E" stroke="#211E18" stroke-width="1.8"/>
      <path d="M27 66.5c0-4 2-6 5-7" fill="none" stroke="#6B4A2B" stroke-width="2" stroke-linecap="round"/>
      <path d="M22 73c2-3 5-4 8-3" fill="none" stroke="#E3B98C" stroke-width="2" stroke-linecap="round"/>
      <path d="M35 70c4-5 10-6 13-3-3 5-8 7-13 3Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "drink-coconut-water",
    name: "น้ำมะพร้าวสด",
    category: "drink",
    keywords: ["น้ำมะพร้าว", "น้ำมะพร้าวสด", "coconut water", "coconut"],
    bg: "#E5EFE2",
    svg: `
      <ellipse cx="58" cy="88" rx="38" ry="5.5" fill="#E9D2BA"/>
      <path d="M30 42c0-9 12-14 28-14s28 5 28 14l-3 28c-1 8-10 14-24 14s-23-6-24-14Z" fill="#C6E3D1" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M43 49c-2 11-2 21 0 30M73 49c2 11 2 21 0 30" fill="none" stroke="#4F8A67" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="58" cy="38" rx="28" ry="10.5" fill="#FFFCF3" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="58" cy="38.5" rx="19" ry="6" fill="#F5E3B3" stroke="#211E18" stroke-width="1.4"/>
      <path d="M45 38c3-2 8-2 11 0" fill="none" stroke="#FFF9EE" stroke-width="2" stroke-linecap="round" opacity=".9"/>
      <path d="M70 13 62 40" fill="none" stroke="#D97958" stroke-width="4" stroke-linecap="round"/>
      <path d="M71.3 13.5 64.3 36" fill="none" stroke="#F3C6B1" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>
      <rect x="20" y="72" width="16" height="10" rx="4" transform="rotate(-12 28 77)" fill="#FFFCF3" stroke="#211E18" stroke-width="1.6"/>
      <rect x="21" y="73" width="14" height="2.4" rx="1.2" transform="rotate(-12 28 77)" fill="#7FA570"/>
      <rect x="80" y="73" width="17" height="10" rx="4" transform="rotate(13 88.5 78)" fill="#FFFCF3" stroke="#211E18" stroke-width="1.6"/>
      <rect x="81" y="74" width="15" height="2.4" rx="1.2" transform="rotate(13 88.5 78)" fill="#7FA570"/>
    `,
  },
  {
    id: "drink-red-soda",
    name: "น้ำแดงมะนาวโซดา",
    category: "drink",
    keywords: ["น้ำแดงมะนาวโซดา", "น้ำแดงโซดา", "red soda", "nam daeng"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="88" rx="28" ry="5" fill="#E9D2BA"/>
      <path d="M42 21h36l-4 58c-.3 4-3.5 6.5-7.5 6.5H53.5c-4 0-7.2-2.5-7.5-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M45 34h30l-3.4 45c-.2 2.2-2.1 3.7-4.4 3.7H52.8c-2.3 0-4.2-1.5-4.4-3.7Z" fill="#DE5B4F"/>
      <rect x="48" y="26" width="10" height="10" rx="2.5" transform="rotate(-12 48 26)" fill="#F8C9C2" stroke="#211E18" stroke-width="1.4"/>
      <rect x="62" y="28" width="10" height="10" rx="2.5" transform="rotate(12 62 28)" fill="#F8C9C2" stroke="#211E18" stroke-width="1.4"/>
      <rect x="52" y="45" width="10" height="10" rx="2.5" transform="rotate(8 52 45)" fill="#F1A79D" stroke="#211E18" stroke-width="1.4"/>
      <path d="M69 12 58 38" fill="none" stroke="#6F9FBE" stroke-width="4" stroke-linecap="round"/>
      <path d="M70.5 12.5 61 34" fill="none" stroke="#D3E8F4" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
      <circle cx="57" cy="66" r="2.4" fill="#FFE9E3" opacity=".9"/>
      <circle cx="64" cy="59" r="1.8" fill="#FFE9E3" opacity=".9"/>
      <circle cx="59" cy="75" r="1.6" fill="#FFE9E3" opacity=".9"/>
      <circle cx="66" cy="71" r="1.4" fill="#FFE9E3" opacity=".9"/>
      <path d="M47 24v10" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <circle cx="84" cy="27" r="10" fill="#C6E3D1" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="84" cy="27" r="6.5" fill="#EAF4DC"/>
      <path d="M84 20.5v13M77.5 27h13M79.4 22.4l9.2 9.2M88.6 22.4l-9.2 9.2" fill="none" stroke="#4F8A67" stroke-width="1.4" stroke-linecap="round"/>
    `,
  },
  {
    id: "drink-sugarcane",
    name: "น้ำอ้อยสด",
    category: "drink",
    keywords: ["น้ำอ้อย", "น้ำอ้อยสด", "sugarcane juice", "sugarcane drink"],
    bg: "#E7EFDD",
    svg: `
      <ellipse cx="56" cy="88" rx="27" ry="5" fill="#E9D2BA"/>
      <path d="M38 22h36l-4 58c-.3 4-3.5 6.5-7.5 6.5H49.5c-4 0-7.2-2.5-7.5-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M41 35h30l-3.4 44c-.2 2.2-2.1 3.7-4.4 3.7H48.8c-2.3 0-4.2-1.5-4.4-3.7Z" fill="#DCE7B4"/>
      <path d="M44 42c4-2 8 1 12 0s8-2 11 0" fill="none" stroke="#F2F7DD" stroke-width="2" stroke-linecap="round" opacity=".85"/>
      <rect x="44" y="27" width="10" height="10" rx="2.5" transform="rotate(-12 44 27)" fill="#F6F9E8" stroke="#211E18" stroke-width="1.4"/>
      <rect x="57" y="28" width="10" height="10" rx="2.5" transform="rotate(12 57 28)" fill="#F6F9E8" stroke="#211E18" stroke-width="1.4"/>
      <rect x="48" y="55" width="10" height="10" rx="2.5" transform="rotate(8 48 55)" fill="#EAF1CE" stroke="#211E18" stroke-width="1.4"/>
      <path d="M41 25v10" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <rect x="82" y="18" width="11" height="67" rx="4" transform="rotate(7 87 51)" fill="#C6E3D1" stroke="#211E18" stroke-width="1.8"/>
      <path d="M82 35h11M82 52h11M82 69h11" transform="rotate(7 87 51)" fill="none" stroke="#4F8A67" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M84 26v12" transform="rotate(7 87 51)" fill="none" stroke="#EAF4E2" stroke-width="2" stroke-linecap="round" opacity=".9"/>
      <path d="M91 22c5-8 11-10 12-8-1 6-5 11-12 14Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
  {
    id: "drink-honey-lime",
    name: "น้ำผึ้งมะนาว",
    category: "drink",
    keywords: ["น้ำผึ้งมะนาว", "honey lime", "honey lime juice", "honey limeade"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="56" cy="88" rx="28" ry="5" fill="#E9D2BA"/>
      <path d="M38 22h36l-4 58c-.3 4-3.5 6.5-7.5 6.5H49.5c-4 0-7.2-2.5-7.5-6.5Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M41 34h30l-3.4 45c-.2 2.2-2.1 3.7-4.4 3.7H48.8c-2.3 0-4.2-1.5-4.4-3.7Z" fill="#E8B84E"/>
      <rect x="42" y="26" width="10" height="10" rx="2.5" transform="rotate(-10 42 26)" fill="#FBF0CF" stroke="#211E18" stroke-width="1.4"/>
      <rect x="56" y="28" width="10" height="10" rx="2.5" transform="rotate(12 56 28)" fill="#FBF0CF" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="56" cy="58" r="8.5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="56" cy="58" r="5.5" fill="#EEF6D7"/>
      <path d="M56 52.5v11M50.5 58h11M52 54l8 8M60 54l-8 8" fill="none" stroke="#6F9A58" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M45 25v9" fill="none" stroke="#FFFDF6" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <circle cx="36" cy="27" r="9" fill="#C6E3D1" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="36" cy="27" r="5.8" fill="#EEF6D7"/>
      <path d="M36 21.2v11.6M30.2 27h11.6M32 23l8 8M40 23l-8 8" fill="none" stroke="#6F9A58" stroke-width="1.4" stroke-linecap="round"/>
      <rect x="85.7" y="14" width="4.6" height="35" rx="2.3" transform="rotate(13.6 88 31.5)" fill="#C78B58" stroke="#211E18" stroke-width="1.6"/>
      <ellipse cx="82" cy="54" rx="7.5" ry="6.2" fill="#E4B36A" stroke="#211E18" stroke-width="1.6"/>
      <path d="M76 51c4 1.8 8 1.8 12 0M75 55c4.5 1.8 9.5 1.8 14 0M78 59c2.6 1.2 5.4 1.2 8 0" fill="none" stroke="#8E5E2E" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M82 60c0 4 3 5 2 9-1 3-5 3-6 0-1-4 3-5 4-9Z" fill="#F2B84B" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
];
