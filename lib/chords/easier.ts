// Easier ways to play the harder shapes in the chord library.
//
// Each voicing is a real fret list, low E to high E. A "same" voicing sounds
// only notes of the chord it replaces (root and third included). A
// "substitute" is a different chord that fills the same role, named so the
// page can say what changes. test/keys-songs-easier.test.mjs reads every
// voicing back off the frets and fails when one sounds a wrong note or is not
// lighter than the library shape.

import type { Fret } from "./fingerings";

export interface EasierVoicing {
  label: string;
  frets: Fret[];
  kind: "same" | "substitute";
  /** For a substitute: the chord it actually is, e.g. "Bm7". */
  substitute?: string;
  how: string;
}

/** Lead paragraph for the chords people search for most, shown above the voicings. */
export const EASIER_LEADS: Record<string, string> = {
  Bm: "The full Bm is an A-minor shape barred at the 2nd fret, and the barre is what stops most players. You do not need it to start. Bm is the vi chord in D major, the iii in G major and the ii in A major, so songs built on the open chords ask for it often. Learn the four-string version first, then add the 5th-string root, then the full barre.",
  C: "C major is already an open chord with three fingers: ring on the 5th string at fret 3, middle on the 4th string at fret 2, index on the 2nd string at fret 1. Keep the low E string silent with the tip of the ring finger. If the stretch is hard, the one-finger version keeps the C sound while the hand learns the full shape.",
  F: "The full F barres all six strings at the 1st fret, the hardest place on the neck to press a barre. The four-string F keeps the same chord on the top strings with a two-string index barre, and Fmaj7 lets the index finger off the 1st string entirely.",
  G: "G major is open, but the stretch from the low E to the high E string is wide for a new hand. The lighter versions drop strings without leaving the G chord.",
};

export const EASIER_VOICINGS: Record<string, readonly EasierVoicing[]> = {
  C: [
    { label: "One-finger C", frets: ["x", "x", "x", 0, 1, 0], kind: "same", how: "Index on the 2nd string at fret 1. Strum only the top three strings: G, C, E." },
    { label: "Cmaj7", frets: ["x", 3, 2, 0, 0, 0], kind: "substitute", substitute: "Cmaj7", how: "Lift the index finger off the C shape. The open B adds a major seventh, which sits well in place of C in most pop and folk songs." },
  ],
  G: [
    { label: "One-finger G", frets: ["x", "x", "x", 0, 0, 3], kind: "same", how: "One finger on the 1st string at fret 3. Strum the top three strings: G, B, G." },
    { label: "Two-finger G", frets: [3, "x", 0, 0, 0, 3], kind: "same", how: "Fingers on the 6th and 1st strings at fret 3; let the 6th-string finger lean on the 5th string to mute it." },
  ],
  F: [
    { label: "Four-string F", frets: ["x", "x", 3, 2, 1, 1], kind: "same", how: "Index flat across the 1st and 2nd strings at fret 1, middle on the 3rd string at fret 2, ring on the 4th string at fret 3." },
    { label: "Fmaj7", frets: ["x", "x", 3, 2, 1, 0], kind: "substitute", substitute: "Fmaj7", how: "The four-string F with the 1st string open. The open E adds a major seventh and removes the barre." },
  ],
  Bm: [
    { label: "Four-string Bm", frets: ["x", "x", 4, 4, 3, 2], kind: "same", how: "Index on the 1st string at fret 2, middle on the 2nd at fret 3, ring and pinky on the 3rd and 4th at fret 4. No barre." },
    { label: "Bm without the barre", frets: ["x", 2, 4, 4, 3, "x"], kind: "same", how: "Place the index on the 5th string at fret 2, the ring and little fingers on the 4th and 3rd strings at fret 4, and the middle finger on the 2nd string at fret 3. Strum from the 5th string through the 2nd." },
    { label: "Bm7", frets: ["x", 2, 0, 2, 0, 2], kind: "substitute", substitute: "Bm7", how: "Three fingers at fret 2 on the 5th, 3rd and 1st strings, with the open D and B strings ringing between them. It adds the seventh, A, and works in place of Bm in most songs." },
  ],
  Bm7: [
    { label: "Open Bm7", frets: ["x", 2, 0, 2, 0, 2], kind: "same", how: "Three fingers at fret 2 on the 5th, 3rd and 1st strings, with the 4th and 2nd strings open. No barre." },
  ],
  B: [
    { label: "Four-string B with a short barre", frets: ["x", 2, 4, 4, 4, "x"], kind: "same", how: "Index on the 5th string at fret 2, ring finger flat across the 4th, 3rd and 2nd strings at fret 4. Mute the 1st string." },
    { label: "B7", frets: ["x", 2, 1, 2, 0, 2], kind: "substitute", substitute: "B7", how: "The open B7 shape. It adds the seventh, A, and is the usual V chord in E major and E minor." },
  ],
  "F#m": [
    { label: "Four-string F#m", frets: ["x", "x", 4, 2, 2, 2], kind: "same", how: "Index flat across the top three strings at fret 2, ring on the 4th string at fret 4." },
  ],
  "C#m": [
    { label: "C#m without the barre", frets: ["x", 4, 6, 6, 5, "x"], kind: "same", how: "Index on the 5th string at fret 4, then middle, ring and pinky as an A-minor shape two frets up. Mute the 1st string." },
    { label: "Four-string C#m", frets: ["x", "x", 6, 6, 5, 4], kind: "same", how: "Index on the 1st string at fret 4, middle on the 2nd at fret 5, ring and pinky on the 3rd and 4th at fret 6." },
  ],
  Gm: [
    { label: "Four-string Gm", frets: ["x", "x", 5, 3, 3, 3], kind: "same", how: "Index flat across the top three strings at fret 3, ring on the 4th string at fret 5." },
    { label: "Three-string Gm", frets: ["x", "x", "x", 3, 3, 3], kind: "same", how: "Index flat across the top three strings at fret 3: Bb, D, G." },
  ],
  Bb: [
    { label: "Four-string Bb with a short barre", frets: ["x", 1, 3, 3, 3, "x"], kind: "same", how: "Index on the 5th string at fret 1, ring finger flat across the 4th, 3rd and 2nd strings at fret 3. Mute the 1st string." },
    { label: "Four-string Bb", frets: ["x", "x", 3, 3, 3, 1], kind: "same", how: "Index on the 1st string at fret 1, ring finger flat across the 4th, 3rd and 2nd strings at fret 3." },
  ],
  Eb: [
    { label: "Four-string Eb", frets: ["x", "x", 1, 3, 4, 3], kind: "same", how: "The open D shape moved up one fret: index on the 4th string at fret 1, then middle, pinky and ring at frets 3, 4 and 3." },
  ],
  Ab: [
    { label: "Four-string Ab", frets: ["x", "x", 6, 5, 4, 4], kind: "same", how: "Index flat across the 1st and 2nd strings at fret 4, middle on the 3rd at fret 5, ring on the 4th at fret 6." },
  ],
  Db: [
    { label: "Four-string Db with a short barre", frets: ["x", 4, 6, 6, 6, "x"], kind: "same", how: "Index on the 5th string at fret 4, ring finger flat across the 4th, 3rd and 2nd strings at fret 6. Mute the 1st string." },
  ],
  "F#": [
    { label: "Four-string F#", frets: ["x", "x", 4, 3, 2, 2], kind: "same", how: "Index flat across the 1st and 2nd strings at fret 2, middle on the 3rd at fret 3, ring on the 4th at fret 4." },
  ],
  Cm: [
    { label: "Cm without the barre", frets: ["x", 3, 5, 5, 4, "x"], kind: "same", how: "Index on the 5th string at fret 3, then an A-minor shape two frets up. Mute the 1st string." },
    { label: "Four-string Cm", frets: ["x", "x", 5, 5, 4, 3], kind: "same", how: "Index on the 1st string at fret 3, middle on the 2nd at fret 4, ring and pinky on the 3rd and 4th at fret 5." },
  ],
  Fm: [
    { label: "Four-string Fm", frets: ["x", "x", 3, 1, 1, 1], kind: "same", how: "Index flat across the top three strings at fret 1, ring on the 4th string at fret 3." },
  ],
  Bbm: [
    { label: "Bbm without the barre", frets: ["x", 1, 3, 3, 2, "x"], kind: "same", how: "Index on the 5th string at fret 1, then an A-minor shape two frets up. Mute the 1st string." },
    { label: "Four-string Bbm", frets: ["x", "x", 3, 3, 2, 1], kind: "same", how: "Index on the 1st string at fret 1, middle on the 2nd at fret 2, ring and pinky on the 3rd and 4th at fret 3." },
  ],
  "D#m": [
    { label: "Four-string D#m", frets: ["x", "x", 1, 3, 4, 2], kind: "same", how: "The open Dm shape moved up one fret: index on the 4th string at fret 1, middle on the 1st at fret 2, ring on the 3rd at fret 3, pinky on the 2nd at fret 4." },
  ],
  "G#m": [
    { label: "Four-string G#m", frets: ["x", "x", 6, 4, 4, 4], kind: "same", how: "Index flat across the top three strings at fret 4, ring on the 4th string at fret 6." },
  ],
};

/** Frets as the six-character string the pages print, e.g. "x2443x". */
export function fretString(frets: readonly Fret[]): string {
  return frets.map((f) => (f === "x" ? "x" : f === null ? "0" : String(f))).join("");
}

/** Fretted positions in a shape: more than four means a barre. */
export function frettedCount(frets: readonly Fret[]): number {
  return frets.filter((f) => typeof f === "number" && f > 0).length;
}
