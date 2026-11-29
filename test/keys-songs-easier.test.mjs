import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { importTs } from "./support/load-ts.mjs";

const repoRoot = new URL("../", import.meta.url);
const read = (file) => readFile(new URL(file, repoRoot), "utf8");

// Guards for the 2026-11-29 additions: the chords-by-key pages, the easy-songs
// lookup and the chord-page upgrade (easier versions, keys, songs, FAQ). The
// theory is computed, so these pin it against known answers.

const keys = await importTs("lib/music/keys.ts");
const chords = await importTs("lib/chords/pages.ts");
const { FINGERINGS } = await importTs("lib/chords/fingerings.ts");
const { EASIER_VOICINGS, frettedCount, fretString } = await importTs("lib/chords/easier.ts");
const songs = await importTs("lib/songs/easy-songs.ts");
const chordCopy = await importTs("lib/chords/copy.ts");
const keyCopy = await importTs("lib/music/key-copy.ts");
const { pitchClassAt } = await importTs("lib/music/fretboard.ts");
const sitemap = (await importTs("app/sitemap.ts")).default;

const names = (key) => key.chords.map((c) => c.name);

test("24 keys: 12 major and their relative minors, with unique slugs", () => {
  assert.equal(keys.MAJOR_KEYS.length, 12);
  assert.equal(keys.MINOR_KEYS.length, 12);
  assert.equal(new Set(keys.KEY_SLUGS).size, 24);
  for (const slug of keys.KEY_SLUGS) assert.match(slug, /^[a-z]+(-sharp|-flat)?-(major|minor)$/);
  assert.deepEqual(
    keys.MINOR_KEYS.map((k) => k.tonic),
    ["A", "E", "B", "F#", "C#", "G#", "D#", "Bb", "F", "C", "G", "D"],
  );
  for (const key of keys.ALL_KEYS) assert.equal(keys.relativeKey(keys.relativeKey(key)), key);
});

test("diatonic chords and numerals follow the theory", () => {
  assert.deepEqual(names(keys.keyForSlug("c-major")), ["C", "Dm", "Em", "F", "G", "Am", "Bdim"]);
  assert.deepEqual(names(keys.keyForSlug("g-major")), ["G", "Am", "Bm", "C", "D", "Em", "F#dim"]);
  assert.deepEqual(names(keys.keyForSlug("b-flat-major")), ["Bb", "Cm", "Dm", "Eb", "F", "Gm", "Adim"]);
  assert.deepEqual(names(keys.keyForSlug("a-minor")), ["Am", "Bdim", "C", "Dm", "Em", "F", "G"]);
  assert.deepEqual(names(keys.keyForSlug("f-sharp-major")), ["F#", "G#m", "A#m", "B", "C#", "D#m", "E#dim"]);
  assert.deepEqual(
    keys.keyForSlug("c-major").chords.map((c) => c.numeral),
    ["I", "ii", "iii", "IV", "V", "vi", "vii°"],
  );
  assert.deepEqual(
    keys.keyForSlug("e-minor").chords.map((c) => c.numeral),
    ["i", "ii°", "III", "iv", "v", "VI", "VII"],
  );
  assert.equal(keys.signatureText(keys.keyForSlug("a-major")), "3 sharps (F#, C#, G#)");
  assert.equal(keys.signatureText(keys.keyForSlug("e-flat-major")), "3 flats (Bb, Eb, Ab)");
  assert.equal(keys.signatureText(keys.keyForSlug("d-minor")), "1 flat (Bb)");
  // A relative pair shares its seven chords.
  for (const key of keys.MAJOR_KEYS) {
    assert.deepEqual(new Set(names(keys.relativeKey(key))), new Set(names(key)), key.name);
  }
});

test("each diatonic chord of the 24 keys links a chord page with the same notes", () => {
  for (const key of keys.ALL_KEYS) {
    for (const c of key.chords) {
      assert.ok(c.libraryName, `${c.name} in ${key.name} has no chord page`);
      assert.ok(FINGERINGS[c.libraryName]);
      const libPcs = [...chords.formulaPitchClasses(c.libraryName)].sort();
      const keyPcs = c.notes.map((n) => chords.parseChordName(n).rootPc).sort();
      assert.deepEqual(libPcs, keyPcs, `${c.name} in ${key.name} links ${c.libraryName}`);
      assert.equal(c.path, chords.chordPath(c.libraryName));
    }
  }
});

test("progressions are spelled from the key's chords", () => {
  const c = keys.progressionsFor(keys.keyForSlug("c-major"));
  assert.deepEqual(c[0].chords.map((x) => x.name), ["C", "G", "Am", "F"]);
  assert.deepEqual(c.find((p) => p.def.id === "two-five-one").chords.map((x) => x.name), ["Dm", "G", "C"]);
  const am = keys.progressionsFor(keys.keyForSlug("a-minor"));
  assert.deepEqual(am.find((p) => p.def.id === "andalusian").chords.map((x) => x.name), ["Am", "G", "F", "E"]);
  assert.deepEqual(am[0].chords.map((x) => x.name), ["Am", "F", "C", "G"]);
  for (const key of keys.ALL_KEYS) {
    const count = keys.progressionsFor(key).length;
    assert.ok(count >= 4 && count <= 6, `${key.name} has ${count} progressions`);
  }
});

test("capo options transpose open shapes to the key", () => {
  const a = keys.capoOptions(keys.keyForSlug("a-major"));
  const g = a.find((o) => o.shapeKey.name === "G major");
  assert.equal(g.capo, 2);
  assert.deepEqual(g.pairs.map((p) => `${p.shape}>${p.sounds}`), ["G>A", "C>D", "D>E", "Em>F#m"]);
  assert.equal(g.allOpen, true);
  assert.equal(a[0].capo, 0, "A major is itself an open key");
  for (const key of keys.ALL_KEYS) {
    const options = keys.capoOptions(key);
    assert.ok(options.length > 0, `${key.name} has no capo option`);
    for (const o of options) {
      assert.ok(o.capo >= 0 && o.capo <= 7);
      assert.equal((o.shapeKey.tonicPc + o.capo) % 12, key.tonicPc);
    }
  }
});

test("keys containing a chord: C, Bm and G7", () => {
  const roles = (n) => keys.keysContainingChord(n).map((k) => `${k.numeral} ${k.key.name}`);
  assert.deepEqual(roles("C"), ["I C major", "IV G major", "V F major", "III A minor", "VI E minor", "VII D minor"]);
  assert.deepEqual(roles("Bm"), ["iii G major", "vi D major", "ii A major", "v E minor", "i B minor", "iv F# minor"]);
  assert.deepEqual(roles("G7"), ["V7 C major", "VII7 A minor"]);
  assert.deepEqual(roles("Bdim"), ["vii° C major", "ii° A minor"]);
});

test("the new library chords sound each chord tone", () => {
  const added = ["Bb", "Eb", "Ab", "Db", "F#", "Cm", "Fm", "Bbm", "D#m", "G#m"];
  const dims = Object.keys(FINGERINGS).filter((n) => n.endsWith("dim"));
  assert.equal(dims.length, 12);
  for (const name of [...added, ...dims]) {
    const sounding = chords.soundingPitchClasses(FINGERINGS[name]);
    for (const pc of chords.formulaPitchClasses(name)) assert.ok(sounding.has(pc), `${name} misses pitch class ${pc}`);
  }
  assert.equal(chords.chordSlug("Bdim"), "b-diminished");
  assert.equal(chords.chordSlug("C#dim"), "c-sharp-diminished");
  assert.equal(chords.chordDisplayName("F#dim"), "F# diminished");
  assert.deepEqual(chords.chordPageData("Bdim").tones.map((t) => t.note), ["B", "D", "F"]);
});

test("easier voicings sound the right notes and are lighter than the library shape", () => {
  const voicedPcs = (frets) => {
    const pcs = new Set();
    frets.forEach((f, i) => {
      if (f !== "x") pcs.add(pitchClassAt(i, f ?? 0));
    });
    return pcs;
  };
  for (const [name, voicings] of Object.entries(EASIER_VOICINGS)) {
    assert.ok(FINGERINGS[name], `${name} is not in the library`);
    const libraryFretted = frettedCount(FINGERINGS[name].frets);
    for (const v of voicings) {
      assert.equal(v.frets.length, 6, `${name} ${v.label}`);
      const target = v.kind === "substitute" ? v.substitute : name;
      assert.ok(target, `${name} ${v.label} names no substitute`);
      const formula = chords.formulaPitchClasses(target);
      const pcs = voicedPcs(v.frets);
      for (const pc of pcs) assert.ok(formula.has(pc), `${name} ${v.label} ${fretString(v.frets)} sounds pitch class ${pc}`);
      const { rootPc, quality } = chords.parseChordName(target);
      assert.ok(pcs.has(rootPc), `${name} ${v.label} has no root`);
      if (quality === "major" || quality === "minor") {
        const third = (rootPc + (quality === "major" ? 4 : 3)) % 12;
        assert.ok(pcs.has(third), `${name} ${v.label} has no third`);
      }
      assert.ok(frettedCount(v.frets) < libraryFretted, `${name} ${v.label} is not lighter than the library shape`);
    }
  }
  // The voicings named in the brief.
  assert.deepEqual(
    EASIER_VOICINGS.Bm.map((v) => fretString(v.frets)),
    ["xx4432", "x2443x", "x20202"],
  );
  // Each library shape that needs a barre gets an easier version.
  for (const [name, f] of Object.entries(FINGERINGS)) {
    if (frettedCount(f.frets) > 4) assert.ok(EASIER_VOICINGS[name]?.length, `${name} needs a barre but has no easier version`);
  }
});

test("each easy song uses only chords with a chord page, and no lyrics or tabs", () => {
  assert.ok(songs.EASY_SONGS.length >= 15);
  const allowed = new Set(["title", "artist", "chords", "capo"]);
  for (const song of songs.EASY_SONGS) {
    for (const field of Object.keys(song)) assert.ok(allowed.has(field), `${song.title} has field ${field}`);
    for (const c of song.chords) assert.ok(FINGERINGS[c], `${song.title} uses ${c}, which has no chord page`);
    assert.equal(new Set(song.chords).size, song.chords.length, `${song.title} repeats a chord`);
    if (song.capo !== undefined) assert.ok(song.capo >= 1 && song.capo <= 7);
  }
  const ids = songs.EASY_SONGS.map(songs.songId);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(songs.songId(songs.EASY_SONGS.find((s) => s.title.startsWith("Knockin"))), "knockin-on-heavens-door");
});

test("songs group by exact chord set and packs unlock subsets", () => {
  const groups = songs.songsByChordSet();
  const total = groups.reduce((n, g) => n + g.songs.length, 0);
  assert.equal(total, songs.EASY_SONGS.length);
  const gcd = groups.find((g) => g.chords.join(" ") === "G C D");
  assert.deepEqual(gcd.songs.map((s) => s.title), ["Sweet Home Alabama", "Love Me Do", "Ring of Fire"]);
  const campfire = songs.songsForPack(["G", "C", "D", "Em"]).map((s) => s.title);
  assert.ok(campfire.includes("Brown Eyed Girl") && campfire.includes("Love Me Do"));
  assert.ok(!campfire.includes("Jolene"), "Jolene needs Am");
  assert.equal(keys.bestKeyFor(["D", "C", "G"]).key.name, "G major");
  assert.deepEqual(keys.bestKeyFor(["C", "Am", "F", "G", "E7"]).outside, ["E7"]);
});

test("chord and key FAQs render the same text the FAQPage JSON-LD carries", async () => {
  const seo = await importTs("lib/seo.ts");
  const faq = chordCopy.chordFaq("Bm");
  const ld = seo.faqJsonLd("/chords/b-minor", faq);
  assert.equal(ld["@type"], "FAQPage");
  assert.deepEqual(
    ld.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]),
    faq.map((item) => [item.question, item.answer]),
  );
  assert.match(faq.find((f) => /easier/.test(f.question)).answer, /xx4432/);
  assert.match(faq.find((f) => /key/.test(f.question)).answer, /the vi in D major/);
  const cSongs = chordCopy.chordFaq("C").find((f) => /songs/.test(f.question));
  assert.match(cSongs.answer, /Hallelujah by Leonard Cohen/);
  assert.equal(keyCopy.keyFaq(keys.keyForSlug("c-major"))[1].answer.split(".")[0], "A minor");

  for (const file of ["app/chords/[chord]/page.tsx", "app/keys/[key]/page.tsx"]) {
    const source = await read(file);
    assert.match(source, /faqJsonLd\(/, file);
    assert.match(source, /faq\.map\(\(item\)/, file);
  }
});

test("key and song pages are static, linked and in the sitemap", async () => {
  const urls = new Set(sitemap().map(({ url }) => url));
  assert.ok(urls.has("https://guitarchords.info/keys"));
  assert.ok(urls.has("https://guitarchords.info/easy-songs"));
  for (const slug of keys.KEY_SLUGS) assert.ok(urls.has(`https://guitarchords.info/keys/${slug}`), slug);
  for (const slug of chords.CHORD_SLUGS) assert.ok(urls.has(`https://guitarchords.info/chords/${slug}`), slug);

  const keyPage = await read("app/keys/[key]/page.tsx");
  assert.match(keyPage, /export const dynamicParams = false;/);
  assert.match(keyPage, /export function generateStaticParams\(\)/);
  assert.match(keyPage, /alternates: \{ canonical: url \}/);
  assert.match(keyPage, /const jsonLd = breadcrumbJsonLd\(trail\);/);
  assert.match(keyPage, /<Breadcrumb trail=\{trail\}/);
  for (const file of ["app/keys/page.tsx", "app/easy-songs/page.tsx"]) {
    const source = await read(file);
    assert.match(source, /const BREADCRUMB_JSON_LD = breadcrumbJsonLd\(BREADCRUMB_TRAIL\);/, file);
    assert.match(source, /<Breadcrumb trail=\{BREADCRUMB_TRAIL\}/, file);
    assert.match(source, /alternates: \{ canonical: URL \}/, file);
  }
  for (const file of ["app/page.tsx", "app/layout.tsx", "components/PracticeLinks.tsx"]) {
    const source = await read(file);
    assert.match(source, /href: "\/keys"|href="\/keys"/, `${file} links /keys`);
    assert.match(source, /href: "\/easy-songs"|href="\/easy-songs"/, `${file} links /easy-songs`);
  }
});

test("llms.txt states the real chord count and llms-full carries the new sections", async () => {
  const llms = await read("public/llms.txt");
  assert.match(llms, new RegExp(`${chords.CHORD_NAMES.length} chord shapes`));
  assert.match(llms, /https:\/\/guitarchords\.info\/keys/);
  assert.match(llms, /https:\/\/guitarchords\.info\/easy-songs/);
  const route = await read("app/llms-full.txt/route.ts");
  assert.match(route, /## Chords by key/);
  assert.match(route, /## Easy guitar songs by chord set/);
});
