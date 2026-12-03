import assert from "node:assert/strict";
import { test } from "node:test";
import { importTs } from "./support/load-ts.mjs";

async function loadSitemap() {
  return (await importTs("app/sitemap.ts")).default;
}

test("sitemap dates include route and shared-layout changes", async () => {
  const sitemap = await loadSitemap();
  const datesByUrl = Object.fromEntries(
    sitemap().map(({ url, lastModified }) => [
      url,
      lastModified.toISOString().slice(0, 10),
    ]),
  );

  const coreRoutes = Object.fromEntries(
    Object.entries(datesByUrl).filter(
      ([url]) => !/\/(chords|scales|notes|keys|capo)\/[^/]+$/.test(url),
    ),
  );
  assert.deepEqual(coreRoutes, {
    "https://guitarchords.info/": "2026-12-02",
    "https://guitarchords.info/chords": "2026-12-02",
    "https://guitarchords.info/scales": "2026-12-02",
    "https://guitarchords.info/tuner": "2026-12-02",
    "https://guitarchords.info/metronome": "2026-12-02",
    "https://guitarchords.info/keys": "2026-12-02",
    "https://guitarchords.info/easy-songs": "2026-12-02",
    "https://guitarchords.info/capo": "2026-12-02",
    "https://guitarchords.info/notes": "2026-12-02",
    "https://guitarchords.info/ai-instructions": "2026-11-29",
  });

  const referencePages = Object.entries(datesByUrl).filter(([url]) =>
    /\/(chords|scales|keys)\/[^/]+$/.test(url),
  );
  assert.ok(referencePages.length > 0, "chord, key and scale pages are in the sitemap");
  for (const [url, date] of referencePages) {
    assert.equal(date, "2026-12-02", url);
  }

  const notePages = Object.entries(datesByUrl).filter(([url]) =>
    /\/notes\/[^/]+$/.test(url),
  );
  assert.equal(notePages.length, 5, "each notes article is in the sitemap");
  for (const [url, date] of notePages) {
    assert.equal(date, "2026-12-02", url);
  }

  const { CAPO_GUIDES, capoGuidePath } = await importTs("lib/capo-guides.ts");
  const capoUrls = Object.keys(datesByUrl).filter((url) => url.includes("/capo/"));
  assert.deepEqual(
    new Set(capoUrls),
    new Set(CAPO_GUIDES.map((guide) => `https://guitarchords.info${capoGuidePath(guide.slug)}`)),
  );
  for (const url of capoUrls) assert.equal(datesByUrl[url], "2026-12-02", url);
});
