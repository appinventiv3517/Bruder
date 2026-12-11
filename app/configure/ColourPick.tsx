"use client";

import styles from "./configure.module.css";

/** A custom colour for EXP builds, chosen from a colour picker. */
const PRESETS = [
  { name: "Raven Black", hex: "#2b2c2e" },
  { name: "Gunmetal Grey", hex: "#6f7173" },
  { name: "Desert Sand", hex: "#a39684" },
  { name: "Bush Olive", hex: "#5f6448" },
  { name: "Arctic White", hex: "#e8e8e4" },
];

export function ColourPick({ id, label, value, onChange }: { id: string; label: string; value?: string; onChange: (v?: string) => void }) {
  return (
    <fieldset className={styles.fieldset}>
      <legend>{label}</legend>
      <div className={styles.presets} role="radiogroup" aria-label={`${label} presets`}>
        {PRESETS.map((c) => (
          <button key={c.hex} type="button" role="radio" aria-checked={value === c.hex} aria-label={c.name} title={c.name}
            className={styles.preset} style={{ background: c.hex }} onClick={() => onChange(c.hex)} />
        ))}
      </div>
      <div className={styles.colourRow}>
        <input id={id} type="color" className={styles.colourInput} value={value ?? "#6f7173"} onChange={(e) => onChange(e.target.value)} />
        <label htmlFor={id} className={styles.colourText}>
          <strong>{PRESETS.find((c) => c.hex === value)?.name ?? (value ? value.toUpperCase() : "Or choose any colour")}</strong>
          <span>EXP models can be finished in a colour of your choice. Price on application.</span>
        </label>
        {value && (
          <button type="button" className="btn btn-text" onClick={() => onChange(undefined)}>
            Clear
          </button>
        )}
      </div>
    </fieldset>
  );
}
