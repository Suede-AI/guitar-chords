// Well-known songs grouped by the exact chord set they need, for /easy-songs.
//
// Title, artist, chords and capo only: no lyrics, no tabs. Chords are the
// standard open-position arrangement, listed in the order the song first
// plays them, so the first chord is the song's home chord. A song goes in
// only when its full chord set is certain. test/keys-songs-easier.test.mjs
// checks that each chord has a page in the chord library.

import { parseChordName } from "../chords/pages";
import { bestKeyFor } from "../music/keys";

export interface EasySong {
  title: string;
  artist: string;
  chords: readonly string[];
  /** Capo fret that matches the recording with these shapes. */
  capo?: number;
}

export const EASY_SONGS: readonly EasySong[] = [
  { title: "Achy Breaky Heart", artist: "Billy Ray Cyrus", chords: ["A", "E"] },
  { title: "La Bamba", artist: "Ritchie Valens", chords: ["C", "F", "G"] },
  { title: "Twist and Shout", artist: "The Beatles", chords: ["D", "G", "A"] },
  { title: "Bad Moon Rising", artist: "Creedence Clearwater Revival", chords: ["D", "A", "G"] },
  { title: "Sweet Home Alabama", artist: "Lynyrd Skynyrd", chords: ["D", "C", "G"] },
  { title: "Love Me Do", artist: "The Beatles", chords: ["G", "C", "D"] },
  { title: "Ring of Fire", artist: "Johnny Cash", chords: ["G", "C", "D"] },
  { title: "Three Little Birds", artist: "Bob Marley and the Wailers", chords: ["A", "D", "E"] },
  { title: "Louie Louie", artist: "The Kingsmen", chords: ["A", "D", "Em"] },
  { title: "Knockin' on Heaven's Door", artist: "Bob Dylan", chords: ["G", "D", "Am", "C"] },
  { title: "Brown Eyed Girl", artist: "Van Morrison", chords: ["G", "C", "D", "Em"] },
  { title: "Zombie", artist: "The Cranberries", chords: ["Em", "C", "G", "D"] },
  { title: "Wagon Wheel", artist: "Old Crow Medicine Show", chords: ["G", "D", "Em", "C"] },
  { title: "I'm Yours", artist: "Jason Mraz", chords: ["G", "D", "Em", "C"], capo: 4 },
  { title: "Jolene", artist: "Dolly Parton", chords: ["Am", "C", "G", "Em"], capo: 4 },
  { title: "Save Tonight", artist: "Eagle-Eye Cherry", chords: ["Am", "F", "C", "G"] },
  { title: "Stand by Me", artist: "Ben E. King", chords: ["A", "F#m", "D", "E"] },
  { title: "Someone Like You", artist: "Adele", chords: ["A", "E", "F#m", "D"] },
  { title: "Fast Car", artist: "Tracy Chapman", chords: ["Cmaj7", "G", "Em", "D"], capo: 2 },
  { title: "Hallelujah", artist: "Leonard Cohen", chords: ["C", "Am", "F", "G", "E7"] },
  { title: "Hey Joe", artist: "The Jimi Hendrix Experience", chords: ["C", "G", "D", "A", "E"] },
];

/** Stable anchor for a song row, e.g. "brown-eyed-girl". */
export function songId(song: EasySong): string {
  return song.title
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export interface ChordSetGroup {
  /** Chord names in scale order from the key's tonic, e.g. ["G", "C", "D"]. */
  chords: string[];
  id: string;
  songs: EasySong[];
}

/** Library chord order inside a set: open majors, then minors, then the rest, as the chord chart lists them. */
const SET_ORDER = ["G", "C", "D", "A", "E", "F", "Em", "Am", "Dm", "F#m", "E7", "Cmaj7"];

function sortSet(chords: readonly string[]): string[] {
  return [...chords].sort((a, b) => {
    const ai = SET_ORDER.indexOf(a);
    const bi = SET_ORDER.indexOf(b);
    return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi) || a.localeCompare(b);
  });
}

export function chordSetId(chords: readonly string[]): string {
  return sortSet(chords)
    .map((c) => c.toLowerCase().replace("#", "-sharp"))
    .join("-");
}

/** A chord set in scale order from the tonic of the key that holds it: G C D, not D C G. */
export function keyOrder(chords: readonly string[]): string[] {
  const { key } = bestKeyFor(chords);
  const degree = (c: string) => {
    const pc = parseChordName(c).rootPc;
    const i = key.chords.findIndex((k) => parseChordName(k.name.replace(/dim$/, "")).rootPc === pc);
    return i < 0 ? 99 : i;
  };
  return sortSet(chords).sort((a, b) => degree(a) - degree(b));
}

/** Songs grouped by identical chord set, smallest sets first. */
export function songsByChordSet(): ChordSetGroup[] {
  const groups = new Map<string, ChordSetGroup>();
  for (const song of EASY_SONGS) {
    const id = chordSetId(song.chords);
    const group = groups.get(id) ?? { chords: keyOrder(song.chords), id, songs: [] };
    group.songs.push(song);
    groups.set(id, group);
  }
  return [...groups.values()].sort(
    (a, b) => a.chords.length - b.chords.length || EASY_SONGS.indexOf(a.songs[0]) - EASY_SONGS.indexOf(b.songs[0]),
  );
}

/** Starter chord packs for the "know these chords?" table. */
export const CHORD_PACKS: readonly { label: string; chords: readonly string[] }[] = [
  { label: "The three-chord rock pack", chords: ["A", "D", "E"] },
  { label: "The G-major campfire pack", chords: ["G", "C", "D", "Em"] },
  { label: "The minor pop pack", chords: ["Am", "C", "G", "F"] },
  { label: "The A-major ballad pack", chords: ["A", "D", "E", "F#m"] },
  { label: "All five open majors", chords: ["G", "C", "D", "A", "E"] },
];

/** Songs whose whole chord set sits inside the pack. */
export function songsForPack(pack: readonly string[]): EasySong[] {
  const set = new Set(pack);
  return EASY_SONGS.filter((song) => song.chords.reduce((ok, c) => ok && set.has(c), true));
}

/** Songs on the list that use a chord. */
export function songsUsingChord(name: string): EasySong[] {
  return EASY_SONGS.filter((song) => song.chords.includes(name));
}

export const EASY_SONGS_PATH = "/easy-songs";

export function songHref(song: EasySong): string {
  return `${EASY_SONGS_PATH}#${songId(song)}`;
}
