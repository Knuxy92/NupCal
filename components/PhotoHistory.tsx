"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Clock, Trash2, UtensilsCrossed, X } from "lucide-react";
import { Meal, PendingAnalysis, deleteMeal, restoreMeal } from "@/lib/storage";
import { ROUTES } from "@/lib/routes";
import { MealArt } from "@/components/MealArt";
import { MealArtStack } from "@/components/MealArtStack";
import { PendingAnalysisCard } from "@/components/PendingAnalysisCard";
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
  pendingDrafts?: PendingAnalysis[];
  isLoaded: boolean;
  onUpdate: () => void | Promise<void>;
  onRetryDraft?: (id: string) => void | Promise<void>;
  onCancelDraft?: (id: string) => void | Promise<void>;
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

function formatRangeDate(items: { createdAt: number }[]): string {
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

function formatGroupDate(group: DayGroup, items: { createdAt: number }[]): string {
  if (group === "today") return formatThaiDateChip(new Date());
  if (group === "yesterday") return formatThaiDateChip(new Date(Date.now() - DAY_MS));
  return formatRangeDate(items);
}

export default function PhotoHistory({
  meals,
  pendingDrafts = [],
  isLoaded,
  onUpdate,
  onRetryDraft,
  onCancelDraft,
  viewKey,
  initialMealId,
}: PhotoHistoryProps) {
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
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
    const frame = window.requestAnimationFrame(() => {
      setPhotoIndex(0);
      setSelectedMeal(target);
    });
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

  const openDetail = (meal: Meal) => {
    setPhotoIndex(0);
    setSelectedMeal(meal);
  };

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
  const selectedPhotos = selectedMeal
    ? selectedMeal.imageDatas && selectedMeal.imageDatas.length > 0
      ? selectedMeal.imageDatas
      : selectedMeal.imageData
        ? [selectedMeal.imageData]
        : []
    : [];
  const safePhotoIndex = selectedPhotos.length > 0 ? photoIndex % selectedPhotos.length : 0;
  const showPrevPhoto = () =>
    setPhotoIndex((index) => (index - 1 + selectedPhotos.length) % selectedPhotos.length);
  const showNextPhoto = () =>
    setPhotoIndex((index) => (index + 1) % selectedPhotos.length);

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
  } else if (meals.length === 0 && pendingDrafts.length === 0) {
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
          const groupPending = pendingDrafts.filter(
            (draft) => dayGroupOf(draft.createdAt) === key
          );
          if (items.length === 0 && groupPending.length === 0) return null;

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
                <p className="group-date">
                  {formatGroupDate(key, [...items, ...groupPending])}
                </p>
              </div>

              <div className="meal-grid">
                {groupPending.map((draft) => (
                  <PendingAnalysisCard
                    key={draft.id}
                    draft={draft}
                    variant="history"
                    onRetry={onRetryDraft}
                    onCancel={onCancelDraft}
                  />
                ))}
                {items.map((meal) => {
                  const artId = resolveMealArtId({
                    artId: meal.artId,
                    description: meal.description,
                    type: meal.type,
                    seed: meal.id,
                  });
                  const description = meal.description || "อาหาร";
                  const left = daysLeft(meal.createdAt);
                  const mealItems = meal.items && meal.items.length > 1 ? meal.items : null;

                  return (
                    <article className="meal-card" key={meal.id}>
                      <button
                        className="meal-open"
                        type="button"
                        onClick={() => openDetail(meal)}
                        aria-label={`ดูรายละเอียด ${description}`}
                      >
                        {mealItems ? (
                          <span className="meal-thumb meal-thumb--stack">
                            {meal.type === "snack" && <span className="meal-tag">ของว่าง</span>}
                          </span>
                        ) : (
                          <span
                            className="meal-thumb"
                            data-kind={artId}
                            style={{ background: getArtBackground(artId) }}
                          >
                            <MealArt id={artId} />
                            {meal.type === "snack" && <span className="meal-tag">ของว่าง</span>}
                          </span>
                        )}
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
                      {mealItems ? (
                        <MealArtStack
                          items={mealItems}
                          size="md"
                          onActivate={() => openDetail(meal)}
                          className="meal-card-stack"
                        />
                      ) : null}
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
        onKeyDown={(e) => {
          if (selectedPhotos.length <= 1 || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            setPhotoIndex((index) => (index - 1 + selectedPhotos.length) % selectedPhotos.length);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            setPhotoIndex((index) => (index + 1) % selectedPhotos.length);
          }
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
              className={`detail-photo ${selectedPhotos.length > 0 ? "has-photo" : ""}`}
              data-kind={selectedPhotos.length > 0 ? undefined : selectedArtId ?? undefined}
              style={selectedPhotos.length > 0 ? undefined : selectedArtId ? { background: getArtBackground(selectedArtId) } : undefined}
            >
              {selectedMeal.type === "snack" && <span className="detail-tag">ของว่าง</span>}
              {selectedPhotos.length > 0 ? (
                <div className="photo-carousel">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="photo-carousel-img"
                    src={selectedPhotos[safePhotoIndex]}
                    alt={`${selectedMeal.description || "อาหาร"} รูปที่ ${safePhotoIndex + 1} จาก ${selectedPhotos.length}`}
                  />
                  {selectedPhotos.length > 1 && (
                    <>
                      <button
                        className="photo-carousel-btn photo-carousel-btn--prev"
                        type="button"
                        onClick={showPrevPhoto}
                        aria-label="รูปก่อนหน้า"
                      >
                        <ChevronLeft aria-hidden="true" />
                      </button>
                      <button
                        className="photo-carousel-btn photo-carousel-btn--next"
                        type="button"
                        onClick={showNextPhoto}
                        aria-label="รูปถัดไป"
                      >
                        <ChevronRight aria-hidden="true" />
                      </button>
                      <span className="photo-carousel-count" aria-live="polite">
                        {safePhotoIndex + 1}/{selectedPhotos.length}
                      </span>
                    </>
                  )}
                </div>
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
              {selectedMeal.items && selectedMeal.items.length > 0 && (
                <div className="meal-breakdown meal-breakdown--detail">
                  <div className="meal-breakdown-head">
                    <span>ในมื้อนี้</span>
                    <span>{selectedMeal.items.length} รายการ</span>
                  </div>
                  {selectedMeal.items.map((item, index) => {
                    const itemArtId = resolveMealArtId({
                      artId: item.artId,
                      description: item.name,
                      type: selectedMeal.type,
                      seed: `${selectedMeal.id}-${index}`,
                    });
                    return (
                      <div className="meal-bd-row meal-bd-row--detail" key={`${item.name}-${index}`}>
                        <span
                          className="meal-bd-art"
                          style={{ background: getArtBackground(itemArtId) }}
                          aria-hidden="true"
                        >
                          <MealArt id={itemArtId} />
                        </span>
                        <span className="meal-bd-info">
                          <span className="meal-bd-name">
                            {item.name}
                            {item.amount ? <small>{item.amount}</small> : null}
                          </span>
                          <span className="meal-bd-macros">
                            โปรตีน {Math.round(item.protein)} g · คาร์บ {Math.round(item.carbs)} g · ไขมัน {Math.round(item.fat)} g
                          </span>
                        </span>
                        <span className="meal-bd-kcal">{formatNumber(item.calories)} kcal</span>
                      </div>
                    );
                  })}
                </div>
              )}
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
