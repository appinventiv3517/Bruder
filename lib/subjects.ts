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

  // Regional photography (Bruder asset library)
  "au-red-dusk": { w: 1920, h: 1100, box: [0.13, 0.56, 0.75, 0.82] },
  "au-dust-trail": { w: 1920, h: 1051, box: [0.35, 0.52, 0.56, 0.71] },
  "au-spinifex": { w: 1920, h: 1080, box: [0.51, 0.67, 0.7, 0.84] },
  "au-dusk-camp": { w: 1920, h: 1440, box: [0.09, 0.31, 0.93, 0.78] },
  "eu-snow-ridge": { w: 1920, h: 1211, box: [0.29, 0.63, 0.58, 0.84] },
  "eu-snow-pines": { w: 1050, h: 1400, box: [0.13, 0.37, 0.88, 0.79] },
  "eu-snow-creek": { w: 1920, h: 1111, box: [0.23, 0.28, 0.42, 0.44] },
  "na-canyon": { w: 1920, h: 1440, box: [0.18, 0.67, 0.74, 0.85] },
  "na-mesa": { w: 1920, h: 1440, box: [0.05, 0.56, 0.93, 0.84] },
  "na-butte": { w: 1920, h: 1440, box: [0, 0.44, 0.89, 0.9] },
  "uae-red-dunes": { w: 1920, h: 1200, box: [0.47, 0.49, 0.6, 0.59] },
  "uae-dune-climb": { w: 1920, h: 1220, box: [0.05, 0.52, 0.54, 0.79] },
  "uae-dusk-sand": { w: 1920, h: 1207, box: [0.41, 0.22, 0.71, 0.62] },
  "global-storm-sunset": { w: 1672, h: 941, box: [0.28, 0.38, 0.84, 0.66] },
  "global-coast-pass": { w: 1920, h: 1243, box: [0.41, 0.47, 0.63, 0.58] },
  "global-river-splash": { w: 1920, h: 1195, box: [0.05, 0.23, 0.93, 0.75] },
};

/** The subject for a photograph, by its file name without extension. */
export const subjectFor = (file: string | undefined): Subject | undefined => (file ? SUBJECTS[file] : undefined);
