import { useEffect, useRef, useState } from "react";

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

/** Plays the steps once on first view, each at its time in ms. `act` wraps everything the visitor does: it ends the example. */
export function useExample<T extends Element>(steps: [ms: number, run: () => void][]) {
  const [touched, setTouched] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stop = () => timers.current.forEach(clearTimeout);
  const view = useFirstView<T>(() => {
    if (!touched) timers.current = steps.map(([ms, run]) => setTimeout(run, ms));
  });
  useEffect(() => stop, []);
  const act = (run?: () => void) => {
    stop();
    setTouched(true);
    run?.();
  };
  return { view, touched, act };
}
