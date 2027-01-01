"use client";

import { useMemo, useState } from "react";
import { useMoney } from "@/components/money/MoneyProvider";
import { MoneyTopbar, MoneyLoading, MoneyErrorState } from "@/components/money/MoneyUi";
import { computeSummary } from "@/lib/money/selectors";
import { todayString } from "@/lib/money/dates";
import { formatSummaryRange } from "@/lib/money/summaryLabel";
import { formatTHB } from "@/lib/money/format";
import type { MoneyBudgetPeriod } from "@/lib/money/types";

export default function MoneySummaryPage() {
  const money = useMoney();
  const [period, setPeriod] = useState<MoneyBudgetPeriod>("monthly");
  const today = todayString();
  const data = money.data;
  const summary = useMemo(() => (data ? computeSummary(data, period, today, money.excludedIds) : null), [data, period, today, money.excludedIds]);

  if (money.loading) return <MoneyLoading label="กำลังคำนวณสรุป" />;
  if (money.error) return <MoneyErrorState message={money.error} onRetry={money.refresh} />;
  if (!data || !summary) return <MoneyLoading label="กำลังโหลดสรุป" />;

  const maxCategory = Math.max(1, ...summary.categories.map((item) => item.totalSatang));
  const expenseCategories = summary.categories.filter((item) => item.kind === "expense");

  return (
    <main className="app money-page">
      <MoneyTopbar />
      <div className="money-page-head">
        <div>
          <p className="money-eyebrow">สรุปรายรับรายจ่าย</p>
          <h1 className="money-page-title">{period === "weekly" ? "รายสัปดาห์" : "รายเดือน"}</h1>
        </div>
      </div>
      <div className="money-segmented" role="tablist" aria-label="ช่วงเวลาสรุป">
        <button type="button" role="tab" aria-selected={period === "weekly"} className={`money-segmented-btn${period === "weekly" ? " is-active" : ""}`} onClick={() => setPeriod("weekly")}>สัปดาห์นี้</button>
        <button type="button" role="tab" aria-selected={period === "monthly"} className={`money-segmented-btn${period === "monthly" ? " is-active" : ""}`} onClick={() => setPeriod("monthly")}>เดือนนี้</button>
      </div>
      <p className="money-muted money-range-label">{formatSummaryRange(summary.start, summary.end, period)}</p>

      <section className="money-summary-grid money-summary-grid--big">
        <div><span>รายรับ</span><strong className="is-income">+{formatTHB(summary.incomeSatang)}</strong></div>
        <div><span>รายจ่าย</span><strong className="is-expense">-{formatTHB(summary.expenseSatang)}</strong></div>
        <div><span>สุทธิ</span><strong>{formatTHB(summary.netSatang, { signed: true })}</strong></div>
      </section>

      <section className="money-panel">
        <h2>แยกตามหมวดรายจ่าย</h2>
        {expenseCategories.length === 0 ? (
          <div className="money-empty"><p>ยังไม่มีรายจ่ายในช่วงนี้</p><span>เมื่อบันทึกรายจ่าย หมวดจะแสดงที่นี่</span></div>
        ) : (
          <div className="money-list">
            {expenseCategories.map((item) => (
              <div key={item.categoryId} className="money-category-stat">
                <div className="money-category-top"><strong>{item.name}</strong><span>{formatTHB(item.totalSatang)}</span></div>
                <div className="money-progress"><span className="money-progress-fill is-expense" style={{ width: `${Math.max(4, Math.round((item.totalSatang / maxCategory) * 100))}%` }} /></div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="money-panel">
        <h2>แยกรายรับ</h2>
        {summary.categories.filter((item) => item.kind === "income").length === 0 ? (
          <p className="money-muted">ยังไม่มีรายรับในช่วงนี้</p>
        ) : (
          <div className="money-list">
            {summary.categories.filter((item) => item.kind === "income").map((item) => (
              <div key={item.categoryId} className="money-category-stat">
                <div className="money-category-top"><strong>{item.name}</strong><span className="is-income">+{formatTHB(item.totalSatang)}</span></div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
