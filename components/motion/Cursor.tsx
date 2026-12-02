"use client";

import { useEffect, useRef } from "react";

/**
 * Desktop cursor: a small lime dot with a ring that trails it and grows over links, buttons and
 * photos. Buttons lean slightly toward the pointer ("magnetic"). Only for a mouse or trackpad,
 * never on touch screens, and off for visitors who prefer reduced motion.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = dot.current, r = ring.current;
    if (!fine || reduce || !d || !r) return;
    document.documentElement.classList.add("has-cursor");
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, id = 0, shown = false;
    let mag: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; d.style.opacity = "1"; r.style.opacity = "1"; }
      const t = e.target as HTMLElement;
      const hot = t.closest("a, button, summary, input, select, textarea, label, [role=button]");
      const pic = !hot && t.closest("figure, .stack-card, .media, img");
      r.dataset.state = hot ? "link" : pic ? "photo" : "";
      // magnetic buttons
      const m = t.closest<HTMLElement>(".btn-primary, .btn-outline, .btn-outline-light, .btn-light");
      if (mag && mag !== m) { mag.style.transform = ""; mag = null; }
      if (m) {
        const b = m.getBoundingClientRect();
        m.style.transform = `translate(${(x - (b.left + b.width / 2)) * 0.18}px, ${(y - (b.top + b.height / 2)) * 0.28}px)`;
        mag = m;
      }
    };
    const leave = () => { shown = false; d.style.opacity = "0"; r.style.opacity = "0"; };
    const loop = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      d.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(id); window.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); document.documentElement.classList.remove("has-cursor"); };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
