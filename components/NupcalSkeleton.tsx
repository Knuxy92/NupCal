import { ArrowUpRight, Camera } from "lucide-react";

const RECENT_ROWS = [0, 1, 2];
const MEAL_CARDS = [0, 1, 2, 3];

export function RecentListSkeleton() {
  return (
    <div className="recent-list" aria-busy="true" aria-label="กำลังโหลดมื้อล่าสุด">
      {RECENT_ROWS.map((row) => (
        <div key={row} className="recent-item">
          <span className="sk-block sk-recent-thumb" aria-hidden="true" />
          <div className="sk-recent-body" aria-hidden="true">
            <span className="sk-bar sk-recent-title" />
            <span className="sk-bar sk-recent-meta" />
          </div>
          <div className="sk-recent-kcal" aria-hidden="true">
            <span className="sk-bar sk-recent-num" />
            <span className="sk-bar sk-recent-unit" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MealGridSkeleton() {
  return (
    <div className="meal-grid" aria-busy="true" aria-label="กำลังโหลดรายการ">
      {MEAL_CARDS.map((card) => (
        <div key={card} className="meal-card" aria-hidden="true">
          <div className="sk-block sk-meal-thumb" />
          <div className="meal-body">
            <span className="sk-bar sk-line sk-line--title" />
            <span className="sk-bar sk-line sk-line--short" />
            <span className="sk-bar sk-line sk-line--meta" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CaptureFlowSkeleton() {
  return (
    <div className="sk-capture-flow" aria-busy="true" aria-label="กำลังเตรียมหน้าบันทึกอาหาร">
      <div className="method" aria-hidden="true">
        {[0, 1, 2].map((tab) => (
          <span key={tab} className="sk-block sk-capture-tab" />
        ))}
      </div>
      <div className="stage" aria-hidden="true">
        <div className="stage-head">
          <span className="sk-bar sk-capture-hint" />
          <span className="sk-block sk-capture-icon" />
        </div>
        <div className="viewfinder">
          <span className="corner corner--tl" />
          <span className="corner corner--tr" />
          <span className="corner corner--bl" />
          <span className="corner corner--br" />
          <span className="sk-block sk-capture-view" />
        </div>
        <div className="stage-actions">
          <span className="sk-block sk-capture-btn" />
          <span className="sk-block sk-capture-btn" />
        </div>
      </div>
    </div>
  );
}

function HomeBento() {
  return (
    <section className="bento" aria-hidden="true">
      <article className="tile tile-kcal">
        <div className="tile-head">
          <span className="day-pill">วันนี้</span>
          <span className="kcal-unit" lang="en">kcal</span>
        </div>
        <span className="sk-block sk-on-tint sk-home-kcal" />
        <div className="meal-rail" />
      </article>

      <article className="tile tile-meals">
        <p className="tile-label">มื้ออาหาร</p>
        <span className="sk-block sk-on-tint sk-home-meals" />
        <div className="plates">
          <span className="plate" />
        </div>
      </article>

      <div className="tile tile-cta sk-static-cta">
        <span className="cta-top">
          <span className="cta-title">บันทึกอาหารใหม่</span>
          <span className="cta-sub">ถ่ายรูป · สแกนฉลาก · พิมพ์ชื่อ</span>
        </span>
        <span className="cta-art">
          <span className="cta-cam">
            <Camera />
          </span>
          <span className="cta-arrow">
            <ArrowUpRight />
          </span>
        </span>
      </div>

      {[
        { label: "โปรตีน", cls: "macro-protein" },
        { label: "คาร์บ", cls: "macro-carb" },
        { label: "ไขมัน", cls: "macro-fat" },
      ].map((macro) => (
        <article key={macro.cls} className={`tile tile-macro ${macro.cls}`}>
          <p className="macro-label">
            <span className="macro-dot" />
            {macro.label}
          </p>
          <span className="sk-block sk-on-tint sk-home-macro" />
        </article>
      ))}
    </section>
  );
}

export function HomePageSkeleton() {
  return (
    <div className="home-page" aria-busy="true">
      <div className="app" id="home">
        <header className="topbar">
          <span className="sk-block sk-brand-bar" aria-hidden="true" />
          <span className="sk-bar sk-chip-bar" aria-hidden="true" />
        </header>
        <main>
          <span className="sr-only">กำลังโหลดข้อมูลอาหารวันนี้</span>
          <HomeBento />
          <section className="recent" aria-label="มื้อล่าสุด">
            <div className="section-head">
              <h2>มื้อล่าสุด</h2>
              <span className="sk-bar sk-see-all-bar" aria-hidden="true" />
            </div>
            <RecentListSkeleton />
          </section>
        </main>
      </div>
    </div>
  );
}

export function CapturePageSkeleton() {
  return (
    <div className="capture-page" aria-busy="true">
      <div className="app">
        <header className="topbar">
          <div className="topbar-left">
            <span className="sk-block sk-back-circle" aria-hidden="true" />
            <span className="sk-block sk-brand-bar" aria-hidden="true" />
          </div>
          <p className="date-chip">บันทึกอาหาร</p>
        </header>
        <main>
          <div className="intro">
            <p className="eyebrow">Capture</p>
            <h1>วันนี้กินอะไร?</h1>
            <p>ถ่ายรูปจานอาหาร สแกนฉลาก หรือพิมพ์ชื่อเมนูก็ได้</p>
          </div>
          <span className="sr-only">กำลังโหลดหน้าบันทึกอาหาร</span>
          <CaptureFlowSkeleton />
        </main>
      </div>
    </div>
  );
}

export function HistoryPageSkeleton() {
  return (
    <div className="history-page" aria-busy="true">
      <div className="app">
        <header className="topbar">
          <div className="topbar-left">
            <span className="sk-block sk-back-circle" aria-hidden="true" />
            <span className="sk-block sk-brand-bar" aria-hidden="true" />
          </div>
          <p className="date-chip">ประวัติ</p>
        </header>
        <main>
          <div className="intro">
            <p className="eyebrow">History</p>
            <h1>ประวัติการกิน</h1>
            <p>ย้อนดูทุกมื้อที่บันทึกไว้ในเครื่องนี้</p>
          </div>
          <span className="sr-only">กำลังโหลดประวัติการกิน</span>
          <section className="summary" aria-hidden="true">
            <div className="summary-top">
              <span className="sk-bar sk-on-dark sk-summary-label" />
              <span className="sk-bar sk-on-butter sk-summary-pill" />
            </div>
            <span className="sk-bar sk-on-dark sk-summary-num" />
            <span className="sk-bar sk-on-dark sk-summary-foot" />
          </section>
          <div className="filters" aria-hidden="true">
            {[0, 1, 2].map((item) => (
              <span key={item} className="filter-btn">
                <span className="sk-bar sk-filter-tab" />
              </span>
            ))}
          </div>
          <div className="list-head" aria-hidden="true">
            <span className="sk-bar sk-result-line" />
          </div>
          <MealGridSkeleton />
        </main>
      </div>
    </div>
  );
}
