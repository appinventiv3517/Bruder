"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { IMAGES } from "@/lib/assets";
import { obstacles } from "./useClearHero";
import styles from "./ComingSoonHero.module.css";

/*
 * Coming soon hero: a covered vehicle in a misty forest at sunrise.
 *
 * The photograph fills the first screen. It is cropped and resized only
 * (object-fit: cover), never retouched. No line of text or control may sit
 * over the cloth, so the outline of the covered vehicle is traced below and
 * the layout is chosen to keep every word off it:
 *
 *   over   the heading, lede and actions together in the upper left
 *   split  the heading in the upper left, the lede and actions low on the left
 *   lift   (a phone or tablet held upright) as over, with the photograph
 *          starting lower so all the copy sits above the cloth; the
 *          photograph still reaches the fold
 *   below  fallback: the heading on the photograph, the lede and actions
 *          on the dark ground beneath it
 *
 * Every layout but the fallbacks shows the heading, the lede and the
 * actions on the first screen, without scrolling.
 *   stack  last resort (a short, wide screen): all the copy first, the
 *          photograph after it, so the heading is still on the first screen
 *
 * The crop (--px, --py), the heading size (--k) and, on a very wide screen,
 * the copy out at the screen's left margin (data-edge) are searched as well, and
 * the crop always keeps as much of the cloth in view as the screen allows.
 */

/** Outline of the cloth, as fractions of the 1672 x 941 photograph. */
const W0 = 1672;
const H0 = 941;
const CLOTH: Array<[number, number]> = [
  [0.44, 0.355],
  [0.745, 0.36],
  [0.785, 0.48],
  [0.805, 0.59],
  [0.855, 0.7],
  [0.95, 0.775],
  [0.88, 0.825],
  [0.62, 0.895],
  [0.42, 0.92],
  [0.25, 0.875],
  [0.155, 0.8],
  [0.25, 0.755],
  [0.33, 0.695],
  [0.38, 0.6],
  [0.42, 0.46],
];

type Mode = "over" | "split" | "below" | "stack";
/** Heading sizes tried in turn. */
const SIZES = [1, 0.86, 0.74, 0.64, 0.56];
/** All the copy on the photograph, so it is seen without scrolling. */
const ON_PHOTO: Array<[Mode, number]> = [...SIZES.map((k) => ["over", k] as [Mode, number]), ...SIZES.map((k) => ["split", k] as [Mode, number])];
/** Fallback: the heading on the photograph, the rest beneath it. */
const BENEATH: Array<[Mode, number]> = SIZES.map((k) => ["below", k] as [Mode, number]);
const FOCUS_X = 0.56; // the crop that centres the cloth
const PAD = 18; // clear space kept between any text and the cloth, in px

function inside(x: number, y: number, poly: Array<[number, number]>) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** True when a rectangle, grown by PAD, touches the cloth outline. */
function touches(r: { l: number; t: number; r: number; b: number }, poly: Array<[number, number]>) {
  const l = r.l - PAD;
  const t = r.t - PAD;
  const rr = r.r + PAD;
  const b = r.b + PAD;
  if (poly.some(([x, y]) => x >= l && x <= rr && y >= t && y <= b)) return true;
  const step = 6;
  for (let y = t; y <= b; y += step) for (let x = l; x <= rr; x += step) if (inside(x, y, poly)) return true;
  return inside(rr, b, poly);
}

export function ComingSoonHero() {
  const ref = useRef<HTMLElement>(null);
  const photo = IMAGES.veiled;

  useLayoutEffect(() => {
    const section = ref.current;
    if (!section) return;
    let raf = 0;

    const solve = () => {
      const frame = section.querySelector<HTMLElement>("[data-hero-frame]");
      if (!frame) return;
      const set = (mode: Mode, k: number, px: number, py: number, lift: number) => {
        section.dataset.mode = mode;
        section.style.setProperty("--k", String(k));
        section.style.setProperty("--px", `${(px * 100).toFixed(1)}%`);
        section.style.setProperty("--py", `${(py * 100).toFixed(1)}%`);
        section.style.setProperty("--lift", `${lift}px`);
        if (lift > 0) section.dataset.lift = "";
        else delete section.dataset.lift;
      };
      const H = window.innerHeight;
      const tryPlan = (mode: Mode, k: number, lift: number) => {
        set(mode, k, FOCUS_X, 0.5, lift);
        const W = frame.offsetWidth;
        const FH = frame.offsetHeight;
        const top = frame.offsetTop;
        const s = Math.max(W / W0, FH / H0);
        const dw = W0 * s;
        const dh = H0 * s;
        // The cloth must stay in view: as much of its width as the frame can show.
        const [cx0, cx1] = [Math.min(...CLOTH.map((c) => c[0])), Math.max(...CLOTH.map((c) => c[0]))];
        const most = Math.min(1, W / ((cx1 - cx0) * dw));
        const shown = (px: number) => {
          const l = (W - dw) * px + cx0 * dw;
          const r = (W - dw) * px + cx1 * dw;
          return Math.max(0, Math.min(r, W) - Math.max(l, 0)) / (r - l);
        };
        // Candidate crops: the cloth centred, then moved away from the copy on the left.
        const centred = Math.min(1, Math.max(0, (W / 2 - FOCUS_X * dw) / (W - dw)));
        const xs = dw - W > 1 ? [centred, 0.4, 0.3, 0.2, 0.1, 0].filter((px) => shown(px) >= most - 0.04) : [0.5];
        const [cy0, cy1] = [Math.min(...CLOTH.map((c) => c[1])), Math.max(...CLOTH.map((c) => c[1]))];
        const mostY = Math.min(1, FH / ((cy1 - cy0) * dh));
        const shownY = (py: number) => {
          const t = (FH - dh) * py + cy0 * dh;
          const b = (FH - dh) * py + cy1 * dh;
          return Math.max(0, Math.min(b, FH) - Math.max(t, 0)) / (b - t);
        };
        // On a very wide screen a strip of the ground and hem may go, never the top of the cloth.
        const ys = dh - FH > 1 ? [0.8, 1, 0.65, 0.5, 0.35].filter((py) => shownY(py) >= mostY - 0.1) : [0.5];
        const text = obstacles(section).filter((r) => r.t < top + FH && r.b > top);
        for (const px of xs) {
          for (const py of ys) {
            const left = (W - dw) * px;
            const up = top + (FH - dh) * py;
            const poly = CLOTH.map(([x, y]) => [left + x * dw, up + y * dh] as [number, number]);
            if (!text.some((r) => touches(r, poly))) return { px, py };
          }
        }
        return null;
      };
      const attempt = (mode: Mode, k: number, lift: number) => {
        const ok = tryPlan(mode, k, lift);
        if (ok) set(mode, k, ok.px, ok.py, lift);
        return !!ok;
      };
      const done = () => (section.dataset.ready = "");
      // 1. The photograph full screen, the copy over it or partly beneath it:
      //    in the page column first, then (on a very wide screen) out at the screen's left margin.
      const upright = window.innerWidth < H * 1.2;
      const sweep = (plan: Array<[Mode, number]>) => {
        for (const edge of [false, true]) {
          if (edge) section.dataset.edge = "";
          else delete section.dataset.edge;
          for (const [mode, k] of plan) if (attempt(mode, k, 0)) return true;
        }
        delete section.dataset.edge;
        return false;
      };
      // 2. Upright screens (phones, tablets): rather than shrink the heading far,
      //    the photograph starts lower, so all the copy sits above the cloth;
      //    it still fills the screen to the fold.
      const lifted = (sizes: number[]) => {
        for (let lift = 16; lift <= H * 0.6; lift += 16) for (const k of sizes) if (attempt("over", k, lift)) return true;
        return false;
      };
      if (upright) {
        if (sweep(ON_PHOTO.filter(([, k]) => k >= 0.86))) return done();
        if (lifted([1, 0.86, 0.74])) return done();
      }
      if (sweep(ON_PHOTO)) return done();
      if (upright && lifted(SIZES)) return done();
      // 3. Fallback: the heading on the photograph, the rest beneath it.
      if (sweep(BENEATH)) return done();
      if (upright) for (let lift = 16; lift <= H * 0.4; lift += 16) for (const k of SIZES) if (attempt("below", k, lift)) return done();
      // 4. Nothing else keeps the cloth clear: the copy first, the photograph after it.
      set("stack", 0.86, FOCUS_X, 0.5, 0);
      done();
    };

    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(solve);
    };
    solve();
    void document.fonts?.ready.then(schedule);
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    const onResize = () => {
      if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 120) return; // ignore mobile toolbars
      lastW = window.innerWidth;
      lastH = window.innerHeight;
      schedule();
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section ref={ref} className={styles.hero} aria-labelledby="hero-title" data-fx="off" data-mode="over">
      <div className={styles.frame} data-hero-frame="">
        {photo.src && <img className={styles.photo} src={photo.src} alt={photo.alt} width={W0} height={H0} decoding="async" fetchPriority="high" />}
        <div className={styles.scrim} aria-hidden="true" />
      </div>

      <div className={`container ${styles.content}`}>
        <div className={styles.top}>
          <p className={`eyebrow ${styles.eyebrow}`}>Coming soon</p>
          <h1 id="hero-title" className={styles.title}>
            <span className={styles.mask}>
              <span>The Next Chapter Of</span>
            </span>{" "}
            <span className={styles.mask}>
              <span>Expedition Begins Soon</span>
            </span>
          </h1>
        </div>
        <div className={styles.bottom}>
          <p className={styles.lede}>
            A new machine is about to be unleashed, built for the places roads stop.
          </p>
          <p className={styles.when}>
            Unveiling in 2027 <span className="tag tag-verify">Teaser image. Date and details to verify</span>
          </p>
          <div className={styles.ctas}>
            <Link href="#range" className="btn">
              Explore the range
            </Link>
            <Link href="/enquire?intent=interest" className="btn btn-ghost">
              Register your interest
            </Link>
            <Link href="#community-title" className="btn btn-text">
              Be first to know
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
