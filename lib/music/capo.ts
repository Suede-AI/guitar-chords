import { pitchClassToNoteName, type AccidentalPreference } from "./scales";
import { pitchClassOfName } from "./spelling";

export type CapoDirection = "shapes-to-sounding" | "sounding-to-shapes";

type ChartResult = { chart: string; error?: undefined } | { error: string; chart?: undefined };

// The root and optional bass move together. Keep the suffix verbatim, including
// the slash in a 6/9 chord, which denotes an extension rather than a bass note.
const CHORD = /^([A-Ga-g][#b♯♭]?)(.*?)(?:\/([A-Ga-g][#b♯♭]?))?$/u;
const QUALITY = /^(?:mMaj|mM|maj|min|dim|aug|m|M|Δ|ø|°|\+|-)?(?:6\/9|13|11|9|7|6|5)?(?:sus[24]?|add(?:2|4|9|11|13))?(?:(?:[#b♯♭](?:5|9|11|13))|(?:\([#b♯♭](?:5|9|11|13)\)))*$/u;

function moveNote(note: string, semitones: number, spelling: AccidentalPreference): string {
  const normalized = note[0].toUpperCase() + note.slice(1).replace("♯", "#").replace("♭", "b");
  return pitchClassToNoteName(pitchClassOfName(normalized) + semitones, spelling);
}

export function transposeCapoChart(
  source: string,
  fret: number,
  direction: CapoDirection,
  spelling: AccidentalPreference,
): ChartResult {
  if (!Number.isInteger(fret) || fret < 0 || fret > 12) {
    return { error: "Choose a capo fret from 0 to 12." };
  }

  const semitones = direction === "shapes-to-sounding" ? fret : -fret;
  // Captured separators stay at odd indices. A dash before a number is part
  // of a minor chord symbol (C-7); a dash between chord names separates them.
  const parts = source.split(/(\s+|[|,:\u2013\u2014]+|-(?=[A-Ga-g]|\s|$))/u);
  let hasChord = false;
  for (let index = 0; index < parts.length; index += 2) {
    const token = parts[index];
    if (!token) continue;
    const match = CHORD.exec(token);
    if (!match || !QUALITY.test(match[2])) {
      return { error: `Unrecognized chord “${token}”. Enter a chord symbol such as Bb, Am7 or D/F#.` };
    }
    const [, root, quality, bass] = match;
    const movedBass = bass ? `/${moveNote(bass, semitones, spelling)}` : "";
    parts[index] = moveNote(root, semitones, spelling) + quality + movedBass;
    hasChord = true;
  }

  return hasChord ? { chart: parts.join("") } : { error: "Enter a chord or progression to transpose." };
}
