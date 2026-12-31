"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, X } from "lucide-react";
import { ART_CATALOG, type ArtCategory, type ArtEntry } from "@/lib/art";
import MealArt from "@/components/MealArt";

const CATEGORY_LABELS: Record<ArtCategory, string> = {
  rice: "ข้าว",
  noodle: "เส้น",
  soup: "ซุป / แกง",
  stir: "ผัด",
  grill: "ปิ้งย่าง / ยำ",
  salad: "สลัด",
  dessert: "ของหวาน",
  snack: "ขนม",
  drink: "เครื่องดื่ม",
  other: "อื่น ๆ / สำรอง",
};

const CATEGORY_ORDER: ArtCategory[] = [
  "rice",
  "noodle",
  "soup",
  "stir",
  "grill",
  "salad",
  "dessert",
  "snack",
  "drink",
  "other",
];

export default function ArtCatalogPage() {
  const [category, setCategory] = useState<ArtCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ArtEntry | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [selected]);

  const counts = useMemo(() => {
    const map = new Map<ArtCategory, number>();
    for (const entry of ART_CATALOG) {
      map.set(entry.category, (map.get(entry.category) ?? 0) + 1);
    }
    return map;
  }, []);

  const categories = useMemo(
    () => CATEGORY_ORDER.filter((cat) => (counts.get(cat) ?? 0) > 0),
    [counts],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ART_CATALOG.filter((entry) => {
      if (category !== "all" && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.id.toLowerCase().includes(q) ||
        entry.name.toLowerCase().includes(q) ||
        entry.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <div className="art-page">
      <div className="app">
        <header className="art-topbar">
          <div className="art-topbar-left">
            <Link className="art-back" href="/" aria-label="กลับหน้าหลัก">
              <ArrowLeft aria-hidden="true" />
            </Link>
            <span className="wordmark" lang="en" aria-label="NupCal">
              <svg className="nu" viewBox="0 0 232 270" aria-hidden="true"><path className="nu-n" d="M38 216V46L126 216V46" /><path className="nu-u" d="M126 196C126 228 146 238 168 236C188 234 204 220 206 188V108" /></svg><span className="wm-tail">pcal</span><span className="wm-dot" aria-hidden="true" />
            </span>
          </div>
          <p className="art-chip">คลังภาพ</p>
        </header>

        <main id="main">
          <div className="art-intro">
            <p className="art-eyebrow">Art Catalog</p>
            <h1>ภาพประกอบอาหาร</h1>
            <p>
              ภาพวาด SVG ทั้งหมด {ART_CATALOG.length} แบบ — ใช้เป็นการ์ดอาหารทุกจุด
              รูปถ่ายจริงจะแสดงเฉพาะในหน้ารายละเอียดของประวัติ
            </p>
          </div>

          <div className="art-stats" aria-label="สรุปจำนวนภาพ">
            <span><strong>{ART_CATALOG.length}</strong> ภาพทั้งหมด</span>
            <span><strong>{ART_CATALOG.filter((e) => !e.id.startsWith("fallback-")).length}</strong> เฉพาะเมนู</span>
            <span><strong>{counts.get("drink") ?? 0}</strong> เครื่องดื่ม</span>
          </div>

          <div className="art-search">
            <Search aria-hidden="true" />
            <input
              type="search"
              placeholder="ค้นหาชื่อเมนูหรือรหัสภาพ เช่น ข้าวมันไก่, latte"
              aria-label="ค้นหาภาพประกอบ"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="ล้างคำค้นหา">
                <X aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="art-filters" role="group" aria-label="กรองตามหมวด">
            <button
              type="button"
              className="art-filter"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
            >
              ทั้งหมด <span>{ART_CATALOG.length}</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className="art-filter"
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
              >
                {CATEGORY_LABELS[cat]} <span>{counts.get(cat) ?? 0}</span>
              </button>
            ))}
          </div>

          <p className="art-count" aria-live="polite">
            แสดง {filtered.length} / {ART_CATALOG.length} ภาพ
          </p>

          {filtered.length === 0 ? (
            <div className="art-empty">
              <p>ไม่พบภาพที่ตรงกับ “{query}”</p>
              <button type="button" onClick={() => { setQuery(""); setCategory("all"); }}>
                ล้างตัวกรอง
              </button>
            </div>
          ) : (
            <ul className="art-grid">
              {filtered.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    className="art-card"
                    onClick={() => setSelected(entry)}
                    aria-label={`ดูภาพ ${entry.name}`}
                  >
                    <span className="art-thumb" style={{ background: entry.bg }}>
                      <MealArt id={entry.id} />
                    </span>
                    <span className="art-card-body">
                      <span className="art-card-name">{entry.name}</span>
                      <span className="art-card-id" lang="en">{entry.id}</span>
                    </span>
                    <span className="art-card-cat">{CATEGORY_LABELS[entry.category]}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </main>
      </div>

      {selected && (
        <div
          className="art-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <div className="art-lightbox-card">
            <button
              type="button"
              className="art-lightbox-close"
              onClick={() => setSelected(null)}
              aria-label="ปิด"
            >
              <X aria-hidden="true" />
            </button>
            <div className="art-lightbox-art" style={{ background: selected.bg }}>
              <MealArt id={selected.id} />
            </div>
            <h2>{selected.name}</h2>
            <p className="art-lightbox-id" lang="en">{selected.id}</p>
            <p className="art-lightbox-cat">{CATEGORY_LABELS[selected.category]}</p>
            {selected.keywords.length > 0 && (
              <div className="art-keywords">
                {selected.keywords.slice(0, 10).map((keyword) => (
                  <span key={keyword}>{keyword}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
