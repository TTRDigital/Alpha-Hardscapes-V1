import type { Atom, BeforeAfterAtom, BoxAtom, ButtonAtom, GalleryAtom, HeadingAtom, Img as ImgT, ListAtom, ReviewsAtom, Section, SiteSettings } from "@/lib/types";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { ClampText } from "@/components/ui/ClampText";
import { ScrollVar } from "@/components/motion/ScrollVar";
import { Buttons, GoogleG, PhoneLink, Video, isPhoneBox } from "@/components/page/atoms";
import { Sections, layoutOf, splitSections } from "@/components/page/Sections";
import { PanelList } from "@/components/page/stories";
import type { Picker } from "@/lib/photos";
import { ServiceIndex, type ServiceGroup } from "./ServiceIndex";
import { BAFeature } from "./BAFeature";

/**
 * The home page's own sequence: each part of the live page gets a different, moving design
 * (scroll-lit statement, service index, sideways process rail, dark reasons list, drifting photo
 * rows, a large before-and-after, a moving reviews strip and a parallax service-area band).
 * All of the live words, headings and links stay on the page.
 */

const hText = (atoms: Atom[]) => atoms.filter((a): a is HeadingAtom => a._type === "hdg").map((a) => a.text).join(" ");

/** A heading whose words rise into place when it comes into view. */
export function SplitHeading({ a, className = "", onLoad = false }: { a: HeadingAtom; className?: string; onLoad?: boolean }) {
  const level = Math.min(Math.max(a.level || 2, 1), 6);
  const Tag = `h${level}` as "h2";
  let k = 0;
  const parts = a.text.replace(/\n/g, " ").split(/(\s+)/).filter(Boolean);
  return (
    <Tag className={`${onLoad ? "split-load" : "split"} ${className}`} data-split={onLoad ? undefined : ""}>
      {parts.map((w, i) => (/^\s+$/.test(w) ? " " : <span key={i} className="sw"><span style={{ "--i": k++ } as React.CSSProperties}>{w}</span></span>))}
    </Tag>
  );
}

/** Plain words of a text block, if it has no links or styling (so it can be lit word by word). */
function plainWords(a: Atom): string[] | null {
  if (a._type !== "rt") return null;
  const blocks = a.body as { _type: string; markDefs?: unknown[]; children?: { text?: string; marks?: string[] }[] }[];
  if (blocks.length !== 1 || blocks[0]._type !== "block" || (blocks[0].markDefs || []).length) return null;
  if ((blocks[0].children || []).some((c) => (c.marks || []).length)) return null;
  return (blocks[0].children || []).map((c) => c.text || "").join("").split(/\s+/).filter(Boolean);
}

const Rule = ({ light, center }: { light?: boolean; center?: boolean }) => <span className={`mb-7 block h-px w-12 ${light ? "bg-lime-light/70" : "bg-lime-ink/60"} ${center ? "mx-auto" : ""}`} aria-hidden="true" />;

/* ---------- 1. crew reel + scroll-lit statement ---------- */
function IntroReel({ s }: { s: Section }) {
  const video = s.atoms.find((a) => a._type === "video");
  const heads = s.atoms.filter((a): a is HeadingAtom => a._type === "hdg");
  const rts = s.atoms.filter((a) => a._type === "rt");
  const btns = s.atoms.filter((a): a is ButtonAtom => a._type === "btn");
  return (
    <section id={s.anchor} className="relative bg-paper">
      <div className="container-x grid items-center gap-14 py-24 sm:py-36 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-7">
          <Rule />
          {heads.map((h) => <SplitHeading key={h._key} a={h} className="h-md max-w-xl text-ink" />)}
          {rts.map((r) => {
            const w = plainWords(r);
            if (!w) return <RichText key={r._key} value={r._type === "rt" ? r.body : []} className="mt-8" />;
            return (
              <p key={r._key} className="hl relative mt-8 font-display text-[clamp(1.45rem,1.1rem+1.2vw,2.15rem)] leading-[1.38] text-ink" style={{ "--n": w.length } as React.CSSProperties}>
                <ScrollVar name="--wp" from={0.18} to={0.62} />
                {w.map((x, i) => <span key={i} style={{ "--w": i } as React.CSSProperties}>{x}{i < w.length - 1 ? " " : ""}</span>)}
              </p>
            );
          })}
          {btns.length > 0 && <div className="mt-10"><Buttons items={btns} context={hText(heads)} /></div>}
        </div>
        {video && video._type === "video" && (
          <div className="reel-frame relative lg:col-span-5">
            <ScrollVar name="--rv" from={0} to={0.45} />
            <Video url={video.url} className="mx-auto w-full max-w-[460px]" />
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- 2. services index ---------- */
function Services({ list, pick }: { list: Section[]; pick: Picker }) {
  const groups: ServiceGroup[] = list.map((s) => {
    const heads = s.atoms.filter((a): a is HeadingAtom => a._type === "hdg");
    const own = s.atoms.filter((a) => a._type === "img").map((a) => (a._type === "img" ? a.image : null)).filter((x): x is ImgT => !!x);
    let o = 0;
    const boxes = s.atoms.filter((a): a is BoxAtom => a._type === "box" && !isPhoneBox(a));
    const rts = s.atoms.filter((a) => a._type === "rt");
    const btns = s.atoms.filter((a): a is ButtonAtom => a._type === "btn");
    return {
      key: s._key,
      heading: <>{heads.map((h) => <SplitHeading key={h._key} a={h} className={h.level < 5 ? "h-lg text-ink" : "eyebrow mb-4"} />)}</>,
      intro: rts.length ? <>{rts.map((r) => r._type === "rt" && <RichText key={r._key} value={r.body} plain className="[&_a]:text-ink [&_a]:underline [&_p+p]:mt-3" />)}</> : undefined,
      buttons: btns.length ? <Buttons items={btns} context={hText(heads)} /> : undefined,
      items: boxes.map((b) => ({ key: b._key, title: b.title || "", text: b.text, href: b.href, img: b.image || (o < own.length ? own[o++] : pick(`${b.title} ${b.text}`)) })),
    };
  });
  return (
    <section id={list[0].anchor} className="bg-white">
      <div className="container-x py-24 sm:py-36"><ServiceIndex groups={groups} /></div>
    </section>
  );
}

/* ---------- 3. process: a rail that moves sideways as the page scrolls ---------- */
function ProcessRail({ s, pick }: { s: Section; pick: Picker }) {
  const heads = s.atoms.filter((a): a is HeadingAtom => a._type === "hdg");
  const rest = s.atoms.filter((a) => a._type === "rt" || a._type === "btn");
  const steps = s.atoms.filter((a): a is BoxAtom => a._type === "box" && !isPhoneBox(a));
  return (
    <section id={s.anchor} className="proc relative bg-paper" style={{ "--n": steps.length } as React.CSSProperties}>
      <ScrollVar name="--pp" mode="pin" />
      <div className="proc-sticky">
        <div className="container-x flex flex-wrap items-end justify-between gap-6 pt-24 sm:pt-32 rail:pt-28">
          <div className="max-w-2xl"><Rule />{heads.map((h) => <SplitHeading key={h._key} a={h} className="h-lg text-ink" />)}</div>
          <div className="hidden w-48 rail:block" aria-hidden="true">
            <div className="h-px w-full bg-line"><div className="proc-bar h-px bg-ink" /></div>
          </div>
        </div>
        {rest.length > 0 && <div className="container-x mt-6 max-w-2xl text-muted">{rest.map((a) => a._type === "rt" ? <RichText key={a._key} value={a.body} plain /> : null)}</div>}
        <ol className="proc-track no-scrollbar mt-10 pb-16 sm:mt-12">
          {steps.map((b, i) => {
            const img = b.image || pick(`${b.title} ${b.text}`);
            return (
              <li key={b._key} className="proc-card">
                <article className="flex h-full flex-col overflow-hidden rounded-[24px] bg-white shadow-[var(--shadow-card)] ring-1 ring-line/70">
                  <div className="proc-photo relative overflow-hidden bg-mist"><Img image={img} fill loading="lazy" sizes="(min-width: 1024px) 34vw, 82vw" className="object-cover" /></div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <div className="flex items-baseline gap-4">
                      <span className="font-display text-[2.4rem] leading-none text-lime-ink" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                      {b.title && <h3 className="h-sm text-ink">{b.title}</h3>}
                    </div>
                    {b.text && <p className="mt-4 line-clamp-4 text-[14.5px] leading-[1.75] text-muted">{b.text}</p>}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ---------- 4. why choose us: dark, a moving strip of reasons, parallax photo, rows that slide in ---------- */
function WhyDark({ s, pick }: { s: Section; pick: Picker }) {
  const heads = s.atoms.filter((a): a is HeadingAtom => a._type === "hdg");
  const other = s.atoms.filter((a) => a._type === "rt" || a._type === "btn");
  const items = s.atoms.filter((a): a is BoxAtom => a._type === "box" && !isPhoneBox(a));
  const photo = items.find((b) => b.image)?.image || pick(`${hText(heads)} craftsmanship patio`);
  const strip = items.map((b) => (b.title || "").replace(/:$/, ""));
  return (
    <section id={s.anchor} className="relative overflow-hidden bg-basalt text-white">
      <div className="marquee border-b border-white/10 py-7" aria-hidden="true">
        <div className="marquee-track" style={{ "--dur": "48s" } as React.CSSProperties}>
          {[0, 1].map((c) => (
            <div key={c} className="flex shrink-0 items-center">
              {strip.map((t, i) => <span key={i} className="flex items-center whitespace-nowrap pr-10 font-display text-[clamp(1.8rem,1.2rem+2vw,3.2rem)] text-white/85">{t}<span className="ml-10 h-2.5 w-2.5 rounded-full bg-lime" /></span>)}
            </div>
          ))}
        </div>
      </div>
      <div className="container-x grid gap-14 py-24 sm:py-32 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Rule light />
            {heads.map((h) => <SplitHeading key={h._key} a={h} className="h-lg text-white" />)}
            {other.map((a) => a._type === "rt" ? <RichText key={a._key} value={a.body} plain className="mt-6 text-white/70" /> : null)}
            <div className="relative mt-10 hidden aspect-[4/5] overflow-hidden rounded-[24px] lg:block">
              <ScrollVar name="--wy" />
              <div className="parallax-img absolute inset-x-0 -top-[10%] h-[120%]"><Img image={photo} fill loading="lazy" sizes="(min-width: 1280px) 480px, 40vw" className="object-cover" /></div>
            </div>
          </div>
        </div>
        <ol className="lg:col-span-7">
          {items.map((b, i) => (
            <li key={b._key} data-reveal="" style={{ "--d": i % 3 } as React.CSSProperties} className="grid grid-cols-[3.5rem_1fr] gap-x-4 border-t border-white/12 py-9 last:border-b sm:grid-cols-[5rem_1fr]">
              <span className="font-display text-[2.2rem] leading-none text-lime-light" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <div>
                {b.title && <h3 className="font-display text-[clamp(1.4rem,1.2rem+0.8vw,1.9rem)] leading-tight text-white">{b.title}</h3>}
                {b.text && <ClampText lines={3} dark className="mt-3 max-w-xl text-[15px] leading-[1.8] text-white/65"><p>{b.text}</p></ClampText>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- 5. recent projects: two rows of photos drifting in opposite directions ---------- */
function ProjectRows({ s, g }: { s: Section; g: GalleryAtom }) {
  const heads = s.atoms.filter((a): a is HeadingAtom => a._type === "hdg");
  const half = Math.ceil(g.images.length / 2);
  const rows = [g.images.slice(0, half), g.images.slice(half)].filter((r) => r.length);
  return (
    <section id={s.anchor} className="relative overflow-hidden bg-paper py-24 sm:py-36">
      <ScrollVar name="--mx" />
      <div className="container-x mb-14 text-center"><Rule center />{heads.map((h) => <SplitHeading key={h._key} a={h} className="h-xl text-ink" />)}</div>
      <div className="grid gap-4">
        {rows.map((row, r) => (
          <div key={r} className={`marquee ${r ? "drift-r" : "drift-l"}`}>
            <div className={`marquee-track ${r ? "reverse" : ""}`} style={{ "--dur": `${70 + r * 10}s` } as React.CSSProperties}>
              {[0, 1].map((c) => (
                <div key={c} className="flex shrink-0" aria-hidden={c === 1 || undefined}>
                  {row.map((im, i) => (
                    <figure key={i} className="relative mr-4 h-[220px] w-[300px] shrink-0 overflow-hidden rounded-[20px] sm:h-[300px] sm:w-[420px]">
                      <Img image={c ? { ...im, alt: "" } : im} fill loading="lazy" sizes="420px" className="object-cover transition-transform duration-700 hover:scale-105" />
                    </figure>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 6. before & after ---------- */
function BeforeAfterBlock({ s, ba }: { s: Section; ba: BeforeAfterAtom }) {
  const heads = s.atoms.filter((a): a is HeadingAtom => a._type === "hdg");
  return (
    <section id={s.anchor} className="bg-white">
      <div className="container-x py-24 sm:py-36">
        <div className="mb-12"><Rule />{heads.map((h) => <SplitHeading key={h._key} a={h} className="h-lg text-ink" />)}</div>
        <div data-reveal=""><BAFeature a={ba} /></div>
      </div>
    </section>
  );
}

/* ---------- 7. reviews: a moving strip of Google review cards ---------- */
function ReviewStrip({ s, rv }: { s: Section; rv: ReviewsAtom }) {
  const heads = s.atoms.filter((a): a is HeadingAtom => a._type === "hdg");
  const btns = s.atoms.filter((a): a is ButtonAtom => a._type === "btn");
  return (
    <section id={s.anchor} className="overflow-hidden bg-mist py-24 sm:py-36">
      <div className="container-x mb-14 flex flex-wrap items-end justify-between gap-8">
        <div><Rule /><div className="flex items-center gap-4"><GoogleG className="h-9 w-9 shrink-0" />{heads.map((h) => <SplitHeading key={h._key} a={h} className="h-lg text-ink" />)}</div></div>
        {btns.length > 0 && <Buttons items={btns} context={hText(heads)} />}
      </div>
      <div className="marquee">
        <div className="marquee-track" style={{ "--dur": `${rv.items.length * 9}s` } as React.CSSProperties}>
          {[0, 1].map((c) => (
            <div key={c} className="flex shrink-0 items-stretch" aria-hidden={c === 1 || undefined}>
              {rv.items.map((r) => (
                <figure key={r._key} className="mr-5 flex w-[320px] shrink-0 flex-col rounded-[20px] bg-white p-7 shadow-[var(--shadow-card)] ring-1 ring-line/70 sm:w-[380px]">
                  <div className="flex items-center justify-between gap-4">
                    <figcaption className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-paper font-display text-[1.2rem] text-ink ring-1 ring-line" aria-hidden="true">{(r.name || "G").trim().charAt(0).toUpperCase()}</span>
                      <span>{r.name && <span className="block text-[14.5px] font-semibold leading-tight text-ink">{r.name}</span>}{r.meta && <span className="block text-[12.5px] text-subtle">{r.meta}</span>}</span>
                    </figcaption>
                    <span title="Review on Google"><GoogleG className="h-6 w-6" /><span className="sr-only">Google review</span></span>
                  </div>
                  <blockquote className="mt-5 line-clamp-6 whitespace-pre-line text-[15px] leading-[1.8] text-muted">{r.text}</blockquote>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 8. service area: a full-width parallax photo with a glass panel ---------- */
function AreaBand({ s, pick }: { s: Section; pick: Picker }) {
  const own = s.atoms.find((a) => a._type === "img");
  const img = own && own._type === "img" ? own.image : pick(`${hText(s.atoms)} home front walkway`);
  const heads = s.atoms.filter((a): a is HeadingAtom => a._type === "hdg");
  const rts = s.atoms.filter((a) => a._type === "rt");
  const lists = s.atoms.filter((a): a is ListAtom => a._type === "list");
  const btns = s.atoms.filter((a): a is ButtonAtom => a._type === "btn");
  const phone = s.atoms.find((a) => isPhoneBox(a)) as BoxAtom | undefined;
  return (
    <section id={s.anchor} className="relative isolate flex min-h-[640px] items-center overflow-hidden bg-basalt py-24 text-white sm:min-h-[88vh]">
      <ScrollVar name="--sp" />
      <div className="band-img absolute inset-x-0 -top-[14%] -z-20 h-[128%]"><Img image={img} fill loading="lazy" sizes="100vw" className="object-cover" /></div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-basalt/85 via-basalt/45 to-transparent" aria-hidden="true" />
      <div className="container-x">
        <div data-reveal="" className="max-w-xl rounded-[28px] bg-basalt/50 p-7 ring-1 ring-white/15 backdrop-blur-md sm:p-10">
          <Rule light />
          {heads.map((h) => <SplitHeading key={h._key} a={h} className="h-lg text-white" />)}
          {rts.map((r) => r._type === "rt" && <RichText key={r._key} value={r.body} plain className="mt-6 text-[15.5px] leading-[1.85] text-white/80 [&_a]:text-white [&_a]:underline" />)}
          {lists.map((l) => <div key={l._key} className="mt-7"><PanelList a={l} /></div>)}
          {(btns.length > 0 || phone) && <div className="mt-8 flex flex-wrap items-center gap-6">{btns.length > 0 && <Buttons items={btns} dark context={hText(heads)} />}{phone && <PhoneLink a={phone} dark />}</div>}
        </div>
      </div>
    </section>
  );
}

/** Picks the home design for each part of the page; anything else uses the standard layouts. */
export function HomeSections({ sections: input, settings, pick }: { sections: Section[]; settings: SiteSettings; pick: Picker }) {
  const sections = splitSections(input);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    const layout = layoutOf(s, false);
    const find = <T extends Atom["_type"]>(t: T) => s.atoms.find((a) => a._type === t) as Extract<Atom, { _type: T }> | undefined;
    if (layout === "split" && find("video")) out.push(<IntroReel key={s._key} s={s} />);
    else if (layout === "flash") {
      const list = [s];
      while (i + 1 < sections.length && layoutOf(sections[i + 1], false) === "flash") list.push(sections[++i]);
      out.push(<Services key={s._key} list={list} pick={pick} />);
    } else if (layout === "stack") out.push(<ProcessRail key={s._key} s={s} pick={pick} />);
    else if (layout === "tiles") out.push(<WhyDark key={s._key} s={s} pick={pick} />);
    else if (layout === "carousel" && find("gallery")) out.push(<ProjectRows key={s._key} s={s} g={find("gallery")!} />);
    else if (layout === "ba" && find("ba")) out.push(<BeforeAfterBlock key={s._key} s={s} ba={find("ba")!} />);
    else if (layout === "carousel" && find("reviews")) out.push(<ReviewStrip key={s._key} s={s} rv={find("reviews")!} />);
    else if (layout === "story") out.push(<AreaBand key={s._key} s={s} pick={pick} />);
    else out.push(<Sections key={s._key} sections={[s]} settings={settings} pick={pick} topic="hardscaping patio" />);
  }
  return <>{out}</>;
}
