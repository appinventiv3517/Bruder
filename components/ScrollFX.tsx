"use client";

import { useEffect } from "react";

/**
 * Scroll motion for every page, applied from one place.
 *
 * - Reveal: headings rise out of a mask, text and buttons fade up, list items
 *   follow each other, and photographs open like a curtain while settling.
 * - Parallax: large photographs drift a little slower than the page.
 * - Progress: a thin line under the header shows how far down the page you are.
 * - Scrub: elements marked data-scrub receive their scroll position as CSS
 *   variables, so their motion follows the scroll bar rather than playing once:
 *     --sn  0 to 1 as the element's top travels up the viewport (entering)
 *     --sp  0 to 1 across the whole pass through the viewport
 *     --se  0 to 1 as the element scrolls away off the top (leaving)
 *   Styles read them with a fallback that is the finished state, so nothing
 *   depends on script or motion to be seen.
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
    const scrubs = new Set<HTMLElement>();
    const marked = new WeakSet<Element>();

    const scan = () => {
      main.querySelectorAll<HTMLElement>("[data-scrub]").forEach((el) => scrubs.add(el));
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
      const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v).toFixed(3);
      for (const el of scrubs) {
        if (!el.isConnected) {
          scrubs.delete(el);
          continue;
        }
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) continue;
        el.style.setProperty("--sn", clamp((vh - r.top) / vh));
        el.style.setProperty("--sp", clamp((vh - r.top) / (vh + r.height)));
        el.style.setProperty("--se", clamp(-r.top / Math.max(1, r.height)));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    let pending = 0;
    const mo = new MutationObserver(() => {
      if (pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        scan();
        tick();
      });
    });
    // Start once the browser is idle, after React has hydrated the page,
    // including parts that hydrate late inside Suspense: marking markup that
    // React has not reached yet makes it see a mismatch.
    const start = () => {
      scan();
      tick();
      mo.observe(main, { childList: true, subtree: true });
    };
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle ? window.requestIdleCallback(start, { timeout: 500 }) : setTimeout(start, 120);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (hasIdle) window.cancelIdleCallback(idle as number);
      else clearTimeout(idle);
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
