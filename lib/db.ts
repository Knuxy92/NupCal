export const DB_NAME = "nupcal-db";
export const DB_VERSION = 3;

export const MONEY_STORES = {
  settings: "moneySettings",
  wallets: "moneyWallets",
  categories: "moneyCategories",
  transactions: "moneyTransactions",
  budgets: "moneyBudgets",
  rules: "moneyRules",
  occurrences: "moneyRuleOccurrences",
} as const;

export type DbErrorCode = "blocked" | "version" | "open";

export class NupcalDbError extends Error {
  code: DbErrorCode;
  constructor(message: string, code: DbErrorCode) {
    super(message);
    this.name = "NupcalDbError";
    this.code = code;
  }
}

export function dbErrorMessage(error: unknown): string {
  if (error instanceof NupcalDbError) return error.message;
  return "เปิดฐานข้อมูลไม่สำเร็จ กรุณารีโหลดหน้าแล้วลองอีกครั้ง";
}

export function openNupcalDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new NupcalDbError("เบราว์เซอร์นี้ไม่รองรับฐานข้อมูลในเครื่อง", "open"));
      return;
    }
    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      reject(new NupcalDbError("เปิดฐานข้อมูลไม่สำเร็จ กรุณารีโหลดหน้าแล้วลองอีกครั้ง", "open"));
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("meals")) {
        const meals = db.createObjectStore("meals", { keyPath: "id" });
        meals.createIndex("createdAt", "createdAt", { unique: false });
      }
      if (!db.objectStoreNames.contains("pendingAnalyses")) {
        const pending = db.createObjectStore("pendingAnalyses", { keyPath: "id" });
        pending.createIndex("createdAt", "createdAt", { unique: false });
      }
      if (!db.objectStoreNames.contains(MONEY_STORES.settings)) {
        db.createObjectStore(MONEY_STORES.settings, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(MONEY_STORES.wallets)) {
        const store = db.createObjectStore(MONEY_STORES.wallets, { keyPath: "id" });
        store.createIndex("sortOrder", "sortOrder", { unique: false });
      }
      if (!db.objectStoreNames.contains(MONEY_STORES.categories)) {
        const store = db.createObjectStore(MONEY_STORES.categories, { keyPath: "id" });
        store.createIndex("kind", "kind", { unique: false });
        store.createIndex("kindName", ["kind", "nameKey"], { unique: true });
      }
      if (!db.objectStoreNames.contains(MONEY_STORES.transactions)) {
        const store = db.createObjectStore(MONEY_STORES.transactions, { keyPath: "id" });
        store.createIndex("occurredOn", "occurredOn", { unique: false });
        store.createIndex("walletId", "walletId", { unique: false });
        store.createIndex("fromWalletId", "fromWalletId", { unique: false });
        store.createIndex("toWalletId", "toWalletId", { unique: false });
        store.createIndex("categoryId", "categoryId", { unique: false });
        store.createIndex("sourceOccurrenceId", "sourceOccurrenceId", { unique: false });
        store.createIndex("postingKey", "postingKey", { unique: true });
      }
      if (!db.objectStoreNames.contains(MONEY_STORES.budgets)) {
        const store = db.createObjectStore(MONEY_STORES.budgets, { keyPath: "id" });
        store.createIndex("categoryId", "categoryId", { unique: false });
        store.createIndex("categoryPeriod", ["categoryId", "period"], { unique: true });
      }
      if (!db.objectStoreNames.contains(MONEY_STORES.rules)) {
        const store = db.createObjectStore(MONEY_STORES.rules, { keyPath: "id" });
        store.createIndex("nextDueOn", "nextDueOn", { unique: false });
        store.createIndex("type", "type", { unique: false });
      }
      if (!db.objectStoreNames.contains(MONEY_STORES.occurrences)) {
        const store = db.createObjectStore(MONEY_STORES.occurrences, { keyPath: "id" });
        store.createIndex("ruleId", "ruleId", { unique: false });
        store.createIndex("dueOn", "dueOn", { unique: false });
        store.createIndex("status", "status", { unique: false });
        store.createIndex("ruleDue", ["ruleId", "dueOn"], { unique: true });
      }
    };
    request.onblocked = () => reject(new NupcalDbError("มีแท็บอื่นเปิดฐานข้อมูลค้างอยู่ กรุณาปิดแท็บอื่นแล้วโหลดใหม่", "blocked"));
    request.onerror = () => {
      const err = request.error;
      if (err?.name === "VersionError") reject(new NupcalDbError("ฐานข้อมูลถูกอัปเดตจากแท็บอื่น กรุณาโหลดหน้านี้ใหม่", "version"));
      else reject(new NupcalDbError("เปิดฐานข้อมูลไม่สำเร็จ กรุณารีโหลดหน้าแล้วลองอีกครั้ง", "open"));
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
  });
}

export function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("ฐานข้อมูลตอบกลับไม่สำเร็จ"));
  });
}

export function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error("รายการถูกยกเลิก"));
    tx.onerror = () => reject(tx.error ?? new Error("บันทึกข้อมูลไม่สำเร็จ"));
  });
}
