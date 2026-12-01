"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/**
 * Site-wide motion: smooth scrolling (Lenis) and fade-up reveals for every element marked
 * `data-reveal` (or the older `.reveal` class) as it enters the screen. Nothing moves for
 * visitors who ask their device to reduce motion.
 */
export function MotionRoot() {
  const path = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, anchors: { offset: -96 } });
    let id = 0;
    const raf = (t: number) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    document.documentElement.classList.add("smooth");
    return () => { cancelAnimationFrame(id); lenis.destroy(); document.documentElement.classList.remove("smooth"); };
  }, []);

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in]), .reveal:not([data-in]), [data-split]:not([data-in])")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window);
    // Whatever is already on screen stays as it is; only what comes into view later animates in
    const vh = window.innerHeight;
    els.forEach((e) => { if (still || e.getBoundingClientRect().top < vh * 0.92) e.setAttribute("data-in", ""); });
    document.documentElement.classList.add("motion");
    if (still) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.setAttribute("data-in", ""); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    els.forEach((e) => { if (!e.hasAttribute("data-in")) io.observe(e); });
    return () => io.disconnect();
  }, [path]);

  return null;
}
