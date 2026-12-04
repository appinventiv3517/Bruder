"use client";

import { Build, isAvailable } from "@/lib/build";
import { CategoryId, OPTIONS, Option, formatMass, optionById } from "@/lib/data";
import { Media } from "@/components/Media";
import { Tick } from "@/components/Icons";
import { useRegion } from "@/components/RegionProvider";
import styles from "./configure.module.css";

const GROUP_LABELS: Record<string, string> = {
  finish: "Body finish",
  suspension: "Suspension",
  wheels: "Wheels",
  battery: "Battery",
  solar: "Solar",
  upholstery: "Upholstery",
  cabinetry: "Cabinetry",
};

function names(ids?: string[]) {
  return (ids ?? []).map((id) => optionById(id)?.label ?? id).join(", ");
}

function OptionCard({ o, build, type, name, onToggle }: { o: Option; build: Build; type: "radio" | "checkbox"; name: string; onToggle: (id: string) => void }) {
  const { region } = useRegion();
  const checked = build.options.includes(o.id);
  const available = isAvailable(o, build.model);
  const ruleId = `rule-${o.id}`;
  const rules: string[] = [];
  if (!available) rules.push(`Not available on ${build.model}.`);
  if (o.requires?.length) rules.push(`Requires ${names(o.requires)}. Added for you if needed.`);
  const excl = [...(o.excludes ?? []), ...OPTIONS.filter((x) => x.excludes?.includes(o.id)).map((x) => x.id)];
  if (excl.length) rules.push(`Not with ${names([...new Set(excl)])}. Choosing this removes it.`);

  return (
    <label className={`${styles.opt} ${checked ? styles.optOn : ""} ${!available ? styles.optOff : ""}`}>
      <input
        type={type}
        name={name}
        className={styles.optInput}
        checked={checked}
        disabled={!available}
        onChange={() => onToggle(o.id)}
        aria-describedby={rules.length ? ruleId : undefined}
      />
      <span className={styles.optThumb}>
        {o.swatch ? <span className={styles.optSwatch} style={{ background: o.swatch }} /> : <Media slot={o.image ?? "macroDetail"} kind="lifestyle" ratio="1 / 1" compact sizes="96px" />}
      </span>
      <span className={styles.optText}>
        <span className={styles.optLabel}>{o.label}</span>
        <span className={styles.optDetail}>{o.detail}</span>
        <span className={styles.optMeta}>
          <span>{o.mass ? `+${formatMass(o.mass, region.units)}` : "No added mass"}</span>
          <span>{o.price ? `+${o.price.toLocaleString("en-GB")}` : "Included"}</span>
        </span>
        {rules.length > 0 && (
          <span id={ruleId} className={styles.optRule}>
            {rules.join(" ")}
          </span>
        )}
      </span>
      <span className={styles.optCheck} aria-hidden="true">
        {checked && <Tick />}
      </span>
    </label>
  );
}

export function OptionStep({ category, build, onToggle }: { category: CategoryId; build: Build; onToggle: (id: string) => void }) {
  const opts = OPTIONS.filter((o) => o.category === category);
  const groups = [...new Set(opts.filter((o) => o.group).map((o) => o.group!))];
  const extras = opts.filter((o) => !o.group);

  return (
    <div className={styles.optGroups}>
      {groups.map((g) => (
        <fieldset key={g} className={styles.fieldset}>
          <legend>{GROUP_LABELS[g] ?? g}</legend>
          <div className={styles.optList}>
            {opts
              .filter((o) => o.group === g)
              .map((o) => (
                <OptionCard key={o.id} o={o} build={build} type="radio" name={`grp-${g}`} onToggle={onToggle} />
              ))}
          </div>
        </fieldset>
      ))}
      {extras.length > 0 && (
        <fieldset className={styles.fieldset}>
          <legend>{groups.length ? "Additional options" : "Options"}</legend>
          <div className={styles.optList}>
            {extras.map((o) => (
              <OptionCard key={o.id} o={o} build={build} type="checkbox" name={o.id} onToggle={onToggle} />
            ))}
          </div>
        </fieldset>
      )}
      <p className="source">Masses and prices are demo data. Prices in demo units, excluding on-road costs.</p>
    </div>
  );
}
