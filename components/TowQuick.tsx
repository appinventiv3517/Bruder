"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { MODELS, ModelId, formatMass, vehicleById } from "@/lib/data";
import { TOW_LABELS, towCheck } from "@/lib/build";
import { PRESETS, PresetId, presetBuild } from "@/lib/towmatch";
import { useRegion } from "./RegionProvider";
import { StateIcon } from "./Icons";
import { CaptureButton } from "./Capture";
import { VehiclePicker } from "@/app/configure/VehiclePicker";
import { useStickyFit } from "@/lib/useStickyFit";
import styles from "./TowQuick.module.css";

/** Tow-Match in three choices: trailer, pack, vehicle. The answer is instant. */
export function TowQuick({ model: fixed, heading = "h3" }: { model?: ModelId; heading?: "h2" | "h3" }) {
  const { region } = useRegion();
  const uid = useId();
  const market = region.id === "global" ? "au" : region.id;
  const [model, setModel] = useState<ModelId>(fixed ?? "EXP-7");
  const [preset, setPreset] = useState<PresetId>("touring");
  const [vehicleId, setVehicleId] = useState<string>("");
  const vid = vehicleById(vehicleId)?.market === market ? vehicleId : "";
  const build = presetBuild(fixed ?? model, preset, vid || undefined);
  const check = towCheck(build);
  const H = heading;
  const stickyRef = useStickyFit<HTMLDivElement>();
  const m = (kg: number | null) => (kg == null ? "Unknown" : formatMass(kg, region.units));
  const full = `/tow-match?model=${build.model}&preset=${preset}${vid ? `&vehicle=${vid}` : ""}`;

  return (
    <div className={styles.quick}>
      <div className={styles.inputs}>
        {!fixed && (
          <fieldset className={styles.fs}>
            <legend>Bruder</legend>
            <div className={styles.models}>
              {MODELS.map((x) => (
                <label key={x.id}>
                  <input type="radio" name={`${uid}-m`} checked={model === x.id} onChange={() => setModel(x.id)} />
                  <span>{x.id}</span>
                </label>
              ))}
            </div>
          </fieldset>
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
        <div className={styles.fs}>
          <p className={styles.legendLike}>Your tow vehicle</p>
          <VehiclePicker build={build} setBuild={(b) => setVehicleId(b.vehicleId ?? "")} manualHref={full} showResult={false} compact />
        </div>
      </div>

      <div ref={stickyRef} className={`${styles.result} ${vid ? styles[check.state] : ""}`} aria-live="polite">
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
