import type { RegionId } from "./data";

/**
 * Lead capture and intent ladder, from the brief section 08.
 *
 * PROVISIONAL. The brief's Figure 4 (seven capture points) is an image whose
 * labels could not be read from the PDF, so this ordering and routing is our
 * reading of the brief text and must be confirmed with Bruder. Nothing is sent:
 * the CRM integration is not built.
 */
export type CaptureId = "community" | "journey" | "guide" | "towmatch" | "tour" | "build" | "bespoke" | "advisor" | "sales" | "reserve";

export type Tier = "Cold" | "Cool" | "Warm" | "Hot";

export interface CapturePoint {
  id: CaptureId;
  /** Rung on the ladder, 1 to 8. Advisor shares the bespoke rung; a reservation is the top rung. */
  rung: number;
  label: string;
  /** Short promise shown above the form. */
  promise: string;
  tier: Tier;
  track: string;
  /** Extra fields for this point. */
  asks: Array<"name" | "phone" | "timeframe" | "tourFormat" | "message">;
  submit: string;
}

export const CAPTURE: Record<CaptureId, CapturePoint> = {
  community: {
    id: "community",
    rung: 1,
    label: "Join the community",
    promise: "Owner journeys, new builds and invitations to events. Once a month at most.",
    tier: "Cold",
    track: "Brand nurture",
    asks: [],
    submit: "Join",
  },
  journey: {
    id: "journey",
    rung: 2,
    label: "Follow Cape to Cape",
    promise: "Updates from the expedition as it happens, and first access to the film.",
    tier: "Cold",
    track: "Campaign nurture",
    asks: [],
    submit: "Follow the journey",
  },
  guide: {
    id: "guide",
    rung: 3,
    label: "Download the model guide",
    promise: "The layout, specification and options for one model, as a PDF to keep.",
    tier: "Cool",
    track: "Model nurture",
    asks: ["name"],
    submit: "Send me the guide",
  },
  towmatch: {
    id: "towmatch",
    rung: 4,
    label: "Email me this Tow-Match result",
    promise: "Your trailer, your vehicle and every limit we checked, to keep or show your dealer.",
    tier: "Warm",
    track: "Model nurture with a sales alert",
    asks: ["name"],
    submit: "Email my result",
  },
  tour: {
    id: "tour",
    rung: 5,
    label: "Book a tour",
    promise: "Walk through a Bruder with a specialist, in person or by video.",
    tier: "Warm",
    track: "Regional sales",
    asks: ["name", "phone", "tourFormat", "timeframe"],
    submit: "Request a tour",
  },
  build: {
    id: "build",
    rung: 6,
    label: "Save and send my build",
    promise: "Your specification and build code, sent to you and to an advisor.",
    tier: "Hot",
    track: "Priority sales",
    asks: ["name", "phone", "timeframe"],
    submit: "Send my build",
  },
  bespoke: {
    id: "bespoke",
    rung: 7,
    label: "Bespoke enquiry",
    promise: "For specifications beyond the configurator, and for markets without a dealer.",
    tier: "Hot",
    track: "Priority sales, bespoke",
    asks: ["name", "phone", "timeframe", "message"],
    submit: "Send enquiry",
  },
  advisor: {
    id: "advisor",
    rung: 7,
    label: "Speak to an advisor",
    promise: "Tell us where you plan to travel and what you tow with. An advisor replies personally.",
    tier: "Hot",
    track: "Priority sales",
    asks: ["name", "phone", "timeframe", "message"],
    submit: "Arrange a conversation",
  },
  sales: {
    id: "sales",
    rung: 7,
    label: "Talk to a sales person",
    promise: "Price, availability, build slots and ordering, by phone at a time that suits you.",
    tier: "Hot",
    track: "Priority sales, call back",
    asks: ["name", "phone", "timeframe"],
    submit: "Request a call",
  },
  reserve: {
    id: "reserve",
    rung: 8,
    label: "Reserve a build slot",
    promise: "A refundable reservation that holds a place in the build queue, with a named advisor call within one business day.",
    tier: "Hot",
    track: "Reservation, advisor call within one business day",
    asks: ["name", "phone", "timeframe"],
    submit: "Reserve",
  },
};

export const LADDER: CaptureId[] = ["community", "journey", "guide", "towmatch", "tour", "build", "bespoke"];

export const TIMEFRAMES = [
  { id: "0-6", label: "Within 6 months" },
  { id: "6-12", label: "6 to 12 months" },
  { id: "12-24", label: "1 to 2 years" },
  { id: "24+", label: "More than 2 years" },
];

const TIER_ORDER: Tier[] = ["Cold", "Cool", "Warm", "Hot"];

/**
 * Demo intent score. The capture point sets the base tier; a near purchase
 * date lifts it one step and a distant one lowers it. Weights to be agreed.
 */
export function scoreLead(id: CaptureId, signals: { timeframe?: string; hasBuild?: boolean; hasVehicle?: boolean }) {
  const p = CAPTURE[id];
  let i = TIER_ORDER.indexOf(p.tier);
  const reasons = [`${p.label}: base tier ${p.tier}`];
  if (signals.timeframe === "0-6" || signals.timeframe === "6-12") {
    if (i < 3) {
      i += 1;
      reasons.push("Buying within 12 months: raised one tier");
    }
  } else if (signals.timeframe === "24+" && i > 0) {
    i -= 1;
    reasons.push("Buying in more than 2 years: lowered one tier");
  }
  if (signals.hasBuild) reasons.push("Build attached");
  if (signals.hasVehicle) reasons.push("Tow vehicle known");
  const score = Math.min(100, p.rung * 12 + (signals.hasBuild ? 10 : 0) + (signals.hasVehicle ? 6 : 0) + (i - TIER_ORDER.indexOf(p.tier)) * 8);
  return { tier: TIER_ORDER[i], score, reasons };
}

export interface LeadRecord {
  capture: CaptureId;
  tier: Tier;
  score: number;
  track: string;
  route: string;
  region: RegionId;
  model?: string;
  context?: string;
  at: string;
}

export const LEADS_KEY = "bruder-proto-leads";

export function logLead(rec: LeadRecord) {
  try {
    const all = JSON.parse(window.localStorage.getItem(LEADS_KEY) || "[]") as LeadRecord[];
    all.unshift(rec);
    window.localStorage.setItem(LEADS_KEY, JSON.stringify(all.slice(0, 30)));
  } catch {
    /* storage unavailable: the record is still shown on screen */
  }
}
