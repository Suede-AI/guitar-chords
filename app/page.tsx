import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { FINGERINGS } from "@/lib/chords/fingerings";
import { SCALES } from "@/lib/music/scales";
import { ALL_KEYS } from "@/lib/music/keys";
import { EASY_SONGS } from "@/lib/songs/easy-songs";
import { SuedeSocialBridge, socialAction } from "@/components/SuedeSocialBridge";
import { BeginnerChordChart } from "@/components/BeginnerChordChart";
import { keywordsFor } from "@/lib/keywords";
import { webPageJsonLd } from "@/lib/seo";



const TITLE = "Guitar Chords: Free Chord Finder, Chart, Scales & Tuner";
const DESCRIPTION =
  "Read guitar chord diagrams, try five open chords with finger placements, and find a shape in the full chart. Includes a capo calculator, tuner and metronome.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: keywordsFor("/"),
  alternates: { canonical: "https://guitarchords.info" },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: "https://guitarchords.info",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "guitarchords.info: free chord library, scale trainer, tuner, and metronome",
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

const TOOLS = [
  {
    href: "/chords",
    code: "01",
    title: "Chord Library",
    sub: `${Object.keys(FINGERINGS).length} fingerings · standard tuning`,
    body: "Open shapes, dominant and major sevenths, sus variants, power chords, barre chords in the flat and sharp keys, and diminished triads. Filterable. Searchable.",
    accent: "red" as const,
  },
  {
    href: "/capo",
    code: "02",
    title: "Capo Calculator",
    sub: "Chord shapes and concert pitch",
    body: "Play a D shape with a capo at fret 2 and you hear E. Enter a progression to find its sounding chords or work back to the shapes you need.",
    accent: "cyan" as const,
  },
  {
    href: "/scales",
    code: "03",
    title: "Scale Trainer",
    sub: `${Object.keys(SCALES).length} scales · full fretboard`,
    body: "Pick a root, pick a mode. The entire neck lights up: root in cyan, scale tones outlined. Modes from Ionian to Locrian, plus blues and pentatonics.",
    accent: "cyan" as const,
  },
  {
    href: "/tuner",
    code: "04",
    title: "Chromatic Tuner",
    sub: "Web Audio · YIN detector",
    body: "In-browser. Audio stays on your device. Sub-cent precision via parabolic interpolation on the YIN cumulative-mean-normalized difference.",
    accent: "cyan" as const,
  },
  {
    href: "/metronome",
    code: "05",
    title: "Metronome",
    sub: "Sample-accurate · tap tempo",
    body: "Lookahead scheduler running on the audio thread. Drag the BPM, tap the tempo, or pick a time signature. Downbeat rings higher.",
    accent: "red" as const,
  },
  {
    href: "/keys",
    code: "06",
    title: "Chords by Key",
    sub: `${ALL_KEYS.length} keys · progression generator`,
    body: "The seven chords of each major and minor key with roman numerals, the common progressions spelled out, capo shapes and a songwriting map.",
    accent: "cyan" as const,
  },
  {
    href: "/easy-songs",
    code: "07",
    title: "Easy Songs by Chord",
    sub: `${EASY_SONGS.length} songs · chord-first lookup`,
    body: "Well-known songs grouped by the exact chords they need. Know G C D and Em? See which songs you can play tonight, with capo notes.",
    accent: "red" as const,
  },
  {
    href: "/sing-and-play",
    code: "08",
    title: "Sing and Play Guitar",
    sub: "Vocal range calculator and lessons",
    body: "Compare a melody’s lowest and highest notes with your singing range. Practice your entrance, keep a note steady through a chord change, or add a harmony.",
    accent: "cyan" as const,
  },
];

const PAGE_JSON_LD = webPageJsonLd({ path: "/", name: TITLE, description: DESCRIPTION });

const AUTHOR_BOOKS = [
  [
    "the-signal-chain",
    "The Signal Chain",
    "https://guitar.solutions"
  ],
  [
    "human-authenticity-layer",
    "The Human Authenticity Layer",
    "https://www.amazon.com/dp/B0GD5FX6N6"
  ],
  [
    "proof-as-infrastructure",
    "Proof as Infrastructure",
    "https://www.amazon.com/dp/B0GMB2VLXQ"
  ],
  [
    "stake-your-claim",
    "Stake Your Claim",
    "https://www.amazon.com/dp/B0GRG8LGQQ"
  ],
  [
    "the-screenshot",
    "The Screenshot",
    "https://suedeai.ai/seo/book"
  ]
];

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(PAGE_JSON_LD) }}
      />
      {/* HERO: editorial broadsheet, NOT a centered card */}
      <section
        className="mx-auto max-w-6xl px-6"
        style={{ paddingTop: "var(--space-section)" }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            gap: "var(--space-4)",
          }}
        >
          <span className="eyebrow eyebrow--red">
            <span aria-hidden>◆</span>&nbsp;&nbsp;Issue 01 · A public reference
          </span>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "var(--text-hero)",
              fontWeight: 500,
              lineHeight: 0.95,
              letterSpacing: "-0.02em",
              margin: 0,
              maxWidth: "18ch",
            }}
          >
            Guitar Chords, Scales,{" "}
            <span style={{ color: "var(--color-registry-cyan)" }}>Tuner</span>{" "}
            and Metronome.
          </h1>
          <p
            style={{
              maxWidth: "60ch",
              color: "var(--color-text-muted)",
              fontSize: "var(--text-lg)",
              lineHeight: 1.55,
              marginTop: "var(--space-2)",
            }}
          >
            Find a fingering in the <Link className="link" href="/chords">guitar chord chart</Link> or
            start with the five open shapes below. To play along with a song, use the capo
            calculator or look up the chords in any major or minor key.
          </p>
        </div>
      </section>

      <BeginnerChordChart />

      <div className="mx-auto max-w-6xl px-6" style={{ marginTop: "var(--space-12)" }}>
        <hr className="hr-rule" />
      </div>

      {/* TOOL DOSSIER: staggered two-column editorial grid */}
      <section
        className="mx-auto max-w-6xl px-6"
        style={{ paddingTop: "var(--space-12)" }}
        aria-labelledby="tools-heading"
      >
        {/* The ToolTiles below each render an h3, and this section had no h2
            so the outline jumped h1 -> h3 and the things this site exists
            to do read as sub-items of nothing. A real h2 fixes the outline for
            screen readers and answer engines, and it replaces the aria-label:
            a visible heading referenced by aria-labelledby beats an invisible
            one. */}
        <h2
          id="tools-heading"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "var(--text-xl)",
            margin: 0,
            marginBottom: "var(--space-6)",
            color: "var(--color-text)",
            letterSpacing: "-0.01em",
          }}
        >
          The tools
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1px",
            background: "var(--color-rule-muted)",
            border: "1px solid var(--color-rule-muted)",
          }}
        >
          {TOOLS.map((t, idx) => (
            <ToolTile key={t.href} tool={t} index={idx} />
          ))}
        </div>
      </section>

      <section
        className="mx-auto max-w-6xl px-6"
        style={{ paddingTop: "var(--space-12)" }}
        aria-label="Join Suede Social"
      >
        <SuedeSocialBridge
          source="home"
          eyebrow="From reference to room"
          title="Turn the chord chart into a guitarist profile."
          body="Use the tools here for free, then claim a Suede Social handle when you want to save your rig, ask the forum, or get your board roasted by the room."
          primary={socialAction("/", "Claim your handle", "home", "claim_handle")}
          secondary={socialAction("/roast", "Roast my rig", "home", "roast")}
        />
      </section>

      {/* MANIFESTO ROW */}
      <section
        className="mx-auto max-w-6xl px-6"
        style={{ paddingTop: "var(--space-section)" }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) minmax(0, 2fr)",
            gap: "var(--space-8)",
          }}
        >
          <div>
            <span className="eyebrow eyebrow--cyan">⊕ Principles</span>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--text-2xl)",
                marginTop: "var(--space-3)",
                lineHeight: 1.05,
                letterSpacing: "-0.01em",
              }}
            >
              Plain HTML.<br />Plain rights.
            </h2>
          </div>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "grid",
              gap: "var(--space-4)",
              color: "var(--color-text-muted)",
              fontSize: "var(--text-base)",
            }}
          >
            <ManifestoItem n="i" body="The tools run on your machine. The tuner and metronome use Web Audio; audio stays in the browser and is not uploaded." />
            <ManifestoItem n="ii" body="The chord and scale data are TypeScript files in this repository. Read them, fork them, port them." />
            <ManifestoItem n="iii" body="No sign-up, no email capture, no funnel. A reference works only if you can use it without trading anything." />
          </ul>
        </div>
      </section>


      {/* SIGNAL CHAIN: cross-promo. Paid book; strumly.suedeai.ai/book owns the offer and the price. */}
      <section
        className="mx-auto max-w-6xl px-6"
        style={{ paddingTop: "var(--space-section)" }}
        aria-label="Signal Chain book"
      >
        <hr className="hr-rule" />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) minmax(0, 2fr)",
            gap: "var(--space-8)",
            marginTop: "var(--space-8)",
          }}
        >
          <div>
            <span className="eyebrow eyebrow--red">◆&nbsp;&nbsp;From the author</span>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--text-2xl)",
                marginTop: "var(--space-3)",
                lineHeight: 1.05,
                letterSpacing: "-0.01em",
              }}
            >
              The Signal Chain
            </h2>
            <span
              style={{
                display: "block",
                fontFamily: "var(--font-mono)",
                fontSize: "0.74rem",
                letterSpacing: "0.10em",
                color: "var(--color-rights-red)",
                textTransform: "uppercase",
                marginTop: "var(--space-2)",
              }}
            >
              66 chapters · 111 workshops · complete edition
            </span>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-4)",
              justifyContent: "center",
            }}
          >
            <p
              style={{
                color: "var(--color-text-muted)",
                fontSize: "var(--text-base)",
                lineHeight: 1.65,
                margin: 0,
                maxWidth: "58ch",
              }}
            >
              A player&rsquo;s history of amplifiers, effects, and the pursuit of
              electric guitar tone. Sixty-six chapters and 111 song workshops covering
              the signal path from pickup to speaker: how the gear was designed, why
              it sounds the way it does, and how working players have used it. Written by the same
              author who built this tool set.
            </p>
            <a
              className="link"
              href="https://guitar.solutions"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.82rem",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "var(--color-rights-red)",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
              }}
            >
              Read more at guitar.solutions&nbsp;→
            </a>
          </div>
        </div>
      </section>

      {/* SOURCE CREDIT: light, contextual attribution (not a funnel) */}
      <section
        className="mx-auto max-w-6xl px-6"
        style={{ paddingTop: "var(--space-12)" }}
        aria-label="Provenance"
      >
        <hr className="hr-rule" />
        <p
          style={{
            maxWidth: "72ch",
            marginTop: "var(--space-6)",
            color: "var(--color-text-dim)",
            fontSize: "var(--text-sm)",
            lineHeight: 1.65,
          }}
        >
          <span className="eyebrow eyebrow--red" style={{ marginRight: "0.6rem" }}>
            ◆ Provenance
          </span>
          The chord shapes, scale theory, and pitch-detection engine here are
          maintained as part of this free public reference site by{" "}
          <a
            className="link"
            href="https://suedeai.ai/founder"
            target="_blank"
            rel="noopener noreferrer"
          >
            Jason Colapietro
          </a>
          .
        </p>
        <p
          style={{
            marginTop: "var(--space-4)",
            fontFamily: "var(--font-mono)",
            fontSize: "var(--text-xs)",
            letterSpacing: "0.06em",
            color: "var(--color-text-dim)",
          }}
        >
          <span className="eyebrow eyebrow--cyan" style={{ marginRight: "0.6rem" }}>
            ⊕ Reading
          </span>
          <a className="link" href="https://strumly.suedeai.ai/guides/fender-stratocaster-lawsuit" target="_blank" rel="noopener noreferrer">
            The Fender Stratocaster lawsuit, explained &rarr;
          </a>
          {" · more on "}
          <a className="link" href="https://guitarhub.org" target="_blank" rel="noopener noreferrer">
            GuitarHub
          </a>
        </p>
      </section>

      {/* AUTHOR CREDIT: compact footer attribution */}
      <section
        className="mx-auto max-w-6xl px-6"
        style={{
          paddingTop: "var(--space-8)",
          paddingBottom: "var(--space-section)",
        }}
        aria-label="Author"
      >
        <hr className="hr-rule" />
        <div
          style={{
            marginTop: "var(--space-6)",
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-3)",
          }}
        >
          <p
            style={{
              margin: 0,
              color: "var(--color-text-dim)",
              fontSize: "var(--text-sm)",
              lineHeight: 1.65,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.74rem",
                letterSpacing: "0.10em",
                color: "var(--color-rights-red)",
                textTransform: "uppercase",
                marginRight: "0.6rem",
              }}
            >
              Built by
            </span>
            Jason Colapietro, guitarist, founder of Suede, author of{" "}
            <a
              className="link"
              href="https://guitar.solutions"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--color-registry-cyan)" }}
            >
              The Signal Chain
            </a>
            {" (including The Guitar Without a Number), "}
            <a
              className="link"
              href="https://www.amazon.com/dp/B0GD5FX6N6"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--color-registry-cyan)" }}
            >
              The Human Authenticity Layer
            </a>
            ,{" "}
            <a
              className="link"
              href="https://www.amazon.com/dp/B0GMB2VLXQ"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--color-registry-cyan)" }}
            >
              Proof as Infrastructure
            </a>
            ,{" "}
            <a
              className="link"
              href="https://www.amazon.com/dp/B0GRG8LGQQ"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--color-registry-cyan)" }}
            >
              Stake Your Claim
            </a>
            , and{" "}
            <a
              className="link"
              href="https://suedeai.ai/seo/book"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--color-registry-cyan)" }}
            >
              The Screenshot
            </a>
            . The Amazon titles are available in hardcover, paperback, and Kindle.
          </p>
          <div aria-label="Books by Jason Colapietro" style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginTop: "1.5rem" }}>
            {AUTHOR_BOOKS.map(([slug, title, url]) => (
              <a key={slug} href={url} target="_blank" rel="noopener noreferrer">
                <Image
                  src={`/books/${slug}-cover.${slug === "the-signal-chain" ? "webp" : "jpg"}`}
                  alt={`Cover of ${title}`}
                  width={80}
                  height={128}
                  style={{ display: "block", width: "80px", height: "128px", objectFit: "contain" }}
                />
              </a>
            ))}
          </div>
          <p
            style={{
              margin: 0,
              color: "var(--color-text-dim)",
              fontSize: "var(--text-sm)",
              lineHeight: 1.65,
            }}
          >
            <a
              className="link"
              href="https://suedeai.ai"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--color-registry-cyan)" }}
            >
              Suede
            </a>{" "}
            publishes this reference site and related music tools.
          </p>
        </div>
      </section>
    </>
  );
}

function ToolTile({
  tool,
  index,
}: {
  tool: (typeof TOOLS)[number];
  index: number;
}) {
  const accentColor =
    tool.accent === "red"
      ? "var(--color-rights-red)"
      : "var(--color-registry-cyan)";
  return (
    <Link
      href={tool.href}
      className="terminal-card"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-3)",
        padding: "var(--space-8) var(--space-6)",
        textDecoration: "none",
        position: "relative",
        // staggered visual rhythm
        paddingTop:
          index % 2 === 0
            ? "var(--space-8)"
            : "calc(var(--space-8) + var(--space-3))",
        minHeight: "260px",
        background: "var(--color-ink-raised)",
        borderRadius: 0,
        border: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.78rem",
            letterSpacing: "0.18em",
            color: "var(--color-text-dim)",
          }}
        >
          {tool.code}
        </span>
        <span
          aria-hidden
          style={{
            display: "inline-block",
            width: "10px",
            height: "10px",
            background: accentColor,
            borderRadius: 0,
            transform: "rotate(45deg)",
          }}
        />
      </div>
      <h3
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "var(--text-xl)",
          margin: 0,
          color: "var(--color-text)",
          letterSpacing: "-0.01em",
        }}
      >
        {tool.title}
      </h3>
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.74rem",
          letterSpacing: "0.10em",
          color: accentColor,
          textTransform: "uppercase",
        }}
      >
        {tool.sub}
      </span>
      <p
        style={{
          color: "var(--color-text-muted)",
          fontSize: "var(--text-sm)",
          lineHeight: 1.55,
          margin: 0,
          flex: 1,
        }}
      >
        {tool.body}
      </p>
      <span
        style={{
          marginTop: "var(--space-2)",
          fontFamily: "var(--font-mono)",
          fontSize: "0.78rem",
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: "var(--color-text)",
        }}
      >
        Open →
      </span>
    </Link>
  );
}

function ManifestoItem({ n, body }: { n: string; body: string }) {
  return (
    <li
      style={{
        display: "grid",
        gridTemplateColumns: "3rem 1fr",
        gap: "var(--space-3)",
        borderTop: "1px solid var(--color-rule-muted)",
        paddingTop: "var(--space-3)",
      }}
    >
      <span
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.78rem",
          letterSpacing: "0.18em",
          color: "var(--color-rights-red)",
          paddingTop: "0.15rem",
        }}
      >
        {n.toUpperCase()}
      </span>
      <span>{body}</span>
    </li>
  );
}
