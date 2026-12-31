"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Camera, History, Sparkles } from "lucide-react";
import { Meal } from "@/lib/storage";
import { ROUTES } from "@/lib/routes";
import { MealArt } from "@/components/MealArt";
import { getArtBackground, resolveMealArtId } from "@/lib/art";
import { formatNumber } from "@/lib/format";

interface CalorieResultProps {
  isVisible: boolean;
  meal?: Meal | null;
  onReset?: () => void;
}

export default function CalorieResult({ isVisible, meal, onReset }: CalorieResultProps) {
  const resultRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isVisible || !meal) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const timer = window.setTimeout(() => {
      frame = window.requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "center",
        });
      });
    }, 60);
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
    };
  }, [isVisible, meal]);

  if (!isVisible || !meal) return null;

  const artId = resolveMealArtId({
    artId: meal.artId,
    description: meal.description,
    type: meal.type,
    seed: meal.id,
  });
  const mealTypeLabel = meal.type === "snack" ? "ของว่าง" : "มื้อหลัก";
  const sourceLabel = meal.imageData ? "จากรูปภาพ" : "จากข้อความ";

  return (
    <section ref={resultRef} className="result" id="result" aria-labelledby="resultName" aria-live="polite">
      <div className="result-kicker">
        <span className="result-badge">
          <Sparkles aria-hidden="true" />
          ผลการวิเคราะห์
        </span>
        <span className="result-mode-label">{sourceLabel}</span>
      </div>

      <div className="result-top">
        <div
          className="result-thumb"
          data-kind={artId}
          style={{ background: getArtBackground(artId) }}
          aria-hidden="true"
        >
          <MealArt id={artId} />
        </div>
        <div className="result-title">
          <h2 id="resultName">{meal.description || "อาหาร"}</h2>
          <p>
            {mealTypeLabel} · บันทึกแล้ว
          </p>
        </div>
      </div>

      <div className="result-energy">
        <span className="kcal-num">{meal.calories != null ? formatNumber(meal.calories) : "—"}</span>
        <span className="kcal-unit" lang="en">kcal</span>
        <span className="kcal-note">ประมาณการ</span>
      </div>

      <div className="macros">
        <div className="macro">
          <p className="macro-label">
            <span className="macro-dot" aria-hidden="true" />
            โปรตีน
          </p>
          <p className="macro-value">
            <span>{meal.protein != null ? Math.round(meal.protein) : "—"}</span>
            <small>g</small>
          </p>
        </div>
        <div className="macro">
          <p className="macro-label">
            <span className="macro-dot" aria-hidden="true" />
            คาร์บ
          </p>
          <p className="macro-value">
            <span>{meal.carbs != null ? Math.round(meal.carbs) : "—"}</span>
            <small>g</small>
          </p>
        </div>
        <div className="macro">
          <p className="macro-label">
            <span className="macro-dot" aria-hidden="true" />
            ไขมัน
          </p>
          <p className="macro-value">
            <span>{meal.fat != null ? Math.round(meal.fat) : "—"}</span>
            <small>g</small>
          </p>
        </div>
      </div>

      <div className="result-actions">
        <button className="btn btn--butter" type="button" onClick={onReset}>
          <Camera aria-hidden="true" />
          <span>บันทึกอีก</span>
        </button>
        <Link className="btn btn--ghost" href={ROUTES.HISTORY}>
          <History aria-hidden="true" />
          <span>ดูประวัติ</span>
        </Link>
      </div>

      <p className="result-foot">
        <Sparkles aria-hidden="true" />
        <span>ค่าประมาณจาก AI · ตรวจสอบก่อนนำไปใช้</span>
      </p>
    </section>
  );
}
