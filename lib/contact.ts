/**
 * Contact details for the footer. Offices and phone numbers are as shown in
 * the footer of the previous website.
 */
export interface Office {
  name?: string;
  address?: string;
  phones?: Array<{ label: string; tel: string }>;
}

export const OFFICES: Array<{ country: string; offices: Office[] }> = [
  {
    country: "Australia",
    offices: [
      {
        phones: [
          { label: "1300 138 787 (local)", tel: "1300138787" },
          { label: "+61 370 346 686 (international)", tel: "+61370346686" },
        ],
      },
      { name: "Victoria", address: "526 Edgars Road, Epping VIC 3076, Australia" },
      { name: "Brisbane", address: "372 Progress Road, Wacol QLD 4076, Australia" },
    ],
  },
  {
    country: "United States",
    offices: [{ name: "Dallas office", address: "3300 Royalty Row, Irving, TX 75062, United States", phones: [{ label: "+1 (972) 944 9700", tel: "+19729449700" }] }],
  },
  {
    country: "Europe",
    offices: [{ name: "Camp Impuls", address: "Fiduciastrasse 8, 76227 Karlsruhe, Germany", phones: [{ label: "+49 721 9613373", tel: "+497219613373" }] }],
  },
];

/** As linked from bruderrv.com. */
export const SOCIAL = {
  instagram: "https://www.instagram.com/bruder_expedition/",
  facebook: "https://www.facebook.com/Bruderrv/",
  youtube: "https://www.youtube.com/c/BruderExpedition",
};

export const POLICIES = {
  terms: "https://bruderrv.com/terms-of-use/",
  privacy: "https://bruderrv.com/privacy-policy/",
};
