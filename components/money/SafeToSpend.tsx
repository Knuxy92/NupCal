import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { MoneyBudgetProgress } from "@/lib/money/types";
import type { SafeToSpendSummary } from "@/lib/money/safeToSpend";
import { formatTHB } from "@/lib/money/format";
import { ROUTES } from "@/lib/routes";

function formatAdjustment(amount: number): string {
  if (amount === 0) return formatTHB(0);
  return amount > 0 ? `-${formatTHB(amount)}` : `+${formatTHB(-amount)}`;
}

export function SafeToSpendCard({ safe }: { safe: SafeToSpendSummary }) {
  const negative = safe.safeSatang < 0;
  const meterPercent = Math.min(100, safe.reservedPercent);
  return (
    <section className={`sts-card sts-card--${safe.state}`} aria-label={`ใช้ได้ตอนนี้ ${formatTHB(safe.safeSatang)}`}>
      <div className="sts-top">
        <div>
          <p className="sts-kicker">ใช้ได้ตอนนี้</p>
          <p className="sts-amount">{formatTHB(safe.safeSatang)}</p>
          <p className="sts-period">{safe.periodLabel} · เหลือ {safe.daysLeft} วัน</p>
        </div>
        <span className={`sts-badge sts-badge--${safe.state}`}>{safe.statusLabel}</span>
      </div>
      <div className="sts-daily">
        <span>ใช้ได้ต่อวัน</span>
        <strong>{formatTHB(safe.perDaySatang)}</strong>
      </div>
      <div
        className="sts-meter"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={meterPercent}
        aria-label={`กันเงินไว้แล้ว ${safe.reservedPercent}% ของเงินใช้ได้`}
      >
        <span className="sts-meter-fill" style={{ width: `${meterPercent}%` }} />
      </div>
      <p className="sts-meter-label">
        <span>กันเงินไว้แล้ว {safe.reservedPercent}%</span>
        <span>{negative ? `ขาดอีก ${formatTHB(safe.shortfallSatang)}` : `เหลือใช้ได้ ${formatTHB(safe.safeSatang)}`}</span>
      </p>
      <dl className="sts-breakdown">
        <div><dt>เงินใช้ได้ตอนนี้</dt><dd>{formatTHB(safe.availableSatang)}</dd></div>
        <div><dt>หัก รายการประจำที่จะถึง</dt><dd>{formatAdjustment(safe.reservedRecurringSatang)}</dd></div>
        <div><dt>หัก เงินกันไว้ในกระเป๋าย่อย</dt><dd>{formatAdjustment(safe.reservedSubWalletsSatang)}</dd></div>
        <div className="sts-breakdown-total"><dt>เหลือใช้ได้ตอนนี้</dt><dd>{formatTHB(safe.safeSatang)}</dd></div>
      </dl>
      <p className="sts-note">{safe.statusMessage}</p>
    </section>
  );
}

export function SafeToSpendCompact({ safe }: { safe: SafeToSpendSummary }) {
  return (
    <section className={`sts-compact sts-compact--${safe.state}`} aria-label={`ใช้ได้ตอนนี้ ${formatTHB(safe.safeSatang)}`}>
      <div>
        <p className="sts-compact-label">ใช้ได้ตอนนี้</p>
        <p className="sts-compact-amount">{formatTHB(safe.safeSatang)}</p>
        <p className="sts-compact-meta">
          {safe.perDaySatang > 0 ? `${formatTHB(safe.perDaySatang)}/วัน` : "ยังใช้เพิ่มไม่ได้"} · เหลือ {safe.daysLeft} วัน
        </p>
      </div>
      <div className="sts-compact-side">
        <span className={`sts-badge sts-badge--${safe.state}`}>{safe.statusLabel}</span>
        <Link className="sts-compact-link" href={ROUTES.PENNORA_PLAN}>ดูแผน <ArrowUpRight aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

export function BudgetProgressList({ items }: { items: MoneyBudgetProgress[] }) {
  if (items.length === 0) {
    return (
      <div className="money-empty">
        <p>ยังไม่มีงบประมาณ</p>
        <span>ตั้งงบในหน้างบประมาณเพื่อติดตามการใช้จ่าย</span>
      </div>
    );
  }
  return (
    <div className="money-list">
      {items.map((progress) => (
        <div key={progress.budget.id} className="money-budget-row">
          <div className="money-budget-top">
            <strong>{progress.category?.name ?? "ไม่ระบุ"}</strong>
            <span className={`money-status money-status--${progress.status}`}>
              {progress.status === "over" ? "เกินงบ" : progress.status === "near" ? "ใกล้เต็มงบ" : "ปกติ"}
            </span>
          </div>
          <div
            className="money-progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(progress.percent, 100)}
            aria-label={`งบ${progress.category?.name ?? "ไม่ระบุ"} ใช้ไป ${progress.percent}%`}
          >
            <span className={`money-progress-fill is-${progress.status}`} style={{ width: `${Math.min(progress.percent, 100)}%` }} />
          </div>
          <p className="money-muted">
            {formatTHB(progress.spentSatang)} / {formatTHB(progress.budget.limitSatang)} · {progress.budget.period === "weekly" ? "รายสัปดาห์" : "รายเดือน"}
          </p>
        </div>
      ))}
    </div>
  );
}