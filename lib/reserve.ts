import type { ModelId, RegionId } from "./data";

/*
 * Reserve a build slot. DEMO: no payment is taken and nothing is sent.
 *
 * Every amount, window, channel and term here is a placeholder for Bruder to
 * confirm, market by market, after legal review. Change the amounts in
 * DEPOSITS and the wording in TERMS; the page reads both.
 */

export interface Deposit {
  currency: "AUD" | "USD" | "EUR" | "AED";
  amount: number;
  /** "direct": Bruder takes the reservation. "dealer": passed to an appointed dealer. */
  channel: "direct" | "dealer";
  /** Who calls the buyer back, as it reads in a sentence. */
  team: string;
}

export const DEPOSITS: Record<RegionId, Deposit> = {
  au: { currency: "AUD", amount: 500, channel: "direct", team: "the Australian sales team" },
  na: { currency: "USD", amount: 500, channel: "direct", team: "the North American export team" },
  eu: { currency: "EUR", amount: 500, channel: "direct", team: "a European specialist" },
  uae: { currency: "AED", amount: 2000, channel: "dealer", team: "your appointed dealer, with a Bruder advisor" },
  global: { currency: "AUD", amount: 500, channel: "direct", team: "the Bruder sales team" },
};

export function money(amount: number, currency: Deposit["currency"]) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency, currencyDisplay: "code", maximumFractionDigits: 0 }).format(amount).replace(/ /g, " ");
}

/** The terms in plain words, shown beside the button. Copy to verify. */
export const TERMS = [
  "Fully refundable until you sign the build specification. Ask and it is returned to the card you paid with.",
  "Credited in full against the final price of this build.",
  "Holds a place in the build queue for this model. It is not a contract to buy.",
  "Terms differ by country and are subject to local consumer law.",
];

/** Demo lead time in weeks from reservation to build start, by model. */
const LEAD_WEEKS: Record<ModelId, number> = {
  "ADX-21": 38,
  "ADX-18": 34,
  "EXP-10": 26,
  "EXP-8": 24,
  "EXP-7": 22,
  "EXP-4": 20,
};

/** An expected build window, as a quarter: "July to September 2027". Demo. */
export function buildWindow(model: ModelId, from = new Date()) {
  const d = new Date(from.getTime() + LEAD_WEEKS[model] * 7 * 864e5);
  const q = Math.floor(d.getMonth() / 3);
  const months = ["January to March", "April to June", "July to September", "October to December"];
  return `${months[q]} ${d.getFullYear()}`;
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** A demo reservation number and queue place. A live site issues both from the server. */
export function reservationFor(code: string, at: Date) {
  const h = hash(`${code}|${at.toISOString()}`);
  return {
    number: `RSV-${at.getFullYear().toString().slice(2)}${String(at.getMonth() + 1).padStart(2, "0")}-${h.toString(36).toUpperCase().slice(0, 5).padStart(5, "0")}`,
    place: 8 + (h % 27),
  };
}

/** The next business day at 10:00 local time, for the call-back. */
export function nextBusinessDay(from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  return d;
}

/** A calendar file for the advisor call. */
export function callIcs(when: Date, model: string, number: string) {
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(when.getTime() + 30 * 60000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Bruder RV prototype//EN",
    "BEGIN:VEVENT",
    `UID:${number}@prototype.invalid`,
    `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(when)}`,
    `DTEND:${f(end)}`,
    `SUMMARY:Bruder advisor call: ${model} reservation ${number}`,
    "DESCRIPTION:Demo reservation. Your advisor confirms the time when they first call.",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export const RESERVATIONS_KEY = "bruder-proto-reservations";
