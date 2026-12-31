"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Clock, Trash2, UtensilsCrossed, X } from "lucide-react";
import { Meal, deleteMeal, restoreMeal } from "@/lib/storage";
import { ROUTES } from "@/lib/routes";
import { MealArt } from "@/components/MealArt";
import { getArtBackground, resolveMealArtId } from "@/lib/art";
import { DIALOG_CLOSE_MS, prefersReducedMotion } from "@/lib/motion";
import {
  DayGroup,
  dayGroupOf,
  daysLeft,
  formatMealDate,
  formatNumber,
  formatThaiDateChip,
  formatTime,
  thaiDateParts,
} from "@/lib/format";

interface PhotoHistoryProps {
  meals: Meal[];
  isLoaded: boolean;
  onUpdate: () => void | Promise<void>;
  viewKey?: string;
  initialMealId?: string | null;
}

interface ToastState {
  message: string;
  undoMeal?: Meal;
}

const GROUPS: { key: DayGroup; label: string }[] = [
  { key: "today", label: "วันนี้" },
  { key: "yesterday", label: "เมื่อวาน" },
  { key: "earlier", label: "ก่อนหน้านี้" },
];

const DAY_MS = 24 * 60 * 60 * 1000;

function formatRangeDate(items: Meal[]): string {
  const dates = items.map((m) => m.createdAt).sort((a, b) => a - b);
  const first = new Date(dates[0]);
  const last = new Date(dates[dates.length - 1]);
  if (first.toDateString() === last.toDateString()) return formatThaiDateChip(first);

  const a = thaiDateParts(first);
  const b = thaiDateParts(last);
  if (a.month === b.month && a.year === b.year) {
    return `${a.day}–${b.day} ${b.month} · ${b.year}`;
  }
  return `${a.day} ${a.month} – ${b.day} ${b.month} · ${b.year}`;
}

function formatGroupDate(group: DayGroup, items: Meal[]): string {
  if (group === "today") return formatThaiDateChip(new Date());
  if (group === "yesterday") return formatThaiDateChip(new Date(Date.now() - DAY_MS));
  return formatRangeDate(items);
}

export default function PhotoHistory({
  meals,
  isLoaded,
  onUpdate,
  viewKey,
  initialMealId,
}: PhotoHistoryProps) {
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const detailDialogRef = useRef<HTMLDialogElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const detailCloseTimerRef = useRef<number | null>(null);
  const initialMealHandledRef = useRef(false);

  useEffect(() => {
    if (initialMealHandledRef.current || !isLoaded || !initialMealId) return;
    initialMealHandledRef.current = true;
    const target = meals.find((meal) => meal.id === initialMealId);
    if (!target) return;
    const frame = window.requestAnimationFrame(() => setSelectedMeal(target));
    return () => window.cancelAnimationFrame(frame);
  }, [initialMealId, isLoaded, meals]);

  useEffect(() => {
    const dialog = detailDialogRef.current;
    if (!dialog) return;
    if (selectedMeal && !dialog.open) {
      if (detailCloseTimerRef.current) {
        window.clearTimeout(detailCloseTimerRef.current);
        detailCloseTimerRef.current = null;
      }
      dialog.classList.remove("is-closing");
      dialog.showModal();
      dialog.scrollTop = 0;
    } else if (!selectedMeal && dialog.open) {
      dialog.close();
    }
  }, [selectedMeal]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (detailCloseTimerRef.current) window.clearTimeout(detailCloseTimerRef.current);
    };
  }, []);

  const requestCloseDetail = () => {
    const dialog = detailDialogRef.current;
    if (!dialog || !dialog.open) {
      setSelectedMeal(null);
      return;
    }
    if (detailCloseTimerRef.current) return;
    if (prefersReducedMotion()) {
      dialog.classList.remove("is-closing");
      dialog.close();
      setSelectedMeal(null);
      return;
    }
    dialog.classList.add("is-closing");
    detailCloseTimerRef.current = window.setTimeout(() => {
      detailCloseTimerRef.current = null;
      dialog.classList.remove("is-closing");
      dialog.close();
      setSelectedMeal(null);
    }, DIALOG_CLOSE_MS);
  };

  const showToast = (message: string, undoMeal?: Meal) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ message, undoMeal });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5200);
  };

  const handleDelete = async (meal: Meal, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (deletingId) return;
    setDeletingId(meal.id);
    try {
      await deleteMeal(meal.id);
      if (selectedMeal?.id === meal.id) requestCloseDetail();
      await onUpdate();
      showToast(`ลบ "${meal.description || "อาหาร"}" แล้ว`, meal);
    } catch (error) {
      console.error("ลบมื้ออาหารไม่สำเร็จ:", error);
      showToast("ลบไม่สำเร็จ ลองใหม่อีกครั้ง");
    } finally {
      setDeletingId(null);
    }
  };

  const handleUndo = async () => {
    if (!toast?.undoMeal) return;
    const meal = toast.undoMeal;
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast(null);
    try {
      await restoreMeal(meal);
      await onUpdate();
    } catch (error) {
      console.error("คืนมื้ออาหารไม่สำเร็จ:", error);
      showToast("คืนรายการไม่สำเร็จ ลองใหม่อีกครั้ง");
    }
  };

  const selectedArtId = selectedMeal
    ? resolveMealArtId({
        artId: selectedMeal.artId,
        description: selectedMeal.description,
        type: selectedMeal.type,
        seed: selectedMeal.id,
      })
    : null;
  const selectedDaysLeft = selectedMeal ? daysLeft(selectedMeal.createdAt) : 0;

  let content: React.ReactNode;
  if (!isLoaded) {
    content = (
      <div className="meal-grid" aria-busy="true" aria-label="กำลังโหลดรายการ">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="skeleton-line"
            style={{ height: "10.5rem", borderRadius: "var(--radius-lg)" }}
          />
        ))}
      </div>
    );
  } else if (meals.length === 0) {
    content = (
      <section className="empty-state" id="emptyState">
        <div className="empty-icon" aria-hidden="true">
          <UtensilsCrossed />
        </div>
        <h2>ยังไม่มีรายการในช่วงนี้</h2>
        <p>ลองเปลี่ยนตัวกรอง หรือกลับไปบันทึกมื้อใหม่ได้เลย</p>
        <Link className="btn btn--butter" href={ROUTES.CAPTURE} style={{ marginTop: "1rem" }}>
          ไปบันทึกมื้อแรก
        </Link>
      </section>
    );
  } else {
    content = (
      <div className="history-list" key={viewKey}>
        {GROUPS.map(({ key, label }) => {
          const items = meals.filter((meal) => dayGroupOf(meal.createdAt) === key);
          if (items.length === 0) return null;

          return (
            <section
              className="group"
              data-group={key}
              aria-labelledby={`group-${key}`}
              key={key}
            >
              <div className="group-head">
                <h2 className="group-title" id={`group-${key}`}>
                  {label}
                </h2>
                <p className="group-date">{formatGroupDate(key, items)}</p>
              </div>

              <div className="meal-grid">
                {items.map((meal) => {
                  const artId = resolveMealArtId({
                    artId: meal.artId,
                    description: meal.description,
                    type: meal.type,
                    seed: meal.id,
                  });
                  const description = meal.description || "อาหาร";
                  const left = daysLeft(meal.createdAt);

                  return (
                    <article className="meal-card" key={meal.id}>
                      <button
                        className="meal-open"
                        type="button"
                        onClick={() => setSelectedMeal(meal)}
                        aria-label={`ดูรายละเอียด ${description}`}
                      >
                        <span
                          className="meal-thumb"
                          data-kind={artId}
                          style={{ background: getArtBackground(artId) }}
                        >
                          <MealArt id={artId} />
                          {meal.type === "snack" && <span className="meal-tag">ของว่าง</span>}
                        </span>
                        <span className="meal-body">
                          <span className="meal-name">{description}</span>
                          <span className="meal-meta">
                            <span className="meal-kcal">
                              {meal.calories != null ? formatNumber(meal.calories) : "—"}
                            </span>
                            <span className="meal-kcal-unit">kcal</span>
                            <span className="meal-dot" aria-hidden="true">
                              ·
                            </span>
                            <span className="meal-time">{formatTime(meal.createdAt)}</span>
                          </span>
                          <span className="meal-exp">เหลือ {left} วัน</span>
                        </span>
                      </button>
                      <button
                        className="meal-del"
                        type="button"
                        onClick={(e) => handleDelete(meal, e)}
                        disabled={deletingId === meal.id}
                        aria-label={`ลบ ${description}`}
                      >
                        <Trash2 aria-hidden="true" />
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <>
      {content}

      <dialog
        className="detail"
        id="detailDialog"
        ref={detailDialogRef}
        aria-labelledby="detailTitle"
        onCancel={(e) => {
          e.preventDefault();
          requestCloseDetail();
        }}
        onClick={(e) => {
          if (e.target !== e.currentTarget) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const outside =
            e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
          if (outside) requestCloseDetail();
        }}
        onClose={() => {
          if (detailCloseTimerRef.current) {
            window.clearTimeout(detailCloseTimerRef.current);
            detailCloseTimerRef.current = null;
          }
          detailDialogRef.current?.classList.remove("is-closing");
          setSelectedMeal(null);
        }}
      >
        {selectedMeal && (
          <>
            <div
              className={`detail-photo ${selectedMeal.imageData ? "has-photo" : ""}`}
              data-kind={selectedArtId ?? undefined}
              style={selectedArtId ? { background: getArtBackground(selectedArtId) } : undefined}
            >
              {selectedMeal.type === "snack" && <span className="detail-tag">ของว่าง</span>}
              {selectedMeal.imageData ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selectedMeal.imageData} alt={selectedMeal.description || "อาหาร"} />
              ) : (
                <MealArt id={selectedArtId ?? "fallback-meal"} />
              )}
              <button
                className="detail-close"
                type="button"
                onClick={requestCloseDetail}
                aria-label="ปิดรายละเอียด"
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <div className="detail-body">
              <h2 className="detail-title" id="detailTitle">
                {selectedMeal.description || "อาหาร"}
              </h2>
              <p className="detail-date">{formatMealDate(selectedMeal.createdAt)}</p>
              <div className="detail-energy">
                <strong>
                  {selectedMeal.calories != null ? formatNumber(selectedMeal.calories) : "—"}
                </strong>
                <span lang="en">kcal</span>
              </div>
              <div className="detail-macros">
                <div className="detail-macro">
                  <span>โปรตีน</span>
                  <strong>{selectedMeal.protein != null ? Math.round(selectedMeal.protein) : "—"}</strong>
                  <small> g</small>
                </div>
                <div className="detail-macro">
                  <span>คาร์บ</span>
                  <strong>{selectedMeal.carbs != null ? Math.round(selectedMeal.carbs) : "—"}</strong>
                  <small> g</small>
                </div>
                <div className="detail-macro">
                  <span>ไขมัน</span>
                  <strong>{selectedMeal.fat != null ? Math.round(selectedMeal.fat) : "—"}</strong>
                  <small> g</small>
                </div>
              </div>
              <p className="detail-expiry">
                <Clock aria-hidden="true" />
                <span>เหลือ {selectedDaysLeft} วันก่อนลบอัตโนมัติ</span>
              </p>
              <div className="detail-actions">
                <button
                  className="btn btn--danger"
                  type="button"
                  onClick={(e) => handleDelete(selectedMeal, e)}
                  disabled={deletingId === selectedMeal.id}
                >
                  <Trash2 aria-hidden="true" />
                  <span>ลบมื้อนี้</span>
                </button>
                <button className="btn btn--ghost" type="button" onClick={requestCloseDetail}>
                  <X aria-hidden="true" />
                  <span>ปิด</span>
                </button>
              </div>
            </div>
          </>
        )}
      </dialog>

      <div className={`toast ${toast ? "is-visible" : ""}`} role="status" aria-live="polite">
        <p>{toast?.message || ""}</p>
        {toast?.undoMeal && (
          <button type="button" onClick={handleUndo}>
            เลิกทำ
          </button>
        )}
      </div>
    </>
  );
}
