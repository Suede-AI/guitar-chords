import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChordDiagram } from "@/components/ChordDiagram";
import { Breadcrumb } from "@/components/Breadcrumb";
import { PracticeLinks } from "@/components/PracticeLinks";
import { breadcrumbJsonLd, crumbUrl, nestedTrailFor } from "@/lib/breadcrumbs";
import { FINGERINGS } from "@/lib/chords/fingerings";
import {
  CHORD_SLUGS,
  chordNameForSlug,
  chordPath,
  chordPageData,
  relatedChords,
  shapeFacts,
  smoothestChanges,
  type ChordChange,
  type RelatedChord,
  type ShapeFacts,
} from "@/lib/chords/pages";
import { scalePath } from "@/lib/music/scale-pages";
import { keysContainingChord } from "@/lib/music/keys";
import { chordDescription, chordFaq, chordTitle } from "@/lib/chords/copy";
import { EASIER_LEADS, EASIER_VOICINGS, fretString, frettedCount } from "@/lib/chords/easier";
import { songHref, songsUsingChord, EASY_SONGS_PATH } from "@/lib/songs/easy-songs";
import { keywordsFor } from "@/lib/keywords";
import { faqJsonLd, webPageJsonLd } from "@/lib/seo";

type Params = { chord: string };

// One static page per entry in the chord library; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return CHORD_SLUGS.map((chord) => ({ chord }));
}

function pageCopy(name: string) {
  const data = chordPageData(name);
  // Chord name first, then the intent people search with; lib/chords/copy.ts
  // fits the title to 50 to 60 characters and the description to 150 to 160.
  return { data, title: chordTitle(name), description: chordDescription(name) };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { chord } = await params;
  const name = chordNameForSlug(chord);
  if (!name) return {};
  const { data, title, description } = pageCopy(name);
  const url = crumbUrl(data.path);
  return {
    title: { absolute: title },
    description,
    keywords: keywordsFor("/chords/[chord]"),
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${data.displayName} guitar chord fingering diagram on guitarchords.info`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/opengraph-image"],
    },
  };
}

const TABLE_STYLE = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: "var(--text-sm)",
  color: "var(--color-text-muted)",
} as const;
const CELL_STYLE = {
  textAlign: "left",
  padding: "0.45rem 0.75rem 0.45rem 0",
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
const H2_STYLE = {
  fontFamily: "var(--font-display)",
  fontSize: "var(--text-xl)",
  margin: 0,
  letterSpacing: "-0.01em",
} as const;

const FINGERINGS_HAS = (name: string) => Boolean(FINGERINGS[name]);

const COUNT_WORDS = ["no", "one", "two", "three", "four", "five", "six"] as const;
const countWord = (n: number) => COUNT_WORDS[n] ?? String(n);
const plural = (n: number, one: string, many: string) => `${countWord(n)} ${n === 1 ? one : many}`;

/** One sentence describing the shape, read off its frets. */
function shapeSentence(name: string, facts: ShapeFacts): string {
  const parts = [`${name} sounds ${plural(facts.sounded, "string", "strings")}`];
  if (facts.muted > 0) parts[0] += ` with ${plural(facts.muted, "string", "strings")} muted`;
  const fretted = plural(facts.fretted, "fretted position", "fretted positions");
  const where = facts.span
    ? facts.span.low === facts.span.high
      ? `all at fret ${facts.span.low}`
      : `between frets ${facts.span.low} and ${facts.span.high}`
    : "";
  const open = facts.open > 0 ? `, plus ${plural(facts.open, "open string", "open strings")}` : "";
  return `${parts[0]}: ${fretted} ${where}${open}.`.replace(/ +/g, " ").replace(" .", ".");
}

function changeLabel(c: ChordChange): string {
  const held = c.held.map((h) => `${h.string.split(" ")[0]} string fret ${h.fret}`).join(", ");
  const added = `${plural(c.added, "new position", "new positions")} to fret`;
  return `keep ${plural(c.held.length, "fretted note", "fretted notes")} in place (${held}), ${added}`;
}

function ChordLinkList({ items }: { items: RelatedChord[] }) {
  return (
    <ul
      style={{
        listStyle: "none",
        padding: 0,
        margin: 0,
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: "var(--space-2) var(--space-4)",
        fontSize: "var(--text-sm)",
        color: "var(--color-text-muted)",
      }}
    >
      {items.map((item) => (
        <li key={item.name}>
          <Link href={item.path} className="link">
            {item.name}
          </Link>
          {`: ${item.label}`}
        </li>
      ))}
    </ul>
  );
}

export default async function ChordPage({ params }: { params: Promise<Params> }) {
  const { chord } = await params;
  const name = chordNameForSlug(chord);
  if (!name) notFound();

  const { data, title, description } = pageCopy(name);
  const related = relatedChords(name);
  const trail = nestedTrailFor(
    { name: "Guitar Chord Chart", path: "/chords" },
    data.displayName,
    data.path,
  );
  const jsonLd = breadcrumbJsonLd(trail);
  const pageJsonLd = webPageJsonLd({ path: data.path, name: title, description });
  const omitted = data.tones.filter((t) => !t.inShape);
  const facts = shapeFacts(data.fingering);
  const changes = smoothestChanges(name);
  const easier = EASIER_VOICINGS[name] ?? [];
  const easierLead = EASIER_LEADS[name];
  const inKeys = keysContainingChord(name);
  const songs = songsUsingChord(name);
  const faq = chordFaq(name);
  const faqLd = faqJsonLd(data.path, faq);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <Breadcrumb trail={trail} widthClassName="max-w-6xl" />
      <article
        className="mx-auto max-w-6xl px-6"
        style={{
          paddingTop: "var(--space-6)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-8)",
        }}
      >
        <header style={{ display: "grid", gap: "var(--space-3)" }}>
          <span className="eyebrow eyebrow--red">
            <span aria-hidden>◆</span>&nbsp;&nbsp;Chord · {data.categoryLabel}
          </span>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "var(--text-2xl)",
              margin: 0,
              letterSpacing: "-0.01em",
            }}
          >
            How to play the {data.displayName} chord on guitar
          </h1>
          <p
            style={{
              color: "var(--color-text-muted)",
              fontSize: "var(--text-base)",
              margin: 0,
              maxWidth: "62ch",
            }}
          >
            {data.longName} ({data.name}) in standard tuning (EADGBE). Play the
            shape {data.shape} from the low E string to the high E string. The
            chord tones are {data.tones.map((t) => t.note).join(", ")}, and the
            lowest sounding note is {data.lowestNote}.
          </p>
        </header>

        <section
          aria-labelledby="fingering-heading"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "var(--space-6)",
            alignItems: "start",
          }}
        >
          <div style={{ maxWidth: "220px" }}>
            <ChordDiagram chord={data.name} />
          </div>
          <div style={{ display: "grid", gap: "var(--space-3)" }}>
            <h2 id="fingering-heading" style={H2_STYLE}>
              Fingering chart
            </h2>
            <table style={TABLE_STYLE}>
              <thead>
                <tr>
                  <th scope="col" style={HEAD_STYLE}>String</th>
                  <th scope="col" style={HEAD_STYLE}>Fret</th>
                  <th scope="col" style={HEAD_STYLE}>Note</th>
                </tr>
              </thead>
              <tbody>
                {data.strings.map((s) => (
                  <tr key={s.string}>
                    <td style={CELL_STYLE}>{s.string}</td>
                    <td style={CELL_STYLE}>
                      {s.fret === "x" ? "Muted" : s.fret === "0" ? "Open" : s.fret}
                    </td>
                    <td style={{ ...CELL_STYLE, color: "var(--color-text)" }}>
                      {s.note ?? "Not played"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="easier-heading" style={{ display: "grid", gap: "var(--space-4)" }}>
          <h2 id="easier-heading" style={H2_STYLE}>
            {easier.length > 0 ? `Easier ways to play ${data.name}` : `Is ${data.name} hard to play?`}
          </h2>
          {easierLead ? (
            <p style={{ margin: 0, color: "var(--color-text-muted)", maxWidth: "62ch" }}>{easierLead}</p>
          ) : null}
          {easier.length > 0 ? (
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: "var(--space-6)",
              }}
            >
              {easier.map((v) => (
                <li key={v.label} style={{ display: "grid", gap: "var(--space-2)", alignContent: "start" }}>
                  <div style={{ maxWidth: "180px" }}>
                    <ChordDiagram
                      chord={v.substitute ?? data.name}
                      fingering={{ frets: v.frets, category: data.fingering.category }}
                      label={`${v.label}, ${fretString(v.frets)}`}
                    />
                  </div>
                  <h3 style={{ margin: 0, fontSize: "var(--text-base)", color: "var(--color-text)" }}>
                    {v.label} <span style={{ fontFamily: "var(--font-mono)", color: "var(--color-text-muted)" }}>{fretString(v.frets)}</span>
                  </h3>
                  <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--color-text-muted)" }}>
                    {v.kind === "substitute" && v.substitute ? (
                      <>
                        A substitute: this is{" "}
                        {FINGERINGS_HAS(v.substitute) ? (
                          <Link href={chordPath(v.substitute)} className="link">{v.substitute}</Link>
                        ) : (
                          v.substitute
                        )}
                        , not {data.name}. {v.how}
                      </>
                    ) : (
                      v.how
                    )}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ margin: 0, color: "var(--color-text-muted)", maxWidth: "62ch" }}>
              {frettedCount(data.fingering.frets) <= 4
                ? `No barre needed. ${shapeSentence(data.name, facts)} Press just behind each fret, keep fingertips arched off the neighbouring strings, and strum only the strings the diagram marks.`
                : `${shapeSentence(data.name, facts)} Build it one string at a time, then strum.`}
            </p>
          )}
        </section>

        <section aria-labelledby="notes-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="notes-heading" style={H2_STYLE}>
            Notes and intervals
          </h2>
          <p style={{ margin: 0, color: "var(--color-text-muted)", maxWidth: "62ch" }}>
            Formula {data.formula}.
            {omitted.length > 0
              ? ` This shape leaves out the ${omitted
                  .map((t) => `${t.intervalName.toLowerCase()} (${t.note})`)
                  .join(" and ")}.`
              : " This shape sounds each chord tone."}
          </p>
          <table style={TABLE_STYLE}>
            <thead>
              <tr>
                <th scope="col" style={HEAD_STYLE}>Note</th>
                <th scope="col" style={HEAD_STYLE}>Degree</th>
                <th scope="col" style={HEAD_STYLE}>Interval from {data.root}</th>
                <th scope="col" style={HEAD_STYLE}>In this shape</th>
              </tr>
            </thead>
            <tbody>
              {data.tones.map((t) => (
                <tr key={t.short}>
                  <td style={{ ...CELL_STYLE, color: "var(--color-text)" }}>{t.note}</td>
                  <td style={CELL_STYLE}>{t.short}</td>
                  <td style={CELL_STYLE}>
                    {t.intervalName} ({t.semitones} semitones)
                  </td>
                  <td style={CELL_STYLE}>{t.inShape ? "Yes" : "Left out"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section aria-labelledby="keys-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="keys-heading" style={H2_STYLE}>
            Keys and songs that use {data.name}
          </h2>
          {inKeys.length > 0 ? (
            <>
              <p style={{ margin: 0, color: "var(--color-text-muted)", maxWidth: "62ch" }}>
                {data.name} is a diatonic chord in {inKeys.length} of the 24 major and minor keys. Its roman
                numeral tells you its job in each one. Open a key for its full chord chart, progressions and
                capo options.
              </p>
              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                  gap: "var(--space-2) var(--space-4)",
                  fontSize: "var(--text-sm)",
                  color: "var(--color-text-muted)",
                }}
              >
                {inKeys.map((k) => (
                  <li key={k.key.slug}>
                    <span style={{ fontFamily: "var(--font-mono)", color: "var(--color-text)" }}>{k.numeral}</span>
                    {" in "}
                    <Link href={k.key.path} className="link">
                      {k.key.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          {songs.length > 0 ? (
            <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--color-text-muted)", maxWidth: "70ch" }}>
              Songs on the{" "}
              <Link href={EASY_SONGS_PATH} className="link">
                easy songs list
              </Link>{" "}
              that use {data.name}:{" "}
              {songs.map((song, i) => (
                <span key={song.title}>
                  {i > 0 ? ", " : ""}
                  <Link href={songHref(song)} className="link">
                    {song.title}
                  </Link>
                  {` (${song.artist}${song.capo ? `, capo ${song.capo}` : ""})`}
                </span>
              ))}
              .
            </p>
          ) : null}
        </section>

        <section aria-labelledby="changes-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="changes-heading" style={H2_STYLE}>
            Changing chords from {data.name}
          </h2>
          <p style={{ margin: 0, color: "var(--color-text-muted)", maxWidth: "62ch" }}>
            {shapeSentence(data.name, facts)} The quickest changes leave fretted
            notes where they are, so the hand pivots instead of lifting off the
            neck. These are the chords in this library that share the most
            fretted notes with the {data.name} shape.
          </p>
          <ul
            style={{
              margin: 0,
              paddingLeft: "1.1rem",
              display: "grid",
              gap: "var(--space-2)",
              fontSize: "var(--text-sm)",
              color: "var(--color-text-muted)",
              maxWidth: "70ch",
            }}
          >
            {changes.map((c) => (
              <li key={c.name}>
                {data.name} to{" "}
                <Link href={c.path} className="link">
                  {c.name}
                </Link>
                {`: ${changeLabel(c)}.`}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="related-heading" style={{ display: "grid", gap: "var(--space-4)" }}>
          <h2 id="related-heading" style={H2_STYLE}>
            Related chords
          </h2>
          {related.relative ? (
            <div style={{ display: "grid", gap: "var(--space-2)" }}>
              <h3 className="eyebrow" style={{ margin: 0 }}>
                Relative {data.quality === "major" ? "minor" : "major"}
              </h3>
              <ChordLinkList items={[related.relative]} />
            </div>
          ) : null}
          {related.sameRoot.length > 0 ? (
            <div style={{ display: "grid", gap: "var(--space-2)" }}>
              <h3 className="eyebrow" style={{ margin: 0 }}>
                Same root: {data.root}
              </h3>
              <ChordLinkList items={related.sameRoot} />
            </div>
          ) : null}
          {related.key && related.inKey.length > 0 ? (
            <div style={{ display: "grid", gap: "var(--space-2)" }}>
              <h3 className="eyebrow" style={{ margin: 0 }}>
                In the key of {related.key.name}
              </h3>
              <ChordLinkList items={related.inKey} />
              <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--color-text-muted)" }}>
                See the{" "}
                <Link href={scalePath(related.key.scaleId)} className="link">
                  {related.key.scaleId === "major" ? "major scale" : "natural minor scale"} in all 12 keys
                </Link>{" "}
                for the notes of {related.key.name}.
              </p>
            </div>
          ) : null}
        </section>

        <section aria-labelledby="faq-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="faq-heading" style={H2_STYLE}>
            {data.name} chord FAQ
          </h2>
          <dl style={{ margin: 0, display: "grid", gap: "var(--space-4)", maxWidth: "70ch" }}>
            {faq.map((item) => (
              <div key={item.question} style={{ display: "grid", gap: "var(--space-1)" }}>
                <dt style={{ color: "var(--color-text)", fontWeight: 600 }}>{item.question}</dt>
                <dd style={{ margin: 0, color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>{item.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <PracticeLinks />
      </article>
    </>
  );
}
