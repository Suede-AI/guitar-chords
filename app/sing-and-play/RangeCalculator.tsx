"use client";

import { useState } from "react";
import { fitVocalRange, type RangeNotes } from "@/lib/music/vocal-range-fit";
import styles from "./sing.module.css";

const INITIAL_NOTES: RangeNotes = { songLow: "C4", songHigh: "G4", voiceLow: "G3", voiceHigh: "E4" };

const GROUPS = [
  { label: "Melody in the recorded key", low: "songLow", high: "songHigh" },
  { label: "Comfortable singing range", low: "voiceLow", high: "voiceHigh" },
] as const;

function shiftLabel(shift: number) {
  if (shift === 0) return "Original key";
  const distance = Math.abs(shift);
  return `${shift < 0 ? "Down" : "Up"} ${distance} semitone${distance === 1 ? "" : "s"}`;
}

function signed(shift: number) {
  return shift > 0 ? `+${shift}` : String(shift);
}

export function RangeCalculator() {
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const fit = fitVocalRange(notes);
  return (
    <div className={styles.calculator}>
      <div className={styles.fields}>
        {GROUPS.map((group) => (
          <fieldset key={group.low}>
            <legend>{group.label}</legend>
            <div className={styles.pair}>
              {([group.low, group.high] as const).map((field) => (
                <label key={field}>
                  {field === group.low ? "Lowest note" : "Highest note"}
                  <input value={notes[field]} maxLength={5} autoComplete="off" autoCapitalize="off" spellCheck={false}
                    onChange={(event) => setNotes({ ...notes, [field]: event.target.value })} />
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className={styles.result} aria-live="polite" aria-atomic="true">
        {fit.ok ? (
          <>
            <h3>Closest fit</h3>
            <p className={styles.answer}>{shiftLabel(fit.options[0].shift)} <span>·</span> {fit.options[0].low} to {fit.options[0].high}</p>
            {fit.minShift !== fit.maxShift && (
              <>
                <p>Shifts from {signed(fit.minShift)} to {signed(fit.maxShift)} semitones fit both ends of the melody.</p>
                <ul className={styles.alternatives}>
                  {fit.options.slice(1).map(({ shift, low, high }) => (
                    <li key={shift}>{shiftLabel(shift)} · {low} to {high}</li>
                  ))}
                </ul>
              </>
            )}
          </>
        ) : <p>{fit.error}</p>}
      </div>
    </div>
  );
}
