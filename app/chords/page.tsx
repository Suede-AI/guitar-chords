import type { Metadata } from "next";
import { ChordLibrary } from "./ChordLibrary";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ChordChartHelp } from "@/components/BeginnerChordChart";
import { breadcrumbJsonLd, trailFor } from "@/lib/breadcrumbs";
import { keywordsFor } from "@/lib/keywords";
import { pageTitle, socialMetadata, webPageJsonLd } from "@/lib/seo";

const TITLE = pageTitle("Guitar Chord Chart & Library: Free Fingering Diagrams");
const DESCRIPTION =
  "Search the guitar chord chart by symbol or name. Read open and muted strings, fret positions and chord suffixes, then open a diagram for notes and fingerings.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: keywordsFor("/chords"),
  alternates: { canonical: "https://guitarchords.info/chords" },
  ...socialMetadata({ title: TITLE, description: DESCRIPTION, url: "https://guitarchords.info/chords" }),
};

const BREADCRUMB_TRAIL = trailFor("Guitar Chord Chart", "/chords");
const BREADCRUMB_JSON_LD = breadcrumbJsonLd(BREADCRUMB_TRAIL);
const PAGE_JSON_LD = webPageJsonLd({
  path: "/chords",
  name: TITLE,
  description: DESCRIPTION,
  type: "CollectionPage",
});

export default function ChordsPage() {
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
      <ChordLibrary><ChordChartHelp /></ChordLibrary>
    </>
  );
}
