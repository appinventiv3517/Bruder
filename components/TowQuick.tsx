"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { KG_TO_LB, MODELS, ModelId, formatMass } from "@/lib/data";
import type { TowState } from "@/lib/build";
import { SPECS } from "@/lib/specs";
import { useRegion } from "./RegionProvider";
import { StateIcon } from "./Icons";
import { CaptureButton } from "./Capture";
import { useStickyFit } from "@/lib/useStickyFit";
import styles from "./TowQuick.module.css";

const VERDICT: Record<TowState, string> = {
  ok: "Within your towing capacity",
  check: "Within capacity, with little margin",
  outside: "Above your towing capacity",
};

/**
 * Tow-Match at its simplest: the published maximum loaded mass of a Bruder
 * against the towing capacity in the visitor's own handbook.
 */
export function TowQuick({ model: fixed, heading = "h3" }: { model?: ModelId; heading?: "h2" | "h3" }) {
  const { region } = useRegion();
  const uid = useId();
  const [picked, setPicked] = useState<ModelId>(fixed ?? "EXP-7");
  const [chassis, setChassis] = useState(0);
  const [typed, setTyped] = useState("");
  const model = fixed ?? picked;
  const spec = SPECS[model];
  const atm = spec.atm[Math.min(chassis, spec.atm.length - 1)];
  const H = heading;
  const stickyRef = useStickyFit<HTMLDivElement>();
  const m = (kg: number) => formatMass(kg, region.units);
  const term = region.terms.trailerMax;

  const entered = Number(typed.replace(/[,\s]/g, ""));
  const cap = entered > 0 ? (region.units === "lb" ? entered / KG_TO_LB : entered) : null;
  // Rounded to the kilogram, so a rating typed in pounds still equals its metric twin.
  const spare = cap == null ? null : Math.round(cap - atm);
  const state: TowState = cap == null || spare == null ? "check" : spare < 0 ? "outside" : spare < cap * 0.1 ? "check" : "ok";

  return (
    <div className={styles.quick} data-fx="off">
      <div className={styles.inputs}>
        {!fixed && (
          <fieldset className={styles.fs}>
            <legend>Bruder</legend>
            <div className={styles.models}>
              {MODELS.map((x) => (
                <label key={x.id}>
                  <input type="radio" name={`${uid}-m`} checked={model === x.id} onChange={() => setPicked(x.id)} />
                  <span>{x.id}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {spec.atm.length > 1 && (
          <fieldset className={styles.fs}>
            <legend>Chassis rating</legend>
            <div className={`${styles.seg} ${styles.segTwo}`}>
              {spec.atm.map((kg, i) => (
                <label key={kg}>
                  <input type="radio" name={`${uid}-c`} checked={atm === kg} onChange={() => setChassis(i)} />
                  <span>{m(kg)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <div className="field">
          <label htmlFor={`${uid}-cap`}>
            Your vehicle&rsquo;s {region.terms.towCap.toLowerCase()} ({region.units})
          </label>
          <input id={`${uid}-cap`} className="input" type="text" inputMode="numeric" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} aria-describedby={`${uid}-hint`} />
          <p id={`${uid}-hint`} className="hint">
            You will find it in your vehicle handbook.
          </p>
        </div>
      </div>

      <div ref={stickyRef} className={`${styles.result} ${cap != null ? styles[state] : ""}`} aria-live="polite">
        <H className={styles.verdict}>
          <StateIcon state={state} size={26} />
          <span>{cap != null ? VERDICT[state] : "Enter your towing capacity"}</span>
        </H>
        <p className={styles.against}>
          {model}, {term} {m(atm)}
          {spec.tare ? `, ${region.units === "lb" ? "dry weight" : "tare"} from ${m(spec.tare)}` : ""}
        </p>
        {cap != null && spare != null && (
          <ul className={styles.rows}>
            <li className={styles[state]}>
              <span className={styles.rowHead}>
                <StateIcon state={state} size={14} />
                {region.terms.towCap}
              </span>
              <span className={styles.bar} aria-hidden="true">
                <span style={{ width: `${(Math.min(1.15, atm / cap) / 1.15) * 100}%` }} />
                <i style={{ left: `${(1 / 1.15) * 100}%` }} />
              </span>
              <span className={styles.nums}>
                {m(atm)} of {m(cap)}
              </span>
            </li>
          </ul>
        )}
        <div className={styles.actions}>
          <Link href={`/tow-match?model=${model}`} className="btn">
            Open full Tow-Match
          </Link>
          {cap != null && <CaptureButton id="towmatch" model={model} hasVehicle context={`${region.terms.towCap} ${m(cap)}: ${VERDICT[state]}`} label="Email me this result" />}
        </div>
        <p className="source">
          Trailer figures as published by Bruder; weights vary with options and build. This checks towing capacity only. Confirm {region.terms.ball.toLowerCase()}, {region.terms.vehicleMax} and {region.terms.combined} in your vehicle handbook. Not a safety or legal certification.
        </p>
      </div>
    </div>
  );
}
