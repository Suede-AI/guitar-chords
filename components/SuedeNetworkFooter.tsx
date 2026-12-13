import Link from "next/link";

// Sitewide "Built by Suede" block, rendered inside the root layout footer.
// Contextual links to the main Suede pages and a few sibling guitar and
// AI-readiness sites, kept short on purpose.
const MAIN_LINKS = [
  { href: "https://suedeai.agency/", label: "Suede web, SEO and GEO practice in West Palm Beach" },
  { href: "https://suedeai.ai/", label: "Suede agentic platforms" },
  { href: "https://suedeai.ai/founder", label: "Jason Colapietro, founder" },
  { href: "https://jasoncolapietro.com/", label: "jasoncolapietro.com" },
  { href: "https://jupitersocialfl.com/", label: "Jupiter Social, Jupiter FL magazine" },
] as const;

const SIBLINGS = [
  { href: "https://guitarhub.org/", label: "GuitarHub" },
  { href: "https://guitar.services/", label: "guitar.services" },
  { href: "https://dna.suedeai.ai/", label: "Signal-chain archive" },
  { href: "https://signal.suedeai.ai/", label: "Suede Signal" },
  { href: "https://suedeai.agency/audit", label: "Free GEO audit from Suede" },
] as const;

// Suede Agent Studio's four product clusters on suedeai.app/features, then the
// Studio's course and clip sites (cross-site linking, 2026-12-05: every Suede
// surface links the Studio and its clusters).
const STUDIO_LINKS = [
  { href: "https://suedeai.app/features#product-sites-find", label: "Find customers" },
  { href: "https://suedeai.app/features#product-sites-answer", label: "Answer and book" },
  { href: "https://suedeai.app/features#product-sites-sell", label: "Sell and get paid" },
  { href: "https://suedeai.app/features#product-sites-grow", label: "Market and grow" },
  { href: "https://courses.suedeai.app/", label: "Sell guitar lessons online" },
  { href: "https://social.suedeai.app/", label: "Video clipping" },
] as const;

const ROW_STYLE = {
  display: "flex",
  flexWrap: "wrap",
  gap: "0.4rem 1rem",
  margin: 0,
  padding: 0,
  listStyle: "none",
} as const;

export function SuedeNetworkFooter() {
  return (
    <section
      aria-label="Built by Suede"
      style={{
        display: "grid",
        gap: "var(--space-3)",
        color: "var(--color-text-dim)",
        fontFamily: "var(--font-mono)",
        fontSize: "0.78rem",
        letterSpacing: "0.08em",
      }}
    >
      <p style={{ margin: 0 }}>
        <span className="eyebrow eyebrow--red" style={{ marginRight: "0.6rem" }}>
          ◆ Built by Suede in West Palm Beach, Florida
        </span>
        Web development, technical SEO and AI search visibility for businesses in
        West Palm Beach, Jupiter and Palm Beach County. Read the{" "}
        <Link href="/notes" className="link" style={{ textDecoration: "none" }}>
          notes
        </Link>{" "}
        on how this site is built.
      </p>
      <p style={{ margin: 0 }}>
        Suede ranks among{" "}
        <a className="link" href="https://clutch.co/profile/suede-ai-seo" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
          Clutch
        </a>
        &apos;s{" "}
        <a className="link" href="https://clutch.co/consulting/ai/florida" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
          Top 30 AI Consultants in Florida
        </a>{" "}
        and{" "}
        <a className="link" href="https://clutch.co/us/consulting/ai" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
          Top 50 AI Consultants nationwide
        </a>{" "}
        (November 2026).
      </p>
      <ul style={ROW_STYLE} aria-label="Suede">
        {MAIN_LINKS.map((link) => (
          <li key={link.href}>
            <a className="link" href={link.href} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
      <ul style={ROW_STYLE} aria-label="More from Suede">
        <li>More from Suede:</li>
        {SIBLINGS.map((link) => (
          <li key={link.href}>
            <a className="link" href={link.href} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
      <ul style={ROW_STYLE} aria-label="Suede Agent Studio">
        <li>
          <a className="link" href="https://suedeai.app/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
            Suede Agent Studio
          </a>
          :
        </li>
        {STUDIO_LINKS.map((link) => (
          <li key={link.href}>
            <a className="link" href={link.href} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
