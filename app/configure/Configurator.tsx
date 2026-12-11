"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Build,
  DEFAULT_BUILD,
  SAVED_KEY,
  STORAGE_KEY,
  TOW_LABELS,
  decodeBuild,
  encodeBuild,
  normaliseForModel,
  shortCode,
  toggleOption,
  totals,
  towCheck,
} from "@/lib/build";
import { CATEGORIES, ModelId, formatMass, modelById, optionById } from "@/lib/data";
import { Chevron, Close, StateIcon } from "@/components/Icons";
import { useRegion } from "@/components/RegionProvider";
import { IMAGES, MODEL_IMAGES } from "@/lib/assets";
import { ModelStep } from "./ModelStep";
import { OptionStep } from "./OptionStep";
import { TowStep } from "./TowStep";
import { TowPanel } from "./TowPanel";
import { Summary } from "./Summary";
import { EMAIL_KEY, KeepBuild } from "./KeepBuild";
import { ColourPick, FINISH_PHOTO, PAINT_PHOTO } from "./ColourPick";
import styles from "./configure.module.css";

type StepId = "model" | (typeof CATEGORIES)[number]["id"] | "summary";

/*
 * One scrolling page instead of separate steps. The photograph on the left
 * stays fixed and changes as each section reaches the middle of the screen;
 * the sections on the right run in order, from the model to the summary.
 * The tow vehicle has its own section straight after the model, so the tow
 * check is live for everything below it.
 */
type SectionId = "model" | "tow" | (typeof CATEGORIES)[number]["id"] | "summary";
const SECTIONS: Array<{ id: SectionId; label: string; title: string; intro: string }> = [
  { id: "model", label: "Model", title: "Choose Your Bruder", intro: "Six machines in two series." },
  { id: "tow", label: "Tow vehicle (optional)", title: "Your Tow Vehicle", intro: "Optional. Add the vehicle you will tow with and the check updates with every choice. You can skip this and add it later." },
  ...CATEGORIES.map((c) => ({ id: c.id as SectionId, label: c.label, title: c.label, intro: c.intro })),
  { id: "summary", label: "Summary", title: "Your Build", intro: "Its mass, indicative price and the tow check, ready to save or send." },
];

interface Saved {
  code: string;
  full: string;
  model: ModelId;
  at: string;
}

/** The last builds this visitor worked on, newest first, one per visit. */
const RECENT_KEY = "bruder-proto-recent";
interface Recent {
  id: string;
  full: string;
  model: ModelId;
  price: number;
  at: string;
}
function readRecent(): Recent[] {
  try {
    return (JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]") as Recent[]).filter((r) => decodeBuild(r.full));
  } catch {
    return [];
  }
}

function readSaved(): Saved[] {
  try {
    return JSON.parse(window.localStorage.getItem(SAVED_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function Configurator() {
  const params = useSearchParams();
  const { region } = useRegion();
  const [build, setBuildState] = useState<Build>(DEFAULT_BUILD);
  const [resume, setResume] = useState<Recent[]>([]);
  const resumeRef = useRef<HTMLDialogElement>(null);
  const visit = useRef(`${Date.now()}`);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [notes, setNotes] = useState<{ messages: string[]; undo: Build } | null>(null);
  const [lastOption, setLastOption] = useState<string>();
  const [announce, setAnnounce] = useState("");
  const [savedList, setSavedList] = useState<Saved[]>([]);
  const [loadCode, setLoadCode] = useState("");
  const [loadError, setLoadError] = useState("");
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const saveRef = useRef<HTMLDialogElement>(null);
  const loadRef = useRef<HTMLDialogElement>(null);
  const firstRender = useRef(true);
  /** The vehicle picker in the Tow Check panel is open. */
  const [picker, setPicker] = useState(false);
  /** The step the visitor asked for before a vehicle was selected. */
  const [pending, setPending] = useState<number | null>(null);
  const towRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLHeadingElement>(null);

  /* ---------- Load: URL build code, then ?model, then autosave ---------- */
  useEffect(() => {
    const code = params.get("b");
    const model = params.get("model");
    let next: Build | null = null;
    if (code) next = decodeBuild(code);
    if (!next) {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) next = { ...DEFAULT_BUILD, ...JSON.parse(raw) };
      } catch {
        /* ignore */
      }
    }
    if (model && modelById(model)) {
      const base = next ?? DEFAULT_BUILD;
      next = { ...base, model: model as ModelId, options: normaliseForModel(base.options, model as ModelId) };
    }
    if (next) setBuildState(next);
    setSavedList(readSaved());
    // Opened plainly (not from a shared code or a model page): offer earlier builds, if any.
    if (!code && !model) {
      const recent = readRecent();
      if (recent.length) setResume(recent.slice(0, 3));
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (resume.length && !resumeRef.current?.open) resumeRef.current?.showModal();
  }, [resume]);

  /* ---------- Remember this visit's build among the recent ones ---------- */
  useEffect(() => {
    if (!ready || !touched.current) return;
    const entry: Recent = { id: visit.current, full: encodeBuild(build), model: build.model, price: totals(build).price, at: new Date().toISOString() };
    const list = [entry, ...readRecent().filter((r) => r.id !== entry.id)].slice(0, 3);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  }, [build, ready]);

  /* ---------- Autosave on every change ---------- */
  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(build));
  }, [build, ready]);

  const check = towCheck(build);
  const t = totals(build);

  /* ---------- Polite announcement of tow status changes ---------- */
  const towKey = `${check.state}|${check.rows.map((r) => r.state).join(",")}|${check.vehicle?.label ?? ""}`;
  useEffect(() => {
    if (!ready) return;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const id = window.setTimeout(() => {
      const flagged = check.rows.filter((r) => r.state !== "ok").length;
      setAnnounce(
        `Tow check updated: ${TOW_LABELS[check.state]}. ${check.rows.length} limits considered${flagged ? `, ${flagged} need attention` : ""}.${check.vehicle ? "" : " No tow vehicle added."}`,
      );
    }, 700);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [towKey, ready]);

  /** The visitor has made a choice in this visit. */
  const touched = useRef(false);
  const setBuild = useCallback((patch: Partial<Build>) => {
    touched.current = true;
    setBuildState((b) => ({ ...b, ...patch }));
  }, []);

  /* ---------- Keep the build: ask for an email on save, tab change or leaving ---------- */
  const keepRef = useRef<HTMLDialogElement>(null);
  const [keepReason, setKeepReason] = useState<"save" | "leave">("leave");
  const afterKeep = useRef<(() => void) | null>(null);
  /** A site link held while the dialog asks, followed once it closes. */
  const heldLink = useRef<HTMLAnchorElement | null>(null);
  const passLink = useRef(false);
  const DISMISSED = "bruder-proto-keep-dismissed";
  const known = () => !!window.localStorage.getItem(EMAIL_KEY);
  const askToKeep = (reason: "save" | "leave", then?: () => void) => {
    if (known() || keepRef.current?.open) return false;
    setKeepReason(reason);
    afterKeep.current = then ?? null;
    keepRef.current?.showModal();
    return true;
  };
  useEffect(() => {
    if (!ready) return;
    const leave = () => {
      if (known() || window.sessionStorage.getItem(DISMISSED)) return false;
      return askToKeep("leave");
    };
    // Leaving the configurator by a link on the site (header, footer, menu):
    // hold the click, ask, then follow the link once the dialog closes.
    const onClick = (e: MouseEvent) => {
      if (passLink.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const attr = a.getAttribute("href") ?? "";
      let to: string;
      if (attr.startsWith("#")) {
        // Hosted build links are "#route"; a hash that names an element is an in-page anchor.
        to = attr.slice(1).replace(/^\//, "").split("?")[0];
        if (!to || document.getElementById(to)) return;
      } else {
        const url = new URL(a.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (url.pathname.replace(/\/$/, "") === window.location.pathname.replace(/\/$/, "")) return;
        to = url.pathname;
      }
      if (/(^|\/)(configure|enquire|reserve)(\/|$)/.test(to)) return;
      if (!leave()) return;
      e.preventDefault();
      e.stopPropagation();
      heldLink.current = a;
    };
    document.addEventListener("click", onClick, true);
    let wasHidden = false;
    const onVis = () => {
      if (document.hidden) wasHidden = true;
      else if (wasHidden) leave();
    };
    // Moving to the tab bar or the close button.
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) leave();
    };
    // Closing the tab mid-build: the browser shows its own confirmation.
    const onUnload = (e: BeforeUnloadEvent) => {
      if (touched.current && !known()) e.preventDefault();
    };
    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("mouseout", onOut);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onUnload);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  const isExp = build.model.startsWith("EXP");

  const hasVehicle = !!check.vehicle;
  /** The tow vehicle is optional: say so rather than asking for a check. */
  const towLabel = hasVehicle ? TOW_LABELS[check.state] : "Tow vehicle optional";

  /** Opens the vehicle picker in the Tow Check panel and brings it into view. */
  const openPicker = (target: number | null) => {
    setPicker(true);
    setPending(target);
    requestAnimationFrame(() => {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      towRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
      promptRef.current?.focus({ preventScroll: true });
    });
  };

  /** Scrolls a section to the top of the right-hand column. */
  const goTo = (id: SectionId) => {
    const el = document.getElementById(`cfg-${id}`);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    el?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  };

  /* ---------- The section in the middle of the screen sets the photograph ---------- */
  const [active, setActive] = useState<SectionId>("model");
  useEffect(() => {
    const els = SECTIONS.map((x) => document.getElementById(`cfg-${x.id}`)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(hit.target.id.replace("cfg-", "") as SectionId);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  const onToggle = (id: string) => {
    touched.current = true;
    const prev = build;
    const { options, notes: changes } = toggleOption(build, id);
    setBuildState({ ...build, options });
    setLastOption(id);
    const messages = changes.map((c) => {
      if (c.kind === "added") return `Added ${c.option.label}. ${c.because.label} requires it.`;
      if (c.reason === "excludes") return `Removed ${c.option.label}. It cannot be combined with ${c.because.label}.`;
      const req = (c.option.requires ?? []).map((r) => optionById(r)?.label).join(", ");
      return `Removed ${c.option.label}. It requires ${req}.`;
    });
    setNotes(messages.length ? { messages, undo: prev } : null);
  };

  const onModel = (id: ModelId) => {
    touched.current = true;
    const prev = build;
    const options = normaliseForModel(build.options, id);
    const removed = build.options.filter((o) => !options.includes(o) && !optionById(o)?.standard);
    setBuildState({ ...build, model: id, options });
    setNotes(
      removed.length
        ? { messages: removed.map((r) => `Removed ${optionById(r)?.label}. It is not available on ${id}.`), undo: prev }
        : null,
    );
  };

  const fullCode = encodeBuild(build);
  // The artifact build cannot carry query strings in a link, so it shares the full code instead.
  const isArtifact = process.env.NEXT_PUBLIC_ARTIFACT === "1";
  const share = isArtifact
    ? fullCode
    : typeof window !== "undefined"
      ? `${window.location.origin}/configure?b=${encodeURIComponent(fullCode)}`
      : "";
  const vehicleParam = check.vehicle ? `&vehicle=${encodeURIComponent(check.vehicle.label)}` : "";
  const enquireHref = `/enquire?model=${build.model}&b=${encodeURIComponent(fullCode)}${vehicleParam}&intent=quote`;
  const advisorHref = `/enquire?model=${build.model}&b=${encodeURIComponent(fullCode)}${vehicleParam}&intent=advisor`;
  const reserveHref = `/reserve?b=${encodeURIComponent(fullCode)}`;

  const openSave = () => {
    if (askToKeep("save", openSave)) return;
    const entry: Saved = { code: shortCode(build), full: fullCode, model: build.model, at: new Date().toLocaleString("en-GB") };
    const list = [entry, ...readSaved().filter((s) => s.code !== entry.code)].slice(0, 8);
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(list));
    setSavedList(list);
    setCopied(false);
    saveRef.current?.showModal();
  };

  const doLoad = (codeOrFull: string) => {
    const value = codeOrFull.trim();
    const match = readSaved().find((s) => s.code.toUpperCase() === value.toUpperCase());
    const decoded = decodeBuild(match ? match.full : value);
    if (!decoded) {
      setLoadError("That build code was not recognised. Codes look like BRV-EXP7-1A2B3 for builds saved on this device, or a full code from a shared link.");
      document.getElementById("load-code")?.focus();
      return;
    }
    setBuildState({ ...decoded, vehicleLoad: build.vehicleLoad, manual: decoded.vehicleId ? undefined : build.manual });
    setLoadError("");
    setLoadCode("");
    loadRef.current?.close();
    setNotes({ messages: [`Loaded build ${match ? match.code : shortCode(decoded)}.`], undo: build });
  };

  const upholstery = build.options.map(optionById).find((o) => o?.group === "upholstery");
  const VISUALS: Record<SectionId, { slot: string; caption: string }> = {
    model: { slot: build.model, caption: `${build.model}` },
    tow: { slot: "river", caption: "Towing through a creek mouth" },
    exterior: PAINT_PHOTO[build.paint ?? ""] ?? FINISH_PHOTO[build.options.find((o) => o.startsWith("finish-")) ?? "finish-grey"] ?? { slot: "forest", caption: "Side profile in bushland" },
    chassis: { slot: "rockCrawl", caption: "Running gear on rock" },
    power: { slot: "power", caption: "Roof solar and fittings" },
    interior: { slot: upholstery && upholstery.id !== "uph-fabric" ? "leather" : "interiorBright", caption: upholstery?.label ?? "Interior" },
    comfort: { slot: "kitchen", caption: "External slide-out kitchen" },
    summary: { slot: build.model, caption: `${build.model}, your build` },
  };
  const visualSrc = (slot: string) => MODEL_IMAGES[slot] ?? IMAGES[slot];
  const activeIndex = SECTIONS.findIndex((x) => x.id === active);

  return (
    <div className={`${styles.shell} ${styles.scrollMode}`} data-fx="off">
      <h1 className="visually-hidden">Configure your Bruder</h1>
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announce}
      </p>

      <div className={styles.flow}>
        {/* ---------- Fixed photograph, changes with the section in view ---------- */}
        <div className={styles.visual} aria-hidden="true">
          {SECTIONS.map((x) => {
            const v = VISUALS[x.id];
            const img = visualSrc(v.slot);
            if (!img?.src) return null;
            return (
              <div key={x.id} className={`${styles.visualLayer} ${x.id === active ? styles.visualOn : ""}`}>
                <Image src={img.src} alt="" fill sizes="(max-width: 999px) 100vw, 60vw" priority={x.id === "model"} className={styles.visualImg} />
              </div>
            );
          })}
          <div className={styles.visualFoot}>
            <span className={styles.visualStep}>
              {String(activeIndex + 1).padStart(2, "0")} / {String(SECTIONS.length).padStart(2, "0")} · {SECTIONS[activeIndex].label}
            </span>
            {(active === "exterior" ? build.paint : !isExp ? undefined : active === "interior" ? build.trim : undefined) && (
              <span className={styles.visualSwatch}>
                <i style={{ background: active === "exterior" ? build.paint : build.trim }} aria-hidden="true" />
                Your colour
              </span>
            )}
            <span className={styles.visualCap}>{VISUALS[active].caption}. Bruder asset library, not the selected specification</span>
            <span className={styles.visualMass}>
              Estimated build tare <strong>{formatMass(t.buildTare, region.units)}</strong> <span className="tag tag-demo">Demo</span>
            </span>
          </div>
        </div>

        {/* ---------- Every step, in one scroll ---------- */}
        <div className={styles.sections} id="config-panel">
          <nav aria-label="Configurator sections" className={styles.jump}>
            <ol>
              {SECTIONS.map((x, i) => (
                <li key={x.id}>
                  <button type="button" aria-current={x.id === active ? "step" : undefined} onClick={() => goTo(x.id)}>
                    <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span> {x.label}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          {SECTIONS.map((x, i) => (
            <section key={x.id} id={`cfg-${x.id}`} className={styles.block} aria-labelledby={`cfg-${x.id}-title`}>
              <p className={styles.blockNum}>{String(i + 1).padStart(2, "0")}</p>
              <h2 id={`cfg-${x.id}-title`} tabIndex={-1} className={styles.blockTitle}>
                {x.title}
              </h2>
              <p className={styles.blockIntro}>{x.intro}</p>

              {x.id === "model" && <ModelStep build={build} onChange={onModel} onAddVehicle={() => goTo("tow")} />}
              {x.id === "tow" && (
                <div ref={towRef} className={styles.towBlock}>
                  <TowStep build={build} setBuild={setBuild} />
                  <TowPanel check={check} compact headingLevel={3} model={build.model} />
                  {!hasVehicle && (
                    <button type="button" className="btn btn-ghost" onClick={() => goTo("exterior")}>
                      Skip for now <Chevron dir="down" />
                    </button>
                  )}
                </div>
              )}
              {CATEGORIES.some((c) => c.id === x.id) && (
                <OptionStep category={x.id as (typeof CATEGORIES)[number]["id"]} build={build} onToggle={onToggle} />
              )}
              {x.id === "exterior" && <ColourPick id="paint" label="Custom body colour" value={build.paint} onChange={(paint) => setBuild({ paint })} />}
              {isExp && x.id === "interior" && <ColourPick id="trim" label="Custom interior colour" value={build.trim} onChange={(trim) => setBuild({ trim })} />}
              {x.id === "summary" && (
                <Summary
                  build={build}
                  enquireHref={enquireHref}
                  advisorHref={advisorHref}
                  reserveHref={reserveHref}
                  onSave={openSave}
                  onEditVehicle={() => goTo("tow")}
                  headingLevel={3}
                />
              )}

              {i < SECTIONS.length - 1 && (
                <button type="button" className={`btn btn-text ${styles.blockNext}`} onClick={() => goTo(SECTIONS[i + 1].id)}>
                  Next: {SECTIONS[i + 1].label} <Chevron dir="down" />
                </button>
              )}
            </section>
          ))}
        </div>
      </div>

      <div role="status" className={styles.toastWrap}>
        {notes && (
          <div className={`${styles.notes} ${styles.toast}`}>
            <ul>
              {notes.messages.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
            <div className={styles.notesActions}>
              <button
                type="button"
                className="btn btn-text"
                onClick={() => {
                  setBuildState(notes.undo);
                  setNotes(null);
                }}
              >
                Undo
              </button>
              <button type="button" className="btn btn-text" onClick={() => setNotes(null)}>
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ---------- Persistent bar ---------- */}
      <div className={styles.bar} role="region" aria-label="Build bar">
        <div className={styles.barDesk}>
          <div className={styles.barModel}>
            <span className={styles.barLabel}>Model</span>
            <strong>{build.model}</strong>
            <button type="button" className="btn btn-text" onClick={() => goTo("model")}>
              Change
            </button>
          </div>
          <button type="button" className={`btn btn-ghost ${styles.barBtn}`} onClick={openSave}>
            Save
          </button>
          <button
            type="button"
            className={`btn btn-ghost ${styles.barBtn}`}
            onClick={() => {
              setSavedList(readSaved());
              loadRef.current?.showModal();
            }}
          >
            Load
          </button>
          <span className={styles.barSpacer} />
          <div className={styles.barPrice}>
            <span className={styles.barLabel}>
              Indicative price <span className="tag tag-demo">Demo</span>
            </span>
            <strong>{t.price.toLocaleString("en-GB")}</strong>
          </div>
          <button type="button" className={styles.barTow} onClick={() => sheetRef.current?.showModal()}>
            <StateIcon state={check.state} size={18} />
            <span>{towLabel}</span>
          </button>
          <button type="button" className={`btn btn-ghost ${styles.barBtn}`} onClick={() => sheetRef.current?.showModal()}>
            Summary
          </button>
          <Link href={enquireHref} className={`btn ${styles.barBtn}`}>
            Enquire
          </Link>
        </div>

        <div className={styles.barMobile}>
          <button type="button" className={styles.barSheetBtn} onClick={() => sheetRef.current?.showModal()} aria-haspopup="dialog">
            <span className={styles.barMobPrice}>
              {build.model} · {t.price.toLocaleString("en-GB")} <span className={styles.demoMini}>demo</span>
            </span>
            <span className={`${styles.barMobTow} ${styles[`st_${check.state}`]}`}>
              <StateIcon state={check.state} size={16} />
              {towLabel}
            </span>
            <span className={styles.barMobOpen}>
              Summary <Chevron dir="up" size={14} />
            </span>
          </button>
          <div className={styles.barMobNav}>
            <span className={styles.barMobStep}>
              <span>
                {activeIndex + 1} of {SECTIONS.length}
              </span>
              <strong>{SECTIONS[activeIndex].label}</strong>
            </span>
            <Link href={enquireHref} className="btn">
              Enquire
            </Link>
          </div>
        </div>
      </div>

      {/* ---------- Summary sheet ---------- */}
      <dialog ref={sheetRef} className={styles.sheet} aria-labelledby="sheet-title" onClick={(e) => e.target === sheetRef.current && sheetRef.current?.close()}>
        <div className={styles.sheetInner}>
          <div className={styles.sheetHead}>
            <h2 id="sheet-title">Build Summary</h2>
            <button type="button" className={styles.closeBtn} onClick={() => sheetRef.current?.close()}>
              <Close />
              <span className="visually-hidden">Close summary</span>
            </button>
          </div>
          <Summary
            build={build}
            enquireHref={enquireHref}
            advisorHref={advisorHref}
                reserveHref={reserveHref}
            onSave={() => {
              sheetRef.current?.close();
              openSave();
            }}
            onEditVehicle={() => {
              sheetRef.current?.close();
              goTo("tow");
            }}
            headingLevel={3}
          />
        </div>
      </dialog>

      <KeepBuild
        ref={keepRef}
        model={build.model}
        code={shortCode(build)}
        hasVehicle={hasVehicle}
        reason={keepReason}
        onSaved={() => {
          keepRef.current?.close();
          const next = afterKeep.current;
          afterKeep.current = null;
          next?.();
        }}
        onClose={() => {
          // Closed without saving: do not ask again in this visit.
          if (!window.localStorage.getItem(EMAIL_KEY)) window.sessionStorage.setItem(DISMISSED, "1");
          const a = heldLink.current;
          heldLink.current = null;
          if (a) {
            passLink.current = true;
            a.click();
            passLink.current = false;
          }
        }}
      />

      {/* ---------- Start fresh or carry on ---------- */}
      <dialog ref={resumeRef} className={styles.modal} aria-labelledby="resume-title">
        <div className={styles.sheetHead}>
          <h2 id="resume-title">Welcome Back</h2>
        </div>
        <p>Carry on with a build you started, or begin a new one.</p>
        <ul className={styles.savedList}>
          {resume.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className={styles.savedItem}
                onClick={() => {
                  const b = decodeBuild(r.full);
                  if (b) setBuildState({ ...b, vehicleLoad: b.vehicleLoad ?? DEFAULT_BUILD.vehicleLoad });
                  visit.current = r.id;
                  resumeRef.current?.close();
                }}
              >
                <strong>{r.model}</strong>
                <span>
                  Indicative {r.price.toLocaleString("en-GB")} · {new Date(r.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.row}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setBuildState(DEFAULT_BUILD);
              resumeRef.current?.close();
            }}
          >
            Start a fresh configuration
          </button>
        </div>
      </dialog>

      {/* ---------- Save dialog ---------- */}
      <dialog ref={saveRef} className={styles.modal} aria-labelledby="save-title">
        <div className={styles.sheetHead}>
          <h2 id="save-title">Build Saved</h2>
          <button type="button" className={styles.closeBtn} onClick={() => saveRef.current?.close()}>
            <Close />
            <span className="visually-hidden">Close</span>
          </button>
        </div>
        <p>
          Your build code is <strong className={styles.bigCode}>{shortCode(build)}</strong>
        </p>
        <p className="hint">
          Prototype: the code is stored on this device only. In production a server would issue the code so it works anywhere and
          for an advisor. No sign-in is needed.
        </p>
        <div className="field">
          <label htmlFor="share-link">{isArtifact ? "Full build code (paste into Load on any device)" : "Share link"}</label>
          <input id="share-link" className="input" readOnly value={share} onFocus={(e) => e.currentTarget.select()} />
        </div>
        <div className={styles.row}>
          <button
            type="button"
            className="btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(share);
                setCopied(true);
              } catch {
                setCopied(false);
                document.getElementById("share-link")?.focus();
              }
            }}
          >
            {isArtifact ? "Copy code" : "Copy link"}
          </button>
          <span role="status" className={styles.savedNote}>
            {copied ? (isArtifact ? "Code copied." : "Link copied.") : ""}
          </span>
        </div>
      </dialog>

      {/* ---------- Load dialog ---------- */}
      <dialog ref={loadRef} className={styles.modal} aria-labelledby="load-title">
        <div className={styles.sheetHead}>
          <h2 id="load-title">Load A Build</h2>
          <button type="button" className={styles.closeBtn} onClick={() => loadRef.current?.close()}>
            <Close />
            <span className="visually-hidden">Close</span>
          </button>
        </div>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!loadCode.trim()) {
              setLoadError("Enter a build code.");
              return;
            }
            doLoad(loadCode);
          }}
          className={styles.loadForm}
        >
          <div className="field">
            <label htmlFor="load-code">Build code</label>
            <input
              id="load-code"
              className="input"
              value={loadCode}
              onChange={(e) => setLoadCode(e.target.value)}
              aria-invalid={loadError ? true : undefined}
              aria-describedby={loadError ? "load-code-err" : undefined}
              autoComplete="off"
              spellCheck={false}
            />
            {loadError && (
              <p id="load-code-err" className="error">
                {loadError}
              </p>
            )}
          </div>
          <button type="submit" className="btn">
            Load build
          </button>
        </form>
        {savedList.length > 0 && (
          <>
            <h3 className={styles.savedTitle}>Saved on this device</h3>
            <ul className={styles.savedList}>
              {savedList.map((s) => (
                <li key={s.code}>
                  <button type="button" className={styles.savedItem} onClick={() => doLoad(s.code)}>
                    <strong>{s.code}</strong>
                    <span>
                      {s.model}, saved {s.at}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </dialog>
    </div>
  );
}
