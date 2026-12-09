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

/*
 * Regional photography and film, selected from the Bruder asset library
 * (Assets folder supplied by Bruder) for each market. Resized and re-encoded
 * only: no crop, colour or retouching change. Films are short muted loops.
 */
const L = "Bruder asset library";
const rpic = (file: string) => ({ src: asset(`/media/regions/${file}.jpg`), file });

/** A short muted film loop and its first frame. */
export interface FilmSlot {
  src: string;
  poster: string;
  alt: string;
  /** Upright phone footage, shown in an upright frame. */
  upright?: boolean;
  source: string;
}

/**
 * The standalone single-file build carries films as data URIs. Browsers seek
 * and loop those unreliably, so they are turned into blob URLs once.
 */
const blobs = new Map<string, string>();
export function playable(src: string): string {
  if (typeof window === "undefined" || !src.startsWith("data:")) return src;
  const hit = blobs.get(src);
  if (hit) return hit;
  const [head, data] = src.split(",", 2);
  const type = head.slice(5).split(";")[0];
  const bin = atob(data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  blobs.set(src, url);
  return url;
}

const film = (file: string, alt: string, upright?: boolean): FilmSlot => ({
  src: asset(`/media/regions/${file}.mp4`),
  poster: asset(`/media/regions/${file}.jpg`),
  alt,
  upright,
  source: L,
});

export const FILMS: Record<"au" | "eu" | "uae" | "global", FilmSlot> = {
  au: film("au-film", "A Bruder and its tow vehicle raising dust across red sand at dusk"),
  eu: film("eu-film", "A Bruder towed along a snow-covered road between frosted trees", true),
  uae: film("uae-film", "Two vehicles cresting a desert ridge against an amber sky"),
  global: film("global-film", "A Bruder parked on a beach as the sun sets over the sea"),
};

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

  // Regional photography (Bruder asset library)
  auRedDusk: { ...rpic("au-red-dusk"), alt: "ADX-21 and tow vehicle on outback grassland under a dusk sky", source: L, tone: "dusk" },
  auDustTrail: { ...rpic("au-dust-trail"), alt: "Aerial view of an ADX-21 trailing dust across red earth at dusk", source: L, tone: "earth" },
  auSpinifex: { ...rpic("au-spinifex"), alt: "ADX-21 on a red track through golden spinifex", source: L, tone: "earth" },
  auDuskCamp: { ...rpic("au-dusk-camp"), alt: "ADX-21 side profile with its lights on at dusk on red earth", source: L, tone: "dusk" },
  euSnowRidge: { ...rpic("eu-snow-ridge"), alt: "EXP-8 and tow vehicle on a track below snow-streaked mountains", source: L, tone: "river" },
  euSnowPines: { ...rpic("eu-snow-pines"), alt: "EXP-8 towed along a snowy forest road between frosted pines", source: L, tone: "forest" },
  euSnowCreek: { ...rpic("eu-snow-creek"), alt: "EXP-8 parked above a snowmelt river with snowfields behind", source: L, tone: "river" },
  naCanyon: { ...rpic("na-canyon"), alt: "EXP-7 and pickup below sandstone cliffs and a storm sky in Utah", source: L, tone: "earth" },
  naMesa: { ...rpic("na-mesa"), alt: "EXP-7 side profile with its pickup in front of a desert butte", source: L, tone: "earth" },
  naButte: { ...rpic("na-butte"), alt: "EXP-7 beneath a red sandstone butte in Utah", source: L, tone: "earth" },
  uaeRedDunes: { ...rpic("uae-red-dunes"), alt: "A Bruder crossing the crest of a red sand dune under a clear sky", source: L, tone: "earth" },
  uaeDuneClimb: { ...rpic("uae-dune-climb"), alt: "Tow vehicle and Bruder descending a sand dune in a cloud of sand", source: L, tone: "earth" },
  uaeDuskSand: { ...rpic("uae-dusk-sand"), alt: "Headlights of a tow vehicle and Bruder on sand at sunset", source: L, tone: "dusk" },
  globalStorm: { ...rpic("global-storm-sunset"), alt: "ADX-21 and tow vehicle on a beach under storm clouds at sunset", source: L, tone: "dusk" },
  globalCoast: { ...rpic("global-coast-pass"), alt: "EXP-8 on a mountain road above a glacial coastline", source: L, tone: "river" },
  globalSplash: { ...rpic("global-river-splash"), alt: "Tow vehicle and Bruder splashing through a river mouth", source: L, tone: "river" },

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
  auRedDusk: 1920, auDustTrail: 1920, auSpinifex: 1920, auDuskCamp: 1920, euSnowRidge: 1920, euSnowPines: 1050,
  euSnowCreek: 1920, naCanyon: 1920, naMesa: 1920, naButte: 1920, uaeRedDunes: 1920, uaeDuneClimb: 1920,
  uaeDuskSand: 1920, globalStorm: 1672, globalCoast: 1920, globalSplash: 1920,
};
for (const [k, w] of Object.entries(WIDTHS)) if (IMAGES[k]) IMAGES[k].w = w;

/**
 * Images per model. ADX-21, EXP-8 and EXP-7 are photographs of that model from
 * the asset library; the rest stay representative until model photography is
 * supplied.
 */
export const MODEL_IMAGES: Record<string, ImageSlot> = {
  "ADX-21": { ...IMAGES.auDuskCamp },
  "ADX-18": { ...IMAGES.river, note: REP },
  "EXP-10": { ...IMAGES.dune, note: REP },
  "EXP-8": { ...IMAGES.euSnowRidge },
  "EXP-7": { ...IMAGES.naMesa },
  "EXP-4": { ...IMAGES.redEarth, note: REP },
};

/** True when a photograph is large enough to fill a desktop screen. */
export const isLarge = (slot: string) => (imageFor(slot).w ?? 0) >= 1400;

export const imageFor = (key: string) => MODEL_IMAGES[key] ?? IMAGES[key] ?? IMAGES.modelRender;
