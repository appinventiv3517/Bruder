"use client";

import { DATA_DATE, DATA_SOURCE, formatMass } from "@/lib/data";
import { TOW_LABELS, towCheck } from "@/lib/build";
import { StateIcon } from "@/components/Icons";
import { useRegion } from "@/components/RegionProvider";
import styles from "./configure.module.css";

type Check = ReturnType<typeof towCheck>;

export function TowStatus({ state, compact }: { state: Check["state"]; compact?: boolean }) {
  return (
    <span className={`${styles.status} ${styles[`st_${state}`]} ${compact ? styles.statusCompact : ""}`}>
      <StateIcon state={state} size={compact ? 18 : 22} />
      <span>{TOW_LABELS[state]}</span>
    </span>
  );
}

export function TowPanel({
  check,
  compact,
  onAddVehicle,
  headingLevel = 2,
}: {
  check: Check;
  compact?: boolean;
  onAddVehicle?: () => void;
  headingLevel?: 2 | 3;
}) {
  const { region } = useRegion();
  const H = headingLevel === 2 ? "h2" : "h3";
  const m = (kg: number | null) => (kg == null ? "Not entered" : formatMass(kg, region.units));

  return (
    <section className={`${styles.tow} ${compact ? styles.towCompact : ""}`} aria-label="Tow suitability">
      <div className={styles.towTop}>
        <H className={styles.towTitle}>Tow Check</H>
        <span className="tag tag-demo">Demo data</span>
      </div>
      <TowStatus state={check.state} />
      <p className={styles.towVehicle}>
        {check.vehicle ? (
          <>
            Against <strong>{check.vehicle.label}</strong>
          </>
        ) : (
          <>
            No tow vehicle added. Only the trailer rating is checked.{" "}
            {onAddVehicle && (
              <button type="button" className="btn btn-text" onClick={onAddVehicle}>
                Add a tow vehicle
              </button>
            )}
          </>
        )}
      </p>

      <table className={styles.limits}>
        <caption className="visually-hidden">Limits considered, with limit, build figure and margin</caption>
        <thead>
          <tr>
            <th scope="col">Limit considered</th>
            <th scope="col">Limit</th>
            <th scope="col">Build</th>
            <th scope="col">Margin</th>
          </tr>
        </thead>
        <tbody>
          {check.rows.map((r) => (
            <tr key={r.key} className={styles[`row_${r.state}`]}>
              <th scope="row">
                <span className={styles.rowName}>
                  <StateIcon state={r.state} size={16} />
                  <span>
                    {region.terms[r.key]}
                    <span className="visually-hidden">: {TOW_LABELS[r.state]}</span>
                  </span>
                </span>
                {!compact && <span className={styles.how}>{r.how}</span>}
              </th>
              <td>{m(r.limit)}</td>
              <td>{m(r.figure)}</td>
              <td className={styles.margin}>{r.margin == null ? "Unknown" : `${r.margin < 0 ? "Over by " : ""}${m(Math.abs(r.margin))}`}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="source">
        Source: {DATA_SOURCE}, {DATA_DATE}. Margins under 10 per cent of a limit are marked for a check (demo threshold).
      </p>
      {!compact && (
        <p className={styles.disclaimer}>
          Provisional result. It uses demo ratings and a demo method that Bruder engineering has not yet supplied or approved. It is
          not a safety or legal certification. Confirm every figure against your vehicle and trailer plates and documents.
        </p>
      )}
    </section>
  );
}
