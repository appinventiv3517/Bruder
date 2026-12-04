import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PILLARS, PillarSlug } from "@/lib/nav";
import { PILLAR_CONTENT, Section } from "@/lib/pillars";
import { MODELS } from "@/lib/data";
import { Media } from "@/components/Media";
import { Moodboard } from "@/components/Moodboard";
import { ModelCard } from "@/components/ModelCard";
import { RegionTerms } from "@/components/RegionTerms";
import styles from "./pillar.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return PILLARS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = PILLAR_CONTENT[slug as PillarSlug];
  return c ? { title: c.title, description: c.summary } : {};
}

function SectionView({ s, i }: { s: Section; i: number }) {
  const id = `section-${i}`;
  if (s.type === "quote") {
    return (
      <section className={`section ${styles.quote}`} aria-label="Statement">
        <div className="container">
          <blockquote>
            <p>{s.text}</p>
            <footer>{s.by}</footer>
          </blockquote>
        </div>
      </section>
    );
  }
  return (
    <section className="section" aria-labelledby={id}>
      <div className="container">
        <div className={styles.sectionHead}>
          <h2 id={id}>{s.title}</h2>
          {s.intro && <p className={styles.intro}>{s.intro}</p>}
        </div>
        {s.type === "range" && (
          <ul className={styles.grid3}>
            {MODELS.map((m) => (
              <li key={m.id}>
                <ModelCard model={m} />
              </li>
            ))}
          </ul>
        )}
        {s.type === "terms" && <RegionTerms />}
        {s.type === "steps" && (
          <ol className={styles.steps}>
            {s.items.map((b, n) => (
              <li key={b.title}>
                <span className={styles.stepNo} aria-hidden="true">
                  {String(n + 1).padStart(2, "0")}
                </span>
                <h3>{b.title}</h3>
                <p>{b.body}</p>
                {b.verify && <span className="tag tag-verify">To be supplied</span>}
              </li>
            ))}
          </ol>
        )}
        {s.type === "blocks" && (
          <ul className={s.items.length === 2 ? styles.grid2 : s.items.length === 4 ? styles.grid4 : styles.grid3}>
            {s.items.map((b) => (
              <li key={b.title} className={styles.block}>
                {b.image && <Media slot={b.image} kind={s.kind} ratio={s.kind === "engineering" ? "4 / 3" : "3 / 2"} compact sizes="(max-width: 760px) 100vw, 33vw" />}
                <h3>{b.title}</h3>
                <p>{b.body}</p>
                {b.verify && <span className="tag tag-verify">Copy to verify</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default async function PillarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = PILLAR_CONTENT[slug as PillarSlug];
  if (!c) notFound();
  const index = PILLARS.findIndex((p) => p.slug === slug);

  return (
    <>
      <section className={styles.hero} aria-labelledby="pillar-title">
        <div className={styles.heroMedia}>
          <Media slot={c.image} kind={c.kind} ratio="auto" priority className={styles.heroImg} />
        </div>
        <div className={`container ${styles.heroText}`}>
          <p className="eyebrow">
            Pillar {index + 1} of {PILLARS.length}
          </p>
          <h1 id="pillar-title">{c.title}</h1>
          <p className="lede">{c.lede}</p>
        </div>
      </section>

      <section className="section" aria-label={`${c.title} imagery`}>
        <div className="container">
          <Moodboard wide={c.board[0]} life={c.board[1]} macro={c.board[2]} />
        </div>
      </section>

      {c.sections.map((s, i) => (
        <SectionView key={i} s={s} i={i} />
      ))}

      <section className={styles.cta} aria-label="Next step">
        <div className={`container ${styles.ctaInner}`}>
          <Link href={c.cta.href} className="btn">
            {c.cta.label}
          </Link>
          {c.cta.secondary && (
            <Link href={c.cta.secondary.href} className="btn btn-ghost">
              {c.cta.secondary.label}
            </Link>
          )}
        </div>
      </section>

      <nav className={`container ${styles.pager}`} aria-label="Other pillars">
        <ul>
          {PILLARS.filter((p) => p.slug !== slug).map((p) => (
            <li key={p.slug}>
              <Link href={`/pillars/${p.slug}`}>{p.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
