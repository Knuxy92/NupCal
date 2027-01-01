"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { useMoney } from "@/components/money/MoneyProvider";
import { ConfirmDialog, FormError, MoneyErrorState, MoneyLoading, MoneyTopbar } from "@/components/money/MoneyUi";
import { ROUTES } from "@/lib/routes";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "ทำรายการไม่สำเร็จ";
}

export default function SettingsPage() {
  const money = useMoney();
  const { data, loading, error, refresh, clearMoney, showToast } = money;
  const router = useRouter();
  const [confirmStep, setConfirmStep] = useState<0 | 1 | 2>(0);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");

  if (loading && !data) return <MoneyLoading />;
  if (error && !data) return <MoneyErrorState message={error} onRetry={() => void refresh()} />;
  if (!data) return null;

  const doClear = async () => {
    setBusy(true);
    setFormError("");
    try {
      await clearMoney();
      await refresh();
      setConfirmStep(0);
      showToast("ลบข้อมูลการเงินทั้งหมดแล้ว");
      router.push(ROUTES.PENNORA_MONEY);
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="app money-page">
      <MoneyTopbar />
      <div className="money-page-head">
        <Link href={ROUTES.PENNORA_MONEY} className="money-back-link" aria-label="กลับหน้าหลักเงิน"><ArrowLeft aria-hidden="true" /> เงิน</Link>
      </div>
      <h1 className="money-page-title">ตั้งค่า</h1>
      <section className="money-settings-group" aria-labelledby="settings-money-heading">
        <h2 id="settings-money-heading" className="money-settings-group-title">เงิน</h2>
        <div className="money-card money-settings-card">
          <Link className="money-settings-row money-settings-row--link" href={ROUTES.PENNORA_MONEY_BUDGETS}>
            <span className="money-settings-label">งบประมาณ</span>
            <ChevronRight className="money-settings-chevron" aria-hidden="true" />
          </Link>
          <Link className="money-settings-row money-settings-row--link" href={ROUTES.PENNORA_MONEY_RECURRING}>
            <span className="money-settings-label">รายการประจำ</span>
            <ChevronRight className="money-settings-chevron" aria-hidden="true" />
          </Link>
          <Link className="money-settings-row money-settings-row--link" href={ROUTES.PENNORA_MONEY_CATEGORIES}>
            <span className="money-settings-label">หมวดหมู่</span>
            <ChevronRight className="money-settings-chevron" aria-hidden="true" />
          </Link>
          <div className="money-settings-row">
            <span className="money-settings-label">สกุลเงิน</span>
            <span className="money-settings-value">บาท (THB)</span>
          </div>
          <div className="money-settings-row">
            <span className="money-settings-label">สรุปรายสัปดาห์</span>
            <span className="money-settings-value">จันทร์ถึงอาทิตย์</span>
          </div>
          <div className="money-settings-row">
            <span className="money-settings-label">สรุปรายเดือน</span>
            <span className="money-settings-value">ตามเดือนปฏิทิน</span>
          </div>
        </div>
      </section>
      <section className="money-settings-group" aria-labelledby="settings-data-heading">
        <h2 id="settings-data-heading" className="money-settings-group-title">ข้อมูล</h2>
        <div className="money-card money-settings-card">
          <div className="money-settings-row">
            <span className="money-settings-label">ที่เก็บข้อมูล</span>
            <span className="money-settings-value">ในเครื่องนี้</span>
          </div>
          <button type="button" className="money-settings-row money-settings-row--link money-settings-row--danger" onClick={() => setConfirmStep(1)}>
            <span className="money-settings-label">ล้างข้อมูลทั้งหมด</span>
            <ChevronRight className="money-settings-chevron" aria-hidden="true" />
          </button>
        </div>
        <p className="money-hint">แอปนี้ไม่มีปุ่มส่งออก แลกเปลี่ยน หรือสำรองข้อมูลออกจากเครื่อง และไม่เชื่อมต่อบัญชีธนาคาร</p>
        <FormError message={formError} />
      </section>

      <ConfirmDialog
        open={confirmStep === 1}
        title="ล้างข้อมูลการเงินทั้งหมด?"
        message="ข้อมูลกระเป๋า รายการ งบประมาณ และรายการประจำจะหายไปจากเครื่องนี้"
        confirmLabel="ดำเนินการต่อ"
        danger
        onConfirm={() => { setFormError(""); setConfirmStep(2); }}
        onCancel={() => setConfirmStep(0)}
      />
      <ConfirmDialog
        open={confirmStep === 2}
        title="ยืนยันลบถาวรอีกครั้ง"
        message="เมื่อลบแล้วจะกู้คืนไม่ได้ ต้องเริ่มตั้งค่ากระเป๋าใหม่"
        confirmLabel={busy ? "กำลังล้าง..." : "ยืนยันลบถาวร"}
        danger
        busy={busy}
        onConfirm={() => void doClear()}
        onCancel={() => setConfirmStep(0)}
      />
    </main>
  );
}
