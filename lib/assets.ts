/**
 * Asset manifest.
 *
 * Logos: converted from lOGO.zip, "Working Files/New Logo/", with pdftocairo.
 * Only the #231F20 backdrop rectangle was removed from the dark-background
 * wordmark, and each viewBox was cropped to the mark. No path or colour was
 * changed. The files are CMYK, so the red renders at about #E02827.
 *
 * Photography: extracted from the full-resolution New Bruder RV Brand
 * Guidelines PDF (75 MB, pdfimages), cropped to the framing used in the
 * guide, at most 2,400 px wide, JPEG quality 86. Several are still under
 * 1,400 px, so components only fill the screen with photographs at least
 * that wide (see `isLarge`). Model-specific renders and
 * option imagery were not supplied: slots for them stay null and render a
 * labelled placeholder, or use a brand photograph marked as representative.
 */

/**
 * Root-relative in the Next app; relative in the artifact build. The
 * standalone single-file build embeds every file and supplies them as data
 * URIs in window.__BRUDER_ASSETS, keyed by root-relative path.
 */
const embedded = (): Record<string, string> | undefined =>
  typeof window === "undefined" ? undefined : (window as unknown as { __BRUDER_ASSETS?: Record<string, string> }).__BRUDER_ASSETS;
export const asset = (p: string) =>
  process.env.NEXT_PUBLIC_ARTIFACT === "1" ? (embedded()?.[p] ?? p.replace(/^\//, "")) : p;

export interface ImageSlot {
  src: string | null;
  /** File name of the photograph, without extension (src may be a data URI). */
  file?: string;
  /** What the image shows. Used as alt text, or as placeholder text. */
  alt: string;
  /** Where the image came from, or what is still needed. */
  source: string;
  /** Tonal treatment for the placeholder. */
  tone: "dusk" | "earth" | "river" | "forest" | "interior" | "macro" | "leather";
  /** Shown on the image when it stands in for something not yet supplied. */
  note?: string;
  /** Native width in pixels. */
  w?: number;
}

export const LOGO = {
  /** White wordmark with red U (BruderRV_Logo_DarkBackground.ai). Header and footer. */
  onDark: asset("/brand/bruder-wordmark-on-dark.svg") as string | null,
  /** Dark wordmark with red U (BruderRV_NewLogo_Light Background.ai). */
  onLight: asset("/brand/bruder-wordmark-on-light.svg") as string | null,
  /** Width to height ratio of the cropped artwork. */
  ratio: 722.4 / 184.5,
};

const G = "Brand guide photography";
const img = (file: string) => asset(`/images/guide/${file}.jpg`);
const pic = (file: string) => ({ src: img(file), file });
const REP = "Representative image";

export const IMAGES: Record<string, ImageSlot> = {
  hero: { ...pic("hero-beach-sunset"), alt: "Bruder trailer and tow vehicle on a beach at sunset, reflected in the wet sand", source: G, tone: "dusk" },
  redEarth: { ...pic("red-earth-sunset"), alt: "Bruder trailer and tow vehicle on red earth at sunset", source: G, tone: "earth" },
  river: { ...pic("river-crossing"), alt: "Tow vehicle and Bruder trailer crossing a shallow river", source: G, tone: "river" },
  forest: { ...pic("pine-forest"), alt: "Bruder trailer with lights on in a pine forest", source: G, tone: "forest" },
  interior: { ...pic("interior-living"), alt: "Bruder interior with bed, kitchen and wet area doors", source: G, tone: "interior" },
  bench: { ...pic("interior-bench"), alt: "Upholstered interior bench seat", source: G, tone: "interior" },
  emboss: { ...pic("bruder-emboss"), alt: "Macro of the embossed BRUDER name", source: G, tone: "macro" },
  leather: { ...pic("leather-macro"), alt: "Macro of leather upholstery", source: G, tone: "leather" },
  studio: { ...pic("studio-trailer"), alt: "Bruder trailer in a dark studio", source: G, tone: "macro" },
  dune: { ...pic("desert-dune"), alt: "Tow vehicle and Bruder trailer crossing desert dunes", source: G, tone: "earth" },
  beachConvoy: { ...pic("beach-convoy"), alt: "Two vehicles towing along a beach at dusk", source: G, tone: "dusk" },
  grassDusk: { ...pic("grass-dusk"), alt: "Bruder trailer in golden grassland at dusk", source: G, tone: "earth" },
  redAerial: { ...pic("red-earth-aerial"), alt: "Aerial view of a Bruder trailer on a red earth track", source: G, tone: "earth" },
  kitchen: { ...pic("kitchen"), alt: "External kitchen with the side hatch open", source: G, tone: "interior" },
  bedroom: { ...pic("bedroom"), alt: "Bed with an ocean view through the window", source: G, tone: "interior" },
  interiorDark: { ...pic("interior-dark"), alt: "Dark interior with lit kitchen and dinette", source: G, tone: "interior" },
  lifestyle: { ...pic("beach-window"), alt: "Open door and window onto a beach at sunrise", source: G, tone: "dusk" },
  dust: { ...pic("dust-plain"), alt: "Bruder trailer raising dust across an open plain", source: G, tone: "earth" },
  rockCrawl: { ...pic("rock-crawl"), alt: "Tow vehicle climbing a rocky gorge", source: G, tone: "earth" },
  interiorBright: { ...pic("interior-bright"), alt: "Bright interior with cushions and windows", source: G, tone: "interior" },

  // Not supplied: option and engineering imagery
  finish: { src: null, alt: "Exterior finish sample", source: "Not supplied: option imagery", tone: "macro" },
  chassis: { ...pic("rock-crawl"), alt: "Tow vehicle climbing a rocky gorge", source: G, tone: "macro", note: "Engineering photography to be supplied" },
  power: { src: null, alt: "Power and water system detail", source: "Not supplied: option imagery", tone: "macro" },
  macroDetail: { src: null, alt: "Exterior engineering detail", source: "Not supplied: option imagery", tone: "macro" },
  modelRender: { src: null, alt: "Model render", source: "Not supplied: model renders", tone: "dusk" },
};

/** Native widths of the supplied photographs. */
const WIDTHS: Record<string, number> = {
  hero: 1672, interior: 1672, lifestyle: 1672, grassDusk: 1536, dust: 2400, redEarth: 2400, river: 2400, dune: 2400,
  bedroom: 2400, interiorBright: 2400, rockCrawl: 2400, chassis: 2400, interiorDark: 2304, emboss: 2048, bench: 2400,
  redAerial: 1388, leather: 1218, kitchen: 1179, studio: 1152, beachConvoy: 882, forest: 800,
};
for (const [k, w] of Object.entries(WIDTHS)) if (IMAGES[k]) IMAGES[k].w = w;

/** Representative brand images per model until model photography is supplied. */
export const MODEL_IMAGES: Record<string, ImageSlot> = {
  "ADX-21": { ...IMAGES.grassDusk, note: REP },
  "ADX-18": { ...IMAGES.river, note: REP },
  "EXP-10": { ...IMAGES.dune, note: REP },
  "EXP-8": { ...IMAGES.dust, note: REP },
  "EXP-7": { ...IMAGES.rockCrawl, note: REP },
  "EXP-4": { ...IMAGES.redEarth, note: REP },
};

/** True when a photograph is large enough to fill a desktop screen. */
export const isLarge = (slot: string) => (imageFor(slot).w ?? 0) >= 1400;

export const imageFor = (key: string) => MODEL_IMAGES[key] ?? IMAGES[key] ?? IMAGES.modelRender;
