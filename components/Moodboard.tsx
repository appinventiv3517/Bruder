"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "./useInView";
import { Media } from "./Media";
import styles from "./Moodboard.module.css";

interface Props {
  wide: string;
  life: string;
  macro: string;
  caption?: string;
}

/** Layered mini-moodboard: wide landscape, then lifestyle or interior, then macro detail. */
export function Moodboard({ wide, life, macro, caption }: Props) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref);
  // Hide layers only once script runs, so the images still show without it.
  const [armed, setArmed] = useState(false);
  useEffect(() => setArmed(true), []);
  return (
    <figure ref={ref} data-fx="off" className={`${styles.board} ${armed ? styles.armed : ""} ${seen ? styles.seen : ""}`}>
      <div className={styles.wide}>
        <Media slot={wide} kind="engineering" ratio="16 / 9" sizes="(max-width: 760px) 100vw, 70vw" />
      </div>
      <div className={styles.life}>
        <Media slot={life} kind="lifestyle" ratio="4 / 5" sizes="(max-width: 760px) 60vw, 28vw" />
      </div>
      <div className={styles.macro}>
        <Media slot={macro} kind="lifestyle" ratio="1 / 1" sizes="(max-width: 760px) 45vw, 18vw" />
      </div>
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  );
}
