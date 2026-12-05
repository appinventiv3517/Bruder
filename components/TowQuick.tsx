"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { MODELS, ModelId, VEHICLES, formatMass } from "@/lib/data";
import { TOW_LABELS, towCheck } from "@/lib/build";
import { PRESETS, PresetId, presetBuild } from "@/lib/towmatch";
import { useRegion } from "./RegionProvider";
import { StateIcon } from "./Icons";
import { CaptureButton } from "./Capture";
import styles from "./TowQuick.module.css";

/** Tow-Match in three choices: trailer, pack, vehicle. The answer is instant. */
export function TowQuick({ model: fixed, heading = "h3" }: { model?: ModelId; heading?: "h2" | "h3" }) {
  const { region } = useRegion();
  const uid = useId();
  const market = region.id === "global" ? "au" : region.id;
  const vehicles = useMemo(() => VEHICLES.filter((v) => v.market === market && v.year === 2026), [market]);
  const [model, setModel] = useState<ModelId>(fixed ?? "EXP-7");
  const [preset, setPreset] = useState<PresetId>("touring");
  const [vehicleId, setVehicleId] = useState<string>("");
  const vid = vehicles.some((v) => v.id === vehicleId) ? vehicleId : "";
  const build = presetBuild(fixed ?? model, preset, vid || undefined);
  const check = towCheck(build);
  const H = heading;
  const m = (kg: number | null) => (kg == null ? "Unknown" : formatMass(kg, region.units));
  const makes = [...new Set(vehicles.map((v) => v.make))];
  const full = `/tow-match?model=${build.model}&preset=${preset}${vid ? `&vehicle=${vid}` : ""}`;

  return (
    <div className={styles.quick}>
      <div className={styles.inputs}>
        {!fixed && (
          <div className="field">
            <label htmlFor={`${uid}-m`}>Bruder</label>
            <select id={`${uid}-m`} className="select" value={model} onChange={(e) => setModel(e.target.value as ModelId)}>
              {MODELS.map((x) => (
                <option key={x.id}>{x.id}</option>
              ))}
            </select>
          </div>
        )}
        <fieldset className={styles.fs}>
          <legend>How you will travel</legend>
          <div className={styles.seg}>
            {PRESETS.map((p) => (
              <label key={p.id} title={p.detail}>
                <input type="radio" name={`${uid}-p`} checked={preset === p.id} onChange={() => setPreset(p.id)} />
                <span>{p.label}</span>
              </label>
            ))}
          </div>
          <p className="hint">{PRESETS.find((p) => p.id === preset)?.detail}</p>
        </fieldset>
        <div className="field">
          <label htmlFor={`${uid}-v`}>Your tow vehicle</label>
          <select id={`${uid}-v`} className="select" value={vid} onChange={(e) => setVehicleId(e.target.value)}>
            <option value="">Select your vehicle</option>
            {makes.map((mk) => (
              <optgroup key={mk} label={mk}>
                {vehicles
                  .filter((v) => v.make === mk)
                  .map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.year} {v.model} {v.variant}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          <p className="hint">
            <span className="tag tag-demo">Demo</span> Fictional vehicles for {region.id === "global" ? "Australia" : region.label}. The full Tow-Match takes any vehicle by its ratings.
          </p>
        </div>
      </div>

      <div className={`${styles.result} ${vid ? styles[check.state] : ""}`} aria-live="polite">
        <H className={styles.verdict}>
          <StateIcon state={check.state} size={26} />
          <span>{vid ? TOW_LABELS[check.state] : "Select a vehicle"}</span>
        </H>
        <p className={styles.against}>
          {build.model}, {PRESETS.find((p) => p.id === preset)?.label.toLowerCase()}, loaded {m(check.totals.loaded)}
          {check.vehicle ? `, behind a ${check.vehicle.label}` : ""}
        </p>
        {vid && (
          <ul className={styles.rows}>
            {check.rows
              .filter((r) => r.key !== "trailerMax")
              .map((r) => {
                const used = r.limit ? Math.min(1.15, r.figure / r.limit) : 0;
                return (
                  <li key={r.key} className={styles[r.state]}>
                    <span className={styles.rowHead}>
                      <StateIcon state={r.state} size={14} />
                      {region.terms[r.key]}
                    </span>
                    <span className={styles.bar} aria-hidden="true">
                      <span style={{ width: `${(used / 1.15) * 100}%` }} />
                      <i style={{ left: `${(1 / 1.15) * 100}%` }} />
                    </span>
                    <span className={styles.nums}>
                      {m(r.figure)} of {m(r.limit)}
                    </span>
                  </li>
                );
              })}
          </ul>
        )}
        <div className={styles.actions}>
          <Link href={full} className="btn">
            Open full Tow-Match
          </Link>
          {vid && <CaptureButton id="towmatch" model={build.model} hasVehicle context={`${check.vehicle?.label}: ${TOW_LABELS[check.state]}`} label="Email me this result" />}
        </div>
        <p className="source">Provisional. Demo ratings and method. Not a safety or legal certification.</p>
      </div>
    </div>
  );
}
