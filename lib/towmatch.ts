import { Build, DEFAULT_BUILD, normaliseForModel } from "./build";
import { ModelId, optionById, standardOptions } from "./data";

/** Option packs for a quick Tow-Match, so a buyer need not configure first. DEMO. */
export const PRESETS = [
  { id: "standard", label: "Standard build", detail: "As the model comes", add: [] as string[] },
  { id: "touring", label: "Touring", detail: "Larger battery, second water tank, external kitchen, second spare", add: ["battery-400", "water-2", "ext-kitchen", "spare-2"] },
  {
    id: "expedition",
    label: "Expedition",
    detail: "Touring, plus long-travel suspension, 400 W solar, heater and air conditioning",
    add: ["battery-400", "water-2", "ext-kitchen", "spare-2", "susp-long", "wheels-17", "solar-400", "heater", "aircon"],
  },
] as const;

export type PresetId = (typeof PRESETS)[number]["id"];

export function presetOptions(id: PresetId, model: ModelId) {
  let opts = standardOptions();
  const p = PRESETS.find((x) => x.id === id) ?? PRESETS[0];
  for (const add of p.add) {
    const o = optionById(add);
    if (!o) continue;
    if (o.group) opts = opts.filter((x) => optionById(x)?.group !== o.group);
    opts.push(add);
  }
  return normaliseForModel(opts, model);
}

export function presetBuild(model: ModelId, preset: PresetId, vehicleId?: string): Build {
  return { ...DEFAULT_BUILD, model, options: presetOptions(preset, model), vehicleId };
}
