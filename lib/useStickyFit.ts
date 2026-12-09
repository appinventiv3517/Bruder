"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * One sticky behaviour for every side panel on the site.
 *
 * The panel's CSS sets `position: sticky`. This hook sets its `top` so that:
 * - a panel that fits below the header sticks just under the header,
 *   region notice included (the header publishes its height as --chrome-h);
 * - a panel taller than the screen scrolls with the page until its foot is
 *   in view, then holds there, so no part of it is ever out of reach.
 */
export function useStickyFit<T extends HTMLElement>(gap = 16) {
  const cleanup = useRef<(() => void) | null>(null);

  // A callback ref, so a panel that mounts later (after an intro, say) is still fitted.
  const ref = useCallback(
    (el: T | null) => {
      cleanup.current?.();
      cleanup.current = null;
      if (!el) return;
      const root = document.documentElement;
      let frame = 0;

      const update = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          el.style.removeProperty("top");
          if (getComputedStyle(el).position !== "sticky") return;
          const css = getComputedStyle(root);
          const chrome = parseFloat(css.getPropertyValue("--chrome-h")) || parseFloat(css.getPropertyValue("--header-h")) || 72;
          const h = el.getBoundingClientRect().height;
          const fits = chrome + gap + h + gap <= window.innerHeight;
          el.style.top = `${Math.round(fits ? chrome + gap : window.innerHeight - h - gap)}px`;
        });
      };

      update();
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
      ro?.observe(el);
      // The header publishes its height on the root's style attribute.
      const mo = new MutationObserver(update);
      mo.observe(root, { attributes: true, attributeFilter: ["style"] });
      window.addEventListener("resize", update);
      cleanup.current = () => {
        cancelAnimationFrame(frame);
        ro?.disconnect();
        mo.disconnect();
        window.removeEventListener("resize", update);
      };
    },
    [gap],
  );

  useEffect(() => () => cleanup.current?.(), []);

  return ref;
}
