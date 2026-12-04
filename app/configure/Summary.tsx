"use client";

import Link from "next/link";
import { Build, shortCode, totals, towCheck } from "@/lib/build";
import { CATEGORIES, formatMass } from "@/lib/data";
import { useRegion } from "@/components/RegionProvider";
import { TowPanel } from "./TowPanel";
import styles from "./configure.module.css";

export function Summary({
  build,
  enquireHref,
  advisorHref,
  onSave,
  onEditVehicle,
  headingLevel = 2,
}: {
  build: Build;
  enquireHref: string;
  advisorHref: string;
  onSave: () => void;
  onEditVehicle: () => void;
  headingLevel?: 2 | 3;
}) {
  const { region } = useRegion();
  const t = totals(build);
  const check = towCheck(build);
  const H = headingLevel === 2 ? "h2" : "h3";
  const m = (kg: number) => formatMass(kg, region.units);

  return (
    <div className={styles.summary}>
      <div className={styles.summaryHead}>
        <p className={styles.summaryModel}>{build.model}</p>
        <p className={styles.code}>
          Build code <strong>{shortCode(build)}</strong> <span className="tag tag-verify">Placeholder code</span>
        </p>
      </div>

      <TowPanel check={check} headingLevel={headingLevel} onAddVehicle={onEditVehicle} />

      <section aria-label="Specification">
        <H className={styles.sumTitle}>Specification</H>
        <table className={styles.sumTable}>
          <caption className="visually-hidden">Chosen options with mass and price, demo data</caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Mass</th>
              <th scope="col">Price</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{build.model} base</th>
              <td>{m(t.model.tare)}</td>
              <td>{t.model.basePrice.toLocaleString("en-GB")}</td>
            </tr>
            {CATEGORIES.map((c) => {
              const opts = t.opts.filter((o) => o.category === c.id);
              if (!opts.length) return null;
              return [
                <tr key={c.id} className={styles.sumGroup}>
                  <th scope="rowgroup" colSpan={3}>
                    {c.label}
                  </th>
                </tr>,
                ...opts.map((o) => (
                  <tr key={o.id}>
                    <th scope="row">
                      {o.label}
                      {o.standard && <span className={styles.std}> Standard</span>}
                    </th>
                    <td>{o.mass ? `+${m(o.mass)}` : "None"}</td>
                    <td>{o.price ? `+${o.price.toLocaleString("en-GB")}` : "Included"}</td>
                  </tr>
                )),
              ];
            })}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Estimated build tare</th>
              <td>{m(t.buildTare)}</td>
              <td />
            </tr>
            <tr>
              <th scope="row">Indicative price</th>
              <td />
              <td>
                <strong>{t.price.toLocaleString("en-GB")}</strong>
              </td>
            </tr>
          </tfoot>
        </table>
        <p className="source">
          <span className="tag tag-demo">Demo data</span> Prices in demo units. Indicative price only. On-road costs, registration,
          delivery and local taxes are separate and vary by region.
        </p>
      </section>

      <section aria-label="Next steps" className={styles.nextSteps}>
        <H className={styles.sumTitle}>Next Steps</H>
        <div className={styles.row}>
          <Link href={enquireHref} className="btn">
            Enquire with this build
          </Link>
          <Link href={advisorHref} className="btn btn-ghost">
            Speak to a Bruder advisor
          </Link>
          <button type="button" className="btn btn-ghost" onClick={onSave}>
            Save build
          </button>
        </div>
      </section>
    </div>
  );
}
