"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { MODELS, Model, formatMass } from "@/lib/data";
import { SPECS, inRange } from "@/lib/specs";
import { imageFor } from "@/lib/assets";
import { subjectFor } from "@/lib/subjects";
import { useRegion } from "./RegionProvider";
import { useStickyFit } from "@/lib/useStickyFit";
import styles from "./FindYourBruder.module.css";

/*
 * Find Your Bruder: a guided conversation that narrows the range.
 *
 * One question at a time, asked as a conversation. Each answer moves a live
 * shortlist of the six models, so the reader sees the effect of every choice.
 * The match is a transparent, rule-based score over Bruder's published
 * specifications (berths, length, width, solar, water and loaded mass). It
 * is a starting point for a conversation with Bruder, not advice, and every
 * reason it gives is shown.
 */

type Answers = {
  crew?: number;
  terrain?: "sealed" | "corrugated" | "remote" | "technical";
  trips?: "weekends" | "weeks" | "months";
  tow?: number | "unsure";
  priorities?: Array<"space" | "offgrid" | "light" | "compact">;
};
type QId = keyof Answers;

interface Option<V> {
  value: V;
  label: string;
  hint?: string;
}

interface Question<K extends QId = QId> {
  id: K;
  ask: string;
  lead?: string;
  multi?: number;
  options: (units: "kg" | "lb") => Option<NonNullable<Answers[K]> extends Array<infer U> ? U : NonNullable<Answers[K]>>[];
}

const QUESTIONS: Question[] = [
  {
    id: "crew",
    lead: "Six machines, and one is likely to suit you best. Five short questions will narrow it down.",
    ask: "Who will travel with you?",
    options: () => [
      { value: 1, label: "Just me" },
      { value: 2, label: "Two of us" },
      { value: 4, label: "A family of three or four" },
      { value: 5, label: "Five or more" },
    ],
  } as Question<"crew">,
  {
    id: "terrain",
    ask: "Where do you want to take it?",
    options: () => [
      { value: "sealed", label: "Sealed roads and caravan parks, mostly" },
      { value: "corrugated", label: "Gravel and corrugated outback roads" },
      { value: "remote", label: "Remote country, far from services" },
      { value: "technical", label: "Tight, technical four-wheel-drive tracks" },
    ],
  } as Question<"terrain">,
  {
    id: "trips",
    ask: "How long are your trips?",
    options: () => [
      { value: "weekends", label: "Weekends and short breaks" },
      { value: "weeks", label: "A few weeks at a time" },
      { value: "months", label: "Months, or living on the road" },
    ],
  } as Question<"trips">,
  {
    id: "tow",
    ask: "What will you tow with?",
    options: (u) => [
      { value: 2500, label: `A mid-size SUV or ute, about ${formatMass(2500, u)}` },
      { value: 3500, label: `A dual cab or large wagon, about ${formatMass(3500, u)}` },
      { value: 4500, label: `A heavy-duty pick-up, ${formatMass(4500, u)} or more` },
      { value: "unsure", label: "Not decided yet" },
    ],
  } as Question<"tow">,
  {
    id: "priorities",
    ask: "What matters most? Choose up to two.",
    multi: 2,
    options: () => [
      { value: "space", label: "Room to live in", hint: "More floor and storage for slow days inside." },
      { value: "offgrid", label: "Longer off-grid", hint: "More water, power and stores between resupplies." },
      { value: "light", label: "An easier, lighter tow", hint: "Less weight behind you, a wider choice of tow vehicle." },
      { value: "compact", label: "Fits tight camps and tracks", hint: "A shorter body for narrow tracks and small sites." },
    ],
  } as Question<"priorities">,
];

/* ------------------------------------------------------------------ */
/* Scoring, from the published specifications in lib/specs. The weights */
/* are a prototype choice, to be agreed with Bruder.                    */
/* ------------------------------------------------------------------ */

/** Ratings out of 5, worked out from where each published figure sits in the range. */
function ratings(m: Model) {
  const scale = (v: number) => 1 + 4 * v;
  const compact = 1 - inRange(m.id, (s) => s.totalLength);
  const narrow = 1 - inRange(m.id, (s) => s.width);
  return {
    space: scale(inRange(m.id, (s) => s.totalLength)),
    offgrid: scale((inRange(m.id, (s) => s.solar) + inRange(m.id, (s) => s.water)) / 2),
    light: scale(1 - inRange(m.id, (s) => s.atm[0])),
    compact: scale((compact + narrow) / 2),
  };
}

interface Scored {
  model: Model;
  score: number;
  fit: string[];
  watch: string[];
  ruledOut?: string;
}

function score(a: Answers, units: "kg" | "lb"): Scored[] {
  return MODELS.map((m) => {
    const spec = SPECS[m.id];
    const s = ratings(m);
    let total = 0;
    let max = 0;
    const fit: string[] = [];
    const watch: string[] = [];
    let ruledOut: string | undefined;
    const add = (got: number, of: number) => {
      total += got;
      max += of;
    };

    if (a.crew != null) {
      if (spec.sleeps >= a.crew) {
        add(10, 10);
        fit.push(`${spec.sleepsLabel}, ${a.crew === 1 ? "with room to spare for you" : `for the ${a.crew >= 5 ? "five or more" : a.crew === 4 ? "three or four" : "two"} of you`}.`);
      } else {
        // Only the EXP-4, whose extra berths are an optional rooftop tent.
        add(3, 10);
        watch.push("Sleeps 2 inside. More berths need the optional rooftop tent.");
      }
    }

    if (a.terrain) {
      const t = { sealed: s.space, corrugated: (s.offgrid + 5) / 2, remote: s.offgrid, technical: s.compact }[a.terrain];
      add(t * 2, 10);
      if (a.terrain === "corrugated") fit.push("Patented suspension with up to 300 mm of wheel travel.");
      else if (t >= 4) fit.push({ sealed: "Among the longest in the range, with room to live in.", remote: "Among the most solar and water in the range.", technical: "Short and narrow enough for technical tracks." }[a.terrain]);
      else if (t < 2.5) watch.push({ sealed: "Among the smaller machines for long stays.", remote: "Carries less solar and water than others in the range.", technical: "Long and wide for tight, technical tracks." }[a.terrain]);
    }

    if (a.trips) {
      const t = { weekends: (s.light + s.compact) / 2, weeks: (s.offgrid + s.space + s.light) / 3, months: (s.offgrid + s.space) / 2 }[a.trips];
      add(t * 2, 10);
      if (t >= 4) fit.push({ weekends: "Light and compact for short breaks.", weeks: "Balanced for weeks away.", months: "Space and supplies for months on the road." }[a.trips]);
      else if (t < 2.5) watch.push({ weekends: "A lot to tow for short breaks.", weeks: "Tight for weeks at a time.", months: "Small for living on the road." }[a.trips]);
    }

    if (a.tow != null) {
      if (a.tow === "unsure") {
        add(s.light * 2, 10);
        if (s.light >= 4) fit.push("Tows behind a wide choice of vehicles.");
      } else {
        // The lightest chassis offered decides whether a model can be towed.
        const atm = spec.atm[0];
        const margin = (a.tow - atm) / a.tow;
        if (atm > a.tow) {
          add(0, 14);
          ruledOut = "Above your vehicle's towing rating";
          watch.push(`Loaded up to ${formatMass(atm, units)}, above your vehicle's ${formatMass(a.tow, units)}.`);
        } else if (margin < 0.1) {
          add(7, 14);
          watch.push(`Loaded up to ${formatMass(atm, units)}, right at your vehicle's rating.`);
        } else {
          add(14, 14);
          fit.push(`Loaded up to ${formatMass(atm, units)}, within your vehicle's ${formatMass(a.tow, units)}.`);
        }
      }
    }

    for (const p of a.priorities ?? []) {
      const t = s[p];
      add(t * 3, 15);
      if (t >= 4) fit.push({ space: "Among the longest in the range.", offgrid: "Among the most solar and water in the range.", light: "The lightest to tow in the range.", compact: "Among the shortest and narrowest in the range." }[p]);
    }

    const pct = max ? Math.round((total / max) * 100) : 50;
    return { model: m, score: ruledOut ? Math.min(pct, 35) : pct, fit, watch, ruledOut };
  }).sort((x, y) => y.score - x.score);
}

/* ------------------------------------------------------------------ */

type Line = { who: "guide" | "you"; text: string; q?: QId };

export function FindYourBruder() {
  const { region } = useRegion();
  const u = region.units;
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [typing, setTyping] = useState(false);
  const [multi, setMulti] = useState<string[]>([]);
  const [started, setStarted] = useState(false);
  const shortRef = useStickyFit<HTMLElement>();
  const firstOption = useRef<HTMLButtonElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const reduced = useRef(false);
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const done = step >= QUESTIONS.length;
  const ranked = useMemo(() => score(answers, u), [answers, u]);
  const answeredCount = Object.keys(answers).length;
  const q = QUESTIONS[step];

  // The conversation so far, built from the answers.
  const lines: Line[] = [];
  QUESTIONS.slice(0, Math.min(step + 1, QUESTIONS.length)).forEach((qq, i) => {
    if (qq.lead) lines.push({ who: "guide", text: qq.lead });
    if (i < step || !typing) lines.push({ who: "guide", text: qq.ask, q: qq.id });
    const a = answers[qq.id];
    if (a != null && i < step) {
      const opts = qq.options(u) as Option<unknown>[];
      const text = Array.isArray(a) ? (a as unknown[]).map((x) => opts.find((o) => o.value === x)?.label).join(" and ") : opts.find((o) => o.value === a)?.label ?? "";
      lines.push({ who: "you", text, q: qq.id });
    }
  });

  // Each new question: a short pause while the guide "types", then focus the first answer.
  const advance = (next: number) => {
    setStep(next);
    setMulti([]);
    if (reduced.current) {
      requestAnimationFrame(() => (next >= QUESTIONS.length ? resultRef.current : firstOption.current)?.focus({ preventScroll: true }));
      return;
    }
    setTyping(true);
    window.setTimeout(
      () => {
        setTyping(false);
        requestAnimationFrame(() => (next >= QUESTIONS.length ? resultRef.current : firstOption.current)?.focus({ preventScroll: true }));
      },
      next >= QUESTIONS.length ? 1400 : 750,
    );
  };

  // Keep the newest line in view inside the conversation panel.
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced.current ? "auto" : "smooth" });
  }, [step, typing]);

  const answer = (id: QId, value: unknown) => {
    setAnswers((x) => ({ ...x, [id]: value }));
    advance(QUESTIONS.findIndex((qq) => qq.id === id) + 1);
  };

  // Change an earlier answer: return to that question, keeping later answers.
  const revisit = (id: QId) => {
    const i = QUESTIONS.findIndex((qq) => qq.id === id);
    setStep(i);
    setTyping(false);
    const cur = answers[id];
    setMulti(Array.isArray(cur) ? (cur as string[]) : []);
    setAnswers((x) => {
      const n = { ...x };
      for (const qq of QUESTIONS.slice(i)) delete n[qq.id];
      return n;
    });
    requestAnimationFrame(() => firstOption.current?.focus({ preventScroll: true }));
  };

  const restart = () => {
    setAnswers({});
    setMulti([]);
    setStep(0);
    setTyping(false);
    requestAnimationFrame(() => firstOption.current?.focus({ preventScroll: true }));
  };

  const top = ranked[0];
  const second = ranked.find((r, i) => i > 0 && !r.ruledOut);

  const rootRef = useRef<HTMLDivElement>(null);
  // Leave the intro: optionally answer the first question on the way in.
  const begin = (first?: number) => {
    setStarted(true);
    if (first != null) {
      setAnswers({ crew: first });
      advance(1);
    } else {
      requestAnimationFrame(() => firstOption.current?.focus({ preventScroll: true }));
    }
    requestAnimationFrame(() => rootRef.current?.scrollIntoView({ behavior: reduced.current ? "auto" : "smooth", block: "start" }));
  };

  if (!started) {
    const first = QUESTIONS[0];
    return (
      <div className={styles.intro} ref={rootRef} data-fx="off">
        <div className={styles.introCopy}>
          <ol className={styles.steps}>
            {[
              ["Tell us how you travel", "Who comes along, where you are headed and for how long."],
              ["Name your tow vehicle", "Anything above its rating drops down the list, with the reason shown."],
              ["Watch the range narrow", "Six machines re-rank with every answer, and you can change any answer."],
            ].map(([t, d], i) => (
              <li key={t} className={styles.stepItem} style={{ "--i": i } as CSSProperties}>
                <span className={styles.stepNum} aria-hidden="true">
                  0{i + 1}
                </span>
                <span>
                  <strong className={styles.stepTitle}>{t}</strong>
                  <span className={styles.stepLine}>{d}</span>
                </span>
              </li>
            ))}
          </ol>

          <div className={styles.quick}>
            <p className={styles.quickAsk} id="fyb-first">
              <span className={styles.mark} aria-hidden="true" />
              {first.ask}
            </p>
            <div className={styles.answers} role="group" aria-labelledby="fyb-first">
              {(first.options(u) as Option<number>[]).map((o, i) => (
                <button key={o.value} type="button" className={styles.option} style={{ "--i": i + 3 } as CSSProperties} onClick={() => begin(o.value)}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.introFoot}>
            <button type="button" className={`btn ${styles.go}`} onClick={() => begin()}>
              Start the match
              <span className={styles.goArrow} aria-hidden="true">
                &rarr;
              </span>
            </button>
            <p className={styles.introMeta}>Five questions, about a minute. Based on Bruder's published specifications.</p>
          </div>
        </div>

        <figure className={styles.lineup} aria-label="The six machines in the range">
          <ul>
            {MODELS.map((m, i) => {
              const img = imageFor(m.id);
              const sub = subjectFor(img.file);
              const pos = sub ? `${Math.round(((sub.box[0] + sub.box[2]) / 2) * 100)}% ${Math.round(((sub.box[1] + sub.box[3]) / 2) * 100)}%` : undefined;
              return (
                <li key={m.id} className={styles.tile} style={{ "--i": i } as CSSProperties}>
                  <span className={styles.tilePhoto}>
                    {img.src && <Image src={img.src} alt="" fill sizes="(max-width: 900px) 50vw, 18vw" style={{ objectPosition: pos }} />}
                  </span>
                  <span className={styles.tileName}>{m.id}</span>
                  <span className={styles.tileMeta}>
                    {SPECS[m.id].sleepsLabel}
                  </span>
                </li>
              );
            })}
          </ul>
        </figure>
      </div>
    );
  }

  return (
    <div className={`${styles.wrap} ${styles.wrapIn}`} ref={rootRef} data-fx="off">
      <div className={styles.chat}>
        <div className={styles.log} ref={logRef} role="log" aria-live="polite" aria-label="Conversation">
          {lines.map((l, i) => (
            <div key={`${l.who}-${l.q ?? "lead"}-${i}`} className={`${styles.line} ${l.who === "you" ? styles.you : styles.guide}`}>
              {l.who === "guide" && <span className={styles.mark} aria-hidden="true" />}
              <p className={styles.bubble}>
                <span className="visually-hidden">{l.who === "guide" ? "Bruder guide: " : "You: "}</span>
                {l.text}
              </p>
              {l.who === "you" && l.q && !typing && (
                <button type="button" className={styles.change} onClick={() => revisit(l.q!)}>
                  Change<span className="visually-hidden"> this answer</span>
                </button>
              )}
            </div>
          ))}
          {typing && (
            <div className={`${styles.line} ${styles.guide}`}>
              <span className={styles.mark} aria-hidden="true" />
              <p className={`${styles.bubble} ${styles.typing}`}>
                {done ? <span className={styles.weighing}>Weighing six machines against your answers</span> : <span className="visually-hidden">The guide is typing</span>}
                <i />
                <i />
                <i />
              </p>
            </div>
          )}
        </div>

        {!done && !typing && q && !q.multi && (
          <div className={styles.answers} key={q.id} role="group" aria-label={q.ask}>
            {(q.options(u) as Option<string | number>[]).map((o, i) => (
              <button key={String(o.value)} ref={i === 0 ? firstOption : undefined} type="button" className={styles.option} style={{ "--i": i } as CSSProperties} onClick={() => answer(q.id, o.value)}>
                {o.label}
              </button>
            ))}
          </div>
        )}

        {!done && !typing && q && q.multi && (
          <div className={styles.picker} key={q.id}>
            <div className={styles.picks} role="group" aria-label={q.ask}>
              {(q.options(u) as Option<string | number>[]).map((o, i) => {
                const v = String(o.value);
                const at = multi.indexOf(v);
                const on = at >= 0;
                const full = !on && multi.length >= (q.multi ?? 1);
                return (
                  <button
                    key={v}
                    ref={i === 0 ? firstOption : undefined}
                    type="button"
                    className={`${styles.pick} ${on ? styles.pickOn : ""} ${full ? styles.pickFull : ""}`}
                    style={{ "--i": i } as CSSProperties}
                    aria-pressed={on}
                    aria-disabled={full || undefined}
                    onClick={() => {
                      if (full) return;
                      setMulti(on ? multi.filter((x) => x !== v) : [...multi, v]);
                    }}
                  >
                    <span className={styles.pickBox} aria-hidden="true">
                      {on ? (
                        <span key={at} className={styles.pickNum}>
                          {at + 1}
                        </span>
                      ) : null}
                    </span>
                    <span className={styles.pickText}>
                      <span className={styles.pickLabel}>{o.label}</span>
                      {o.hint && <span className={styles.pickHint}>{o.hint}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className={styles.pickBar}>
              <p className={styles.pickCount} aria-live="polite">
                <span className={styles.pickDots} aria-hidden="true">
                  {Array.from({ length: q.multi }, (_, i) => (
                    <i key={i} className={i < multi.length ? styles.dotOn : ""} />
                  ))}
                </span>
                {multi.length === 0
                  ? `Choose up to ${q.multi === 2 ? "two" : q.multi}`
                  : multi.length < q.multi
                    ? "One chosen. Add another, or carry on."
                    : "Two chosen. Clear one to change your pick."}
              </p>
              <button type="button" className={`btn ${styles.go}`} disabled={!multi.length} onClick={() => answer(q.id, multi)}>
                Show my match
                <span className={styles.goArrow} aria-hidden="true">
                  &rarr;
                </span>
              </button>
            </div>
          </div>
        )}

        {!done && (
          <div className={styles.progress} aria-hidden="true">
            <span className={styles.progressLabel}>
              Question {Math.min(step + 1, QUESTIONS.length)} of {QUESTIONS.length}
            </span>
            <span className={styles.progressBars}>
              {QUESTIONS.map((qq, i) => (
                <span key={qq.id} className={i < step ? styles.stepDone : i === step ? styles.stepNow : ""} />
              ))}
            </span>
          </div>
        )}

        {done && !typing && top && (
          <div className={styles.result}>
            <p className={styles.resultEyebrow}>Your closest match</p>
            <MatchCard r={top} big headingRef={resultRef} />
            {second && (
              <>
                <p className={styles.resultEyebrow}>Also worth a look</p>
                <MatchCard r={second} />
              </>
            )}
            <div className={styles.resultActions}>
              <button type="button" className="btn btn-text" onClick={restart}>
                Start again
              </button>
              <Link href="/models#compare" className="btn btn-text">
                Compare all six
              </Link>
            </div>
          </div>
        )}
      </div>

      <aside ref={shortRef} className={styles.shortlist} aria-label="Live shortlist">
        <p className={styles.shortTitle}>
          Live shortlist
          <span>{answeredCount ? `${answeredCount} of ${QUESTIONS.length} answers` : "Updates as you answer"}</span>
        </p>
        <ol className={styles.bars}>
          {MODELS.map((m) => {
            const r = ranked.find((x) => x.model.id === m.id)!;
            const rank = ranked.indexOf(r);
            const lead = answeredCount > 0 && rank === 0;
            return (
              <li key={m.id} className={`${styles.bar} ${lead ? styles.barLead : ""} ${r.ruledOut ? styles.barOut : ""}`} style={{ "--rank": rank } as CSSProperties}>
                <span className={styles.barName}>{m.id}</span>
                <span className={styles.barTrack} aria-hidden="true">
                  <span className={styles.barFill} style={{ transform: `scaleX(${answeredCount ? r.score / 100 : 0.5})` }} />
                </span>
                <span className={styles.barPct}>{answeredCount ? `${r.score}%` : ""}</span>
                {r.ruledOut && <span className={styles.barWhy}>{r.ruledOut}</span>}
              </li>
            );
          })}
        </ol>
        <p className={styles.fine}>Based on Bruder's published specifications. A starting point, not advice. Confirm the tow check with your own vehicle.</p>
      </aside>
    </div>
  );
}

function MatchCard({ r, big, headingRef }: { r: Scored; big?: boolean; headingRef?: React.Ref<HTMLHeadingElement> }) {
  const img = imageFor(r.model.id);
  const sub = subjectFor(img.file);
  const pos = sub ? `${Math.round(((sub.box[0] + sub.box[2]) / 2) * 100)}% ${Math.round(((sub.box[1] + sub.box[3]) / 2) * 100)}%` : undefined;
  return (
    <article className={`${styles.card} ${big ? styles.cardBig : ""}`}>
      {big && img.src && (
        <div className={styles.cardPhoto}>
          <Image src={img.src} alt="" fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectPosition: pos }} className={styles.cardImg} />
        </div>
      )}
      <div className={styles.cardBody}>
        {big && img.note && <p className={styles.rep}>{img.note}</p>}
        <div className={styles.cardHead}>
          <h3 ref={headingRef} tabIndex={headingRef ? -1 : undefined} className={styles.cardName}>
            {r.model.id}
          </h3>
          <p className={styles.cardPct}>
            <strong>{r.score}%</strong> match
          </p>
        </div>
        <p className={styles.cardLine}>{SPECS[r.model.id].line}</p>
        {big && (
          <ul className={styles.reasons}>
            {r.fit.slice(0, 4).map((t, i) => (
              <li key={t} className={styles.fit} style={{ "--i": i } as CSSProperties}>
                {t}
              </li>
            ))}
            {r.watch.slice(0, 2).map((t, i) => (
              <li key={t} className={styles.watch} style={{ "--i": i + 4 } as CSSProperties}>
                {t}
              </li>
            ))}
          </ul>
        )}
        <div className={styles.cardActions}>
          <Link href={`/models/${r.model.slug}`} className={big ? "btn" : "btn btn-ghost"}>
            Explore the {r.model.id}
          </Link>
          {big && (
            <Link href={`/configure?model=${r.model.id}`} className="btn btn-ghost">
              Configure it
            </Link>
          )}
          {big && (
            <Link href={`/reserve?model=${r.model.id}`} className="btn btn-ghost">
              Reserve a build slot
            </Link>
          )}
          {big && (
            <Link href={`/tow-match?model=${r.model.id}`} className="btn btn-text">
              Check it with Tow-Match
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

