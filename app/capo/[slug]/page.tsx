import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { breadcrumbJsonLd, crumbUrl, nestedTrailFor } from "@/lib/breadcrumbs";
import { CAPO_GUIDES, CAPO_PATH, capoGuidePath } from "@/lib/capo-guides";
import { keywordsFor } from "@/lib/keywords";
import { pageTitle, socialMetadata, webPageJsonLd } from "@/lib/seo";
import { CapoTable } from "../CapoTable";
import styles from "../capo.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return CAPO_GUIDES.map(({ slug }) => ({ slug }));
}

function getGuide(slug: string) {
  return CAPO_GUIDES.find((guide) => guide.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  const title = pageTitle(guide.title);
  const url = crumbUrl(capoGuidePath(guide.slug));
  return {
    title: { absolute: title },
    description: guide.description,
    keywords: keywordsFor("/capo/[slug]"),
    alternates: { canonical: url },
    ...socialMetadata({ title, description: guide.description, type: "article", url }),
  };
}

export default async function CapoGuidePage({ params }: Props) {
  const guide = getGuide((await params).slug);
  const path = capoGuidePath(guide.slug);
  const trail = nestedTrailFor({ name: "Capo calculator", path: CAPO_PATH }, guide.title, path);
  const page = webPageJsonLd({ path, name: guide.title, description: guide.description });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(trail)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(page) }} />
      <Breadcrumb trail={trail} widthClassName="max-w-3xl" />
      <article className={`mx-auto max-w-3xl px-6 ${styles.page}`}>
        <header className={styles.header}>
          <h1>{guide.title}</h1>
          <p className={styles.copy}>{guide.intro}</p>
        </header>
        <section className={styles.section}>
          <h2>{guide.setup.heading}</h2>
          <p className={styles.copy}>{guide.setup.text}</p>
          <CapoTable {...guide.table} />
        </section>
        <section className={styles.section}>
          <h2>{guide.play.heading}</h2>
          <p className={styles.copy}>{guide.play.text}</p>
          <div className={styles.links}>
            {guide.links.map((link) => (
              <Link className="link" key={link.path} href={link.path}>{link.label}</Link>
            ))}
          </div>
        </section>
        <section className={`${styles.section} ${styles.exercise}`}>
          <h2>Try it on your guitar</h2>
          <p className={styles.copy}>{guide.exercise.question}</p>
          <details>
            <summary>Check your answer</summary>
            <p className={styles.copy}>{guide.exercise.answer}</p>
          </details>
          <Link className="link" href={`${CAPO_PATH}#calculator`}>Open the capo calculator</Link>
        </section>
        <section className={styles.section} aria-labelledby="more-capo-heading">
          <h2 id="more-capo-heading">More capo lessons</h2>
          <div className={styles.links}>
            {CAPO_GUIDES.filter((other) => other.slug !== guide.slug).map((other) => (
              <Link className="link" key={other.slug} href={capoGuidePath(other.slug)}>{other.title}</Link>
            ))}
          </div>
        </section>
      </article>
    </>
  );
}
