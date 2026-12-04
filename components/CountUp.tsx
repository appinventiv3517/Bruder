"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "./useInView";

/** Counts up to a figure when it scrolls into view. Shows the final value with reduced motion. */
export function CountUp({ value, format = (n) => Math.round(n).toLocaleString("en-GB"), duration = 1400 }: { value: number; format?: (n: number) => string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref);
  const [shown, setShown] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    if (!seen || started.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    started.current = true;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setShown(value * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    setShown(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, value, duration]);

  // Screen readers get the final value only.
  return (
    <span ref={ref}>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="visually-hidden">{format(value)}</span>
    </span>
  );
}
