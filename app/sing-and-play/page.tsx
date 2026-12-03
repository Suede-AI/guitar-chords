import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/Breadcrumb";
import { breadcrumbJsonLd, crumbUrl, trailFor } from "@/lib/breadcrumbs";
import { keywordsFor } from "@/lib/keywords";
import { webPageJsonLd } from "@/lib/seo";
import { SING_GUIDES, SING_PATH, singGuidePath } from "@/lib/sing-and-play";
import { RangeCalculator } from "./RangeCalculator";
import styles from "./sing.module.css";

const TITLE = "Sing and Play Guitar: Lessons and Vocal Range Calculator";
const DESCRIPTION = "Find a key that fits your singing range. Practice starting on pitch, singing off the beat, changing chords under a vocal and adding a harmony part.";
const URL = crumbUrl(SING_PATH);
const TRAIL = trailFor("Sing and play", SING_PATH);

export const metadata: Metadata = {
  title: { absolute: TITLE }, description: DESCRIPTION, keywords: keywordsFor("/sing-and-play"),
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website", images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/opengraph-image"] },
};

export default function SingAndPlayPage() {
  const schema = webPageJsonLd({ path: SING_PATH, name: TITLE, description: DESCRIPTION, type: "CollectionPage" });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(TRAIL)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Breadcrumb trail={TRAIL} widthClassName="max-w-5xl" />
      <article className={`mx-auto max-w-5xl px-6 ${styles.page}`}>
        <header className={styles.header}>
          <h1>Sing and play guitar</h1>
          <p>Strum a slow four-count on one chord. Keep your hand moving, then sing a single syllable between beats. Use the lessons below to add a melody, a chord change and a second voice to that pulse.</p>
        </header>
        <section className={styles.section} aria-labelledby="lesson-heading">
          <h2 id="lesson-heading">Practice voice and guitar together</h2>
          <ol className={styles.cards}>
            {SING_GUIDES.map((guide) => (
              <li key={guide.slug}><Link className={`terminal-card ${styles.card}`} href={singGuidePath(guide.slug)}>
                <h3>{guide.title}</h3><p>{guide.description}</p>
              </Link></li>
            ))}
          </ol>
        </section>
        <section id="range-calculator" className={styles.section} aria-labelledby="range-heading">
          <h2 id="range-heading">Does this melody fit my range?</h2>
          <p>Enter the lowest and highest notes you sing in the song. For your own range, use notes you can repeat comfortably in a phrase. Include the octave number, as in C4 for middle C.</p>
          <RangeCalculator />
          <p>Try the proposed key on the chorus. Notice where your voice spends most of the phrase, especially on long notes. If the last line still feels high, try another shift that fits.</p>
          <div className={styles.links}>
            <a className="link" href="https://sing.suedeai.ai/range">Measure your vocal range with Suede Sing</a>
            <Link className="link" href="/capo">Transpose the guitar chords with the capo calculator</Link>
          </div>
        </section>
      </article>
    </>
  );
}
