# NupCal

NupCal เป็นเว็บแอปบันทึกอาหารภาษาไทย ถ่ายรูปอาหาร อ่านฉลากโภชนาการ หรือพิมพ์ชื่อเมนู แล้วให้ปัญญาประดิษฐ์ (AI) ประเมินแคลอรี่และสารอาหารให้ทันที ข้อมูลการกินเก็บไว้ในอุปกรณ์ของผู้ใช้

## ฟีเจอร์

- ถ่ายหรือเลือกรูปอาหารได้สูงสุด 8 รูปต่อการวิเคราะห์ 1 ครั้ง ระบบจะวิเคราะห์ทุกรูปเป็นมื้อเดียวกัน
- ส่งรูปฉลากโภชนาการได้สูงสุด 8 รูป และรวมยอดโภชนาการของแต่ละผลิตภัณฑ์ให้
- พิมพ์ชื่อเมนูได้สูงสุด 12 รายการต่อมื้อ ค้นหาจากคลังภาพวาด SVG กว่า 160 รายการ หรือกดเมนูลัด 3 อันดับจากประวัติล่าสุด
- หน้าแรกสรุปแคลอรี่ โปรตีน คาร์โบไฮเดรต และไขมันของวันนั้น ของว่างไม่นับเป็นมื้อหลักแต่ยังรวมแคลอรี่กับสารอาหารทั้งหมด
- เก็บประวัติการกินไว้ใน IndexedDB บนอุปกรณ์ ตั้งเวลาลบอัตโนมัติได้ ค่าเริ่มต้น 7 วัน
- ใช้ได้ทั้งเว็บและแอป Android โดยแอป Android เป็น Capacitor WebView ที่เปิดเว็บเวอร์ชันใช้งานจริง
- หน้าจอภาษาไทยปรับสเกลตามความกว้างจออัตโนมัติ และมีหน้าออฟไลน์สำรองเมื่อเปิดแอปโดยไม่มีอินเทอร์เน็ต

## เทคโนโลยีที่ใช้

- Next.js 16 แบบ App Router, React 19 และ TypeScript
- Tailwind CSS 4 และ lucide-react
- Google Gemini ผ่าน `@google/genai`
- Capacitor 9 สำหรับ Android WebView
- Bun 1.5.0 ใช้ติดตั้งแพ็กเกจและรันสคริปต์

## สิ่งที่ต้องมี

- Bun 1.5.0 ขึ้นไป
- คีย์ API ของ Google Gemini
- Android Studio, Android SDK และ JDK สำหรับบิลด์ APK ใหม่

## ติดตั้ง

```bash
git clone https://github.com/Knuxy92/NupCal.git
cd NupCal
bun install
```

สร้างไฟล์ `.env.local` แล้วใส่ค่าต่อไปนี้

```env
GEMINI_API_KEY=<YOUR_GEMINI_API_KEY>
GEMINI_MODEL=gemini-helium
GEMINI_FALLBACK_MODEL=gemini-3.8-flash
```

## วิธีใช้งาน

```bash
bun run dev
```

เปิด [http://localhost:3000](http://localhost:3000)

- `/` หน้าแรกสรุปแคลอรี่และมื้อวันนี้
- `/capture` หน้าบันทึกอาหาร เลือกโหมดได้จากพารามิเตอร์ `mode` เป็น `food`, `label` หรือ `text`
- `/history` ดูและจัดการประวัติการกิน
- `/art` ดูคลังภาพวาดเมนูทั้งหมด

ตัวอย่างการเรียก API วิเคราะห์จากข้อความ

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"mode":"text","items":[{"name":"ข้าวมันไก่","amount":"1 จาน"}],"details":"ไม่เอาหนัง"}'
```

API รับ `mode` เป็น `food`, `label` หรือ `text` รูปภาพส่งเป็น data URL ในฟิลด์ `images` ได้สูงสุด 8 รูป

## สคริปต์

- `bun run dev` เริ่มเซิร์ฟเวอร์สำหรับพัฒนาที่พอร์ต 3000
- `bun run build` สร้างบิลด์สำหรับใช้งานจริง
- `bun run start` เริ่มเซิร์ฟเวอร์เวอร์ชันใช้งานจริง
- `bun run lint` รัน ESLint
- `bunx tsc --noEmit` ตรวจสอบ TypeScript

## ตั้งค่า

- `GEMINI_API_KEY` ต้องตั้งเสมอ เป็นคีย์ API ฝั่งเซิร์ฟเวอร์สำหรับ Gemini
- `GEMINI_MODEL` ชื่อโมเดลหลัก ค่าเริ่มต้นคือ `gemini-helium`
- `GEMINI_FALLBACK_MODEL` ชื่อโมเดลสำรองเมื่อโมเดลหลักเรียกไม่สำเร็จ ค่าเริ่มต้นคือ `gemini-3.8-flash`
- `GEMINI_THINKING_BUDGET` จำกัด thinking budget ของโมเดล ไม่บังคับต้องตั้ง
- `NEXT_PUBLIC_APP_NAME` ชื่อแอป ค่าเริ่มต้นคือ `NupCal`
- `NEXT_PUBLIC_IMAGE_MAX_SIZE_MB` ขนาดรูปสูงสุดหลังบีบอัด หน่วยเป็น MB ค่าเริ่มต้นคือ `0.5`
- `NEXT_PUBLIC_IMAGE_MAX_DIMENSION` ความกว้างและความสูงสูงสุดของรูป หน่วยเป็น px ค่าเริ่มต้นคือ `800`
- `NEXT_PUBLIC_IMAGE_FORMAT` ฟอร์แมตรูปหลังบีบอัด ค่าเริ่มต้นคือ `image/webp`
- `NEXT_PUBLIC_EXPIRY_DAYS` จำนวนวันที่เก็บประวัติก่อนลบอัตโนมัติ ค่าเริ่มต้นคือ `7`

`NEXT_PUBLIC_AI_API_KEY` ยังใช้เป็นตัวสำรองแบบเก่าได้ แต่ไม่แนะนำ ให้ใช้ `GEMINI_API_KEY` ฝั่งเซิร์ฟเวอร์แทน

## นำขึ้นออนไลน์

### เว็บ Vercel

ตั้งค่า `GEMINI_API_KEY` และ `GEMINI_MODEL` ใน Environment Variables ของโปรเจกต์ Vercel แล้วรัน

```bash
vercel --prod
```

เว็บเวอร์ชันใช้งานจริงอยู่ที่ <https://nup-cal.vercel.app>

### Android

แอป Android ใช้ `capacitor.config.ts` ชี้ WebView ไปที่ `https://nup-cal.vercel.app` การแก้หน้าเว็บจึงไม่ต้องบิลด์ APK ใหม่ แค่ deploy ขึ้น Vercel แล้วแอปจะเห็นเวอร์ชันใหม่เอง

บิลด์ APK ใหม่เมื่อเปลี่ยน native config, สิทธิ์, plugin หรือ `public/offline.html`

```bash
bunx cap sync android
cd android
./gradlew assembleDebug
```

บน Windows ใช้ `.\gradlew.bat assembleDebug` ไฟล์ APK อยู่ที่ `android/app/build/outputs/apk/debug/app-debug.apk`

## โครงสร้างโปรเจกต์

```text
app/          หน้าเว็บ App Router และ API route /api/analyze
components/   Camera, BottomNav, CalorieResult, MealArt และตัวอื่น ๆ
lib/          Gemini client, IndexedDB storage, image utils, art catalog
public/       manifest, icons, offline.html
android/      โปรเจกต์ Capacitor Android
```

## ข้อมูลและความเป็นส่วนตัว

- ประวัติการกินและรูปที่บันทึกเก็บใน IndexedDB บนอุปกรณ์ของผู้ใช้ ไม่มีระบบบัญชีหรือฐานข้อมูลกลาง
- ตอนกดวิเคราะห์ ข้อความหรือรูปจะถูกส่งไปที่ `/api/analyze` บนเซิร์ฟเวอร์ แล้วส่งต่อให้ Google Gemini ประเมินโภชนาการ
- ไม่มีข้อมูลลับฝั่ง client เพราะคีย์ API อยู่บนเซิร์ฟเวอร์เท่านั้น

## แก้ปัญหา

ถ้าขึ้นว่าไม่ได้ตั้งค่า Gemini API key ให้ตรวจว่ามี `GEMINI_API_KEY` ใน `.env.local` แล้ว restart เซิร์ฟเวอร์สำหรับพัฒนา

ถ้าวิเคราะห์ไม่สำเร็จหรือถูกจำกัดจำนวนการเรียก ให้รอสักครู่แล้วลองใหม่ หรือตรวจโควตาของคีย์ API Gemini

ถ้าแอป Android ขึ้นหน้าออฟไลน์ ให้ตรวจอินเทอร์เน็ตและเปิด <https://nup-cal.vercel.app> ให้ได้ก่อน

## ร่วมพัฒนา

เปิด issue ก่อนสำหรับการเปลี่ยนแปลงใหญ่ และรัน `bun run lint`, `bunx tsc --noEmit`, `bun run build` ก่อนส่งคำขอรวมโค้ด

## สัญญาอนุญาต

โปรเจกต์นี้เป็นโปรเจกต์ส่วนตัว ตั้งค่า `"private": true` ไว้ใน `package.json` ยังไม่มีไฟล์ LICENSE และสงวนลิขสิทธิ์โดยเจ้าของโปรเจกต์