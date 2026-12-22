"use client";

import { useEffect, useRef } from "react";
import { calm } from "@/lib/motion";

/** Counts the number inside a text up from zero, once, as it comes on screen. The real value is in the page from the start. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const digits = value.match(/\d[\d,]*/)?.[0] ?? "0";
    const end = Number(digits.replaceAll(",", ""));
    if (end < 2 || calm()) return;
    let frame = 0;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, now - start) / 900);
        const n = Math.round(end * (1 - (1 - t) ** 3));
        el.textContent = t < 1 ? value.replace(digits, digits.includes(",") ? n.toLocaleString("en-US") : String(n)) : value;
        if (t < 1) frame = requestAnimationFrame(step);
      };
      step(start);
      // As late as the entrances, so the count is not over before the number shows.
    }, { rootMargin: "0px 0px -12% 0px" });
    watch.observe(el);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}
