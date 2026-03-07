"use client";

/**
 * Capture Page — หน้าถ่ายรูปอาหาร
 *
 * - เปิดกล้อง / อัปโหลดรูป (รองรับ HTTP บนมือถือ)
 * - บีบอัด → เก็บ IndexedDB พร้อม mock data
 * - แสดง CalorieResult
 */

import { useState } from "react";
import { ArrowLeft, Utensils } from "lucide-react";
import Link from "next/link";
import CameraComponent from "@/components/Camera";
import CalorieResult from "@/components/CalorieResult";
import BottomNav from "@/components/BottomNav";
import { ROUTES } from "@/lib/routes";
import { Meal } from "@/lib/storage";

export default function CapturePage() {
  const [showResult, setShowResult] = useState(false);
  const [lastMealData, setLastMealData] = useState<Meal | null>(null);

  /** เมื่อถ่ายรูปและบันทึกเสร็จ */
  const handleCapture = () => {
    setShowResult(true);
    // ดึงข้อมูลมื้อล่าสุดที่เพิ่งบันทึก
    import("@/lib/storage").then(({ getMeals }) => {
      getMeals().then((meals) => {
        if (meals.length > 0) {
          setLastMealData(meals[0]);
        }
      });
    });
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="flex items-center gap-3 px-5 pt-12 pb-6">
        <Link
          href={ROUTES.HOME}
          className="rounded-lg border border-border p-2 transition-colors hover:bg-card"
          aria-label="กลับหน้าหลัก"
        >
          <ArrowLeft size={18} className="text-foreground" />
        </Link>
        <div className="animate-fade-in">
          <div className="flex items-center gap-2">
            <Utensils size={18} className="text-accent" />
            <h1 className="text-lg font-bold text-foreground">ถ่ายรูปอาหาร</h1>
          </div>
          <p className="mt-0.5 text-xs text-muted">
            ถ่ายหรืออัปโหลดรูปเพื่อวิเคราะห์แคลอรี่
          </p>
        </div>
      </header>

      <main className="flex flex-col items-center gap-6 px-5">
        {/* Camera Component */}
        <CameraComponent onCapture={handleCapture} />

        {/* ผลลัพธ์แคลอรี่ */}
        <CalorieResult
          isVisible={showResult}
          data={
            lastMealData
              ? {
                  description: lastMealData.description,
                  calories: lastMealData.calories,
                  protein: lastMealData.protein,
                  carbs: lastMealData.carbs,
                  fat: lastMealData.fat,
                }
              : undefined
          }
        />

        {/* ปุ่มหลังบันทึกเสร็จ */}
        {showResult && (
          <div className="animate-fade-in w-full max-w-md">
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowResult(false);
                  setLastMealData(null);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 text-sm font-medium text-foreground transition-colors hover:bg-card-hover"
              >
                ถ่ายรูปอีก
              </button>
              <Link
                href={ROUTES.HISTORY}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-bold text-black transition-all hover:brightness-110"
              >
                ดูประวัติ
              </Link>
            </div>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
