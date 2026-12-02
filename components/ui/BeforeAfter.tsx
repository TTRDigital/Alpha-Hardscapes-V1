"use client";

import { useEffect, useRef, useState } from "react";
import type { Img as ImgT } from "@/lib/types";
import { Img } from "./Img";

/** Before-and-after slider: drag (or use the arrow keys) to compare the same spot before and after the work. */
export function BeforeAfter({ before, after, caption, sizes = "(min-width: 1024px) 600px, 86vw", aspect = "aspect-[4/3]", sweep = false }: { before: ImgT; after: ImgT; caption?: string; sizes?: string; aspect?: string; sweep?: boolean }) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  // Optional hint: the divider sweeps once across the photo when it first comes into view
  useEffect(() => {
    const el = box.current;
    if (!sweep || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / 2600);
        setPos(50 - 32 * Math.sin(k * Math.PI * 2) * (1 - k * 0.15));
        if (k < 1) id = requestAnimationFrame(step); else setPos(50);
      };
      id = requestAnimationFrame(step);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(id); };
  }, [sweep, before.src]);
  return (
    <figure>
      <div ref={box} className={`media relative select-none ${aspect}`}>
        <Img image={after} fill loading="lazy" sizes={sizes} className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Img image={before} fill loading="lazy" sizes={sizes} className="object-cover" />
        </div>
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-basalt/80 px-3 py-1.5 font-sans text-[11.5px] font-semibold uppercase tracking-[0.16em] text-white">Before</span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-lime px-3 py-1.5 font-sans text-[11.5px] font-semibold uppercase tracking-[0.16em] text-coal">After</span>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-surface shadow-[0_0_12px_rgb(0_0_0/0.4)]" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-ink shadow-lg">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg>
          </span>
        </div>
        <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label={caption ? `Compare before and after: ${caption}` : "Compare before and after"} className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
      </div>
      {caption && <figcaption className="mt-3 text-[14px] leading-snug text-muted">{caption}</figcaption>}
    </figure>
  );
}
