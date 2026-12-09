"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type React from "react";
import Image from "next/image";
import { CLIPS, IMAGES } from "@/lib/assets";
import { HeroFilm } from "./HeroFilm";
import { useRegion } from "./RegionProvider";
import { REGION_CONTENT, REGION_SCENES } from "@/lib/regions";
import { Atmosphere } from "./Atmosphere";
import { useClearHero } from "./useClearHero";
import styles from "./Hero.module.css";

/** Repeating ridge path, drawn twice for a seamless horizontal loop. */
function Ridge({ d, className }: { d: string; className: string }) {
  return (
    <svg className={className} viewBox="0 0 2400 300" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={d} />
      <path d={d} transform="translate(1200 0)" />
    </svg>
  );
}

/**
 * Generic, deliberately simplified trailer silhouette. It is a placeholder for
 * approved photography or film, not a representation of any Bruder model.
 */
function TrailerSilhouette() {
  return (
    <svg className={styles.trailer} viewBox="0 0 520 210" aria-hidden="true" focusable="false">
      <path d="M40 40 L380 34 L440 70 L452 150 L40 154 Z" fill="#0d0d0d" stroke="#2a2a2a" />
      <path d="M380 34 L440 70 L380 72 Z" fill="#161616" />
      <rect x="120" y="66" width="90" height="34" fill="#1d1d1d" />
      <rect x="240" y="66" width="70" height="34" fill="#1d1d1d" />
      <path d="M452 140 L512 150 L512 156 L452 156 Z" fill="#0d0d0d" />
      <circle cx="210" cy="168" r="38" fill="#070707" stroke="#262626" strokeWidth="3" />
      <circle cx="210" cy="168" r="16" fill="#151515" />
      <rect x="30" y="150" width="430" height="8" fill="#050505" />
    </svg>
  );
}

export function Hero() {
  const { region } = useRegion();
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLElement>(null);
  // Each market opens on its own landscape and weather (lib/regions).
  const scene = REGION_SCENES[region.id];
  const photo = IMAGES[scene.hero] ?? IMAGES.hero;
  const film = scene.heroFilm ? CLIPS[scene.heroFilm] : undefined;

  // No text over the trailer and vehicle. The photograph breathes (a slow zoom
  // and drift) and follows the pointer, so its whole range is kept clear.
  useClearHero(ref, film?.file ?? photo.file, {
    focus: scene.heroFocus,
    motion: { states: [{ s: 1.02, x: -0.012 }, { s: 1.12, x: 0.012, y: -0.012 }], px: 14 },
  });

  // On desktop the landscape shifts a little with the pointer, as if seen
  // through a lens. Off for touch, coarse pointers and reduced motion.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ok = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!ok.matches) return;
    let raf = 0;
    const on = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        el.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    };
    el.addEventListener("pointermove", on);
    return () => {
      el.removeEventListener("pointermove", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={ref}
      className={`${styles.hero} ${paused ? styles.paused : ""}`}
      aria-labelledby="hero-title"
      data-fx="off"
      data-scrub
      data-region={region.id}
      style={{ "--tone": scene.tone.accent, "--ground": scene.tone.ground } as React.CSSProperties}
    >
      {photo.src ? (
        <div className={styles.scene} key={region.id}>
          <div className={styles.photo} data-hero-frame="">
            {film ? (
              <HeroFilm film={film} paused={paused} rate={0.8} className={styles.photoImg} />
            ) : (
              <Image src={photo.src} alt={photo.alt} fill priority sizes="100vw" className={styles.photoImg} data-subject={photo.file} />
            )}
          </div>
          <div className={styles.shade} aria-hidden="true" />
          <Atmosphere kind={scene.atmos} paused={paused} />
        </div>
      ) : (
        <div className={styles.scene} aria-hidden="true">
          <div className={styles.sky} />
          <div className={styles.sun} />
          <Ridge className={`${styles.ridge} ${styles.far}`} d="M0 220 C150 150 260 190 400 140 S700 170 860 120 1100 200 1200 170 L1200 300 L0 300Z" />
          <Ridge className={`${styles.ridge} ${styles.mid}`} d="M0 240 C120 200 300 230 450 190 S760 240 900 205 1120 230 1200 215 L1200 300 L0 300Z" />
          <Ridge className={`${styles.ridge} ${styles.near}`} d="M0 270 C200 255 380 275 600 262 S980 280 1200 268 L1200 300 L0 300Z" />
          <div className={styles.ground} />
          <TrailerSilhouette />
        </div>
      )}

      {/* Headline in the sky and actions on the water; useClearHero moves
          them, or the photograph, whenever they would cover the vehicles. */}
      <div className={`container ${styles.content}`}>
        <div className={styles.top}>
          <p className="eyebrow">Expedition trailers, engineered in Australia</p>
          <h1 id="hero-title" className={styles.title}>
            <span className={styles.mask}>
              <span>Built For The</span>
            </span>{" "}
            <span className={styles.mask}>
              <span>
                Places <span className={styles.nowrap}>Roads Stop</span>
              </span>
            </span>
          </h1>
        </div>
        <div className={styles.bottom}>
        <p className={styles.lede}>{REGION_CONTENT[region.id].heroLine}</p>
        <div className={styles.ctas}>
          <Link href="#range" className="btn">
            Explore the range
          </Link>
          <Link href="/tow-match" className="btn btn-ghost">
            Check your tow
          </Link>
        </div>
        </div>
      </div>

      <span className={styles.cue} aria-hidden="true" />

      <div className={styles.meta}>
        <span className={styles.credit}>
          <span className={styles.tag}>{region.label}</span> {film ? scene.heroFilmTag : photo.src ? scene.heroTag : "Placeholder scene. Hero photograph pending"}
        </span>
        <button type="button" className={styles.pause} onClick={() => setPaused(!paused)} aria-pressed={paused}>
          {paused ? "Play background motion" : "Pause background motion"}
        </button>
      </div>
    </section>
  );
}
