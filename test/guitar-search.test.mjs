import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { importTs } from "./support/load-ts.mjs";

const read = (file) => readFile(new URL("../" + file, import.meta.url), "utf8");
const chords = await importTs("lib/chords/pages.ts");
const copy = await importTs("lib/chords/copy.ts");
const { EASIER_VOICINGS } = await importTs("lib/chords/easier.ts");
const seo = await importTs("lib/seo.ts");

test("a chord result only promises alternative shapes when the page teaches one", () => {
  for (const name of chords.CHORD_NAMES) {
    const description = copy.chordDescription(name);
    const title = copy.chordTitle(name);
    const { shape } = chords.chordPageData(name);
    assert.ok(description.includes(shape), name);
    assert.doesNotMatch(description, /finger-by-finger|without the barre|one- and two-finger/i, name);
    if (!EASIER_VOICINGS[name]?.length) assert.doesNotMatch(title, /easy|easier|shapes/i, name);
  }
  assert.match(copy.chordDescription("C7"), /omit|leaves out|without the fifth/i);
});

test("fingering directions match the physical strings and distinguish a short barre", () => {
  const [first, second] = EASIER_VOICINGS.Bm;
  assert.match(first.how, /1st string at fret 2/);
  assert.match(second.how, /5th string at fret 2/);
  assert.doesNotMatch(second.how, /index tip touch the 1st string/);
  for (const name of ["B", "Bb", "Db"]) {
    const [voicing] = EASIER_VOICINGS[name];
    assert.match(voicing.how, /flat across/);
    assert.doesNotMatch(voicing.label, /without the barre/i);
  }
});

test("the guitar tools describe what a player can hear and see", async () => {
  const home = await read("app/page.tsx");
  assert.ok(!/sub-cent precision|scheduler running on the audio thread/i.test(home));
  assert.ok(home.includes("30") && home.includes("280 BPM"));
  assert.ok(/audio stays on your device/i.test(home));
  assert.match(home, /frets 5, 6 and 7 on the A string/);
  const guide = await read("public/llms.txt");
  assert.ok(!/with its fingering chart, easier versions/.test(guide));
});

test("scale results give the formula and the pitches on the example fretboard", async () => {
  const { SCALE_ORDER } = await importTs("lib/music/scales.ts");
  const scales = await importTs("lib/music/scale-pages.ts");
  for (const id of SCALE_ORDER) {
    const preview = scales.scaleDescription(id);
    const notes = scales.spellScale(scales.EXAMPLE_ROOT, id);
    assert.ok(preview.includes(notes.slice(0, -1).join(", ") + " and " + notes.at(-1)), id);
    assert.ok(preview.includes(scales.scaleFormula(id).join(" ")), id);
    assert.ok(preview.length >= seo.DESCRIPTION_MIN && preview.length <= seo.DESCRIPTION_MAX, id);
  }
});

test("the eight capo and singing lessons name a guitar task and fit the site's search previews", async () => {
  const { CAPO_GUIDES } = await importTs("lib/capo-guides.ts");
  const { SING_GUIDES } = await importTs("lib/sing-and-play.ts");
  for (const guide of [...CAPO_GUIDES, ...SING_GUIDES]) {
    const title = seo.pageTitle(guide.title);
    assert.match(title, /capo|guitar|chord/i);
    assert.ok(title.length >= seo.TITLE_MIN && title.length <= seo.TITLE_MAX, title);
    assert.ok(guide.description.length >= seo.DESCRIPTION_MIN && guide.description.length <= seo.DESCRIPTION_MAX, title);
  }
});

test("the shared card describes the image a player actually sees on both networks", () => {
  const data = { title: "A Minor Guitar Chord", description: "Play x02210.", url: "https://guitarchords.info/chords/a-minor" };
  const { openGraph, twitter } = seo.socialMetadata(data);
  assert.equal(openGraph.siteName, "guitarchords.info");
  assert.equal(openGraph.url, data.url);
  assert.equal(openGraph.type, "website");
  assert.equal(twitter.creator, "@johnnysuede");
  assert.deepEqual(openGraph.images, twitter.images);
  const [image] = openGraph.images;
  assert.equal(image.url, "/opengraph-image");
  assert.equal(image.width, 1200);
  assert.equal(image.height, 630);
  assert.match(image.alt, /chord library.*scale trainer.*tuner.*metronome/i);
  assert.doesNotMatch(image.alt, /diagram|positions/i);
  assert.equal(seo.socialMetadata({ ...data, type: "article" }).openGraph.type, "article");
});

test("AI citation sources use the same card, publisher and last modification date", async () => {
  const html = await read("public/ai-instructions.html");
  const sitemap = (await importTs("app/sitemap.ts")).default();
  const article = sitemap.find((row) => row.url.endsWith("/ai-instructions"));
  const second = await read("public/ai-instructions-sitemap.xml");
  assert.equal(second.match(/<lastmod>([^<]+)/)[1], article.lastModified.toISOString().slice(0, 10));
  assert.ok(html.includes('<meta name="publisher" content="Suede">'));
  for (const tag of ["og:image:alt", "twitter:image:alt"]) {
    assert.ok(html.includes('="' + tag + '" content="' + seo.SOCIAL_IMAGE_ALT + '"'), tag);
  }
});

test("Suede's footer and the two technical notes link directly to the current GEO audit", async () => {
  const footer = await read("components/SuedeNetworkFooter.tsx");
  const { NOTES } = await importTs("lib/notes.ts");
  const audit = "https://suedeai.agency/audit";
  assert.ok(footer.includes(audit));
  assert.equal(NOTES.filter((note) => JSON.stringify(note).includes(audit)).length, 2);
  assert.doesNotMatch(footer + JSON.stringify(NOTES), /optimize\.suedeai\.ai|Suede Scan|grades AI agents/);
});

test("practice suggestions and the no-capo row avoid links back to the open page", async () => {
  for (const path of ["/keys", "/easy-songs"]) {
    const source = await read("app" + path + "/page.tsx");
    assert.ok(source.includes('<PracticeLinks currentPath="' + path + '"'), path);
  }
  assert.ok((await read("components/PracticeLinks.tsx")).includes("tool.href !== currentPath"));
  const key = await read("app/keys/[key]/page.tsx");
  assert.ok(/o\.shapeKey\.path === key\.path \?/.test(key));
});
