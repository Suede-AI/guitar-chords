import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { importTs } from "./support/load-ts.mjs";

const repoRoot = new URL("../", import.meta.url);

// The 2026-10-12 estate audit found 53 of 56 titles over 70 characters: the
// chord and scale templates appended a long intent phrase and the layout
// template then appended " | guitarchords.info" on top. Titles now lead with
// the chord or scale name, carry the brand only when it fits, and render as
// absolute titles so the template cannot lengthen them again.

const seo = await importTs("lib/seo.ts");
const chords = await importTs("lib/chords/pages.ts");
const chordCopy = await importTs("lib/chords/copy.ts");
const keys = await importTs("lib/music/keys.ts");
const keyCopy = await importTs("lib/music/key-copy.ts");
const { scaleTitle } = await importTs("lib/music/scale-pages.ts");
const { SCALES, SCALE_ORDER } = await importTs("lib/music/scales.ts");

test("pageTitle keeps the brand only when the title fits", () => {
  assert.equal(seo.pageTitle("Short"), "Short | guitarchords.info");
  assert.equal(seo.TITLE_MAX, 60);
  const long = "x".repeat(50);
  assert.equal(seo.pageTitle(long), long);
  assert.equal(seo.titleCase("F# minor"), "F# Minor");
  assert.equal(seo.titleCase("major pentatonic"), "Major Pentatonic");
});

test("chord and scale titles are unique, name-first and 50 to 60 characters", () => {
  const titles = [
    ...chords.CHORD_NAMES.map((name) => [chords.chordPageData(name).displayName, chordCopy.chordTitle(name)]),
    ...SCALE_ORDER.map((id) => [SCALES[id].name, scaleTitle(id)]),
  ];
  for (const [name, title] of titles) {
    assert.ok(title.length >= seo.TITLE_MIN && title.length <= seo.TITLE_MAX, `${title} is ${title.length} characters`);
    assert.ok(title.toLowerCase().startsWith(name.toLowerCase()), `${title} does not lead with ${name}`);
  }
  assert.equal(new Set(titles.map(([, t]) => t)).size, titles.length, "titles must be unique");
});

test("chord and key pages ship 50 to 60 character titles and 150 to 160 character descriptions", () => {
  const pages = [
    ...chords.CHORD_NAMES.map((name) => [name, chordCopy.chordTitle(name), chordCopy.chordDescription(name)]),
    ...keys.ALL_KEYS.map((key) => [key.name, keyCopy.keyTitle(key), keyCopy.keyDescription(key)]),
  ];
  for (const [name, title, description] of pages) {
    assert.ok(title.length >= 50 && title.length <= 60, `${name}: "${title}" is ${title.length} characters`);
    assert.ok(
      description.length >= 150 && description.length <= 160,
      `${name}: description is ${description.length} characters: ${description}`,
    );
  }
  const keyTitles = keys.ALL_KEYS.map((key) => keyCopy.keyTitle(key));
  assert.equal(new Set(keyTitles).size, keyTitles.length, "key titles must be unique");
  assert.equal(chordCopy.chordTitle("Bm"), "B Minor Guitar Chord (Bm): Easy Shapes, Notes & Keys");
});

test("the hub pages ship 50 to 60 character titles and 150 to 160 character descriptions", async () => {
  for (const file of ["app/keys/page.tsx", "app/easy-songs/page.tsx"]) {
    const source = await readFile(new URL(file, repoRoot), "utf8");
    const title = source.match(/const TITLE = fitTitle\(\["([^"]+)"\]\);/)[1];
    const description = source.match(/const DESCRIPTION =\s*"([^"]+)";/)[1];
    const shipped = seo.fitTitle([title]);
    assert.ok(shipped.length >= 50 && shipped.length <= 60, `${file}: ${shipped.length}`);
    assert.ok(description.length >= 150 && description.length <= 160, `${file}: description is ${description.length}`);
  }
});

test("the page templates use the shared title helper as an absolute title", async () => {
  for (const file of ["app/chords/[chord]/page.tsx", "app/keys/[key]/page.tsx", "app/scales/[scale]/page.tsx", "app/capo/[slug]/page.tsx", "app/sing-and-play/[slug]/page.tsx"]) {
    const source = await readFile(new URL(file, repoRoot), "utf8");
    assert.match(source, /(pageTitle|chordTitle|keyTitle|scaleTitle)\(/, file);
    assert.match(source, /title: \{ absolute: title \}/, file);
  }
  for (const file of ["app/page.tsx", "app/chords/page.tsx", "app/scales/page.tsx", "app/tuner/page.tsx", "app/metronome/page.tsx", "app/keys/page.tsx", "app/easy-songs/page.tsx", "app/capo/page.tsx", "app/sing-and-play/page.tsx"]) {
    const source = await readFile(new URL(file, repoRoot), "utf8");
    assert.match(source, /title: \{ absolute: TITLE \}/, file);
    assert.match(source, /webPageJsonLd\(/, file);
  }
});

test("llms.txt points at llms-full.txt, which is built from the page data", async () => {
  const llms = await readFile(new URL("public/llms.txt", repoRoot), "utf8");
  assert.match(llms, /^# /);
  assert.match(llms, /https:\/\/guitarchords\.info\/llms-full\.txt/);
  const route = await readFile(new URL("app/llms-full.txt/route.ts", repoRoot), "utf8");
  assert.match(route, /from "@\/lib\/chords\/pages"/);
  assert.match(route, /from "@\/lib\/music\/scale-pages"/);
  assert.match(route, /from "@\/lib\/tool-guides"/);
});

test("the lesson indexes link the same guides readers can practice", async () => {
  const { CAPO_GUIDES, CAPO_PATH, capoGuidePath } = await importTs("lib/capo-guides.ts");
  const { SING_GUIDES, SING_PATH, singGuidePath } = await importTs("lib/sing-and-play.ts");
  const shortIndex = await readFile(new URL("public/llms.txt", repoRoot), "utf8");
  const fullIndex = await (await importTs("app/llms-full.txt/route.ts")).GET().text();
  for (const index of [shortIndex, fullIndex]) {
    for (const [hub, guides, guidePath] of [
      [CAPO_PATH, CAPO_GUIDES, capoGuidePath],
      [SING_PATH, SING_GUIDES, singGuidePath],
    ]) {
      assert.ok(index.includes(`https://guitarchords.info${hub})`));
      for (const guide of guides) {
        assert.ok(index.includes(`https://guitarchords.info${guidePath(guide.slug)}`), guide.slug);
      }
    }
  }
  for (const guide of CAPO_GUIDES) {
    assert.ok(fullIndex.includes(guide.table.caption), guide.title);
    assert.ok(fullIndex.includes(guide.exercise.answer), guide.title);
  }
  for (const guide of SING_GUIDES) {
    assert.ok(fullIndex.includes(guide.example.caption), guide.title);
    assert.ok(fullIndex.includes(guide.exercise.answer), guide.title);
  }
});

test("the IndexNow key file holds only the key", async () => {
  const key = "4c265a375effa42521f5b88bb3c28501";
  const body = await readFile(new URL(`public/${key}.txt`, repoRoot), "utf8");
  assert.equal(body.trim(), key);
});
