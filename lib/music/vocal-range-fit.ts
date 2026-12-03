import { pitchClassToNoteName } from "./scales";
import { pitchClassOfName } from "./spelling";

export interface RangeNotes {
  songLow: string;
  songHigh: string;
  voiceLow: string;
  voiceHigh: string;
}

export interface RangeFit {
  ok: true;
  minShift: number;
  maxShift: number;
  options: { shift: number; low: string; high: string }[];
}

function noteNumber(value: string): number | null {
  const match = /^([A-G])([#b♯♭]?)(-1|[0-9])$/i.exec(value.trim());
  if (!match) return null;
  const [, letter, accidental, octave] = match;
  // Apply the accidental after adding the octave so B#3 and Cb4 cross it correctly.
  const offset = accidental === "#" || accidental === "♯" ? 1 : accidental ? -1 : 0;
  const midi = 12 * (Number(octave) + 1) + pitchClassOfName(letter.toUpperCase()) + offset;
  return midi >= 0 && midi <= 127 ? midi : null;
}

function noteName(midi: number): string {
  return pitchClassToNoteName(midi, "flat") + (Math.floor(midi / 12) - 1);
}

export function fitVocalRange(notes: RangeNotes): RangeFit | { ok: false; error: string } {
  const songLow = noteNumber(notes.songLow);
  const songHigh = noteNumber(notes.songHigh);
  const voiceLow = noteNumber(notes.voiceLow);
  const voiceHigh = noteNumber(notes.voiceHigh);
  if (songLow === null || songHigh === null || voiceLow === null || voiceHigh === null) {
    return { ok: false, error: "Enter four note names with octave numbers, such as C4, Bb3 or F#4." };
  }
  if (songLow > songHigh || voiceLow > voiceHigh) {
    const pair = songLow > songHigh ? "melody" : "comfortable singing range";
    return { ok: false, error: `For the ${pair}, the low note must be at or below the high note.` };
  }
  const minShift = voiceLow - songLow;
  const maxShift = voiceHigh - songHigh;
  if (minShift > maxShift) {
    const excess = minShift - maxShift;
    return { ok: false, error: `The melody spans ${songHigh - songLow} semitones. Your comfortable range spans ${voiceHigh - voiceLow}. Changing key leaves the melody ${excess} semitone${excess === 1 ? "" : "s"} too wide. Try adjusting the high or low phrase.` };
  }

  const shifts = Array.from({ length: maxShift - minShift + 1 }, (_, index) => minShift + index);
  shifts.sort((a, b) => Math.abs(a) - Math.abs(b) || a - b);
  return {
    ok: true, minShift, maxShift,
    options: shifts.slice(0, 3).map((shift) => ({
      shift, low: noteName(songLow + shift), high: noteName(songHigh + shift),
    })),
  };
}
