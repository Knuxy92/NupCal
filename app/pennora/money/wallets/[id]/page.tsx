"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Trash2 } from "lucide-react";
import { useMoney } from "@/components/money/MoneyProvider";
import { MoneyTopbar, MoneyLoading, MoneyErrorState, Sheet, ConfirmDialog, FormError } from "@/components/money/MoneyUi";
import { computeWalletBalances } from "@/lib/money/selectors";
import { parseSignedTHBInput, formatTHB } from "@/lib/money/format";
import { dayLabel } from "@/lib/money/dates";
import { ROUTES } from "@/lib/routes";

export default function WalletDetailPage() {
  const money = useMoney();
  const router = useRouter();
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [name, setName] = useState("");
  const [opening, setOpening] = useState("");
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [busy, setBusy] = useState(false);

  const wallet = money.data?.wallets.find((w) => w.id === id) ?? null;
  const balance = useMemo(() => money.data ? computeWalletBalances(money.data, money.excludedIds).find((b) => b.walletId === id) : undefined, [money.data, money.excludedIds, id]);

  if (money.loading) return <MoneyLoading label="กำลังโหลดกระเป๋า" />;
  if (money.error) return <MoneyErrorState message={money.error} onRetry={money.refresh} />;
  if (!money.data) return <MoneyLoading label="กำลังโหลด" />;
  if (!wallet) return <MoneyErrorState message="ไม่พบกระเป๋าเงินนี้" onRetry={() => router.push(ROUTES.PENNORA_MONEY_WALLETS)} />;

  const txs = money.data.transactions.filter((t) => !money.excludedIds.includes(t.id) && (t.walletId === id || t.fromWalletId === id || t.toWalletId === id)).slice().sort((a, b) => b.occurredOn.localeCompare(a.occurredOn) || b.createdAt - a.createdAt);

  const openEdit = () => {
    setName(wallet.name);
    setOpening(wallet.openingBalanceSatang ? String(wallet.openingBalanceSatang / 100) : "");
    setError("");
    setEditOpen(true);
  };

  const saveEdit = async () => {
    setError("");
    if (!name.trim()) { setError("กรุณาตั้งชื่อกระเป๋า"); return; }
    const parsed = opening.trim() ? parseSignedTHBInput(opening) : { ok: true as const, satang: 0 };
    if (!parsed.ok) { setError(parsed.error); return; }
    setBusy(true);
    try {
      await money.updateWallet({ id: wallet.id, name: name.trim(), openingBalanceSatang: parsed.satang, expectedUpdatedAt: wallet.updatedAt });
      setEditOpen(false);
    } catch (err) { setError(err instanceof Error ? err.message : "แก้ไขไม่สำเร็จ"); }
    finally { setBusy(false); }
  };

  const confirmDelete = async () => {
    setDeleteError("");
    setBusy(true);
    try {
      await money.deleteWallet(wallet.id, wallet.updatedAt);
      setDeleteOpen(false);
      router.push(ROUTES.PENNORA_MONEY_WALLETS);
    } catch (err) { setDeleteError(err instanceof Error ? err.message : "ลบกระเป๋าไม่สำเร็จ"); }
    finally { setBusy(false); }
  };

  return (
    <main className="app money-page">
      <MoneyTopbar />
      <div className="money-page-head">
        <Link href={ROUTES.PENNORA_MONEY_WALLETS} className="money-back-link" aria-label="กลับหน้ากระเป๋าเงิน"><ArrowLeft aria-hidden="true" /> กระเป๋าเงิน</Link>
        <button type="button" className="money-link" onClick={openEdit}>แก้ไข</button>
      </div>
      <div>
        <p className="money-eyebrow">{wallet.kind === "main" ? "กระเป๋าหลัก" : "กระเป๋าย่อย"}</p>
        <h1 className="money-page-title">{wallet.name}</h1>
      </div>
      <section className={`money-balance-card${(balance?.balanceSatang ?? 0) < 0 ? " is-negative" : ""}`}>
        <p className="money-eyebrow">ยอดคงเหลือ</p>
        <p className="money-balance-amount">{formatTHB(balance?.balanceSatang ?? wallet.openingBalanceSatang)}</p>
        <p className="money-muted">ยอดตั้งต้น {formatTHB(wallet.openingBalanceSatang)}</p>
        {(balance?.balanceSatang ?? 0) < 0 ? <p className="money-warning"><AlertTriangle aria-hidden="true" /> กระเป๋านี้มียอดติดลบ</p> : null}
      </section>
      <section className="money-panel">
        <h2>รายการในกระเป๋า</h2>
        {txs.length === 0 ? <div className="money-empty"><p>ยังไม่มีรายการ</p><span>รายการที่เกี่ยวกับกระเป๋านี้จะแสดงที่นี่</span></div> : (
          <ul className="money-tx-list">
            {txs.map((tx) => {
              const sign = tx.type === "income" || (tx.type === "transfer" && tx.toWalletId === id) ? "+" : "-";
              return (
                <li key={tx.id} className="money-tx-row money-tx-row--static">
                  <span className={`money-tx-dot is-${tx.type}`} aria-hidden="true" />
                  <span className="money-tx-info"><strong>{tx.note || (tx.type === "transfer" ? "โอนย้าย" : tx.type === "income" ? "รายรับ" : "รายจ่าย")}</strong><span>{dayLabel(tx.occurredOn)}</span></span>
                  <strong className={`money-tx-amount is-${sign === "+" ? "income" : "expense"}`}>{sign}{formatTHB(tx.amountSatang)}</strong>
                </li>
              );
            })}
          </ul>
        )}
        {wallet.kind !== "main" ? (
          <button type="button" className="money-btn money-btn--danger-ghost money-delete-wallet" onClick={() => { setDeleteError(""); setDeleteOpen(true); }}><Trash2 aria-hidden="true" /> ลบกระเป๋านี้</button>
        ) : null}
      </section>

      <Sheet open={editOpen} onClose={() => setEditOpen(false)} title="แก้ไขกระเป๋าเงิน" eyebrow="กระเป๋าเงิน">
        <div className="money-form">
          <label className="form-field"><span>ชื่อกระเป๋า</span><input className="money-input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label>
          <label className="form-field"><span>ยอดตั้งต้น</span><input className="money-input" inputMode="decimal" value={opening} onChange={(e) => setOpening(e.target.value)} /></label>
          <FormError message={error} />
          <div className="money-form-actions">
            <button type="button" className="money-btn" onClick={() => setEditOpen(false)}>ยกเลิก</button>
            <button type="button" className="money-btn money-btn--primary" disabled={busy} onClick={saveEdit}>{busy ? "กำลังบันทึก..." : "บันทึก"}</button>
          </div>
        </div>
      </Sheet>
      <ConfirmDialog open={deleteOpen} title="ลบกระเป๋าเงินนี้?" message="ลบได้เฉพาะกระเป๋าที่ไม่มีรายการและยอดเป็นศูนย์" confirmLabel="ลบกระเป๋า" danger busy={busy} onCancel={() => setDeleteOpen(false)} onConfirm={confirmDelete}>
        <FormError message={deleteError} />
      </ConfirmDialog>
    </main>
  );
}
