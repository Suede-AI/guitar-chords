"use client";

import { useState } from "react";
import { transposeCapoChart, type CapoDirection } from "@/lib/music/capo";
import type { AccidentalPreference } from "@/lib/music/scales";

const labelStyle = {
  display: "grid",
  gap: "var(--space-2)",
  color: "var(--color-text-muted)",
  fontSize: "var(--text-sm)",
} as const;

const inputStyle = {
  width: "100%",
  minWidth: 0,
  padding: "0.65rem 0.75rem",
  border: "1px solid var(--color-rule)",
  background: "var(--color-ink)",
  color: "var(--color-text)",
  fontFamily: "var(--font-mono)",
  fontSize: "1rem",
} as const;

export function CapoCalculator() {
  const [source, setSource] = useState("D/F# G A");
  const [fret, setFret] = useState(2);
  const [direction, setDirection] = useState<CapoDirection>("shapes-to-sounding");
  const [spelling, setSpelling] = useState<AccidentalPreference>("sharp");
  const result = transposeCapoChart(source, fret, direction, spelling);
  const fromShapes = direction === "shapes-to-sounding";

  return (
    <div className="terminal-card" style={{ padding: "var(--space-6)", display: "grid", gap: "var(--space-4)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))", gap: "var(--space-3)" }}>
        <label style={labelStyle}>
          Convert
          <select value={direction} onChange={(e) => setDirection(e.target.value as CapoDirection)} style={inputStyle}>
            <option value="shapes-to-sounding">Shapes to sounding chords</option>
            <option value="sounding-to-shapes">Sounding chords to shapes</option>
          </select>
        </label>
        <label style={labelStyle}>
          Capo fret
          <select value={fret} onChange={(e) => setFret(Number(e.target.value))} style={inputStyle}>
            {Array.from({ length: 13 }, (_, fretNumber) => (
              <option value={fretNumber} key={fretNumber}>{fretNumber === 0 ? "0 (no capo)" : fretNumber}</option>
            ))}
          </select>
        </label>
        <label style={labelStyle}>
          Output note names
          <select value={spelling} onChange={(e) => setSpelling(e.target.value as AccidentalPreference)} style={inputStyle}>
            <option value="sharp">Sharps (#)</option>
            <option value="flat">Flats (b)</option>
          </select>
        </label>
      </div>
      <label style={labelStyle}>
        {fromShapes ? "Chord shapes you play" : "Sounding chords on the chart"}
        <textarea
          id="capo-chart-input"
          rows={2}
          value={source}
          onChange={(e) => setSource(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          aria-invalid={Boolean(source.trim() && result.error)}
          aria-describedby="capo-chart-help capo-chart-result"
          style={{ ...inputStyle, resize: "vertical" }}
        />
      </label>
      <p id="capo-chart-help" style={{ margin: 0, color: "var(--color-text-dim)", fontSize: "var(--text-sm)" }}>
        Separate chords with spaces, commas or bar lines. Use a slash for a bass note, as in D/F#.
      </p>
      <div style={{ borderTop: "1px solid var(--color-rule)", paddingTop: "var(--space-4)", minWidth: 0 }}>
        <label htmlFor="capo-chart-result" className="eyebrow">
          {fromShapes ? "Sounding chords" : "Chord shapes to play"}
        </label>
        <output
          id="capo-chart-result"
          htmlFor="capo-chart-input"
          aria-live="polite"
          aria-atomic="true"
          style={{
            display: "block", marginTop: "var(--space-2)", whiteSpace: "pre-wrap", overflowWrap: "anywhere",
            fontFamily: result.error ? "var(--font-body)" : "var(--font-mono)",
            color: result.error ? "var(--color-text)" : "var(--color-registry-cyan)",
            fontSize: result.error ? "var(--text-base)" : "var(--text-xl)",
          }}
        >
          {result.error ?? result.chart}
        </output>
      </div>
    </div>
  );
}
