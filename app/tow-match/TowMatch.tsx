"use client";

import Link from "next/link";
import Image from "next/image";
import { IMAGES } from "@/lib/assets";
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
  useClearHero(heroRef, IMAGES.dust.file, {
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
        {IMAGES.dust.src && <Image src={IMAGES.dust.src} alt="" fill priority sizes="100vw" className={`${styles.heroImg} hero-photo`} data-hero-frame="" data-subject={IMAGES.dust.file} />}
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
            <div className={styles.models} role="radiogroup" aria-label="Model">
              {MODELS.map((m) => (
                <label key={m.id} className={styles.model}>
                  <input type="radio" name="tm-model" checked={build.model === m.id} onChange={() => choose(m.id, preset === "saved" ? "touring" : preset)} />
                  <span className={styles.modelName}>{m.id}</span>
                  <span className={styles.modelMeta}>Tare {formatMass(m.tare, region.units)}</span>
                </label>
              ))}
            </div>
            <fieldset className={styles.fs}>
              <legend>How you will travel</legend>
              <div className={styles.presets}>
                {PRESETS.map((p) => (
                  <label key={p.id} className={styles.preset}>
                    <input type="radio" name="tm-preset" checked={preset === p.id} onChange={() => choose(build.model, p.id)} />
                    <span className={styles.presetName}>{p.label}</span>
                    <span className={styles.presetMeta}>{p.detail}</span>
                  </label>
                ))}
                {saved && (
                  <label className={styles.preset}>
                    <input type="radio" name="tm-preset" checked={preset === "saved"} onChange={() => choose(saved.model, "saved")} />
                    <span className={styles.presetName}>My saved build</span>
                    <span className={styles.presetMeta}>
                      {saved.model}, {shortCode(saved)}
                    </span>
                  </label>
                )}
              </div>
            </fieldset>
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
