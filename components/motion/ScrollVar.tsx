"use client";

import { useEffect, useRef } from "react";

/**
 * Writes the scroll progress of its parent element (0 to 1) to a CSS variable on that parent,
 * so plain CSS can move, fade or scale things with the scroll.
 *  - "leave":   0 when the parent's top is at the top of the screen, 1 once it has scrolled past
 *  - "through": 0 as the parent enters at the bottom, 1 as it leaves at the top
 *  - "pin":     progress through a tall section whose inside is pinned (sticky)
 * `from`/`to` remap the progress (for example 0.15 to 0.6 to finish earlier).
 * Nothing moves for visitors who prefer reduced motion.
 */
export function ScrollVar({ name, mode = "through", from = 0, to = 1 }: { name: string; mode?: "leave" | "through" | "pin"; from?: number; to?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = (n: number) => Math.min(1, Math.max(0, n));
    let queued = false;
    const run = () => {
      queued = false;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = mode === "leave" ? -r.top / Math.max(1, r.height) : mode === "pin" ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height);
      el.style.setProperty(name, c((c(raw) - from) / (to - from)).toFixed(4));
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
    run();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [name, mode, from, to]);
  return <span ref={ref} hidden aria-hidden="true" />;
}
