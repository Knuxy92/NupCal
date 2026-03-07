"use client";

/**
 * PhotoHistory — แสดงประวัติรูปอาหารที่เก็บไว้
 */

import { useState } from "react";
import { Trash2, X, Clock, ImageOff, Flame, Type, Cookie } from "lucide-react";
import { Meal, deleteMeal } from "@/lib/storage";
import { STORAGE_CONFIG } from "@/lib/config";

interface PhotoHistoryProps {
  meals: Meal[];
  onUpdate: () => void;
}

export default function PhotoHistory({ meals, onUpdate }: PhotoHistoryProps) {
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeletingId(id);
    try {
      await deleteMeal(id);
      if (selectedMeal?.id === id) setSelectedMeal(null);
      onUpdate();
    } finally {
      setDeletingId(null);
    }
  };

  const getDaysLeft = (createdAt: number): number => {
    const expiryDate = createdAt + STORAGE_CONFIG.expiryDays * 24 * 60 * 60 * 1000;
    const daysLeft = Math.ceil((expiryDate - Date.now()) / (24 * 60 * 60 * 1000));
    return Math.max(0, daysLeft);
  };

  const formatDate = (timestamp: number): string => {
    return new Intl.DateTimeFormat("th-TH", {
      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
    }).format(new Date(timestamp));
  };

  if (meals.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border p-12">
        <div className="rounded-full bg-card p-4">
          <ImageOff size={32} className="text-muted" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-foreground">ยังไม่มีรูปหรือข้อมูลอาหาร</p>
          <p className="mt-1 text-xs text-muted">บันทึกอาหารเพื่อเริ่มนับแคลอรี่</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {meals.map((meal, index) => (
          <div
            key={meal.id}
            onClick={() => setSelectedMeal(meal)}
            className="animate-fade-in group relative cursor-pointer overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:border-accent/30 hover:shadow-lg hover:shadow-accent/5"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* วาดรูป หรือ Placeholder (โหมด Text) */}
            {meal.imageData ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={meal.imageData} alt={meal.description || "อาหาร"} className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105" />
            ) : (
              <div className="aspect-square w-full bg-background flex flex-col items-center justify-center text-muted p-2">
                 <Type size={32} className="opacity-40 mb-2 transition-transform duration-300 group-hover:scale-110 group-hover:opacity-60" />
                 {meal.description && (
                     <p className="text-[11px] text-center px-1 break-words font-medium opacity-80 line-clamp-2">
                         {meal.description}
                     </p>
                 )}
              </div>
            )}

            {/* Overlay */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-2">
              {meal.description && meal.imageData && (
                <div className="flex items-center gap-1 mb-0.5">
                  <p className="truncate text-[11px] font-medium text-white shadow-black drop-shadow-md">
                    {meal.description}
                  </p>
                  {meal.type === "snack" && (
                    <span className="shrink-0 flex items-center gap-0.5 px-1 py-0.5 rounded-sm bg-amber-500/80 text-[8px] font-bold text-white shadow-sm" title="ของว่าง">
                      <Cookie size={8} /> ขนม
                    </span>
                  )}
                </div>
              )}
              <div className="mt-0.5 flex items-center justify-between">
                <p className="text-[10px] text-white/80">{formatDate(meal.createdAt)}</p>
                {meal.calories && (
                  <div className="flex items-center gap-0.5">
                    <Flame size={10} className="text-accent drop-shadow-md" />
                    <span className="text-[10px] font-semibold text-accent drop-shadow-md shadow-black">{meal.calories}</span>
                  </div>
                )}
              </div>
              <div className="mt-0.5 flex items-center gap-1">
                <Clock size={10} className="text-white/50" />
                <span className="text-[9px] text-white/50">เหลือ {getDaysLeft(meal.createdAt)} วัน</span>
              </div>
            </div>

            <button
              onClick={(e) => handleDelete(meal.id, e)}
              disabled={deletingId === meal.id}
              className="absolute right-2 top-2 rounded-full bg-danger/80 p-1.5 text-white opacity-0 backdrop-blur-sm transition-all group-hover:opacity-100 hover:bg-danger"
              aria-label="ลบรายการ"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {selectedMeal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm" onClick={() => setSelectedMeal(null)}>
          <div className="animate-fade-in relative max-h-[85vh] w-full max-w-lg overflow-hidden rounded-2xl bg-card border border-border" onClick={(e) => e.stopPropagation()}>
            
            {/* วาดรูป หรือ Placeholder แบบเต็มรูป (โหมด Text) */}
            {selectedMeal.imageData ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={selectedMeal.imageData} alt={selectedMeal.description || "อาหาร"} className="max-h-[85vh] w-full object-contain" />
            ) : (
               <div className="w-full aspect-square max-h-[60vh] flex flex-col items-center justify-center bg-background/50 text-muted p-12 text-center text-balance overflow-hidden">
                  <Type size={64} className="opacity-30 mb-6" />
                  <p className="font-semibold text-lg text-foreground mb-2">{selectedMeal.description}</p>
                  <span className="px-3 py-1 bg-accent/10 border border-accent/20 text-accent rounded-full text-xs font-medium">บันทึกผ่านข้อความ ✍️</span>
               </div>
            )}

            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/90 via-black/50 to-transparent p-5">
              <div>
                {selectedMeal.description && selectedMeal.imageData && (
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-base font-bold text-white shadow-black drop-shadow-lg">{selectedMeal.description}</p>
                    {selectedMeal.type === "snack" && (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded pl-1 bg-amber-500/90 text-[10px] font-bold text-white shadow-md">
                        <Cookie size={12} /> ของว่าง
                      </span>
                    )}
                  </div>
                )}
                <p className="text-xs text-white/80">{formatDate(selectedMeal.createdAt)}</p>
                {selectedMeal.calories && (
                  <p className="mt-1 flex items-center gap-1 text-base font-bold text-accent shadow-black drop-shadow-md">
                      <Flame size={16} /> {selectedMeal.calories} kcal
                  </p>
                )}
                <p className="mt-1 text-[10px] text-white/50">ลบอัตโนมัติใน {getDaysLeft(selectedMeal.createdAt)} วัน</p>
              </div>

              <button onClick={(e) => handleDelete(selectedMeal.id, e)} className="flex items-center gap-1.5 rounded-lg bg-danger/80 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-danger">
                <Trash2 size={16} /> ลบ
              </button>
            </div>

            <button onClick={() => setSelectedMeal(null)} className="absolute right-4 top-4 rounded-full bg-black/50 p-2.5 text-white backdrop-blur-sm transition-transform hover:scale-110" aria-label="ปิด">
              <X size={20} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
