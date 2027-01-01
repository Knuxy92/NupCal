"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useMoney } from "./MoneyProvider";
import { FormError } from "./MoneyUi";
import { MoneySelect } from "./MoneyControls";
import { parseSignedTHBInput, parseTHBInput } from "@/lib/money/format";
import { MoneyCommandError, type OnboardingInput } from "@/lib/money/commands";

interface SubDraft { name: string; opening: string; }

export function OnboardingWizard() {
  const { data, completeOnboarding } = useMoney();
  const [step, setStep] = useState(0);
  const [mainName, setMainName] = useState("กระเป๋าหลัก");
  const [mainOpening, setMainOpening] = useState("0");
  const [subs, setSubs] = useState<SubDraft[]>([{ name: "เงินออม", opening: "0" }]);
  const [budgetCategoryId, setBudgetCategoryId] = useState("");
  const [budgetPeriod, setBudgetPeriod] = useState<"weekly" | "monthly">("monthly");
  const [budgetLimit, setBudgetLimit] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const expenseCategories = (data?.categories ?? []).filter((item) => item.kind === "expense" && !item.isHidden);

  const parseOpening = (raw: string, label: string): number => {
    if (raw.trim() === "") return 0;
    const value = parseSignedTHBInput(raw);
    if (!value.ok) throw new Error(label + ": " + value.error);
    return value.satang;
  };

  const finish = async () => {
    setError("");
    setBusy(true);
    try {
      const opening = parseOpening(mainOpening, "ยอดตั้งต้นกระเป๋าหลัก");
      const subWallets = [];
      for (const sub of subs) {
        if (!sub.name.trim()) continue;
        subWallets.push({ name: sub.name.trim(), openingBalanceSatang: parseOpening(sub.opening, "ยอดตั้งต้น " + sub.name) });
      }
      const budgets = [];
      if (budgetCategoryId && budgetLimit.trim()) {
        const parsed = parseTHBInput(budgetLimit);
        if (!parsed.ok) throw new Error("งบประมาณ: " + parsed.error);
        budgets.push({ categoryId: budgetCategoryId, period: budgetPeriod, limitSatang: parsed.satang });
      }
      const input: OnboardingInput = {
        mainWalletName: mainName.trim(),
        mainOpeningBalanceSatang: opening,
        subWallets,
        budgets,
      };
      await completeOnboarding(input);
    } catch (err) {
      setError(err instanceof MoneyCommandError || err instanceof Error ? err.message : "ตั้งค่าไม่สำเร็จ");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="money-onboarding" aria-label="ตั้งค่าเริ่มต้น Pennora">
      <div className="money-onboarding-head">
        <p className="money-eyebrow">เริ่มต้นใช้งาน</p>
        <h1 className="money-page-title">ตั้งกระเป๋าเงินของคุณ</h1>
        <p className="money-muted">ขั้นที่ {step + 1} จาก 3 · ใช้เวลาไม่ถึงนาที และข้ามได้ทุกขั้น</p>
        <div className="money-steps" aria-hidden="true">
          {[0, 1, 2].map((n) => <span key={n} className={n <= step ? "is-on" : ""} />)}
        </div>
      </div>

      {step === 0 ? (
        <div className="money-panel money-form">
          <label className="form-field">
            <span>ชื่อกระเป๋าหลัก</span>
            <input className="money-input" value={mainName} maxLength={40} onChange={(e) => setMainName(e.target.value)} />
          </label>
          <label className="form-field">
            <span>ยอดเงินตั้งต้น (บาท)</span>
            <input className="money-input money-input--amount" inputMode="decimal" value={mainOpening} onChange={(e) => setMainOpening(e.target.value)} placeholder="0" />
            <small className="money-hint">ยอดตั้งต้นไม่นับเป็นรายรับ ใส่ติดลบได้ถ้ามียอดค้าง</small>
          </label>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="money-panel money-form">
          <p className="money-muted">เพิ่มกระเป๋าย่อยได้ตามต้องการ หรือจะข้ามไปก่อนแล้วค่อยเพิ่มทีหลังก็ได้</p>
          {subs.map((sub, index) => (
            <div className="money-subwallet-row" key={index}>
              <label className="form-field">
                <span>ชื่อกระเป๋าย่อย</span>
                <input className="money-input" value={sub.name} maxLength={40} onChange={(e) => setSubs((prev) => prev.map((row, i) => i === index ? { ...row, name: e.target.value } : row))} />
              </label>
              <label className="form-field">
                <span>ยอดตั้งต้น</span>
                <input className="money-input money-input--amount" inputMode="decimal" value={sub.opening} onChange={(e) => setSubs((prev) => prev.map((row, i) => i === index ? { ...row, opening: e.target.value } : row))} />
              </label>
              <button type="button" className="money-icon-btn" aria-label="ลบกระเป๋าย่อย" onClick={() => setSubs((prev) => prev.filter((_, i) => i !== index))}><Trash2 size={16} /></button>
            </div>
          ))}
          <button type="button" className="money-btn" onClick={() => setSubs((prev) => [...prev, { name: "", opening: "0" }])}><Plus size={16} />เพิ่มกระเป๋าย่อย</button>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="money-panel money-form">
          <p className="money-muted">ตั้งงบประมาณเริ่มต้นได้หนึ่งรายการ หรือข้ามไปตั้งทีหลังในหน้าเงิน</p>
          <div className="form-field">
            <span>หมวดรายจ่าย</span>
            <MoneySelect
              ariaLabel="หมวดรายจ่าย"
              value={budgetCategoryId}
              onChange={setBudgetCategoryId}
              options={[
                { value: "", label: "ข้ามไปก่อน" },
                ...expenseCategories.map((category) => ({ value: category.id, label: category.name })),
              ]}
            />
          </div>
          {budgetCategoryId ? (
            <>
              <div className="form-field">
                <span>รอบงบประมาณ</span>
                <MoneySelect
                  ariaLabel="รอบงบประมาณ"
                  value={budgetPeriod}
                  onChange={(next) => setBudgetPeriod(next as "weekly" | "monthly")}
                  options={[
                    { value: "weekly", label: "รายสัปดาห์ (จันทร์–อาทิตย์)" },
                    { value: "monthly", label: "รายเดือน (ตามเดือนปฏิทิน)" },
                  ]}
                />
              </div>
              <label className="form-field">
                <span>วงเงิน (บาท)</span>
                <input className="money-input money-input--amount" inputMode="decimal" value={budgetLimit} onChange={(e) => setBudgetLimit(e.target.value)} placeholder="0" />
              </label>
            </>
          ) : null}
        </div>
      ) : null}

      {error ? <FormError message={error} /> : null}
      <div className="money-form-actions">
        {step > 0 ? <button type="button" className="money-btn" onClick={() => setStep((s) => s - 1)} disabled={busy}>ย้อนกลับ</button> : null}
        {step < 2 ? (
          <button type="button" className="money-btn money-btn--primary" onClick={() => setStep((s) => s + 1)} disabled={busy || (step === 0 && !mainName.trim())}>ถัดไป</button>
        ) : (
          <button type="button" className="money-btn money-btn--primary" onClick={finish} disabled={busy}>{busy ? "กำลังบันทึก..." : "เริ่มใช้งาน"}</button>
        )}
      </div>
    </section>
  );
}
