"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { ROUTES } from "@/lib/routes";

const PENNORA_PATHS = [
  "M512 256C512 205.368 496.986 155.873 468.856 113.774C440.727 71.6752 400.745 38.863 353.967 19.487C307.189 0.110927 255.716 -4.95873 206.057 4.91909C156.398 14.7969 110.783 39.1785 74.9807 74.9808C39.1784 110.783 14.7968 156.398 4.91897 206.057C-4.95885 255.716 0.110806 307.189 19.4868 353.967C38.8629 400.745 71.675 440.727 113.774 468.856C155.873 496.986 205.368 512 256 512L256 447.021C218.22 447.021 181.288 435.817 149.875 414.828C118.462 393.838 93.978 364.005 79.5201 329.1C65.0622 294.196 61.2794 255.788 68.65 218.734C76.0205 181.68 94.2135 147.643 120.928 120.928C147.643 94.2136 181.679 76.0207 218.734 68.6501C255.788 61.2795 294.196 65.0624 329.1 79.5203C364.005 93.9781 393.838 118.462 414.828 149.875C435.817 181.288 447.02 218.22 447.02 256H512Z",
  "M94.8987 254.143C94.6012 287.114 104.204 319.411 122.463 346.847C140.722 374.283 166.793 395.593 197.297 408.012C227.801 420.431 261.329 423.387 293.534 416.496C325.739 409.605 355.136 393.186 377.911 369.367C400.686 345.548 415.789 315.429 421.261 282.915C426.734 250.401 422.324 216.993 408.602 187.022C394.881 157.052 372.482 131.902 344.309 114.834C316.137 97.7658 283.491 89.5673 250.605 91.3015L253.482 146.174C275.384 145.019 297.127 150.48 315.891 161.847C334.654 173.215 349.573 189.965 358.711 209.926C367.85 229.887 370.787 252.138 367.143 273.793C363.498 295.448 353.439 315.508 338.27 331.372C323.102 347.236 303.523 358.171 282.074 362.761C260.624 367.35 238.294 365.381 217.978 357.11C197.662 348.839 180.297 334.646 168.137 316.373C155.976 298.1 149.58 276.589 149.778 254.63L94.8987 254.143Z",
  "M338.539 253.619C338.297 237.488 333.215 221.802 323.95 208.595C314.685 195.387 301.666 185.268 286.581 179.55C271.496 173.831 255.04 172.777 239.349 176.523C223.657 180.27 209.453 188.645 198.578 200.562C187.704 212.479 180.661 227.389 178.363 243.357C176.065 259.326 178.617 275.616 185.69 290.116C192.762 304.616 204.028 316.657 218.026 324.677C232.024 332.697 248.109 336.326 264.195 335.093L260.149 282.282C254.646 282.703 249.144 281.462 244.356 278.719C239.568 275.975 235.714 271.857 233.295 266.897C230.876 261.937 230.003 256.365 230.789 250.903C231.575 245.44 233.984 240.341 237.704 236.264C241.424 232.188 246.282 229.323 251.65 228.041C257.017 226.76 262.646 227.12 267.806 229.076C272.966 231.033 277.42 234.494 280.589 239.012C283.758 243.529 285.496 248.895 285.579 254.413L338.539 253.619Z",
];

type Brand = "nupcal" | "pennora";

function NupCalLogo() {
  return (
    <span className="brand-wordmark" lang="en" aria-hidden="true">
      <svg className="nu" viewBox="0 0 232 270">
        <path className="nu-n" d="M38 216V46L126 216V46" />
        <path className="nu-u" d="M126 196C126 228 146 238 168 236C188 234 204 220 206 188V108" />
      </svg>
      <span className="wm-tail">pcal</span>
      <span className="wm-dot" />
    </span>
  );
}

function PennoraLogo() {
  return (
    <span className="brand-pennora" aria-hidden="true">
      <svg viewBox="0 0 512 512">
        <path d={PENNORA_PATHS[0]} fill="currentColor" />
        <path d={PENNORA_PATHS[1]} fill="#FF0062" />
        <path d={PENNORA_PATHS[2]} fill="currentColor" />
      </svg>
      <span className="brand-pennora-word">Pennora</span>
    </span>
  );
}

export function BrandSwitch({ asHeading = false }: { asHeading?: boolean }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const current: Brand = pathname === ROUTES.PENNORA || pathname.startsWith("/pennora/") ? "pennora" : "nupcal";
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenAt(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpenAt(null);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const closeAndFocus = useCallback(() => {
    setOpenAt(null);
    buttonRef.current?.focus();
  }, []);

  const choose = useCallback((brand: Brand) => {
    setOpenAt(null);
    if (brand === current) return;
    router.push(brand === "nupcal" ? ROUTES.HOME : ROUTES.PENNORA_MONEY);
  }, [current, router]);

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeAndFocus();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>("[role=menuitemradio]") ?? []);
    if (!items.length) return;
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const delta = event.key === "ArrowDown" ? 1 : -1;
    items[(index + delta + items.length) % items.length]?.focus();
  };

  const onButtonKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpenAt(pathname);
      requestAnimationFrame(() => {
        const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>("[role=menuitemradio]") ?? []);
        const active = items.find((item) => item.getAttribute("aria-checked") === "true") ?? items[0];
        active?.focus();
      });
    }
  };

  const content = (
    <div className="brand-switch" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="brand-switch-btn"
        aria-label={`สลับโซน: ${current === "nupcal" ? "NupCal" : "Pennora"}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpenAt((value) => (value === pathname ? null : pathname))}
        onKeyDown={onButtonKeyDown}
      >
        {current === "nupcal" ? <NupCalLogo /> : <PennoraLogo />}
        <ChevronDown className="brand-chev" aria-hidden="true" />
      </button>
      {open ? (
        <div id={menuId} className="brand-menu" role="menu" aria-label="สลับโซน" ref={menuRef} onKeyDown={onMenuKeyDown}>
          <button
            type="button"
            role="menuitemradio"
            aria-checked={current === "nupcal"}
            aria-label="NupCal"
            className={`brand-option${current === "nupcal" ? " is-active" : ""}`}
            onClick={() => choose("nupcal")}
          >
            <NupCalLogo />
          </button>
          <button
            type="button"
            role="menuitemradio"
            aria-checked={current === "pennora"}
            aria-label="Pennora"
            className={`brand-option${current === "pennora" ? " is-active" : ""}`}
            onClick={() => choose("pennora")}
          >
            <PennoraLogo />
          </button>
        </div>
      ) : null}
    </div>
  );

  if (asHeading) return <h1 className="brand-heading">{content}</h1>;
  return <div className="brand-heading">{content}</div>;
}
