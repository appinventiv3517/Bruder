"use client";

import Link from "next/link";
import { CLIPS } from "@/lib/assets";
import { HeroFilm } from "@/components/HeroFilm";
import { useEffect, useRef, useState } from "react";
import { useStickyFit } from "@/lib/useStickyFit";
import { useSearchParams } from "next/navigation";
import { MODELS, ModelId, formatMass, vehicleById } from "@/lib/data";
import { Build, DEFAULT_BUILD, STORAGE_KEY, TOW_LABELS, encodeBuild, shortCode, towCheck } from "@/lib/build";
import { PRESETS, PresetId, presetOptions } from "@/lib/towmatch";
import { TowStep } from "../configure/TowStep";
import { TowPanel } from "../configure/TowPanel";
import { CaptureButton } from "@/components/Capture";
import { useRegion } from "@/components/RegionProvider";
import { useClearHero } from "@/components/useClearHero";
import styles from "./towmatch.module.css";

const TRAVEL = [
  { id: "often", label: "How often will you travel", options: ["A few weekends a year", "Several trips a year", "Full time or most of the year"] },
  { id: "distance", label: "Typical distance per trip", options: ["Under 500 km", "500 to 2,000 km", "Over 2,000 km"] },
  { id: "roads", label: "Where will you mostly drive", options: ["Sealed roads", "Gravel and dirt roads", "Remote four-wheel-drive tracks"] },
];

/** Turn travel answers into a load preset: more use and rougher roads mean more fitted gear. */
function suggestPreset(t: Record<string, number>): PresetId {
  const score = (t.often ?? 0) + (t.distance ?? 0) + (t.roads ?? 0) * 1.5;
  return t.roads === 2 || score >= 4.5 ? "expedition" : score >= 1.5 ? "touring" : "standard";
}

export function TowMatch() {
  const stickyRef = useStickyFit<HTMLDivElement>();
  const params = useSearchParams();
  const { region } = useRegion();
  const [preset, setPreset] = useState<PresetId | "saved">((params.get("preset") as PresetId) || "touring");
  const [saved, setSaved] = useState<Build | null>(null);
  const [build, setBuildState] = useState<Build>(() => {
    const model = (MODELS.find((m) => m.id === params.get("model"))?.id ?? "EXP-7") as ModelId;
    const p = (params.get("preset") as PresetId) || "touring";
    const v = params.get("vehicle");
    return { ...DEFAULT_BUILD, model, options: presetOptions(PRESETS.some((x) => x.id === p) ? p : "touring", model), vehicleId: v && vehicleById(v) ? v : undefined };
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setSaved({ ...DEFAULT_BUILD, ...JSON.parse(raw) });
    } catch {
      /* no saved build */
    }
  }, []);

  const [who, setWho] = useState<"owner" | "buyer" | null>(null);
  const [travel, setTravel] = useState<Record<string, number>>({ often: 1, distance: 1, roads: 1 });
  const suggested = suggestPreset(travel);
  const answer = (id: string, i: number) => {
    const next = { ...travel, [id]: i };
    setTravel(next);
    choose(build.model, suggestPreset(next));
  };

  const setBuild = (b: Partial<Build>) => setBuildState((x) => ({ ...x, ...b }));
  const choose = (model: ModelId, p: PresetId | "saved") => {
    setPreset(p);
    if (p === "saved" && saved) setBuildState((x) => ({ ...x, model: saved.model, options: saved.options, load: saved.load }));
    else if (p !== "saved") setBuildState((x) => ({ ...x, model, options: presetOptions(p, model) }));
  };

  const check = towCheck(build);
  const hasVehicle = !!check.vehicle;

  // No text over the vehicles in the banner photograph.
  const heroRef = useRef<HTMLElement>(null);
  const towFilm = CLIPS.uaeHero;
  useClearHero(heroRef, towFilm.file, {
    focus: [0.5, 0.6],
    layouts: [
      { layout: "over", x: "start", y: "bottom" },
      { layout: "over", x: "end", y: "bottom" },
      { layout: "over", x: "start", y: "bottom", edge: true },
      { layout: "over", x: "end", y: "bottom", edge: true },
      { layout: "stack" },
    ],
  });

  return (
    <div className={styles.page}>
      <section ref={heroRef} className={styles.hero} aria-labelledby="tm-title" data-fx="off">
        <HeroFilm film={towFilm} control rate={0.8} className={styles.heroImg} frameClassName={`${styles.heroFrame} hero-photo`} />
        <div className={`container ${styles.heroText}`}>
          <p className="eyebrow hero-rise">Build & Tow</p>
          <h1 id="tm-title" className={styles.title}>
            <span className="hero-mask">
              <span>Tow-Match</span>
            </span>
          </h1>
          <p className={`${styles.lede} hero-rise hero-at-lede`}>Can your vehicle tow it, once it is built the way you want it? Choose a Bruder, choose how you will travel, and add your vehicle. The answer updates as you go.</p>
        </div>
      </section>

      <div className={`container ${styles.grid}`}>
        <div className={styles.steps}>
          <section className={styles.step} aria-labelledby="tm-1">
            <h2 id="tm-1" className={styles.stepTitle}>
              <span>01</span> Your Bruder
            </h2>
            <fieldset className={styles.fs}>
              <legend>First, tell us where you are</legend>
              <div className={styles.choice}>
                {([["owner", "I own a Bruder", "Check a new tow vehicle against the van you have"], ["buyer", "I am looking for a Bruder", "Find the model and setup your vehicle can tow"]] as const).map(([id, label, meta]) => (
                  <label key={id} className={styles.preset}>
                    <input type="radio" name="tm-who" checked={who === id} onChange={() => setWho(id)} />
                    <span className={styles.presetName}>{label}</span>
                    <span className={styles.presetMeta}>{meta}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {who && (
              <>
                <fieldset className={styles.fs}>
                  <legend>{who === "owner" ? "Which Bruder do you own" : "Which Bruder interests you"}</legend>
                  <div className={styles.models} role="radiogroup" aria-label="Model">
                    {MODELS.map((m) => (
                      <label key={m.id} className={styles.model}>
                        <input type="radio" name="tm-model" checked={build.model === m.id} onChange={() => choose(m.id, preset === "saved" ? suggested : preset)} />
                        <span className={styles.modelName}>{m.id}</span>
                        <span className={styles.modelMeta}>Tare {formatMass(m.tare, region.units)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                {TRAVEL.map((q) => (
                  <fieldset key={q.id} className={styles.fs}>
                    <legend>{q.label}</legend>
                    <div className={styles.choice}>
                      {q.options.map((o, i) => (
                        <label key={o} className={styles.preset}>
                          <input type="radio" name={`tm-${q.id}`} checked={travel[q.id] === i} onChange={() => answer(q.id, i)} />
                          <span className={styles.presetName}>{o}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
                <p className={styles.suggest} aria-live="polite">
                  Load we will check: <strong>{preset === "saved" ? "My saved build" : PRESETS.find((p) => p.id === preset)?.label}</strong>
                  {preset !== "saved" && <> ({PRESETS.find((p) => p.id === preset)?.detail})</>}
                  {saved && preset !== "saved" && (
                    <button type="button" className="btn btn-text" onClick={() => choose(saved.model, "saved")}>Use my saved build instead</button>
                  )}
                </p>
              </>
            )}
          </section>

          <section className={styles.step} aria-labelledby="tm-2">
            <h2 id="tm-2" className={styles.stepTitle}>
              <span>02</span> Your Tow Vehicle
            </h2>
            <TowStep build={build} setBuild={setBuild} />
          </section>
        </div>

        <aside className={styles.side} aria-label="Result">
          <div ref={stickyRef} className={styles.sticky}>
            <TowPanel check={check} />
            <div className={styles.next}>
              <CaptureButton
                id="towmatch"
                className="btn"
                model={build.model}
                hasVehicle={hasVehicle}
                context={`${shortCode(build)}${check.vehicle ? `, ${check.vehicle.label}` : ""}: ${TOW_LABELS[check.state]}`}
                label="Email me this result"
              />
              <Link href={`/configure?b=${encodeURIComponent(encodeBuild(build))}`} className="btn btn-ghost">
                Spec this build
              </Link>
              <Link href={`/reserve?b=${encodeURIComponent(encodeBuild(build))}`} className="btn btn-ghost">
                Reserve this build
              </Link>
              <Link href={`/enquire?intent=advisor&model=${build.model}`} className="btn btn-text">
                Ask an advisor about towing
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <section className={`container ${styles.faq}`} aria-labelledby="faq-title">
        <h2 id="faq-title">Towing, Answered</h2>
        <div className={styles.faqGrid}>
          {[
            ["Why do options matter?", "Every option adds mass. A second water tank, a larger battery and a heavier kitchen can move a build from comfortable to close to a limit. Tow-Match adds each one for you."],
            ["Which limit matters most?", "All of them. The vehicle maker sets a towing capacity, a ball limit, a maximum loaded mass and a combined limit. Exceeding any one of them is outside the rating."],
            ["What should I put in planned load?", "Everything you carry. In the trailer: water, food, gas and gear. In the vehicle: people, a drawer system, a bar and recovery equipment."],
            ["Is the result a certification?", "No. It is a provisional guide based on the figures entered. Confirm every figure against your vehicle and trailer plates, and speak to an advisor before you commit."],
          ].map(([q, a]) => (
            <div key={q}>
              <h3 className={styles.q}>{q}</h3>
              <p>{a}</p>
            </div>
          ))}
        </div>
        <p className="source">Answer-shaped copy for search and AI answers. Draft, for Bruder review.</p>
      </section>
    </div>
  );
}
