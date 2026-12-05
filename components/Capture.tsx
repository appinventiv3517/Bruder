"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CAPTURE, CaptureId, LeadRecord, TIMEFRAMES, logLead, scoreLead } from "@/lib/leads";
import { REGION_CONTENT } from "@/lib/regions";
import { useRegion } from "./RegionProvider";
import { StateIcon } from "./Icons";
import styles from "./Capture.module.css";

interface FormProps {
  id: CaptureId;
  model?: string;
  /** Extra context sent with the lead, such as a build code or tow result. */
  context?: string;
  hasBuild?: boolean;
  hasVehicle?: boolean;
  /** Compact single-line layout for cold capture points. */
  inline?: boolean;
  onDone?: () => void;
}

/** One short form for every rung of the intent ladder. Nothing is sent. */
export function CaptureForm({ id, model, context, hasBuild, hasVehicle, inline }: FormProps) {
  const p = CAPTURE[id];
  const { region } = useRegion();
  const uid = useId();
  const f = (k: string) => `${uid}-${k}`;
  const [v, setV] = useState({ name: "", email: "", phone: "", timeframe: "", tourFormat: "person", message: "", consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<LeadRecord | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const doneRef = useRef<HTMLDivElement>(null);

  const set = (k: keyof typeof v, val: string | boolean) => {
    setV((x) => ({ ...x, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (p.asks.includes("name") && !v.name.trim()) er.name = "Enter your name.";
    if (!v.email.trim()) er.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) er.email = "Enter an email address in the format name@example.com.";
    if (p.asks.includes("timeframe") && !v.timeframe) er.timeframe = "Choose when you expect to buy.";
    if (!v.consent) er.consent = id === "community" || id === "journey" ? "Confirm that Bruder may email you." : "Confirm that Bruder may contact you about this request.";
    setErrors(er);
    const first = Object.keys(er)[0];
    if (first) {
      document.getElementById(f(first))?.focus();
      return;
    }
    const s = scoreLead(id, { timeframe: v.timeframe, hasBuild, hasVehicle });
    const rec: LeadRecord = {
      capture: id,
      tier: s.tier,
      score: s.score,
      track: p.track,
      route: id === "community" || id === "journey" ? "Brand marketing" : REGION_CONTENT[region.id].route,
      region: region.id,
      model,
      context,
      at: new Date().toISOString(),
    };
    logLead(rec);
    setReasons(s.reasons);
    setDone(rec);
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  const Err = ({ k }: { k: string }) =>
    errors[k] ? (
      <p id={`${f(k)}-err`} className="error">
        <StateIcon state="outside" size={16} />
        {errors[k]}
      </p>
    ) : null;
  const desc = (k: string) => (errors[k] ? `${f(k)}-err` : undefined);

  if (done) {
    return (
      <div ref={doneRef} tabIndex={-1} className={styles.done} role="status">
        <p className={styles.doneTitle}>{id === "community" || id === "journey" ? "You are on the list" : "Thank you. We have your request"}</p>
        <p className={styles.doneBody}>Prototype only: nothing was sent. This is what the CRM would receive.</p>
        <dl className={styles.lead}>
          <div>
            <dt>Capture point</dt>
            <dd>
              {p.rung}. {p.label}
            </dd>
          </div>
          <div>
            <dt>Intent tier</dt>
            <dd>
              <span className={`${styles.tier} ${styles[`t${done.tier}`]}`}>{done.tier}</span> score {done.score}
            </dd>
          </div>
          <div>
            <dt>Track</dt>
            <dd>{done.track}</dd>
          </div>
          <div>
            <dt>Routed to</dt>
            <dd>{done.route}</dd>
          </div>
          {model && (
            <div>
              <dt>Model</dt>
              <dd>{model}</dd>
            </div>
          )}
          {context && (
            <div>
              <dt>Attached</dt>
              <dd>{context}</dd>
            </div>
          )}
        </dl>
        <p className={styles.why}>{reasons.join(". ")}. Demo scoring, weights to be agreed.</p>
      </div>
    );
  }

  return (
    <form className={`${styles.form} ${inline ? styles.inline : ""}`} onSubmit={submit} noValidate>
      {p.asks.includes("name") && (
        <div className="field">
          <label htmlFor={f("name")}>Name</label>
          <input id={f("name")} className="input" autoComplete="name" value={v.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name || undefined} aria-describedby={desc("name")} />
          <Err k="name" />
        </div>
      )}
      <div className="field">
        <label htmlFor={f("email")}>Email</label>
        <input id={f("email")} type="email" className="input" autoComplete="email" value={v.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email || undefined} aria-describedby={desc("email")} />
        <Err k="email" />
      </div>
      {p.asks.includes("phone") && (
        <div className="field">
          <label htmlFor={f("phone")}>Phone (optional)</label>
          <input id={f("phone")} type="tel" className="input" autoComplete="tel" value={v.phone} onChange={(e) => set("phone", e.target.value)} />
        </div>
      )}
      {p.asks.includes("tourFormat") && (
        <fieldset className={styles.fs}>
          <legend>Tour format</legend>
          <div className={styles.seg}>
            {[
              ["person", "In person"],
              ["virtual", "Virtual, by video"],
            ].map(([k, l]) => (
              <label key={k}>
                <input type="radio" name={f("fmt")} checked={v.tourFormat === k} onChange={() => set("tourFormat", k)} />
                <span>{l}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {p.asks.includes("timeframe") && (
        <div className="field">
          <label htmlFor={f("timeframe")}>When do you expect to buy?</label>
          <select id={f("timeframe")} className="select" value={v.timeframe} onChange={(e) => set("timeframe", e.target.value)} aria-invalid={!!errors.timeframe || undefined} aria-describedby={desc("timeframe")}>
            <option value="">Select</option>
            {TIMEFRAMES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <Err k="timeframe" />
        </div>
      )}
      {p.asks.includes("message") && (
        <div className="field">
          <label htmlFor={f("message")}>Where do you plan to travel? (optional)</label>
          <textarea id={f("message")} className="textarea" value={v.message} onChange={(e) => set("message", e.target.value)} />
        </div>
      )}
      <div className={styles.consent}>
        <label className={styles.check}>
          <input id={f("consent")} type="checkbox" checked={v.consent} onChange={(e) => set("consent", e.target.checked)} aria-invalid={!!errors.consent || undefined} aria-describedby={desc("consent")} />
          <span>{id === "community" || id === "journey" ? "Bruder may email me. I can unsubscribe at any time." : "Bruder may contact me about this request."}</span>
        </label>
        <Err k="consent" />
      </div>
      <button type="submit" className="btn">
        {p.submit}
      </button>
    </form>
  );
}

/** A button that opens a capture form in a modal dialog. */
export function CaptureButton({ label, className = "btn btn-ghost", ...form }: FormProps & { label?: string; className?: string }) {
  const p = CAPTURE[form.id];
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {label ?? p.label}
      </button>
      <dialog
        ref={ref}
        className={styles.dialog}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === ref.current) setOpen(false);
        }}
      >
        {open && (
          <div className={styles.sheet}>
            <div className={styles.sheetHead}>
              <div>
                <p className={styles.kicker}>
                  Step {p.rung} of 7 <span className={`${styles.tier} ${styles[`t${p.tier}`]}`}>{p.tier}</span>
                </p>
                <h2 id={titleId} className={styles.sheetTitle}>
                  {p.label}
                </h2>
              </div>
              <button type="button" className={styles.close} onClick={() => setOpen(false)}>
                Close
              </button>
            </div>
            <p className={styles.promise}>
              {p.promise}
              {form.model ? ` Model: ${form.model}.` : ""}
            </p>
            <CaptureForm {...form} />
          </div>
        )}
      </dialog>
    </>
  );
}
