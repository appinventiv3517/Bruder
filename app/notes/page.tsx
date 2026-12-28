import type { Metadata } from "next";
import Link from "next/link";
import { CAPTURE, LADDER } from "@/lib/leads";
import { REGION_CONTENT } from "@/lib/regions";
import { REGIONS } from "@/lib/data";
import styles from "./notes.module.css";

export const metadata: Metadata = {
  title: "Project notes",
  description: "Open questions, flags, missing assets and benchmark findings for the Bruder RV prototype.",
};

const QUESTIONS = [
  {
    title: "Phasing",
    body: "The brief places Tow-Match in Phase 1, Spec Your Build in Phase 2 and deposits in Phase 3. This prototype now leads with the Phase 1 flagship: cinematic home and model pages, a standalone Tow-Match, the capture ladder and region content. The configurator stays as a Phase 2 preview. Please confirm this order.",
  },
  {
    title: "CRM",
    body: "The brief names EGM as the CRM in its integrations table and acceptance criteria, but lists HubSpot access as a dependency. Which is it? The enquiry payload in this prototype is CRM-neutral until this is decided.",
  },
  {
    title: "Accent colour",
    body: "The brand guide sets red (#FE0000). The brief asks for a single warm accent and monumental condensed typography, while the guide sets Tenor Sans and Jost. The prototype follows the guide: brand red as the only accent, Tenor Sans headings. Please confirm.",
  },
  {
    title: "Tow-Match scope",
    body: "Is the Phase 1 tool a model-level check, or should it already include option masses as shown here? The brief describes a full weight engine for Phase 3.",
  },
  {
    title: "Unfinished guide references",
    body: "The brand guide contains Lorem ipsum text, a Klaviyo template marked XXX and a See More HERE link. None of these is used as content. Final copy and templates are needed.",
  },
  { title: "Schedule", body: "The October 2026 Phase 1 launch target needs reconfirming." },
  {
    title: "Capture points and scoring",
    body: "The brief's Figure 4 lists seven capture points, but it is an image whose labels could not be read. The ladder below is our reading of the brief text. Please confirm the seven points, their tiers, the scoring weights and where each one routes.",
  },
  {
    title: "Luxury wording",
    body: "The brand guide positions Bruder as Rugged Luxury, while the brief says never to lead with the word luxury. The prototype follows the brief and does not use it in headings or body copy. Please confirm.",
  },
  {
    title: "Proof claims",
    body: "The home page states the Defence, six continents, 20,000 km record and million-strong community claims from the brief. The site shows them without a marker, so sources and approved wording are needed before launch. The same applies to the regional claims: testing on Australian tracks first, winter chain rules and the EXP-8 cold-weather specification, export compliance for the United States and Canada, and the desert specification for sand and heat.",
  },
  {
    title: "Porsche reference",
    body: "configurator.porsche.com/en-AU redirects to the 2027 Taycan. Please confirm that was the intended reference. It was used for interaction patterns only.",
  },
];

const FLAGS = [
  {
    title: "Logo colour",
    body: "The supplied logo files are CMYK. Their red renders at about #E02827, not the guide's #FE0000, and the light-background wordmark's black renders as #231F20, not #000000. The files are used as supplied; an RGB master from the brand owner is needed.",
  },
  {
    title: "Brand grey on dark",
    body: "#7A7A7A reaches 4.5:1 only on pure black. Small secondary text uses a lighter tint (#B3B3B0) to meet WCAG 2.2 AA. Brand grey is kept for lines and large text.",
  },
  {
    title: "Red buttons",
    body: "White text on #FE0000 is 4.0:1, below AA for normal text. Primary buttons are white on black; red is used for markers, rules and the active state.",
  },
  {
    title: "Status colours",
    body: "The tow states add a functional amber and a lighter red outside the brand palette. Each is always paired with an icon and a text label.",
  },
  {
    title: "Logo choice",
    body: "Following the guide, the header and footer use the main wordmark (dark-background version). The kangaroo symbol, the vertical social mark and the Destination Unknown Group lockup are not used on the site. The previous logo folder is ignored.",
  },
  {
    title: "Heading case",
    body: "The guide says headings are capitalised. The prototype writes headings in title case and displays them in capitals. Please confirm which is meant.",
  },
  {
    title: "Proof points",
    body: "The brief asks for Australian Defence Force use, six continents and the 20,000 km Cape to Cape world record to be stated as facts, and quotes 1,600W of solar and a 900Ah lithium system. The home page now says up to 2,000W and up to 1,200Ah, as asked in review. No sources were supplied, so they still need checking before launch. The configurator uses demo figures instead.",
  },
  {
    title: "Live site data",
    body: "Figures on bruderrv.com conflict between pages (for example EXP-4 tare is 950 kg on its page and 1,050 kg in the comparison table). No live-site figure is used here.",
  },
];

const MISSING = [
  "Model renders, ADX-18 photography and finish samples. Every photograph and film now comes from the Bruder asset library; ADX-18 shows an ADX series trailer marked Representative image.",
  "Option imagery for finishes, power and water, and exterior details, plus engineering photography. These render as labelled placeholders.",
  "Hero film (the Cape to Cape film is a dependency in the brief). The home hero uses the guide's beach sunset photograph with slow, breathing motion.",
  "Higher-resolution originals. The guide's photographs are compressed for the PDF, at most about 1,670 pixels wide.",
  "Specifications, masses, ratings and prices for all six models and every option.",
  "Option list, compatibility rules and availability by model and region.",
  "Tow vehicle database and its licence, by market.",
  "The tow check method and thresholds, supplied and approved by Bruder engineering.",
  "Addresses of the Bruder Instagram, Facebook and YouTube profiles, and the Terms & Conditions and Privacy Policy pages. The footer icons open each network's home page for now, and the two policies are text only.",
  "Warranty, service, privacy and on-road cost wording for each region.",
  "A recorded soundtrack, if wanted. The sound button plays an original ambient score generated in the browser, off until the visitor turns it on.",
];

const BENCH = {
  adopt: [
    "A persistent price and tow-status bar",
    "Save at any time with a build code",
    "Indicative price kept separate from on-road costs",
    "A running total with an image per option",
    "Purchase time frame captured at handoff",
  ],
  avoid: ["A tow check that ignores chosen options", "Sign-in walls before the answer", "Weight facts hidden in footnotes"],
};

export default function NotesPage() {
  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.head}>
        <p className="eyebrow">Prototype</p>
        <h1 className={styles.title}>Project Notes</h1>
        <p className="lede">Open questions for the client, design flags, missing assets and the benchmark patterns this prototype reflects.</p>
      </header>

      <section aria-labelledby="q-title" className={styles.section}>
        <h2 id="q-title">Open Questions</h2>
        <ol className={styles.list}>
          {QUESTIONS.map((q) => (
            <li key={q.title}>
              <h3>{q.title}</h3>
              <p>{q.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="l-title" className={styles.section}>
        <h2 id="l-title">Lead Capture Ladder</h2>
        <p>Seven capture points, ordered by intent. Every one uses the same short form and records the tier, track and route. Nothing is sent: the CRM is not built.</p>
        <table className={styles.table}>
          <caption className="visually-hidden">Capture points with tier, track and where they appear</caption>
          <thead>
            <tr>
              <th scope="col">Rung</th>
              <th scope="col">Capture point</th>
              <th scope="col">Tier</th>
              <th scope="col">Track</th>
            </tr>
          </thead>
          <tbody>
            {LADDER.map((id) => (
              <tr key={id}>
                <td>{CAPTURE[id].rung}</td>
                <th scope="row">{CAPTURE[id].label}</th>
                <td>{CAPTURE[id].tier}</td>
                <td>{CAPTURE[id].track}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="hint">A purchase within 12 months raises a lead one tier; more than two years lowers it one tier. Demo weights.</p>
      </section>

      <section aria-labelledby="r-title" className={styles.section}>
        <h2 id="r-title">Region Content</h2>
        <p>The region is detected from the time zone on the first visit and can be changed at any time. It reorders the range, changes the terms, units and tow vehicle list, and routes enquiries.</p>
        <table className={styles.table}>
          <caption className="visually-hidden">Lead models, emphasis and routing for each region</caption>
          <thead>
            <tr>
              <th scope="col">Region</th>
              <th scope="col">Lead models</th>
              <th scope="col">Next step</th>
              <th scope="col">Routed to</th>
            </tr>
          </thead>
          <tbody>
            {REGIONS.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.label}</th>
                <td>{REGION_CONTENT[r.id].lead.join(", ")}</td>
                <td>{REGION_CONTENT[r.id].cta.label}</td>
                <td>{REGION_CONTENT[r.id].route}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="f-title" className={styles.section}>
        <h2 id="f-title">Design Flags</h2>
        <ul className={styles.list}>
          {FLAGS.map((q) => (
            <li key={q.title}>
              <h3>{q.title}</h3>
              <p>{q.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="m-title" className={styles.section}>
        <h2 id="m-title">Missing Assets And Data</h2>
        <ul className={styles.bullets}>
          {MISSING.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
        <p className="hint">
          Every figure in the prototype is demo data, from <code>lib/data.ts</code>. Results stay provisional until Bruder
          engineering supplies and approves the data and method. Nothing here is a safety or legal certification.
        </p>
      </section>

      <section aria-labelledby="b-title" className={styles.section}>
        <h2 id="b-title">Benchmark Findings</h2>
        <p>
          Observed on live sites on 4 Dec 2026. None of the configurators reviewed (Porsche, Land Rover, EarthRoamer, Black Series,
          Airstream, Jayco, Lotus) links a configured trailer to the buyer&apos;s tow vehicle or shows option weights. Black Series
          has a separate Tow Match tool that compares a typed rating with model-level GVWR.
        </p>
        <div className={styles.two}>
          <div>
            <h3>Adopted</h3>
            <ul className={styles.bullets}>
              {BENCH.adopt.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Avoided</h3>
            <ul className={styles.bullets}>
              {BENCH.avoid.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="s-title" className={styles.section}>
        <h2 id="s-title">Not Built In This Prototype</h2>
        <p>
          CRM integration, payments and deposits, 3D or rendered visualisation, analytics, a server-issued build code and an
          engineering-approved tow calculation. The <Link href="/configure">configurator</Link> and{" "}
          <Link href="/enquire">enquiry</Link> demonstrate the interaction only.
        </p>
      </section>
    </div>
  );
}
