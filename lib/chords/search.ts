import { rootNameCandidates } from "../music/spelling";
import { parseChordName, QUALITIES } from "./pages";

function normalizeQuery(value: string): string {
  return value.trim().toLowerCase()
    .replaceAll("♯", "#").replaceAll("♭", "b")
    .replace(/^([a-g])[\s-]*sharp/, "$1#")
    .replace(/^([a-g])[\s-]*flat/, "$1b")
    .replace(/(?:seventh|7th)/g, "7")
    .replace(/[\s-]+/g, "");
}

export function chordMatchesQuery(name: string, rawQuery: string): boolean {
  const query = normalizeQuery(rawQuery);
  if (name.toLowerCase().includes(query)) return true;

  const { rootPc, quality } = parseChordName(name);
  const { suffix, longName } = QUALITIES[quality];
  return rootNameCandidates(rootPc).some((root) =>
    (root + suffix).toLowerCase().startsWith(query)
    || normalizeQuery(root + longName).startsWith(query)
  );
}
