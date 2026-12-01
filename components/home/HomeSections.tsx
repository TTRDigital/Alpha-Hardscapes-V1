import type { Atom, BeforeAfterAtom, BoxAtom, ButtonAtom, GalleryAtom, HeadingAtom, Img as ImgT, ListAtom, ReviewsAtom, Section, SiteSettings } from "@/lib/types";
import { RichText } from "@/components/blocks/RichText";
import { Img } from "@/components/ui/Img";
import { ClampText } from "@/components/ui/ClampText";
import { ScrollVar } from "@/components/motion/ScrollVar";
import { Buttons, GoogleG, Heading, PhoneLink, SmartLink, Video, featureItems, hasLink, isPhoneBox } from "@/components/page/atoms";
import { Sections, Stack, layoutOf, splitSections } from "@/components/page/Sections";
import { PanelList } from "@/components/page/stories";
import type { Picker } from "@/lib/photos";
import { ServiceIndex, type ServiceGroup } from "./ServiceIndex";
import { BAFeature } from "./BAFeature";

/**
 * Moving section designs shared by every page (home first): a scroll-lit statement, a service
 * index with a pinned photo, a sideways process rail, a dark reasons band, drifting photo rows,
 * a large before-and-after, a moving reviews strip, parallax photo bands and stacking cards.
 * Which design a section gets depends on its blocks; designs alternate so a page never repeats
 * the same one twice in a row. All of the live words, headings and links stay on the page.
 */

/** The section's own title (not eyebrows), used to find a matching photo. */
const mainHeading = (atoms: Atom[]) => (atoms.find((a) => a._type === "hdg" && a.level <= 4) as HeadingAtom | undefined)?.text || "";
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
export function plainWords(a: Atom): string[] | null {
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
          {/* The title is the statement; the paragraph stays short on screen (the rest opens with Read more) */}
          {heads.map((h) => <SplitHeading key={h._key} a={h} className="h-xl max-w-2xl text-ink" />)}
          {rts.length > 0 && (
            <ClampText lines={3} className="mt-8 max-w-xl text-[16.5px] leading-[1.8] text-muted">
              {rts.map((r) => r._type === "rt" && <RichText key={r._key} value={r.body} plain className="[&_a]:text-ink [&_a]:underline [&_p+p]:mt-3" />)}
            </ClampText>
          )}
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

/** Extra blocks of a section (text, buttons, call link, lists) in their original order. */
function Extras({ atoms, settings, dark }: { atoms: Atom[]; settings: SiteSettings; dark?: boolean }) {
  if (!atoms.length) return null;
  return <div className="[&_.max-w-\[46rem\]]:max-w-2xl"><Stack atoms={atoms} settings={settings} dark={dark} /></div>;
}
const leadingHeads = (atoms: Atom[]) => { let k = 0; while (k < atoms.length && atoms[k]._type === "hdg") k++; return { heads: atoms.slice(0, k) as HeadingAtom[], after: atoms.slice(k) }; };
const Heads = ({ heads, className, light }: { heads: HeadingAtom[]; className: string; light?: boolean }) => <>{heads.map((h) => (h.level >= 5 ? <Heading key={h._key} a={h} dark={light} className="mb-5" /> : <SplitHeading key={h._key} a={h} className={`${className} [&+h2]:mt-3 [&+h3]:mt-3`} />))}</>;

/* ---------- 2. service index (feature boxes, or a list of bold-titled items) ---------- */
function groupOf(s: Section, settings: SiteSettings): ServiceGroup {
  const { heads, after } = leadingHeads(s.atoms);
  const feat = after.find((a) => featureItems(a));
  const boxes = after.filter((a): a is BoxAtom => a._type === "box" && !isPhoneBox(a));
  const items = feat
    ? (featureItems(feat) || []).map((it) => ({ key: it._key, title: it.title, body: <RichText value={it.body} plain className="[&_p>strong:first-child]:sr-only" /> }))
    : boxes.map((b) => ({ key: b._key, title: b.title || "", text: b.text, href: b.href, body: b.body?.length ? <RichText value={b.body} plain /> : undefined }));
  const k = feat ? after.indexOf(feat) : -1;
  // The section's own photos are not shown here (the cards carry the words); everything else stays
  const pre = (k >= 0 ? after.slice(0, k) : after).filter((a) => a._type !== "box" || isPhoneBox(a)).filter((a) => a._type !== "img" && a._type !== "btn");
  const post = k >= 0 ? after.slice(k + 1).filter((a) => a._type !== "btn") : [];
  const btns = after.filter((a): a is ButtonAtom => a._type === "btn");
  return {
    key: s._key,
    heading: <Heads heads={heads} className="h-lg text-ink" />,
    intro: pre.length ? <ClampText lines={4}><Extras atoms={pre} settings={settings} /></ClampText> : undefined,
    buttons: btns.length || post.length ? <>{post.length > 0 && <div className="mb-8"><Extras atoms={post} settings={settings} /></div>}{btns.length > 0 && <Buttons items={btns} context={hText(heads)} />}</> : undefined,
    items,
  };
}
function Services({ list, settings, tone = "bg-paper" }: { list: Section[]; settings: SiteSettings; tone?: string }) {
  return (
    <section id={list[0].anchor} className={tone}>
      <div className="container-x py-20 sm:py-28"><ServiceIndex groups={list.map((s) => groupOf(s, settings))} /></div>
    </section>
  );
}

/* ---------- 3. process: a rail that moves sideways as the page scrolls ---------- */
function ProcessRail({ s, settings }: { s: Section; settings: SiteSettings }) {
  const { heads } = leadingHeads(s.atoms);
  const steps = s.atoms.filter((a): a is BoxAtom => a._type === "box" && !isPhoneBox(a));
  const rest = s.atoms.filter((a) => !heads.includes(a as HeadingAtom) && !steps.includes(a as BoxAtom) && a._type !== "img");
  return (
    <section id={s.anchor} className="proc relative bg-paper" style={{ "--n": steps.length } as React.CSSProperties}>
      <ScrollVar name="--pp" mode="pin" />
      <div className="proc-sticky">
        <div className="proc-head container-x flex flex-wrap items-end justify-between gap-6 pt-20 sm:pt-28">
          <div className="max-w-2xl"><Rule /><Heads heads={heads} className="h-lg text-ink" /></div>
          <div className="hidden w-48 rail:block" aria-hidden="true">
            <div className="h-px w-full bg-line"><div className="proc-bar h-px bg-ink" /></div>
          </div>
        </div>
        {rest.length > 0 && <div className="container-x mt-6 max-w-3xl text-muted"><Extras atoms={rest} settings={settings} /></div>}
        <ol className="proc-track no-scrollbar mt-10 pb-16">
          {steps.map((b, i) => (
            <li key={b._key} className="proc-card">
              <article className={`proc-art flex h-full min-h-[320px] flex-col rounded-[24px] p-7 shadow-[var(--shadow-card)] sm:p-9 ${i % 2 ? "bg-basalt text-white" : "bg-white text-ink ring-1 ring-line/70"}`}>
                <span className={`proc-num font-display text-[clamp(4rem,3rem+3vw,6.5rem)] leading-[0.9] ${i % 2 ? "text-lime-light" : "text-lime-ink"}`} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <div className="mt-auto pt-8">
                  {b.title && <h3 className="font-display text-[clamp(1.5rem,1.3rem+0.8vw,2rem)] leading-[1.15]">{b.title}</h3>}
                  {b.text && <p className={`mt-4 line-clamp-4 text-[14.5px] leading-[1.75] ${i % 2 ? "text-white/70" : "text-muted"}`}>{b.text}</p>}
                  {!!b.body?.length && <div className={`mt-4 line-clamp-5 text-[14.5px] leading-[1.75] ${i % 2 ? "text-white/70" : "text-muted"}`}><RichText value={b.body} plain /></div>}
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- 4. why choose us: dark, a moving strip of reasons, parallax photo, rows that slide in ---------- */
function WhyDark({ s, pick, settings }: { s: Section; pick: Picker; settings: SiteSettings }) {
  const { heads } = leadingHeads(s.atoms);
  const items = s.atoms.filter((a): a is BoxAtom => a._type === "box" && !isPhoneBox(a));
  const other = s.atoms.filter((a) => !heads.includes(a as HeadingAtom) && !items.includes(a as BoxAtom) && a._type !== "img");
  const photo = (s.atoms.find((a) => a._type === "img") as { image?: ImgT } | undefined)?.image || items.find((b) => b.image)?.image || pick(mainHeading(heads));
  const strip = items.map((b) => (b.title || "").replace(/:$/, "")).filter(Boolean);
  return (
    <section id={s.anchor} className="relative overflow-hidden bg-basalt text-white">
      {strip.length > 1 && (
        <div className="marquee border-b border-white/10 py-7" aria-hidden="true">
          <div className="marquee-track" style={{ "--dur": `${Math.max(30, strip.length * 7)}s` } as React.CSSProperties}>
            {[0, 1].map((c) => (
              <div key={c} className="flex shrink-0 items-center">
                {[...strip, ...(strip.length < 5 ? strip : [])].map((t, i) => <span key={i} className="flex items-center whitespace-nowrap pr-10 font-display text-[clamp(1.8rem,1.2rem+2vw,3.2rem)] text-white/85">{t}<span className="ml-10 h-2.5 w-2.5 rounded-full bg-lime" /></span>)}
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="container-x grid gap-14 py-24 sm:py-32 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Rule light />
            <Heads heads={heads} className="h-lg text-white" light />
            {other.length > 0 && <div className="mt-6"><Extras atoms={other} settings={settings} dark /></div>}
            {photo && (
              <div className="relative mt-10 hidden aspect-[4/5] overflow-hidden rounded-[24px] lg:block">
                <ScrollVar name="--wy" />
                <div className="parallax-img absolute inset-x-0 -top-[10%] h-[120%]"><Img image={photo} fill loading="lazy" sizes="(min-width: 1280px) 480px, 40vw" className="object-cover" /></div>
              </div>
            )}
          </div>
        </div>
        <ol className="lg:col-span-7">
          {items.map((b, i) => (
            <li key={b._key} data-reveal="" style={{ "--d": i % 3 } as React.CSSProperties} className="grid grid-cols-[3.5rem_1fr] gap-x-4 border-t border-white/12 py-9 last:border-b sm:grid-cols-[5rem_1fr]">
              <span className="font-display text-[2.2rem] leading-none text-lime-light" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <div>
                {b.title && <h3 className="font-display text-[clamp(1.4rem,1.2rem+0.8vw,1.9rem)] leading-tight text-white">{b.title}</h3>}
                {b.text && <ClampText lines={3} dark className="mt-3 max-w-xl text-[15px] leading-[1.8] text-white/65"><p>{b.text}</p></ClampText>}
                {!!b.body?.length && <ClampText lines={4} dark className="mt-3 max-w-xl text-[15px] leading-[1.8] text-white/65"><RichText value={b.body} plain className="[&_a]:text-white [&_a]:underline [&_strong]:text-white" /></ClampText>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- 5. project photos: two rows drifting in opposite directions ---------- */
function ProjectRows({ s, g, settings }: { s: Section; g: GalleryAtom; settings: SiteSettings }) {
  const { heads } = leadingHeads(s.atoms);
  const other = s.atoms.filter((a) => !heads.includes(a as HeadingAtom) && a !== g);
  const half = Math.ceil(g.images.length / 2);
  const rows = [g.images.slice(0, half), g.images.slice(half)].filter((r) => r.length);
  return (
    <section id={s.anchor} className="relative overflow-hidden bg-paper py-24 sm:py-36">
      <ScrollVar name="--mx" />
      <div className="container-x mb-14 text-center [&_.max-w-\[46rem\]]:mx-auto"><Rule center /><Heads heads={heads} className="h-xl text-ink" />{other.length > 0 && <div className="mx-auto mt-6 max-w-2xl"><Extras atoms={other} settings={settings} /></div>}</div>
      <div className="grid gap-4">
        {rows.map((row, r) => (
          <div key={r} className={`marquee ${r ? "drift-r" : "drift-l"}`}>
            <div className={`marquee-track ${r ? "reverse" : ""}`} style={{ "--dur": `${Math.max(40, row.length * 16) + r * 10}s` } as React.CSSProperties}>
              {[0, 1].map((c) => (
                <div key={c} className="flex shrink-0" aria-hidden={c === 1 || undefined}>
                  {[...row, ...(row.length < 4 ? row : [])].map((im, i) => (
                    <figure key={i} className="relative mr-4 h-[220px] w-[300px] shrink-0 overflow-hidden rounded-[20px] sm:h-[300px] sm:w-[420px]">
                      <Img image={c || i >= row.length ? { ...im, alt: "" } : im} fill loading="lazy" sizes="420px" className="object-cover transition-transform duration-700 hover:scale-105" />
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
function BeforeAfterBlock({ s, ba, settings }: { s: Section; ba: BeforeAfterAtom; settings: SiteSettings }) {
  const { heads } = leadingHeads(s.atoms);
  const other = s.atoms.filter((a) => !heads.includes(a as HeadingAtom) && a !== ba);
  return (
    <section id={s.anchor} className="bg-white">
      <div className="container-x py-24 sm:py-36">
        <div className="mb-12 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7"><Rule /><Heads heads={heads} className="h-lg text-ink" /></div>
          {other.length > 0 && <div className="lg:col-span-5"><Extras atoms={other} settings={settings} /></div>}
        </div>
        <div data-reveal=""><BAFeature a={ba} /></div>
      </div>
    </section>
  );
}

/* ---------- 7. reviews: a moving strip of Google review cards ---------- */
function ReviewStrip({ s, rv, settings }: { s: Section; rv: ReviewsAtom; settings: SiteSettings }) {
  const { heads } = leadingHeads(s.atoms);
  const btns = s.atoms.filter((a): a is ButtonAtom => a._type === "btn");
  const other = s.atoms.filter((a) => !heads.includes(a as HeadingAtom) && a !== rv && a._type !== "btn");
  return (
    <section id={s.anchor} className="overflow-hidden bg-mist py-24 sm:py-36">
      <div className="container-x mb-14 grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7"><Rule /><div className="flex items-center gap-4"><GoogleG className="h-9 w-9 shrink-0" /><div><Heads heads={heads} className="h-lg text-ink" /></div></div></div>
        <div className="lg:col-span-5">{other.length > 0 && <div className="mb-6"><Extras atoms={other} settings={settings} /></div>}{btns.length > 0 && <Buttons items={btns} context={hText(heads)} />}</div>
      </div>
      <div className="marquee">
        <div className="marquee-track" style={{ "--dur": `${Math.max(30, rv.items.length * 9)}s` } as React.CSSProperties}>
          {[0, 1].map((c) => (
            <div key={c} className="flex shrink-0 items-stretch" aria-hidden={c === 1 || undefined}>
              {[...rv.items, ...(rv.items.length < 5 ? rv.items : [])].map((r, i) => (
                <figure key={`${r._key}-${i}`} className="mr-5 flex w-[320px] shrink-0 flex-col rounded-[20px] bg-white p-7 shadow-[var(--shadow-card)] ring-1 ring-line/70 sm:w-[380px]">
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

/** A list as small chips on a light background (towns, services). */
function ChipList({ a }: { a: ListAtom }) {
  const short = a.items.length > 5;
  return (
    <ul className={short ? "grid grid-cols-2 gap-2 sm:grid-cols-3" : "grid gap-2.5"}>
      {a.items.map((it) => (
        <li key={it._key} className="flex gap-3 rounded-[12px] bg-white px-4 py-3 text-[14px] leading-[1.55] text-ink ring-1 ring-line/70">
          <span className="mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-lime text-ink" aria-hidden="true"><svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M3 8.5l3 3 7-7" /></svg></span>
          <div className="[&_a]:underline [&_a]:underline-offset-4 [&_p]:inline [&_strong]:font-semibold">{it.href && !hasLink(it.body) ? <SmartLink href={it.href}><RichText plain value={it.body} /></SmartLink> : <RichText plain value={it.body} />}</div>
        </li>
      ))}
    </ul>
  );
}

/* ---------- 8. a full-width parallax photo band with a glass panel ---------- */
function PhotoBand({ s, pick }: { s: Section; pick: Picker; topic?: string }) {
  const own = s.atoms.find((a) => a._type === "img");
  const img = own && own._type === "img" ? own.image : pick(mainHeading(s.atoms));
  const { heads, after } = leadingHeads(s.atoms.filter((a) => a !== own));
  const body = after.filter((a) => a._type === "rt" || a._type === "hdg");
  const lists = after.filter((a): a is ListAtom => a._type === "list");
  const btns = after.filter((a): a is ButtonAtom => a._type === "btn");
  const phone = after.find((a) => isPhoneBox(a)) as BoxAtom | undefined;
  if (!img) {
    // No photo that shows this subject: the words on their own, as a clean editorial band
    return (
      <section id={s.anchor} className="bg-mist/70">
        <div className="container-x grid gap-10 py-24 sm:py-32 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5"><Rule /><Heads heads={heads} className="h-lg text-ink" /></div>
          <div className="lg:col-span-7" data-reveal="">
            {body.length > 0 && (
              <ClampText lines={6} className="text-[16px] leading-[1.85] text-muted">
                {body.map((a) => (a._type === "rt" ? <RichText key={a._key} value={a.body} plain className="[&_a]:text-ink [&_a]:underline [&_p+p]:mt-3 [&_strong]:text-ink" /> : a._type === "hdg" ? <Heading key={a._key} a={a} className="mt-5 mb-2 !font-sans !text-[16px] !font-semibold text-ink" /> : null))}
              </ClampText>
            )}
            {lists.map((l) => <div key={l._key} className="mt-8"><ChipList a={l} /></div>)}
            {(btns.length > 0 || phone) && <div className="mt-9 flex flex-wrap items-center gap-6">{btns.length > 0 && <Buttons items={btns} context={hText(heads)} />}{phone && <PhoneLink a={phone} />}</div>}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section id={s.anchor} className="relative isolate flex min-h-[640px] items-center overflow-hidden bg-basalt py-24 text-white sm:min-h-[88vh]">
      <ScrollVar name="--sp" />
      <div className="band-img absolute inset-x-0 -top-[14%] -z-20 h-[128%]"><Img image={img} fill loading="lazy" sizes="100vw" className="object-cover" /></div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-basalt/85 via-basalt/45 to-transparent" aria-hidden="true" />
      <div className="container-x">
        <div data-reveal="" className={`${lists.length ? "max-w-2xl" : "max-w-xl"} rounded-[28px] bg-basalt/50 p-7 ring-1 ring-white/15 backdrop-blur-md sm:p-10`}>
          <Rule light />
          <Heads heads={heads} className="h-lg text-white" light />
          {body.length > 0 && (
            <ClampText lines={7} dark className="mt-6 text-[15.5px] leading-[1.85] text-white/80">
              {body.map((a) => (a._type === "rt" ? <RichText key={a._key} value={a.body} plain className="[&_a]:text-white [&_a]:underline [&_p+p]:mt-3 [&_strong]:text-white" /> : a._type === "hdg" ? <Heading key={a._key} a={a} dark className="mt-5 mb-2 !font-sans !text-[15.5px] !font-semibold text-white" /> : null))}
            </ClampText>
          )}
          {lists.map((l) => <div key={l._key} className="mt-7"><PanelList a={l} /></div>)}
          {(btns.length > 0 || phone) && <div className="mt-8 flex flex-wrap items-center gap-6">{btns.length > 0 && <Buttons items={btns} dark context={hText(heads)} />}{phone && <PhoneLink a={phone} dark />}</div>}
        </div>
      </div>
    </section>
  );
}

/* ---------- 9. a run of short text sections: a grid of photo tiles that rise in ---------- */
const wordCount = (atoms: Atom[]) => (JSON.stringify(atoms).match(/"text":"([^"]*)"/g) || []).join(" ").split(/\s+/).length;
const isShort = (s: Section) => !s.atoms.some((a) => a._type === "list") && wordCount(s.atoms.filter((a) => a._type !== "btn")) <= 34;
function ShortTiles({ run, pick, settings }: { run: Section[]; pick: Picker; topic?: string; settings: SiteSettings }) {
  const cols = run.length % 3 === 0 || run.length >= 5 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2";
  return (
    <div className="bg-paper">
      <div className={`container-x grid gap-4 py-16 sm:py-24 ${cols}`}>
        {run.map((s, i) => {
          const own = s.atoms.find((a) => a._type === "img");
          const img = own && own._type === "img" ? own.image : pick(mainHeading(s.atoms));
          const atoms = s.atoms.filter((a) => a !== own);
          const { heads, after } = leadingHeads(atoms);
          if (!img) {
            const tones = ["bg-basalt text-white", "bg-moss text-white", "bg-white text-ink ring-1 ring-line/80"];
            const light = i % 3 === 2;
            return (
              <section key={s._key} id={s.anchor} data-reveal="" style={{ "--d": i % 3 } as React.CSSProperties} className={`relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[24px] p-7 sm:min-h-[340px] sm:p-8 ${tones[i % 3]}`}>
                <span className={`font-display text-[3.4rem] leading-none ${light ? "text-lime-ink" : "text-lime-light"}`} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <div className="mt-10">
                  <Heads heads={heads} className={`font-display text-[clamp(1.5rem,1.3rem+0.8vw,2rem)] leading-[1.15] ${light ? "text-ink" : "text-white"}`} light={!light} />
                  {after.length > 0 && <div className={`mt-3 text-[15px] leading-[1.7] ${light ? "text-muted" : "text-white/80"}`}><Extras atoms={after} settings={settings} dark={!light} /></div>}
                </div>
              </section>
            );
          }
          return (
            <section key={s._key} id={s.anchor} data-reveal="" style={{ "--d": i % 3 } as React.CSSProperties} className="group relative isolate flex min-h-[360px] flex-col justify-end overflow-hidden rounded-[24px] bg-basalt p-7 text-white sm:min-h-[400px] sm:p-8">
              <Img image={img} fill loading="lazy" sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw" className="-z-20 object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-basalt/95 via-basalt/55 to-basalt/5" aria-hidden="true" />
              <Heads heads={heads} className="font-display text-[clamp(1.5rem,1.3rem+0.8vw,2rem)] leading-[1.15] text-white" light />
              {after.length > 0 && <div className="mt-3 text-[15px] leading-[1.7] text-white/80 [&_.btn-primary]:mt-2"><Extras atoms={after} settings={settings} dark /></div>}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Picks a moving design for each section. Text sections: a lone one is a parallax photo band;
 * a run of them alternates stacking cards (two at a time) with bands. Service boxes and
 * bold-titled lists alternate between the service index and photo cards; “Why” boxes alternate
 * between the dark reasons band and photo tiles. Anything else uses the standard layouts.
 */
export function MotionSections({ sections: input, settings, pick, topic = "" }: { sections: Section[]; settings: SiteSettings; pick: Picker; topic?: string }) {
  const sections = splitSections(input);
  const layouts = sections.map((s, i) => layoutOf(s, i === sections.length - 1));
  const out: React.ReactNode[] = [];
  const std = (list: Section[], key: string) => <Sections key={key} sections={list} settings={settings} pick={pick} topic={topic} endsPage={list.includes(sections[sections.length - 1])} />;
  let boxTurn = 0;
  let whyTurn = 0;
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    const layout = layouts[i];
    const find = <T extends Atom["_type"]>(t: T) => s.atoms.find((a) => a._type === t) as Extract<Atom, { _type: T }> | undefined;
    const only = (allowed: string[]) => s.atoms.every((a) => allowed.includes(a._type));
    if (layout === "split" && find("video") && only(["hdg", "rt", "btn", "video"])) out.push(<IntroReel key={s._key} s={s} />);
    else if (layout === "flash" || layout === "features") {
      const list = [s];
      while (i + 1 < sections.length && (layouts[i + 1] === "flash" || layouts[i + 1] === "features") && layouts[i + 1] === layout) list.push(sections[++i]);
      if (boxTurn++ % 2 === 0) out.push(<Services key={s._key} list={list} settings={settings} />);
      else out.push(std(list, s._key));
    } else if (layout === "stack") out.push(<ProcessRail key={s._key} s={s} settings={settings} />);
    else if (layout === "tiles") out.push(whyTurn++ % 2 === 0 ? <WhyDark key={s._key} s={s} pick={pick} settings={settings} /> : std([s], s._key));
    else if (layout === "carousel" && find("gallery") && (find("gallery")?.images.length || 0) >= 4) out.push(<ProjectRows key={s._key} s={s} g={find("gallery")!} settings={settings} />);
    else if (layout === "ba" && find("ba")) out.push(<BeforeAfterBlock key={s._key} s={s} ba={find("ba")!} settings={settings} />);
    else if (layout === "carousel" && find("reviews")) out.push(<ReviewStrip key={s._key} s={s} rv={find("reviews")!} settings={settings} />);
    else if (layout === "story") {
      const run = [s];
      while (i + 1 < sections.length && layouts[i + 1] === "story") run.push(sections[++i]);
      if (run.length === 1) { out.push(<PhotoBand key={s._key} s={s} pick={pick} topic={topic} />); continue; }
      // Short ones (a heading and a line or two) sit together as photo tiles
      for (let k = 0; k < run.length; ) {
        if (!isShort(run[k])) { k++; continue; }
        let e = k; while (e < run.length && isShort(run[e])) e++;
        if (e - k >= 2) { run.splice(k, e - k, { _key: `tiles-${run[k]._key}`, atoms: [], tiles: run.slice(k, e) } as Section & { tiles: Section[] }); }
        k++;
      }
      // Two stacking cards, then a photo band, and so on
      for (let k = 0, turn = 0; k < run.length; turn++) {
        const t = (run[k] as Section & { tiles?: Section[] }).tiles;
        if (t) { out.push(<ShortTiles key={run[k]._key} run={t} pick={pick} topic={topic} settings={settings} />); k++; turn = -1; continue; }
        if (turn % 2 === 0) {
          const chunk: Section[] = [];
          while (chunk.length < 2 && k < run.length && !(run[k] as Section & { tiles?: Section[] }).tiles) chunk.push(run[k++]);
          out.push(chunk.length === 1 ? <PhotoBand key={chunk[0]._key} s={chunk[0]} pick={pick} topic={topic} /> : std(chunk, chunk[0]._key));
        } else { out.push(<PhotoBand key={run[k]._key} s={run[k]} pick={pick} topic={topic} />); k++; }
      }
    } else out.push(std([s], s._key));
  }
  return <>{out}</>;
}

/** The home page: the same designs with the home topic for picked photos. */
export function HomeSections({ sections, settings, pick }: { sections: Section[]; settings: SiteSettings; pick: Picker }) {
  return <MotionSections sections={sections} settings={settings} pick={pick} topic="hardscaping patio" />;
}
