// Title, description, FAQ and songwriting text for the key pages under /keys.
//
// Each sentence names chords computed for that key in lib/music/keys.ts, so
// the C major page says "G pulls back to C" and the E minor page says "B
// pulls back to Em" without a line written per key.

import {
  capoOptions,
  harmonicMinorDominant,
  progressionsFor,
  relativeKey,
  signatureText,
  type MusicKey,
} from "./keys";
import { fitDescription, fitTitle, titleCase, type FaqItem } from "../seo";

export function keyTitle(key: MusicKey): string {
  const name = titleCase(key.name);
  return fitTitle([
    `Chords in the Key of ${name}: Progressions & Capo Chart`,
    `Chords in the Key of ${name}: Progressions & Capo`,
    `${name} Key Chords: Progressions, Capo & Songwriting`,
  ]);
}

export function keyDescription(key: MusicKey): string {
  const chords = key.chords.map((c) => c.name).join(" ");
  const progs = progressionsFor(key).length;
  return fitDescription([
    `The 7 chords in ${key.name} (${chords}) with roman numerals and diagrams, ${progs} common progressions, capo shapes and tips for writing songs in the key.`,
    `The 7 chords in ${key.name} (${chords}) with roman numerals, chord diagrams, ${progs} common progressions, capo shapes and songwriting tips for the key.`,
    `The 7 chords in the key of ${key.name} (${chords}) with roman numerals, chord diagrams, ${progs} progressions, capo shapes and songwriting tips.`,
    `The 7 chords in the key of ${key.name} (${chords}) with numerals, diagrams, ${progs} common progressions, capo shapes and tips for writing.`,
    `The 7 chords in ${key.name} (${chords}): roman numerals, diagrams, ${progs} common progressions, capo shapes and songwriting tips.`,
  ]);
}

function listText(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** Chord name for a scale degree, 1 to 7. */
function at(key: MusicKey, degree: number): string {
  return key.chords[degree - 1].name;
}

export interface WritingTip {
  heading: string;
  text: string;
}

/** "How to write with this key": what each chord does, named for this key. */
export function writingTips(key: MusicKey): WritingTip[] {
  if (key.mode === "major") {
    const [I, ii, iii, IV, V, vi, vii] = [1, 2, 3, 4, 5, 6, 7].map((d) => at(key, d));
    return [
      { heading: `Home is ${I}`, text: `Open the verse on ${I} and land the chorus on ${I}. A line that ends on ${I} sounds finished; a song that ends there sounds resolved.` },
      { heading: `${V} pulls back to ${I}`, text: `${V} is the dominant. ${V} to ${I} at the end of a line is a cadence. Stop on ${V} instead and the line stays open, which pushes the listener into the next one.` },
      { heading: `${ii} and ${IV} set up ${V}`, text: `${ii} and ${IV} are the predominant chords: ${ii}–${V}–${I} and ${IV}–${V}–${I} both drive home. ${IV} straight to ${I} is the softer plagal ending.` },
      { heading: `${vi} for the darker verse`, text: `${vi} is the relative minor, built from the same notes. Start the verse on ${vi} (${vi}–${IV}–${I}–${V}) and move the chorus to ${I} (${I}–${V}–${vi}–${IV}): same four chords, a lift you can hear.` },
      { heading: `${iii} and ${vii} as color`, text: `${iii} shares two notes with ${I} and can stand in for it. ${vii} is tense and short-lived: use it as a passing chord into ${I}, or play ${V} in its place, since ${V} holds two of its three notes.` },
      { heading: "Song structure in this key", text: `A common map: verse on ${vi}–${IV}–${I}–${V}, pre-chorus on ${ii}–${IV}–${V}, chorus on ${I}–${V}–${vi}–${IV}, bridge opening on ${IV} or ${ii} and ending on ${V} to hand back to the chorus.` },
    ];
  }
  const [i, ii, III, iv, v, VI, VII] = [1, 2, 3, 4, 5, 6, 7].map((d) => at(key, d));
  const V = harmonicMinorDominant(key)?.name ?? v;
  return [
    { heading: `Home is ${i}`, text: `Open and close on ${i}. A minor key sounds settled on its own tonic chord, darker than the relative major's home.` },
    { heading: `Borrow ${V} for a stronger pull`, text: `The natural ${v} pulls home gently. For a cadence that clearly resolves, play ${V}, the major V from ${key.tonic} harmonic minor: ${iv}–${V}–${i}. The Andalusian cadence (${i}–${VII}–${VI}–${V}) ends on it.` },
    { heading: `${VI} and ${VII} climb back to ${i}`, text: `${VI}–${VII}–${i} is the rock climb home, used at the end of choruses. ${VII} to ${i} rises by a whole step and sounds driving rather than final.` },
    { heading: `${III} lifts the chorus`, text: `${III} is the home chord of the relative major. Moving a chorus onto ${III} brightens the song without changing key: verse on ${i}–${VI}–${III}–${VII}, chorus starting on ${III}.` },
    { heading: `${ii} as tension`, text: `${ii} is the diminished chord of the key. Use it as a brief passing chord before ${v} or ${V}, not as a place to rest.` },
    { heading: "Song structure in this key", text: `A common map: verse on ${i}–${iv}–${v}, pre-chorus on ${VI}–${VII}, chorus on ${i}–${VI}–${III}–${VII}, bridge on ${iv}–${VI}–${V} to set up the return.` },
  ];
}

export function keyFaq(key: MusicKey): FaqItem[] {
  const rel = relativeKey(key);
  const chords = key.chords.map((c) => `${c.name} (${c.numeral})`);
  const progs = progressionsFor(key).slice(0, 3);
  const capos = capoOptions(key);
  const items: FaqItem[] = [
    {
      question: `What chords are in the key of ${key.name}?`,
      answer: `The seven chords in ${key.name} are ${listText(chords)}. They are built on the notes of the ${key.name} scale: ${key.scale.join(", ")}.`,
    },
    {
      question: `What is the relative ${rel.mode} of ${key.name}?`,
      answer: `${rel.name}. It uses the same notes and the same seven chords, with ${rel.chords[0].name} as home instead of ${key.chords[0].name}. Both keys have ${signatureText(key)}.`,
    },
    {
      question: `What are common chord progressions in ${key.name}?`,
      answer: `${listText(progs.map((p) => `${p.def.label} (${p.chords.map((c) => c.name).join(" ")})`))}.`,
    },
  ];
  const withCapo = capos.filter((o) => o.capo > 0);
  if (withCapo.length) {
    items.push({
      question: `How do you play in ${key.name} with a capo?`,
      answer: `${withCapo
        .map((o, idx) => `${idx === 0 ? "Put a capo at fret" : "or at fret"} ${o.capo} and play ${o.shapeKey.name} shapes (${o.pairs.map((p) => p.shape).join(" ")})`)
        .join(", ")}. The shapes sound as ${withCapo[0].pairs.map((p) => p.sounds).join(" ")} in ${key.name}.`,
    });
  }
  return items;
}
