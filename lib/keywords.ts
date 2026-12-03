// Per-route <meta name="keywords"> lists for guitarchords.info.
//
// In the Next App Router a child route's `keywords` replaces its parent's, so
// each list here is complete on its own. Terms describe what the page actually
// does. Brand terms are appended by keywordsFor() with a case-insensitive
// dedupe. The guard in test/keywords.test.mjs fails when a page skips this map.

export const BRAND_KEYWORDS: readonly string[] = ["guitarchords.info", "Suede"];

export const ROUTE_KEYWORDS = {
  "/": [
    "guitar chords",
    "guitar chord finder",
    "guitar chord chart",
    "guitar chords for beginners",
    "guitar fingering diagrams",
    "guitar scales",
    "online guitar tuner",
    "free metronome",
    "free guitar tools",
    "guitar reference",
  ],
  "/chords": [
    "guitar chords",
    "guitar chord finder",
    "guitar chord chart",
    "guitar chords for beginners",
    "how to read guitar chords",
    "basic guitar chords chart",
    "open chords guitar",
    "barre chords",
    "power chords",
    "maj7 guitar chord",
    "sus chord guitar",
    "guitar chord library",
    "guitar chord diagrams",
    "guitar fingering diagrams",
  ],
  "/chords/[chord]": [
    "guitar chord",
    "guitar chord fingering",
    "guitar chord diagram",
    "chord notes",
    "chord intervals",
    "chord formula",
    "related chords",
    "chords in a key",
    "standard tuning chord shape",
  ],
  "/scales": [
    "guitar scales chart",
    "guitar modes",
    "pentatonic scale guitar",
    "blues scale guitar",
    "major scale guitar",
    "minor scale guitar",
    "guitar fretboard scale",
    "Ionian Dorian Phrygian guitar",
    "guitar scale trainer",
    "free guitar scales",
  ],
  "/scales/[scale]": [
    "guitar scale",
    "scale notes",
    "scale formula",
    "scale intervals",
    "guitar scale positions",
    "scale in all 12 keys",
    "guitar fretboard scale",
    "related scales",
    "guitar modes",
  ],
  "/keys": [
    "chords in all 12 keys",
    "chord progression generator",
    "songwriting chord chart",
    "songwriting tips",
    "songwriting structure",
    "diatonic chords",
    "roman numeral chord progressions",
    "chords in a key chart",
    "relative minor chart",
    "capo chart",
  ],
  "/keys/[key]": [
    "chords in a key",
    "diatonic chords",
    "chord progressions",
    "roman numeral chords",
    "relative minor",
    "capo chord shapes",
    "songwriting chord chart",
    "how to write a song",
    "songwriting structure",
  ],
  "/easy-songs": [
    "easy guitar songs",
    "easy guitar songs to learn",
    "learn guitar easy songs",
    "easy guitar tabs to learn",
    "guitar tabs easy",
    "three chord songs",
    "four chord songs",
    "songs with G C D",
    "beginner guitar songs",
    "capo songs guitar",
  ],
  "/capo": [
    "guitar capo calculator",
    "capo chord chart",
    "transpose guitar chords",
    "capo fret positions",
    "concert pitch chords",
  ],
  "/capo/[slug]": [
    "guitar capo lessons",
    "capo chord shapes",
    "guitar transposition",
    "capo voicings",
    "reading tab with a capo",
  ],
  "/sing-and-play": [
    "sing and play guitar",
    "guitar and voice lessons",
    "vocal range calculator",
    "transpose a song for a singer",
    "find a comfortable singing key",
  ],
  "/sing-and-play/[slug]": [
    "singing with guitar",
    "starting note for singing",
    "sing through chord changes",
    "offbeat vocal entry",
    "singing harmony over chords",
  ],
  "/tuner": [
    "online guitar tuner",
    "free guitar tuner",
    "chromatic guitar tuner",
    "browser guitar tuner",
    "guitar tuner no download",
    "tune guitar online",
    "guitar pitch detector",
    "YIN pitch detection",
    "web audio guitar tuner",
  ],
  "/metronome": [
    "online metronome",
    "free metronome",
    "tap tempo metronome",
    "BPM metronome",
    "guitar metronome",
    "metronome no download",
    "time signature metronome",
    "practice metronome",
    "web audio metronome",
  ],
  "/notes": [
    "guitar practice notes",
    "guitar practice plan",
    "technical SEO West Palm Beach",
    "web development Palm Beach County",
    "AI search optimization Florida",
    "Jason Colapietro",
  ],
  "/notes/[slug]": [
    "guitar practice",
    "guitar chord reference",
    "West Palm Beach web development",
    "Jupiter FL SEO",
    "generative engine optimization",
    "Jason Colapietro",
  ],
} as const satisfies Record<string, readonly string[]>;

export type KeywordRoute = keyof typeof ROUTE_KEYWORDS;

export function keywordsFor(route: KeywordRoute): string[] {
  const seen = new Set<string>();
  return [...ROUTE_KEYWORDS[route], ...BRAND_KEYWORDS].filter((term) => {
    const key = term.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
