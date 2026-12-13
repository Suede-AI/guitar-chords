import type { Metadata } from "next";
import Link from "next/link";
import { Metronome } from "./Metronome";
import { Breadcrumb } from "@/components/Breadcrumb";
import { breadcrumbJsonLd, trailFor } from "@/lib/breadcrumbs";
import { keywordsFor } from "@/lib/keywords";
import { pageTitle, socialMetadata, webPageJsonLd } from "@/lib/seo";
import { METRONOME_GUIDE } from "@/lib/tool-guides";

const TITLE = pageTitle("Free Online Metronome for Guitar with Tap Tempo and BPM");
const DESCRIPTION =
  "Tap the beat or set the tempo from 30 to 280 BPM. Pick 2, 3, 4 or 6 beats per bar. Use the accented downbeat to practice strumming and chord changes on guitar.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: keywordsFor("/metronome"),
  alternates: { canonical: "https://guitarchords.info/metronome" },
  ...socialMetadata({ title: TITLE, description: DESCRIPTION, url: "https://guitarchords.info/metronome" }),
};

const SOFTWARE_APP_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Free Online Guitar Metronome",
  url: "https://guitarchords.info/metronome",
  applicationCategory: "MusicApplication",
  operatingSystem: "Web Browser",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: "Free online metronome for guitar practice. Tap tempo, adjustable BPM.",
};

const BREADCRUMB_TRAIL = trailFor("Metronome", "/metronome");
const BREADCRUMB_JSON_LD = breadcrumbJsonLd(BREADCRUMB_TRAIL);
const PAGE_JSON_LD = webPageJsonLd({
  path: "/metronome",
  name: TITLE,
  description: DESCRIPTION,
  type: "WebPage",
});

export default function MetronomePage() {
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(SOFTWARE_APP_JSON_LD) }}
      />
      <Breadcrumb trail={BREADCRUMB_TRAIL} widthClassName="max-w-3xl" />
      <Metronome />
      <section className="mx-auto max-w-3xl px-6 py-12" aria-labelledby={METRONOME_GUIDE.id}>
        <h2 id={METRONOME_GUIDE.id} className="text-2xl">{METRONOME_GUIDE.heading}</h2>
        <div className="mt-5 space-y-5 leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
          {METRONOME_GUIDE.blocks.map((block) =>
            block.kind === "h3" ? (
              <h3 key={block.text} className="text-xl">{block.text}</h3>
            ) : (
              <p key={block.text}>{block.text}</p>
            ),
          )}
          <p>Find shapes in the <Link href="/chords" className="underline">chord library</Link>, check pitches with the <Link href="/tuner" className="underline">Suede guitar tuner</Link>, or explore the <Link href="/scales" className="underline">scale trainer</Link>.</p>
        </div>
      </section>
    </>
  );
}
