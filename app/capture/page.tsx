"use client";

import { BrandSwitch } from "@/components/BrandSwitch";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import CameraComponent, { type InputMode } from "@/components/Camera";
import CalorieResult from "@/components/CalorieResult";
import { ROUTES } from "@/lib/routes";
import { STORAGE_CONFIG } from "@/lib/config";
import { CaptureFlowSkeleton } from "@/components/NupcalSkeleton";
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
            <BrandSwitch />
          </div>
          <p className="date-chip">บันทึกอาหาร</p>
        </header>

        <main id="main">
          <div className="intro">
            <p className="eyebrow">Capture</p>
            <h1>วันนี้กินอะไร?</h1>
            <p>ถ่ายรูปจานอาหาร สแกนฉลาก หรือพิมพ์ชื่อเมนูก็ได้</p>
          </div>

          <Suspense fallback={<CaptureFlowSkeleton />}>
            <CaptureFlow />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
