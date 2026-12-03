import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/Breadcrumb";
import { breadcrumbJsonLd, crumbUrl, trailFor } from "@/lib/breadcrumbs";
import { CAPO_GUIDES, CAPO_PATH, capoGuidePath } from "@/lib/capo-guides";
import { keywordsFor } from "@/lib/keywords";
import { pitchClassToNoteName } from "@/lib/music/scales";
import { pitchClassOfName } from "@/lib/music/spelling";
import { webPageJsonLd } from "@/lib/seo";
import { CapoCalculator } from "./CapoCalculator";
import { CapoTable } from "./CapoTable";
import styles from "./capo.module.css";

const TITLE = "Guitar Capo Calculator and Chord Transposition Chart";
const DESCRIPTION = "Find the chords a capo makes you hear or the shapes to play for a band chart. Use the fret chart and four lessons to transpose songs and arrange guitar parts.";
const URL = crumbUrl(CAPO_PATH);
const TRAIL = trailFor("Capo calculator", CAPO_PATH);

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: keywordsFor("/capo"),
  alternates: { canonical: URL },
  openGraph: { type: "website", title: TITLE, description: DESCRIPTION, url: URL, images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/opengraph-image"] },
};

const FRETS = [1, 2, 3, 4, 5];
const SHAPES = ["C", "A", "G", "E", "D"];

export default function CapoPage() {
  const page = webPageJsonLd({ path: CAPO_PATH, name: TITLE, description: DESCRIPTION, type: "CollectionPage" });
  const quickChart = SHAPES.map((shape) => [
    shape,
    ...FRETS.map((fret) => pitchClassToNoteName(pitchClassOfName(shape) + fret, "flat").replace("b", "♭")),
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(TRAIL)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(page) }} />
      <Breadcrumb trail={TRAIL} widthClassName="max-w-5xl" />
      <article className={`mx-auto max-w-5xl px-6 ${styles.page}`}>
        <header className={styles.header}>
          <h1>Guitar capo calculator</h1>
          <p className={styles.copy}>
            Play a G shape with a capo at fret 2 and the band hears A. Use the calculator to translate your
            shapes into sounding chords, or work backward from a band chart to the shapes under your fingers.
          </p>
        </header>
        <section className={styles.section} id="calculator" aria-labelledby="calculator-heading">
          <h2 id="calculator-heading">Transpose a progression</h2>
          <CapoCalculator />
        </section>
        <section className={styles.section} aria-labelledby="chart-heading">
          <h2 id="chart-heading">Capo chord chart</h2>
          <p className={styles.copy}>
            Find the open shape on the left and the capo fret across the top. Their intersection names
            the chord you hear. Keep the chord quality when using a minor or seventh shape. At fret 3,
            an A shape sounds C, so Am sounds Cm and A7 sounds C7.
          </p>
          <CapoTable
            caption="Sounding chords for five open major shapes"
            columns={["Shape", ...FRETS.map((fret) => `Fret ${fret}`)]}
            rows={quickChart}
          />
          <div className={styles.links}>
            <Link className="link" href="/chords">Look up a chord shape</Link>
            <Link className="link" href="/keys">Browse progressions by key</Link>
          </div>
        </section>
        <section className={styles.section} aria-labelledby="lessons-heading">
          <h2 id="lessons-heading">Capo lessons</h2>
          <ul className={styles.cards}>
            {CAPO_GUIDES.map((guide) => (
              <li key={guide.slug}>
                <Link className={`terminal-card ${styles.card}`} href={capoGuidePath(guide.slug)}>
                  <h3>{guide.title}</h3>
                  <p>{guide.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </>
  );
}
