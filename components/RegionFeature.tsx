"use client";

import Link from "next/link";
import Image from "next/image";
import { modelById } from "@/lib/data";
import { REGION_CONTENT } from "@/lib/regions";
import { IMAGES } from "@/lib/assets";
import { subjectFor } from "@/lib/subjects";
import { useRegion } from "./RegionProvider";
import { CaptureButton } from "./Capture";
import styles from "./RegionFeature.module.css";

const SCENE = { au: "redEarth", na: "grassDusk", eu: "river", uae: "dune", global: "hero" } as const;

/** What changes by region: lead models, terms, routes and the next step. */
export function RegionFeature() {
  const { region } = useRegion();
  const c = REGION_CONTENT[region.id];
  const img = IMAGES[SCENE[region.id]];
  // The photograph is a band above the words, framed on its vehicles.
  const sub = subjectFor(img.file);
  const pos = sub ? `${Math.round(((sub.box[0] + sub.box[2]) / 2) * 100)}% ${Math.round(((sub.box[1] + sub.box[3]) / 2) * 100)}%` : undefined;

  return (
    <section className={styles.wrap} aria-labelledby="region-title" key={region.id} data-scrub>
      {img.src && (
        <div className={styles.band}>
          <Image src={img.src} alt="" fill sizes="100vw" className={styles.img} style={{ objectPosition: pos }} />
        </div>
      )}
      <div className={`container ${styles.inner}`}>
        <div className={styles.text}>
          <p className="eyebrow">{c.eyebrow}</p>
          <h2 id="region-title" className={styles.title}>
            {c.title}
          </h2>
          <p className={styles.body}>{c.body}</p>
          <ul className={styles.points}>
            {c.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <div className={styles.ctas}>
            <CaptureButton id={c.cta.capture} className="btn" label={c.cta.label} />
            <span className={styles.route}>Enquiries go to the {c.route}. Demo routing.</span>
          </div>
        </div>
        <div className={styles.lead}>
          <p className={styles.leadLabel}>Lead models in {region.label}</p>
          <ul>
            {c.lead.map((id) => (
              <li key={id}>
                <Link href={`/models/${modelById(id)!.slug}`}>{id}</Link>
              </li>
            ))}
          </ul>
          <p className="source">Shows, dealers and terms are placeholders for Bruder to confirm.</p>
        </div>
      </div>
    </section>
  );
}
