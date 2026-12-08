"use client";

import { useMemo, useState } from "react";
import { Build, ManualVehicle } from "@/lib/build";
import { KG_TO_LB } from "@/lib/data";
import { useRegion } from "@/components/RegionProvider";
import { VehiclePicker } from "./VehiclePicker";
import styles from "./configure.module.css";

type Mode = "list" | "manual";

const MANUAL_FIELDS: Array<{ key: keyof Omit<ManualVehicle, "label">; label: string; hint: string }> = [
  { key: "towCap", label: "Braked towing capacity", hint: "From the vehicle handbook or plate." },
  { key: "ballMax", label: "Maximum ball mass", hint: "Also called tongue weight or nose weight." },
  { key: "gvm", label: "Vehicle maximum loaded mass", hint: "GVM or GVWR." },
  { key: "gcm", label: "Combined maximum mass", hint: "GCM or GCWR." },
  { key: "kerb", label: "Kerb mass", hint: "The vehicle empty, with fluids." },
];

export function TowStep({ build, setBuild, onSkip }: { build: Build; setBuild: (b: Partial<Build>) => void; onSkip?: () => void }) {
  const { region } = useRegion();
  const u = region.units;
  const toKg = (n: number) => (u === "lb" ? n / KG_TO_LB : n);
  const fromKg = (n: number) => Math.round(u === "lb" ? n * KG_TO_LB : n);

  const [mode, setMode] = useState<Mode>(build.manual ? "manual" : "list");

  // Manual entry state, held as strings in display units
  const initialManual = useMemo(() => {
    const m = build.manual;
    const o: Record<string, string> = { label: m?.label ?? "" };
    for (const f of MANUAL_FIELDS) o[f.key] = m ? String(fromKg(m[f.key])) : "";
    return o;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [manual, setManual] = useState<Record<string, string>>(initialManual);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [manualSaved, setManualSaved] = useState(false);

  const submitManual = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const nums: Record<string, number> = {};
    for (const f of MANUAL_FIELDS) {
      const raw = manual[f.key]?.trim();
      const n = Number(raw);
      if (!raw) errs[f.key] = `Enter the ${f.label.toLowerCase()}.`;
      else if (!Number.isFinite(n) || n <= 0) errs[f.key] = `Enter the ${f.label.toLowerCase()} as a number above zero, in ${u}.`;
      else nums[f.key] = toKg(n);
    }
    if (!errs.ballMax && !errs.towCap && nums.ballMax >= nums.towCap) errs.ballMax = "Maximum ball mass should be lower than the towing capacity. Check the figure.";
    if (!errs.gvm && !errs.kerb && nums.kerb >= nums.gvm) errs.kerb = "Kerb mass should be lower than the vehicle maximum loaded mass. Check the figure.";
    if (!errs.gcm && !errs.gvm && nums.gcm <= nums.gvm) errs.gcm = "Combined maximum should be higher than the vehicle maximum loaded mass. Check the figure.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = MANUAL_FIELDS.find((f) => errs[f.key]);
      if (first) document.getElementById(`man-${first.key}`)?.focus();
      return;
    }
    setBuild({
      vehicleId: undefined,
      manual: {
        label: manual.label.trim() || "Vehicle entered by hand",
        towCap: nums.towCap,
        ballMax: nums.ballMax,
        gvm: nums.gvm,
        gcm: nums.gcm,
        kerb: nums.kerb,
      },
    });
    setManualSaved(true);
  };

  const hasVehicle = !!(build.vehicleId || build.manual);

  return (
    <div className={styles.towStep}>
      <div role="group" aria-label="How to add your vehicle" className={styles.views}>
        <button type="button" aria-pressed={mode === "list"} onClick={() => setMode("list")}>
          Choose from list
        </button>
        <button type="button" aria-pressed={mode === "manual"} onClick={() => setMode("manual")}>
          Enter ratings
        </button>
      </div>

      {mode === "list" && <VehiclePicker build={build} setBuild={setBuild} onManual={() => setMode("manual")} />}

      {mode === "manual" && (
        <form onSubmit={submitManual} noValidate className={styles.manual}>
          <fieldset className={styles.fieldset}>
            <legend>Vehicle ratings</legend>
            <p className="hint">Use the figures from your vehicle handbook or compliance plate, in {u}.</p>
            <div className={`field ${styles.full}`}>
              <label htmlFor="man-label">Vehicle name (optional)</label>
              <input id="man-label" className="input" value={manual.label} onChange={(e) => setManual({ ...manual, label: e.target.value })} autoComplete="off" />
            </div>
            <div className={styles.cascade}>
              {MANUAL_FIELDS.map((f) => (
                <div className="field" key={f.key}>
                  <label htmlFor={`man-${f.key}`}>
                    {f.label} ({u})
                  </label>
                  <input
                    id={`man-${f.key}`}
                    className="input"
                    inputMode="numeric"
                    value={manual[f.key]}
                    onChange={(e) => {
                      setManual({ ...manual, [f.key]: e.target.value.replace(/[^0-9.]/g, "") });
                      setManualSaved(false);
                    }}
                    aria-invalid={errors[f.key] ? true : undefined}
                    aria-describedby={`man-${f.key}-hint${errors[f.key] ? ` man-${f.key}-err` : ""}`}
                    required
                  />
                  <p id={`man-${f.key}-hint`} className="hint">
                    {f.hint}
                  </p>
                  {errors[f.key] && (
                    <p id={`man-${f.key}-err`} className="error">
                      {errors[f.key]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </fieldset>
          <div className={styles.row}>
            <button type="submit" className="btn">
              Use these ratings
            </button>
            <span role="status" className={styles.savedNote}>
              {manualSaved ? "Ratings added to the tow check." : ""}
            </span>
          </div>
        </form>
      )}

      <fieldset className={styles.fieldset}>
        <legend>Planned load</legend>
        <p className="hint">The check adds these to the build. Adjust them to match how you travel.</p>
        <div className={styles.cascade}>
          <div className="field">
            <label htmlFor="load-trailer">In the trailer ({u})</label>
            <input
              id="load-trailer"
              className="input"
              type="number"
              min={0}
              step={u === "lb" ? 20 : 10}
              value={fromKg(build.load)}
              onChange={(e) => setBuild({ load: Math.max(0, toKg(Number(e.target.value) || 0)) })}
              aria-describedby="load-trailer-hint"
            />
            <p id="load-trailer-hint" className="hint">
              Water, food, gear and gas.
            </p>
          </div>
          <div className="field">
            <label htmlFor="load-vehicle">In the tow vehicle ({u})</label>
            <input
              id="load-vehicle"
              className="input"
              type="number"
              min={0}
              step={u === "lb" ? 20 : 10}
              value={fromKg(build.vehicleLoad)}
              onChange={(e) => setBuild({ vehicleLoad: Math.max(0, toKg(Number(e.target.value) || 0)) })}
              aria-describedby="load-vehicle-hint"
            />
            <p id="load-vehicle-hint" className="hint">
              People, cargo and accessories such as a bar or drawers.
            </p>
          </div>
        </div>
      </fieldset>

      <div className={styles.row}>
        {hasVehicle ? (
          <button type="button" className="btn btn-ghost" onClick={() => setBuild({ vehicleId: undefined, manual: undefined })}>
            Remove vehicle
          </button>
        ) : (
          onSkip && (
            <button type="button" className="btn btn-ghost" onClick={onSkip}>
              Skip and add a vehicle later
            </button>
          )
        )}
      </div>
    </div>
  );
}
