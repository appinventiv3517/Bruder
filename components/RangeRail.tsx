"use client";

import Link from "next/link";
import Image from "next/image";
import { ReactNode, useEffect, useRef, useState } from "react";
import { MODELS, formatMass } from "@/lib/data";
import { SPECS } from "@/lib/specs";
import { REGION_CONTENT } from "@/lib/regions";
import { imageFor } from "@/lib/assets";
import { subjectFor } from "@/lib/subjects";
import { useRegion } from "./RegionProvider";
import styles from "./RangeRail.module.css";

/**
 * The range, with the region's lead models first.
 *
 * On larger screens the section pins and scrolling down moves the machines
 * across, so the reader never has to scroll sideways or wonder what is off
 * screen: a counter and progress line show where they are. On phones, and
 * when reduced motion is requested, it is an ordinary swipeable row.
 */
export function RangeRail({ head }: { head: ReactNode }) {
  const { region } = useRegion();
  const lead = REGION_CONTENT[region.id].lead;
  const ordered = [...MODELS].sort((a, b) => {
    const ia = lead.indexOf(a.id);
    const ib = lead.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [pinned, setPinned] = useState(false);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const n = ordered.length;

  // The order changes when the region is detected or changed: start the row
  // again from the first card rather than following the old one.
  useEffect(() => {
    track.current?.scrollTo({ left: 0 });
  }, [region.id]);

  useEffect(() => {
    const el = root.current;
    const tr = track.current;
    if (!el || !tr) return;
    const wide = window.matchMedia("(min-width: 900px) and (min-height: 600px)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let distance = 0;
    let raf = 0;

    const measure = () => {
      const on = wide.matches && !still.matches;
      setPinned(on);
      if (!on) {
        el.style.height = "";
        tr.style.transform = "";
        return;
      }
      // Distance the track must travel so the last card ends at the margin.
      tr.style.transform = "";
      distance = Math.max(0, tr.scrollWidth - tr.clientWidth);
      el.style.height = `calc(100svh + ${distance}px)`;
      update();
    };

    const update = () => {
      raf = 0;
      if (!wide.matches || still.matches || distance === 0) return;
      const top = el.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, -top / distance));
      tr.style.transform = `translate3d(${-p * distance}px, 0, 0)`;
      setProgress(p);
      setActive(Math.min(n - 1, Math.round(p * (n - 1))));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    // Keyboard users: bring a focused card into view by scrolling the page.
    const onFocus = (e: FocusEvent) => {
      if (!wide.matches || still.matches || distance === 0) return;
      const li = (e.target as HTMLElement).closest("li");
      if (!li) return;
      const p = Math.min(1, li.offsetLeft / (tr.scrollWidth || 1));
      const y = el.getBoundingClientRect().top + window.scrollY + p * distance;
      window.scrollTo({ top: y });
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    // The row also changes size when a bar under the header opens or closes.
    const ro = "ResizeObserver" in window ? new ResizeObserver(measure) : null;
    ro?.observe(tr);
    wide.addEventListener("change", measure);
    still.addEventListener("change", measure);
    tr.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      ro?.disconnect();
      wide.removeEventListener("change", measure);
      still.removeEventListener("change", measure);
      tr.removeEventListener("focusin", onFocus);
      cancelAnimationFrame(raf);
    };
  }, [n, region.id]);

  return (
    <div ref={root} className={`${styles.pin} ${pinned ? styles.pinned : ""}`} data-fx="off">
      <div className={styles.stage}>
        <div className={styles.head}>{head}</div>
        <ul ref={track} className={styles.rail}>
          {ordered.map((m, i) => {
            const img = imageFor(m.id);
            // Frame the photograph on its vehicle; the words sit below it.
            const sub = subjectFor(img.file);
            const pos = sub ? `${Math.round(((sub.box[0] + sub.box[2]) / 2) * 100)}% ${Math.round(((sub.box[1] + sub.box[3]) / 2) * 100)}%` : undefined;
            return (
              <li key={m.id} className={`${styles.item} ${pinned && i === active ? styles.on : ""}`}>
                <article className={styles.card}>
                  <div className={styles.photo}>
                    {img.src && <Image src={img.src} alt="" fill sizes="(max-width: 900px) 82vw, 34vw" className={styles.img} style={{ objectPosition: pos }} />}
                    <div className={styles.shade} aria-hidden="true" />
                    <p className={styles.num} aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                  </div>
                  <div className={styles.body}>
                    <p className={styles.family}>
                      {m.family} series
                      {lead.includes(m.id) && <span className={styles.lead}>Leading in {region.label}</span>}
                    </p>
                    <h3 className={styles.name}>
                      <Link href={`/models/${m.slug}`} className={styles.link}>
                        {m.id}
                      </Link>
                    </h3>
                    <p className={styles.line}>{SPECS[m.id].line}</p>
                    <p className={styles.facts}>
                      {SPECS[m.id].sleepsLabel} <span aria-hidden="true">/</span> {region.terms.trailerMax} {SPECS[m.id].atm.length > 1 && "from "}
                      {formatMass(SPECS[m.id].atm[0], region.units)}
                    </p>
                    <span className={styles.more} aria-hidden="true">
                      Explore the {m.id}
                    </span>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
        {pinned && (
          <div className={styles.progress} aria-hidden="true">
            <span className={styles.count}>
              {String(active + 1).padStart(2, "0")} <span>/ {String(n).padStart(2, "0")}</span>
            </span>
            <span className={styles.bar}>
              <span style={{ transform: `scaleX(${Math.max(0.04, progress)})` }} />
            </span>
            <span className={styles.hint}>Scroll to move through the range</span>
          </div>
        )}
      </div>
    </div>
  );
}
