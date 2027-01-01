export const MONEY_CURRENCY = "THB" as const;
export const MONEY_WEEK_STARTS_ON = 1 as const;

export type MoneyWalletKind = "main" | "sub";
export type MoneyCategoryKind = "income" | "expense";
export type MoneyTransactionType = "income" | "expense" | "transfer";
export type MoneyTransactionOrigin = "manual" | "rule";
export type MoneyBudgetPeriod = "weekly" | "monthly";
export type MoneyRuleType = "topup" | "income" | "expense";
export type MoneyRuleFrequency = "weekly" | "monthly";
export type MoneyRuleConfirmMode = "combined" | "two-step";
export type MoneyOverduePolicy = "stay" | "roll" | "skip";
export type MoneyOccurrenceStatus = "pending" | "awaiting_split" | "completed" | "skipped" | "cancelled";
export type MoneySplitMode = "fixed" | "percent";

export interface MoneySettings {
  id: "default";
  onboardedAt?: number;
  currency: typeof MONEY_CURRENCY;
  weekStartsOn: typeof MONEY_WEEK_STARTS_ON;
  createdAt: number;
  updatedAt: number;
}

export interface MoneyWallet {
  id: string;
  name: string;
  kind: MoneyWalletKind;
  openingBalanceSatang: number;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
}

export interface MoneyCategory {
  id: string;
  name: string;
  nameKey: string;
  kind: MoneyCategoryKind;
  isDefault: boolean;
  isHidden: boolean;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
}

export interface MoneyTransaction {
  id: string;
  type: MoneyTransactionType;
  amountSatang: number;
  occurredOn: string;
  walletId: string;
  fromWalletId?: string;
  toWalletId?: string;
  categoryId: string | null;
  note?: string;
  origin: MoneyTransactionOrigin;
  sourceOccurrenceId?: string;
  postingKey?: string;
  createdAt: number;
  updatedAt: number;
}

export interface MoneyBudget {
  id: string;
  categoryId: string;
  period: MoneyBudgetPeriod;
  limitSatang: number;
  createdAt: number;
  updatedAt: number;
}

export interface MoneyRuleSplit {
  id: string;
  walletId: string;
  mode: MoneySplitMode;
  fixedSatang?: number;
  percentBps?: number;
}

export interface MoneyRule {
  id: string;
  name: string;
  type: MoneyRuleType;
  isActive: boolean;
  frequency: MoneyRuleFrequency;
  nextDueOn: string;
  amountSatang: number;
  walletId: string;
  categoryId?: string | null;
  note?: string;
  splits?: MoneyRuleSplit[];
  confirmMode?: MoneyRuleConfirmMode;
  overduePolicy: MoneyOverduePolicy;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
}

export interface MoneyOccurrenceSnapshot {
  ruleName: string;
  type: MoneyRuleType;
  amountSatang: number;
  walletId: string;
  categoryId?: string | null;
  note?: string;
  confirmMode: MoneyRuleConfirmMode;
  splits: Array<{
    walletId: string;
    amountSatang: number;
  }>;
}

export interface MoneyRuleOccurrence {
  id: string;
  ruleId: string;
  dueOn: string;
  status: MoneyOccurrenceStatus;
  snapshot: MoneyOccurrenceSnapshot;
  confirmedAt?: number;
  splitConfirmedAt?: number;
  skippedAt?: number;
  cancelledAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface MoneyData {
  settings: MoneySettings | null;
  wallets: MoneyWallet[];
  categories: MoneyCategory[];
  transactions: MoneyTransaction[];
  budgets: MoneyBudget[];
  rules: MoneyRule[];
  occurrences: MoneyRuleOccurrence[];
}

export interface MoneyWalletBalance {
  walletId: string;
  openingBalanceSatang: number;
  balanceSatang: number;
}

export interface MoneySummary {
  period: MoneyBudgetPeriod;
  start: string;
  end: string;
  incomeSatang: number;
  expenseSatang: number;
  netSatang: number;
  categories: Array<{
    categoryId: string;
    name: string;
    kind: MoneyCategoryKind;
    totalSatang: number;
  }>;
}

export interface MoneyBudgetProgress {
  budget: MoneyBudget;
  category: MoneyCategory | null;
  spentSatang: number;
  remainingSatang: number;
  percent: number;
  status: "normal" | "near" | "over";
}
