import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { breadcrumbJsonLd, crumbUrl, nestedTrailFor } from "@/lib/breadcrumbs";
import { keywordsFor } from "@/lib/keywords";
import { pageTitle, socialMetadata, webPageJsonLd } from "@/lib/seo";
import { SING_GUIDES, SING_PATH, singGuidePath } from "@/lib/sing-and-play";
import styles from "../sing.module.css";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return SING_GUIDES.map(({ slug }) => ({ slug }));
}

function getGuide(slug: string) {
  return SING_GUIDES.find((guide) => guide.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  const title = pageTitle(guide.title);
  const url = crumbUrl(singGuidePath(guide.slug));
  return {
    title: { absolute: title }, description: guide.description, keywords: keywordsFor("/sing-and-play/[slug]"),
    alternates: { canonical: url },
    ...socialMetadata({ title, description: guide.description, type: "article", url }),
  };
}

export default async function SingingGuidePage({ params }: Props) {
  const guide = getGuide((await params).slug);
  const path = singGuidePath(guide.slug);
  const trail = nestedTrailFor({ name: "Sing and play", path: SING_PATH }, guide.title, path);
  const page = webPageJsonLd({ path, name: guide.title, description: guide.description });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(trail)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(page) }} />
      <Breadcrumb trail={trail} widthClassName="max-w-3xl" />
      <article className={`mx-auto max-w-3xl px-6 ${styles.page}`}>
        <header className={styles.header}>
          <h1>{guide.title}</h1>
          <p>{guide.intro}</p>
        </header>
        {guide.steps.map((step) => (
          <section key={step.title} className={styles.section}><h2>{step.title}</h2><p>{step.text}</p></section>
        ))}
        <section className={styles.section}>
          <h2>{guide.example.caption}</h2>
          <div className={styles.chart}>
            <table aria-label={guide.example.caption}>
              <thead><tr>{guide.example.columns.map((col) => <th key={col} scope="col">{col}</th>)}</tr></thead>
              <tbody>{guide.example.rows.map(([label, ...cells]) => (
                <tr key={label}><th scope="row">{label}</th>{cells.map((cell, i) => <td key={i}>{cell}</td>)}</tr>
              ))}</tbody>
            </table>
          </div>
          <p>{guide.example.note}</p>
        </section>
        <section className={`${styles.section} ${styles.exercise}`}>
          <h2>Try it with your guitar</h2>
          <p>{guide.exercise.question}</p>
          <details><summary>Check your answer</summary><p>{guide.exercise.answer}</p></details>
        </section>
        <section className={styles.section}>
          <h2>Keep practicing</h2>
          <ul className={styles.resources}>
            {guide.nextLinks.map((resource) => (
              <li key={resource.href}>
                <Link className="link" href={resource.href}>{resource.label}</Link><p>{resource.reason}</p>
              </li>
            ))}
          </ul>
          <Link className="link" href={SING_PATH}>Back to singing and guitar lessons</Link>
        </section>
        <section className={styles.section} aria-labelledby="more-sing-heading">
          <h2 id="more-sing-heading">More singing and guitar lessons</h2>
          <div className={styles.links}>
            {SING_GUIDES.filter((other) => other.slug !== guide.slug).map((other) => (
              <Link className="link" key={other.slug} href={singGuidePath(other.slug)}>{other.title}</Link>
            ))}
          </div>
        </section>
      </article>
    </>
  );
}
