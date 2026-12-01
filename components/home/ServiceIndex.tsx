"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Img as ImgT } from "@/lib/types";
import { Img } from "@/components/ui/Img";

export type ServiceItem = { key: string; title: string; text?: string; body?: React.ReactNode; href?: string; img: ImgT };
export type ServiceGroup = { key: string; heading: React.ReactNode; intro?: React.ReactNode; buttons?: React.ReactNode; items: ServiceItem[] };

/**
 * Services as an index: large service names; the one in the middle of the screen (or under the
 * pointer) is highlighted, shows its short text, and its photo fills the pinned frame beside the
 * list. Every name and text is in the page; only the highlighting changes.
 */
export function ServiceIndex({ groups }: { groups: ServiceGroup[] }) {
  const all = groups.flatMap((g) => g.items);
  const [active, setActive] = useState<string>(all[0]?.key || "");
  const rows = useRef<Map<string, HTMLElement>>(new Map());

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.key || ""); }),
      { rootMargin: "-46% 0px -46% 0px" },
    );
    rows.current.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  let n = 0;
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-mist shadow-[0_30px_60px_-30px_rgb(28_31_26/0.55)]">
            {all.map((it) => (
              <div key={it.key} className={`absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(.2,.7,.2,1)] ${it.key === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`} aria-hidden={it.key !== active}>
                <Img image={it.img} fill loading="lazy" sizes="(min-width: 1280px) 500px, 40vw" className="object-cover" />
              </div>
            ))}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-basalt/70 to-transparent p-7 pt-24">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-white/80" aria-hidden="true">{all.find((x) => x.key === active)?.title}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="lg:col-span-7">
        {groups.map((g, gi) => (
          <div key={g.key} className={gi ? "mt-24" : ""}>
            <div data-reveal="">{g.heading}</div>
            {g.intro && <div data-reveal="" style={{ "--d": 1 } as React.CSSProperties} className="mt-5 max-w-xl text-[15.5px] leading-[1.85] text-muted">{g.intro}</div>}
            <ol className="mt-10 border-b border-line">
              {g.items.map((it) => {
                const on = it.key === active;
                const idx = String(++n).padStart(2, "0");
                const title = <span className={`font-display text-[clamp(1.6rem,1.2rem+1.6vw,2.6rem)] leading-[1.1] transition-colors duration-500 ${on ? "text-ink" : "text-[#8a8880]"}`}>{it.title}</span>;
                return (
                  <li key={it.key} data-key={it.key} ref={(el) => { if (el) rows.current.set(it.key, el); }} onMouseEnter={() => setActive(it.key)} onFocus={() => setActive(it.key)} className="border-t border-line">
                    <div className="grid grid-cols-[3rem_1fr] gap-x-4 py-6 sm:grid-cols-[4rem_1fr]">
                      <span className={`pt-2 font-sans text-[11px] font-semibold tracking-[0.2em] transition-colors ${on ? "text-lime-ink" : "text-subtle"}`} aria-hidden="true">{idx}</span>
                      <div>
                        <h3 className="m-0">{it.href ? <Link href={it.href} className="group inline-flex items-center gap-3">{title}<span className={`transition-transform duration-500 ${on ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`} aria-hidden="true">→</span></Link> : title}</h3>
                        <div className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                          <div className="overflow-hidden">
                            <div className="relative mt-5 aspect-[16/10] overflow-hidden rounded-[18px] lg:hidden"><Img image={it.img} fill loading="lazy" sizes="90vw" className="object-cover" /></div>
                            {it.text && <p className="mt-4 max-w-lg pb-1 text-[15px] leading-[1.8] text-muted">{it.text}</p>}
                            {it.body && <div className="mt-4 max-w-lg pb-1 text-[15px] leading-[1.8] text-muted [&_a]:text-ink [&_a]:underline [&_li]:mt-1 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:pl-5">{it.body}</div>}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
            {g.buttons && <div className="mt-9">{g.buttons}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
