import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ChordDiagram } from "@/components/ChordDiagram";
import { PracticeLinks } from "@/components/PracticeLinks";
import { breadcrumbJsonLd, crumbUrl, nestedTrailFor } from "@/lib/breadcrumbs";
import { keywordsFor } from "@/lib/keywords";
import {
  KEY_SLUGS,
  capoOptions,
  harmonicMinorDominant,
  keyForSlug,
  neighbourKeys,
  progressionsFor,
  relativeKey,
  signatureText,
  type ProgressionChord,
} from "@/lib/music/keys";
import { keyDescription, keyFaq, keyTitle, writingTips } from "@/lib/music/key-copy";
import { scalePath } from "@/lib/music/scale-pages";
import { faqJsonLd, webPageJsonLd } from "@/lib/seo";

type Params = { key: string };

// One static page per major and relative minor key; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return KEY_SLUGS.map((key) => ({ key }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { key: slug } = await params;
  const key = keyForSlug(slug);
  if (!key) return {};
  const title = keyTitle(key);
  const description = keyDescription(key);
  const url = crumbUrl(key.path);
  return {
    title: { absolute: title },
    description,
    keywords: keywordsFor("/keys/[key]"),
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
          alt: `Chords in the key of ${key.name} on guitarchords.info`,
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
const MUTED = { margin: 0, color: "var(--color-text-muted)", maxWidth: "62ch" } as const;

function ChordLink({ chord }: { chord: { name: string; path: string | null; libraryName: string | null } }) {
  if (!chord.path) return <>{chord.name}</>;
  return (
    <Link href={chord.path} className="link">
      {chord.name}
    </Link>
  );
}

function ProgressionChords({ chords }: { chords: ProgressionChord[] }) {
  return (
    <>
      {chords.map((c, i) => (
        <span key={`${c.name}-${i}`}>
          {i > 0 ? " – " : ""}
          <ChordLink chord={c} />
        </span>
      ))}
    </>
  );
}

export default async function KeyPage({ params }: { params: Promise<Params> }) {
  const { key: slug } = await params;
  const key = keyForSlug(slug);
  if (!key) notFound();

  const title = keyTitle(key);
  const description = keyDescription(key);
  const trail = nestedTrailFor({ name: "Chords by Key", path: "/keys" }, key.name, key.path);
  const jsonLd = breadcrumbJsonLd(trail);
  const pageJsonLd = webPageJsonLd({ path: key.path, name: title, description });
  const faq = keyFaq(key);
  const faqLd = faqJsonLd(key.path, faq);
  const rel = relativeKey(key);
  const { up, down } = neighbourKeys(key);
  const progressions = progressionsFor(key);
  const capos = capoOptions(key);
  const tips = writingTips(key);
  const borrowed = harmonicMinorDominant(key);
  const enharmonic = key.chords.filter((c) => c.libraryName && c.libraryName !== c.name);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <Breadcrumb trail={trail} widthClassName="max-w-6xl" />
      <article
        className="mx-auto max-w-6xl px-6"
        style={{ paddingTop: "var(--space-6)", display: "flex", flexDirection: "column", gap: "var(--space-8)" }}
      >
        <header style={{ display: "grid", gap: "var(--space-3)" }}>
          <span className="eyebrow eyebrow--red">
            <span aria-hidden>◆</span>&nbsp;&nbsp;Key · {key.mode === "major" ? "Major" : "Natural minor"}
          </span>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)", margin: 0, letterSpacing: "-0.01em" }}>
            Chords in the key of {key.name}
          </h1>
          <p style={{ ...MUTED, fontSize: "var(--text-base)" }}>
            {key.name} has {signatureText(key)}. Its scale is {key.scale.join(" ")}, and its seven chords are{" "}
            {key.chords.map((c) => c.name).join(", ")}. The relative {rel.mode} is{" "}
            <Link href={rel.path} className="link">
              {rel.name}
            </Link>
            : same notes, same chords, a different home.
          </p>
        </header>

        <section aria-labelledby="chords-heading" style={{ display: "grid", gap: "var(--space-4)" }}>
          <h2 id="chords-heading" style={H2_STYLE}>
            The 7 chords in {key.name}
          </h2>
          <div style={{ overflowX: "auto" }}>
            <table style={TABLE_STYLE}>
              <thead>
                <tr>
                  <th scope="col" style={HEAD_STYLE}>Numeral</th>
                  <th scope="col" style={HEAD_STYLE}>Chord</th>
                  <th scope="col" style={HEAD_STYLE}>Notes</th>
                  <th scope="col" style={HEAD_STYLE}>Degree</th>
                  <th scope="col" style={HEAD_STYLE}>Function</th>
                </tr>
              </thead>
              <tbody>
                {key.chords.map((c) => (
                  <tr key={c.degree}>
                    <td style={{ ...CELL_STYLE, fontFamily: "var(--font-mono)", color: "var(--color-text)" }}>{c.numeral}</td>
                    <td style={{ ...CELL_STYLE, color: "var(--color-text)" }}>
                      <ChordLink chord={c} />
                    </td>
                    <td style={CELL_STYLE}>{c.notes.join(" ")}</td>
                    <td style={CELL_STYLE}>{c.degreeName}</td>
                    <td style={CELL_STYLE}>{c.fn === "predominant" ? "Predominant" : c.fn === "dominant" ? "Dominant" : "Tonic"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
              gap: "var(--space-3)",
            }}
          >
            {key.chords.map((c) =>
              c.libraryName && c.path ? (
                <li key={c.degree} style={{ display: "grid", gap: "0.35rem", justifyItems: "center" }}>
                  <Link href={c.path} aria-label={`${c.name} chord diagram`} style={{ width: "100%", textDecoration: "none" }}>
                    <ChordDiagram chord={c.libraryName} />
                  </Link>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-mono-eyebrow)", color: "var(--color-text-dim)" }}>
                    {c.numeral}
                    {c.libraryName !== c.name ? ` · ${c.name}` : ""}
                  </span>
                </li>
              ) : null,
            )}
          </ul>
          {enharmonic.length > 0 ? (
            <p style={{ ...MUTED, fontSize: "var(--text-sm)" }}>
              Spelled for this key:{" "}
              {enharmonic.map((c) => `${c.name} is fingered the same as ${c.libraryName}`).join("; ")}. The
              notes and the shape are identical; the name follows the key signature.
            </p>
          ) : null}
        </section>

        <section aria-labelledby="progressions-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="progressions-heading" style={H2_STYLE}>
            Common chord progressions in {key.name}
          </h2>
          <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "grid", gap: "var(--space-3)", maxWidth: "72ch" }}>
            {progressions.map((p) => (
              <li key={p.def.id} style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>
                <span style={{ fontFamily: "var(--font-mono)", color: "var(--color-text)" }}>{p.def.label}</span>
                {": "}
                <strong style={{ color: "var(--color-text)", fontWeight: 600 }}>
                  <ProgressionChords chords={p.chords} />
                </strong>
                {`. ${p.def.use}`}
              </li>
            ))}
          </ul>
          {borrowed ? (
            <p style={{ ...MUTED, fontSize: "var(--text-sm)" }}>
              Minor keys often swap the minor v for a major V borrowed from harmonic minor. In {key.name} that
              chord is <ChordLink chord={borrowed} />.
            </p>
          ) : null}
          <p style={{ ...MUTED, fontSize: "var(--text-sm)" }}>
            Try any of these in another key with the{" "}
            <Link href="/keys" className="link">
              chord progression generator
            </Link>
            .
          </p>
        </section>

        <section aria-labelledby="capo-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="capo-heading" style={H2_STYLE}>
            Play {key.name} with open shapes and a capo
          </h2>
          <p style={MUTED}>
            A capo raises open chord shapes so they sound in a new key. These are the open-position keys
            that land on {key.name} with the capo no higher than fret 7.
            {" "}Use the <Link href="/capo#calculator" className="link">capo calculator</Link> to
            check a chord from your own progression.
          </p>
          <div style={{ overflowX: "auto" }}>
            <table style={TABLE_STYLE}>
              <thead>
                <tr>
                  <th scope="col" style={HEAD_STYLE}>Capo</th>
                  <th scope="col" style={HEAD_STYLE}>Shapes from</th>
                  <th scope="col" style={HEAD_STYLE}>You finger</th>
                  <th scope="col" style={HEAD_STYLE}>It sounds as</th>
                </tr>
              </thead>
              <tbody>
                {capos.map((o) => (
                  <tr key={o.shapeKey.slug}>
                    <td style={{ ...CELL_STYLE, color: "var(--color-text)" }}>{o.capo === 0 ? "None" : `Fret ${o.capo}`}</td>
                    <td style={CELL_STYLE}>
                      <Link href={o.shapeKey.path} className="link">
                        {o.shapeKey.name}
                      </Link>
                      {o.allOpen ? " (all open chords)" : ""}
                    </td>
                    <td style={CELL_STYLE}>
                      {o.pairs.map((p, i) => (
                        <span key={`${p.shape}-${i}`}>
                          {i > 0 ? " " : ""}
                          {p.shapePath ? (
                            <Link href={p.shapePath} className="link">
                              {p.shape}
                            </Link>
                          ) : (
                            p.shape
                          )}
                        </span>
                      ))}
                    </td>
                    <td style={{ ...CELL_STYLE, color: "var(--color-text)" }}>{o.pairs.map((p) => p.sounds).join(" ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="writing-heading" style={{ display: "grid", gap: "var(--space-4)" }}>
          <h2 id="writing-heading" style={H2_STYLE}>
            How to write a song in {key.name}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "var(--space-4) var(--space-6)" }}>
            {tips.map((tip) => (
              <div key={tip.heading} style={{ display: "grid", gap: "var(--space-1)", alignContent: "start" }}>
                <h3 style={{ margin: 0, fontSize: "var(--text-base)", color: "var(--color-text)" }}>{tip.heading}</h3>
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--color-text-muted)" }}>{tip.text}</p>
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gap: "var(--space-2)", maxWidth: "68ch" }}>
            <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "var(--text-lg)" }}>
              Write two endings for the same line
            </h3>
            <p style={MUTED}>
              Strum {key.chords[4].name} for one bar in 4/4. On beat four, sing {key.scale[1]}, the
              fifth of that chord. Change to {key.chords[0].name} on the next downbeat and sing{" "}
              {key.scale[2]}, the third of the new chord. Hold that note for the rest of the bar.
            </p>
            <p style={MUTED}>
              Repeat the two bars. This time land on {key.tonic} instead of {key.scale[2]}.
              Record both endings at the same tempo. Try the third at the end of a verse line
              and the tonic on the last word of the chorus, then listen for which ending feels settled.
            </p>
          </div>
          <p style={{ ...MUTED, fontSize: "var(--text-sm)" }}>
            Melodies sit on the{" "}
            <Link href={scalePath(key.mode === "major" ? "major" : "minor")} className="link">
              {key.mode === "major" ? "major" : "natural minor"} scale
            </Link>{" "}
            ({key.scale.join(" ")}). Check the key suits your voice with the{" "}
            <a className="link" href="https://sing.suedeai.ai/range" target="_blank" rel="noopener noreferrer">
              Suede Sing range test
            </a>
            .
          </p>
        </section>

        <section aria-labelledby="related-keys-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="related-keys-heading" style={H2_STYLE}>
            Related keys
          </h2>
          <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "grid", gap: "var(--space-2)", fontSize: "var(--text-sm)", color: "var(--color-text-muted)" }}>
            <li>
              <Link href={rel.path} className="link">
                {rel.name}
              </Link>
              {`: the relative ${rel.mode}, with the same seven chords.`}
            </li>
            <li>
              <Link href={up.path} className="link">
                {up.name}
              </Link>
              {": a fifth up the circle of fifths, one sharp more or one flat fewer. Six of its seven notes match."}
            </li>
            <li>
              <Link href={down.path} className="link">
                {down.name}
              </Link>
              {": a fifth down the circle of fifths, one flat more or one sharp fewer. Six of its seven notes match."}
            </li>
            <li>
              <Link href="/keys" className="link">
                All 24 keys
              </Link>
              {": the full chord chart and progression generator."}
            </li>
          </ul>
        </section>

        <section aria-labelledby="faq-heading" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 id="faq-heading" style={H2_STYLE}>
            {key.name} chords FAQ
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
