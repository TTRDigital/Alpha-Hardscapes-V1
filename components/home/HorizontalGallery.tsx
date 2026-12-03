import type { Img as ImgT } from "@/lib/types";
import { Img } from "@/components/ui/Img";
import { ScrollVar } from "@/components/motion/ScrollVar";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Project photos as a pinned strip: on desktop the section holds still while the page scroll moves
 * the photos sideways (with a progress line); on phones it is a swipe row. Pure CSS driven by
 * the scroll position; all photos are in the page.
 */
export function HorizontalGallery({ images, head }: { images: ImgT[]; head: React.ReactNode }) {
  const n = images.length;
  return (
    <section className="hgal theme-dark relative bg-coal" style={{ "--n": n } as React.CSSProperties}>
      <ScrollVar name="--gp" mode="pin" />
      <div className="hgal-sticky">
        <div className="container-x flex flex-wrap items-end justify-between gap-6 pt-24 sm:pt-28">
          <div className="max-w-3xl">{head}</div>
          <div className="hidden w-56 items-center gap-4 lg:flex" aria-hidden="true">
            <span className="font-display text-[13px] font-semibold tracking-[0.08em] text-subtle">01</span>
            <div className="h-px flex-1 bg-line"><div className="hgal-bar h-px bg-lime" /></div>
            <span className="font-display text-[13px] font-semibold tracking-[0.08em] text-subtle">{pad(n)}</span>
          </div>
        </div>
        <ul className="hgal-track no-scrollbar mt-10 pb-14">
          {images.map((im, i) => (
            <li key={`${im.src}-${i}`} className="hgal-item group relative overflow-hidden rounded-[24px] bg-surface">
              <Img image={im} fill loading={i < 3 ? "eager" : "lazy"} fetchPriority="low" sizes="(min-width: 1024px) 60vw, 84vw" className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]" />
              <span className="absolute left-5 top-5 rounded-full bg-coal/70 px-3 py-1.5 font-display text-[12px] font-semibold tracking-[0.08em] text-bone backdrop-blur" aria-hidden="true">{pad(i + 1)} / {pad(n)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
