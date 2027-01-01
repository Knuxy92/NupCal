"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { MoneyData, MoneyTransaction } from "@/lib/money/types";
import type {
  BudgetInput,
  CategoryInput,
  CreateTransactionOptions,
  OnboardingInput,
  RuleInput,
  TransactionInput,
  UpdateCategoryInput,
  UpdateRuleInput,
  UpdateTransactionInput,
  UpdateWalletInput,
  WalletInput,
} from "@/lib/money/commands";
import {
  clearMoneyData,
  completeOnboardingMoney,
  confirmMoneyOccurrence,
  createMoneyCategory,
  createMoneyRule,
  createMoneyTransaction,
  createMoneyWallet,
  deleteMoneyBudget,
  deleteMoneyCategory,
  deleteMoneyRule,
  deleteMoneyTransaction,
  deleteMoneyWallet,
  loadMoneyData,
  moneyErrorMessage,
  refreshMoneyData,
  saveMoneyBudget,
  skipMoneyOccurrence,
  subscribeMoneyChanges,
  syncMoneyData,
  updateMoneyCategory,
  updateMoneyRule,
  updateMoneyTransaction,
  updateMoneyWallet,
} from "@/lib/money/repository";
import { todayString } from "@/lib/money/dates";

export interface MoneyContextValue {
  data: MoneyData | null;
  loading: boolean;
  error: string | null;
  excludedIds: string[];
  pendingDelete: MoneyTransaction | null;
  toast: string | null;
  showToast: (message: string) => void;
  refresh: () => Promise<void>;
  completeOnboarding: (input: OnboardingInput) => Promise<MoneyData>;
  createWallet: (input: WalletInput) => Promise<MoneyData>;
  updateWallet: (input: UpdateWalletInput) => Promise<MoneyData>;
  deleteWallet: (id: string, expectedUpdatedAt: number) => Promise<MoneyData>;
  createCategory: (input: CategoryInput) => Promise<MoneyData>;
  updateCategory: (input: UpdateCategoryInput) => Promise<MoneyData>;
  deleteCategory: (id: string, reassignToId: string | undefined, expectedUpdatedAt: number) => Promise<MoneyData>;
  createTransaction: (input: TransactionInput, options?: CreateTransactionOptions) => Promise<MoneyData>;
  updateTransaction: (input: UpdateTransactionInput) => Promise<MoneyData>;
  deleteTransaction: (id: string, expectedUpdatedAt: number) => Promise<MoneyData>;
  saveBudget: (input: BudgetInput) => Promise<MoneyData>;
  deleteBudget: (id: string, expectedUpdatedAt: number) => Promise<MoneyData>;
  createRule: (input: RuleInput) => Promise<MoneyData>;
  updateRule: (input: UpdateRuleInput) => Promise<MoneyData>;
  deleteRule: (id: string, expectedUpdatedAt: number) => Promise<MoneyData>;
  confirmOccurrence: (id: string, expectedUpdatedAt?: number) => Promise<MoneyData>;
  skipOccurrence: (id: string, expectedUpdatedAt?: number) => Promise<MoneyData>;
  clearMoney: () => Promise<MoneyData>;
  requestDeleteTransaction: (transaction: MoneyTransaction) => void;
  undoDeleteTransaction: () => void;
}

const MoneyContext = createContext<MoneyContextValue | null>(null);

export function useMoney(): MoneyContextValue {
  const context = useContext(MoneyContext);
  if (!context) throw new Error("useMoney must be used inside MoneyProvider");
  return context;
}

export function MoneyProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<MoneyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [pendingDelete, setPendingDelete] = useState<MoneyTransaction | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const pendingRef = useRef<{ transaction: MoneyTransaction; timer: ReturnType<typeof setTimeout> } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const refresh = useCallback(async () => {
    const next = await refreshMoneyData();
    setData(next);
    setError(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadMoneyData()
      .then((next) => {
        if (!cancelled) {
          setData(next);
          setError(null);
        }
      })
      .catch((cause) => {
        if (!cancelled) setError(moneyErrorMessage(cause));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    const unsubscribe = subscribeMoneyChanges(() => {
      refreshMoneyData()
        .then((next) => {
          if (!cancelled) setData(next);
        })
        .catch((cause) => {
          if (!cancelled) setError(moneyErrorMessage(cause));
        });
    });

    let syncing = false;
    const sync = async () => {
      if (syncing || cancelled) return;
      syncing = true;
      try {
        const next = await syncMoneyData();
        if (!cancelled) setData(next);
      } catch (cause) {
        if (!cancelled) setError(moneyErrorMessage(cause));
      } finally {
        syncing = false;
      }
    };

    let lastDay = todayString();
    const tick = () => {
      const day = todayString();
      if (day !== lastDay) {
        lastDay = day;
        void sync();
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void sync();
    };
    const interval = window.setInterval(tick, 60000);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);

    return () => {
      cancelled = true;
      unsubscribe();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (pendingRef.current) clearTimeout(pendingRef.current.timer);
    };
  }, []);

  const run = useCallback(async (operation: () => Promise<MoneyData>) => {
    const next = await operation();
    setData(next);
    setError(null);
    return next;
  }, []);

  const finalizePending = useCallback(
    async (transaction: MoneyTransaction) => {
      try {
        const next = await deleteMoneyTransaction(transaction.id, transaction.updatedAt);
        setData(next);
      } catch (cause) {
        showToast(moneyErrorMessage(cause));
      } finally {
        setExcludedIds((previous) => previous.filter((id) => id !== transaction.id));
        if (pendingRef.current?.transaction.id === transaction.id) {
          pendingRef.current = null;
          setPendingDelete(null);
        }
      }
    },
    [showToast],
  );

  const requestDeleteTransaction = useCallback(
    (transaction: MoneyTransaction) => {
      const previous = pendingRef.current;
      if (previous) {
        clearTimeout(previous.timer);
        pendingRef.current = null;
        setPendingDelete(null);
        void finalizePending(previous.transaction);
      }
      setExcludedIds((previousIds) => (previousIds.includes(transaction.id) ? previousIds : [...previousIds, transaction.id]));
      const timer = setTimeout(() => {
        void finalizePending(transaction);
      }, 3000);
      pendingRef.current = { transaction, timer };
      setPendingDelete(transaction);
    },
    [finalizePending],
  );

  const undoDeleteTransaction = useCallback(() => {
    const current = pendingRef.current;
    if (!current) return;
    clearTimeout(current.timer);
    pendingRef.current = null;
    setPendingDelete(null);
    setExcludedIds((previous) => previous.filter((id) => id !== current.transaction.id));
    showToast("คืนรายการแล้ว");
  }, [showToast]);

  const value = useMemo<MoneyContextValue>(
    () => ({
      data,
      loading,
      error,
      excludedIds,
      pendingDelete,
      toast,
      showToast,
      refresh,
      completeOnboarding: (input) => run(() => completeOnboardingMoney(input)),
      createWallet: (input) => run(() => createMoneyWallet(input)),
      updateWallet: (input) => run(() => updateMoneyWallet(input)),
      deleteWallet: (id, expectedUpdatedAt) => run(() => deleteMoneyWallet(id, expectedUpdatedAt)),
      createCategory: (input) => run(() => createMoneyCategory(input)),
      updateCategory: (input) => run(() => updateMoneyCategory(input)),
      deleteCategory: (id, reassignToId, expectedUpdatedAt) => run(() => deleteMoneyCategory(id, reassignToId, expectedUpdatedAt)),
      createTransaction: (input, options) => run(() => createMoneyTransaction(input, options)),
      updateTransaction: (input) => run(() => updateMoneyTransaction(input)),
      deleteTransaction: (id, expectedUpdatedAt) => run(() => deleteMoneyTransaction(id, expectedUpdatedAt)),
      saveBudget: (input) => run(() => saveMoneyBudget(input)),
      deleteBudget: (id, expectedUpdatedAt) => run(() => deleteMoneyBudget(id, expectedUpdatedAt)),
      createRule: (input) => run(() => createMoneyRule(input)),
      updateRule: (input) => run(() => updateMoneyRule(input)),
      deleteRule: (id, expectedUpdatedAt) => run(() => deleteMoneyRule(id, expectedUpdatedAt)),
      confirmOccurrence: (id, expectedUpdatedAt) => run(() => confirmMoneyOccurrence(id, expectedUpdatedAt)),
      skipOccurrence: (id, expectedUpdatedAt) => run(() => skipMoneyOccurrence(id, expectedUpdatedAt)),
      clearMoney: () => run(() => clearMoneyData()),
      requestDeleteTransaction,
      undoDeleteTransaction,
    }),
    [data, loading, error, excludedIds, pendingDelete, toast, showToast, refresh, run, requestDeleteTransaction, undoDeleteTransaction],
  );

  return (
    <MoneyContext.Provider value={value}>
      {children}
      {pendingDelete ? (
        <div className="money-undo-bar" role="status" aria-live="polite">
          <span>ลบรายการแล้ว</span>
          <button type="button" className="money-undo-btn" onClick={undoDeleteTransaction}>
            เลิกทำ
          </button>
          <span key={pendingDelete.id} className="money-undo-progress" aria-hidden="true" />
        </div>
      ) : null}
      {toast ? (
        <div className="money-toast" role="status">
          {toast}
        </div>
      ) : null}
    </MoneyContext.Provider>
  );
}
