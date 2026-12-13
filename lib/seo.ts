// Page titles and the per-page WebPage node, shared by every route.
//
// Titles lead with the page's own keyword (the chord or scale name, or the
// tool) and carry the " | guitarchords.info" brand only when the whole title
// still fits in TITLE_MAX (60) characters, so search results show it
// untruncated.
// Pages pass the result as `title: { absolute }` so the layout template cannot
// append the brand a second time.

import { SITE_ORIGIN, crumbUrl } from "./breadcrumbs";

export { SITE_ORIGIN };

export const BRAND_SUFFIX = " | guitarchords.info";
export const TITLE_MAX = 60;

export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
export const APP_ID = `${SITE_ORIGIN}/#app`;
export const SUEDE_ORG_ID = "https://suedeai.ai/#organization";
export const JASON_PERSON_ID = "https://suedeai.ai/founder#person";

// Each page supplies its own title and URL. The image itself is the same site
// card, so a chord page should not announce a diagram to a screen reader.
export const SOCIAL_IMAGE_ALT =
  "guitarchords.info: free chord library, scale trainer, tuner, and metronome";

type SocialPage = {
  title: string;
  description: string;
  url: string;
} & (
  | { type?: "website" }
  | { type: "article"; publishedTime?: string; modifiedTime?: string; authors?: string[] }
);

export function socialMetadata(page: SocialPage) {
  const images = [{ url: "/opengraph-image", width: 1200, height: 630, alt: SOCIAL_IMAGE_ALT }];
  return {
    openGraph: {
      type: "website" as const,
      siteName: "guitarchords.info",
      locale: "en_US",
      ...page,
      images,
    },
    twitter: {
      card: "summary_large_image" as const,
      title: page.title,
      description: page.description,
      creator: "@johnnysuede",
      images,
    },
  };
}

/** The keyword-first title, with the brand appended when it fits. */
export function pageTitle(primary: string): string {
  const branded = `${primary}${BRAND_SUFFIX}`;
  return branded.length <= TITLE_MAX ? branded : primary;
}

/** "minor pentatonic" -> "Minor Pentatonic"; "C# minor" -> "C# Minor". */
export function titleCase(text: string): string {
  return text.replace(/(^|\s)([a-z])/g, (_, space: string, letter: string) => `${space}${letter.toUpperCase()}`);
}

type WebPageType = "WebPage" | "CollectionPage";

/**
 * One WebPage (or CollectionPage) node for the route, tied to the shared
 * WebSite, Organization and Person nodes by @id. It restates nothing about
 * those entities; the root layout and suedeai.ai own them.
 */
export function webPageJsonLd({
  path,
  name,
  description,
  type = "WebPage",
}: {
  path: string;
  name: string;
  description: string;
  type?: WebPageType;
}) {
  // The home page is canonical with its trailing slash, the form a browser
  // and the sitemap both use for an origin.
  const url = path === "/" ? `${SITE_ORIGIN}/` : crumbUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": SUEDE_ORG_ID },
    author: { "@id": JASON_PERSON_ID },
    image: `${SITE_ORIGIN}/opengraph-image`,
  };
}

/** Search-result description bounds the estate audits hold pages to. */
export const DESCRIPTION_MIN = 150;
export const DESCRIPTION_MAX = 160;
export const TITLE_MIN = 50;

/**
 * Pick the first candidate title (branded by pageTitle when it fits) that
 * lands within TITLE_MIN to TITLE_MAX characters; failing that, the longest
 * one that fits TITLE_MAX.
 */
export function fitTitle(candidates: readonly string[]): string {
  const titles = candidates.map(pageTitle);
  const inRange = titles.find((t) => t.length >= TITLE_MIN && t.length <= TITLE_MAX);
  if (inRange) return inRange;
  const fitting = titles.filter((t) => t.length <= TITLE_MAX).sort((a, b) => b.length - a.length);
  return fitting[0] ?? titles[titles.length - 1];
}

/**
 * Pick the first candidate description within DESCRIPTION_MIN to
 * DESCRIPTION_MAX characters; failing that, the longest one under the max.
 */
export function fitDescription(candidates: readonly string[]): string {
  const inRange = candidates.find((d) => d.length >= DESCRIPTION_MIN && d.length <= DESCRIPTION_MAX);
  if (inRange) return inRange;
  const fitting = candidates.filter((d) => d.length <= DESCRIPTION_MAX).sort((a, b) => b.length - a.length);
  return fitting[0] ?? candidates[0];
}

export type FaqItem = { question: string; answer: string };

/** FAQPage node built from the same question and answer text the page renders. */
export function faqJsonLd(path: string, items: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${crumbUrl(path)}#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
