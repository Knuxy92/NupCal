"use client";

import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { BrandSwitch } from "@/components/BrandSwitch";

export function MoneyTopbar() {
  return (
    <header className="topbar">
      <BrandSwitch />
    </header>
  );
}

export function MoneyLoading({ label = "กำลังโหลดข้อมูลเงิน" }: { label?: string }) {
  return (
    <main className="app money-page" aria-busy="true">
      <MoneyTopbar />
      <p className="money-sr-only" role="status" aria-live="polite">{label}</p>
      <div className="money-skel-head" aria-hidden="true">
        <div className="money-skel-stack">
          <span className="money-skeleton money-skeleton--eyebrow" />
          <span className="money-skeleton money-skeleton--title" />
        </div>
        <span className="money-skeleton money-skeleton--icon" />
      </div>
      <span className="money-skeleton money-skeleton--hero" aria-hidden="true" />
      <div className="money-skel-grid" aria-hidden="true">
        <span className="money-skeleton money-skeleton--stat" />
        <span className="money-skeleton money-skeleton--stat" />
        <span className="money-skeleton money-skeleton--stat" />
      </div>
      <div className="money-skel-panel" aria-hidden="true">
        <span className="money-skeleton money-skeleton--label" />
        <span className="money-skeleton money-skeleton--row" />
        <span className="money-skeleton money-skeleton--row" />
        <span className="money-skeleton money-skeleton--row" />
      </div>
    </main>
  );
}

export function MoneyErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="money-state money-state--error" role="alert">
      <p>{message}</p>
      <button type="button" className="money-btn money-btn--primary" onClick={onRetry}>
        ลองใหม่
      </button>
    </div>
  );
}

export function Sheet({
  open,
  onClose,
  title,
  eyebrow,
  children,
  className = "",
  hideClose = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
  hideClose?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      try {
        dialog.showModal();
      } catch {
        dialog.setAttribute("open", "");
      }
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => previous?.focus?.();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`sheet money-sheet ${className}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {open ? (
        <div className="money-sheet-inner">
          <div className="sheet-head">
            <div className="money-sheet-heading">
              <h2 id={titleId} className="sheet-title">{title}</h2>
              {eyebrow ? <p className="sheet-eyebrow">{eyebrow}</p> : null}
            </div>
            {hideClose ? null : (
              <button type="button" className="money-sheet-close" aria-label="ปิด" onClick={onClose}>
                ×
              </button>
            )}
          </div>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "ยืนยัน",
  cancelLabel = "ยกเลิก",
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
  children,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
}) {
  return (
    <Sheet open={open} onClose={onCancel} title={title} className="money-sheet--confirm" hideClose>
      <p className="money-confirm-text">{message}</p>
      {children}
      <div className="money-form-actions">
        <button type="button" className="money-btn" onClick={onCancel} disabled={busy}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`money-btn ${danger ? "money-btn--danger" : "money-btn--primary"}`}
          onClick={onConfirm}
          disabled={busy}
        >
          {busy ? "กำลังบันทึก..." : confirmLabel}
        </button>
      </div>
    </Sheet>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className="form-error" role="alert">
      {message}
    </p>
  );
}
