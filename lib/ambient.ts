/**
 * Ambient soundtrack, composed live with the Web Audio API.
 *
 * Original and generated in the browser, so there is no audio file and no
 * licence to clear. Slow and wide: a low drone, warm pads moving through four
 * chords, sparse piano-like notes in a long reverb, a muted pulse that enters
 * after the opening, and a faint air texture.
 *
 * It never starts on its own. Browsers block sound before a gesture, and
 * WCAG 1.4.2 asks for a control, so it plays only after the visitor presses
 * the sound button. It keeps playing across page changes, fades on stop, and
 * pauses while the tab is hidden.
 *
 * To use a recorded track instead, replace start() and stop() with an
 * HTMLAudioElement set to loop; the subscribe API can stay as it is.
 */

type Listener = (on: boolean) => void;

const listeners = new Set<Listener>();
let on = false;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timer: number | null = null;
let stopTimer: number | null = null;
let voices: { stop: (t: number) => void }[] = [];

// D major, voiced low and open. Each chord holds for one phrase.
const CHORDS: number[][] = [
  [50, 57, 62, 64, 69], // D add9
  [47, 54, 59, 62, 66], // B minor 7
  [43, 50, 55, 59, 62], // G major 7
  [45, 52, 57, 59, 64], // A sus2
];
const MELODY = [62, 64, 66, 69, 71, 74, 76, 78, 81]; // D major pentatonic, upper octaves
const PHRASE = 13.7; // seconds per chord, about 16 beats at 70 bpm
const BEAT = 60 / 70;

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function emit() {
  listeners.forEach((l) => l(on));
}

export function subscribe(l: Listener) {
  listeners.add(l);
  l(on);
  return () => {
    listeners.delete(l);
  };
}

export function isSupported() {
  return typeof window !== "undefined" && ("AudioContext" in window || "webkitAudioContext" in window);
}

function impulse(c: AudioContext, seconds: number) {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
  }
  return buf;
}

function build(c: AudioContext) {
  const out = c.createGain();
  out.gain.value = 0;
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.ratio.value = 3;
  out.connect(comp).connect(c.destination);

  const verb = c.createConvolver();
  verb.buffer = impulse(c, 5.5);
  const verbOut = c.createGain();
  verbOut.gain.value = 0.55;
  verb.connect(verbOut).connect(out);

  // Dotted-eighth echo for the pulse.
  const delay = c.createDelay(2);
  delay.delayTime.value = BEAT * 0.75;
  const fb = c.createGain();
  fb.gain.value = 0.32;
  const delayTone = c.createBiquadFilter();
  delayTone.type = "lowpass";
  delayTone.frequency.value = 1400;
  delay.connect(delayTone).connect(fb).connect(delay);
  delayTone.connect(out);
  delayTone.connect(verb);

  return { out, verb, delay };
}

type Bus = ReturnType<typeof build>;

function drone(c: AudioContext, bus: Bus) {
  const g = c.createGain();
  g.gain.value = 0.13;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 220;
  const a = c.createOscillator();
  a.type = "sine";
  a.frequency.value = hz(38);
  const b = c.createOscillator();
  b.type = "triangle";
  b.frequency.value = hz(26);
  b.detune.value = 4;
  // A slow swell so the drone breathes.
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.05;
  const depth = c.createGain();
  depth.gain.value = 0.04;
  lfo.connect(depth).connect(g.gain);
  a.connect(lp);
  b.connect(lp);
  lp.connect(g).connect(bus.out);
  g.connect(bus.verb);
  [a, b, lfo].forEach((o) => o.start());
  return { stop: (t: number) => [a, b, lfo].forEach((o) => o.stop(t)) };
}

function air(c: AudioContext, bus: Bus) {
  const len = c.sampleRate * 4;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 5200;
  bp.Q.value = 0.7;
  const g = c.createGain();
  g.gain.value = 0.012;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.07;
  const depth = c.createGain();
  depth.gain.value = 0.009;
  lfo.connect(depth).connect(g.gain);
  src.connect(bp).connect(g).connect(bus.verb);
  src.start();
  lfo.start();
  return { stop: (t: number) => [src, lfo].forEach((o) => o.stop(t)) };
}

function pad(c: AudioContext, bus: Bus, notes: number[], t: number, len: number) {
  const g = c.createGain();
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 0.6;
  lp.frequency.setValueAtTime(500, t);
  lp.frequency.linearRampToValueAtTime(1300, t + len * 0.5);
  lp.frequency.linearRampToValueAtTime(600, t + len + 4);
  const peak = 0.05;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + 4.5);
  g.gain.setValueAtTime(peak, t + len - 0.5);
  g.gain.linearRampToValueAtTime(0, t + len + 5);
  lp.connect(g);
  g.connect(bus.out);
  g.connect(bus.verb);
  notes.forEach((m, i) => {
    [-7, 7].forEach((det) => {
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = hz(m);
      o.detune.value = det + (i % 2 ? 2 : -2);
      o.connect(lp);
      o.start(t);
      o.stop(t + len + 5.2);
    });
  });
}

function bell(c: AudioContext, bus: Bus, m: number, t: number, level: number) {
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 4.2);
  const pan = c.createStereoPanner();
  pan.pan.value = Math.random() * 1.2 - 0.6;
  const a = c.createOscillator();
  a.type = "sine";
  a.frequency.value = hz(m);
  const b = c.createOscillator();
  b.type = "triangle";
  b.frequency.value = hz(m + 12);
  const bg = c.createGain();
  bg.gain.value = 0.18;
  a.connect(g);
  b.connect(bg).connect(g);
  g.connect(pan);
  const dry = c.createGain();
  dry.gain.value = 0.35;
  pan.connect(dry).connect(bus.out);
  pan.connect(bus.verb);
  [a, b].forEach((o) => {
    o.start(t);
    o.stop(t + 4.3);
  });
}

function pulse(c: AudioContext, bus: Bus, m: number, t: number, level: number) {
  const o = c.createOscillator();
  o.type = "triangle";
  o.frequency.value = hz(m);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(900, t);
  lp.frequency.exponentialRampToValueAtTime(260, t + 0.35);
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  o.connect(lp).connect(g);
  g.connect(bus.out);
  g.connect(bus.delay);
  o.start(t);
  o.stop(t + 0.55);
}

/** Schedules the score a little ahead of the clock, phrase by phrase. */
function sequencer(c: AudioContext, bus: Bus) {
  const t0 = c.currentTime + 0.1;
  let phrase = 0;
  let nextPhrase = t0;
  let nextPulse = t0 + PHRASE; // the pulse enters with the second chord
  let nextBell = t0 + 2.5;
  let last = 66;

  const tick = () => {
    const ahead = c.currentTime + 1.5;
    while (nextPhrase < ahead) {
      pad(c, bus, CHORDS[phrase % CHORDS.length], nextPhrase, PHRASE);
      phrase++;
      nextPhrase += PHRASE;
    }
    while (nextPulse < ahead) {
      const idx = Math.floor((nextPulse - t0) / PHRASE) % CHORDS.length;
      const root = CHORDS[idx][0] + 12;
      const step = Math.round((nextPulse - t0) / (BEAT / 2));
      // Eighth notes, accented on the beat, thinning out in every fourth phrase.
      const rest = idx === 3 && step % 4 !== 0;
      if (!rest) pulse(c, bus, step % 8 === 6 ? root + 7 : root, nextPulse, step % 2 ? 0.035 : 0.06);
      nextPulse += BEAT / 2;
    }
    while (nextBell < ahead) {
      // Mostly stepwise, staying near the last note, so it reads as a line.
      const i = MELODY.indexOf(last);
      const move = [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)];
      last = MELODY[Math.min(MELODY.length - 1, Math.max(0, i + move))];
      bell(c, bus, last, nextBell, 0.07);
      if (Math.random() < 0.3) bell(c, bus, last - 5, nextBell + BEAT * 0.5, 0.04);
      nextBell += BEAT * [2, 3, 4, 4, 6][Math.floor(Math.random() * 5)];
    }
  };
  tick();
  return window.setInterval(tick, 250);
}

function onVisibility() {
  if (!ctx || !on) return;
  if (document.hidden) void ctx.suspend();
  else void ctx.resume();
}

export async function start() {
  if (on || !isSupported()) return;
  if (stopTimer) {
    clearTimeout(stopTimer);
    stopTimer = null;
    teardown();
  }
  const AC: typeof AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new AC({ latencyHint: "playback" });
  await ctx.resume();
  const bus = build(ctx);
  master = bus.out;
  voices = [drone(ctx, bus), air(ctx, bus)];
  timer = sequencer(ctx, bus);
  const t = ctx.currentTime;
  master.gain.setValueAtTime(0, t);
  master.gain.linearRampToValueAtTime(0.75, t + 3);
  document.addEventListener("visibilitychange", onVisibility);
  on = true;
  emit();
}

function teardown() {
  if (timer) clearInterval(timer);
  timer = null;
  document.removeEventListener("visibilitychange", onVisibility);
  const c = ctx;
  ctx = null;
  master = null;
  voices = [];
  if (c) void c.close();
}

export function stop() {
  if (!on || !ctx || !master) return;
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(0, t + 1.2);
  voices.forEach((v) => v.stop(t + 1.3));
  on = false;
  emit();
  stopTimer = window.setTimeout(() => {
    stopTimer = null;
    teardown();
  }, 1400);
}

export function toggle() {
  if (on) stop();
  else void start();
}
