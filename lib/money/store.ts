import { MONEY_STORES, openNupcalDB, requestToPromise, txDone } from "@/lib/db";
import type { MoneyData, MoneySettings } from "./types";

export type MoneyStoreKey = keyof typeof MONEY_STORES;
export type MoneyStoreName = (typeof MONEY_STORES)[MoneyStoreKey];

export interface MoneyTx {
  get<T>(store: MoneyStoreName, key: string): Promise<T | undefined>;
  getAll<T>(store: MoneyStoreName): Promise<T[]>;
  put<T>(store: MoneyStoreName, value: T): Promise<void>;
  delete(store: MoneyStoreName, key: string): Promise<void>;
  getAllMoneyData(): Promise<MoneyData>;
}

const ALL_MONEY_STORES: MoneyStoreName[] = Object.values(MONEY_STORES);

function createMoneyTx(tx: IDBTransaction): MoneyTx {
  return {
    async get<T>(store: MoneyStoreName, key: string) {
      return (await requestToPromise(tx.objectStore(store).get(key))) as T | undefined;
    },
    async getAll<T>(store: MoneyStoreName) {
      return (await requestToPromise(tx.objectStore(store).getAll())) as T[];
    },
    async put<T>(store: MoneyStoreName, value: T) {
      await requestToPromise(tx.objectStore(store).put(value));
    },
    async delete(store: MoneyStoreName, key: string) {
      await requestToPromise(tx.objectStore(store).delete(key));
    },
    async getAllMoneyData(): Promise<MoneyData> {
      const [settings, wallets, categories, transactions, budgets, rules, occurrences] = await Promise.all([
        requestToPromise(tx.objectStore(MONEY_STORES.settings).get("default")),
        requestToPromise(tx.objectStore(MONEY_STORES.wallets).getAll()),
        requestToPromise(tx.objectStore(MONEY_STORES.categories).getAll()),
        requestToPromise(tx.objectStore(MONEY_STORES.transactions).getAll()),
        requestToPromise(tx.objectStore(MONEY_STORES.budgets).getAll()),
        requestToPromise(tx.objectStore(MONEY_STORES.rules).getAll()),
        requestToPromise(tx.objectStore(MONEY_STORES.occurrences).getAll()),
      ]);
      return {
        settings: (settings as MoneySettings | undefined) ?? null,
        wallets: wallets as MoneyData["wallets"],
        categories: categories as MoneyData["categories"],
        transactions: transactions as MoneyData["transactions"],
        budgets: budgets as MoneyData["budgets"],
        rules: rules as MoneyData["rules"],
        occurrences: occurrences as MoneyData["occurrences"],
      };
    },
  };
}

export async function readMoney<T>(fn: (tx: MoneyTx) => Promise<T>): Promise<T> {
  const db = await openNupcalDB();
  const tx = db.transaction(ALL_MONEY_STORES, "readonly");
  const done = txDone(tx);
  try {
    const result = await fn(createMoneyTx(tx));
    await done;
    return result;
  } finally {
    db.close();
  }
}

export async function writeMoney<T>(fn: (tx: MoneyTx) => Promise<T>): Promise<T> {
  const db = await openNupcalDB();
  const tx = db.transaction(ALL_MONEY_STORES, "readwrite");
  const done = txDone(tx);
  try {
    const result = await fn(createMoneyTx(tx));
    await done;
    return result;
  } catch (error) {
    try { tx.abort(); } catch { /* already finished */ }
    await done.catch(() => undefined);
    throw error;
  } finally {
    db.close();
  }
}