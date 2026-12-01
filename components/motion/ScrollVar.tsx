"use client";

import { useEffect, useRef } from "react";

/**
 * Writes the scroll progress of its parent element (0 to 1) to a CSS variable on that parent,
 * so plain CSS can move, fade or scale things with the scroll.
 *  - "leave":   0 when the parent's top is at the top of the screen, 1 once it has scrolled past
 *  - "through": 0 as the parent enters at the bottom, 1 as it leaves at the top
 *  - "pin":     progress through a tall section whose inside is pinned (sticky)
 * `from`/`to` remap the progress (for example 0.15 to 0.6 to finish earlier).
 * All instances share one scroll listener and measure everything before writing anything,
 * so the page never lays out more than once per frame. Nothing moves with reduced motion.
 */
type Entry = { el: HTMLElement; name: string; mode: "leave" | "through" | "pin"; from: number; to: number; last?: string };
const entries = new Set<Entry>();
let queued = false;
let listening = false;

function frame() {
  queued = false;
  const vh = window.innerHeight;
  const c = (n: number) => Math.min(1, Math.max(0, n));
  const list = [...entries];
  const rects = list.map((e) => e.el.getBoundingClientRect()); // read everything first
  list.forEach((e, i) => {
    const r = rects[i];
    // Skip work for parts of the page far from the screen
    if (r.bottom < -vh || r.top > vh * 2) return;
    const raw = e.mode === "leave" ? -r.top / Math.max(1, r.height) : e.mode === "pin" ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height);
    const v = c((c(raw) - e.from) / (e.to - e.from)).toFixed(3);
    if (v !== e.last) { e.last = v; e.el.style.setProperty(e.name, v); }
  });
}
const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };

export function ScrollVar({ name, mode = "through", from = 0, to = 1 }: { name: string; mode?: "leave" | "through" | "pin"; from?: number; to?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const entry: Entry = { el, name, mode, from, to };
    entries.add(entry);
    if (!listening) {
      listening = true;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
    }
    schedule();
    return () => { entries.delete(entry); };
  }, [name, mode, from, to]);
  return <span ref={ref} hidden aria-hidden="true" />;
}
