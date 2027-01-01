"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ChevronRight, Wallet } from "lucide-react";
import { useMoney } from "@/components/money/MoneyProvider";
import { MoneyTopbar, MoneyLoading, MoneyErrorState } from "@/components/money/MoneyUi";
import { OnboardingWizard } from "@/components/money/OnboardingWizard";
import { BudgetProgressList, SafeToSpendCard } from "@/components/money/SafeToSpend";
import { computeWalletBalances, computeBudgetProgress } from "@/lib/money/selectors";
import { computeSafeToSpend } from "@/lib/money/safeToSpend";
import { todayString } from "@/lib/money/dates";
import { formatTHB, formatThaiDate } from "@/lib/money/format";
import { ROUTES } from "@/lib/routes";

const PLAN_SHORTCUTS = [
  { label: "จัดการรายการประจำ", href: ROUTES.PENNORA_MONEY_RECURRING },
  { label: "จัดการงบประมาณ", href: ROUTES.PENNORA_MONEY_BUDGETS },
  { label: "ดูกระเป๋าเงิน", href: ROUTES.PENNORA_MONEY_WALLETS },
  { label: "ตั้งค่าการเงิน", href: ROUTES.PENNORA_MONEY_SETTINGS },
];

export default function PennoraPlanPage() {
  const money = useMoney();
  const today = todayString();
  const data = money.data;

  const derived = useMemo(() => {
    if (!data) return null;
    const safe = computeSafeToSpend(data, today, money.excludedIds);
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
    const subWalletTotalSatang = subWallets.reduce((sum, item) => sum + item.balanceSatang, 0);
    return { safe, budgets, subWallets, subWalletTotalSatang };
  }, [data, money.excludedIds, today]);

  if (money.loading) return <MoneyLoading label="กำลังโหลดแผนการเงิน" />;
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

  return (
    <main className="app money-page">
      <MoneyTopbar />
      <div className="money-page-head">
        <div>
          <p className="money-eyebrow">Pennora</p>
          <h1 className="money-page-title">แผนงาน</h1>
        </div>
      </div>

      <SafeToSpendCard safe={derived.safe.summary} />

      <section className="money-panel">
        <div className="money-section-head">
          <h2>รายการประจำที่จะถึง</h2>
          <Link className="money-link" href={ROUTES.PENNORA_MONEY_RECURRING}>ดูทั้งหมด</Link>
        </div>
        {derived.safe.upcoming.length === 0 ? (
          <div className="money-empty">
            <p>ยังไม่มีรายการประจำที่จะถึงในเดือนนี้</p>
            <span>เพิ่มรายการประจำเพื่อกันเงินไว้ล่วงหน้า</span>
          </div>
        ) : (
          <>
            <ul className="sts-list">
              {derived.safe.upcoming.map((item) => (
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
            <div className="sts-list-total">
              <span>รวมที่กันไว้สำหรับรายการประจำ</span>
              <strong>{formatTHB(derived.safe.summary.reservedRecurringSatang)}</strong>
            </div>
          </>
        )}
      </section>

      <section className="money-panel">
        <div className="money-section-head">
          <h2>งบประมาณที่เหลือ</h2>
          <Link className="money-link" href={ROUTES.PENNORA_MONEY_BUDGETS}>จัดการงบ</Link>
        </div>
        <BudgetProgressList items={derived.budgets} />
      </section>

      <section className="money-panel">
        <div className="money-section-head">
          <h2>เงินกันไว้ในกระเป๋าย่อย</h2>
          <Link className="money-link" href={ROUTES.PENNORA_MONEY_WALLETS}>จัดการกระเป๋า</Link>
        </div>
        {derived.subWallets.length === 0 ? (
          <div className="money-empty">
            <p>ยังไม่มีกระเป๋าย่อย</p>
            <span>สร้างกระเป๋าย่อยในหน้ากระเป๋าเงินเพื่อกันเงินไว้</span>
          </div>
        ) : (
          <>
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
            <div className="sts-list-total">
              <span>รวมเงินในกระเป๋าย่อย</span>
              <strong>{formatTHB(derived.subWalletTotalSatang)}</strong>
            </div>
          </>
        )}
      </section>

      <section className="money-panel">
        <div className="money-section-head">
          <h2>จัดการแผน</h2>
        </div>
        <div className="sts-shortcut-list">
          {PLAN_SHORTCUTS.map((item) => (
            <Link key={item.href} className="sts-shortcut-link" href={item.href}>
              <span>{item.label}</span>
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}