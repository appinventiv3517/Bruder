"use client";

import styles from "./configure.module.css";

/** A custom colour for EXP builds, chosen from a colour picker. */
export function ColourPick({ id, label, value, onChange }: { id: string; label: string; value?: string; onChange: (v?: string) => void }) {
  return (
    <fieldset className={styles.fieldset}>
      <legend>{label}</legend>
      <div className={styles.colourRow}>
        <input id={id} type="color" className={styles.colourInput} value={value ?? "#6f7173"} onChange={(e) => onChange(e.target.value)} />
        <label htmlFor={id} className={styles.colourText}>
          <strong>{value ? value.toUpperCase() : "Choose any colour"}</strong>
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
