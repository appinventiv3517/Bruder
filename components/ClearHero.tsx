"use client";

import { useRef, type HTMLAttributes, type ReactNode } from "react";
import { useClearHero, type ClearHeroOptions } from "./useClearHero";

/**
 * A hero section that keeps its text off the vehicles in its photograph
 * (see useClearHero). For heroes rendered on the server.
 */
export function ClearHero({
  file,
  options,
  children,
  ...rest
}: { file: string | undefined; options?: ClearHeroOptions; children: ReactNode } & HTMLAttributes<HTMLElement> & { [data: `data-${string}`]: string | boolean | undefined }) {
  const ref = useRef<HTMLElement>(null);
  useClearHero(ref, file, options);
  return (
    <section ref={ref} {...rest}>
      {children}
    </section>
  );
}
