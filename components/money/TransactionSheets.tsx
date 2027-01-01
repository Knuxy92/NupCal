"use client";

import { useMemo, useState } from "react";
import { AlignLeft, ArrowDownLeft, ArrowLeftRight, ArrowUpRight, CalendarDays, Repeat, Tag, Trash2, Pencil, Wallet } from "lucide-react";
import { useMoney } from "@/components/money/MoneyProvider";
import { ConfirmDialog, FormError, Sheet } from "@/components/money/MoneyUi";
import { MoneyDateField, MoneySelect } from "@/components/money/MoneyControls";
import type { MoneyTransaction, MoneyTransactionType } from "@/lib/money/types";
import { todayString, isValidDateString } from "@/lib/money/dates";
import { formatTHB, formatThaiDate, parseTHBInput, satangToInput } from "@/lib/money/format";
import { moneyErrorMessage } from "@/lib/money/repository";

const TYPE_LABELS: Record<MoneyTransactionType, string> = {
  expense: "รายจ่าย",
  income: "รายรับ",
  transfer: "โอนย้าย",
};

function errorText(error: unknown): string {
  if (error instanceof Error) return moneyErrorMessage(error);
  return "ทำรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
}

interface TransactionFormSheetProps {
  open: boolean;
  onClose: () => void;
  transaction?: MoneyTransaction | null;
  initialType?: MoneyTransactionType;
  initialWalletId?: string;
}

export function TransactionFormSheet(props: TransactionFormSheetProps) {
  if (!props.open) return null;
  return <TransactionFormSheetInner {...props} open />;
}

function TransactionFormSheetInner({
  onClose,
  transaction = null,
  initialType = "expense",
  initialWalletId,
}: TransactionFormSheetProps) {
  const { data, createTransaction, updateTransaction, showToast } = useMoney();
  const wallets = useMemo(
    () => (data ? [...data.wallets].sort((a, b) => a.sortOrder - b.sortOrder || a.createdAt - b.createdAt) : []),
    [data],
  );
  const mainWallet = wallets.find((wallet) => wallet.kind === "main") ?? null;
  const initial = transaction;
  const initialKind = initial?.type ?? initialType;
  const incomeCategory = data?.categories.find((category) => category.kind === "income" && !category.isHidden);
  const expenseCategory = data?.categories.find((category) => category.kind === "expense" && !category.isHidden);

  const [type, setType] = useState<MoneyTransactionType>(initialKind);
  const [amount, setAmount] = useState(initial ? satangToInput(initial.amountSatang) : "");
  const [walletId, setWalletId] = useState(initial?.walletId ?? initialWalletId ?? mainWallet?.id ?? wallets[0]?.id ?? "");
  const [fromWalletId, setFromWalletId] = useState(
    initial?.fromWalletId ??
      (initialWalletId && wallets.some((wallet) => wallet.id === initialWalletId) ? initialWalletId : mainWallet?.id ?? wallets[0]?.id ?? ""),
  );
  const [toWalletId, setToWalletId] = useState(
    initial?.toWalletId ?? wallets.find((wallet) => wallet.id !== (mainWallet?.id ?? ""))?.id ?? "",
  );
  const [categoryId, setCategoryId] = useState(
    initial?.categoryId ??
      (initialKind === "income" ? incomeCategory?.id ?? "" : initialKind === "expense" ? expenseCategory?.id ?? "" : ""),
  );
  const [occurredOn, setOccurredOn] = useState(initial?.occurredOn ?? todayString());
  const [note, setNote] = useState(initial?.note ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);

  const categories = useMemo(() => {
    if (!data) return [];
    const kind = type === "income" ? "income" : "expense";
    return data.categories
      .filter((category) => category.kind === kind && (!category.isHidden || category.id === categoryId))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "th"));
  }, [data, type, categoryId]);

  const effectiveCategoryId = categories.some((category) => category.id === categoryId) ? categoryId : categories[0]?.id ?? "";
  const walletOptions = wallets.map((wallet) => ({ value: wallet.id, label: wallet.name }));
  const categoryOptions = categories.map((category) => ({ value: category.id, label: category.name }));

  const requestClose = () => {
    if (saving) return;
    if (dirty) {
      setConfirmingDiscard(true);
      return;
    }
    onClose();
  };

  const toggleType = (next: MoneyTransactionType) => {
    if (transaction && transaction.type !== next) return;
    if (next === type) return;
    const kind = next === "income" ? "income" : "expense";
    const list = data?.categories
      .filter((category) => category.kind === kind && !category.isHidden)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "th")) ?? [];
    setType(next);
    setCategoryId(list[0]?.id ?? "");
    setDirty(true);
    setError("");
  };

  const submit = async () => {
    if (!data || saving) return;
    const parsed = parseTHBInput(amount);
    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }
    const today = todayString();
    if (!isValidDateString(occurredOn)) {
      setError("กรุณาเลือกวันที่ให้ถูกต้อง");
      return;
    }
    if (occurredOn > today) {
      setError("ไม่สามารถลงรายการล่วงหน้าได้");
      return;
    }
    if (type === "income" && !mainWallet) {
      setError("ไม่พบกระเป๋าเงินหลัก");
      return;
    }
    if (type === "expense" && !walletId) {
      setError("กรุณาเลือกกระเป๋าเงิน");
      return;
    }
    if (type !== "transfer" && !effectiveCategoryId) {
      setError("กรุณาเลือกหมวดหมู่");
      return;
    }
    if (type === "transfer") {
      if (!fromWalletId || !toWalletId) {
        setError("กรุณาเลือกกระเป๋าต้นทางและปลายทาง");
        return;
      }
      if (fromWalletId === toWalletId) {
        setError("กระเป๋าต้นทางและปลายทางต้องไม่ใช่ใบเดียวกัน");
        return;
      }
    }
    const common = {
      type,
      amountSatang: parsed.satang,
      occurredOn,
      walletId: type === "income" ? mainWallet?.id ?? "" : type === "expense" ? walletId : mainWallet?.id ?? wallets[0]?.id ?? "",
      fromWalletId: type === "transfer" ? fromWalletId : undefined,
      toWalletId: type === "transfer" ? toWalletId : undefined,
      categoryId: type === "transfer" ? null : effectiveCategoryId,
      note: note.trim() || undefined,
    };
    try {
      setSaving(true);
      setError("");
      if (transaction) {
        await updateTransaction({ ...common, id: transaction.id, expectedUpdatedAt: transaction.updatedAt });
        showToast("บันทึกการแก้ไขแล้ว");
      } else {
        await createTransaction(common);
        showToast("เพิ่มรายการแล้ว");
      }
      onClose();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
    <Sheet open onClose={requestClose} title={transaction ? "แก้ไขรายการ" : "เพิ่มรายการ"} eyebrow="กระเป๋าเงิน">
      <div className="money-form">
        <div className="money-segmented" role="tablist" aria-label="ประเภทรายการ">
          {(["expense", "income", "transfer"] as MoneyTransactionType[]).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={type === item}
              className={`money-segmented-btn${type === item ? " is-active" : ""}`}
              onClick={() => toggleType(item)}
              disabled={Boolean(transaction && transaction.type !== item)}
            >
              {TYPE_LABELS[item]}
            </button>
          ))}
        </div>

        <label className="form-field">
          <span>จำนวนเงิน (บาท)</span>
          <input
            className="money-input money-input--amount"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              setDirty(true);
            }}
          />
        </label>

        {type === "income" ? (
          <div className="money-info-row">
            <span>เข้าที่</span>
            <strong>{mainWallet?.name ?? "กระเป๋าเงินหลัก"}</strong>
          </div>
        ) : null}

        {type === "expense" ? (
          <div className="form-field">
            <span>จ่ายจากกระเป๋า</span>
            <MoneySelect
              ariaLabel="จ่ายจากกระเป๋า"
              value={walletId}
              options={walletOptions}
              onChange={(next) => { setWalletId(next); setDirty(true); }}
            />
          </div>
        ) : null}

        {type === "transfer" ? (
          <>
            <div className="form-field">
              <span>จากกระเป๋า</span>
              <MoneySelect
                ariaLabel="จากกระเป๋า"
                value={fromWalletId}
                options={walletOptions}
                onChange={(next) => { setFromWalletId(next); setDirty(true); }}
              />
            </div>
            <div className="form-field">
              <span>ไปกระเป๋า</span>
              <MoneySelect
                ariaLabel="ไปกระเป๋า"
                value={toWalletId}
                placeholder="เลือกกระเป๋า"
                options={[{ value: "", label: "เลือกกระเป๋า" }, ...walletOptions]}
                onChange={(next) => { setToWalletId(next); setDirty(true); }}
              />
            </div>
            <p className="money-note">โอนย้ายไม่นับเป็นรายรับหรือรายจ่าย</p>
          </>
        ) : (
          <div className="form-field">
            <span>หมวดหมู่</span>
            <MoneySelect
              ariaLabel="หมวดหมู่"
              value={effectiveCategoryId}
              placeholder="เลือกหมวดหมู่"
              options={[{ value: "", label: "เลือกหมวดหมู่" }, ...categoryOptions]}
              onChange={(next) => { setCategoryId(next); setDirty(true); }}
            />
          </div>
        )}

        <div className="form-field">
          <span>วันที่</span>
          <MoneyDateField
            ariaLabel="วันที่"
            value={occurredOn}
            max={todayString()}
            onChange={(next) => { setOccurredOn(next); setDirty(true); }}
          />
        </div>

        <label className="form-field">
          <span>โน้ต (ไม่บังคับ)</span>
          <textarea
            className="money-input"
            rows={2}
            maxLength={120}
            value={note}
            onChange={(event) => { setNote(event.target.value); setDirty(true); }}
          />
        </label>

        <FormError message={error} />

        <div className="money-form-actions">
          <button type="button" className="money-btn" onClick={requestClose} disabled={saving}>
            ยกเลิก
          </button>
          <button type="button" className="money-btn money-btn--primary" onClick={() => void submit()} disabled={saving}>
            {saving ? "กำลังบันทึก..." : transaction ? "บันทึกการแก้ไข" : "บันทึกรายการ"}
          </button>
        </div>
      </div>
    </Sheet>
    <ConfirmDialog
      open={confirmingDiscard}
      title="ปิดแบบไม่บันทึกรายการนี้?"
      message="ยังไม่ได้บันทึกการเปลี่ยนแปลง หากปิดตอนนี้ข้อมูลที่แก้ไขจะหายไป"
      confirmLabel="ปิดโดยไม่บันทึก"
      cancelLabel="แก้ไขต่อ"
      danger
      onCancel={() => setConfirmingDiscard(false)}
      onConfirm={() => {
        setConfirmingDiscard(false);
        onClose();
      }}
    />
    </>
  );
}

interface TransactionDetailSheetProps {
  open: boolean;
  transaction: MoneyTransaction | null;
  onClose: () => void;
  onEdit: (transaction: MoneyTransaction) => void;
}

export function TransactionDetailSheet(props: TransactionDetailSheetProps) {
  if (!props.open || !props.transaction) return null;
  return <TransactionDetailSheetInner {...props} transaction={props.transaction} open />;
}

function TransactionDetailSheetInner({
  transaction,
  onClose,
  onEdit,
}: TransactionDetailSheetProps & { transaction: MoneyTransaction }) {
  const { data, requestDeleteTransaction } = useMoney();
  const [confirming, setConfirming] = useState(false);

  if (!data) return null;

  const category = data.categories.find((item) => item.id === transaction.categoryId);
  const walletName = (id?: string) => data.wallets.find((wallet) => wallet.id === id)?.name ?? "ไม่พบกระเป๋า";
  const ruleOrigin = transaction.origin === "rule";
  const walletText =
    transaction.type === "transfer"
      ? `${walletName(transaction.fromWalletId)} → ${walletName(transaction.toWalletId)}`
      : walletName(transaction.walletId);
  const amountPrefix = transaction.type === "income" ? "+" : transaction.type === "expense" ? "−" : "";

  return (
    <>
      <Sheet open onClose={onClose} title="รายละเอียดรายการ" eyebrow={TYPE_LABELS[transaction.type]}>
        <div className="money-detail">
          <section className={`money-detail-hero money-detail-hero--${transaction.type}`} aria-label={`จำนวนเงิน ${formatTHB(transaction.amountSatang)}`}>
            <span className="money-detail-hero-icon" aria-hidden="true">
              {transaction.type === "income" ? <ArrowUpRight /> : transaction.type === "expense" ? <ArrowDownLeft /> : <ArrowLeftRight />}
            </span>
            <div>
              <p className="money-detail-hero-label">จำนวนเงิน</p>
              <p className={`money-detail-amount money-detail-amount--${transaction.type}`}>
                {amountPrefix}{formatTHB(transaction.amountSatang)}
              </p>
            </div>
          </section>
          <dl className="money-detail-list">
            <div className="money-detail-row">
              <dt><span className="money-detail-row-icon" aria-hidden="true"><CalendarDays /></span>วันที่</dt>
              <dd>{formatThaiDate(transaction.occurredOn, true)}</dd>
            </div>
            <div className="money-detail-row">
              <dt><span className="money-detail-row-icon" aria-hidden="true"><Wallet /></span>กระเป๋า</dt>
              <dd>{walletText}</dd>
            </div>
            {transaction.type !== "transfer" ? (
              <div className="money-detail-row">
                <dt><span className="money-detail-row-icon" aria-hidden="true"><Tag /></span>หมวดหมู่</dt>
                <dd>{category?.name ?? "ไม่ระบุ"}</dd>
              </div>
            ) : null}
            <div className="money-detail-row">
              <dt><span className="money-detail-row-icon" aria-hidden="true"><Repeat /></span>ที่มา</dt>
              <dd>{ruleOrigin ? "รายการประจำ" : "บันทึกเอง"}</dd>
            </div>
            {transaction.note ? (
              <div className="money-detail-row money-detail-row--note">
                <dt><span className="money-detail-row-icon" aria-hidden="true"><AlignLeft /></span>โน้ต</dt>
                <dd>{transaction.note}</dd>
              </div>
            ) : null}
          </dl>
          {ruleOrigin ? (
            <p className="money-note">รายการที่สร้างจากรายการประจำจะแก้ไขหรือลบไม่ได้</p>
          ) : (
            <div className="money-form-actions">
              <button type="button" className="money-btn money-btn--danger-ghost" onClick={() => setConfirming(true)}>
                <Trash2 aria-hidden="true" /> ลบรายการ
              </button>
              <button type="button" className="money-btn money-btn--primary" onClick={() => onEdit(transaction)}>
                <Pencil aria-hidden="true" /> แก้ไข
              </button>
            </div>
          )}
        </div>
      </Sheet>
      <ConfirmDialog
        open={confirming}
        title="ลบรายการนี้?"
        message="รายการจะหายจากยอดทันที และจะถูกลบจริงหลัง 3 วินาที หากกดเลิกทำภายในเวลาจะไม่มีการลบ"
        confirmLabel="ลบรายการ"
        danger
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          requestDeleteTransaction(transaction);
          onClose();
        }}
      />
    </>
  );
}
