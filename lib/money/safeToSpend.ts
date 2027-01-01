import { advanceDueDate, endOfMonth, todayString } from "./dates";
import { formatThaiDate } from "./format";
import { computeWalletBalances } from "./selectors";
import type { MoneyData } from "./types";

type ExcludedIds = ReadonlySet<string> | readonly string[];

export type SafeToSpendState = "normal" | "tight" | "negative";

export interface SafeToSpendSummary {
  state: SafeToSpendState;
  periodLabel: string;
  daysLeft: number;
  availableSatang: number;
  reservedRecurringSatang: number;
  reservedSubWalletsSatang: number;
  safeSatang: number;
  perDaySatang: number;
  shortfallSatang: number;
  reservedPercent: number;
  statusLabel: string;
  statusMessage: string;
}

export interface SafeToSpendUpcoming {
  id: string;
  dueOn: string;
  title: string;
  typeLabel: string;
  amountSatang: number;
  walletId: string;
}

export interface SafeToSpendResult {
  summary: SafeToSpendSummary;
  upcoming: SafeToSpendUpcoming[];
}

const STATE_COPY: Record<SafeToSpendState, { label: string; message: string }> = {
  normal: {
    label: "ปกติ",
    message: "ใช้จ่ายได้ตามแผน ยังกันเงินไว้สำหรับรายการที่จะถึงครบแล้ว",
  },
  tight: {
    label: "ใกล้ตึงตัว",
    message: "เหลือใช้ต่อวันน้อย ระวังรายจ่ายแทรกก่อนถึงรอบถัดไป",
  },
  negative: {
    label: "ติดลบ",
    message: "รายการที่กันไว้มากกว่าที่ใช้ได้ ต้องเพิ่มเงินหรือเลื่อนบางรายการ",
  },
};

function daysInclusive(start: string, end: string): number {
  const [startYear, startMonth, startDay] = start.split("-").map(Number);
  const [endYear, endMonth, endDay] = end.split("-").map(Number);
  const diffMs = Date.UTC(endYear, endMonth - 1, endDay) - Date.UTC(startYear, startMonth - 1, startDay);
  return Math.max(1, Math.round(diffMs / 86_400_000) + 1);
}

export function computeSafeToSpend(
  data: MoneyData,
  today: string = todayString(),
  excludedIds?: ExcludedIds,
): SafeToSpendResult {
  const monthEnd = endOfMonth(today);
  const walletById = new Map(data.wallets.map((wallet) => [wallet.id, wallet]));
  const balances = computeWalletBalances(data, excludedIds);
  let availableSatang = 0;
  let subBalanceSatang = 0;
  for (const balance of balances) {
    availableSatang += balance.balanceSatang;
    const wallet = walletById.get(balance.walletId);
    if (wallet?.kind === "sub") subBalanceSatang += balance.balanceSatang;
  }

  const upcoming: SafeToSpendUpcoming[] = [];
  const seenKeys = new Set<string>();
  for (const occurrence of data.occurrences) {
    if (occurrence.status !== "pending") continue;
    if (occurrence.snapshot.type !== "expense") continue;
    if (occurrence.dueOn > monthEnd) continue;
    const key = `${occurrence.ruleId}:${occurrence.dueOn}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    const walletName = walletById.get(occurrence.snapshot.walletId)?.name;
    const overdue = occurrence.dueOn < today;
    upcoming.push({
      id: occurrence.id,
      dueOn: occurrence.dueOn,
      title: occurrence.snapshot.ruleName,
      typeLabel: `รายจ่ายประจำ${walletName ? ` · ${walletName}` : ""}${overdue ? " · เลยกำหนด" : ""}`,
      amountSatang: occurrence.snapshot.amountSatang,
      walletId: occurrence.snapshot.walletId,
    });
  }

  for (const rule of data.rules) {
    if (rule.type !== "expense" || !rule.isActive || rule.deletedAt) continue;
    let cursor = rule.nextDueOn;
    for (const occurrence of data.occurrences) {
      if (occurrence.ruleId !== rule.id) continue;
      if (occurrence.status !== "pending" && occurrence.status !== "awaiting_split") continue;
      if (occurrence.dueOn > cursor) cursor = occurrence.dueOn;
    }
    while (cursor <= today) cursor = advanceDueDate(cursor, rule.frequency);
    while (cursor <= monthEnd) {
      const key = `${rule.id}:${cursor}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        const walletName = walletById.get(rule.walletId)?.name;
        upcoming.push({
          id: `projected:${rule.id}:${cursor}`,
          dueOn: cursor,
          title: rule.name,
          typeLabel: `รายจ่ายประจำ${walletName ? ` · ${walletName}` : ""}`,
          amountSatang: rule.amountSatang,
          walletId: rule.walletId,
        });
      }
      cursor = advanceDueDate(cursor, rule.frequency);
    }
  }

  upcoming.sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.title.localeCompare(b.title, "th"));

  let reservedRecurringSatang = 0;
  let subUpcomingSatang = 0;
  for (const item of upcoming) {
    reservedRecurringSatang += item.amountSatang;
    if (walletById.get(item.walletId)?.kind === "sub") subUpcomingSatang += item.amountSatang;
  }

  const reservedSubWalletsSatang = subBalanceSatang - subUpcomingSatang;
  const safeSatang = availableSatang - reservedRecurringSatang - reservedSubWalletsSatang;
  const reservedTotal = reservedRecurringSatang + reservedSubWalletsSatang;
  const reservedPercent =
    availableSatang > 0
      ? Math.round((Math.max(0, reservedTotal) * 100) / availableSatang)
      : reservedTotal > 0
        ? 100
        : 0;

  let state: SafeToSpendState = "normal";
  if (safeSatang < 0) state = "negative";
  else if (safeSatang === 0 || reservedPercent >= 80) state = "tight";

  const daysLeft = daysInclusive(today, monthEnd);
  const copy = STATE_COPY[state];
  const summary: SafeToSpendSummary = {
    state,
    periodLabel: `ถึง ${formatThaiDate(monthEnd, true)}`,
    daysLeft,
    availableSatang,
    reservedRecurringSatang,
    reservedSubWalletsSatang,
    safeSatang,
    perDaySatang: safeSatang > 0 ? Math.floor(safeSatang / daysLeft) : 0,
    shortfallSatang: Math.max(0, -safeSatang),
    reservedPercent,
    statusLabel: copy.label,
    statusMessage: copy.message,
  };

  return { summary, upcoming };
}