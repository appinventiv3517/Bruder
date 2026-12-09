import type { ModelId, RegionId } from "./data";
import type { CaptureId } from "./leads";

/**
 * Region content, from the brief section 06 (region awareness). Copy is draft.
 * Shows, dealers and terms are placeholders for Bruder to confirm.
 */
export interface RegionContent {
  /** Lead models, shown first in this region. */
  lead: ModelId[];
  /** One line under the home hero. */
  heroLine: string;
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
  cta: { label: string; capture: CaptureId };
  /** Where an enquiry from this region is routed. Demo. */
  route: string;
}

export const REGION_CONTENT: Record<RegionId, RegionContent> = {
  au: {
    lead: ["ADX-21", "ADX-18"],
    heroLine: "Built in Australia, proven on its hardest tracks.",
    eyebrow: "In Australia",
    title: "The Proof Market",
    body: "Every Bruder is engineered and built in Australia, and tested first on Australian tracks. See one in person before you commission yours.",
    points: ["Factory tours by appointment", "ADX-18 pre-order now open", "Handover and service from the factory"],
    cta: { label: "Book a factory tour", capture: "tour" },
    route: "Australian sales team",
  },
  na: {
    lead: ["EXP-7", "EXP-10"],
    heroLine: "Export builds for North America, specified for your roads and your truck.",
    eyebrow: "In North America",
    title: "Built In Australia, Delivered To You",
    body: "Bruder builds to order for North American buyers. Export terms cover compliance, shipping and handover. Where there is no showroom near you, a virtual tour walks you through a build.",
    points: ["Export terms and delivery timelines", "Virtual tours with a Bruder specialist", "Shows and owner events across the continent"],
    cta: { label: "Book a virtual tour", capture: "tour" },
    route: "North American export team",
  },
  eu: {
    lead: ["EXP-8"],
    heroLine: "The EXP-8, specified for European travel.",
    eyebrow: "In Europe",
    title: "Led By The EXP-8",
    body: "The EXP-8 is the model most European buyers choose: room to live and work for two, in a body that suits European roads and borders.",
    points: ["EXP-8 European specification", "Meet Bruder at Caravan Salon", "Virtual tours where there is no dealer"],
    cta: { label: "Register for Caravan Salon", capture: "tour" },
    route: "European specialist",
  },
  uae: {
    lead: ["ADX-21", "EXP-10"],
    heroLine: "Bespoke builds for the desert, with a dedicated advisor.",
    eyebrow: "In the United Arab Emirates",
    title: "A Bespoke Track",
    body: "Bruder is new to the Emirates. Each enquiry is handled by a dedicated advisor, from specification for sand and heat to a private dealer appointment.",
    points: ["Bespoke specification for desert use", "Private dealer appointments", "A single advisor from first call to handover"],
    cta: { label: "Start a bespoke enquiry", capture: "bespoke" },
    route: "UAE bespoke advisor",
  },
  global: {
    lead: ["EXP-7", "ADX-21"],
    heroLine: "Wherever you are, a Bruder can be built for you.",
    eyebrow: "Everywhere else",
    title: "We Build For The World",
    body: "Owners travel with Bruders on six continents. Wherever you are, tell us where you plan to go and we will tell you what it takes to deliver a Bruder there.",
    points: ["Enquiries from every country are answered", "Delivery and compliance assessed case by case", "Virtual tours with a Bruder specialist"],
    cta: { label: "Speak to an advisor", capture: "advisor" },
    route: "Global nurture track",
  },
};

/**
 * How each market looks and feels: its photograph, film, weather and layout.
 * Chosen from the asset library to match the market's lead models and local
 * conditions. Where a photograph was taken somewhere other than the market it
 * illustrates, its caption says so.
 */
export type Atmos = "dust" | "snow" | "motes" | "sand" | "spray";
export type SceneVariant = "panorama" | "window" | "triptych" | "aperture" | "horizon";

export interface RegionScene {
  /** IMAGES key for the full-screen hero. */
  hero: string;
  heroFocus: [number, number];
  /** One line under the hero photograph: what it shows. */
  heroTag: string;
  /** A background film for the hero, from CLIPS in lib/assets. The photograph is its fallback. */
  heroFilm?: "auHero" | "uaeHero" | "naHero" | "globalHero";
  /** Credit line while the film plays. */
  heroFilmTag?: string;
  /** Weather drawn over the hero and the region section. */
  atmos: Atmos;
  tone: { accent: string; ground: string };
  variant: SceneVariant;
  kicker: string;
  title: string;
  line: string;
  /** Conditions in the region. Illustrative, never a product rating. */
  readout: Array<{ value: string; label: string; verify?: boolean }>;
  film?: "au" | "eu" | "uae" | "global";
  filmCaption?: string;
  /** IMAGES keys shown as the scene's stills (the triptych, or the frames row). */
  frames: Array<{ image: string; caption: string }>;
  /** Claims in this scene that need a source before launch. */
  verify: string;
}

export const REGION_SCENES: Record<RegionId, RegionScene> = {
  au: {
    hero: "auRedDusk",
    heroFocus: [0.45, 0.48],
    heroTag: "ADX-21 at dusk, outback Australia",
    heroFilm: "auHero",
    heroFilmTag: "ADX-21 at sunset, outback Australia",
    atmos: "dust",
    tone: { accent: "#e98a5b", ground: "#160b07" },
    variant: "panorama",
    kicker: "Australia, the proof market",
    title: "Red Earth Is The Test Track",
    line: "Corrugations, bulldust and long days between fuel. Every Bruder is tested here first, on the roads it was engineered for.",
    readout: [
      { value: "40°C+", label: "Summer days in the interior" },
      { value: "Red earth", label: "Corrugated tracks and bulldust" },
      { value: "Remote", label: "Long stretches without service" },
    ],
    film: "au",
    filmCaption: "Bruder film. Red sand at dusk",
    frames: [
      { image: "auDustTrail", caption: "ADX-21 trailing dust at last light" },
      { image: "auSpinifex", caption: "ADX-21 on a red track through spinifex" },
    ],
    verify: "That every Bruder is tested first on Australian tracks.",
  },
  eu: {
    hero: "euSnowRidge",
    heroFocus: [0.5, 0.55],
    heroTag: "EXP-8 below the snow line. Location to confirm",
    atmos: "snow",
    tone: { accent: "#b9dcf2", ground: "#080e13" },
    variant: "window",
    kicker: "Europe, led by the EXP-8",
    title: "Winter Is A Season, Not A Stop",
    line: "European owners travel through winter as well as summer. Here the EXP-8 takes a snow road between frosted pines. Cold-weather specification is agreed with a European specialist.",
    readout: [
      { value: "−15°C", label: "Alpine winter nights" },
      { value: "Chains", label: "Carried on many passes in winter", verify: true },
      { value: "Borders", label: "Registration and limits vary by country" },
    ],
    film: "eu",
    filmCaption: "EXP-8 on a snow road. Owner film",
    frames: [
      { image: "euSnowPines", caption: "EXP-8 on a forest road in winter" },
      { image: "euSnowCreek", caption: "EXP-8 above a snowmelt river" },
    ],
    verify: "Winter chain rules by country, and the EXP-8 cold-weather specification.",
  },
  na: {
    hero: "naCanyon",
    heroFocus: [0.5, 0.62],
    heroTag: "EXP-7 in Utah canyon country",
    atmos: "motes",
    tone: { accent: "#eaa77c", ground: "#140c0a" },
    variant: "triptych",
    kicker: "North America, export builds",
    title: "Canyon Country, Delivered",
    line: "Red rock, desert heat and high passes. Export builds are specified for North American roads and for the truck you tow with.",
    readout: [
      { value: "100°F+", label: "Desert summer days" },
      { value: "10,000 ft", label: "Mountain passes in the West" },
      { value: "Your truck", label: "Each build matched to its tow vehicle" },
    ],
    frames: [
      { image: "naButte", caption: "EXP-7 below a sandstone butte, Utah" },
      { image: "naCanyon", caption: "EXP-7 under a storm sky, Utah" },
      { image: "naMesa", caption: "EXP-7 and pickup on the desert floor, Utah" },
    ],
    verify: "Export specification and compliance for the United States and Canada.",
  },
  uae: {
    hero: "uaeRedDunes",
    heroFocus: [0.55, 0.5],
    heroTag: "Cresting a dune. Photographed in Australia",
    heroFilm: "uaeHero",
    heroFilmTag: "Crossing a salt pan. Filmed in Australia",
    atmos: "sand",
    tone: { accent: "#ecc277", ground: "#151007" },
    variant: "aperture",
    kicker: "The Emirates, a bespoke track",
    title: "Specified For Sand And Heat",
    line: "Soft dunes, fine dust and summer highs near 50°C. Every build for the Emirates is specified with one dedicated advisor, from the first call to handover.",
    readout: [
      { value: "50°C", label: "Summer highs" },
      { value: "Soft sand", label: "Dune and desert crossings" },
      { value: "One advisor", label: "From first call to handover" },
    ],
    film: "uae",
    filmCaption: "A desert ridge at dusk. Filmed in Africa",
    frames: [
      { image: "uaeDuneClimb", caption: "Descending a dune. Photographed in Australia" },
      { image: "uaeDuskSand", caption: "On the sand at sunset" },
    ],
    verify: "Desert specification for sand and heat, to confirm with Bruder engineering.",
  },
  global: {
    hero: "globalStorm",
    heroFocus: [0.55, 0.5],
    heroTag: "EXP-7 on the coast at sunset",
    heroFilm: "globalHero",
    heroFilmTag: "ADX-21 below coloured sand cliffs. Filmed in Australia",
    atmos: "spray",
    tone: { accent: "#8fd0cc", ground: "#071113" },
    variant: "horizon",
    kicker: "Everywhere else",
    title: "Six Continents And Counting",
    line: "Bruders travel a long way from where they are built. Tell us where you are going and we will tell you what it takes to deliver one there.",
    readout: [
      { value: "6", label: "Continents with Bruder owners", verify: true },
      { value: "Any route", label: "Delivery assessed case by case" },
      { value: "Your climate", label: "Specification agreed per destination" },
    ],
    film: "global",
    filmCaption: "Bruder film. A beach at sunset",
    frames: [
      { image: "globalCoast", caption: "EXP-8 above a glacial coastline" },
      { image: "globalSplash", caption: "Crossing a river mouth" },
    ],
    verify: "The continents where Bruder owners travel.",
  },
};

/** Best guess at region from the browser time zone. Never blocks content. */
export function detectRegion(): RegionId {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz.startsWith("Australia/")) return "au";
    if (tz === "Asia/Dubai") return "uae";
    if (tz.startsWith("Europe/")) return "eu";
    if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Detroit|Boise|Regina|St_Johns)/.test(tz)) return "na";
    return "global";
  } catch {
    return "global";
  }
}
