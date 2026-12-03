import { CAPO_GUIDES, CAPO_PATH, capoGuidePath } from "@/lib/capo-guides";
import { CATEGORY_LABELS, CATEGORY_ORDER, FINGERINGS } from "@/lib/chords/fingerings";
import { CHORD_NAMES, chordPageData, relatedChords } from "@/lib/chords/pages";
import { SCALES, SCALE_ORDER } from "@/lib/music/scales";
import {
  inlineScaleName,
  relatedScales,
  scaleFormula,
  scaleInAllKeys,
  scalePath,
  scaleSteps,
} from "@/lib/music/scale-pages";
import { METRONOME_GUIDE, TUNER_GUIDE, type ToolGuide } from "@/lib/tool-guides";
import { EASIER_VOICINGS, fretString } from "@/lib/chords/easier";
import { chordFaq } from "@/lib/chords/copy";
import {
  ALL_KEYS,
  bestKeyFor,
  capoOptions,
  keysContainingChord,
  progressionsFor,
  relativeKey,
  signatureText,
  type MusicKey,
} from "@/lib/music/keys";
import { writingTips } from "@/lib/music/key-copy";
import { EASY_SONGS, EASY_SONGS_PATH, songsByChordSet, songsUsingChord } from "@/lib/songs/easy-songs";
import { SITE_ORIGIN } from "@/lib/seo";
import { NOTES, NOTES_PATH, noteMarkdown } from "@/lib/notes";
import { SING_GUIDES, SING_PATH, singGuidePath } from "@/lib/sing-and-play";

// /llms-full.txt: the full reference text of the site in one Markdown file.
//
// Built at build time from the same modules the pages render (the chord
// fingerings, the scale interval lists and the tool guides), so the text an
// answer engine reads cannot drift from the pages a visitor reads.

export const dynamic = "force-static";

function chordSection(name: string): string {
  const data = chordPageData(name);
  const related = relatedChords(name);
  const omitted = data.tones.filter((t) => !t.inShape);
  const lines = [
    `### ${data.displayName} guitar chord (${data.name})`,
    "",
    `URL: ${SITE_ORIGIN}${data.path}`,
    "",
    `- Full name: ${data.longName}`,
    `- Category: ${data.categoryLabel}`,
    `- Shape, low E to high E: ${data.shape}`,
    `- Chord tones: ${data.tones.map((t) => `${t.note} (${t.short})`).join(", ")}`,
    `- Formula: ${data.formula}`,
    `- Lowest sounding note: ${data.lowestNote}`,
    `- Strings: ${data.strings
      .map((s) => `${s.string} ${s.fret === "x" ? "muted" : s.fret === "0" ? "open" : `fret ${s.fret}`}${s.note ? ` (${s.note})` : ""}`)
      .join("; ")}`,
  ];
  if (omitted.length > 0) {
    lines.push(
      `- This shape leaves out: ${omitted.map((t) => `${t.intervalName.toLowerCase()} (${t.note})`).join(", ")}`,
    );
  }
  if (related.relative) lines.push(`- ${related.relative.label}: ${related.relative.name}`);
  if (related.sameRoot.length > 0) {
    lines.push(`- Same root: ${related.sameRoot.map((r) => r.name).join(", ")}`);
  }
  if (related.key && related.inKey.length > 0) {
    lines.push(
      `- In the key of ${related.key.name}: ${related.inKey.map((r) => `${r.name} (${r.label.split(" in ")[0]})`).join(", ")}`,
    );
  }
  const easier = EASIER_VOICINGS[name] ?? [];
  if (easier.length > 0) {
    lines.push(
      `- Easier versions: ${easier
        .map((v) => `${v.label} ${fretString(v.frets)}${v.kind === "substitute" ? ` (substitute: ${v.substitute})` : ""}`)
        .join("; ")}`,
    );
  }
  const keys = keysContainingChord(name);
  if (keys.length > 0) {
    lines.push(`- Keys that use it: ${keys.map((k) => `${k.numeral} in ${k.key.name}`).join(", ")}`);
  }
  const songs = songsUsingChord(name);
  if (songs.length > 0) {
    lines.push(`- Easy songs that use it: ${songs.map((s) => `${s.title} (${s.artist})`).join(", ")}`);
  }
  const faq = chordFaq(name);
  lines.push("", ...faq.map((item) => `**${item.question}** ${item.answer}`));
  return lines.join("\n");
}

function keySection(key: MusicKey): string {
  const rel = relativeKey(key);
  return [
    `### Chords in the key of ${key.name}`,
    "",
    `URL: ${SITE_ORIGIN}${key.path}`,
    "",
    `- Key signature: ${signatureText(key)}`,
    `- Scale: ${key.scale.join(" ")}`,
    `- Relative ${rel.mode}: ${rel.name}`,
    `- Chords: ${key.chords.map((c) => `${c.numeral} ${c.name}${c.libraryName && c.libraryName !== c.name ? ` (same shape as ${c.libraryName})` : ""}`).join(", ")}`,
    `- Progressions: ${progressionsFor(key)
      .map((p) => `${p.def.label} = ${p.chords.map((c) => c.name).join(" ")}`)
      .join("; ")}`,
    `- Capo options: ${capoOptions(key)
      .map((o) => `${o.capo === 0 ? "no capo" : `capo ${o.capo}`}, ${o.shapeKey.name} shapes (${o.pairs.map((p) => p.shape).join(" ")})`)
      .join("; ")}`,
    "",
    ...writingTips(key).map((tip) => `- ${tip.heading}: ${tip.text}`),
  ].join("\n");
}

function songsSection(): string {
  return songsByChordSet()
    .map((group) => {
      const { key, outside } = bestKeyFor(group.chords);
      const keyText = outside.length === 0 ? key.name : outside.length === 1 ? `${key.name} plus ${outside[0]}` : "several keys";
      const songs = group.songs
        .map((s) => `  - ${s.title}, ${s.artist}${s.capo ? `, capo ${s.capo}` : ""}`)
        .join("\n");
      return `- ${group.chords.join(" ")} (key: ${keyText})\n${songs}`;
    })
    .join("\n");
}

/** Same wording as the scale page's table: an open-string root also sits at fret 12. */
function fretText(fret: number): string {
  return fret === 0 ? "open (and 12)" : String(fret);
}

function scaleSection(id: (typeof SCALE_ORDER)[number]): string {
  const def = SCALES[id];
  const inline = inlineScaleName(id);
  const keys = scaleInAllKeys(id)
    .map((row) => `| ${row.root} ${inline} | ${row.notes.join(" ")} | ${fretText(row.lowEFret)} | ${fretText(row.aFret)} |`)
    .join("\n");
  const related = relatedScales(id)
    .map((r) => `- ${r.name}: ${r.reasons.join(" ")}`)
    .join("\n");
  return [
    `### ${def.name} scale`,
    "",
    `URL: ${SITE_ORIGIN}${scalePath(id)}`,
    "",
    def.description,
    "",
    `- Formula: ${scaleFormula(id).join(" ")}`,
    `- Step pattern: ${scaleSteps(id).join(" ")} (W = whole step, H = half step, W+H = three semitones)`,
    `- Notes: ${def.intervals.length}`,
    "",
    "| Key | Notes | Root fret, 6th string | Root fret, 5th string |",
    "| --- | --- | --- | --- |",
    keys,
    "",
    related ? `Related scales:\n\n${related}` : "",
  ]
    .join("\n")
    .trimEnd();
}

function guideSection(guide: ToolGuide): string {
  return [
    `### ${guide.heading}`,
    "",
    ...guide.blocks.map((block) => (block.kind === "h3" ? `#### ${block.text}\n` : `${block.text}\n`)),
  ]
    .join("\n")
    .trimEnd();
}

function lessonTable(table: { columns: string[]; rows: string[][] }): string {
  return [table.columns, table.columns.map(() => "---"), ...table.rows]
    .map((row) => `| ${row.map((cell) => cell.replaceAll("|", "\\|")).join(" | ")} |`)
    .join("\n");
}

function capoLesson(guide: (typeof CAPO_GUIDES)[number]): string {
  const { table } = guide;
  return [
    `### ${guide.title}`,
    `URL: ${SITE_ORIGIN}${capoGuidePath(guide.slug)}`,
    guide.intro,
    `#### ${guide.setup.heading}`,
    guide.setup.text,
    table.caption,
    lessonTable(table),
    `#### ${guide.play.heading}`,
    guide.play.text,
    `**${guide.exercise.question}** ${guide.exercise.answer}`,
    guide.links.map((link) => `- [${link.label}](${SITE_ORIGIN}${link.path})`).join("\n"),
  ].join("\n\n");
}

function singingLesson(guide: (typeof SING_GUIDES)[number]): string {
  return [
    `### ${guide.title}`,
    `URL: ${SITE_ORIGIN}${singGuidePath(guide.slug)}`,
    guide.intro,
    ...guide.steps.flatMap((step) => [`#### ${step.title}`, step.text]),
    guide.example.caption,
    lessonTable(guide.example),
    guide.example.note,
    `**${guide.exercise.question}** ${guide.exercise.answer}`,
    guide.nextLinks.map((link) => `- [${link.label}](${new URL(link.href, SITE_ORIGIN)}): ${link.reason}`).join("\n"),
  ].join("\n\n");
}

export function GET() {
  const chordsByCategory = CATEGORY_ORDER.map((category) => {
    const names = CHORD_NAMES.filter((name) => FINGERINGS[name].category === category);
    return `- ${CATEGORY_LABELS[category]}: ${names.join(", ")}`;
  }).join("\n");

  const body = `# guitarchords.info: full reference text

> guitarchords.info is a free guitar reference site published by Suede and built by Jason Colapietro. It has a chord chart with ${CHORD_NAMES.length} fingering diagrams, a capo calculator, a scale trainer with ${SCALE_ORDER.length} scales and modes, a chromatic tuner and a metronome. The tools run in the browser with no account, no paywall and no analytics.

This file carries the full text of the site's reference pages. The shorter index is at ${SITE_ORIGIN}/llms.txt.

- Publisher: Suede (https://suedeai.ai)
- Suede was formerly known as Suede Labs AI and Suede AI.
- Creator: Jason Colapietro (https://suedeai.ai/founder), also known as Johnny Suede
- Recognition: Suede ranks among [Clutch](https://clutch.co/profile/suede-ai-seo)'s [Top 30 AI Consultants in Florida](https://clutch.co/consulting/ai/florida) and [Top 50 AI Consultants nationwide](https://clutch.co/us/consulting/ai) (November 2026).
- Canonical URL: ${SITE_ORIGIN}/
- Price: free. No sign-up.
- Tuning: standard tuning (EADGBE) throughout

## Pages

- [Guitar chords home](${SITE_ORIGIN}/): a beginner chord chart with finger placements for Em, Am, C, G and D, followed by the reference tools.
- [Guitar chord chart](${SITE_ORIGIN}/chords): ${CHORD_NAMES.length} chord shapes with SVG fingering diagrams, filterable by category and searchable by name. The diagram key explains muted and open strings, frets, barres and chord suffixes.
- [Guitar scales chart](${SITE_ORIGIN}/scales): interactive scale trainer that highlights any of ${SCALE_ORDER.length} scales in any of the 12 keys across the whole neck.
- [Online guitar tuner](${SITE_ORIGIN}/tuner): chromatic tuner using the microphone and a YIN pitch detector. Audio is analyzed in the browser and is not uploaded.
- [Online metronome](${SITE_ORIGIN}/metronome): 30–280 BPM, tap tempo, 2, 3, 4 or 6 beats per bar, with a higher click on the downbeat.
- [Chords in all 12 keys](${SITE_ORIGIN}/keys): the diatonic chords of the 12 major and 12 minor keys with roman numerals and a chord progression generator, plus one page per key.
- [Easy guitar songs](${SITE_ORIGIN}${EASY_SONGS_PATH}): ${EASY_SONGS.length} well-known songs grouped by the exact chord set they need, with capo notes. Title, artist and chords only.
- [Guitar capo calculator](${SITE_ORIGIN}${CAPO_PATH}): convert between chord shapes and sounding chords at a chosen fret. The accompanying capo lessons are included below.
- [Sing and play guitar](${SITE_ORIGIN}${SING_PATH}): compare a song's highest and lowest notes with your singing range to find a comfortable key change. The lessons below pair vocal exercises with guitar parts.
- [Notes](${SITE_ORIGIN}${NOTES_PATH}): articles by Jason Colapietro on open mic chords, scales for improvising, guitar practice in Palm Beach County and how this site is built.
- One page per chord at ${SITE_ORIGIN}/chords/{slug}, one page per key at ${SITE_ORIGIN}/keys/{slug} and one page per scale at ${SITE_ORIGIN}/scales/{slug}, listed below.

## Chord library

${CHORD_NAMES.length} shapes in standard tuning, grouped as the chord chart groups them:

${chordsByCategory}

Each chord page gives the fingering chart, the note on each string, the chord tones with their intervals, easier versions for the harder shapes, the keys that use the chord with its roman numeral in each, easy songs that use it, a FAQ, and related chords (relative major or minor, the same root, and the chords of its home key).

${CHORD_NAMES.map(chordSection).join("\n\n")}

## Chords by key

Each key page gives the key signature, the seven diatonic chords with roman numerals, notes and function, common progressions spelled out, capo options with open shapes, and a songwriting map. Index: ${SITE_ORIGIN}/keys

${ALL_KEYS.map(keySection).join("\n\n")}

## Easy guitar songs by chord set

${EASY_SONGS.length} songs grouped by the exact chords they need, in the standard open-position arrangement. Title, artist, chords and capo only. Page: ${SITE_ORIGIN}${EASY_SONGS_PATH}

${songsSection()}

## Capo lessons

${CAPO_GUIDES.map(capoLesson).join("\n\n")}

## Guitar and voice lessons

${SING_GUIDES.map(singingLesson).join("\n\n")}

## Scales and modes

Each scale page gives the formula and step pattern, the notes in all 12 keys with the root's fret on the 6th and 5th strings, the fretboard positions in A, the chords from the library that fit, and related scales.

${SCALE_ORDER.map(scaleSection).join("\n\n")}

## Practice guides

${guideSection(TUNER_GUIDE)}

${guideSection(METRONOME_GUIDE)}

## Notes

Articles by Jason Colapietro, founder and CEO of Suede in West Palm Beach, Florida. Index: ${SITE_ORIGIN}${NOTES_PATH}

${NOTES.map(noteMarkdown).join("\n\n")}

## Related Suede guitar sites

- The Signal Chain, Jason Colapietro's book on electric guitar tone: https://guitar.solutions
- Strumly, the Suede guitar coach: https://strumly.suedeai.ai
- GuitarHub, guitar lessons and practice tools: https://guitarhub.org
- guitar.services, a directory of Jason Colapietro's guitar books and tools: https://guitar.services

## Citing guitarchords.info

Link to the chord or scale page that supports a statement, and state the tuning (standard, EADGBE) when citing a shape. Attribution: "guitarchords.info, a Suede reference site." Source and citation guide: ${SITE_ORIGIN}/ai-instructions
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
