import assert from "node:assert/strict";
import { test } from "node:test";
import { importTs } from "./support/load-ts.mjs";

const { chordMatchesQuery } = await importTs("lib/chords/search.ts");
const { CHORD_NAMES, parseChordName, QUALITIES } = await importTs("lib/chords/pages.ts");
const { rootNameCandidates } = await importTs("lib/music/spelling.ts");

test("empty and partial symbol searches keep working", () => {
  for (const chord of CHORD_NAMES) assert.ok(chordMatchesQuery(chord, "  "));
  assert.ok(chordMatchesQuery("Dsus4", " SuS "));
  assert.ok(chordMatchesQuery("Am7", "m7"));
});

test("every library shape can be found by its symbol and full name in either spelling", () => {
  for (const chord of CHORD_NAMES) {
    const { rootPc, quality } = parseChordName(chord);
    const { suffix, longName } = QUALITIES[quality];
    for (const root of rootNameCandidates(rootPc)) {
      for (const query of [root + suffix, root + " " + longName]) {
        assert.ok(chordMatchesQuery(chord, query), query + " should find " + chord);
      }
    }
  }
});

test("common accidental spellings work without changing the chord quality", () => {
  assert.ok(chordMatchesQuery("Bbm", "  A♯   minor "));
  assert.ok(chordMatchesQuery("F#", "G flat major"));
  assert.ok(chordMatchesQuery("F#m", "G♭m"));
  assert.ok(chordMatchesQuery("Cmaj7", "C major 7th"));
  assert.equal(chordMatchesQuery("Bb", "A♯ minor"), false);
  assert.equal(chordMatchesQuery("Cm", "B minor"), false);
  assert.equal(chordMatchesQuery("F#", "guitar pick"), false);
});
