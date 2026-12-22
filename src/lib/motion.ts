/** True when the page keeps still. Set before paint in layout.tsx: the device's wish, unless the visitor chose here. */
export const calm = () => document.documentElement.dataset.motion !== "full";
