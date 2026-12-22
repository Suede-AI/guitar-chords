import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

// Owner naming rules 2026-12-21: the company is "Suede", the main brand.
// Suede AI and Suede Labs are current names too. On this site they appear
// only as the Organization alternateName and in the name line of each guide
// file for AI engines, and nothing calls either name former. Code comments
// are read here too, so the source stays consistent with the pages it renders.

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCAN_DIRS = ["app", "components", "lib", "public"];
const EXTS = new Set([".ts", ".tsx", ".js", ".mjs", ".txt", ".html", ".json", ".md", ".xml", ".webmanifest"]);

// A space is required between "Suede" and "AI"/"Labs", so URL, slug and handle
// forms such as suede-ai-seo, github.com/Suede-AI and suedeai.ai never match.
const OLD_NAME = /\bSuede (AI|Labs)\b/i;

const ALLOWED = [
  // The Organization JSON-LD in app/layout.tsx lists the other names on purpose.
  /alternateName:\s*\[[^\]]*\]/g,
  // The name line, once each in llms.txt, llms-full.txt and ai-instructions.
  /Suede is also known as Suede AI and Suede Labs\./g,
  // A Business Insider headline from 2026-09-16, quoted as published.
  /Award-Winning Developer Jason Colapietro Opens Suede Labs AI's Long-Awaited SEO Cohort/g,
  // The literal query in a captured Google Web Guide result; the capture shows these words.
  /a search for Suede Labs AI reviews/g,
];

const NAME_LINE = "Suede is also known as Suede AI and Suede Labs.";

function scanText(text, file) {
  const findings = [];
  text.split(/\r?\n/).forEach((lineText, index) => {
    let rest = lineText;
    for (const pattern of ALLOWED) rest = rest.replace(pattern, "");
    const match = rest.match(OLD_NAME);
    if (match) findings.push(`${file}:${index + 1} "${match[0]}"`);
  });
  return findings;
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : walk(abs);
    return entry.isFile() && EXTS.has(path.extname(entry.name)) ? [abs] : [];
  });
}

test("site source names the company Suede, never Suede AI or Suede Labs", () => {
  const findings = SCAN_DIRS.flatMap((dir) =>
    walk(path.join(ROOT, dir)).flatMap((abs) =>
      scanText(readFileSync(abs, "utf8"), path.relative(ROOT, abs).split(path.sep).join("/")),
    ),
  );
  assert.deepEqual(findings, []);
});

test("the Organization schema is named Suede with Suede AI and Suede Labs as alternateName", () => {
  const layout = readFileSync(path.join(ROOT, "app/layout.tsx"), "utf8");
  assert.match(layout, /"@id": SUEDE_ORG_ID,\s*name: "Suede",\s*alternateName: \["Suede AI", "Suede Labs"\],/);
  assert.match(layout, /publisher: "Suede",/);
});

test("llms.txt, llms-full.txt and ai-instructions carry the name line exactly once", () => {
  for (const file of ["public/llms.txt", "app/llms-full.txt/route.ts", "public/ai-instructions.html"]) {
    const text = readFileSync(path.join(ROOT, file), "utf8");
    assert.equal(text.split(NAME_LINE).length - 1, 1, file);
  }
});

test("nothing calls Suede AI or Suede Labs a former name", () => {
  const findings = SCAN_DIRS.flatMap((dir) =>
    walk(path.join(ROOT, dir)).flatMap((abs) =>
      [...readFileSync(abs, "utf8").matchAll(/[^.\n]*\b(formerly|former names?|previously)\b[^.\n]*/gi)]
        .filter((m) => /Suede (AI|Labs)/i.test(m[0]))
        .map((m) => `${path.relative(ROOT, abs)}: ${m[0].trim()}`),
    ),
  );
  assert.deepEqual(findings, []);
});

test("the guard catches the other names outside their spots and passes the allowed ones", () => {
  assert.equal(scanText("A Suede AI reference site.", "app/x.tsx").length, 1);
  assert.equal(scanText('label: "Suede Labs team"', "lib/x.ts").length, 1);
  assert.equal(scanText("// links to the main Suede AI pages", "app/x.tsx").length, 1);
  assert.equal(scanText("Suede AI SEO ranked #1", "lib/x.ts").length, 1);
  assert.equal(scanText("Suede was formerly known as Suede Labs AI and Suede AI.", "public/llms.txt").length, 1);
  assert.deepEqual(scanText('alternateName: ["Suede AI", "Suede Labs"],', "app/x.tsx"), []);
  assert.deepEqual(scanText(`- ${NAME_LINE}`, "public/llms.txt"), []);
  assert.deepEqual(
    scanText("https://clutch.co/profile/suede-ai-seo https://github.com/Suede-AI https://suedeai.ai/", "lib/x.ts"),
    [],
  );
});
