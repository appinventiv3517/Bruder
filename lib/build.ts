import {
  OPTIONS,
  Option,
  ModelId,
  Model,
  modelById,
  optionById,
  optionByCode,
  standardOptions,
  VehicleRatings,
  vehicleById,
  MODELS,
} from "./data";

export interface ManualVehicle extends VehicleRatings {
  label: string;
}

export interface Build {
  model: ModelId;
  options: string[];
  /** Selected vehicle id from the demo list, if any. */
  vehicleId?: string;
  /** Manual ratings entry, used when the vehicle is not listed. */
  manual?: ManualVehicle;
  /** Planned load in the trailer (water, food, gear), kg. */
  load: number;
  /** Planned load in the tow vehicle (people, cargo, accessories), kg. */
  vehicleLoad: number;
  /** EXP only: a custom exterior colour from the colour picker, as #rrggbb. */
  paint?: string;
  /** EXP only: a custom interior colour from the colour picker, as #rrggbb. */
  trim?: string;
}

export const DEFAULT_BUILD: Build = {
  model: "EXP-7",
  options: standardOptions(),
  load: 250,
  vehicleLoad: 300,
};

export function isAvailable(opt: Option, model: ModelId) {
  return !opt.models || opt.models.includes(model);
}

export interface ChangeNote {
  kind: "added" | "removed";
  option: Option;
  because: Option;
  reason: "requires" | "excludes" | "group";
}

/**
 * Apply a selection or deselection, resolving requires and excludes rules.
 * Returns the new option list and the changes made on the buyer's behalf, so
 * the UI can explain them in place.
 */
export function toggleOption(build: Build, id: string): { options: string[]; notes: ChangeNote[] } {
  const opt = optionById(id);
  if (!opt) return { options: build.options, notes: [] };
  const selected = new Set(build.options);
  const notes: ChangeNote[] = [];

  if (selected.has(id)) {
    // Standard group members cannot be removed directly; pick another in the group.
    if (opt.group) return { options: build.options, notes };
    selected.delete(id);
    // Remove anything that requires this option.
    for (const other of OPTIONS) {
      if (selected.has(other.id) && other.requires?.includes(id)) {
        selected.delete(other.id);
        notes.push({ kind: "removed", option: other, because: opt, reason: "requires" });
      }
    }
    return { options: [...selected], notes };
  }

  const add = (o: Option, because: Option | null) => {
    if (selected.has(o.id)) return;
    // Clear the group.
    if (o.group) {
      for (const other of OPTIONS) {
        if (other.group === o.group && other.id !== o.id && selected.has(other.id)) {
          selected.delete(other.id);
          // Anything that required the replaced group member goes too.
          for (const dep of OPTIONS) {
            if (selected.has(dep.id) && dep.requires?.includes(other.id)) {
              selected.delete(dep.id);
              notes.push({ kind: "removed", option: dep, because: o, reason: "requires" });
            }
          }
        }
      }
    }
    // Remove exclusions in both directions.
    for (const other of OPTIONS) {
      if (!selected.has(other.id)) continue;
      if (o.excludes?.includes(other.id) || other.excludes?.includes(o.id)) {
        selected.delete(other.id);
        notes.push({ kind: "removed", option: other, because: o, reason: "excludes" });
        if (other.group) {
          const std = OPTIONS.find((s) => s.group === other.group && s.standard);
          if (std) selected.add(std.id);
        }
      }
    }
    selected.add(o.id);
    if (because) notes.push({ kind: "added", option: o, because, reason: "requires" });
    for (const req of o.requires ?? []) {
      const r = optionById(req);
      if (r) add(r, o);
    }
  };

  add(opt, null);
  return { options: [...selected], notes };
}

/** Drop options not available on the model and restore standard group members. */
export function normaliseForModel(options: string[], model: ModelId) {
  const out = new Set(options.filter((id) => {
    const o = optionById(id);
    return o && isAvailable(o, model);
  }));
  // Drop options whose requirements are missing.
  for (const id of [...out]) {
    const o = optionById(id)!;
    if (o.requires?.some((r) => !out.has(r))) out.delete(id);
  }
  for (const std of OPTIONS.filter((o) => o.standard)) {
    if (![...out].some((id) => optionById(id)?.group === std.group)) out.add(std.id);
  }
  return [...out];
}

export function totals(build: Build) {
  const model = modelById(build.model)!;
  const opts = build.options.map(optionById).filter(Boolean) as Option[];
  const optionsMass = opts.reduce((s, o) => s + o.mass, 0);
  const optionsPrice = opts.reduce((s, o) => s + o.price, 0);
  const buildTare = model.tare + optionsMass;
  const loaded = buildTare + build.load;
  const ball = Math.round(loaded * model.ballRatio);
  return {
    model,
    opts,
    optionsMass,
    optionsPrice,
    price: model.basePrice + optionsPrice,
    buildTare,
    loaded,
    ball,
  };
}

/* ------------------------------------------------------------------ */
/* Tow check. DEMO METHOD. Not approved by Bruder engineering.         */
/* ------------------------------------------------------------------ */

export type TowState = "ok" | "check" | "outside";

export const TOW_LABELS: Record<TowState, string> = {
  ok: "Compatible based on entered data",
  check: "Check required",
  outside: "Outside a specified limit",
};

export interface LimitRow {
  key: "trailerMax" | "towCap" | "ball" | "vehicleMax" | "combined";
  limit: number | null;
  figure: number;
  margin: number | null;
  state: TowState;
  how: string;
}

/** Margin under this share of the limit is flagged for a check. DEMO threshold. */
export const CHECK_THRESHOLD = 0.1;

function rate(limit: number | null, figure: number): { margin: number | null; state: TowState } {
  if (limit == null || !Number.isFinite(limit) || limit <= 0) return { margin: null, state: "check" };
  const margin = limit - figure;
  if (margin < 0) return { margin, state: "outside" };
  if (margin < limit * CHECK_THRESHOLD) return { margin, state: "check" };
  return { margin, state: "ok" };
}

export function vehicleRatings(build: Build): (VehicleRatings & { label: string }) | null {
  if (build.vehicleId) {
    const v = vehicleById(build.vehicleId);
    if (v) return { ...v, label: `${v.year} ${v.make} ${v.model} ${v.variant}` };
  }
  if (build.manual) return build.manual;
  return null;
}

export function towCheck(build: Build) {
  const t = totals(build);
  const v = vehicleRatings(build);
  const rows: LimitRow[] = [];

  const trailer = rate(t.model.atm, t.loaded);
  rows.push({ key: "trailerMax", limit: t.model.atm, figure: t.loaded, ...trailer, how: "Build tare plus planned trailer load, against the model rating." });

  if (v) {
    const vehicleLoaded = v.kerb + build.vehicleLoad + t.ball;
    rows.push({ key: "towCap", limit: v.towCap, figure: t.loaded, ...rate(v.towCap, t.loaded), how: "Loaded trailer mass, against the vehicle towing rating." });
    rows.push({ key: "ball", limit: v.ballMax, figure: t.ball, ...rate(v.ballMax, t.ball), how: `Estimated at ${Math.round(t.model.ballRatio * 100)} per cent of loaded trailer mass (demo ratio).` });
    rows.push({ key: "vehicleMax", limit: v.gvm, figure: vehicleLoaded, ...rate(v.gvm, vehicleLoaded), how: "Kerb mass plus planned vehicle load plus ball mass." });
    rows.push({ key: "combined", limit: v.gcm, figure: vehicleLoaded + t.loaded - t.ball, ...rate(v.gcm, vehicleLoaded + t.loaded - t.ball), how: "Loaded vehicle plus loaded trailer." });
  }

  const order: TowState[] = ["ok", "check", "outside"];
  let state: TowState = rows.reduce<TowState>((w, r) => (order.indexOf(r.state) > order.indexOf(w) ? r.state : w), "ok");
  if (!v && state === "ok") state = "check";

  return { rows, state, vehicle: v, totals: t, incomplete: !v };
}

/* ------------------------------------------------------------------ */
/* Build codes. Placeholder: encodes locally, no server registry.      */
/* ------------------------------------------------------------------ */

export function encodeBuild(build: Build): string {
  const codes = build.options
    .map((id) => optionById(id))
    .filter((o): o is Option => !!o && !o.standard)
    .map((o) => o.code)
    .sort()
    .join("");
  const veh = build.vehicleId ? `.V${build.vehicleId}` : "";
  return `${build.model.replace("-", "")}.${codes || "STD"}.L${build.load}${veh}`;
}

export function decodeBuild(code: string): Build | null {
  try {
    const parts = code.trim().toUpperCase().split(".");
    const model = MODELS.find((m: Model) => m.id.replace("-", "") === parts[0]);
    if (!model) return null;
    const optCodes = parts[1] === "STD" ? [] : (parts[1].match(/.{2}/g) ?? []);
    const ids = optCodes.map((c) => optionByCode(c)?.id).filter(Boolean) as string[];
    let options = standardOptions();
    for (const id of ids) {
      const opt = optionById(id)!;
      if (opt.group) options = options.filter((o) => optionById(o)?.group !== opt.group);
      options.push(id);
    }
    const load = Number(parts[2]?.slice(1)) || DEFAULT_BUILD.load;
    const vRaw = parts.find((p) => p.startsWith("V"))?.slice(1).toLowerCase();
    return {
      ...DEFAULT_BUILD,
      model: model.id,
      options: normaliseForModel(options, model.id),
      load,
      vehicleId: vRaw && vehicleById(vRaw) ? vRaw : undefined,
    };
  } catch {
    return null;
  }
}

/** Short display code shown to the buyer. Placeholder for a server-issued code. */
export function shortCode(build: Build) {
  const s = encodeBuild(build);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return `BRV-${build.model.replace("-", "")}-${(h >>> 0).toString(36).toUpperCase().slice(0, 5).padStart(5, "0")}`;
}

export const STORAGE_KEY = "bruder-proto-build";
export const SAVED_KEY = "bruder-proto-saved";
