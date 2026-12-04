"use client";

import { useState } from "react";
import { Build, totals } from "@/lib/build";
import { formatMass, optionById } from "@/lib/data";
import { useRegion } from "@/components/RegionProvider";
import { Media } from "@/components/Media";
import styles from "./configure.module.css";

type View = "exterior" | "materials" | "detail";

/**
 * Schematic stage. It reacts to the build, but it is not a model render: the
 * shapes are generic and labelled as a placeholder until renders are supplied.
 */
function Schematic({ build }: { build: Build }) {
  const t = totals(build);
  const has = (id: string) => build.options.includes(id);
  const finish = build.options.map(optionById).find((o) => o?.group === "finish")?.swatch ?? "#6f7173";
  const len = 260 + ((t.model.lengthMm - 4400) / 3000) * 260; // 260 to 520
  const x0 = 70;
  const x1 = x0 + len;
  const lift = has("susp-long") ? 10 : 0;
  const wr = has("wheels-17") ? 34 : 30;
  const top = 70 - lift;
  const base = 182 - lift;
  const axle = x0 + len * 0.55;

  return (
    <svg viewBox="0 0 720 300" className={styles.schematic} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="shade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <ellipse cx={(x0 + x1) / 2} cy="262" rx={len * 0.62} ry="12" fill="#000" opacity="0.6" />
      {/* drawbar */}
      <path d={`M${x1} ${base - 14} L${x1 + 80} ${base + 6} L${x1 + 80} ${base + 12} L${x1} ${base}`} fill="#3a3a3a" />
      <rect x={x1 + 74} y={base + 2} width="18" height="14" fill={has("coupling-hd") ? "#c9c9c9" : "#3a3a3a"} />
      {/* body */}
      <path d={`M${x0} ${top + 10} L${x1 - 60} ${top} L${x1} ${top + 40} L${x1} ${base} L${x0} ${base} Z`} fill={finish} />
      <path d={`M${x0} ${top + 10} L${x1 - 60} ${top} L${x1} ${top + 40} L${x1} ${base} L${x0} ${base} Z`} fill="url(#shade)" />
      {/* windows */}
      <rect x={x0 + len * 0.18} y={top + 30} width={len * 0.18} height="34" fill="#0c0c0c" opacity="0.85" />
      <rect x={x0 + len * 0.5} y={top + 30} width={len * 0.14} height="34" fill="#0c0c0c" opacity="0.85" />
      {/* door */}
      <rect x={x0 + len * 0.72} y={top + 26} width="34" height={base - top - 40} fill="none" stroke="#000" strokeOpacity="0.4" />
      {/* stone guard */}
      {has("stone-guard") && <path d={`M${x1 - 4} ${top + 46} L${x1 + 8} ${top + 52} L${x1 + 8} ${base - 6} L${x1 - 4} ${base - 6} Z`} fill="#8a8a8a" />}
      {/* roof items */}
      {has("roof-rack") && <rect x={x0 + 20} y={top - 6} width={len - 110} height="6" fill="#9a9a9a" />}
      {!has("roof-rack") && (
        <g fill="#1d2a3a" stroke="#4a6a8a" strokeWidth="1">
          <rect x={x0 + 24} y={top + 2} width={has("solar-400") ? len * 0.62 : len * 0.3} height="5" />
        </g>
      )}
      {has("aircon") && <rect x={x0 + len * 0.42} y={top - 18} width="56" height="16" fill="#d8d8d8" />}
      {/* external kitchen */}
      {has("ext-kitchen") && <rect x={x0 + len * 0.06} y={base - 46} width={len * 0.16} height="24" fill="#bdbdbd" stroke="#000" strokeOpacity="0.4" />}
      {/* second water tank under body */}
      {has("water-2") && <rect x={x0 + len * 0.1} y={base} width={len * 0.22} height="12" fill="#2e2e2e" />}
      {/* spare wheels at rear */}
      <circle cx={x0 - 12} cy={base - 50} r={wr * 0.85} fill="#0b0b0b" stroke="#333" strokeWidth="3" />
      {has("spare-2") && <circle cx={x0 - 18} cy={base - 50} r={wr * 0.85} fill="#0b0b0b" stroke="#444" strokeWidth="3" opacity="0.9" transform="translate(-10 0)" />}
      {/* running gear */}
      <rect x={axle - 50} y={base} width="100" height={10 + lift} fill="#151515" />
      <circle cx={axle} cy={base + 30 + lift} r={wr} fill="#0b0b0b" stroke="#2f2f2f" strokeWidth="4" />
      <circle cx={axle} cy={base + 30 + lift} r={wr * 0.45} fill="#1f1f1f" />
    </svg>
  );
}

function Materials({ build }: { build: Build }) {
  const picks = ["finish", "upholstery", "cabinetry"].map((g) => build.options.map(optionById).find((o) => o?.group === g));
  return (
    <div className={styles.materials}>
      {picks.map(
        (o) =>
          o && (
            <figure key={o.id} className={styles.swatchTile}>
              <span className={styles.swatchFill} style={{ background: o.swatch }} />
              <figcaption>
                <span className={styles.swatchGroup}>{o.group === "finish" ? "Exterior" : o.group === "upholstery" ? "Upholstery" : "Cabinetry"}</span>
                {o.label}
              </figcaption>
            </figure>
          ),
      )}
    </div>
  );
}

export function Stage({ build, focusOption }: { build: Build; focusOption?: string }) {
  const { region } = useRegion();
  const [view, setView] = useState<View>("exterior");
  const t = totals(build);
  const focus = focusOption ? optionById(focusOption) : undefined;

  return (
    <div className={styles.stage}>
      <div className={styles.stageHead}>
        <p className={styles.stageModel}>{build.model}</p>
        <div role="group" aria-label="Stage view" className={styles.views}>
          {(["exterior", "materials", "detail"] as View[]).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
              {v === "exterior" ? "Exterior" : v === "materials" ? "Materials" : "Detail"}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.stageBody}>
        {view === "exterior" && <Schematic build={build} />}
        {view === "materials" && <Materials build={build} />}
        {view === "detail" && (
          <Media
            slot={focus?.image ?? "modelRender"}
            kind="engineering"
            ratio="16 / 9"
            label={focus ? `${focus.label} detail` : `${build.model} detail`}
            sizes="(max-width: 1000px) 100vw, 60vw"
          />
        )}
      </div>

      <div className={styles.stageFoot}>
        <span className="tag tag-verify">
          {view === "exterior" ? "Schematic placeholder. Not a Bruder render" : view === "materials" ? "Indicative colours. Physical samples to follow" : "Option imagery not supplied"}
        </span>
        <span className={styles.stageMass}>
          Estimated build tare <strong>{formatMass(t.buildTare, region.units)}</strong> <span className="tag tag-demo">Demo</span>
        </span>
      </div>
    </div>
  );
}
