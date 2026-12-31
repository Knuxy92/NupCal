"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Camera, History } from "lucide-react";
import { ROUTES } from "@/lib/routes";

const NAV_ITEMS = [
  { href: ROUTES.HOME, label: "หน้าหลัก", icon: Home },
  { href: ROUTES.CAPTURE, label: "ถ่ายรูป", icon: Camera, isCamera: true },
  { href: ROUTES.HISTORY, label: "ประวัติ", icon: History },
] as const;

function normalizePath(path: string | null): string {
  if (!path) return "";
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

export default function BottomNav() {
  const pathname = normalizePath(usePathname());
  if (pathname.startsWith("/art")) return null;

  return (
    <nav className="dock" aria-label="นำทางหลัก">
      {NAV_ITEMS.map(({ href, label, icon: Icon, ...item }) => {
        const isActive = pathname === normalizePath(href);
        const isCamera = "isCamera" in item && item.isCamera;

        return (
          <Link
            key={href}
            href={href}
            className="dock-item"
            aria-current={isActive ? "page" : undefined}
          >
            {isCamera ? (
              <span className="dock-cam" aria-hidden="true">
                <Icon />
              </span>
            ) : (
              <Icon aria-hidden="true" />
            )}
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
