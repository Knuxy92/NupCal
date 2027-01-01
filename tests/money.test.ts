import { describe, expect, test } from "bun:test";
import { MONEY_STORES } from "../lib/db";
import type { MoneyData } from "../lib/money/types";
import type { MoneyTx } from "../lib/money/store";
import {
  addDays,
  addMonthsClamped,
  advanceDueDate,
  endOfWeek,
  getPeriodRange,
  isValidDateString,
  startOfWeek,
  todayString,
} from "../lib/money/dates";
import {
  MAX_THB_SATANG,
  formatPercent,
  formatTHB,
  formatThaiDate,
  parseSignedTHBInput,
  parseTHBInput,
  satangToInput,
} from "../lib/money/format";
import { computeSplits, splitTotalSatang } from "../lib/money/split";
import { computeBudgetProgress, computeSummary, computeTotalBalance, computeWalletBalances } from "../lib/money/selectors";
import {
  clearAllMoneyData,
  completeOnboarding,
  confirmOccurrence,
  createCategory,
  createRule,
  createTransaction,
  createWallet,
  deleteBudget,
  deleteCategory,
  deleteRule,
  deleteTransaction,
  deleteWallet,
  saveBudget,
  seedMoneyData,
  skipOccurrence,
  syncDueRules,
  updateCategory,
  updateRule,
  updateTransaction,
  type RuleInput,
} from "../lib/money/commands";

type StoreName = Parameters<MoneyTx["get"]>[0];

const BASE_DATE = new Date();
BASE_DATE.setHours(12, 0, 0, 0);
const BASE = BASE_DATE.getTime();
const at = (step: number) => BASE + step;

class MemoryTx implements MoneyTx {
  private readonly maps = new Map<string, Map<string, unknown>>();
  constructor() {
    for (const store of Object.values(MONEY_STORES)) this.maps.set(store, new Map());
  }
  private map(store: StoreName): Map<string, unknown> {
    const value = this.maps.get(store);
    if (!value) throw new Error("missing store " + store);
    return value;
  }
  async get<T>(store: StoreName, key: string): Promise<T | undefined> {
    const value = this.map(store).get(key);
    return value === undefined ? undefined : (structuredClone(value) as T);
  }
  async getAll<T>(store: StoreName): Promise<T[]> {
    return Array.from(this.map(store).values()).map((value) => structuredClone(value) as T);
  }
  async put<T>(store: StoreName, value: T): Promise<void> {
    const id = (value as { id?: string }).id;
    if (!id) throw new Error("value without id");
    this.map(store).set(id, structuredClone(value));
  }
  async delete(store: StoreName, key: string): Promise<void> {
    this.map(store).delete(key);
  }
  async getAllMoneyData(): Promise<MoneyData> {
    return {
      settings: (await this.get(MONEY_STORES.settings, "default")) ?? null,
      wallets: await this.getAll(MONEY_STORES.wallets),
      categories: await this.getAll(MONEY_STORES.categories),
      transactions: await this.getAll(MONEY_STORES.transactions),
      budgets: await this.getAll(MONEY_STORES.budgets),
      rules: await this.getAll(MONEY_STORES.rules),
      occurrences: await this.getAll(MONEY_STORES.occurrences),
    };
  }
}

async function cashSetup(openings = { main: 100000, sub: 50000 }) {
  const tx = new MemoryTx();
  const seeded = await seedMoneyData(tx, at(1000));
  const main = await createWallet(tx, { name: "กระเป๋าหลัก", kind: "main", openingBalanceSatang: openings.main }, at(1100));
  const sub = await createWallet(tx, { name: "กระเป๋าออม", kind: "sub", openingBalanceSatang: openings.sub }, at(1200));
  const income = seeded.categories.find((item) => item.kind === "income" && item.name === "เงินค่าขนม")!;
  const expense = seeded.categories.find((item) => item.kind === "expense" && item.name === "อาหาร")!;
  const otherExpense = seeded.categories.find((item) => item.kind === "expense" && item.name === "อื่นๆ")!;
  return { tx, main, sub, income, expense, otherExpense };
}

describe("money dates", () => {
  test("validates real local calendar dates", () => {
    expect(isValidDateString("2028-02-29")).toBe(true);
    expect(isValidDateString("2027-02-29")).toBe(false);
    expect(isValidDateString("2027-13-01")).toBe(false);
    expect(isValidDateString("2027-1-1")).toBe(false);
  });

  test("uses Monday as week start and calendar month ranges", () => {
    expect(startOfWeek("2027-01-01")).toBe("2026-12-28");
    expect(endOfWeek("2027-01-01")).toBe("2027-01-03");
    expect(startOfWeek("2027-01-03")).toBe("2026-12-28");
    expect(getPeriodRange("monthly", "2027-01-31")).toEqual({ start: "2027-01-01", end: "2027-01-31" });
    expect(getPeriodRange("weekly", "2027-01-01")).toEqual({ start: "2026-12-28", end: "2027-01-03" });
  });

  test("clamps monthly advancement to month end", () => {
    expect(advanceDueDate("2027-01-31", "monthly")).toBe("2027-02-28");
    expect(advanceDueDate("2028-01-31", "monthly")).toBe("2028-02-29");
    expect(advanceDueDate("2027-01-31", "weekly")).toBe("2027-02-07");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
  });
});

describe("money format and parsing", () => {
  test("formats satang as THB inputs and display amounts", () => {
    expect(satangToInput(0)).toBe("0");
    expect(satangToInput(123456)).toBe("1234.56");
    expect(satangToInput(-505)).toBe("-5.05");
    expect(formatTHB(123456)).toBe("1,234.56 ฿");
    expect(formatTHB(10000, { showSymbol: false })).toBe("100");
    expect(formatTHB(10000, { signed: true })).toBe("+100 ฿");
    expect(formatTHB(-5050)).toBe("-50.50 ฿");
  });

  test("parses positive and signed THB input strictly", () => {
    expect(parseTHBInput("1,234.5")).toEqual({ ok: true, satang: 123450 });
    expect(parseTHBInput("")).toEqual({ ok: false, error: "กรอกจำนวนเงิน" });
    expect(parseTHBInput("0")).toEqual({ ok: false, error: "จำนวนเงินต้องมากกว่า 0" });
    expect(parseTHBInput("12.345").ok).toBe(false);
    expect(parseTHBInput("10000000").ok).toBe(false);
    expect(parseTHBInput(String(MAX_THB_SATANG / 100)).ok).toBe(true);
    expect(parseSignedTHBInput("-1,234.50")).toEqual({ ok: true, satang: -123450 });
    expect(parseSignedTHBInput("0")).toEqual({ ok: true, satang: 0 });
    expect(parseSignedTHBInput("-0.00")).toEqual({ ok: true, satang: 0 });
    expect(parseSignedTHBInput("abc").ok).toBe(false);
    expect(parseSignedTHBInput("10000000").ok).toBe(false);
  });

  test("formats Thai dates and percentages", () => {
    expect(formatThaiDate("2027-01-01")).toBe("1 ม.ค.");
    expect(formatThaiDate("2027-01-01", true)).toBe("1 ม.ค. 2570");
    expect(formatPercent(8050)).toBe("80.5%");
    expect(formatPercent(10000)).toBe("100%");
    expect(formatPercent(1234)).toBe("12.34%");
    expect(formatPercent(1250)).toBe("12.5%");
  });
});

describe("money split", () => {
  test("splits top-up amount by fixed baht and floored percent", () => {
    const splits = computeSplits(10000, [
      { id: "a", walletId: "w1", mode: "fixed", fixedSatang: 3000 },
      { id: "b", walletId: "w2", mode: "percent", percentBps: 2500 },
    ]);
    expect(splits).toEqual([
      { walletId: "w1", amountSatang: 3000 },
      { walletId: "w2", amountSatang: 2500 },
    ]);
    expect(splitTotalSatang(splits)).toBe(5500);
    expect(computeSplits(101, [{ id: "c", walletId: "w3", mode: "percent", percentBps: 3333 }])).toEqual([
      { walletId: "w3", amountSatang: 33 },
    ]);
    expect(computeSplits(1000, [])).toEqual([]);
  });
});

describe("money commands and selectors", () => {
  test("seeds settings and default categories once", async () => {
    const tx = new MemoryTx();
    const first = await seedMoneyData(tx, at(1000));
    expect(first.settings).toMatchObject({ id: "default", currency: "THB", weekStartsOn: 1, createdAt: at(1000), updatedAt: at(1000) });
    expect(first.categories.filter((item) => item.kind === "income")).toHaveLength(3);
    expect(first.categories.filter((item) => item.kind === "expense")).toHaveLength(6);
    const second = await seedMoneyData(tx, at(2000));
    expect(second.categories).toHaveLength(9);
    expect(second.settings?.updatedAt).toBe(at(1000));
  });

  test("completes onboarding with main wallet, sub-wallets, and budget", async () => {
    const tx = new MemoryTx();
    const seeded = await seedMoneyData(tx, at(1000));
    const food = seeded.categories.find((item) => item.name === "อาหาร")!;
    await completeOnboarding(tx, {
      mainWalletName: "กระเป๋าหลัก",
      mainOpeningBalanceSatang: 250000,
      subWallets: [{ name: "เงินออม", openingBalanceSatang: 50000 }, { name: "เงินสด" }],
      budgets: [{ categoryId: food.id, period: "monthly", limitSatang: 300000 }],
    }, at(2000));
    const data = await tx.getAllMoneyData();
    expect(data.wallets).toHaveLength(3);
    expect(data.wallets.filter((item) => item.kind === "main")).toHaveLength(1);
    expect(data.budgets).toHaveLength(1);
    expect(data.settings?.onboardedAt).toBe(at(2000));
    expect(computeTotalBalance(data)).toBe(300000);
    await expect(completeOnboarding(tx, { mainWalletName: "อีกใบ" })).rejects.toThrow("ตั้งค่ากระเป๋าหลักไปแล้ว");
  });

  test("enforces wallet uniqueness, main count, and signed opening balances", async () => {
    const tx = new MemoryTx();
    await seedMoneyData(tx, at(1000));
    await createWallet(tx, { name: "Main", kind: "main", openingBalanceSatang: -5000 }, at(1100));
    await expect(createWallet(tx, { name: "main", kind: "sub" })).rejects.toThrow("มีชื่อกระเป๋านี้อยู่แล้ว");
    await expect(createWallet(tx, { name: "Second", kind: "main" })).rejects.toThrow("มีกระเป๋าหลักอยู่แล้ว");
    const sub = await createWallet(tx, { name: "เงินติดลบ", kind: "sub", openingBalanceSatang: -2000 }, at(1200));
    expect(sub.openingBalanceSatang).toBe(-2000);
  });

  test("posts income, expense, and transfers with transfers excluded from summaries", async () => {
    const { tx, main, sub, income, expense } = await cashSetup();
    const today = todayString();
    await createTransaction(tx, { type: "income", amountSatang: 200000, occurredOn: today, walletId: main.id, categoryId: income.id }, {}, at(2000));
    await createTransaction(tx, { type: "expense", amountSatang: 150000, occurredOn: today, walletId: sub.id, categoryId: expense.id }, {}, at(2100));
    await createTransaction(tx, { type: "transfer", amountSatang: 30000, occurredOn: today, fromWalletId: main.id, toWalletId: sub.id }, {}, at(2200));
    const data = await tx.getAllMoneyData();
    const balances = computeWalletBalances(data);
    expect(balances).toEqual([
      { walletId: main.id, openingBalanceSatang: 100000, balanceSatang: 270000 },
      { walletId: sub.id, openingBalanceSatang: 50000, balanceSatang: -70000 },
    ]);
    expect(computeTotalBalance(data)).toBe(200000);
    const summary = computeSummary(data, "monthly", today);
    expect(summary.incomeSatang).toBe(200000);
    expect(summary.expenseSatang).toBe(150000);
    expect(summary.netSatang).toBe(50000);
    expect(summary.categories).toHaveLength(2);
    expect(computeWalletBalances(data, [data.transactions[1].id])[1].balanceSatang).toBe(80000);
  });

  test("validates manual transactions and deduplicates postingKey", async () => {
    const { tx, main, sub, income, expense } = await cashSetup();
    const today = todayString();
    await expect(createTransaction(tx, { type: "income", amountSatang: 1000, occurredOn: today, walletId: sub.id, categoryId: income.id })).rejects.toThrow();
    await expect(createTransaction(tx, { type: "expense", amountSatang: 1000, occurredOn: today, walletId: main.id, categoryId: income.id })).rejects.toThrow();
    await expect(createTransaction(tx, { type: "transfer", amountSatang: 1000, occurredOn: today, fromWalletId: main.id, toWalletId: main.id })).rejects.toThrow("ต้องไม่ใช่ใบเดียวกัน");
    await expect(createTransaction(tx, { type: "transfer", amountSatang: 1000, occurredOn: today, fromWalletId: main.id, toWalletId: sub.id, categoryId: expense.id })).rejects.toThrow("ไม่ต้องเลือกหมวด");
    await expect(createTransaction(tx, { type: "expense", amountSatang: 1000, occurredOn: addDays(today, 1), walletId: main.id, categoryId: expense.id })).rejects.toThrow("ล่วงหน้า");
    await expect(createTransaction(tx, { type: "expense", amountSatang: 0, occurredOn: today, walletId: main.id, categoryId: expense.id })).rejects.toThrow();
    const first = await createTransaction(tx, { type: "expense", amountSatang: 2000, occurredOn: today, walletId: main.id, categoryId: expense.id, postingKey: "k1" }, {}, at(3000));
    const duplicate = await createTransaction(tx, { type: "expense", amountSatang: 9999, occurredOn: today, walletId: main.id, categoryId: expense.id, postingKey: "k1" }, {}, at(4000));
    expect(duplicate.id).toBe(first.id);
    expect((await tx.getAllMoneyData()).transactions).toHaveLength(1);
  });

  test("updates and deletes manual transactions with version checks and protects rule entries", async () => {
    const { tx, main, expense } = await cashSetup();
    const today = todayString();
    const created = await createTransaction(tx, { type: "expense", amountSatang: 2000, occurredOn: today, walletId: main.id, categoryId: expense.id, note: "ข้าว" }, {}, at(3000));
    const updated = await updateTransaction(tx, { id: created.id, expectedUpdatedAt: created.updatedAt, type: "expense", amountSatang: 2500, occurredOn: today, walletId: main.id, categoryId: expense.id, note: "ข้าวเที่ยง" }, at(3500));
    expect(updated.amountSatang).toBe(2500);
    expect(updated.note).toBe("ข้าวเที่ยง");
    await expect(updateTransaction(tx, { id: created.id, expectedUpdatedAt: created.updatedAt, type: "expense", amountSatang: 3000, occurredOn: today, walletId: main.id, categoryId: expense.id })).rejects.toThrow("ถูกแก้ไข");
    await expect(deleteTransaction(tx, { id: created.id, expectedUpdatedAt: created.updatedAt })).rejects.toThrow("ถูกแก้ไข");
    await deleteTransaction(tx, { id: created.id, expectedUpdatedAt: updated.updatedAt });
    await deleteTransaction(tx, { id: created.id, expectedUpdatedAt: updated.updatedAt });
    const ruleTx = await createTransaction(tx, { type: "expense", amountSatang: 1000, occurredOn: today, walletId: main.id, categoryId: expense.id }, { origin: "rule", postingKey: "rule:1" }, at(4000));
    await expect(updateTransaction(tx, { id: ruleTx.id, expectedUpdatedAt: ruleTx.updatedAt, type: "expense", amountSatang: 1200, occurredOn: today, walletId: main.id, categoryId: expense.id })).rejects.toThrow("รายการประจำ");
    await expect(deleteTransaction(tx, { id: ruleTx.id, expectedUpdatedAt: ruleTx.updatedAt })).rejects.toThrow("รายการประจำ");
  });

  test("deletes only empty zero-balance sub-wallets", async () => {
    const { tx, main, sub, expense } = await cashSetup();
    await expect(deleteWallet(tx, { id: main.id, expectedUpdatedAt: main.updatedAt })).rejects.toThrow("กระเป๋าหลัก");
    await expect(deleteWallet(tx, { id: sub.id, expectedUpdatedAt: sub.updatedAt })).rejects.toThrow("ยอดเงิน");
    await createTransaction(tx, { type: "transfer", amountSatang: 50000, occurredOn: todayString(), fromWalletId: main.id, toWalletId: sub.id }, {}, at(3000));
    const data = await tx.getAllMoneyData();
    const emptied = data.wallets.find((item) => item.id === sub.id)!;
    await expect(deleteWallet(tx, { id: sub.id, expectedUpdatedAt: emptied.updatedAt })).rejects.toThrow();
    const unused = await createWallet(tx, { name: "ว่าง", kind: "sub" }, at(4000));
    await deleteWallet(tx, { id: unused.id, expectedUpdatedAt: unused.updatedAt });
    expect((await tx.getAllMoneyData()).wallets.some((item) => item.id === unused.id)).toBe(false);
    expect(expense.id).toBeTruthy();
  });

  test("requires reassigning referenced category and updates transactions", async () => {
    const { tx, main, expense, otherExpense } = await cashSetup();
    const today = todayString();
    const category = await createCategory(tx, { name: "กาแฟ", kind: "expense" }, at(2000));
    const created = await createTransaction(tx, { type: "expense", amountSatang: 5000, occurredOn: today, walletId: main.id, categoryId: category.id }, {}, at(2100));
    await expect(deleteCategory(tx, { id: category.id, expectedUpdatedAt: category.updatedAt })).rejects.toThrow("ต้องเลือกหมวดใหม่");
    const budget = await saveBudget(tx, { categoryId: category.id, period: "monthly", limitSatang: 100000 }, at(2200));
    await deleteCategory(tx, { id: category.id, reassignToId: expense.id, expectedUpdatedAt: category.updatedAt }, at(2300));
    const data = await tx.getAllMoneyData();
    expect(data.categories.some((item) => item.id === category.id)).toBe(false);
    expect(data.budgets.some((item) => item.id === budget.id)).toBe(false);
    expect(data.transactions.find((item) => item.id === created.id)?.categoryId).toBe(expense.id);
    const unreferenced = await createCategory(tx, { name: "ชา", kind: "expense" }, at(2400));
    await deleteCategory(tx, { id: unreferenced.id, expectedUpdatedAt: unreferenced.updatedAt });
    const fresh = await createCategory(tx, { name: "ของหวาน", kind: "expense" }, at(2500));
    await createTransaction(tx, { type: "expense", amountSatang: 1000, occurredOn: today, walletId: main.id, categoryId: fresh.id }, {}, at(2600));
    await saveBudget(tx, { categoryId: fresh.id, period: "monthly", limitSatang: 200000 }, at(2700));
    await saveBudget(tx, { categoryId: otherExpense.id, period: "monthly", limitSatang: 200000 }, at(2800));
    await expect(deleteCategory(tx, { id: fresh.id, reassignToId: otherExpense.id, expectedUpdatedAt: fresh.updatedAt })).rejects.toThrow("งบประมาณรอบเดียวกัน");
  });

  test("prevents hiding the last visible category of a kind", async () => {
    const tx = new MemoryTx();
    const seeded = await seedMoneyData(tx, at(1000));
    const incomes = seeded.categories.filter((item) => item.kind === "income");
    let last = incomes[0];
    for (const category of incomes.slice(1)) {
      await updateCategory(tx, { id: category.id, name: category.name, isHidden: true, expectedUpdatedAt: category.updatedAt }, at(2000));
    }
    const latest = (await tx.getAllMoneyData()).categories.find((item) => item.id === incomes[0].id)!;
    await expect(updateCategory(tx, { id: latest.id, name: latest.name, isHidden: true, expectedUpdatedAt: latest.updatedAt })).rejects.toThrow();
    last = latest;
    expect(last.isHidden).toBe(false);
  });

  test("manages budgets and computes 80%/100% progress thresholds", async () => {
    const { tx, main, expense, otherExpense } = await cashSetup();
    const today = todayString();
    const weekly = await saveBudget(tx, { categoryId: expense.id, period: "weekly", limitSatang: 50000 }, at(2000));
    const monthly = await saveBudget(tx, { categoryId: expense.id, period: "monthly", limitSatang: 100000 }, at(2100));
    await expect(saveBudget(tx, { categoryId: expense.id, period: "monthly", limitSatang: 90000 })).rejects.toThrow("มีงบประมาณรอบนี้อยู่แล้ว");
    await expect(saveBudget(tx, { categoryId: expense.id, period: "weekly", limitSatang: 90000 })).rejects.toThrow("มีงบประมาณรอบนี้อยู่แล้ว");
    const tx1 = await createTransaction(tx, { type: "expense", amountSatang: 79999, occurredOn: today, walletId: main.id, categoryId: expense.id }, {}, at(3000));
    let progress = computeBudgetProgress(await tx.getAllMoneyData(), today).find((item) => item.budget.id === monthly.id)!;
    expect(progress).toMatchObject({ spentSatang: 79999, remainingSatang: 20001, percent: 79, status: "normal" });
    const tx2 = await createTransaction(tx, { type: "expense", amountSatang: 1, occurredOn: today, walletId: main.id, categoryId: expense.id }, {}, at(3100));
    progress = computeBudgetProgress(await tx.getAllMoneyData(), today).find((item) => item.budget.id === monthly.id)!;
    expect(progress).toMatchObject({ spentSatang: 80000, percent: 80, status: "near" });
    await createTransaction(tx, { type: "expense", amountSatang: 20000, occurredOn: today, walletId: main.id, categoryId: expense.id }, {}, at(3200));
    progress = computeBudgetProgress(await tx.getAllMoneyData(), today).find((item) => item.budget.id === monthly.id)!;
    expect(progress).toMatchObject({ spentSatang: 100000, remainingSatang: 0, percent: 100, status: "over" });
    expect(computeBudgetProgress(await tx.getAllMoneyData(), today, [tx1.id, tx2.id]).find((item) => item.budget.id === monthly.id)?.spentSatang).toBe(20000);
    await createTransaction(tx, { type: "expense", amountSatang: 9999, occurredOn: today, walletId: main.id, categoryId: otherExpense.id }, {}, at(3300));
    expect(computeBudgetProgress(await tx.getAllMoneyData(), today).find((item) => item.budget.id === monthly.id)?.spentSatang).toBe(100000);
    const updated = await saveBudget(tx, { id: monthly.id, categoryId: expense.id, period: "monthly", limitSatang: 200000, expectedUpdatedAt: monthly.updatedAt }, at(4000));
    expect(updated.limitSatang).toBe(200000);
    await expect(saveBudget(tx, { id: monthly.id, categoryId: expense.id, period: "monthly", limitSatang: 300000, expectedUpdatedAt: monthly.updatedAt })).rejects.toThrow("ถูกแก้ไข");
    await deleteBudget(tx, { id: weekly.id, expectedUpdatedAt: weekly.updatedAt });
    await deleteBudget(tx, { id: weekly.id, expectedUpdatedAt: weekly.updatedAt });
    expect((await tx.getAllMoneyData()).budgets.map((item) => item.id)).toEqual([monthly.id]);
  });

  test("rolls over a monthly budget period without carrying spending", async () => {
    const { tx, main, expense } = await cashSetup();
    const today = todayString();
    const range = getPeriodRange("monthly", today);
    const nextMonthRef = addMonthsClamped(range.start, 1);
    const budget = await saveBudget(tx, { categoryId: expense.id, period: "monthly", limitSatang: 100000 }, at(2000));
    await createTransaction(tx, { type: "expense", amountSatang: 60000, occurredOn: today, walletId: main.id, categoryId: expense.id }, {}, at(3000));
    const current = computeBudgetProgress(await tx.getAllMoneyData(), today).find((item) => item.budget.id === budget.id)!;
    const next = computeBudgetProgress(await tx.getAllMoneyData(), nextMonthRef).find((item) => item.budget.id === budget.id)!;
    expect(current.spentSatang).toBe(60000);
    expect(next.spentSatang).toBe(0);
  });
});

describe("money recurring rules and occurrences", () => {
  const topupRule = (mainId: string, subA: string, subB: string, extra: Partial<RuleInput> = {}): RuleInput => ({
    name: "เติมเงินประจำ",
    type: "topup",
    frequency: "weekly",
    nextDueOn: todayString(),
    amountSatang: 100000,
    walletId: mainId,
    splits: [
      { walletId: subA, mode: "fixed", fixedSatang: 30000 },
      { walletId: subB, mode: "percent", percentBps: 2000 },
    ],
    confirmMode: "combined",
    overduePolicy: "stay",
    ...extra,
  });

  test("validates rule targets, split totals, and category kinds", async () => {
    const { tx, main, sub, income, expense } = await cashSetup();
    await expect(createRule(tx, topupRule(main.id, sub.id, main.id))).rejects.toThrow("กระเป๋าย่อย");
    await expect(createRule(tx, topupRule(main.id, sub.id, sub.id))).rejects.toThrow("ซ้ำ");
    await expect(createRule(tx, topupRule(main.id, sub.id, sub.id, { splits: [{ walletId: sub.id, mode: "percent", percentBps: 10001 }] }))).rejects.toThrow();
    await expect(createRule(tx, topupRule(main.id, sub.id, sub.id, { splits: [{ walletId: sub.id, mode: "fixed", fixedSatang: 100001 }] }))).rejects.toThrow("เกินยอด");
    await expect(createRule(tx, { name: "ผิดประเภท", type: "expense", frequency: "monthly", nextDueOn: todayString(), amountSatang: 1000, walletId: main.id, categoryId: income.id, overduePolicy: "stay" })).rejects.toThrow("รายจ่าย");
    const rule = await createRule(tx, { name: "เงินเดือน", type: "income", frequency: "monthly", nextDueOn: todayString(), amountSatang: 500000, walletId: main.id, categoryId: income.id, overduePolicy: "stay" });
    expect(rule.isActive).toBe(true);
    expect(rule.categoryId).toBe(income.id);
    expect(expense.id).toBeTruthy();
  });

  test("syncs due rules, confirms combined top-up with splits once", async () => {
    const { tx, main, sub, expense } = await cashSetup({ main: 0, sub: 0 });
    const sub2 = await createWallet(tx, { name: "เที่ยว", kind: "sub" }, at(1200));
    const today = todayString();
    const rule = await createRule(tx, topupRule(main.id, sub.id, sub2.id), at(2000));
    let data = await syncDueRules(tx, today, at(3000));
    const occurrences = data.occurrences.filter((item) => item.ruleId === rule.id);
    expect(occurrences).toHaveLength(1);
    expect(occurrences[0].status).toBe("pending");
    expect(occurrences[0].snapshot.splits.map((item) => item.amountSatang)).toEqual([30000, 20000]);
    data = await syncDueRules(tx, today, at(3500));
    expect(data.occurrences.filter((item) => item.ruleId === rule.id)).toHaveLength(1);
    const result = await confirmOccurrence(tx, { id: occurrences[0].id, expectedUpdatedAt: occurrences[0].updatedAt }, at(4000));
    expect(result.occurrence.status).toBe("completed");
    expect(result.created.map((item) => item.type).sort()).toEqual(["income", "transfer", "transfer"]);
    data = await tx.getAllMoneyData();
    expect(computeWalletBalances(data)).toEqual([
      { walletId: main.id, openingBalanceSatang: 0, balanceSatang: 50000 },
      { walletId: sub.id, openingBalanceSatang: 0, balanceSatang: 30000 },
      { walletId: sub2.id, openingBalanceSatang: 0, balanceSatang: 20000 },
    ]);
    expect(data.rules.find((item) => item.id === rule.id)?.nextDueOn).toBe(addDays(today, 7));
    expect(computeSummary(data, "weekly", today)).toMatchObject({ incomeSatang: 100000, expenseSatang: 0, netSatang: 100000 });
    await expect(confirmOccurrence(tx, { id: occurrences[0].id })).rejects.toThrow("ยืนยันไม่ได้แล้ว");
    await expect(deleteTransaction(tx, { id: result.created[0].id, expectedUpdatedAt: result.created[0].updatedAt })).rejects.toThrow("รายการประจำ");
    expect(expense.id).toBeTruthy();
  });

  test("handles two-step top-up confirmation and blocks duplicate splits", async () => {
    const { tx, main, sub } = await cashSetup({ main: 0, sub: 0 });
    const today = todayString();
    const rule = await createRule(tx, topupRule(main.id, sub.id, sub.id, {
      confirmMode: "two-step",
      splits: [{ walletId: sub.id, mode: "percent", percentBps: 2500 }],
    }), at(2000));
    let data = await syncDueRules(tx, today, at(3000));
    const occurrence = data.occurrences.find((item) => item.ruleId === rule.id)!;
    const first = await confirmOccurrence(tx, { id: occurrence.id }, at(4000));
    expect(first.occurrence.status).toBe("awaiting_split");
    expect(first.created).toHaveLength(1);
    expect(first.created[0]).toMatchObject({ type: "income", amountSatang: 100000, walletId: main.id });
    data = await tx.getAllMoneyData();
    expect(data.rules.find((item) => item.id === rule.id)?.nextDueOn).toBe(today);
    expect(data.occurrences.filter((item) => item.ruleId === rule.id)).toHaveLength(1);
    await syncDueRules(tx, today, at(4500));
    expect((await tx.getAllMoneyData()).occurrences.filter((item) => item.ruleId === rule.id)).toHaveLength(1);
    const second = await confirmOccurrence(tx, { id: occurrence.id }, at(5000));
    expect(second.occurrence.status).toBe("completed");
    expect(second.created).toHaveLength(1);
    expect(second.created[0]).toMatchObject({ type: "transfer", amountSatang: 25000, fromWalletId: main.id, toWalletId: sub.id });
    data = await tx.getAllMoneyData();
    expect(data.transactions).toHaveLength(2);
    expect(data.rules.find((item) => item.id === rule.id)?.nextDueOn).toBe(addDays(today, 7));
    await expect(confirmOccurrence(tx, { id: occurrence.id }, at(6000))).rejects.toThrow("ยืนยันไม่ได้แล้ว");
  });

  test("confirms expense and income rules into the correct wallet and category", async () => {
    const { tx, main, income, expense } = await cashSetup({ main: 100000, sub: 0 });
    const today = todayString();
    const expenseRule = await createRule(tx, {
      name: "ค่าเน็ต",
      type: "expense",
      frequency: "monthly",
      nextDueOn: today,
      amountSatang: 45000,
      walletId: main.id,
      categoryId: expense.id,
      overduePolicy: "stay",
    }, at(2000));
    const incomeRule = await createRule(tx, {
      name: "เงินเดือน",
      type: "income",
      frequency: "monthly",
      nextDueOn: today,
      amountSatang: 500000,
      walletId: main.id,
      categoryId: income.id,
      overduePolicy: "stay",
    }, at(2100));
    const data = await syncDueRules(tx, today, at(3000));
    for (const rule of [expenseRule, incomeRule]) {
      const occurrence = data.occurrences.find((item) => item.ruleId === rule.id)!;
      await confirmOccurrence(tx, { id: occurrence.id }, at(4000));
    }
    const finalData = await tx.getAllMoneyData();
    const expenseTx = finalData.transactions.find((item) => item.type === "expense")!;
    const incomeTx = finalData.transactions.find((item) => item.type === "income")!;
    expect(expenseTx).toMatchObject({ amountSatang: 45000, walletId: main.id, categoryId: expense.id, origin: "rule" });
    expect(incomeTx).toMatchObject({ amountSatang: 500000, walletId: main.id, categoryId: income.id, origin: "rule" });
    expect(computeWalletBalances(finalData)[0].balanceSatang).toBe(555000);
  });

  test("applies overdue policies stay, roll, and skip correctly", async () => {
    const setupRule = async (policy: "stay" | "roll" | "skip") => {
      const { tx, main, expense } = await cashSetup({ main: 0, sub: 0 });
      const due = todayString();
      const rule = await createRule(tx, {
        name: "ทดสอบ " + policy,
        type: "expense",
        frequency: "weekly",
        nextDueOn: due,
        amountSatang: 1000,
        walletId: main.id,
        categoryId: expense.id,
        overduePolicy: policy,
      }, at(2000));
      return { tx, rule, due };
    };

    const stay = await setupRule("stay");
    let data = await syncDueRules(stay.tx, addDays(stay.due, 5), at(3000));
    expect(data.occurrences).toHaveLength(1);
    expect(data.occurrences[0].status).toBe("pending");
    expect(data.rules.find((item) => item.id === stay.rule.id)?.nextDueOn).toBe(stay.due);
    data = await syncDueRules(stay.tx, addDays(stay.due, 5), at(3500));
    expect(data.occurrences).toHaveLength(1);

    const roll = await setupRule("roll");
    data = await syncDueRules(roll.tx, addDays(roll.due, 8), at(3000));
    const rollOccurrences = data.occurrences.filter((item) => item.ruleId === roll.rule.id);
    expect(rollOccurrences.map((item) => item.dueOn)).toEqual([roll.due, addDays(roll.due, 7)]);
    expect(rollOccurrences.every((item) => item.status === "skipped")).toBe(true);
    expect(data.rules.find((item) => item.id === roll.rule.id)?.nextDueOn).toBe(addDays(roll.due, 14));

    const skip = await setupRule("skip");
    data = await syncDueRules(skip.tx, addDays(skip.due, 8), at(3000));
    const skipOccurrences = data.occurrences.filter((item) => item.ruleId === skip.rule.id);
    expect(skipOccurrences).toHaveLength(1);
    expect(skipOccurrences[0].status).toBe("skipped");
    expect(data.rules.find((item) => item.id === skip.rule.id)?.nextDueOn).toBe(addDays(skip.due, 14));
  });

  test("skips pending occurrence manually and advances rule", async () => {
    const { tx, main, expense } = await cashSetup();
    const today = todayString();
    const rule = await createRule(tx, {
      name: "ประกัน",
      type: "expense",
      frequency: "monthly",
      nextDueOn: today,
      amountSatang: 20000,
      walletId: main.id,
      categoryId: expense.id,
      overduePolicy: "stay",
    }, at(2000));
    const data = await syncDueRules(tx, today, at(3000));
    const occurrence = data.occurrences.find((item) => item.ruleId === rule.id)!;
    const skipped = await skipOccurrence(tx, { id: occurrence.id, expectedUpdatedAt: occurrence.updatedAt }, at(4000));
    expect(skipped.status).toBe("skipped");
    const after = await tx.getAllMoneyData();
    expect(after.rules.find((item) => item.id === rule.id)?.nextDueOn).toBe(advanceDueDate(today, "monthly"));
    expect(after.transactions).toHaveLength(0);
    await expect(skipOccurrence(tx, { id: occurrence.id })).rejects.toThrow("ข้ามได้เฉพาะ");
  });

  test("pausing or deleting a rule cancels pending occurrences", async () => {
    const { tx, main, expense } = await cashSetup();
    const today = todayString();
    const base: RuleInput = {
      name: "ค่าบ้าน",
      type: "expense",
      frequency: "monthly",
      nextDueOn: today,
      amountSatang: 300000,
      walletId: main.id,
      categoryId: expense.id,
      overduePolicy: "stay",
    };
    const rule = await createRule(tx, base, at(2000));
    await syncDueRules(tx, today, at(3000));
    const paused = await updateRule(tx, { ...base, id: rule.id, isActive: false, expectedUpdatedAt: rule.updatedAt }, at(4000));
    expect(paused.isActive).toBe(false);
    let data = await tx.getAllMoneyData();
    expect(data.occurrences.find((item) => item.ruleId === rule.id)?.status).toBe("cancelled");
    data = await syncDueRules(tx, today, at(5000));
    expect(data.occurrences.filter((item) => item.ruleId === rule.id && item.status === "pending")).toHaveLength(0);
    const laterDue = addDays(today, 7);
    const active = await updateRule(tx, { ...base, id: rule.id, nextDueOn: laterDue, isActive: true, expectedUpdatedAt: paused.updatedAt }, at(6000));
    await syncDueRules(tx, laterDue, at(7000));
    data = await tx.getAllMoneyData();
    const pending = data.occurrences.find((item) => item.ruleId === rule.id && item.status === "pending")!;
    expect(pending).toBeTruthy();
    const beforeDelete = data.rules.find((item) => item.id === rule.id)!;
    await deleteRule(tx, { id: rule.id, expectedUpdatedAt: beforeDelete.updatedAt }, at(8000));
    data = await tx.getAllMoneyData();
    const deletedRule = data.rules.find((item) => item.id === rule.id)!;
    expect(deletedRule.deletedAt).toBe(at(8000));
    expect(deletedRule.isActive).toBe(false);
    expect(data.occurrences.find((item) => item.id === pending.id)?.status).toBe("cancelled");
    expect(active.isActive).toBe(true);
  });

  test("clears all money data across stores", async () => {
    const { tx, main, expense } = await cashSetup();
    const today = todayString();
    await createTransaction(tx, { type: "expense", amountSatang: 1000, occurredOn: today, walletId: main.id, categoryId: expense.id }, {}, at(2000));
    await saveBudget(tx, { categoryId: expense.id, period: "monthly", limitSatang: 10000 }, at(2100));
    await clearAllMoneyData(tx);
    const data = await tx.getAllMoneyData();
    expect(data.settings).toBeNull();
    expect(data.wallets).toHaveLength(0);
    expect(data.categories).toHaveLength(0);
    expect(data.transactions).toHaveLength(0);
    expect(data.budgets).toHaveLength(0);
    expect(data.rules).toHaveLength(0);
    expect(data.occurrences).toHaveLength(0);
  });
});
