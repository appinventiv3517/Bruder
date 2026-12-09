"use client";

import { useEffect, useRef } from "react";
import type { Atmos } from "@/lib/regions";
import styles from "./Atmosphere.module.css";

/**
 * The region's weather, drawn over a photograph: snow for Europe, red dust
 * for Australia, light motes for North America, blowing sand for the Emirates
 * and sea spray elsewhere. Purely decorative. It is not drawn when reduced
 * motion is asked for, stops when out of view or when `paused`, and keeps
 * its density low so the photograph stays the subject.
 */
interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
  ph: number;
}

interface Recipe {
  /** Particles per 100,000 px² of canvas. */
  density: number;
  colour: string;
  spawn: (w: number, h: number, fresh: boolean) => Particle;
  /** Streaks are drawn as short lines along their direction of travel. */
  streak?: number;
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

const RECIPES: Record<Atmos, Recipe> = {
  snow: {
    density: 5.2,
    colour: "255,255,255",
    spawn: (w, h, fresh) => {
      const r = Math.random() < 0.12 ? rnd(2.2, 3.6) : rnd(0.7, 2);
      return { x: rnd(0, w), y: fresh ? rnd(0, h) : -6, r, vx: rnd(-0.15, 0.25), vy: 0.25 + r * 0.32, a: rnd(0.45, 0.95), ph: rnd(0, 6.28) };
    },
  },
  dust: {
    density: 2.4,
    colour: "236,140,92",
    spawn: (w, h, fresh) => ({ x: fresh ? rnd(0, w) : -8, y: rnd(h * 0.35, h), r: rnd(0.6, 2.4), vx: rnd(0.18, 0.6), vy: rnd(-0.08, 0.04), a: rnd(0.15, 0.5), ph: rnd(0, 6.28) }),
  },
  motes: {
    density: 1.6,
    colour: "255,214,170",
    spawn: (w, h, fresh) => ({ x: rnd(0, w), y: fresh ? rnd(0, h) : h + 6, r: rnd(0.6, 1.8), vx: rnd(-0.08, 0.08), vy: -rnd(0.08, 0.3), a: rnd(0.2, 0.65), ph: rnd(0, 6.28) }),
  },
  sand: {
    density: 3.2,
    colour: "246,206,140",
    streak: 9,
    spawn: (w, h, fresh) => ({ x: fresh ? rnd(0, w) : -20, y: rnd(h * 0.3, h), r: rnd(0.4, 1.1), vx: rnd(1.6, 3.6), vy: rnd(-0.12, 0.12), a: rnd(0.12, 0.4), ph: rnd(0, 6.28) }),
  },
  spray: {
    density: 1.4,
    colour: "220,240,240",
    spawn: (w, h, fresh) => ({ x: fresh ? rnd(0, w) : w + 8, y: rnd(h * 0.4, h), r: rnd(0.8, 2.6), vx: -rnd(0.1, 0.45), vy: -rnd(0.02, 0.12), a: rnd(0.1, 0.32), ph: rnd(0, 6.28) }),
  },
};

export function Atmosphere({ kind, paused = false, className }: { kind: Atmos; paused?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const recipe = RECIPES[kind];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let parts: Particle[] = [];
    let raf = 0;
    let visible = true;
    let t = 0;

    const size = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(420, Math.round(((w * h) / 100000) * recipe.density));
      parts = Array.from({ length: n }, () => recipe.spawn(w, h, true));
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || pausedRef.current) return;
      t += 1;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const sway = Math.sin(t * 0.012 + p.ph) * 0.35;
        p.x += p.vx + (kind === "snow" ? sway : 0);
        p.y += p.vy + (kind === "dust" || kind === "motes" ? sway * 0.2 : 0);
        if (p.y > h + 10 || p.y < -12 || p.x > w + 24 || p.x < -24) {
          parts[i] = recipe.spawn(w, h, false);
          continue;
        }
        // Motes and spray glimmer; the rest hold their opacity.
        const a = kind === "motes" || kind === "spray" ? p.a * (0.6 + 0.4 * Math.sin(t * 0.03 + p.ph)) : p.a;
        if (recipe.streak) {
          ctx.strokeStyle = `rgba(${recipe.colour},${a})`;
          ctx.lineWidth = p.r;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * recipe.streak, p.y - p.vy * recipe.streak);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(${recipe.colour},${a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, 6.283);
          ctx.fill();
        }
      }
    };

    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [kind]);

  return <canvas ref={ref} className={[styles.canvas, className].filter(Boolean).join(" ")} aria-hidden="true" data-atmos={kind} />;
}
