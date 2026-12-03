import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/Breadcrumb";
import { PracticeLinks } from "@/components/PracticeLinks";
import { breadcrumbJsonLd, crumbUrl, trailFor } from "@/lib/breadcrumbs";
import { chordPath } from "@/lib/chords/pages";
import { keywordsFor } from "@/lib/keywords";
import { ALL_KEYS, bestKeyFor } from "@/lib/music/keys";
import {
  CHORD_PACKS,
  EASY_SONGS,
  EASY_SONGS_PATH,
  songId,
  songsByChordSet,
  songsForPack,
  type EasySong,
} from "@/lib/songs/easy-songs";
import { fitTitle, webPageJsonLd } from "@/lib/seo";

const TITLE = fitTitle(["Easy Guitar Songs by Chord Set, With Diagrams and Capo Notes"]);
const DESCRIPTION =
  "Find easy guitar songs from the chords you know. Compare two-, three- and four-chord sets, check capo frets and try a two-bar picking exercise with Em and G.";
const URL = crumbUrl(EASY_SONGS_PATH);
const GUITARHUB_EASY_SONGS = "https://guitarhub.org/easy-guitar-songs-to-learn";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: keywordsFor("/easy-songs"),
  alternates: { canonical: URL },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "guitarchords.info: easy guitar songs grouped by chord set",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/opengraph-image"],
  },
};

const BREADCRUMB_TRAIL = trailFor("Easy Guitar Songs", EASY_SONGS_PATH);
const BREADCRUMB_JSON_LD = breadcrumbJsonLd(BREADCRUMB_TRAIL);
const PAGE_JSON_LD = webPageJsonLd({ path: EASY_SONGS_PATH, name: TITLE, description: DESCRIPTION });

const H2_STYLE = {
  fontFamily: "var(--font-display)",
  fontSize: "var(--text-xl)",
  margin: 0,
  letterSpacing: "-0.01em",
} as const;
const TABLE_STYLE = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: "var(--text-sm)",
  color: "var(--color-text-muted)",
} as const;
const CELL_STYLE = {
  textAlign: "left",
  verticalAlign: "top",
  padding: "0.5rem 0.75rem 0.5rem 0",
  borderBottom: "1px solid var(--color-rule-muted)",
} as const;
const HEAD_STYLE = {
  ...CELL_STYLE,
  fontFamily: "var(--font-mono)",
  fontSize: "var(--text-mono-eyebrow)",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  color: "var(--color-text-dim)",
  fontWeight: 400,
} as const;
const MUTED = { margin: 0, color: "var(--color-text-muted)", maxWidth: "62ch" } as const;
const LIST = {
  margin: 0,
  paddingLeft: "1.1rem",
  display: "grid",
  gap: "var(--space-2)",
  fontSize: "var(--text-sm)",
  color: "var(--color-text-muted)",
} as const;

function ChordLinks({ chords }: { chords: readonly string[] }) {
  return (
    <>
      {chords.map((c, i) => (
        <span key={c}>
          {i > 0 ? " " : ""}
          <Link href={chordPath(c)} className="link" style={{ fontFamily: "var(--font-mono)" }}>
            {c}
          </Link>
        </span>
      ))}
    </>
  );
}

/** The key a capo'd song sounds in: the shapes' key moved up by the capo. */
function soundingKey(song: EasySong) {
  const { key } = bestKeyFor(song.chords);
  const pc = (key.tonicPc + (song.capo ?? 0)) % 12;
  return { shapes: key, sounds: ALL_KEYS.find((k) => k.mode === key.mode && k.tonicPc === pc) ?? key };
}

function KeyNote({ chords }: { chords: readonly string[] }) {
  const { key, outside } = bestKeyFor(chords);
  if (outside.length > 1) return <>includes chords outside a single diatonic key</>;
  return (
    <>
      {outside.length === 0 ? "all in " : ""}
      <Link href={key.path} className="link">
        {key.name}
      </Link>
      {outside.length === 1 ? ` plus ${outside[0]}` : ""}
    </>
  );
}

export default function EasySongsPage() {
  const groups = songsByChordSet();
  const capoSongs = EASY_SONGS.filter((s) => s.capo);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PAGE_JSON_LD) }} />
      <Breadcrumb trail={BREADCRUMB_TRAIL} widthClassName="max-w-6xl" />
      <article
        className="mx-auto max-w-6xl px-6"
        style={{ paddingTop: "var(--space-6)", display: "flex", flexDirection: "column", gap: "var(--space-8)" }}
      >
        <header style={{ display: "grid", gap: "var(--space-3)" }}>
          <span className="eyebrow eyebrow--red">
            <span aria-hidden>◆</span>&nbsp;&nbsp;Songs · Chord-first lookup
          </span>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)", margin: 0, letterSpacing: "-0.01em" }}>
            Easy guitar songs to learn, sorted by chord set
          </h1>
          <p style={{ ...MUTED, fontSize: "var(--text-base)" }}>
            Pick the shapes you already know and find a song to play with them. These {EASY_SONGS.length} songs
            are grouped by the chords in their open-position arrangements. Open a diagram to learn a shape,
            or try the <a className="link" href="#picking-pattern">two-bar picking exercise</a> before you try the song.
          </p>
        </header>

        <section aria-labelledby="packs-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="packs-heading" style={H2_STYLE}>
            Know these chords? Play these songs
          </h2>
          <div style={{ overflowX: "auto" }}>
            <table style={TABLE_STYLE}>
              <thead>
                <tr>
                  <th scope="col" style={HEAD_STYLE}>Chord pack</th>
                  <th scope="col" style={HEAD_STYLE}>Chords</th>
                  <th scope="col" style={HEAD_STYLE}>Songs you can play</th>
                </tr>
              </thead>
              <tbody>
                {CHORD_PACKS.map((pack) => (
                  <tr key={pack.label}>
                    <th scope="row" style={{ ...CELL_STYLE, fontWeight: 400, color: "var(--color-text)" }}>
                      {pack.label}
                    </th>
                    <td style={{ ...CELL_STYLE, whiteSpace: "nowrap" }}>
                      <ChordLinks chords={pack.chords} />
                    </td>
                    <td style={CELL_STYLE}>
                      {songsForPack(pack.chords).map((s, i) => (
                        <span key={s.title}>
                          {i > 0 ? ", " : ""}
                          <a href={`#${songId(s)}`} className="link">
                            {s.title}
                          </a>
                          {s.capo ? ` (capo ${s.capo})` : ""}
                        </span>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="sets-heading" style={{ display: "grid", gap: "var(--space-6)" }}>
          <div style={{ display: "grid", gap: "var(--space-2)" }}>
            <h2 id="sets-heading" style={H2_STYLE}>
              Songs by chord set
            </h2>
            <p style={MUTED}>
              Smallest sets first. Each set names the{" "}
              <Link href="/keys" className="link">
                key chart
              </Link>{" "}
              that holds its chords, so you can see the progression behind the song.
            </p>
          </div>
          {groups.map((group) => (
            <div
              key={group.id}
              id={group.id}
              style={{ display: "grid", gap: "var(--space-2)", borderTop: "1px solid var(--color-rule-muted)", paddingTop: "var(--space-4)" }}
            >
              <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "var(--text-lg)", color: "var(--color-text)" }}>
                {group.chords.join(" ")}
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-mono-eyebrow)", color: "var(--color-text-dim)", marginLeft: "0.75rem" }}>
                  {group.chords.length} chords
                </span>
              </h3>
              <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--color-text-muted)" }}>
                Chords: <ChordLinks chords={group.chords} />. Key chart: <KeyNote chords={group.chords} />.
              </p>
              <ul style={LIST}>
                {group.songs.map((s) => (
                  <li key={s.title} id={songId(s)}>
                    <span style={{ color: "var(--color-text)" }}>{s.title}</span>
                    {`, ${s.artist}`}
                    {s.capo ? ` · capo ${s.capo}` : ""}
                    {` · first appearance: ${s.chords.join(" ")}`}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section id="picking-pattern" aria-labelledby="tab-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="tab-heading" style={H2_STYLE}>From a chord chart to a two-bar picking pattern</h2>
          <p style={MUTED}>
            This original exercise uses <Link href={chordPath("Em")} className="link">Em</Link> and{" "}
            <Link href={chordPath("G")} className="link">G</Link>. Hold each shape for four beats.
            A chord chart shows which strings belong to the shape. Guitar tabs also show which
            string to pick next. Try making that choice yourself, playing one note per beat
            from the thick low E string toward the open G string.
          </p>
          <p style={MUTED}>
            For Em, pick low E open, A at fret 2, D at fret 2, then open G. For G, play low E at fret 3,
            A at fret 2, open D, then open G. Keep the A-string note under your finger when you change shapes.
            Try the same string order on the G and Em changes in your chosen song.
          </p>
          <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "var(--text-lg)" }}>
            Easy guitar tabs to learn on two strings
          </h3>
          <p style={MUTED}>
            Start with <a className="link" href="https://guitarnotation.com/tabs/hot-cross-buns">GuitarNotation’s beginner arrangement of “Hot Cross Buns”</a>.
            Its melody uses open high E and frets 3 and 1 on the B string. Open the{" "}
            <a className="link" href="https://guitarnotation.com/tabs/hot-cross-buns.txt">free six-line tab</a>
            {" "}and follow the first three numbers as you pick. Once you can read a single melody, try the{" "}
            <a className="link" href="https://strumly.suedeai.ai/book/lessons/lesson-smells-like-teen-spirit#lesson-the-drills">original power-chord drills in Strumly’s song workshop</a>.
            Numbers stacked above one another sound together.
          </p>
        </section>

        <section aria-labelledby="capo-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="capo-heading" style={H2_STYLE}>
            Capo notes
          </h2>
          <p style={MUTED}>
            A capo keeps the easy open shapes while the song sounds in the recorded key. Clamp it at the fret
            shown, then play the shapes as written. Use the{" "}
            <Link href="/capo#calculator" className="link">capo calculator</Link> to check the chord names
            a bandmate playing without a capo would use.
          </p>
          <ul style={LIST}>
            {capoSongs.map((s) => {
              const { shapes, sounds } = soundingKey(s);
              return (
                <li key={s.title}>
                  <a href={`#${songId(s)}`} className="link">
                    {s.title}
                  </a>
                  {`: capo ${s.capo}. The shapes come from `}
                  <Link href={shapes.path} className="link">
                    {shapes.name}
                  </Link>
                  {" and sound in "}
                  <Link href={sounds.path} className="link">
                    {sounds.name}
                  </Link>
                  .
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="practice-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="practice-heading" style={H2_STYLE}>
            How to learn a song from its chords
          </h2>
          <ol style={{ ...LIST, fontSize: "var(--text-base)", maxWidth: "70ch" }}>
            <li>Learn each chord in the set from its diagram until it rings clean with no buzzing strings.</li>
            <li>
              Drill the changes in pairs, in the order the song plays them. Each chord page lists which fingers stay
              put between shapes.
            </li>
            <li>
              Set the{" "}
              <Link href="/metronome" className="link">
                metronome
              </Link>{" "}
              slow, strum four down-strokes per chord, and change on beat one.
            </li>
            <li>
              Tune with the{" "}
              <Link href="/tuner" className="link">
                tuner
              </Link>{" "}
              and play along with the recording once the changes land in time.
            </li>
            <li>
              To add the vocal, <Link href="/sing-and-play/find-your-starting-note" className="link">find your starting note on the guitar</Link>
              {" "}and sing the first phrase over one strum.
            </li>
          </ol>
          <p style={{ ...MUTED, fontSize: "var(--text-sm)" }}>
            Want songs ranked from first-week easy to next-step? GuitarHub sorts them by tier in{" "}
            <a className="link" href={GUITARHUB_EASY_SONGS} target="_blank" rel="noopener noreferrer">
              easy guitar songs to learn
            </a>
            . For chord-change drills, see the{" "}
            <a className="link" href="https://strumly.suedeai.ai/guides/learn-guitar-with-easy-songs" target="_blank" rel="noopener noreferrer">
              one-song practice plan on Strumly
            </a>
            . Writing your own song with these chords? Start from the{" "}
            <Link href="/keys" className="link">
              chords in all 12 keys
            </Link>
            .
          </p>
        </section>

        <PracticeLinks />
      </article>
    </>
  );
}
