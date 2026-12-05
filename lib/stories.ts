import type { ModelId } from "./data";

/**
 * Draft story copy for each model page. Written to the brand voice (Queen's
 * English, no contractions, no exclamation marks, no em dashes, no leading
 * "luxury"). Every line needs Bruder review; facts are marked to verify.
 * Images are brand guide photography chosen for colour story, not model shots.
 */
export interface ModelStory {
  /** Representative hero image slot. */
  hero: string;
  who: { title: string; body: string };
  where: { title: string; body: string; image: string };
  live: { title: string; body: string; image: string };
  /** Mini-moodboard layers that share the hero colour story. */
  board: { wide: string; life: string; macro: string };
}

export const STORIES: Record<ModelId, ModelStory> = {
  "ADX-21": {
    hero: "grassDusk",
    who: { title: "For The Long Stay", body: "The ADX-21 is planned for families and crews who measure trips in months. Separate sleeping, wet and kitchen zones mean four people can live in it without living on top of each other." },
    where: { title: "Far From Services", body: "Corrugations, river crossings and weeks between towns. The ADX chassis and the largest tanks in the range are sized for the distance, not the weekend.", image: "redEarth" },
    live: { title: "Room To Live", body: "Full-length living space, a proper kitchen and a separate bedroom. The space you would expect at home, carried to places homes are not.", image: "interior" },
    board: { wide: "redAerial", life: "interior", macro: "leather" },
  },
  "ADX-18": {
    hero: "studio",
    who: { title: "ADX, Shorter", body: "The ADX-18 keeps the ADX chassis and services in a more compact plan, for three people who want the capability without the length. Pre-order is now open." },
    where: { title: "Narrow Tracks, Tight Camps", body: "A shorter body places more easily between trees, on switchbacks and in the camps you find at the end of a long day.", image: "forest" },
    live: { title: "Everything In Its Place", body: "A layout drawn for three, with every locker and drawer placed for how you use it on the road.", image: "interiorDark" },
    board: { wide: "forest", life: "interiorDark", macro: "emboss" },
  },
  "EXP-10": {
    hero: "dune",
    who: { title: "For The Family", body: "Bunks for the children, a bed for you and storage for everyone. The EXP-10 is the most spacious EXP, drawn for long touring with a family on board." },
    where: { title: "Mixed Touring", body: "Sealed highway one week, desert tracks the next. The EXP-10 is built for the whole route, not one part of it.", image: "dune" },
    live: { title: "Space That Works", body: "A layout that converts through the day: breakfast, school work, dinner and sleep, all in one well-planned room.", image: "interiorBright" },
    board: { wide: "dune", life: "interiorBright", macro: "emboss" },
  },
  "EXP-8": {
    hero: "dust",
    who: { title: "For Two, With Room To Work", body: "An island bed, a full kitchen and a dinette that converts to a desk. The EXP-8 is the choice for couples who travel for long stretches and work from the road." },
    where: { title: "Across Borders", body: "A body sized for European roads and campsites, with the capability to leave them when the map runs out.", image: "forest" },
    live: { title: "A Room With A View", body: "Large windows frame wherever you stop. Inside, the island bed and kitchen give two people space to move.", image: "bedroom" },
    board: { wide: "grassDusk", life: "bedroom", macro: "leather" },
  },
  "EXP-7": {
    hero: "forest",
    who: { title: "Light And Far", body: "The EXP-7 is compact enough for tight tracks and complete enough for weeks away. A short body with a full wet area, for couples who travel light and far." },
    where: { title: "Tight Tracks", body: "Forest trails, alpine passes and the narrow track to the camp nobody else reaches. The short body follows the vehicle where larger trailers cannot.", image: "forest" },
    live: { title: "Nothing Missing", body: "A full wet area, a kitchen and a bed with a view, in a body that still tows behind a wider range of vehicles.", image: "interiorDark" },
    board: { wide: "forest", life: "interiorDark", macro: "emboss" },
  },
  "EXP-4": {
    hero: "redEarth",
    who: { title: "The Lightest Bruder", body: "A camper for two, with an external kitchen and the lightest tow in the range. The EXP-4 goes where heavier trailers are a liability." },
    where: { title: "The Hardest Tracks", body: "Rock steps, washouts and steep climbs. Low mass and a short body keep the EXP-4 behind you on technical ground.", image: "rockCrawl" },
    live: { title: "Life Outside", body: "The kitchen opens to the landscape. Cook, eat and sit outside, with a dry bed to return to.", image: "kitchen" },
    board: { wide: "redEarth", life: "kitchen", macro: "leather" },
  },
};
