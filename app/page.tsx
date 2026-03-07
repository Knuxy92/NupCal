"use client";

/**
 * Dashboard — หน้าหลัก NupCal
 */

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Camera,
  Flame,
  Clock,
  ChevronRight,
  Sparkles,
  TrendingUp,
  Beef,
  Wheat,
  Droplets,
  Type,
  Cookie
} from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { getMeals, getTodayMeals, cleanupExpired, Meal } from "@/lib/storage";
import { ROUTES } from "@/lib/routes";
import { APP_CONFIG } from "@/lib/config";

export default function DashboardPage() {
  const [todayMeals, setTodayMeals] = useState<Meal[]>([]);
  const [recentMeals, setRecentMeals] = useState<Meal[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  /** คำนวณผลรวมสารอาหารวันนี้ */
  const todaySummary = {
    calories: todayMeals.reduce((sum, m) => sum + (m.calories || 0), 0),
    protein: todayMeals.reduce((sum, m) => sum + (m.protein || 0), 0),
    carbs: todayMeals.reduce((sum, m) => sum + (m.carbs || 0), 0),
    fat: todayMeals.reduce((sum, m) => sum + (m.fat || 0), 0),
  };

  /** โหลดข้อมูล + ลบรูปหมดอายุ */
  const loadData = useCallback(async () => {
    await cleanupExpired();
    const [today, all] = await Promise.all([getTodayMeals(), getMeals()]);
    setTodayMeals(today);
    setRecentMeals(all.slice(0, 3));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  /** จัดรูปแบบเวลา */
  const formatTime = (timestamp: number): string => {
    return new Intl.DateTimeFormat("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestamp));
  };

  const NUTRIENTS = [
    { label: "โปรตีน", value: todaySummary.protein, unit: "g", color: "text-blue-400", bgColor: "bg-blue-400/10", icon: <Beef size={16} /> },
    { label: "คาร์บ", value: todaySummary.carbs, unit: "g", color: "text-yellow-400", bgColor: "bg-yellow-400/10", icon: <Wheat size={16} /> },
    { label: "ไขมัน", value: todaySummary.fat, unit: "g", color: "text-pink-400", bgColor: "bg-pink-400/10", icon: <Droplets size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="px-5 pt-12 pb-6">
        <div className="animate-fade-in">
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-accent" />
            <h1 className="text-xl font-bold text-foreground">
              {APP_CONFIG.name}
            </h1>
          </div>
          <p className="mt-1 text-sm text-muted">{APP_CONFIG.description}</p>
        </div>
      </header>

      <main className="space-y-6 px-5">
        {/* สรุปแคลอรี่วันนี้ */}
        <section
          className="animate-slide-up rounded-2xl border border-border bg-card p-5"
          style={{ animationDelay: "100ms" }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame size={18} className="text-accent" />
              <h2 className="text-sm font-semibold text-foreground">วันนี้</h2>
            </div>
            <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[10px] font-medium text-accent">
              {todayMeals.length} มื้อ
            </span>
          </div>

          <div className="mt-4 flex items-end gap-2">
            <span className="text-4xl font-bold text-foreground">
              {todaySummary.calories > 0 ? todaySummary.calories : "0"}
            </span>
            <span className="mb-1 text-sm text-muted">kcal</span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {NUTRIENTS.map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-1.5 rounded-lg bg-background p-2.5">
                <div className={`rounded-full ${item.bgColor} p-1 ${item.color}`}>
                  {item.icon}
                </div>
                <p className={`text-sm font-bold ${item.color}`}>
                  {item.value > 0 ? `${item.value}${item.unit}` : "0g"}
                </p>
                <p className="text-[10px] text-muted">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ปุ่มบันทึกอาหาร */}
        <Link
          href={ROUTES.CAPTURE}
          className="animate-slide-up group flex items-center gap-4 rounded-2xl border border-accent/20 bg-gradient-to-r from-accent/10 to-lime-900/10 p-5 transition-all duration-300 hover:border-accent/40 hover:shadow-lg hover:shadow-accent/10"
          style={{ animationDelay: "200ms" }}
        >
          <div className="animate-pulse-glow rounded-xl bg-accent p-3">
            <Camera size={24} className="text-black" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">
              บันทึกอาหารใหม่
            </p>
            <p className="mt-0.5 text-xs text-muted">
              ถ่ายรูป ถ่ายฉลาก หรือพิมพ์ชื่ออาหาร
            </p>
          </div>
          <ChevronRight size={18} className="text-muted transition-transform group-hover:translate-x-1" />
        </Link>

        {/* มื้ออาหารล่าสุด */}
        <section className="animate-slide-up" style={{ animationDelay: "300ms" }}>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-muted" />
              <h2 className="text-sm font-semibold text-foreground">
                มื้อล่าสุด
              </h2>
            </div>
            {recentMeals.length > 0 && (
              <Link href={ROUTES.HISTORY} className="flex items-center gap-1 text-xs text-accent transition-colors hover:text-lime-300">
                ดูทั้งหมด <ChevronRight size={14} />
              </Link>
            )}
          </div>

          {!isLoaded ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
            </div>
          ) : recentMeals.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center">
              <TrendingUp size={24} className="mx-auto text-muted" />
              <p className="mt-2 text-sm text-muted">ยังไม่มีมื้ออาหาร เริ่มบันทึกเลย!</p>
            </div>
          ) : (
             <div className="space-y-2">
               {recentMeals.map((meal) => (
                 <div
                   key={meal.id}
                   className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition-colors hover:bg-card-hover"
                 >
                   {meal.imageData ? (
                     // eslint-disable-next-line @next/next/no-img-element
                     <img src={meal.imageData} alt={meal.description || "อาหาร"} className="h-12 w-12 rounded-lg object-cover" />
                   ) : (
                     <div className="h-12 w-12 rounded-lg bg-background border border-border flex items-center justify-center text-muted">
                       <Type size={18} />
                     </div>
                   )}
 
                   <div className="flex-1 overflow-hidden">
                     <p className="text-sm font-medium text-foreground flex items-center gap-1.5 truncate">
                       {meal.description || "อาหาร"}
                       {meal.type === "snack" && (
                         <span className="inline-flex items-center justify-center shrink-0 w-4 h-4 rounded-full bg-amber-500/20 text-amber-500" title="ของว่าง/ขนม">
                           <Cookie size={10} />
                         </span>
                       )}
                     </p>
                     <p className="text-[10px] text-muted mt-0.5">
                       {formatTime(meal.createdAt)}
                     </p>
                   </div>
 
                   <div className="text-right whitespace-nowrap">
                     <p className="text-sm font-semibold text-accent">
                       {meal.calories ? `${meal.calories}` : "—"}
                     </p>
                     <p className="text-[10px] text-muted">kcal</p>
                   </div>
                 </div>
               ))}
             </div>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
