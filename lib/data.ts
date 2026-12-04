/**
 * DEMO DATA ONLY.
 *
 * Every figure in this file is an invented placeholder for prototype
 * purposes. None of it is a Bruder specification, price or rating, and none of
 * it was taken from bruderrv.com (the live site has conflicting figures, for
 * example EXP-4 tare 950 kg on its page and 1,050 kg in its comparison table).
 * Replace this module with data supplied and approved by Bruder engineering.
 */

export const DATA_SOURCE = "Demo dataset";
export const DATA_DATE = "4 Dec 2026";

export type ModelId = "ADX-21" | "ADX-18" | "EXP-10" | "EXP-8" | "EXP-7" | "EXP-4";
export type Family = "ADX" | "EXP";

export interface Model {
  id: ModelId;
  slug: string;
  family: Family;
  /** Short positioning line. Draft copy, to be written with Bruder. */
  line: string;
  summary: string;
  sleeps: number;
  /** All masses in kg. DEMO. */
  tare: number;
  atm: number;
  /** Ball mass as a share of loaded mass. DEMO. */
  ballRatio: number;
  lengthMm: number;
  /** Indicative base price in demo units. DEMO. */
  basePrice: number;
  /** Relative capability scores out of 5, for comparison only. DEMO. */
  scores: { remote: number; selfSufficiency: number; space: number; towEase: number };
  terrain: string;
}

export const MODELS: Model[] = [
  {
    id: "ADX-21",
    slug: "adx-21",
    family: "ADX",
    line: "The largest ADX layout, for long stays far from services.",
    summary:
      "Full-length living space with separate sleeping, wet and kitchen zones. Planned for extended remote travel with a family or a crew.",
    sleeps: 4,
    tare: 2600,
    atm: 3400,
    ballRatio: 0.1,
    lengthMm: 7400,
    basePrice: 300000,
    scores: { remote: 5, selfSufficiency: 5, space: 5, towEase: 2 },
    terrain: "Remote and corrugated",
  },
  {
    id: "ADX-18",
    slug: "adx-18",
    family: "ADX",
    line: "ADX capability in a shorter body.",
    summary:
      "The ADX chassis and services in a more compact plan. Easier to place on narrow tracks and in tight camps.",
    sleeps: 3,
    tare: 2300,
    atm: 3100,
    ballRatio: 0.1,
    lengthMm: 6600,
    basePrice: 260000,
    scores: { remote: 5, selfSufficiency: 4, space: 4, towEase: 3 },
    terrain: "Remote and corrugated",
  },
  {
    id: "EXP-10",
    slug: "exp-10",
    family: "EXP",
    line: "The most spacious EXP, with room for a family.",
    summary: "Bunk layout and generous storage. Built for long touring with children on board.",
    sleeps: 5,
    tare: 2000,
    atm: 2800,
    ballRatio: 0.1,
    lengthMm: 6200,
    basePrice: 200000,
    scores: { remote: 4, selfSufficiency: 4, space: 5, towEase: 3 },
    terrain: "Mixed touring and off-road",
  },
  {
    id: "EXP-8",
    slug: "exp-8",
    family: "EXP",
    line: "A balanced plan for two, with room to work.",
    summary: "Island bed, full kitchen and a dinette that converts to a workspace.",
    sleeps: 2,
    tare: 1800,
    atm: 2600,
    ballRatio: 0.1,
    lengthMm: 5800,
    basePrice: 180000,
    scores: { remote: 4, selfSufficiency: 4, space: 4, towEase: 3 },
    terrain: "Mixed touring and off-road",
  },
  {
    id: "EXP-7",
    slug: "exp-7",
    family: "EXP",
    line: "Compact enough for tight tracks, complete enough for weeks away.",
    summary: "A short body with a full wet area. Suits couples who travel light and far.",
    sleeps: 2,
    tare: 1500,
    atm: 2200,
    ballRatio: 0.1,
    lengthMm: 5200,
    basePrice: 150000,
    scores: { remote: 4, selfSufficiency: 3, space: 3, towEase: 4 },
    terrain: "Mixed touring and off-road",
  },
  {
    id: "EXP-4",
    slug: "exp-4",
    family: "EXP",
    line: "The lightest Bruder, built for the hardest tracks.",
    summary: "A camper for two with external kitchen. Tows behind a wider range of vehicles.",
    sleeps: 2,
    tare: 1000,
    atm: 1600,
    ballRatio: 0.1,
    lengthMm: 4400,
    basePrice: 100000,
    scores: { remote: 5, selfSufficiency: 3, space: 2, towEase: 5 },
    terrain: "Tight and technical tracks",
  },
];

export const modelById = (id: string) => MODELS.find((m) => m.id === id);
export const modelBySlug = (slug: string) => MODELS.find((m) => m.slug === slug);

/* ------------------------------------------------------------------ */
/* Configurator options                                                */
/* ------------------------------------------------------------------ */

export type CategoryId = "exterior" | "chassis" | "power" | "interior" | "comfort";

export interface Category {
  id: CategoryId;
  label: string;
  intro: string;
}

export const CATEGORIES: Category[] = [
  { id: "exterior", label: "Exterior", intro: "Body finish and external protection." },
  { id: "chassis", label: "Chassis and suspension", intro: "Running gear for the terrain you plan to cover." },
  { id: "power", label: "Power and water", intro: "How long you can stay away from services." },
  { id: "interior", label: "Interior", intro: "Upholstery and cabinetry." },
  { id: "comfort", label: "Appliances and comfort", intro: "Climate, cooking and laundry." },
];

export interface Option {
  id: string;
  /** Short code used in build codes. */
  code: string;
  category: CategoryId;
  /** Options in the same group are mutually exclusive (pick one). */
  group?: string;
  label: string;
  detail: string;
  /** Added mass in kg. DEMO. */
  mass: number;
  /** Price in demo units. DEMO. */
  price: number;
  /** Selected by default and required within its group. */
  standard?: boolean;
  requires?: string[];
  excludes?: string[];
  /** If set, only available on these models. */
  models?: ModelId[];
  /** Image slot key, see lib/assets.ts. */
  image?: string;
  /** Swatch colour for finish options (display only). */
  swatch?: string;
}

export const OPTIONS: Option[] = [
  // Exterior
  { id: "finish-grey", code: "FG", category: "exterior", group: "finish", label: "Standard grey finish", detail: "Standard", mass: 0, price: 0, standard: true, swatch: "#6f7173", image: "finish" },
  { id: "finish-black", code: "FB", category: "exterior", group: "finish", label: "Black finish", detail: "Painted body panels", mass: 4, price: 6000, swatch: "#1b1b1b", image: "finish" },
  { id: "finish-stone", code: "FS", category: "exterior", group: "finish", label: "Stone finish", detail: "Painted body panels", mass: 4, price: 6000, swatch: "#a39a8a", image: "finish" },
  { id: "stone-guard", code: "SG", category: "exterior", label: "Front stone guard", detail: "Protects the front face on gravel", mass: 22, price: 2500, image: "macroDetail" },
  { id: "roof-rack", code: "RR", category: "exterior", label: "Roof rack platform", detail: "Load platform across the roof", mass: 35, price: 4000, excludes: ["solar-400"], image: "macroDetail" },

  // Chassis
  { id: "susp-std", code: "SS", category: "chassis", group: "suspension", label: "Standard independent suspension", detail: "Standard", mass: 0, price: 0, standard: true, image: "chassis" },
  { id: "susp-long", code: "SL", category: "chassis", group: "suspension", label: "Long-travel suspension", detail: "More wheel travel for rough tracks", mass: 30, price: 9000, requires: ["wheels-17"], image: "chassis" },
  { id: "wheels-16", code: "W6", category: "chassis", group: "wheels", label: "16-inch wheels", detail: "Standard", mass: 0, price: 0, standard: true, image: "chassis" },
  { id: "wheels-17", code: "W7", category: "chassis", group: "wheels", label: "17-inch all-terrain wheels", detail: "Larger tyre sidewall", mass: 28, price: 3500, image: "chassis" },
  { id: "spare-2", code: "S2", category: "chassis", label: "Second spare wheel", detail: "Rear-mounted", mass: 38, price: 1800, image: "chassis" },
  { id: "coupling-hd", code: "HD", category: "chassis", label: "Heavy-duty off-road coupling", detail: "Upgraded articulating coupling", mass: 6, price: 1500, image: "macroDetail" },

  // Power and water
  { id: "battery-200", code: "B2", category: "power", group: "battery", label: "200 Ah lithium battery", detail: "Standard", mass: 0, price: 0, standard: true, image: "power" },
  { id: "battery-400", code: "B4", category: "power", group: "battery", label: "400 Ah lithium battery", detail: "Doubles stored energy", mass: 24, price: 7000, image: "power" },
  { id: "solar-200", code: "P2", category: "power", group: "solar", label: "200 W roof solar", detail: "Standard", mass: 0, price: 0, standard: true, image: "power" },
  { id: "solar-400", code: "P4", category: "power", group: "solar", label: "400 W roof solar", detail: "Uses the full roof area", mass: 14, price: 3500, excludes: ["roof-rack"], image: "power" },
  { id: "water-2", code: "T2", category: "power", label: "Second 80 L water tank", detail: "Mass shown empty; water adds to your planned load", mass: 18, price: 1600, image: "power" },
  { id: "filtration", code: "WF", category: "power", label: "Water filtration", detail: "Drinking-water filter on the galley tap", mass: 4, price: 900, image: "power" },

  // Interior
  { id: "uph-fabric", code: "UF", category: "interior", group: "upholstery", label: "Charcoal fabric", detail: "Standard", mass: 0, price: 0, standard: true, swatch: "#3a3a3a", image: "interior" },
  { id: "uph-saddle", code: "US", category: "interior", group: "upholstery", label: "Saddle leather", detail: "Hide upholstery", mass: 3, price: 5500, swatch: "#8a5a3b", image: "leather" },
  { id: "uph-black", code: "UB", category: "interior", group: "upholstery", label: "Black leather", detail: "Hide upholstery", mass: 3, price: 5500, swatch: "#141414", image: "leather" },
  { id: "cab-oak", code: "CO", category: "interior", group: "cabinetry", label: "Light oak cabinetry", detail: "Standard", mass: 0, price: 0, standard: true, swatch: "#b59a76", image: "interior" },
  { id: "cab-dark", code: "CD", category: "interior", group: "cabinetry", label: "Dark walnut cabinetry", detail: "Laminate finish", mass: 0, price: 2000, swatch: "#4a3426", image: "interior" },

  // Comfort
  { id: "heater", code: "DH", category: "comfort", label: "Diesel heater", detail: "Space and water heating", mass: 9, price: 3800, image: "interior" },
  { id: "aircon", code: "AC", category: "comfort", label: "Roof air conditioner", detail: "Needs the larger battery to run off-grid", mass: 32, price: 6500, requires: ["battery-400"], image: "interior" },
  { id: "induction", code: "IN", category: "comfort", label: "Induction cooktop", detail: "Replaces gas burners inside", mass: 5, price: 1900, requires: ["battery-400"], image: "interior" },
  { id: "ext-kitchen", code: "EK", category: "comfort", label: "External slide-out kitchen", detail: "Gas burner and bench", mass: 40, price: 4500, image: "lifestyle" },
  { id: "washer", code: "WM", category: "comfort", label: "Washing machine", detail: "Compact front loader", mass: 26, price: 2800, models: ["ADX-21", "ADX-18", "EXP-10", "EXP-8"], image: "interior" },
];

export const optionById = (id: string) => OPTIONS.find((o) => o.id === id);
export const optionByCode = (code: string) => OPTIONS.find((o) => o.code === code);
export const standardOptions = () => OPTIONS.filter((o) => o.standard).map((o) => o.id);

/* ------------------------------------------------------------------ */
/* Regions                                                             */
/* ------------------------------------------------------------------ */

export type RegionId = "au" | "na" | "eu" | "uae" | "global";

export interface Region {
  id: RegionId;
  label: string;
  short: string;
  units: "kg" | "lb";
  /** Local terms for the limits checked. Terminology only; no values. */
  terms: { trailerMax: string; ball: string; towCap: string; vehicleMax: string; combined: string };
}

export const REGIONS: Region[] = [
  {
    id: "au",
    label: "Australia",
    short: "AU",
    units: "kg",
    terms: { trailerMax: "Trailer ATM", ball: "Tow ball mass", towCap: "Braked towing capacity", vehicleMax: "Vehicle GVM", combined: "GCM" },
  },
  {
    id: "na",
    label: "North America",
    short: "NA",
    units: "lb",
    terms: { trailerMax: "Trailer GVWR", ball: "Tongue weight", towCap: "Towing capacity", vehicleMax: "Vehicle GVWR", combined: "GCWR" },
  },
  {
    id: "eu",
    label: "Europe",
    short: "EU",
    units: "kg",
    terms: { trailerMax: "Trailer max. laden mass", ball: "Nose weight", towCap: "Braked towing limit", vehicleMax: "Vehicle max. laden mass", combined: "Train weight" },
  },
  {
    id: "uae",
    label: "United Arab Emirates",
    short: "UAE",
    units: "kg",
    terms: { trailerMax: "Trailer GVWR", ball: "Tongue weight", towCap: "Towing capacity", vehicleMax: "Vehicle GVWR", combined: "GCWR" },
  },
  {
    id: "global",
    label: "Global",
    short: "Global",
    units: "kg",
    terms: { trailerMax: "Trailer max. mass", ball: "Ball mass", towCap: "Towing capacity", vehicleMax: "Vehicle max. mass", combined: "Combined max. mass" },
  },
];

export const regionById = (id: string) => REGIONS.find((r) => r.id === id) ?? REGIONS[0];

/* ------------------------------------------------------------------ */
/* Tow vehicles. Obviously fictional makes and ratings. DEMO.          */
/* ------------------------------------------------------------------ */

export interface VehicleRatings {
  /** Braked towing capacity, kg */
  towCap: number;
  /** Maximum ball mass, kg */
  ballMax: number;
  /** Vehicle maximum loaded mass, kg */
  gvm: number;
  /** Combination maximum, kg */
  gcm: number;
  /** Kerb mass, kg */
  kerb: number;
}

export interface Vehicle extends VehicleRatings {
  id: string;
  market: RegionId;
  make: string;
  model: string;
  year: number;
  variant: string;
}

const base: Array<Omit<Vehicle, "id" | "market" | "year">> = [
  { make: "Demo Motors", model: "Trailhauler", variant: "Dual cab diesel auto", towCap: 3500, ballMax: 350, gvm: 3300, gcm: 6500, kerb: 2300 },
  { make: "Demo Motors", model: "Trailhauler", variant: "Single cab diesel manual", towCap: 3000, ballMax: 300, gvm: 3100, gcm: 6000, kerb: 2100 },
  { make: "Demo Motors", model: "Cityline", variant: "Hybrid wagon", towCap: 1600, ballMax: 160, gvm: 2400, gcm: 4000, kerb: 1800 },
  { make: "Sample Auto", model: "Wagon 70", variant: "V6 diesel", towCap: 3500, ballMax: 350, gvm: 3500, gcm: 7000, kerb: 2600 },
  { make: "Sample Auto", model: "Wagon 70", variant: "Petrol", towCap: 2700, ballMax: 270, gvm: 3200, gcm: 5800, kerb: 2400 },
  { make: "Sample Auto", model: "Midsize 40", variant: "Turbo diesel", towCap: 2500, ballMax: 250, gvm: 2900, gcm: 5200, kerb: 2100 },
  { make: "Placeholder Trucks", model: "Heavy 250", variant: "Crew cab long bed", towCap: 4500, ballMax: 450, gvm: 4400, gcm: 8500, kerb: 3200 },
  { make: "Placeholder Trucks", model: "Heavy 250", variant: "Crew cab short bed", towCap: 4200, ballMax: 420, gvm: 4200, gcm: 8200, kerb: 3100 },
];

const markets: RegionId[] = ["au", "na", "eu", "uae"];
const years = [2026, 2025, 2024];

export const VEHICLES: Vehicle[] = markets.flatMap((market) =>
  years.flatMap((year) =>
    base.map((v, i) => ({
      ...v,
      id: `${market}-${year}-${i}`,
      market,
      year,
      // Older years in the demo set are rated slightly lower, to show variety.
      towCap: v.towCap - (2026 - year) * 100,
    })),
  ),
);

export const vehicleById = (id: string) => VEHICLES.find((v) => v.id === id);

/* ------------------------------------------------------------------ */
/* Units                                                               */
/* ------------------------------------------------------------------ */

export const KG_TO_LB = 2.20462;

export function formatMass(kg: number, units: "kg" | "lb") {
  const value = units === "lb" ? Math.round(kg * KG_TO_LB) : Math.round(kg);
  return `${value.toLocaleString("en-GB")} ${units}`;
}

export function formatPrice(units: number) {
  return `${units.toLocaleString("en-GB")}`;
}
