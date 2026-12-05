import Image from "next/image";
import { Fragment, type CSSProperties } from "react";
import { IMAGES } from "@/lib/assets";
import styles from "./Statement.module.css";

interface Row {
  label: string;
  /** The statement, with the emphasised phrase between the two plain parts. */
  before: string;
  strong: string;
  after: string;
  /** Photograph that opens beside the label while the row has focus. */
  slot: string;
}

const ROWS: Row[] = [
  { label: "Origin", before: "Engineered in", strong: "Australia", after: ".", slot: "studio" },
  { label: "Proven", before: "Tested across", strong: "six continents", after: ".", slot: "river" },
  { label: "Trusted", before: "Trusted by the", strong: "Australian Defence Force", after: ".", slot: "rockCrawl" },
];

/**
 * The proof statement as three editorial rows, read like a spotlight moving
 * down the page. Each row is scroll-linked on its own (ScrollFX data-scrub):
 * its hairline draws across and its words resolve from a soft blur as it
 * arrives; the row nearest the middle of the screen is fully lit while the
 * others step back; its photograph opens beside the label; and the claim
 * fills with light from grey to white. Without script or with reduced motion
 * every row shows finished and fully lit.
 */
export function Statement() {
  return (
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
        const count = `${r.before} ${r.strong}`.split(" ").length;
        const img = IMAGES[r.slot];
        return (
          <li key={r.label} className={styles.row} data-scrub data-fx="off" style={{ "--n": count } as CSSProperties}>
            <span className={styles.rule} aria-hidden="true" />
            <div className={styles.side}>
              <p className={styles.meta}>
                <span className={styles.num}>{String(ri + 1).padStart(2, "0")}</span>
                {r.label}
              </p>
              {img?.src && (
                <span className={styles.thumb} aria-hidden="true">
                  <Image src={img.src} alt="" fill sizes="(max-width: 760px) 96px, 180px" className={styles.thumbImg} />
                </span>
              )}
            </div>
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
