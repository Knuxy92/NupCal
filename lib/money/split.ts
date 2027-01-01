import type { MoneyRuleSplit } from "./types";

export interface ComputedSplit {
  walletId: string;
  amountSatang: number;
}

export function computeSplits(amountSatang: number, splits: MoneyRuleSplit[] | undefined): ComputedSplit[] {
  if (!splits || splits.length === 0) return [];
  return splits.map((split) => ({
    walletId: split.walletId,
    amountSatang:
      split.mode === "fixed"
        ? split.fixedSatang ?? 0
        : Math.floor((amountSatang * (split.percentBps ?? 0)) / 10000),
  }));
}

export function splitTotalSatang(splits: ComputedSplit[]): number {
  return splits.reduce((sum, split) => sum + split.amountSatang, 0);
}
