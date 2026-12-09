"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { MODELS } from "@/lib/data";
import { Build, STORAGE_KEY, TOW_LABELS, decodeBuild, encodeBuild, shortCode, totals, towCheck, vehicleRatings } from "@/lib/build";
import { useRegion } from "@/components/RegionProvider";
import { StateIcon } from "@/components/Icons";
import { CAPTURE, CaptureId, logLead, scoreLead } from "@/lib/leads";
import { REGION_CONTENT } from "@/lib/regions";
import styles from "./enquire.module.css";

/*
 * The enquiry adapts to what the reader wants to do. Each intent asks only
 * the questions it needs, labels them for that purpose, and says where the
 * enquiry goes and what happens next. A build from the configurator comes
 * with the enquiry and is locked: its model, specification and tow vehicle
 * are shown, not retyped, and change only by editing the build.
 */

type IntentId = "quote" | "sales" | "viewing" | "advisor" | "bespoke" | "question";

interface Intent {
  id: IntentId;
  label: string;
  line: string;
  capture: CaptureId;
  title: string;
  submit: string;
  /** What happens after sending, given the team it is routed to. */
  next: (route: string) => string;
}

const INTENTS: Intent[] = [
  {
    id: "quote",
    label: "Request a quote for my build",
    line: "A priced quote for your specification.",
    capture: "build",
    title: "Your Quote",
    submit: "Request my quote",
    next: (r) => `The ${r} prepares a quote for this specification and sends it by email.`,
  },
  {
    id: "sales",
    label: "Talk to a sales person",
    line: "Price, availability and ordering, by phone.",
    capture: "sales",
    title: "Your Call",
    submit: "Request a call",
    next: (r) => `A sales person from the ${r} calls you at the time you chose.`,
  },
  {
    id: "viewing",
    label: "See a Bruder in person",
    line: "At a dealer or show, or a walk-through by video.",
    capture: "tour",
    title: "Your Visit",
    submit: "Request a viewing",
    next: (r) => `The ${r} replies with times and the nearest place to see the model you chose.`,
  },
  {
    id: "advisor",
    label: "Speak to an advisor",
    line: "Help choosing a model, a specification or a tow vehicle.",
    capture: "advisor",
    title: "Your Conversation",
    submit: "Arrange a conversation",
    next: (r) => `An advisor from the ${r} replies personally, on the topics you chose.`,
  },
  {
    id: "bespoke",
    label: "Discuss a bespoke build, or buy where there is no dealer",
    line: "Beyond the configurator, or outside dealer markets.",
    capture: "bespoke",
    title: "Your Bespoke Enquiry",
    submit: "Send bespoke enquiry",
    next: () => "A bespoke advisor reviews your requirements and replies with next steps.",
  },
  {
    id: "question",
    label: "Ask a question",
    line: "Anything else, answered by email.",
    capture: "guide",
    title: "Your Question",
    submit: "Send question",
    next: (r) => `The ${r} answers by email.`,
  },
];

const TIMEFRAMES = [
  { id: "0-3", label: "Within 3 months" },
  { id: "3-6", label: "3 to 6 months" },
  { id: "6-12", label: "6 to 12 months" },
  { id: "12+", label: "More than 12 months" },
  { id: "research", label: "Researching for now" },
];
const TIMEFRAME_TO_SCORE: Record<string, string> = { "0-3": "0-6", "3-6": "0-6", "6-12": "6-12", "12+": "12-24", research: "24+" };

const FINANCE = ["Paying outright", "Finance", "Not sure yet"];
const VISIT_FORMATS = ["At a dealer or show", "Video walk-through"];
const VISIT_TIMES = ["Weekdays", "Weekends", "Mornings", "Afternoons"];
const CALL_TIMES = ["Morning", "Afternoon", "Evening"];
const SALES_TOPICS = ["Price and availability", "Build slot and lead time", "Finance", "Trade-in"];
const ADVISOR_TOPICS = ["Choosing a model", "Towing and my vehicle", "Options and specification", "Travel plans", "Ownership and servicing"];
const QUESTION_TOPICS = ["Models", "Towing", "Ordering and delivery", "Ownership and servicing", "Something else"];

type Values = {
  intent: IntentId | "";
  model: string;
  vehicle: string;
  timeframe: string;
  finance: string;
  tradeIn: string;
  delivery: string;
  visitFormat: string;
  visitTimes: string[];
  callTimes: string[];
  salesTopics: string[];
  topics: string[];
  country: string;
  questionTopic: string;
  name: string;
  email: string;
  phone: string;
  contactBy: "email" | "phone";
  message: string;
  consent: boolean;
  marketing: boolean;
};

type Key = keyof Values;

/** What each intent asks, and what it requires. */
function plan(intent: IntentId | "", locked: boolean, contactBy: "email" | "phone") {
  const has = (...xs: IntentId[]) => !!intent && xs.includes(intent as IntentId);
  const phoneFirst = has("sales");
  return {
    model: !locked,
    modelRequired: has("quote", "sales"),
    vehicle: !locked && has("quote", "sales", "advisor"),
    timeframe: !has("question"),
    finance: has("quote"),
    tradeIn: has("quote"),
    delivery: has("quote"),
    visit: has("viewing"),
    call: has("sales"),
    salesTopics: has("sales"),
    topics: has("advisor"),
    country: has("bespoke"),
    questionTopic: has("question"),
    messageRequired: has("bespoke", "question"),
    contactChoice: !phoneFirst && !has("question"),
    phoneRequired: phoneFirst || (contactBy === "phone" && !has("question")),
    postcodeRequired: has("viewing"),
  };
}

export function EnquiryForm() {
  const params = useSearchParams();
  const { region } = useRegion();
  // The team the reader is told about; Global has a nurture track, not a team.
  const route = region.id === "global" ? "Bruder sales team" : REGION_CONTENT[region.id].route;

  // The build: from the link, or the one in progress in the configurator.
  const linkCode = params.get("b") ?? "";
  const linkBuild = useMemo(() => (linkCode ? decodeBuild(linkCode) : null), [linkCode]);
  const [saved, setSaved] = useState<Build | null>(null);
  const [build, setBuild] = useState<Build | null>(linkBuild);
  useEffect(() => {
    if (linkBuild) return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setSaved(JSON.parse(raw) as Build);
    } catch {
      /* no saved build */
    }
  }, [linkBuild]);
  const locked = !!build;
  const buildCode = build ? encodeBuild(build) : "";

  const askedIntent = params.get("intent");
  const [v, setV] = useState<Values>({
    intent: (INTENTS.some((i) => i.id === askedIntent) ? askedIntent : linkBuild ? "quote" : "") as IntentId | "",
    model: params.get("model") ?? "",
    vehicle: params.get("vehicle") ?? "",
    timeframe: "",
    finance: "",
    tradeIn: "",
    delivery: "",
    visitFormat: "",
    visitTimes: [],
    callTimes: [],
    salesTopics: [],
    topics: [],
    country: "",
    questionTopic: "",
    name: "",
    email: "",
    phone: "",
    contactBy: "email",
    message: "",
    consent: false,
    marketing: false,
  });
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [submitted, setSubmitted] = useState<null | Record<string, unknown>>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  const intent = INTENTS.find((i) => i.id === v.intent);
  const p = plan(v.intent, locked, v.contactBy);

  const set = <K extends Key>(k: K, val: Values[K]) => {
    setV((x) => ({ ...x, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const toggle = (k: "visitTimes" | "callTimes" | "salesTopics" | "topics", item: string) => set(k, v[k].includes(item) ? v[k].filter((x) => x !== item) : [...v[k], item]);

  // Several models can be chosen; "Any model" and "Not sure yet" stand alone.
  const models = v.model ? v.model.split(", ") : [];
  const toggleModel = (x: string) => {
    const alone = x === "Any model" || x === "Not sure yet";
    const next = models.includes(x) ? models.filter((m) => m !== x) : alone ? [x] : [...models.filter((m) => m !== "Any model" && m !== "Not sure yet"), x];
    set("model", next.join(", "));
  };

  const chooseIntent = (id: IntentId) => {
    setV((x) => ({ ...x, intent: id, contactBy: id === "sales" ? "phone" : id === "question" || x.intent === "sales" ? "email" : x.contactBy }));
    setErrors({});
  };

  const validate = () => {
    const e: Partial<Record<Key, string>> = {};
    if (!v.intent) e.intent = "Choose what you would like to do.";
    if (p.model && p.modelRequired && !v.model) e.model = "Choose one or more models, or choose Not sure yet.";
    if (p.timeframe && !v.timeframe) e.timeframe = "Choose when you expect to buy.";
    if (p.delivery && !v.delivery.trim()) e.delivery = "Enter the postcode or ZIP for delivery, so the quote includes it.";
    if (p.visit && !v.visitFormat) e.visitFormat = "Choose how you would like to see it.";
    if (p.call && !v.callTimes.length) e.callTimes = "Choose at least one time for the call.";
    if (p.topics && !v.topics.length) e.topics = "Choose at least one topic.";
    if (p.country && !v.country.trim()) e.country = "Enter the country where the Bruder would be delivered.";
    if (p.questionTopic && !v.questionTopic) e.questionTopic = "Choose what your question is about.";
    if (p.messageRequired && !v.message.trim()) e.message = v.intent === "bespoke" ? "Describe what you need." : "Enter your question.";
    if (!v.name.trim()) e.name = "Enter your name.";
    if (!v.email.trim()) e.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = "Enter an email address in the format name@example.com.";
    if (p.phoneRequired && !v.phone.trim()) e.phone = v.intent === "sales" ? "Enter a phone number for the call." : "Enter a phone number, as you chose to be contacted by phone.";
    else if (v.phone.trim() && !/^[+()\d\s-]{6,}$/.test(v.phone.trim())) e.phone = "Enter a phone number using digits, spaces and an optional plus sign.";
    if (p.postcodeRequired && v.visitFormat === "At a dealer or show" && !v.delivery.trim()) e.delivery = "Enter your postcode or ZIP, to find the nearest dealer or show.";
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
    const it = intent!;
    const veh = build ? vehicleRatings(build) : null;
    const sc = scoreLead(it.capture, { timeframe: TIMEFRAME_TO_SCORE[v.timeframe], hasBuild: !!build, hasVehicle: !!veh || !!v.vehicle.trim() });
    const routedTo = it.id === "bespoke" ? "Bespoke advisor" : REGION_CONTENT[region.id].route;
    logLead({ capture: it.capture, tier: sc.tier, score: sc.score, track: CAPTURE[it.capture].track, route: routedTo, region: region.id, model: build?.model ?? v.model, at: new Date().toISOString() });
    // Only what this intent asked for goes in the payload.
    const answers: Record<string, unknown> = { timeframe: p.timeframe ? v.timeframe : undefined };
    if (p.finance) Object.assign(answers, { finance: v.finance || undefined, tradeIn: v.tradeIn || undefined, deliveryPostcode: v.delivery });
    if (p.visit) Object.assign(answers, { visitFormat: v.visitFormat, preferredTimes: v.visitTimes, postcode: v.delivery || undefined });
    if (p.call) Object.assign(answers, { callTimes: v.callTimes, discuss: v.salesTopics });
    if (p.topics) Object.assign(answers, { topics: v.topics });
    if (p.country) Object.assign(answers, { country: v.country });
    if (p.questionTopic) Object.assign(answers, { topic: v.questionTopic });
    const payload = {
      lead: { intent: it.label, capturePoint: CAPTURE[it.capture].label, tier: sc.tier, score: sc.score, track: CAPTURE[it.capture].track, routedTo, reasons: sc.reasons },
      region: region.id,
      model: build ? build.model : v.model || undefined,
      build: build ? { code: shortCode(build), full: buildCode, price: totals(build).price, tow: TOW_LABELS[towCheck(build).state], towVehicle: veh?.label, locked: true } : null,
      towVehicle: build ? undefined : v.vehicle || undefined,
      answers,
      contact: { name: v.name, email: v.email, phone: v.phone || undefined, contactBy: v.contactBy },
      message: v.message || undefined,
      consent: v.consent,
      marketing: v.marketing,
      source: "website-prototype",
      submittedAt: new Date().toISOString(),
    };
    setSubmitted(payload);
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  const errId = (k: Key) => (errors[k] ? `${k}-error` : undefined);
  const Err = ({ k }: { k: Key }) =>
    errors[k] ? (
      <p id={`${k}-error`} className="error">
        <span aria-hidden="true">
          <StateIcon state="outside" size={16} />
        </span>
        {errors[k]}
      </p>
    ) : null;

  if (submitted) {
    const lead = submitted.lead as { tier: string; routedTo: string; track: string };
    return (
      <div className={styles.done}>
        <h2 ref={doneRef} tabIndex={-1}>
          Thank You, {v.name.trim().split(" ")[0]}
        </h2>
        <p className="lede">{intent?.next(route)} Reply times are still to be confirmed by Bruder.</p>
        <p className={styles.protoNote}>
          Scored <strong>{lead.tier}</strong>, routed to the {lead.routedTo} on the {lead.track.toLowerCase()} track. Demo scoring.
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

  const ORDER: Key[] = ["intent", "model", "timeframe", "delivery", "visitFormat", "callTimes", "topics", "country", "questionTopic", "message", "name", "email", "phone", "consent"];
  const errorList = ORDER.filter((k) => errors[k]);
  const anchor = (k: Key) => (["intent", "timeframe", "visitFormat", "callTimes", "topics", "model", "questionTopic"].includes(k) ? `${k}-0` : k);

  return (
    <form onSubmit={onSubmit} noValidate className={styles.form} data-fx="off">
      <div ref={summaryRef} tabIndex={-1} className={styles.errorSummary} hidden={!errorList.length} role="alert" aria-labelledby="err-title">
        <h2 id="err-title">There Is A Problem</h2>
        <ul>
          {errorList.map((k) => (
            <li key={k}>
              <a href={`#${anchor(k)}`}>{errors[k]}</a>
            </li>
          ))}
        </ul>
      </div>

      <section className={styles.block} aria-labelledby="sec-what">
        <h2 id="sec-what" className={styles.blockTitle}>
          What You Would Like To Do
        </h2>
        <fieldset className={styles.fieldset} aria-describedby={errId("intent")}>
          <legend className="visually-hidden">What would you like to do?</legend>
          <Err k="intent" />
          <div className={styles.intents}>
            {INTENTS.map((o, i) => (
              <label key={o.id} className={styles.intent} style={{ "--i": i } as CSSProperties}>
                <input type="radio" id={`intent-${i}`} name="intent" value={o.id} checked={v.intent === o.id} onChange={() => chooseIntent(o.id)} />
                <span className={styles.intentText}>
                  <span className={styles.intentLabel}>{o.label}</span>
                  <span className={styles.intentLine}>{o.line}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {!intent && <p className="hint">Choose one and the questions that follow are only the ones it needs.</p>}
      </section>

      {intent && (
        <div className={styles.reveal} key={intent.id}>
          <section className={styles.block} aria-labelledby="sec-detail">
            <h2 id="sec-detail" className={styles.blockTitle}>
              {intent.title}
            </h2>

            {build ? (
              <LockedBuild build={build} code={buildCode} onRemove={() => setBuild(null)} />
            ) : (
              <>
                {saved && (
                  <div className={styles.offer}>
                    <p>
                      You have a {saved.model} build in progress, code <strong>{shortCode(saved)}</strong>.
                    </p>
                    <button type="button" className="btn btn-ghost" onClick={() => setBuild(saved)}>
                      Attach this build
                    </button>
                  </div>
                )}
                {intent.id === "quote" && !saved && (
                  <p className={styles.tip}>
                    <StateIcon state="check" size={16} className={styles.tipIcon} />
                    <span>
                      A quote is most accurate with a build.{" "}
                      <Link href="/configure" className="btn btn-text">
                        Configure one
                      </Link>{" "}
                      and send it from the summary, or choose a model below for a starting price.
                    </span>
                  </p>
                )}
              </>
            )}

            {p.model && (
              <Chips
                name="model"
                legend={intent.id === "viewing" ? "Which models would you like to see?" : intent.id === "bespoke" ? "Closest models to start from (optional)" : p.modelRequired ? "Models" : "Models (optional)"}
                options={[...MODELS.map((m) => m.id), intent.id === "viewing" ? "Any model" : "Not sure yet"]}
                values={models}
                onToggle={toggleModel}
                err={<Err k="model" />}
                describedBy={errId("model")}
                ids="model"
              />
            )}

            {p.vehicle && (
              <div className="field">
                <label htmlFor="vehicle">Tow vehicle (optional)</label>
                <input id="vehicle" className="input" value={v.vehicle} onChange={(e) => set("vehicle", e.target.value)} aria-describedby="vehicle-hint" autoComplete="off" />
                <p id="vehicle-hint" className="hint">
                  Year, make, model and variant, or Not decided.{" "}
                  <Link href="/tow-match" className="btn btn-text">
                    Check it with Tow-Match
                  </Link>
                </p>
              </div>
            )}

            {p.visit && (
              <>
                <Chips name="visitFormat" legend="How would you like to see it?" options={VISIT_FORMATS} value={v.visitFormat} onPick={(x) => set("visitFormat", x)} err={<Err k="visitFormat" />} describedBy={errId("visitFormat")} ids="visitFormat" />
                <Chips name="visitTimes" legend="When suits you? (optional)" options={VISIT_TIMES} values={v.visitTimes} onToggle={(x) => toggle("visitTimes", x)} />
                {v.visitFormat === "At a dealer or show" && (
                  <TextField id="delivery" label="Your postcode or ZIP" hint="To find the nearest dealer or show." value={v.delivery} onChange={(x) => set("delivery", x)} err={<Err k="delivery" />} describedBy={errId("delivery")} autoComplete="postal-code" />
                )}
              </>
            )}

            {p.call && (
              <>
                <Chips name="callTimes" legend="When should we call?" options={CALL_TIMES} values={v.callTimes} onToggle={(x) => toggle("callTimes", x)} err={<Err k="callTimes" />} describedBy={errId("callTimes")} ids="callTimes" hint="Your local time. Choose any that suit." />
                <Chips name="salesTopics" legend="What would you like to discuss? (optional)" options={SALES_TOPICS} values={v.salesTopics} onToggle={(x) => toggle("salesTopics", x)} />
              </>
            )}

            {p.topics && <Chips name="topics" legend="What would you like help with?" options={ADVISOR_TOPICS} values={v.topics} onToggle={(x) => toggle("topics", x)} err={<Err k="topics" />} describedBy={errId("topics")} ids="topics" hint="Choose any that apply." />}

            {p.questionTopic && <Chips name="questionTopic" legend="What is your question about?" options={QUESTION_TOPICS} value={v.questionTopic} onPick={(x) => set("questionTopic", x)} err={<Err k="questionTopic" />} describedBy={errId("questionTopic")} ids="questionTopic" />}

            {p.country && <TextField id="country" label="Country of delivery" hint="Including markets without a Bruder dealer." value={v.country} onChange={(x) => set("country", x)} err={<Err k="country" />} describedBy={errId("country")} autoComplete="country-name" />}

            {p.finance && (
              <>
                <TextField id="delivery" label="Delivery postcode or ZIP" hint="So the quote can include delivery." value={v.delivery} onChange={(x) => set("delivery", x)} err={<Err k="delivery" />} describedBy={errId("delivery")} autoComplete="postal-code" />
                <div className={styles.two}>
                  <Chips name="finance" legend="How do you plan to pay? (optional)" options={FINANCE} value={v.finance} onPick={(x) => set("finance", x)} />
                  <Chips name="tradeIn" legend="A trade-in? (optional)" options={["Yes", "No"]} value={v.tradeIn} onPick={(x) => set("tradeIn", x)} />
                </div>
              </>
            )}

            {p.timeframe && <Chips name="timeframe" legend="When do you expect to buy?" options={TIMEFRAMES.map((t) => t.label)} value={TIMEFRAMES.find((t) => t.id === v.timeframe)?.label ?? ""} onPick={(x) => set("timeframe", TIMEFRAMES.find((t) => t.label === x)!.id)} err={<Err k="timeframe" />} describedBy={errId("timeframe")} ids="timeframe" />}

            {(p.messageRequired || intent.id !== "question") && (
              <div className="field">
                <label htmlFor="message">{intent.id === "bespoke" ? "Describe what you need" : intent.id === "question" ? "Your question" : "Anything else (optional)"}</label>
                <textarea id="message" className="textarea" value={v.message} onChange={(e) => set("message", e.target.value)} aria-invalid={!!errors.message || undefined} aria-describedby={`message-hint${errors.message ? " message-error" : ""}`} />
                <p id="message-hint" className="hint">
                  {intent.id === "bespoke" ? "Specification beyond the configurator, the climate and terrain, and who travels with you." : intent.id === "question" ? "We answer by email." : "Where you plan to travel, who travels with you, or anything about your build."}
                </p>
                <Err k="message" />
              </div>
            )}
          </section>

          <section className={styles.block} aria-labelledby="sec-you">
            <h2 id="sec-you" className={styles.blockTitle}>
              Your Details
            </h2>
            <div className={styles.two}>
              <TextField id="name" label="Full name" value={v.name} onChange={(x) => set("name", x)} err={<Err k="name" />} describedBy={errId("name")} autoComplete="name" />
              <TextField id="email" label="Email" type="email" value={v.email} onChange={(x) => set("email", x)} err={<Err k="email" />} describedBy={errId("email")} autoComplete="email" />
              {intent.id !== "question" && (
                <TextField id="phone" label={p.phoneRequired ? "Phone" : "Phone (optional)"} type="tel" value={v.phone} onChange={(x) => set("phone", x)} err={<Err k="phone" />} describedBy={errId("phone")} autoComplete="tel" hint={intent.id === "sales" ? "The number we should call." : undefined} />
              )}
            </div>
            {p.contactChoice && <Chips name="contactBy" legend="How should we contact you?" options={["Email", "Phone"]} value={v.contactBy === "email" ? "Email" : "Phone"} onPick={(x) => set("contactBy", x === "Email" ? "email" : "phone")} />}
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
            <p className={styles.nextStep}>
              <span className={styles.nextLabel}>What happens next</span>
              {intent.next(route)} Routed by your region, {region.label}, set in the top bar.
            </p>
            <button type="submit" className="btn">
              {intent.submit}
            </button>
            <p className="hint">Prototype: sending shows what would be sent. Nothing leaves this page.</p>
          </div>
        </div>
      )}
    </form>
  );
}

/** The configured build, shown and locked. */
function LockedBuild({ build, code, onRemove }: { build: Build; code: string; onRemove: () => void }) {
  const { region } = useRegion();
  const t = totals(build);
  const check = towCheck(build);
  const veh = vehicleRatings(build);
  return (
    <div className={styles.locked} role="group" aria-labelledby="locked-title">
      <div className={styles.lockedHead}>
        <p id="locked-title" className={styles.lockedTitle}>
          <LockIcon /> Your build
        </p>
        <span className="tag tag-demo">Demo</span>
      </div>
      <dl className={styles.lockedList}>
        <div>
          <dt>Model</dt>
          <dd>{build.model}</dd>
        </div>
        <div>
          <dt>Build code</dt>
          <dd>{shortCode(build)}</dd>
        </div>
        <div>
          <dt>Options</dt>
          <dd>{t.opts.length ? `${t.opts.length} chosen` : "Standard build"}</dd>
        </div>
        <div>
          <dt>Indicative price</dt>
          <dd>{t.price.toLocaleString("en-GB")}</dd>
        </div>
        <div>
          <dt>Tow vehicle</dt>
          <dd>{veh ? veh.label : "Not added"}</dd>
        </div>
        <div>
          <dt>Tow check</dt>
          <dd className={styles.lockedTow} data-state={check.state}>
            <StateIcon state={check.state} size={16} /> {TOW_LABELS[check.state]}
          </dd>
        </div>
      </dl>
      <p className={styles.lockedNote}>
        These details come from your build and cannot be changed here, so the enquiry matches what you configured for {region.label}.
      </p>
      <div className={styles.row}>
        <Link href={`/configure?b=${encodeURIComponent(code)}`} className="btn btn-text">
          Edit the build
        </Link>
        <button type="button" className="btn btn-text" onClick={onRemove}>
          Send without the build
        </button>
      </div>
    </div>
  );
}

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" focusable="false">
      <rect x="3" y="7" width="10" height="7" />
      <path d="M5.5 7V5a2.5 2.5 0 015 0v2" />
    </svg>
  );
}

function TextField({ id, label, hint, value, onChange, err, describedBy, type = "text", autoComplete }: { id: string; label: string; hint?: string; value: string; onChange: (v: string) => void; err?: ReactNode; describedBy?: string; type?: string; autoComplete?: string }) {
  const ids = [hint ? `${id}-hint` : "", describedBy ?? ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} className="input" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={describedBy ? true : undefined} aria-describedby={ids} autoComplete={autoComplete} />
      {hint && (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      )}
      {err}
    </div>
  );
}

/** Single choice (value, onPick) as radios, or several (values, onToggle) as checkboxes. */
function Chips({
  name,
  legend,
  options,
  value,
  values,
  onPick,
  onToggle,
  err,
  describedBy,
  ids,
  hint,
}: {
  name: string;
  legend: string;
  options: string[];
  value?: string;
  values?: string[];
  onPick?: (v: string) => void;
  onToggle?: (v: string) => void;
  err?: ReactNode;
  describedBy?: string;
  ids?: string;
  hint?: string;
}) {
  const multi = !!onToggle;
  const note = hint ?? (multi ? "Choose any that apply." : undefined);
  return (
    <fieldset className={styles.fieldset} aria-describedby={describedBy}>
      <legend>{legend}</legend>
      {note && <p className="hint">{note}</p>}
      {err}
      <div className={styles.chips}>
        {options.map((o, i) => (
          <label key={o} className={styles.chip} data-multi={multi || undefined}>
            <input
              type={multi ? "checkbox" : "radio"}
              id={ids ? `${ids}-${i}` : undefined}
              name={name}
              checked={multi ? !!values?.includes(o) : value === o}
              onChange={() => (multi ? onToggle!(o) : onPick!(o))}
            />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
