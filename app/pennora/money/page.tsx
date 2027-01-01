"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeftRight, ChevronRight, Plus, Settings2, Wallet } from "lucide-react";
import { useMoney } from "@/components/money/MoneyProvider";
import { MoneyTopbar, MoneyLoading, MoneyErrorState } from "@/components/money/MoneyUi";
import { OnboardingWizard } from "@/components/money/OnboardingWizard";
import { TransactionFormSheet, TransactionDetailSheet } from "@/components/money/TransactionSheets";
import { computeWalletBalances, computeTotalBalance, computeSummary, computeBudgetProgress } from "@/lib/money/selectors";
import { todayString, dayLabel } from "@/lib/money/dates";
import { formatTHB, formatThaiDate } from "@/lib/money/format";
import { ROUTES } from "@/lib/routes";
import type { MoneyTransaction, MoneyTransactionType } from "@/lib/money/types";

export default function MoneyHomePage() {
  const money = useMoney();
  const [formOpen, setFormOpen] = useState(false);
  const [formType, setFormType] = useState<MoneyTransactionType>("expense");
  const [editing, setEditing] = useState<MoneyTransaction | null>(null);
  const [detail, setDetail] = useState<MoneyTransaction | null>(null);
  const today = todayString();
  const data = money.data;

  const derived = useMemo(() => {
    if (!data) return null;
    const balances = computeWalletBalances(data, money.excludedIds);
    const total = computeTotalBalance(data, money.excludedIds);
    const weekly = computeSummary(data, "weekly", today, money.excludedIds);
    const monthly = computeSummary(data, "monthly", today, money.excludedIds);
    const budgets = computeBudgetProgress(data, today, money.excludedIds)
      .slice()
      .sort((a, b) => b.percent - a.percent)
      .slice(0, 3);
    const activeTx = data.transactions
      .filter((t) => !money.excludedIds.includes(t.id))
      .slice()
      .sort((a, b) => (b.occurredOn.localeCompare(a.occurredOn) || b.createdAt - a.createdAt));
    const pending = data.occurrences.filter((o) => o.status === "pending" || o.status === "awaiting_split");
    const groups: Array<{ date: string; items: MoneyTransaction[] }> = [];
    for (const tx of activeTx.slice(0, 12)) {
      const last = groups[groups.length - 1];
      if (last && last.date === tx.occurredOn) last.items.push(tx);
      else groups.push({ date: tx.occurredOn, items: [tx] });
    }
    return { balances, total, weekly, monthly, budgets, groups, pending };
  }, [data, money.excludedIds, today]);

  if (money.loading) return <MoneyLoading label="กำลังโหลดกระเป๋าเงิน" />;
  if (money.error) return <MoneyErrorState message={money.error} onRetry={money.refresh} />;
  if (!data || !derived) return <MoneyLoading label="กำลังเตรียมข้อมูล" />;

  const needsOnboarding = !data.settings?.onboardedAt && !data.wallets.some((w) => w.kind === "main");
  if (needsOnboarding) {
    return (
      <main className="app money-page">
        <MoneyTopbar />
        <OnboardingWizard />
      </main>
    );
  }

  const walletById = new Map(data.wallets.map((w) => [w.id, w]));
  const categoryById = new Map(data.categories.map((c) => [c.id, c]));

  const openForm = (type: MoneyTransactionType) => {
    setEditing(null);
    setFormType(type);
    setFormOpen(true);
  };

  return (
    <main className="app money-page">
      <MoneyTopbar />
      <div className="money-page-head">
        <div>
          <p className="money-eyebrow">Pennora Money</p>
          <h1 className="money-page-title">เงินของฉัน</h1>
        </div>
        <Link className="money-icon-btn" href={ROUTES.PENNORA_MONEY_SETTINGS} aria-label="ตั้งค่า"><Settings2 aria-hidden="true" /></Link>
      </div>

      <section className={`money-balance-card${derived.total < 0 ? " is-negative" : ""}`} aria-label="ยอดเงินรวม">
        <p className="money-eyebrow">ยอดเงินรวมทุกกระเป๋า</p>
        <p className="money-balance-amount">{formatTHB(derived.total)}</p>
        {derived.total < 0 ? (
          <p className="money-warning"><AlertTriangle aria-hidden="true" /> ยอดติดลบ ตรวจสอบรายการก่อนนะ</p>
        ) : (
          <p className="money-muted">เงินในกระเป๋าหลักและกระเป๋าย่อยรวมกัน</p>
        )}
      </section>

      <div className="money-quick-row" role="group" aria-label="เพิ่มรายการด่วน">
        <button type="button" className="money-quick-btn money-quick-btn--expense" onClick={() => openForm("expense")}><Plus aria-hidden="true" /><span>รายจ่าย</span></button>
        <button type="button" className="money-quick-btn money-quick-btn--income" onClick={() => openForm("income")}><Plus aria-hidden="true" /><span>รายรับ</span></button>
        <button type="button" className="money-quick-btn money-quick-btn--transfer" onClick={() => openForm("transfer")}><ArrowLeftRight aria-hidden="true" /><span>โอนย้าย</span></button>
      </div>

      {derived.pending.length > 0 ? (
        <Link href={ROUTES.PENNORA_MONEY_PENDING} className="money-pending-banner">
          <span><strong>มีรายการรอยืนยัน {derived.pending.length} รายการ</strong><span>ตรวจสอบก่อนบันทึกเงินจริง</span></span>
          <ChevronRight aria-hidden="true" />
        </Link>
      ) : null}

      <section className="money-panel">
        <div className="money-section-head">
          <h2>สรุปสัปดาห์นี้</h2>
          <Link className="money-link" href={ROUTES.PENNORA_MONEY_SUMMARY}>ดูสรุปทั้งหมด</Link>
        </div>
        <div className="money-summary-grid">
          <div><span>รายรับ</span><strong className="is-income">+{formatTHB(derived.weekly.incomeSatang)}</strong></div>
          <div><span>รายจ่าย</span><strong className="is-expense">-{formatTHB(derived.weekly.expenseSatang)}</strong></div>
          <div><span>คงเหลือสุทธิ</span><strong>{formatTHB(derived.weekly.netSatang, { signed: true })}</strong></div>
        </div>
      </section>

      {derived.budgets.length > 0 ? (
        <section className="money-panel">
          <div className="money-section-head">
            <h2>งบประมาณ</h2>
            <Link className="money-link" href={ROUTES.PENNORA_MONEY_BUDGETS}>จัดการงบ</Link>
          </div>
          <div className="money-list">
            {derived.budgets.map((progress) => (
              <div key={progress.budget.id} className="money-budget-row">
                <div className="money-budget-top">
                  <strong>{progress.category?.name ?? "ไม่ระบุ"}</strong>
                  <span className={`money-status money-status--${progress.status}`}>
                    {progress.status === "over" ? "เกินงบ" : progress.status === "near" ? "ใกล้เต็มงบ" : "ปกติ"}
                  </span>
                </div>
                <div className="money-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(progress.percent, 100)} aria-label={`ใช้ไป ${progress.percent}%`}>
                  <span className={`money-progress-fill is-${progress.status}`} style={{ width: `${Math.min(progress.percent, 100)}%` }} />
                </div>
                <p className="money-muted">{formatTHB(progress.spentSatang)} / {formatTHB(progress.budget.limitSatang)} · {progress.budget.period === "weekly" ? "รายสัปดาห์" : "รายเดือน"}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="money-panel">
        <div className="money-section-head">
          <h2>กระเป๋าเงิน</h2>
          <Link className="money-link" href={ROUTES.PENNORA_MONEY_WALLETS}>ดูทั้งหมด</Link>
        </div>
        <div className="money-wallet-list">
          {derived.balances.map((balance) => {
            const wallet = walletById.get(balance.walletId);
            if (!wallet) return null;
            return (
              <Link key={wallet.id} href={`${ROUTES.PENNORA_MONEY_WALLETS}/${wallet.id}`} className="money-wallet-row">
                <span className="money-wallet-icon"><Wallet aria-hidden="true" /></span>
                <span className="money-wallet-info">
                  <strong>{wallet.name}</strong>
                  <span>{wallet.kind === "main" ? "กระเป๋าหลัก" : "กระเป๋าย่อย"}</span>
                </span>
                <strong className={balance.balanceSatang < 0 ? "is-expense" : ""}>{formatTHB(balance.balanceSatang)}</strong>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="money-panel">
        <div className="money-section-head">
          <h2>รายการล่าสุด</h2>
        </div>
        {derived.groups.length === 0 ? (
          <div className="money-empty">
            <p>ยังไม่มีรายการ</p>
            <span>เริ่มจากปุ่ม + รายจ่าย หรือ + รายรับ ด้านบนได้เลย</span>
          </div>
        ) : (
          derived.groups.map((group) => (
            <div key={group.date} className="money-tx-group">
              <p className="money-day-label">{dayLabel(group.date)} · {formatThaiDate(group.date)}</p>
              <ul className="money-tx-list">
                {group.items.map((tx) => {
                  const walletName = walletById.get(tx.type === "transfer" ? tx.fromWalletId ?? "" : tx.walletId)?.name ?? "กระเป๋า";
                  const categoryName = tx.categoryId ? categoryById.get(tx.categoryId)?.name ?? "ไม่ระบุ" : "โอนย้าย";
                  const sign = tx.type === "income" ? "+" : tx.type === "expense" ? "-" : "";
                  return (
                    <li key={tx.id}>
                      <button type="button" className="money-tx-row" onClick={() => setDetail(tx)}>
                        <span className={`money-tx-dot is-${tx.type}`} aria-hidden="true" />
                        <span className="money-tx-info">
                          <strong>{tx.note || categoryName}</strong>
                          <span>{categoryName} · {walletName}{tx.origin === "rule" ? " · รายการประจำ" : ""}</span>
                        </span>
                        <strong className={`money-tx-amount is-${tx.type}`}>{sign}{formatTHB(tx.amountSatang)}</strong>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </section>

      <TransactionFormSheet
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null); }}
        transaction={editing ?? undefined}
        initialType={editing?.type ?? formType}
      />
      <TransactionDetailSheet
        open={detail !== null}
        transaction={detail}
        onClose={() => setDetail(null)}
        onEdit={(tx) => { setDetail(null); setEditing(tx); setFormType(tx.type); setFormOpen(true); }}
      />
    </main>
  );
}
