# NupCal / Pennora Plan

โฟลเดอร์นี้เก็บแผนงานของโปรเจกต์ แยกไฟล์ตามงานที่กำลังทำ

## แผนงาน

- [pennora-money.md](./pennora-money.md) ระบบรายรับรายจ่ายของ Pennora อนุมัติครบ 10 ขั้นและเสร็จ MVP 1 แล้ว
- [pennora-money-test-log.md](./pennora-money-test-log.md) บันทึกผลทดสอบอัตโนมัติและผลตรวจเบราว์เซอร์มือถือรอบแรก
- [background-analysis-jobs.md](./background-analysis-jobs.md) แผนงานเดิมของระบบวิเคราะห์อาหารเบื้องหลัง เสร็จและ deploy แล้ว
- [pennora-safe-to-spend.md](./pennora-safe-to-spend.md) แผนงาน Safe-to-spend บนหน้าภาพรวมและหน้าแผนงาน เชื่อมข้อมูลจริงแล้ว (รอตรวจ UI รอบสุดท้าย)

## สถานะปัจจุบัน

- branch `feat/pennora` ต่อจาก `main @ 20a2942` commit MVP 1 แล้วที่ `c8a0f5a` (ยังไม่ push)
- ระบบเงินรอบแรก implement ครบ: storage v3 แบบ additive, domain/selectors/commands, MoneyProvider, หน้าทั้งหมดใน `/pennora`, BrandSwitch และ dock route-aware
- Safe-to-spend บน `/pennora` (ภาพรวม) และ `/pennora/plan` (แผนงาน) เชื่อมข้อมูลจริงผ่าน MoneyProvider/selectors แล้ว; `/pennora/money` คง MVP 1 เดิม
- ผลตรวจล่าสุด: `bun test` ผ่าน 165/165, `bunx tsc --noEmit` ผ่าน, `bun run lint` 0 errors (25 warnings เดิม), `bun run build` ผ่าน; ตรวจมือถือจำลอง 360/390/412/430 และเดสก์ท็อป 1280 ไม่มี overflow และไม่มี console error
- ระหว่าง QA แก้บั๊กเพิ่ม: เรียงกระเป๋าหลักก่อน, เปอร์เซ็นต์งบและ ARIA label, Escape ของ BrandSwitch, ตำแหน่ง toast ไม่ทับ topbar
- ข้อจำกัดที่ยังไม่ปิดในรอบนี้: ยังไม่ได้วัด performance ชุดข้อมูลใหญ่, ยังไม่มีชุดทดสอบ IndexedDB v2 -> v3 จริง, และยังไม่ได้ทดสอบบนมือถือเครื่องจริง (ดูรายละเอียดใน test log)
- เวอร์ชันแรกไม่มีฟีเจอร์ Export Import สำรองข้อมูล หรือแชร์ออกจากแอป และไม่มีการเรียกเครือข่าย/API/AI จากโค้ดระบบเงิน
