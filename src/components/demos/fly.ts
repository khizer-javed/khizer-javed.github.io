/** Moves an element from where something was (`from`) to its own place. Does nothing for visitors who asked for less motion. */
export function fly(el: Element, from: DOMRect, delay = 0) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const to = el.getBoundingClientRect();
  el.animate(
    [
      { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`, opacity: 0 },
      { opacity: 1, offset: 0.2 },
      { transform: "none", opacity: 1 },
    ],
    { duration: 480, delay, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" },
  );
}
