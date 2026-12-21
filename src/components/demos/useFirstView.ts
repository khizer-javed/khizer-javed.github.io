import { useEffect, useRef } from "react";

/** Calls `start` once, when most of the element is first on screen. Not at all for visitors who asked for less motion. */
export function useFirstView<T extends Element>(start: () => void) {
  const ref = useRef<T>(null);
  const latest = useRef(start);
  useEffect(() => {
    latest.current = start;
  });
  useEffect(() => {
    if (!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        latest.current();
      },
      { rootMargin: "-35% 0px -35% 0px" },
    );
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return ref;
}
