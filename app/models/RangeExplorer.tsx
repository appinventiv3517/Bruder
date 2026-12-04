"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MODELS, Model, ModelId, formatMass, DATA_SOURCE, DATA_DATE, KG_TO_LB } from "@/lib/data";
import { useRegion } from "@/components/RegionProvider";
import { ModelCard } from "@/components/ModelCard";
import { StateIcon } from "@/components/Icons";
import styles from "./models.module.css";

type Series = "all" | "ADX" | "EXP";
type Crew = "any" | "2" | "3";

const MAX_COMPARE = 3;

function Score({ value, label }: { value: number; label: string }) {
  return (
    <span className={styles.score} role="img" aria-label={`${label}: ${value} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < value ? styles.on : styles.off} />
      ))}
      <span className={styles.scoreNum} aria-hidden="true">
        {value}/5
      </span>
    </span>
  );
}

export function RangeExplorer() {
  const { region } = useRegion();
  const [series, setSeries] = useState<Series>("all");
  const [crew, setCrew] = useState<Crew>("any");
  const [towInput, setTowInput] = useState("");
  const [compare, setCompare] = useState<ModelId[]>(["EXP-7", "EXP-10", "ADX-18"]);
  const [message, setMessage] = useState("");

  const towKg = useMemo(() => {
    const n = Number(towInput);
    if (!towInput || !Number.isFinite(n) || n <= 0) return null;
    return region.units === "lb" ? n / KG_TO_LB : n;
  }, [towInput, region.units]);

  const visible = MODELS.filter((m) => (series === "all" || m.family === series) && (crew === "any" || m.sleeps >= Number(crew)));

  const toggle = (id: ModelId) => {
    if (compare.includes(id)) {
      setCompare(compare.filter((c) => c !== id));
      setMessage(`${id} removed from comparison.`);
    } else if (compare.length >= MAX_COMPARE) {
      setMessage(`You can compare up to ${MAX_COMPARE} models. Remove one first.`);
    } else {
      setCompare([...compare, id]);
      setMessage(`${id} added to comparison.`);
    }
  };

  const towFit = (m: Model) => {
    if (towKg == null) return null;
    if (m.atm <= towKg * 0.9) return "ok" as const;
    if (m.tare <= towKg) return "check" as const;
    return "outside" as const;
  };
  const fitLabel = { ok: "Model rating within your figure", check: "Depends on options and load", outside: "Empty mass above your figure" };

  const chosen = MODELS.filter((m) => compare.includes(m.id));

  return (
    <>
      <section className={`container ${styles.filters}`} aria-labelledby="filter-title">
        <h2 id="filter-title" className="visually-hidden">
          Filter the range
        </h2>
        <fieldset className={styles.group}>
          <legend>Series</legend>
          <div className={styles.segmented}>
            {(["all", "ADX", "EXP"] as Series[]).map((s) => (
              <label key={s}>
                <input type="radio" name="series" value={s} checked={series === s} onChange={() => setSeries(s)} />
                <span>{s === "all" ? "All" : `${s} series`}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className={styles.group}>
          <legend>Sleeps</legend>
          <div className={styles.segmented}>
            {(["any", "2", "3"] as Crew[]).map((c) => (
              <label key={c}>
                <input type="radio" name="crew" value={c} checked={crew === c} onChange={() => setCrew(c)} />
                <span>{c === "any" ? "Any" : `${c} or more`}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={`field ${styles.towField}`}>
          <label htmlFor="tow-quick">Your vehicle towing capacity ({region.units})</label>
          <input
            id="tow-quick"
            className="input"
            inputMode="numeric"
            pattern="[0-9]*"
            value={towInput}
            onChange={(e) => setTowInput(e.target.value.replace(/[^0-9]/g, ""))}
            aria-describedby="tow-quick-hint"
            placeholder="For example 3000"
          />
          <p id="tow-quick-hint" className="hint">
            A first guide by model only. Options and load change the answer, so the configurator gives the full check.
          </p>
        </div>
      </section>

      <section className="container" aria-labelledby="results-title">
        <h2 id="results-title" className="visually-hidden">
          Models
        </h2>
        <p className={styles.count} aria-live="polite">
          Showing {visible.length} of {MODELS.length} models
        </p>
        <ul className={styles.cards}>
          {visible.map((m) => {
            const fit = towFit(m);
            const inCompare = compare.includes(m.id);
            return (
              <li key={m.id}>
                <ModelCard model={m}>
                  {fit && (
                    <p className={`${styles.fit} ${styles[fit]}`}>
                      <StateIcon state={fit} size={18} />
                      {fitLabel[fit]} <span className="tag tag-demo">Demo</span>
                    </p>
                  )}
                  <div className={styles.cardActions}>
                    <button type="button" className={`btn btn-ghost ${styles.small}`} aria-pressed={inCompare} onClick={() => toggle(m.id)}>
                      {inCompare ? "In comparison" : "Add to compare"}
                    </button>
                    <Link href={`/configure?model=${m.id}`} className={`btn ${styles.small}`}>
                      Configure
                    </Link>
                  </div>
                </ModelCard>
              </li>
            );
          })}
        </ul>
        <p className="visually-hidden" aria-live="polite">
          {message}
        </p>
      </section>

      <section id="compare" className={`section ${styles.compare}`} aria-labelledby="compare-title">
        <div className="container">
          <div className={styles.compareHead}>
            <h2 id="compare-title">Compare</h2>
            <p className={styles.note}>
              <span className="tag tag-demo">Demo data</span> All figures are invented placeholders. {DATA_SOURCE}, {DATA_DATE}. Figures
              on the live site conflict between pages and were not used.
            </p>
          </div>
          {chosen.length === 0 ? (
            <p>Add models to compare using the buttons above.</p>
          ) : (
            <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Comparison table, scrolls sideways">
              <table className={styles.table}>
                <caption className="visually-hidden">Comparison of selected models. Demo data.</caption>
                <thead>
                  <tr>
                    <th scope="col">Model</th>
                    {chosen.map((m) => (
                      <th scope="col" key={m.id}>
                        <Link href={`/models/${m.slug}`}>{m.id}</Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className={styles.rowGroup}>
                    <th scope="rowgroup" colSpan={chosen.length + 1}>
                      Capability
                    </th>
                  </tr>
                  {(
                    [
                      ["remote", "Remote travel"],
                      ["selfSufficiency", "Self-sufficiency"],
                      ["space", "Living space"],
                      ["towEase", "Ease of tow"],
                    ] as const
                  ).map(([k, label]) => (
                    <tr key={k}>
                      <th scope="row">{label}</th>
                      {chosen.map((m) => (
                        <td key={m.id}>
                          <Score value={m.scores[k]} label={label} />
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className={styles.rowGroup}>
                    <th scope="rowgroup" colSpan={chosen.length + 1}>
                      Mass and size
                    </th>
                  </tr>
                  <tr>
                    <th scope="row">Tare</th>
                    {chosen.map((m) => (
                      <td key={m.id}>{formatMass(m.tare, region.units)}</td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">{region.terms.trailerMax}</th>
                    {chosen.map((m) => (
                      <td key={m.id}>{formatMass(m.atm, region.units)}</td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Payload</th>
                    {chosen.map((m) => (
                      <td key={m.id}>{formatMass(m.atm - m.tare, region.units)}</td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Body length</th>
                    {chosen.map((m) => (
                      <td key={m.id}>{(m.lengthMm / 1000).toFixed(1)} m</td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Sleeps</th>
                    {chosen.map((m) => (
                      <td key={m.id}>{m.sleeps}</td>
                    ))}
                  </tr>
                  <tr className={styles.rowGroup}>
                    <th scope="rowgroup" colSpan={chosen.length + 1}>
                      Price
                    </th>
                  </tr>
                  <tr>
                    <th scope="row">Indicative base price</th>
                    {chosen.map((m) => (
                      <td key={m.id}>{m.basePrice.toLocaleString("en-GB")} demo units</td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">
                      <span className="visually-hidden">Actions</span>
                    </th>
                    {chosen.map((m) => (
                      <td key={m.id}>
                        <Link href={`/configure?model=${m.id}`} className="btn btn-text">
                          Configure {m.id}
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
          <p className="source">
            Source: {DATA_SOURCE}, {DATA_DATE}. Indicative price excludes on-road costs, which vary by region.
          </p>
        </div>
      </section>
    </>
  );
}
