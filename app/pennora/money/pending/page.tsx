"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, SkipForward } from "lucide-react";
import { useMoney } from "@/components/money/MoneyProvider";
import { ConfirmDialog, FormError, MoneyErrorState, MoneyLoading, MoneyTopbar } from "@/components/money/MoneyUi";
import { formatTHB, formatThaiDate } from "@/lib/money/format";
import { ROUTES } from "@/lib/routes";
import type { MoneyRuleOccurrence } from "@/lib/money/types";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "ทำรายการไม่สำเร็จ";
}

const TYPE_LABEL = { topup: "เติมเงิน", income: "รายรับประจำ", expense: "รายจ่ายประจำ" } as const;

export default function PendingPage() {
  const money = useMoney();
  const { data, loading, error, refresh, confirmOccurrence, skipOccurrence, showToast } = money;
  const [busyId, setBusyId] = useState("");
  const [formError, setFormError] = useState("");
  const [skipping, setSkipping] = useState<MoneyRuleOccurrence | null>(null);
  const [confirming, setConfirming] = useState<MoneyRuleOccurrence | null>(null);

  const active = useMemo(() => (data ? data.occurrences.filter((o) => o.status === "pending" || o.status === "awaiting_split").sort((a, b) => a.dueOn.localeCompare(b.dueOn)) : []), [data]);
  const history = useMemo(() => (data ? data.occurrences.filter((o) => o.status === "completed" || o.status === "skipped" || o.status === "cancelled").sort((a, b) => b.dueOn.localeCompare(a.dueOn)).slice(0, 12) : []), [data]);
  const walletName = (id: string) => data?.wallets.find((w) => w.id === id)?.name ?? "ไม่ทราบกระเป๋า";

  if (loading && !data) return <MoneyLoading />;
  if (!data && error) return <MoneyErrorState message={error} onRetry={() => void refresh()} />;
  if (!data) return null;

  const doConfirm = async (occurrence: MoneyRuleOccurrence) => {
    setBusyId(occurrence.id);
    setFormError("");
    try {
      await confirmOccurrence(occurrence.id, occurrence.updatedAt);
      setConfirming(null);
      showToast(occurrence.status === "awaiting_split" ? "ยืนยันแบ่งเงินแล้ว" : "ยืนยันรายการแล้ว");
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusyId("");
    }
  };

  const doSkip = async () => {
    if (!skipping) return;
    setBusyId(skipping.id);
    setFormError("");
    try {
      await skipOccurrence(skipping.id, skipping.updatedAt);
      setSkipping(null);
      showToast("ข้ามรอบนี้แล้ว");
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusyId("");
    }
  };

  return (
    <main className="app money-page">
      <MoneyTopbar />
      <div className="money-page-head">
        <Link href={ROUTES.PENNORA_MONEY} className="money-back-link" aria-label="กลับหน้าหลักเงิน">
          <ArrowLeft aria-hidden="true" /> เงิน
        </Link>
      </div>
      <h1 className="money-page-title">รอยืนยัน</h1>
      <p className="money-hint">ตรวจสอบยอดและปลายทางก่อนยืนยัน ระบบไม่ตัดเงินหรือเติมเงินจริง</p>
      <FormError message={formError} />

      <section className="money-section">
        {active.length === 0 ? <div className="money-empty">ไม่มีรายการรอยืนยันตอนนี้</div> : active.map((occurrence) => (
          <article className="money-card money-occurrence" key={occurrence.id}>
            <div className="money-occurrence-head">
              <div>
                <div className="money-rule-name">{occurrence.snapshot.ruleName}</div>
                <div className="money-rule-meta">{TYPE_LABEL[occurrence.snapshot.type]} · กำหนด {formatThaiDate(occurrence.dueOn, true)}</div>
              </div>
              <strong>{formatTHB(occurrence.snapshot.amountSatang)}</strong>
            </div>
            <div className="money-rule-meta">
              เข้า {walletName(occurrence.snapshot.walletId)}
              {occurrence.status === "awaiting_split" ? " · ยืนยันยอดเข้าแล้ว รอแบ่งเงิน" : occurrence.snapshot.confirmMode === "two-step" ? " · ยืนยันแบบสองขั้น" : " · ยืนยันครั้งเดียว"}
            </div>
            {occurrence.snapshot.splits.length > 0 ? (
              <div className="money-occurrence-splits">
                {occurrence.snapshot.splits.map((split, index) => (
                  <div className="money-info-row" key={`${occurrence.id}-${index}`}>
                    <span>{walletName(split.walletId)}</span>
                    <strong>{formatTHB(split.amountSatang)}</strong>
                  </div>
                ))}
              </div>
            ) : null}
            <div className="money-occurrence-actions">
              <button type="button" className="money-btn money-btn--primary" onClick={() => setConfirming(occurrence)} disabled={busyId === occurrence.id}>
                <Check aria-hidden="true" /> {occurrence.status === "awaiting_split" ? "ยืนยันแบ่งเงิน" : occurrence.snapshot.confirmMode === "two-step" && occurrence.snapshot.type === "topup" ? "ยืนยันยอดเข้า" : "ยืนยันรายการ"}
              </button>
              {occurrence.status === "pending" ? (
                <button type="button" className="money-btn money-btn--ghost" onClick={() => setSkipping(occurrence)} disabled={busyId === occurrence.id}>
                  <SkipForward aria-hidden="true" /> ข้ามรอบนี้
                </button>
              ) : null}
            </div>
          </article>
        ))}
      </section>

      {history.length > 0 ? (
        <section className="money-section">
          <div className="money-section-head"><h2 className="money-section-title">ประวัติรายการประจำ</h2></div>
          <div className="money-card">
            {history.map((occurrence) => (
              <div className="money-info-row" key={occurrence.id}>
                <span>{occurrence.snapshot.ruleName} · {formatThaiDate(occurrence.dueOn, true)}</span>
                <span className="money-status-tag">
                  {occurrence.status === "completed" ? "สำเร็จ" : occurrence.status === "skipped" ? "ข้าม" : "ยกเลิก"}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <ConfirmDialog
        open={Boolean(confirming)}
        title={confirming?.status === "awaiting_split" ? "ยืนยันแบ่งเงิน?" : "ยืนยันรายการนี้?"}
        message="ยอดจะถูกบันทึกเป็นรายการเงินทันทีและย้อนกลับไม่ได้"
        confirmLabel="ยืนยัน"
        busy={Boolean(confirming && busyId === confirming.id)}
        onConfirm={() => confirming ? void doConfirm(confirming) : undefined}
        onCancel={() => setConfirming(null)}
      >
        {confirming ? (
          <div className="money-confirm-summary">
            <strong>{formatTHB(confirming.snapshot.amountSatang)}</strong>
            <span>{confirming.snapshot.ruleName}</span>
          </div>
        ) : null}
      </ConfirmDialog>
      <ConfirmDialog
        open={Boolean(skipping)}
        title="ข้ามรอบนี้?"
        message="รอบนี้จะไม่ถูกบันทึกเป็นรายการเงิน และกำหนดถัดไปจะเลื่อนไปรอบใหม่"
        confirmLabel="ข้ามรอบ"
        danger
        busy={Boolean(skipping && busyId === skipping.id)}
        onConfirm={() => void doSkip()}
        onCancel={() => setSkipping(null)}
      />
    </main>
  );
}
