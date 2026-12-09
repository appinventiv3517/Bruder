import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MODELS, modelBySlug } from "@/lib/data";
import { STORIES } from "@/lib/stories";
import { MODEL_FILMS, imageFor } from "@/lib/assets";
import { HeroFilm } from "@/components/HeroFilm";
import { ScrollStory } from "@/components/ScrollStory";
import { MoodBlock } from "@/components/MoodBlock";
import { TowQuick } from "@/components/TowQuick";
import { CaptureButton } from "@/components/Capture";
import { Media } from "@/components/Media";
import { ClearHero } from "@/components/ClearHero";
import { SpecTable } from "./SpecTable";
import { KeyFigures } from "./KeyFigures";
import styles from "./detail.module.css";

export function ModelView({ slug }: { slug: string }) {
  const m = modelBySlug(slug);
  if (!m) notFound();
  const s = STORIES[m.id];
  const hero = imageFor(m.id);
  const film = MODEL_FILMS[m.id];
  const others = MODELS.filter((o) => o.id !== m.id);

  return (
    <>
      <ClearHero
        file={film?.file ?? hero.file}
        // The photograph breathes: a slow zoom with a small drift to the left.
        options={{ motion: { states: [{ s: 1.02 }, { s: 1.1, x: -0.015 }] } }}
        className={styles.cine}
        aria-labelledby="model-title"
        data-fx="off"
        data-scrub=""
      >
        {film ? (
          <HeroFilm film={film} control rate={0.8} className={styles.cineImg} frameClassName={`${styles.cineFrame} hero-photo`} />
        ) : (
          hero.src && (
            <div className={`${styles.cineFrame} hero-photo`} data-hero-frame="">
              <Image src={hero.src} alt={hero.alt} fill priority sizes="100vw" className={styles.cineImg} data-subject={hero.file} />
            </div>
          )
        )}
        <div className={styles.cineShade} aria-hidden="true" />
        <div className={`container ${styles.cineText}`}>
          <nav aria-label="Breadcrumb" className={`${styles.crumbs} hero-rise hero-at-crumbs`}>
            <ol>
              <li>
                <Link href="/models">The Machines</Link>
              </li>
              <li aria-current="page">{m.id}</li>
            </ol>
          </nav>
          <p className="eyebrow hero-rise">{m.family} series</p>
          <h1 id="model-title" className={styles.giant}>
            <span className="hero-mask">
              <span>{m.id}</span>
            </span>
          </h1>
          <p className={`${styles.cineLine} hero-rise hero-at-lede`}>{m.line}</p>
          <div className={`${styles.ctas} hero-rise hero-at-actions`}>
            <Link href={`/configure?model=${m.id}`} className="btn">
              Spec your build
            </Link>
            <Link href={`/tow-match?model=${m.id}`} className="btn btn-ghost">
              Check your tow
            </Link>
          </div>
        </div>
        <p className={styles.cineNote}>
          {hero.note ? `Representative image. ${m.id} photography and film to be supplied.` : `${m.id} ${film ? "on film" : "photographed"}. Bruder asset library.`}
        </p>
        <span className={styles.cue} aria-hidden="true" />
      </ClearHero>

      <ScrollStory
        label={`The ${m.id} story`}
        note="Bruder asset library photography. Not always the selected model."
        chapters={[
          { image: s.hero, camera: { zoom: 1.05, x: 50, y: 50 }, eyebrow: "Who it is for", title: s.who.title, body: <p>{s.who.body}</p> },
          { image: s.where.image, camera: { zoom: 1.25, x: 60, y: 60 }, eyebrow: "Where it goes", title: s.where.title, body: <p>{s.where.body}</p> },
          { image: s.live.image, camera: { zoom: 1.12, x: 40, y: 50 }, eyebrow: "How you live in it", title: s.live.title, body: <p>{s.live.body}</p> },
          {
            image: "studio",
            camera: { zoom: 1.7, x: 62, y: 74 },
            eyebrow: "What sits underneath",
            title: "Engineering First",
            body: <p>Independent suspension, a chassis built for corrugations and systems sized for time away. Measured figures for the {m.id} will appear here with their source.</p>,
            verify: true,
          },
        ]}
      />

      <KeyFigures id={m.id} />

      <MoodBlock id="finish-title" wide={s.board.wide} life={s.board.life} macro={s.board.macro} eyebrow="The finish" title="Built By Hand, Finished In Detail" caption="Landscape, lifestyle and macro layers. Bruder asset library.">
        <p>Upholstery, cabinetry and finish are chosen by you and fitted by hand. Every weld, seam and stitch is inspected before handover.</p>
        <p>
          <Link href={`/configure?model=${m.id}`} className="btn btn-text">
            Choose your materials
          </Link>
        </p>
      </MoodBlock>

      <section className={`section ${styles.towSec}`} aria-labelledby="tow-title">
        <div className="container">
          <div className={styles.secHead}>
            <p className="eyebrow">Tow-Match</p>
            <h2 id="tow-title">Will Your Vehicle Tow The {m.id}?</h2>
            <p className="lede">Choose how you will travel and select your vehicle. The answer accounts for the options each pack adds.</p>
          </div>
          <TowQuick model={m.id} />
        </div>
      </section>

      <section className={`section ${styles.proof}`} aria-labelledby="proof-title">
        <div className="container">
          <p className="eyebrow">Engineering proof</p>
          <h2 id="proof-title" className={styles.proofTitle}>
            The Facts Behind It
          </h2>
          <ul className={styles.proofGrid}>
            {[
              { t: "Chassis", b: "Construction, material and test method for this model.", i: "chassis" },
              { t: "Suspension", b: "Travel, configuration and load rating.", i: "dune" },
              { t: "Power and water", b: "Battery, solar and tank capacities, standard and optional.", i: "interiorDark" },
            ].map((p) => (
              <li key={p.t}>
                <Media slot={p.i} kind="engineering" ratio="4 / 3" compact sizes="(max-width: 760px) 100vw, 33vw" />
                <h3>{p.t}</h3>
                <p>{p.b}</p>
                <span className="tag tag-verify">To be supplied by Bruder engineering</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="spec-title">
        <div className="container">
          <h2 id="spec-title" className={styles.specTitle}>
            Specifications
          </h2>
          <SpecTable id={m.id} />
        </div>
      </section>

      <section className={styles.ladder} aria-labelledby="next-title">
        <div className="container">
          <h2 id="next-title" className={styles.ladderTitle}>
            Your Next Step With The {m.id}
          </h2>
          <ol className={styles.ladderGrid}>
            <li>
              <p className={styles.ladderStep}>Explore</p>
              <h3>The {m.id} Guide</h3>
              <p>Layout, specification and options, as a PDF to keep.</p>
              <CaptureButton id="guide" model={m.id} label="Download the guide" />
            </li>
            <li>
              <p className={styles.ladderStep}>See it</p>
              <h3>Book A Tour</h3>
              <p>In person, or by video with a Bruder specialist.</p>
              <CaptureButton id="tour" model={m.id} label="Book a tour" />
            </li>
            <li>
              <p className={styles.ladderStep}>Commit</p>
              <h3>Spec Your Build</h3>
              <p>Choose every option, see its mass and price, and save a build code.</p>
              <Link href={`/configure?model=${m.id}`} className="btn">
                Spec your {m.id}
              </Link>
            </li>
          </ol>
        </div>
      </section>

      <nav className={`container ${styles.others}`} aria-label="Other models">
        <h2 className={styles.othersTitle}>Other Machines</h2>
        <ul>
          {others.map((o) => (
            <li key={o.id}>
              <Link href={`/models/${o.slug}`}>{o.id}</Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.stickyCta} data-fx="off" data-covers-bottom="">
        <span className={styles.stickyName}>{m.id}</span>
        <Link href={`/tow-match?model=${m.id}`} className="btn btn-ghost">
          Tow-Match
        </Link>
        <Link href={`/configure?model=${m.id}`} className="btn">
          Spec your build
        </Link>
      </div>
    </>
  );
}
