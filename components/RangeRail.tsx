"use client";

import Link from "next/link";
import Image from "next/image";
import { MODELS, formatMass } from "@/lib/data";
import { REGION_CONTENT } from "@/lib/regions";
import { imageFor } from "@/lib/assets";
import { useRegion } from "./RegionProvider";
import styles from "./RangeRail.module.css";

/** The range as a horizontal rail, with the region's lead models first. */
export function RangeRail() {
  const { region } = useRegion();
  const lead = REGION_CONTENT[region.id].lead;
  const ordered = [...MODELS].sort((a, b) => {
    const ia = lead.indexOf(a.id);
    const ib = lead.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

  return (
    <ul className={styles.rail}>
      {ordered.map((m) => {
        const img = imageFor(m.id);
        return (
          <li key={m.id} className={styles.item}>
            <article className={styles.card}>
              {img.src && <Image src={img.src} alt="" fill sizes="(max-width: 760px) 85vw, 30vw" className={styles.img} />}
              <div className={styles.shade} aria-hidden="true" />
              <div className={styles.body}>
                {lead.includes(m.id) && <p className={styles.lead}>Leading in {region.label}</p>}
                <p className={styles.family}>{m.family} series</p>
                <h3 className={styles.name}>
                  <Link href={`/models/${m.slug}`} className={styles.link}>
                    {m.id}
                  </Link>
                </h3>
                <p className={styles.line}>{m.line}</p>
                <p className={styles.facts}>
                  Sleeps {m.sleeps} <span aria-hidden="true">/</span> Tare {formatMass(m.tare, region.units)} <span className="tag tag-demo">Demo</span>
                </p>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
