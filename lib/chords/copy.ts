// Title, description and FAQ text for the chord pages under /chords/[chord].
//
// Every sentence is assembled from the chord data, the easier-voicing data,
// the key data and the easy-songs list, so the FAQ a visitor reads and the
// FAQPage JSON-LD built from it state only what those sources hold.

import { chordPageData, shapeFacts, STRING_NAMES } from "./pages";
import { EASIER_VOICINGS, fretString, frettedCount } from "./easier";
import { keysContainingChord } from "../music/keys";
import { songsUsingChord } from "../songs/easy-songs";
import { fitDescription, fitTitle, titleCase, type FaqItem } from "../seo";

const COUNT_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const countWord = (n: number) => COUNT_WORDS[n] ?? String(n);

/** " (Bm)" after "B minor"; nothing for majors, whose symbol is the root letter alone. */
function aliasOf(name: string): string {
  const { displayName, quality } = chordPageData(name);
  return displayName === name || quality === "major" ? "" : ` (${name})`;
}

export function chordTitle(name: string): string {
  const d = titleCase(chordPageData(name).displayName);
  const alias = aliasOf(name);
  return fitTitle([
    `${d} Guitar Chord${alias}: Easy Shapes, Notes & Keys`,
    `${d} Guitar Chord${alias}: How to Play, Easy Shapes & Keys`,
    `${d} Guitar Chord${alias}: Diagram, Easy Shapes, Notes & Keys`,
    `${d} Guitar Chord${alias}: Diagram, Easier Shapes, Notes & Keys`,
    `${d} Guitar Chord${alias}: Shapes, Notes & Keys`,
  ]);
}

/**
 * Description from a lead and optional clauses: the largest set of clauses,
 * kept in order, that lands the sentence within DESCRIPTION_MIN to
 * DESCRIPTION_MAX characters.
 */
function composeDescription(leads: readonly string[], clauses: readonly (readonly [string, boolean])[]): string {
  const candidates: string[] = [];
  for (const lead of leads) {
    const subsets: string[][] = [];
    for (let mask = (1 << clauses.length) - 1; mask > 0; mask -= 1) {
      const picked = clauses.filter(([, required], i) => required || mask & (1 << i));
      subsets.push(picked.map(([text]) => text));
    }
    subsets.sort((a, b) => b.length - a.length);
    for (const parts of subsets) {
      const tail = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
      candidates.push(`${lead}, ${tail}.`);
    }
  }
  return fitDescription(candidates);
}

function easierClause(name: string): string {
  if (!EASIER_VOICINGS[name]?.length) return "finger-by-finger steps";
  return frettedCount(chordPageData(name).fingering.frets) > 4 ? "easier versions without the barre" : "easier one- and two-finger versions";
}

export function chordDescription(name: string): string {
  const data = chordPageData(name);
  const notes = data.tones.map((t) => t.note).join(" ");
  const d = data.displayName;
  const sym = aliasOf(name);
  // [clause, required]: the easier-version and key clauses always ship.
  const clauses: [string, boolean][] = [
    [easierClause(name), true],
    [`chord tones ${notes}`, true],
    [`formula ${data.formula}`, false],
    ["the keys it belongs to", true],
    ...(songsUsingChord(name).length ? [["easy songs that use it", false] as [string, boolean]] : []),
    ["the smoothest chord changes", false],
    ["related chords", false],
  ];
  return composeDescription(
    [
      `How to play ${d}${sym} on guitar: the ${data.shape} diagram`,
      `How to play the ${d}${sym} guitar chord in standard tuning: the ${data.shape} diagram`,
      `${d}${sym} guitar chord in standard tuning (EADGBE): the ${data.shape} fingering diagram`,
    ],
    clauses,
  );
}

function listText(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** "the I in C major, the IV in G major and the V in F major". */
export function keyRolesText(name: string): string {
  return listText(keysContainingChord(name).map((k) => `the ${k.numeral} in ${k.key.name}`));
}

export function chordFaq(name: string): FaqItem[] {
  const data = chordPageData(name);
  const facts = shapeFacts(data.fingering);
  const items: FaqItem[] = [];
  const d = data.displayName;

  const tones = data.tones.map((t) => `${t.note} (${t.intervalName.toLowerCase()})`);
  const omitted = data.tones.filter((t) => !t.inShape);
  items.push({
    question: `What notes are in the ${d} chord?`,
    answer:
      `${d}${aliasOf(name)} has ${countWord(data.tones.length)} notes: ${listText(tones)}. Its formula is ${data.formula}.` +
      (omitted.length ? ` The standard shape leaves out the ${listText(omitted.map((t) => t.intervalName.toLowerCase()))}.` : ""),
  });

  const walk = data.strings
    .map((s, i) => {
      const label = STRING_NAMES[i].split(" ")[0];
      if (s.fret === "x") return `${label} string muted`;
      if (s.fret === "0") return `${label} string open (${s.note})`;
      return `${label} string fret ${s.fret} (${s.note})`;
    })
    .join(", ");
  items.push({
    question: `How do you play ${name} on guitar?`,
    answer: `Play ${data.shape}, read from the low E string to the high E string: ${walk}. The lowest note is ${data.lowestNote}.`,
  });

  const easier = EASIER_VOICINGS[name] ?? [];
  if (easier.length) {
    const first = easier[0];
    const rest = easier.slice(1).map((v) => `${v.label} (${fretString(v.frets)})`);
    items.push({
      question: `Is there an easier way to play ${name}?`,
      answer:
        `Yes. ${first.label} (${fretString(first.frets)}). ${first.how}` +
        (rest.length ? ` Also try ${listText(rest)}.` : ""),
    });
  } else if (frettedCount(data.fingering.frets) <= 4) {
    items.push({
      question: `Is ${name} a hard chord?`,
      answer: `No barre is needed. ${name} uses ${countWord(facts.fretted)} fretted ${facts.fretted === 1 ? "note" : "notes"}${facts.open ? ` and ${countWord(facts.open)} open ${facts.open === 1 ? "string" : "strings"}` : ""}, so the work is clean contact: press just behind each fret and keep fingertips off the neighbouring strings.`,
    });
  }

  const keys = keysContainingChord(name);
  if (keys.length) {
    items.push({
      question: `What key is the ${name} chord in?`,
      answer: `${name} belongs to ${countWord(keys.length)} major and minor keys: it is ${keyRolesText(name)}.`,
    });
  }

  const songs = songsUsingChord(name);
  if (songs.length) {
    items.push({
      question: `What easy songs use the ${name} chord?`,
      answer: `On the guitarchords.info easy songs list, ${name} appears in ${listText(songs.map((s) => `${s.title} by ${s.artist}${s.capo ? ` (capo ${s.capo})` : ""}`))}.`,
    });
  }
  return items;
}
