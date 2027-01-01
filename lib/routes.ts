export const ROUTES = {
  HOME: "/",
  CAPTURE: "/capture",
  HISTORY: "/history",
  PENNORA: "/pennora",
  PENNORA_PLAN: "/pennora/plan",
  PENNORA_MONEY: "/pennora/money",
  PENNORA_MONEY_SUMMARY: "/pennora/money/summary",
  PENNORA_MONEY_WALLETS: "/pennora/money/wallets",
  PENNORA_MONEY_BUDGETS: "/pennora/money/budgets",
  PENNORA_MONEY_RECURRING: "/pennora/money/recurring",
  PENNORA_MONEY_PENDING: "/pennora/money/pending",
  PENNORA_MONEY_CATEGORIES: "/pennora/money/categories",
  PENNORA_MONEY_SETTINGS: "/pennora/money/settings",
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];
