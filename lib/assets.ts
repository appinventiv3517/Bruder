/**
 * Asset manifest.
 *
 * Logos: converted from lOGO.zip, "Working Files/New Logo/", with pdftocairo.
 * Only the #231F20 backdrop rectangle was removed from the dark-background
 * wordmark, and each viewBox was cropped to the mark. No path or colour was
 * changed. The files are CMYK, so the red renders at about #E02827.
 *
 * Photography and film: all from the Bruder asset library (the Assets
 * folder supplied by Bruder), none from the brand guide. Photographs are
 * resized to 2,400 px on the long edge at JPEG quality 80 from originals of
 * 2,600 to 7,000 px, with no crop, colour or retouching change. Films are
 * single continuous shots, 1920 px, muted. Model renders were not supplied:
 * that slot stays null and renders a labelled placeholder.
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

const REP = "Representative image";

/*
 * Regional photography and film, selected from the Bruder asset library
 * (Assets folder supplied by Bruder) for each market. Resized and re-encoded
 * only: no crop, colour or retouching change. Films are short muted loops.
 */
const L = "Bruder asset library";
const rpic = (file: string) => ({ src: asset(`/media/regions/${file}.jpg`), file });
const lpic = (file: string) => ({ src: asset(`/media/library/${file}.jpg`), file });

/** A short muted film loop and its first frame. */
export interface FilmSlot {
  src: string;
  poster: string;
  alt: string;
  /** Upright phone footage, shown in an upright frame. */
  upright?: boolean;
  source: string;
  /** File name, for the subject box in lib/subjects. */
  file?: string;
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

const clip = (file: string, alt: string): FilmSlot => ({
  src: asset(`/media/films/${file}.mp4`),
  poster: asset(`/media/films/${file}.jpg`),
  alt,
  source: L,
  file,
});

/**
 * Full-screen background films: continuous single shots cut from the 4K
 * ADX-21 footage and the EXP-10 and EXP-8 drone films. 1920 px, muted, looped.
 * Each has a subject box covering the vehicle's whole path (lib/subjects).
 */
export const CLIPS = {
  auHero: clip("au-hero", "Drone shot tracking an ADX-21 and tow vehicle across outback grassland at sunset, raising dust"),
  uaeHero: clip("uae-hero", "A Bruder and tow vehicle crossing a white salt pan under a clear sky, trailing dust"),
  naHero: clip("na-hero", "Drone shot at last light: headlights moving along a red track towards a glowing horizon"),
  globalHero: clip("global-hero", "Drone shot along a beach of coloured sand cliffs, with a Bruder at the water's edge"),
  exp10: clip("exp10-film", "Drone following an EXP-10 along a straight dirt road through bushland"),
  forest: clip("forest", "A tow vehicle and black Bruder emerging through ferns in a pine forest, lights on"),
  interior: clip("interior", "Camera moving through a Bruder interior from the bed to the kitchen, with the beach outside"),
} satisfies Record<string, FilmSlot>;

export const FILMS: Record<"au" | "eu" | "uae" | "global", FilmSlot> = {
  au: film("au-film", "A Bruder and its tow vehicle raising dust across red sand at dusk"),
  eu: film("eu-film", "A Bruder towed along a snow-covered road between frosted trees", true),
  uae: film("uae-film", "Two vehicles cresting a desert ridge against an amber sky"),
  global: film("global-film", "A Bruder parked on a beach as the sun sets over the sea"),
};

export const IMAGES: Record<string, ImageSlot> = {
  // Site-wide photography, all from the Bruder asset library.
  hero: { ...lpic("beach-turquoise"), alt: "Black Bruder and tow vehicle on a white beach beside turquoise water", source: L, tone: "river" },
  redEarth: { ...lpic("red-earth-dusk"), alt: "ADX-21 with its door open and lights on, parked on red earth at sunset", source: L, tone: "dusk" },
  river: { ...lpic("water-crossing"), alt: "Tow vehicle and Bruder pushing through a shallow creek mouth", source: L, tone: "river" },
  expSideBlack: { ...lpic("exp-side-black"), alt: "Side profile of an EXP-8 in black in the workshop", source: L, tone: "macro" },
  expSideGrey: { ...lpic("exp-side-grey"), alt: "Side profile of an EXP-8 in grey in the workshop", source: L, tone: "macro" },
  expSideSand: { ...lpic("exp-side-sand"), alt: "Side profile of an EXP-8 in sand in the workshop", source: L, tone: "macro" },
  forest: { ...lpic("bush-green"), alt: "Side profile of a dark Bruder parked in green bushland", source: L, tone: "forest" },
  interior: { ...lpic("interior-living"), alt: "Bruder interior with a leather lounge, kitchen bench and bed beyond", source: L, tone: "interior" },
  bench: { ...lpic("interior-lounge"), alt: "Tan leather lounge along the side of a Bruder interior", source: L, tone: "interior" },
  emboss: { ...lpic("bruder-emboss"), alt: "The BRUDER name embossed in the side of an EXP-10", source: L, tone: "macro" },
  leather: { ...lpic("leather-dinette"), alt: "Tan leather dinette with a stone table top", source: L, tone: "leather" },
  studio: { ...lpic("exp10-track"), alt: "EXP-10 seen from the rear three-quarter on a red outback track", source: L, tone: "earth" },
  dune: { ...rpic("uae-dune-climb"), alt: "Tow vehicle and Bruder descending a sand dune in a cloud of sand", source: L, tone: "earth" },
  beachConvoy: { ...lpic("beach-dusk-drive"), alt: "Aerial view of a tow vehicle and Bruder driving along a beach at dusk", source: L, tone: "dusk" },
  grassDusk: { ...lpic("grass-dusk"), alt: "ADX-21 and tow vehicle on open grassland under a pink dusk sky", source: L, tone: "earth" },
  redAerial: { ...lpic("red-earth-aerial"), alt: "Aerial view of a Bruder on a sand track through red desert scrub", source: L, tone: "earth" },
  kitchen: { ...lpic("outdoor-kitchen"), alt: "Outdoor kitchen slide and hatches open on a beach", source: L, tone: "interior" },
  bedroom: { ...lpic("bedroom-beach"), alt: "Bed with the beach and sea framed by the windows and door", source: L, tone: "interior" },
  interiorDark: { ...lpic("interior-evening"), alt: "Bruder interior in the evening with the kitchen lit", source: L, tone: "interior" },
  lifestyle: { ...lpic("window-sunset"), alt: "Kitchen window looking out on a calm sea at sunset", source: L, tone: "dusk" },
  dust: { ...lpic("dust-track"), alt: "EXP-10 towed away along a dusty red outback track", source: L, tone: "earth" },
  rockCrawl: { ...lpic("rock-crawl"), alt: "Tow vehicle and Bruder climbing a narrow rock gully", source: L, tone: "earth" },
  interiorBright: { ...lpic("bedroom-bright"), alt: "Bright bedroom with cushions and a sunrise through the window", source: L, tone: "interior" },

  // Regional photography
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
  globalStorm: { ...rpic("global-storm-sunset"), alt: "EXP-7 and tow vehicle on a beach under a pink and gold sunset", source: L, tone: "dusk" },
  globalCoast: { ...rpic("global-coast-pass"), alt: "EXP-8 on a mountain road above a glacial coastline", source: L, tone: "river" },
  globalSplash: { ...rpic("global-river-splash"), alt: "Tow vehicle and Bruder splashing through a river mouth", source: L, tone: "river" },

  // Option and detail imagery
  finish: { ...lpic("bruder-emboss"), alt: "Textured exterior finish with the embossed BRUDER name", source: L, tone: "macro", note: "Finish samples to be supplied" },
  chassis: { ...lpic("rock-crawl"), alt: "Tow vehicle and Bruder climbing a narrow rock gully", source: L, tone: "macro" },
  power: { ...lpic("roof-detail"), alt: "Roof solar panels and awning on a Bruder", source: L, tone: "macro" },
  macroDetail: { ...lpic("suspension"), alt: "Twin shock absorbers and air bag above a Bruder wheel", source: L, tone: "macro" },
  modelRender: { src: null, alt: "Model render", source: "Not supplied: model renders", tone: "dusk" },
};

/** Native widths of the photographs, read from SUBJECTS or listed here. */
const WIDTHS: Record<string, number> = {
  interior: 2400, bench: 2400, emboss: 2400, leather: 2400, kitchen: 2400, bedroom: 2400, interiorDark: 2400,
  lifestyle: 2400, interiorBright: 2400, finish: 2400, power: 2400, macroDetail: 1800, euSnowPines: 1536, globalSplash: 2368,
};
for (const [k, slot] of Object.entries(IMAGES)) if (slot.src) slot.w = WIDTHS[k] ?? 2400;

/**
 * Images per model, from the asset library. ADX-18 photography was not
 * supplied, so it shows an ADX series trailer marked as representative.
 */
export const MODEL_IMAGES: Record<string, ImageSlot> = {
  "ADX-21": { ...IMAGES.auDuskCamp },
  "ADX-18": { ...lpic("adx-beach-profile"), alt: "ADX series trailer side profile on a beach at dusk", source: L, tone: "dusk", w: 2400, note: REP },
  "EXP-10": { ...IMAGES.studio },
  "EXP-8": { ...IMAGES.euSnowRidge },
  "EXP-7": { ...IMAGES.naMesa },
  "EXP-4": { ...lpic("exp4-beach-dusk"), alt: "EXP-4 with its rear hatch open on a beach at sunset", source: L, tone: "dusk", w: 2400 },
};

/** Background films for model heroes, where footage of that model exists. */
export const MODEL_FILMS: Record<string, FilmSlot> = {
  "ADX-21": CLIPS.auHero,
  "EXP-10": CLIPS.exp10,
};

/** True when a photograph is large enough to fill a desktop screen. */
export const isLarge = (slot: string) => (imageFor(slot).w ?? 0) >= 1400;

export const imageFor = (key: string) => MODEL_IMAGES[key] ?? IMAGES[key] ?? IMAGES.modelRender;
