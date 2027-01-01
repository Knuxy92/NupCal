import Link from "next/link";
import { CalendarDays, Wallet } from "lucide-react";
import { MoneyTopbar } from "@/components/money/MoneyUi";
import { ROUTES } from "@/lib/routes";

export default function PennoraOverviewPage() {
  return (
    <main className="app pennora-page">
      <MoneyTopbar />
      <section className="money-placeholder-card">
        <p className="money-eyebrow">Pennora</p>
        <h1 className="money-page-title">ภาพรวม</h1>
        <p className="money-muted">พื้นที่ส่วนนี้จะรวมภาพรวมแผนงานและเงินไว้ด้วยกัน ระหว่างนี้เริ่มที่ส่วนเงินได้เลย</p>
        <div className="money-placeholder-actions">
          <Link className="money-btn money-btn--primary" href={ROUTES.PENNORA_MONEY}><Wallet size={16} />ไปที่เงิน</Link>
          <Link className="money-btn" href={ROUTES.PENNORA_PLAN}><CalendarDays size={16} />ดูแผนงาน</Link>
        </div>
      </section>
    </main>
  );
}
