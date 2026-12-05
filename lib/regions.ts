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
