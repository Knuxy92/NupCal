"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Wallet } from "lucide-react";
import { useMoney } from "@/components/money/MoneyProvider";
import { MoneyTopbar, MoneyLoading, MoneyErrorState } from "@/components/money/MoneyUi";
import { OnboardingWizard } from "@/components/money/OnboardingWizard";
import { BudgetProgressList, SafeToSpendCompact } from "@/components/money/SafeToSpend";
import { computeWalletBalances, computeSummary, computeBudgetProgress } from "@/lib/money/selectors";
import { computeSafeToSpend } from "@/lib/money/safeToSpend";
import { todayString } from "@/lib/money/dates";
import { formatTHB, formatThaiDate } from "@/lib/money/format";
import { ROUTES } from "@/lib/routes";

export default function PennoraOverviewPage() {
  const money = useMoney();
  const today = todayString();
  const data = money.data;

  const derived = useMemo(() => {
    if (!data) return null;
    const safe = computeSafeToSpend(data, today, money.excludedIds);
    const weekly = computeSummary(data, "weekly", today, money.excludedIds);
    const budgets = computeBudgetProgress(data, today, money.excludedIds)
      .slice()
      .sort((a, b) => b.percent - a.percent);
    const balances = computeWalletBalances(data, money.excludedIds);
    const walletById = new Map(data.wallets.map((wallet) => [wallet.id, wallet]));
    const subWallets = balances.flatMap((balance) => {
      const wallet = walletById.get(balance.walletId);
      if (!wallet || wallet.kind !== "sub") return [];
      return [{ wallet, balanceSatang: balance.balanceSatang }];
    });
    return { safe, weekly, budgets, subWallets };
  }, [data, money.excludedIds, today]);

  if (money.loading) return <MoneyLoading label="กำลังโหลดภาพรวมการเงิน" />;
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

  const upcomingPreview = derived.safe.upcoming.slice(0, 3);

  return (
    <main className="app money-page pennora-overview">
      <MoneyTopbar />
      <div className="money-page-head">
        <div>
          <p className="money-eyebrow">Pennora</p>
          <h1 className="money-page-title">ภาพรวม</h1>
        </div>
      </div>

      <div className="sts-overview">
        <SafeToSpendCompact safe={derived.safe.summary} />
      </div>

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

      <section className="money-panel">
        <div className="money-section-head">
          <h2>รายการประจำที่จะถึง</h2>
          <Link className="money-link" href={ROUTES.PENNORA_PLAN}>ดูในแผน</Link>
        </div>
        {upcomingPreview.length === 0 ? (
          <div className="money-empty">
            <p>ยังไม่มีรายการประจำที่จะถึงในเดือนนี้</p>
            <span>เพิ่มรายการประจำเพื่อกันเงินไว้ล่วงหน้า</span>
          </div>
        ) : (
          <ul className="sts-list">
            {upcomingPreview.map((item) => (
              <li key={item.id} className="sts-list-row">
                <span className="sts-list-date">{formatThaiDate(item.dueOn)}</span>
                <span className="sts-list-info">
                  <strong>{item.title}</strong>
                  <span>{item.typeLabel}</span>
                </span>
                <strong className="sts-list-amount">-{formatTHB(item.amountSatang)}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="money-panel">
        <div className="money-section-head">
          <h2>งบประมาณที่เหลือ</h2>
          <Link className="money-link" href={ROUTES.PENNORA_PLAN}>ดูในแผน</Link>
        </div>
        <BudgetProgressList items={derived.budgets.slice(0, 2)} />
      </section>

      <section className="money-panel">
        <div className="money-section-head">
          <h2>เงินกันไว้ในกระเป๋าย่อย</h2>
          <Link className="money-link" href={ROUTES.PENNORA_PLAN}>ดูในแผน</Link>
        </div>
        {derived.subWallets.length === 0 ? (
          <div className="money-empty">
            <p>ยังไม่มีกระเป๋าย่อย</p>
            <span>สร้างกระเป๋าย่อยในหน้ากระเป๋าเงินเพื่อกันเงินไว้</span>
          </div>
        ) : (
          <div className="money-wallet-list">
            {derived.subWallets.map(({ wallet, balanceSatang }) => (
              <div key={wallet.id} className="money-wallet-row">
                <span className="money-wallet-icon"><Wallet aria-hidden="true" /></span>
                <span className="money-wallet-info">
                  <strong>{wallet.name}</strong>
                  <span>กระเป๋าย่อย</span>
                </span>
                <strong className={balanceSatang < 0 ? "is-expense" : ""}>{formatTHB(balanceSatang)}</strong>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="money-panel">
        <div className="money-section-head">
          <h2>ไปต่อ</h2>
        </div>
        <div className="sts-shortcuts">
          <Link className="money-btn money-btn--primary" href={ROUTES.PENNORA_PLAN}>เปิดแผนงาน</Link>
          <Link className="money-btn" href={ROUTES.PENNORA_MONEY}><Wallet size={16} aria-hidden="true" />ไปที่เงิน</Link>
        </div>
      </section>
    </main>
  );
}