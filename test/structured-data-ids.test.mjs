import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { importTs } from "./support/load-ts.mjs";

const repoRoot = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, repoRoot), "utf8");

// Every {"@id": ...} reference in a page's JSON-LD should point at a node that
// the same page defines. The layout graph defines the WebSite, Organization and
// Person on every rendered page; the static /ai-instructions page and the
// notes Blog need their own copies.

function jsonLdNodes(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap((match) => {
      const data = JSON.parse(match[1]);
      return data["@graph"] ?? [data];
    });
}

function walk(value, visit) {
  if (Array.isArray(value)) value.forEach((item) => walk(item, visit));
  else if (value && typeof value === "object") {
    visit(value);
    for (const [key, child] of Object.entries(value)) if (key !== "@context") walk(child, visit);
  }
}

function unresolvedIds(nodes) {
  const defined = new Set();
  const referenced = new Set();
  walk(nodes, (node) => {
    if (!node["@id"]) return;
    if (Object.keys(node).length === 1) referenced.add(node["@id"]);
    else defined.add(node["@id"]);
  });
  return [...referenced].filter((id) => !defined.has(id));
}

test("the static AI instructions page defines every @id it references", async () => {
  const nodes = jsonLdNodes(await read("public/ai-instructions.html"));
  assert.deepEqual(unresolvedIds(nodes), []);
  assert.deepEqual(
    nodes.map((node) => node["@type"]),
    ["WebSite", "Organization", "Person", "WebPage", "BreadcrumbList"],
  );
});

test("the AI page's WebSite, Organization and Person match the layout graph", async () => {
  const nodes = jsonLdNodes(await read("public/ai-instructions.html"));
  const byType = Object.fromEntries(nodes.map((node) => [node["@type"], node]));
  const layout = await read("app/layout.tsx");
  const { JASON_PERSON_ID, SUEDE_ORG_ID, WEBSITE_ID } = await importTs("lib/seo.ts");

  const sameAs = [...layout.match(/sameAs: \[([^\]]*)\]/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(byType.Organization, {
    "@type": "Organization",
    "@id": SUEDE_ORG_ID,
    name: "Suede",
    alternateName: ["Suede AI", "Suede Labs"],
    url: layout.match(/const SUEDE_URL = "([^"]+)"/)[1],
    foundingDate: layout.match(/foundingDate: "([^"]+)"/)[1],
    founder: { "@id": JASON_PERSON_ID },
    sameAs,
  });
  assert.match(layout, /name: "Suede",\s+alternateName: \["Suede AI", "Suede Labs"\]/);

  assert.deepEqual(byType.Person, {
    "@type": "Person",
    "@id": JASON_PERSON_ID,
    name: "Jason Colapietro",
    alternateName: "Johnny Suede",
    url: layout.match(/const SUEDE_FOUNDER_URL = "([^"]+)"/)[1],
  });
  assert.match(layout, /name: "Jason Colapietro",\s+alternateName: "Johnny Suede",/);

  assert.equal(byType.WebSite["@id"], WEBSITE_ID);
  for (const key of ["name", "url", "inLanguage", "description"]) {
    assert.ok(layout.includes(`${key}: ${JSON.stringify(byType.WebSite[key])},`), `WebSite ${key}`);
  }
  assert.deepEqual(byType.WebSite.creator, { "@id": JASON_PERSON_ID });
  assert.deepEqual(byType.WebSite.publisher, { "@id": SUEDE_ORG_ID });
});

test("each note's BlogPosting carries the notes Blog node it belongs to", async () => {
  const { NOTES_BLOG } = await importTs("lib/notes.ts");
  const { JASON_PERSON_ID, SUEDE_ORG_ID } = await importTs("lib/seo.ts");
  assert.deepEqual(NOTES_BLOG, {
    "@type": "Blog",
    "@id": "https://guitarchords.info/notes#blog",
    name: "guitarchords.info notes",
    url: "https://guitarchords.info/notes",
    author: { "@id": JASON_PERSON_ID },
    publisher: { "@id": SUEDE_ORG_ID },
  });
  const article = await read("app/notes/[slug]/page.tsx");
  assert.match(article, /isPartOf: \[NOTES_BLOG, \{ "@id": WEBSITE_ID \}\]/);
  assert.doesNotMatch(article, /#blog/);
  const index = await read("app/notes/page.tsx");
  assert.match(index, /const BLOG_JSON_LD = \{ "@context": "https:\/\/schema.org", \.\.\.NOTES_BLOG \};/);
});

test("each capo and sing-and-play lesson links its sibling lessons", async () => {
  for (const [template, list, path] of [
    ["app/capo/[slug]/page.tsx", "CAPO_GUIDES", "capoGuidePath"],
    ["app/sing-and-play/[slug]/page.tsx", "SING_GUIDES", "singGuidePath"],
  ]) {
    const source = (await read(template)).replace(/\s+/g, " ");
    assert.ok(
      source.includes(
        `{${list}.filter((other) => other.slug !== guide.slug).map((other) => ( <Link className="link" key={other.slug} href={${path}(other.slug)}>{other.title}</Link> ))}`,
      ),
      template,
    );
  }
});
