"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { useMoney } from "@/components/money/MoneyProvider";
import { ConfirmDialog, FormError, MoneyErrorState, MoneyLoading, MoneyTopbar, Sheet } from "@/components/money/MoneyUi";
import { MoneySelect } from "@/components/money/MoneyControls";
import { ROUTES } from "@/lib/routes";
import type { MoneyCategory, MoneyCategoryKind } from "@/lib/money/types";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "ทำรายการไม่สำเร็จ";
}

export default function CategoriesPage() {
  const money = useMoney();
  const { data, loading, error, refresh, createCategory, updateCategory, deleteCategory } = money;
  const [kind, setKind] = useState<MoneyCategoryKind>("expense");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<MoneyCategory | null>(null);
  const [name, setName] = useState("");
  const [isHidden, setIsHidden] = useState(false);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<MoneyCategory | null>(null);
  const [reassignToId, setReassignToId] = useState("");

  const categories = useMemo(
    () => (data ? data.categories.filter((c) => c.kind === kind).sort((a, b) => Number(a.isHidden) - Number(b.isHidden) || a.sortOrder - b.sortOrder) : []),
    [data, kind],
  );
  const reassignTargets = useMemo(
    () => (data && deleting ? data.categories.filter((c) => c.kind === deleting.kind && c.id !== deleting.id && !c.isHidden) : []),
    [data, deleting],
  );
  const deletingRefs = data && deleting ? data.transactions.filter((t) => t.categoryId === deleting.id).length : 0;

  if (loading && !data) return <MoneyLoading />;
  if (error && !data) return <MoneyErrorState message={error} onRetry={() => void refresh()} />;
  if (!data) return null;

  const openCreate = () => {
    setEditing(null);
    setName("");
    setIsHidden(false);
    setFormError("");
    setSheetOpen(true);
  };
  const openEdit = (category: MoneyCategory) => {
    setEditing(category);
    setName(category.name);
    setIsHidden(category.isHidden);
    setFormError("");
    setSheetOpen(true);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return setFormError("ใส่ชื่อหมวดก่อนบันทึก");
    setBusy(true);
    setFormError("");
    try {
      if (editing) {
        await updateCategory({ id: editing.id, name: name.trim(), isHidden, expectedUpdatedAt: editing.updatedAt });
      } else {
        await createCategory({ name: name.trim(), kind });
      }
      setSheetOpen(false);
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleHidden = async (category: MoneyCategory) => {
    try {
      await updateCategory({ id: category.id, name: category.name, isHidden: !category.isHidden, expectedUpdatedAt: category.updatedAt });
    } catch (err) {
      setFormError(errorText(err));
    }
  };

  const startDelete = (category: MoneyCategory) => {
    setDeleting(category);
    setReassignToId("");
    setFormError("");
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    if (deletingRefs > 0 && !reassignToId) {
      setFormError("มีรายการที่ใช้หมวดนี้อยู่ ต้องเลือกหมวดปลายทางก่อนลบ");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      await deleteCategory(deleting.id, reassignToId || undefined, deleting.updatedAt);
      setDeleting(null);
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="app money-page">
      <MoneyTopbar />
      <div className="money-page-head">
        <Link href={ROUTES.PENNORA_MONEY_SETTINGS} className="money-back-link" aria-label="กลับหน้าตั้งค่า"><ArrowLeft aria-hidden="true" /> ตั้งค่า</Link>
        <button type="button" className="money-btn money-btn--primary money-btn--sm" onClick={openCreate}><Plus aria-hidden="true" /> เพิ่มหมวด</button>
      </div>
      <div className="money-segmented" role="tablist" aria-label="ประเภทหมวด">
        <button type="button" role="tab" aria-selected={kind === "expense"} className={`money-segmented-btn${kind === "expense" ? " is-active" : ""}`} onClick={() => setKind("expense")}>รายจ่าย</button>
        <button type="button" role="tab" aria-selected={kind === "income"} className={`money-segmented-btn${kind === "income" ? " is-active" : ""}`} onClick={() => setKind("income")}>รายรับ</button>
      </div>
      {formError && !sheetOpen && !deleting ? <FormError message={formError} /> : null}
      <section className="money-section">
        <div className="money-card">
          {categories.length === 0 ? <div className="money-empty">ยังไม่มีหมวดในกลุ่มนี้</div> : categories.map((category) => (
            <div className="money-category-row" key={category.id}>
              <button type="button" className="money-link-btn" onClick={() => openEdit(category)}>
                {category.name} {category.isHidden ? <span className="money-status-tag">ซ่อนอยู่</span> : null}
              </button>
              <div className="money-rule-actions">
                <button type="button" className="money-icon-btn" aria-label={category.isHidden ? "แสดงหมวด" : "ซ่อนหมวด"} onClick={() => void toggleHidden(category)}>
                  {category.isHidden ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
                </button>
                <button type="button" className="money-icon-btn" aria-label="ลบหมวด" onClick={() => startDelete(category)}><Trash2 aria-hidden="true" /></button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title={editing ? "แก้ไขหมวดหมู่" : "เพิ่มหมวดหมู่"} eyebrow={kind === "expense" ? "รายจ่าย" : "รายรับ"}>
        <form className="money-form" onSubmit={submit}>
          <label className="form-field">
            <span>ชื่อหมวด</span>
            <input className="money-input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
          </label>
          {editing ? (
            <label className="money-check-row">
              <input type="checkbox" checked={isHidden} onChange={(e) => setIsHidden(e.target.checked)} />
              <span>ซ่อนจากตัวเลือกตอนเพิ่มรายการใหม่</span>
            </label>
          ) : null}
          <FormError message={formError} />
          <div className="money-form-actions">
            <button type="button" className="money-btn money-btn--ghost" onClick={() => setSheetOpen(false)}>ยกเลิก</button>
            <button type="submit" className="money-btn money-btn--primary" disabled={busy}>{busy ? "กำลังบันทึก..." : "บันทึกหมวด"}</button>
          </div>
        </form>
      </Sheet>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={deletingRefs > 0 ? "ย้ายรายการแล้วลบหมวด?" : "ลบหมวดนี้?"}
        message={deletingRefs > 0 ? `มีรายการ ${deletingRefs} รายการที่ใช้หมวดนี้ เลือกหมวดปลายทางก่อนลบ` : "ลบได้เพราะยังไม่มีรายการที่ใช้หมวดนี้"}
        confirmLabel="ลบหมวด"
        danger
        busy={busy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => { setDeleting(null); setFormError(""); }}
      >
        {deletingRefs > 0 ? (
          <div className="form-field">
            <span>ย้ายรายการไปที่</span>
            <MoneySelect
              ariaLabel="ย้ายรายการไปที่"
              value={reassignToId}
              placeholder="เลือกหมวดปลายทาง"
              onChange={setReassignToId}
              options={[
                { value: "", label: "เลือกหมวดปลายทาง" },
                ...reassignTargets.map((category) => ({ value: category.id, label: category.name })),
              ]}
            />
          </div>
        ) : null}
        <FormError message={formError} />
      </ConfirmDialog>
    </main>
  );
}
