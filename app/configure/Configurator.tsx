"use client";

import Link from "next/link";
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
import { CATEGORIES, ModelId, modelById, optionById } from "@/lib/data";
import { Chevron, Close, StateIcon } from "@/components/Icons";
import { useRegion } from "@/components/RegionProvider";
import { Stage } from "./Stage";
import { ModelStep } from "./ModelStep";
import { OptionStep } from "./OptionStep";
import { TowStep } from "./TowStep";
import { TowPanel } from "./TowPanel";
import { Summary } from "./Summary";
import styles from "./configure.module.css";

type StepId = "model" | (typeof CATEGORIES)[number]["id"] | "summary";

/*
 * The tow vehicle is chosen before the build, not as a step of its own: the
 * model step checks each model against it, and every step after the model
 * waits until a vehicle is selected. The vehicle is chosen, and changed, in
 * the Tow Check panel under the stage.
 */
const STEPS: Array<{ id: StepId; label: string; intro: string }> = [
  { id: "model", label: "Model", intro: "Choose a model, then your tow vehicle. Each model is checked against it." },
  ...CATEGORIES.map((c) => ({ id: c.id as StepId, label: c.label, intro: c.intro })),
  { id: "summary", label: "Summary", intro: "Your build, its mass and indicative price, and the tow check." },
];

interface Saved {
  code: string;
  full: string;
  model: ModelId;
  at: string;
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
      // Straight to the exterior only when a tow vehicle is already known.
      if (base.vehicleId || base.manual) setStep(1);
    }
    if (next) setBuildState(next);
    setSavedList(readSaved());
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const setBuild = useCallback((patch: Partial<Build>) => setBuildState((b) => ({ ...b, ...patch })), []);

  const hasVehicle = !!check.vehicle;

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

  // A build without a vehicle cannot sit past the model step, for example after
  // the vehicle is removed or a saved build without one is loaded.
  useEffect(() => {
    if (!ready || hasVehicle || step === 0) return;
    const back = step;
    setStep(0);
    openPicker(back);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasVehicle, ready]);

  const goTo = (i: number) => {
    const target = Math.max(0, Math.min(STEPS.length - 1, i));
    // Every step after the model waits for a tow vehicle.
    if (target > 0 && !hasVehicle) {
      openPicker(target);
      return;
    }
    setStep(target);
    setPending(null);
    setNotes(null);
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: "nearest" });
      if (window.matchMedia("(max-width: 999px)").matches) {
        document.getElementById("config-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  };

  const onToggle = (id: string) => {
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

  const current = STEPS[step];
  const stepNo = `Step ${step + 1} of ${STEPS.length}`;

  return (
    <div className={styles.shell} data-fx="off">
      <h1 className="visually-hidden">Configure your Bruder</h1>
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announce}
      </p>

      <div className={styles.layout}>
        <div className={styles.stageCol}>
          <Stage build={build} focusOption={lastOption} onJump={(id) => goTo(STEPS.findIndex((st) => st.id === id))} />
          <div className={`${styles.stageTow} ${picker ? styles.stageTowOpen : ""}`}>
            <div ref={towRef} id="tow-check" className={styles.towAnchor}>
              <TowPanel
                check={check}
                compact
                headingLevel={2}
                model={build.model}
                onAddVehicle={picker ? undefined : () => openPicker(null)}
                onChangeVehicle={picker ? undefined : () => openPicker(null)}
              >
                {picker && (
                  <div className={`${styles.towPick} ${pending != null && !hasVehicle ? styles.towPickGate : ""}`}>
                    <h3 ref={promptRef} tabIndex={-1} className={styles.towPickTitle}>
                      {hasVehicle ? "Your tow vehicle" : "Select your tow vehicle"}
                    </h3>
                    <p className={styles.towPickIntro}>
                      {pending != null && !hasVehicle
                        ? `The ${build.model} is checked against your tow vehicle before you configure it. Select it from the list or enter its ratings to continue to ${STEPS[pending].label}.`
                        : "The build is checked against its ratings and your planned load."}
                    </p>
                    <TowStep build={build} setBuild={setBuild} />
                    <div className={styles.row}>
                      {hasVehicle && pending != null ? (
                        <button
                          type="button"
                          className="btn"
                          onClick={() => {
                            setPicker(false);
                            goTo(pending);
                          }}
                        >
                          Continue to {STEPS[pending].label} <Chevron />
                        </button>
                      ) : (
                        hasVehicle && (
                          <button type="button" className="btn" onClick={() => setPicker(false)}>
                            Done
                          </button>
                        )
                      )}
                    </div>
                  </div>
                )}
              </TowPanel>
            </div>
          </div>
        </div>

        <div className={styles.panel} id="config-panel">
          <nav aria-label="Configurator steps" className={styles.steps}>
            <ol>
              {STEPS.map((s, i) => (
                <li key={s.id}>
                  <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => goTo(i)}>
                    <span className={styles.stepNum} aria-hidden="true">
                      {i + 1}
                    </span>
                    {s.label}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className={styles.panelBody}>
            <p className={styles.stepCount}>{stepNo}</p>
            <h2 ref={headingRef} tabIndex={-1} className={styles.stepTitle}>
              {current.label}
            </h2>
            <p className={styles.stepIntro}>{current.intro}</p>

            <div role="status" className={styles.notesWrap}>
              {notes && (
                <div className={styles.notes}>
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

            {current.id === "model" && <ModelStep build={build} onChange={onModel} onAddVehicle={() => openPicker(STEPS.length > 1 ? 1 : null)} />}
            {CATEGORIES.some((c) => c.id === current.id) && (
              <OptionStep category={current.id as (typeof CATEGORIES)[number]["id"]} build={build} onToggle={onToggle} />
            )}
            {current.id === "summary" && (
              <Summary
                build={build}
                enquireHref={enquireHref}
                advisorHref={advisorHref}
                reserveHref={reserveHref}
                onSave={openSave}
                onEditVehicle={() => openPicker(null)}
                headingLevel={3}
              />
            )}

            <div className={styles.stepNav}>
              <button type="button" className="btn btn-ghost" onClick={() => goTo(step - 1)} disabled={step === 0}>
                <Chevron dir="left" /> Back
              </button>
              {step < STEPS.length - 1 ? (
                <button type="button" className="btn" onClick={() => goTo(step + 1)}>
                  Next: {STEPS[step + 1].label} <Chevron />
                </button>
              ) : (
                <Link href={enquireHref} className="btn">
                  Enquire with this build
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Persistent bar ---------- */}
      <div className={styles.bar} role="region" aria-label="Build bar">
        <div className={styles.barDesk}>
          <div className={styles.barModel}>
            <span className={styles.barLabel}>Model</span>
            <strong>{build.model}</strong>
            <button type="button" className="btn btn-text" onClick={() => goTo(0)}>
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
            <span>{TOW_LABELS[check.state]}</span>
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
              {TOW_LABELS[check.state]}
            </span>
            <span className={styles.barMobOpen}>
              Summary <Chevron dir="up" size={14} />
            </span>
          </button>
          <div className={styles.barMobNav}>
            <button type="button" className="btn btn-ghost" onClick={() => goTo(step - 1)} disabled={step === 0} aria-label={step > 0 ? `Back to ${STEPS[step - 1].label}` : "Back"}>
              <Chevron dir="left" />
              <span className="visually-hidden">Back</span>
            </button>
            <span className={styles.barMobStep}>
              <span>{stepNo}</span>
              <strong>{current.label}</strong>
            </span>
            {step < STEPS.length - 1 ? (
              <button type="button" className="btn" onClick={() => goTo(step + 1)}>
                Next <Chevron />
              </button>
            ) : (
              <Link href={enquireHref} className="btn">
                Enquire
              </Link>
            )}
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
              openPicker(null);
            }}
            headingLevel={3}
          />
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
