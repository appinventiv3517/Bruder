"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Build, LimitRow, TowState, TOW_LABELS, towCheck } from "@/lib/build";
import { VEHICLES, Vehicle, formatMass, vehicleById } from "@/lib/data";
import { useRegion } from "@/components/RegionProvider";
import { StateIcon } from "@/components/Icons";
import styles from "./picker.module.css";

/*
 * The tow vehicle, chosen one step at a time: make, then model, then year,
 * then variant. Each step appears once the one before it is answered, and
 * every choice on offer carries the tow check for this build, so a warning
 * shows before the reader commits to it rather than at the end.
 *
 * The market follows the region chosen in the top bar. Demo data and a demo
 * method throughout: results are a guide, never a certification.
 */

type Tally = { ok: number; check: number; outside: number; total: number };

const ORDER: TowState[] = ["ok", "check", "outside"];

function tally(list: Vehicle[], states: Map<string, TowState>): Tally {
  const t = { ok: 0, check: 0, outside: 0, total: list.length };
  for (const v of list) t[states.get(v.id) ?? "check"]++;
  return t;
}

/** One state for a group: all fine, all outside, or a mix that needs a look. */
function groupState(t: Tally): TowState {
  if (t.ok === t.total) return "ok";
  if (t.outside === t.total) return "outside";
  return "check";
}

function groupText(t: Tally): string {
  if (t.ok === t.total) return t.total === 1 ? "Within every limit" : "All within every limit";
  if (t.outside === t.total) return t.total === 1 ? "Outside a limit" : "All outside a limit";
  if (t.ok > 0) return `${t.ok} of ${t.total} within every limit`;
  return t.outside > 0 ? `${t.check} need a check, ${t.outside} outside` : "Needs a check";
}

const uniq = <T,>(xs: T[]) => [...new Set(xs)];

export function VehiclePicker({
  build,
  setBuild,
  onManual,
  manualHref,
  showResult = true,
  compact,
}: {
  build: Build;
  setBuild: (b: Partial<Build>) => void;
  onManual?: () => void;
  /** Where "Enter the ratings by hand" goes when this picker cannot take them itself. */
  manualHref?: string;
  /** Off when the host shows its own result beside the picker. */
  showResult?: boolean;
  /** Tighter spacing, for the quick check. */
  compact?: boolean;
}) {
  const { region } = useRegion();
  const u = region.units;
  // The market is the region in the top bar; "Global" lists Australian models.
  const market = region.id === "global" ? "au" : region.id;
  const marketLabel = region.id === "global" ? "Australia" : region.label;

  const current = build.vehicleId ? vehicleById(build.vehicleId) : undefined;
  const [make, setMake] = useState(current?.market === market ? current.make : "");
  const [model, setModel] = useState(current?.market === market ? current.model : "");
  const [year, setYear] = useState(current?.market === market ? String(current.year) : "");

  // A new region in the top bar starts the choice again in that market.
  const lastMarket = useRef(market);
  useEffect(() => {
    if (lastMarket.current === market) return;
    lastMarket.current = market;
    setMake("");
    setModel("");
    setYear("");
    if (build.vehicleId) setBuild({ vehicleId: undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [market]);

  const inMarket = useMemo(() => VEHICLES.filter((v) => v.market === market), [market]);

  // The tow check for every vehicle on offer, against this build as it stands.
  const states = useMemo(() => {
    const m = new Map<string, TowState>();
    for (const v of inMarket) m.set(v.id, towCheck({ ...build, vehicleId: v.id, manual: undefined }).state);
    return m;
  }, [inMarket, build]);

  // The build against its own rating, whatever the vehicle.
  const own = useMemo(() => towCheck({ ...build, vehicleId: undefined, manual: undefined }).rows.find((r) => r.key === "trailerMax"), [build]);

  const byMake = (mk: string) => inMarket.filter((v) => v.make === mk);
  const byModel = (mo: string) => byMake(make).filter((v) => v.model === mo);
  const byYear = (y: string) => byModel(model).filter((v) => String(v.year) === y);

  const makes = uniq(inMarket.map((v) => v.make));
  const models = make ? uniq(byMake(make).map((v) => v.model)) : [];
  const yearsList = model ? uniq(byModel(model).map((v) => String(v.year))) : [];
  const variants = year ? byYear(year) : [];

  const chosen = current && current.market === market && current.make === make && current.model === model && String(current.year) === year ? current : undefined;

  // Smarter steps: a step with a single answer is answered for the reader.
  useEffect(() => {
    if (make && !model && models.length === 1) setModel(models[0]);
  }, [make, model, models]);
  useEffect(() => {
    if (year && !chosen && variants.length === 1) setBuild({ vehicleId: variants[0].id, manual: undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, chosen, variants.length]);

  const pickMake = (x: string) => {
    setMake(x);
    setModel("");
    setYear("");
    if (build.vehicleId) setBuild({ vehicleId: undefined });
  };
  const pickModel = (x: string) => {
    setModel(x);
    setYear("");
    if (build.vehicleId) setBuild({ vehicleId: undefined });
  };
  const pickYear = (x: string) => {
    setYear(x);
    if (build.vehicleId) setBuild({ vehicleId: undefined });
  };

  // What the reader has narrowed to so far, for the running status line.
  const scope = chosen ? [chosen] : year ? variants : model ? byModel(model) : make ? byMake(make) : inMarket;
  const scopeName = chosen ? "This vehicle" : year ? `The ${year} ${make} ${model}` : model ? `The ${make} ${model}` : make ? make : `Vehicles in ${marketLabel}`;
  const scopeTally = tally(scope, states);

  const result = chosen ? towCheck({ ...build, vehicleId: chosen.id, manual: undefined }) : null;

  return (
    <div className={`${styles.picker} ${compact ? styles.pickerCompact : ""}`} data-fx="off">
      <div className={styles.head}>
        <p className={styles.market}>
          Vehicles sold in <strong>{marketLabel}</strong>
          <span className={styles.marketNote}>{region.id === "global" ? "Change the region in the top bar to see another market." : "From the region in the top bar."}</span>
        </p>
        <span className="tag tag-demo">Demo data</span>
      </div>

      {own && own.state !== "ok" && (
        <Notice state={own.state}>
          {own.state === "outside" ? (
            <>
              This build is {formatMass(-(own.margin ?? 0), u)} over its own {region.terms.trailerMax}, so no vehicle can pass yet. Reduce the planned load or options first.
            </>
          ) : (
            <>This build is close to its own {region.terms.trailerMax}. Every vehicle below carries that check as well.</>
          )}
        </Notice>
      )}

      <Step n={1} title="Make">
        {makes.map((x, i) => (
          <Choice key={x} name="tv-make" i={i} checked={make === x} onPick={() => pickMake(x)} label={x} tally={tally(byMake(x), states)} />
        ))}
      </Step>

      {make && (
        <Step n={2} title="Model" key={`m-${make}`} note={models.length === 1 ? `${make} offers one model here, so it is chosen for you.` : undefined}>
          {models.map((x, i) => (
            <Choice key={x} name="tv-model" i={i} checked={model === x} onPick={() => pickModel(x)} label={x} tally={tally(byModel(x), states)} />
          ))}
        </Step>
      )}

      {model && (
        <Step n={3} title="Year" key={`y-${make}-${model}`}>
          {yearsList.map((x, i) => (
            <Choice key={x} name="tv-year" i={i} checked={year === x} onPick={() => pickYear(x)} label={x} tally={tally(byYear(x), states)} compact />
          ))}
        </Step>
      )}

      {year && (
        <Step n={4} title="Variant" key={`v-${make}-${model}-${year}`} note={variants.length === 1 ? "One variant for this year, so it is chosen for you." : undefined} wide>
          {variants.map((v, i) => (
            <Choice
              key={v.id}
              name="tv-variant"
              i={i}
              checked={chosen?.id === v.id}
              onPick={() => setBuild({ vehicleId: v.id, manual: undefined })}
              label={v.variant}
              detail={`Tows ${formatMass(v.towCap, u)} · ${region.terms.ball} ${formatMass(v.ballMax, u)}`}
              tally={tally([v], states)}
              single
            />
          ))}
        </Step>
      )}

      <p className={styles.status} role="status" aria-live="polite">
        {!chosen && (
          <>
            <StateIcon state={groupState(scopeTally)} size={18} className={styles[`ic-${groupState(scopeTally)}`]} />
            <span>
              {scopeName}: {groupText(scopeTally).toLowerCase()} for this {build.model} build.
            </span>
          </>
        )}
      </p>

      {showResult && result && chosen && <Result key={chosen.id} result={result} vehicle={chosen} />}

      <p className={styles.manualLink}>
        Not listed?{" "}
        {manualHref ? (
          <Link href={manualHref} className="btn btn-text">
            Enter the ratings in the full Tow-Match
          </Link>
        ) : (
          <button type="button" className="btn btn-text" onClick={onManual}>
            Enter the ratings by hand
          </button>
        )}
      </p>
    </div>
  );
}

function Step({ n, title, note, wide, children }: { n: number; title: string; note?: string; wide?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLFieldSetElement>(null);
  // A new step slides into view; bring it on screen if it opened below the fold.
  useEffect(() => {
    if (n === 1) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 40) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "auto" });
    }
  }, [n]);
  return (
    <fieldset ref={ref} className={`${styles.step} ${n > 1 ? styles.stepIn : ""}`}>
      <legend className={styles.legend}>
        <span className={styles.stepNo} aria-hidden="true">
          {String(n).padStart(2, "0")}
        </span>
        {title}
      </legend>
      {note && <p className={styles.note}>{note}</p>}
      <div className={`${styles.choices} ${wide ? styles.wide : ""}`}>{children}</div>
    </fieldset>
  );
}

function Choice({
  name,
  i,
  checked,
  onPick,
  label,
  detail,
  tally: t,
  compact,
  single,
}: {
  name: string;
  i: number;
  checked: boolean;
  onPick: () => void;
  label: string;
  detail?: string;
  tally: Tally;
  compact?: boolean;
  single?: boolean;
}) {
  const state = groupState(t);
  const text = single ? TOW_LABELS[state] : groupText(t);
  return (
    <label className={`${styles.choice} ${compact ? styles.compact : ""}`} data-state={state} style={{ "--i": i } as CSSProperties}>
      <input type="radio" name={name} className={styles.radio} checked={checked} onChange={onPick} />
      <span className={styles.choiceName}>{label}</span>
      {detail && <span className={styles.choiceDetail}>{detail}</span>}
      <span className={styles.choiceState}>
        <StateIcon state={state} size={14} className={styles[`ic-${state}`]} />
        {text}
      </span>
      <span className={styles.tick} aria-hidden="true" />
    </label>
  );
}

function Notice({ state, children }: { state: TowState; children: ReactNode }) {
  return (
    <p className={styles.notice} data-state={state}>
      <StateIcon state={state} size={18} className={styles[`ic-${state}`]} />
      <span>{children}</span>
    </p>
  );
}

function Result({ result, vehicle }: { result: ReturnType<typeof towCheck>; vehicle: Vehicle }) {
  const { region } = useRegion();
  const u = region.units;
  const issues = result.rows.filter((r) => r.state !== "ok").sort((a, b) => ORDER.indexOf(b.state) - ORDER.indexOf(a.state));
  const line = (r: LimitRow) => {
    const name = region.terms[r.key];
    if (r.margin == null) return `${name}: no rating to check against.`;
    if (r.margin < 0) return `${name}: ${formatMass(r.figure, u)} against a limit of ${formatMass(r.limit ?? 0, u)}, ${formatMass(-r.margin, u)} over.`;
    return `${name}: ${formatMass(r.margin, u)} to spare against ${formatMass(r.limit ?? 0, u)}, under the 10 per cent margin.`;
  };
  return (
    <section className={styles.result} data-state={result.state} aria-label="Tow check for this vehicle">
      <div className={styles.resultHead}>
        <StateIcon state={result.state} size={26} className={styles[`ic-${result.state}`]} />
        <div>
          <p className={styles.resultState}>{TOW_LABELS[result.state]}</p>
          <p className={styles.resultVehicle}>
            {vehicle.year} {vehicle.make} {vehicle.model}, {vehicle.variant}, with this {result.totals.model.id} build
          </p>
        </div>
      </div>
      {issues.length > 0 ? (
        <ul className={styles.issues}>
          {issues.map((r) => (
            <li key={r.key} data-state={r.state}>
              <StateIcon state={r.state} size={16} className={styles[`ic-${r.state}`]} />
              {line(r)}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.allClear}>Every limit has at least a 10 per cent margin with the planned load.</p>
      )}
      <p className={styles.fine}>Demo method and demo ratings. A guide only, not a certification. Confirm with the vehicle handbook and a Bruder advisor.</p>
    </section>
  );
}
