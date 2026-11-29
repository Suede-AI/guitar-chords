"use client";

import Link from "next/link";
import { useState } from "react";

export interface PickerChord {
  numeral: string;
  name: string;
  path: string | null;
}

export interface PickerProgression {
  id: string;
  label: string;
  use: string;
  chords: PickerChord[];
}

export interface PickerKey {
  slug: string;
  name: string;
  path: string;
  progressions: PickerProgression[];
}

const SELECT_STYLE = {
  background: "var(--color-ink-raised)",
  color: "var(--color-text)",
  border: "1px solid var(--color-rule)",
  borderRadius: 0,
  padding: "0.5rem 0.75rem",
  fontFamily: "var(--font-mono)",
  fontSize: "var(--text-sm)",
} as const;

const LABEL_STYLE = {
  display: "grid",
  gap: "0.35rem",
  fontFamily: "var(--font-mono)",
  fontSize: "var(--text-mono-eyebrow)",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  color: "var(--color-text-dim)",
} as const;

/**
 * Chord progression generator: pick a key and a progression, read the chords.
 * The server renders the first key and progression, so the default answer is
 * in the HTML before any script runs.
 */
export function ProgressionPicker({ keys }: { keys: PickerKey[] }) {
  const [keySlug, setKeySlug] = useState(keys[0].slug);
  const key = keys.find((k) => k.slug === keySlug) ?? keys[0];
  const [progId, setProgId] = useState(key.progressions[0].id);
  const prog = key.progressions.find((p) => p.id === progId) ?? key.progressions[0];

  return (
    <div className="terminal-card" style={{ display: "grid", gap: "var(--space-4)", padding: "var(--space-6)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)" }}>
        <label style={LABEL_STYLE}>
          Key
          <select
            value={key.slug}
            onChange={(e) => {
              const next = keys.find((k) => k.slug === e.target.value) ?? keys[0];
              setKeySlug(next.slug);
              if (!next.progressions.some((p) => p.id === progId)) setProgId(next.progressions[0].id);
            }}
            style={SELECT_STYLE}
          >
            {keys.map((k) => (
              <option key={k.slug} value={k.slug}>
                {k.name}
              </option>
            ))}
          </select>
        </label>
        <label style={LABEL_STYLE}>
          Progression
          <select value={prog.id} onChange={(e) => setProgId(e.target.value)} style={SELECT_STYLE}>
            {key.progressions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ol
        aria-live="polite"
        style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}
      >
        {prog.chords.map((c, i) => (
          <li
            key={`${c.name}-${i}`}
            style={{
              display: "grid",
              justifyItems: "center",
              gap: "0.25rem",
              minWidth: "4.5rem",
              padding: "var(--space-3)",
              border: "1px solid var(--color-rule-muted)",
            }}
          >
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-mono-eyebrow)", color: "var(--color-text-dim)" }}>
              {c.numeral}
            </span>
            {c.path ? (
              <Link href={c.path} className="link" style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-xl)" }}>
                {c.name}
              </Link>
            ) : (
              <span style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-xl)" }}>{c.name}</span>
            )}
          </li>
        ))}
      </ol>
      <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--color-text-muted)" }}>
        {prog.use}{" "}
        <Link href={key.path} className="link">
          All chords in {key.name}
        </Link>
      </p>
    </div>
  );
}
