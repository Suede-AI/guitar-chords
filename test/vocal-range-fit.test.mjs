import assert from "node:assert/strict";
import { test } from "node:test";
import { importTs } from "./support/load-ts.mjs";

const { fitVocalRange } = await importTs("lib/music/vocal-range-fit.ts");
const fit = (songLow, songHigh, voiceLow, voiceHigh) =>
  fitVocalRange({ songLow, songHigh, voiceLow, voiceHigh });

test("a melody above the singer fits three lower keys, nearest first", () => {
  assert.deepEqual(fit("C4", "G4", "G3", "E4"), {
    ok: true, minShift: -5, maxShift: -3,
    options: [
      { shift: -3, low: "A3", high: "E4" },
      { shift: -4, low: "Ab3", high: "Eb4" },
      { shift: -5, low: "G3", high: "D4" },
    ],
  });
});

test("the original key and shifts on both sides can fit", () => {
  assert.deepEqual(fit("B#3", "D♭4", "Cb4", "D4").options, [
    { shift: 0, low: "C4", high: "Db4" },
    { shift: -1, low: "B3", high: "C4" },
    { shift: 1, low: "Db4", high: "D4" },
  ]);
  assert.deepEqual(fit("bb2", "F#3", "Bb3", "F♯4").options, [{ shift: 12, low: "Bb3", high: "Gb4" }]);
});

test("overwide melodies, swapped limits, and incomplete input are distinct", () => {
  assert.match(fit("C3", "C4", "D3", "C4").error, /2 semitones too wide/);
  assert.match(fit("B3", "B2", "D3", "C4").error, /For the melody/);
  assert.match(fit("C3", "B3", "D4", "C4").error, /comfortable singing range/);
  for (const bad of ["", "H3", "Bb", "F##4", "Ab9"]) {
    assert.match(fit(bad, "C4", "D3", "F4").error, /octave numbers/);
  }
});
