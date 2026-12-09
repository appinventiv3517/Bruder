"use client";

import Link from "next/link";
import Image from "next/image";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { modelById } from "@/lib/data";
import { REGION_CONTENT, REGION_SCENES, type RegionScene } from "@/lib/regions";
import { FILMS, IMAGES, imageFor, playable, type FilmSlot } from "@/lib/assets";
import { subjectFor } from "@/lib/subjects";
import { useRegion } from "./RegionProvider";
import { CaptureButton } from "./Capture";
import { Atmosphere } from "./Atmosphere";
import styles from "./RegionFeature.module.css";

/** object-position that centres a photograph on its vehicles. */
const centre = (file?: string) => {
  const s = subjectFor(file);
  return s ? `${Math.round(((s.box[0] + s.box[2]) / 2) * 100)}% ${Math.round(((s.box[1] + s.box[3]) / 2) * 100)}%` : "50% 50%";
};

/**
 * A short muted film loop. Plays only while on screen, never under reduced
 * motion unless asked, and always has a visible pause control (WCAG 2.2.2).
 */
function Film({ film, rate = 0.6, className }: { film: FilmSlot; rate?: number; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false);
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    setSrc(playable(film.src));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) setHeld(true);
  }, [film.src]);

  useEffect(() => {
    const v = ref.current;
    if (!v || !src) return;
    v.playbackRate = rate;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !held) {
          v.playbackRate = rate;
          void v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
        } else {
          v.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.2 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src, held, rate]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (playing) {
      v.pause();
      setPlaying(false);
      setHeld(true);
    } else {
      setHeld(false);
      v.playbackRate = rate;
      void v.play().then(() => setPlaying(true));
    }
  };

  return (
    <div className={[styles.film, className].filter(Boolean).join(" ")}>
      <video
        ref={ref}
        className={styles.filmVideo}
        src={src}
        poster={film.poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={film.alt}
        onRateChange={(e) => {
          // Some browsers reset the rate on loop or source change.
          if (e.currentTarget.playbackRate !== rate) e.currentTarget.playbackRate = rate;
        }}
      />
      <button type="button" className={styles.filmToggle} onClick={toggle} aria-pressed={!playing}>
        <span className={styles.filmIcon} data-state={playing ? "playing" : "paused"} aria-hidden="true" />
        {playing ? "Pause film" : "Play film"}
      </button>
    </div>
  );
}

/** A still, framed on its vehicles. */
function Still({ k, className, sizes = "50vw" }: { k: string; className?: string; sizes?: string }) {
  const img = IMAGES[k];
  if (!img?.src) return null;
  return (
    <div className={[styles.still, className].filter(Boolean).join(" ")} style={{ "--pos": centre(img.file) } as CSSProperties}>
      <Image src={img.src} alt={img.alt} fill sizes={sizes} className={styles.stillImg} />
    </div>
  );
}

/** The scene's main picture, shaped differently in each market. */
function Visual({ scene }: { scene: RegionScene }) {
  const film = scene.film ? FILMS[scene.film] : undefined;
  switch (scene.variant) {
    case "triptych":
      return (
        <div className={styles.triptych}>
          {scene.frames.map((f, i) => (
            <figure key={f.image} className={styles.panel} style={{ "--i": i } as CSSProperties}>
              <div className={styles.panelPic}>
                <Still k={f.image} sizes="34vw" />
              </div>
              <figcaption className={styles.cap}>{f.caption}</figcaption>
            </figure>
          ))}
        </div>
      );
    case "window":
      return (
        <figure className={styles.window}>
          <div className={styles.pane}>{film && <Film film={film} rate={1} />}</div>
          <figcaption className={styles.cap}>{scene.filmCaption}</figcaption>
        </figure>
      );
    case "aperture":
      return (
        <figure className={styles.aperture}>
          <div className={styles.sun}>{film && <Film film={film} />}</div>
          <figcaption className={styles.cap}>{scene.filmCaption}</figcaption>
        </figure>
      );
    case "horizon":
      return (
        <figure className={styles.horizon}>
          <Globe />
          <div className={styles.wide}>{film && <Film film={film} />}</div>
          <figcaption className={styles.cap}>{scene.filmCaption}</figcaption>
        </figure>
      );
    default:
      return (
        <figure className={styles.panorama}>
          <div className={styles.slit}>{film && <Film film={film} />}</div>
          <figcaption className={styles.cap}>{scene.filmCaption}</figcaption>
        </figure>
      );
  }
}

/** A turning wire globe: meridians as ellipses whose width follows the turn. */
function Globe() {
  const meridians = Array.from({ length: 6 }, (_, i) => i);
  return (
    <svg className={styles.globe} viewBox="-110 -110 220 220" aria-hidden="true" focusable="false">
      <circle r="100" className={styles.globeRim} />
      {[-60, -30, 0, 30, 60].map((lat) => {
        const y = Math.sin((lat * Math.PI) / 180) * 100;
        const rx = Math.cos((lat * Math.PI) / 180) * 100;
        return <ellipse key={lat} cy={y} rx={rx} ry={rx * 0.12} className={styles.globeLat} />;
      })}
      {meridians.map((i) => (
        <ellipse key={i} rx="100" ry="100" className={styles.globeLong} style={{ "--m": i } as CSSProperties} />
      ))}
      <circle r="3.2" cx="62" cy="38" className={styles.globePin} />
    </svg>
  );
}

/**
 * The region, told as a place: its landscape, its weather and what Bruder
 * offers there. The picture is held on screen while the words arrive beside
 * it, never on it; each market has its own frame for the picture.
 */
export function RegionFeature() {
  const { region } = useRegion();
  const c = REGION_CONTENT[region.id];
  const scene = REGION_SCENES[region.id];
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  // Scroll progress through the held stage, as --p (0 to 1).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const track = el.querySelector<HTMLElement>("[data-track]");
    if (!track) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = track.getBoundingClientRect();
      const run = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / run));
      el.style.setProperty("--p", p.toFixed(3));
      el.style.setProperty("--pin", Math.min(1, Math.max(0, (window.innerHeight - r.top) / window.innerHeight)).toFixed(3));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { rootMargin: "0px 0px -25% 0px" });
    io.observe(track);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [region.id]);

  const words = scene.title.split(" ");
  const frames = scene.variant === "triptych" ? [] : scene.frames;

  return (
    <section
      ref={ref}
      className={styles.wrap}
      aria-labelledby="region-title"
      key={region.id}
      data-variant={scene.variant}
      data-region={region.id}
      data-in={inView ? "" : undefined}
      data-fx="off"
      style={{ "--tone": scene.tone.accent, "--ground": scene.tone.ground } as CSSProperties}
    >
      <div className={styles.track} data-track="">
        <div className={styles.stage}>
          <Atmosphere kind={scene.atmos} className={styles.weather} />
          <div className={`container ${styles.stageGrid}`}>
            <header className={styles.intro}>
              <p className={`eyebrow ${styles.kicker}`}>{scene.kicker}</p>
              <h2 id="region-title" className={styles.title} aria-label={scene.title}>
                {words.map((w, i) => (
                  <Fragment key={i}>
                    <span className={styles.word} aria-hidden="true">
                      <span style={{ "--i": i } as CSSProperties}>{w}</span>
                    </span>{" "}
                  </Fragment>
                ))}
              </h2>
              <p className={styles.line}>{scene.line}</p>
              <dl className={styles.readout}>
                {scene.readout.map((r, i) => (
                  <div key={r.label} className={styles.reading} style={{ "--i": i } as CSSProperties}>
                    <dt>{r.label}</dt>
                    <dd>
                      {r.value}
                      {r.verify && <span className={styles.flag}>to verify</span>}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className={styles.readNote}>Typical conditions in the region, for illustration. Not a product rating.</p>
            </header>
            <div className={styles.visual}>
              <Visual scene={scene} />
            </div>
          </div>
        </div>
      </div>

      <div className={`container ${styles.after}`}>
        {frames.length > 0 && (
          <div className={styles.frames}>
            {frames.map((f, i) => (
              <figure key={f.image} className={styles.frame} style={{ "--i": i } as CSSProperties} data-media="">
                <div className={styles.framePic}>
                  <Still k={f.image} sizes="(max-width: 760px) 100vw, 45vw" />
                </div>
                <figcaption className={styles.cap}>{f.caption}</figcaption>
              </figure>
            ))}
          </div>
        )}

        <div className={styles.inner}>
          <div className={styles.text}>
            <p className="eyebrow">{c.eyebrow}</p>
            <h3 className={styles.subtitle}>{c.title}</h3>
            <p className={styles.body}>{c.body}</p>
            <ul className={styles.points}>
              {c.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <div className={styles.ctas}>
              <CaptureButton id={c.cta.capture} className="btn" label={c.cta.label} />
              <span className={styles.route}>Enquiries go to the {c.route}. Demo routing.</span>
            </div>
          </div>
          <div className={styles.lead}>
            <p className={styles.leadLabel}>Leading in {region.label}</p>
            <ul className={styles.leadList}>
              {c.lead.map((id) => {
                const m = modelById(id)!;
                const img = imageFor(id);
                return (
                  <li key={id}>
                    <Link href={`/models/${m.slug}`} className={styles.leadCard}>
                      <span className={styles.leadPic} style={{ "--pos": centre(img.file) } as CSSProperties}>
                        {img.src && <Image src={img.src} alt="" fill sizes="(max-width: 760px) 50vw, 18vw" className={styles.stillImg} />}
                      </span>
                      <span className={styles.leadName}>{id}</span>
                      <span className={styles.leadNote}>{img.note ?? "Photographed as this model"}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="source">
              <span className="tag tag-verify">To verify</span> {scene.verify} Shows, dealers and terms are placeholders for Bruder to confirm.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
