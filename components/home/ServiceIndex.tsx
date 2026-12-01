"use client";

import { useState } from "react";
import Link from "next/link";

export type ServiceItem = { key: string; title: string; text?: string; body?: React.ReactNode; href?: string };
export type ServiceGroup = { key: string; heading: React.ReactNode; intro?: React.ReactNode; buttons?: React.ReactNode; items: ServiceItem[] };

/**
 * Services as flash cards: the front shows the number and the service name; hovering (or a tap
 * on a phone) turns the card over to its short description. Every word is in the page; the
 * back of a card is only hidden from sight until it is turned.
 */
function FlashCard({ it, n, tone }: { it: ServiceItem; n: number; tone: number }) {
  const [open, setOpen] = useState(false);
  const fronts = ["bg-white text-ink ring-1 ring-line/80", "bg-mist text-ink ring-1 ring-line/60", "bg-basalt text-white"];
  const front = fronts[tone % fronts.length];
  const dark = tone % fronts.length === 2;
  return (
    <li className="flip group/flip" data-open={open || undefined}>
      <div className="flip-inner">
        <div className={`flip-face flex min-h-[230px] flex-col justify-between rounded-[22px] p-7 shadow-[var(--shadow-card)] sm:min-h-[250px] ${front}`}>
          <div className="flex items-start justify-between">
            <span className={`font-display text-[3.2rem] leading-none ${dark ? "text-lime-light" : "text-lime-ink"}`} aria-hidden="true">{String(n).padStart(2, "0")}</span>
            <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={`${open ? "Hide" : "Show"} details: ${it.title}`} className={`flex h-10 w-10 items-center justify-center rounded-full ring-1 transition-transform duration-500 group-hover/flip:rotate-45 ${dark ? "ring-white/30" : "ring-ink/20"}`}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            </button>
          </div>
          <h3 className="font-display text-[clamp(1.55rem,1.3rem+0.9vw,2.1rem)] leading-[1.12]">{it.title}</h3>
        </div>
        <div className="flip-face flip-back flex min-h-[300px] flex-col justify-between rounded-[22px] bg-lime p-7 text-ink shadow-[var(--shadow-card)] sm:min-h-[320px]">
          <div>
            <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.24em] text-ink" aria-hidden="true">{String(n).padStart(2, "0")}</p>
            {it.text && <p className="mt-4 text-[15.5px] leading-[1.75]">{it.text}</p>}
            {it.body && <div className="mt-4 text-[14.5px] leading-[1.7] [&_a]:underline [&_li]:mt-1 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5">{it.body}</div>}
          </div>
          <div className="mt-6 flex items-center justify-between">
            {it.href ? (
              <Link href={it.href} className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white transition-transform hover:translate-x-1" aria-label={it.title}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
            ) : <span />}
            <button type="button" onClick={() => setOpen(false)} aria-label={`Hide details: ${it.title}`} className="flex h-10 w-10 items-center justify-center rounded-full ring-1 ring-ink/25 md:hidden">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

export function ServiceIndex({ groups }: { groups: ServiceGroup[] }) {
  let n = 0;
  return (
    <div className="grid gap-20">
      {groups.map((g, gi) => (
        <div key={g.key}>
          {/* Title and its short text side by side, both from the top: no empty block above the title */}
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5" data-reveal="">{g.heading}</div>
            {(g.intro || g.buttons) && (
              <div className="lg:col-span-6 lg:col-start-7 lg:pt-3" data-reveal="" style={{ "--d": 1 } as React.CSSProperties}>
                {g.intro && <div className="text-[15px] leading-[1.8] text-muted">{g.intro}</div>}
                {g.buttons && <div className={g.intro ? "mt-7" : ""}>{g.buttons}</div>}
              </div>
            )}
          </div>
          <ol className={`mt-10 grid gap-4 sm:grid-cols-2 ${g.items.length % 3 === 0 || g.items.length > 4 ? "lg:grid-cols-3" : g.items.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {g.items.map((it, i) => <FlashCard key={it.key} it={it} n={++n} tone={(i + gi) % 3} />)}
          </ol>
        </div>
      ))}
    </div>
  );
}
