import { MAX_THB_SATANG } from "./format";
import {
  advanceDueDate,
  isValidDateString,
  todayString,
} from "./dates";
import { computeSplits } from "./split";
import type {
  MoneyBudget,
  MoneyBudgetPeriod,
  MoneyCategory,
  MoneyCategoryKind,
  MoneyData,
  MoneyOccurrenceSnapshot,
  MoneyOverduePolicy,
  MoneyRule,
  MoneyRuleConfirmMode,
  MoneyRuleFrequency,
  MoneyRuleOccurrence,
  MoneyRuleSplit,
  MoneyRuleType,
  MoneySettings,
  MoneyTransaction,
  MoneyTransactionOrigin,
  MoneyTransactionType,
  MoneyWallet,
  MoneyWalletKind,
} from "./types";
import type { MoneyTx } from "./store";

export const MONEY_LIMITS = {
  nameLength: 40,
  noteLength: 120,
  amountSatang: MAX_THB_SATANG,
};

export const DEFAULT_CATEGORY_NAMES: Record<MoneyCategoryKind, string[]> = {
  income: ["เงินค่าขนม", "เงินพิเศษ", "อื่นๆ"],
  expense: ["อาหาร", "เดินทาง", "ของใช้", "การศึกษา", "บันเทิง", "อื่นๆ"],
};

export class MoneyCommandError extends Error {
  readonly field?: string;
  constructor(message: string, field?: string) {
    super(message);
    this.name = "MoneyCommandError";
    this.field = field;
  }
}

export function newMoneyId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function normalizeNameKey(name: string): string {
  return name.trim().toLocaleLowerCase("th-TH");
}

function nextTimestamp(prevUpdatedAt: number, now: number): number {
  return Math.max(now, prevUpdatedAt + 1);
}

function requireName(value: string, field: string): string {
  const name = value.trim();
  if (!name) throw new MoneyCommandError("กรุณากรอกชื่อ", field);
  if (name.length > MONEY_LIMITS.nameLength) throw new MoneyCommandError(`ชื่อยาวได้ไม่เกิน ${MONEY_LIMITS.nameLength} ตัวอักษร`, field);
  return name;
}

function requireNote(value: string | undefined): string | undefined {
  if (value == null) return undefined;
  const note = value.trim();
  if (!note) return undefined;
  if (note.length > MONEY_LIMITS.noteLength) throw new MoneyCommandError(`บันทึกยาวได้ไม่เกิน ${MONEY_LIMITS.noteLength} ตัวอักษร`, "note");
  return note;
}

function requirePositiveSatang(value: number, field: string, label: string): number {
  if (!Number.isSafeInteger(value) || value <= 0) throw new MoneyCommandError(`${label}ต้องมากกว่า 0`, field);
  if (value > MONEY_LIMITS.amountSatang) throw new MoneyCommandError(`${label}เกินจำนวนสูงสุดที่รองรับ`, field);
  return value;
}

function requireSignedSatang(value: number, field: string, label: string): number {
  if (!Number.isSafeInteger(value)) throw new MoneyCommandError(`${label}ไม่ถูกต้อง`, field);
  if (Math.abs(value) > MONEY_LIMITS.amountSatang) throw new MoneyCommandError(`${label}เกินจำนวนสูงสุดที่รองรับ`, field);
  return value;
}

function requireVersion(actual: number, expected: number): void {
  if (actual !== expected) throw new MoneyCommandError("ข้อมูลถูกแก้ไขจากที่อื่น กรุณาโหลดใหม่แล้วลองอีกครั้ง");
}

function requireWallet(data: MoneyData, id: string | undefined, field: string): MoneyWallet {
  const wallet = data.wallets.find((item) => item.id === id);
  if (!wallet) throw new MoneyCommandError("ไม่พบกระเป๋าเงินที่เลือก", field);
  return wallet;
}

function requireCategory(data: MoneyData, id: string | null | undefined, kind: MoneyCategoryKind, field: string, requireActive = true): MoneyCategory {
  const category = data.categories.find((item) => item.id === id);
  if (!category || category.kind !== kind) throw new MoneyCommandError(kind === "income" ? "กรุณาเลือกหมวดรายรับ" : "กรุณาเลือกหมวดรายจ่าย", field);
  if (requireActive && category.isHidden) throw new MoneyCommandError("หมวดนี้ถูกซ่อนอยู่ กรุณาเลือกหมวดอื่น", field);
  return category;
}

function requireDateString(value: string, field: string, label: string): string {
  if (!isValidDateString(value)) throw new MoneyCommandError(`${label}ไม่ถูกต้อง`, field);
  return value;
}

function requireTodayOrPast(value: string, today: string, field: string): string {
  requireDateString(value, field, "วันที่");
  if (value > today) throw new MoneyCommandError("ยังไม่สามารถบันทึกรายการล่วงหน้าได้", field);
  return value;
}

function requireBudgetPeriod(period: MoneyBudgetPeriod): MoneyBudgetPeriod {
  if (period !== "weekly" && period !== "monthly") throw new MoneyCommandError("รอบงบประมาณไม่ถูกต้อง", "period");
  return period;
}

function requireWalletKind(kind: MoneyWalletKind): MoneyWalletKind {
  if (kind !== "main" && kind !== "sub") throw new MoneyCommandError("ประเภทกระเป๋าไม่ถูกต้อง", "kind");
  return kind;
}

function ensureUniqueWalletName(data: MoneyData, name: string, excludeId?: string): void {
  const key = normalizeNameKey(name);
  if (data.wallets.some((wallet) => wallet.id !== excludeId && normalizeNameKey(wallet.name) === key)) {
    throw new MoneyCommandError("มีชื่อกระเป๋านี้อยู่แล้ว", "name");
  }
}

function ensureUniqueCategoryName(data: MoneyData, kind: MoneyCategoryKind, name: string, excludeId?: string): void {
  const key = normalizeNameKey(name);
  if (data.categories.some((category) => category.id !== excludeId && category.kind === kind && category.nameKey === key)) {
    throw new MoneyCommandError("มีชื่อหมวดนี้อยู่แล้วในประเภทเดียวกัน", "name");
  }
}

export async function seedMoneyData(tx: MoneyTx, now = Date.now()): Promise<MoneyData> {
  const data = await tx.getAllMoneyData();
  if (data.settings) return data;
  const settings: MoneySettings = {
    id: "default",
    currency: "THB",
    weekStartsOn: 1,
    createdAt: now,
    updatedAt: now,
  };
  await tx.put("moneySettings", settings);
  const categories: MoneyCategory[] = [];
  for (const kind of ["income", "expense"] as MoneyCategoryKind[]) {
    DEFAULT_CATEGORY_NAMES[kind].forEach((name, index) => {
      categories.push({
        id: newMoneyId(),
        name,
        nameKey: normalizeNameKey(name),
        kind,
        isDefault: true,
        isHidden: false,
        sortOrder: index,
        createdAt: now,
        updatedAt: now,
      });
    });
  }
  for (const category of categories) await tx.put("moneyCategories", category);
  data.settings = settings;
  data.categories = categories;
  return data;
}

export interface WalletInput {
  name: string;
  kind: MoneyWalletKind;
  openingBalanceSatang?: number;
}

export async function createWallet(tx: MoneyTx, input: WalletInput, now = Date.now()): Promise<MoneyWallet> {
  const data = await tx.getAllMoneyData();
  const name = requireName(input.name, "name");
  const kind = requireWalletKind(input.kind);
  if (kind === "main" && data.wallets.some((wallet) => wallet.kind === "main")) {
    throw new MoneyCommandError("มีกระเป๋าหลักอยู่แล้ว");
  }
  ensureUniqueWalletName(data, name);
  const wallet: MoneyWallet = {
    id: newMoneyId(),
    name,
    kind,
    openingBalanceSatang: requireSignedSatang(input.openingBalanceSatang ?? 0, "openingBalanceSatang", "ยอดตั้งต้น"),
    sortOrder: data.wallets.length ? Math.max(...data.wallets.map((item) => item.sortOrder)) + 1 : 0,
    createdAt: now,
    updatedAt: now,
  };
  await tx.put("moneyWallets", wallet);
  return wallet;
}

export interface UpdateWalletInput {
  id: string;
  name: string;
  openingBalanceSatang: number;
  expectedUpdatedAt: number;
}

export async function updateWallet(tx: MoneyTx, input: UpdateWalletInput, now = Date.now()): Promise<MoneyWallet> {
  const data = await tx.getAllMoneyData();
  const existing = data.wallets.find((wallet) => wallet.id === input.id);
  if (!existing) throw new MoneyCommandError("ไม่พบกระเป๋าเงิน");
  requireVersion(existing.updatedAt, input.expectedUpdatedAt);
  const name = requireName(input.name, "name");
  ensureUniqueWalletName(data, name, existing.id);
  const updated: MoneyWallet = {
    ...existing,
    name,
    openingBalanceSatang: requireSignedSatang(input.openingBalanceSatang, "openingBalanceSatang", "ยอดตั้งต้น"),
    updatedAt: nextTimestamp(existing.updatedAt, now),
  };
  await tx.put("moneyWallets", updated);
  return updated;
}

function walletBalanceFromData(data: MoneyData, walletId: string, excludedIds?: Set<string>): number {
  const wallet = data.wallets.find((item) => item.id === walletId);
  let balance = wallet?.openingBalanceSatang ?? 0;
  for (const item of data.transactions) {
    if (excludedIds?.has(item.id)) continue;
    if (item.type === "income" && item.walletId === walletId) balance += item.amountSatang;
    else if (item.type === "expense" && item.walletId === walletId) balance -= item.amountSatang;
    else if (item.type === "transfer") {
      if (item.fromWalletId === walletId) balance -= item.amountSatang;
      if (item.toWalletId === walletId) balance += item.amountSatang;
    }
  }
  return balance;
}

export async function deleteWallet(tx: MoneyTx, input: { id: string; expectedUpdatedAt: number }): Promise<void> {
  const data = await tx.getAllMoneyData();
  const existing = data.wallets.find((wallet) => wallet.id === input.id);
  if (!existing) throw new MoneyCommandError("ไม่พบกระเป๋าเงิน");
  requireVersion(existing.updatedAt, input.expectedUpdatedAt);
  if (existing.kind === "main") throw new MoneyCommandError("ลบกระเป๋าหลักไม่ได้");
  const referenced = data.transactions.some((item) => item.walletId === existing.id || item.fromWalletId === existing.id || item.toWalletId === existing.id);
  if (referenced) throw new MoneyCommandError("กระเป๋านี้มีรายการอยู่ ต้องย้ายหรือลบรายการก่อน");
  if (walletBalanceFromData(data, existing.id) !== 0) throw new MoneyCommandError("กระเป๋านี้ยังมียอดเงินอยู่ ต้องโอนย้ายให้ยอดเป็นศูนย์ก่อน");
  await tx.delete("moneyWallets", existing.id);
}

export interface CategoryInput {
  name: string;
  kind: MoneyCategoryKind;
}

export async function createCategory(tx: MoneyTx, input: CategoryInput, now = Date.now()): Promise<MoneyCategory> {
  const data = await tx.getAllMoneyData();
  if (input.kind !== "income" && input.kind !== "expense") throw new MoneyCommandError("ประเภทหมวดไม่ถูกต้อง", "kind");
  const name = requireName(input.name, "name");
  ensureUniqueCategoryName(data, input.kind, name);
  const peers = data.categories.filter((category) => category.kind === input.kind);
  const category: MoneyCategory = {
    id: newMoneyId(),
    name,
    nameKey: normalizeNameKey(name),
    kind: input.kind,
    isDefault: false,
    isHidden: false,
    sortOrder: peers.length ? Math.max(...peers.map((item) => item.sortOrder)) + 1 : 0,
    createdAt: now,
    updatedAt: now,
  };
  await tx.put("moneyCategories", category);
  return category;
}

export interface UpdateCategoryInput {
  id: string;
  name: string;
  isHidden: boolean;
  expectedUpdatedAt: number;
}

export async function updateCategory(tx: MoneyTx, input: UpdateCategoryInput, now = Date.now()): Promise<MoneyCategory> {
  const data = await tx.getAllMoneyData();
  const existing = data.categories.find((category) => category.id === input.id);
  if (!existing) throw new MoneyCommandError("ไม่พบหมวด");
  requireVersion(existing.updatedAt, input.expectedUpdatedAt);
  const name = requireName(input.name, "name");
  ensureUniqueCategoryName(data, existing.kind, name, existing.id);
  if (input.isHidden && existing.isHidden === false) {
    const activePeers = data.categories.filter((category) => category.kind === existing.kind && !category.isHidden && category.id !== existing.id);
    if (activePeers.length === 0) throw new MoneyCommandError("ต้องมีหมวดที่ใช้งานได้อย่างน้อยหนึ่งหมวดในประเภทนี้");
  }
  const updated: MoneyCategory = {
    ...existing,
    name,
    nameKey: normalizeNameKey(name),
    isHidden: input.isHidden,
    updatedAt: nextTimestamp(existing.updatedAt, now),
  };
  await tx.put("moneyCategories", updated);
  return updated;
}

export async function deleteCategory(
  tx: MoneyTx,
  input: { id: string; reassignToId?: string; expectedUpdatedAt: number },
  now = Date.now(),
): Promise<void> {
  const data = await tx.getAllMoneyData();
  const existing = data.categories.find((category) => category.id === input.id);
  if (!existing) throw new MoneyCommandError("ไม่พบหมวด");
  requireVersion(existing.updatedAt, input.expectedUpdatedAt);
  const referenced = data.transactions.filter((item) => item.categoryId === existing.id);
  if (referenced.length > 0) {
    if (!input.reassignToId) throw new MoneyCommandError("หมวดนี้มีรายการอยู่ ต้องเลือกหมวดใหม่ให้รายการก่อน", "reassignToId");
    if (input.reassignToId === existing.id) throw new MoneyCommandError("ต้องเลือกหมวดอื่น", "reassignToId");
    const target = requireCategory(data, input.reassignToId, existing.kind, "reassignToId", true);
    for (const item of referenced) {
      await tx.put("moneyTransactions", {
        ...item,
        categoryId: target.id,
        updatedAt: nextTimestamp(item.updatedAt, now),
      });
    }
  }
  for (const budget of data.budgets) {
    if (budget.categoryId !== existing.id) continue;
    const referencedBudget = referenced.length > 0 && input.reassignToId
      ? data.budgets.some((other) => other.id !== budget.id && other.categoryId === input.reassignToId && other.period === budget.period)
      : false;
    if (referencedBudget) throw new MoneyCommandError("หมวดปลายทางมีงบประมาณรอบเดียวกันอยู่แล้ว");
    await tx.delete("moneyBudgets", budget.id);
  }
  await tx.delete("moneyCategories", existing.id);
}

export interface TransactionInput {
  type: MoneyTransactionType;
  amountSatang: number;
  occurredOn: string;
  walletId?: string;
  fromWalletId?: string;
  toWalletId?: string;
  categoryId?: string | null;
  note?: string;
  postingKey?: string;
}

interface NormalizedTransactionInput {
  type: MoneyTransactionType;
  amountSatang: number;
  occurredOn: string;
  walletId: string;
  fromWalletId?: string;
  toWalletId?: string;
  categoryId: string | null;
  note?: string;
  postingKey?: string;
}

function normalizeTransactionInput(data: MoneyData, input: TransactionInput, today: string): NormalizedTransactionInput {
  if (input.type !== "income" && input.type !== "expense" && input.type !== "transfer") {
    throw new MoneyCommandError("ประเภทรายการไม่ถูกต้อง", "type");
  }
  const amountSatang = requirePositiveSatang(input.amountSatang, "amountSatang", "จำนวนเงิน");
  const occurredOn = requireTodayOrPast(input.occurredOn, today, "occurredOn");
  const note = requireNote(input.note);
  const postingKey = input.postingKey?.trim() || undefined;
  if (input.type === "income") {
    const wallet = requireWallet(data, input.walletId, "walletId");
    if (wallet.kind !== "main") throw new MoneyCommandError("รายรับด้วยมือต้องเข้าหลักเท่านั้น", "walletId");
    const category = requireCategory(data, input.categoryId, "income", "categoryId");
    return { type: "income", amountSatang, occurredOn, walletId: wallet.id, categoryId: category.id, note, postingKey };
  }
  if (input.type === "expense") {
    const wallet = requireWallet(data, input.walletId, "walletId");
    const category = requireCategory(data, input.categoryId, "expense", "categoryId");
    return { type: "expense", amountSatang, occurredOn, walletId: wallet.id, categoryId: category.id, note, postingKey };
  }
  const fromWallet = requireWallet(data, input.fromWalletId, "fromWalletId");
  const toWallet = requireWallet(data, input.toWalletId, "toWalletId");
  if (fromWallet.id === toWallet.id) throw new MoneyCommandError("กระเป๋าต้นทางและปลายทางต้องไม่ใช่ใบเดียวกัน", "toWalletId");
  if (input.categoryId) throw new MoneyCommandError("การโอนย้ายไม่ต้องเลือกหมวด", "categoryId");
  return {
    type: "transfer",
    amountSatang,
    occurredOn,
    walletId: fromWallet.id,
    fromWalletId: fromWallet.id,
    toWalletId: toWallet.id,
    categoryId: null,
    note,
    postingKey,
  };
}

export interface CreateTransactionOptions {
  origin?: MoneyTransactionOrigin;
  sourceOccurrenceId?: string;
  postingKey?: string;
}

export async function createTransaction(
  tx: MoneyTx,
  input: TransactionInput,
  options: CreateTransactionOptions = {},
  now = Date.now(),
): Promise<MoneyTransaction> {
  const data = await tx.getAllMoneyData();
  const today = todayString(now);
  const postingKey = options.postingKey ?? input.postingKey;
  if (postingKey) {
    const existing = data.transactions.find((item) => item.postingKey === postingKey);
    if (existing) return existing;
  }
  const normalized = normalizeTransactionInput(data, { ...input, postingKey }, today);
  const transaction: MoneyTransaction = {
    id: newMoneyId(),
    type: normalized.type,
    amountSatang: normalized.amountSatang,
    occurredOn: normalized.occurredOn,
    walletId: normalized.walletId,
    fromWalletId: normalized.fromWalletId,
    toWalletId: normalized.toWalletId,
    categoryId: normalized.categoryId,
    note: normalized.note,
    origin: options.origin ?? "manual",
    sourceOccurrenceId: options.sourceOccurrenceId,
    postingKey: normalized.postingKey,
    createdAt: now,
    updatedAt: now,
  };
  await tx.put("moneyTransactions", transaction);
  return transaction;
}

export interface UpdateTransactionInput extends TransactionInput {
  id: string;
  expectedUpdatedAt: number;
}

export async function updateTransaction(tx: MoneyTx, input: UpdateTransactionInput, now = Date.now()): Promise<MoneyTransaction> {
  const data = await tx.getAllMoneyData();
  const existing = data.transactions.find((item) => item.id === input.id);
  if (!existing) throw new MoneyCommandError("ไม่พบรายการ");
  requireVersion(existing.updatedAt, input.expectedUpdatedAt);
  if (existing.origin === "rule") throw new MoneyCommandError("รายการที่สร้างจากรายการประจำแก้ไขไม่ได้");
  const normalized = normalizeTransactionInput(data, { ...input, postingKey: existing.postingKey }, todayString(now));
  const updated: MoneyTransaction = {
    ...existing,
    type: normalized.type,
    amountSatang: normalized.amountSatang,
    occurredOn: normalized.occurredOn,
    walletId: normalized.walletId,
    fromWalletId: normalized.fromWalletId,
    toWalletId: normalized.toWalletId,
    categoryId: normalized.categoryId,
    note: normalized.note,
    updatedAt: nextTimestamp(existing.updatedAt, now),
  };
  await tx.put("moneyTransactions", updated);
  return updated;
}

export async function deleteTransaction(
  tx: MoneyTx,
  input: { id: string; expectedUpdatedAt: number },
): Promise<void> {
  const data = await tx.getAllMoneyData();
  const existing = data.transactions.find((item) => item.id === input.id);
  if (!existing) return;
  requireVersion(existing.updatedAt, input.expectedUpdatedAt);
  if (existing.origin === "rule") throw new MoneyCommandError("รายการที่สร้างจากรายการประจำลบไม่ได้");
  await tx.delete("moneyTransactions", existing.id);
}

export interface BudgetInput {
  id?: string;
  categoryId: string;
  period: MoneyBudgetPeriod;
  limitSatang: number;
  expectedUpdatedAt?: number;
}

export async function saveBudget(tx: MoneyTx, input: BudgetInput, now = Date.now()): Promise<MoneyBudget> {
  const data = await tx.getAllMoneyData();
  const period = requireBudgetPeriod(input.period);
  const category = requireCategory(data, input.categoryId, "expense", "categoryId", false);
  const limitSatang = requirePositiveSatang(input.limitSatang, "limitSatang", "วงเงินงบประมาณ");
  const duplicate = data.budgets.find((item) => item.categoryId === category.id && item.period === period && item.id !== input.id);
  if (duplicate) throw new MoneyCommandError("หมวดนี้มีงบประมาณรอบนี้อยู่แล้ว");
  if (input.id) {
    const existing = data.budgets.find((item) => item.id === input.id);
    if (!existing) throw new MoneyCommandError("ไม่พบงบประมาณ");
    if (input.expectedUpdatedAt != null) requireVersion(existing.updatedAt, input.expectedUpdatedAt);
    const updated: MoneyBudget = {
      ...existing,
      categoryId: category.id,
      period,
      limitSatang,
      updatedAt: nextTimestamp(existing.updatedAt, now),
    };
    await tx.put("moneyBudgets", updated);
    return updated;
  }
  const budget: MoneyBudget = {
    id: newMoneyId(),
    categoryId: category.id,
    period,
    limitSatang,
    createdAt: now,
    updatedAt: now,
  };
  await tx.put("moneyBudgets", budget);
  return budget;
}

export async function deleteBudget(tx: MoneyTx, input: { id: string; expectedUpdatedAt: number }): Promise<void> {
  const data = await tx.getAllMoneyData();
  const existing = data.budgets.find((item) => item.id === input.id);
  if (!existing) return;
  requireVersion(existing.updatedAt, input.expectedUpdatedAt);
  await tx.delete("moneyBudgets", existing.id);
}

export interface RuleSplitInput {
  id?: string;
  walletId: string;
  mode: "fixed" | "percent";
  fixedSatang?: number;
  percentBps?: number;
}

export interface RuleInput {
  name: string;
  type: MoneyRuleType;
  frequency: MoneyRuleFrequency;
  nextDueOn: string;
  amountSatang: number;
  walletId: string;
  categoryId?: string | null;
  note?: string;
  splits?: RuleSplitInput[];
  confirmMode?: MoneyRuleConfirmMode;
  overduePolicy: MoneyOverduePolicy;
}

function validateRuleInput(data: MoneyData, input: RuleInput, existingNextDueOn?: string): Omit<MoneyRule, "id" | "isActive" | "createdAt" | "updatedAt" | "deletedAt"> {
  const name = requireName(input.name, "name");
  if (input.type !== "topup" && input.type !== "income" && input.type !== "expense") throw new MoneyCommandError("ประเภทรายการประจำไม่ถูกต้อง", "type");
  if (input.frequency !== "weekly" && input.frequency !== "monthly") throw new MoneyCommandError("รอบรายการไม่ถูกต้อง", "frequency");
  if (input.overduePolicy !== "stay" && input.overduePolicy !== "roll" && input.overduePolicy !== "skip") throw new MoneyCommandError("นโยบายเมื่อเลยกำหนดไม่ถูกต้อง", "overduePolicy");
  requireDateString(input.nextDueOn, "nextDueOn", "วันครบกำหนด");
  if (!existingNextDueOn && input.nextDueOn < todayString()) throw new MoneyCommandError("วันครบกำหนดต้องเป็นวันนี้หรือวันข้างหน้า", "nextDueOn");
  const amountSatang = requirePositiveSatang(input.amountSatang, "amountSatang", "จำนวนเงิน");
  const wallet = requireWallet(data, input.walletId, "walletId");
  const note = requireNote(input.note);
  const splits: MoneyRuleSplit[] = [];
  let confirmMode: MoneyRuleConfirmMode | undefined;
  let categoryId: string | null = null;

  if (input.type === "topup") {
    if (wallet.kind !== "main") throw new MoneyCommandError("รายการเติมเงินประจำต้องเข้ากระเป๋าหลัก", "walletId");
    confirmMode = input.confirmMode === "two-step" ? "two-step" : "combined";
    const seenWallets = new Set<string>();
    for (const split of input.splits ?? []) {
      const target = requireWallet(data, split.walletId, "splits");
      if (target.kind !== "sub") throw new MoneyCommandError("ปลายทางการแบ่งเงินต้องเป็นกระเป๋าย่อยเท่านั้น", "splits");
      if (seenWallets.has(target.id)) throw new MoneyCommandError("เลือกกระเป๋าย่อยปลายทางซ้ำกันไม่ได้", "splits");
      seenWallets.add(target.id);
      if (split.mode === "fixed") {
        splits.push({
          id: split.id ?? newMoneyId(),
          walletId: target.id,
          mode: "fixed",
          fixedSatang: requirePositiveSatang(split.fixedSatang ?? 0, "splits", "จำนวนเงินแบ่ง"),
        });
      } else if (split.mode === "percent") {
        const bps = split.percentBps ?? 0;
        if (!Number.isInteger(bps) || bps <= 0 || bps > 10000) throw new MoneyCommandError("เปอร์เซ็นต์ต้องอยู่ระหว่าง 0.01 ถึง 100", "splits");
        splits.push({ id: split.id ?? newMoneyId(), walletId: target.id, mode: "percent", percentBps: bps });
      } else {
        throw new MoneyCommandError("รูปแบบการแบ่งเงินไม่ถูกต้อง", "splits");
      }
    }
    if (splits.length > 0) {
      const computed = computeSplits(amountSatang, splits);
      const total = computed.reduce((sum, item) => sum + item.amountSatang, 0);
      if (computed.some((item) => item.amountSatang <= 0)) throw new MoneyCommandError("ยอดแบ่งเงินต้องมากกว่า 0", "splits");
      if (total > amountSatang) throw new MoneyCommandError("ยอดแบ่งเงินรวมต้องไม่เกินยอดเติมเงิน", "splits");
    }
  } else if (input.type === "income") {
    if (wallet.kind !== "main") throw new MoneyCommandError("รายรับประจำต้องเข้ากระเป๋าหลัก", "walletId");
    const category = requireCategory(data, input.categoryId, "income", "categoryId");
    categoryId = category.id;
  } else {
    const category = requireCategory(data, input.categoryId, "expense", "categoryId");
    categoryId = category.id;
  }
  return {
    name,
    type: input.type,
    frequency: input.frequency,
    nextDueOn: input.nextDueOn,
    amountSatang,
    walletId: wallet.id,
    categoryId,
    note,
    splits: input.type === "topup" ? splits : undefined,
    confirmMode,
    overduePolicy: input.overduePolicy,
  };
}

export async function createRule(tx: MoneyTx, input: RuleInput, now = Date.now()): Promise<MoneyRule> {
  const data = await tx.getAllMoneyData();
  const validated = validateRuleInput(data, input);
  const rule: MoneyRule = {
    id: newMoneyId(),
    ...validated,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
  await tx.put("moneyRules", rule);
  return rule;
}

export interface UpdateRuleInput extends RuleInput {
  id: string;
  isActive?: boolean;
  expectedUpdatedAt: number;
}

async function cancelRuleOccurrences(tx: MoneyTx, occurrences: MoneyRuleOccurrence[], ruleId: string, now: number): Promise<void> {
  for (const occurrence of occurrences) {
    if (occurrence.ruleId !== ruleId) continue;
    if (occurrence.status !== "pending" && occurrence.status !== "awaiting_split") continue;
    await tx.put("moneyRuleOccurrences", {
      ...occurrence,
      status: "cancelled",
      cancelledAt: now,
      updatedAt: nextTimestamp(occurrence.updatedAt, now),
    });
  }
}

export async function updateRule(tx: MoneyTx, input: UpdateRuleInput, now = Date.now()): Promise<MoneyRule> {
  const data = await tx.getAllMoneyData();
  const existing = data.rules.find((rule) => rule.id === input.id);
  if (!existing || existing.deletedAt != null) throw new MoneyCommandError("ไม่พบรายการประจำ");
  requireVersion(existing.updatedAt, input.expectedUpdatedAt);
  const validated = validateRuleInput(data, input, existing.nextDueOn);
  const updated: MoneyRule = {
    ...existing,
    ...validated,
    isActive: input.isActive ?? existing.isActive,
    updatedAt: nextTimestamp(existing.updatedAt, now),
  };
  await tx.put("moneyRules", updated);
  if (existing.isActive && !updated.isActive) await cancelRuleOccurrences(tx, data.occurrences, existing.id, now);
  return updated;
}

export async function deleteRule(tx: MoneyTx, input: { id: string; expectedUpdatedAt: number }, now = Date.now()): Promise<void> {
  const data = await tx.getAllMoneyData();
  const existing = data.rules.find((rule) => rule.id === input.id);
  if (!existing || existing.deletedAt != null) return;
  requireVersion(existing.updatedAt, input.expectedUpdatedAt);
  await tx.put("moneyRules", {
    ...existing,
    isActive: false,
    deletedAt: now,
    updatedAt: nextTimestamp(existing.updatedAt, now),
  });
  await cancelRuleOccurrences(tx, data.occurrences, existing.id, now);
}

function createSnapshot(rule: MoneyRule): MoneyOccurrenceSnapshot {
  const splits = rule.type === "topup" ? computeSplits(rule.amountSatang, rule.splits ?? []) : [];
  return {
    ruleName: rule.name,
    type: rule.type,
    amountSatang: rule.amountSatang,
    walletId: rule.walletId,
    categoryId: rule.categoryId ?? null,
    note: rule.note,
    confirmMode: rule.type === "topup" ? (rule.confirmMode ?? "combined") : "combined",
    splits,
  };
}


async function ensureOccurrence(
  tx: MoneyTx,
  data: MoneyData,
  rule: MoneyRule,
  dueOn: string,
  now: number,
): Promise<MoneyRuleOccurrence> {
  const existing = data.occurrences.find((item) => item.ruleId === rule.id && item.dueOn === dueOn);
  if (existing) return existing;
  const occurrence: MoneyRuleOccurrence = {
    id: newMoneyId(),
    ruleId: rule.id,
    dueOn,
    status: "pending",
    snapshot: createSnapshot(rule),
    createdAt: now,
    updatedAt: now,
  };
  await tx.put("moneyRuleOccurrences", occurrence);
  data.occurrences.push(occurrence);
  return occurrence;
}

export async function syncDueRules(tx: MoneyTx, today = todayString(), now = Date.now()): Promise<MoneyData> {
  const data = await seedMoneyData(tx, now);
  const activeRules = data.rules.filter((rule) => rule.isActive && rule.deletedAt == null).sort((a, b) => a.nextDueOn.localeCompare(b.nextDueOn));
  for (const rule of activeRules) {
    let guard = 0;
    while (rule.nextDueOn <= today && guard < 240) {
      guard += 1;
      const dueOn = rule.nextDueOn;
      const occurrence = await ensureOccurrence(tx, data, rule, dueOn, now);
      if (occurrence.status === "awaiting_split") break;
      if (occurrence.status === "completed" || occurrence.status === "skipped" || occurrence.status === "cancelled") {
        rule.nextDueOn = advanceDueDate(dueOn, rule.frequency);
        rule.updatedAt = nextTimestamp(rule.updatedAt, now);
        await tx.put("moneyRules", rule);
        continue;
      }
      if (occurrence.status === "pending") {
        if (dueOn >= today) break;
        if (rule.overduePolicy === "stay") break;
        const skipped: MoneyRuleOccurrence = {
          ...occurrence,
          status: "skipped",
          skippedAt: now,
          updatedAt: nextTimestamp(occurrence.updatedAt, now),
        };
        await tx.put("moneyRuleOccurrences", skipped);
        const index = data.occurrences.findIndex((item) => item.id === occurrence.id);
        if (index >= 0) data.occurrences[index] = skipped;
        if (rule.overduePolicy === "roll") {
          rule.nextDueOn = advanceDueDate(dueOn, rule.frequency);
          rule.updatedAt = nextTimestamp(rule.updatedAt, now);
          await tx.put("moneyRules", rule);
          continue;
        }
        let next = advanceDueDate(dueOn, rule.frequency);
        while (next <= today) next = advanceDueDate(next, rule.frequency);
        rule.nextDueOn = next;
        rule.updatedAt = nextTimestamp(rule.updatedAt, now);
        await tx.put("moneyRules", rule);
        break;
      }
      break;
    }
  }
  return data;
}

function findDefaultIncomeCategory(data: MoneyData): MoneyCategory {
  const active = data.categories.filter((category) => category.kind === "income" && !category.isHidden).sort((a, b) => a.sortOrder - b.sortOrder);
  const other = active.find((category) => category.nameKey === normalizeNameKey("อื่นๆ"));
  if (other) return other;
  if (active.length === 0) throw new MoneyCommandError("ไม่พบหมวดรายรับสำหรับรายการอัตโนมัติ");
  return active[0];
}


async function putRuleTransactionIfMissing(tx: MoneyTx, data: MoneyData, transaction: MoneyTransaction): Promise<void> {
  if (data.transactions.some((item) => item.postingKey === transaction.postingKey)) return;
  if (transaction.type === "income" || transaction.type === "expense") {
    if (!transaction.categoryId) throw new MoneyCommandError("ไม่พบหมวดสำหรับรายการอัตโนมัติ");
    const category = data.categories.find((item) => item.id === transaction.categoryId);
    if (!category || category.kind !== transaction.type) throw new MoneyCommandError("หมวดของรายการประจำไม่ถูกต้อง");
  }
  await tx.put("moneyTransactions", transaction);
  data.transactions.push(transaction);
}

function resolveRuleCategory(data: MoneyData, snapshot: MoneyOccurrenceSnapshot, type: "income" | "expense"): string {
  const category = snapshot.categoryId ? data.categories.find((item) => item.id === snapshot.categoryId) : null;
  if (category && category.kind === type) return category.id;
  if (type === "expense") throw new MoneyCommandError("ไม่พบหมวดรายจ่ายของรายการนี้");
  return findDefaultIncomeCategory(data).id;
}

function buildRuleTransactions(occurrence: MoneyRuleOccurrence, data: MoneyData, now: number, includeSplits: boolean): MoneyTransaction[] {
  const snapshot = occurrence.snapshot;
  const transactions: MoneyTransaction[] = [];
  if (snapshot.type === "topup") {
    const categoryId = resolveRuleCategory(data, snapshot, "income");
    transactions.push({
      id: newMoneyId(),
      type: "income",
      amountSatang: snapshot.amountSatang,
      occurredOn: occurrence.dueOn,
      walletId: snapshot.walletId,
      categoryId,
      note: snapshot.note,
      origin: "rule",
      sourceOccurrenceId: occurrence.id,
      postingKey: `occ:${occurrence.id}:income`,
      createdAt: now,
      updatedAt: now,
    });
    if (includeSplits) {
      snapshot.splits.forEach((split, index) => {
        if (split.amountSatang <= 0) return;
        transactions.push({
          id: newMoneyId(),
          type: "transfer",
          amountSatang: split.amountSatang,
          occurredOn: occurrence.dueOn,
          walletId: snapshot.walletId,
          fromWalletId: snapshot.walletId,
          toWalletId: split.walletId,
          categoryId: null,
          note: snapshot.note,
          origin: "rule",
          sourceOccurrenceId: occurrence.id,
          postingKey: `occ:${occurrence.id}:split:${index}`,
          createdAt: now,
          updatedAt: now,
        });
      });
    }
    return transactions;
  }
  const categoryId = resolveRuleCategory(data, snapshot, snapshot.type);
  transactions.push({
    id: newMoneyId(),
    type: snapshot.type === "expense" ? "expense" : "income",
    amountSatang: snapshot.amountSatang,
    occurredOn: occurrence.dueOn,
    walletId: snapshot.walletId,
    categoryId,
    note: snapshot.note,
    origin: "rule",
    sourceOccurrenceId: occurrence.id,
    postingKey: `occ:${occurrence.id}:main`,
    createdAt: now,
    updatedAt: now,
  });
  return transactions;
}

async function advanceRuleAfterOccurrence(tx: MoneyTx, data: MoneyData, occurrence: MoneyRuleOccurrence, now: number): Promise<void> {
  const rule = data.rules.find((item) => item.id === occurrence.ruleId);
  if (!rule) return;
  const next = advanceDueDate(occurrence.dueOn, rule.frequency);
  if (next > rule.nextDueOn) {
    rule.nextDueOn = next;
    rule.updatedAt = nextTimestamp(rule.updatedAt, now);
    await tx.put("moneyRules", rule);
  }
}

export async function confirmOccurrence(
  tx: MoneyTx,
  input: { id: string; expectedUpdatedAt?: number },
  now = Date.now(),
): Promise<{ occurrence: MoneyRuleOccurrence; created: MoneyTransaction[] }> {
  const data = await tx.getAllMoneyData();
  const occurrence = data.occurrences.find((item) => item.id === input.id);
  if (!occurrence) throw new MoneyCommandError("ไม่พบรายการที่รอยืนยัน");
  if (input.expectedUpdatedAt != null) requireVersion(occurrence.updatedAt, input.expectedUpdatedAt);
  const rule = data.rules.find((item) => item.id === occurrence.ruleId);
  if (!rule) throw new MoneyCommandError("ไม่พบรายการประจำต้นทาง");
  if (occurrence.status !== "pending" && occurrence.status !== "awaiting_split") {
    throw new MoneyCommandError("รายการนี้ยืนยันไม่ได้แล้ว");
  }

  let nextOccurrence: MoneyRuleOccurrence;
  const created: MoneyTransaction[] = [];

  if (occurrence.status === "awaiting_split") {
    if (occurrence.snapshot.type !== "topup") throw new MoneyCommandError("รายการนี้ไม่มีการแบ่งเงินรอยืนยัน");
    const transactions = buildRuleTransactions(occurrence, data, now, true).filter((item) => item.type === "transfer");
    for (const transaction of transactions) {
      if (data.transactions.some((item) => item.postingKey === transaction.postingKey)) continue;
      await putRuleTransactionIfMissing(tx, data, transaction);
      created.push(transaction);
    }
    nextOccurrence = {
      ...occurrence,
      status: "completed",
      splitConfirmedAt: now,
      updatedAt: nextTimestamp(occurrence.updatedAt, now),
    };
    await tx.put("moneyRuleOccurrences", nextOccurrence);
    await advanceRuleAfterOccurrence(tx, data, occurrence, now);
    return { occurrence: nextOccurrence, created };
  }

  const isTwoStepTopup = occurrence.snapshot.type === "topup"
    && occurrence.snapshot.confirmMode === "two-step"
    && occurrence.snapshot.splits.length > 0;

  if (isTwoStepTopup) {
    const transactions = buildRuleTransactions(occurrence, data, now, false);
    for (const transaction of transactions) {
      const already = data.transactions.find((item) => item.postingKey === transaction.postingKey);
      if (already) {
        created.push(already);
        continue;
      }
      await putRuleTransactionIfMissing(tx, data, transaction);
      created.push(transaction);
    }
    nextOccurrence = {
      ...occurrence,
      status: "awaiting_split",
      confirmedAt: now,
      updatedAt: nextTimestamp(occurrence.updatedAt, now),
    };
    await tx.put("moneyRuleOccurrences", nextOccurrence);
    return { occurrence: nextOccurrence, created };
  }

  const transactions = buildRuleTransactions(occurrence, data, now, true);
  for (const transaction of transactions) {
    const already = data.transactions.find((item) => item.postingKey === transaction.postingKey);
    if (already) {
      created.push(already);
      continue;
    }
    await putRuleTransactionIfMissing(tx, data, transaction);
    created.push(transaction);
  }
  nextOccurrence = {
    ...occurrence,
    status: "completed",
    confirmedAt: now,
    splitConfirmedAt: occurrence.snapshot.type === "topup" ? now : occurrence.splitConfirmedAt,
    updatedAt: nextTimestamp(occurrence.updatedAt, now),
  };
  await tx.put("moneyRuleOccurrences", nextOccurrence);
  await advanceRuleAfterOccurrence(tx, data, occurrence, now);
  return { occurrence: nextOccurrence, created };
}

export async function skipOccurrence(
  tx: MoneyTx,
  input: { id: string; expectedUpdatedAt?: number },
  now = Date.now(),
): Promise<MoneyRuleOccurrence> {
  const data = await tx.getAllMoneyData();
  const occurrence = data.occurrences.find((item) => item.id === input.id);
  if (!occurrence) throw new MoneyCommandError("ไม่พบรายการประจำ");
  if (input.expectedUpdatedAt != null) requireVersion(occurrence.updatedAt, input.expectedUpdatedAt);
  if (occurrence.status !== "pending") throw new MoneyCommandError("ข้ามได้เฉพาะรายการที่ยังไม่ยืนยัน");
  const updated: MoneyRuleOccurrence = {
    ...occurrence,
    status: "skipped",
    skippedAt: now,
    updatedAt: nextTimestamp(occurrence.updatedAt, now),
  };
  await tx.put("moneyRuleOccurrences", updated);
  const ruleIndex = data.rules.findIndex((item) => item.id === occurrence.ruleId);
  if (ruleIndex >= 0) {
    const rule = data.rules[ruleIndex];
    const next = advanceDueDate(occurrence.dueOn, rule.frequency);
    const updatedRule: MoneyRule = {
      ...rule,
      nextDueOn: next > rule.nextDueOn ? next : rule.nextDueOn,
      updatedAt: nextTimestamp(rule.updatedAt, now),
    };
    await tx.put("moneyRules", updatedRule);
  }
  return updated;
}

export interface OnboardingInput {
  mainWalletName: string;
  mainOpeningBalanceSatang?: number;
  subWallets?: Array<{ name: string; openingBalanceSatang?: number }>;
  budgets?: Array<{ categoryId: string; period: MoneyBudgetPeriod; limitSatang: number }>;
}

export async function completeOnboarding(tx: MoneyTx, input: OnboardingInput, now = Date.now()): Promise<void> {
  const data = await seedMoneyData(tx, now);
  if (data.wallets.some((wallet) => wallet.kind === "main")) throw new MoneyCommandError("ตั้งค่ากระเป๋าหลักไปแล้ว");
  await createWallet(tx, {
    name: input.mainWalletName,
    kind: "main",
    openingBalanceSatang: input.mainOpeningBalanceSatang ?? 0,
  }, now);
  for (const sub of input.subWallets ?? []) {
    await createWallet(tx, { name: sub.name, kind: "sub", openingBalanceSatang: sub.openingBalanceSatang ?? 0 }, now);
  }
  for (const budget of input.budgets ?? []) {
    await saveBudget(tx, budget, now);
  }
  const settings: MoneySettings = {
    ...(data.settings as MoneySettings),
    onboardedAt: now,
    updatedAt: nextTimestamp((data.settings as MoneySettings).updatedAt, now),
  };
  await tx.put("moneySettings", settings);
}

export async function clearAllMoneyData(tx: MoneyTx): Promise<void> {
  const data = await tx.getAllMoneyData();
  for (const item of data.occurrences) await tx.delete("moneyRuleOccurrences", item.id);
  for (const item of data.rules) await tx.delete("moneyRules", item.id);
  for (const item of data.budgets) await tx.delete("moneyBudgets", item.id);
  for (const item of data.transactions) await tx.delete("moneyTransactions", item.id);
  for (const item of data.categories) await tx.delete("moneyCategories", item.id);
  for (const item of data.wallets) await tx.delete("moneyWallets", item.id);
  if (data.settings) await tx.delete("moneySettings", data.settings.id);
}