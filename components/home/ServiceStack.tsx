import Link from "next/link";
import type { Img as ImgT } from "@/lib/types";
import { Img } from "@/components/ui/Img";

export type StackItem = { key: string; title: string; text?: string; body?: React.ReactNode; href?: string; img?: ImgT | null };
export type StackGroup = { key: string; heading: React.ReactNode; intro?: React.ReactNode; buttons?: React.ReactNode; items: StackItem[] };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Services as flash cards that pile up as the page scrolls: each card sticks a little lower than
 * the one before, so the next card slides up over it. A card is a job photo with its number,
 * name, and its text in a frosted panel. Card height is set so the whole pile always fits the
 * window. Pure CSS (no script); every word is in the page.
 */
export function ServiceStack({ groups }: { groups: StackGroup[] }) {
  const total = groups.reduce((t, g) => t + g.items.length, 0);
  let n = 0;
  return (
    <div className="grid gap-24 py-24 sm:py-32">
      {groups.map((g) => (
        <div key={g.key} className="container-x">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-6" data-reveal="">{g.heading}</div>
            {(g.intro || g.buttons) && (
              <div className="lg:col-span-6" data-reveal="" style={{ "--d": 1 } as React.CSSProperties}>
                {g.intro && <div className="text-[15.5px] leading-[1.75] text-muted">{g.intro}</div>}
                {g.buttons && <div className={g.intro ? "mt-6" : ""}>{g.buttons}</div>}
              </div>
            )}
          </div>
          <ol className="stack mt-12" style={{ "--n": g.items.length } as React.CSSProperties}>
            {g.items.map((it, i) => {
              const num = ++n;
              return (
                <li key={it.key} className="stack-item" style={{ "--i": i } as React.CSSProperties}>
                  <article className="stack-card relative isolate flex flex-col justify-end overflow-hidden rounded-[26px] bg-basalt text-white shadow-[0_-20px_50px_-30px_rgb(10_30_22/0.55),0_30px_60px_-34px_rgb(10_30_22/0.6)] ring-1 ring-white/10">
                    {it.img ? (
                      <Img image={it.img} fill loading="lazy" sizes="(min-width: 1280px) 1200px, 100vw" className="-z-20 object-cover" />
                    ) : (
                      <div className="absolute inset-0 -z-20 bg-[radial-gradient(110%_90%_at_100%_0%,rgb(173_206_57/0.22),transparent_60%),linear-gradient(160deg,#1b4b38,#123827)]" aria-hidden="true" />
                    )}
                    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0e281d]/95 via-[#0e281d]/45 to-[#0e281d]/10 lg:bg-gradient-to-r lg:from-[#0e281d]/90 lg:via-[#0e281d]/50 lg:to-[#0e281d]/25" aria-hidden="true" />
                    <div className="grid gap-5 p-5 sm:p-8 lg:grid-cols-12 lg:items-end lg:gap-10 lg:p-12">
                      <div className="lg:col-span-6">
                        <p className="flex items-center gap-3 font-display text-[12px] font-semibold tracking-[0.18em] text-lime-light" aria-hidden="true">
                          <span className="h-px w-6 bg-lime-light/70" />{pad(num)} / {pad(total)}
                        </p>
                        <h3 className="mt-4 font-display text-[clamp(1.5rem,1.15rem+1.6vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.03em]">{it.title}</h3>
                      </div>
                      {(it.text || it.body || it.href) && (
                        <div className="lg:col-span-5 lg:col-start-8">
                          <div className="rounded-[18px] bg-[#0e281d]/55 p-5 ring-1 ring-white/15 backdrop-blur-md sm:p-6">
                            <div className="line-clamp-4 text-[14.5px] leading-[1.7] text-white/85 [&_a]:text-white [&_a]:underline [&_li]:mt-0.5 [&_strong]:text-white [&_ul]:list-disc [&_ul]:pl-5">
                              {it.text && <p>{it.text}</p>}
                              {it.body}
                            </div>
                            {it.href && (
                              <Link href={it.href} className="mt-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-lime text-ink transition-transform hover:translate-x-1" aria-label={it.title}>
                                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                              </Link>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}
