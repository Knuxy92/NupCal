"use client";

/**
 * BottomNav — แถบนำทางด้านล่าง
 * ใช้ routes จาก lib/routes.ts แทน hardcode
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Camera, History } from "lucide-react";
import { ROUTES } from "@/lib/routes";

// รายการเมนู — ดึง path จาก routes
const NAV_ITEMS = [
  { href: ROUTES.HOME, label: "หน้าหลัก", icon: Home },
  { href: ROUTES.CAPTURE, label: "ถ่ายรูป", icon: Camera },
  { href: ROUTES.HISTORY, label: "ประวัติ", icon: History },
] as const;

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="glass fixed bottom-0 left-0 right-0 z-50 border-t border-border">
      <div className="mx-auto flex max-w-lg items-center justify-around py-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              className={`
                group flex flex-col items-center gap-1 rounded-xl px-4 py-2
                transition-all duration-300 ease-out
                ${
                  isActive
                    ? "text-accent"
                    : "text-muted hover:text-foreground"
                }
              `}
            >
              {/* ไอคอน + จุดไฟ active */}
              <div className="relative">
                <Icon
                  size={22}
                  className={`transition-transform duration-300 ${
                    isActive ? "scale-110" : "group-hover:scale-105"
                  }`}
                />
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent" />
                )}
              </div>

              {/* ชื่อเมนู */}
              <span
                className={`text-[10px] font-medium transition-all duration-300 ${
                  isActive ? "opacity-100" : "opacity-70"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
