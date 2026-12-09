"use client";

import { ReactNode, useEffect, useRef } from "react";
import { Media } from "./Media";
import { CLIPS } from "@/lib/assets";
import { HeroFilm } from "./HeroFilm";
import styles from "./MoodBlock.module.css";

interface Props {
  /** Layer 1, the foundation: a wide landscape with hard corners. */
  wide: string;
  /** Layer 2, the lifestyle: interior or people, slightly rounded. */
  life: string;
  /** Layer 3, the blueprint: a macro detail, partly obscured. */
  macro: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
  flip?: boolean;
  id?: string;
  caption?: string;
  /** A film for the landscape layer, in place of the photograph. */
  film?: keyof typeof CLIPS;
}

/**
 * The guide's mini-moodboard. Three layers that share one colour story, set
 * off the grid and moving at different rates, with the text breaking into
 * the landscape.
 */
export function MoodBlock({ wide, life, macro, eyebrow, title, children, flip, id, caption, film }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const p = (window.innerHeight - r.top) / (window.innerHeight + r.height);
        el.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(4));
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={ref} className={`${styles.block} ${flip ? styles.flip : ""}`} aria-labelledby={id}>
      <div className={styles.layers}>
        <div className={styles.macro}>
          <Media slot={macro} kind="lifestyle" ratio="1 / 1" compact sizes="(max-width: 760px) 40vw, 20vw" />
        </div>
        <div className={styles.wide}>
          {film ? (
            <div className={styles.filmLayer}>
              <HeroFilm film={CLIPS[film]} control />
            </div>
          ) : (
            <Media slot={wide} kind="engineering" ratio="16 / 9" sizes="(max-width: 760px) 100vw, 72vw" />
          )}
        </div>
        <div className={styles.life}>
          <Media slot={life} kind="lifestyle" ratio="4 / 5" compact sizes="(max-width: 760px) 50vw, 26vw" />
        </div>
      </div>
      <div className={styles.text}>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className={styles.title}>
          {title}
        </h2>
        <div className={styles.body}>{children}</div>
        {caption && <p className="source">{caption}</p>}
      </div>
    </section>
  );
}
