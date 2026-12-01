"use client";

import { useState } from "react";
import type { BeforeAfterAtom } from "@/lib/types";
import { BeforeAfter } from "@/components/ui/BeforeAfter";
import { Img } from "@/components/ui/Img";

/** One large before-and-after slider (it sweeps once when it comes into view) and a row of thumbnails to switch project. */
export function BAFeature({ a }: { a: BeforeAfterAtom }) {
  const [i, setI] = useState(0);
  const it = a.items[i];
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-10">
      <div className="lg:col-span-9">
        <BeforeAfter key={it._key} before={it.before} after={it.after} caption={it.caption} aspect="aspect-[4/3] sm:aspect-[16/10]" sizes="(min-width: 1280px) 900px, 100vw" sweep />
      </div>
      <ul className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 lg:mx-0 lg:col-span-3 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0" aria-label="Choose a project">
        {a.items.map((x, k) => (
          <li key={x._key} className="shrink-0">
            <button type="button" onClick={() => setI(k)} aria-pressed={k === i} aria-label={x.caption ? `Show: ${x.caption}` : `Show project ${k + 1}`} className={`relative block h-20 w-24 overflow-hidden rounded-[12px] ring-2 transition lg:h-auto lg:w-full lg:aspect-square ${k === i ? "ring-lime" : "opacity-60 ring-transparent hover:opacity-100"}`}>
              <Img image={{ ...x.after, alt: "" }} fill loading="lazy" sizes="120px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
