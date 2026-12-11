import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PILLARS, PillarSlug } from "@/lib/nav";
import { PILLAR_CONTENT, Section } from "@/lib/pillars";
import { MODELS } from "@/lib/data";
import { Media } from "@/components/Media";
import { ClearHero } from "@/components/ClearHero";
import { imageFor } from "@/lib/assets";
import { Moodboard } from "@/components/Moodboard";
import { ModelCard } from "@/components/ModelCard";
import { RegionTerms } from "@/components/RegionTerms";
import styles from "./pillar.module.css";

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
        {s.type === "range" &&
          SERIES.map((g) => {
            const list = MODELS.filter((m) => m.family === g.id);
            return (
              <div key={g.id} className={styles.series} role="group" aria-labelledby={`${id}-${g.id}`}>
                <div className={styles.seriesHead}>
                  <h3 id={`${id}-${g.id}`} className={styles.seriesTitle}>
                    {g.id} series
                  </h3>
                  <p className={styles.seriesLine}>{g.line}</p>
                  <p className={styles.seriesCount}>
                    {list.length} models
                  </p>
                </div>
                <ul className={styles.seriesGrid} data-cols={Math.min(4, list.length)} style={{ "--cols": Math.min(4, list.length) } as CSSProperties}>
                  {list.map((m) => (
                    <li key={m.id}>
                      <ModelCard model={m} />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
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

/** The range, set out by series. */
const SERIES = [
  { id: "ADX", line: "Planned for sustained remote travel, larger crews and long stays away from services." },
  { id: "EXP", line: "The same engineering in lighter, shorter bodies, for a lighter tow." },
] as const;

export function PillarView({ slug }: { slug: string }) {
  const c = PILLAR_CONTENT[slug as PillarSlug];
  if (!c) notFound();
  const index = PILLARS.findIndex((p) => p.slug === slug);

  return (
    <>
      {/* No text over a vehicle: ClearHero moves the text and the crop as needed. */}
      <ClearHero file={imageFor(c.image).file} className={styles.hero} aria-labelledby="pillar-title" data-fx="off">
        <div className={`${styles.heroMedia} hero-photo`} data-hero-frame="">
          <Media slot={c.image} kind={c.kind} ratio="auto" priority className={styles.heroImg} />
        </div>
        <div className={`container ${styles.heroText}`}>
          <p className="eyebrow hero-rise">
            Pillar {index + 1} of {PILLARS.length}
          </p>
          <h1 id="pillar-title">
            <span className="hero-mask">
              <span>{c.title}</span>
            </span>
          </h1>
          <p className="lede hero-rise hero-at-lede">{c.lede}</p>
          {slug === "build-and-tow" && (
            <div className={`hero-rise ${styles.heroCtas}`}>
              <Link href="/configure" className="btn">
                Configure your build
              </Link>
              <Link href="/tow-match" className="btn btn-ghost">
                Check your tow
              </Link>
            </div>
          )}
        </div>
      </ClearHero>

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
