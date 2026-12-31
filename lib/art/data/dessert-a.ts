import type { ArtEntry } from "../types";

/**
 * Thai desserts, set A.
 * Style: 120x100 flat hand-drawn illustration, ink outlines, pastel fills.
 */
export const DESSERT_A_ART: ArtEntry[] = [
  {
    id: "dessert-mango-sticky",
    name: "ข้าวเหนียวมะม่วง",
    category: "dessert",
    keywords: ["ข้าวเหนียวมะม่วง", "ข้าวเหนียวมูนมะม่วง", "mango sticky rice", "khao niao mamuang"],
    bg: "#F6E7CF",
    svg: `
      <ellipse cx="60" cy="85" rx="43" ry="7" fill="#E9D2BA"/>
      <ellipse cx="60" cy="73" rx="44" ry="16" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="72" rx="32" ry="10" fill="#FFF9EE"/>
      <path d="M58 63C63 46 76 34 91 35C96 36 96 42 91 47L73 66C67 72 59 69 58 63Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M64 68C72 51 84 40 96 42C101 44 100 50 95 55L78 70C72 75 65 73 64 68Z" fill="#F0CB6A" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M68 72C80 64 90 60 99 62C103 64 101 69 96 72L80 78C74 80 68 77 68 72Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M66 61C73 52 80 46 87 43M75 73C82 69 88 67 94 66" fill="none" stroke="#D9B55B" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M26 66C24 51 36 38 51 38C66 38 76 49 74 63C73 73 64 79 50 79C37 79 27 75 26 66Z" fill="#FFFCF3" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M34 56C36 53 39 53 41 56M44 47C46 44 49 44 51 47M56 52C58 49 61 49 63 52M36 67C38 64 41 64 43 67M48 62C50 59 53 59 55 62M60 67C62 64 65 64 67 67" fill="none" stroke="#D9C7A4" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M33 55C37 45 47 39 57 40C62 41 65 43 67 47C62 45 57 46 53 49C48 47 43 50 40 57C38 60 34 59 33 55Z" fill="#FFFDF6" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="59" cy="61" r="2.4" fill="#FFFDF6" stroke="#211E18" stroke-width="1.4"/>
      <path d="M52 39C56 33 63 31 67 34C65 40 60 43 52 39Z" fill="#7FA570" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
    `,
  },
  {
    id: "dessert-khanom-thuay",
    name: "ขนมถ้วย",
    category: "dessert",
    keywords: ["ขนมถ้วย", "ขนมถ้วยปาล์ม", "khanom thuay", "steamed coconut cakes"],
    bg: "#E7EFDD",
    svg: `
      <ellipse cx="60" cy="87" rx="40" ry="5" fill="#D9D0BC"/>
      <ellipse cx="60" cy="77" rx="43" ry="11" fill="#C6E3D1" stroke="#211E18" stroke-width="1.8"/>
      <path d="M22 77C39 82 81 82 98 77" fill="none" stroke="#4F8A67" stroke-width="1.8" stroke-linecap="round" opacity=".45"/>
      <path d="M43 37C44 49 47 58 53 60C56 61.5 64 61.5 67 60C73 58 76 49 77 37Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="37" rx="17" ry="6.5" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8"/>
      <path d="M48 37C50 33.5 58 33 64 34C70 34.5 72 36.5 70 39C67 42 57 42 52 40C49.5 39.3 47.8 38.5 48 37Z" fill="#C78B58" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M54 35L57 34M63 38L66 39M58 39L60 40" fill="none" stroke="#4F8A67" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M22 54C23 66 26 75 32 77C35 78.5 43 78.5 46 77C52 75 55 66 56 54Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="39" cy="54" rx="17" ry="6.5" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8"/>
      <path d="M27 54C29 50.5 37 50 43 51C49 51.5 51 53.5 49 56C46 59 36 59 31 57C28.5 56.3 26.8 55.5 27 54Z" fill="#C78B58" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M33 52L36 51M42 55L45 56M37 56L39 57" fill="none" stroke="#4F8A67" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M64 54C65 66 68 75 74 77C77 78.5 85 78.5 88 77C94 75 97 66 98 54Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="81" cy="54" rx="17" ry="6.5" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8"/>
      <path d="M69 54C71 50.5 79 50 85 51C91 51.5 93 53.5 91 56C88 59 78 59 73 57C70.5 56.3 68.8 55.5 69 54Z" fill="#C78B58" stroke="#211E18" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M75 52L78 51M84 55L87 56M79 56L81 57" fill="none" stroke="#4F8A67" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },
  {
    id: "dessert-banana-coconut",
    name: "กล้วยบวชชี",
    category: "dessert",
    keywords: ["กล้วยบวชชี", "กล้วยบวชชีมะพร้าวอ่อน", "banana in coconut milk", "kluay buat chi"],
    bg: "#F8E4D4",
    svg: `
      <ellipse cx="60" cy="85" rx="36" ry="6" fill="#E6C8B5"/>
      <path d="M18 48H102C100 70 84 84 60 84S20 70 18 48Z" fill="#B9DAEE" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M28 63C38 69 82 69 92 63" fill="none" stroke="#6F9FBE" stroke-width="2" stroke-linecap="round" opacity=".75"/>
      <ellipse cx="60" cy="48" rx="42" ry="9.5" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8"/>
      <path d="M29 43C29 36 35 32 42 34C48 36 50 42 46 47C41 52 31 50 29 43Z" fill="#F5DF9E" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M49 39C50 31 58 28 65 31C70 34 68 42 62 45C56 47 49 45 49 39Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M71 42C73 35 80 33 86 36C91 39 90 46 85 49C79 52 72 49 71 42Z" fill="#F5DF9E" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M46 52C51 46 62 46 68 51C72 55 68 61 60 62C52 62 44 58 46 52Z" fill="#F2D88C" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M52 54C55 52 59 52 63 54M55 58C57 57 60 57 62 58" fill="none" stroke="#C9A758" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M81 35C83 29 89 27 93 30C91 35 87 38 81 35Z" fill="#7FA570" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M40 27C36 22 44 20 40 15M60 25C56 20 64 18 60 13M80 27C76 22 84 20 80 15" fill="none" stroke="#211E18" stroke-width="1.6" stroke-linecap="round" opacity=".35"/>
    `,
  },
  {
    id: "dessert-bua-loi",
    name: "บัวลอยไข่หวาน",
    category: "dessert",
    keywords: ["บัวลอย", "บัวลอยไข่หวาน", "bua loi", "rice balls in coconut milk"],
    bg: "#F4E4E6",
    svg: `
      <ellipse cx="60" cy="85" rx="36" ry="6" fill="#E4CAD1"/>
      <path d="M18 49H102C100 71 84 84 60 84S20 71 18 49Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M27 64C37 70 83 70 93 64" fill="none" stroke="#F3B6C2" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="60" cy="49" rx="42" ry="10" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="31" cy="46" r="6" fill="#F3B6C2" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="41" cy="54" r="5" fill="#F2D88C" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="28" cy="55" r="4.5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="88" cy="46" r="6" fill="#C6E3D1" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="78" cy="54" r="5" fill="#F3C6B1" stroke="#211E18" stroke-width="1.6"/>
      <circle cx="91" cy="55" r="4.5" fill="#F2D88C" stroke="#211E18" stroke-width="1.6"/>
      <path d="M47 45C47 37 54 33 61 34C68 35 73 40 72 47C71 54 64 58 57 56C51 55 47 51 47 45Z" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="59.5" cy="45" r="6" fill="#F2B84B" stroke="#211E18" stroke-width="1.5"/>
      <path d="M42 27C38 22 46 20 42 15M60 24C56 19 64 17 60 12M78 27C74 22 82 20 78 15" fill="none" stroke="#211E18" stroke-width="1.6" stroke-linecap="round" opacity=".35"/>
    `,
  },
  {
    id: "dessert-lod-chong",
    name: "ลอดช่องน้ำกะทิ",
    category: "dessert",
    keywords: ["ลอดช่อง", "ลอดช่องน้ำกะทิ", "ลอดช่องสิงคโปร์", "lod chong", "lod chong coconut milk"],
    bg: "#E5EFE2",
    svg: `
      <ellipse cx="60" cy="88" rx="27" ry="5" fill="#D6DED4"/>
      <ellipse cx="60" cy="86" rx="19" ry="5" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8"/>
      <path d="M55 70H65L67 84H53Z" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M19 38H101C99 56 88 69 72 73H48C32 69 21 56 19 38Z" fill="#FFF9EE" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="38" rx="41" ry="10" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8"/>
      <path d="M35 42C43 46 52 47 61 45C69 43 76 43 84 47" fill="none" stroke="#C78B58" stroke-width="4" stroke-linecap="round"/>
      <path d="M28 38C31 34 35 35 37 39C39 43 43 43 46 39C49 35 53 35 56 39C59 43 63 43 66 40C69 37 73 37 76 41C79 45 83 45 86 41C88 38 91 38 94 41" fill="none" stroke="#4F8A67" stroke-width="3" stroke-linecap="round"/>
      <path d="M33 45C36 41 40 41 42 45C44 49 48 49 51 45M54 46C57 42 61 42 63 46C65 50 69 50 72 46M75 46C78 42 82 42 84 46C86 50 90 50 93 46" fill="none" stroke="#7FA570" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="44" y="27" width="15" height="12" rx="3" transform="rotate(-10 44 27)" fill="#EAF4F9" stroke="#211E18" stroke-width="1.5"/>
      <rect x="63" y="28" width="14" height="12" rx="3" transform="rotate(12 63 28)" fill="#EAF4F9" stroke="#211E18" stroke-width="1.5"/>
      <path d="M47 30L51 29M66 31L70 32" fill="none" stroke="#FFFDF6" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M88 47C90 42 95 40 99 42C98 47 94 50 88 47Z" fill="#7FA570" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
    `,
  },
  {
    id: "dessert-thapthim-krop",
    name: "ทับทิมกรอบ",
    category: "dessert",
    keywords: ["ทับทิมกรอบ", "ทับทิมกรอบน้ำกะทิ", "thapthim krop", "red rubies"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="86" rx="32" ry="5.5" fill="#CFDDE6"/>
      <path d="M25 36C26 58 30 76 40 82C44 84.5 76 84.5 80 82C90 76 94 58 95 36Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="36" rx="35" ry="9.5" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <path d="M31 48C32 59 35 68 40 74" fill="none" stroke="#B9DAEE" stroke-width="3" stroke-linecap="round" opacity=".85"/>
      <path d="M25 35C27 28 32 22 38 22C41 16 49 15 54 20C59 14 68 15 72 21C80 19 87 24 88 31C92 34 94 39 92 44C81 49 39 49 28 44C24 41 24 38 25 35Z" fill="#EAF4F9" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M32 28C36 24 42 25 43 30C44 35 40 38 35 37C30 36 29 32 32 28Z" fill="#D97958" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M51 23C56 20 62 22 62 28C62 33 57 35 53 33C49 31 48 27 51 23Z" fill="#C95F52" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M70 28C74 24 81 26 82 31C82 36 77 38 72 36C68 34 67 31 70 28Z" fill="#D97958" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M42 41C46 37 53 38 54 43C54 48 50 50 45 49C41 48 40 44 42 41Z" fill="#C95F52" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M63 42C67 38 74 39 75 44C76 49 71 51 66 50C62 49 61 45 63 42Z" fill="#D97958" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M35 29C36 27 38 26 40 26M54 25C55 23 57 23 59 23M73 30C74 28 76 28 77 28M45 42C46 40 48 40 50 40" fill="none" stroke="#FFE0D2" stroke-width="1.6" stroke-linecap="round"/>
    `,
  },
  {
    id: "dessert-chaokuay",
    name: "เฉาก๊วยนมสด",
    category: "dessert",
    keywords: ["เฉาก๊วย", "เฉาก๊วยนมสด", "เฉาก๊วยนม", "grass jelly", "chao kuay"],
    bg: "#EFE6D6",
    svg: `
      <ellipse cx="60" cy="88" rx="25" ry="5" fill="#D8C9B6"/>
      <path d="M36 22H84L79 78C78.6 82 75.5 84.5 71 84.5H49C44.5 84.5 41.4 82 41 78Z" fill="#FFFDF6" stroke="#211E18" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="60" cy="22" rx="24" ry="7" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <path d="M42 34L44 58" fill="none" stroke="#B9DAEE" stroke-width="3" stroke-linecap="round" opacity=".85"/>
      <rect x="43" y="58" width="15" height="14" rx="2.5" transform="rotate(-12 43 58)" fill="#4A4138" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="53" y="40" width="16" height="15" rx="2.5" transform="rotate(8 53 40)" fill="#3B342C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="65" y="59" width="15" height="14" rx="2.5" transform="rotate(12 65 59)" fill="#4A4138" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="52" y="68" width="14" height="13" rx="2.5" transform="rotate(-6 52 68)" fill="#3B342C" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="46" y="16" width="16" height="13" rx="3" transform="rotate(-12 46 16)" fill="#EAF4F9" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="62" y="17" width="15" height="13" rx="3" transform="rotate(14 62 17)" fill="#EAF4F9" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M46 60L53 58M57 42L65 43M68 60L75 62M55 68L61 69" fill="none" stroke="#8A7B6A" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M49 20L55 18M65 21L71 23" fill="none" stroke="#FFFDF6" stroke-width="1.8" stroke-linecap="round"/>
    `,
  },
  {
    id: "dessert-khanom-khrok",
    name: "ขนมครก",
    category: "dessert",
    keywords: ["ขนมครก", "ขนมครกมะพร้าวอ่อน", "khanom khrok", "coconut pancakes"],
    bg: "#F7E5CE",
    svg: `
      <ellipse cx="58" cy="88" rx="37" ry="5.5" fill="#E9D2BA"/>
      <path d="M91 48H100C102.5 48 104 50 104 53S102.5 58 100 58H91Z" fill="#6F9FBE" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="56" cy="58" rx="39" ry="29" fill="#6F9FBE" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="56" cy="54" rx="39" ry="29" fill="#B9DAEE" stroke="#211E18" stroke-width="2"/>
      <path d="M22 51C26 43 35 36 46 32" fill="none" stroke="#FFFDF6" stroke-width="2.2" stroke-linecap="round" opacity=".65"/>
      <circle cx="40" cy="40" r="10.5" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="72" cy="40" r="10.5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="56" cy="54" r="10.5" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="39" cy="67" r="10.5" fill="#C6E3D1" stroke="#211E18" stroke-width="1.8"/>
      <circle cx="73" cy="67" r="10.5" fill="#FFFCF3" stroke="#211E18" stroke-width="1.8"/>
      <path d="M36 39C37 37 39 37 40 39M42 42C43 40 45 40 46 41M52 53C53 51 55 51 56 53M59 56C60 54 62 54 63 55M69 66C70 64 72 64 73 66M76 69C77 67 79 67 80 68" fill="none" stroke="#4F8A67" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="72" cy="40" r="3.2" fill="#FFFDF6" stroke="#211E18" stroke-width="1.4"/>
      <circle cx="39" cy="67" r="3.2" fill="#FFFDF6" stroke="#211E18" stroke-width="1.4"/>
    `,
  },
  {
    id: "dessert-khanom-bueang",
    name: "ขนมเบื้อง",
    category: "dessert",
    keywords: ["ขนมเบื้อง", "ขนมเบื้องฝอยทอง", "khanom bueang", "crispy Thai crepe"],
    bg: "#E1EEF5",
    svg: `
      <ellipse cx="60" cy="85" rx="40" ry="6" fill="#CFDDE5"/>
      <ellipse cx="60" cy="77" rx="42" ry="12" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <ellipse cx="60" cy="76" rx="29" ry="7" fill="#FFF9EE"/>
      <path d="M27 54C28 43 35 37 43 36C51 37 58 43 59 54Z" fill="#F2B84B" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M31 50C35 44 48 43 55 49" fill="none" stroke="#FFFDF6" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M22 54C23 67 32 76 43 76C54 76 63 67 64 54Z" fill="#F2D88C" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M29 59C31 63 35 63 37 60M42 67C45 70 49 70 51 67M53 59C55 62 58 62 60 59" fill="none" stroke="#D9B55B" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M57 58C58 46 65 39 75 39C84 39 91 46 92 58Z" fill="#F2B84B" stroke="#211E18" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M61 54C65 47 74 44 81 47" fill="none" stroke="#FFFDF6" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M82 52C84 53 87 52 89 50M83 56C85 56 87 55 89 54" fill="none" stroke="#D98E52" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M55 57C56 71 64 81 75 81C86 81 94 71 95 57Z" fill="#F0CB6A" stroke="#211E18" stroke-width="2" stroke-linejoin="round"/>
      <path d="M59 60C67 63 83 63 90 60" fill="none" stroke="#D9B55B" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
      <path d="M62 64C64 67 68 67 70 64M74 71C77 74 81 74 83 71M83 62C85 65 88 65 90 62" fill="none" stroke="#D9B55B" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  {
    id: "dessert-khanom-chan",
    name: "ขนมชั้น",
    category: "dessert",
    keywords: ["ขนมชั้น", "ขนมชั้นใบเตย", "khanom chan", "layered pudding"],
    bg: "#F4E4E6",
    svg: `
      <ellipse cx="60" cy="86" rx="39" ry="5.5" fill="#E4CAD1"/>
      <ellipse cx="60" cy="78" rx="43" ry="12.5" fill="#FFFDF6" stroke="#211E18" stroke-width="2"/>
      <rect x="68" y="47" width="30" height="6" fill="#A9D5B4" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="68" y="53" width="30" height="6" fill="#FFFCF3" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="68" y="59" width="30" height="6" fill="#A9D5B4" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="68" y="65" width="30" height="6" fill="#FFFCF3" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M68 47L98 47L94 41L72 41Z" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="32" y="52" width="46" height="6" fill="#A9D5B4" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="32" y="58" width="46" height="6" fill="#FFFCF3" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="32" y="64" width="46" height="6" fill="#A9D5B4" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="32" y="70" width="46" height="6" fill="#FFFCF3" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="32" y="76" width="46" height="6" fill="#A9D5B4" stroke="#211E18" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M32 52L78 52L73 43L37 43Z" fill="#FFFDF6" stroke="#211E18" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M43 47C45 41 52 38 58 40C64 38 71 42 71 47C64 50 51 50 43 47Z" fill="#FFFDF6" stroke="#211E18" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M51 43C54 45 58 45 61 43M61 46C63 47 65 47 67 46" fill="none" stroke="#D9C9A8" stroke-width="1.6" stroke-linecap="round"/>
    `,
  },
];