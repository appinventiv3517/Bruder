"use client";

import Image from "next/image";
import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { IMAGES, isLarge } from "@/lib/assets";
import { subjectFor } from "@/lib/subjects";
import { CountUp } from "./CountUp";
import styles from "./ScrollStory.module.css";

export interface Chapter {
  image: string;
  /** Camera framing on the image: zoom and the point to zoom into, in per cent. */
  camera?: { zoom: number; x: number; y: number };
  eyebrow: string;
  title: string;
  body: ReactNode;
  figures?: Array<{ prefix?: string; value: number; unit: string; label: string }>;
}

/**
 * How one chapter is laid out. The text holds still in its own area (a
 * column at the side on wide screens, the foot of the screen on narrow
 * ones), so no line of it ever crosses a vehicle:
 *   bleed  the photograph fills the screen; used only when the vehicles,
 *          with the camera's zoom and drift, stay clear of the text area
 *   frame  the photograph is framed in the space the text leaves free
 */
interface Plan {
  side: "start" | "end";
  mode: "bleed" | "frame";
  region?: { l: number; t: number; w: number; h: number };
  fit: "cover" | "contain";
  ox: number;
  oy: number;
  zoom: number;
}

type Rect = { l: number; t: number; r: number; b: number };
const PAD = 24;
const BLEED_AIR = 56; // extra clear space, in px, before the photograph may run full screen behind the text
const overlaps = (a: Rect, b: Rect) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

/**
 * A pinned stage whose camera moves as the reader scrolls through chapters.
 * Chapters that share an image keep one picture, so the camera travels across
 * it rather than cutting. Figures count up only once their chapter is reached.
 */
export function ScrollStory({ chapters, label }: { chapters: Chapter[]; label: string }) {
  const [active, setActive] = useState(0);
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const panels = useRef<Array<HTMLDivElement | null>>([]);
  const cards = useRef<Array<HTMLDivElement | null>>([]);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLOListElement>(null);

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

  // Lay out every chapter for this screen: where its text sits and how its photograph is framed.
  useLayoutEffect(() => {
    const st = stage.current;
    if (!st) return;
    const chrome = document.querySelector<HTMLElement>("[data-header-bar]")?.parentElement;
    const solve = () => {
      const W = st.offsetWidth;
      const H = st.offsetHeight;
      const css = getComputedStyle(st);
      const gutter = parseFloat(css.getPropertyValue("--gutter")) || 24;
      // The header with any bar under it, such as the region notice.
      const header = chrome?.offsetHeight ?? 72;
      const narrow = W < 900 || W <= H;
      const railBox = rail.current?.getBoundingClientRect();
      const next = chapters.map((c, i): Plan => {
        const card = cards.current[i];
        const cw = card?.offsetWidth ?? 0;
        const ch = card?.offsetHeight ?? 0;
        const img = IMAGES[c.image];
        const sub = subjectFor(img?.file);
        const cam = c.camera ?? { zoom: 1, x: 50, y: 50 };
        const large = isLarge(c.image);
        const zoom = large ? Math.min(cam.zoom, 1.2) : Math.min(cam.zoom, 1.45);

        if (narrow) {
          // Text at the foot of the screen, the photograph in the space above it.
          const top = header + (railBox ? railBox.height + 24 : 16);
          const bottom = H - ch - gutter * 2;
          return frame(c.image, "start", { l: 0, t: top, w: W, h: Math.max(H * 0.25, bottom - top) }, zoom, sub);
        }

        const textAt = (side: "start" | "end"): Rect => {
          const l = side === "start" ? gutter : W - gutter - cw;
          return { l: l - PAD, t: (H - ch) / 2 - PAD, r: l + cw + PAD, b: (H + ch) / 2 + PAD };
        };
        // Full screen, if the vehicles stay clear of the text through the camera's zoom and drift.
        if (large) {
          for (const side of ["start", "end"] as const) {
            if (!sub || !bleedHits(W, H, sub, zoom, cam, textAt(side))) {
              return { side, mode: "bleed", fit: "cover", ox: 50, oy: 50, zoom };
            }
          }
        }
        // Otherwise framed beside the text, on the side the vehicles favour.
        const side: "start" | "end" = sub && (sub.box[0] + sub.box[2]) / 2 < 0.42 ? "end" : "start";
        const t = textAt(side);
        const gap = 48;
        const railW = 72;
        const l = side === "start" ? t.r + gap - PAD : gutter + railW;
        const r = side === "start" ? W - gutter - railW : t.l - gap + PAD;
        return frame(c.image, side, { l, t: header + 16, w: Math.max(200, r - l), h: H - header - 16 - 24 }, zoom, sub);
      });
      setPlans(next);
    };
    solve();
    void document.fonts?.ready.then(solve);
    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastW && Math.abs(window.innerHeight - (stage.current?.offsetHeight ?? 0)) < 120) return;
      lastW = window.innerWidth;
      solve();
    };
    window.addEventListener("resize", onResize);
    // The region notice or the subscribe bar opening or closing.
    const ro = chrome && "ResizeObserver" in window ? new ResizeObserver(solve) : null;
    if (chrome) ro?.observe(chrome);
    return () => {
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapters.length]);

  const slots = [...new Set(chapters.map((c) => c.image))];
  const cur = chapters[active];
  const plan = plans?.[active];

  return (
    <section ref={root} className={styles.story} aria-label={label} data-fx="off" data-side={plan?.side ?? "start"} data-mode={plan?.mode ?? "bleed"}>
      <div ref={stage} className={styles.stage}>
        {slots.map((slot, i) => {
          const img = IMAGES[slot];
          const on = cur.image === slot;
          // Keep the framing of the last chapter that used this image.
          const idx = on ? active : chapters.map((c) => c.image).lastIndexOf(slot);
          const ch = chapters[idx];
          const p = plans?.[idx];
          const cam = ch?.camera ?? { zoom: 1, x: 50, y: 50 };
          const zoom = p?.zoom ?? (isLarge(slot) ? Math.min(cam.zoom, 1.2) : Math.min(cam.zoom, 1.45));
          const framed = p ? p.mode === "frame" : !isLarge(slot);
          return img?.src ? (
            <div
              key={slot}
              aria-hidden="true"
              className={`${styles.layer} ${on ? styles.on : ""} ${framed ? styles.framed : ""}`}
              style={p?.region ? { left: p.region.l, top: p.region.t, width: p.region.w, height: p.region.h } : undefined}
            >
              <div className={styles.camera} style={{ transform: `scale(${zoom})`, transformOrigin: `${cam.x}% ${cam.y}%` }}>
                <Image
                  src={img.src}
                  alt=""
                  fill
                  sizes="100vw"
                  className={styles.img}
                  priority={i === 0}
                  style={{ objectFit: p?.fit ?? (isLarge(slot) ? "cover" : "contain"), objectPosition: `${p?.ox ?? 50}% ${p?.oy ?? 50}%` }}
                />
              </div>
            </div>
          ) : null;
        })}
        <div className={styles.shade} aria-hidden="true" />
        <ol ref={rail} className={styles.rail} aria-hidden="true">
          {chapters.map((c, i) => (
            <li key={c.title} className={i === active ? styles.railOn : ""}>
              <span>{String(i + 1).padStart(2, "0")}</span>
            </li>
          ))}
        </ol>

        {/* The chapters' text, held still in its own area while the reader scrolls. */}
        <div className={styles.cards}>
          {chapters.map((c, i) => (
            <div
              key={c.title}
              ref={(el) => {
                cards.current[i] = el;
              }}
              className={`${styles.card} ${i === active ? styles.cardOn : ""}`}
              data-side={plans?.[i]?.side ?? "start"}
              // Keyboard users reach a chapter's link: bring that chapter into view.
              onFocus={() => panels.current[i]?.scrollIntoView({ block: "center" })}
            >
              <p className="eyebrow">{c.eyebrow}</p>
              <h2 className={styles.title}>{c.title}</h2>
              <div className={styles.body}>{c.body}</div>
              {c.figures && (
                <dl className={styles.figures}>
                  {c.figures.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>
                        {f.prefix && <span className={styles.prefix}>{f.prefix}</span>}
                        {i <= active ? <CountUp value={f.value} /> : <span>0</span>}
                        <span className={styles.unit}>{f.unit}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Scroll distance for each chapter. */}
      <div className={styles.panels} aria-hidden="true">
        {chapters.map((c, i) => (
          <div
            key={c.title}
            ref={(el) => {
              panels.current[i] = el;
            }}
            data-i={i}
            className={styles.panel}
          />
        ))}
      </div>
    </section>
  );
}

/** Does the vehicles' box, full screen, cross the text area at any point of the camera's zoom and drift? */
function bleedHits(
  W: number,
  H: number,
  sub: { w: number; h: number; box: [number, number, number, number] },
  zoom: number,
  cam: { x: number; y: number },
  text: Rect,
) {
  const s = Math.max(W / sub.w, H / sub.h);
  const dw = sub.w * s;
  const dh = sub.h * s;
  const left = (W - dw) / 2;
  const top = (H - dh) / 2;
  const [x0, y0, x1, y1] = sub.box;
  const ox = (cam.x / 100) * W;
  const oy = (cam.y / 100) * H;
  // The photograph drifts from scale 1.04 to 1.1 and up 1.5 per cent as the story scrolls (see .img).
  for (const [d, ty] of [
    [1.04, 0],
    [1.1, -0.015 * H],
  ]) {
    const pt = (x: number, y: number) => {
      const px = W / 2 + (x - W / 2) * d;
      const py = H / 2 + (y - H / 2) * d + ty;
      return [ox + (px - ox) * zoom, oy + (py - oy) * zoom];
    };
    const [l, t] = pt(left + x0 * dw, top + y0 * dh);
    const [r, b] = pt(left + x1 * dw, top + y1 * dh);
    const vis = { l: Math.max(0, l), t: Math.max(0, t), r: Math.min(W, r), b: Math.min(H, b) };
    // Full bleed only with generous air between the words and the vehicles.
    const air = { l: text.l - BLEED_AIR, t: text.t - BLEED_AIR, r: text.r + BLEED_AIR, b: text.b + BLEED_AIR };
    if (vis.r > vis.l && vis.b > vis.t && overlaps(vis, air)) return true;
  }
  return false;
}

/** A photograph framed in a region: cover, centred on the vehicles, unless that would crop them; then contain. */
function frame(
  slot: string,
  side: "start" | "end",
  region: { l: number; t: number; w: number; h: number },
  zoom: number,
  sub: { w: number; h: number; box: [number, number, number, number] } | undefined,
): Plan {
  const img = IMAGES[slot];
  const iw = sub?.w ?? img?.w ?? 1600;
  const ih = sub?.h ?? (img?.w ? img.w * 0.5625 : 900);
  const box = sub?.box ?? [0, 0, 1, 1];
  const s = Math.max(region.w / iw, region.h / ih);
  const fitsW = (box[2] - box[0]) * iw * s <= region.w;
  const fitsH = (box[3] - box[1]) * ih * s <= region.h;
  if (!isLarge(slot) || !fitsW || !fitsH) return { side, mode: "frame", region, fit: "contain", ox: 50, oy: 50, zoom };
  const centre = (lo: number, hi: number, shown: number) => (shown >= 1 ? 50 : Math.min(100, Math.max(0, (((lo + hi) / 2 - shown / 2) / (1 - shown)) * 100)));
  return { side, mode: "frame", region, fit: "cover", ox: centre(box[0], box[2], region.w / (iw * s)), oy: centre(box[1], box[3], region.h / (ih * s)), zoom };
}
