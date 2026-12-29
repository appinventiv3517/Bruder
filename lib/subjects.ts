/**
 * Where the vehicles sit in each photograph and film that carries text.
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
  // Site-wide photography (Bruder asset library)
  "beach-turquoise": { w: 2400, h: 1798, box: [0.2, 0.46, 0.81, 0.9] },
  "red-earth-dusk": { w: 2400, h: 1800, box: [0.05, 0.42, 0.95, 0.77] },
  "water-crossing": { w: 2400, h: 1335, box: [0.25, 0.34, 0.67, 0.72] },
  "bush-green": { w: 2400, h: 1800, box: [0, 0.26, 0.96, 0.86] },
  "bruder-emboss": { w: 2400, h: 1600, box: [0, 0, 1, 1] },
  "roof-detail": { w: 2400, h: 1800, box: [0, 0.2, 1, 1] },
  "beach-dusk-drive": { w: 2400, h: 1426, box: [0.35, 0.47, 0.5, 0.61] },
  "grass-dusk": { w: 2400, h: 1389, box: [0.18, 0.53, 0.57, 0.7] },
  "red-earth-aerial": { w: 2400, h: 1678, box: [0.26, 0.49, 0.38, 0.6] },
  "outdoor-kitchen": { w: 2400, h: 1800, box: [0, 0.06, 1, 0.92] },
  "dust-track": { w: 2400, h: 1600, box: [0.3, 0.3, 0.8, 0.8] },
  "rock-crawl": { w: 2400, h: 1597, box: [0.33, 0.12, 0.65, 0.85] },
  suspension: { w: 1800, h: 2400, box: [0, 0, 1, 1] },
  "exp10-track": { w: 2400, h: 1600, box: [0.01, 0.17, 0.98, 0.88] },
  "exp4-beach-dusk": { w: 2400, h: 1800, box: [0.16, 0.32, 0.87, 0.8] },
  "adx18-render": { w: 2400, h: 1600, box: [0.1, 0.14, 0.9, 0.92] },
  "adx-beach-profile": { w: 2400, h: 1589, box: [0.08, 0.37, 1, 0.76] },

  // Regional photography
  "au-red-dusk": { w: 2400, h: 1375, box: [0.13, 0.56, 0.75, 0.82] },
  "au-dust-trail": { w: 2400, h: 1313, box: [0.35, 0.52, 0.56, 0.71] },
  "au-spinifex": { w: 2400, h: 1350, box: [0.51, 0.67, 0.7, 0.84] },
  "au-dusk-camp": { w: 2400, h: 1800, box: [0.09, 0.31, 0.93, 0.78] },
  "eu-snow-ridge": { w: 2400, h: 1513, box: [0.29, 0.63, 0.58, 0.84] },
  "eu-snow-pines": { w: 1536, h: 2048, box: [0.13, 0.37, 0.88, 0.79] },
  "eu-snow-creek": { w: 2400, h: 1389, box: [0.23, 0.28, 0.42, 0.44] },
  "na-canyon": { w: 2400, h: 1800, box: [0.18, 0.67, 0.74, 0.85] },
  "na-mesa": { w: 2400, h: 1800, box: [0.05, 0.56, 0.93, 0.84] },
  "na-butte": { w: 2400, h: 1800, box: [0, 0.44, 0.89, 0.9] },
  "uae-red-dunes": { w: 2400, h: 1500, box: [0.47, 0.49, 0.6, 0.59] },
  "uae-dune-climb": { w: 2400, h: 1525, box: [0.05, 0.52, 0.54, 0.79] },
  "uae-dusk-sand": { w: 2400, h: 1508, box: [0.41, 0.22, 0.71, 0.62] },
  "global-storm-sunset": { w: 2400, h: 1798, box: [0.23, 0.38, 0.87, 0.75] },
  "global-coast-pass": { w: 2400, h: 1554, box: [0.41, 0.47, 0.63, 0.58] },
  "global-river-splash": { w: 2368, h: 1474, box: [0.05, 0.23, 0.93, 0.75] },

  // Films: each box covers the vehicle's whole path through the loop.
  "au-hero": { w: 1920, h: 1080, box: [0.27, 0.36, 0.78, 0.72] },
  "uae-hero": { w: 1920, h: 1080, box: [0.25, 0.4, 0.68, 0.62] },
  "na-hero": { w: 1920, h: 1080, box: [0.38, 0.28, 0.8, 0.55] },
  "global-hero": { w: 1920, h: 1080, box: [0.38, 0.45, 0.8, 0.64] },
  "exp10-film": { w: 1920, h: 1080, box: [0.22, 0.25, 0.78, 1] },
  forest: { w: 1920, h: 1080, box: [0, 0.3, 1, 0.75] },
};

/** The subject for a photograph, by its file name without extension. */
export const subjectFor = (file: string | undefined): Subject | undefined => (file ? SUBJECTS[file] : undefined);
