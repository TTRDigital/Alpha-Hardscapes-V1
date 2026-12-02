"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Shows the first few lines with a "Read more" button when the text is longer. All of the text stays on the page. */
export function ClampText({ children, lines = 4, className = "", dark = false }: { children: React.ReactNode; lines?: number; className?: string; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el) setLong(el.scrollHeight > el.clientHeight + 2);
  }, []);
  return (
    <div className={className} data-open={open ? "true" : undefined}>
      <div ref={ref} style={open ? undefined : { display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{children}</div>
      {(long || open) && (
        <button type="button" onClick={() => setOpen((o) => !o)} className={`mt-1 inline-flex min-h-[40px] items-center font-sans text-[12px] font-semibold uppercase tracking-[0.16em] underline underline-offset-4 ${dark ? "text-lime-light" : "text-lime-ink"}`} aria-expanded={open}>
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
