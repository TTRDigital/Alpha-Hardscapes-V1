import library from "@/content/legacy/photo-library.json";
import type { Img } from "@/lib/types";

/**
 * Pairs a fitting real job photo with a card or text section that has none (so no section is text
 * alone). Picks by topic words in the text (patio, wall, steps, pool...), never repeats a photo on
 * the same page, and always returns the same photo for the same page content.
 */
type LibPhoto = Img & { tags: string[] };
const LIB = library as LibPhoto[];

const RULES: [RegExp, string[]][] = [
  [/\bpools?\b|\bspa\b/i, ["pool"]],
  [/chimney/i, ["wall", "steps"]], // no chimney photos besides the page's own: brick and stone masonry instead
  [/fire|fireplace|\bpit\b/i, ["fire"]],
  [/kitchen/i, ["kitchen", "patio"]],
  [/\bdecks?\b/i, ["deck", "patio"]],
  [/\bsteps?\b|stair/i, ["steps"]],
  [/retaining|\bwalls?\b|block|masonry|veneer|thinstone|brick|stone/i, ["wall", "steps"]],
  [/walkway|\bpaths?\b|entrance|curb appeal|driveway/i, ["walkway"]],
  [/patio|paver|hardscap|concrete|outdoor|backyard|entertain|design/i, ["patio"]],
  [/landscap|plant|garden|lawn|mulch|seasonal|clean|leaf|snow|shrub|tree|soil|prun|weed/i, ["planting"]],
  [/fence/i, ["fence"]],
];
const tagsFor = (text: string) => RULES.find(([re]) => re.test(text))?.[1];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export type Picker = (text: string) => Img;

export function createPicker(used: Iterable<string>, pageTopic = ""): Picker {
  const taken = new Set(used);
  return (text: string) => {
    const wanted = tagsFor(text) || tagsFor(pageTopic) || ["patio"];
    // Most specific topic first (a deck photo for decks), then any of the related topics
    let pool = LIB.filter((p) => !taken.has(p.src) && p.tags.includes(wanted[0]));
    if (!pool.length) pool = LIB.filter((p) => !taken.has(p.src) && p.tags.some((t) => wanted.includes(t)));
    if (!pool.length) pool = LIB.filter((p) => !taken.has(p.src) && p.tags.includes("patio"));
    if (!pool.length) pool = LIB.filter((p) => !taken.has(p.src));
    if (!pool.length) pool = LIB;
    // Prefer landscape photos for wide frames
    const wide = pool.filter((p) => (p.width || 1) >= (p.height || 1));
    const choice = (wide.length >= 3 ? wide : pool)[hash(text + pageTopic) % (wide.length >= 3 ? wide : pool).length];
    taken.add(choice.src);
    const { tags: _tags, ...img } = choice;
    void _tags;
    return img;
  };
}
