import type { MetadataRoute } from "next";
import { CAPO_GUIDES, CAPO_PATH, capoGuidePath } from "@/lib/capo-guides";
import { CHORD_SLUGS } from "@/lib/chords/pages";
import { SCALE_SLUGS } from "@/lib/music/scale-pages";
import { KEY_SLUGS } from "@/lib/music/keys";
import { NOTES, NOTES_MODIFIED, NOTES_PATH } from "@/lib/notes";
import { SING_GUIDES, SING_PATH, singGuidePath } from "@/lib/sing-and-play";

const BASE = "https://guitarchords.info";

/**
 * Last real content changes from git history, not the build date. Bump a route
 * when its page or dependencies change, and bump the shared date when the root
 * layout changes because every route renders it.
 */
// 2026-11-14: the header gained a Notes link and the footer a Suede block.
// 2026-11-15: the footer block gained the Clutch ranking line.
// 2026-11-29: the header and footer gained the Keys and Easy Songs links.
// 2026-12-02: the shared navigation gained the capo calculator.
// 2026-12-13: the sitewide GEO audit link and social preview metadata changed.
const SHARED_LAYOUT_LAST_MODIFIED = "2026-12-13";

const ROUTE_LAST_MODIFIED = {
  "/": "2026-12-02",
  "/chords": "2026-12-02",
  "/scales": "2026-12-02",
  "/tuner": "2026-10-12",
  "/metronome": "2026-10-12",
  "/keys": "2026-12-02",
  "/easy-songs": "2026-12-02",
  [CAPO_PATH]: "2026-12-02",
  [SING_PATH]: "2026-12-02",
  "/ai-instructions": "2026-12-22",
} as const;

/**
 * The per-chord and per-scale reference pages are generated from the chord
 * and scale data, so they share one date: bump it when that data or the two
 * page templates change.
 */
const REFERENCE_PAGES_LAST_MODIFIED = "2026-10-12";

/**
 * The chord template gained its chord-change section on 2026-10-18, and its
 * easier-versions, keys, songs and FAQ sections (plus 22 new chords) on
 * 2026-11-29.
 */
const CHORD_PAGES_LAST_MODIFIED = "2026-11-29";

/** The per-key pages under /keys, generated from lib/music/keys.ts. */
const KEY_PAGES_LAST_MODIFIED = "2026-12-02";

// 2026-12-22: each capo and sing-and-play lesson links its sibling lessons.
const CAPO_GUIDES_LAST_MODIFIED = "2026-12-22";
const SING_GUIDES_LAST_MODIFIED = "2026-12-22";

type Route = keyof typeof ROUTE_LAST_MODIFIED;

function laterOf(date: string): Date {
  return new Date(
    Math.max(Date.parse(date), Date.parse(SHARED_LAYOUT_LAST_MODIFIED)),
  );
}

function lastModified(route: Route): Date {
  return laterOf(ROUTE_LAST_MODIFIED[route]);
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    // The home page is listed in the form links and browsers use for an
    // origin, with the trailing slash, so the sitemap and the canonical agree.
    { url: `${BASE}/`, lastModified: lastModified("/"), changeFrequency: "monthly", priority: 1.0 },
    { url: `${BASE}/chords`, lastModified: lastModified("/chords"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/scales`, lastModified: lastModified("/scales"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/tuner`, lastModified: lastModified("/tuner"), changeFrequency: "yearly", priority: 0.7 },
    { url: `${BASE}/metronome`, lastModified: lastModified("/metronome"), changeFrequency: "yearly", priority: 0.7 },
    { url: `${BASE}/keys`, lastModified: lastModified("/keys"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/easy-songs`, lastModified: lastModified("/easy-songs"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}${CAPO_PATH}`, lastModified: lastModified(CAPO_PATH), changeFrequency: "monthly", priority: 0.8 },
    ...CAPO_GUIDES.map((guide) => ({
      url: `${BASE}${capoGuidePath(guide.slug)}`,
      lastModified: laterOf(CAPO_GUIDES_LAST_MODIFIED),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    { url: `${BASE}${SING_PATH}`, lastModified: lastModified(SING_PATH), changeFrequency: "monthly", priority: 0.8 },
    ...SING_GUIDES.map((guide) => ({
      url: `${BASE}${singGuidePath(guide.slug)}`,
      lastModified: laterOf(SING_GUIDES_LAST_MODIFIED),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    // The static source and citation guide (public/ai-instructions.html,
    // served at /ai-instructions by the vercel.json rewrite).
    { url: `${BASE}/ai-instructions`, lastModified: new Date(ROUTE_LAST_MODIFIED["/ai-instructions"]), changeFrequency: "yearly", priority: 0.3 },
    // The notes section and its articles (lib/notes.ts).
    { url: `${BASE}${NOTES_PATH}`, lastModified: laterOf(NOTES_MODIFIED), changeFrequency: "monthly", priority: 0.6 },
    ...NOTES.map((note) => ({
      url: `${BASE}${NOTES_PATH}/${note.slug}`,
      lastModified: laterOf(note.dateModified),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
    ...CHORD_SLUGS.map((slug) => ({
      url: `${BASE}/chords/${slug}`,
      lastModified: laterOf(CHORD_PAGES_LAST_MODIFIED),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    ...KEY_SLUGS.map((slug) => ({
      url: `${BASE}/keys/${slug}`,
      lastModified: laterOf(KEY_PAGES_LAST_MODIFIED),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    ...SCALE_SLUGS.map((slug) => ({
      url: `${BASE}/scales/${slug}`,
      lastModified: laterOf(REFERENCE_PAGES_LAST_MODIFIED),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
