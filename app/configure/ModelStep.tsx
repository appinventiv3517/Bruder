"use client";

import { Build, TowState, normaliseForModel, towCheck } from "@/lib/build";
import { MODELS, ModelId, formatMass } from "@/lib/data";
import { useRegion } from "@/components/RegionProvider";
import { StateIcon, Tick } from "@/components/Icons";
import { TowStatus, TowWarning } from "./TowPanel";
import styles from "./configure.module.css";

const SHORT: Record<TowState, string> = {
  ok: "Within limits",
  check: "Check required",
  outside: "Outside a limit",
};

/** The tow check for a model, keeping the build's compatible options, loads and vehicle. */
function checkFor(build: Build, id: ModelId) {
  return towCheck({ ...build, model: id, options: normaliseForModel(build.options, id) });
}

export function ModelStep({
  build,
  onChange,
  onAddVehicle,
}: {
  build: Build;
  onChange: (id: ModelId) => void;
  onAddVehicle: () => void;
}) {
  const { region } = useRegion();
  const value = build.model;
  const check = towCheck(build);
  const vehicle = check.vehicle;
  const fits = vehicle ? MODELS.filter((m) => checkFor(build, m.id).state === "ok").map((m) => m.id) : [];

  return (
    <fieldset className={styles.fieldset}>
      <legend className="visually-hidden">Model</legend>

      <div className={styles.modelList}>
        {MODELS.map((m) => {
          const on = m.id === value;
          const st = vehicle ? checkFor(build, m.id).state : null;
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
              {st && (
                <span className={`${styles.modelFit} ${styles[`st_${st}`]}`}>
                  <StateIcon state={st} size={16} />
                  <span>
                    <span className="visually-hidden">Tow check: </span>
                    {SHORT[st]}
                  </span>
                </span>
              )}
              <span className={styles.optCheck} aria-hidden="true">
                {on && <Tick />}
              </span>
            </label>
          );
        })}
      </div>
      {/* The tow check for the selected model runs as soon as it is chosen. */}
      <div className={styles.modelTow} role="status">
        {vehicle ? (
          <>
            <p className={styles.modelTowLabel}>
              Tow check for the {value} with your {vehicle.label} <span className="tag tag-demo">Demo</span>
            </p>
            {check.state !== "outside" && <TowStatus state={check.state} compact />}
            <TowWarning check={check} model={value} />
            {check.state !== "ok" && (
              <p className={styles.modelTowFits}>
                {fits.length ? (
                  <>
                    Within every limit for this vehicle:{" "}
                    {fits.map((id, i) => (
                      <span key={id}>
                        {i > 0 && ", "}
                        <button type="button" className="btn btn-text" onClick={() => onChange(id)}>
                          {id}
                        </button>
                      </span>
                    ))}
                    .
                  </>
                ) : (
                  "No model is within every limit for this vehicle with the planned load."
                )}
              </p>
            )}
          </>
        ) : (
          <>
            <p className={styles.modelTowLabel}>Tow check</p>
            <p>Select your tow vehicle to check the {value} against its ratings before you configure it.</p>
            <button type="button" className="btn btn-ghost" onClick={onAddVehicle}>
              Select your tow vehicle
            </button>
          </>
        )}
      </div>

      <p className="source">
        Demo data. Changing model keeps every compatible choice and tells you about any that are removed. Tow results use the planned
        load and are provisional, not a certification.
      </p>
    </fieldset>
  );
}
