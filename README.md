# NupCal

เว็บแอปบันทึกอาหารและประเมินโภชนาการภาษาไทยสำหรับคนที่อยากรู้ว่าแต่ละมื้อกินอะไรไปบ้าง — ถ่ายรูปอาหาร ฉลากโภชนาการ หรือพิมพ์ชื่อเมนู แล้วให้ AI ประเมินแคลอรี่และสารอาหารให้ทันที

## Features

- **วิเคราะห์อาหารจากรูปภาพ** — ถ่ายหรือเลือกรูปอาหารได้สูงสุด 8 รูปต่อการวิเคราะห์ 1 ครั้ง และรวมเป็นมื้อเดียวกัน
- **อ่านฉลากโภชนาการ** — ส่งรูปฉลากได้สูงสุด 8 รูป ระบบจะรวมยอดโภชนาการของแต่ละผลิตภัณฑ์ให้
- **พิมพ์ชื่อเมนูหลายรายการ** — เพิ่มได้สูงสุด 12 เมนูต่อมื้อ พร้อมค้นหาเมนูจากคลังภาพวาด SVG กว่า 160 รายการ และ Quick 3 อันดับจากประวัติล่าสุด
- **สรุปโภชนาการ** — แสดงแคลอรี่ โปรตีน คาร์โบไฮเดรต ไขมัน และประวัติย้อนหลัง โดยของว่างจะไม่นับเป็นมื้อหลักแต่ยังรวมแคลอรี่และสารอาหารทั้งหมด
- **ประวัติในเครื่อง** — เก็บข้อมูลใน IndexedDB ของอุปกรณ์ ตั้งค่าเวลาลบอัตโนมัติได้ (ค่าเริ่มต้น 7 วัน)
- **ใช้ได้ทั้งเว็บและ Android** — เว็บ deploy บน Vercel และ Android ใช้ Capacitor WebView ชี้ไปที่เว็บ version production
- **UI ภาษาไทยรองรับมือถือ** — ปรับสเกลตามความกว้างจออัตโนมัติ และมี offline fallback

## Tech Stack

- [Next.js](https://nextjs.org) 16 (App Router), React 19, TypeScript
- [Tailwind CSS](https://tailwindcss.com) 4, `lucide-react`
- [Google Gemini](https://ai.google.dev) ผ่าน `@google/genai`
- [Capacitor](https://capacitorjs.com) 9 สำหรับ Android WebView
- Bun 1.5.0 เป็น package manager และตัวรันสคริปต์

## Requirements

- [Bun](https://bun.sh) 1.5.0 ขึ้นไป
- Google Gemini API key
- Android Studio / Android SDK และ JDK (เฉพาะตอน rebuild APK)

## Installation

```bash
git clone https://github.com/Knuxy92/NupCal.git
cd NupCal
bun install
```

สร้างไฟล์ `.env.local` แล้วใส่ค่าต่อไปนี้:

```env
GEMINI_API_KEY=<YOUR_GEMINI_API_KEY>
GEMINI_MODEL=gemini-3.1-flash-lite
```

## Usage

```bash
bun run dev
```

เปิด [http://localhost:3000](http://localhost:3000)

- `/` — หน้าแรก สรุปแคลอรี่และมื้อวันนี้
- `/capture` — เลือกโหมดถ่ายรูปอาหาร ฉลาก หรือพิมพ์ชื่อเมนู (`?mode=food|label|text`)
- `/history` — ดูและจัดการประวัติการกิน
- `/art` — ดูคลังภาพวาดเมนูทั้งหมด

ตัวอย่างการเรียก API วิเคราะห์จากข้อความ:

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"mode":"text","items":[{"name":"ข้าวมันไก่","amount":"1 จาน"}],"details":"ไม่เอาหนัง"}'
```

API รองรับ `mode` เป็น `food`, `label` และ `text` โดยรูปภาพส่งเป็น data URL ในฟิลด์ `images` (สูงสุด 8 รูป)

## Scripts

| คำสั่ง | ทำอะไร |
|---|---|
| `bun run dev` | เริ่ม dev server ที่ port 3000 |
| `bun run build` | สร้าง production build |
| `bun run start` | เริ่ม production server |
| `bun run lint` | รัน ESLint |
| `bunx tsc --noEmit` | ตรวจสอบ TypeScript |

## Configuration

| Variable | Default | Description |
|---|---|---|
| `GEMINI_API_KEY` | จำเป็นต้องตั้ง | API key ฝั่ง server สำหรับ Gemini |
| `GEMINI_MODEL` | `gemini-3.1-flash-lite` | ชื่อโมเดล Gemini |
| `GEMINI_THINKING_BUDGET` | ไม่ตั้ง | จำกัด thinking budget ของโมเดล (ไม่บังคับ) |
| `NEXT_PUBLIC_APP_NAME` | `NupCal` | ชื่อแอป |
| `NEXT_PUBLIC_IMAGE_MAX_SIZE_MB` | `0.5` | ขนาดรูปสูงสุดหลังบีบอัด (MB) |
| `NEXT_PUBLIC_IMAGE_MAX_DIMENSION` | `800` | ความกว้าง/สูงสูงสุดของรูป (px) |
| `NEXT_PUBLIC_IMAGE_FORMAT` | `image/webp` | ฟอร์แมตรูปหลังบีบอัด |
| `NEXT_PUBLIC_EXPIRY_DAYS` | `7` | จำนวนวันที่เก็บประวัติก่อนลบอัตโนมัติ |

> `NEXT_PUBLIC_AI_API_KEY` ยังเป็น fallback แบบเก่าได้ แต่ไม่แนะนำ — ควรใช้ `GEMINI_API_KEY` ฝั่ง server เท่านั้น

## Deploy

### เว็บ (Vercel)

ตั้งค่า `GEMINI_API_KEY` และ `GEMINI_MODEL` ใน Environment Variables ของโปรเจกต์ Vercel แล้ว deploy:

```bash
vercel --prod
```

เว็บ production: <https://nup-cal.vercel.app>

### Android

แอป Android ใช้ `capacitor.config.ts` ชี้ WebView ไปที่ `https://nup-cal.vercel.app` ดังนั้นการแก้ไข UI ฝั่งเว็บไม่ต้อง rebuild APK — deploy ขึ้น Vercel แล้วแอปจะเห็นเวอร์ชันใหม่อัตโนมัติ

rebuild APK เฉพาะเมื่อเปลี่ยน native config, สิทธิ์, plugin หรือ `public/offline.html`:

```bash
bunx cap sync android
cd android
./gradlew assembleDebug
```

บน Windows ใช้ `.\gradlew.bat assembleDebug` ไฟล์ APK อยู่ที่ `android/app/build/outputs/apk/debug/app-debug.apk`

## Project Structure

```text
app/          หน้าเว็บ (App Router) และ API route /api/analyze
components/   Camera, BottomNav, CalorieResult, MealArt ฯลฯ
lib/          Gemini client, IndexedDB storage, image utils, art catalog
public/       manifest, icons, offline.html
android/      โปรเจกต์ Capacitor Android
```

## Data & Privacy

- ประวัติการกินและรูปที่บันทึกเก็บใน IndexedDB บนอุปกรณ์ของผู้ใช้ ไม่มีระบบบัญชีหรือฐานข้อมูลกลาง
- เมื่อกดวิเคราะห์ ข้อความหรือรูปจะถูกส่งไปที่ `/api/analyze` บน server แล้วจึงส่งต่อให้ Google Gemini เพื่อประเมินโภชนาการ
- ไม่มี secret ฝั่ง client — API key อยู่บน server เท่านั้น

## Troubleshooting

**ขึ้นว่าไม่ได้ตั้งค่า Gemini API key:** ตรวจว่ามี `GEMINI_API_KEY` ใน `.env.local` แล้ว restart dev server

**วิเคราะห์ไม่สำเร็จ / โดน rate limit:** รอสักครู่แล้วลองใหม่ หรือตรวจ quota ของ Gemini API key

**แอป Android ขึ้นหน้า offline:** ตรวจการเชื่อมต่ออินเทอร์เน็ตและเปิด <https://nup-cal.vercel.app> ให้ได้ก่อน

## Contributing

เปิด issue ก่อนสำหรับการเปลี่ยนแปลงใหญ่ และรัน `bun run lint`, `bunx tsc --noEmit`, `bun run build` ก่อนส่ง PR

## License

โปรเจกต์นี้เป็น private project (`"private": true`) ยังไม่มีไฟล์ LICENSE — สงวนลิขสิทธิ์โดยเจ้าของโปรเจกต์