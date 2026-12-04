"use client";

import { useRegion } from "./RegionProvider";
import styles from "./RegionTerms.module.css";

const ROWS: Array<{ key: "trailerMax" | "towCap" | "ball" | "vehicleMax" | "combined"; meaning: string }> = [
  { key: "trailerMax", meaning: "The most the loaded trailer may weigh, set by the trailer maker." },
  { key: "towCap", meaning: "The heaviest braked trailer the vehicle maker allows the vehicle to tow." },
  { key: "ball", meaning: "The downward load the trailer places on the tow ball." },
  { key: "vehicleMax", meaning: "The most the loaded tow vehicle may weigh, including the ball load." },
  { key: "combined", meaning: "The most the loaded vehicle and loaded trailer may weigh together." },
];

export function RegionTerms() {
  const { region } = useRegion();
  return (
    <div className={styles.wrap}>
      <p className={styles.note}>
        Showing terms for <strong>{region.label}</strong>, in {region.units}.
      </p>
      <dl className={styles.list}>
        {ROWS.map((r) => (
          <div key={r.key}>
            <dt>{region.terms[r.key]}</dt>
            <dd>{r.meaning}</dd>
          </div>
        ))}
      </dl>
      <p className="source">Definitions are draft and need review by Bruder engineering for each market.</p>
    </div>
  );
}
