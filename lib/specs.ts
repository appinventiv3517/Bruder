import type { ModelId } from "./data";

/**
 * Specifications published by Bruder on bruderrv.com (model pages, with the
 * comparison tool filling gaps), read on 29 December 2026. Where the two
 * disagree the model page is used. Weights vary with options and build.
 *
 * Not published there, so not guessed here: ADX tare, and ball weight for any
 * model. The rest of the prototype still uses the demo figures in ./data.
 */
export interface PublishedSpec {
  line: string;
  /** Most berths in any layout, adults and children together. */
  sleeps: number;
  sleepsLabel: string;
  /** kg. Undefined where Bruder does not publish it. */
  tare?: number;
  /** Maximum loaded trailer mass (ATM), kg, for each chassis offered. */
  atm: number[];
  /** Millimetres, drawbar to rear. */
  totalLength: number;
  width: number;
  /** Watts and litres, at the most a model can carry. */
  solar: number;
  water: number;
}

export const SPECS: Record<ModelId, PublishedSpec> = {
  "ADX-21": { line: "Built for extended living.", sleeps: 6, sleepsLabel: "Sleeps up to 6", atm: [3500, 4500], totalLength: 9005, width: 2450, solar: 1600, water: 385 },
  "ADX-18": { line: "Everything you'd expect from a Bruder, in 18ft.", sleeps: 5, sleepsLabel: "Sleeps up to 5", atm: [3500, 4500], totalLength: 8005, width: 2450, solar: 1400, water: 250 },
  "EXP-10": { line: "Bruder's most powerful expedition trailer.", sleeps: 5, sleepsLabel: "Sleeps up to 5", tare: 3200, atm: [4000], totalLength: 7866, width: 2356, solar: 2000, water: 340 },
  "EXP-8": { line: "20 kWh of power for year-round travel.", sleeps: 5, sleepsLabel: "Sleeps up to 5", tare: 2800, atm: [3500], totalLength: 7089, width: 2356, solar: 1600, water: 350 },
  "EXP-7": { line: "360 degree camping with 48V power.", sleeps: 6, sleepsLabel: "Sleeps up to 6", tare: 2700, atm: [3500], totalLength: 6995, width: 1915, solar: 1200, water: 225 },
  "EXP-4": { line: "Compact footprint, limitless capability.", sleeps: 2, sleepsLabel: "Sleeps 2, plus rooftop tent", tare: 950, atm: [1850], totalLength: 5140, width: 1963, solar: 500, water: 200 },
};

/** Where a figure sits in the range, from 0 (lowest) to 1 (highest). */
export function inRange(id: ModelId, of: (s: PublishedSpec) => number) {
  const all = Object.values(SPECS).map(of);
  const lo = Math.min(...all);
  return (of(SPECS[id]) - lo) / (Math.max(...all) - lo);
}
