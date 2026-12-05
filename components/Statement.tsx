import Image from "next/image";
import { Fragment, type CSSProperties } from "react";
import { IMAGES } from "@/lib/assets";
import styles from "./Statement.module.css";

interface Line {
  words: string[];
  /** Index of words that carry the red underline. */
  mark?: number[];
  /** A small photograph that opens up after this word. */
  pill?: { after: number; slot: string };
  /** Six dots that light in turn after the last word. */
  dots?: number;
}

const LINES: Line[] = [
  { words: ["Engineered", "in", "Australia."], mark: [2], pill: { after: 0, slot: "studio" } },
  { words: ["Tested", "across", "six", "continents."], mark: [2, 3], dots: 6 },
  { words: ["Trusted", "by", "the", "Australian", "Defence", "Force."], mark: [4, 5], pill: { after: 0, slot: "rockCrawl" } },
];

const COUNT = LINES.reduce((n, l) => n + l.words.length, 0);

/**
 * The proof statement, read as the page scrolls. Lines slide in from either
 * side, words rise out of a blur as they light, photographs open between the
 * words, the six continents count up as dots, and the key phrases are
 * underlined. Driven by --sn from ScrollFX; without script or with reduced
 * motion everything shows in its finished state.
 */
export function Statement() {
  let index = 0;
  return (
    <p className={styles.text} data-scrub data-fx="off" style={{ "--n": COUNT } as CSSProperties}>
      {LINES.map((line, li) => (
        <span key={li} className={styles.line}>
          {line.words.map((w, wi) => {
            const i = index++;
            const v = { "--i": i } as CSSProperties;
            const pill = line.pill?.after === wi ? IMAGES[line.pill.slot] : null;
            const last = wi === line.words.length - 1;
            return (
              <Fragment key={wi}>
              <span className={styles.group}>
                <span className={`${styles.word} ${line.mark?.includes(wi) ? styles.mark : ""}`} style={v}>
                  {w}
                </span>
                {pill?.src && (
                  <span className={styles.pill} style={{ "--i": i + 0.6 } as CSSProperties} aria-hidden="true">
                    <Image src={pill.src} alt="" fill sizes="200px" className={styles.pillImg} />
                  </span>
                )}
                {last && line.dots && (
                  <span className={styles.dots} aria-hidden="true">
                    {Array.from({ length: line.dots }, (_, d) => (
                      <i key={d} style={{ "--i": i + 0.5 + d * 0.4 } as CSSProperties} />
                    ))}
                  </span>
                )}
              </span>{" "}
              </Fragment>
            );
          })}
        </span>
      ))}
    </p>
  );
}
