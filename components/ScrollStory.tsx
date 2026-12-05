"use client";

import Image from "next/image";
import { ReactNode, useEffect, useRef, useState } from "react";
import { IMAGES, isLarge } from "@/lib/assets";
import { CountUp } from "./CountUp";
import styles from "./ScrollStory.module.css";

export interface Chapter {
  image: string;
  /** Camera framing on the image: zoom and the point to zoom into, in per cent. */
  camera?: { zoom: number; x: number; y: number };
  eyebrow: string;
  title: string;
  body: ReactNode;
  figures?: Array<{ value: number; unit: string; label: string }>;
  verify?: boolean;
}

/**
 * A pinned stage whose camera moves as the reader scrolls through chapters.
 * Chapters that share an image keep one picture, so the camera travels across
 * it rather than cutting. Figures count up only once their chapter is reached.
 */
export function ScrollStory({ chapters, label, note }: { chapters: Chapter[]; label: string; note?: string }) {
  const [active, setActive] = useState(0);
  const panels = useRef<Array<HTMLDivElement | null>>([]);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const els = panels.current.filter(Boolean) as HTMLDivElement[];
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Slow drift tied to scroll position within the story.
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
        el.style.setProperty("--p", p.toFixed(4));
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  const slots = [...new Set(chapters.map((c) => c.image))];
  const cur = chapters[active];

  return (
    <section ref={root} className={styles.story} aria-label={label} data-fx="off">
      <div className={styles.stage} aria-hidden="true">
        {slots.map((slot, i) => {
          const img = IMAGES[slot];
          const on = cur.image === slot;
          // Keep the framing of the last chapter that used this image.
          const cam = (on ? cur : [...chapters].reverse().find((c) => c.image === slot))?.camera ?? { zoom: 1, x: 50, y: 50 };
          // Small photographs are framed on black at close to their own size,
          // never stretched to the screen, and the camera zooms only a little.
          const large = isLarge(slot);
          const zoom = large ? Math.min(cam.zoom, 1.2) : Math.min(cam.zoom, 1.45);
          return img?.src ? (
            <div key={slot} className={`${styles.layer} ${on ? styles.on : ""} ${large ? "" : styles.framed}`}>
              <div
                className={styles.camera}
                style={{ transform: `scale(${zoom})`, transformOrigin: `${cam.x}% ${cam.y}%`, ...(large ? {} : { maxWidth: `${img.w}px` }) }}
              >
                <Image src={img.src} alt="" fill sizes="100vw" className={styles.img} priority={i === 0} />
              </div>
            </div>
          ) : null;
        })}
        <div className={styles.shade} />
        <ol className={styles.rail}>
          {chapters.map((c, i) => (
            <li key={c.title} className={i === active ? styles.railOn : ""}>
              <span>{String(i + 1).padStart(2, "0")}</span>
            </li>
          ))}
        </ol>
        {note && <p className={styles.note}>{note}</p>}
      </div>

      <div className={styles.panels}>
        {chapters.map((c, i) => (
          <div
            key={c.title}
            ref={(el) => {
              panels.current[i] = el;
            }}
            data-i={i}
            className={`${styles.panel} ${i === active ? styles.panelOn : ""}`}
          >
            <div className={styles.card}>
              <p className="eyebrow">{c.eyebrow}</p>
              <h2 className={styles.title}>{c.title}</h2>
              <div className={styles.body}>{c.body}</div>
              {c.figures && (
                <dl className={styles.figures}>
                  {c.figures.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>
                        {i <= active ? <CountUp value={f.value} /> : <span>0</span>}
                        <span className={styles.unit}>{f.unit}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {c.verify && <span className="tag tag-verify">Claim to verify</span>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
