"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useMoney } from "@/components/money/MoneyProvider";
import { ConfirmDialog, FormError, MoneyErrorState, MoneyLoading, MoneyTopbar, Sheet } from "@/components/money/MoneyUi";
import { MoneySelect } from "@/components/money/MoneyControls";
import { computeBudgetProgress } from "@/lib/money/selectors";
import { todayString } from "@/lib/money/dates";
import { formatPercent, formatTHB, parseTHBInput } from "@/lib/money/format";
import { ROUTES } from "@/lib/routes";
import type { MoneyBudget, MoneyBudgetPeriod } from "@/lib/money/types";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "ทำรายการไม่สำเร็จ";
}

export default function BudgetsPage() {
  const money = useMoney();
  const { data, loading, error, excludedIds, refresh, saveBudget, deleteBudget } = money;
  const today = todayString();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<MoneyBudget | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const [period, setPeriod] = useState<MoneyBudgetPeriod>("monthly");
  const [limitText, setLimitText] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<MoneyBudget | null>(null);

  const expenseCategories = useMemo(
    () => (data ? data.categories.filter((c) => c.kind === "expense" && !c.isHidden).sort((a, b) => a.sortOrder - b.sortOrder) : []),
    [data],
  );
  const progress = useMemo(
    () => (data ? computeBudgetProgress(data, today, excludedIds) : []),
    [data, today, excludedIds],
  );

  if (loading && !data) return <MoneyLoading />;
  if (error && !data) return <MoneyErrorState message={error} onRetry={() => void refresh()} />;
  if (!data) return null;

  const openCreate = () => {
    setEditing(null);
    setCategoryId(expenseCategories[0]?.id ?? "");
    setPeriod("monthly");
    setLimitText("");
    setFormError("");
    setSheetOpen(true);
  };

  const openEdit = (budget: MoneyBudget) => {
    setEditing(budget);
    setCategoryId(budget.categoryId);
    setPeriod(budget.period);
    setLimitText((budget.limitSatang / 100).toString());
    setFormError("");
    setSheetOpen(true);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = parseTHBInput(limitText);
    if (!parsed.ok) {
      setFormError(parsed.error);
      return;
    }
    if (!categoryId) {
      setFormError("เลือกหมวดรายจ่ายก่อนบันทึกงบ");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      await saveBudget(
        editing
          ? { id: editing.id, categoryId, period, limitSatang: parsed.satang, expectedUpdatedAt: editing.updatedAt }
          : { categoryId, period, limitSatang: parsed.satang },
      );
      setSheetOpen(false);
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteBudget(deleting.id, deleting.updatedAt);
      setDeleting(null);
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const renderGroup = (targetPeriod: MoneyBudgetPeriod, title: string) => {
    const items = progress.filter((item) => item.budget.period === targetPeriod);
    return (
      <section className="money-section">
        <div className="money-section-head">
          <h2 className="money-section-title">{title}</h2>
        </div>
        {items.length === 0 ? (
          <div className="money-empty">ยังไม่มีงบ{targetPeriod === "weekly" ? "รายสัปดาห์" : "รายเดือน"}</div>
        ) : (
          <div className="money-card money-budget-list">
            {items.map(({ budget, category, spentSatang, remainingSatang, percent, status }) => (
              <div className="money-budget-item" key={budget.id}>
                <div className="money-budget-head">
                  <button type="button" className="money-link-btn" onClick={() => openEdit(budget)}>
                    {category?.name ?? "ไม่ทราบหมวด"}
                  </button>
                  <span className={`money-budget-status money-budget-status--${status}`}>
                    {status === "over" ? "เกินงบ" : status === "near" ? "ใกล้เต็มงบ" : "ปกติ"}
                  </span>
                </div>
                <div className="money-budget-amounts">
                  <span>ใช้ไป {formatTHB(spentSatang)}</span>
                  <span>จาก {formatTHB(budget.limitSatang)} · {formatPercent(percent * 100)}</span>
                </div>
                <div className="money-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, percent)} aria-label={`งบประมาณ ${category?.name ?? ""}`}>
                  <span className={`money-progress-bar money-progress-bar--${status}`} style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
                </div>
                <div className="money-budget-foot">
                  <span>{remainingSatang >= 0 ? `เหลือ ${formatTHB(remainingSatang)}` : `เกิน ${formatTHB(Math.abs(remainingSatang))}`}</span>
                  <button type="button" className="money-icon-btn" aria-label="ลบงบประมาณ" onClick={() => setDeleting(budget)}>
                    <Trash2 aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  };

  return (
    <main className="app money-page">
      <MoneyTopbar />
      <div className="money-page-head">
        <Link href={ROUTES.PENNORA_MONEY_SETTINGS} className="money-back-link" aria-label="กลับหน้าตั้งค่า">
          <ArrowLeft aria-hidden="true" /> ตั้งค่า</Link>
        <button type="button" className="money-btn money-btn--primary money-btn--sm" onClick={openCreate}>
          <Plus aria-hidden="true" /> ตั้งงบ
        </button>
      </div>
      <p className="money-hint">งบไม่ทบข้ามรอบ รีเซ็ตใหม่ทุกสัปดาห์และทุกเดือน เตือนที่ 80% และ 100%</p>
      {formError && !sheetOpen && !deleting ? <FormError message={formError} /> : null}
      {renderGroup("weekly", "งบรายสัปดาห์")}
      {renderGroup("monthly", "งบรายเดือน")}

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title={editing ? "แก้ไขงบประมาณ" : "ตั้งงบประมาณ"} eyebrow="งบรายจ่าย">
        <form className="money-form" onSubmit={submit}>
          <div className="form-field">
            <span>หมวดรายจ่าย</span>
            <MoneySelect
              ariaLabel="หมวดรายจ่าย"
              value={categoryId}
              placeholder="เลือกหมวด"
              disabled={Boolean(editing)}
              onChange={setCategoryId}
              options={[
                { value: "", label: "เลือกหมวด" },
                ...expenseCategories.map((category) => ({ value: category.id, label: category.name })),
              ]}
            />
          </div>
          <div className="form-field">
            <span>รอบงบ</span>
            <MoneySelect
              ariaLabel="รอบงบ"
              value={period}
              disabled={Boolean(editing)}
              onChange={(next) => setPeriod(next as MoneyBudgetPeriod)}
              options={[
                { value: "weekly", label: "รายสัปดาห์ (จันทร์–อาทิตย์)" },
                { value: "monthly", label: "รายเดือน (ตามเดือนปฏิทิน)" },
              ]}
            />
          </div>
          <label className="form-field">
            <span>วงเงินต่อรอบ (บาท)</span>
            <input className="money-input money-input--amount" inputMode="decimal" value={limitText} onChange={(e) => setLimitText(e.target.value)} placeholder="0.00" />
          </label>
          <FormError message={formError} />
          <div className="money-form-actions">
            <button type="button" className="money-btn money-btn--ghost" onClick={() => setSheetOpen(false)}>ยกเลิก</button>
            <button type="submit" className="money-btn money-btn--primary" disabled={busy}>{busy ? "กำลังบันทึก..." : "บันทึกงบ"}</button>
          </div>
        </form>
      </Sheet>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="ลบงบประมาณนี้?"
        message="งบจะถูกลบถาวร ยอดรายการยังอยู่เหมือนเดิม"
        confirmLabel="ลบงบ"
        danger
        busy={busy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => { setDeleting(null); setFormError(""); }}
      />
    </main>
  );
}
