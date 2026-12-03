import type { Metadata } from "next";
import Link from "next/link";
import { ScaleTrainer } from "./ScaleTrainer";
import { Breadcrumb } from "@/components/Breadcrumb";
import { breadcrumbJsonLd, trailFor } from "@/lib/breadcrumbs";
import { keywordsFor } from "@/lib/keywords";
import { pageTitle, webPageJsonLd } from "@/lib/seo";
import { SCALES, SCALE_ORDER } from "@/lib/music/scales";
import { scaleFormula, scalePath } from "@/lib/music/scale-pages";

const TITLE = pageTitle("Guitar Scales Chart: All Keys & Modes");
const DESCRIPTION =
  "Interactive guitar scale chart for all 12 keys. Major, minor, pentatonics, blues, and all 7 modes. Full neck visualization. Free, no sign-up.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: keywordsFor("/scales"),
  alternates: { canonical: "https://guitarchords.info/scales" },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: "https://guitarchords.info/scales",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "guitarchords.info: interactive guitar scale trainer for all 12 keys",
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

const BREADCRUMB_TRAIL = trailFor("Guitar Scales", "/scales");
const BREADCRUMB_JSON_LD = breadcrumbJsonLd(BREADCRUMB_TRAIL);
const PAGE_JSON_LD = webPageJsonLd({
  path: "/scales",
  name: TITLE,
  description: DESCRIPTION,
  type: "CollectionPage",
});

export default function ScalesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(PAGE_JSON_LD) }}
      />
      <Breadcrumb trail={BREADCRUMB_TRAIL} widthClassName="max-w-6xl" />
      <ScaleTrainer />
      <section
        className="mx-auto max-w-6xl px-6"
        aria-labelledby="scale-pages-heading"
        style={{ paddingTop: "var(--space-12)", display: "grid", gap: "var(--space-4)" }}
      >
        <h2
          id="scale-pages-heading"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "var(--text-xl)",
            margin: 0,
            letterSpacing: "-0.01em",
          }}
        >
          Free guitar scales in all 12 keys
        </h2>
        <p style={{ margin: 0, color: "var(--color-text-muted)", fontSize: "var(--text-sm)", maxWidth: "70ch" }}>
          Choose a scale below for its interval formula, note names in each key and fretboard positions in standard tuning.
        </p>
        <p className="max-w-prose text-[var(--color-text-muted)]">
          For a first pass, select A minor pentatonic. On the low E string play frets 5 and 8, then
          on the A string play frets 5 and 7. Say the notes as you play them: A, C, D, E.
          Reverse those four notes without moving your hand up the neck. Now select Blues with the same A root.
          The chart adds fret 6 on the A string between D and E. Play frets 5, 6 and 7 in a row to hear that extra note resolve to E. GuitarHub’s guide to{' '}
          <a className="link" href="https://guitarhub.org/how-to-practice-guitar-scales">practicing guitar scales</a>
          {' '}shows how to turn the pattern into a phrase.
        </p>
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: 0,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "var(--space-2) var(--space-4)",
            fontSize: "var(--text-sm)",
            color: "var(--color-text-muted)",
          }}
        >
          {SCALE_ORDER.map((id) => (
            <li key={id}>
              <Link href={scalePath(id)} className="link">
                {SCALES[id].name} scale
              </Link>
              {`: ${scaleFormula(id).join(" ")}`}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
