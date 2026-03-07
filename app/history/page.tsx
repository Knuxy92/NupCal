"use client";

/**
 * History Page — ประวัติรูปอาหารทั้งหมด
 *
 * - Grid รูปอาหาร + แสดงแคลอรี่
 * - Filter ตามวันที่
 * - Lightbox + ลบรายการ
 */

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  History as HistoryIcon,
  Calendar,
  Image as ImageIcon,
} from "lucide-react";
import BottomNav from "@/components/BottomNav";
import PhotoHistory from "@/components/PhotoHistory";
import { getMeals, cleanupExpired, Meal } from "@/lib/storage";
import { ROUTES } from "@/lib/routes";
import { STORAGE_CONFIG } from "@/lib/config";

// ตัวกรองวันที่
type DateFilter = "all" | "today" | "week";

export default function HistoryPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [filter, setFilter] = useState<DateFilter>("all");
  const [isLoaded, setIsLoaded] = useState(false);

  /** โหลดข้อมูลมื้ออาหาร */
  const loadMeals = useCallback(async () => {
    await cleanupExpired();
    const allMeals = await getMeals();
    setMeals(allMeals);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    loadMeals();
  }, [loadMeals]);

  /** กรองมื้ออาหารตาม filter */
  const filteredMeals = meals.filter((meal) => {
    if (filter === "all") return true;

    const now = new Date();
    const mealDate = new Date(meal.createdAt);

    if (filter === "today") {
      return mealDate.toDateString() === now.toDateString();
    }

    const weekAgo = new Date(
      now.getTime() - STORAGE_CONFIG.expiryDays * 24 * 60 * 60 * 1000
    );
    return mealDate >= weekAgo;
  });

  const FILTERS: { value: DateFilter; label: string }[] = [
    { value: "all", label: "ทั้งหมด" },
    { value: "today", label: "วันนี้" },
    { value: "week", label: `${STORAGE_CONFIG.expiryDays} วัน` },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="px-5 pt-12 pb-4">
        <div className="flex items-center gap-3">
          <Link
            href={ROUTES.HOME}
            className="rounded-lg border border-border p-2 transition-colors hover:bg-card"
            aria-label="กลับหน้าหลัก"
          >
            <ArrowLeft size={18} className="text-foreground" />
          </Link>
          <div className="animate-fade-in">
            <div className="flex items-center gap-2">
              <HistoryIcon size={18} className="text-accent" />
              <h1 className="text-lg font-bold text-foreground">ประวัติ</h1>
            </div>
            <p className="mt-0.5 text-xs text-muted">
              รูปอาหารทั้งหมดที่เก็บไว้ (ลบอัตโนมัติ{" "}
              {STORAGE_CONFIG.expiryDays} วัน)
            </p>
          </div>
        </div>

        {/* ตัวกรอง + จำนวนรูป */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex gap-1.5">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                  filter === value
                    ? "bg-accent text-black"
                    : "border border-border bg-card text-muted hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted">
            <ImageIcon size={14} />
            <span>{filteredMeals.length} รูป</span>
          </div>
        </div>
      </header>

      <main className="px-5">
        {!isLoaded ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton aspect-square rounded-xl" />
            ))}
          </div>
        ) : filteredMeals.length === 0 && meals.length > 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border p-12">
            <Calendar size={32} className="text-muted" />
            <p className="text-sm text-muted">ไม่มีรูปในช่วงเวลานี้</p>
          </div>
        ) : (
          <PhotoHistory meals={filteredMeals} onUpdate={loadMeals} />
        )}
      </main>

      <BottomNav />
    </div>
  );
}
