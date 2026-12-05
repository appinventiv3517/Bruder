"use client";

import { useEffect } from "react";

/**
 * Scroll motion for every page, applied from one place.
 *
 * - Reveal: headings rise out of a mask, text and buttons fade up, list items
 *   follow each other, and photographs open like a curtain while settling.
 * - Parallax: large photographs drift a little slower than the page.
 * - Progress: a thin line under the header shows how far down the page you are.
 *
 * Content is visible without script; the `fx` class is only added when motion
 * is allowed. Sections that animate themselves opt out with data-fx="off".
 */
const TARGETS = [
  "[data-reveal]",
  "h1",
  "h2",
  "h3",
  ".eyebrow",
  ".lede",
  "p",
  "li",
  "dl",
  "table",
  "form",
  "figure",
  "[data-media]",
  ".btn",
].join(",");

const SKIP = "header, dialog, [data-fx='off'], .visually-hidden, .skip-link";

function kind(el: Element) {
  if (el.hasAttribute("data-reveal")) return el.getAttribute("data-reveal") || "up";
  if (el.matches("h1, h2")) return "title";
  if (el.matches("[class*='media'], figure")) return "media";
  return "up";
}

export function ScrollFX() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    root.classList.add("fx");
    const main = document.getElementById("main");
    if (!main) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );

    const parallax = new Set<HTMLElement>();
    const marked = new WeakSet<Element>();

    const scan = () => {
      const all = [...main.querySelectorAll(TARGETS)].filter((el) => !el.closest(SKIP));
      for (const el of all) {
        if (marked.has(el)) continue;
        // Animate the outermost target only, so nested text moves as one.
        let p = el.parentElement;
        let nested = false;
        while (p && p !== main) {
          if (marked.has(p) || (p.matches(TARGETS) && !p.closest(SKIP))) {
            nested = true;
            break;
          }
          p = p.parentElement;
        }
        if (nested) continue;
        marked.add(el);
        el.setAttribute("data-fx-kind", kind(el));
        // Stagger siblings that arrive together, such as list items.
        const sibs = el.parentElement ? [...el.parentElement.children] : [];
        const i = Math.min(sibs.indexOf(el), 6);
        (el as HTMLElement).style.setProperty("--fx-d", `${i * 90}ms`);
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.92 && r.bottom > 0) {
          // Already on screen: reveal on the next frame so the motion is seen.
          requestAnimationFrame(() => el.classList.add("in"));
        } else io.observe(el);
        if (kind(el) === "media" && r.height > 260) parallax.add(el as HTMLElement);
      }
    };

    const bar = document.createElement("div");
    bar.className = "fx-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    let raf = 0;
    const tick = () => {
      raf = 0;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      for (const el of parallax) {
        if (!el.isConnected) {
          parallax.delete(el);
          continue;
        }
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
        el.style.setProperty("--fx-y", `${(p * 6).toFixed(2)}%`);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    scan();
    tick();
    let pending = 0;
    const mo = new MutationObserver(() => {
      if (pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        scan();
      });
    });
    mo.observe(main, { childList: true, subtree: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      bar.remove();
      root.classList.remove("fx");
    };
  }, []);

  return null;
}
