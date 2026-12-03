import Link from "next/link";
import { ChordDiagram } from "@/components/ChordDiagram";
import { chordDisplayName, chordPageData, chordPath } from "@/lib/chords/pages";

const STARTER_SHAPES = [
  { name: "Em", cue: "Middle finger on A and ring finger on D, both at fret 2. Strum all six strings." },
  { name: "Am", cue: "Index on B1, middle on D2, ring on G2. Start the strum on the open A string." },
  { name: "C", cue: "Keep index on B1 and middle on D2. Move your ring finger from G2 to A3. Strum from A." },
  { name: "G", cue: "Middle on low E3, index on A2, ring on high E3. Let the open D, G and B strings ring." },
  { name: "D", cue: "Index on G2, ring on B3, middle on high E2. Start on the open D string." },
] as const;

function DiagramLegend() {
  return (
    <p className="max-w-prose text-[var(--color-text-muted)]">
      Read the six vertical strings from left to right, low E to high E (E A D G B e).
      A dot marks the fret to press. An open circle or 0 means play the string open.
      A cross (×) means leave it silent. Counting from the nut, the first space is fret 1.
    </p>
  );
}

function ChordNames() {
  return (
    <dl className="grid gap-2 text-sm text-[var(--color-text-muted)] sm:grid-cols-2 sm:gap-x-8">
      {[
        ["C, Cm", "A plain letter names a major chord. A lowercase m changes the third to make a minor chord."],
        ["G7, Gmaj7, Gm7", "G7 adds a minor seventh to G major. Gmaj7 adds a major seventh. Gm7 combines a minor triad with a minor seventh."],
        ["Dsus2, Dsus4", "Replace the third of D with its second (E) or fourth (G)."],
        ["Bdim", "A diminished triad has a root, minor third and diminished fifth."],
      ].map(([symbols, meaning]) => (
        <div key={symbols}>
          <dt className="font-mono text-[var(--color-text)]">{symbols}</dt>
          <dd>{meaning}</dd>
        </div>
      ))}
      <div>
        <dt><Link className="link font-mono" href={chordPath("E5")}>E5 power chord</Link></dt>
        <dd>Play E and its fifth, B. The shape can double E an octave higher.</dd>
      </div>
      <div>
        <dt className="font-mono text-[var(--color-text)]">Barre</dt>
        <dd>A fingering technique. One finger holds two or more strings at the same fret.</dd>
      </div>
    </dl>
  );
}

export function ChordChartHelp() {
  return (
    <details id="diagram-key" className="border-y border-[var(--color-rule)] py-3">
      <summary className="cursor-pointer font-medium">How to read guitar chords on a diagram</summary>
      <div className="mt-3 grid gap-4">
        <DiagramLegend />
        <ChordNames />
        <Link className="link w-fit" href="/#starter-chart">See five open chord shapes with finger placements</Link>
      </div>
    </details>
  );
}

export function BeginnerChordChart() {
  return (
    <section id="starter-chart" aria-labelledby="starter-chart-heading" className="mx-auto mt-8 grid max-w-6xl gap-4 px-6">
      <h2 id="starter-chart-heading" className="font-display text-[length:var(--text-xl)]">Guitar chords for beginners</h2>
      <DiagramLegend />
      <p className="max-w-prose text-[var(--color-text-muted)]">
        In these finger cues, B1 means B string, fret 1. Finger numbers start at
        the index (1), then middle (2), ring (3) and little finger (4).
        Try these five open shapes in order, picking one string at a time to hear which notes ring clearly.
      </p>
      <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {STARTER_SHAPES.map(({ name, cue }) => (
          <li key={name} className="grid content-start gap-2">
            <Link href={chordPath(name)} className="block" aria-label={`Open the ${chordDisplayName(name)} chord page`}>
              <ChordDiagram chord={name} />
            </Link>
            <p className="sr-only">Frets from low E to high E: {chordPageData(name).strings.map((s) => s.fret === "x" ? "mute" : s.fret === "0" ? "open" : s.fret).join(", ")}.</p>
            <p className="text-sm text-[var(--color-text-muted)]">{cue}</p>
          </li>
        ))}
      </ol>
      <p className="max-w-prose text-[var(--color-text-muted)]">
        Try a two-chord change. Strum Am for four slow beats, then C for four.
        Listen to the open high E through the change and keep the fingers on B1 and D2 in place.
        For a longer practice sequence, use{' '}
        <a className="link" href="https://strumly.suedeai.ai/guides/easy-guitar-chords-for-beginners">Strumly’s beginner guitar chord lesson</a>.
      </p>
      <Link className="link w-fit" href="/chords">Open the full guitar chord chart</Link>
      <details className="border-y border-[var(--color-rule)] py-3">
        <summary className="cursor-pointer font-medium">What do the chord symbols mean?</summary>
        <div className="mt-3"><ChordNames /></div>
      </details>
    </section>
  );
}
