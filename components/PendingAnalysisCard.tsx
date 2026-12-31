"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type {
  FocusEvent as ReactFocusEvent,
  JSX,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import { AlertTriangle, Check, CircleAlert, Clock, Copy, X } from "lucide-react";
import type { PendingAnalysis } from "@/lib/storage";

export type PendingAnalysisCardVariant = "home" | "history";

export interface PendingAnalysisCardProps {
  draft: PendingAnalysis;
  variant: PendingAnalysisCardVariant;
  onRetry?: (id: string) => void;
  onCancel?: (id: string) => void;
  className?: string;
}

const HOLD_DELAY_MS = 450;
const HOLD_MOVE_TOLERANCE_PX = 8;
const COPY_FEEDBACK_MS = 2000;

const ACTIVE_STATUSES: ReadonlySet<PendingAnalysis["status"]> = new Set([
  "submitting",
  "queued",
  "running",
]);

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Clipboard API can reject in insecure contexts or when permission is denied.
  }

  const previousFocus =
    typeof document !== "undefined" && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";

  try {
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea.remove();
    if (previousFocus && previousFocus !== document.body && previousFocus.isConnected) {
      previousFocus.focus({ preventScroll: true });
    }
  }
}

export function PendingAnalysisCard({
  draft,
  variant,
  onRetry,
  onCancel,
  className,
}: PendingAnalysisCardProps): JSX.Element {
  const isActive = ACTIVE_STATUSES.has(draft.status);
  const isFailed = draft.status === "failed";
  const jobId = draft.jobId?.trim() ?? "";
  const hasJob = isActive;
  const canCopy = hasJob && jobId.length > 0;

  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const popoverId = useId();
  const rootRef = useRef<HTMLElement | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const holdOriginRef = useRef<{ x: number; y: number } | null>(null);
  const holdCleanupRef = useRef<(() => void) | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const errorTimerRef = useRef<number | null>(null);
  const copyRequestRef = useRef(0);
  const mountedRef = useRef(true);

  const setRootNode = useCallback((node: HTMLElement | null) => {
    rootRef.current = node;
  }, []);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const stopHoldTracking = useCallback(() => {
    clearHoldTimer();
    holdOriginRef.current = null;
    holdCleanupRef.current?.();
    holdCleanupRef.current = null;
  }, [clearHoldTimer]);

  const clearCopyTimers = useCallback(() => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    if (errorTimerRef.current !== null) {
      window.clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
  }, []);

  const closePopover = useCallback(() => {
    copyRequestRef.current += 1;
    clearCopyTimers();
    setOpen(false);
    setCopied(false);
    setCopyFailed(false);
    setDismissed(true);
  }, [clearCopyTimers]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      holdCleanupRef.current?.();
      holdCleanupRef.current = null;
      holdOriginRef.current = null;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      if (errorTimerRef.current !== null) {
        window.clearTimeout(errorTimerRef.current);
        errorTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!hasJob) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const root = rootRef.current;
      const active = document.activeElement;
      if (root && active instanceof HTMLElement && root.contains(active)) {
        active.blur();
      }
      closePopover();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [hasJob, closePopover]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const root = rootRef.current;
      if (root && event.target instanceof Node && root.contains(event.target)) return;
      closePopover();
    };
    const handleScroll = () => {
      closePopover();
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    window.addEventListener("scroll", handleScroll, { passive: true, capture: true });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      window.removeEventListener("scroll", handleScroll, { capture: true });
    };
  }, [open, closePopover]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (!hasJob) return;
    if (!event.isPrimary || event.button !== 0) return;
    const target = event.target;
    if (target instanceof Element && target.closest("button, a")) return;

    stopHoldTracking();
    holdOriginRef.current = { x: event.clientX, y: event.clientY };

    const handleMove = (moveEvent: PointerEvent) => {
      const origin = holdOriginRef.current;
      if (!origin) return;
      if (
        Math.hypot(moveEvent.clientX - origin.x, moveEvent.clientY - origin.y) >
        HOLD_MOVE_TOLERANCE_PX
      ) {
        stopHoldTracking();
        setOpen(false);
      }
    };
    const handleEnd = () => {
      stopHoldTracking();
    };
    const handleCancel = () => {
      stopHoldTracking();
      setOpen(false);
    };
    const handleScroll = () => {
      stopHoldTracking();
      setOpen(false);
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleEnd);
      window.removeEventListener("pointercancel", handleCancel);
      window.removeEventListener("scroll", handleScroll, { capture: true });
    };

    holdCleanupRef.current = cleanup;
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleEnd);
    window.addEventListener("pointercancel", handleCancel);
    window.addEventListener("scroll", handleScroll, { passive: true, capture: true });

    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      copyRequestRef.current += 1;
      clearCopyTimers();
      setCopied(false);
      setCopyFailed(false);
      setDismissed(false);
      setOpen(true);
    }, HOLD_DELAY_MS);
  };

  const handleRootBlur = (event: ReactFocusEvent<HTMLElement>) => {
    if (!hasJob || !open) return;
    const next = event.relatedTarget;
    if (next instanceof Node && rootRef.current?.contains(next)) return;
    closePopover();
  };

  const handleRevealClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const nextOpen = !open;
    copyRequestRef.current += 1;
    clearCopyTimers();
    setCopied(false);
    setCopyFailed(false);
    setDismissed(false);
    setOpen(nextOpen);
  };

  const handlePopoverFocus = () => {
    if (!canCopy) return;
    setDismissed(false);
    setOpen(true);
  };

  const handleCopyClick = async (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (!canCopy) return;

    const requestId = ++copyRequestRef.current;
    clearCopyTimers();
    setCopied(false);
    setCopyFailed(false);
    setDismissed(false);

    const ok = await copyTextToClipboard(jobId);
    if (!mountedRef.current || requestId !== copyRequestRef.current) return;

    if (ok) {
      setCopied(true);
      setCopyFailed(false);
      setOpen(false);
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        if (!mountedRef.current) return;
        setCopied(false);
      }, COPY_FEEDBACK_MS);
    } else {
      setCopied(false);
      setCopyFailed(true);
      setOpen(true);
      errorTimerRef.current = window.setTimeout(() => {
        errorTimerRef.current = null;
        if (!mountedRef.current) return;
        setCopyFailed(false);
      }, COPY_FEEDBACK_MS);
    }
  };

  const title = isFailed
    ? "วิเคราะห์ไม่สำเร็จ"
    : isActive
      ? "กำลังคำนวณ..."
      : "งานหมดอายุ";
  const message = isFailed
    ? draft.errorMessage?.trim() || "วิเคราะห์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"
    : draft.errorMessage?.trim() || "ตรวจสอบสถานะไม่ทันแล้ว";
  const activeStatusText = "ทำงานอยู่เบื้องหลัง";

  const stateClass = `pending-state-${draft.status}`;
  const rootClassName = [
    variant === "home" ? "recent-item pending-recent" : "meal-card pending-card",
    stateClass,
    hasJob ? "has-job" : "",
    open ? "is-open" : "",
    copied ? "is-copied" : "",
    copyFailed ? "is-copy-failed" : "",
    dismissed ? "is-dismissed" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const isStaticThumb = !isActive;
  const thumbSizeClass = variant === "home" ? "pending-thumb--sm" : "pending-thumb--md";
  const plateSizeClass = variant === "home" ? "pending-plate--sm" : "pending-plate--md";
  const thumbClassName = [
    variant === "home" ? "recent-thumb" : "meal-thumb",
    "pending-thumb",
    thumbSizeClass,
    isStaticThumb ? "pending-thumb--static" : "",
    isFailed ? "pending-thumb--failed" : "",
    draft.status === "expired" ? "pending-thumb--expired" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const thumbContent = isActive ? (
    <>
      <span className="pending-ripple" />
      <span className="pending-ripple r2" />
      <span className={`pending-plate ${plateSizeClass}`}>
        <span className="pending-ring" />
        <span className="pending-core" />
      </span>
    </>
  ) : (
    <span className={`pending-plate pending-plate--static ${plateSizeClass}`}>
      {isFailed ? <AlertTriangle aria-hidden="true" /> : <Clock aria-hidden="true" />}
    </span>
  );

  const revealButton = hasJob ? (
    <button
      type="button"
      className="pending-reveal"
      aria-label="แสดง Job ID"
      aria-expanded={open}
      aria-controls={popoverId}
      onClick={handleRevealClick}
      onMouseDown={(event) => event.preventDefault()}
    >
      <Copy aria-hidden="true" />
    </button>
  ) : null;

  const popover = hasJob ? (
    canCopy ? (
      <button
        type="button"
        id={popoverId}
        className="job-pop"
        aria-label={
          copied
            ? "คัดลอกแล้ว"
            : copyFailed
              ? `คัดลอก Job ID ${jobId} ไม่สำเร็จ`
              : `คัดลอก Job ID ${jobId}`
        }
        onClick={handleCopyClick}
        onFocus={handlePopoverFocus}
        onMouseDown={(event) => event.preventDefault()}
      >
        <span className="jp-label">Job ID</span>
        <span className="jp-id">{jobId}</span>
        {copyFailed ? (
          <span className="jp-copy jp-error">
            <CircleAlert aria-hidden="true" />
            คัดลอกไม่สำเร็จ
          </span>
        ) : (
          <span className="jp-copy">
            <Copy aria-hidden="true" />
            คัดลอก
          </span>
        )}
        <span className="jp-check" aria-hidden="true">
          <Check aria-hidden="true" />
          คัดลอกแล้ว
        </span>
      </button>
    ) : (
      <button
        type="button"
        id={popoverId}
        className="job-pop pending-pop-waiting"
        disabled
        aria-disabled="true"
        aria-label="กำลังสร้างงาน..."
        onClick={(event) => event.stopPropagation()}
        onMouseDown={(event) => event.preventDefault()}
      >
        <Clock aria-hidden="true" />
        <span className="jp-waiting">กำลังสร้างงาน...</span>
      </button>
    )
  ) : null;

  const liveRegion = hasJob ? (
    <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {copied ? "คัดลอกแล้ว" : copyFailed ? "คัดลอกไม่สำเร็จ" : ""}
    </span>
  ) : null;

  const retryButton = (
    <button
      type="button"
      className="pending-action-btn pending-action-btn--retry"
      onClick={() => onRetry?.(draft.id)}
    >
      ลองอีกครั้ง
    </button>
  );

  const homeCancelButton = onCancel ? (
    <button
      type="button"
      className="pending-action-btn pending-action-btn--cancel"
      onClick={() => onCancel?.(draft.id)}
    >
      ยกเลิก
    </button>
  ) : null;

  if (variant === "home") {
    return (
      <div
        ref={setRootNode}
        className={rootClassName}
        data-status={draft.status}
        onPointerDown={hasJob ? handlePointerDown : undefined}
        onPointerEnter={hasJob ? () => setDismissed(false) : undefined}
        onFocusCapture={hasJob ? () => setDismissed(false) : undefined}
        onBlur={hasJob ? handleRootBlur : undefined}
      >
        <span className={thumbClassName} aria-hidden="true">
          {thumbContent}
        </span>
        <div className="recent-body pending-body">
          <div className="recent-name">
            <span className="recent-title pending-title">{title}</span>
          </div>
          {isActive ? (
            <div className="recent-meta pending-meta">
              <span className="pending-live-dot" aria-hidden="true" />
              <span className="pending-status-text">{activeStatusText}</span>
              {revealButton}
            </div>
          ) : (
            <>
              <p className="recent-meta pending-message pending-message--home">{message}</p>
              <div className="pending-actions pending-actions--home">
                {retryButton}
                {homeCancelButton}
              </div>
            </>
          )}
        </div>
        {popover}
        {liveRegion}
      </div>
    );
  }

  return (
    <article
      ref={setRootNode}
      className={rootClassName}
      data-status={draft.status}
      onPointerDown={hasJob ? handlePointerDown : undefined}
      onPointerEnter={hasJob ? () => setDismissed(false) : undefined}
      onFocusCapture={hasJob ? () => setDismissed(false) : undefined}
      onBlur={hasJob ? handleRootBlur : undefined}
    >
      <div className="pending-open">
        <div className={thumbClassName} aria-hidden="true">
          {thumbContent}
        </div>
        <div className="meal-body pending-body">
          <div className="meal-name pending-title">{title}</div>
          {isActive ? (
            <div className="meal-exp pending-status">
              <span className="pending-live-dot" aria-hidden="true" />
              <span className="pending-status-text">{activeStatusText}</span>
              {revealButton}
            </div>
          ) : (
            <>
              <p className="pending-message pending-message--history">{message}</p>
              <div className="pending-actions pending-actions--history">{retryButton}</div>
            </>
          )}
        </div>
      </div>
      {onCancel ? (
        <button
          type="button"
          className="meal-del pending-cancel"
          aria-label="ยกเลิกงานนี้"
          onClick={(event) => {
            event.stopPropagation();
            onCancel?.(draft.id);
          }}
        >
          <X aria-hidden="true" />
        </button>
      ) : null}
      {popover}
      {liveRegion}
    </article>
  );
}

export default PendingAnalysisCard;
