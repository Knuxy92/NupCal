"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Plus, Wallet } from "lucide-react";
import { useMoney } from "@/components/money/MoneyProvider";
import { MoneyTopbar, MoneyLoading, MoneyErrorState, Sheet, FormError } from "@/components/money/MoneyUi";
import { computeWalletBalances } from "@/lib/money/selectors";
import { parseSignedTHBInput, formatTHB } from "@/lib/money/format";
import { ROUTES } from "@/lib/routes";

export default function WalletsPage() {
  const money = useMoney();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [opening, setOpening] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const balances = useMemo(() => (money.data ? computeWalletBalances(money.data, money.excludedIds) : []), [money.data, money.excludedIds]);

  if (money.loading) return <MoneyLoading label="กำลังโหลดกระเป๋า" />;
  if (money.error) return <MoneyErrorState message={money.error} onRetry={money.refresh} />;
  if (!money.data) return <MoneyLoading label="กำลังโหลด" />;

  const walletById = new Map(money.data.wallets.map((w) => [w.id, w]));

  const save = async () => {
    setError("");
    if (!name.trim()) { setError("กรุณาตั้งชื่อกระเป๋า"); return; }
    const parsed = opening.trim() ? parseSignedTHBInput(opening) : { ok: true as const, satang: 0 };
    if (!parsed.ok) { setError(parsed.error); return; }
    setBusy(true);
    try {
      await money.createWallet({ name: name.trim(), kind: "sub", openingBalanceSatang: parsed.satang });
      setOpen(false); setName(""); setOpening("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "บันทึกกระเป๋าไม่สำเร็จ");
    } finally { setBusy(false); }
  };

  return (
    <main className="app money-page">
      <MoneyTopbar />
      <div className="money-page-head">
        <Link href={ROUTES.PENNORA_MONEY} className="money-back-link" aria-label="กลับหน้าหลักเงิน"><ArrowLeft aria-hidden="true" /> เงิน</Link>
        <button type="button" className="money-icon-btn" onClick={() => setOpen(true)} aria-label="เพิ่มกระเป๋าย่อย"><Plus aria-hidden="true" /></button>
      </div>
      <div>
        <p className="money-eyebrow">กระเป๋าทั้งหมด</p>
        <h1 className="money-page-title">กระเป๋าเงิน</h1>
      </div>
      <div className="money-wallet-list money-wallet-list--page">
        {balances.map((balance) => {
          const wallet = walletById.get(balance.walletId);
          if (!wallet) return null;
          return (
            <Link key={wallet.id} href={`${ROUTES.PENNORA_MONEY_WALLETS}/${wallet.id}`} className="money-wallet-row">
              <span className="money-wallet-icon"><Wallet aria-hidden="true" /></span>
              <span className="money-wallet-info"><strong>{wallet.name}</strong><span>{wallet.kind === "main" ? "กระเป๋าหลัก" : "กระเป๋าย่อย"}</span></span>
              <strong className={balance.balanceSatang < 0 ? "is-expense" : ""}>{formatTHB(balance.balanceSatang)}</strong>
              <ChevronRight aria-hidden="true" />
            </Link>
          );
        })}
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="เพิ่มกระเป๋าย่อย" eyebrow="กระเป๋าเงิน">
        <div className="money-form">
          <label className="form-field"><span>ชื่อกระเป๋า</span><input className="money-input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="เช่น กระเป๋าอาหาร" /></label>
          <label className="form-field"><span>ยอดตั้งต้น (ไม่นับเป็นรายรับ)</span><input className="money-input" inputMode="decimal" value={opening} onChange={(e) => setOpening(e.target.value)} placeholder="0.00" /></label>
          <FormError message={error} />
          <div className="money-form-actions">
            <button type="button" className="money-btn" onClick={() => setOpen(false)}>ยกเลิก</button>
            <button type="button" className="money-btn money-btn--primary" disabled={busy} onClick={save}>{busy ? "กำลังบันทึก..." : "บันทึก"}</button>
          </div>
        </div>
      </Sheet>
    </main>
  );
}
