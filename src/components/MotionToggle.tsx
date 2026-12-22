"use client";

import { calm } from "@/lib/motion";

/** Remote desktops and battery savers turn motion off without asking anyone, so the visitor can choose here. */
export function MotionToggle({ className }: { className: string }) {
  function toggle() {
    try {
      localStorage.setItem("motion", calm() ? "full" : "calm");
      // Everything that moves is set up as the page opens.
      location.reload();
    } catch {
      document.documentElement.dataset.motion = calm() ? "full" : "calm";
    }
  }

  return (
    <button type="button" onClick={toggle} className={`motion-toggle cursor-pointer ${className}`}>
      <span className="if-calm">Play the animations</span>
      <span className="if-full">Stop the animations</span>
    </button>
  );
}
