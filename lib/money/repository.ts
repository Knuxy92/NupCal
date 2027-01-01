"use client";

import { openNupcalDB, NupcalDbError, dbErrorMessage } from "@/lib/db";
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
  seedMoneyData,
  skipOccurrence,
  syncDueRules,
  updateCategory,
  updateRule,
  updateTransaction,
  updateWallet,
  type BudgetInput,
  type CategoryInput,
  type CreateTransactionOptions,
  type OnboardingInput,
  type RuleInput,
  type TransactionInput,
  type UpdateCategoryInput,
  type UpdateRuleInput,
  type UpdateTransactionInput,
  type UpdateWalletInput,
  type WalletInput,
  saveBudget,
} from "@/lib/money/commands";
import { todayString } from "@/lib/money/dates";
import { readMoney, writeMoney, type MoneyTx } from "@/lib/money/store";
import type { MoneyData } from "@/lib/money/types";

const CHANNEL_NAME = "nupcal-money";

let channel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === "undefined") return null;
  if (!channel) channel = new BroadcastChannel(CHANNEL_NAME);
  return channel;
}

function notifyChanged() {
  getChannel()?.postMessage({ type: "changed" });
}

export function subscribeMoneyChanges(listener: () => void): () => void {
  const ch = getChannel();
  if (!ch) return () => {};
  const handler = (event: MessageEvent) => {
    if (event.data && event.data.type === "changed") listener();
  };
  ch.addEventListener("message", handler);
  return () => ch.removeEventListener("message", handler);
}

export function moneyErrorMessage(error: unknown): string {
  if (error instanceof NupcalDbError) return dbErrorMessage(error);
  if (error instanceof Error && error.message) return error.message;
  return "ทำรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
}

export async function loadMoneyData(now = Date.now()): Promise<MoneyData> {
  return writeMoney(async (tx) => {
    await seedMoneyData(tx, now);
    return syncDueRules(tx, todayString(now), now);
  });
}

export async function refreshMoneyData(): Promise<MoneyData> {
  return readMoney((tx) => tx.getAllMoneyData());
}

export async function syncMoneyData(now = Date.now()): Promise<MoneyData> {
  const data = await writeMoney((tx) => syncDueRules(tx, todayString(now), now));
  notifyChanged();
  return data;
}

async function saveAndReturn(fn: (tx: MoneyTx) => Promise<unknown>): Promise<MoneyData> {
  const data = await writeMoney(async (tx) => {
    await fn(tx);
    return tx.getAllMoneyData();
  });
  notifyChanged();
  return data;
}

export function completeOnboardingMoney(input: OnboardingInput): Promise<MoneyData> {
  return saveAndReturn((tx) => completeOnboarding(tx, input));
}

export function createMoneyWallet(input: WalletInput): Promise<MoneyData> {
  return saveAndReturn((tx) => createWallet(tx, input));
}

export function updateMoneyWallet(input: UpdateWalletInput): Promise<MoneyData> {
  return saveAndReturn((tx) => updateWallet(tx, input));
}

export function deleteMoneyWallet(id: string, expectedUpdatedAt: number): Promise<MoneyData> {
  return saveAndReturn((tx) => deleteWallet(tx, { id, expectedUpdatedAt }));
}

export function createMoneyCategory(input: CategoryInput): Promise<MoneyData> {
  return saveAndReturn((tx) => createCategory(tx, input));
}

export function updateMoneyCategory(input: UpdateCategoryInput): Promise<MoneyData> {
  return saveAndReturn((tx) => updateCategory(tx, input));
}

export function deleteMoneyCategory(
  id: string,
  reassignToId: string | undefined,
  expectedUpdatedAt: number,
): Promise<MoneyData> {
  return saveAndReturn((tx) => deleteCategory(tx, { id, reassignToId, expectedUpdatedAt }));
}

export function createMoneyTransaction(
  input: TransactionInput,
  options?: CreateTransactionOptions,
): Promise<MoneyData> {
  return saveAndReturn((tx) => createTransaction(tx, input, options));
}

export function updateMoneyTransaction(input: UpdateTransactionInput): Promise<MoneyData> {
  return saveAndReturn((tx) => updateTransaction(tx, input));
}

export function deleteMoneyTransaction(id: string, expectedUpdatedAt: number): Promise<MoneyData> {
  return saveAndReturn((tx) => deleteTransaction(tx, { id, expectedUpdatedAt }));
}

export function saveMoneyBudget(input: BudgetInput): Promise<MoneyData> {
  return saveAndReturn((tx) => saveBudget(tx, input));
}

export function deleteMoneyBudget(id: string, expectedUpdatedAt: number): Promise<MoneyData> {
  return saveAndReturn((tx) => deleteBudget(tx, { id, expectedUpdatedAt }));
}

export function createMoneyRule(input: RuleInput): Promise<MoneyData> {
  return saveAndReturn((tx) => createRule(tx, input));
}

export function updateMoneyRule(input: UpdateRuleInput): Promise<MoneyData> {
  return saveAndReturn((tx) => updateRule(tx, input));
}

export function deleteMoneyRule(id: string, expectedUpdatedAt: number): Promise<MoneyData> {
  return saveAndReturn((tx) => deleteRule(tx, { id, expectedUpdatedAt }));
}

export function confirmMoneyOccurrence(id: string, expectedUpdatedAt?: number): Promise<MoneyData> {
  return saveAndReturn((tx) => confirmOccurrence(tx, { id, expectedUpdatedAt }));
}

export function skipMoneyOccurrence(id: string, expectedUpdatedAt?: number): Promise<MoneyData> {
  return saveAndReturn((tx) => skipOccurrence(tx, { id, expectedUpdatedAt }));
}

export function clearMoneyData(): Promise<MoneyData> {
  return saveAndReturn((tx) => clearAllMoneyData(tx));
}

export async function resetOpenDatabase(): Promise<void> {
  const db = await openNupcalDB();
  db.close();
}
