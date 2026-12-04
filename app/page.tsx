import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Moodboard } from "@/components/Moodboard";
import { ModelCard } from "@/components/ModelCard";
import { Media } from "@/components/Media";
import { StateIcon } from "@/components/Icons";
import { MODELS } from "@/lib/data";
import { PILLARS } from "@/lib/nav";
import { PILLAR_CONTENT } from "@/lib/pillars";
import styles from "./home.module.css";

const PROOF = [
  { fact: "Australian Defence Force", detail: "Bruder trailers in Defence use. Scope, model and dates to be confirmed." },
  { fact: "Six continents", detail: "Owners travelling on six continents. Source and wording to be confirmed." },
  { fact: "Cape to Cape", detail: "Cape to Cape expedition. Route, year and vehicle to be confirmed." },
];

export default function Home() {
  return (
    <>
      <Hero />

      <section className="section" aria-labelledby="intro-title">
        <div className={`container ${styles.intro}`}>
          <div className={styles.introText}>
            <p className="eyebrow">The Bruder approach</p>
            <h2 id="intro-title">Engineered First, Then Finished By Hand</h2>
            <p className="lede">
              Each Bruder starts with the chassis and suspension, then the systems that let you stay out longer. The finish
              follows. We show the figures behind every decision, so you can judge the engineering for yourself.
            </p>
            <Link href="/pillars/engineering" className="btn btn-text">
              How a Bruder is engineered
            </Link>
          </div>
          <Moodboard wide="redEarth" life="interior" macro="emboss" caption="Landscape, interior, detail. Approved brand photography to be placed." />
        </div>
      </section>

      <section className={`section ${styles.range}`} aria-labelledby="range-title">
        <div className="container">
          <div className={styles.head}>
            <div>
              <p className="eyebrow">The Machines</p>
              <h2 id="range-title">Six Models, Two Series</h2>
            </div>
            <p className={styles.headText}>
              ADX models are built for sustained remote travel. EXP models balance capability with a lighter tow. Compare them
              side by side, or start a build.
            </p>
          </div>
          <ul className={styles.cards}>
            {MODELS.map((m) => (
              <li key={m.id}>
                <ModelCard model={m} />
              </li>
            ))}
          </ul>
          <div className={styles.rangeCtas}>
            <Link href="/models#compare" className="btn btn-ghost">
              Compare models
            </Link>
            <Link href="/configure" className="btn">
              Start a build
            </Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="tow-title">
        <div className={`container ${styles.tow}`}>
          <div>
            <p className="eyebrow">Build & Tow</p>
            <h2 id="tow-title">Your Build, Checked Against Your Vehicle</h2>
            <p className="lede">
              Add your tow vehicle as you configure. Every option shows its mass, and the check updates with each choice, so
              you see the effect of a second water tank or a larger battery before you enquire.
            </p>
            <ul className={styles.points}>
              <li>Option masses shown on every choice, not in footnotes</li>
              <li>Limits listed with the rating, your build figure and the margin</li>
              <li>No sign-in needed to see the result</li>
            </ul>
            <Link href="/configure" className="btn">
              Configure and check
            </Link>
          </div>
          <figure className={styles.towDemo} aria-label="Example tow check result, demo data">
            <div className={styles.towHead}>
              <StateIcon state="check" />
              <span>Check required</span>
              <span className="tag tag-demo">Demo data</span>
            </div>
            <dl className={styles.towRows}>
              <div>
                <dt>Braked towing capacity</dt>
                <dd>
                  <span>Limit 3,000 kg</span>
                  <span>Build 2,780 kg</span>
                  <span>Margin 220 kg</span>
                </dd>
              </div>
              <div>
                <dt>Tow ball mass</dt>
                <dd>
                  <span>Limit 300 kg</span>
                  <span>Build 278 kg</span>
                  <span>Margin 22 kg</span>
                </dd>
              </div>
            </dl>
            <figcaption className="source">Illustration only. Demo dataset, 4 Dec 2026.</figcaption>
          </figure>
        </div>
      </section>

      <section className={`section ${styles.proofSection}`} aria-labelledby="proof-title">
        <div className="container">
          <p className="eyebrow">Proven In Use</p>
          <h2 id="proof-title" className={styles.proofTitle}>
            Where Bruders Have Been
          </h2>
          <ul className={styles.proof}>
            {PROOF.map((p) => (
              <li key={p.fact}>
                <p className={styles.proofFact}>{p.fact}</p>
                <p className={styles.proofDetail}>{p.detail}</p>
                <span className="tag tag-verify">Copy to verify</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="pillars-title">
        <div className="container">
          <p className="eyebrow">Explore</p>
          <h2 id="pillars-title" className={styles.pillarsTitle}>
            More From Bruder
          </h2>
          <ul className={styles.pillars}>
            {PILLARS.map((p) => (
              <li key={p.slug} className={styles.pillar}>
                <Media slot={PILLAR_CONTENT[p.slug].image} kind={PILLAR_CONTENT[p.slug].kind} ratio="4 / 3" compact sizes="(max-width: 760px) 100vw, 33vw" />
                <h3>
                  <Link href={`/pillars/${p.slug}`} className={styles.pillarLink}>
                    {p.label}
                  </Link>
                </h3>
                <p>{PILLAR_CONTENT[p.slug].summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.advisor} aria-labelledby="advisor-title">
        <div className={`container ${styles.advisorInner}`}>
          <h2 id="advisor-title">Speak To A Bruder Advisor</h2>
          <p className="lede">Tell us where you plan to travel and what you tow with. An advisor will reply with a considered answer.</p>
          <div className={styles.rangeCtas}>
            <Link href="/enquire?intent=advisor" className="btn">
              Arrange a conversation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
