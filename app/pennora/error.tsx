"use client";

export default function PennoraError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const message = error?.message || "เปิดหน้าของ Pennora ไม่สำเร็จ";
  return (
    <main className="app pennora-page">
      <section className="money-panel money-state">
        <h1 className="money-page-title">เกิดข้อผิดพลาด</h1>
        <p className="money-muted">{message}</p>
        <button type="button" className="money-btn money-btn--primary" onClick={reset}>ลองอีกครั้ง</button>
      </section>
    </main>
  );
}
