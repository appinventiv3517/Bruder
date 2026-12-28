"use client";

import { useLayoutEffect, type RefObject } from "react";
import { subjectFor } from "@/lib/subjects";

/*
 * Keeps hero text off the vehicles in the photograph.
 *
 * Each hero photograph has a measured box around its vehicles (lib/subjects).
 * The photograph always fills the screen. This hook works out where the box
 * lands and places the text so that no line of text or control sits over it:
 *
 *   1. over: the text over the photograph, at the bottom, top or middle, left
 *            or right; the crop and a gentle zoom are searched as well
 *   2. the same, with the headline smaller (--hero-k), step by step
 *   3. stack: one screen, the photograph across the top, centred on the
 *            vehicles, and the heading and actions below it
 *
 * The site header counts as out of view, so the vehicles sit below it. On a
 * frame that cannot show the vehicles whole, such as a phone held upright,
 * the best crop the frame allows is the standard.
 *
 * The result is written to the section as data-layout ("over" or "stack"),
 * data-x ("start" or "end"), data-y ("bottom", "top" or "middle"), data-edge
 * (text out to the screen's margin), and the
 * custom properties --hx and --hy (object-position), --hz (zoom) and
 * --hero-k (text scale). Each hero's CSS turns those into its own layout.
 * Background motion is allowed for: `motion` lists the extreme scale and
 * drift of the photograph, so the vehicles stay clear for the whole loop.
 *
 * Markup it expects inside the section:
 *   [data-hero-frame]  the element the photograph fills
 *   img[data-subject]  the photograph, with its file name
 * Text is found by itself: every visible line of text and every control.
 */

export interface HeroMotion {
  /** Scale and drift (fractions of the frame) at each end of the loop. */
  states: Array<{ s: number; x?: number; y?: number }>;
  /** Extra movement in pixels, such as a pointer shift. */
  px?: number;
}

export interface ClearHeroOptions {
  /** The designed crop, used when it already works. Fractions 0 to 1. */
  focus?: [number, number];
  motion?: HeroMotion;
  /** Layouts this hero supports, in order of preference. */
  layouts?: Layout[];
}

export type Layout =
  | { layout: "over"; x: "start" | "end"; y: "bottom" | "top" | "middle"; edge?: boolean }
  | { layout: "stack" };

/** Every layout keeps the photograph full screen; only the text moves and, if it must, shrinks. */
export const DEFAULT_LAYOUTS: Layout[] = [
  { layout: "over", x: "start", y: "bottom" },
  { layout: "over", x: "end", y: "bottom" },
  { layout: "over", x: "start", y: "top" },
  { layout: "over", x: "end", y: "top" },
  { layout: "over", x: "start", y: "middle" },
  { layout: "over", x: "end", y: "middle" },
  // The text out to the screen's margin rather than the page column.
  { layout: "over", x: "end", y: "bottom", edge: true },
  { layout: "over", x: "start", y: "bottom", edge: true },
  { layout: "over", x: "end", y: "middle", edge: true },
  { layout: "over", x: "start", y: "middle", edge: true },
  { layout: "stack" },
];

type Rect = { l: number; t: number; r: number; b: number };

const PAD = 14; // clear space kept around text, in px
const CROP = 0.03; // share of the vehicles that may fall outside the frame
const POS = Array.from({ length: 21 }, (_, i) => i / 20);
const ZOOM = [1, 1.08, 1.16];
const SIZES = [1, 0.78, 0.6, 0.48, 0.4]; // text scale, tried in turn before the text leaves the photograph

/** Layout box of an element relative to an ancestor, ignoring transforms. */
function layoutBox(el: HTMLElement, root: HTMLElement): Rect {
  let l = 0;
  let t = 0;
  let n: HTMLElement | null = el;
  while (n && n !== root) {
    l += n.offsetLeft;
    t += n.offsetTop;
    const p = n.offsetParent as HTMLElement | null;
    if (!p || !root.contains(p) && p !== root) break;
    n = p;
  }
  return { l, t, r: l + el.offsetWidth, b: t + el.offsetHeight };
}

/** Translation applied by an element's own transforms and animations, in px. */
function shift(el: Element): [number, number] {
  const cs = getComputedStyle(el);
  let x = 0;
  let y = 0;
  if (cs.transform && cs.transform !== "none") {
    const m = new DOMMatrixReadOnly(cs.transform);
    x += m.e;
    y += m.f;
  }
  if (cs.translate && cs.translate !== "none") {
    const [tx = "0", ty = "0"] = cs.translate.split(" ");
    x += parseFloat(tx) || 0;
    y += parseFloat(ty) || 0;
  }
  return [x, y];
}

/** Every line of text and every control in the hero, where it will rest once its entrance has played. */
function obstacles(section: HTMLElement): Rect[] {
  const base = section.getBoundingClientRect();
  const out: Rect[] = [];
  const offset = (el: Element | null): [number, number] => {
    let x = 0;
    let y = 0;
    for (let n = el; n && n !== section; n = n.parentElement) {
      const [sx, sy] = shift(n);
      x += sx;
      y += sy;
    }
    return [x, y];
  };
  const add = (b: DOMRect, el: Element | null) => {
    if (b.width < 1 || b.height < 1) return;
    const [dx, dy] = offset(el);
    out.push({ l: b.left - base.left - dx, t: b.top - base.top - dy, r: b.right - base.left - dx, b: b.bottom - base.top - dy });
  };
  const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.textContent?.trim()) continue;
    const el = node.parentElement;
    if (!el || el.closest(".visually-hidden, [data-hero-frame]")) continue;
    if (getComputedStyle(el).visibility === "hidden") continue;
    range.selectNodeContents(node);
    for (const b of range.getClientRects()) add(b, el);
  }
  section.querySelectorAll("a, button, select, input").forEach((c) => {
    if (!c.closest(".visually-hidden")) add(c.getBoundingClientRect(), c);
  });
  return out;
}

interface Fit {
  hx: number;
  hy: number;
  hz: number;
  cost: number;
  /** Highest point the vehicles reach, in px from the top of the section. */
  top: number;
}

/** Best crop and zoom for a frame, or null if the vehicles cannot be kept clear. */
function fit(
  frame: Rect,
  clip: Rect,
  img: { w: number; h: number; box: [number, number, number, number] },
  text: Rect[],
  motion: HeroMotion,
  focus: [number, number],
): Fit | null {
  const W = frame.r - frame.l;
  const H = frame.b - frame.t;
  if (W < 10 || H < 10) return null;
  const s0 = Math.max(W / img.w, H / img.h);
  const dw = img.w * s0;
  const dh = img.h * s0;
  const cx = frame.l + W / 2;
  const cy = frame.t + H / 2;
  const [x0, y0, x1, y1] = img.box;
  const area = (x1 - x0) * dw * (y1 - y0) * dh;
  const states = motion.states.length ? motion.states : [{ s: 1 }];
  const grow = PAD + (motion.px ?? 0);
  let best: Fit | null = null;

  // How much of the vehicles a crop keeps in view, at the worst point of the motion loop.
  const place = (z: number, px: number, py: number) => {
    const left = frame.l + (W - dw) * px;
    const top = frame.t + (H - dh) * py;
    let keep = 1;
    const u: Rect = { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity };
    for (const st of states) {
      const k = z * st.s;
      const r: Rect = {
        l: cx + (left + x0 * dw - cx) * k + (st.x ?? 0) * W,
        t: cy + (top + y0 * dh - cy) * k + (st.y ?? 0) * H,
        r: cx + (left + x1 * dw - cx) * k + (st.x ?? 0) * W,
        b: cy + (top + y1 * dh - cy) * k + (st.y ?? 0) * H,
      };
      const vis = Math.max(0, Math.min(r.r, clip.r) - Math.max(r.l, clip.l)) * Math.max(0, Math.min(r.b, clip.b) - Math.max(r.t, clip.t));
      keep = Math.min(keep, vis / (area * k * k));
      u.l = Math.min(u.l, r.l);
      u.t = Math.min(u.t, r.t);
      u.r = Math.max(u.r, r.r);
      u.b = Math.max(u.b, r.b);
    }
    return { keep, u };
  };
  const xs = dw - W > 1 ? POS : [focus[0]];
  const ys = dh - H > 1 ? POS : [focus[1]];
  // A full-screen photograph cannot always show every vehicle whole (a phone held
  // upright, say). Then the best crop the frame allows is the standard.
  let most = 0;
  for (const px of xs) for (const py of ys) most = Math.max(most, place(1, px, py).keep);

  for (const z of ZOOM) {
    for (const px of xs) {
      for (const py of ys) {
        const { keep, u } = place(z, px, py);
        if (keep < most - CROP) continue;
        const v = { l: u.l - grow, t: u.t - grow, r: u.r + grow, b: u.b + grow };
        if (text.some((t) => t.l < v.r && t.r > v.l && t.t < v.b && t.b > v.t)) continue;
        const cost = Math.abs(px - focus[0]) + Math.abs(py - focus[1]) + (z - 1) * 3 + (most - keep) * 10;
        if (!best || cost < best.cost) best = { hx: px, hy: py, hz: z, cost, top: u.t };
      }
    }
  }
  return best;
}

function apply(section: HTMLElement, l: Layout) {
  const d = section.dataset;
  d.layout = l.layout;
  if (l.layout === "over") {
    d.x = l.x;
    d.y = l.y;
    if (l.edge) d.edge = "";
    else delete d.edge;
  } else {
    delete d.x;
    delete d.y;
    delete d.edge;
  }
}

/**
 * The last resort, one screen tall: the photograph across the top, edge to
 * edge and centred on the vehicles, with the heading and actions below it,
 * so the heading is in view without scrolling. The headline steps down in
 * size until the photograph keeps at least half the screen.
 */
function stackFit(section: HTMLElement, img: { w: number; h: number; box: [number, number, number, number] }, under: number) {
  const W = section.offsetWidth;
  // The photograph starts below the site header, so the header never sits over it.
  const vh = window.innerHeight - under;
  // Anything fixed over the bottom of the screen, such as a model page's action bar.
  const cover = [...document.querySelectorAll<HTMLElement>("[data-covers-bottom]")].reduce((m, el) => Math.max(m, el.offsetHeight), 0);
  const heading = section.querySelector("h1");
  let text: HTMLElement | null = heading;
  while (text && text.parentElement !== section) text = text.parentElement;
  // The photograph must stay tall enough to show the vehicles whole: on a wide
  // screen it is cropped top and bottom, so a tall subject sets a floor.
  const [, y0, , y1] = img.box;
  const tall = (share: number) => Math.min(vh, Math.max(vh * 0.4, share * img.h * (W / img.w)));
  const floor = tall(y1 - y0 + 0.06);
  let h = vh;
  let k = 1;
  for (const size of SIZES) {
    k = size;
    section.style.setProperty("--hero-k", String(size));
    const need = text ? text.offsetHeight : 0;
    h = vh - need - cover;
    if (h >= Math.max(floor, vh * 0.5)) break;
  }
  // The heading must be in view: on a very wide screen, a strip of the vehicles
  // (at most 15 per cent of their height) may be cropped to make room for it.
  h = Math.max(h, Math.min(floor, tall((y1 - y0) * 0.85)));
  // Whatever else, the heading itself is on the first screen.
  if (heading && text) {
    const head = heading.getBoundingClientRect().bottom - text.getBoundingClientRect().top + 16;
    h = Math.min(h, vh - head - cover);
  }
  h = Math.round(Math.max(h, vh * 0.4));
  const s = Math.max(W / img.w, h / img.h);
  const [x0, , x1] = img.box;
  const centre = (lo: number, hi: number, shown: number) => (shown >= 1 ? 0.5 : Math.min(1, Math.max(0, ((lo + hi) / 2 - shown / 2) / (1 - shown))));
  const hy = centre(y0, y1, h / (img.h * s));
  return { h, k, hx: centre(x0, x1, W / (img.w * s)), hy, top: under + (h - img.h * s) * hy + y0 * img.h * s };
}

export function useClearHero(ref: RefObject<HTMLElement | null>, file: string | undefined, opts: ClearHeroOptions = {}) {
  useLayoutEffect(() => {
    const section = ref.current;
    const img = subjectFor(file);
    if (!section || !img) return;
    const layouts = opts.layouts ?? DEFAULT_LAYOUTS;
    const motion = opts.motion ?? { states: [{ s: 1 }] };
    const focus = opts.focus ?? [0.5, 0.5];
    let raf = 0;
    let last = "";
    const header = document.querySelector<HTMLElement>("[data-header-bar]")?.parentElement ?? null;

    const solve = () => {
      const frameEl = section.querySelector<HTMLElement>("[data-hero-frame]");
      if (!frameEl) return;
      const sec: Rect = { l: 0, t: 0, r: section.offsetWidth, b: section.offsetHeight };
      let chosen: { l: Layout; f: Fit; size: number } | null = null;

      section.style.removeProperty("--stack-h");
      section.style.removeProperty("--stack-top");
      // The site header, with any bar under it, sits over the top of the hero:
      // anything under it is out of view. Measured as at the top of the page.
      const under = header ? Math.max(0, header.getBoundingClientRect().bottom - (section.getBoundingClientRect().top + window.scrollY)) : 0;
      outer: for (const size of SIZES) {
        section.style.setProperty("--hero-k", String(size));
        for (const l of layouts) {
          if (l.layout === "stack") continue;
          apply(section, l);
          const frame = layoutBox(frameEl, section);
          const clip = { l: Math.max(frame.l, sec.l), t: Math.max(frame.t, sec.t, under), r: Math.min(frame.r, sec.r), b: Math.min(frame.b, sec.b) };
          const f = fit(frame, clip, img, obstacles(section), motion, focus);
          if (f) {
            chosen = { l, f, size };
            break outer;
          }
        }
      }

      let key: string;
      if (chosen) {
        apply(section, chosen.l);
        key = JSON.stringify([chosen.l, chosen.size, chosen.f.hx, chosen.f.hy, chosen.f.hz]);
        section.style.setProperty("--hero-k", String(chosen.size));
        if (key !== last) {
          section.style.setProperty("--hx", `${(chosen.f.hx * 100).toFixed(1)}%`);
          section.style.setProperty("--hy", `${(chosen.f.hy * 100).toFixed(1)}%`);
          section.style.setProperty("--hz", String(chosen.f.hz));
        }
      } else {
        apply(section, { layout: "stack" });
        const st = stackFit(section, img, under);
        key = JSON.stringify(["stack", st]);
        section.style.setProperty("--stack-top", `${under}px`);
        section.style.setProperty("--hero-k", String(st.k));
        section.style.setProperty("--stack-h", `${st.h}px`);
        section.style.setProperty("--hx", `${(st.hx * 100).toFixed(1)}%`);
        section.style.setProperty("--hy", `${(st.hy * 100).toFixed(1)}%`);
        section.style.setProperty("--hz", "1");
      }
      last = key;
      section.dataset.clear = "ready";
      // Where the vehicles reach up under the site header, its links would sit over
      // them: the header then keeps its solid bar (see Header.module.css).
      const top = chosen ? chosen.f.top : Infinity; // a stacked photograph starts below the header
      if (top < under + PAD) document.documentElement.dataset.heroUnder = "";
      else delete document.documentElement.dataset.heroUnder;
    };

    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(solve);
    };

    solve();
    // Text can change size: web fonts arriving, the region changing a line, the window resizing.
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
    const mo = new MutationObserver(schedule);
    mo.observe(section, { characterData: true, childList: true, subtree: true });
    // The region notice or the subscribe bar opening or closing moves the text.
    const ro = header && "ResizeObserver" in window ? new ResizeObserver(schedule) : null;
    if (header) ro?.observe(header);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      mo.disconnect();
      ro?.disconnect();
      delete document.documentElement.dataset.heroUnder;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);
}
