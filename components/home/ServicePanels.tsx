"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Img as ImgT } from "@/lib/types";
import { Img } from "@/components/ui/Img";

export type PanelItem = { key: string; title: string; text?: string; body?: React.ReactNode; href?: string; img?: ImgT | null };
export type PanelGroup = { key: string; heading: React.ReactNode; intro?: React.ReactNode; buttons?: React.ReactNode; items: PanelItem[] };

const pad = (n: number) => String(n).padStart(2, "0");
const PIN = "(min-width: 1024px) and (min-height: 620px)";

/**
 * Services as expanding panels: one panel is open (its photo, name and text), the others are
 * slim columns showing their number and name. On desktop the section pins and the page scroll
 * opens the panels one after another; clicking a panel opens it too. On phones and short
 * windows they are cards that open on a tap. Every word is in the page at all times.
 */
function Group({ g, start }: { g: PanelGroup; start: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const n = g.items.length;

  useEffect(() => {
    const mq = window.matchMedia(PIN);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const update = () => setPinned(mq.matches && !reduce && n > 1);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [n]);

  useEffect(() => {
    const el = wrap.current;
    if (!pinned || !el) return;
    let queued = false;
    const run = () => {
      queued = false;
      const r = el.getBoundingClientRect();
      const p = Math.min(0.9999, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      setActive(Math.floor(p * n));
    };
    const on = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
    run();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [pinned, n]);

  const choose = (i: number) => {
    const el = wrap.current;
    if (!pinned || !el) { setActive(i); return; }
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * ((i + 0.5) / n), behavior: "smooth" });
  };

  return (
    <div ref={wrap} className="relative" style={pinned ? { height: `calc(100vh + ${(n - 1) * 60}vh)` } : undefined}>
      <div className={pinned ? "sticky top-0 flex h-screen flex-col pt-20" : ""}>
        <div className={`container-x flex flex-wrap items-end justify-between gap-x-10 gap-y-6 ${pinned ? "pt-[clamp(16px,4vh,48px)]" : ""}`}>
          <div className="max-w-3xl">
            {g.heading}
            {g.intro && <div className="mt-4 max-w-2xl text-[15.5px] leading-[1.75] text-muted">{g.intro}</div>}
          </div>
          <div className="flex items-center gap-7">
            {g.buttons}
            {n > 1 && (
              <p className="font-display text-[clamp(1.6rem,1.2rem+1vw,2.3rem)] font-semibold leading-none tracking-[-0.03em] text-ink" aria-hidden="true">
                {pad(start + active + 1)}<span className="text-[0.55em] text-subtle"> / {pad(start + n)}</span>
              </p>
            )}
          </div>
        </div>
        <ol className={`container-x mt-8 flex flex-col gap-3 ${pinned ? "min-h-0 flex-1 !flex-row pb-[clamp(20px,5vh,52px)] mt-[clamp(16px,3.5vh,40px)]" : "lg:h-[540px] lg:flex-row"}`}>
          {g.items.map((it, i) => {
            const on = i === active;
            const num = pad(start + i + 1);
            return (
              <li
                key={it.key}
                style={{ flexGrow: on ? 6 : 1 }}
                className={`relative isolate flex min-w-0 flex-col lg:basis-0 justify-end overflow-hidden rounded-[22px] bg-basalt text-white shadow-[var(--shadow-card)] transition-[flex-grow,min-height] duration-[900ms] ease-[cubic-bezier(.2,.7,.2,1)] lg:min-h-0 ${on ? (it.img ? "min-h-[440px]" : "min-h-[260px]") : "min-h-[76px]"}`}
              >
                {it.img ? (
                  <div className={`absolute inset-0 -z-20 transition-opacity duration-700 ${on ? "opacity-100" : "opacity-0 lg:opacity-55"}`}>
                    <Img image={it.img} fill loading="lazy" sizes="(min-width: 1024px) 70vw, 100vw" className={`object-cover transition-transform duration-[1400ms] ${on ? "scale-100" : "scale-110"}`} />
                  </div>
                ) : (
                  <div className="absolute inset-0 -z-20 bg-[radial-gradient(110%_80%_at_100%_0%,rgb(173_206_57/0.22),transparent_60%)]" aria-hidden="true" />
                )}
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-basalt/95 via-basalt/45 to-basalt/5" aria-hidden="true" />

                {/* Desktop, closed: the number and the name set upright */}
                <button
                  type="button"
                  onClick={() => choose(i)}
                  tabIndex={on ? -1 : 0}
                  aria-label={`Open: ${it.title}`}
                  className={`absolute inset-0 z-10 hidden flex-col justify-between p-5 text-left transition-opacity duration-500 lg:flex ${on ? "pointer-events-none opacity-0" : "opacity-100 hover:bg-white/5"}`}
                >
                  <span className="font-display text-[1.6rem] font-semibold leading-none tracking-[-0.03em] text-lime-light">{num}</span>
                  <span className="rotate-180 font-display text-[1.25rem] font-semibold leading-tight tracking-[-0.02em] text-white [writing-mode:vertical-rl]" aria-hidden="true">{it.title}</span>
                </button>

                {/* Open: number, name, text */}
                <div className={`relative p-5 sm:p-7 lg:p-10 lg:transition-opacity lg:duration-500 ${on ? "lg:opacity-100 lg:delay-300" : "lg:pointer-events-none lg:opacity-0"}`}>
                  <span className="mb-4 hidden font-display text-[clamp(2.2rem,1.6rem+2vw,3.6rem)] font-semibold leading-none tracking-[-0.04em] text-lime-light lg:block" aria-hidden="true">{num}</span>
                  <h3 className="font-display text-[clamp(1.25rem,1.05rem+1vw,2.1rem)] font-semibold leading-[1.1] tracking-[-0.025em]">
                    <button type="button" onClick={() => choose(i)} aria-expanded={on} className="flex w-full items-baseline gap-4 text-left lg:pointer-events-none">
                      <span className="text-[0.8em] text-lime-light lg:hidden" aria-hidden="true">{num}</span>
                      {it.title}
                    </button>
                  </h3>
                  <div className={`grid transition-[grid-template-rows] duration-500 lg:grid-rows-[1fr] ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="min-h-0 overflow-hidden">
                      <div className="max-w-xl pt-4 text-[15px] leading-[1.75] text-white/80 [&_a]:text-white [&_a]:underline [&_li]:mt-1 [&_strong]:text-white [&_ul]:list-disc [&_ul]:pl-5">
                        {it.text && <p className="line-clamp-4">{it.text}</p>}
                        {it.body && <div className="line-clamp-5">{it.body}</div>}
                      </div>
                      {it.href && (
                        <Link href={it.href} className="mt-5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-lime text-ink transition-transform hover:translate-x-1" aria-label={it.title}>
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export function ServicePanels({ groups }: { groups: PanelGroup[] }) {
  const starts = groups.map((_, gi) => groups.slice(0, gi).reduce((t, x) => t + x.items.length, 0));
  return (
    <div className="grid gap-20 py-20 sm:py-28">
      {groups.map((g, gi) => <Group key={g.key} g={g} start={starts[gi]} />)}
    </div>
  );
}
