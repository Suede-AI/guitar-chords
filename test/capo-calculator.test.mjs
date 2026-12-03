import assert from "node:assert/strict";
import { test } from "node:test";
import { importTs } from "./support/load-ts.mjs";

const { transposeCapoChart } = await importTs("lib/music/capo.ts");
const up = (source, fret, spelling = "sharp") => transposeCapoChart(source, fret, "shapes-to-sounding", spelling);
const down = (source, fret, spelling = "sharp") => transposeCapoChart(source, fret, "sounding-to-shapes", spelling);

test("a capo raises both notes of a slash chord; the written result can be reversed", () => {
  assert.deepEqual(up("D/F# G A", 2), { chart: "E/G# A B" });
  assert.deepEqual(down("E/G# A B", 2), { chart: "D/F# G A" });
  assert.deepEqual(down("Bb Eb F", 3), { chart: "G C D" });
});

test("qualities, chart punctuation, bars and line breaks survive transposition", () => {
  const shapes = " |: Dmaj7 / |"; // A lone slash is ambiguous and must be reported.
  assert.match(up(shapes, 2).error, /“\/”/);
  assert.deepEqual(up("|: Cmaj7-Dm7, Em7b5 |\nF6/9/A  G7sus4 :|", 2), {
    chart: "|: Dmaj7-Em7, F#m7b5 |\nG6/9/B  A7sus4 :|",
  });
  assert.deepEqual(up("C-7 Eø7 F+ G7(#9) Aadd9", 1, "flat"), { chart: "Db-7 Fø7 Gb+ Ab7(#9) Bbadd9" });
});

test("accidental controls, note spelling and octave boundaries", () => {
  assert.deepEqual(up("A♭/C F♯m", 2, "flat"), { chart: "Bb/D Abm" });
  assert.deepEqual(up("B/F#", 1), { chart: "C/G" });
  assert.deepEqual(up("B7 Bbm7 Eb/G", 0, "flat"), { chart: "B7 Bbm7 Eb/G" });
  assert.deepEqual(up("B7 Bbm7 Eb/G", 12, "flat"), { chart: "B7 Bbm7 Eb/G" });
  assert.deepEqual(down("C", 1), { chart: "B" });
});

test("invalid charts and frets return an actionable error without a partial chart", () => {
  for (const token of ["H7", "D/Fx", "Cmaj7//E", "C/nonsense", "Gtomato"]) {
    const result = up(`D ${token} G`, 2);
    assert.ok(result.error.includes(token));
    assert.equal(result.chart, undefined);
  }
  for (const input of ["", "  ", " | , – "]) assert.match(up(input, 2).error, /Enter a chord/);
  for (const fret of [-1, 13, 2.5, NaN]) assert.match(up("C", fret).error, /0 to 12/);
});
