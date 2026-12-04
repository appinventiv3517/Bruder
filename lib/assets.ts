/**
 * Asset manifest.
 *
 * The logo files and approved photography were not available in this
 * repository when the prototype was built. Every slot below is null, so the UI
 * renders a clearly labelled placeholder. Run `npm run import-assets` (see
 * scripts/import-brand-assets.sh) with the brand guidelines PDF and lOGO.zip,
 * choose the extracted files, then set the paths here.
 */

export interface ImageSlot {
  src: string | null;
  /** What the approved image should show. Used as placeholder text and alt text. */
  alt: string;
  /** Where the image is expected to come from. */
  source: string;
  /** Tonal treatment for the placeholder. */
  tone: "dusk" | "earth" | "river" | "forest" | "interior" | "macro" | "leather";
}

export const LOGO = {
  /** White wordmark (BruderRV_Logo_DarkBackground.ai, backdrop rectangle removed). */
  onDark: null as string | null,
  /** Black wordmark with red U (BruderRV_NewLogo_Light Background.ai). */
  onLight: null as string | null,
};

export const IMAGES: Record<string, ImageSlot> = {
  hero: { src: null, alt: "Bruder trailer and tow vehicle on a beach at sunset", source: "Brand guide, Hero slide", tone: "dusk" },
  redEarth: { src: null, alt: "Bruder trailer at sunset on red earth", source: "Brand guide photography", tone: "earth" },
  river: { src: null, alt: "Tow vehicle crossing a river with a Bruder trailer", source: "Brand guide photography", tone: "river" },
  forest: { src: null, alt: "Bruder trailer parked in a pine forest", source: "Brand guide photography", tone: "forest" },
  interior: { src: null, alt: "Interior bench seat", source: "Brand guide photography", tone: "interior" },
  emboss: { src: null, alt: "Macro of the embossed BRUDER name", source: "Brand guide photography", tone: "macro" },
  leather: { src: null, alt: "Macro of leather upholstery", source: "Brand guide photography", tone: "leather" },
  // Slots with no approved source yet
  finish: { src: null, alt: "Exterior finish sample", source: "Not supplied: option imagery", tone: "macro" },
  chassis: { src: null, alt: "Chassis and suspension detail", source: "Not supplied: engineering photography", tone: "macro" },
  power: { src: null, alt: "Power and water system detail", source: "Not supplied: option imagery", tone: "macro" },
  macroDetail: { src: null, alt: "Exterior engineering detail", source: "Not supplied: option imagery", tone: "macro" },
  lifestyle: { src: null, alt: "Camp scene with external kitchen", source: "Not supplied: lifestyle photography", tone: "earth" },
  modelRender: { src: null, alt: "Model render", source: "Not supplied: model renders", tone: "dusk" },
};

export const imageFor = (key: string) => IMAGES[key] ?? IMAGES.modelRender;
