# NupCal

NupCal เป็นเว็บแอปบันทึกอาหารภาษาไทย ถ่ายรูปอาหาร อ่านฉลากโภชนาการ หรือพิมพ์ชื่อเมนู แล้วให้ปัญญาประดิษฐ์ (AI) ประเมินแคลอรี่และสารอาหารให้ทันที ข้อมูลการกินเก็บไว้ในอุปกรณ์ของผู้ใช้

## ฟีเจอร์

- ถ่ายหรือเลือกรูปอาหารได้สูงสุด 8 รูปต่อการวิเคราะห์ 1 ครั้ง ระบบจะวิเคราะห์ทุกรูปเป็นมื้อเดียวกัน
- ส่งรูปฉลากโภชนาการได้สูงสุด 8 รูป และรวมยอดโภชนาการของแต่ละผลิตภัณฑ์ให้
- พิมพ์ชื่อเมนูได้สูงสุด 12 รายการต่อมื้อ ค้นหาจากคลังภาพวาด SVG กว่า 160 รายการ หรือกดเมนูลัด 3 อันดับจากประวัติล่าสุด
- หน้าแรกสรุปแคลอรี่ โปรตีน คาร์โบไฮเดรต และไขมันของวันนั้น ของว่างไม่นับเป็นมื้อหลักแต่ยังรวมแคลอรี่กับสารอาหารทั้งหมด
- วิเคราะห์อาหารเป็นงานเบื้องหลังผ่าน Vercel Workflows ปิดแท็บหรือแอประหว่างรอได้ งานยังทำต่อและบันทึกผลอัตโนมัติเมื่อกลับมาเปิดแอป
- หน้าแรกและหน้าประวัติแสดงการ์ดสถานะ `กำลังคำนวณ...` ระหว่างรอ พร้อมปุ่มคัดลอก Job ID เมื่อชี้หรือกดค้างที่การ์ด
- เก็บประวัติการกินไว้ใน IndexedDB บนอุปกรณ์ ตั้งเวลาลบอัตโนมัติได้ ค่าเริ่มต้น 7 วัน
- ใช้ได้ทั้งเว็บและแอป Android โดยแอป Android เป็น Capacitor WebView ที่เปิดเว็บเวอร์ชันใช้งานจริง
- หน้าจอภาษาไทยปรับสเกลตามความกว้างจออัตโนมัติ และมีหน้าออฟไลน์สำรองเมื่อเปิดแอปโดยไม่มีอินเทอร์เน็ต

## เทคโนโลยีที่ใช้

- Next.js 16 แบบ App Router, React 19 และ TypeScript
- Tailwind CSS 4 และ lucide-react
- Google Gemini ผ่าน `@google/genai`
- Vercel Workflows (`workflow`) สำหรับงานวิเคราะห์เบื้องหลัง
- Upstash Redis ผ่าน REST สำหรับ rate limit และโควตารายวัน/รายเดือน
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
JOB_TOKEN_SECRET=<RANDOM_SECRET_AT_LEAST_32_CHARS>
```

ในเครื่องสำหรับพัฒนา ถ้าไม่ได้ตั้งค่า Upstash ระบบจะใช้ rate limiter ในหน่วยความจำเฉพาะโหมด development ส่วน production ต้องตั้งค่า Upstash และ `JOB_TOKEN_SECRET` ให้ครบ ไม่อย่างนั้น API งานเบื้องหลังจะตอบ 503 แบบ fail closed

## วิธีใช้งาน

```bash
bun run dev
```

เปิด [http://localhost:3000](http://localhost:3000)

- `/` หน้าแรกสรุปแคลอรี่ มื้อวันนี้ และรายการที่กำลังวิเคราะห์เบื้องหลัง
- `/capture` หน้าบันทึกอาหาร เลือกโหมดได้จากพารามิเตอร์ `mode` เป็น `food`, `label` หรือ `text`
- `/history` ดูและจัดการประวัติการกิน รวมถึงงานที่กำลังวิเคราะห์หรือรอลองใหม่
- `/art` ดูคลังภาพวาดเมนูทั้งหมด

ตัวอย่างการเรียก API วิเคราะห์จากข้อความ (เส้นทางเดิมสำหรับเรียกตรง)

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"mode":"text","items":[{"name":"ข้าวมันไก่","amount":"1 จาน"}],"details":"ไม่เอาหนัง"}'
```

API รับ `mode` เป็น `food`, `label` หรือ `text` รูปภาพส่งเป็น data URL ฟิลด์ `images` ได้สูงสุด 8 รูป (JPEG, PNG หรือ WebP เท่านั้น)

งานเบื้องหลังใช้สามเส้นทางนี้

- `POST /api/analyze/jobs` รับ `{ "request": { ... } }` แล้วคืน `{ jobId, runId, jobToken, expiresAt }`
- `GET /api/analyze/jobs/[runId]` ใช้ header `Authorization: Bearer <jobToken>` ตรวจสถานะหรือรับผลลัพธ์
- `DELETE /api/analyze/jobs/[runId]` ใช้ token เดียวกันเพื่อยกเลิกหรือล้างงานหลังบันทึกผลแล้ว

## สคริปต์

- `bun run dev` เริ่มเซิร์ฟเวอร์สำหรับพัฒนาที่พอร์ต 3000
- `bun run build` สร้างบิลด์สำหรับใช้งานจริง
- `bun run start` เริ่มเซิร์ฟเวอร์เวอร์ชันใช้งานจริง
- `bun run lint` รัน ESLint
- `bun run test` รันชุดทดสอบด้วย Bun test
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
- `JOB_TOKEN_SECRET` ความลับฝั่งเซิร์ฟเวอร์สำหรับเซ็น job token ต้องยาวอย่างน้อย 32 ตัวอักษร ห้ามใส่ฝั่ง client
- `UPSTASH_REDIS_REST_URL` และ `UPSTASH_REDIS_REST_TOKEN` การเชื่อมต่อ Upstash Redis สำหรับ rate limit และโควตา ต้องตั้งใน production (ถ้าใช้ Upstash ผ่าน Vercel Marketplace ที่ตั้งชื่อ `KV_REST_API_URL` และ `KV_REST_API_TOKEN` ระบบรองรับชื่อเหล่านั้นแทนได้)
- `BACKGROUND_ANALYSIS_ENABLED` ตั้งเป็น `false` เพื่อหยุดรับงานวิเคราะห์ใหม่ชั่วคราว โดยงานเดิมยังตรวจสถานะและยกเลิกได้
- `ANALYZE_IP_LIMIT`, `ANALYZE_DAILY_JOBS`, `ANALYZE_MONTHLY_JOBS`, `ANALYZE_DAILY_BYTES`, `ANALYZE_MONTHLY_BYTES` ปรับโควตาได้ตามต้องการ ค่าเริ่มต้นคือ 6 งานต่อ 5 นาทีต่อ IP, 40 งานต่อวัน, 600 งานต่อเดือน, 10 MiB ต่อวัน และ 250 MiB ต่อเดือน

`NEXT_PUBLIC_AI_API_KEY` ยังใช้เป็นตัวสำรองแบบเก่าได้ แต่ไม่แนะนำ ให้ใช้ `GEMINI_API_KEY` ฝั่งเซิร์ฟเวอร์แทน

## นำขึ้นออนไลน์

### เว็บ Vercel

ก่อน deploy ครั้งแรกของฟีเจอร์งานเบื้องหลัง ให้เตรียมโปรเจกต์ Vercel (แผน Hobby ใช้ได้) ดังนี้

1. เปิด Fluid Compute และเปิดให้ Functions อ่าน System Environment Variables (ต้องมี `VERCEL_DEPLOYMENT_ID`)
2. เพิ่ม Upstash Redis ผ่าน Marketplace แล้วตั้ง `UPSTASH_REDIS_REST_URL` และ `UPSTASH_REDIS_REST_TOKEN` ใน Environment Variables (หรือใช้ `KV_REST_API_URL` และ `KV_REST_API_TOKEN` ที่ Marketplace เพิ่มให้อัตโนมัติ)
3. ตั้ง `GEMINI_API_KEY`, `GEMINI_MODEL`, `JOB_TOKEN_SECRET` และตัวแปรอื่นที่ใช้
4. สร้าง WAF Rate Limit rule ใน Vercel Dashboard สำหรับ `POST` ที่ path ขึ้นต้นด้วย `/api/analyze` จำกัด 10 คำขอต่อ 10 นาทีต่อ IP (ตัวนับ WAF แยกตาม region และเป็นชั้นเสริมจาก rate limit ในแอป)
5. รัน deploy

```bash
vercel --prod
```

เว็บเวอร์ชันใช้งานจริงอยู่ที่ <https://nup-cal.vercel.app>

ในเครื่องสำหรับพัฒนา Workflow ใช้ Local World และเขียนข้อมูลไว้ที่ `.workflow-data/` ซึ่งอยู่ใน `.gitignore` แล้ว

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
app/          หน้าเว็บ App Router และ API routes /api/analyze, /api/analyze/jobs
components/   Camera, BottomNav, CalorieResult, MealArt, PendingAnalysisProvider และตัวอื่น ๆ
lib/          Gemini client, IndexedDB storage, job token, rate limit, image utils, art catalog
workflows/    Vercel Workflow สำหรับวิเคราะห์อาหารเบื้องหลัง
tests/        ชุดทดสอบ Bun สำหรับ validation, token, rate limit และ job client
public/       manifest, icons, offline.html
android/      โปรเจกต์ Capacitor Android
```

## ข้อมูลและความเป็นส่วนตัว

- ประวัติการกินและรูปที่บันทึกเก็บใน IndexedDB บนอุปกรณ์ของผู้ใช้ ไม่มีระบบบัญชีหรือฐานข้อมูลกลาง
- ระหว่างรอวิเคราะห์ แอปเก็บ draft งานไว้ใน IndexedDB และส่งข้อมูลไปที่ `POST /api/analyze/jobs` เพื่อให้ Vercel Workflow ประมวลผลต่อแม้ปิดแท็บ ข้อมูลงานถูกเก็บไว้บน Workflow ชั่วคราวและลบเมื่อบันทึกผลหรือครบกำหนดอายุ
- ข้อความหรือรูปถูกส่งต่อให้ Google Gemini ประเมินโภชนาการผ่านคีย์ฝั่งเซิร์ฟเวอร์ ไม่มีข้อมูลลับฝั่ง client
- งานวิเคราะห์ถูกจำกัดให้เรียกเวิร์กโฟลว์วิเคราะห์อาหารตายตัวเท่านั้น ไม่รับชื่อโมเดล prompt URL หรือ callback จาก client และตรวจ rate limit/โควตาทั้งราย IP และภาพรวม

## แก้ปัญหา

ถ้าขึ้นว่าไม่ได้ตั้งค่า Gemini API key ให้ตรวจว่ามี `GEMINI_API_KEY` ใน `.env.local` แล้ว restart เซิร์ฟเวอร์สำหรับพัฒนา

ถ้าวิเคราะห์ไม่สำเร็จหรือถูกจำกัดจำนวนการเรียก ให้รอสักครู่แล้วลองใหม่ หรือตรวจโควตาของคีย์ API Gemini

ถ้างานเบื้องหลังตอบ 503 `SERVICE_UNAVAILABLE` ให้ตรวจว่า `JOB_TOKEN_SECRET` ยาวอย่างน้อย 32 ตัวอักษร และตั้ง `UPSTASH_REDIS_REST_URL` กับ `UPSTASH_REDIS_REST_TOKEN` (หรือ `KV_REST_API_URL` กับ `KV_REST_API_TOKEN`) ครบใน production ส่วน `BACKGROUND_ANALYSIS_ENABLED=false` จะหยุดรับงานใหม่ชั่วคราว

ถ้าแอป Android ขึ้นหน้าออฟไลน์ ให้ตรวจอินเทอร์เน็ตและเปิด <https://nup-cal.vercel.app> ให้ได้ก่อน

## ร่วมพัฒนา

เปิด issue ก่อนสำหรับการเปลี่ยนแปลงใหญ่ และรัน `bun run lint`, `bunx tsc --noEmit`, `bun run build` ก่อนส่งคำขอรวมโค้ด

## สัญญาอนุญาต

โปรเจกต์นี้เป็นโปรเจกต์ส่วนตัว ตั้งค่า `"private": true` ไว้ใน `package.json` ยังไม่มีไฟล์ LICENSE และสงวนลิขสิทธิ์โดยเจ้าของโปรเจกต์