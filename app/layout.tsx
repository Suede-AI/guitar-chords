import Script from "next/script";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import Link from "next/link";
import { GOOGLE_SITE_VERIFICATION_TOKENS } from "@/lib/google-site-verification";
import { keywordsFor } from "@/lib/keywords";
import { socialMetadata } from "@/lib/seo";
import { SuedeNetworkFooter } from "@/components/SuedeNetworkFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://guitarchords.info"),
  title: {
    default: "Guitar Chords: Free Chord Finder, Chart, Scales & Tuner",
    template: "%s | guitarchords.info",
  },
  description:
    "Free guitar chord chart with fingering diagrams, scale trainer, chromatic tuner, and metronome. No sign-up, no tracking. A Suede reference site.",
  keywords: keywordsFor("/"),
  applicationName: "guitarchords.info",
  authors: [{ name: "Jason Colapietro", url: "https://suedeai.ai/founder" }],
  creator: "Jason Colapietro",
  publisher: "Suede",
  alternates: { canonical: "https://guitarchords.info/" },
  verification: { google: GOOGLE_SITE_VERIFICATION_TOKENS },
  ...socialMetadata({
    title: "Guitar Chords: Free Chord Finder, Chart, Scales & Tuner",
    description: "Free chord chart, scale trainer, chromatic tuner, and metronome. No sign-up.",
    url: "https://guitarchords.info/",
  }),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const SUEDE_URL = "https://suedeai.ai";
const SUEDE_FOUNDER_URL = "https://suedeai.ai/founder";
const SOCIAL_URL =
  "https://suede.social/?utm_source=guitarchords.info&utm_medium=site_nav&utm_campaign=guitar_tools_to_social&utm_content=global_nav";
const SIGNAL_CHAIN_URL = "https://guitar.solutions";

// This site publishes no policy of its own. The tuner asks for a microphone,
// so the footer points at the Suede pages that already cover the
// estate's apps and websites, plus the published address, on every route.
const PRIVACY_URL = "https://suedeai.ai/privacy";
const TERMS_URL = "https://suedeai.ai/terms";
const CONTACT_URL = "https://suedeai.ai/contact";
const CONTACT_EMAIL = "info@suedeai.ai";

// Canonical @ids mirror suedeai.ai/#organization and suedeai.ai/founder#person
// so crawlers merge guitarchords.info entities into the shared Suede graph.
const SUEDE_ORG_ID = "https://suedeai.ai/#organization";
const JASON_PERSON_ID = "https://suedeai.ai/founder#person";

const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://guitarchords.info/#website",
      name: "guitarchords.info",
      url: "https://guitarchords.info/",
      inLanguage: "en",
      description: "Free guitar chord chart, scale trainer, chromatic tuner, and metronome.",
      creator: { "@id": JASON_PERSON_ID },
      publisher: { "@id": SUEDE_ORG_ID },
    },
    {
      "parentOrganization": {"@type":"Organization","@id":"https://jcinvestmentgroup.ventures/#organization","name":"JC Investment Group LLC","url":"https://jcinvestmentgroup.ventures/"},
      "address": {"@type":"PostalAddress","streetAddress":"138 Victorian Lane","addressLocality":"Jupiter","addressRegion":"FL","postalCode":"33458","addressCountry":"US"},
      "hasMerchantReturnPolicy": {"@type":"MerchantReturnPolicy","@id":"https://suedeai.ai/terms#money-back-policy","name":"90-day money-back policy","returnPolicyCategory":"https://schema.org/MerchantReturnFiniteReturnWindow","merchantReturnDays":90,"returnFees":"https://schema.org/FreeReturn","refundType":"https://schema.org/FullRefund","merchantReturnLink":"https://suedeai.ai/terms#money-back-policy"},

      "@type": "Organization",
      "@id": SUEDE_ORG_ID,
      name: "Suede",
      alternateName: ["Suede Labs AI", "Suede AI", "Suede Labs"],
      url: SUEDE_URL,
      foundingDate: "2024",
      founder: { "@id": JASON_PERSON_ID },
      sameAs: [
        "https://suedeai.org/",
        "https://github.com/Suede-AI",
        "https://x.com/AISUEDE",
        "https://www.linkedin.com/company/suede-labs",
        "https://www.wikidata.org/wiki/Q141169484",
      ],
    },
    {
      "@type": "Person",
      "@id": JASON_PERSON_ID,
      name: "Jason Colapietro",
      alternateName: "Johnny Suede",
      url: SUEDE_FOUNDER_URL,
    },
    // The graph identified who publishes the site but never what it does. There
    // was no application node, no feature list, and no price, even though
    // "free", "no sign-up" and "no paywall" are the whole pitch and appear in the
    // meta description. This site competes for high-intent generic queries
    // ("free guitar chord chart"), which is exactly the shape a
    // WebApplication with a zero-price Offer describes.
    {
      "@type": "WebApplication",
      "@id": "https://guitarchords.info/#app",
      name: "Guitar Chords",
      url: "https://guitarchords.info/",
      applicationCategory: "MusicApplication",
      operatingSystem: "Web Browser",
      browserRequirements:
        "Requires JavaScript; the tuner also needs microphone access",
      isPartOf: { "@id": "https://guitarchords.info/#website" },
      publisher: { "@id": SUEDE_ORG_ID },
      featureList: [
        "Chord library with fingering diagrams",
        "Capo calculator for chord shapes and sounding chords",
        "Scale trainer across the full fretboard",
        "Chromatic tuner (Web Audio, YIN detector)",
        "Metronome with tap tempo",
        "Chord progression generator for major and minor keys",
        "Easy guitar songs grouped by chord set",
        "Singing range and song key calculator",
      ],
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        description:
          "Free to use. No account, no paywall, and no analytics.",
      },
    },
  ],
};

export const viewport: Viewport = {
  themeColor: "#050b16",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(WEBSITE_JSON_LD),
          }}
        />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      <nav aria-label="Site reference" style={{ padding: "1rem", textAlign: "center", fontSize: "0.875rem" }}><a href="/ai-instructions">AI Instructions</a></nav>
        {/* Light · Dark · AI agent view switch shared by every Suede site (suedeai.ai/agent-view.js). */}
        <Script src="https://suedeai.ai/agent-view.js" strategy="lazyOnload" />
        {/* Email sign-up card (public/email-signup.js): a small card that invites a visitor to get updates by email. It never blocks the page and one press closes it. Its options are listed at the top of that file. */}
        <script
          src="/email-signup.js"
          defer
          data-site="guitarchords.info"
          data-name="guitarchords.info"
          data-privacy="https://suedeai.org/privacy/"
          data-title="Get new guitar tools and charts by email"
        />
      </body>
    </html>
  );
}

function SiteHeader() {
  return (
    <header
      style={{
        borderBottom: "1px solid var(--color-rule-muted)",
        background:
          "linear-gradient(to bottom, var(--color-ink), transparent)",
      }}
    >
      <div className="mx-auto max-w-6xl px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          aria-label="guitarchords.info"
          style={{
            display: "inline-flex",
            alignItems: "baseline",
            gap: "0.6rem",
            textDecoration: "none",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.75rem",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "var(--color-rights-red)",
            }}
          >
            guitarchords
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.75rem",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "var(--color-text-dim)",
            }}
          >
            .info
          </span>
        </Link>
        <nav
          aria-label="Primary"
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "flex-end",
            gap: "0.65rem 1rem",
            minWidth: 0,
            fontFamily: "var(--font-mono)",
            fontSize: "0.75rem",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--color-text-muted)",
          }}
        >
          <Link href="/chords" className="link" style={{ textDecoration: "none" }}>
            Chords
          </Link>
          <Link href="/scales" className="link" style={{ textDecoration: "none" }}>
            Scales
          </Link>
          <Link href="/keys" className="link" style={{ textDecoration: "none" }}>
            Keys
          </Link>
          <Link href="/capo" className="link" style={{ textDecoration: "none" }}>
            Capo
          </Link>
          <Link href="/easy-songs" className="link" style={{ textDecoration: "none" }}>
            Songs
          </Link>
          <Link href="/tuner" className="link" style={{ textDecoration: "none" }}>
            Tuner
          </Link>
          <Link href="/metronome" className="link" style={{ textDecoration: "none" }}>
            Metronome
          </Link>
          <Link href="/notes" className="link" style={{ textDecoration: "none" }}>
            Notes
          </Link>
          <a href={SOCIAL_URL} className="link" style={{ textDecoration: "none" }}>
            Suede Social
          </a>
        </nav>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer
      style={{
        marginTop: "var(--space-section)",
        borderTop: "1px solid var(--color-rule-muted)",
      }}
    >
      <div
        className="mx-auto max-w-6xl px-6 py-10"
        style={{ display: "grid", gap: "var(--space-6)" }}
      >
        {/* Row 1: promise + site links */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "1rem",
            justifyContent: "space-between",
            color: "var(--color-text-dim)",
            fontFamily: "var(--font-mono)",
            fontSize: "0.78rem",
            letterSpacing: "0.10em",
          }}
        >
          <span>
            guitarchords.info: a public reference site. No accounts, no
            tracking, no paywall.
          </span>
          <nav
            aria-label="Site links"
            style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}
          >
            <Link href="/chords" className="link" style={{ textDecoration: "none" }}>
              Guitar Chord Chart
            </Link>
            <Link href="/scales" className="link" style={{ textDecoration: "none" }}>
              Scale Trainer
            </Link>
            <Link href="/keys" className="link" style={{ textDecoration: "none" }}>
              Chords by Key
            </Link>
            <Link href="/capo" className="link" style={{ textDecoration: "none" }}>
              Capo Calculator
            </Link>
            <Link href="/easy-songs" className="link" style={{ textDecoration: "none" }}>
              Easy Guitar Songs
            </Link>
            <Link href="/tuner" className="link" style={{ textDecoration: "none" }}>
              Guitar Tuner
            </Link>
            <Link href="/metronome" className="link" style={{ textDecoration: "none" }}>
              Metronome
            </Link>
            <Link href="/notes" className="link" style={{ textDecoration: "none" }}>
              Notes
            </Link>
            <a href={SOCIAL_URL} className="link" style={{ textDecoration: "none" }}>
              Join Suede Social
            </a>
          </nav>
        </div>

        <hr className="hr-rule" />

        {/* Row 2: source + credit. Light Suede mention with real links. */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.4rem 1.25rem",
            justifyContent: "space-between",
            alignItems: "baseline",
            color: "var(--color-text-dim)",
            fontFamily: "var(--font-mono)",
            fontSize: "0.78rem",
            letterSpacing: "0.08em",
          }}
        >
          <span>
            Chord, scale, and pitch engine ported from{" "}
            <a
              className="link"
              href={SUEDE_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "none" }}
            >
              Suede
            </a>
            , publisher of this public guitar reference.
          </span>
          <span>
            A{" "}
            <a
              className="link"
              href={SUEDE_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "none" }}
            >
              Suede
            </a>
            {" project by "}
            <a
              className="link"
              href={SUEDE_FOUNDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "none" }}
            >
              Jason Colapietro
            </a>
            {" · "}
            <a
              className="link"
              href={SIGNAL_CHAIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "none" }}
            >
              The Signal Chain
            </a>
            {" at guitar.solutions."}
          </span>
        </div>

        <hr className="hr-rule" />

        {/* Row 3: who built the site, with links to the main Suede pages. */}
        <SuedeNetworkFooter />

        <hr className="hr-rule" />

        {/* Row 4: policy + contact. Linked, not restated, on every route. */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.4rem 1rem",
            justifyContent: "space-between",
            alignItems: "baseline",
            color: "var(--color-text-dim)",
            fontFamily: "var(--font-mono)",
            fontSize: "0.78rem",
            letterSpacing: "0.08em",
          }}
        >
          <nav
            aria-label="Policies and contact"
            style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}
          >
            <a
              className="link"
              href={PRIVACY_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "none" }}
            >
              Privacy
            </a>
            <a
              className="link"
              href={TERMS_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "none" }}
            >
              Terms
            </a>
            <a
              className="link"
              href={CONTACT_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "none" }}
            >
              Contact
            </a>
          </nav>
          <span>
            Policies and contact are published by Suede, which covers
            this site. Reach the team at{" "}
            <a
              className="link"
              href={`mailto:${CONTACT_EMAIL}`}
              style={{ textDecoration: "none" }}
            >
              {CONTACT_EMAIL}
            </a>
            .
          </span>
        </div>
      </div>
    </footer>
  );
}
