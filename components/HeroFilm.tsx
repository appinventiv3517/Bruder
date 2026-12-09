"use client";

import { useEffect, useRef, useState } from "react";
import { FilmSlot, playable } from "@/lib/assets";
import styles from "./HeroFilm.module.css";

interface Props {
  film: FilmSlot;
  /** Class for the video itself, so it takes the hero's crop and scale. */
  className?: string;
  /** Held by a pause control the page already has. */
  paused?: boolean;
  /** Render its own pause control (when the page has none). */
  control?: boolean;
  /** Playback rate. Drone footage reads calmer a little slowed. */
  rate?: number;
  /** Wrap the video in the hero's frame, so the control can sit above the shade. */
  frameClassName?: string;
}

/**
 * A full-bleed background film. Muted and looped, it plays only while on
 * screen and never under reduced motion, where its first frame stands in.
 * The video carries data-subject, so useClearHero keeps text off the
 * vehicle's whole path through the loop.
 */
export function HeroFilm({ film, className, paused, control, rate = 1, frameClassName }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [held, setHeld] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [seen, setSeen] = useState(false);
  const stop = paused || held || reduced;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (stop || !seen) {
      v.pause();
      return;
    }
    if (!v.src) v.src = playable(film.src);
    v.playbackRate = rate;
    v.play().catch(() => {});
  }, [stop, seen, film.src, rate]);

  const video = (
      <video
        ref={ref}
        className={`${styles.video} ${className ?? ""}`}
        poster={film.poster}
        muted
        loop
        playsInline
        preload="none"
        role="img"
        aria-label={film.alt}
        data-subject={film.file}
      />
  );

  return (
    <>
      {frameClassName ? (
        <div className={frameClassName} data-hero-frame="">
          {video}
        </div>
      ) : (
        video
      )}
      {control && !reduced && (
        <button type="button" className={styles.toggle} onClick={() => setHeld(!held)} aria-pressed={held}>
          {held ? "Play film" : "Pause film"}
        </button>
      )}
    </>
  );
}
