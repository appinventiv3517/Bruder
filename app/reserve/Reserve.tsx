"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Build, DEFAULT_BUILD, STORAGE_KEY, TOW_LABELS, decodeBuild, encodeBuild, normaliseForModel, shortCode, totals, towCheck, vehicleRatings } from "@/lib/build";
import { MODELS, ModelId, formatMass, standardOptions } from "@/lib/data";
import { imageFor } from "@/lib/assets";
import { subjectFor } from "@/lib/subjects";
import { CAPTURE, TIMEFRAMES, logLead, scoreLead } from "@/lib/leads";
import { DEPOSITS, RESERVATIONS_KEY, TERMS, buildWindow, callIcs, money, nextBusinessDay, reservationFor } from "@/lib/reserve";
import { useRegion } from "@/components/RegionProvider";
import { StateIcon } from "@/components/Icons";
import { CountUp } from "@/components/CountUp";
import { useStickyFit } from "@/lib/useStickyFit";
import styles from "./reserve.module.css";

/*
 * Reserve a build slot: a refundable reservation for one specific build.
 *
 * Four steps: the build (locked, as configured), contact details, payment and
 * confirmation. DEMO throughout: no payment is taken, nothing is sent, and the
 * reservation number, queue place and build window are placeholders. On a
 * live site the payment step hands over to the payment provider's hosted
 * page, so card details never touch Bruder's site.
 */

const STEPS = [
  { id: "build", label: "Your build" },
  { id: "details", label: "Your details" },
  { id: "pay", label: "Reserve" },
  { id: "done", label: "Confirmed" },
] as const;

const CALL_TIMES = ["Morning", "Afternoon", "Evening"];
const METHODS = [
  { id: "card", label: "Card", line: "Visa, Mastercard or American Express" },
  { id: "apple", label: "Apple Pay", line: "On a supported device" },
  { id: "google", label: "Google Pay", line: "On a supported device" },
] as const;

type Details = { name: string; email: string; phone: string; timeframe: string; callTime: string };

const modelBuild = (id: ModelId): Build => ({ ...DEFAULT_BUILD, model: id, options: normaliseForModel(standardOptions(), id), vehicleId: undefined });

export function Reserve() {
  const params = useSearchParams();
  const { region } = useRegion();
  const deposit = DEPOSITS[region.id];
  const fee = money(deposit.amount, deposit.currency);

  // The build: from the link, a model from the link, or the one in progress.
  const linkBuild = useMemo(() => {
    const b = params.get("b");
    if (b) return decodeBuild(b);
    const m = MODELS.find((x) => x.id === params.get("model"));
    return m ? modelBuild(m.id) : null;
  }, [params]);
  const fromModelOnly = !params.get("b") && !!params.get("model");
  const [saved, setSaved] = useState<Build | null>(null);
  const [build, setBuild] = useState<Build | null>(linkBuild);
  const [standardOnly, setStandardOnly] = useState(fromModelOnly);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setSaved(JSON.parse(raw) as Build);
    } catch {
      /* no build in progress */
    }
  }, []);

  const [step, setStep] = useState(0);
  const [d, setD] = useState<Details>({ name: "", email: "", phone: "", timeframe: "", callTime: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Details | "terms", string>>>({});
  const [agreed, setAgreed] = useState(false);
  const [method, setMethod] = useState<(typeof METHODS)[number]["id"]>("card");
  const [paying, setPaying] = useState<0 | 1 | 2>(0);
  const [done, setDone] = useState<{ number: string; place: number; at: Date } | null>(null);

  const headRef = useRef<HTMLHeadingElement>(null);
  const reduced = useRef(false);
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const go = (n: number) => {
    setStep(n);
    requestAnimationFrame(() => {
      const h = headRef.current;
      if (!h) return;
      h.focus({ preventScroll: true });
      // Bring the new step's heading into view when it is off screen or low down.
      const r = h.getBoundingClientRect();
      if (r.top < 80 || r.top > window.innerHeight * 0.55) h.scrollIntoView({ behavior: reduced.current ? "auto" : "smooth", block: "start" });
    });
  };

  const check = build ? towCheck(build) : null;
  const flagged = !!check && check.state !== "ok" && !!check.vehicle;

  const validDetails = () => {
    const e: typeof errors = {};
    if (!d.name.trim()) e.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) e.email = "Enter an email address, for example name@example.com.";
    if (d.phone.replace(/\D/g, "").length < 6) e.phone = "Enter a phone number, so your advisor can call.";
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => document.getElementById(`rs-${Object.keys(e)[0]}`)?.focus());
      return false;
    }
    return true;
  };

  const pay = () => {
    if (!agreed) {
      setErrors({ terms: "Confirm that you have read the reservation terms." });
      requestAnimationFrame(() => document.getElementById("rs-terms")?.focus());
      return;
    }
    setErrors({});
    const finish = () => {
      if (!build) return;
      const at = new Date();
      const r = reservationFor(encodeBuild(build), at);
      setDone({ ...r, at });
      const s = scoreLead("reserve", { timeframe: d.timeframe, hasBuild: true, hasVehicle: !!check?.vehicle });
      logLead({
        capture: "reserve",
        tier: s.tier,
        score: s.score,
        track: flagged ? `${CAPTURE.reserve.track}, tow match review` : CAPTURE.reserve.track,
        route: deposit.team,
        region: region.id,
        model: build.model,
        context: `${r.number}, ${shortCode(build)}, ${fee}`,
        at: at.toISOString(),
      });
      try {
        const all = JSON.parse(window.localStorage.getItem(RESERVATIONS_KEY) || "[]");
        all.unshift({ number: r.number, code: encodeBuild(build), model: build.model, deposit: fee, region: region.id, flagged, at: at.toISOString() });
        window.localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(all.slice(0, 10)));
      } catch {
        /* storage unavailable: the confirmation still shows */
      }
      setPaying(0);
      go(3);
    };
    if (reduced.current) return finish();
    setPaying(1);
    window.setTimeout(() => setPaying(2), 1100);
    window.setTimeout(finish, 2300);
  };

  return (
    <div className={styles.page} data-fx="off">
      <div className={`container ${styles.head}`}>
        <div>
          <p className="eyebrow">Reserve</p>
          <h1 className={styles.title}>
            Reserve Your
            <br />
            Build Slot
          </h1>
        </div>
        <div className={styles.headSide}>
          <p className="lede">
            Hold a place in the build queue for your Bruder with a refundable {fee} reservation. A named advisor calls within one
            business day to take it from there.
          </p>
          <p className={styles.demoBar}>
            <span className="tag tag-demo">Demo</span> A prototype of the flow. No payment is taken and nothing is sent.
          </p>
        </div>
      </div>

      {!build ? (
        <Chooser saved={saved} onPick={(b, std) => { setBuild(b); setStandardOnly(std); }} />
      ) : (
        <div id="reserve-flow" className={`container ${styles.flow}`}>
          <Stepper step={step} />

          <div className={styles.grid}>
            <div className={styles.main}>
              {step === 0 && (
                <Panel key="build" title="Your Build" headRef={headRef} lead="Reserved exactly as configured. To change it, edit the build first.">
                  <LockedBuild build={build} />
                  {standardOnly && (
                    <p className={styles.note}>
                      This is the standard {build.model}. You can reserve it now and refine the specification with your advisor before you sign,
                      or{" "}
                      <Link href={`/configure?model=${build.model}`} className="btn btn-text">
                        configure it first
                      </Link>
                      .
                    </p>
                  )}
                  {flagged && check && (
                    <p className={styles.flag} data-state={check.state}>
                      <StateIcon state={check.state} size={18} />
                      <span>
                        <strong>{TOW_LABELS[check.state]}.</strong> You can still reserve. Your reservation is flagged so your advisor reviews the
                        tow match with you before you sign the build specification.
                      </span>
                    </p>
                  )}
                  <div className={styles.actions}>
                    <button type="button" className="btn" onClick={() => go(1)}>
                      Continue
                      <Arrow />
                    </button>
                    <Link href={`/configure?b=${encodeURIComponent(encodeBuild(build))}`} className="btn btn-text">
                      Edit the build
                    </Link>
                  </div>
                </Panel>
              )}

              {step === 1 && (
                <Panel key="details" title="Your Details" headRef={headRef} lead={`So ${deposit.team} can call you within one business day.`}>
                  <form
                    className={styles.form}
                    noValidate
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (validDetails()) go(2);
                    }}
                  >
                    <Field id="rs-name" label="Full name" err={errors.name} value={d.name} onChange={(v) => setD({ ...d, name: v })} autoComplete="name" i={0} />
                    <div className={styles.pair}>
                      <Field id="rs-email" label="Email" type="email" err={errors.email} value={d.email} onChange={(v) => setD({ ...d, email: v })} autoComplete="email" i={1} />
                      <Field id="rs-phone" label="Phone" type="tel" err={errors.phone} value={d.phone} onChange={(v) => setD({ ...d, phone: v })} autoComplete="tel" i={2} />
                    </div>
                    <Chips legend="Best time to call (optional)" name="rs-call" options={CALL_TIMES.map((x) => ({ id: x, label: x }))} value={d.callTime} onChange={(v) => setD({ ...d, callTime: v })} i={3} />
                    <Chips legend="When would you like to take delivery? (optional)" name="rs-when" options={TIMEFRAMES} value={d.timeframe} onChange={(v) => setD({ ...d, timeframe: v })} i={4} />
                    <div className={styles.actions}>
                      <button type="submit" className="btn">
                        Continue to reserve
                        <Arrow />
                      </button>
                      <button type="button" className="btn btn-text" onClick={() => go(0)}>
                        Back
                      </button>
                    </div>
                  </form>
                </Panel>
              )}

              {step === 2 && (
                <Panel key="pay" title="Reserve" headRef={headRef} lead="Read the terms, choose how to pay, and your slot is held.">
                  <section className={styles.terms} aria-labelledby="terms-title">
                    <h3 id="terms-title" className={styles.subTitle}>
                      Reservation terms <span className="tag tag-verify">Copy to verify</span>
                    </h3>
                    <ul>
                      {TERMS.map((t, i) => (
                        <li key={t} style={{ "--i": i } as CSSProperties}>
                          <Tick />
                          {t}
                        </li>
                      ))}
                    </ul>
                    {deposit.channel === "dealer" && (
                      <p className={styles.note}>In {region.label}, your reservation is passed to your appointed dealer, who confirms the build with a Bruder advisor.</p>
                    )}
                    <label className={styles.agree}>
                      <input id="rs-terms" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} aria-invalid={!!errors.terms || undefined} aria-describedby={errors.terms ? "rs-terms-err" : undefined} />
                      <span className={styles.box} aria-hidden="true" />
                      <span>I have read the reservation terms.</span>
                    </label>
                    {errors.terms && (
                      <p id="rs-terms-err" className={styles.err}>
                        {errors.terms}
                      </p>
                    )}
                  </section>

                  <fieldset className={styles.methods}>
                    <legend className={styles.subTitle}>How you will pay</legend>
                    <div className={styles.methodList}>
                      {METHODS.map((m, i) => (
                        <label key={m.id} className={styles.method} style={{ "--i": i } as CSSProperties}>
                          <input type="radio" name="rs-method" checked={method === m.id} onChange={() => setMethod(m.id)} />
                          <span className={styles.methodName}>{m.label}</span>
                          <span className={styles.methodLine}>{m.line}</span>
                        </label>
                      ))}
                    </div>
                    <p className={styles.secure}>
                      <Lock /> On the live site this opens the payment provider&rsquo;s secure page. Card details never touch Bruder&rsquo;s site.
                    </p>
                  </fieldset>

                  <div className={styles.actions}>
                    <button type="button" className={`btn ${styles.payBtn}`} onClick={pay} disabled={paying > 0} aria-describedby="rs-demo">
                      {paying === 0 && (
                        <>
                          Reserve for {fee}
                          <Arrow />
                        </>
                      )}
                      {paying > 0 && (
                        <span className={styles.paying}>
                          <span className={styles.spinner} aria-hidden="true" />
                          {paying === 1 ? "Opening the secure payment page" : "Confirming your slot"}
                        </span>
                      )}
                    </button>
                    <button type="button" className="btn btn-text" onClick={() => go(1)} disabled={paying > 0}>
                      Back
                    </button>
                  </div>
                  <p id="rs-demo" className={styles.demoNote}>
                    Demo. No payment is taken. The button shows what happens next.
                  </p>
                  <p className="visually-hidden" role="status" aria-live="polite">
                    {paying === 1 ? "Opening the secure payment page." : paying === 2 ? "Confirming your slot." : ""}
                  </p>
                </Panel>
              )}

              {step === 3 && done && (
                <Confirmation build={build} done={done} flagged={flagged} name={d.name} headRef={headRef} />
              )}
            </div>

            <Summary build={build} step={step} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Stepper({ step }: { step: number }) {
  return (
    <ol className={styles.stepper} style={{ "--p": step / (STEPS.length - 1) } as CSSProperties} aria-label="Reservation steps">
      {STEPS.map((s, i) => (
        <li key={s.id} className={i < step ? styles.stepDone : i === step ? styles.stepNow : ""} aria-current={i === step ? "step" : undefined}>
          <span className={styles.stepDot} aria-hidden="true">
            {i < step ? <Tick /> : i + 1}
          </span>
          <span className={styles.stepLabel}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

function Panel({ title, lead, headRef, children }: { title: string; lead?: string; headRef: React.Ref<HTMLHeadingElement>; children: ReactNode }) {
  return (
    <section className={styles.panel} aria-labelledby="rs-step-title">
      <h2 id="rs-step-title" ref={headRef} tabIndex={-1} className={styles.panelTitle}>
        {title}
      </h2>
      {lead && <p className={styles.panelLead}>{lead}</p>}
      {children}
    </section>
  );
}

function LockedBuild({ build }: { build: Build }) {
  const { region } = useRegion();
  const t = totals(build);
  const check = towCheck(build);
  const veh = vehicleRatings(build);
  const rows: [string, ReactNode][] = [
    ["Model", build.model],
    ["Build code", shortCode(build)],
    ["Options", t.opts.filter((o) => !o.standard).length ? `${t.opts.filter((o) => !o.standard).length} added to the standard build` : "Standard build"],
    ["Estimated tare", formatMass(t.buildTare, region.units)],
    ["Indicative price", `${t.price.toLocaleString("en-GB")} demo units`],
    ["Tow vehicle", veh ? veh.label : "Not added. Your advisor checks it with you."],
    [
      "Tow check",
      <span key="tc" className={styles.towState} data-state={check.vehicle ? check.state : "none"}>
        <StateIcon state={check.state} size={16} /> {check.vehicle ? TOW_LABELS[check.state] : "Trailer rating only"}
      </span>,
    ],
  ];
  return (
    <div className={styles.locked} role="group" aria-labelledby="rs-locked">
      <div className={styles.lockedHead}>
        <p id="rs-locked" className={styles.lockedTitle}>
          <span className={styles.lockAnim}>
            <Lock />
          </span>
          Locked to this build
        </p>
        <span className="tag tag-demo">Demo data</span>
      </div>
      <dl className={styles.lockedList}>
        {rows.map(([k, v], i) => (
          <div key={k} style={{ "--i": i } as CSSProperties}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Summary({ build, step }: { build: Build; step: number }) {
  const { region } = useRegion();
  const deposit = DEPOSITS[region.id];
  const t = totals(build);
  const img = imageFor(build.model);
  const sub = subjectFor(img.file);
  const pos = sub ? `${Math.round(((sub.box[0] + sub.box[2]) / 2) * 100)}% ${Math.round(((sub.box[1] + sub.box[3]) / 2) * 100)}%` : undefined;
  const ref = useStickyFit<HTMLElement>();
  return (
    <aside ref={ref} className={styles.summary} aria-label="Reservation summary">
      <div className={styles.sumPhoto}>{img.src && <Image src={img.src} alt="" fill sizes="(max-width: 1000px) 100vw, 30vw" style={{ objectPosition: pos }} />}</div>
      <p className={styles.sumRep}>Representative image</p>
      <div className={styles.sumBody}>
        <p className={styles.sumModel}>{build.model}</p>
        <p className={styles.sumLine}>{t.model.line}</p>
        <dl className={styles.sumList}>
          <div>
            <dt>Build code</dt>
            <dd>{shortCode(build)}</dd>
          </div>
          <div>
            <dt>Indicative price</dt>
            <dd>{t.price.toLocaleString("en-GB")} demo units</dd>
          </div>
          <div>
            <dt>Expected build window</dt>
            <dd>{buildWindow(build.model)}</dd>
          </div>
          <div className={styles.sumDue}>
            <dt>{step === 3 ? "Reserved" : "Due today"}</dt>
            <dd>{money(deposit.amount, deposit.currency)}</dd>
          </div>
        </dl>
        <ul className={styles.sumPromises}>
          <li>
            <Tick /> Fully refundable until you sign the build specification
          </li>
          <li>
            <Tick /> Credited in full against the final price
          </li>
          <li>
            <Tick /> A named advisor calls within one business day
          </li>
        </ul>
        <p className={styles.sumRegion}>
          Reserving in <strong>{region.id === "global" ? "Global, in Australian dollars" : region.label}</strong>. The amount follows the region in the
          top bar. Window and amounts are demo placeholders.
        </p>
      </div>
    </aside>
  );
}

function Confirmation({ build, done, flagged, name, headRef }: { build: Build; done: { number: string; place: number; at: Date }; flagged: boolean; name: string; headRef: React.Ref<HTMLHeadingElement> }) {
  const { region } = useRegion();
  const deposit = DEPOSITS[region.id];
  const call = nextBusinessDay(done.at);
  const callText = call.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const code = encodeBuild(build);
  const first = name.trim().split(/\s+/)[0];

  const download = (filename: string, body: string, type: string) => {
    const url = URL.createObjectURL(new Blob([body], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const sheet = () => {
    const t = totals(build);
    const veh = vehicleRatings(build);
    const check = towCheck(build);
    const rows = t.opts.map((o) => `<tr><td>${o.label}${o.standard ? " (standard)" : ""}</td><td>${o.mass ? `+${formatMass(o.mass, region.units)}` : ""}</td><td>${o.price ? `+${o.price.toLocaleString("en-GB")}` : "Included"}</td></tr>`).join("");
    return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>${build.model} build sheet, ${done.number}</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#111}h1{letter-spacing:.08em;text-transform:uppercase;font-weight:400}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:.4rem 0;border-bottom:1px solid #ddd}small{color:#666}</style></head><body>
<p><small>DEMO build sheet from a prototype. Demo data, not a quote or a contract.</small></p>
<h1>${build.model}</h1>
<p>Reservation ${done.number}, ${done.at.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}<br>Build code ${shortCode(build)} (${code})<br>Reserved for ${money(deposit.amount, deposit.currency)}, refundable until the build specification is signed</p>
<p>Expected build window: ${buildWindow(build.model, done.at)}<br>Tow vehicle: ${veh ? veh.label : "not added"}<br>Tow check: ${check.vehicle ? TOW_LABELS[check.state] : "trailer rating only"}${flagged ? " (flagged for advisor review)" : ""}</p>
<table><thead><tr><th>Item</th><th>Mass</th><th>Price</th></tr></thead><tbody><tr><td>${build.model} base</td><td>${formatMass(t.model.tare, region.units)}</td><td>${t.model.basePrice.toLocaleString("en-GB")}</td></tr>${rows}</tbody>
<tfoot><tr><th>Estimated build tare</th><th>${formatMass(t.buildTare, region.units)}</th><th></th></tr><tr><th>Indicative price (demo units)</th><th></th><th>${t.price.toLocaleString("en-GB")}</th></tr></tfoot></table>
<p><small>Demo ratings and a demo method. The tow check is a guide, not a safety or legal certification.</small></p></body></html>`;
  };

  const next = [
    { t: "Reserved", d: `Today. Your place in the ${build.model} queue is held.`, now: true },
    { t: "Advisor call", d: `By ${callText}, from ${deposit.team}.${flagged ? " Your tow match is reviewed on this call." : ""}` },
    { t: "Build specification signed", d: "Your reservation is refundable until this point." },
    { t: "Build window", d: `Expected ${buildWindow(build.model, done.at)}.` },
    { t: "Handover", d: "From the factory or your local team, with a full walkthrough." },
  ];

  return (
    <section className={`${styles.panel} ${styles.done}`} aria-labelledby="rs-step-title">
      <div className={styles.seal} aria-hidden="true">
        <svg viewBox="0 0 64 64" width="64" height="64">
          <circle cx="32" cy="32" r="29" className={styles.sealRing} />
          <path d="M20 33.5l8 8 16-17" className={styles.sealTick} />
        </svg>
      </div>
      <h2 id="rs-step-title" ref={headRef} tabIndex={-1} className={styles.panelTitle}>
        {first ? `${first}, Your Slot Is Held` : "Your Slot Is Held"}
      </h2>
      <p className={styles.panelLead}>
        Your {build.model} is reserved. A confirmation would be emailed to you on the live site.
      </p>

      <div className={styles.number}>
        <span className={styles.numberLabel}>Reservation number</span>
        <strong className={styles.numberValue} aria-label={done.number}>
          {done.number.split("").map((c, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties} aria-hidden="true">
              {c}
            </span>
          ))}
        </strong>
        <span className="tag tag-verify">Placeholder</span>
      </div>

      <div className={styles.facts}>
        <div style={{ "--i": 0 } as CSSProperties}>
          <span className={styles.factLabel}>Place in the {build.model} queue</span>
          <span className={styles.factValue}>
            <CountUp value={done.place} duration={1200} />
          </span>
        </div>
        <div style={{ "--i": 1 } as CSSProperties}>
          <span className={styles.factLabel}>Expected build window</span>
          <span className={styles.factValue}>{buildWindow(build.model, done.at)}</span>
        </div>
        <div style={{ "--i": 2 } as CSSProperties}>
          <span className={styles.factLabel}>Advisor call by</span>
          <span className={styles.factValue}>{callText}</span>
        </div>
      </div>
      <p className={styles.demoNote}>Queue place, window and number are demo placeholders. A live site issues them from Bruder&rsquo;s systems.</p>

      {flagged && (
        <p className={styles.flag} data-state="check">
          <StateIcon state="check" size={18} />
          <span>Flagged for review. Your advisor goes through the tow match with you before you sign the build specification.</span>
        </p>
      )}

      <h3 className={styles.subTitle}>What happens next</h3>
      <ol className={styles.timeline}>
        {next.map((n, i) => (
          <li key={n.t} className={n.now ? styles.tlNow : ""} style={{ "--i": i } as CSSProperties}>
            <span className={styles.tlDot} aria-hidden="true" />
            <strong>{n.t}</strong>
            <span>{n.d}</span>
          </li>
        ))}
      </ol>

      <div className={styles.doneActions}>
        <button type="button" className="btn" onClick={() => download(`bruder-call-${done.number}.ics`, callIcs(call, build.model, done.number), "text/calendar")}>
          Add the call to your calendar
        </button>
        <Link href={`/enquire?intent=viewing&model=${build.model}&b=${encodeURIComponent(code)}`} className="btn btn-ghost">
          Book a factory or showroom viewing
        </Link>
        <button type="button" className="btn btn-ghost" onClick={() => download(`bruder-${build.model}-${done.number}.html`, sheet(), "text/html")}>
          Download the build sheet
        </button>
      </div>
      <p className={styles.demoNote}>
        Changed your mind? Ask your advisor and the reservation is refunded in full, until you sign the build specification.
      </p>
    </section>
  );
}

function Chooser({ saved, onPick }: { saved: Build | null; onPick: (b: Build, standard: boolean) => void }) {
  return (
    <div className={`container ${styles.chooser}`}>
      <h2 className={styles.panelTitle}>Which Build Would You Like To Reserve?</h2>
      {saved && (
        <button type="button" className={styles.savedPick} onClick={() => onPick(saved, false)}>
          <span className={styles.savedLabel}>Your build in progress</span>
          <span className={styles.savedModel}>{saved.model}</span>
          <span className={styles.savedCode}>{shortCode(saved)}</span>
          <span className={styles.savedGo}>
            Reserve this build <Arrow />
          </span>
        </button>
      )}
      <p className={styles.panelLead}>{saved ? "Or reserve a standard build and refine it with your advisor." : "Reserve a standard build and refine it with your advisor, or configure one first."}</p>
      <ul className={styles.models}>
        {MODELS.map((m, i) => {
          const img = imageFor(m.id);
          const sub = subjectFor(img.file);
          const pos = sub ? `${Math.round(((sub.box[0] + sub.box[2]) / 2) * 100)}% ${Math.round(((sub.box[1] + sub.box[3]) / 2) * 100)}%` : undefined;
          return (
            <li key={m.id} style={{ "--i": i } as CSSProperties}>
              <button type="button" className={styles.modelPick} onClick={() => onPick(modelBuild(m.id), true)}>
                <span className={styles.modelPhoto}>{img.src && <Image src={img.src} alt="" fill sizes="(max-width: 700px) 50vw, 20vw" style={{ objectPosition: pos }} />}</span>
                <span className={styles.modelName}>{m.id}</span>
                <span className={styles.modelMeta}>Build window {buildWindow(m.id)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p>
        <Link href="/configure" className="btn btn-text">
          Configure a build first
        </Link>
      </p>
    </div>
  );
}

function Field({ id, label, value, onChange, err, type = "text", autoComplete, i }: { id: string; label: string; value: string; onChange: (v: string) => void; err?: string; type?: string; autoComplete?: string; i: number }) {
  return (
    <div className={`field ${styles.rise}`} style={{ "--i": i } as CSSProperties}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} className="input" value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} aria-invalid={!!err || undefined} aria-describedby={err ? `${id}-err` : undefined} />
      {err && (
        <p id={`${id}-err`} className={styles.err}>
          {err}
        </p>
      )}
    </div>
  );
}

function Chips({ legend, name, options, value, onChange, i }: { legend: string; name: string; options: { id: string; label: string }[]; value: string; onChange: (v: string) => void; i: number }) {
  return (
    <fieldset className={`${styles.chipSet} ${styles.rise}`} style={{ "--i": i } as CSSProperties}>
      <legend>{legend}</legend>
      <div className={styles.chips}>
        {options.map((o) => (
          <label key={o.id} className={styles.chip}>
            <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} onClick={() => value === o.id && onChange("")} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Arrow() {
  return (
    <span className={styles.arrow} aria-hidden="true">
      &rarr;
    </span>
  );
}

function Tick() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" focusable="false" className={styles.tick}>
      <path d="M3 8.5l3 3 7-7" />
    </svg>
  );
}

function Lock() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" focusable="false" className={styles.lock}>
      <rect x="3" y="7" width="10" height="7" />
      <path className={styles.shackle} d="M5.5 7V5a2.5 2.5 0 015 0v2" />
    </svg>
  );
}
