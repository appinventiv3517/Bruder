"use client";

import { DATA_DATE, DATA_SOURCE, KG_TO_LB, ModelId, modelById } from "@/lib/data";
import { useRegion } from "@/components/RegionProvider";
import { CountUp } from "@/components/CountUp";
import styles from "./detail.module.css";

export function KeyFigures({ id }: { id: ModelId }) {
  const { region } = useRegion();
  const m = modelById(id)!;
  const u = region.units;
  const mass = (kg: number) => (u === "lb" ? kg * KG_TO_LB : kg);
  const figs = [
    { label: "Sleeps", value: m.sleeps, unit: "" },
    { label: "Tare", value: mass(m.tare), unit: u },
    { label: region.terms.trailerMax, value: mass(m.atm), unit: u },
    { label: "Payload", value: mass(m.atm - m.tare), unit: u },
  ];
  return (
    <section className={`container ${styles.figures}`} aria-labelledby="figures-title">
      <h2 id="figures-title" className="visually-hidden">
        Key figures
      </h2>
      <dl className={styles.figList}>
        {figs.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>
              <CountUp value={f.value} />
              {f.unit && <span className={styles.figUnit}> {f.unit}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <p className="source">
        <span className="tag tag-demo">Demo data</span> {DATA_SOURCE}, {DATA_DATE}. Final figures to be supplied by Bruder engineering.
      </p>
    </section>
  );
}
