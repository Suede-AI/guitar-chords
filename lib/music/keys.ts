// Data for the chords-by-key pages under /keys and /keys/[key].
//
// Twelve major keys and their twelve relative minors. Each key's diatonic
// chords, common progressions and capo options are computed from the scale
// interval lists and the chord library, so a key page cannot print a chord the
// theory does not produce or link a diagram the library does not have.

import { FINGERINGS } from "../chords/fingerings";
import {
  CHORD_NAMES,
  QUALITIES,
  chordPath,
  formulaPitchClasses,
  parseChordName,
  type ChordQuality,
} from "../chords/pages";
import { SCALES, normalizePitchClass } from "./scales";
import { pitchClassOfName, spellDegree } from "./spelling";
import { spellScale } from "./scale-pages";

export type KeyMode = "major" | "minor";

/** Major tonics in circle-of-fifths order, sharps first, then flats. */
export const MAJOR_TONICS = ["C", "G", "D", "A", "E", "B", "F#", "Db", "Ab", "Eb", "Bb", "F"] as const;

const MAJOR_QUALITIES: readonly ChordQuality[] = ["major", "minor", "minor", "major", "major", "minor", "diminished"];
const MINOR_QUALITIES: readonly ChordQuality[] = ["minor", "diminished", "major", "minor", "minor", "major", "major"];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"] as const;
const DEGREE_NAMES = ["Tonic", "Supertonic", "Mediant", "Subdominant", "Dominant", "Submediant", "Leading tone"] as const;
const MINOR_DEGREE_NAMES = ["Tonic", "Supertonic", "Mediant", "Subdominant", "Dominant", "Submediant", "Subtonic"] as const;

/** Tonic, predominant or dominant: what the chord does in the key. */
export type HarmonicFunction = "tonic" | "predominant" | "dominant";
const MAJOR_FUNCTIONS: readonly HarmonicFunction[] = ["tonic", "predominant", "tonic", "predominant", "dominant", "tonic", "dominant"];
const MINOR_FUNCTIONS: readonly HarmonicFunction[] = ["tonic", "predominant", "tonic", "predominant", "dominant", "predominant", "dominant"];

export interface KeyChord {
  /** 1 to 7. */
  degree: number;
  /** Roman numeral, e.g. "ii" or "vii°". */
  numeral: string;
  degreeName: string;
  fn: HarmonicFunction;
  /** Spelled for this key, e.g. "A#m" in F# major. */
  name: string;
  quality: ChordQuality;
  /** Chord tones spelled for this key. */
  notes: string[];
  /** The chord library entry with the same notes, which may be spelled differently ("Bbm" for "A#m"). */
  libraryName: string | null;
  path: string | null;
}

export interface MusicKey {
  tonic: string;
  mode: KeyMode;
  /** "C major", "F# minor". */
  name: string;
  slug: string;
  path: string;
  tonicPc: number;
  scale: string[];
  /** Sharps or flats in the key signature, e.g. { count: 3, kind: "sharp" }. */
  signature: { count: number; kind: "sharp" | "flat" | "none" };
  chords: KeyChord[];
}

function rootSlug(root: string): string {
  const letter = root[0].toLowerCase();
  const acc = root.slice(1);
  if (acc === "#") return `${letter}-sharp`;
  if (acc === "b") return `${letter}-flat`;
  return letter;
}

export function keySlug(tonic: string, mode: KeyMode): string {
  return `${rootSlug(tonic)}-${mode}`;
}

export function keyPath(tonic: string, mode: KeyMode): string {
  return `/keys/${keySlug(tonic, mode)}`;
}

/** The library chord with the same root pitch class and quality, whatever its spelling. */
export function libraryChordFor(rootPc: number, quality: ChordQuality): string | null {
  return (
    CHORD_NAMES.find((n) => {
      const p = parseChordName(n);
      return p.rootPc === rootPc && p.quality === quality;
    }) ?? null
  );
}

function numeralFor(degreeIndex: number, quality: ChordQuality): string {
  const roman = ROMAN[degreeIndex];
  if (quality === "diminished") return `${roman.toLowerCase()}°`;
  if (quality === "minor") return roman.toLowerCase();
  return roman;
}

function buildKey(tonic: string, mode: KeyMode): MusicKey {
  const scaleId = mode === "major" ? "major" : "minor";
  const scale = spellScale(tonic, scaleId);
  const qualities = mode === "major" ? MAJOR_QUALITIES : MINOR_QUALITIES;
  const names = mode === "major" ? DEGREE_NAMES : MINOR_DEGREE_NAMES;
  const fns = mode === "major" ? MAJOR_FUNCTIONS : MINOR_FUNCTIONS;
  const tonicPc = pitchClassOfName(tonic);

  const chords: KeyChord[] = scale.map((root, i) => {
    const quality = qualities[i];
    const def = QUALITIES[quality];
    const rootPc = pitchClassOfName(root);
    const libraryName = libraryChordFor(rootPc, quality);
    return {
      degree: i + 1,
      numeral: numeralFor(i, quality),
      degreeName: names[i],
      fn: fns[i],
      name: `${root}${def.suffix}`,
      quality,
      notes: def.intervals.map((iv, idx) => spellDegree(root, def.degrees[idx], iv)),
      libraryName,
      path: libraryName ? chordPath(libraryName) : null,
    };
  });

  const sharps = scale.filter((n) => n.includes("#")).length;
  const flats = scale.filter((n) => n.includes("b")).length;
  const signature = sharps
    ? { count: sharps, kind: "sharp" as const }
    : flats
      ? { count: flats, kind: "flat" as const }
      : { count: 0, kind: "none" as const };

  return {
    tonic,
    mode,
    name: `${tonic} ${mode}`,
    slug: keySlug(tonic, mode),
    path: keyPath(tonic, mode),
    tonicPc,
    scale,
    signature,
    chords,
  };
}

/** The relative minor's tonic: the 6th degree of the major scale. */
export function relativeMinorTonic(majorTonic: string): string {
  return spellDegree(majorTonic, 6, 9);
}

export const MAJOR_KEYS: readonly MusicKey[] = MAJOR_TONICS.map((t) => buildKey(t, "major"));
export const MINOR_KEYS: readonly MusicKey[] = MAJOR_TONICS.map((t) => buildKey(relativeMinorTonic(t), "minor"));
export const ALL_KEYS: readonly MusicKey[] = [...MAJOR_KEYS, ...MINOR_KEYS];
export const KEY_SLUGS: readonly string[] = ALL_KEYS.map((k) => k.slug);

export function keyForSlug(slug: string): MusicKey | undefined {
  return ALL_KEYS.find((k) => k.slug === slug);
}

/** The relative minor of a major key, or the relative major of a minor key. */
export function relativeKey(key: MusicKey): MusicKey {
  const index = (key.mode === "major" ? MAJOR_KEYS : MINOR_KEYS).indexOf(key);
  return (key.mode === "major" ? MINOR_KEYS : MAJOR_KEYS)[index];
}

/** Keys a fifth above and a fifth below, the closest neighbours on the circle of fifths. */
export function neighbourKeys(key: MusicKey): { up: MusicKey; down: MusicKey } {
  const list = key.mode === "major" ? MAJOR_KEYS : MINOR_KEYS;
  const i = list.indexOf(key);
  return { up: list[(i + 1) % 12], down: list[(i + 11) % 12] };
}

/** Order sharps and flats appear in a key signature. */
const SHARP_ORDER = "FCGDAEB";
const FLAT_ORDER = "BEADGCF";

/** A key's signature in words: "2 sharps (F#, C#)", "no sharps or flats". */
export function signatureText(key: MusicKey): string {
  const { count, kind } = key.signature;
  if (kind === "none") return "no sharps or flats";
  const order = kind === "sharp" ? SHARP_ORDER : FLAT_ORDER;
  const marks = key.scale
    .filter((n) => n.includes(kind === "sharp" ? "#" : "b"))
    .sort((x, y) => order.indexOf(x[0]) - order.indexOf(y[0]));
  return `${count} ${kind}${count === 1 ? "" : "s"} (${marks.join(", ")})`;
}

// Progressions ----------------------------------------------------------------

export interface ProgressionDef {
  id: string;
  /** Scale degrees, 1 to 7. */
  degrees: readonly number[];
  label: string;
  use: string;
  /** Degree whose chord is played major instead of minor (the harmonic-minor V). */
  majorDominant?: boolean;
}

export const MAJOR_PROGRESSIONS: readonly ProgressionDef[] = [
  { id: "pop", degrees: [1, 5, 6, 4], label: "I–V–vi–IV", use: "The four-chord pop loop. Works for verse and chorus alike." },
  { id: "three-chord", degrees: [1, 4, 5], label: "I–IV–V", use: "Three-chord rock, folk, country and the 12-bar blues." },
  { id: "sad-pop", degrees: [6, 4, 1, 5], label: "vi–IV–I–V", use: "The pop loop started on the minor chord, for a darker verse." },
  { id: "doo-wop", degrees: [1, 6, 4, 5], label: "I–vi–IV–V", use: "The 1950s doo-wop turnaround, still a ballad staple." },
  { id: "two-five-one", degrees: [2, 5, 1], label: "ii–V–I", use: "The strongest cadence home. The backbone of jazz standards." },
  { id: "plagal", degrees: [1, 4, 6, 5], label: "I–IV–vi–V", use: "A lift through IV that builds into the dominant." },
];

export const MINOR_PROGRESSIONS: readonly ProgressionDef[] = [
  { id: "epic", degrees: [1, 6, 3, 7], label: "i–VI–III–VII", use: "The minor-key pop and rock loop." },
  { id: "minor-three", degrees: [1, 4, 5], label: "i–iv–v", use: "Three minor chords: moody, modal and open." },
  { id: "andalusian", degrees: [1, 7, 6, 5], label: "i–VII–VI–V", use: "The Andalusian cadence: a stepwise fall with a major V from harmonic minor.", majorDominant: true },
  { id: "rise", degrees: [1, 6, 7], label: "i–VI–VII", use: "A climb that sets up a return to i. Common in rock choruses." },
  { id: "circle", degrees: [1, 4, 7, 3], label: "i–iv–VII–III", use: "Moves by fourths, the circle-of-fifths pull, into the relative major." },
];

export interface ProgressionChord {
  numeral: string;
  name: string;
  libraryName: string | null;
  path: string | null;
}

export interface KeyProgression {
  def: ProgressionDef;
  chords: ProgressionChord[];
}

function majorDominant(key: MusicKey): ProgressionChord {
  const root = key.scale[4];
  const libraryName = libraryChordFor(pitchClassOfName(root), "major");
  return { numeral: "V", name: root, libraryName, path: libraryName ? chordPath(libraryName) : null };
}

export function progressionsFor(key: MusicKey): KeyProgression[] {
  const defs = key.mode === "major" ? MAJOR_PROGRESSIONS : MINOR_PROGRESSIONS;
  return defs.map((def) => ({
    def,
    chords: def.degrees.map((d) => {
      if (def.majorDominant && d === 5) return majorDominant(key);
      const c = key.chords[d - 1];
      return { numeral: c.numeral, name: c.name, libraryName: c.libraryName, path: c.path };
    }),
  }));
}

/** The major V borrowed from harmonic minor, which minor keys use to pull home. */
export function harmonicMinorDominant(key: MusicKey): ProgressionChord | null {
  return key.mode === "minor" ? majorDominant(key) : null;
}

// Capo options -----------------------------------------------------------------

/** Open-position keys whose chords sit in the first three frets. */
const OPEN_MAJOR_SHAPES = ["C", "G", "D", "A", "E"] as const;
const OPEN_MINOR_SHAPES = ["Am", "Em", "Dm"] as const;
export const MAX_CAPO = 7;

export interface CapoOption {
  /** 0 means play the open shapes with no capo. */
  capo: number;
  /** The key whose shapes you finger, e.g. G major. */
  shapeKey: MusicKey;
  /** Shape chords (fingered) next to the chords that sound. */
  pairs: { numeral: string; shape: string; shapePath: string | null; sounds: string }[];
  /** True when each fingered shape is an open chord (no barre). */
  allOpen: boolean;
}

const CAPO_DEGREES = { major: [1, 4, 5, 6], minor: [1, 4, 6, 7] } as const;

/**
 * Ways to play a key with open shapes and a capo: for each open-position key,
 * the capo fret that raises its shapes to this key, kept when it is 0 to 7.
 */
export function capoOptions(key: MusicKey): CapoOption[] {
  const shapes = key.mode === "major" ? OPEN_MAJOR_SHAPES : OPEN_MINOR_SHAPES.map((s) => s.slice(0, -1));
  const list = key.mode === "major" ? MAJOR_KEYS : MINOR_KEYS;
  const out: CapoOption[] = [];
  for (const tonic of shapes) {
    const shapeKey = list.find((k) => k.tonic === tonic);
    if (!shapeKey) continue;
    const capo = normalizePitchClass(key.tonicPc - shapeKey.tonicPc);
    if (capo > MAX_CAPO) continue;
    const pairs = CAPO_DEGREES[key.mode].map((d) => {
      const shape = shapeKey.chords[d - 1];
      return {
        numeral: shape.numeral,
        shape: shape.libraryName ?? shape.name,
        shapePath: shape.path,
        sounds: key.chords[d - 1].name,
      };
    });
    const allOpen = pairs.some((p) => {
      const f = FINGERINGS[p.shape];
      return !f || f.category === "barre";
    }) === false;
    out.push({ capo, shapeKey, pairs, allOpen });
  }
  return out.sort((a, b) => a.capo - b.capo);
}

// Which keys hold a chord --------------------------------------------------------

export interface ChordInKey {
  key: MusicKey;
  numeral: string;
}

const NUMERAL_SUFFIX: Partial<Record<ChordQuality, string>> = {
  "dominant-seventh": "7",
  "major-seventh": "maj7",
  "minor-seventh": "7",
  sus2: "sus2",
  sus4: "sus4",
  power: "5",
};

/**
 * Each key whose scale contains all of a chord's notes, with the chord's
 * numeral there: C is I in C major, IV in G major, V in F major, III in A
 * minor. Major keys first, in circle-of-fifths order.
 */
export function keysContainingChord(name: string): ChordInKey[] {
  const { rootPc, quality } = parseChordName(name);
  const pcs = formulaPitchClasses(name);
  const out: ChordInKey[] = [];
  for (const key of ALL_KEYS) {
    const scaleId = key.mode === "major" ? "major" : "minor";
    const scalePcs = new Set(SCALES[scaleId].intervals.map((iv) => (key.tonicPc + iv) % 12));
    let fits = true;
    for (const pc of pcs) if (!scalePcs.has(pc)) fits = false;
    if (!fits) continue;
    const degreeIndex = SCALES[scaleId].intervals.indexOf(normalizePitchClass(rootPc - key.tonicPc));
    if (degreeIndex < 0) continue;
    const roman = ROMAN[degreeIndex];
    let numeral: string;
    if (quality === "diminished") numeral = `${roman.toLowerCase()}°`;
    else if (quality === "minor" || quality === "minor-seventh") numeral = `${roman.toLowerCase()}${NUMERAL_SUFFIX[quality] ?? ""}`;
    else numeral = `${roman}${NUMERAL_SUFFIX[quality] ?? ""}`;
    out.push({ key, numeral });
  }
  return out;
}

/**
 * The keys whose diatonic chords cover a chord set, best first: the key whose
 * tonic chord is the set's first chord, then major before minor. Used by the
 * easy-songs page to name the key a song's chords come from.
 */
export function keysCoveringChords(names: readonly string[]): MusicKey[] {
  const fitting = ALL_KEYS.filter((key) =>
    names.reduce((ok, n) => ok && keysContainingChord(n).some((k) => k.key === key), true),
  );
  const first = parseChordName(names[0]);
  return fitting.sort((a, b) => {
    const aHome = a.chords[0].quality === first.quality && a.tonicPc === first.rootPc ? 0 : 1;
    const bHome = b.chords[0].quality === first.quality && b.tonicPc === first.rootPc ? 0 : 1;
    if (aHome !== bHome) return aHome - bHome;
    return (a.mode === "major" ? 0 : 1) - (b.mode === "major" ? 0 : 1);
  });
}

/**
 * The key that holds the most of a chord set, and the chords left outside it.
 * Ties go to the order of keysCoveringChords (home chord first, major first).
 */
export function bestKeyFor(names: readonly string[]): { key: MusicKey; outside: string[] } {
  const covering = keysCoveringChords(names);
  if (covering.length > 0) return { key: covering[0], outside: [] };
  let best: { key: MusicKey; outside: string[] } | null = null;
  for (const key of ALL_KEYS) {
    const outside = names.filter((n) => !keysContainingChord(n).some((k) => k.key === key));
    if (!best || outside.length < best.outside.length) best = { key, outside };
  }
  return best as { key: MusicKey; outside: string[] };
}
