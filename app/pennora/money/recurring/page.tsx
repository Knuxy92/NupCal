"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useMoney } from "@/components/money/MoneyProvider";
import { ConfirmDialog, FormError, MoneyErrorState, MoneyLoading, MoneyTopbar, Sheet } from "@/components/money/MoneyUi";
import { MoneyDateField, MoneySelect } from "@/components/money/MoneyControls";
import { todayString } from "@/lib/money/dates";
import { formatTHB, formatThaiDate, parseTHBInput, satangToInput } from "@/lib/money/format";
import { ROUTES } from "@/lib/routes";
import type { MoneyOverduePolicy, MoneyRule, MoneyRuleConfirmMode, MoneyRuleFrequency, MoneyRuleType } from "@/lib/money/types";

interface SplitDraft {
  key: string;
  walletId: string;
  mode: "fixed" | "percent";
  value: string;
}

const TYPE_LABEL: Record<MoneyRuleType, string> = { topup: "เติมเงิน", income: "รายรับประจำ", expense: "รายจ่ายประจำ" };
const FREQ_LABEL: Record<MoneyRuleFrequency, string> = { weekly: "ทุกสัปดาห์", monthly: "ทุกเดือน" };
const POLICY_LABEL: Record<MoneyOverduePolicy, string> = { stay: "ค้างเตือน", roll: "เลื่อนรอบ", skip: "ข้ามรอบ" };

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "ทำรายการไม่สำเร็จ";
}

export default function RecurringPage() {
  const money = useMoney();
  const { data, loading, error, refresh, createRule, updateRule, deleteRule } = money;
  const today = todayString();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<MoneyRule | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState<MoneyRuleType>("topup");
  const [frequency, setFrequency] = useState<MoneyRuleFrequency>("monthly");
  const [nextDueOn, setNextDueOn] = useState(today);
  const [amountText, setAmountText] = useState("");
  const [walletId, setWalletId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [note, setNote] = useState("");
  const [splits, setSplits] = useState<SplitDraft[]>([]);
  const [confirmMode, setConfirmMode] = useState<MoneyRuleConfirmMode>("combined");
  const [overduePolicy, setOverduePolicy] = useState<MoneyOverduePolicy>("stay");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<MoneyRule | null>(null);

  const wallets = useMemo(() => (data ? [...data.wallets].sort((a, b) => a.sortOrder - b.sortOrder) : []), [data]);
  const mainWallet = wallets.find((w) => w.kind === "main");
  const subWallets = wallets.filter((w) => w.kind === "sub");
  const rules = useMemo(() => (data ? data.rules.filter((r) => !r.deletedAt).sort((a, b) => a.nextDueOn.localeCompare(b.nextDueOn)) : []), [data]);
  const pendingCount = data ? data.occurrences.filter((o) => o.status === "pending" || o.status === "awaiting_split").length : 0;
  const expenseCategories = data ? data.categories.filter((c) => c.kind === "expense" && !c.isHidden) : [];
  const incomeCategories = data ? data.categories.filter((c) => c.kind === "income" && !c.isHidden) : [];
  const categoryOptions = type === "expense" ? expenseCategories : incomeCategories;

  if (loading && !data) return <MoneyLoading />;
  if (error && !data) return <MoneyErrorState message={error} onRetry={() => void refresh()} />;
  if (!data) return null;

  const resetForm = () => {
    setEditing(null);
    setName("");
    setType("topup");
    setFrequency("monthly");
    setNextDueOn(today);
    setAmountText("");
    setWalletId(mainWallet?.id ?? "");
    setCategoryId("");
    setNote("");
    setSplits([]);
    setConfirmMode("combined");
    setOverduePolicy("stay");
    setFormError("");
    setSheetOpen(true);
  };

  const openEdit = (rule: MoneyRule) => {
    setEditing(rule);
    setName(rule.name);
    setType(rule.type);
    setFrequency(rule.frequency);
    setNextDueOn(rule.nextDueOn);
    setAmountText(satangToInput(rule.amountSatang));
    setWalletId(rule.walletId);
    setCategoryId(rule.categoryId ?? "");
    setNote(rule.note ?? "");
    setSplits((rule.splits ?? []).map((split) => ({
      key: split.id,
      walletId: split.walletId,
      mode: split.mode,
      value: split.mode === "fixed" ? satangToInput(split.fixedSatang ?? 0) : String(((split.percentBps ?? 0) / 100).toFixed(2)),
    })));
    setConfirmMode(rule.confirmMode ?? "combined");
    setOverduePolicy(rule.overduePolicy);
    setFormError("");
    setSheetOpen(true);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return setFormError("ใส่ชื่อรายการก่อนบันทึก");
    const amount = parseTHBInput(amountText);
    if (!amount.ok) return setFormError(amount.error);
    const destination = type === "income" || type === "topup" ? mainWallet?.id : walletId;
    if (!destination) return setFormError("เลือกกระเป๋าเงิน");
    if (type !== "topup" && !categoryId) return setFormError("เลือกหมวดหมู่");
    const parsedSplits = [];
    if (type === "topup") {
      for (const split of splits) {
        if (!split.walletId) return setFormError("เลือกกระเป๋าปลายทางให้ครบ");
        if (split.mode === "fixed") {
          const fixed = parseTHBInput(split.value);
          if (!fixed.ok) return setFormError(fixed.error);
          parsedSplits.push({ id: split.key.startsWith("new-") ? undefined : split.key, walletId: split.walletId, mode: "fixed" as const, fixedSatang: fixed.satang });
        } else {
          const percent = Number(split.value);
          if (!Number.isFinite(percent) || percent <= 0 || percent > 100) return setFormError("เปอร์เซ็นต์ต้องอยู่ระหว่าง 0 ถึง 100");
          parsedSplits.push({ id: split.key.startsWith("new-") ? undefined : split.key, walletId: split.walletId, mode: "percent" as const, percentBps: Math.round(percent * 100) });
        }
      }
    }
    const input = {
      name: name.trim(),
      type,
      frequency,
      nextDueOn,
      amountSatang: amount.satang,
      walletId: destination,
      categoryId: type === "topup" ? null : categoryId,
      note: note.trim() || undefined,
      splits: type === "topup" ? parsedSplits : undefined,
      confirmMode: type === "topup" ? confirmMode : undefined,
      overduePolicy,
    };
    setBusy(true);
    setFormError("");
    try {
      if (editing) {
        await updateRule({ ...input, id: editing.id, isActive: editing.isActive, expectedUpdatedAt: editing.updatedAt });
      } else {
        await createRule(input);
      }
      setSheetOpen(false);
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleRule = async (rule: MoneyRule) => {
    try {
      await updateRule({
        id: rule.id,
        name: rule.name,
        type: rule.type,
        frequency: rule.frequency,
        nextDueOn: rule.nextDueOn,
        amountSatang: rule.amountSatang,
        walletId: rule.walletId,
        categoryId: rule.categoryId ?? null,
        note: rule.note,
        splits: rule.splits,
        confirmMode: rule.confirmMode,
        overduePolicy: rule.overduePolicy,
        isActive: !rule.isActive,
        expectedUpdatedAt: rule.updatedAt,
      });
    } catch (err) {
      setFormError(errorText(err));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteRule(deleting.id, deleting.updatedAt);
      setDeleting(null);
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
        <Link href={ROUTES.PENNORA_MONEY_SETTINGS} className="money-back-link" aria-label="กลับหน้าตั้งค่า">
          <ArrowLeft aria-hidden="true" /> ตั้งค่า</Link>
        <button type="button" className="money-btn money-btn--primary money-btn--sm" onClick={resetForm}>
          <Plus aria-hidden="true" /> เพิ่มรายการประจำ
        </button>
      </div>
      {pendingCount > 0 ? (
        <Link href={ROUTES.PENNORA_MONEY_PENDING} className="money-pending-banner">
          <span>มีรายการรอยืนยัน {pendingCount} รายการ</span>
          <span>ไปยืนยัน</span>
        </Link>
      ) : null}
      {formError && !sheetOpen && !deleting ? <FormError message={formError} /> : null}
      <p className="money-hint">เติมเงินและแบ่งเงินต้องกดยืนยันทุกครั้ง ระบบจะเตือนเมื่อเปิดแอปในวันที่ถึงกำหนด</p>

      <section className="money-section">
        <div className="money-card money-rule-list">
          {rules.length === 0 ? <div className="money-empty">ยังไม่มีรายการประจำ</div> : rules.map((rule) => (
            <div className={`money-rule-row${rule.isActive ? "" : " is-paused"}`} key={rule.id}>
              <div className="money-rule-head">
                <div>
                  <div className="money-rule-name">{rule.name}</div>
                  <div className="money-rule-meta">{TYPE_LABEL[rule.type]} · {FREQ_LABEL[rule.frequency]} · ครั้งถัดไป {formatThaiDate(rule.nextDueOn, true)}</div>
                </div>
                <strong>{formatTHB(rule.amountSatang)}</strong>
              </div>
              <div className="money-rule-meta">
                {rule.type === "topup"
                  ? `${rule.confirmMode === "two-step" ? "ยืนยันสองขั้น" : "ยืนยันครั้งเดียว"} · ${POLICY_LABEL[rule.overduePolicy]} · แบ่ง ${rule.splits?.length ?? 0} ปลายทาง`
                  : `${POLICY_LABEL[rule.overduePolicy]} · ${rule.isActive ? "ทำงานอยู่" : "พักไว้"}`}
              </div>
              <div className="money-rule-actions">
                <button type="button" className="money-btn money-btn--ghost money-btn--sm" onClick={() => openEdit(rule)}>แก้ไข</button>
                <button type="button" className="money-btn money-btn--ghost money-btn--sm" onClick={() => void toggleRule(rule)}>{rule.isActive ? "พักรายการ" : "เปิดใช้"}</button>
                <button type="button" className="money-icon-btn" aria-label="ลบรายการประจำ" onClick={() => setDeleting(rule)}><Trash2 aria-hidden="true" /></button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title={editing ? "แก้ไขรายการประจำ" : "เพิ่มรายการประจำ"} eyebrow="รายการประจำและอัตโนมัติ">
        <form className="money-form" onSubmit={submit}>
          <label className="form-field">
            <span>ชื่อรายการประจำ</span>
            <input className="money-input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="เช่น เติมเงินรายสัปดาห์" />
          </label>
          <div className="money-form-grid">
            <div className="form-field">
              <span>ประเภท</span>
              <MoneySelect
                ariaLabel="ประเภท"
                value={type}
                onChange={(next) => {
                  const nextType = next as MoneyRuleType;
                  setType(nextType);
                  setCategoryId("");
                  if (nextType !== "expense") setWalletId(mainWallet?.id ?? "");
                  if (nextType !== "topup") setSplits([]);
                }}
                options={[
                  { value: "topup", label: "เติมเงิน" },
                  { value: "income", label: "รายรับประจำ" },
                  { value: "expense", label: "รายจ่ายประจำ" },
                ]}
              />
            </div>
            <div className="form-field">
              <span>ความถี่</span>
              <MoneySelect
                ariaLabel="ความถี่"
                value={frequency}
                onChange={(next) => setFrequency(next as MoneyRuleFrequency)}
                options={[
                  { value: "weekly", label: "ทุกสัปดาห์" },
                  { value: "monthly", label: "ทุกเดือน" },
                ]}
              />
            </div>
          </div>
          <div className="money-form-grid">
            <label className="form-field">
              <span>ยอดเงิน (บาท)</span>
              <input className="money-input money-input--amount" inputMode="decimal" value={amountText} onChange={(e) => setAmountText(e.target.value)} placeholder="0.00" />
            </label>
            <div className="form-field">
              <span>กำหนดครั้งถัดไป</span>
              <MoneyDateField ariaLabel="กำหนดครั้งถัดไป" value={nextDueOn} min={today} onChange={setNextDueOn} />
            </div>
          </div>
          {type === "expense" ? (
            <div className="form-field">
              <span>กระเป๋าที่จ่าย</span>
              <MoneySelect
                ariaLabel="กระเป๋าที่จ่าย"
                value={walletId}
                onChange={setWalletId}
                options={wallets.map((wallet) => ({ value: wallet.id, label: wallet.name }))}
              />
            </div>
          ) : null}
          {type !== "topup" ? (
            <div className="form-field">
              <span>หมวดหมู่</span>
              <MoneySelect
                ariaLabel="หมวดหมู่"
                value={categoryId}
                placeholder="เลือกหมวด"
                onChange={setCategoryId}
                options={[
                  { value: "", label: "เลือกหมวด" },
                  ...categoryOptions.map((category) => ({ value: category.id, label: category.name })),
                ]}
              />
            </div>
          ) : null}
          <label className="form-field">
            <span>บันทึกช่วยจำ (ไม่บังคับ)</span>
            <input className="money-input" value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} />
          </label>

          {type === "topup" ? (
            <>
              <div className="money-split-head">
                <span>แบ่งเงินไปกระเป๋าย่อย</span>
                <button type="button" className="money-btn money-btn--ghost money-btn--sm" onClick={() => setSplits((list) => [...list, { key: `new-${Date.now()}-${list.length}`, walletId: subWallets[0]?.id ?? "", mode: "fixed", value: "" }])} disabled={subWallets.length === 0}>เพิ่มปลายทาง</button>
              </div>
              {splits.map((split, index) => (
                <div className="money-split-row" key={split.key}>
                  <MoneySelect
                    ariaLabel="กระเป๋าปลายทาง"
                    value={split.walletId}
                    onChange={(next) => setSplits((list) => list.map((item, i) => i === index ? { ...item, walletId: next } : item))}
                    options={subWallets.map((wallet) => ({ value: wallet.id, label: wallet.name }))}
                  />
                  <MoneySelect
                    ariaLabel="รูปแบบการแบ่ง"
                    value={split.mode}
                    onChange={(next) => setSplits((list) => list.map((item, i) => i === index ? { ...item, mode: next as "fixed" | "percent" } : item))}
                    options={[
                      { value: "fixed", label: "บาท" },
                      { value: "percent", label: "%" },
                    ]}
                  />
                  <input className="money-input" inputMode="decimal" value={split.value} placeholder={split.mode === "fixed" ? "0.00" : "0-100"} onChange={(e) => setSplits((list) => list.map((item, i) => i === index ? { ...item, value: e.target.value } : item))} />
                  <button type="button" className="money-icon-btn" aria-label="ลบปลายทาง" onClick={() => setSplits((list) => list.filter((_, i) => i !== index))}><Trash2 aria-hidden="true" /></button>
                </div>
              ))}
              <div className="money-form-grid">
                <div className="form-field">
                  <span>วิธียืนยัน</span>
                  <MoneySelect
                    ariaLabel="วิธียืนยัน"
                    value={confirmMode}
                    onChange={(next) => setConfirmMode(next as MoneyRuleConfirmMode)}
                    options={[
                      { value: "combined", label: "ยืนยันครั้งเดียว" },
                      { value: "two-step", label: "แยกสองขั้น" },
                    ]}
                  />
                </div>
                <div className="form-field">
                  <span>ถ้าเลยกำหนด</span>
                  <MoneySelect
                    ariaLabel="ถ้าเลยกำหนด"
                    value={overduePolicy}
                    onChange={(next) => setOverduePolicy(next as MoneyOverduePolicy)}
                    options={[
                      { value: "stay", label: "ค้างเตือน" },
                      { value: "roll", label: "เลื่อนรอบ" },
                      { value: "skip", label: "ข้ามรอบ" },
                    ]}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="form-field">
              <span>ถ้าเลยกำหนด</span>
              <MoneySelect
                ariaLabel="ถ้าเลยกำหนด"
                value={overduePolicy}
                onChange={(next) => setOverduePolicy(next as MoneyOverduePolicy)}
                options={[
                  { value: "stay", label: "ค้างเตือน" },
                  { value: "roll", label: "เลื่อนรอบ" },
                  { value: "skip", label: "ข้ามรอบ" },
                ]}
              />
            </div>
          )}
          <FormError message={formError} />
          <div className="money-form-actions">
            <button type="button" className="money-btn money-btn--ghost" onClick={() => setSheetOpen(false)}>ยกเลิก</button>
            <button type="submit" className="money-btn money-btn--primary" disabled={busy}>{busy ? "กำลังบันทึก..." : "บันทึก"}</button>
          </div>
        </form>
      </Sheet>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="ลบรายการประจำนี้?"
        message="รอบที่ยังไม่ยืนยันจะถูกยกเลิก ประวัติที่ทำแล้วจะยังอยู่"
        confirmLabel="ลบรายการประจำ"
        danger
        busy={busy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => { setDeleting(null); setFormError(""); }}
      />
    </main>
  );
}
