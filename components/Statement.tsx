import { Fragment, type CSSProperties } from "react";
import styles from "./Statement.module.css";

interface Row {
  label: string;
  /** The statement, with the emphasised phrase between the two plain parts. */
  before: string;
  strong: string;
  after: string;
}

const ROWS: Row[] = [
  { label: "Origin", before: "Engineered in", strong: "Australia", after: "." },
  { label: "Proven", before: "Tested across", strong: "six continents", after: "." },
  { label: "Trusted", before: "Trusted by the", strong: "Australian Defence Force", after: "." },
];

/**
 * The proof statement as three editorial rows. A hairline draws across each
 * row and its words resolve from a soft blur as the page scrolls; the claim
 * itself carries the emphasis, in full white against muted grey. Driven by
 * --sn from ScrollFX; without script or with reduced motion it shows finished.
 */
export function Statement() {
  let index = 0;
  const words = (text: string, strong: boolean) =>
    text
      .split(" ")
      .filter(Boolean)
      .map((w, k, all) => {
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

  const count = ROWS.reduce((n, r) => n + `${r.before} ${r.strong}`.split(" ").length, 0);

  return (
    <ol className={styles.rows} data-scrub data-fx="off" style={{ "--n": count } as CSSProperties}>
      {ROWS.map((r, ri) => {
        const first = index;
        return (
          <li key={r.label} className={styles.row} style={{ "--i": first } as CSSProperties}>
            <span className={styles.rule} aria-hidden="true" />
            <p className={styles.meta}>
              <span className={styles.num}>{String(ri + 1).padStart(2, "0")}</span>
              {r.label}
            </p>
            <p className={styles.text}>
              {words(r.before, false)} {words(r.strong, true)}
              {r.after}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
