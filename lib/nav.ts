export const PILLARS = [
  { slug: "the-machines", label: "The Machines" },
  { slug: "build-and-tow", label: "Build & Tow" },
  { slug: "engineering", label: "Engineering" },
  { slug: "the-world", label: "The World" },
  { slug: "ownership", label: "Ownership" },
  { slug: "discover", label: "Discover" },
] as const;

export type PillarSlug = (typeof PILLARS)[number]["slug"];
