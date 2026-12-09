import Link from "next/link";
import { Hero } from "@/components/Hero";
import { ScrollStory } from "@/components/ScrollStory";
import { MoodBlock } from "@/components/MoodBlock";
import { RangeRail } from "@/components/RangeRail";
import { TowQuick } from "@/components/TowQuick";
import { RegionFeature } from "@/components/RegionFeature";
import { CaptureButton, CaptureForm } from "@/components/Capture";
import { Media } from "@/components/Media";
import { Marquee } from "@/components/Marquee";
import { Statement } from "@/components/Statement";
import { FindYourBruder } from "@/components/FindYourBruder";
import type { CSSProperties } from "react";
import styles from "./home.module.css";


export default function Home() {
  return (
    <>
      <Hero />

      <section className={styles.statement} aria-label="Proof">
        <div className="container">
          <Statement />
          <p className={styles.statementNote}>
            <span className="tag tag-verify">Claims to verify</span> Each statement needs a source before launch: Defence scope and dates, and the continents covered.
          </p>
        </div>
      </section>

      <ScrollStory
        label="The machine"
        note="EXP-10 from the Bruder asset library. Figures from the brief, to verify."
        chapters={[
          {
            image: "studio",
            camera: { zoom: 1.02, x: 50, y: 50 },
            eyebrow: "The machine",
            title: "Engineering Comes First",
            body: <p>A Bruder starts with the chassis and suspension, then the systems that let you stay away longer. The finish follows. Nothing is added for show.</p>,
          },
          {
            image: "studio",
            camera: { zoom: 1.75, x: 63, y: 76 },
            eyebrow: "Suspension",
            title: "Proven In Service",
            body: <p>Independent suspension built for corrugations, rock steps and loaded travel over thousands of kilometres. The same approach is trusted in Defence use.</p>,
            verify: true,
          },
          {
            image: "studio",
            camera: { zoom: 1.6, x: 58, y: 18 },
            eyebrow: "Power",
            title: "Stay Out Longer",
            body: <p>A lithium system and roof solar sized for weeks away from mains power, with the air conditioner and induction cooking running off-grid.</p>,
            figures: [
              { value: 900, unit: "Ah", label: "Lithium storage" },
              { value: 1600, unit: "W", label: "Solar" },
            ],
            verify: true,
          },
          {
            image: "interior",
            camera: { zoom: 1.12, x: 50, y: 55 },
            eyebrow: "Inside",
            title: "Panoramic Living",
            body: <p>Large windows, a full kitchen and a bed with a view. Built by hand, in materials you choose.</p>,
          },
          {
            image: "rockCrawl",
            camera: { zoom: 1.15, x: 50, y: 40 },
            eyebrow: "Proven",
            title: "Where Roads Stop",
            body: (
              <p>
                Tested on the tracks that break lesser trailers.{" "}
                <Link href="/pillars/engineering" className="btn btn-text">
                  See the engineering
                </Link>
              </p>
            ),
          },
        ]}
      />

      <section id="range" className={styles.range} aria-labelledby="range-title">
        <RangeRail
          head={
            <div className={styles.rangeHead}>
              <div>
                <p className="eyebrow">The Machines</p>
                <h2 id="range-title" className={styles.big}>
                  Six Machines, Two Series
                </h2>
              </div>
              <div className={styles.rangeSide}>
                <p>ADX for sustained remote travel. EXP for a lighter tow and a wider choice of vehicles. Models leading in your region come first.</p>
                <Link href="/models#compare" className="btn btn-ghost">
                  Compare the range
                </Link>
              </div>
            </div>
          }
        />
      </section>

      <section id="find" className={styles.finder} aria-labelledby="finder-title">
        <div className="container">
          <div className={styles.finderHead}>
            <div>
              <p className="eyebrow">Find Your Bruder</p>
              <h2 id="finder-title" className={styles.finderTitle}>
                Not Sure
                <br />
                Which One?
              </h2>
            </div>
            <p className={`lede ${styles.finderLede}`}>Six machines, built for different kinds of travel. Answer five short questions and watch the range narrow to the one that suits how you go.</p>
          </div>
          <FindYourBruder />
        </div>
      </section>

      <section className={styles.tow} aria-labelledby="tow-title" data-scrub>
        <Media slot="dust" kind="engineering" ratio="auto" className={styles.towBg} sizes="100vw" />
        <div className={`container ${styles.towInner}`}>
          <div className={styles.towHead}>
            <p className="eyebrow">Tow-Match</p>
            <h2 id="tow-title" className={styles.big}>
              Can Your Vehicle Tow It?
            </h2>
            <p className="lede">The question every buyer asks first. Choose a Bruder, how you will travel and your vehicle. Tow-Match adds the mass of every option and answers instantly.</p>
          </div>
          <TowQuick />
        </div>
      </section>

      <section className={styles.spec} aria-labelledby="spec-title">
        <div className={`container ${styles.specInner}`}>
          <div className={styles.specText}>
            <p className="eyebrow">Spec Your Build</p>
            <h2 id="spec-title" className={styles.big}>
              Configure Every Detail
            </h2>
            <p className="lede">Choose a model and your tow vehicle, then the finish, running gear, power, interior and appliances. Every option shows its mass and price, the rules that link options are explained as you go, and the tow check updates with each choice.</p>
            <ol className={styles.specSteps}>
              {["Model and tow vehicle", "Exterior", "Chassis and suspension", "Power and water", "Interior", "Appliances and comfort", "Summary and build code"].map((s, i) => (
                <li key={s}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {s}
                </li>
              ))}
            </ol>
            <div className={styles.row}>
              <Link href="/configure" className="btn">
                Start your build
              </Link>
              <Link href="/configure?model=ADX-18" className="btn btn-ghost">
                Spec the ADX-18
              </Link>
            </div>
          </div>
          <Link href="/configure" className={styles.specVisual} aria-label="Open the configurator" data-scrub>
            <Media slot="studio" kind="engineering" ratio="3 / 2" sizes="(max-width: 860px) 100vw, 55vw" />
            {[
              ["Roof", 60, 21],
              ["Side lockers", 66, 44],
              ["Rear", 27, 49],
              ["Running gear", 64, 70],
            ].map(([l, x, y], k) => (
              <span key={l as string} className={styles.dot} style={{ left: `${x}%`, top: `${y}%`, "--k": k } as CSSProperties} aria-hidden="true">
                <i />
                <b>{l}</b>
              </span>
            ))}
          </Link>
        </div>
      </section>

      <MoodBlock id="world-title" wide="hero" film="forest" life="lifestyle" macro="leather" eyebrow="The World" title="Cape To Cape" caption="Bruder asset library. Film from the EXP-8 Stealth banner.">
        <p>A 20,000 km world-record expedition from one cape to another, made into a feature film. Follow the route, the people and the machine as it happens.</p>
        <span className="tag tag-verify">Route, record and dates to verify</span>
        <div className={styles.inlineCapture}>
          <CaptureForm id="journey" inline />
        </div>
      </MoodBlock>

      <RegionFeature />

      <MoodBlock id="own-title" flip wide="grassDusk" film="interior" life="bedroom" macro="emboss" eyebrow="Ownership" title="Owned For The Long Term" caption="Bruder asset library. Interior film from the ADX-21 footage.">
        <p>A walk-through of every system at handover, servicing in your region and a pre-owned programme that shows what a Bruder is still worth years later.</p>
        <div className={styles.row}>
          <CaptureButton id="tour" className="btn" label="Book a tour" />
          <Link href="/pillars/ownership" className="btn btn-text">
            Ownership and care
          </Link>
        </div>
      </MoodBlock>

      <section className={styles.community} aria-labelledby="community-title">
        <div className={`container ${styles.communityInner}`}>
          <div>
            <p className="eyebrow">The community</p>
            <h2 id="community-title" className={styles.big}>
              Belong Before You Buy
            </h2>
            <p className="lede">
              More than a million people follow where Bruders go. Join them for owner journeys, new builds and invitations to events. <span className="tag tag-verify">Audience figure to verify</span>
            </p>
          </div>
          <CaptureForm id="community" inline />
        </div>
      </section>

      <Marquee lines={["Built for the places roads stop", "Engineered in Australia"]} />

      <section className={styles.final} aria-labelledby="final-title" data-scrub>
        <div className={`container ${styles.finalInner}`}>
          <h2 id="final-title" className={styles.big}>
            Ready To Commission Yours?
          </h2>
          <p className="lede">Every Bruder is built to order, in sequence. Specify yours, or tell an advisor what you need and where you plan to go.</p>
          <div className={styles.row}>
            <Link href="/configure" className="btn">
              Spec your build
            </Link>
            <CaptureButton id="advisor" label="Speak to an advisor" />
            <CaptureButton id="bespoke" className="btn btn-text" label="Bespoke enquiry" />
          </div>
        </div>
      </section>
    </>
  );
}
