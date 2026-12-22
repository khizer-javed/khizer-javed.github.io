"use client";

import { useEffect } from "react";
import { calm } from "@/lib/motion";

/** Tells the .follow or .magnet under the mouse where the mouse is. CSS does the tilt, the pull and the light. */
export function Pointer() {
  useEffect(() => {
    if (calm() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let last: HTMLElement | null = null;
    const set = (el: HTMLElement, x: number, y: number) => {
      el.style.setProperty("--mx", x.toFixed(3));
      el.style.setProperty("--my", y.toFixed(3));
    };
    const move = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>(".follow, .magnet") ?? null;
      if (last && last !== el) set(last, 0, 0);
      last = el;
      if (!el) return;
      const box = el.getBoundingClientRect();
      set(el, ((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1);
    };
    const leave = () => {
      if (last) set(last, 0, 0);
      last = null;
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return null;
}
