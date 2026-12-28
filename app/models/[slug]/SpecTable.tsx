"use client";

import { ModelId, formatMass, modelById } from "@/lib/data";
import { useRegion } from "@/components/RegionProvider";
import styles from "./detail.module.css";

export function SpecTable({ id }: { id: ModelId }) {
  const { region } = useRegion();
  const m = modelById(id)!;
  const rows: Array<[string, string]> = [
    ["Tare", formatMass(m.tare, region.units)],
    [region.terms.trailerMax, formatMass(m.atm, region.units)],
    ["Payload", formatMass(m.atm - m.tare, region.units)],
    [`${region.terms.ball} at tare (estimate)`, formatMass(m.tare * m.ballRatio, region.units)],
    ["Body length", `${(m.lengthMm / 1000).toFixed(1)} m`],
    ["Sleeps", String(m.sleeps)],
    ["Indicative base price", `${m.basePrice.toLocaleString("en-GB")} demo units`],
  ];
  return (
    <>
      <p className={styles.specNote}>
        <span className="tag tag-demo">Demo data</span> Figures are illustrative.
      </p>
      <table className={styles.spec}>
        <caption className="visually-hidden">{m.id} specifications, demo data</caption>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Figure</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="source">Indicative price excludes on-road costs, registration and delivery, which vary by region.</p>
    </>
  );
}
