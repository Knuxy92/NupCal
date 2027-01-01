import type {
  MoneyBudgetProgress,
  MoneyBudgetPeriod,
  MoneyCategory,
  MoneyData,
  MoneySummary,
  MoneyTransaction,
  MoneyWalletBalance,
} from "./types";
import { getPeriodRange, todayString } from "./dates";

type ExcludedIds = ReadonlySet<string> | readonly string[];

function toExcludedSet(excludedIds?: ExcludedIds): ReadonlySet<string> | undefined {
  if (!excludedIds) return undefined;
  return new Set<string>(excludedIds);
}

function included(transaction: MoneyTransaction, excludedIds?: ReadonlySet<string>): boolean {
  return !excludedIds?.has(transaction.id);
}

export function computeWalletBalances(
  data: MoneyData,
  excludedIds?: ExcludedIds,
): MoneyWalletBalance[] {
  const excluded = toExcludedSet(excludedIds);
  const balances = new Map<string, MoneyWalletBalance>();
  const orderedWallets = [...data.wallets].sort((a, b) => a.sortOrder - b.sortOrder || a.createdAt - b.createdAt);
  for (const wallet of orderedWallets) {
    balances.set(wallet.id, {
      walletId: wallet.id,
      openingBalanceSatang: wallet.openingBalanceSatang,
      balanceSatang: wallet.openingBalanceSatang,
    });
  }
  for (const tx of data.transactions) {
    if (!included(tx, excluded)) continue;
    if (tx.type === "income") {
      const entry = balances.get(tx.walletId);
      if (entry) entry.balanceSatang += tx.amountSatang;
    } else if (tx.type === "expense") {
      const entry = balances.get(tx.walletId);
      if (entry) entry.balanceSatang -= tx.amountSatang;
    } else {
      const from = tx.fromWalletId ? balances.get(tx.fromWalletId) : undefined;
      const to = tx.toWalletId ? balances.get(tx.toWalletId) : undefined;
      if (from) from.balanceSatang -= tx.amountSatang;
      if (to) to.balanceSatang += tx.amountSatang;
    }
  }
  return [...balances.values()];
}

export function computeTotalBalance(data: MoneyData, excludedIds?: ExcludedIds): number {
  return computeWalletBalances(data, excludedIds).reduce((sum, item) => sum + item.balanceSatang, 0);
}

export function computeSummary(
  data: MoneyData,
  period: MoneyBudgetPeriod,
  reference: string = todayString(),
  excludedIds?: ExcludedIds,
): MoneySummary {
  const excluded = toExcludedSet(excludedIds);
  const { start, end } = getPeriodRange(period, reference);
  const categoryMap = new Map<string, MoneyCategory>(data.categories.map((c) => [c.id, c]));
  const categoryTotals = new Map<string, { categoryId: string; name: string; kind: "income" | "expense"; totalSatang: number }>();
  let incomeSatang = 0;
  let expenseSatang = 0;
  for (const tx of data.transactions) {
    if (!included(tx, excluded)) continue;
    if (tx.occurredOn < start || tx.occurredOn > end) continue;
    if (tx.type === "transfer") continue;
    if (tx.type === "income") incomeSatang += tx.amountSatang;
    if (tx.type === "expense") expenseSatang += tx.amountSatang;
    const categoryId = tx.categoryId ?? "unknown";
    const category = categoryId === "unknown" ? undefined : categoryMap.get(categoryId);
    const existing = categoryTotals.get(categoryId);
    if (existing) {
      existing.totalSatang += tx.amountSatang;
    } else {
      categoryTotals.set(categoryId, {
        categoryId,
        name: category?.name ?? "ไม่ระบุ",
        kind: tx.type === "income" ? "income" : "expense",
        totalSatang: tx.amountSatang,
      });
    }
  }
  return {
    period,
    start,
    end,
    incomeSatang,
    expenseSatang,
    netSatang: incomeSatang - expenseSatang,
    categories: [...categoryTotals.values()].sort((a, b) => b.totalSatang - a.totalSatang),
  };
}

export function computeBudgetProgress(
  data: MoneyData,
  reference: string = todayString(),
  excludedIds?: ExcludedIds,
): MoneyBudgetProgress[] {
  const excluded = toExcludedSet(excludedIds);
  const categoryMap = new Map(data.categories.map((c) => [c.id, c]));
  return data.budgets.map((budget) => {
    const { start, end } = getPeriodRange(budget.period, reference);
    let spentSatang = 0;
    for (const tx of data.transactions) {
      if (!included(tx, excluded)) continue;
      if (tx.type !== "expense" || tx.categoryId !== budget.categoryId) continue;
      if (tx.occurredOn < start || tx.occurredOn > end) continue;
      spentSatang += tx.amountSatang;
    }
    const remainingSatang = budget.limitSatang - spentSatang;
    const percent = budget.limitSatang > 0 ? Math.floor((spentSatang * 100) / budget.limitSatang) : 0;
    const status = spentSatang >= budget.limitSatang ? "over" : spentSatang * 5 >= budget.limitSatang * 4 ? "near" : "normal";
    return {
      budget,
      category: categoryMap.get(budget.categoryId) ?? null,
      spentSatang,
      remainingSatang,
      percent,
      status,
    };
  });
}
