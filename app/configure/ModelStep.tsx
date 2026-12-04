"use client";

import { MODELS, ModelId, formatMass } from "@/lib/data";
import { useRegion } from "@/components/RegionProvider";
import { Tick } from "@/components/Icons";
import styles from "./configure.module.css";

export function ModelStep({ value, onChange }: { value: ModelId; onChange: (id: ModelId) => void }) {
  const { region } = useRegion();
  return (
    <fieldset className={styles.fieldset}>
      <legend className="visually-hidden">Model</legend>
      <div className={styles.modelList}>
        {MODELS.map((m) => {
          const on = m.id === value;
          return (
            <label key={m.id} className={`${styles.modelOpt} ${on ? styles.optOn : ""}`}>
              <input type="radio" name="model" className={styles.optInput} checked={on} onChange={() => onChange(m.id)} />
              <span className={styles.modelName}>{m.id}</span>
              <span className={styles.optDetail}>{m.line}</span>
              <span className={styles.optMeta}>
                <span>Sleeps {m.sleeps}</span>
                <span>Tare {formatMass(m.tare, region.units)}</span>
                <span>From {m.basePrice.toLocaleString("en-GB")}</span>
              </span>
              <span className={styles.optCheck} aria-hidden="true">
                {on && <Tick />}
              </span>
            </label>
          );
        })}
      </div>
      <p className="source">Demo data. Changing model keeps every compatible choice and tells you about any that are removed.</p>
    </fieldset>
  );
}
