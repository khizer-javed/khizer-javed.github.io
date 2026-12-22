"use client";

import { useEffect } from "react";

/**
 * Plays the entrance of each [data-enter] once, as it comes on screen (the moves are in globals.css). Only things still
 * below the screen are hidden first, so nothing the visitor can see ever disappears, and without scripts nothing hides.
 */
export function Entrances() {
  useEffect(() => {
    const show = (el: HTMLElement) => {
      watch.unobserve(el);
      delete el.dataset.wait;
      el.dataset.in = "";
    };
    // The large top margin counts everything above the screen as seen, for visitors who jump down the page.
    const watch = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && show(e.target as HTMLElement)),
      { rootMargin: "99999px 0px -12% 0px" },
    );
    // A moment later, when the browser has gone back to where the visitor was after a reload or Back.
    const timer = setTimeout(() => {
      for (const el of document.querySelectorAll<HTMLElement>("[data-enter]")) {
        if (el.getBoundingClientRect().top < innerHeight) continue;
        [...el.children].forEach((child, i) => (child as HTMLElement).style.setProperty("--i", String(i)));
        el.dataset.wait = "";
        watch.observe(el);
      }
    }, 100);
    const focus = (e: FocusEvent) => {
      const el = (e.target as Element).closest<HTMLElement>("[data-wait]");
      if (el) show(el);
    };
    document.addEventListener("focusin", focus);
    return () => {
      clearTimeout(timer);
      watch.disconnect();
      document.removeEventListener("focusin", focus);
    };
  }, []);

  return null;
}
