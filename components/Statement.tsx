"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { IMAGES } from "@/lib/assets";
import { subjectFor } from "@/lib/subjects";
import styles from "./Statement.module.css";

interface Row {
  label: string;
  /** The statement, with the emphasised phrase between the two plain parts. */
  before: string;
  strong: string;
  after: string;
  /** One supporting line, restating claims made elsewhere on the site. Copy to verify. */
  line: string;
  slot: string;
}

const ROWS: Row[] = [
  { label: "Origin", before: "Engineered in", strong: "Australia", after: ".", line: "Every Bruder is engineered and built in Australia, and tested first on Australian tracks.", slot: "studio" },
  { label: "Proven", before: "Tested across", strong: "six continents", after: ".", line: "Owners travel with their Bruders on six continents, far from the nearest service.", slot: "river" },
  { label: "Trusted", before: "Trusted by the", strong: "Australian Defence Force", after: ".", line: "The same engineering, chosen for Defence use.", slot: "rockCrawl" },
];

const centre = (file?: string) => {
  if (!file) return undefined;
  const s = subjectFor(file);
  return s ? `${Math.round(((s.box[0] + s.box[2]) / 2) * 100)}% ${Math.round(((s.box[1] + s.box[3]) / 2) * 100)}%` : undefined;
};

/**
 * The proof, as a short scroll story. On wide screens a large photograph
 * holds in place on the left and changes with each claim, while the three
 * statements pass on the right; the one in the middle of the screen is lit
 * and its words rise into place the first time it arrives. On narrow
 * screens each statement carries its own photograph above it. Text never
 * sits on a photograph. With reduced motion every row shows finished.
 */
export function Statement() {
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState<boolean[]>(() => ROWS.map(() => false));
  const rows = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setSeen(ROWS.map(() => true));
      return;
    }
    // The statement in a band across the middle of the screen is lit.
    const focus = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = rows.current.indexOf(e.target as HTMLLIElement);
          if (i >= 0) setActive(i);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    // Its words and photograph reveal once it is well onto the screen.
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = rows.current.indexOf(e.target as HTMLLIElement);
          if (i >= 0) setSeen((s) => (s[i] ? s : s.map((v, k) => (k === i ? true : v))));
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    rows.current.forEach((el) => {
      if (!el) return;
      focus.observe(el);
      reveal.observe(el);
    });
    return () => {
      focus.disconnect();
      reveal.disconnect();
    };
  }, []);

  return (
    <div className={styles.wrap} data-fx="off" style={{ "--active": active } as CSSProperties}>
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.frame}>
          {ROWS.map((r, i) => {
            const img = IMAGES[r.slot];
            return img?.src ? (
              <div key={r.slot} className={`${styles.shot} ${i === active ? styles.shotOn : ""}`}>
                <Image src={img.src} alt="" fill sizes="(max-width: 900px) 100vw, 45vw" style={{ objectPosition: centre(img.file) }} />
              </div>
            ) : null;
          })}
        </div>
        <div className={styles.stageFoot}>
          <span className={styles.count}>
            <span className={styles.countNow} key={active}>
              {String(active + 1).padStart(2, "0")}
            </span>
            <span className={styles.countAll}>/ {String(ROWS.length).padStart(2, "0")}</span>
          </span>
          <span className={styles.bars}>
            {ROWS.map((r, i) => (
              <i key={r.label} className={i === active ? styles.barOn : i < active ? styles.barPast : ""} />
            ))}
          </span>
          <span className={styles.stageLabel} key={`l-${active}`}>
            {ROWS[active].label}
          </span>
        </div>
      </div>

      <ol className={styles.rows}>
        {ROWS.map((r, ri) => {
          let index = 0;
          const words = (text: string, strong: boolean) =>
            text.split(" ").map((w, k, all) => {
              const i = index++;
              return (
                <Fragment key={`${w}-${i}`}>
                  <span className={`${styles.word} ${strong ? styles.strong : ""}`} style={{ "--i": i } as CSSProperties}>
                    {w}
                  </span>
                  {k < all.length - 1 ? " " : ""}
                </Fragment>
              );
            });
          const img = IMAGES[r.slot];
          return (
            <li
              key={r.label}
              ref={(el) => {
                rows.current[ri] = el;
              }}
              className={`${styles.row} ${ri === active ? styles.rowOn : ""} ${seen[ri] ? styles.rowSeen : ""}`}
            >
              {img?.src && (
                <span className={styles.rowShot} aria-hidden="true">
                  <Image src={img.src} alt="" fill sizes="100vw" style={{ objectPosition: centre(img.file) }} />
                </span>
              )}
              <p className={styles.meta}>
                <span className={styles.num}>{String(ri + 1).padStart(2, "0")}</span>
                <span className={styles.rule} aria-hidden="true" />
                {r.label}
              </p>
              <p className={styles.text}>
                {words(r.before, false)} {words(r.strong, true)}
                {r.after}
              </p>
              <p className={styles.line}>{r.line}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
