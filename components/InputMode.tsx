"use client";

import { useEffect } from "react";

export default function InputMode() {
  useEffect(() => {
    const root = document.documentElement;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const setMode = (mode: "mouse" | "touch") => {
      if (root.dataset.input !== mode) root.dataset.input = mode;
    };
    setMode(finePointer.matches ? "mouse" : "touch");

    const onPointerDown = (event: PointerEvent) => {
      setMode(event.pointerType === "mouse" ? "mouse" : "touch");
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse") setMode("mouse");
    };
    const onTouchStart = () => setMode("touch");
    const onMediaChange = () => setMode(finePointer.matches ? "mouse" : "touch");

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointermove", onPointerMove, { capture: true, passive: true });
    document.addEventListener("touchstart", onTouchStart, { capture: true, passive: true });
    finePointer.addEventListener("change", onMediaChange);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointermove", onPointerMove, true);
      document.removeEventListener("touchstart", onTouchStart, true);
      finePointer.removeEventListener("change", onMediaChange);
    };
  }, []);

  return null;
}
