import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MODELS, modelBySlug } from "@/lib/data";
import { Media } from "@/components/Media";
import { Moodboard } from "@/components/Moodboard";
import { SpecTable } from "./SpecTable";
import styles from "./detail.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return MODELS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const m = modelBySlug(slug);
  return m ? { title: m.id, description: `${m.id}. ${m.line} Story, engineering and specifications.` } : {};
}

const PROOF = [
  { title: "Chassis", body: "Construction and test method for this model. To be supplied by Bruder engineering.", image: "chassis" },
  { title: "Suspension", body: "Travel and load rating for this model. To be supplied.", image: "chassis" },
  { title: "Power and water", body: "Standard capacities and options. To be supplied.", image: "power" },
];

export default async function ModelPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = modelBySlug(slug);
  if (!m) notFound();
  const others = MODELS.filter((o) => o.id !== m.id);

  return (
    <>
      <nav aria-label="Breadcrumb" className={`container ${styles.crumbs}`}>
        <ol>
          <li>
            <Link href="/models">Models</Link>
          </li>
          <li aria-current="page">{m.id}</li>
        </ol>
      </nav>

      <section className={styles.hero} aria-labelledby="model-title">
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroText}>
            <p className="eyebrow">{m.family} series</p>
            <h1 id="model-title" className={styles.name}>
              {m.id}
            </h1>
            <p className="lede">{m.line}</p>
            <p className={styles.summary}>{m.summary}</p>
            <div className={styles.ctas}>
              <Link href={`/configure?model=${m.id}`} className="btn">
                Configure {m.id}
              </Link>
              <Link href={`/enquire?model=${m.id}`} className="btn btn-ghost">
                Enquire
              </Link>
            </div>
          </div>
          <Media slot="modelRender" kind="engineering" ratio="16 / 10" priority label={`${m.id} hero image or render`} sizes="(max-width: 1000px) 100vw, 60vw" />
        </div>
      </section>

      <section className="section" aria-labelledby="story-title">
        <div className={`container ${styles.story}`}>
          <div className={styles.storyText}>
            <p className="eyebrow">Story</p>
            <h2 id="story-title">Made For {m.terrain}</h2>
            <p>
              Story copy for {m.id} will describe who it is for and where it has been, supported by owner photography. This
              paragraph is a placeholder.
            </p>
            <span className="tag tag-verify">Draft copy</span>
          </div>
          <Moodboard wide="hero" life="interior" macro="leather" />
        </div>
      </section>

      <section className={`section ${styles.proof}`} aria-labelledby="proof-title">
        <div className="container">
          <p className="eyebrow">Engineering proof</p>
          <h2 id="proof-title" className={styles.proofTitle}>
            What Sits Underneath
          </h2>
          <ul className={styles.proofGrid}>
            {PROOF.map((p) => (
              <li key={p.title}>
                <Media slot={p.image} kind="engineering" ratio="4 / 3" compact sizes="(max-width: 760px) 100vw, 33vw" />
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <span className="tag tag-verify">To be supplied</span>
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

      <section className={styles.next} aria-labelledby="next-title">
        <div className={`container ${styles.nextInner}`}>
          <h2 id="next-title">Specify Your {m.id}</h2>
          <p className="lede">Choose options, see the mass of each, and check the build against your tow vehicle.</p>
          <div className={styles.ctas}>
            <Link href={`/configure?model=${m.id}`} className="btn">
              Configure {m.id}
            </Link>
            <Link href={`/enquire?model=${m.id}&intent=advisor`} className="btn btn-ghost">
              Speak to an advisor
            </Link>
          </div>
        </div>
      </section>

      <nav className={`container ${styles.others}`} aria-label="Other models">
        <h2 className={styles.othersTitle}>Other Models</h2>
        <ul>
          {others.map((o) => (
            <li key={o.id}>
              <Link href={`/models/${o.slug}`}>{o.id}</Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.stickyCta}>
        <span className={styles.stickyName}>{m.id}</span>
        <Link href={`/enquire?model=${m.id}`} className="btn btn-ghost">
          Enquire
        </Link>
        <Link href={`/configure?model=${m.id}`} className="btn">
          Configure
        </Link>
      </div>
    </>
  );
}
