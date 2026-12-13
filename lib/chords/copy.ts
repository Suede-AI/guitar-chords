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
  const data = chordPageData(name);
  const prefix = `${titleCase(data.displayName)} Guitar Chord${aliasOf(name)}`;
  if (data.displayName === name) {
    return fitTitle([`${prefix}: ${titleCase(data.longName)} Diagram, Notes & Keys`]);
  }
  return fitTitle([
    ...(EASIER_VOICINGS[name]?.length
      ? [`${prefix}: Easy Shapes, Notes & Keys`, `${prefix}: How to Play, Easy Shapes & Keys`]
      : []),
    `${prefix}: Diagram, Notes & Keys`,
    `${prefix}: Diagram, Frets, Notes & Keys`,
    `${prefix}: Fingering Diagram, Notes & Keys`,
  ]);
}

export function chordDescription(name: string): string {
  const data = chordPageData(name);
  const label = `${data.displayName}${aliasOf(name)}`;
  const notes = listText(data.tones.map((tone) => tone.note));
  const omitted = data.tones.filter((tone) => !tone.inShape);
  const lighter = EASIER_VOICINGS[name]?.find((shape) => shape.kind === "same");
  const keys = keysContainingChord(name).slice(0, 2).map(({ key }) => key.name);

  // A C7 diagram, for example, leaves out G. Describe the missing note separately.
  const diagram = `Read the ${data.shape} diagram from low E to high E. The chord tones are ${notes}.`;
  if (omitted.length) {
    return `Play ${label} on guitar in standard tuning. ${diagram} This shape leaves out the note ${listText(omitted.map((tone) => tone.note))}.`;
  }

  const leads = [
    `Play ${label} on guitar in standard tuning.`,
    `Play the ${label} guitar chord in standard tuning.`,
    `Play ${label} on guitar.`,
  ];
  const instructions = [
    `Read ${data.shape} from low E to high E and find the notes ${notes}.`,
    diagram,
  ];
  const tips = lighter
    ? [`Try ${fretString(lighter.frets)} for a lighter fingering.`, `Compare it with the easier ${fretString(lighter.frets)} shape.`]
    : [`See how ${name} fits in ${listText(keys)}.`, `Compare the role of ${name} in ${listText(keys)}.`];
  return fitDescription(instructions.flatMap((text) =>
    leads.flatMap((lead) => tips.map((tip) => `${lead} ${text} ${tip}`)),
  ));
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
