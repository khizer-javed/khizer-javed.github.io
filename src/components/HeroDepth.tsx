"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { calm } from "@/lib/motion";

/** Lets the hero follow the pointer. Sets two CSS variables and never re-renders. */
export function HeroDepth({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || calm() || !matchMedia("(hover: hover)").matches) return;
    const to = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let frame = 0;

    const step = () => {
      at.x += (to.x - at.x) * 0.09;
      at.y += (to.y - at.y) * 0.09;
      el.style.setProperty("--px", at.x.toFixed(4));
      el.style.setProperty("--py", at.y.toFixed(4));
      const settled = Math.abs(to.x - at.x) + Math.abs(to.y - at.y) < 0.002;
      frame = settled ? 0 : requestAnimationFrame(step);
    };
    const aim = (x: number, y: number) => {
      to.x = x;
      to.y = y;
      if (!frame) frame = requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      aim(((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1);
    };
    const leave = () => aim(0, 0);

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section id="top" ref={ref} className={className}>
      {children}
    </section>
  );
}
