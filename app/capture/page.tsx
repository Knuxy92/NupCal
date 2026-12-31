"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import CameraComponent, { type InputMode } from "@/components/Camera";
import CalorieResult from "@/components/CalorieResult";
import { ROUTES } from "@/lib/routes";
import { STORAGE_CONFIG } from "@/lib/config";
import { Meal } from "@/lib/storage";

function CaptureFlow() {
  const searchParams = useSearchParams();
  const modeParam = searchParams.get("mode");
  const initialMode: InputMode =
    modeParam === "label" || modeParam === "text" ? modeParam : "food";
  const [savedMeal, setSavedMeal] = useState<Meal | null>(null);

  return (
    <>
      <CameraComponent
        key={initialMode}
        initialMode={initialMode}
        onCapture={(meal) => setSavedMeal(meal)}
      />
      <CalorieResult
        isVisible={Boolean(savedMeal)}
        meal={savedMeal}
        onReset={() => setSavedMeal(null)}
      />
      <p className="privacy-note">
        <ShieldCheck aria-hidden="true" />
        <span>
          ภาพและบันทึกเก็บไว้ในเครื่องนี้เท่านั้น และจะถูกลบอัตโนมัติหลัง{" "}
          {STORAGE_CONFIG.expiryDays} วัน
        </span>
      </p>
    </>
  );
}

export default function CapturePage() {
  return (
    <div className="capture-page">
      <a className="skip-link" href="#main">
        ข้ามไปที่เนื้อหาหลัก
      </a>

      <div className="app">
        <header className="topbar">
          <div className="topbar-left">
            <Link className="back-btn" href={ROUTES.HOME} aria-label="กลับหน้าหลัก">
              <ArrowLeft />
            </Link>
            <span className="wordmark" lang="en" aria-label="NupCal">
              <svg className="nu" viewBox="0 0 232 270" aria-hidden="true"><path className="nu-n" d="M38 216V46L126 216V46" /><path className="nu-u" d="M126 196C126 228 146 238 168 236C188 234 204 220 206 188V108" /></svg><span className="wm-tail">pcal</span><span className="wm-dot" aria-hidden="true" />
            </span>
          </div>
          <p className="date-chip">บันทึกอาหาร</p>
        </header>

        <main id="main">
          <div className="intro">
            <p className="eyebrow">Capture</p>
            <h1>วันนี้กินอะไร?</h1>
            <p>ถ่ายรูปจานอาหาร สแกนฉลาก หรือพิมพ์ชื่อเมนูก็ได้</p>
          </div>

          <Suspense fallback={<p className="privacy-note">กำลังเตรียมหน้าบันทึกอาหาร...</p>}>
            <CaptureFlow />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
