"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, addMonthsClamped, isValidDateString, parseLocalDate, toLocalDateString, todayString } from "@/lib/money/dates";
import { formatThaiDate } from "@/lib/money/format";

export interface MoneySelectOption {
  value: string;
  label: string;
}

interface PopoverPlacement {
  menu: HTMLElement;
  trigger: HTMLElement;
  width?: number;
  minWidth?: number;
  maxHeight?: number;
  preferHeight?: number;
}

function placePopover({ menu, trigger, width, minWidth = 0, maxHeight = 260, preferHeight }: PopoverPlacement) {
  const rect = trigger.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const margin = 8;
  const gap = 6;
  const desiredWidth = width ?? Math.max(rect.width, minWidth);
  const menuWidth = Math.min(desiredWidth, viewportWidth - margin * 2);
  const left = Math.min(Math.max(rect.left, margin), Math.max(margin, viewportWidth - menuWidth - margin));
  const availableBelow = viewportHeight - rect.bottom - gap - margin;
  const availableAbove = rect.top - gap - margin;
  const needed = preferHeight ?? maxHeight;
  const openUp = availableBelow < needed && availableAbove > availableBelow;
  const available = Math.max(80, openUp ? availableAbove : availableBelow);
  menu.style.position = "fixed";
  menu.style.left = `${Math.round(left)}px`;
  menu.style.width = `${Math.round(menuWidth)}px`;
  menu.style.maxHeight = `${Math.round(Math.min(maxHeight, available))}px`;
  if (openUp) {
    menu.style.top = "auto";
    menu.style.bottom = `${Math.round(viewportHeight - rect.top + gap)}px`;
  } else {
    menu.style.top = `${Math.round(rect.bottom + gap)}px`;
    menu.style.bottom = "auto";
  }
}

function showPopover(menu: HTMLElement | null) {
  if (!menu || typeof menu.showPopover !== "function" || menu.matches(":popover-open")) return;
  menu.showPopover();
}

function hidePopover(menu: HTMLElement | null) {
  if (!menu || typeof menu.hidePopover !== "function" || !menu.matches(":popover-open")) return;
  menu.hidePopover();
}

export function MoneySelect({
  value,
  options,
  onChange,
  ariaLabel,
  placeholder = "เลือกตัวเลือก",
  disabled = false,
}: {
  value: string;
  options: MoneySelectOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  const openMenu = useCallback(() => {
    if (disabled) return;
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }, [disabled, selectedIndex]);

  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const trigger = triggerRef.current;
    if (!menu || !trigger) return;
    const position = () => placePopover({ menu, trigger, minWidth: 112, maxHeight: 320, preferHeight: 320 });
    position();
    showPopover(menu);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      hidePopover(menu);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  const choose = (index: number) => {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    close(true);
  };

  const onTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      if (!options.length) return;
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((index) => (index + direction + options.length) % options.length);
      return;
    }
    if (!open) return;
    if (event.key === "Home") {
      event.preventDefault();
      if (options.length) setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      if (options.length) setActiveIndex(options.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(activeIndex);
    } else if (event.key === "Tab") {
      close();
    }
  };

  return (
    <div ref={rootRef} className={`money-select${open ? " is-open" : ""}${disabled ? " is-disabled" : ""}`}>
      <button
        ref={triggerRef}
        type="button"
        className="money-input money-select-trigger"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && activeIndex >= 0 ? `${listId}-opt-${activeIndex}` : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onTriggerKeyDown}
      >
        <span className={`money-select-value${selected ? "" : " is-placeholder"}`}>{selected?.label ?? placeholder}</span>
        <ChevronDown className="money-select-chevron" aria-hidden="true" />
      </button>
      {open ? (
        <div
          ref={menuRef}
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
          popover="manual"
          className="money-select-menu"
        >
          {options.length === 0 ? (
            <p className="money-select-empty">ไม่มีตัวเลือก</p>
          ) : (
            options.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value === "" ? `empty-${index}` : option.value}
                  id={`${listId}-opt-${index}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={-1}
                  className={`money-select-option${index === activeIndex ? " is-active" : ""}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => choose(index)}
                >
                  <span>{option.label}</span>
                  <Check className="money-select-check" aria-hidden="true" />
                </button>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}

const THAI_MONTHS_FULL = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];
const THAI_WEEKDAYS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

function clampDate(value: string, min?: string, max?: string): string {
  if (min && value < min) return min;
  if (max && value > max) return max;
  return value;
}

export function MoneyDateField({
  value,
  onChange,
  ariaLabel,
  min,
  max,
  disabled = false,
}: {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  min?: string;
  max?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => {
    const base = isValidDateString(value) ? value : todayString();
    const date = parseLocalDate(base);
    return { year: date.getFullYear(), month: date.getMonth() };
  });
  const [activeDate, setActiveDate] = useState(() => (isValidDateString(value) ? value : todayString()));
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const gridId = useId();
  const today = todayString();
  const displayValue = isValidDateString(value) ? formatThaiDate(value, true) : "เลือกวันที่";

  const isDisabledDate = useCallback((iso: string) => Boolean((min && iso < min) || (max && iso > max)), [min, max]);

  const openPicker = useCallback(() => {
    if (disabled) return;
    const initial = clampDate(isValidDateString(value) ? value : todayString(), min, max);
    const date = parseLocalDate(initial);
    setActiveDate(initial);
    setView({ year: date.getFullYear(), month: date.getMonth() });
    setOpen(true);
  }, [disabled, max, min, value]);

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const trigger = triggerRef.current;
    if (!menu || !trigger) return;
    const position = () => placePopover({ menu, trigger, width: 332, maxHeight: 420, preferHeight: 380 });
    position();
    showPopover(menu);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      hidePopover(menu);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, close]);

  const firstDayOffset = new Date(view.year, view.month, 1).getDay();
  const days = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(view.year, view.month, 1 - firstDayOffset + index);
    const iso = toLocalDateString(date);
    return { iso, day: date.getDate(), outside: date.getMonth() !== view.month };
  });

  const choose = (iso: string) => {
    if (isDisabledDate(iso)) return;
    onChange(iso);
    close(true);
  };

  const moveActive = (nextValue: string) => {
    const next = clampDate(nextValue, min, max);
    const date = parseLocalDate(next);
    setActiveDate(next);
    setView({ year: date.getFullYear(), month: date.getMonth() });
  };

  const shiftView = (delta: number) => {
    const next = new Date(view.year, view.month + delta, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() });
  };

  const onTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openPicker();
      }
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveActive(addDays(activeDate, -1));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveActive(addDays(activeDate, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(addDays(activeDate, -7));
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(addDays(activeDate, 7));
    } else if (event.key === "PageUp") {
      event.preventDefault();
      moveActive(addMonthsClamped(activeDate, -1));
    } else if (event.key === "PageDown") {
      event.preventDefault();
      moveActive(addMonthsClamped(activeDate, 1));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(activeDate);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      close();
    }
  };

  const activeId = `${gridId}-day-${activeDate}`;

  return (
    <div ref={rootRef} className={`money-select money-date${open ? " is-open" : ""}${disabled ? " is-disabled" : ""}`}>
      <button
        ref={triggerRef}
        type="button"
        className="money-input money-select-trigger money-date-trigger"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? gridId : undefined}
        aria-activedescendant={open ? activeId : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : openPicker())}
        onKeyDown={onTriggerKeyDown}
      >
        <span className="money-select-value">{displayValue}</span>
        <CalendarDays className="money-date-icon" aria-hidden="true" />
      </button>
      {open ? (
        <div ref={menuRef} id={gridId} role="dialog" aria-label={ariaLabel} popover="manual" className="money-date-menu">
          <div className="money-date-head">
            <button type="button" className="money-date-nav" aria-label="เดือนก่อนหน้า" tabIndex={-1} onMouseDown={(event) => event.preventDefault()} onClick={() => shiftView(-1)}>
              <ChevronLeft aria-hidden="true" />
            </button>
            <strong className="money-date-title">{THAI_MONTHS_FULL[view.month]} {view.year + 543}</strong>
            <button type="button" className="money-date-nav" aria-label="เดือนถัดไป" tabIndex={-1} onMouseDown={(event) => event.preventDefault()} onClick={() => shiftView(1)}>
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
          <div className="money-date-weekdays" aria-hidden="true">
            {THAI_WEEKDAYS.map((day) => <span key={day} className="money-date-weekday">{day}</span>)}
          </div>
          <div className="money-date-grid" role="grid" aria-label="เลือกวันที่">
            {days.map(({ iso, day, outside }) => {
              const selected = iso === value;
              const disabledDay = isDisabledDate(iso);
              const classes = [
                "money-date-day",
                outside ? "is-outside" : "",
                selected ? "is-selected" : "",
                iso === today ? "is-today" : "",
                iso === activeDate ? "is-active" : "",
              ].filter(Boolean).join(" ");
              return (
                <button
                  key={iso}
                  id={`${gridId}-day-${iso}`}
                  type="button"
                  role="gridcell"
                  aria-label={formatThaiDate(iso, true)}
                  aria-selected={selected}
                  aria-current={iso === today ? "date" : undefined}
                  disabled={disabledDay}
                  tabIndex={-1}
                  className={classes}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => { if (!disabledDay) setActiveDate(iso); }}
                  onClick={() => choose(iso)}
                >
                  {day}
                </button>
              );
            })}
          </div>
          <div className="money-date-foot">
            <button
              type="button"
              className="money-date-today-btn"
              tabIndex={-1}
              disabled={isDisabledDate(today)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(today)}
            >
              วันนี้
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
