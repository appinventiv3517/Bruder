"use client";

import { useState, type ReactNode } from "react";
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

/**
 * Shown when the build is outside a specified limit for the chosen vehicle:
 * names each limit it is over and by how much. A warning, not a block.
 */
export function TowWarning({ check, model }: { check: Check; model: string }) {
  const { region } = useRegion();
  if (!check.vehicle || check.state !== "outside") return null;
  const over = check.rows.filter((r) => r.state === "outside");
  return (
    <div className={styles.towWarn}>
      <p className={styles.towWarnTitle}>
        <StateIcon state="outside" size={20} />
        The {model} is outside a limit of this vehicle
      </p>
      <ul>
        {over.map((r) => (
          <li key={r.key}>
            {region.terms[r.key]}: over by {r.margin == null ? "an unknown amount" : formatMass(Math.abs(r.margin), region.units)}
          </li>
        ))}
      </ul>
      <p>
        You can still configure this build. To tow it with this vehicle, try a lighter model, reduce the planned load or choose
        another vehicle. This is a provisional result from demo data.
      </p>
    </div>
  );
}

export function TowPanel({
  check,
  compact,
  onAddVehicle,
  onChangeVehicle,
  model,
  headingLevel = 2,
  children,
}: {
  check: Check;
  compact?: boolean;
  onAddVehicle?: () => void;
  /** Shown beside the vehicle name when a vehicle is set. */
  onChangeVehicle?: () => void;
  /** Model name for the warning. */
  model?: string;
  headingLevel?: 2 | 3;
  /** Placed under the vehicle line, for the vehicle picker. */
  children?: ReactNode;
}) {
  const { region } = useRegion();
  const H = headingLevel === 2 ? "h2" : "h3";
  const m = (kg: number | null) => (kg == null ? "Not entered" : formatMass(kg, region.units));
  const [showHow, setShowHow] = useState(false);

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
            {onChangeVehicle && (
              <>
                {" "}
                <button type="button" className="btn btn-text" onClick={onChangeVehicle}>
                  Change vehicle
                </button>
              </>
            )}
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
      {model && <TowWarning check={check} model={model} />}
      {children}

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
                {!compact && showHow && <span className={styles.how}>{r.how}</span>}
              </th>
              <td>{m(r.limit)}</td>
              <td>{m(r.figure)}</td>
              <td className={styles.margin}>{r.margin == null ? "Unknown" : `${r.margin < 0 ? "Over by " : ""}${m(Math.abs(r.margin))}`}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {!compact && (
        <button type="button" className={`btn btn-text ${styles.howToggle}`} aria-expanded={showHow} onClick={() => setShowHow((x) => !x)}>
          {showHow ? "Hide how each limit is worked out" : "How each limit is worked out"}
        </button>
      )}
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
