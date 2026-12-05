"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MODELS, REGIONS, RegionId } from "@/lib/data";
import { TOW_LABELS, decodeBuild, shortCode, totals, towCheck } from "@/lib/build";
import { useRegion } from "@/components/RegionProvider";
import { StateIcon } from "@/components/Icons";
import { CAPTURE, CaptureId, logLead, scoreLead } from "@/lib/leads";
import { REGION_CONTENT } from "@/lib/regions";
import styles from "./enquire.module.css";

const INTENTS = [
  { id: "quote", label: "Request a quote for my build" },
  { id: "viewing", label: "See a Bruder in person" },
  { id: "advisor", label: "Speak to an advisor" },
  { id: "bespoke", label: "Discuss a bespoke build, or buy where there is no dealer" },
  { id: "question", label: "Ask a question" },
];

const INTENT_TO_CAPTURE: Record<string, CaptureId> = { quote: "build", viewing: "tour", advisor: "advisor", bespoke: "bespoke", question: "guide" };
const TIMEFRAME_TO_SCORE: Record<string, string> = { "0-3": "0-6", "3-6": "0-6", "6-12": "6-12", "12+": "12-24", research: "24+" };

const TIMEFRAMES = [
  { id: "0-3", label: "Within 3 months" },
  { id: "3-6", label: "3 to 6 months" },
  { id: "6-12", label: "6 to 12 months" },
  { id: "12+", label: "More than 12 months" },
  { id: "research", label: "Researching for now" },
];

type Values = {
  intent: string;
  model: string;
  vehicle: string;
  region: RegionId;
  timeframe: string;
  name: string;
  email: string;
  phone: string;
  contactBy: "email" | "phone";
  postcode: string;
  message: string;
  consent: boolean;
  marketing: boolean;
};

const FIELD_ORDER: Array<keyof Values> = ["intent", "model", "region", "timeframe", "name", "email", "phone", "consent"];

export function EnquiryForm() {
  const params = useSearchParams();
  const { region } = useRegion();
  const buildCode = params.get("b") ?? "";
  const build = buildCode ? decodeBuild(buildCode) : null;
  const [attached, setAttached] = useState(!!build);
  const [v, setV] = useState<Values>({
    intent: params.get("intent") ?? "",
    model: params.get("model") ?? "",
    vehicle: params.get("vehicle") ?? "",
    region: region.id,
    timeframe: "",
    name: "",
    email: "",
    phone: "",
    contactBy: "email",
    postcode: "",
    message: "",
    consent: false,
    marketing: false,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [submitted, setSubmitted] = useState<null | Record<string, unknown>>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => setV((x) => ({ ...x, region: region.id })), [region.id]);

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV((x) => ({ ...x, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = () => {
    const e: Partial<Record<keyof Values, string>> = {};
    if (!v.intent) e.intent = "Choose what you would like to do.";
    if (!v.model) e.model = "Choose a model, or choose Not sure yet.";
    if (!v.timeframe) e.timeframe = "Choose when you expect to buy.";
    if (!v.name.trim()) e.name = "Enter your name.";
    if (!v.email.trim()) e.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = "Enter an email address in the format name@example.com.";
    if (v.contactBy === "phone" && !v.phone.trim()) e.phone = "Enter a phone number, as you chose to be contacted by phone.";
    else if (v.phone.trim() && !/^[+()\d\s-]{6,}$/.test(v.phone.trim())) e.phone = "Enter a phone number using digits, spaces and an optional plus sign.";
    if (!v.consent) e.consent = "Confirm that Bruder may contact you about this enquiry.";
    return e;
  };

  const onSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    const cap = INTENT_TO_CAPTURE[v.intent] ?? "advisor";
    const hasBuild = !!(attached && build);
    const sc = scoreLead(cap, { timeframe: TIMEFRAME_TO_SCORE[v.timeframe], hasBuild, hasVehicle: !!v.vehicle.trim() || !!build?.vehicleId });
    const routedTo = REGION_CONTENT[v.region].route;
    logLead({ capture: cap, tier: sc.tier, score: sc.score, track: CAPTURE[cap].track, route: routedTo, region: v.region, model: v.model, at: new Date().toISOString() });
    const payload = {
      lead: { capturePoint: CAPTURE[cap].label, tier: sc.tier, score: sc.score, track: CAPTURE[cap].track, routedTo, reasons: sc.reasons },
      ...v,
      build: attached && build ? { code: shortCode(build), full: buildCode, price: totals(build).price, tow: TOW_LABELS[towCheck(build).state] } : null,
      source: "website-prototype",
      submittedAt: new Date().toISOString(),
    };
    setSubmitted(payload);
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  const errId = (k: keyof Values) => (errors[k] ? `${k}-error` : undefined);
  const Err = ({ k }: { k: keyof Values }) =>
    errors[k] ? (
      <p id={`${k}-error`} className="error">
        <span aria-hidden="true">
          <StateIcon state="outside" size={16} />
        </span>
        {errors[k]}
      </p>
    ) : null;

  if (submitted) {
    return (
      <div className={styles.done}>
        <h2 ref={doneRef} tabIndex={-1}>
          Thank You, {String(submitted.name).split(" ")[0]}
        </h2>
        <p className="lede">An advisor would reply within the agreed service time. That time is still to be confirmed by Bruder.</p>
        <p className={styles.protoNote}>
          Scored <strong>{String((submitted.lead as { tier: string }).tier)}</strong>, routed to the {String((submitted.lead as { routedTo: string }).routedTo)} on the{" "}
          {String((submitted.lead as { track: string }).track).toLowerCase()} track. Demo scoring.
        </p>
        <p className={styles.protoNote}>
          <strong>Prototype only.</strong> Nothing was sent. In production this enquiry would be passed to the CRM, which is still
          to be decided (EGM or HubSpot). The data that would be sent is shown below for review.
        </p>
        <pre className={styles.payload}>{JSON.stringify(submitted, null, 2)}</pre>
        <div className={styles.row}>
          <Link href="/" className="btn">
            Return home
          </Link>
          <button type="button" className="btn btn-ghost" onClick={() => setSubmitted(null)}>
            Edit enquiry
          </button>
        </div>
      </div>
    );
  }

  const errorList = FIELD_ORDER.filter((k) => errors[k]);
  const check = build ? towCheck(build) : null;

  return (
    <form onSubmit={onSubmit} noValidate className={styles.form}>
      <div ref={summaryRef} tabIndex={-1} className={styles.errorSummary} hidden={!errorList.length} role="alert" aria-labelledby="err-title">
        <h2 id="err-title">There Is A Problem</h2>
        <ul>
          {errorList.map((k) => (
            <li key={k}>
              <a href={`#${k === "intent" || k === "timeframe" ? `${k}-0` : k}`}>{errors[k]}</a>
            </li>
          ))}
        </ul>
      </div>

      <section className={styles.block} aria-labelledby="sec-what">
        <h2 id="sec-what" className={styles.blockTitle}>
          What You Are Considering
        </h2>

        <fieldset className={styles.fieldset} aria-describedby={errId("intent")}>
          <legend>What would you like to do?</legend>
          <Err k="intent" />
          <div className={styles.choices}>
            {INTENTS.map((o, i) => (
              <label key={o.id} className={styles.choice}>
                <input type="radio" id={`intent-${i}`} name="intent" value={o.id} checked={v.intent === o.id} onChange={() => set("intent", o.id)} />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={styles.two}>
          <div className="field">
            <label htmlFor="model">Model</label>
            <select id="model" className="select" value={v.model} onChange={(e) => set("model", e.target.value)} aria-invalid={!!errors.model || undefined} aria-describedby={errId("model")}>
              <option value="">Select a model</option>
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id}
                </option>
              ))}
              <option value="unsure">Not sure yet</option>
            </select>
            <Err k="model" />
          </div>
          <div className="field">
            <label htmlFor="region">Region</label>
            <select id="region" className="select" value={v.region} onChange={(e) => set("region", e.target.value as RegionId)}>
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.buildBox}>
          <p className={styles.buildLabel}>Your build</p>
          {build && attached ? (
            <>
              <p>
                <strong>{shortCode(build)}</strong>, {build.model}, indicative price {totals(build).price.toLocaleString("en-GB")}{" "}
                <span className="tag tag-demo">Demo</span>
              </p>
              {check && (
                <p className={styles.buildTow}>
                  <StateIcon state={check.state} size={16} /> Tow check: {TOW_LABELS[check.state]}
                </p>
              )}
              <div className={styles.row}>
                <Link href={`/configure?b=${encodeURIComponent(buildCode)}`} className="btn btn-text">
                  Edit build
                </Link>
                <button type="button" className="btn btn-text" onClick={() => setAttached(false)}>
                  Remove from enquiry
                </button>
              </div>
            </>
          ) : (
            <p>
              No build attached.{" "}
              <Link href="/configure" className="btn btn-text">
                Configure a build
              </Link>{" "}
              (optional)
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="vehicle">Tow vehicle (optional)</label>
          <input id="vehicle" className="input" value={v.vehicle} onChange={(e) => set("vehicle", e.target.value)} aria-describedby="vehicle-hint" autoComplete="off" />
          <p id="vehicle-hint" className="hint">
            Year, make, model and variant, or Not decided.
          </p>
        </div>

        <fieldset className={styles.fieldset} aria-describedby={errId("timeframe")}>
          <legend>When do you expect to buy?</legend>
          <Err k="timeframe" />
          <div className={styles.choices}>
            {TIMEFRAMES.map((o, i) => (
              <label key={o.id} className={styles.choice}>
                <input type="radio" id={`timeframe-${i}`} name="timeframe" value={o.id} checked={v.timeframe === o.id} onChange={() => set("timeframe", o.id)} />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section className={styles.block} aria-labelledby="sec-you">
        <h2 id="sec-you" className={styles.blockTitle}>
          Your Details
        </h2>
        <div className={styles.two}>
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" className="input" autoComplete="name" value={v.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name || undefined} aria-describedby={errId("name")} />
            <Err k="name" />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" className="input" autoComplete="email" value={v.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email || undefined} aria-describedby={errId("email")} />
            <Err k="email" />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone {v.contactBy === "email" && "(optional)"}</label>
            <input id="phone" type="tel" className="input" autoComplete="tel" value={v.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!errors.phone || undefined} aria-describedby={errId("phone")} />
            <Err k="phone" />
          </div>
          <div className="field">
            <label htmlFor="postcode">Postcode or ZIP (optional)</label>
            <input id="postcode" className="input" autoComplete="postal-code" value={v.postcode} onChange={(e) => set("postcode", e.target.value)} aria-describedby="postcode-hint" />
            <p id="postcode-hint" className="hint">
              Helps us connect you with the nearest dealer or advisor.
            </p>
          </div>
        </div>
        <fieldset className={styles.fieldset}>
          <legend>How should we contact you?</legend>
          <div className={styles.choicesInline}>
            {(["email", "phone"] as const).map((c) => (
              <label key={c} className={styles.choice}>
                <input type="radio" name="contactBy" checked={v.contactBy === c} onChange={() => set("contactBy", c)} />
                <span>{c === "email" ? "Email" : "Phone"}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field">
          <label htmlFor="message">Anything else (optional)</label>
          <textarea id="message" className="textarea" value={v.message} onChange={(e) => set("message", e.target.value)} aria-describedby="message-hint" />
          <p id="message-hint" className="hint">
            Where you plan to travel, who travels with you, or questions about your build.
          </p>
        </div>
        <div className={styles.checks}>
          <label className={styles.check}>
            <input id="consent" type="checkbox" checked={v.consent} onChange={(e) => set("consent", e.target.checked)} aria-invalid={!!errors.consent || undefined} aria-describedby={errId("consent")} />
            <span>Bruder may contact me about this enquiry.</span>
          </label>
          <Err k="consent" />
          <label className={styles.check}>
            <input type="checkbox" checked={v.marketing} onChange={(e) => set("marketing", e.target.checked)} />
            <span>Send me occasional news from Bruder (optional).</span>
          </label>
          <p className="hint">Privacy notice link to be supplied for each region.</p>
        </div>
      </section>

      <div className={styles.submitRow}>
        <button type="submit" className="btn">
          Send enquiry
        </button>
        <p className="hint">Prototype: submitting shows what would be sent. Nothing leaves this page.</p>
      </div>
    </form>
  );
}
