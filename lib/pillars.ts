import type { PillarSlug } from "./nav";

/**
 * Draft pillar content for the template. Copy is draft and needs Bruder review.
 * Any factual claim is marked `verify` and must be substantiated before launch.
 */

export interface Block {
  title: string;
  body: string;
  verify?: boolean;
  image?: string;
}

export type Section =
  | { type: "blocks"; title: string; intro?: string; kind: "engineering" | "lifestyle"; items: Block[] }
  | { type: "steps"; title: string; intro?: string; items: Block[] }
  | { type: "terms"; title: string; intro?: string }
  | { type: "range"; title: string; intro?: string }
  | { type: "quote"; text: string; by: string };

export interface PillarContent {
  title: string;
  summary: string;
  lede: string;
  image: string;
  kind: "engineering" | "lifestyle";
  board: [string, string, string];
  sections: Section[];
  cta: { label: string; href: string; secondary?: { label: string; href: string } };
}

export const PILLAR_CONTENT: Record<PillarSlug, PillarContent> = {
  "the-machines": {
    title: "The Machines",
    summary: "The ADX and EXP series, and how to choose between them.",
    lede: "Two series built on one approach. ADX models are planned for sustained remote travel. EXP models carry the same engineering in lighter, shorter bodies.",
    image: "redEarth",
    kind: "engineering",
    board: ["redEarth", "bench", "emboss"],
    sections: [
      { type: "range", title: "The Range", intro: "Choose a model to see its story, engineering and specifications." },
      {
        type: "blocks",
        title: "Choosing A Series",
        kind: "lifestyle",
        items: [
          { title: "ADX series", body: "For long stays away from services, larger crews and corrugated roads. Expect a heavier tow.", image: "river" },
          { title: "EXP series", body: "For couples and families who want a lighter tow and a wider choice of vehicles.", image: "forest" },
        ],
      },
    ],
    cta: { label: "Compare all models", href: "/models#compare", secondary: { label: "Start a build", href: "/configure" } },
  },
  "build-and-tow": {
    title: "Build & Tow",
    summary: "Configure a Bruder and check it against your tow vehicle.",
    lede: "Specify your Bruder and see, as you go, how each choice affects mass and how the build sits against your tow vehicle ratings.",
    image: "river",
    kind: "engineering",
    board: ["river", "interiorBright", "emboss"],
    sections: [
      {
        type: "steps",
        title: "How It Works",
        items: [
          { title: "Choose a model", body: "Start from any of the six models. You can change it later without losing compatible choices." },
          { title: "Specify options", body: "Every option shows its mass and indicative price. Rules that link options are explained where they apply." },
          { title: "Add your tow vehicle", body: "Select it by market, make, model, year and variant, or enter its ratings by hand. You can skip this and add it later." },
          { title: "Save and enquire", body: "Save at any time with a build code. Send the build, vehicle and your plans to an advisor in one step." },
        ],
      },
      { type: "terms", title: "The Limits We Check", intro: "Terms differ by region. The check uses the names used in your selected region." },
    ],
    cta: { label: "Configure your Bruder", href: "/configure" },
  },
  engineering: {
    title: "Engineering",
    summary: "The chassis, suspension and systems behind each model.",
    lede: "The engineering comes first. This section will carry the measured facts that prove it, each with its source and date.",
    image: "rockCrawl",
    kind: "engineering",
    board: ["rockCrawl", "interiorDark", "emboss"],
    sections: [
      {
        type: "blocks",
        title: "Engineering Proof",
        intro: "Each block will hold a specific, verifiable fact supplied by Bruder engineering.",
        kind: "engineering",
        items: [
          { title: "Chassis", body: "Construction, material and testing method. Specification to be supplied.", verify: true, image: "chassis" },
          { title: "Suspension", body: "Travel, configuration and load rating. Specification to be supplied.", verify: true, image: "dune" },
          { title: "Coupling", body: "Articulation and rated capacity. Specification to be supplied.", verify: true, image: "macroDetail" },
          { title: "Body and sealing", body: "Panel construction and dust sealing method. Specification to be supplied.", verify: true, image: "emboss" },
        ],
      },
      { type: "quote", text: "Placeholder for a statement from Bruder engineering on design and testing.", by: "Bruder engineering, to be supplied" },
    ],
    cta: { label: "See the range", href: "/models", secondary: { label: "Start a build", href: "/configure" } },
  },
  "the-world": {
    title: "The World",
    summary: "Journeys made with a Bruder, told by the people who made them.",
    lede: "Where owners have taken their Bruders, and what the trailer carried through.",
    image: "hero",
    kind: "lifestyle",
    board: ["hero", "lifestyle", "leather"],
    sections: [
      {
        type: "blocks",
        title: "Journeys",
        kind: "lifestyle",
        items: [
          { title: "Cape to Cape", body: "Expedition story. Route, year and vehicle to be confirmed.", verify: true, image: "redEarth" },
          { title: "Six continents", body: "Owner journeys across six continents. Source to be confirmed.", verify: true, image: "river" },
          { title: "Forest and alpine", body: "Story slot for a cold-climate journey.", image: "forest" },
        ],
      },
    ],
    cta: { label: "Read owner stories", href: "/pillars/discover" },
  },
  ownership: {
    title: "Ownership",
    summary: "Handover, warranty, service and support in your region.",
    lede: "What happens after you commission a Bruder: the handover, servicing and the people you can call.",
    image: "interior",
    kind: "lifestyle",
    board: ["forest", "interior", "leather"],
    sections: [
      {
        type: "steps",
        title: "After Commissioning",
        items: [
          { title: "Handover", body: "A walk-through of every system with a Bruder specialist. Format to be confirmed." },
          { title: "Warranty", body: "Terms to be supplied by Bruder for each region.", verify: true },
          { title: "Service", body: "Service intervals and the regional network. Details to be supplied.", verify: true },
          { title: "Parts and accessories", body: "Ordering route to be confirmed. Phase to be agreed." },
        ],
      },
    ],
    cta: { label: "Speak to an advisor", href: "/enquire?intent=advisor" },
  },
  discover: {
    title: "Discover",
    summary: "Guides, owner stories and news from Bruder.",
    lede: "Practical guides for remote travel, stories from owners and news from the workshop.",
    image: "dune",
    kind: "lifestyle",
    board: ["dune", "bedroom", "emboss"],
    sections: [
      {
        type: "blocks",
        title: "Latest",
        kind: "lifestyle",
        items: [
          { title: "Guide: understanding tow ratings", body: "What each limit means and where to find it for your vehicle. Article placeholder.", image: "redAerial" },
          { title: "Owner story", body: "Article placeholder for an owner journey.", image: "redEarth" },
          { title: "From the workshop", body: "Article placeholder for build and engineering news.", image: "emboss" },
        ],
      },
    ],
    cta: { label: "Explore the range", href: "/models" },
  },
};
