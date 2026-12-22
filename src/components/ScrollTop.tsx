"use client";

import { useEffect, useRef, useState } from "react";
import { calm } from "@/lib/motion";

/** Chrome refuses its own smooth scrolling on remote desktops, even after the visitor asked for motion. So by hand. */
function glideUp() {
  const from = scrollY;
  const began = performance.now();
  const own = new AbortController();
  // The visitor's own scrolling wins.
  for (const type of ["wheel", "touchstart", "keydown"]) {
    addEventListener(type, () => own.abort(), { signal: own.signal, passive: true });
  }
  requestAnimationFrame(function step(now) {
    if (own.signal.aborted) return;
    const left = calm() ? 0 : 1 - Math.min(1, Math.max(0, now - began) / 800);
    // Starts and ends gently.
    scrollTo({ top: from * (left < 0.5 ? 4 * left ** 3 : 1 - 4 * (1 - left) ** 3), behavior: "instant" });
    if (left > 0) requestAnimationFrame(step);
    else own.abort();
  });
}

/** Appears once the visitor is a screen down. It rests above the footer at the end, so it never covers the links there. */
export function ScrollTop() {
  const mark = useRef<HTMLSpanElement>(null);
  const [away, setAway] = useState(false);

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting));
    watch.observe(mark.current!);
    return () => watch.disconnect();
  }, []);

  return (
    <>
      <span ref={mark} className="pointer-events-none absolute top-0 h-[80svh] w-px" />
      <div className="scroll-top" data-away={away || undefined}>
        <button
          type="button"
          aria-label="Scroll to top"
          className="magnet"
          onClick={() => {
            // The button is about to hide, so the keyboard goes along to the top.
            document.getElementById("main")!.focus({ preventScroll: true });
            glideUp();
          }}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" />
          </svg>
        </button>
      </div>
    </>
  );
}
