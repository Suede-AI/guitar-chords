import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/Breadcrumb";
import { PracticeLinks } from "@/components/PracticeLinks";
import { breadcrumbJsonLd, crumbUrl, trailFor } from "@/lib/breadcrumbs";
import { keywordsFor } from "@/lib/keywords";
import { MAJOR_KEYS, MINOR_KEYS, progressionsFor, relativeKey, type MusicKey } from "@/lib/music/keys";
import { fitTitle, webPageJsonLd } from "@/lib/seo";
import { ProgressionPicker, type PickerKey } from "./ProgressionPicker";

const TITLE = fitTitle(["Chords in All 12 Keys: Songwriting Chord & Progression Chart"]);
const DESCRIPTION =
  "Diatonic chords for all 12 major and 12 minor keys with roman numerals, a chord progression generator, capo shapes and songwriting tips. Free, no sign-up.";
const URL = crumbUrl("/keys");

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: keywordsFor("/keys"),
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
        alt: "guitarchords.info: chords in all 12 major and minor keys",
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

const BREADCRUMB_TRAIL = trailFor("Chords by Key", "/keys");
const BREADCRUMB_JSON_LD = breadcrumbJsonLd(BREADCRUMB_TRAIL);
const PAGE_JSON_LD = webPageJsonLd({ path: "/keys", name: TITLE, description: DESCRIPTION, type: "CollectionPage" });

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
  padding: "0.45rem 0.6rem 0.45rem 0",
  borderBottom: "1px solid var(--color-rule-muted)",
  whiteSpace: "nowrap",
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

function pickerKeys(): PickerKey[] {
  return [...MAJOR_KEYS, ...MINOR_KEYS].map((key) => ({
    slug: key.slug,
    name: key.name,
    path: key.path,
    progressions: progressionsFor(key).map((p) => ({
      id: p.def.id,
      label: p.def.label,
      use: p.def.use,
      chords: p.chords.map((c) => ({ numeral: c.numeral, name: c.name, path: c.path })),
    })),
  }));
}

function KeyTable({ keys, caption }: { keys: readonly MusicKey[]; caption: string }) {
  const numerals = keys[0].chords.map((c) => c.numeral);
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={TABLE_STYLE}>
        <caption className="eyebrow" style={{ textAlign: "left", paddingBottom: "var(--space-2)" }}>
          {caption}
        </caption>
        <thead>
          <tr>
            <th scope="col" style={HEAD_STYLE}>Key</th>
            {numerals.map((n) => (
              <th key={n} scope="col" style={HEAD_STYLE}>
                {n}
              </th>
            ))}
            <th scope="col" style={HEAD_STYLE}>Relative</th>
          </tr>
        </thead>
        <tbody>
          {keys.map((key) => {
            const rel = relativeKey(key);
            return (
              <tr key={key.slug}>
                <th scope="row" style={{ ...CELL_STYLE, fontWeight: 400 }}>
                  <Link href={key.path} className="link">
                    {key.name}
                  </Link>
                </th>
                {key.chords.map((c) => (
                  <td key={c.degree} style={{ ...CELL_STYLE, color: "var(--color-text)" }}>
                    {c.path ? (
                      <Link href={c.path} className="link">
                        {c.name}
                      </Link>
                    ) : (
                      c.name
                    )}
                  </td>
                ))}
                <td style={CELL_STYLE}>
                  <Link href={rel.path} className="link">
                    {rel.name}
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function KeysPage() {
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
            <span aria-hidden>◆</span>&nbsp;&nbsp;Songwriting · Chords by key
          </span>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)", margin: 0, letterSpacing: "-0.01em" }}>
            Chords in all 12 keys: a songwriting chord chart
          </h1>
          <p style={{ color: "var(--color-text-muted)", fontSize: "var(--text-base)", margin: 0, maxWidth: "62ch" }}>
            Each key holds seven chords, one on each note of its scale. Write inside those seven and the song
            sounds like it belongs together. Pick a key below for its chord diagrams, common progressions,
            capo shapes and a songwriting map, or use the generator to spell a progression in any key.
          </p>
        </header>

        <section aria-labelledby="generator-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="generator-heading" style={H2_STYLE}>
            Chord progression generator
          </h2>
          <p style={{ margin: 0, color: "var(--color-text-muted)", maxWidth: "62ch" }}>
            Choose a key and a progression. The chords update in place, and each one links to its diagram.
          </p>
          <ProgressionPicker keys={pickerKeys()} />
        </section>

        <section aria-labelledby="loop-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="loop-heading" style={H2_STYLE}>Turn a four-chord loop into a verse and chorus</h2>
          <p style={{ margin: 0, color: "var(--color-text-muted)", maxWidth: "68ch" }}>
            Choose C major and I–V–vi–IV in the generator. At 72 BPM, strum C, G, Am and F for one bar each.
            Use those same four bars twice. Change the rhythm and the place where the melody lands to give the
            second pass a chorus of its own.
          </p>
          <ol style={{ margin: 0, paddingLeft: "1.25rem", display: "grid", gap: "var(--space-2)", maxWidth: "68ch" }}>
            <li><strong>Verse, bars 1–4.</strong> Play once on beat one of each bar. Start your vocal on
              beat two. End the fourth bar on A, a chord tone of F, and leave beat four empty.</li>
            <li><strong>Chorus, bars 5–8.</strong> Bring the voice and guitar in together on beat one.
              Strum on all four beats. Sing C as you arrive at the final F chord, then hold that note
              into the next C chord. It moves from the fifth of F to the root of C.</li>
          </ol>
          <p style={{ margin: 0, color: "var(--color-text-muted)", maxWidth: "68ch" }}>
            Try G major in the generator. The chords become G, D, Em and C. Move the chorus landing note
            to G to keep its role in the harmony. For a longer form, use{" "}
            <a className="link" href="https://guitarhub.org/how-to-write-a-song-on-guitar">GuitarHub’s song-drafting lesson</a>{" "}
            or compare <a className="link" href="https://suede.social/guides/songwriting-tips">song structure templates on Suede Social</a>.
          </p>
        </section>

        <section aria-labelledby="numerals-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="numerals-heading" style={H2_STYLE}>
            How roman numerals work
          </h2>
          <p style={{ margin: 0, color: "var(--color-text-muted)", maxWidth: "62ch" }}>
            A numeral names a chord by its scale degree, so one progression works in any key. Upper case is
            major, lower case is minor, and ° marks the diminished chord. In a major key the pattern is
            always I ii iii IV V vi vii°; in a natural minor key it is i ii° III iv v VI VII. Learn a
            progression as numerals once and move it to whichever key suits your voice.
          </p>
        </section>

        <section aria-labelledby="major-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="major-heading" style={H2_STYLE}>
            Major keys
          </h2>
          <KeyTable keys={MAJOR_KEYS} caption="Diatonic chords, circle-of-fifths order" />
        </section>

        <section aria-labelledby="minor-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="minor-heading" style={H2_STYLE}>
            Minor keys
          </h2>
          <KeyTable keys={MINOR_KEYS} caption="Natural minor, the relative minor of each major key above" />
        </section>

        <section aria-labelledby="more-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="more-heading" style={H2_STYLE}>
            Pick a key that fits your voice
          </h2>
          <p style={{ margin: 0, color: "var(--color-text-muted)", maxWidth: "62ch" }}>
            Note the lowest and highest pitches you can sing comfortably. If you need to measure them, try the{" "}
            <a className="link" href="https://sing.suedeai.ai/range" target="_blank" rel="noopener noreferrer">
              Suede Sing range test
            </a>
            . Use the{" "}
            <Link className="link" href="/sing-and-play#range-calculator">vocal range calculator</Link>
            {" "}to see how far a melody can move and still fit your voice. Then learn how to{" "}
            <Link className="link" href="/capo/lower-a-song-for-a-singer">
              lower a song with a capo
            </Link>
            . For progressions worked through as full
            lessons, read the{" "}
            <a className="link" href="https://strumly.suedeai.ai/guides/chord-progressions-for-songwriting" target="_blank" rel="noopener noreferrer">
              eight songwriting loops on Strumly
            </a>
            . For songs to learn with these chords, see the{" "}
            <Link href="/easy-songs" className="link">
              easy songs by chord set
            </Link>
            .
          </p>
        </section>

        <PracticeLinks />
      </article>
    </>
  );
}
