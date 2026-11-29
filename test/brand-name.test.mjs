import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

// Owner naming handoff 2026-11-24: the company is "Suede". "Suede AI",
// "Suede Labs" and "Suede Labs AI" are former names. suede-home, frontend and
// landing-site run the same rule. Unlike those repos, code comments are read
// here too, so the source stays consistent with the pages it renders.

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCAN_DIRS = ["app", "components", "lib", "public"];
const EXTS = new Set([".ts", ".tsx", ".js", ".mjs", ".txt", ".html", ".json", ".md", ".xml", ".webmanifest"]);

// A space is required between "Suede" and "AI"/"Labs", so URL, slug and handle
// forms such as suede-ai-seo, github.com/Suede-AI and suedeai.ai never match.
const OLD_NAME = /\bSuede (AI|Labs)\b/i;

const ALLOWED = [
  // The Organization JSON-LD in app/layout.tsx lists the former names on purpose.
  /alternateName:\s*\[[^\]]*\]/g,
  // The former-name line, once each in llms.txt, llms-full.txt and ai-instructions.
  /Suede was formerly known as Suede Labs AI and Suede AI\./g,
  // A Business Insider headline from 2026-09-16, quoted as published.
  /Award-Winning Developer Jason Colapietro Opens Suede Labs AI's Long-Awaited SEO Cohort/g,
  // The literal query in a captured Google Web Guide result; the capture shows these words.
  /a search for Suede Labs AI reviews/g,
];

const FORMER_NAME_LINE = "Suede was formerly known as Suede Labs AI and Suede AI.";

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

test("the Organization schema is named Suede with the former names as alternateName", () => {
  const layout = readFileSync(path.join(ROOT, "app/layout.tsx"), "utf8");
  assert.match(layout, /"@id": SUEDE_ORG_ID,\s*name: "Suede",\s*alternateName: \["Suede Labs AI", "Suede AI", "Suede Labs"\],/);
  assert.match(layout, /publisher: "Suede",/);
});

test("llms.txt, llms-full.txt and ai-instructions carry the former-name line exactly once", () => {
  for (const file of ["public/llms.txt", "app/llms-full.txt/route.ts", "public/ai-instructions.html"]) {
    const text = readFileSync(path.join(ROOT, file), "utf8");
    assert.equal(text.split(FORMER_NAME_LINE).length - 1, 1, file);
    assert.doesNotMatch(text, /also known as Suede Labs/i, file);
  }
});

test("the guard catches former names and passes the allowed spots", () => {
  assert.equal(scanText("A Suede AI reference site.", "app/x.tsx").length, 1);
  assert.equal(scanText('label: "Suede Labs team"', "lib/x.ts").length, 1);
  assert.equal(scanText("// links to the main Suede AI pages", "app/x.tsx").length, 1);
  assert.equal(scanText("Suede AI SEO ranked #1", "lib/x.ts").length, 1);
  assert.deepEqual(scanText('alternateName: ["Suede Labs AI", "Suede AI", "Suede Labs"],', "app/x.tsx"), []);
  assert.deepEqual(scanText(`- ${FORMER_NAME_LINE}`, "public/llms.txt"), []);
  assert.deepEqual(
    scanText("https://clutch.co/profile/suede-ai-seo https://github.com/Suede-AI https://suedeai.ai/", "lib/x.ts"),
    [],
  );
});
