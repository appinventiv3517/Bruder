import type { Metadata } from "next";
import Link from "next/link";
import styles from "./notes.module.css";

export const metadata: Metadata = {
  title: "Project notes",
  description: "Open questions, flags, missing assets and benchmark findings for the Bruder RV prototype.",
};

const QUESTIONS = [
  {
    title: "Phasing",
    body: "The brief places Tow-Match in Phase 1, Spec Your Build in Phase 2 and deposits in Phase 3. The client now treats the configurator as the immediate design priority. Does configurator-first change what launches in Phase 1?",
  },
  { title: "CRM", body: "EGM or HubSpot. The enquiry payload in this prototype is CRM-neutral until this is decided." },
  {
    title: "Accent colour",
    body: "The brand guide sets red (#FE0000). The brief asks for a single warm accent. The prototype uses the brand red as its only accent. Please confirm.",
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
    title: "Porsche reference",
    body: "configurator.porsche.com/en-AU redirects to the 2027 Taycan. Please confirm that was the intended reference. It was used for interaction patterns only.",
  },
];

const FLAGS = [
  {
    title: "Logo colour",
    body: "The supplied logo files are CMYK. Their red renders at about #E02A27, not the guide's #FE0000. The files must not be recoloured by the web team, so an RGB master from the brand owner is needed.",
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
    title: "Heading case",
    body: "The guide says headings are capitalised. The prototype writes headings in title case and displays them in capitals. Please confirm which is meant.",
  },
  {
    title: "Proof points",
    body: "Australian Defence Force use, six continents and Cape to Cape appear in the brief without sources. They are marked Copy to verify wherever they appear.",
  },
  {
    title: "Live site data",
    body: "Figures on bruderrv.com conflict between pages (for example EXP-4 tare is 950 kg on its page and 1,050 kg in the comparison table). No live-site figure is used here.",
  },
];

const MISSING = [
  "Logo files (lOGO.zip) and the two brief and brand guide PDFs were not available in the build environment. The header shows a labelled logo placeholder.",
  "Approved photography. Slots are mapped to the brand guide images (beach sunset hero, red earth, river crossing, pine forest, interior bench, BRUDER emboss, leather) and render as labelled placeholders until imported.",
  "Model renders, studio photography and option imagery for every model.",
  "Specifications, masses, ratings and prices for all six models and every option.",
  "Option list, compatibility rules and availability by model and region.",
  "Tow vehicle database and its licence, by market.",
  "The tow check method and thresholds, supplied and approved by Bruder engineering.",
  "Warranty, service, privacy and on-road cost wording for each region.",
  "Ambient sound file (the toggle is a placeholder).",
];

const BENCH = {
  adopt: [
    "A persistent price and tow-status bar",
    "Save at any time with a build code",
    "Indicative price kept separate from on-road costs",
    "A source and date beside each figure",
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
