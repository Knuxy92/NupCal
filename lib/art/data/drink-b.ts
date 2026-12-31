import type { ArtEntry } from "../types";

/**
 * Drink illustrations, set B.
 * Style: 120x100 flat hand-drawn illustration, ink outlines, pastel fills.
 */
export const DRINK_B_ART: ArtEntry[] = [
  {
    id: "drink-soy-milk",
    name: "น้ำเต้าหู้",
    category: "drink",
    keywords: ["น้ำเต้าหู้", "เต้าหู้", "soy milk", "soymilk"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="60" cy="86" rx="29" ry="5.5" fill="#E6D2BC"/>
      <path d="M41 22H79L73.5 78C73 82 70.5 84.5 66.5 84.5H53.5C49.5 84.5 47 82 46.5 78Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M44.5 35C52 32.5 68 32.5 75.5 35L70.8 77C70.5 79.5 68.8 81.5 66 81.5H54C51.2 81.5 49.5 79.5 49.2 77Z" fill="#F6E7C6" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="60" cy="35.5" rx="12.5" ry="1.8" fill="#FFFDF6"/>
      <path d="M47.5 39C47.8 48 48.5 57 49.8 65" fill="none" stroke="#FFFDF6" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
      <path d="M68 15L61 37" fill="none" stroke="#211E18" stroke-width="6" stroke-linecap="round"/>
      <path d="M68 15L61 37" fill="none" stroke="#D98E6C" stroke-width="3.6" stroke-linecap="round"/>
      <ellipse cx="25" cy="79" rx="6" ry="4" transform="rotate(-22 25 79)" fill="#F2D88C" stroke="#211E18" stroke-width="1.5"/>
      <ellipse cx="32" cy="83.5" rx="5.4" ry="3.6" transform="rotate(14 32 83.5)" fill="#E8C574" stroke="#211E18" stroke-width="1.5"/>
      <ellipse cx="88" cy="81" rx="6" ry="4" transform="rotate(-28 88 81)" fill="#F2D88C" stroke="#211E18" stroke-width="1.5"/>
      <path d="M22.5 80C24.5 78.2 26.5 77.7 28.5 76.8" fill="none" stroke="#B38A3E" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M85 82C87 80 89 79.5 91 78.5" fill="none" stroke="#B38A3E" stroke-width="1.3" stroke-linecap="round"/>
    `,
  },
  {
    id: "drink-water",
    name: "น้ำเปล่า",
    category: "drink",
    keywords: ["น้ำเปล่า", "น้ำดื่ม", "water", "plain water"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="86.5" rx="28" ry="5" fill="#D9D3C4"/>
      <path d="M41 22H79L73.5 78C73 82 70.5 84.5 66.5 84.5H53.5C49.5 84.5 47 82 46.5 78Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M44.2 33C52 30.5 68 30.5 75.8 33L70.9 77C70.6 79.8 68.8 81.5 66 81.5H54C51.2 81.5 49.4 79.8 49.1 77Z" fill="#B9DAEE" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="60" cy="33.5" rx="14" ry="2.5" fill="#D6ECF7"/>
      <path d="M46.2 37C46.3 48 47.1 58 48.2 68" fill="none" stroke="#FFFDF6" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
      <rect x="48.5" y="40" width="12" height="12" rx="2.5" transform="rotate(-12 54.5 46)" fill="#EAF6FB" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="61.5" y="46" width="11.5" height="11.5" rx="2.5" transform="rotate(13 67.2 51.7)" fill="#F2FAFD" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="52" y="57" width="10" height="10" rx="2.2" transform="rotate(9 57 62)" fill="#E4F3FA" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="68" cy="66" r="2" fill="#FFFDF6" opacity=".85"/>
      <circle cx="62" cy="72" r="1.5" fill="#FFFDF6" opacity=".85"/>
      <path d="M91 24C88 30 84 34 84 38.5C84 42.5 87.1 45.5 91 45.5C94.9 45.5 98 42.5 98 38.5C98 34 94 30 91 24Z" fill="#B9DAEE" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M88 38.5C88 40.5 89.5 42 91.5 42" fill="none" stroke="#FFFDF6" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="101" cy="53" r="2.2" fill="#B9DAEE" stroke="#211E18" stroke-width="1.4"/>
    `,
  },
  {
    id: "drink-cola",
    name: "น้ำโค้ก",
    category: "drink",
    keywords: ["โค้ก", "น้ำโค้ก", "cola", "coke"],
    bg: "#F4E4E6",
    svg: `
      <ellipse cx="60" cy="86.5" rx="33" ry="5.5" fill="#E6CFD0"/>
      <path d="M36 28H84L79.5 77C79 81.5 76 84.5 71.5 84.5H48.5C44 84.5 41 81.5 40.5 77Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M39.5 36C49 33.5 71 33.5 80.5 36L76.7 76.5C76.3 79.5 74 81.5 70.5 81.5H49.5C46 81.5 43.7 79.5 43.3 76.5Z" fill="#563022" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="60" cy="36.5" rx="18" ry="2.6" fill="#7A4A31"/>
      <path d="M77.3 43C77.1 46.5 77 50 76.8 54" fill="none" stroke="#FFFDF6" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>
      <path d="M42.5 59H77.5L76.4 69.5H43.6Z" fill="#D96255" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="46.5" y="38" width="12" height="12" rx="2.2" transform="rotate(-13 52.5 44)" fill="#8C5A3F" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="62" y="40" width="12" height="12" rx="2.2" transform="rotate(13 68 46)" fill="#7C4C34" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="50" cy="53" r="2" fill="#F3C6B1"/>
      <circle cx="72" cy="53" r="1.7" fill="#F3C6B1"/>
      <circle cx="65" cy="73" r="1.8" fill="#F3C6B1"/>
      <circle cx="51" cy="74" r="1.3" fill="#F3C6B1"/>
      <path d="M71 15L64 37" fill="none" stroke="#211E18" stroke-width="6" stroke-linecap="round"/>
      <path d="M71 15L64 37" fill="none" stroke="#D96255" stroke-width="3.6" stroke-linecap="round"/>
    `,
  },
  {
    id: "drink-pepsi",
    name: "น้ำแปปซี",
    category: "drink",
    keywords: ["แปปซี", "เป๊ปซี่", "น้ำแปปซี", "pepsi"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="86.5" rx="29" ry="5.5" fill="#D9D3C7"/>
      <path d="M43 19H77L72.5 79C72 82.5 69.5 84.5 66 84.5H54C50.5 84.5 48 82.5 47.5 79Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M46.3 31C53 28.5 67 28.5 73.7 31L69.8 77.5C69.5 80 67.8 81.5 65.2 81.5H54.8C52.2 81.5 50.5 80 50.2 77.5Z" fill="#46281F" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="60" cy="31.5" rx="13" ry="2.4" fill="#6B4334"/>
      <path d="M48.8 53H71.2L70.2 64.5H49.8Z" fill="#4C82BC" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="60" cy="58.7" r="5.2" fill="#FFFDF6" stroke="#211E18" stroke-width="1.4"/>
      <path d="M56.8 59.2C58 57.3 59.5 57.3 60.8 59.2C62.1 61.1 63.6 61.1 64.8 59.2" fill="none" stroke="#4C82BC" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="49.5" y="33" width="10.5" height="10.5" rx="2" transform="rotate(-12 54.75 38.25)" fill="#8B5A43" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="60.5" y="36.5" width="10.5" height="10.5" rx="2" transform="rotate(14 65.75 41.75)" fill="#7A4B36" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="53" cy="47.5" r="1.8" fill="#F3C6B1"/>
      <circle cx="66.5" cy="49.5" r="1.5" fill="#F3C6B1"/>
      <circle cx="58" cy="72" r="1.7" fill="#F3C6B1"/>
      <circle cx="65" cy="74.5" r="1.3" fill="#F3C6B1"/>
      <path d="M69 15L62 34" fill="none" stroke="#211E18" stroke-width="6" stroke-linecap="round"/>
      <path d="M69 15L62 34" fill="none" stroke="#4C82BC" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M52 69C52.3 73 53.2 76.5 55 79" fill="none" stroke="#FFFDF6" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>
    `,
  },
  {
    id: "drink-green-tea",
    name: "ชาเขียวเย็น",
    category: "drink",
    keywords: ["ชาเขียว", "ชาเขียวเย็น", "green tea", "iced green tea"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="60" cy="86.5" rx="29" ry="5.5" fill="#E3D0B8"/>
      <path d="M43 20H77L74 79C73.7 82.5 71.5 84.5 68 84.5H52C48.5 84.5 46.3 82.5 46 79Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M46.5 34C53 31.5 67 31.5 73.5 34L71 77C70.7 80 68.8 81.5 66 81.5H54C51.2 81.5 49.3 80 49 77Z" fill="#9FC172" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="60" cy="34.5" rx="13.2" ry="2.4" fill="#B7D28A"/>
      <path d="M47 27V34" fill="none" stroke="#C9DDD2" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
      <rect x="49" y="38" width="11" height="11" rx="2.2" transform="rotate(-12 54.5 43.5)" fill="#DCEBCB" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="60" y="42" width="11" height="11" rx="2.2" transform="rotate(14 65.5 47.5)" fill="#D2E5BE" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="52" y="53" width="10" height="10" rx="2.2" transform="rotate(8 57 58)" fill="#DCEBCB" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="68" cy="62" r="1.8" fill="#DCEBCB" opacity=".85"/>
      <path d="M48 54C48.5 60 49.2 65 50.5 70" fill="none" stroke="#FFFDF6" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
      <path d="M81 80C85 74 89 69 93 65" fill="none" stroke="#4F8A67" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M84 71C83 63 88 57 95 55C96 63 92 69 84 71Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M88 75C88 67 92 62 99 60C100 67 96 73 88 75Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M87 69C89 65 91 63 93 61" fill="none" stroke="#4F8A67" stroke-width="1.2" stroke-linecap="round"/>
    `,
  },
  {
    id: "drink-green-milk-tea",
    name: "ชาเขียวนม",
    category: "drink",
    keywords: ["ชาเขียวนม", "ชาเขียวนมเย็น", "green milk tea"],
    bg: "#E5EFE2",
    svg: `
      <ellipse cx="60" cy="86.5" rx="29" ry="5.5" fill="#D6D4C4"/>
      <path d="M38 22H82L77.5 78C77 82 74 84.5 70 84.5H50C46 84.5 43 82 42.5 78Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M42 35C51 32 69 32 78 35L74.3 77C74 80 72 81.5 69 81.5H51C48 81.5 46 80 45.7 77Z" fill="#C4DBA8" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="60" cy="35.5" rx="15.5" ry="2.6" fill="#D8E8C2"/>
      <path d="M48 61C54 55 64 68 72 59" fill="none" stroke="#EEF5E4" stroke-width="3" stroke-linecap="round"/>
      <path d="M51 70C57 65 64 74 70 68" fill="none" stroke="#EEF5E4" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
      <rect x="48" y="38" width="12" height="12" rx="2.4" transform="rotate(-12 54 44)" fill="#F1F7E8" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="61" y="42" width="12" height="12" rx="2.4" transform="rotate(14 67 48)" fill="#EAF4DE" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M68 15L60 37" fill="none" stroke="#211E18" stroke-width="6" stroke-linecap="round"/>
      <path d="M68 15L60 37" fill="none" stroke="#F3B6C2" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M44 28V36" fill="none" stroke="#C9DDD2" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
      <circle cx="51" cy="73" r="2" fill="#E5F0D5" opacity=".9"/>
      <circle cx="70" cy="74" r="1.5" fill="#E5F0D5" opacity=".9"/>
    `,
  },
  {
    id: "drink-boba-milk-tea",
    name: "ชานมไข่มุก",
    category: "drink",
    keywords: ["ชานมไข่มุก", "ชานม", "boba", "bubble milk tea"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="60" cy="86" rx="32" ry="5.5" fill="#E5CDB8"/>
      <path d="M36 27H84L79 78C78.5 82 75.5 84.5 71.5 84.5H48.5C44.5 84.5 41.5 82 41 78Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <rect x="34" y="23" width="52" height="8" rx="4" fill="#FFF9EE" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M39.5 37C48 34.5 72 34.5 80.5 37L76.5 77.5C76.2 80.2 74 82 71 82H49C46 82 43.8 80.2 43.5 77.5Z" fill="#D6AD80" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M47 55C53 48 63 61 73 52" fill="none" stroke="#F1D9B8" stroke-width="3" stroke-linecap="round"/>
      <circle cx="49" cy="78" r="3.8" fill="#2D241E" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="56.5" cy="79.5" r="3.8" fill="#2D241E" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="64" cy="79.5" r="3.8" fill="#2D241E" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="71.5" cy="78" r="3.8" fill="#2D241E" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="52.5" cy="72.5" r="3.5" fill="#2D241E" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="60" cy="73.5" r="3.5" fill="#2D241E" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="67.5" cy="72.5" r="3.5" fill="#2D241E" stroke="#211E18" stroke-width="1.4"/>
      <path d="M45.5 42C44.8 49 44.8 56 45.5 63" fill="none" stroke="#FFF9EE" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
      <path d="M68 16L61 41" fill="none" stroke="#211E18" stroke-width="8" stroke-linecap="round"/>
      <path d="M68 16L61 41" fill="none" stroke="#F3B6C2" stroke-width="5.2" stroke-linecap="round"/>
    `,
  },
  {
    id: "drink-iced-cocoa",
    name: "โกโก้เย็น",
    category: "drink",
    keywords: ["โกโก้", "โกโก้เย็น", "iced cocoa", "cocoa"],
    bg: "#EFE6D6",
    svg: `
      <ellipse cx="60" cy="86.5" rx="30" ry="5" fill="#DDD0BC"/>
      <ellipse cx="60" cy="83.5" rx="20" ry="5.5" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <path d="M37 22H83C82 36 75 50 66 59L65 79H55L54 59C45 50 38 36 37 22Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M41 33C49 30.5 71 30.5 79 33C77.5 43 72 51 64.5 57.5H55.5C48 51 42.5 43 41 33Z" fill="#70402A" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="60" cy="33.5" rx="18" ry="2.4" fill="#8E5A3E"/>
      <path d="M70 15L62 37" fill="none" stroke="#211E18" stroke-width="6" stroke-linecap="round"/>
      <path d="M70 15L62 37" fill="none" stroke="#F2D88C" stroke-width="3.6" stroke-linecap="round"/>
      <rect x="46.5" y="37.5" width="10.5" height="10.5" rx="2" transform="rotate(-14 51.75 42.75)" fill="#A87355" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="62" y="38" width="10.5" height="10.5" rx="2" transform="rotate(14 67.25 43.25)" fill="#966242" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M43.5 27C44.5 32.5 46.5 37.5 49.5 42" fill="none" stroke="#FFFDF6" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>
      <circle cx="55" cy="46" r="1.6" fill="#C99B7F" opacity=".8"/>
      <circle cx="63" cy="52.5" r="1.3" fill="#C99B7F" opacity=".8"/>
      <circle cx="69" cy="53" r="1" fill="#C99B7F" opacity=".8"/>
      <ellipse cx="89" cy="79" rx="6" ry="4" transform="rotate(-24 89 79)" fill="#7A4A2E" stroke="#211E18" stroke-width="1.5"/>
      <path d="M86 80.5C88 78.5 90 78 92.5 77" fill="none" stroke="#D9B55B" stroke-width="1.3" stroke-linecap="round"/>
      <ellipse cx="29" cy="80" rx="5.5" ry="3.8" transform="rotate(22 29 80)" fill="#8A5436" stroke="#211E18" stroke-width="1.5"/>
      <path d="M26 78.5C28 79.8 30.5 80.8 32.5 81" fill="none" stroke="#D9B55B" stroke-width="1.3" stroke-linecap="round"/>
    `,
  },
  {
    id: "drink-orange-juice",
    name: "น้ำส้มคั้น",
    category: "drink",
    keywords: ["น้ำส้ม", "น้ำส้มคั้น", "orange juice"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="86.5" rx="29" ry="5.5" fill="#D8D2C6"/>
      <path d="M42 22H78L74.5 78C74.2 82 71.5 84.5 67.5 84.5H52.5C48.5 84.5 45.8 82 45.5 78Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M45.5 35C52 32.5 68 32.5 74.5 35L71 77.5C70.6 80.5 68.8 82 66 82H54C51.2 82 49.4 80.5 49 77.5Z" fill="#F2A73B" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="60" cy="35.5" rx="14" ry="2.5" fill="#F8BE5E"/>
      <path d="M47.5 39C47.8 47 48.6 55 49.8 62" fill="none" stroke="#FFF8E3" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
      <circle cx="53" cy="68" r="2" fill="#F9C86A"/>
      <circle cx="67" cy="58" r="1.6" fill="#F9C86A"/>
      <circle cx="63" cy="73" r="1.3" fill="#F9C86A"/>
      <path d="M57 36L48 15" fill="none" stroke="#211E18" stroke-width="6" stroke-linecap="round"/>
      <path d="M57 36L48 15" fill="none" stroke="#4F8A67" stroke-width="3.6" stroke-linecap="round"/>
      <circle cx="82" cy="24" r="11" fill="#F2A73B" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="82" cy="24" r="7.4" fill="#F9CB73" stroke="#D98E3F" stroke-width="1.4"/>
      <path d="M82 16.6V31.4M74.6 24H89.4M76.8 18.8L87.2 29.2M87.2 18.8L76.8 29.2" fill="none" stroke="#D98E3F" stroke-width="1.2" stroke-linecap="round"/>
    `,
  },
  {
    id: "drink-lime-juice",
    name: "น้ำมะนาว",
    category: "drink",
    keywords: ["น้ำมะนาว", "มะนาว", "lime juice"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="60" cy="86.5" rx="30" ry="5.5" fill="#E3D0B8"/>
      <path d="M38 23H82L77.5 78C77 82 74 84.5 70 84.5H50C46 84.5 43 82 42.5 78Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M42 36C51 33 69 33 78 36L74.2 77C73.8 80.2 71.8 82 68.8 82H51.2C48.2 82 46.2 80.2 45.8 77Z" fill="#DCE7A2" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="60" cy="36.5" rx="16" ry="2.6" fill="#EAF2C4"/>
      <rect x="48" y="40" width="12" height="12" rx="2.4" transform="rotate(-13 54 46)" fill="#F3F8E4" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="61" y="45" width="11" height="11" rx="2.2" transform="rotate(12 66.5 50.5)" fill="#ECF5D8" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M43.5 40C43.7 48 44.5 56 45.8 63" fill="none" stroke="#FFFDF6" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
      <circle cx="54" cy="68" r="1.8" fill="#EEF5C8" opacity=".9"/>
      <circle cx="66" cy="69" r="1.4" fill="#EEF5C8" opacity=".9"/>
      <circle cx="82" cy="25" r="10.5" fill="#7FA570" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="82" cy="25" r="7.2" fill="#E3EDA9" stroke="#4F8A67" stroke-width="1.4"/>
      <path d="M82 17.8V32.2M74.8 25H89.2M76.9 19.9L87.1 30.1M87.1 19.9L76.9 30.1" fill="none" stroke="#4F8A67" stroke-width="1.2" stroke-linecap="round"/>
      <circle cx="29" cy="74" r="7.5" fill="#7FA570" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="29" cy="74" r="5" fill="#E3EDA9" stroke="#4F8A67" stroke-width="1.2"/>
      <path d="M29 69V79M24 74H34M25.5 70.5L32.5 77.5M32.5 70.5L25.5 77.5" fill="none" stroke="#4F8A67" stroke-width="1.1" stroke-linecap="round"/>
    `,
  },
  {
    id: "drink-watermelon-juice",
    name: "น้ำแตงโม",
    category: "drink",
    keywords: ["น้ำแตงโม", "แตงโม", "watermelon juice"],
    bg: "#E7EFDD",
    svg: `
      <ellipse cx="57" cy="86" rx="27" ry="5" fill="#D5D2C2"/>
      <path d="M39 22H75L70.8 78C70.4 82 68 84.5 64 84.5H50C46 84.5 43.6 82 43.2 78Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M42.3 35C49 32.5 65 32.5 71.7 35L68.2 77C67.8 80.2 66 82 63 82H51C48 82 46.2 80.2 45.8 77Z" fill="#E77580" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="57" cy="35.5" rx="14.5" ry="2.5" fill="#F09AA2"/>
      <path d="M44 39C44.4 47 45.2 55 46.5 62" fill="none" stroke="#FFE8EB" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
      <rect x="46" y="40" width="11" height="11" rx="2.2" transform="rotate(-13 51.5 45.5)" fill="#F9DDE0" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="57.5" y="44" width="10.5" height="10.5" rx="2.2" transform="rotate(12 62.75 49.25)" fill="#F5D0D5" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="53" cy="68" r="2" fill="#F9DDE0" opacity=".85"/>
      <circle cx="63" cy="61" r="1.5" fill="#F9DDE0" opacity=".85"/>
      <path d="M70 38C75 23 86 14 98 15C97 28 88 38 74 42Z" fill="#6E9E65" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M74 36C78 26 86 18 94 17C93 26 86 35 78 37Z" fill="#E77580" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M83.5 27L84.5 24.8M88.5 23L89.3 20.8M86.5 31L87.1 29" fill="none" stroke="#211E18" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },
  {
    id: "drink-pineapple-juice",
    name: "น้ำสับปะรด",
    category: "drink",
    keywords: ["น้ำสับปะรด", "สับปะรด", "pineapple juice"],
    bg: "#F8E4D4",
    svg: `
      <ellipse cx="57" cy="86" rx="28" ry="5" fill="#E6D0BC"/>
      <path d="M39 22H75L70.8 78C70.4 82 68 84.5 64 84.5H50C46 84.5 43.6 82 43.2 78Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M42.3 35C49 32.5 65 32.5 71.7 35L68.2 77C67.8 80.2 66 82 63 82H51C48 82 46.2 80.2 45.8 77Z" fill="#F4C84B" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="57" cy="35.5" rx="14.5" ry="2.5" fill="#F9DA78"/>
      <path d="M44 39C44.4 47 45.2 55 46.5 62" fill="none" stroke="#FFFBE8" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>
      <rect x="46" y="40" width="11" height="11" rx="2.2" transform="rotate(-12 51.5 45.5)" fill="#FDF3CE" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="57.5" y="44" width="10.5" height="10.5" rx="2.2" transform="rotate(12 62.75 49.25)" fill="#FBEEBC" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="52" cy="67" r="2" fill="#F9DA78"/>
      <circle cx="62" cy="62" r="1.6" fill="#F9DA78"/>
      <path d="M73 34C80 25 90 21 99 23C98 33 92 42 83 46C79 42 75 38 73 34Z" fill="#D9A441" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M77.5 34C83 28 90 25 95.5 26.5C94.5 33 89.5 38.5 83.5 41.5C81 39.5 79 37 77.5 34Z" fill="#F9DC72" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M83 35C85 33 87 32 90 31M85 38C87 36 89 35 91 34" fill="none" stroke="#D9A441" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M85.5 27C83 22 83 17 85 13C88.5 17 89.5 22 89.5 27Z" fill="#6E9E65" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M89 27C90.5 21 93.5 17.5 97.5 15C96.5 20.5 94.5 24.5 92 28Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M85 28C81.5 24.5 78.5 22.5 74.5 22C77 26 80.5 28.5 85 30Z" fill="#7FA570" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
    `,
  },
];
