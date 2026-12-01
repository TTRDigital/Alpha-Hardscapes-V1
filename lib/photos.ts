import library from "@/content/legacy/photo-library.json";
import checked from "@/content/legacy/photo-tags.json";
import type { Img } from "@/lib/types";

/**
 * Pairs a real job photo with a heading only when the heading names what the photo shows
 * ("Pools" -> a pool, "Retaining Walls" -> a retaining wall). Labels were checked by eye, one
 * photo at a time (content/legacy/photo-tags.json). Headings about anything else (consultation,
 * planning, insurance, craftsmanship, repairs, seasonal work...) get no photo: the design shows
 * the words on their own instead of a photo that does not match. Never repeats a photo on a page.
 */
type LibPhoto = Img & { tags: string[] };
const TAGS = (checked as { photos: Record<string, string[]> }).photos;
const LIB: LibPhoto[] = (library as Img[]).filter((p) => TAGS[p.src]).map((p) => ({ ...p, tags: TAGS[p.src] }));

/** Heading words -> the photo label they ask for. The first match wins, most specific first. */
const RULES: [RegExp, string][] = [
  [/\bchimneys?\b/i, "chimney"],
  [/\bpools?\b|\bspas?\b|coping/i, "pool"],
  [/fire ?pits?|fireplaces?|fire features?/i, "fire"],
  [/outdoor kitchens?/i, "kitchen"],
  [/thin ?stone|veneer/i, "veneer"],
  [/\bsteps?\b|stairs?|staircases?|stoops?|entryways?/i, "steps"],
  [/retaining|\bwalls?\b|wall block|\bblocks?\b|blockwork/i, "wall"],
  [/\bfences?\b|fencing/i, "fence"],
  [/driveways?/i, "driveway"],
  [/walkways?|\bpaths?\b|sidewalks?/i, "walkway"],
  [/patios?|\bpavers?\b|hardscap/i, "patio"],
  [/stamped|concrete/i, "concrete"],
  [/\bbricks?\b|brickwork/i, "brick"],
  [/natural stone|flagstone|bluestone|stone masonry|\bstone\b/i, "stone"],
  [/landscap|planting|plants?\b|gardens?|flower|shrubs?|lawns?/i, "planting"],
  [/lighting/i, "lighting"],
];
/** Headings that are about a service or quality, not a thing you can photograph. */
const ABSTRACT = /repair|maintenance|restor|clean ?-?up|snow|leaf|consult|planning|proposal|approval|walk-?through|follow|insur|licens|warrant|financ|estimate|quote|why|choose|trust|reputation|satisf|communicat|team|experience|craftsman|local|value|invest|efficien|durab|versatil|reliab|timely|process|how we|faq|question|contact|offer|off\b|discount/i;

/** Headings about a quality or a step, not a service or a thing ("Driven by Trust", "Insured"). */
export const isAbstract = (heading: string) => ABSTRACT.test((heading || "").replace(/alpha\s+hardscapes/gi, " ")) || /pride|passion|quality|care|commit/i.test(heading || "");

export const photoTagFor = (raw: string): string | null => {
  // The company name is not a topic ("Get in Touch with Alpha Hardscapes" is about contact, not hardscapes)
  const heading = (raw || "").replace(/alpha\s+hardscapes/gi, " ");
  if (!heading.trim() || ABSTRACT.test(heading)) return null;
  return RULES.find(([re]) => re.test(heading))?.[1] ?? null;
};

/** Every subject a photo can be labelled with. */
export const ALL_LABELS = [...new Set(RULES.map(([, t]) => t))];

/** Whether some text mentions the thing a photo label stands for (e.g. "stone steps" for "steps"). */
export const textMentions = (text: string, label: string): boolean => {
  const t = (text || "").replace(/alpha\s+hardscapes/gi, " ");
  return RULES.some(([re, tag]) => tag === label && re.test(t));
};

/** What a photo was checked to show (empty when it is not one of the labelled job photos). */
export const labelsOf = (src: string): string[] => TAGS[src] || [];

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Returns a matching job photo for a heading, or null when none truly matches. */
export type Picker = (heading: string) => Img | null;

export function createPicker(used: Iterable<string>): Picker {
  const taken = new Set(used);
  return (heading: string) => {
    const tag = photoTagFor(heading);
    if (!tag) return null;
    const pool = LIB.filter((p) => !taken.has(p.src) && p.tags.includes(tag));
    if (!pool.length) return null;
    const wide = pool.filter((p) => (p.width || 1) >= (p.height || 1));
    const from = wide.length ? wide : pool;
    const choice = from[hash(heading) % from.length];
    taken.add(choice.src);
    const { tags: _tags, ...img } = choice;
    void _tags;
    return img;
  };
}
