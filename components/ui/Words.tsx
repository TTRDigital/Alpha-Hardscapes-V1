import { Fragment } from "react";

/**
 * A heading's words, each in its own span so they can rise into place. The last word of a main
 * heading is set in the italic serif (the same word, only the type changes), as on the reference
 * sites. Only plain words qualify: "Process", "Connecticut", "Projects", not "(FAQs)" or "CT".
 */
export function accentIndex(words: string[], level: number): number {
  if (level > 2 || words.length < 3) return -1;
  const last = words[words.length - 1];
  return /^[A-Za-z][a-z'’-]{3,}[?!.:]?$/.test(last) ? words.length - 1 : -1;
}

export function Words({ text, level, accent = true }: { text: string; level: number; accent?: boolean }) {
  const words = text.replace(/\n/g, " ").split(/\s+/).filter(Boolean);
  const at = accent ? accentIndex(words, level) : -1;
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="sw"><span className={i === at ? "accent" : undefined} style={{ "--i": i } as React.CSSProperties}>{w}</span></span>
        </Fragment>
      ))}
    </>
  );
}
