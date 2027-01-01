import Link from "next/link";
import { CalendarDays, Wallet } from "lucide-react";
import { MoneyTopbar } from "@/components/money/MoneyUi";
import { ROUTES } from "@/lib/routes";

export default function PennoraPlanPage() {
  return (
    <main className="app pennora-page">
      <MoneyTopbar />
      <section className="money-placeholder-card">
        <div className="money-placeholder-icon"><CalendarDays size={26} /></div>
        <p className="money-eyebrow">แผนงาน</p>
        <h1 className="money-page-title">เร็ว ๆ นี้</h1>
        <p className="money-muted">ส่วนวางแผนงานจะมาในรอบถัดไป ตอนนี้ดูแลรายรับรายจ่ายและงบประมาณในส่วนเงินได้เลย</p>
        <Link className="money-btn money-btn--primary" href={ROUTES.PENNORA_MONEY}><Wallet size={16} />ไปที่เงิน</Link>
      </section>
    </main>
  );
}
