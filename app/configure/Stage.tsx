"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Build, totals } from "@/lib/build";
import { CategoryId, Option, formatMass, optionById } from "@/lib/data";
import { IMAGES } from "@/lib/assets";
import { useRegion } from "@/components/RegionProvider";
import { Media } from "@/components/Media";
import styles from "./configure.module.css";

type View = "studio" | "location" | "interior" | "detail";

/**
 * Option zones on the EXP-10 photograph from the asset library (a rear
 * three-quarter view, rear to the left). Positions are percentages of the image. The photograph shows a
 * Bruder, not the selected specification: renders per model and finish are
 * still to be supplied.
 */
const ZONES: Array<{ id: string; label: string; x: number; y: number; options: string[]; step: CategoryId }> = [
  { id: "roof", label: "Roof", x: 46, y: 25, options: ["roof-rack", "solar-200", "solar-400", "aircon"], step: "power" },
  { id: "side", label: "Side lockers", x: 50, y: 55, options: ["ext-kitchen", "water-2", "filtration"], step: "comfort" },
  { id: "rear", label: "Rear", x: 8, y: 40, options: ["spare-2"], step: "chassis" },
  { id: "running", label: "Running gear", x: 50, y: 78, options: ["susp-std", "susp-long", "wheels-16", "wheels-17"], step: "chassis" },
  { id: "front", label: "Front", x: 72, y: 62, options: ["stone-guard", "coupling-hd"], step: "exterior" },
];

const SCENES = ["hero", "redEarth", "river", "forest", "dune"] as const;
const SCENE_NAMES: Record<(typeof SCENES)[number], string> = { hero: "Beach", redEarth: "Red earth", river: "River", forest: "Bushland", dune: "Dunes" };

function Photo({ slot, priority }: { slot: string; priority?: boolean }) {
  const img = IMAGES[slot];
  if (!img?.src) return null;
  return <Image src={img.src} alt={img.alt} fill priority={priority} sizes="(max-width: 1000px) 100vw, 65vw" className={styles.stageImg} />;
}

export function Stage({ build, focusOption, onJump }: { build: Build; focusOption?: string; onJump?: (step: CategoryId) => void }) {
  const { region } = useRegion();
  const [view, setView] = useState<View>("studio");
  const [scene, setScene] = useState<(typeof SCENES)[number]>("hero");
  const [flash, setFlash] = useState<string[]>([]);
  const prev = useRef(build.options);
  const t = totals(build);
  const focus = focusOption ? optionById(focusOption) : undefined;
  const pick = (g: string) => build.options.map(optionById).find((o) => o?.group === g) as Option | undefined;
  const finish = pick("finish");

  // Pulse the zones whose options just changed.
  useEffect(() => {
    const before = new Set(prev.current);
    const after = new Set(build.options);
    const changed = [...before, ...after].filter((id) => before.has(id) !== after.has(id));
    prev.current = build.options;
    const zones = ZONES.filter((z) => z.options.some((o) => changed.includes(o))).map((z) => z.id);
    if (!zones.length) return;
    setFlash(zones);
    const id = window.setTimeout(() => setFlash([]), 1400);
    return () => window.clearTimeout(id);
  }, [build.options]);

  const caption: Record<View, string> = {
    studio: "EXP-10 from the Bruder asset library. It does not show the selected model or finish. Renders to be supplied",
    location: "Bruder asset library. Representative, not the selected specification",
    interior: "Brand photograph. Swatches show your selected materials",
    detail: focus?.image && IMAGES[focus.image]?.src ? "Bruder asset library" : "Option imagery not supplied",
  };

  return (
    <div className={styles.stage}>
      <div className={styles.stageHead}>
        <p className={styles.stageModel}>{build.model}</p>
        <div role="group" aria-label="Stage view" className={styles.views}>
          {(
            [
              ["studio", "Studio"],
              ["location", "On location"],
              ["interior", "Interior"],
              ["detail", "Detail"],
            ] as Array<[View, string]>
          ).map(([v, label]) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.stageBody} key={view}>
        {view === "studio" && (
          <div className={styles.studio}>
            <Photo slot="studio" priority />
            {ZONES.map((z) => {
              const chosen = z.options.map(optionById).filter((o): o is Option => !!o && build.options.includes(o.id));
              const extras = chosen.filter((o) => !o.standard).length;
              const tipId = `zone-${z.id}`;
              return (
                <button
                  key={z.id}
                  type="button"
                  className={`${styles.hotspot} ${extras ? styles.hotOn : ""} ${flash.includes(z.id) ? styles.hotFlash : ""}`}
                  style={{ left: `${z.x}%`, top: `${z.y}%` }}
                  onClick={() => onJump?.(z.step)}
                  aria-describedby={tipId}
                >
                  <span className={styles.hotDot} aria-hidden="true">
                    {extras || ""}
                  </span>
                  <span className="visually-hidden">{z.label}. Go to options</span>
                  <span id={tipId} role="tooltip" className={styles.hotTip}>
                    <strong>{z.label}</strong>
                    {chosen.length ? chosen.map((o) => <span key={o.id}>{o.label}</span>) : <span>Standard</span>}
                  </span>
                </button>
              );
            })}
            {finish && (
              <p className={styles.finishChip}>
                <span className={styles.chipSwatch} style={{ background: finish.swatch }} aria-hidden="true" />
                {finish.label}
              </p>
            )}
          </div>
        )}

        {view === "location" && (
          <div className={styles.location}>
            <div className={styles.photoFrame}>
              <Photo slot={scene} />
            </div>
            <div role="group" aria-label="Location" className={styles.sceneTabs}>
              {SCENES.map((s) => (
                <button key={s} type="button" aria-pressed={scene === s} onClick={() => setScene(s)}>
                  {SCENE_NAMES[s]}
                </button>
              ))}
            </div>
          </div>
        )}

        {view === "interior" && (
          <div className={styles.photoFrame}>
            <Photo slot={pick("upholstery")?.id === "uph-fabric" ? "interiorBright" : "interior"} />
            <div className={styles.matStrip}>
              {(["upholstery", "cabinetry", "finish"] as const).map((g) => {
                const o = pick(g);
                return (
                  o && (
                    <p key={g} className={styles.finishChip}>
                      <span className={styles.chipSwatch} style={{ background: o.swatch }} aria-hidden="true" />
                      {o.label}
                    </p>
                  )
                );
              })}
            </div>
          </div>
        )}

        {view === "detail" && (
          <Media slot={focus?.image ?? build.model} kind="engineering" ratio="16 / 9" label={focus ? `${focus.label} detail` : `${build.model} detail`} sizes="(max-width: 1000px) 100vw, 60vw" />
        )}
      </div>

      <div className={styles.stageFoot}>
        <span className={styles.stageNote}>{caption[view]}</span>
        <span className={styles.stageMass}>
          Estimated build tare <strong>{formatMass(t.buildTare, region.units)}</strong> <span className="tag tag-demo">Demo</span>
        </span>
      </div>
    </div>
  );
}
