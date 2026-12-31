"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, DragEvent as ReactDragEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { MealArt } from "@/components/MealArt";
import { getArtBackground, resolveMealArtId } from "@/lib/art";
import type { MealItem } from "@/lib/config";
import { formatNumber } from "@/lib/format";

const HOLD_MS = 350;
const MOVE_CANCEL_PX = 8;
const FAN_MAX_ITEMS = 4;
const VIEWPORT_MARGIN = 8;
const POPOVER_GAP = 34;
const TAIL_INSET = 26;

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface MealArtStackProps {
  items: MealItem[];
  size?: "sm" | "md" | "lg";
  onActivate?: () => void;
  holdable?: boolean;
  className?: string;
}

interface FanAnchor {
  cx: number;
  top: number;
  bottom: number;
}

interface FanPosition {
  left: number;
  top: number;
  placement: "above" | "below";
  tailX: number;
}

function resolveItemArt(item: MealItem): string {
  return resolveMealArtId({ artId: item.artId, description: item.name, seed: item.name });
}

function StackTile({ item, position }: { item: MealItem; position: "left" | "right" | "front" }) {
  const artId = resolveItemArt(item);
  return (
    <span className={`stack-tile stack-tile--${position}`} style={{ background: getArtBackground(artId) }}>
      <MealArt id={artId} />
    </span>
  );
}

function FanItem({ item }: { item: MealItem }) {
  const artId = resolveItemArt(item);
  return (
    <div className="fan-item">
      <span className="fan-tile" style={{ background: getArtBackground(artId) }}>
        <MealArt id={artId} />
      </span>
      <span className="fan-name">{item.name}</span>
      <span className="fan-kcal">{formatNumber(item.calories)} kcal</span>
    </div>
  );
}

export function MealArtStack({ items, size = "md", onActivate, holdable = true, className }: MealArtStackProps) {
  const total = items.length;
  const shownItems = Math.min(total, 3);
  const extraCount = Math.max(0, total - 3);
  const fanItems = items.slice(0, FAN_MAX_ITEMS);
  const hiddenCount = Math.max(0, total - FAN_MAX_ITEMS);
  const canHold = holdable && total > 0;

  const buttonRef = useRef<HTMLButtonElement>(null);
  const spanRef = useRef<HTMLSpanElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const detachRef = useRef<(() => void) | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const heldRef = useRef(false);
  const movedRef = useRef(false);
  const suppressClickRef = useRef(false);
  const clickGuardRef = useRef<(() => void) | null>(null);

  const [anchor, setAnchor] = useState<FanAnchor | null>(null);
  const [position, setPosition] = useState<FanPosition | null>(null);

  const clearHoldTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const closeFan = useCallback(() => {
    setAnchor(null);
    setPosition(null);
  }, []);

  const clearClickGuard = useCallback(() => {
    clickGuardRef.current?.();
    clickGuardRef.current = null;
  }, []);

  const armClickGuard = useCallback(() => {
    clearClickGuard();
    suppressClickRef.current = true;
    let timer = 0;
    const swallow = (clickEvent: MouseEvent) => {
      clickEvent.preventDefault();
      clickEvent.stopPropagation();
      cleanup();
    };
    const cleanup = () => {
      window.removeEventListener("click", swallow, true);
      window.clearTimeout(timer);
      if (clickGuardRef.current === cleanup) clickGuardRef.current = null;
    };
    window.addEventListener("click", swallow, true);
    timer = window.setTimeout(cleanup, 400);
    clickGuardRef.current = cleanup;
  }, [clearClickGuard]);

  const finishPress = useCallback(() => {
    clearHoldTimer();
    pointerIdRef.current = null;
    startRef.current = null;
    detachRef.current?.();
    detachRef.current = null;
    closeFan();
  }, [clearHoldTimer, closeFan]);

  useEffect(() => {
    return () => {
      clearHoldTimer();
      clearClickGuard();
      detachRef.current?.();
      detachRef.current = null;
    };
  }, [clearHoldTimer, clearClickGuard]);

  useIsomorphicLayoutEffect(() => {
    if (!anchor || items.length === 0) return;
    const pop = popoverRef.current;
    const root = buttonRef.current ?? spanRef.current;
    if (!pop || !root) return;
    const rect = root.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = pop.offsetWidth;
    const height = pop.offsetHeight;
    const cx = rect.left + rect.width / 2;
    const aboveTop = rect.top - POPOVER_GAP - height;
    const belowTop = rect.bottom + POPOVER_GAP;
    const fitsAbove = aboveTop >= VIEWPORT_MARGIN;
    const fitsBelow = belowTop + height <= vh - VIEWPORT_MARGIN;
    const placement: FanPosition["placement"] = fitsAbove || !fitsBelow ? "above" : "below";
    const rawTop = placement === "above" ? aboveTop : belowTop;
    const top = Math.min(Math.max(rawTop, VIEWPORT_MARGIN), Math.max(VIEWPORT_MARGIN, vh - VIEWPORT_MARGIN - height));
    const left = Math.min(
      Math.max(cx - width / 2, VIEWPORT_MARGIN),
      Math.max(VIEWPORT_MARGIN, vw - VIEWPORT_MARGIN - width),
    );
    const tailX = Math.min(Math.max(cx - left, TAIL_INSET), Math.max(TAIL_INSET, width - TAIL_INSET));
    setPosition((prev) =>
      prev && prev.left === left && prev.top === top && prev.placement === placement && prev.tailX === tailX
        ? prev
        : { left, top, placement, tailX },
    );
  }, [anchor, items]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (!canHold) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (pointerIdRef.current !== null) return;

    detachRef.current?.();
    detachRef.current = null;
    clearHoldTimer();
    clearClickGuard();

    pointerIdRef.current = event.pointerId;
    startRef.current = { x: event.clientX, y: event.clientY };
    heldRef.current = false;
    movedRef.current = false;
    suppressClickRef.current = false;

    const handleMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerIdRef.current) return;
      const start = startRef.current;
      if (!start) return;
      if (Math.hypot(moveEvent.clientX - start.x, moveEvent.clientY - start.y) > MOVE_CANCEL_PX) {
        movedRef.current = true;
        armClickGuard();
        finishPress();
      }
    };
    const handleRelease = (releaseEvent: PointerEvent, cancelled: boolean) => {
      if (releaseEvent.pointerId !== pointerIdRef.current) return;
      if (heldRef.current || (!cancelled && movedRef.current)) {
        armClickGuard();
      }
      finishPress();
    };
    const handleUp = (upEvent: PointerEvent) => handleRelease(upEvent, false);
    const handleCancel = (cancelEvent: PointerEvent) => handleRelease(cancelEvent, true);
    const handleInterrupt = () => {
      if (heldRef.current || movedRef.current) armClickGuard();
      finishPress();
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);
    window.addEventListener("scroll", handleInterrupt, true);
    window.addEventListener("resize", handleInterrupt);
    window.addEventListener("blur", handleInterrupt);

    detachRef.current = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
      window.removeEventListener("scroll", handleInterrupt, true);
      window.removeEventListener("resize", handleInterrupt);
      window.removeEventListener("blur", handleInterrupt);
    };

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (pointerIdRef.current === null || movedRef.current) return;
      const root = buttonRef.current ?? spanRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      heldRef.current = true;
      setPosition(null);
      setAnchor({ cx: rect.left + rect.width / 2, top: rect.top, bottom: rect.bottom });
    }, HOLD_MS);
  };

  const handleContextMenu = (event: ReactMouseEvent<HTMLElement>) => {
    event.preventDefault();
  };

  const handleClick = (event: ReactMouseEvent<HTMLElement>) => {
    if (event.detail !== 0 && suppressClickRef.current) {
      suppressClickRef.current = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    suppressClickRef.current = false;
    onActivate?.();
  };

  if (total === 0) return null;

  const label = `${total} รายการ ${items.map((item) => item.name).join(" ")}`;
  const rootClassName = [
    "stack",
    `stack--${size}`,
    `stack--items-${shownItems}`,
    extraCount > 0 ? "stack--count" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const holdHandlers = canHold
    ? {
        onPointerDown: handlePointerDown,
        onContextMenu: handleContextMenu,
        onDragStart: (event: ReactDragEvent<HTMLElement>) => event.preventDefault(),
        onClick: handleClick,
      }
    : onActivate
      ? { onClick: handleClick }
      : {};

  const tiles =
    total === 1 ? (
      <StackTile item={items[0]} position="front" />
    ) : total === 2 ? (
      <>
        <StackTile item={items[1]} position="left" />
        <StackTile item={items[0]} position="right" />
      </>
    ) : total === 3 ? (
      <>
        <StackTile item={items[1]} position="left" />
        <StackTile item={items[2]} position="right" />
        <StackTile item={items[0]} position="front" />
      </>
    ) : (
      <>
        <StackTile item={items[1]} position="left" />
        <span className="stack-tile stack-tile--right stack-tile--more" aria-hidden="true">
          <span className={`stack-more-count${extraCount >= 10 ? " stack-more-count--wide" : ""}`}>+{extraCount}</span>
        </span>
        <StackTile item={items[0]} position="front" />
      </>
    );

  const popoverStyle: CSSProperties = position
    ? ({ left: position.left, top: position.top, "--fan-tail-x": `${position.tailX}px` } as CSSProperties)
    : { left: 0, top: 0, visibility: "hidden" };

  const fanEntryCount = fanItems.length + (hiddenCount > 0 ? 1 : 0);
  const fanPopover =
    anchor && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={popoverRef}
            className={`stack-fan-pop${position?.placement === "below" ? " stack-fan-pop--below" : ""}`}
            style={popoverStyle}
            aria-hidden="true"
          >
            <div className={"fan-tray" + (fanEntryCount >= 5 ? " fan-tray--five" : "")} style={{ "--fan-cols": fanEntryCount } as CSSProperties}>
              {fanItems.map((item, index) => (
                <FanItem key={`${index}-${item.name}`} item={item} />
              ))}
              {hiddenCount > 0 ? (
                <div className="fan-item">
                  <span className="fan-tile fan-tile--more">+{hiddenCount}</span>
                  <span className="fan-name">อีก {hiddenCount} รายการ</span>
                  <span className="fan-kcal">ซ่อนอยู่</span>
                </div>
              ) : null}
            </div>
          </div>,
          document.body,
        )
      : null;

  const content = (
    <>
      <span className="stack-fan">{tiles}</span>
      {fanPopover}
    </>
  );

  if (onActivate) {
    return (
      <button
        ref={buttonRef}
        type="button"
        className={rootClassName}
        aria-label={label}
        {...holdHandlers}
      >
        {content}
      </button>
    );
  }

  return (
    <span ref={spanRef} role="img" className={rootClassName} aria-label={label} {...holdHandlers}>
      {content}
    </span>
  );
}

export default MealArtStack;
