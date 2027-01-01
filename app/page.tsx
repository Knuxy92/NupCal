"use client";

import { BrandSwitch } from "@/components/BrandSwitch";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, ScanLine, Type, X, ArrowUpRight, ArrowRight } from "lucide-react";
import { MealArt } from "@/components/MealArt";
import { MealArtStack } from "@/components/MealArtStack";
import { RecentListSkeleton } from "@/components/NupcalSkeleton";
import { PendingAnalysisCard } from "@/components/PendingAnalysisCard";
import { usePendingAnalyses } from "@/components/PendingAnalysisProvider";
import { getMeals, getTodayMeals, cleanupExpired, Meal } from "@/lib/storage";
import { ROUTES } from "@/lib/routes";
import { getArtBackground, resolveMealArtId } from "@/lib/art";
import { formatNumber, formatThaiDateChip, formatTime } from "@/lib/format";
import { DIALOG_CLOSE_MS, prefersReducedMotion } from "@/lib/motion";

const RAIL_COLORS = [
  "var(--color-ink)",
  "var(--color-sky-deep)",
  "var(--color-mint-deep)",
  "var(--color-peach-deep)",
  "var(--color-butter-deep)",
];

const CAPTURE_OPTIONS = [
  { mode: "food", label: "ถ่ายรูปอาหาร", icon: Camera, tone: "opt-butter" },
  { mode: "label", label: "สแกนฉลากโภชนาการ", icon: ScanLine, tone: "opt-sky" },
  { mode: "text", label: "พิมพ์ชื่ออาหาร", icon: Type, tone: "opt-peach" },
] as const;

const HIGH_CALORIES = 3200;
const HIGH_MEALS = 3;
const MAX_PLATES = 5;

function useCountUp(target: number, active: boolean, duration = 900) {
  const [display, setDisplay] = useState(0);
  const previousRef = useRef(0);

  useEffect(() => {
    if (!active) return;
    const from = previousRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || from === target) {
      previousRef.current = target;
      setDisplay(target);
      return;
    }
    let frame = 0;
    const startedAt = performance.now();
    const delta = target - from;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + delta * eased));
      if (progress < 1) {
        frame = window.requestAnimationFrame(tick);
      } else {
        previousRef.current = target;
      }
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [active, duration, target]);

  return display;
}

export default function DashboardPage() {
  const {
    drafts,
    isLoaded: pendingLoaded,
    mealsVersion,
    retryDraft,
    cancelDraft,
  } = usePendingAnalyses();
  const [todayMeals, setTodayMeals] = useState<Meal[]>([]);
  const [recentMeals, setRecentMeals] = useState<Meal[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetTimerRef = useRef<number | null>(null);
  const router = useRouter();

  useEffect(() => {
    return () => {
      if (sheetTimerRef.current) window.clearTimeout(sheetTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        if (mealsVersion === 0) await cleanupExpired();
        const [today, all] = await Promise.all([getTodayMeals(), getMeals()]);
        if (cancelled) return;
        setTodayMeals(today);
        setRecentMeals(all.slice(0, 3));
        setLoadError("");
      } catch (error) {
        console.error("โหลดข้อมูลมื้ออาหารไม่สำเร็จ:", error);
        if (!cancelled) setLoadError("โหลดข้อมูลจากเครื่องไม่สำเร็จ ลองรีเฟรชอีกครั้ง");
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [mealsVersion]);

  const todaySummary = {
    calories: todayMeals.reduce((sum, m) => sum + (m.calories || 0), 0),
    protein: todayMeals.reduce((sum, m) => sum + (m.protein || 0), 0),
    carbs: todayMeals.reduce((sum, m) => sum + (m.carbs || 0), 0),
    fat: todayMeals.reduce((sum, m) => sum + (m.fat || 0), 0),
  };

  const railMeals = todayMeals.filter((m) => (m.calories || 0) > 0).slice(0, 5);
  const railTotal = railMeals.reduce((sum, m) => sum + (m.calories || 0), 0);
  const displayedCalories = useCountUp(todaySummary.calories, isLoaded);
  const mainMeals = todayMeals.filter((meal) => meal.type !== "snack");
  const plateCount = Math.min(mainMeals.length, MAX_PLATES);
  const isHighCalories = isLoaded && todaySummary.calories >= HIGH_CALORIES;
  const isHighMeals = isLoaded && mainMeals.length > HIGH_MEALS;

  const openSheet = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (sheetTimerRef.current) {
      window.clearTimeout(sheetTimerRef.current);
      sheetTimerRef.current = null;
    }
    dialog.classList.remove("is-closing");
    if (!dialog.open) dialog.showModal();
  };

  const closeSheet = (after?: () => void) => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open) {
      after?.();
      return;
    }
    if (sheetTimerRef.current) return;
    if (prefersReducedMotion()) {
      dialog.classList.remove("is-closing");
      dialog.close();
      after?.();
      return;
    }
    dialog.classList.add("is-closing");
    sheetTimerRef.current = window.setTimeout(() => {
      sheetTimerRef.current = null;
      dialog.classList.remove("is-closing");
      dialog.close();
      after?.();
    }, DIALOG_CLOSE_MS);
  };

  return (
    <div className="home-page">
      <a className="skip-link" href="#main">
        ข้ามไปที่เนื้อหา
      </a>

      <div className="app" id="home">
        <header className="topbar">
          <BrandSwitch asHeading />
          <p className="date-chip">
            <time dateTime={new Date().toISOString().slice(0, 10)} suppressHydrationWarning>
              {formatThaiDateChip(new Date())}
            </time>
          </p>
        </header>

        <main id="main">
          <h2 className="sr-only">สรุปอาหารวันนี้</h2>

          <section className="bento" aria-label="สรุปแคลอรี่และสารอาหารวันนี้">
            <article
              className={`tile tile-kcal${isHighCalories ? " is-high" : ""}`}
              aria-label={`วันนี้ ${formatNumber(todaySummary.calories)} กิโลแคลอรี${isHighCalories ? " (สูง)" : ""}`}
            >
              <div className="tile-head">
                <span className="day-pill">วันนี้</span>
                <span className="kcal-unit" lang="en">kcal</span>
              </div>
              <p className="kcal-num" aria-hidden="true">
                {isLoaded ? formatNumber(displayedCalories) : <span className="sk-block sk-on-tint sk-home-kcal" />}
              </p>
              <div className="meal-rail" aria-hidden="true">
                {railMeals.map((meal, index) => (
                  <span
                    key={meal.id}
                    className="rail-seg"
                    style={{
                      width: `${railTotal > 0 ? ((meal.calories || 0) / railTotal) * 100 : 0}%`,
                      background: RAIL_COLORS[index % RAIL_COLORS.length],
                    }}
                  />
                ))}
              </div>
            </article>

            <article className={`tile tile-meals${isHighMeals ? " is-high" : ""}`}>
              <p className="tile-label">มื้ออาหาร</p>
              <p className="meals-count">
                {isLoaded ? (
                  <>
                    <span className="meals-num">{mainMeals.length}</span>
                    <span className="meals-unit">มื้อ</span>
                  </>
                ) : (
                  <span className="sk-block sk-on-tint sk-home-meals" aria-hidden="true" />
                )}
              </p>
              <div
                className={`plates${isHighMeals ? " is-over" : ""}`}
                aria-hidden="true"
              >
                {Array.from({ length: plateCount }, (_, index) => (
                  <span
                    key={index}
                    className="plate"
                    style={{ animationDelay: `${index * 70}ms` }}
                  />
                ))}
              </div>
            </article>

            <button
              className="tile tile-cta"
              type="button"
              onClick={openSheet}
              aria-haspopup="dialog"
              aria-controls="captureSheet"
            >
              <span className="cta-top">
                <span className="cta-title">บันทึกอาหารใหม่</span>
                <span className="cta-sub">ถ่ายรูป · สแกนฉลาก · พิมพ์ชื่อ</span>
              </span>
              <span className="cta-art" aria-hidden="true">
                <span className="cta-cam">
                  <Camera />
                </span>
                <span className="cta-arrow">
                  <ArrowUpRight />
                </span>
              </span>
            </button>

            <article className="tile tile-macro macro-protein" aria-label={`โปรตีน ${Math.round(todaySummary.protein)} กรัม`}>
              <p className="macro-label">
                <span className="macro-dot" aria-hidden="true" />
                โปรตีน
              </p>
              <p className="macro-value" aria-hidden="true">
                {isLoaded ? (
                  <>
                    <span className="macro-num">{Math.round(todaySummary.protein)}</span>
                    <span className="macro-unit">g</span>
                  </>
                ) : (
                  <span className="sk-block sk-on-tint sk-home-macro" />
                )}
              </p>
            </article>

            <article className="tile tile-macro macro-carb" aria-label={`คาร์บ ${Math.round(todaySummary.carbs)} กรัม`}>
              <p className="macro-label">
                <span className="macro-dot" aria-hidden="true" />
                คาร์บ
              </p>
              <p className="macro-value" aria-hidden="true">
                {isLoaded ? (
                  <>
                    <span className="macro-num">{Math.round(todaySummary.carbs)}</span>
                    <span className="macro-unit">g</span>
                  </>
                ) : (
                  <span className="sk-block sk-on-tint sk-home-macro" />
                )}
              </p>
            </article>

            <article className="tile tile-macro macro-fat" aria-label={`ไขมัน ${Math.round(todaySummary.fat)} กรัม`}>
              <p className="macro-label">
                <span className="macro-dot" aria-hidden="true" />
                ไขมัน
              </p>
              <p className="macro-value" aria-hidden="true">
                {isLoaded ? (
                  <>
                    <span className="macro-num">{Math.round(todaySummary.fat)}</span>
                    <span className="macro-unit">g</span>
                  </>
                ) : (
                  <span className="sk-block sk-on-tint sk-home-macro" />
                )}
              </p>
            </article>
          </section>

          <section className="recent" id="recent" aria-labelledby="recent-title">
            <div className="section-head">
              <h2 id="recent-title">มื้อล่าสุด</h2>
              <Link className="see-all" href={ROUTES.HISTORY}>
                ดูทั้งหมด
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>

            {!isLoaded || !pendingLoaded ? (
              <RecentListSkeleton />
            ) : loadError ? (
              <div className="empty-recent" role="alert">
                {loadError}
              </div>
            ) : drafts.length === 0 && recentMeals.length === 0 ? (
              <div className="empty-recent">
                ยังไม่มีมื้ออาหาร เริ่มบันทึกมื้อแรกได้เลย
              </div>
            ) : (
              <ul className="recent-list" id="recent-list">
                {drafts.map((draft) => (
                  <li className="recent-entry" key={draft.id}>
                    <PendingAnalysisCard
                      draft={draft}
                      variant="home"
                      onRetry={retryDraft}
                      onCancel={cancelDraft}
                    />
                  </li>
                ))}
                {recentMeals.slice(0, Math.max(0, 3 - drafts.length)).map((meal) => {
                  const artId = resolveMealArtId({
                    artId: meal.artId,
                    description: meal.description,
                    type: meal.type,
                    seed: meal.id,
                  });
                  const mealItems = meal.items && meal.items.length > 1 ? meal.items : null;
                  const href = `${ROUTES.HISTORY}?meal=${encodeURIComponent(meal.id)}`;
                  const summary = (
                    <>
                      <div className="recent-body">
                        <div className="recent-name">
                          <span className="recent-title">{meal.description || "อาหาร"}</span>
                          {meal.type === "snack" && <span className="recent-tag">ของว่าง</span>}
                        </div>
                        <p className="recent-meta">{formatTime(meal.createdAt)}</p>
                      </div>
                      <div className="recent-kcal">
                        <strong>{meal.calories != null ? formatNumber(meal.calories) : "—"}</strong>
                        <span>kcal</span>
                      </div>
                    </>
                  );
                  return (
                    <li className="recent-entry" key={meal.id}>
                      {mealItems ? (
                        <div className="recent-item recent-link recent-link--stack">
                          <MealArtStack
                            items={mealItems}
                            size="sm"
                            onActivate={() => router.push(href)}
                          />
                          <Link className="recent-row-link" href={href}>
                            {summary}
                          </Link>
                        </div>
                      ) : (
                        <Link className="recent-item recent-link" href={href}>
                          <span
                            className="recent-thumb"
                            style={{ background: getArtBackground(artId) }}
                            aria-hidden="true"
                          >
                            <MealArt id={artId} />
                          </span>
                          {summary}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </main>
      </div>

      <dialog
        className="sheet"
        id="captureSheet"
        ref={dialogRef}
        aria-labelledby="captureSheetTitle"
        onCancel={(e) => {
          e.preventDefault();
          closeSheet();
        }}
        onClose={() => {
          if (sheetTimerRef.current) {
            window.clearTimeout(sheetTimerRef.current);
            sheetTimerRef.current = null;
          }
          dialogRef.current?.classList.remove("is-closing");
        }}
        onClick={(e) => {
          if (e.target !== e.currentTarget) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const outside =
            e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
          if (outside) closeSheet();
        }}
      >
        <div className="sheet-head">
          <div>
            <p className="sheet-eyebrow">บันทึกมื้อใหม่</p>
            <h2 className="sheet-title" id="captureSheetTitle">
              เลือกวิธีบันทึก
            </h2>
          </div>
          <button className="icon-btn" type="button" onClick={() => closeSheet()} aria-label="ปิด">
            <X />
          </button>
        </div>
        <div className="sheet-options">
          {CAPTURE_OPTIONS.map(({ mode, label, icon: Icon, tone }) => (
            <Link
              key={mode}
              className="sheet-option"
              href={`${ROUTES.CAPTURE}?mode=${mode}`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                closeSheet(() => router.push(`${ROUTES.CAPTURE}?mode=${mode}`));
              }}
            >
              <span className={`opt-icon ${tone}`} aria-hidden="true">
                <Icon />
              </span>
              <span className="opt-label">{label}</span>
              <ArrowRight className="opt-go" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </dialog>
    </div>
  );
}
