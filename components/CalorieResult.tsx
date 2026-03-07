"use client";

/**
 * CalorieResult — แสดงผลแคลอรี่
 *
 * แสดงแคลอรี่ + สารอาหาร พร้อมไอคอนจาก lucide
 * แยกเคสระหว่างเชื่อมต่อ AI แล้ว และยังไม่ได้เชื่อม
 */

import { Sparkles, Beef, Wheat, Droplets, AlertCircle } from "lucide-react";
import { AI_CONFIG } from "@/lib/config";

interface CalorieResultProps {
  isVisible: boolean;
  data?: {
    description?: string;
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  };
}

export default function CalorieResult({ isVisible, data }: CalorieResultProps) {
  if (!isVisible) return null;

  const hasData = data && data.calories !== undefined;
  const isAiConnected = !!AI_CONFIG.apiKey;

  return (
    <div className="animate-slide-up w-full max-w-md">
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-accent" />
            <h3 className="text-sm font-semibold text-foreground">
              ผลวิเคราะห์โภชนาการ
            </h3>
          </div>
          {!isAiConnected ? (
            <span className="rounded-full bg-red-500/10 px-2.5 py-1 text-[10px] font-medium text-red-500 border border-red-500/20">
              รอการใส่ API Key
            </span>
          ) : (
             <span className="rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-medium text-accent border border-accent/20 flex items-center gap-1">
                 <Sparkles size={10} /> AI Analysis
             </span>
          )}
        </div>

        {hasData && data.description && (
          <p className="mb-3 text-center text-base font-semibold text-foreground">
            {data.description}
          </p>
        )}

        <div className="flex flex-col items-center gap-1 rounded-xl bg-accent/5 py-5 mb-4 border border-accent/10">
          <p className="text-4xl font-bold text-accent">
            {hasData ? data.calories : "—"}
          </p>
          <p className="text-xs text-muted font-medium tracking-wide uppercase">Calories</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <NutrientCard
            icon={<Beef size={18} />}
            label="โปรตีน"
            value={hasData ? `${data.protein}g` : "—"}
            color="text-blue-400"
            bgColor="bg-blue-400/10"
          />
          <NutrientCard
            icon={<Wheat size={18} />}
            label="คาร์บ"
            value={hasData ? `${data.carbs}g` : "—"}
            color="text-yellow-400"
            bgColor="bg-yellow-400/10"
          />
          <NutrientCard
            icon={<Droplets size={18} />}
            label="ไขมัน"
            value={hasData ? `${data.fat}g` : "—"}
            color="text-pink-400"
            bgColor="bg-pink-400/10"
          />
        </div>

        {!isAiConnected && (
          <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-500/5 border border-red-500/20 p-3">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-400" />
            <div className="text-[11px] leading-relaxed text-red-200/80">
                <p>ยังไม่ได้เชื่อมต่อ AI API (Google Gemini)</p>
                <p className="mt-1 opacity-70">เพิ่ม <span className="font-mono bg-black/50 px-1 rounded">NEXT_PUBLIC_AI_API_KEY</span> ลงในไฟล์ .env.local แล้ว Restart ออฟจึงจะประมวลผลได้</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function NutrientCard({
  icon,
  label,
  value,
  color,
  bgColor,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  bgColor: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl bg-background/50 border border-border/50 p-3 transition-colors hover:bg-background/80">
      <div className={`rounded-xl ${bgColor} p-2 ${color} shadow-inner`}>{icon}</div>
      <div className="text-center">
          <p className={`text-sm font-bold tracking-tight ${color}`}>{value}</p>
          <p className="text-[10px] text-muted font-medium mt-0.5">{label}</p>
      </div>
    </div>
  );
}
