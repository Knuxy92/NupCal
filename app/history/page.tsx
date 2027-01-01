"use client";

import { BrandSwitch } from "@/components/BrandSwitch";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import PhotoHistory from "@/components/PhotoHistory";
import { usePendingAnalyses } from "@/components/PendingAnalysisProvider";
import { getMeals, cleanupExpired, Meal } from "@/lib/storage";
import { ROUTES } from "@/lib/routes";
import { STORAGE_CONFIG } from "@/lib/config";
import { formatNumber } from "@/lib/format";

type DateFilter = "all" | "today" | "week";

const DAY_MS = 24 * 60 * 60 * 1000;

export default function HistoryPage() {
  const { drafts, mealsVersion, retryDraft, cancelDraft } = usePendingAnalyses();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [filter, setFilter] = useState<DateFilter>("all");
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [initialMealId, setInitialMealId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadInitial() {
      const mealParam = new URLSearchParams(window.location.search).get("meal");
      if (!cancelled && mealParam) setInitialMealId(mealParam);
      try {
        await cleanupExpired();
        const allMeals = await getMeals();
        if (!cancelled) setMeals(allMeals);
      } catch (error) {
        console.error("โหลดประวัติไม่สำเร็จ:", error);
        if (!cancelled) setLoadError("โหลดประวัติจากเครื่องไม่สำเร็จ ลองรีเฟรชอีกครั้ง");
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }

    loadInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  const reloadMeals = useCallback(async () => {
    try {
      const allMeals = await getMeals();
      setMeals(allMeals);
    } catch (error) {
      console.error("อัปเดตประวัติไม่สำเร็จ:", error);
      throw error;
    }
  }, []);

  useEffect(() => {
    if (mealsVersion === 0) return;
    let cancelled = false;

    getMeals()
      .then((allMeals) => {
        if (!cancelled) setMeals(allMeals);
      })
      .catch((error) => {
        console.error("อัปเดตประวัติไม่สำเร็จ:", error);
      });

    return () => {
      cancelled = true;
    };
  }, [mealsVersion]);

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const weekCutoff = now.getTime() - STORAGE_CONFIG.expiryDays * DAY_MS;

  const todayCount = meals.filter((meal) => meal.createdAt >= todayStart).length;
  const weekCount = meals.filter((meal) => meal.createdAt >= weekCutoff).length;

  const filteredMeals = meals.filter((meal) => {
    if (filter === "all") return true;
    if (filter === "today") return meal.createdAt >= todayStart;
    return meal.createdAt >= weekCutoff;
  });

  const filteredDrafts = drafts.filter((draft) => {
    if (filter === "all") return true;
    if (filter === "today") return draft.createdAt >= todayStart;
    return draft.createdAt >= weekCutoff;
  });

  const summaryCalories = filteredMeals.reduce((sum, meal) => sum + (meal.calories || 0), 0);
  const summaryMealCount = filteredMeals.filter((meal) => meal.type !== "snack").length;
  const summaryLabel =
    filter === "today" ? "วันนี้" : `${STORAGE_CONFIG.expiryDays} วันล่าสุด`;

  const FILTERS: { value: DateFilter; label: string; count: number }[] = [
    { value: "all", label: "ทั้งหมด", count: meals.length },
    { value: "today", label: "วันนี้", count: todayCount },
    { value: "week", label: "สัปดาห์นี้", count: weekCount },
  ];

  return (
    <div className="history-page">
      <a className="skip-link" href="#main">
        ข้ามไปที่เนื้อหาหลัก
      </a>

      <div className="app">
        <header className="topbar">
          <div className="topbar-left">
            <Link className="back-btn" href={ROUTES.HOME} aria-label="กลับหน้าหลัก">
              <ArrowLeft />
            </Link>
            <BrandSwitch />
          </div>
          <p className="date-chip">ประวัติ</p>
        </header>

        <main id="main">
          <div className="intro">
            <p className="eyebrow">History</p>
            <h1>ประวัติการกิน</h1>
            <p>ย้อนดูทุกมื้อที่บันทึกไว้ในเครื่องนี้</p>
          </div>

          <section className="summary" aria-label="สรุปรายการ" aria-busy={!isLoaded}>
            <div className="summary-top">
              <span className="summary-label">
                <Clock aria-hidden="true" />
                <span>{summaryLabel}</span>
              </span>
              {isLoaded ? (
                <span className="summary-count">{summaryMealCount} มื้อ</span>
              ) : (
                <span className="sk-bar sk-on-dark sk-summary-pill" aria-hidden="true" />
              )}
            </div>
            <div className="summary-energy">
              {isLoaded ? (
                <strong>{formatNumber(summaryCalories)}</strong>
              ) : (
                <strong aria-hidden="true"><span className="sk-block sk-on-dark sk-summary-num" /></strong>
              )}
              <span lang="en">kcal</span>
            </div>
            <p className="summary-foot">
              <Clock aria-hidden="true" />
              <span>
                ภาพและบันทึกแต่ละรายการจะถูกลบอัตโนมัติหลัง {STORAGE_CONFIG.expiryDays} วัน
              </span>
            </p>
          </section>

          <div className="filters" role="group" aria-label="กรองตามช่วงเวลา" aria-busy={!isLoaded}>
            {FILTERS.map(({ value, label, count }) => (
              <button
                key={value}
                className="filter-btn"
                type="button"
                data-filter={value}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {label}{" "}
                {isLoaded ? (
                  <span className="count">{count}</span>
                ) : (
                  <span className="sk-bar sk-filter-count" aria-hidden="true" />
                )}
              </button>
            ))}
          </div>

          <div className="list-head">
            <p className="result-count" id="resultCount" aria-live="polite">
              {!isLoaded ? (
                <>
                  <span className="sk-bar sk-result-line" aria-hidden="true" />
                  <span className="sr-only">กำลังโหลดรายการ...</span>
                </>
              ) : (
                `แสดง ${filteredMeals.length} รายการ · เรียงจากล่าสุด`
              )}
            </p>
          </div>

          {loadError ? (
            <section className="empty-state" role="alert">
              <div className="empty-icon" aria-hidden="true">
                <Clock />
              </div>
              <h2>โหลดประวัติไม่สำเร็จ</h2>
              <p>{loadError}</p>
              <button
                className="btn btn--ghost"
                type="button"
                style={{ marginTop: "1rem" }}
                onClick={() => window.location.reload()}
              >
                ลองอีกครั้ง
              </button>
            </section>
          ) : (
            <PhotoHistory
              meals={filteredMeals}
              pendingDrafts={filteredDrafts}
              isLoaded={isLoaded}
              onUpdate={reloadMeals}
              onRetryDraft={retryDraft}
              onCancelDraft={cancelDraft}
              viewKey={filter}
              initialMealId={initialMealId}
            />
          )}
        </main>
      </div>
    </div>
  );
}
