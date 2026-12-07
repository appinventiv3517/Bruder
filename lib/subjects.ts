/**
 * Where the vehicles sit in each brand guide photograph that carries text.
 *
 * Used by the heroes and the scroll stories.
 *
 * Boxes are fractions of the photograph (x0, y0, x1, y1), measured on a 5 per
 * cent grid and drawn generously around the trailer, the tow vehicle and
 * anything attached (wheels, spare, splash). Heroes use them so that no text
 * is laid over a vehicle (see useClearHero). Photographs without a vehicle,
 * such as interiors, have no entry.
 */
export interface Subject {
  /** Native size of the photograph in pixels. */
  w: number;
  h: number;
  box: [number, number, number, number];
}

export const SUBJECTS: Record<string, Subject> = {
  "hero-beach-sunset": { w: 1672, h: 941, box: [0.255, 0.47, 0.675, 0.655] },
  "red-earth-sunset": { w: 2400, h: 1352, box: [0, 0.255, 0.575, 0.75] },
  "river-crossing": { w: 2400, h: 1335, box: [0.255, 0.33, 0.67, 0.7] },
  "rock-crawl": { w: 2400, h: 1350, box: [0.33, 0, 0.65, 0.87] },
  "desert-dune": { w: 2400, h: 1352, box: [0.06, 0.53, 0.525, 0.81] },
  "grass-dusk": { w: 1536, h: 865, box: [0.235, 0.175, 0.8, 0.77] },
  "dust-plain": { w: 2400, h: 1339, box: [0.375, 0.345, 0.57, 0.475] },
  "pine-forest": { w: 800, h: 340, box: [0.15, 0.18, 0.78, 0.92] },
  "studio-trailer": { w: 1152, h: 683, box: [0.165, 0.17, 0.795, 0.76] },
};

/** The subject for a photograph, by its file name without extension. */
export const subjectFor = (file: string | undefined): Subject | undefined => (file ? SUBJECTS[file] : undefined);
