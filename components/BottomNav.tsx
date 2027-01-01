"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Camera, History, Home, LayoutDashboard, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ROUTES } from "@/lib/routes";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  isCamera?: boolean;
  isActive: (path: string) => boolean;
}

const FOOD_ITEMS: NavItem[] = [
  { href: ROUTES.HOME, label: "หน้าหลัก", icon: Home, isActive: (path) => path === "/" },
  { href: ROUTES.CAPTURE, label: "ถ่ายรูป", icon: Camera, isCamera: true, isActive: (path) => path.startsWith("/capture") },
  { href: ROUTES.HISTORY, label: "ประวัติ", icon: History, isActive: (path) => path.startsWith("/history") },
];

const PENNORA_ITEMS: NavItem[] = [
  { href: ROUTES.PENNORA, label: "ภาพรวม", icon: LayoutDashboard, isActive: (path) => path === ROUTES.PENNORA },
  { href: ROUTES.PENNORA_PLAN, label: "แผนงาน", icon: CalendarDays, isActive: (path) => path === ROUTES.PENNORA_PLAN || path.startsWith(ROUTES.PENNORA_PLAN + "/") },
  { href: ROUTES.PENNORA_MONEY, label: "เงิน", icon: Wallet, isActive: (path) => path === ROUTES.PENNORA_MONEY || path.startsWith(ROUTES.PENNORA_MONEY + "/") },
];

function normalizePath(value: string | null): string {
  const path = (value || "/").replace(/\/+$/, "");
  return path || "/";
}

export function BottomNav() {
  const pathname = usePathname();
  const path = normalizePath(pathname);
  if (path.startsWith("/art")) return null;

  const isPennora = path === ROUTES.PENNORA || path.startsWith(ROUTES.PENNORA + "/");
  const items = isPennora ? PENNORA_ITEMS : FOOD_ITEMS;

  return (
    <nav className={`dock${isPennora ? " dock--pennora" : ""}`} aria-label="นำทางหลัก">
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.isActive(path);
        return (
          <Link key={item.href} href={item.href} className="dock-item" aria-current={active ? "page" : undefined}>
            {item.isCamera ? (
              <span className="dock-cam" aria-hidden="true">
                <Icon />
              </span>
            ) : (
              <Icon aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default BottomNav;
