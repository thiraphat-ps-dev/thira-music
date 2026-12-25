/* thira-music (https://github.com/thiraphat-ps-dev/thira-music), MIT. Built by scripts/build.mjs; do not edit by hand.
   Tracks: afterglow, andalusian-fire, back-booth, backroom-blue, bar-of-seven, barn-door-sun, barrel-hop, bedroom-window, big-band-night, bike-ride-home, bit-crusher, block-garden, blue-kettle, blue-shutters, blurred-lights, brass-knuckle, breakbeat-lullaby, bus-stop-sun, candle-waltz, candy-drop, canopy-drums, carnival-gate, cassette-90s, cassette-summer, cat-on-keys, cathedral-of-ash, cellar-door, chrome-rave, chrome-sunset, clockmakers-cat, concrete-garden, concrete-kings, coral-bubbles, corner-bakery, corner-shop, cracked-vinyl, cradle-moon, dead-lot, desk-lamp, dhol-rush, dim-floor, drop-zone, dust-road-song, dusty-boots, dusty-break, dusty-records, elevator-to-the-40th, event-horizon, every-light-left-on, fault-line, fishbowl, flea-market-dusk, fog-station, future-bloom, garden-hose, gear-logic, glass-ceiling, glass-rain, gold-rush, golden-pavilion, greenhouse, hammock-hour, hanami-walk, harbor-lights, hard-reset, high-noon, hillside-jig, hollow-stairs, honky-tonk, hymn-for-the-night-bus, iron-gate, island-time, jade-river, jingle-defeat, jingle-level-up, jingle-treasure, jingle-victory, juniper-road, kantrum-surin, keyboard-storm, khlui-dawn, kite-season, koto-rain, lagoon-sway, lagos-sunrise, lanna-mist, lantern-alley, last-banner, last-page, last-table, last-train-glow, last-wave, late-bus-home, lazy-veranda, lemon-window, letters-to-the-tide, likay-stage, little-lantern, long-take, luk-thung-bus-stop, lute-and-lantern, mall-fountain, mango-breeze, midnight-diner, midnight-laundromat, mirror-ball, molam-night-fair, moon-bus, moonlit-rave, moth-and-lamp, music-box-waltz, neon-drive, neon-overdrive, neon-runner, night-ferry, night-shift-vending, nine-lamps, noodle-steam, nora-tide, one-chord-garden, orange-peel, orbit-hall, overclock, paper-boats, paper-lanterns, paper-planes, phin-and-ranat, phin-moonlight, phone-booth, pillow-talk, pink-neon-taxi, pixel-parade, pixel-picnic, plaza-cumbia, pocket-radio, porch-light, porch-strings, quiet-arcade, quiet-letters, quiet-library, rain-delay, ramwong-evening, ranat-chase, red-corridor, rice-field-morning, rice-moon-lam, rooftop-jazz, rooftop-tea, salt-and-rope, sand-kings, saw-u-river, second-blanket, shadow-vent, shibuya-nights, skankin-pier, sky-lantern, slow-elevator, slow-signal, slow-tide, slow-waltz-home, snow-day, snow-globe, soft-bass-yard, soft-launch, starter-pistol, static-dreams, steel-furnace, store-3am, sugar-rush, sunday-choir, sunday-laundry, sunday-market, sunset-deep, temple-bronze, temple-rain, third-witness, ticket-stub, tidal-pulse, tide-pool, tin-roof-rain, torii-mist, toy-march, tram-line-9, two-chords-one-window, unsent-letter, velvet-floor, velvet-operator, velvet-trio, window-rain, window-seat, winter-kitchen, wub-temple */
var ThiraMusic = (() => {
'use strict';
// thira-music engine: plays a track (plain data) with Web Audio. No samples, no dependencies.

const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** 'C4' -> 60, 'Bb1' -> 34. Numbers pass through. */
function midi(n) {
  if (typeof n === 'number') return n;
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(n);
  if (!m) throw new Error('Bad note name: ' + n);
  return NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12;
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const VEL = { X: 1, x: 0.75, o: 0.4, O: 0.8 };

const MASTER = {
  level: 0.85, tone: 5200, drive: 1.5, wobble: false, crackle: 0,
  reverb: 0.5, reverbTime: 2.2, echoSteps: 3, echoFeedback: 0.32,
  duck: 0.55, drumTone: 7000,
};
const KIT = {
  kick: { from: 130, to: 46, sweep: 0.09, decay: 0.3, level: 0.95 },
  snare: { freq: 1800, q: 0.7, level: 0.42, decay: 0.17, body: 200, bodyLevel: 0.2, late: 0.012 },
  hat: { freq: 7000, level: 0.13, decay: 0.04, open: 0.2 },
  crash: { freq: 5000, level: 0.2, decay: 1.2 },
  rim: { level: 0.4 },
  tom: { from: 180, to: 90, decay: 0.35, level: 0.55, skin: 0.12 },
  clap: { freq: 1300, level: 0.4, decay: 0.16 },
  riser: { len: 4, level: 0.12, from: 300, to: 9000 },
};
// tom lane characters pick the drum: h high, m mid, l low (X x o O stay velocities on a mid tom)
const TOM = { h: 1.45, m: 1, l: 0.68 };

const trackBars = track => track.sections.reduce((n, s) => n + s.bars, 0);
const trackSeconds = track => trackBars(track) * (track.stepsPerBar || 16) * 60 / track.bpm / 4;

// one pattern for every bar, or a list of per-bar patterns that cycles
const laneOf = (x, b) => (Array.isArray(x) ? x[b % x.length] : x);
const eventsOf = (x, b) => (Array.isArray(x[0]) && Array.isArray(x[0][0]) ? x[b % x.length] : x);

// ----- modelled voices -----
// Each note is computed once into a buffer (the physics is too heavy for live nodes), then played like a sample.
// 24 kHz is plenty: these voices are dark, and it halves the work and the memory.
const MODEL_RATE = 24000;
const seeded = n => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const toBuffer = chans => {
  const b = new AudioBuffer({ numberOfChannels: chans.length, length: chans[0].length, sampleRate: MODEL_RATE });
  chans.forEach((c, i) => b.copyToChannel(c, i));
  return b;
};
// same loudness for every note: RMS of the first quarter second, and a short fade so the buffer end never clicks
const finish = (chans, rise = 0) => {
  const n = Math.min(chans[0].length, MODEL_RATE / 4), end = chans[0].length, fade = Math.min(2400, end);
  let e = 0;
  for (const c of chans) for (let i = 0; i < n; i++) e += c[i] * c[i];
  const k = 0.2 / Math.sqrt(e / (n * chans.length) || 1);
  for (const c of chans) { for (let i = 0; i < end; i++) c[i] *= k; for (let i = 0; i < fade; i++) c[end - 1 - i] *= i / fade; for (let i = 0, r = Math.min(end, Math.floor(rise * MODEL_RATE)); i < r; i++) c[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / r); }
  return toBuffer(chans);
};
// adds resonances [frequency, Q, gain] to a signal: the wooden body of a guitar or a bass
const addBody = (x, modes) => {
  const dry = x.slice();
  for (const [f, q, gain] of modes) {
    const w = 2 * Math.PI * f / MODEL_RATE, al = Math.sin(w) / (2 * q), a0 = 1 + al, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0, b = al / a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const y = b * (dry[i] - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = dry[i]; y2 = y1; y1 = y; x[i] += y * gain; }
  }
};
// a held note: one cycle built from its harmonics, read by one or more players with their own tuning, vibrato and seat
const sustained = (d, m, harmonic) => {
  const f = mtof(m), sr = MODEL_RATE, rnd = seeded(m * 53 + 11), len = Math.floor(sr * (d.seconds ?? 6)), size = 2048;
  const soft = new Float32Array(size + 1), full = new Float32Array(size + 1), players = d.players ?? 1;
  for (let n = 1; n <= 40 && n * f < sr * 0.42; n++) {
    const a = harmonic(n, n * f), ph = rnd() * 6.28;
    for (let i = 0; i <= size; i++) { const y = a * Math.sin(2 * Math.PI * n * i / size + ph); full[i] += y; soft[i] += y * Math.exp(-(n - 1) * 0.3); }
  }
  const chans = players > 1 ? [new Float32Array(len), new Float32Array(len)] : [new Float32Array(len)];
  for (let p = 0; p < players; p++) {
    const tune = players > 1 ? (rnd() - 0.5) * (d.detune ?? 16) : 0, rate = (d.vibRate ?? 5.2) * (0.94 + rnd() * 0.12), depth = (d.vib ?? 12) * 0.000578;
    const wait = 0.18 + rnd() * 0.15, turn = players > 1 ? rnd() * 6.28 : 0, base = f * size / sr * Math.pow(2, tune / 1200), seat = players > 1 ? p / (players - 1) : 0.5;
    const gains = players > 1 ? [Math.cos(seat * Math.PI / 2), Math.sin(seat * Math.PI / 2)] : [1];
    for (let i = 0, at = rnd() * size; i < len; i++) {
      const t = i / sr, v = Math.sin(2 * Math.PI * rate * t + turn) * Math.max(0, Math.min(1, (t - wait) / 0.5));
      at += base * (1 + v * depth); if (at >= size) at -= size;
      const k = at | 0, fr = at - k, open = Math.min(1, 0.25 + t / 0.16) * (0.85 + 0.15 * v);
      const y = (soft[k] + (soft[k + 1] - soft[k]) * fr) * (1 - open) + (full[k] + (full[k + 1] - full[k]) * fr) * open;
      for (let c = 0; c < chans.length; c++) chans[c][i] += y * gains[c] * (1 + 0.05 * v);
    }
  }
  if (d.air) { // breath or rosin: noise tuned to the note, strongest as the note starts
    let pk = 0; for (let i = 0; i < 2400; i++) pk = Math.max(pk, Math.abs(chans[0][i]));
    const w = 2 * Math.PI * Math.min(sr * 0.4, f * 2) / sr, al = Math.sin(w) / 3, a1 = -2 * Math.cos(w) / (1 + al), a2 = (1 - al) / (1 + al), b = al / (1 + al);
    for (const c of chans) for (let i = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0; i < len; i++) { const x = rnd() * 2 - 1, y = b * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; c[i] += y * pk * d.air * (1 + 2.5 * Math.exp(-i / (sr * 0.05))); }
  }
  return finish(chans, d.attack ?? 0.07);
};
const MODELS = {
  // bowed string, one player or a section: a saw-like string heard through the resonances of the body
  bow(d, m) {
    const peaks = [[280, 1], [480, 0.9], [1150, 0.7], [2600, 0.55]], dark = d.dark ?? 0.06;
    return sustained(d, m, (n, f) => Math.exp(-(n - 1) * dark) / n * peaks.reduce((a, [p, g]) => a + g * Math.exp(-Math.pow(Math.log2(f / p) / 0.45, 2)), 0.45));
  },
  // wind: `odd` takes the even harmonics away (0 flute or horn, 0.9 clarinet), `roll` is how fast the upper ones fade
  wind(d, m) {
    const odd = d.odd ?? 0, roll = d.roll ?? 1.1;
    return sustained({ air: 0.12, vib: 8, ...d }, m, n => Math.exp(-(n - 1) * roll) * (n % 2 ? 1 : 1 - odd));
  },
  // struck bar: a few decaying partials [ratio, gain, seconds]. The default is a marimba; long high partials give vibraphone, kalimba or bells
  mallet(d, m) {
    const f = mtof(m), sr = MODEL_RATE, rnd = seeded(m * 41 + 3), modes = d.modes || [[1, 1, 0.45], [3.93, 0.22, 0.12], [9.2, 0.07, 0.05]];
    const long = Math.max(...modes.map(x => x[2])), scale = Math.pow(2, (60 - m) / 24), out = new Float32Array(Math.floor(sr * Math.min(d.seconds ?? 5, long * scale * 6)));
    for (const [r, g, T] of modes) {
      if (f * r > sr * 0.42) continue;
      const w = 2 * Math.PI * f * r / sr, k = 2 * Math.cos(w), fade = Math.exp(-1 / (T * scale * sr));
      let s1 = 0, s2 = -Math.sin(w), a = g;
      for (let i = 0; i < out.length; i++) { out[i] += s1 * a; const y = k * s1 - s2; s2 = s1; s1 = y; a *= fade; }
    }
    for (let i = 0, y = 0; i < 700 && i < out.length; i++) { y += 0.25 * (rnd() * 2 - 1 - y); out[i] += y * (d.stick ?? 0.35) * Math.exp(-i / 90); }
    return finish([out], 0.0008);
  },
  // plucked string (Karplus-Strong): a burst of noise circulating in a delay line that loses its highs first
  pluck(d, m) {
    const f = mtof(m), sr = MODEL_RATE, rnd = seeded(m * 97 + 5), damp = d.damp ?? 0.35, t60 = (d.ring ?? 3.5) * Math.pow(2, (52 - m) / 24);
    const P = sr / f, N = Math.floor(P - damp - 0.1), fr = P - damp - N, c = (1 - fr) / (1 + fr), g = Math.pow(10, -3 / (f * t60));
    const line = new Float32Array(N), a = d.bright ?? 0.35, at = Math.max(1, Math.round(N * (d.pick ?? 0.22)));
    let e = Float32Array.from({ length: N }, () => rnd() * 2 - 1);
    for (let pass = 0, y = 0; pass < 4; pass++) for (let i = 0; i < N; i++) { y += a * (e[i] - y); if (pass % 2) e[i] = y; }
    let mean = 0;
    for (let i = 0; i < N; i++) mean += line[i] = e[i] - e[(i - at + N) % N];
    for (let i = 0; i < N; i++) line[i] -= mean / N;
    const out = new Float32Array(Math.floor(sr * Math.min(d.seconds ?? 3, t60)));
    for (let i = 0, p = 0, x1 = 0, l1 = 0, y1 = 0; i < out.length; i++) {
      const x = line[p], l = (1 - damp) * x + damp * x1, y = c * l + l1 - c * y1;
      x1 = x; l1 = l; y1 = y; line[p] = g * y; out[i] = x;
      if (++p === N) p = 0;
    }
    addBody(out, d.body || [[105, 6, 1.1], [205, 8, 0.8], [410, 6, 0.4]]);
    // the fingertip leaving the string
    if (d.finger !== 0) { let y = 0, pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(out[i])); for (let i = 0; i < 900; i++) { y += 0.12 * (rnd() * 2 - 1 - y); out[i] += y * pk * (d.finger ?? 0.5) * Math.exp(-i / 200); } }
    return finish([out]);
  },
  // felt piano: stretched partials that each decay in two stages, two slightly different strings left and right, a soft hammer
  felt(d, m) {
    const f = mtof(m), sr = MODEL_RATE, rnd = seeded(m * 31 + 7), hard = d.hard ?? 0.45, B = 0.00035 * Math.pow(2, (m - 60) / 10);
    const len = Math.floor(sr * Math.min(d.seconds ?? 4, 4 * Math.pow(2, (66 - m) / 24))), chans = [new Float32Array(len), new Float32Array(len)];
    for (let n = 1; n <= 18; n++) {
      const fn = n * f * Math.sqrt(1 + B * n * n);
      if (fn > sr * 0.42) break;
      const amp = Math.exp(-(n - 1) * (1.15 - hard)) * (0.25 + Math.abs(Math.sin(Math.PI * n / 7.3))) , T = 1.5 * Math.pow(2, (60 - m) / 20) / (1 + 0.45 * (n - 1));
      for (const [ch, cents] of [[0, -0.7], [1, 0.8]]) {
        const w = 2 * Math.PI * fn * Math.pow(2, (cents + (rnd() - 0.5) * 0.5) / 1200) / sr, k = 2 * Math.cos(w), ph = rnd() * 0.6;
        const x = chans[ch], fast = Math.exp(-1 / (T * 0.35 * sr)), slow = Math.exp(-1 / (T * 1.6 * sr));
        let s1 = Math.sin(ph - w), s2 = Math.sin(ph - 2 * w), ea = amp * 0.7, eb = amp * 0.3;
        for (let i = 0; i < len; i++) { const y = k * s1 - s2; s2 = s1; s1 = y; x[i] += y * (ea + eb); ea *= fast; eb *= slow; }
      }
    }
    const rise = Math.floor(sr * 0.006);
    let lo = 0;
    for (let i = 0; i < 2400; i++) {
      lo += 0.07 * (rnd() * 2 - 1 - lo);
      for (const x of chans) { if (i < rise) x[i] *= Math.sin(Math.PI / 2 * i / rise); x[i] += lo * (d.hammer ?? 0.8) * Math.exp(-i / 420) * Math.min(1, i / 40); }
    }
    return finish(chans);
  },
  // electric piano: a tine swinging past an off-centre pickup. Hard notes swing further, so they bark; the tail is almost a sine
  tine(d, m, layer) {
    const f = mtof(m), sr = MODEL_RATE, len = Math.floor(sr * (d.seconds ?? 4)), out = new Float32Array(len);
    const swing = (d.bark ?? 0.9) * [0.45, 0.75, 1.1][layer] * Math.pow(2, (60 - m) / 40), off = d.offset ?? 0.42, T = 1.5 * Math.pow(2, (60 - m) / 22);
    const w = 2 * Math.PI * f / sr, bell = (d.bell ?? 0.05) * [0.5, 0.8, 1.2][layer], rest = 1 / (1 + off * off);
    for (let i = 0; i < len; i++) {
      const t = i / sr, a = swing * (0.35 * Math.exp(-t / (T * 0.25)) + 0.65 * Math.exp(-t / T)) * Math.min(1, t / 0.003), x = a * Math.sin(w * i) + off;
      out[i] = 1 / (1 + x * x) - rest;
      if (t < 0.6 && f * 6.27 < sr * 0.45) out[i] += bell * Math.exp(-t / 0.09) * Math.sin(w * 6.27 * i) * Math.min(1, t / 0.001);
    }
    for (let i = 0, x1 = 0, y = 0; i < len; i++) { const x = out[i]; y = x - x1 + 0.997 * y; x1 = x; out[i] = y; }
    return finish([out]);
  },
};
// dusty drums: four takes of each hit, so no two in a row are the same recording
const DUSTY = {
  kick(rnd) {
    const n = 9600, x = new Float32Array(n), top = 105 + rnd() * 10;
    for (let i = 0, ph = 0, lo = 0; i < n; i++) {
      const t = i / MODEL_RATE; ph += 2 * Math.PI * (51 + top * Math.exp(-t / 0.022)) / MODEL_RATE; lo += 0.25 * (rnd() * 2 - 1 - lo);
      x[i] = Math.tanh(1.9 * Math.sin(ph) * Math.exp(-t / 0.11)) * 0.8 + lo * 0.5 * Math.exp(-t / 0.006);
    }
    return x;
  },
  snare(rnd) {
    const n = 9600, x = new Float32Array(n), tune = 1 + (rnd() - 0.5) * 0.02;
    for (let i = 0, lo = 0, hp = 0; i < n; i++) {
      const t = i / MODEL_RATE, w = rnd() * 2 - 1; lo += 0.62 * (w - lo); hp += 0.16 * (lo - hp);
      const wires = (lo - hp) * (0.75 * Math.exp(-t / 0.05) + 0.16 * Math.exp(-t / 0.13)) * Math.min(1, t / 0.0015);
      const skin = Math.sin(2 * Math.PI * tune * (178 * t + 1.1 * (1 - Math.exp(-t / 0.012)))) * Math.exp(-t / 0.055) * 0.5 + Math.sin(2 * Math.PI * 331 * tune * t) * Math.exp(-t / 0.03) * 0.25;
      x[i] = Math.tanh(1.6 * (wires + skin)) * 0.75;
    }
    return x;
  },
  rim(rnd) {
    const n = 3600, x = new Float32Array(n), tune = 1 + (rnd() - 0.5) * 0.02;
    for (let i = 0; i < n; i++) { const t = i / MODEL_RATE; x[i] = (Math.sin(2 * Math.PI * 420 * tune * t) * 0.5 + Math.sin(2 * Math.PI * 1130 * tune * t) * 0.35 + (rnd() - 0.5) * 0.5 * Math.exp(-t / 0.004)) * Math.exp(-t / 0.017); }
    return x;
  },
  hat(rnd, open) {
    const n = open ? 12000 : 3600, x = new Float32Array(n), T = open ? 0.12 : 0.017 + rnd() * 0.006, fs = [3127, 4211, 5393, 6427, 7801, 9203].map(f => f * (1 + (rnd() - 0.5) * 0.01));
    for (let i = 0, p1 = 0, h = 0; i < n; i++) {
      const t = i / MODEL_RATE; let y = (rnd() * 2 - 1) * 1.1;
      for (const f of fs) y += Math.sin(2 * Math.PI * f * t) * 0.22;
      h = 0.45 * (h + y - p1); p1 = y;
      x[i] = h * (Math.exp(-t / T) + 0.06 * Math.exp(-t / 0.06)) * Math.min(1, t / 0.0008) * 0.6;
    }
    return x;
  },
};
const modelCache = new WeakMap(), dustyCache = {};
const modelled = (d, m, layer) => {
  if (!modelCache.has(d)) modelCache.set(d, {});
  const c = modelCache.get(d), key = m + ':' + layer;
  return c[key] || (c[key] = MODELS[d.type](d, m, layer));
};
const layerOf = (d, vel) => (d.type === 'tine' ? (vel < 0.5 ? 0 : vel < 0.8 ? 1 : 2) : 0);
const dustyHit = (lane, open) => {
  const c = dustyCache[lane + !!open] || (dustyCache[lane + !!open] = [1, 2, 3, 4].map(k => toBuffer([DUSTY[lane](seeded(k * 1009), open)])));
  return c[Math.floor(Math.random() * c.length)];
};

class Session {
  constructor(ctx, track, out) {
    this.ctx = ctx; this.tr = track;
    const m = this.m = { ...MASTER, ...track.master };
    this.kit = {};
    for (const k in KIT) this.kit[k] = { ...KIT[k], ...(track.kit && track.kit[k]) };
    this.spb = track.stepsPerBar || 16;
    this.stepDur = 60 / track.bpm / 4;
    this.swing = track.swing || 0;
    this.human = track.humanize ?? 0.003;
    this.totalBars = trackBars(track);
    this.chords = {};
    for (const k in track.chords) this.chords[k] = track.chords[k].map(midi);
    this.waves = {}; this.marks = []; this.step = 0; this.next = 0;

    const g = v => { const x = ctx.createGain(); x.gain.value = v; return x; };
    this.g = g;

    // master chain: (tape wobble) -> lowpass -> soft saturation -> compressor -> out
    this.loops = [];
    this.bus = g(1);
    let head = this.bus;
    if (m.wobble) {
      const w = ctx.createDelay(0.05); w.delayTime.value = 0.012;
      const wow = ctx.createOscillator(); wow.frequency.value = 0.35;
      wow.connect(g(0.0012)).connect(w.delayTime); wow.start(); this.loops.push(wow);
      const fl = ctx.createOscillator(); fl.frequency.value = 3.1;
      fl.connect(g(0.00015)).connect(w.delayTime); fl.start(); this.loops.push(fl);
      head.connect(w); head = w;
    }
    const tone = this.tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = m.tone;
    head.connect(tone); head = tone;
    if (m.drive > 0) {
      const sat = ctx.createWaveShaper(), curve = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) curve[i] = Math.tanh((i / 511.5 - 1) * m.drive) / Math.tanh(m.drive);
      sat.curve = curve; head.connect(sat); head = sat;
    }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.2;
    head.connect(comp).connect(g(m.level)).connect(out);

    // shared effects
    this.verb = ctx.createConvolver(); this.verb.buffer = m.reverbDamp ? this.darkImpulse(m.reverbTime, m.reverbDamp) : this.impulse(m.reverbTime);
    this.verb.connect(g(m.reverb)).connect(this.bus);
    this.echo = ctx.createDelay(2); this.echo.delayTime.value = m.echoSteps * this.stepDur;
    const fbTone = ctx.createBiquadFilter(); fbTone.type = 'lowpass'; fbTone.frequency.value = 1800;
    this.echo.connect(fbTone).connect(g(m.echoFeedback)).connect(this.echo);
    this.duck = g(1); this.duck.connect(this.bus);
    this.echo.connect(this.duck);

    this.drums = ctx.createBiquadFilter(); this.drums.type = 'lowpass'; this.drums.frequency.value = m.drumTone;
    this.drums.connect(this.bus);
    this.noise = this.noiseBuffer(2);

    if (m.crackle > 0) {
      const cr = ctx.createBufferSource(); cr.buffer = this.crackleBuffer(); cr.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
      cr.connect(hp).connect(g(m.crackle)).connect(this.bus); cr.start();
      this.loops.push(cr);
    }

    if (m.rain > 0) {
      const rain = ctx.createBufferSource(); rain.buffer = this.rainBuffer(); rain.loop = true;
      rain.connect(g(m.rain)).connect(this.bus); rain.start(); this.loops.push(rain);
    }

    // one channel per instrument
    this.ch = {}; this.inp = {};
    for (const [name, def] of Object.entries(track.instruments)) {
      const ch = g(def.volume ?? 1);
      this.inp[name] = ch;
      if (def.dist) {
        // amp: drive into tanh, then a cabinet lowpass so the fizz stays out
        const sh = ctx.createWaveShaper(), curve = new Float32Array(2048), k = def.dist;
        for (let i = 0; i < 2048; i++) curve[i] = Math.tanh((i / 1023.5 - 1) * k) / Math.tanh(k);
        sh.curve = curve; sh.oversample = '2x';
        const cab = ctx.createBiquadFilter(); cab.type = 'lowpass'; cab.frequency.value = def.cab || 3400; cab.Q.value = 0.8;
        sh.connect(cab).connect(ch);
        this.inp[name] = sh;
      }
      ch.connect(def.duck ? this.duck : this.bus);
      if (def.reverb) ch.connect(g(def.reverb)).connect(this.verb);
      if (def.echo) ch.connect(g(def.echo)).connect(this.echo);
      if (def.tremolo) {
        const lfo = ctx.createOscillator(); lfo.frequency.value = def.tremoloRate || 4.3;
        lfo.connect(g(def.tremolo)).connect(ch.gain); lfo.start(); this.loops.push(lfo);
      }
      if (def.autopan) { // the slow left-right swing of a suitcase electric piano
        const pan = ctx.createStereoPanner(), lfo = ctx.createOscillator(); lfo.frequency.value = def.autopanRate || 1.6;
        ch.disconnect(); ch.connect(pan);
        pan.connect(def.duck ? this.duck : this.bus);
        if (def.reverb) pan.connect(g(def.reverb)).connect(this.verb);
        if (def.echo) pan.connect(g(def.echo)).connect(this.echo);
        lfo.connect(g(def.autopan)).connect(pan.pan); lfo.start(); this.loops.push(lfo);
      }
      this.ch[name] = ch;
    }
  }

  noiseBuffer(sec) {
    const b = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * sec), this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  crackleBuffer() {
    const len = this.ctx.sampleRate * 4, b = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.015;
    for (let k = 0; k < 46; k++) {
      const at = Math.floor(Math.random() * (len - 200)), amp = 0.25 + Math.random() * 0.75, w = 4 + Math.floor(Math.random() * 30);
      for (let i = 0; i < w; i++) d[at + i] += (Math.random() * 2 - 1) * amp * (1 - i / w);
    }
    return b;
  }
  impulse(sec) {
    const len = Math.floor(this.ctx.sampleRate * sec), b = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return b;
  }
  // a room with soft walls: the highs die first, and the first echo comes a little later than the note
  darkImpulse(sec, damp) {
    const sr = this.ctx.sampleRate, pre = Math.floor(sr * 0.018), len = Math.floor(sr * sec) + pre, b = this.ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let y = 0, z = 0;
      for (let i = pre; i < len; i++) {
        const k = (i - pre) / (len - pre), a = 0.5 * Math.exp(-k * 3.5 * damp) + 0.02;
        y += a * (Math.random() * 2 - 1 - y); z += 0.012 * (y - z);
        d[i] = (y - z) * Math.exp(-k * 6) * Math.min(1, (i - pre) / (sr * 0.01)) * (1 - k);
      }
    }
    return b;
  }
  // rain on a window: a soft wash plus single drops, different left and right. Ends crossfade, so the loop has no seam
  rainBuffer() {
    const sr = this.ctx.sampleRate, len = sr * 11, over = sr, b = this.ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) {
      const x = new Float32Array(len + over);
      for (let i = 0, y = 0, z = 0; i < x.length; i++) { y += 0.22 * (Math.random() * 2 - 1 - y); z += 0.03 * (y - z); x[i] = (y - z) * 0.5; }
      for (let k = 0; k < 260; k++) {
        const at = Math.floor(Math.random() * (x.length - 3000)), f = 900 + Math.random() * 2600, amp = 0.08 + Math.pow(Math.random(), 3) * 0.5;
        for (let i = 0; i < 2400; i++) x[at + i] += Math.sin(2 * Math.PI * f * (1 + i / 24000) * i / sr) * amp * Math.exp(-i / (sr * 0.006)) * Math.min(1, i / 30);
      }
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) { const k = i / over; d[i] = k < 1 ? x[i] * Math.sqrt(k) + x[len + i] * Math.sqrt(1 - k) : x[i]; }
    }
    return b;
  }
  setWave(osc, name = 'triangle') {
    if (!name.startsWith('pulse')) { osc.type = name; return; }
    if (!this.waves[name]) {
      const duty = +name.slice(5) / 100, N = 48, re = new Float32Array(N), im = new Float32Array(N);
      for (let k = 1; k < N; k++) re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * duty);
      this.waves[name] = this.ctx.createPeriodicWave(re, im);
    }
    osc.setPeriodicWave(this.waves[name]);
  }

  // ----- voices -----
  play(name, t, m, dur, vel = 1) {
    const def = this.tr.instruments[name];
    if (!def) return;
    dur *= def.gate ?? 1;
    // a player's own timing: always a little late (or early), never twice the same
    if (def.late || def.loose) t = Math.max(0, t + (def.late || 0) + (Math.random() - 0.5) * 2 * (def.loose || 0));
    if (MODELS[def.type]) return this.model(def, this.inp[name], t, m, dur, vel * (0.94 + Math.random() * 0.12));
    const hit = (tt, v, d) => def.type === 'epiano' ? this.epiano(def, this.inp[name], tt, m, d, v) : this.synth(def, this.inp[name], tt, m, d, v);
    // roll: a long note is struck again and again (ranat / xylophone sustain)
    if (def.roll && dur > def.roll * 1.8) {
      const n = Math.floor(dur / def.roll);
      for (let i = 0; i < n; i++) hit(t + i * def.roll, vel * (i ? def.rollVel ?? 0.6 : 1), def.roll * 1.1);
    } else hit(t, vel, dur);
  }

  // modelled note: softer notes are also darker, and the damper falls when the note ends
  model(d, ch, t, m, dur, vel) {
    const ctx = this.ctx, src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), amp = ctx.createGain(), rel = d.release ?? 0.12;
    src.buffer = modelled(d, m, layerOf(d, vel));
    src.detune.value = (Math.random() - 0.5) * 5;
    if (d.slide) { src.detune.setValueAtTime(d.slide * 100, t); src.detune.linearRampToValueAtTime(0, t + 0.06); }
    lp.type = 'lowpass'; lp.Q.value = 0.5; lp.frequency.value = (d.cutoff ?? 5000) * (0.35 + 0.65 * Math.min(1, vel));
    amp.gain.setValueAtTime((d.level ?? 0.5) * Math.pow(vel, 1.3), t); amp.gain.setTargetAtTime(0, t + dur, rel);
    src.connect(lp).connect(amp);
    if (d.spread || d.pan) {
      const p = ctx.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, (d.pan || 0) + (m - 62) / 24 * (d.spread || 0)));
      amp.connect(p).connect(ch);
    } else amp.connect(ch);
    src.start(t); src.stop(t + dur + rel * 7);
  }

  // FM pair: the modulation index decays, so the attack is bright and the tail is round
  epiano(d, ch, t, m, dur, vel) {
    const ctx = this.ctx, f = mtof(m), level = (d.level ?? 0.17) * vel;
    const car = ctx.createOscillator(), mod = ctx.createOscillator();
    const idx = ctx.createGain(), amp = ctx.createGain(), pan = ctx.createStereoPanner();
    car.frequency.value = f; mod.frequency.value = f * (d.ratio ?? 1);
    car.detune.value = (Math.random() - 0.5) * 8;
    idx.gain.setValueAtTime(f * (d.index ?? 1.3) * vel, t);
    idx.gain.setTargetAtTime(f * 0.12, t, d.indexDecay ?? 0.25);
    mod.connect(idx).connect(car.frequency);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(level, t + 0.008);
    amp.gain.setTargetAtTime(level * (d.sustain ?? 0.35), t + 0.01, d.decay ?? 0.5);
    amp.gain.setTargetAtTime(0, t + dur, d.release ?? 0.22);
    pan.pan.value = Math.max(-0.8, Math.min(0.8, (m - 60) / 16));
    car.connect(amp).connect(pan).connect(ch);
    const end = t + dur + (d.release ?? 0.22) * 7;
    car.start(t); mod.start(t); car.stop(end); mod.stop(end);
  }

  // subtractive voice: oscillators -> (lowpass) -> ADSR
  synth(d, ch, t, m, dur, vel) {
    const ctx = this.ctx, f = mtof(m);
    const [A, D, S, R] = d.env || [0.01, 0.2, 0.7, 0.1];
    const peak = (d.level ?? 0.15) * vel, off = Math.max(t + dur, t + A + 0.005), end = off + R * 2.5 + 0.05;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(peak, t + A);
    amp.gain.setTargetAtTime(peak * S, t + A, Math.max(D / 3, 0.001));
    amp.gain.setTargetAtTime(0, off, Math.max(R / 3, 0.001));
    let dest = amp;
    if (d.cutoff) {
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = d.q ?? 0.7;
      lp.frequency.setValueAtTime(d.cutoff + (d.filterEnv || 0), t);
      if (d.filterEnv) lp.frequency.setTargetAtTime(d.cutoff, t, d.filterDecay || 0.1);
      lp.connect(amp); dest = lp;
    }
    let vib = null;
    if (d.vibrato) {
      const lfo = ctx.createOscillator(); lfo.frequency.value = d.vibrato.rate;
      vib = ctx.createGain(); vib.gain.setValueAtTime(0, t);
      vib.gain.linearRampToValueAtTime(f * d.vibrato.depth, t + (d.vibrato.delay ?? 0.2));
      lfo.connect(vib); lfo.start(t); lfo.stop(end);
    }
    for (const o of d.oscs || [{ wave: d.wave }]) {
      const osc = ctx.createOscillator();
      this.setWave(osc, o.wave);
      const of = f * Math.pow(2, o.octave || 0);
      if (d.glide) { // slide up into each note, like a bowed Thai fiddle
        osc.frequency.setValueAtTime(of * Math.pow(2, d.glide.from / 12), t);
        osc.frequency.exponentialRampToValueAtTime(of, t + d.glide.time);
      } else osc.frequency.value = of;
      if (o.detune) osc.detune.value = o.detune;
      if (vib) vib.connect(osc.frequency);
      if (o.gain != null) osc.connect(this.g(o.gain)).connect(dest); else osc.connect(dest);
      osc.start(t); osc.stop(end);
    }
    if (d.breath) { // airy noise next to the pitch: flutes (khlui), pi
      const src = ctx.createBufferSource(); src.buffer = this.noise; src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * (d.breath.freq ?? 2); bp.Q.value = d.breath.q ?? 2;
      src.connect(bp).connect(this.g(d.breath.level)).connect(dest); src.start(t); src.stop(end);
    }
    if (d.pan) { const p = ctx.createStereoPanner(); p.pan.value = d.pan; amp.connect(p).connect(ch); }
    else amp.connect(ch);
  }

  noiseHit(t, type, freq, q, level, decay) {
    const ctx = this.ctx, src = ctx.createBufferSource(); src.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(level, t); amp.gain.exponentialRampToValueAtTime(0.001, t + decay);
    src.connect(f).connect(amp).connect(this.drums);
    src.start(t, Math.random() * 0.5); src.stop(t + decay + 0.02);
  }
  drum(lane, t, ch) {
    const ctx = this.ctx, k = this.kit[lane], vel = lane === 'tom' && TOM[ch] ? 1 : VEL[ch];
    if (!k || !vel) return;
    const feel = this.tr.feel;
    if (feel) t = Math.max(0, t + (feel[lane] || 0) + (Math.random() - 0.5) * 2 * (feel.loose || 0));
    if (lane === 'rim' || (this.tr.kit?.dusty && DUSTY[lane])) {
      const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), v = vel * (0.9 + Math.random() * 0.2);
      src.buffer = dustyHit(lane, ch === 'O'); src.playbackRate.value = (k.tune ?? 1) * (0.985 + Math.random() * 0.03);
      lp.type = 'lowpass'; lp.frequency.value = 2500 + 8500 * v;
      src.connect(lp).connect(this.g(k.level * v)).connect(this.drums); src.start(t);
      if (k.room) lp.connect(this.g(k.level * v * k.room)).connect(this.verb);
      if (lane === 'kick' && this.m.duck > 0) {
        this.duck.gain.setTargetAtTime(1 - (1 - this.m.duck) * vel, t, 0.008);
        this.duck.gain.setTargetAtTime(1, t + 0.07, 0.14);
      }
      return;
    }
    if (lane === 'kick') {
      const o = ctx.createOscillator(), amp = ctx.createGain();
      o.frequency.setValueAtTime(k.from, t); o.frequency.exponentialRampToValueAtTime(k.to, t + k.sweep);
      amp.gain.setValueAtTime(k.level * vel, t); amp.gain.exponentialRampToValueAtTime(0.001, t + k.decay);
      o.connect(amp).connect(this.drums); o.start(t); o.stop(t + k.decay + 0.02);
      if (this.m.duck > 0) {
        this.duck.gain.setTargetAtTime(1 - (1 - this.m.duck) * vel, t, 0.005);
        this.duck.gain.setTargetAtTime(1, t + 0.06, 0.12);
      }
    } else if (lane === 'snare') {
      t += k.late;
      this.noiseHit(t, 'bandpass', k.freq, k.q, k.level * vel, k.decay);
      const o = ctx.createOscillator(), amp = ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(k.body, t); o.frequency.exponentialRampToValueAtTime(k.body * 0.75, t + 0.06);
      amp.gain.setValueAtTime(k.bodyLevel * vel, t); amp.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      o.connect(amp).connect(this.drums); o.start(t); o.stop(t + 0.1);
    } else if (lane === 'hat') {
      this.noiseHit(t, 'highpass', k.freq, 0.5, k.level * vel, ch === 'O' ? k.open : k.decay);
    } else if (lane === 'crash') {
      this.noiseHit(t, 'highpass', k.freq, 0.5, k.level * vel, k.decay);
    } else if (lane === 'tom') {
      const f = k.from * (TOM[ch] || 1), o = ctx.createOscillator(), amp = ctx.createGain();
      o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * k.to / k.from, t + k.decay * 0.6);
      amp.gain.setValueAtTime(k.level * vel, t); amp.gain.exponentialRampToValueAtTime(0.001, t + k.decay);
      o.connect(amp).connect(this.drums); o.start(t); o.stop(t + k.decay + 0.02);
      if (k.skin) this.noiseHit(t, 'bandpass', f * 6, 1, k.skin * vel, 0.05);
    } else if (lane === 'clap') {
      // three quick bursts then the tail
      for (let i = 0; i < 3; i++) this.noiseHit(t + i * 0.011, 'bandpass', k.freq, 1.2, k.level * vel * 0.7, 0.02);
      this.noiseHit(t + 0.033, 'bandpass', k.freq, 1, k.level * vel, k.decay);
    } else if (lane === 'riser') {
      // filtered noise sweeping up over k.len bars, cut at the end
      const dur = k.len * this.spb * this.stepDur, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), amp = ctx.createGain();
      src.buffer = this.noise; src.loop = true;
      f.type = 'bandpass'; f.Q.value = 2.5;
      f.frequency.setValueAtTime(k.from, t); f.frequency.exponentialRampToValueAtTime(k.to, t + dur);
      amp.gain.setValueAtTime(0.0001, t); amp.gain.exponentialRampToValueAtTime(k.level * vel, t + dur * 0.95);
      amp.gain.linearRampToValueAtTime(0, t + dur);
      src.connect(f).connect(amp).connect(this.drums); src.start(t); src.stop(t + dur + 0.02);
    }
  }

  // ----- sequencing -----
  locate(bar) {
    let b = bar % this.totalBars;
    for (const sec of this.tr.sections) { if (b < sec.bars) return { sec, b }; b -= sec.bars; }
  }

  scheduleStep(i, t0) {
    const bar = Math.floor(i / this.spb), s = i % this.spb, sd = this.stepDur;
    const { sec, b } = this.locate(bar);
    const chord = sec.prog ? this.chords[sec.prog[b % sec.prog.length]] : null;
    const t = t0 + (s % 2 ? this.swing * sd : 0) + (Math.random() - 0.5) * 2 * this.human;
    if (s === 0) this.marks.push({ time: t0, bar: bar % this.totalBars, loop: Math.floor(bar / this.totalBars), section: sec.name });
    // a section can close or open the master filter (a radio in the next room, then the door opens)
    if (s === 0 && b === 0 && this.tr.sections.some(x => x.tone)) this.tone.frequency.setTargetAtTime(sec.tone || this.m.tone, t0, sec.toneTime ?? 0.4);

    for (const [name, p] of Object.entries(sec.parts || {})) {
      const oct = (p.octave || 0) * 12;
      // written melody: [step, note, length, velocity]
      if (p.notes) for (const [st, note, len, vel] of p.notes[b % p.notes.length]) {
        if (Math.floor(st) === s) this.play(name, t + (st - s) * sd, midi(note) + oct, len * sd, vel);
      }
      // whole chord: [step, length, velocity]
      if (p.comp && chord) for (const [st, len, vel] of eventsOf(p.comp, b)) {
        if (Math.floor(st) === s) chord.slice(1).forEach((m, k) => this.play(name, t + k * (p.strum || 0), m + oct, len * sd, vel));
      }
      // bass line from the chord root: [step, semitones above root, length, velocity], or a string of base-36 offsets
      if (p.line && chord) {
        if (typeof p.line === 'string' || typeof p.line[0] === 'string') {
          const c = laneOf(p.line, b)[s];
          if (c && c !== '.') this.play(name, t, chord[0] + parseInt(c, 36) + oct, (p.len || 1) * sd, p.vel);
        } else for (const [st, semi, len, vel] of eventsOf(p.line, b)) {
          if (Math.floor(st) === s) this.play(name, t, chord[0] + semi + oct, len * sd, vel);
        }
      }
      // arpeggio: each character picks a chord tone (wraps up an octave past the top)
      if (p.arp && chord) {
        const c = laneOf(p.arp, b)[s];
        if (c && c !== '.') {
          const tones = chord.slice(1), k = parseInt(c, 36);
          this.play(name, t, tones[k % tones.length] + 12 * Math.floor(k / tones.length) + oct, (p.len || 1) * sd, p.vel);
        }
      }
    }

    if (sec.drums) {
      const lanes = b === sec.bars - 1 && sec.fill ? { ...sec.drums, ...sec.fill } : sec.drums;
      for (const lane in lanes) {
        const c = laneOf(lanes[lane], b)[s];
        if (c && c !== '.') this.drum(lane, t, c);
      }
    }
  }

  /** Every modelled note of the track in playing order: a dry run of the sequencer that only writes down what it would play. */
  modelledNotes() {
    const list = new Map(), ins = this.tr.instruments, dry = Object.create(this);
    if (!Object.values(ins).some(d => MODELS[d.type])) return [];
    dry.marks = []; dry.tone = { frequency: { setTargetAtTime() {} } }; dry.drum = () => {};
    dry.play = (name, t, m, dur, vel = 1) => {
      const d = ins[name];
      if (d && MODELS[d.type]) { const layer = layerOf(d, vel); list.set(name + m + ':' + layer, [d, m, layer]); }
    };
    for (let i = 0; i < this.totalBars * this.spb; i++) dry.scheduleStep(i, 0);
    return [...list.values()];
  }
  start(t0) { this.step = 0; this.next = t0; this.marks = []; }
  /** Stops the sources that run for the whole track (LFOs, crackle). */
  dispose(at) { for (const o of this.loops) try { o.stop(at); } catch (e) {} this.loops = []; }
  pump(until, limit = Infinity) {
    // after a stall (background tab, long frame) skip the missed steps instead of playing them all at once
    if (limit === Infinity) while (this.next < this.ctx.currentTime) { this.step++; this.next += this.stepDur; }
    while (this.next < until && this.step < limit) {
      this.scheduleStep(this.step, this.next);
      this.step++; this.next += this.stepDur;
    }
  }
}

/**
 * Live player. One track at a time; the track loops until stop().
 * Options: context and destination to play inside an existing AudioContext (a game's), fadeIn in seconds.
 * Without a context the player makes its own and closes it on stop().
 */
function createPlayer({ context = null, destination = null, fadeIn = 0 } = {}) {
  let ctx = null, session = null, timer = null, out = null, analyser = null, volume = 0.8, last = null, current = null;
  return {
    get playing() { return !!timer; },
    get track() { return current; },
    get analyser() { return analyser; },
    play(track, opts = {}) {
      this.stop(0.05);
      ctx = context || new (window.AudioContext || window.webkitAudioContext)();
      const fade = opts.fadeIn ?? fadeIn;
      out = ctx.createGain();
      out.gain.setValueAtTime(fade > 0 ? 0 : volume, ctx.currentTime);
      if (fade > 0) out.gain.setTargetAtTime(volume, ctx.currentTime, fade / 3);
      analyser = ctx.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = 0.8;
      out.connect(analyser).connect(destination || ctx.destination);
      const s = session = new Session(ctx, track, out);
      s.start(ctx.currentTime + 0.12);
      // loop: false plays the track once (jingles), then stops by itself
      const limit = track.loop === false ? s.totalBars * s.spb : Infinity;
      // compute the notes a few milliseconds at a time, ahead of the music, so a full chord never stalls the page
      const ahead = s.modelledNotes();
      const pump = () => {
        s.pump(ctx.currentTime + 0.15, limit);
        for (const t0 = performance.now(); ahead.length && performance.now() - t0 < 8;) modelled(...ahead.shift());
        if (s.step >= limit && ctx.currentTime > s.next + (track.tail ?? 1.5) && session === s) this.stop(0.3);
      };
      pump(); timer = setInterval(pump, 25);
      current = track; last = null;
    },
    /** Stops with a fade (seconds). A shared context stays open; the player's own context is closed. */
    stop(fade = 0.12) {
      if (!timer) return;
      clearInterval(timer); timer = null;
      const c = ctx, o = out, own = !context, s = session;
      o.gain.cancelScheduledValues(c.currentTime);
      o.gain.setTargetAtTime(0, c.currentTime, Math.max(fade, 0.01) / 3);
      s.dispose(c.currentTime + fade + 3);
      setTimeout(() => { if (own) c.close(); else o.disconnect(); }, fade * 1000 + 3200);
      ctx = session = analyser = current = last = null;
    },
    setVolume(v, ramp = 0.1) { volume = v; if (out) out.gain.setTargetAtTime(v, ctx.currentTime, ramp / 3); },
    /** { bar, loop, section } for what is sounding right now, or null. */
    position() {
      if (!session) return null;
      while (session.marks.length && session.marks[0].time <= ctx.currentTime) last = session.marks.shift();
      return last;
    },
  };
}

/** Render a track offline. Returns an AudioBuffer (stereo, 44.1 kHz). */
async function renderBuffer(track, { loops = 1, tail = 3 } = {}) {
  const rate = 44100, seconds = trackSeconds(track) * loops + tail;
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate);
  const s = new Session(ctx, track, ctx.destination);
  s.start(0.05);
  // schedule a few seconds at a time: with every note of a long track queued up front, rendering crawls
  const limit = trackBars(track) * s.spb * loops, chunk = 4;
  if (!ctx.suspend) { s.pump(Infinity, limit); return ctx.startRendering(); }
  s.pump(chunk + 1, limit);
  for (let t = chunk; t < seconds; t += chunk) ctx.suspend(t).then(() => { s.pump(t + chunk + 1, limit); ctx.resume(); });
  return ctx.startRendering();
}

/** Render a track to a 16-bit WAV Blob. */
async function renderWav(track, opts) {
  const buf = await renderBuffer(track, opts);
  const L = buf.getChannelData(0), R = buf.getChannelData(1), n = buf.length;
  const dv = new DataView(new ArrayBuffer(44 + n * 4));
  const str = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); str(8, 'WAVEfmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
  dv.setUint32(24, buf.sampleRate, true); dv.setUint32(28, buf.sampleRate * 4, true);
  dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); str(36, 'data'); dv.setUint32(40, n * 4, true);
  for (let i = 0, o = 44; i < n; i++, o += 4) {
    dv.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true);
    dv.setInt16(o + 2, Math.max(-1, Math.min(1, R[i])) * 32767, true);
  }
  return new Blob([dv], { type: 'audio/wav' });
}


// thira-music sound effects: short synthesized sounds for games and UIs. No samples.
// Each sound is a few nodes that free themselves, so they are cheap enough to fire many times a second.

/** Names grouped for menus and docs. */
const SFX_GROUPS = {
  ui: ['click', 'tick', 'confirm', 'back', 'error', 'equip'],
  pickup: ['coin', 'gem', 'heal', 'powerup'],
  combat: ['shot', 'laser', 'hit', 'kill', 'hurt', 'impact', 'explosion', 'dash', 'jump', 'missile'],
  event: ['levelup', 'unlock', 'alarm', 'win', 'lose'],
};

/**
 * Makes the sound set for an AudioContext. `out` is the node the sounds play into (a volume bus).
 * Every sound takes an optional { v } volume multiplier and { at } start time.
 */
function createSfx(ctx, out = ctx.destination) {
  let nb = null;
  const noiseBuf = () => {
    if (!nb) {
      nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return nb;
  };
  const now = o => (o && o.at) || ctx.currentTime;
  const vol = o => (o && o.v != null ? o.v : 1);
  const rnd = (a, b) => a + Math.random() * (b - a);

  // one oscillator with a pitch glide and a fast attack, exponential decay
  function tone(t, type, f, f2, dur, v, attack = 0.004) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2 && f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + dur + 0.02);
  }
  // a burst of filtered noise; the filter can sweep from f to f2
  function noise(t, type, f, f2, q, dur, v, attack = 0.002) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf();
    fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t);
    if (f2 && f2 !== f) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(out);
    s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.02);
  }
  // notes in a row: [frequency, gap after it]
  function seq(t, type, notes, dur, v) {
    let at = t;
    for (const [f, gap] of notes) { tone(at, type, f, f, dur, v); at += gap; }
  }

  const s = {
    // ----- UI -----
    click: o => { const t = now(o), v = vol(o); tone(t, 'square', 1800, 900, 0.03, 0.05 * v); noise(t, 'highpass', 4000, 4000, 0.7, 0.02, 0.05 * v); },
    tick: o => { const t = now(o); tone(t, 'sine', 2400, 2000, 0.025, 0.04 * vol(o)); },
    confirm: o => { const t = now(o), v = vol(o); seq(t, 'triangle', [[880, 0.06], [1320, 0]], 0.12, 0.09 * v); tone(t + 0.06, 'sine', 2640, 2640, 0.14, 0.02 * v); },
    back: o => { const t = now(o); seq(t, 'triangle', [[880, 0.06], [587, 0]], 0.1, 0.08 * vol(o)); },
    error: o => { const t = now(o), v = vol(o); tone(t, 'square', 180, 150, 0.12, 0.05 * v); tone(t + 0.13, 'square', 150, 120, 0.16, 0.05 * v); },
    equip: o => { const t = now(o), v = vol(o); noise(t, 'bandpass', 2500, 1200, 3, 0.08, 0.12 * v); tone(t + 0.03, 'triangle', 300, 180, 0.08, 0.08 * v); tone(t + 0.05, 'square', 2200, 2200, 0.05, 0.02 * v); },

    // ----- pickups -----
    coin: o => { const t = now(o), v = vol(o); tone(t, 'square', 988, 988, 0.06, 0.035 * v); tone(t + 0.06, 'square', 1319, 1319, 0.2, 0.035 * v); },
    gem: o => { const t = now(o), f = rnd(1300, 1700), v = vol(o); tone(t, 'sine', f, f * 1.5, 0.07, 0.05 * v); tone(t, 'triangle', f * 2, f * 2, 0.05, 0.015 * v); },
    heal: o => { const t = now(o), v = vol(o); seq(t, 'sine', [[523, 0.07], [659, 0.07], [784, 0.07], [1047, 0]], 0.22, 0.07 * v); noise(t, 'bandpass', 3000, 6000, 2, 0.35, 0.03 * v, 0.1); },
    powerup: o => { const t = now(o), v = vol(o); tone(t, 'square', 330, 1320, 0.28, 0.035 * v, 0.01); tone(t, 'triangle', 660, 2640, 0.28, 0.04 * v, 0.01); },

    // ----- combat -----
    shot: o => { const t = now(o), v = vol(o); noise(t, 'bandpass', rnd(1800, 2400), 500, 1.2, 0.07, 0.14 * v); tone(t, 'square', rnd(420, 520), 110, 0.06, 0.04 * v); },
    laser: o => { const t = now(o), v = vol(o); tone(t, 'sawtooth', 2200, 180, 0.13, 0.04 * v); tone(t, 'square', 1500, 120, 0.11, 0.02 * v); },
    hit: o => { const t = now(o), v = vol(o); noise(t, 'bandpass', 1400, 600, 1.5, 0.05, 0.12 * v); tone(t, 'triangle', 240, 140, 0.05, 0.06 * v); },
    // wet splat plus a low drop: the horde kill
    kill: o => { const t = now(o), v = vol(o); noise(t, 'lowpass', rnd(1400, 2000), 200, 1, 0.12, 0.13 * v); tone(t, 'triangle', rnd(150, 210), 60, 0.1, 0.07 * v); },
    hurt: o => { const t = now(o), v = vol(o); tone(t, 'sawtooth', 260, 90, 0.22, 0.07 * v); noise(t, 'lowpass', 1200, 200, 0.8, 0.15, 0.14 * v); tone(t, 'sine', 120, 50, 0.2, 0.12 * v); },
    impact: o => { const t = now(o), v = vol(o); tone(t, 'sine', 110, 38, 0.35, 0.22 * v); noise(t, 'lowpass', 900, 80, 0.7, 0.3, 0.2 * v); },
    explosion: o => {
      const t = now(o), v = vol(o);
      noise(t, 'lowpass', 2400, 70, 0.8, 0.8, 0.32 * v);
      noise(t, 'bandpass', 900, 200, 0.9, 0.35, 0.18 * v);
      tone(t, 'sine', 130, 32, 0.55, 0.26 * v);
    },
    dash: o => { const t = now(o), v = vol(o); noise(t, 'bandpass', 900, 4500, 1.4, 0.18, 0.12 * v, 0.03); tone(t, 'sine', 420, 1100, 0.14, 0.03 * v); },
    jump: o => { const t = now(o); tone(t, 'square', 300, 720, 0.14, 0.04 * vol(o)); },
    missile: o => { const t = now(o), v = vol(o); noise(t, 'bandpass', 600, 3200, 1.1, 0.35, 0.12 * v, 0.05); tone(t, 'sawtooth', 160, 90, 0.3, 0.02 * v); },

    // ----- events -----
    levelup: o => { const t = now(o), v = vol(o); seq(t, 'square', [[523, 0.07], [659, 0.07], [784, 0.07], [1047, 0]], 0.16, 0.045 * v); tone(t + 0.21, 'triangle', 2093, 2093, 0.4, 0.035 * v); },
    unlock: o => { const t = now(o), v = vol(o); seq(t, 'triangle', [[784, 0.09], [988, 0.09], [1175, 0.09], [1568, 0]], 0.3, 0.07 * v); noise(t + 0.27, 'highpass', 7000, 7000, 0.7, 0.4, 0.03 * v, 0.05); },
    alarm: o => { const t = now(o), v = vol(o); for (let i = 0; i < 3; i++) { tone(t + i * 0.32, 'sawtooth', 440, 880, 0.15, 0.05 * v, 0.01); tone(t + i * 0.32 + 0.15, 'sawtooth', 880, 440, 0.15, 0.05 * v, 0.01); } },
    win: o => { const t = now(o), v = vol(o); seq(t, 'square', [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.18], [784, 0.1], [1047, 0]], 0.2, 0.045 * v); tone(t + 0.68, 'triangle', 523, 523, 0.9, 0.06 * v, 0.02); },
    lose: o => { const t = now(o), v = vol(o); seq(t, 'triangle', [[392, 0.2], [370, 0.2], [349, 0.2], [330, 0]], 0.3, 0.08 * v); tone(t + 0.6, 'sine', 165, 82, 0.9, 0.1 * v, 0.02); },
  };
  // loudness trim, measured: brings each sound to a peak of about 0.3 (UI) to 0.75 (explosion) at v = 1
  const TRIM = {
    click: 4.3, tick: 6.2, confirm: 3.5, back: 3.75, error: 7, equip: 5,
    coin: 11.7, gem: 5.8, heal: 5, powerup: 5.7,
    shot: 5.7, laser: 8, hit: 4.4, kill: 4, hurt: 3.9, impact: 2.7, explosion: 1.8, dash: 8, jump: 8.75, missile: 7.5,
    levelup: 6.4, unlock: 1.3, alarm: 9, win: 8.3, lose: 3.6,
  };
  for (const n in s) {
    const raw = s[n], k = TRIM[n] || 1;
    s[n] = (o = {}) => raw({ ...o, v: vol(o) * k });
  }
  return s;
}


const tracks = {};

tracks["afterglow"] = (() => {
// Afterglow — melodic house in Eb major: warm Rhodes chords, a gentle saw pluck, a floating lead and a soft four-on-the-floor.

const KEYS = { comp: [[0, 3, 0.9], [6, 2, 0.7], [10, 3, 0.8], [14, 2, 0.6]], strum: 0.012 };
const LEAD = [
  [[0,  'G5',  4],  [4,  'Bb5',  4],  [8,  'Eb6',  8]],
  [[0,  'G5',  4],  [4,  'Eb5',  4],  [8,  'C5',  8]],
  [[0,  'Ab5',  4],  [4,  'C6',  4],  [8,  'Eb6',  8]],
  [[0,  'D6',  4],  [4,  'Bb5',  4],  [8,  'F5',  8]],
];
const PLUCK = { arp: '0120120201201202', len: 0.5, octave: 2 };
const BASS = { line: '.0..0..0.0..0..0', len: 1.2 };
const GROOVE = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: ['..x...x...x...xo', '..x...x...x...x.'] };
const LIFT = { snare: ['x...............', 'x...x...........', 'x.x.x.x.........', 'x.x.x.x.x.x.x.x.'], riser: ['X...............', '................', '................', '................'] };

const PROG = ['Ebmaj7', 'Cm', 'Ab', 'Bb'];

return {
  id: 'afterglow',
  title: 'Afterglow',
  mood: ['house', 'melodic'],
  use: 'credits roll, sunrise scene, victory lap',
  key: 'Eb major',
  bpm: 122,
  humanize: 0,
  master: { tone: 9500, drive: 1.3, duck: 0.35, reverb: 0.55, reverbTime: 2.4, echoSteps: 3, drumTone: 11000 },
  kit: {
    kick: { from: 135, to: 46, sweep: 0.05, decay: 0.28, level: 0.95 },
    clap: { freq: 1300, level: 0.42, decay: 0.18 },
    hat: { freq: 8500, level: 0.07, decay: 0.03, open: 0.1 },
    riser: { len: 4, level: 0.12, from: 300, to: 10000 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.1, indexDecay: 0.5, decay: 1.4, sustain: 0.3, release: 0.5, level: 0.13, tremolo: 0.15, tremoloRate: 3, reverb: 0.45, echo: 0.25, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 2400, filterEnv: 1500, filterDecay: 0.2, env: [0.02, 0.4, 0.6, 0.35], level: 0.22, vibrato: { rate: 5, depth: 0.004, delay: 0.4 }, reverb: 0.55, echo: 0.4, gate: 0.92, duck: true },
    pluck: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4, detune: 6 }], cutoff: 900, filterEnv: 3000, filterDecay: 0.1, env: [0.002, 0.2, 0.1, 0.15], level: 0.2, echo: 0.4, reverb: 0.4, pan: 0.2, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 0.6 }], cutoff: 420, filterEnv: 700, filterDecay: 0.08, q: 2, env: [0.004, 0.2, 0.6, 0.08], level: 0.24, duck: true },
  },
  chords: {
    Ebmaj7: ['Eb2',  'Bb3',  'D4',  'G4'],
    Cm: ['C2',  'G3',  'Bb3',  'Eb4'],
    Ab: ['Ab1',  'Eb4',  'G4',  'C5'],
    Bb: ['Bb1',  'F4',  'Bb4',  'D5'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { keys: KEYS }, drums: { kick: GROOVE.kick, hat: GROOVE.hat } },
    { name: 'groove', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, pluck: PLUCK }, drums: GROOVE },
    { name: 'lift', bars: 4, prog: PROG, parts: { keys: KEYS, lead: { notes: LEAD } }, drums: LIFT },
    { name: 'glow', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, pluck: PLUCK, lead: { notes: LEAD, octave: 1 } }, drums: GROOVE },
    { name: 'outro', bars: 4, prog: PROG, parts: { keys: KEYS, bass: BASS }, drums: { kick: GROOVE.kick, hat: GROOVE.hat } },
  ],
};

})();

tracks["andalusian-fire"] = (() => {
// Andalusian Fire — flamenco-flavoured in E Phrygian: the Am-G-F-E cadence, rasgueado strums, palmas, a picado guitar lead.

const RASGUEO = { comp: [[0, 2, 1], [2, 1, 0.6], [3, 1, 0.6], [4, 2, 0.9], [8, 2, 1], [10, 1, 0.6], [11, 1, 0.6], [12, 3, 0.9]], strum: 0.02 };
const BASS = { line: [[0, 0, 4, 1], [8, 0, 4, 0.9]] };
const PALMAS = { clap: ['X..X..X...X.X...', 'X..X..X...X.X.X.'], kick: 'x.......x.......' };

const PICADO = [
  [[0, 'E5', 1], [1, 'F5', 1], [2, 'E5', 1], [3, 'D5', 1], [4, 'C5', 2], [6, 'B4', 2], [8, 'A4', 4], [12, 'C5', 2], [14, 'E5', 2]],
  [[0, 'D5', 1], [1, 'E5', 1], [2, 'D5', 1], [3, 'C5', 1], [4, 'B4', 2], [6, 'A4', 2], [8, 'G4', 4], [12, 'B4', 2], [14, 'D5', 2]],
  [[0, 'C5', 1], [1, 'D5', 1], [2, 'C5', 1], [3, 'B4', 1], [4, 'A4', 2], [6, 'G4', 2], [8, 'F4', 4], [12, 'A4', 2], [14, 'C5', 2]],
  [[0, 'B4', 2], [2, 'C5', 1], [3, 'B4', 1], [4, 'A4', 2], [6, 'G#4', 2], [8, 'E4', 8]],
];
const PROG = ['Am', 'G', 'F', 'E'];

return {
  id: 'andalusian-fire',
  title: 'Andalusian Fire',
  mood: ['flamenco', 'fiery'],
  use: 'Spanish town, sword duel, rooftop chase',
  key: 'E Phrygian',
  bpm: 120,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.2, duck: 0, reverb: 0.5, reverbTime: 1.8, drumTone: 8000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.06, decay: 0.2, level: 0.8 },
    clap: { freq: 1800, level: 0.6, decay: 0.08 },
  },
  instruments: {
    strum: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2000, filterEnv: 3000, filterDecay: 0.04, env: [0.002, 0.3, 0.1, 0.15], level: 0.22, reverb: 0.3, pan: -0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 600, env: [0.004, 0.4, 0.4, 0.2], level: 0.25 },
    picado: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2400, filterEnv: 3000, filterDecay: 0.05, q: 1.5, env: [0.002, 0.3, 0.25, 0.15], level: 0.42, reverb: 0.4, gate: 0.95, pan: 0.15 },
  },
  chords: {
    Am: ['A1', 'A3', 'C4', 'E4'],
    G: ['G1', 'G3', 'B3', 'D4'],
    F: ['F1', 'F3', 'A3', 'C4'],
    E: ['E2', 'E3', 'G#3', 'B3', 'F4'],
  },
  sections: [
    { name: 'falseta', bars: 4, prog: PROG, parts: { picado: { notes: PICADO }, bass: BASS } },
    { name: 'compás', bars: 8, prog: PROG, parts: { strum: RASGUEO, bass: BASS }, drums: PALMAS },
    { name: 'picado', bars: 8, prog: PROG, parts: { strum: RASGUEO, bass: BASS, picado: { notes: PICADO, octave: 1 } }, drums: PALMAS },
  ],
};

})();

tracks["back-booth"] = (() => {
// Back Booth — swung jazz-hop with a walking bass, brushed drums and a solo chorus, in F minor.

const COMP = { comp: [[2, 3, 0.7], [8, 3, 0.75], [14, 2, 0.5]], strum: 0.01 };
const BASS_A = [
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.8], [8, 'Ab2', 3, 0.8], [12, 'Bb2', 3, 0.7]],
  [[0, 'Db2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'Gb2', 3, 0.7]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 3, 0.8], [8, 'Db2', 3, 0.8], [12, 'Eb2', 3, 0.7]],
  [[0, 'C2', 3, 1], [4, 'G2', 3, 0.8], [8, 'E2', 3, 0.8], [12, 'F2', 3, 0.7]],
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.8], [8, 'Ab2', 3, 0.8], [12, 'Bb2', 3, 0.7]],
  [[0, 'Db2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'Gb2', 3, 0.7]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 3, 0.8], [8, 'Db2', 3, 0.8], [12, 'Eb2', 3, 0.7]],
  [[0, 'C2', 3, 1], [4, 'G2', 3, 0.8], [8, 'E2', 3, 0.8], [12, 'F2', 3, 0.7]],
];
const BASS_B = [
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.8], [8, 'Ab2', 3, 0.8], [12, 'Bb2', 3, 0.7]],
  [[0, 'Ab1', 3, 1], [4, 'Eb2', 3, 0.8], [8, 'C2', 3, 0.8], [12, 'Db2', 3, 0.7]],
  [[0, 'Db2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'Gb2', 3, 0.7]],
  [[0, 'Eb2', 3, 1], [4, 'Bb2', 3, 0.8], [8, 'G2', 3, 0.8], [12, 'Ab2', 3, 0.7]],
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.8], [8, 'Ab2', 3, 0.8], [12, 'Bb2', 3, 0.7]],
  [[0, 'Ab1', 3, 1], [4, 'Eb2', 3, 0.8], [8, 'C2', 3, 0.8], [12, 'Db2', 3, 0.7]],
  [[0, 'Db2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'Gb2', 3, 0.7]],
  [[0, 'Eb2', 3, 1], [4, 'Bb2', 3, 0.8], [8, 'G2', 3, 0.8], [12, 'Ab2', 3, 0.7]],
];
const LEAD_A = [
  [[4, 'Eb5', 4], [10, 'Db5', 6]],
  [[4, 'C5', 4]],
  [[2, 'F5', 2], [4, 'Ab5', 3], [7, 'Bb5', 3], [10, 'Ab5', 2], [12, 'F5', 4]],
  [[0, 'Bb5', 2], [2, 'C6', 2], [4, 'Bb5', 4], [8, 'F5', 8]],
  [[2, 'Eb5', 2], [4, 'Db5', 3], [7, 'Eb5', 3], [10, 'F5', 2], [12, 'Ab5', 4]],
  [[2, 'F5', 2], [4, 'F5', 3], [7, 'G5', 3], [10, 'Ab5', 2]],
  [[0, 'Bb5', 6], [6, 'Ab5', 2], [8, 'F5', 4], [12, 'Ab5', 4]],
  [[0, 'G5', 2], [2, 'Ab5', 2], [4, 'G5', 4], [8, 'F5', 8]],
];
const LEAD_B = [
  [[0, 'C5', 8], [10, 'Db5', 4]],
  [[0, 'C5', 8], [10, 'Eb5', 4]],
  [[2, 'Db5', 4], [8, 'F5', 6]],
  [[0, 'Db5', 4], [4, 'Eb5', 4], [8, 'C5', 8]],
  [[2, 'Eb5', 4]],
  [[2, 'Eb5', 4], [8, 'Ab4', 6]],
  [[0, 'C5', 4], [4, 'Db5', 2], [6, 'C5', 2], [8, 'Db5', 8]],
  [[0, 'Eb5', 4], [4, 'Db5', 4], [8, 'C5', 8]],
];
const GROOVE = { kick: 'X.....x...x.....', snare: '....x..x....x...', hat: 'x.x.x.xxx.x.x.xx' };
const FILL = { snare: '....x.....x.xxxx' };
const SOFT = { hat: 'x.x.x.xxx.x.x.xx' };
const BRK = { hat: 'x.x.x.xxx.x.x.xx' };
const FULL = { kick: 'X.....x...x.....', snare: '....x..x....x...', hat: 'x.x.x.xxx.x.x.xx' };

return {
  id: 'back-booth',
  title: 'Back Booth',
  mood: ['lofi', 'jazz-hop'],
  use: 'corner table, noir cafe, late-night menu',
  key: 'F minor',
  bpm: 91,
  swing: 0.21,
  humanize: 0.012,
  master: { wobble: false, crackle: 0.29, tone: 6602, drive: 1.2, duck: 0.25, reverb: 0.49, reverbTime: 1.97, drumTone: 7451, echoSteps: 3 },
  kit: {
    kick: { from: 100, to: 48, sweep: 0.07, decay: 0.3, level: 0.643 },
    snare: { freq: 3000, q: 0.6, level: 0.281, decay: 0.2, body: 200, bodyLevel: 0.14, late: 0.008 },
    hat: { freq: 6500, level: 0.072, decay: 0.05 },
    clap: { freq: 1500, level: 0.201, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.95, indexDecay: 0.22, decay: 0.9, sustain: 0.1, release: 0.4, level: 0.2, reverb: 0.4, echo: 0.08, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.264 },
    lead: { type: 'epiano', ratio: 1, index: 0.76, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.289, tremolo: 0.16, tremoloRate: 4.58, reverb: 0.35, echo: 0.12, duck: true },
  },
  chords: {
    'Fm9': ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    'Dbmaj9': ['Db2', 'F3', 'Ab3', 'C4', 'Eb4'],
    'Bbm9': ['Bb1', 'Db4', 'F4', 'Ab4', 'C5'],
    'C7b9': ['C2', 'E3', 'G3', 'Bb3', 'Db4'],
    'Fm11': ['F2', 'Ab3', 'C4', 'Eb4', 'Bb4'],
    'Abmaj7': ['Ab1', 'C4', 'Eb4', 'G4'],
    'Eb9': ['Eb2', 'G3', 'Bb3', 'Db4', 'F4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: ['Fm9', 'Dbmaj9', 'Bbm9', 'C7b9'], parts: { keys: COMP } },
    { name: 'head', bars: 8, prog: ['Fm9', 'Dbmaj9', 'Bbm9', 'C7b9', 'Fm9', 'Dbmaj9', 'Bbm9', 'C7b9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'solo', bars: 8, prog: ['Fm11', 'Abmaj7', 'Dbmaj9', 'Eb9', 'Fm11', 'Abmaj7', 'Dbmaj9', 'Eb9'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: GROOVE, fill: FILL },
    { name: 'head, again', bars: 8, prog: ['Fm9', 'Dbmaj9', 'Bbm9', 'C7b9', 'Fm9', 'Dbmaj9', 'Bbm9', 'C7b9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'last call', bars: 4, prog: ['Fm9', 'Dbmaj9', 'Bbm9', 'C7b9'], parts: { keys: COMP, bass: { notes: BASS_A } } },
  ],
};

})();

tracks["backroom-blue"] = (() => {
// Backroom Blue — a minor-blues lofi shuffle over twelve bars with a walking bass, in F blues.

const COMP = { comp: [[0, 3, 0.8], [6, 3, 0.6], [12, 3, 0.7]], strum: 0.012 };
const BASS_A = [
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'Bb1', 3, 1], [4, 'Db2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'G2', 3, 0.8]],
  [[0, 'Bb1', 3, 1], [4, 'Db2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'G2', 3, 0.8]],
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'C2', 3, 1], [4, 'E2', 3, 0.8], [8, 'G2', 3, 0.8], [12, 'A2', 3, 0.8]],
  [[0, 'Bb1', 3, 1], [4, 'Db2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'G2', 3, 0.8]],
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'C2', 3, 1], [4, 'E2', 3, 0.8], [8, 'G2', 3, 0.8], [12, 'A2', 3, 0.8]],
];
const LEAD_A = [
  [[0, 'Eb5', 8], [10, 'C5', 4]],
  [[0, 'Eb5', 8], [10, 'B4', 4]],
  [[0, 'C5', 4], [4, 'B4', 2], [6, 'Ab4', 2], [8, 'F4', 8]],
  [[0, 'Ab4', 4], [4, 'C5', 4], [8, 'F4', 8]],
  [[0, 'Ab4', 6], [6, 'Bb4', 2], [8, 'Ab4', 4], [12, 'F4', 4]],
  [[0, 'Bb4', 6], [6, 'C5', 2], [8, 'Bb4', 4], [12, 'Ab4', 4]],
  [[4, 'F4', 4], [10, 'Eb4', 6]],
  [[0, 'Ab4', 2], [2, 'Bb4', 2], [4, 'C5', 4], [8, 'F5', 8]],
  [[4, 'C5', 4], [10, 'Eb5', 6]],
  [[4, 'F5', 4]],
  [[0, 'Ab5', 2], [3, 'F5', 2], [14, 'F5', 2]],
  [[0, 'C5', 6], [6, 'B4', 2], [8, 'C5', 8]],
];
const LEAD_B = [
  [[0, 'C5', 4], [4, 'Ab4', 4], [8, 'Bb4', 2]],
  [[0, 'C5', 4], [4, 'F4', 4], [12, 'Ab4', 4]],
  [[0, 'F4', 2], [3, 'Bb4', 2], [6, 'F4', 4], [14, 'F4', 2]],
  [[0, 'Ab4', 6], [6, 'Bb4', 2], [8, 'C5', 8]],
  [[0, 'F5', 6], [6, 'Eb5', 2], [8, 'Bb4', 4], [12, 'Ab4', 4]],
  [[0, 'F5', 6], [6, 'Eb5', 2], [8, 'Bb4', 4], [12, 'Ab4', 4]],
  [[0, 'F4', 4], [10, 'Ab4', 2]],
  [[0, 'Ab4', 2], [2, 'Bb4', 2], [4, 'C5', 4], [8, 'F5', 8]],
  [[4, 'C5', 4], [10, 'Eb5', 6]],
  [[4, 'F5', 4]],
  [[0, 'F5', 4], [4, 'Eb5', 4], [8, 'F5', 2], [12, 'Eb5', 4]],
  [[0, 'C5', 6], [6, 'Eb5', 2], [8, 'F5', 8]],
];
const GROOVE = { kick: 'X.....x.X.......', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { snare: '....x.....x.xxxx' };
const SOFT = { hat: 'x.xxx.xxx.xxx.xx' };
const BRK = { hat: 'x.xxx.xxx.xxx.xx' };
const FULL = { kick: 'X.....x.X.......', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx' };

return {
  id: 'backroom-blue',
  title: 'Backroom Blue',
  mood: ['lofi', 'blues'],
  use: 'smoky bar, detective lounge, slow case',
  key: 'F blues',
  bpm: 76,
  swing: 0.34,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.41, tone: 5402, drive: 1.48, duck: 0.17, reverb: 0.41, reverbTime: 1.72, drumTone: 6898, echoSteps: 3 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.26, level: 0.61 },
    snare: { freq: 2400, q: 0.6, level: 0.261, decay: 0.14, body: 200, bodyLevel: 0.12, late: 0.008 },
    hat: { freq: 6500, level: 0.07, decay: 0.04 },
    clap: { freq: 1500, level: 0.218, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.6, indexDecay: 0.3, decay: 0.9, sustain: 0.2, release: 0.3, level: 0.2, tremolo: 0.38, tremoloRate: 5.71, reverb: 0.3, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.22 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.25, detune: 4 }], cutoff: 1500, filterEnv: 700, filterDecay: 0.25, env: [0.05, 0.2, 0.75, 0.2], level: 0.273, vibrato: { rate: 5.2, depth: 0.008, delay: 0.35 }, breath: { level: 0.05, freq: 2.5, q: 2 }, glide: { from: -1, time: 0.06 }, reverb: 0.4, echo: 0.2, gate: 0.92, duck: true },
  },
  chords: {
    'Fm7': ['F2', 'Ab3', 'C4', 'Eb4'],
    'Bbm7': ['Bb1', 'Db4', 'F4', 'Ab4'],
    'C7': ['C2', 'E4', 'G4', 'Bb4'],
  },
  sections: [
    { name: 'count in', bars: 4, prog: ['Fm7', 'Fm7', 'Fm7', 'Fm7'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: SOFT },
    { name: 'chorus one', bars: 12, prog: ['Fm7', 'Fm7', 'Fm7', 'Fm7', 'Bbm7', 'Bbm7', 'Fm7', 'Fm7', 'C7', 'Bbm7', 'Fm7', 'C7'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'chorus two', bars: 12, prog: ['Fm7', 'Fm7', 'Fm7', 'Fm7', 'Bbm7', 'Bbm7', 'Fm7', 'Fm7', 'C7', 'Bbm7', 'Fm7', 'C7'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_B } }, drums: GROOVE, fill: FILL },
    { name: 'tag', bars: 4, prog: ['Fm7', 'Fm7', 'Fm7', 'Fm7'], parts: { keys: COMP } },
  ],
};

})();

tracks["bar-of-seven"] = (() => {
// Bar of Seven — a lofi groove in 7/8 (2+2+3) in A: plucked steel guitar, a springy bass, a marimba tune that climbs and falls inside each bar, and a snare that lands late on purpose.

const GTR = { comp: [[0, 3, 0.8], [4, 3, 0.6], [8, 5, 0.7]], strum: 0.01 };
const BASS = [
  [[0, 'A2', 3], [4, 'E3', 3], [8, 'A2', 3], [11, 'C3', 3]],
  [[0, 'Bb2', 3], [4, 'F3', 3], [8, 'Bb2', 3], [11, 'D3', 3]],
  [[0, 'A2', 3], [4, 'E3', 3], [8, 'A2', 3], [11, 'C3', 3]],
  [[0, 'G2', 3], [4, 'D3', 3], [8, 'B2', 3], [11, 'D3', 3]],
];
const TUNE = [
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'C6', 4], [8, 'B5', 2], [10, 'A5', 2], [12, 'E5', 2]],
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'A5', 4], [8, 'F5', 2], [10, 'D5', 2], [12, 'Bb4', 2]],
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'C6', 4], [8, 'D6', 2], [10, 'C6', 2], [12, 'B5', 2]],
  [[0, 'B5', 4], [4, 'A5', 4], [8, 'F#5', 2], [10, 'D5', 4]],
];
const GROOVE = { kick: 'X.......X.....', snare: '....x.......x.', hat: 'x.x.x.x.x.x.x.' };
const FILL = { snare: '....x.......xx' };
const SOFT = { hat: 'x...x...x.....' };

return {
  id: 'bar-of-seven',
  title: 'Bar of Seven',
  mood: ['lofi', 'odd-meter'],
  use: 'puzzle level, clockwork scene, quirky workshop, balkan cafe',
  key: 'A phrygian',
  bpm: 100,
  stepsPerBar: 14,
  swing: 0.06,
  humanize: 0.01,
  master: { crackle: 0.3, tone: 5800, drive: 1.3, duck: 0.15, reverb: 0.4, reverbTime: 1.7, echoSteps: 3, drumTone: 7500 },
  kit: {
    kick: { from: 105, to: 50, sweep: 0.07, decay: 0.25, level: 0.653 },
    snare: { freq: 2400, q: 0.6, level: 0.261, decay: 0.12, body: 210, bodyLevel: 0.12, late: 0.01 },
    hat: { freq: 7000, level: 0.07, decay: 0.04 },
  },
  instruments: {
    gtr: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'triangle' }], cutoff: 2300, filterEnv: 1800, filterDecay: 0.1, env: [0.003, 0.6, 0.15, 0.3], level: 0.213, reverb: 0.35, echo: 0.15, gate: 0.95, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.2 },
    marimba: { type: 'epiano', ratio: 3, index: 0.75, indexDecay: 0.08, decay: 0.4, sustain: 0, release: 0.15, level: 0.27, reverb: 0.3, echo: 0.2, duck: true },
  },
  chords: {
    Am7: ['A1', 'G3', 'C4', 'E4'],
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4'],
    Gmaj9: ['G1', 'B3', 'D4', 'F#4', 'A4'],
  },
  sections: [
    { name: 'tuning', bars: 2, prog: ['Am7', 'Bbmaj7'], parts: { gtr: GTR } },
    { name: 'groove', bars: 8, prog: ['Am7', 'Bbmaj7', 'Am7', 'Gmaj9'], parts: { gtr: GTR, bass: { notes: BASS } }, drums: GROOVE, fill: FILL },
    { name: 'tune', bars: 8, prog: ['Am7', 'Bbmaj7', 'Am7', 'Gmaj9'], parts: { gtr: GTR, bass: { notes: BASS }, marimba: { notes: TUNE } }, drums: GROOVE, fill: FILL },
    { name: 'half-time', bars: 4, prog: ['Am7', 'Bbmaj7', 'Am7', 'Gmaj9'], parts: { gtr: GTR, marimba: { notes: TUNE } }, drums: SOFT },
    { name: 'tune, again', bars: 8, prog: ['Am7', 'Bbmaj7', 'Am7', 'Gmaj9'], parts: { gtr: GTR, bass: { notes: BASS }, marimba: { notes: TUNE } }, drums: GROOVE, fill: FILL },
    { name: 'last bar', bars: 2, prog: ['Am7', 'Bbmaj7'], parts: { gtr: GTR, bass: { notes: BASS } } },
  ],
};

})();

tracks["barn-door-sun"] = (() => {
// Barn Door Sun — folk lofi: fingerpicked strings, a gentle tune and a soft shaker beat, in F major.

const COMP = { comp: [[0, 16, 0.8]], strum: 0.02 };
const ARP = { arp: '0..1.2.3..2.1.2.', len: 2.4 };
const BASS_A = [
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.6], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.6]],
  [[0, 'A1', 3, 1], [4, 'E2', 3, 0.6], [8, 'A1', 3, 0.8], [12, 'E2', 3, 0.6]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 3, 0.6], [8, 'Bb1', 3, 0.8], [12, 'F2', 3, 0.6]],
  [[0, 'C2', 3, 1], [4, 'G2', 3, 0.6], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.6]],
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.6], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.6]],
  [[0, 'A1', 3, 1], [4, 'E2', 3, 0.6], [8, 'A1', 3, 0.8], [12, 'E2', 3, 0.6]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 3, 0.6], [8, 'Bb1', 3, 0.8], [12, 'F2', 3, 0.6]],
  [[0, 'C2', 3, 1], [4, 'G2', 3, 0.6], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.6]],
];
const BASS_B = [
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.6], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.6]],
  [[0, 'C2', 3, 1], [4, 'G2', 3, 0.6], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.6]],
  [[0, 'D2', 3, 1], [4, 'A2', 3, 0.6], [8, 'D2', 3, 0.8], [12, 'A2', 3, 0.6]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 3, 0.6], [8, 'Bb1', 3, 0.8], [12, 'F2', 3, 0.6]],
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.6], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.6]],
  [[0, 'C2', 3, 1], [4, 'G2', 3, 0.6], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.6]],
  [[0, 'D2', 3, 1], [4, 'A2', 3, 0.6], [8, 'D2', 3, 0.8], [12, 'A2', 3, 0.6]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 3, 0.6], [8, 'Bb1', 3, 0.8], [12, 'F2', 3, 0.6]],
];
const LEAD_A = [
  [[0, 'C6', 6], [8, 'F6', 8]],
  [[0, 'C6', 6], [8, 'E6', 8]],
  [[0, 'D6', 4], [4, 'Bb5', 4], [8, 'A5', 2], [10, 'G5', 2], [12, 'Bb5', 4]],
  [[0, 'C6', 2], [2, 'D6', 2], [4, 'C6', 4], [8, 'F5', 8]],
  [[0, 'A5', 12]],
  [[0, 'A5', 12], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'C5', 2], [4, 'F5', 4], [8, 'F5', 4], [12, 'Bb5', 4]],
  [[0, 'G5', 6], [6, 'A5', 2], [8, 'C6', 8]],
];
const LEAD_B = [
  [[0, 'C5', 8], [8, 'F5', 8]],
  [[0, 'C5', 8], [8, 'E5', 8]],
  [[0, 'D5', 2], [2, 'F5', 2], [8, 'F5', 4], [12, 'A5', 4]],
  [[0, 'F5', 2], [2, 'G5', 2], [4, 'F5', 4], [8, 'C6', 8]],
  [[0, 'F6', 2], [2, 'E6', 2], [4, 'F6', 4], [12, 'A5', 4]],
  [[0, 'G5', 2], [2, 'D6', 2], [4, 'E6', 4], [8, 'C6', 4]],
  [[0, 'F5', 4], [4, 'G5', 2]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'C5', 8]],
];
const GROOVE = { hat: 'x.x.x.x.x.x.x.x.' };
const SOFT = { hat: '..x...x...x...x.' };
const FULL = { kick: 'X.......X.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' };
const BRK = { hat: 'x.x.x.x.x.x.x.x.' };

return {
  id: 'barn-door-sun',
  title: 'Barn Door Sun',
  mood: ['lofi', 'folk'],
  use: 'farm level, road trip, sunny porch',
  key: 'F major',
  bpm: 79,
  swing: 0.16,
  humanize: 0.012,
  master: { wobble: false, crackle: 0.22, tone: 6405, drive: 1.2, duck: 0, reverb: 0.32, reverbTime: 1.49, drumTone: 9039, echoSteps: 3 },
  kit: {
    kick: { from: 95, to: 55, sweep: 0.07, decay: 0.22, level: 2.178 },
    snare: { freq: 2600, q: 0.6, level: 0.968, decay: 0.1, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 4500, level: 0.387, decay: 0.04 },
    clap: { freq: 1500, level: 1.21, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1500, filterDecay: 0.08, env: [0.003, 0.8, 0.2, 0.3], level: 0.217, reverb: 0.35, echo: 0.12, gate: 0.95, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.45 }], cutoff: 520, env: [0.012, 0.5, 0.6, 0.15], level: 0.2 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.159, vibrato: { rate: 5.21, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
  },
  chords: {
    'F': ['F2', 'A3', 'C4', 'F4', 'A4'],
    'Am': ['A1', 'C4', 'E4', 'A4', 'C5'],
    'Bb': ['Bb1', 'D4', 'F4', 'Bb4', 'D5'],
    'Csus4': ['C2', 'F3', 'G3', 'C4', 'F4'],
    'C': ['C2', 'E3', 'G3', 'C4', 'E4'],
    'Dm': ['D2', 'F3', 'A3', 'D4', 'F4'],
  },
  sections: [
    { name: 'strum', bars: 4, prog: ['F', 'Am', 'Bb', 'Csus4'], parts: { keys: ARP } },
    { name: 'verse', bars: 8, prog: ['F', 'Am', 'Bb', 'Csus4', 'F', 'Am', 'Bb', 'Csus4'], parts: { keys: ARP, bass: { notes: BASS_A } }, drums: GROOVE },
    { name: 'tune', bars: 8, prog: ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Dm', 'Bb'], parts: { keys: ARP, bass: { notes: BASS_B }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'tune, with cajon', bars: 8, prog: ['F', 'Am', 'Bb', 'Csus4', 'F', 'Am', 'Bb', 'Csus4'], parts: { keys: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_B } }, drums: FULL },
    { name: 'last chord', bars: 4, prog: ['F', 'Am', 'Bb', 'Csus4'], parts: { keys: ARP, lead: { notes: LEAD_A } } },
  ],
};

})();

tracks["barrel-hop"] = (() => {
// Barrel Hop — polka in Bb: oom-pah tuba and off-beat chords, a clarinet-and-accordion tune, a bright snare.

const OOM = { line: [[0, 0, 2, 1], [8, 7, 2, 0.9]] };
const PAH = { comp: [[4, 2, 0.8], [12, 2, 0.8]] };
const DRUMS = { kick: 'X.......X.......', snare: '....x.......x..x', crash: '................' };

const TUNE = [
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'Bb5', 2], [6, 'F5', 2], [8, 'D5', 2], [10, 'F5', 2], [12, 'Bb5', 4]],
  [[0, 'C6', 2], [2, 'A5', 2], [4, 'F5', 2], [6, 'A5', 2], [8, 'C6', 4], [12, 'Eb6', 4]],
  [[0, 'D6', 2], [2, 'C6', 2], [4, 'Bb5', 2], [6, 'A5', 2], [8, 'G5', 2], [10, 'F5', 2], [12, 'Eb5', 2], [14, 'C5', 2]],
  [[0, 'D5', 4], [4, 'F5', 2], [6, 'Eb5', 2], [8, 'D5', 4], [12, 'Bb4', 4]],
];
const PROG = ['Bb', 'F7', 'F7', 'Bb'];

return {
  id: 'barrel-hop',
  title: 'Barrel Hop',
  mood: ['polka', 'silly'],
  use: 'beer hall, village fair, comedy chase',
  key: 'Bb major',
  bpm: 124,
  humanize: 0.004,
  master: { tone: 8500, drive: 1.1, duck: 0, reverb: 0.35, reverbTime: 1.4, drumTone: 8000 },
  kit: {
    kick: { from: 90, to: 48, sweep: 0.06, decay: 0.25, level: 0.7 },
    snare: { freq: 2600, q: 1.5, level: 0.4, decay: 0.08, body: 260, bodyLevel: 0.15, late: 0 },
  },
  instruments: {
    tuba: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 500, filterEnv: 400, filterDecay: 0.1, env: [0.02, 0.2, 0.5, 0.08], level: 0.3 },
    pah: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'square', detune: 6, gain: 0.5 }], cutoff: 2000, env: [0.005, 0.1, 0.3, 0.05], level: 0.32, tremolo: 0.2, tremoloRate: 6, pan: -0.2 },
    clarinet: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'triangle', gain: 0.5 }], cutoff: 2200, env: [0.02, 0.2, 0.85, 0.08], level: 0.2, vibrato: { rate: 5.5, depth: 0.005, delay: 0.3 }, reverb: 0.3, gate: 0.88, pan: 0.2 },
  },
  chords: {
    Bb: ['Bb1', 'D4', 'F4', 'Bb4'],
    F7: ['F1', 'Eb4', 'F4', 'A4'],
  },
  sections: [
    { name: 'oom-pah', bars: 4, prog: PROG, parts: { tuba: OOM, pah: PAH }, drums: DRUMS },
    { name: 'tune', bars: 8, prog: PROG, parts: { tuba: OOM, pah: PAH, clarinet: { notes: TUNE } }, drums: DRUMS },
    { name: 'tune, up', bars: 8, prog: PROG, parts: { tuba: OOM, pah: PAH, clarinet: { notes: TUNE, octave: 1 } }, drums: { ...DRUMS, crash: ['X...............', '................', '................', '................'] } },
  ],
};

})();

tracks["bedroom-window"] = (() => {
// Bedroom Window — lofi in Db major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a musicbox melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Dbmaj9', 'Bbm9', 'Gbmaj9', 'Ab9'];
const PROG_B = ['Gbmaj9', 'Ab9', 'Dbmaj9', 'Bbm9', 'Ebm7', 'Ab9', 'Gbmaj9', 'Ab9'];

const THEME = [
  [[0, 'F5', 4], [4, 'Ab5', 4], [8, 'C6', 8]],
  [[0, 'Db6', 4], [4, 'Ab5', 4], [8, 'F5', 8]],
  [[0, 'Bb5', 4], [4, 'Ab5', 2], [6, 'F5', 2], [8, 'Db5', 8]],
  [[0, 'Eb5', 4], [4, 'Gb5', 4], [8, 'Bb5', 8]],
];
const BRIDGE = [
  [[0, 'Bb4', 4], [4, 'Db5', 4], [8, 'Gb5', 8]],
  [[0, 'Eb5', 4], [4, 'C5', 4], [8, 'Gb5', 8]],
  [[0, 'F5', 4], [4, 'Ab5', 4], [8, 'Db6', 8]],
  [[0, 'Db6', 4], [4, 'Ab5', 4], [8, 'F5', 8]],
  [[0, 'Gb5', 4], [4, 'Bb5', 4], [8, 'Eb6', 8]],
  [[0, 'Eb5', 4], [4, 'C5', 4], [8, 'Ab5', 8]],
  [[0, 'Bb5', 4], [4, 'Gb5', 4], [8, 'Db5', 8]],
  [[0, 'Eb5', 8], [8, 'C6', 8]],
];

return {
  id: 'bedroom-window',
  title: 'Bedroom Window',
  mood: ['lofi', 'dreamy'],
  use: 'sleepy scene, pillow-fort menu, late evening',
  key: 'Db major',
  bpm: 68,
  swing: 0.17,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.6, tone: 4400, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.244, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Dbmaj9: ['Db2', 'F3', 'Ab3', 'C4', 'Eb4'],
    Bbm9: ['Bb1', 'Db4', 'F4', 'Ab4', 'C5'],
    Gbmaj9: ['Gb1', 'Bb3', 'Db4', 'F4', 'Ab4'],
    Ab9: ['Ab1', 'Gb3', 'C4', 'Eb4', 'Bb4'],
    Ebm7: ['Eb2', 'Db3', 'Gb3', 'Bb3', 'Db4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["big-band-night"] = (() => {
// Big Band Night — swing big band in F: walking bass, ride swing, sax-section riff, brass hits, a muted trumpet solo.

const WALK = { line: '0.4.7.9.c.9.7.4.', len: 1.6 };
const COMP = { comp: [[0, 1, 0.8], [4, 1, 0.6], [8, 1, 0.8], [12, 1, 0.6]] };
const HITS = { comp: [[6, 1, 1], [14, 2, 0.9]] };
const DRUMS = { kick: 'x.......x.......', snare: '....o.......o.x.', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { snare: '....o...x.x.xxxx', tom: '............hmll' };

const SAXES = [
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 2], [6, 'F5', 2], [8, 'G5', 4], [12, 'A5', 2], [14, 'G5', 2]],
  [[0, 'F5', 2], [2, 'A5', 2], [4, 'C6', 2], [6, 'Bb5', 2], [8, 'A5', 8]],
];
const TRUMPET = [
  [[0, 'C6', 3], [4, 'Bb5', 1], [5, 'A5', 1], [6, 'G5', 2], [8, 'F5', 4], [12, 'A5', 4]],
  [[0, 'D6', 4], [4, 'C6', 2], [6, 'Bb5', 2], [8, 'G5', 8]],
  [[0, 'E6', 2], [2, 'D6', 2], [4, 'C6', 4], [8, 'A5', 4], [12, 'F5', 4]],
  [[0, 'G5', 4], [4, 'A5', 4], [8, 'C6', 8]],
];
const PROG = ['F6', 'D7', 'Gm7', 'C7'];

return {
  id: 'big-band-night',
  title: 'Big Band Night',
  mood: ['big band', 'swing'],
  use: 'jazz club, 1940s heist, ballroom',
  key: 'F major',
  bpm: 168,
  displayBpm: 168,
  swing: 0.28,
  humanize: 0.006,
  master: { tone: 7500, drive: 1.2, crackle: 0.1, duck: 0, reverb: 0.4, reverbTime: 1.6, drumTone: 8000 },
  kit: {
    kick: { from: 85, to: 50, sweep: 0.06, decay: 0.2, level: 0.5 },
    snare: { freq: 2800, q: 0.6, level: 0.3, decay: 0.12, body: 220, bodyLevel: 0.1, late: 0 },
    hat: { freq: 5500, level: 0.08, decay: 0.05 },
    tom: { from: 150, to: 90, decay: 0.3, level: 0.4 },
  },
  instruments: {
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 600, env: [0.005, 0.25, 0.3, 0.1], level: 0.14 },
    piano: { type: 'epiano', ratio: 1, index: 1, indexDecay: 0.1, decay: 0.5, sustain: 0.1, release: 0.15, level: 0.2, pan: -0.2 },
    saxes: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }, { wave: 'square', gain: 0.25 }], cutoff: 2000, q: 1.2, env: [0.03, 0.2, 0.85, 0.1], level: 0.2, vibrato: { rate: 5.5, depth: 0.006, delay: 0.3 }, reverb: 0.3, gate: 0.9, pan: -0.15 },
    brass: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }], cutoff: 2400, filterEnv: 1800, filterDecay: 0.1, env: [0.01, 0.15, 0.6, 0.1], level: 0.16, reverb: 0.3, pan: 0.2 },
    trumpet: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 1500, q: 2.5, env: [0.03, 0.2, 0.85, 0.1], level: 0.2, vibrato: { rate: 5.5, depth: 0.007, delay: 0.25 }, reverb: 0.4, gate: 0.92, pan: 0.15 },
  },
  chords: {
    F6: ['F2', 'A3', 'C4', 'D4'],
    D7: ['D2', 'F#3', 'C4', 'E4'],
    Gm7: ['G1', 'F3', 'Bb3', 'D4'],
    C7: ['C2', 'E3', 'Bb3', 'D4'],
  },
  sections: [
    { name: 'count off', bars: 4, prog: PROG, parts: { bass: WALK, piano: COMP }, drums: DRUMS, fill: FILL },
    { name: 'saxes', bars: 8, prog: PROG, parts: { bass: WALK, piano: COMP, saxes: { notes: SAXES } }, drums: DRUMS, fill: FILL },
    { name: 'solo', bars: 8, prog: PROG, parts: { bass: WALK, piano: COMP, trumpet: { notes: TRUMPET } }, drums: DRUMS, fill: FILL },
    { name: 'shout chorus', bars: 8, prog: PROG, parts: { bass: WALK, piano: COMP, saxes: { notes: SAXES, octave: 1 }, brass: HITS }, drums: DRUMS, fill: FILL },
  ],
};

})();

tracks["bike-ride-home"] = (() => {
// Bike Ride Home — lofi in G minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a guitar melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Gm9', 'Ebmaj9', 'Cm9', 'D7'];
const PROG_B = ['Bbmaj7', 'F9', 'Ebmaj9', 'D7', 'Gm9', 'Cm9', 'Bbmaj7', 'D7'];

const THEME = [
  [[0, 'D5', 2], [2, 'G5', 2], [4, 'Bb5', 4], [8, 'A5', 4], [12, 'G5', 4]],
  [[0, 'G5', 4], [4, 'Eb5', 4], [8, 'Bb4', 8]],
  [[0, 'G5', 2], [2, 'Bb5', 2], [4, 'C6', 4], [8, 'Bb5', 8]],
  [[0, 'A5', 4], [4, 'F#5', 4], [8, 'D5', 8]],
];
const BRIDGE = [
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'Bb5', 8]],
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'F5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'Eb6', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'C6', 8]],
  [[0, 'D6', 4], [4, 'Bb5', 4], [8, 'G5', 8]],
  [[0, 'Eb6', 4], [4, 'C6', 4], [8, 'G5', 8]],
  [[0, 'F6', 4], [4, 'D6', 4], [8, 'Bb5', 8]],
  [[0, 'A5', 8], [8, 'F#5', 8]],
];

return {
  id: 'bike-ride-home',
  title: 'Bike Ride Home',
  mood: ['lofi', 'breezy'],
  use: 'after school, easy travel, open road',
  key: 'G minor',
  bpm: 88,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.35, tone: 5200, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.31, vibrato: { rate: 4.8, depth: 0.003, delay: 0.4 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Gm9: ['G1', 'Bb3', 'D4', 'F4', 'A4'],
    Ebmaj9: ['Eb2', 'G3', 'Bb3', 'D4', 'F4'],
    Cm9: ['C2', 'Eb3', 'G3', 'Bb3', 'D4'],
    D7: ['D2', 'C4', 'F#4', 'A4', 'C5'],
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4', 'A4'],
    F9: ['F1', 'Eb3', 'A3', 'C4', 'G4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["bit-crusher"] = (() => {
// Bit Crusher — chiptune boss battle in E minor: 12.5% pulse lead, fast triangle bass, noise drums, arpeggiated chords.

const ARP = { arp: '0120012001200120', len: 0.6, octave: 1 };
const BASS = { line: '0.0c0.0c0.0c0.ac', len: 0.8 };
const DRUMS = { kick: 'X...X...X...X.X.', snare: '....X.......X...', hat: 'xxxxxxxxxxxxxxxx' };
const FILL = { snare: '....X...XXXXXXXX' };

const LEAD = [
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'B5', 2], [6, 'A5', 2], [8, 'G5', 2], [10, 'F#5', 2], [12, 'E5', 2], [14, 'D#5', 2]],
  [[0, 'E5', 4], [4, 'B4', 4], [8, 'C5', 4], [12, 'D5', 4]],
  [[0, 'C5', 2], [2, 'E5', 2], [4, 'G5', 2], [6, 'C6', 2], [8, 'B5', 2], [10, 'A5', 2], [12, 'G5', 2], [14, 'A5', 2]],
  [[0, 'B5', 8], [8, 'D#6', 8]],
];
const PROG = ['Em', 'Em', 'C', 'B'];

return {
  id: 'bit-crusher',
  title: 'Bit Crusher',
  mood: ['chiptune', 'boss'],
  use: '8-bit boss fight, arcade final stage',
  key: 'E minor',
  bpm: 168,
  humanize: 0,
  master: { tone: 9000, drive: 1.3, duck: 0, reverb: 0.15, reverbTime: 1, echoSteps: 3, echoFeedback: 0.2, drumTone: 10000 },
  kit: {
    kick: { from: 160, to: 50, sweep: 0.03, decay: 0.1, level: 0.85 },
    snare: { freq: 3000, q: 0.5, level: 0.45, decay: 0.08, body: 220, bodyLevel: 0.1, late: 0 },
    hat: { freq: 8000, level: 0.06, decay: 0.015 },
  },
  instruments: {
    arp: { type: 'synth', wave: 'pulse25', env: [0.001, 0.05, 0.6, 0.02], level: 0.22, pan: 0.25 },
    bass: { type: 'synth', wave: 'triangle', env: [0.001, 0.05, 0.9, 0.02], level: 0.235 },
    lead: { type: 'synth', wave: 'pulse12', env: [0.001, 0.1, 0.8, 0.03], level: 0.47, vibrato: { rate: 7, depth: 0.008, delay: 0.15 }, echo: 0.2, gate: 0.9 },
  },
  chords: {
    Em: ['E2', 'E4', 'G4', 'B4'],
    C: ['C2', 'C4', 'E4', 'G4'],
    B: ['B1', 'B3', 'D#4', 'F#4'],
  },
  sections: [
    { name: 'warning', bars: 4, prog: PROG, parts: { arp: ARP, bass: BASS }, drums: DRUMS, fill: FILL },
    { name: 'fight', bars: 8, prog: PROG, parts: { arp: ARP, bass: BASS, lead: { notes: LEAD } }, drums: DRUMS, fill: FILL },
    { name: 'phase two', bars: 8, prog: PROG, parts: { arp: ARP, bass: BASS, lead: { notes: LEAD, octave: 1 } }, drums: DRUMS, fill: FILL },
  ],
};

})();

tracks["block-garden"] = (() => {
// Block Garden — a gentle, sparse synth-and-piano piece in C major in the spirit of blocky sandbox-game ambience:
// warm square-wave "moog" melody with portamento-like softness, a soft felt piano, long pauses, lots of room. Original tune.

const PIANO = { notes: [
  [[0, 'E4', 4], [4, 'G4', 4], [8, 'C5', 8]],
  [[0, 'D4', 4], [4, 'F4', 4], [8, 'A4', 8]],
  [[0, 'E4', 4], [4, 'G4', 4], [8, 'B4', 8]],
  [[0, 'D4', 4], [4, 'G4', 4], [8, 'G4', 8]],
] };
const BASS = { line: [[0, 0, 16, 0.9]] };
const PAD = { comp: [[0, 16, 0.6]] };

const MOOG = [
  [[0, 'G5', 6], [8, 'E5', 4], [12, 'D5', 4]],
  [[0, 'C5', 8], [10, 'D5', 2], [12, 'E5', 4]],
  [[2, 'F5', 4], [6, 'E5', 2], [8, 'C5', 6]],
  [[0, 'D5', 4], [6, 'B4', 4], [12, 'G4', 4]],
  [[0, 'A5', 6], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'F5', 8], [10, 'E5', 2], [12, 'D5', 4]],
  [[2, 'E5', 4], [6, 'G5', 2], [8, 'F5', 4], [12, 'D5', 4]],
  [[0, 'C5', 14]],
];
const PROG = ['C', 'Am', 'F', 'G', 'C', 'Dm', 'F', 'C'];

return {
  id: 'block-garden',
  title: 'Block Garden',
  mood: ['ambient', 'gentle', 'sandbox'],
  use: 'building mode, creative world, calm exploration',
  key: 'C major',
  bpm: 66,
  humanize: 0.012,
  master: { tone: 6500, drive: 1, duck: 0, reverb: 0.8, reverbTime: 3.5, echoSteps: 3, echoFeedback: 0.3 },
  instruments: {
    piano: { type: 'epiano', ratio: 1, index: 0.7, indexDecay: 0.3, decay: 2.2, sustain: 0.2, release: 0.8, level: 0.18, reverb: 0.6, pan: -0.15 },
    moog: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.4, detune: 5 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.4, q: 2, env: [0.06, 0.4, 0.75, 0.5], level: 0.26, vibrato: { rate: 4.5, depth: 0.004, delay: 0.5 }, reverb: 0.6, echo: 0.3, gate: 0.98, pan: 0.15 },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -7 }, { wave: 'triangle', detune: 7 }], cutoff: 900, env: [1.5, 1, 0.85, 2], level: 0.08, reverb: 0.8 },
    bass: { type: 'synth', wave: 'sine', env: [0.2, 1, 0.8, 1], level: 0.15 },
  },
  chords: {
    C: ['C2', 'C4', 'E4', 'G4'],
    Am: ['A1', 'C4', 'E4', 'A4'],
    F: ['F1', 'C4', 'F4', 'A4'],
    G: ['G1', 'B3', 'D4', 'G4'],
    Dm: ['D2', 'D4', 'F4', 'A4'],
  },
  sections: [
    { name: 'sunrise', bars: 4, prog: ['C', 'Am', 'F', 'G'], parts: { piano: PIANO, pad: PAD } },
    { name: 'garden', bars: 8, prog: PROG, parts: { piano: PIANO, pad: PAD, bass: BASS, moog: { notes: MOOG } } },
    { name: 'garden, again', bars: 8, prog: PROG, parts: { piano: PIANO, pad: PAD, bass: BASS, moog: { notes: MOOG, octave: 1 } } },
    { name: 'dusk', bars: 4, prog: ['F', 'G', 'Am', 'C'], parts: { piano: PIANO, pad: PAD } },
  ],
};

})();

tracks["blue-kettle"] = (() => {
// Blue Kettle — a slow soul-jazz lofi tune in Eb major for modelled instruments: electric piano, nylon guitar, upright bass, felt piano.
// The guitar sings the A tune, the piano sings the B tune, and in the last chorus they trade bars.

// [step, 'notes of the voicing', length, velocity] -> one event per note, rolled slightly from the bottom
const chord = (at, names, len, vel) => names.split(' ').map((n, k) => [at + k * 0.09, n, len, vel - k * 0.02]);
const bar = (...hits) => hits.flatMap(h => chord(...h));

// ----- chords: rootless voicings, every voice moves by a step or stays -----
const KEYS_A = [
  bar([0, 'G3 C4 Eb4 Bb4', 6, 0.72], [7, 'C4 Eb4', 2, 0.4], [10, 'G3 C4 Eb4 Bb4', 5, 0.55]),   // Abmaj9
  bar([0, 'F3 B3 Eb4 Ab4', 6, 0.7], [10, 'F3 B3 Eb4 G4', 5, 0.56]),                             // G7 altered
  bar([0, 'Eb3 Bb3 D4 G4', 6, 0.74], [7, 'Bb3 D4', 2, 0.4], [11, 'Eb3 Bb3 D4 G4', 4, 0.5]),     // Cm9
  bar([0, 'Ab3 C4 Db4 F4', 6, 0.68], [7, 'G3 C4 Db4 F4', 7, 0.6]),                              // Bbm9, Eb13 pushed
  bar([0, 'G3 C4 Eb4 Bb4', 6, 0.74], [7, 'C4 Eb4', 2, 0.4], [10, 'G3 C4 Eb4 Bb4', 5, 0.55]),    // Abmaj9
  bar([0, 'F3 B3 Eb4 G4', 7, 0.72], [10, 'F3 B3 Eb4 G4', 5, 0.52]),                             // Db9#11
  bar([0, 'F3 Bb3 D4 F4', 6, 0.68], [7, 'E3 Bb3 Db4 G4', 7, 0.64]),                             // Gm7, C7b9 pushed
  bar([0, 'Eb3 Ab3 C4 G4', 7, 0.7], [8, 'Ab3 C4 Eb4 G4', 4, 0.55], [12, 'Ab3 B3 D4 G4', 4, 0.6]), // Fm9, Bb13sus, Bb7b9
];
const KEYS_B = [
  bar([0, 'Eb3 Ab3 C4 G4', 9, 0.7], [10, 'Ab3 C4 Eb4', 5, 0.48]),                               // Fm9
  bar([0, 'Ab3 C4 D4 G4', 9, 0.68], [10, 'Ab3 D4 G4', 5, 0.48]),                                // Bb13
  bar([0, 'G3 D4 F4 Bb4', 9, 0.72], [10, 'G3 D4 F4', 5, 0.48]),                                 // Ebmaj9
  bar([0, 'G3 D4 F4 Bb4', 7, 0.66], [8, 'G3 Db4 E4 Bb4', 7, 0.62]),                             // Ebmaj9, E dim
  bar([0, 'Ab3 C4 Eb4 G4', 9, 0.74], [10, 'Ab3 C4 Eb4', 5, 0.5]),                               // Fm9
  bar([0, 'B3 Eb4 F4 Bb4', 7, 0.7], [8, 'B3 Eb4 F4 Ab4', 7, 0.62]),                             // Abm6/9 over Ab, then Db
  bar([0, 'F3 Bb3 D4 G4', 7, 0.68], [8, 'E3 Bb3 Eb4 Ab4', 7, 0.66]),                            // Gm7, C7 altered
  bar([0, 'Eb3 Ab3 C4 G4', 7, 0.68], [8, 'Ab3 C4 Eb4 F4', 7, 0.6]),                             // Fm11, Bb7sus
];

// ----- upright bass -----
const BASS_A = [
  [[0, 'Ab1', 6, 0.9], [7, 'Eb2', 1.5, 0.55], [10, 'Ab1', 3.5, 0.75], [14, 'Ab1', 1.6, 0.6]],
  [[0, 'G1', 6, 0.9], [7, 'D2', 1.5, 0.5], [10, 'G1', 3.5, 0.75], [14, 'B1', 1.8, 0.7]],
  [[0, 'C2', 6, 0.9], [7, 'G1', 1.5, 0.55], [10, 'C2', 3.5, 0.75], [14, 'B1', 1.8, 0.65]],
  [[0, 'Bb1', 5, 0.9], [7, 'Eb2', 5, 0.8], [12, 'Bb1', 1.6, 0.6], [14, 'G1', 1.8, 0.7]],
  [[0, 'Ab1', 6, 0.9], [7, 'Eb2', 1.5, 0.55], [10, 'Ab1', 3, 0.75], [13, 'Bb1', 1, 0.5], [14, 'C2', 1.8, 0.7]],
  [[0, 'Db2', 6, 0.9], [7, 'Ab1', 1.5, 0.55], [10, 'Db2', 3.5, 0.75], [14, 'Ab1', 1.8, 0.65]],
  [[0, 'G1', 5, 0.9], [7, 'C2', 5, 0.8], [12, 'G1', 1.6, 0.6], [14, 'E1', 1.8, 0.75]],
  [[0, 'F1', 6, 0.9], [7, 'C2', 1, 0.5], [8, 'Bb1', 3.5, 0.8], [12, 'F1', 1.6, 0.6], [14, 'Bb1', 1, 0.7], [15, 'A1', 1, 0.6]],
];
const BASS_B = [
  [[0, 'F1', 7, 0.9], [8, 'C2', 3.5, 0.65], [12, 'F2', 2, 0.6], [14, 'C2', 1.8, 0.6]],
  [[0, 'Bb1', 7, 0.9], [8, 'F2', 3.5, 0.65], [12, 'D2', 3.5, 0.65]],
  [[0, 'Eb2', 7, 0.9], [8, 'Bb1', 3.5, 0.65], [12, 'G1', 3.5, 0.65]],
  [[0, 'Eb2', 7, 0.85], [8, 'E2', 5, 0.8], [14, 'Db2', 1.8, 0.6]],
  [[0, 'F1', 7, 0.9], [8, 'C2', 3.5, 0.65], [12, 'F1', 2, 0.7], [14, 'G1', 1.8, 0.65]],
  [[0, 'Ab1', 7, 0.9], [8, 'Db2', 5, 0.8], [14, 'Ab1', 1.8, 0.65]],
  [[0, 'G1', 7, 0.9], [8, 'C2', 3.5, 0.8], [12, 'Bb1', 1.8, 0.6], [14, 'G1', 1.8, 0.65]],
  [[0, 'F1', 7, 0.9], [8, 'Bb1', 5, 0.8], [14, 'Bb1', 1, 0.65], [15, 'A1', 1, 0.6]],
];

// ----- the A tune: a rising question, answered lower each time -----
const TUNE = [
  [[4, 'C5', 2, 0.7], [6, 'Eb5', 2, 0.8], [8, 'D5', 3, 0.85], [11, 'Bb4', 5, 0.65]],
  [[4, 'B4', 2, 0.7], [6, 'Eb5', 2, 0.8], [8, 'F5', 3, 0.9], [11, 'Eb5', 5, 0.65]],
  [[0, 'D5', 3, 0.85], [3, 'C5', 1, 0.55], [4, 'G4', 8, 0.75], [14, 'Bb4', 2, 0.55]],
  [[0, 'C5', 3, 0.8], [3, 'Db5', 1, 0.6], [4, 'C5', 2, 0.65], [6, 'Ab4', 5, 0.7], [12, 'G4', 2, 0.6], [14, 'Bb4', 2, 0.65]],
  [[4, 'C5', 2, 0.7], [6, 'Eb5', 2, 0.8], [8, 'G5', 3, 0.95], [11, 'Eb5', 5, 0.7]],
  [[4, 'F5', 2, 0.8], [6, 'Eb5', 2, 0.7], [8, 'B4', 3, 0.8], [11, 'G4', 5, 0.65]],
  [[0, 'Bb4', 3, 0.7], [3, 'D5', 1, 0.6], [4, 'F5', 4, 0.9], [8, 'E5', 2, 0.8], [10, 'Db5', 2, 0.7], [12, 'Bb4', 2, 0.65], [14, 'G4', 2, 0.6]],
  [[0, 'Ab4', 3, 0.75], [3, 'G4', 1, 0.55], [4, 'C5', 6, 0.8], [12, 'B4', 4, 0.6]],
];
// second time: same bones, with slips, pickups and thirds underneath
const TUNE_2 = [
  [[2, 'Bb4', 2, 0.5], [4, 'C5', 2, 0.75], [6, 'Eb5', 2, 0.8], [8, 'D5', 3, 0.85], [8.1, 'Bb4', 3, 0.5], [11, 'Bb4', 5, 0.65]],
  [[4, 'B4', 1, 0.65], [5, 'C5', 1, 0.5], [6, 'Eb5', 2, 0.8], [8, 'F5', 3, 0.9], [8.1, 'B4', 3, 0.5], [11, 'Eb5', 3, 0.7], [14, 'F5', 2, 0.6]],
  [[0, 'G5', 3, 0.9], [3, 'F5', 1, 0.55], [4, 'D5', 2, 0.75], [6, 'C5', 2, 0.65], [8, 'G4', 7, 0.7]],
  [[0, 'C5', 3, 0.8], [3, 'Db5', 1, 0.6], [4, 'F5', 3, 0.8], [7, 'Db5', 1, 0.55], [8, 'C5', 4, 0.7], [12, 'G4', 2, 0.55], [14, 'Bb4', 2, 0.65]],
  [[4, 'C5', 2, 0.75], [6, 'Eb5', 2, 0.8], [8, 'G5', 3, 0.95], [8.1, 'Eb5', 3, 0.55], [11, 'Bb5', 2, 0.75], [13, 'G5', 3, 0.6]],
  [[2, 'G5', 2, 0.6], [4, 'F5', 2, 0.8], [6, 'Eb5', 2, 0.7], [8, 'B4', 3, 0.8], [11, 'G4', 5, 0.65]],
  TUNE[6],
  [[0, 'Ab4', 3, 0.75], [3, 'Bb4', 1, 0.55], [4, 'C5', 3, 0.8], [7, 'Eb5', 1, 0.6], [8, 'Eb5', 4, 0.75], [12, 'D5', 4, 0.6]],
];
// piano answers in the gaps the guitar leaves
const ANSWERS = [
  [[14, 'G5', 1, 0.4], [15, 'Eb5', 1, 0.35]], [], [[10, 'D5', 1, 0.4], [11, 'Eb5', 1, 0.42], [12, 'G5', 4, 0.5]], [],
  [], [[13, 'B4', 1, 0.35], [14, 'Eb5', 2, 0.42]], [], [[12, 'D5', 1, 0.4], [13, 'F5', 1, 0.42], [14, 'G5', 2, 0.5]],
];

// ----- the B tune, on piano: long notes over the turning harmony -----
const PIANO_B = [
  [[0, 'C5', 2, 0.65], [2, 'Eb5', 2, 0.7], [4, 'G5', 7, 0.85], [12, 'F5', 2, 0.6], [14, 'Eb5', 2, 0.6]],
  [[0, 'D5', 6, 0.75], [6, 'C5', 2, 0.55], [8, 'G4', 7, 0.65]],
  [[0, 'Bb4', 2, 0.65], [2, 'D5', 2, 0.7], [4, 'F5', 7, 0.85], [12, 'Eb5', 2, 0.6], [14, 'D5', 2, 0.6]],
  [[0, 'Bb4', 7, 0.7], [8, 'Db5', 3, 0.65], [11, 'E5', 1, 0.65], [12, 'G5', 4, 0.75]],
  [[0, 'Ab5', 3, 0.9], [3, 'G5', 1, 0.6], [4, 'Eb5', 4, 0.75], [8, 'C5', 7, 0.65]],
  [[0, 'B4', 3, 0.7], [3, 'Eb5', 1, 0.6], [4, 'F5', 4, 0.8], [8, 'Eb5', 3, 0.7], [11, 'B4', 5, 0.6]],
  [[0, 'Bb4', 4, 0.7], [4, 'D5', 4, 0.75], [8, 'Eb5', 3, 0.75], [11, 'Db5', 1, 0.55], [12, 'Ab4', 4, 0.6]],
  [[0, 'G4', 7, 0.65], [8, 'Bb4', 2, 0.55], [10, 'C5', 2, 0.6], [12, 'Eb5', 4, 0.65]],
];
const GUITAR_B = [ // open fifths and tenths, low in the mix
  [[8, 'C4', 2, 0.4], [10, 'G4', 5, 0.45]], [[8, 'D4', 2, 0.4], [10, 'Ab4', 5, 0.42]], [[8, 'D4', 2, 0.4], [10, 'F4', 5, 0.45]], [],
  [[10, 'C4', 2, 0.4], [12, 'G4', 4, 0.45]], [], [], [[8, 'F4', 2, 0.4], [10, 'Ab4', 5, 0.42]],
];

// ----- last chorus: guitar and piano trade bars -----
const TRADE_G = [TUNE[0], [], TUNE_2[2], [], TUNE_2[4], [], TUNE[6], TUNE[7]];
const TRADE_P = [
  [], [[2, 'D5', 1, 0.5], [3, 'Eb5', 1, 0.55], [4, 'F5', 3, 0.75], [7, 'Ab5', 1, 0.6], [8, 'G5', 3, 0.75], [11, 'Eb5', 1, 0.5], [12, 'B4', 4, 0.6]],
  [], [[0, 'F5', 3, 0.7], [3, 'Eb5', 1, 0.5], [4, 'Db5', 3, 0.65], [7, 'C5', 5, 0.7], [12, 'Bb4', 2, 0.5], [14, 'G4', 2, 0.5]],
  [], [[2, 'Eb5', 1, 0.5], [3, 'F5', 1, 0.55], [4, 'G5', 4, 0.8], [8, 'F5', 2, 0.65], [10, 'Eb5', 2, 0.6], [12, 'B4', 4, 0.6]],
  [], [[8, 'Eb5', 2, 0.45], [10, 'G5', 2, 0.5], [12, 'F5', 4, 0.55]],
];

// ----- drums: a lazy pocket, with ghost notes and two kick answers -----
const BEAT = {
  kick: ['X......x..X.....', 'X......x..x...o.', 'X......x..X.....', 'X..x......X..x..'],
  snare: ['....X..o....X...', '....X....o..X..o', '....X..o....X...', '....X..o.o..X...'],
  hat: ['x.xox.x.x.xox.x.', 'x.x.x.xox.x.x.O.', 'x.xox.x.x.x.x.xo', 'x.x.x.xox.xox...'],
};
const FILL = { kick: 'X......x..X.....', snare: '....X..o.oo.X.xx', hat: 'x.x.x.x.x...O...' };
const HALF = { kick: ['X.........x.....', 'X......x........'], rim: ['....x.......x...', '....x.......x..o'], hat: ['x...x...x...x...', 'x...x...x...x.o.'] };

const PAD_A = [['Eb4', 'G4'], ['Eb4', 'F4'], ['D4', 'G4'], ['Db4', 'F4'], ['Eb4', 'G4'], ['Eb4', 'F4'], ['G4', 'Bb4'], ['F4', 'Ab4']].map(v => v.map(n => [0, n, 15, 0.7]));
const PAD_B = [['C4', 'Eb4'], ['D4', 'F4'], ['D4', 'G4'], ['G4', 'Bb4'], ['Eb4', 'Ab4'], ['Eb4', 'F4'], ['Bb3', 'Bb4'], ['C4', 'F4']].map(v => v.map(n => [0, n, 15, 0.75]));

return {
  id: 'blue-kettle',
  title: 'Blue Kettle',
  mood: ['lofi', 'soul-jazz'],
  use: 'rainy kitchen, late study, quiet cafe, long focus',
  key: 'Eb major',
  bpm: 76,
  swing: 0.3,
  humanize: 0.003,
  // the snare sits behind the beat, the hats pull slightly ahead
  feel: { kick: 0, snare: 0.016, rim: 0.014, hat: -0.004, loose: 0.004 },
  master: { wobble: true, crackle: 0.1, rain: 0.05, tone: 6800, drive: 1.15, duck: 0.72, reverb: 1.3, reverbTime: 1.9, reverbDamp: 1, echoSteps: 3, echoFeedback: 0.28, drumTone: 6200, level: 0.95 },
  kit: {
    dusty: true,
    kick: { level: 0.37, tune: 1.06 },
    snare: { level: 0.42, room: 0.25 },
    rim: { level: 0.4, room: 0.4 },
    hat: { level: 0.13 },
  },
  instruments: {
    keys: { type: 'tine', level: 0.48, bark: 1.25, bell: 0.035, cutoff: 3600, release: 0.16, loose: 0.006, late: 0.006, autopan: 0.5, autopanRate: 1.27, reverb: 0.22, duck: true },
    guitar: { type: 'pluck', level: 0.6, damp: 0.13, bright: 0.4, pick: 0.27, ring: 6, cutoff: 5200, release: 0.14, loose: 0.009, late: 0.012, pan: -0.3, reverb: 0.4, echo: 0.12 },
    piano: { type: 'felt', level: 0.43, hard: 0.42, hammer: 0.7, cutoff: 4800, release: 0.2, loose: 0.007, late: 0.008, pan: 0.26, spread: 0.3, reverb: 0.45, echo: 0.08, duck: true },
    bass: { type: 'pluck', level: 0.36, damp: 0.45, bright: 0.2, pick: 0.35, ring: 2.4, cutoff: 950, release: 0.06, loose: 0.004, late: 0.006, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.3]], finger: 0.35 },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -7 }, { wave: 'triangle', detune: 7 }, { wave: 'sawtooth', gain: 0.18 }], cutoff: 900, env: [0.9, 0.8, 0.85, 1.4], level: 0.03, reverb: 0.8, duck: true },
  },
  chords: {},
  sections: [
    { name: 'water on', bars: 4, tone: 1500, toneTime: 0.02, parts: { keys: { notes: KEYS_A.slice(4) } } },
    { name: 'first cup', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, guitar: { notes: TUNE } }, drums: BEAT, fill: FILL },
    { name: 'steam', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, guitar: { notes: TUNE_2 }, piano: { notes: ANSWERS }, pad: { notes: PAD_A } }, drums: BEAT, fill: FILL },
    { name: 'window', bars: 8, parts: { keys: { notes: KEYS_B }, bass: { notes: BASS_B }, piano: { notes: PIANO_B }, guitar: { notes: GUITAR_B }, pad: { notes: PAD_B } }, drums: HALF, fill: { snare: '............o.xx' } },
    { name: 'just rain', bars: 4, tone: 2600, toneTime: 0.8, parts: { keys: { notes: KEYS_A.slice(0, 4) }, guitar: { notes: TUNE.slice(0, 4) } } },
    { name: 'trading bars', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, guitar: { notes: TRADE_G }, piano: { notes: TRADE_P }, pad: { notes: PAD_A } }, drums: BEAT, fill: FILL },
    { name: 'window, again', bars: 8, parts: { keys: { notes: KEYS_B }, bass: { notes: BASS_B }, piano: { notes: PIANO_B }, guitar: { notes: GUITAR_B }, pad: { notes: PAD_B } }, drums: { ...BEAT, hat: HALF.hat }, fill: FILL },
    { name: 'last sip', bars: 4, tone: 1500, toneTime: 3, parts: { keys: { notes: KEYS_A.slice(0, 4) }, bass: { notes: BASS_A.slice(0, 4) }, guitar: { notes: [TUNE[0], TUNE[1], TUNE[2], []] } } },
  ],
};

})();

tracks["blue-shutters"] = (() => {
// Blue Shutters — a bossa nova in D for nylon guitar, flute, upright bass and felt piano. One bar here is two bars of bossa: sixteen eighth notes, one turn of the clave.

// a bar is 'note/length ...': '.' rests, '!' is louder, '-' softer, '/4+8' rings on 8 steps into the next bar
const line = (steps, vel, ...bars) => bars.map(b => {
  let at = 0;
  const out = [];
  for (const x of b.split(' ')) {
    const [, note, len, over, mark] = /^([^/]+)\/(\d+)(?:\+(\d+))?([!-]?)$/.exec(x);
    if (note !== '.') out.push([at, note, +len + +(over || 0), vel + (mark === '!' ? 0.15 : mark === '-' ? -0.18 : 0)]);
    at += +len;
  }
  if (at !== steps) throw new Error('Bar is ' + at + ' steps, not ' + steps + ': ' + b);
  return out;
});

const TUNE = line(16, 0.72,
  'F#5/3! E5/3 C#5/6 A4/4-', 'C#5/3 D5/3 F#5/10', 'E5/3! D5/3 Bb4/6 D5/4-', 'C#5/3 E5/3 A4/10-',
  'C#5/3 E5/3 A5/6! G#5/4', 'F#5/3 D#5/3 C5/10-', 'B4/3 D5/3 F#5/6! G5/4-', 'E5/3 C#5/3 Bb4/10-');
const BRIDGE = line(16, 0.7,
  'B5/6! A5/3 F#5/7-', 'Bb5/6! A5/3 E5/7-', 'A5/6! G#5/3 E5/7-', 'F#5/6 D#5/3 C5/7-',
  'G5/3! F#5/3 D5/6 B4/4-', 'C#5/3 E5/3 G5/10!', 'F#5/12 ./4', 'E5/3 F#5/3 B4/10-');
const SOLO = line(16, 0.72, // the guitar's chorus: the tune is still in there, on the long notes
  'A4/2 C#5/1- E5/3 F#5/4! E5/2 C#5/2 A4/2-', 'B4/2 C#5/1- D5/3 F#5/6! D5/2- B4/2-', 'Bb4/2 D5/1 E5/3 G5/4! E5/2 D5/2 Bb4/2-', 'A4/3 C#5/3 E5/10',
  'G#5/3! E5/3 C#5/4 E5/2 G#5/2 A5/2', 'F#5/3 D#5/1- C5/2 A4/4 C5/2 D#5/2 F#5/2', 'G5/3! F#5/3 D5/2 B4/2 D5/2 F#5/2 E5/2-', 'E5/2 C#5/1- Bb4/3 G4/4 A4/6-');
const BATIDA = { comp: [[[0, 2, 0.6], [3, 2, 0.5], [6, 2, 0.45], [10, 2, 0.6], [13, 2, 0.5]], [[0, 2, 0.6], [3, 2, 0.5], [7, 2, 0.5], [10, 3, 0.6], [14, 2, 0.42]]], strum: 0.004 };
const BASS = { line: [[0, 0, 3, 0.85], [3, 7, 1, 0.5], [4, 7, 3, 0.7], [7, 0, 1, 0.45], [8, 0, 3, 0.8], [11, 7, 1, 0.5], [12, 7, 3, 0.65], [15, 0, 1, 0.45]] };
const A = ['D', 'Bm', 'Gm', 'D', 'Fs', 'B7', 'Em', 'A7'];
const B = ['G', 'Gm', 'Fs', 'B7', 'Em', 'A7', 'D', 'A13'];
const TAPS = line(16, 0.4, './8 A5/2 C#6/6', './16', './8 G5/2 Bb5/6', './16', './8 G#5/2 C#6/6', './16', './10 B5/6', './16');
const GROOVE = { rim: 'x..x..x...x..x..', kick: 'x..ox..ox..ox..o', hat: 'xoxoxoxoxoxoxoxo' };

return {
  id: 'blue-shutters',
  title: 'Blue Shutters',
  mood: ['bossa nova', 'calm'],
  use: 'seaside cafe, holiday town, hotel desk, slow afternoon',
  key: 'D major',
  bpm: 68,
  displayBpm: 136,
  humanize: 0.004,
  feel: { rim: 0.005, hat: 0.002, loose: 0.004 },
  master: { tone: 8500, drive: 1.05, duck: 1, reverb: 1.1, reverbTime: 1.6, reverbDamp: 0.8, drumTone: 6500, level: 1 },
  kit: { dusty: true, kick: { level: 0.2 }, rim: { level: 0.17, room: 0.35 }, hat: { level: 0.055 } },
  instruments: {
    guitar: { type: 'pluck', level: 0.36, damp: 0.2, bright: 0.4, pick: 0.26, ring: 4, cutoff: 4500, release: 0.06, loose: 0.005, pan: -0.32, reverb: 0.3 },
    solo: { type: 'pluck', level: 0.66, damp: 0.13, bright: 0.5, pick: 0.2, ring: 6, cutoff: 6000, release: 0.12, loose: 0.008, late: 0.01, pan: 0.2, reverb: 0.38 },
    flute: { type: 'wind', roll: 1.05, air: 0.17, vib: 11, vibRate: 5, attack: 0.05, level: 0.43, cutoff: 6000, release: 0.09, late: 0.012, loose: 0.012, pan: 0.18, reverb: 0.5 },
    piano: { type: 'felt', level: 0.5, hard: 0.5, hammer: 0.5, cutoff: 5500, release: 0.25, loose: 0.007, pan: 0.32, reverb: 0.45 },
    bass: { type: 'pluck', level: 0.4, damp: 0.45, bright: 0.2, pick: 0.35, ring: 2.2, cutoff: 950, release: 0.05, loose: 0.004, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.3]], finger: 0.3 },
  },
  chords: {
    D: ['D2', 'F#3', 'A3', 'C#4', 'E4'], Bm: ['B1', 'D3', 'A3', 'C#4', 'F#4'], Gm: ['G1', 'Bb3', 'D4', 'E4', 'G4'], Fs: ['F#1', 'E3', 'A3', 'C#4', 'E4'], B7: ['B1', 'D#3', 'A3', 'C4', 'F#4'],
    Em: ['E2', 'D3', 'G3', 'B3', 'F#4'], A7: ['A1', 'C#3', 'G3', 'Bb3', 'E4'], A13: ['A1', 'G3', 'B3', 'C#4', 'F#4'], G: ['G1', 'F#3', 'A3', 'B3', 'D4'],
  },
  sections: [
    { name: 'shade', bars: 2, prog: ['Em', 'A13'], parts: { guitar: BATIDA } },
    { name: 'tune', bars: 8, prog: A, parts: { guitar: BATIDA, bass: BASS, flute: { notes: TUNE } }, drums: GROOVE },
    { name: 'sea side', bars: 8, prog: B, parts: { guitar: BATIDA, bass: BASS, flute: { notes: BRIDGE } }, drums: GROOVE },
    { name: 'guitar', bars: 8, prog: A, parts: { guitar: BATIDA, bass: BASS, solo: { notes: SOLO }, piano: { notes: TAPS } }, drums: GROOVE },
    { name: 'piano by the window', bars: 8, prog: B, parts: { guitar: BATIDA, bass: BASS, piano: { notes: BRIDGE } }, drums: { ...GROOVE, rim: '................' } },
    { name: 'tune again', bars: 8, prog: A, parts: { guitar: BATIDA, bass: BASS, flute: { notes: TUNE }, piano: { notes: TAPS } }, drums: GROOVE },
    { name: 'closing them', bars: 2, prog: ['Em', 'A13'], parts: { guitar: BATIDA, bass: BASS, flute: { notes: line(16, 0.6, 'B4/3 D5/3 F#5/10', 'E5/3 C#5/3 B4/10') } } },
  ],
};

})();

tracks["blurred-lights"] = (() => {
// Blurred Lights — dreamy wash: slow arpeggios, a glassy pad and a deep drone under heavy reverb, in C major.

const COMP = { comp: [[0, 16, 0.8]], strum: 0.03 };
const ARP = { arp: '0..1..2..3..2.1.', len: 5 };
const BASS_A = [
  [[0, 'C2', 16, 0.8]],
  [[0, 'G#1', 16, 0.8]],
  [[0, 'D#2', 16, 0.8]],
  [[0, 'A#1', 16, 0.8]],
  [[0, 'C2', 16, 0.8]],
  [[0, 'G#1', 16, 0.8]],
  [[0, 'D#2', 16, 0.8]],
  [[0, 'A#1', 16, 0.8]],
];
const BASS_B = [
  [[0, 'C2', 16, 0.8]],
  [[0, 'G1', 16, 0.8]],
  [[0, 'A1', 16, 0.8]],
  [[0, 'F2', 16, 0.8]],
  [[0, 'C2', 16, 0.8]],
  [[0, 'G1', 16, 0.8]],
  [[0, 'A1', 16, 0.8]],
  [[0, 'F2', 16, 0.8]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[4, 'C6', 4], [10, 'D6', 6]],
  [[4, 'C6', 4], [10, 'C6', 6]],
  [[0, 'G5', 6], [6, 'A5', 10]],
  [[0, 'C6', 2], [2, 'E6', 2], [4, 'C6', 4], [8, 'G5', 8]],
  [[0, 'C6', 6], [8, 'G5', 8]],
  [[0, 'C6', 6], [8, 'G5', 8]],
  [[0, 'D5', 6], [8, 'G5', 8]],
  [[0, 'F5', 4], [4, 'F5', 4], [8, 'G5', 8]],
];
const LEAD_B = [
  [[0, 'B5', 6], [8, 'C6', 8]],
  [[0, 'D6', 6], [8, 'A5', 8]],
  [[0, 'C6', 12], [12, 'A5', 4]],
  [[0, 'C6', 6], [6, 'E6', 2], [8, 'C6', 8]],
  [[0, 'B5', 8], [10, 'D6', 4]],
  [[0, 'A5', 8], [10, 'D6', 4]],
  [[2, 'C6', 4], [8, 'A5', 6]],
  [[0, 'C6', 4], [4, 'E6', 4], [8, 'C6', 8]],
];
const GROOVE = { kick: 'X...............', snare: '........x.......', hat: 'x...x...x...x...' };
const SOFT = { hat: 'x.......x.......' };
const BRK = { hat: 'x...x...x...x...' };
const FULL = { kick: 'X...............', snare: '........x.......', hat: 'x...x...x...x...' };

return {
  id: 'blurred-lights',
  title: 'Blurred Lights',
  mood: ['lofi', 'dream'],
  use: 'night city through glass, dream sequence',
  key: 'C major',
  bpm: 74,
  swing: 0.05,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.44, tone: 5102, drive: 1.24, duck: 0.07, reverb: 0.8, reverbTime: 3.62, echoSteps: 3, drumTone: 6519 },
  kit: {
    kick: { from: 95, to: 48, sweep: 0.07, decay: 0.3, level: 1.172 },
    snare: { freq: 2000, q: 0.6, level: 0.469, decay: 0.2, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 6500, level: 0.141, decay: 0.05 },
    clap: { freq: 1500, level: 0.586, decay: 0.14 },
  },
  instruments: {
    arp: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'triangle' }], cutoff: 2300, filterEnv: 1800, filterDecay: 0.1, env: [0.003, 0.6, 0.15, 0.3], level: 0.187, reverb: 0.35, echo: 0.15, gate: 0.95, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 300, env: [0.01, 0.8, 0.8, 0.3], level: 0.175 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.176, vibrato: { rate: 5.32, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.091, tremolo: 0.1, tremoloRate: 0.3, reverb: 0.85, echo: 0.2 },
  },
  chords: {
    'Cm9': ['C2', 'D#4', 'G4', 'A#4', 'D5'],
    'G#maj7': ['G#1', 'C4', 'D#4', 'G4'],
    'D#maj7': ['D#2', 'G3', 'A#3', 'D4'],
    'A#sus2': ['A#1', 'C4', 'F4', 'A#4', 'C5'],
    'Cmaj7s11': ['C2', 'E4', 'G4', 'B4'],
    'Gsus2': ['G1', 'A3', 'D4', 'G4', 'A4'],
    'Am9': ['A1', 'C4', 'E4', 'G4', 'B4'],
    'Fmaj9': ['F2', 'A3', 'C4', 'E4', 'G4'],
  },
  sections: [
    { name: 'swell', bars: 8, prog: ['Cm9', 'G#maj7', 'D#maj7', 'A#sus2', 'Cm9', 'G#maj7', 'D#maj7', 'A#sus2'], parts: { pad: PAD, bass: { notes: BASS_A } } },
    { name: 'shimmer', bars: 8, prog: ['Cmaj7s11', 'Gsus2', 'Am9', 'Fmaj9', 'Cmaj7s11', 'Gsus2', 'Am9', 'Fmaj9'], parts: { pad: PAD, arp: ARP, bass: { notes: BASS_B } }, drums: SOFT },
    { name: 'halo', bars: 8, prog: ['Cm9', 'G#maj7', 'D#maj7', 'A#sus2', 'Cm9', 'G#maj7', 'D#maj7', 'A#sus2'], parts: { pad: PAD, arp: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'afterimage', bars: 4, prog: ['Cm9', 'G#maj7', 'D#maj7', 'A#sus2'], parts: { pad: PAD, lead: { notes: LEAD_B } } },
  ],
};

})();

tracks["brass-knuckle"] = (() => {
// Brass Knuckle — funk in E. Syncopated 16th bass, clav-style stabs, a horn riff.

const BASS = { line: '0..0.c.0..0a.7..', len: 0.8 };
const CLAV = { comp: [[2, 1, 0.7], [3, 1, 0.5], [6, 1, 0.8], [10, 1, 0.6], [11, 1, 0.7], [14, 1, 0.6]] };
const HITS = { comp: [[0, 2, 1], [7, 1, 0.85]] };
const DRUMS = { kick: 'X..x..X...X..x..', snare: '....X..o.o..X...', hat: 'xoxoxoxoxoxoxoxo' };
const FILL = { snare: '....X..o.o..XoXX' };

const RIFF = [
  [[0, 'E5', 1], [2, 'G5', 1], [3, 'A5', 2], [6, 'B5', 1], [8, 'D6', 2], [10, 'B5', 1], [12, 'A5', 2], [14, 'G5', 2]],
  [[0, 'E5', 4], [6, 'D5', 1], [7, 'E5', 3]],
  [[0, 'C#5', 1], [2, 'E5', 1], [3, 'G5', 2], [6, 'A5', 1], [8, 'B5', 2], [10, 'A5', 1], [12, 'G5', 2], [14, 'E5', 2]],
  [[0, 'E5', 2], [3, 'G5', 1], [4, 'E5', 4]],
];
const BRIDGE = [
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'B5', 4], [12, 'A5', 4]],
  [[0, 'C#6', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'D6', 4], [12, 'B5', 4]],
  [[0, 'D#5', 4], [4, 'F#5', 4], [8, 'A5', 4], [12, 'B5', 4]],
];

return {
  id: 'brass-knuckle',
  title: 'Brass Knuckle',
  mood: ['funk', 'groovy'],
  use: 'heist, sports, upgrade shop',
  key: 'E dorian',
  bpm: 104,
  swing: 0.08,
  humanize: 0.004,
  master: { tone: 8000, drive: 1.4, duck: 0.75, reverb: 0.25, reverbTime: 1.2, drumTone: 10000 },
  kit: {
    kick: { from: 110, to: 48, sweep: 0.06, decay: 0.22, level: 0.9 },
    snare: { freq: 2000, q: 0.8, level: 0.5, decay: 0.14, body: 210, bodyLevel: 0.25, late: 0.006 },
    hat: { freq: 8000, level: 0.08, decay: 0.03 },
  },
  instruments: {
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 500, filterEnv: 1600, filterDecay: 0.05, q: 3, env: [0.003, 0.12, 0.6, 0.05], level: 0.28 },
    clav: { type: 'synth', wave: 'pulse25', cutoff: 1800, filterEnv: 2200, filterDecay: 0.04, q: 4, env: [0.002, 0.08, 0.2, 0.04], level: 0.43, pan: 0.35, duck: true },
    hits: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1400, filterEnv: 2500, filterDecay: 0.1, env: [0.01, 0.2, 0.4, 0.1], level: 0.28, reverb: 0.3, pan: -0.3 },
    horns: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }, { wave: 'square', octave: -1, gain: 0.3 }],
      cutoff: 1800, filterEnv: 1600, filterDecay: 0.12, env: [0.02, 0.2, 0.75, 0.08], level: 0.26, reverb: 0.25, gate: 0.85,
    },
  },
  chords: {
    E9: ['E1', 'G#3', 'D4', 'F#4'],
    A9: ['A1', 'C#4', 'G4', 'B4'],
    G6: ['G1', 'B3', 'E4', 'G4'],
    B7: ['B1', 'D#4', 'A4', 'C#5'],
  },
  sections: [
    { name: 'groove', bars: 4, prog: ['E9', 'E9', 'A9', 'E9'], parts: { bass: BASS, clav: CLAV }, drums: DRUMS, fill: FILL },
    { name: 'riff', bars: 8, prog: ['E9', 'E9', 'A9', 'E9'], parts: { bass: BASS, clav: CLAV, horns: { notes: RIFF } }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: ['G6', 'A9', 'G6', 'B7'], parts: { bass: BASS, hits: HITS, horns: { notes: BRIDGE } }, drums: DRUMS, fill: FILL },
    { name: 'riff, again', bars: 8, prog: ['E9', 'E9', 'A9', 'E9'], parts: { bass: BASS, clav: CLAV, hits: HITS, horns: { notes: RIFF } }, drums: DRUMS, fill: FILL },
    { name: 'out', bars: 4, prog: ['E9', 'E9', 'A9', 'E9'], parts: { bass: BASS, clav: CLAV }, drums: DRUMS, fill: { kick: 'X...............', snare: '................', hat: 'X...............' } },
  ],
};

})();

tracks["breakbeat-lullaby"] = (() => {
// Breakbeat Lullaby — a busy chopped drum break under a music-box tune in G minor: the drums do all the talking while a long pad and a sub bass sing the lullaby.

const PAD = { comp: [[0, 16, 0.7]] };
const SUB = [
  [[0, 'G1', 6], [8, 'G1', 4], [12, 'D2', 2]],
  [[0, 'Eb1', 6], [8, 'Eb1', 4], [12, 'Bb1', 2]],
  [[0, 'C2', 6], [8, 'C2', 4], [12, 'G1', 2]],
  [[0, 'D2', 6], [8, 'D2', 4], [12, 'A1', 2]],
];
const BOX = [
  [[0, 'D5', 2], [2, 'G5', 2], [4, 'Bb5', 4], [8, 'A5', 2], [10, 'G5', 2], [12, 'D5', 4]],
  [[0, 'Eb5', 2], [2, 'G5', 2], [4, 'Bb5', 4], [8, 'G5', 8]],
  [[0, 'C5', 2], [2, 'Eb5', 2], [4, 'G5', 4], [8, 'Eb5', 2], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'A4', 2], [2, 'C5', 2], [4, 'D5', 2], [6, 'F#5', 2], [8, 'A5', 8]],
];
const BREAK = { kick: 'X.....X..XX.....', snare: '....X..x.X.....x', hat: 'x.xxx.x.xxx.x.xx' };
const FILL = { kick: 'X.....X..XX.X.X.', snare: '....X..x.X.XXXXX' };
const DUST = { hat: 'x.x...x...x...x.' };
const HEART = { kick: 'X.....x.........' };

return {
  id: 'breakbeat-lullaby',
  title: 'Breakbeat Lullaby',
  mood: ['lofi', 'breakbeat'],
  use: 'sleepy chase scene, night-time arcade, busy-but-gentle level',
  key: 'G minor',
  bpm: 84,
  swing: 0.1,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.5, tone: 5000, drive: 1.6, duck: 0.35, reverb: 0.4, reverbTime: 2, echoSteps: 3, drumTone: 7500 },
  kit: {
    kick: { from: 110, to: 46, sweep: 0.08, decay: 0.28, level: 0.367 },
    snare: { freq: 1900, q: 0.7, level: 0.163, decay: 0.15, body: 190, bodyLevel: 0.18, late: 0.006 },
    hat: { freq: 7500, level: 0.037, decay: 0.03 },
  },
  instruments: {
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 900, env: [1.4, 1, 0.85, 1.8], level: 0.072, reverb: 0.75 },
    sub: { type: 'synth', wave: 'sine', env: [0.004, 0.9, 0.6, 0.3], level: 0.118, glide: { from: 7, time: 0.05 }, dist: 1.4 },
    box: { type: 'epiano', ratio: 4, index: 0.4, indexDecay: 0.3, decay: 1, sustain: 0.05, release: 0.5, level: 0.2, reverb: 0.5, echo: 0.25, duck: true },
  },
  chords: {
    Gm9: ['G1', 'F3', 'A3', 'Bb3', 'D4'],
    Ebmaj7: ['Eb2', 'D4', 'G4', 'Bb4'],
    Cm7: ['C2', 'Bb3', 'Eb4', 'G4'],
    D7: ['D2', 'C4', 'F#4', 'A4'],
  },
  sections: [
    { name: 'dust', bars: 4, prog: ['Gm9', 'Ebmaj7', 'Cm7', 'D7'], parts: { pad: PAD }, drums: DUST },
    { name: 'break', bars: 8, prog: ['Gm9', 'Ebmaj7', 'Cm7', 'D7'], parts: { pad: PAD, sub: { notes: SUB } }, drums: BREAK, fill: FILL },
    { name: 'music box', bars: 8, prog: ['Gm9', 'Ebmaj7', 'Cm7', 'D7'], parts: { pad: PAD, sub: { notes: SUB }, box: { notes: BOX } }, drums: BREAK, fill: FILL },
    { name: 'strip', bars: 4, prog: ['Gm9', 'Ebmaj7', 'Cm7', 'D7'], parts: { box: { notes: BOX, octave: 1 } }, drums: { kick: BREAK.kick, hat: BREAK.hat } },
    { name: 'break, again', bars: 8, prog: ['Gm9', 'Ebmaj7', 'Cm7', 'D7'], parts: { pad: PAD, sub: { notes: SUB }, box: { notes: BOX } }, drums: BREAK, fill: FILL },
    { name: 'sleep', bars: 4, prog: ['Gm9', 'Ebmaj7', 'Cm7', 'D7'], parts: { pad: PAD, box: { notes: BOX } }, drums: HEART },
  ],
};

})();

tracks["bus-stop-sun"] = (() => {
// Bus Stop Sun — lofi in A major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a pluck melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Amaj9', 'Dbm7', 'Dmaj9', 'E9'];
const PROG_B = ['Dmaj9', 'E9', 'Dbm7', 'Gbm9', 'Bm9', 'E9', 'Amaj9', 'E9'];

const THEME = [
  [[0, 'E5', 4], [4, 'D5', 4], [8, 'E5', 8]],
  [[0, 'E5', 2], [2, 'Gb5', 2], [4, 'E5', 4], [8, 'Db5', 4], [12, 'Db5', 4]],
  [[0, 'Db5', 4], [4, 'B4', 2], [6, 'D5', 2], [8, 'Db5', 8]],
  [[0, 'D5', 4], [4, 'Db5', 2], [6, 'B4', 2], [8, 'B4', 8]],
];
const BRIDGE = [
  [[0, 'D5', 6], [6, 'B4', 2], [8, 'A4', 8]],
  [[0, 'Ab4', 4], [4, 'Ab4', 2], [6, 'Ab4', 2], [8, 'Ab4', 8]],
  [[0, 'Ab4', 4], [4, 'B4', 4], [8, 'B4', 8]],
  [[0, 'A4', 2], [2, 'Db5', 2], [4, 'D5', 4], [8, 'E5', 4], [12, 'E5', 4]],
  [[0, 'Gb5', 4], [4, 'A5', 2], [6, 'Ab5', 2], [8, 'A5', 8]],
  [[0, 'B5', 4], [4, 'B5', 4], [8, 'B5', 4], [12, 'B5', 4]],
  [[0, 'A5', 4], [4, 'Ab5', 4], [8, 'A5', 8]],
  [[0, 'Ab5', 4], [4, 'Gb5', 4], [8, 'Ab5', 8]],
];

return {
  id: 'bus-stop-sun',
  title: 'Bus Stop Sun',
  mood: ['lofi', 'sunny'],
  use: 'school morning, town square, easy walk',
  key: 'A major',
  bpm: 86,
  swing: 0.22,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.3, tone: 5600, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.31, vibrato: { rate: 4.8, depth: 0.003, delay: 0.4 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Amaj9: ['A1', 'Db4', 'E4', 'Ab4', 'B4'],
    Dbm7: ['Db2', 'E3', 'Ab3', 'B3'],
    Dmaj9: ['D2', 'Gb3', 'A3', 'Db4', 'E4'],
    E9: ['E2', 'Ab3', 'B3', 'D4', 'Gb4'],
    Gbm9: ['Gb2', 'A3', 'Db4', 'E4', 'Ab4'],
    Bm9: ['B1', 'D3', 'Gb3', 'A3', 'Db4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["candle-waltz"] = (() => {
// Candle Waltz — a lofi waltz in 3/4 with an oom-pah-pah comp and a warm tune, in G minor.

const COMP = { comp: [[3, 3, 0.65], [6, 3, 0.6], [9, 3, 0.55]], strum: 0.015 };
const BASS_A = [
  [[0, 'G1', 3, 1]],
  [[0, 'F2', 3, 1]],
  [[0, 'Eb2', 3, 1]],
  [[0, 'D2', 3, 1]],
  [[0, 'G1', 3, 1]],
  [[0, 'F2', 3, 1]],
  [[0, 'Eb2', 3, 1]],
  [[0, 'D2', 3, 1]],
];
const BASS_B = [
  [[0, 'G1', 3, 1]],
  [[0, 'Bb1', 3, 1]],
  [[0, 'C2', 3, 1]],
  [[0, 'D2', 3, 1]],
  [[0, 'G1', 3, 1]],
  [[0, 'Bb1', 3, 1]],
  [[0, 'C2', 3, 1]],
  [[0, 'D2', 3, 1]],
];
const LEAD_A = [
  [[0, 'F5', 2], [2, 'G5', 2], [4, 'D5', 4], [8, 'F5', 4]],
  [[0, 'A5', 2], [4, 'F5', 4], [8, 'A5', 4]],
  [[0, 'Bb5', 2], [4, 'Eb5', 4], [8, 'D5', 4]],
  [[0, 'C5', 4], [4, 'D5', 2], [6, 'G5', 6]],
  [[0, 'Bb5', 6], [6, 'D6', 3], [9, 'C6', 3]],
  [[0, 'A5', 6], [9, 'C6', 3]],
  [[0, 'D6', 2], [4, 'D6', 4]],
  [[0, 'C6', 4], [4, 'Bb5', 2], [6, 'D6', 6]],
];
const LEAD_B = [
  [[0, 'G5', 4]],
  [[0, 'A5', 4], [4, 'Bb5', 8]],
  [[0, 'C6', 6], [6, 'Bb5', 6]],
  [[0, 'C6', 6], [6, 'D6', 6]],
  [[0, 'Bb5', 12]],
  [[0, 'D6', 12]],
  [[0, 'Eb6', 6], [6, 'F6', 3], [9, 'Eb6', 3]],
  [[0, 'C6', 6], [6, 'D6', 6]],
];
const GROOVE = { kick: 'X...........', hat: 'x...x...x...' };
const SOFT = { hat: 'x...x...x...' };
const BRK = { hat: 'x...x...x...' };
const FULL = { kick: 'X...........', hat: 'x...x...x...' };

return {
  id: 'candle-waltz',
  title: 'Candle Waltz',
  mood: ['lofi', 'waltz'],
  use: 'candlelit hall, tender scene, old mansion',
  key: 'G minor',
  bpm: 97,
  stepsPerBar: 12,
  swing: 0.08,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.44, tone: 5360, drive: 1.26, duck: 0.15, reverb: 0.5, reverbTime: 2.25, drumTone: 6351, echoSteps: 3 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.28, level: 0.8 },
    snare: { freq: 2600, q: 0.6, level: 0.2, decay: 0.1, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 6500, level: 0.12, decay: 0.05 },
    clap: { freq: 1500, level: 0.25, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.08, indexDecay: 0.22, decay: 0.9, sustain: 0.1, release: 0.4, level: 0.178, reverb: 0.4, echo: 0.08, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.45 }], cutoff: 520, env: [0.012, 0.5, 0.6, 0.15], level: 0.252 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.168, vibrato: { rate: 5.31, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
  },
  chords: {
    'Gm9': ['G1', 'Bb3', 'D4', 'F4', 'A4'],
    'F9': ['F2', 'A3', 'C4', 'Eb4', 'G4'],
    'Ebmaj7': ['Eb2', 'G3', 'Bb3', 'D4'],
    'D7b9': ['D2', 'Gb3', 'A3', 'C4', 'Eb4'],
    'Gm7': ['G1', 'Bb3', 'D4', 'F4'],
    'Bbmaj7': ['Bb1', 'D4', 'F4', 'A4'],
    'Cm7': ['C2', 'Eb4', 'G4', 'Bb4'],
  },
  sections: [
    { name: 'music hall', bars: 4, prog: ['Gm9', 'F9', 'Ebmaj7', 'D7b9'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: SOFT },
    { name: 'first turn', bars: 8, prog: ['Gm9', 'F9', 'Ebmaj7', 'D7b9', 'Gm9', 'F9', 'Ebmaj7', 'D7b9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'second turn', bars: 8, prog: ['Gm7', 'Bbmaj7', 'Cm7', 'D7b9', 'Gm7', 'Bbmaj7', 'Cm7', 'D7b9'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: GROOVE },
    { name: 'bow', bars: 4, prog: ['Gm9', 'F9', 'Ebmaj7', 'D7b9'], parts: { keys: COMP } },
  ],
};

})();

tracks["candy-drop"] = (() => {
// Candy Drop — happy hardcore in C major: a fast bright kick, piano stabs, a sugary supersaw lead and a tiny riser.

const HOOK = [
  [[0,  'E5',  2],  [2,  'G5',  2],  [4,  'C6',  4],  [8,  'B5',  2],  [10,  'G5',  2],  [12,  'E5',  4]],
  [[0,  'D5',  2],  [2,  'G5',  2],  [4,  'B5',  4],  [8,  'D6',  4],  [12,  'B5',  4]],
  [[0,  'C5',  2],  [2,  'E5',  2],  [4,  'A5',  4],  [8,  'C6',  4],  [12,  'A5',  4]],
  [[0,  'A5',  2],  [2,  'C6',  2],  [4,  'F5',  4],  [8,  'A5',  4],  [12,  'G5',  4]],
];
const STABS = { comp: [[0, 2, 1], [4, 2, 0.8], [8, 2, 1], [12, 2, 0.8]] };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: '.0.0.0.0.0.0.0.0', len: 0.7 };
const FOUR = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const BUILD = { snare: ['x.......x.......', 'x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxXXXXXXXX'], riser: ['X...............', '................', '................', '................'] };
const DROP = { ...FOUR, crash: ['X...............', '................', '................', '................'] };

const PROG = ['C', 'G', 'Am', 'F'];

return {
  id: 'candy-drop',
  title: 'Candy Drop',
  mood: ['EDM', 'hardcore'],
  use: 'speed run, arcade rush, happy final stage',
  key: 'C major',
  bpm: 170,
  humanize: 0,
  master: { tone: 12000, drive: 1.5, duck: 0.3, reverb: 0.4, reverbTime: 2.2, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 44, sweep: 0.05, decay: 0.3, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    piano: { type: 'epiano', ratio: 1, index: 0.7, decay: 0.5, sustain: 0.1, release: 0.2, level: 0.16, reverb: 0.3, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth', detune: 12 }, { wave: 'square', gain: 0.3 }], cutoff: 5000, env: [0.004, 0.2, 0.8, 0.1], level: 0.2, reverb: 0.35, echo: 0.3, gate: 0.9, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1500, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 500, filterEnv: 900, filterDecay: 0.06, q: 2, env: [0.003, 0.1, 0.7, 0.05], level: 0.16, duck: true },
  },
  chords: {
    C: ['C2',  'G3',  'C4',  'E4'],
    G: ['G1',  'D4',  'G4',  'B4'],
    Am: ['A1',  'E4',  'A4',  'C5'],
    F: ['F1',  'C4',  'F4',  'A4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { piano: STABS, lead: { notes: HOOK } }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'build', bars: 4, prog: PROG, parts: { piano: STABS, pad: PAD }, drums: BUILD },
    { name: 'rush', bars: 8, prog: PROG, parts: { piano: STABS, lead: { notes: HOOK, octave: 1 }, bass: BASS }, drums: DROP },
    { name: 'breathe', bars: 4, prog: PROG, parts: { pad: PAD, lead: { notes: HOOK } } },
    { name: 'build, again', bars: 4, prog: PROG, parts: { piano: STABS, pad: PAD }, drums: BUILD },
    { name: 'rush, again', bars: 8, prog: PROG, parts: { piano: STABS, lead: { notes: HOOK, octave: 1 }, bass: BASS, pad: PAD }, drums: DROP },
  ],
};

})();

tracks["canopy-drums"] = (() => {
// Canopy Drums — jungle adventure in D minor: layered hand drums, a log-drum bass, a bamboo flute call and a choir chant.

const LOG = { line: [[0, 0, 2, 1], [3, 0, 2, 0.8], [6, 7, 2, 0.9], [10, 5, 2, 0.8], [12, 3, 2, 0.9]] };
const CHANT = { comp: [[0, 8, 0.8], [8, 8, 0.7]] };
const HANDS = { tom: ['l.hml.h.l.hml.hh', 'l.hml.h.l.hmlhmh'], kick: 'X.....X...X.....', hat: '..x...x...x...x.' };

const FLUTE = [
  [[0, 'A5', 6], [6, 'G5', 2], [8, 'F5', 2], [10, 'G5', 2], [12, 'A5', 4]],
  [[0, 'D6', 4], [4, 'C6', 4], [8, 'A5', 8]],
  [[0, 'F5', 2], [2, 'G5', 2], [4, 'A5', 4], [8, 'C6', 2], [10, 'A5', 2], [12, 'G5', 4]],
  [[0, 'F5', 4], [4, 'E5', 4], [8, 'D5', 8]],
];
const PROG = ['Dm', 'C', 'Bb', 'Dm'];

return {
  id: 'canopy-drums',
  title: 'Canopy Drums',
  mood: ['jungle', 'adventure'],
  use: 'jungle level, lost temple, expedition map',
  key: 'D minor',
  bpm: 110,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.3, duck: 0.3, reverb: 0.55, reverbTime: 2.2, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 42, sweep: 0.08, decay: 0.35, level: 0.6 },
    tom: { from: 150, to: 90, decay: 0.25, level: 0.36, skin: 0.2 },
    hat: { freq: 6000, level: 0.06, decay: 0.03 },
  },
  instruments: {
    log: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: 1, gain: 0.3 }], cutoff: 900, filterEnv: 1000, filterDecay: 0.04, env: [0.002, 0.25, 0.1, 0.15], level: 0.38 },
    chant: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25, detune: 8 }, { wave: 'triangle', detune: -8 }], cutoff: 1200, env: [0.1, 0.4, 0.8, 0.3], level: 0.08, vibrato: { rate: 5, depth: 0.006, delay: 0.3 }, reverb: 0.6 },
    flute: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.25 }], env: [0.06, 0.3, 0.85, 0.2], level: 0.165, vibrato: { rate: 5.5, depth: 0.01, delay: 0.25 }, reverb: 0.6, echo: 0.3, gate: 0.95 },
  },
  chords: {
    Dm: ['D2', 'D3', 'F3', 'A3'],
    C: ['C2', 'C3', 'E3', 'G3'],
    Bb: ['Bb1', 'D3', 'F3', 'Bb3'],
  },
  sections: [
    { name: 'trail', bars: 4, prog: PROG, parts: { log: LOG }, drums: HANDS },
    { name: 'call', bars: 8, prog: PROG, parts: { log: LOG, flute: { notes: FLUTE } }, drums: HANDS },
    { name: 'chant', bars: 8, prog: PROG, parts: { log: LOG, chant: CHANT, flute: { notes: FLUTE } }, drums: HANDS },
  ],
};

})();

tracks["carnival-gate"] = (() => {
// Carnival Gate — samba batucada in C: surdo, tamborim, shaker, cavaquinho strums and a whistle-bright lead.

const CAVACO = { comp: [[0, 1, 0.9], [3, 1, 0.7], [6, 1, 0.8], [8, 1, 0.7], [10, 1, 0.9], [13, 1, 0.7]], strum: 0.008 };
const BASS = { line: [[0, 0, 3, 1], [6, 7, 2, 0.8], [8, 0, 3, 1], [14, 7, 2, 0.8]] };
const BATERIA = {
  kick: 'x.......X.......',
  tom: 'l.......l.....ll',
  hat: 'xxXxxxXxxxXxxxXx',
  clap: ['X..X..X...X..X..', 'X..X..X...X.X...'],
};
const FILL = { clap: 'X.X.X.X.XXXXXXXX' };

const LEAD = [
  [[0, 'G5', 1], [1, 'A5', 1], [2, 'G5', 2], [4, 'E5', 2], [6, 'C5', 2], [8, 'D5', 2], [10, 'E5', 2], [12, 'G5', 4]],
  [[0, 'F5', 2], [3, 'E5', 2], [6, 'D5', 2], [8, 'A5', 4], [12, 'G5', 4]],
  [[0, 'E5', 1], [1, 'F5', 1], [2, 'E5', 2], [4, 'C5', 2], [6, 'A4', 2], [8, 'D5', 2], [10, 'F5', 2], [12, 'A5', 4]],
  [[0, 'G5', 2], [3, 'F5', 2], [6, 'D5', 2], [8, 'C5', 8]],
];
const PROG = ['C', 'Am', 'Dm', 'G7'];

return {
  id: 'carnival-gate',
  title: 'Carnival Gate',
  mood: ['samba', 'party'],
  use: 'parade, festival map, bonus round',
  key: 'C major',
  bpm: 104,
  humanize: 0.004,
  master: { tone: 9000, drive: 1.3, duck: 0, reverb: 0.4, reverbTime: 1.6, drumTone: 10000 },
  kit: {
    kick: { from: 70, to: 40, sweep: 0.1, decay: 0.45, level: 0.9 },
    tom: { from: 110, to: 70, decay: 0.3, level: 0.4 },
    hat: { freq: 7000, level: 0.07, decay: 0.025 },
    clap: { freq: 2800, level: 0.25, decay: 0.04 },
  },
  instruments: {
    cavaco: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.35 }], cutoff: 2200, filterEnv: 3000, filterDecay: 0.03, env: [0.002, 0.12, 0.1, 0.06], level: 0.3, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.008, 0.25, 0.6, 0.08], level: 0.19 },
    lead: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'triangle', gain: 0.5 }], cutoff: 3200, env: [0.01, 0.2, 0.75, 0.1], level: 0.15, vibrato: { rate: 6, depth: 0.005, delay: 0.2 }, reverb: 0.35, echo: 0.2, gate: 0.9 },
  },
  chords: {
    C: ['C2', 'E3', 'G3', 'C4'],
    Am: ['A1', 'E3', 'A3', 'C4'],
    Dm: ['D2', 'F3', 'A3', 'D4'],
    G7: ['G1', 'F3', 'B3', 'D4'],
  },
  sections: [
    { name: 'drums arrive', bars: 4, prog: PROG, parts: { bass: BASS }, drums: BATERIA, fill: FILL },
    { name: 'parade', bars: 8, prog: PROG, parts: { cavaco: CAVACO, bass: BASS, lead: { notes: LEAD } }, drums: BATERIA, fill: FILL },
    { name: 'parade, higher', bars: 8, prog: PROG, parts: { cavaco: CAVACO, bass: BASS, lead: { notes: LEAD, octave: 1 } }, drums: BATERIA, fill: FILL },
  ],
};

})();

tracks["cassette-90s"] = (() => {
// Cassette Summer — 90s Asian string-band pop: clean chorus guitar arpeggios, a synth-string pad, a bright lead,
// a slap-ish bass and a tight pop beat, in D major.

const ARP = { arp: '0123212301232123', len: 1.2 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 3, 1], [3, 0, 1, 0.6], [6, 7, 2, 0.8], [8, 0, 3, 0.9], [12, 12, 2, 0.7], [14, 7, 2, 0.6]] };
const DRUMS = { kick: 'X.....X.X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.xo' };
const FILL = { tom: '............hmll' };

const LEAD = [
  [[0, 'F#5', 2], [2, 'A5', 2], [4, 'B5', 4], [8, 'A5', 2], [10, 'F#5', 2], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'F#5', 4], [8, 'E5', 2], [10, 'D5', 2], [12, 'B4', 4]],
  [[0, 'G5', 2], [2, 'A5', 2], [4, 'B5', 4], [8, 'D6', 4], [12, 'C#6', 4]],
  [[0, 'A5', 12], [12, 'E5', 4]],
];
const PROG = ['D', 'Bm', 'G', 'A'];

return {
  id: 'cassette-90s',
  title: 'Cassette Summer',
  mood: ['90s pop', 'nostalgic'],
  use: 'school days flashback, summer town, dating sim',
  key: 'D major',
  bpm: 104,
  humanize: 0.004,
  master: { tone: 8500, drive: 1.2, wobble: true, duck: 0, reverb: 0.55, reverbTime: 2, echoSteps: 3, drumTone: 9000 },
  kit: {
    kick: { from: 120, to: 50, sweep: 0.05, decay: 0.22, level: 0.85 },
    snare: { freq: 1800, q: 0.7, level: 0.45, decay: 0.2, body: 200, bodyLevel: 0.25, late: 0 },
    hat: { freq: 7500, level: 0.07, decay: 0.03, open: 0.15 },
    tom: { from: 180, to: 100, decay: 0.3, level: 0.45 },
  },
  instruments: {
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.2, detune: 8 }, { wave: 'triangle', detune: -8 }], cutoff: 2600, filterEnv: 2000, filterDecay: 0.05, env: [0.002, 0.4, 0.15, 0.3], level: 0.14, echo: 0.3, reverb: 0.4, pan: -0.25 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1600, env: [0.5, 1, 0.8, 0.8], level: 0.078, reverb: 0.6 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 650, filterEnv: 1200, filterDecay: 0.04, env: [0.003, 0.15, 0.5, 0.05], level: 0.17 },
    lead: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.4, detune: 6 }], cutoff: 3000, env: [0.01, 0.3, 0.8, 0.15], level: 0.23, vibrato: { rate: 5.5, depth: 0.006, delay: 0.3 }, echo: 0.3, reverb: 0.4, gate: 0.92, pan: 0.15 },
  },
  chords: {
    D: ['D2', 'D4', 'F#4', 'A4'],
    Bm: ['B1', 'D4', 'F#4', 'B4'],
    G: ['G1', 'D4', 'G4', 'B4'],
    A: ['A1', 'C#4', 'E4', 'A4'],
  },
  sections: [
    { name: 'rewind', bars: 4, prog: PROG, parts: { guitar: ARP, pad: PAD } },
    { name: 'verse', bars: 8, prog: PROG, parts: { guitar: ARP, bass: BASS, lead: { notes: LEAD } }, drums: DRUMS, fill: FILL },
    { name: 'chorus', bars: 8, prog: PROG, parts: { guitar: ARP, pad: PAD, bass: BASS, lead: { notes: LEAD, octave: 1 } }, drums: DRUMS, fill: FILL },
  ],
};

})();

tracks["cassette-summer"] = (() => {
// Cassette Summer — lofi in G major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a rhodes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Gmaj9', 'Em9', 'Cmaj9', 'D9'];
const PROG_B = ['Cmaj9', 'D9', 'Bm7', 'Em9', 'Am9', 'D9', 'Gmaj9', 'D9'];

const THEME = [
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'C5', 4], [8, 'B4', 4], [12, 'B4', 4]],
  [[0, 'B4', 4], [4, 'C5', 2], [6, 'A4', 2], [8, 'B4', 8]],
  [[0, 'C5', 4], [4, 'A4', 4], [8, 'G4', 4], [12, 'G4', 4]],
  [[0, 'A4', 4], [4, 'G4', 4], [8, 'B4', 4], [12, 'D5', 4]],
];
const BRIDGE = [
  [[0, 'G5', 4], [4, 'B5', 4], [8, 'B5', 8]],
  [[0, 'C6', 2], [2, 'C6', 2], [4, 'C6', 4], [8, 'C6', 4], [12, 'C6', 4]],
  [[0, 'B5', 4], [4, 'C6', 4], [8, 'B5', 4], [12, 'B5', 4]],
  [[0, 'B5', 2], [2, 'C6', 2], [4, 'C6', 4], [8, 'C6', 4], [12, 'B5', 4]],
  [[0, 'C6', 6], [6, 'B5', 2], [8, 'C6', 8]],
  [[0, 'C6', 2], [2, 'C6', 2], [4, 'B5', 4], [8, 'G5', 4], [12, 'Gb5', 4]],
  [[0, 'Gb5', 4], [4, 'G5', 2], [6, 'Gb5', 2], [8, 'Gb5', 8]],
  [[0, 'Gb5', 6], [6, 'G5', 2], [8, 'Gb5', 8]],
];

return {
  id: 'cassette-summer',
  title: 'Cassette Summer',
  mood: ['lofi', 'nostalgic'],
  use: 'road trip, photo album, summer memory',
  key: 'G major',
  bpm: 82,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.5, tone: 4700, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.22, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Gmaj9: ['G1', 'B3', 'D4', 'Gb4', 'A4'],
    Em9: ['E2', 'G3', 'B3', 'D4', 'Gb4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    D9: ['D2', 'Gb3', 'A3', 'C4', 'E4'],
    Bm7: ['B1', 'D3', 'Gb3', 'A3'],
    Am9: ['A1', 'C4', 'E4', 'G4', 'B4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["cat-on-keys"] = (() => {
// Cat on the Keyboard — lofi in A major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a pluck melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Amaj9', 'F#m9', 'Dmaj9', 'E9'];
const PROG_B = ['Dmaj9', 'E9', 'C#m7', 'F#m9', 'Dmaj9', 'E9', 'Amaj9', 'E9'];

const THEME = [
  [[0, 'E5', 1], [2, 'A5', 1], [4, 'C#6', 2], [6, 'B5', 1], [8, 'A5', 2], [12, 'E5', 2]],
  [[0, 'F#5', 1], [2, 'A5', 1], [4, 'C#6', 2], [8, 'B5', 2], [12, 'A5', 2]],
  [[0, 'F#5', 1], [2, 'A5', 1], [4, 'D6', 2], [6, 'C#6', 1], [8, 'A5', 2], [12, 'F#5', 2]],
  [[0, 'G#5', 2], [4, 'B5', 2], [8, 'A5', 4], [12, 'E5', 2]],
];
const BRIDGE = [
  [[0, 'F#5', 2], [2, 'A5', 2], [4, 'D6', 4], [8, 'C#6', 4], [12, 'A5', 4]],
  [[0, 'B5', 2], [2, 'G#5', 2], [4, 'E5', 4], [8, 'F#5', 8]],
  [[0, 'E5', 2], [2, 'G#5', 2], [4, 'B5', 4], [8, 'A5', 4], [12, 'G#5', 4]],
  [[0, 'A5', 2], [2, 'C#6', 2], [4, 'E6', 4], [8, 'C#6', 8]],
  [[0, 'D6', 2], [2, 'C#6', 2], [4, 'A5', 4], [8, 'F#5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'C#6', 4], [4, 'A5', 4], [8, 'E5', 4], [12, 'A5', 4]],
  [[0, 'G#5', 8], [8, 'B5', 8]],
];

return {
  id: 'cat-on-keys',
  title: 'Cat on the Keyboard',
  mood: ['lofi', 'playful'],
  use: 'cozy home, pet scene, light puzzle',
  key: 'A major',
  bpm: 86,
  swing: 0.22,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.3, tone: 5600, drive: 1.4, duck: 0.4, reverb: 0.4, reverbTime: 1.8, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'square', gain: 0.2 }], cutoff: 2600, filterEnv: 1800, filterDecay: 0.06, env: [0.002, 0.15, 0.1, 0.1], level: 0.55, reverb: 0.35, echo: 0.15, gate: 0.8, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Amaj9: ['A1', 'G#3', 'B3', 'C#4', 'E4'],
    'F#m9': ['F#1', 'A3', 'C#4', 'E4', 'G#4'],
    Dmaj9: ['D2', 'F#3', 'A3', 'C#4', 'E4'],
    E9: ['E2', 'G#3', 'B3', 'D4', 'F#4'],
    'C#m7': ['C#2', 'E3', 'G#3', 'B3', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["cathedral-of-ash"] = (() => {
// Cathedral of Ash — final boss in C minor: pipe organ, choir, pounding timpani, a relentless string ostinato, brass.

const ORGAN = { comp: [[0, 8, 1], [8, 8, 0.9]] };
const OSTINATO = { arp: '0101020201010202', len: 0.8 };
const CHOIR = { comp: [[0, 16, 0.8]] };
const PEDAL = { line: [[0, 0, 8, 1], [8, 0, 8, 0.9]] };
const TIMPANI = { tom: ['l...l...l..ll...', 'l...l...l.l.l.ll'], kick: 'X.......X.......', crash: ['X...............', '................', '................', '................'] };

const BRASS = [
  [[0, 'G5', 6], [6, 'Ab5', 2], [8, 'G5', 4], [12, 'Eb5', 4]],
  [[0, 'F5', 6], [6, 'G5', 2], [8, 'Ab5', 8]],
  [[0, 'G5', 4], [4, 'C6', 4], [8, 'B5', 4], [12, 'D6', 4]],
  [[0, 'C6', 16]],
];
const PROG = ['Cm', 'Ab', 'Fm', 'G'];

return {
  id: 'cathedral-of-ash',
  title: 'Cathedral of Ash',
  mood: ['final boss', 'gothic'],
  use: 'final boss, dark cathedral, last stand',
  key: 'C minor',
  bpm: 138,
  humanize: 0.003,
  master: { tone: 8000, drive: 1.4, duck: 0.7, reverb: 0.9, reverbTime: 4, drumTone: 8000 },
  kit: {
    kick: { from: 80, to: 38, sweep: 0.12, decay: 0.6, level: 0.45 },
    tom: { from: 110, to: 65, decay: 0.5, level: 0.33, skin: 0.15 },
    crash: { freq: 3500, level: 0.22, decay: 2.5 },
  },
  instruments: {
    organ: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.6 }, { wave: 'square', octave: 1, gain: 0.12 }, { wave: 'sine', octave: 2, gain: 0.3 }], env: [0.08, 0.5, 0.9, 0.5], level: 0.037, reverb: 0.8, duck: true },
    strings: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }], cutoff: 1800, filterEnv: 1200, filterDecay: 0.06, env: [0.01, 0.12, 0.5, 0.06], level: 0.12, reverb: 0.4, pan: 0.2, duck: true },
    choir: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25, detune: 8 }, { wave: 'sine', octave: 1, gain: 0.3 }], cutoff: 1300, env: [0.5, 1, 0.85, 1.2], level: 0.07, vibrato: { rate: 4.5, depth: 0.004, delay: 0.5 }, reverb: 0.9, duck: true },
    pedal: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1.2 }], cutoff: 350, env: [0.05, 0.5, 0.85, 0.4], level: 0.085 },
    brass: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'sawtooth', octave: -1, gain: 0.5 }], cutoff: 1500, filterEnv: 1400, filterDecay: 0.25, q: 1.2, env: [0.05, 0.3, 0.85, 0.3], level: 0.18, vibrato: { rate: 5, depth: 0.004, delay: 0.4 }, reverb: 0.6, gate: 0.95 },
  },
  chords: {
    Cm: ['C2', 'C4', 'Eb4', 'G4', 'C5'],
    Ab: ['Ab1', 'C4', 'Eb4', 'Ab4', 'C5'],
    Fm: ['F1', 'C4', 'F4', 'Ab4', 'C5'],
    G: ['G1', 'B3', 'D4', 'G4', 'B4'],
  },
  sections: [
    { name: 'the doors open', bars: 4, prog: PROG, parts: { organ: ORGAN, pedal: PEDAL }, drums: { tom: 'l...............' } },
    { name: 'judgement', bars: 8, prog: PROG, parts: { organ: ORGAN, strings: OSTINATO, pedal: PEDAL, brass: { notes: BRASS } }, drums: TIMPANI },
    { name: 'choir rises', bars: 8, prog: PROG, parts: { strings: OSTINATO, choir: CHOIR, pedal: PEDAL, brass: { notes: BRASS, octave: 1 } }, drums: TIMPANI },
  ],
};

})();

tracks["cellar-door"] = (() => {
// The Cellar Door — horror drone. Clustered low chords, an out-of-tune bell, a heartbeat, a rising hiss.

const DRONE = { comp: [[0, 16, 0.8]] };
const SUB = { line: [[0, 0, 16, 1]] };
const BELL = [
  [[0, 'F#5', 16]],
  [[8, 'C6', 8]],
  [[0, 'G5', 4], [4, 'Db6', 12]],
  [[12, 'B4', 4]],
];
const HEART = { kick: 'X..x............' };

return {
  id: 'cellar-door',
  title: 'The Cellar Door',
  mood: ['horror', 'dread'],
  use: 'haunted level, dark corridor, jump-scare setup',
  key: 'none (clusters on C)',
  bpm: 60,
  humanize: 0.02,
  master: { tone: 4500, drive: 1.2, wobble: true, crackle: 0.15, duck: 0, reverb: 1, reverbTime: 6, echoSteps: 5, echoFeedback: 0.5, drumTone: 3000 },
  kit: {
    kick: { from: 70, to: 35, sweep: 0.1, decay: 0.4, level: 0.9 },
    riser: { len: 8, level: 0.08, from: 150, to: 4000 },
  },
  instruments: {
    drone: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -25 }, { wave: 'sawtooth', detune: 22 }, { wave: 'square', octave: -1, gain: 0.4 }], cutoff: 380, q: 3, env: [4, 2, 0.9, 5], level: 0.07, reverb: 0.6 },
    sub: { type: 'synth', wave: 'sine', env: [3, 1, 0.9, 4], level: 0.17 },
    bell: { type: 'epiano', ratio: 1.414, index: 1.6, decay: 2, sustain: 0.2, release: 2.5, level: 0.26, reverb: 0.9, echo: 0.5 },
  },
  chords: {
    X1: ['C1', 'C3', 'Db3', 'G3'],
    X2: ['Ab0', 'G2', 'Ab2', 'D3'],
  },
  sections: [
    { name: 'below', bars: 8, prog: ['X1', 'X1', 'X2', 'X2'], parts: { drone: DRONE, sub: SUB } },
    { name: 'something breathes', bars: 8, prog: ['X1', 'X1', 'X2', 'X2'], parts: { drone: DRONE, sub: SUB, bell: { notes: BELL } }, drums: HEART },
    { name: 'it is closer', bars: 8, prog: ['X1', 'X2', 'X1', 'X2'], parts: { drone: DRONE, sub: SUB, bell: { notes: BELL, octave: -1 } }, drums: { kick: 'X..x....X..x....', riser: ['X...............', ...Array(7).fill('................')] } },
  ],
};

})();

tracks["chrome-rave"] = (() => {
// Chrome Rave — electro house in F minor: a gritty distorted bass riff, a squealing saw lead and a snare-roll build.

const HOOK = [
  [[0,  'C5',  2],  [3,  'F5',  2],  [6,  'Ab5',  2],  [8,  'C6',  2],  [10,  'Ab5',  2],  [12,  'F5',  4]],
  [[0,  'Db5',  2],  [3,  'F5',  2],  [6,  'Ab5',  2],  [8,  'Db6',  2],  [10,  'C6',  2],  [12,  'Ab5',  4]],
  [[0,  'Eb5',  2],  [3,  'Ab5',  2],  [6,  'C6',  2],  [8,  'Eb6',  2],  [10,  'C6',  2],  [12,  'Ab5',  4]],
  [[0,  'Eb5',  2],  [3,  'G5',  2],  [6,  'Bb5',  2],  [8,  'G5',  2],  [10,  'Eb5',  2],  [12,  'Bb4',  4]],
];
const STABS = { comp: [[0, 2, 1], [3, 2, 0.9], [6, 2, 1], [10, 2, 0.9], [12, 3, 1]] };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: '0..0..0.0..0.0..', len: 0.7 };
const FOUR = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: '..O...O...O...O.' };
const BUILD = { snare: ['x.......x.......', 'x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxXXXXXXXX'], riser: ['X...............', '................', '................', '................'] };
const DROP = { ...FOUR, snare: '...............x', crash: ['X...............', '................', '................', '................'] };

const PROG = ['Fm', 'Db', 'Ab', 'Eb'];

return {
  id: 'chrome-rave',
  title: 'Chrome Rave',
  mood: ['EDM', 'electro house'],
  use: 'chase scene, neon garage, rival race',
  key: 'F minor',
  bpm: 128,
  humanize: 0,
  master: { tone: 12000, drive: 1.5, duck: 0.3, reverb: 0.4, reverbTime: 2.2, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 44, sweep: 0.05, decay: 0.3, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'sawtooth', detune: 9 }, { wave: 'square', gain: 0.4 }], cutoff: 3000, env: [0.004, 0.2, 0.7, 0.08], level: 0.08, dist: 2, cab: 4200, echo: 0.25, reverb: 0.3, gate: 0.9, duck: true },
    stab: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -18 }, { wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }, { wave: 'sawtooth', detune: 18 }, { wave: 'sawtooth', octave: -1, gain: 0.5 }], cutoff: 4500, env: [0.005, 0.2, 0.8, 0.1], level: 0.056, reverb: 0.4, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1500, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 420, filterEnv: 1600, filterDecay: 0.07, q: 4, env: [0.003, 0.1, 0.7, 0.05], level: 0.09, dist: 2.5, cab: 3500, duck: true },
  },
  chords: {
    Fm: ['F1',  'C3',  'F3',  'Ab3',  'C4'],
    Db: ['Db2',  'Ab3',  'Db4',  'F4'],
    Ab: ['Ab1',  'Eb4',  'Ab4',  'C5'],
    Eb: ['Eb2',  'Bb3',  'Eb4',  'G4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { lead: { notes: HOOK }, bass: BASS }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'build', bars: 4, prog: PROG, parts: { lead: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop', bars: 8, prog: PROG, parts: { stab: STABS, lead: { notes: HOOK, octave: 1 }, bass: BASS }, drums: DROP },
    { name: 'breathe', bars: 4, prog: PROG, parts: { pad: PAD, lead: { notes: HOOK } } },
    { name: 'build, again', bars: 4, prog: PROG, parts: { lead: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop, again', bars: 8, prog: PROG, parts: { stab: STABS, lead: { notes: HOOK, octave: 1 }, bass: BASS }, drums: DROP },
  ],
};

})();

tracks["chrome-sunset"] = (() => {
// Chrome Sunset — synthwave-leaning lofi: gated arpeggios, a pulsing bass and a retro lead, in F# major.

const COMP = { comp: [[0, 16, 0.8]], strum: 0 };
const ARP = { arp: '0120123012012301', len: 1.1 };
const BASS_A = [
  [[0, 'F#2', 2, 1], [2, 'F#2', 2, 0.7], [4, 'F#2', 2, 0.9], [6, 'F#2', 2, 0.7], [8, 'F#2', 2, 1], [10, 'F#2', 2, 0.7], [12, 'F#2', 2, 0.9], [14, 'F#2', 2, 0.7]],
  [[0, 'D2', 2, 1], [2, 'D2', 2, 0.7], [4, 'D2', 2, 0.9], [6, 'D2', 2, 0.7], [8, 'D2', 2, 1], [10, 'D2', 2, 0.7], [12, 'D2', 2, 0.9], [14, 'D2', 2, 0.7]],
  [[0, 'E2', 2, 1], [2, 'E2', 2, 0.7], [4, 'E2', 2, 0.9], [6, 'E2', 2, 0.7], [8, 'E2', 2, 1], [10, 'E2', 2, 0.7], [12, 'E2', 2, 0.9], [14, 'E2', 2, 0.7]],
  [[0, 'C#2', 2, 1], [2, 'C#2', 2, 0.7], [4, 'C#2', 2, 0.9], [6, 'C#2', 2, 0.7], [8, 'C#2', 2, 1], [10, 'C#2', 2, 0.7], [12, 'C#2', 2, 0.9], [14, 'C#2', 2, 0.7]],
  [[0, 'F#2', 2, 1], [2, 'F#2', 2, 0.7], [4, 'F#2', 2, 0.9], [6, 'F#2', 2, 0.7], [8, 'F#2', 2, 1], [10, 'F#2', 2, 0.7], [12, 'F#2', 2, 0.9], [14, 'F#2', 2, 0.7]],
  [[0, 'D2', 2, 1], [2, 'D2', 2, 0.7], [4, 'D2', 2, 0.9], [6, 'D2', 2, 0.7], [8, 'D2', 2, 1], [10, 'D2', 2, 0.7], [12, 'D2', 2, 0.9], [14, 'D2', 2, 0.7]],
  [[0, 'E2', 2, 1], [2, 'E2', 2, 0.7], [4, 'E2', 2, 0.9], [6, 'E2', 2, 0.7], [8, 'E2', 2, 1], [10, 'E2', 2, 0.7], [12, 'E2', 2, 0.9], [14, 'E2', 2, 0.7]],
  [[0, 'C#2', 2, 1], [2, 'C#2', 2, 0.7], [4, 'C#2', 2, 0.9], [6, 'C#2', 2, 0.7], [8, 'C#2', 2, 1], [10, 'C#2', 2, 0.7], [12, 'C#2', 2, 0.9], [14, 'C#2', 2, 0.7]],
];
const BASS_B = [
  [[0, 'F#2', 2, 1], [2, 'F#2', 2, 0.7], [4, 'F#2', 2, 0.9], [6, 'F#2', 2, 0.7], [8, 'F#2', 2, 1], [10, 'F#2', 2, 0.7], [12, 'F#2', 2, 0.9], [14, 'F#2', 2, 0.7]],
  [[0, 'C#2', 2, 1], [2, 'C#2', 2, 0.7], [4, 'C#2', 2, 0.9], [6, 'C#2', 2, 0.7], [8, 'C#2', 2, 1], [10, 'C#2', 2, 0.7], [12, 'C#2', 2, 0.9], [14, 'C#2', 2, 0.7]],
  [[0, 'D#2', 2, 1], [2, 'D#2', 2, 0.7], [4, 'D#2', 2, 0.9], [6, 'D#2', 2, 0.7], [8, 'D#2', 2, 1], [10, 'D#2', 2, 0.7], [12, 'D#2', 2, 0.9], [14, 'D#2', 2, 0.7]],
  [[0, 'A#1', 2, 1], [2, 'A#1', 2, 0.7], [4, 'A#1', 2, 0.9], [6, 'A#1', 2, 0.7], [8, 'A#1', 2, 1], [10, 'A#1', 2, 0.7], [12, 'A#1', 2, 0.9], [14, 'A#1', 2, 0.7]],
  [[0, 'F#2', 2, 1], [2, 'F#2', 2, 0.7], [4, 'F#2', 2, 0.9], [6, 'F#2', 2, 0.7], [8, 'F#2', 2, 1], [10, 'F#2', 2, 0.7], [12, 'F#2', 2, 0.9], [14, 'F#2', 2, 0.7]],
  [[0, 'C#2', 2, 1], [2, 'C#2', 2, 0.7], [4, 'C#2', 2, 0.9], [6, 'C#2', 2, 0.7], [8, 'C#2', 2, 1], [10, 'C#2', 2, 0.7], [12, 'C#2', 2, 0.9], [14, 'C#2', 2, 0.7]],
  [[0, 'D#2', 2, 1], [2, 'D#2', 2, 0.7], [4, 'D#2', 2, 0.9], [6, 'D#2', 2, 0.7], [8, 'D#2', 2, 1], [10, 'D#2', 2, 0.7], [12, 'D#2', 2, 0.9], [14, 'D#2', 2, 0.7]],
  [[0, 'A#1', 2, 1], [2, 'A#1', 2, 0.7], [4, 'A#1', 2, 0.9], [6, 'A#1', 2, 0.7], [8, 'A#1', 2, 1], [10, 'A#1', 2, 0.7], [12, 'A#1', 2, 0.9], [14, 'A#1', 2, 0.7]],
];
const LEAD_A = [
  [[2, 'C#6', 2], [7, 'B5', 3], [10, 'C#6', 2], [12, 'C#6', 4]],
  [[2, 'F#5', 2], [4, 'G#5', 3], [7, 'A#5', 3], [10, 'B5', 2], [12, 'F#5', 4]],
  [[0, 'G#5', 4], [8, 'C#5', 2], [10, 'D#5', 2], [12, 'G#5', 4]],
  [[0, 'C#6', 4], [4, 'G#5', 4], [8, 'C#6', 8]],
  [[0, 'C#6', 2], [4, 'F#5', 4], [8, 'C#6', 4], [12, 'C#6', 4]],
  [[0, 'F#5', 2], [4, 'F#5', 4], [8, 'F#5', 4], [12, 'F#5', 4]],
  [[0, 'G#5', 4], [6, 'C#6', 2], [8, 'B5', 8]],
  [[0, 'G#5', 6], [6, 'A#5', 2], [8, 'F#5', 8]],
];
const LEAD_B = [
  [[0, 'C#5', 2], [3, 'F5', 2], [6, 'G#5', 4], [10, 'B5', 2], [14, 'G#5', 2]],
  [[0, 'F5', 2], [6, 'B5', 4], [10, 'C#6', 2], [14, 'B5', 2]],
  [[0, 'F#5', 4], [4, 'F5', 2], [6, 'C#5', 2], [8, 'A#4', 8]],
  [[0, 'C#5', 4], [4, 'F5', 4], [8, 'F#5', 8]],
  [[0, 'C#5', 2], [2, 'D#5', 2], [4, 'C#5', 2], [6, 'D#5', 2], [8, 'C#5', 4], [12, 'F#5', 4]],
  [[0, 'F5', 2], [2, 'F5', 2], [4, 'D#5', 2], [6, 'F#5', 2], [8, 'F5', 4], [12, 'G#5', 4]],
  [[0, 'F#5', 2], [2, 'A#5', 2], [4, 'G#5', 2], [6, 'F#5', 2], [8, 'A#5', 4], [12, 'F#5', 4]],
  [[0, 'A#5', 6], [6, 'G#5', 2], [8, 'F#5', 8]],
];
const GROOVE = { kick: 'X...X...X...X...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' };
const FILL = { snare: '....x.....x.xxxx' };
const SOFT = { hat: 'x.x.x.x.x.x.x.xx' };
const BRK = { hat: 'x.x.x.x.x.x.x.xx' };
const FULL = { kick: 'X...X...X...X...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' };

return {
  id: 'chrome-sunset',
  title: 'Chrome Sunset',
  mood: ['lofi', 'synthwave'],
  use: 'retro highway, 80s drive, neon hub',
  key: 'F# major',
  bpm: 90,
  swing: 0.03,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.14, tone: 5601, drive: 1.46, duck: 0.41, reverb: 0.52, reverbTime: 2.51, drumTone: 8050, echoSteps: 3 },
  kit: {
    kick: { from: 120, to: 46, sweep: 0.07, decay: 0.28, level: 0.402 },
    snare: { freq: 2000, q: 0.6, level: 0.188, decay: 0.16, body: 200, bodyLevel: 0.14, late: 0.008 },
    hat: { freq: 7500, level: 0.048, decay: 0.035 },
    clap: { freq: 1500, level: 0.134, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth' }, { wave: 'sawtooth', detune: 12 }], cutoff: 1100, env: [1.3, 0.8, 0.85, 1.6], level: 0.08, vibrato: { rate: 5, depth: 0.003, delay: 0.8 }, reverb: 0.7 },
    arp: { type: 'epiano', ratio: 5, index: 0.5, indexDecay: 0.3, decay: 1.2, sustain: 0.05, release: 0.8, level: 0.091, reverb: 0.6, echo: 0.3, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'sine' }], cutoff: 600, filterEnv: 500, filterDecay: 0.08, env: [0.005, 0.2, 0.55, 0.06], level: 0.116, dist: 1.2 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.3 }], cutoff: 1800, env: [0.04, 0.15, 0.8, 0.12], level: 0.2, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, breath: { level: 0.04, freq: 3, q: 2 }, reverb: 0.4, echo: 0.35, gate: 0.9 },
  },
  chords: {
    'F#m': ['F#2', 'A3', 'C#4', 'F#4', 'A4'],
    'D': ['D2', 'F#3', 'A3', 'D4', 'F#4'],
    'E': ['E2', 'G#3', 'B3', 'E4', 'G#4'],
    'C#': ['C#2', 'F4', 'G#4', 'C#5'],
    'F#': ['F#2', 'A#3', 'C#4', 'F#4', 'A#4'],
    'D#m': ['D#2', 'F#3', 'A#3', 'D#4', 'F#4'],
    'A#m': ['A#1', 'C#4', 'F4', 'A#4', 'C#5'],
  },
  sections: [
    { name: 'highway', bars: 4, prog: ['F#m', 'D', 'E', 'C#'], parts: { keys: COMP, arp: ARP } },
    { name: 'drive', bars: 8, prog: ['F#m', 'D', 'E', 'C#', 'F#m', 'D', 'E', 'C#'], parts: { keys: COMP, arp: ARP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'theme', bars: 8, prog: ['F#', 'C#', 'D#m', 'A#m', 'F#', 'C#', 'D#m', 'A#m'], parts: { keys: COMP, arp: ARP, bass: { notes: BASS_B }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'theme, again', bars: 8, prog: ['F#m', 'D', 'E', 'C#', 'F#m', 'D', 'E', 'C#'], parts: { keys: COMP, arp: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_B } }, drums: GROOVE, fill: FILL },
    { name: 'exit ramp', bars: 4, prog: ['F#m', 'D', 'E', 'C#'], parts: { keys: COMP, arp: ARP } },
  ],
};

})();

tracks["clockmakers-cat"] = (() => {
// The Clockmaker's Cat — a sly little waltz in A minor for pizzicato strings, clarinet and glockenspiel, with a warm trio in F for a bowed section.

// a bar is 'note/length ...': '.' rests, '!' is louder, '-' softer, '/4+8' rings on 8 steps into the next bar
const line = (steps, vel, ...bars) => bars.map(b => {
  let at = 0;
  const out = [];
  for (const x of b.split(' ')) {
    const [, note, len, over, mark] = /^([^/]+)\/(\d+)(?:\+(\d+))?([!-]?)$/.exec(x);
    if (note !== '.') out.push([at, note, +len + +(over || 0), vel + (mark === '!' ? 0.15 : mark === '-' ? -0.18 : 0)]);
    at += +len;
  }
  if (at !== steps) throw new Error('Bar is ' + at + ' steps, not ' + steps + ': ' + b);
  return out;
});

const CAT = line(12, 0.75,
  'A4/2 B4/2- C5/4 E5/4', 'A5/8! E5/4-', 'G#5/4! F5/4 D5/4-', 'B4/8 E4/4-',
  'G#4/2 A4/2- B4/4 D5/4', 'F5/8! D5/4-', 'E5/4 C5/4 A4/4-', 'E5/8 ./4',
  'A5/4! G5/4 E5/4-', 'C#5/4 E5/4 G5/4', 'F5/8! E5/2- F5/2', 'D5/8 ./4',
  'C5/4 B4/2- C5/2 E5/4!', 'D5/4 G#4/4 B4/4', 'A4/8 ./4', './4 E5/2 ./2 E5/2- ./2');
const SHELF = line(12, 0.7,
  'G5/4! E5/4 C5/4-', 'E5/8 D5/2- E5/2', 'F5/4 D5/4 B4/4-', 'D5/8 ./4', 'B4/2 C5/2- D5/4 F5/4', 'A5/4! G5/4 F5/4-', 'E5/4 G5/4 C6/4!', 'G5/8 ./4',
  'A5/4! F5/4 C5/4-', 'F5/2 G5/2- A5/4 C6/4!', 'G5/4 E5/4 C5/4-', 'C#5/4 E5/4 A5/4!', 'F5/4 D5/4 A4/4-', 'B4/4 D5/4 F5/4', 'E5/4 D5/4 C5/4-', 'B4/4 G#4/4 E4/4-');
const TRIO = line(12, 0.7,
  'A4/8 C5/4', 'F5/8! E5/4-', 'D5/8 C5/4-', 'Bb4/12', 'Bb4/8 D5/4', 'G5/8! E5/4-', 'F5/12', 'C5/8 ./4',
  'D5/8 F5/4', 'A5/8! F5/4-', 'G5/8 D5/4-', 'Bb4/12', 'Db5/8 F5/4', 'Bb5/8! Ab5/4-', 'A5/8 F5/4-', 'E5/8 ./4');
// tick-tock behind the tune: the clocks on the wall never agree with the waltz, they count in twos
const TICK = [[[0, 'A6', 1, 0.5], [8, 'E6', 1, 0.35]], [[4, 'A6', 1, 0.5]]];
const OOM = { comp: [[4, 2, 0.5], [8, 2, 0.42]] };
const LOW = { line: [[0, 0, 4, 0.85]] };
const A = ['Am', 'Am', 'E7', 'E7', 'E7', 'E7', 'Am', 'Am', 'A7', 'A7', 'Dm', 'Dm', 'Am', 'E7', 'Am', 'E7'];
const B = ['C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'F', 'F', 'C', 'A7', 'Dm', 'G7', 'C', 'E7'];
const T = ['F', 'F', 'C7', 'C7', 'Gm', 'C7', 'F', 'F', 'Dm', 'Dm', 'Gm', 'Gm', 'Bbm', 'Bbm', 'F', 'E7'];
const PAWS = { rim: ['....o...o...', '....o...o.o.'], kick: 'o...........' };

return {
  id: 'clockmakers-cat',
  title: "The Clockmaker's Cat",
  mood: ['waltz', 'playful'],
  use: 'curiosity shop, tinkering screen, stealing a biscuit, puzzle hint',
  key: 'A minor',
  bpm: 152,
  stepsPerBar: 12,
  humanize: 0.005,
  feel: { loose: 0.004 },
  master: { tone: 9500, drive: 1, duck: 1, reverb: 1, reverbTime: 1.5, reverbDamp: 0.5, drumTone: 6500, level: 1.3 },
  kit: { dusty: true, kick: { level: 0.18 }, rim: { level: 0.16, room: 0.4 } },
  instruments: {
    pizz: { type: 'pluck', level: 0.42, damp: 0.4, bright: 0.45, pick: 0.3, ring: 0.9, cutoff: 4500, release: 0.05, loose: 0.006, pan: -0.25, spread: 0.3, reverb: 0.45, body: [[280, 5, 1], [480, 6, 0.8], [1150, 6, 0.3]] },
    low: { type: 'pluck', level: 0.48, damp: 0.42, bright: 0.3, pick: 0.3, ring: 1.5, cutoff: 1800, release: 0.07, loose: 0.004, pan: 0.15, reverb: 0.4, body: [[100, 4, 1], [230, 5, 0.7]] },
    clarinet: { type: 'wind', odd: 0.92, roll: 0.26, air: 0.06, vib: 5, attack: 0.03, level: 0.38, cutoff: 5200, release: 0.05, loose: 0.007, pan: 0.18, reverb: 0.4, gate: 0.86 },
    glock: { type: 'mallet', modes: [[1, 1, 2.4], [2.76, 0.35, 1], [5.4, 0.12, 0.3]], stick: 0.1, level: 0.26, cutoff: 11000, release: 0.4, loose: 0.005, pan: -0.1, reverb: 0.5 },
    strings: { type: 'bow', players: 4, dark: 0.07, vib: 13, attack: 0.12, air: 0.03, level: 0.27, cutoff: 5000, release: 0.14, loose: 0.01, reverb: 0.55 },
    tick: { type: 'mallet', modes: [[1, 1, 0.08], [2.4, 0.5, 0.04]], stick: 0.6, level: 0.25, cutoff: 9000, release: 0.02, pan: 0.5, reverb: 0.3 },
  },
  chords: {
    Am: ['A2', 'C4', 'E4', 'A4'], E7: ['E2', 'B3', 'D4', 'G#4'], A7: ['A2', 'C#4', 'E4', 'G4'], Dm: ['D2', 'A3', 'D4', 'F4'],
    C: ['C3', 'G3', 'C4', 'E4'], G7: ['G2', 'B3', 'D4', 'F4'], F: ['F2', 'A3', 'C4', 'F4'], C7: ['C2', 'Bb3', 'C4', 'E4'], Gm: ['G2', 'Bb3', 'D4', 'G4'], Bbm: ['Bb2', 'Bb3', 'Db4', 'F4'],
  },
  sections: [
    { name: 'wound up', bars: 4, prog: ['Am', 'E7'], parts: { tick: { notes: TICK }, low: LOW, pizz: OOM } },
    { name: 'the cat', bars: 16, prog: A, parts: { low: LOW, pizz: OOM, clarinet: { notes: CAT } }, drums: PAWS },
    { name: 'top shelf', bars: 16, prog: B, parts: { low: LOW, pizz: OOM, glock: { notes: SHELF, octave: 1 }, tick: { notes: TICK } } },
    { name: 'the cat, caught', bars: 16, prog: A, parts: { low: LOW, pizz: OOM, clarinet: { notes: CAT }, glock: { notes: CAT, octave: 1 } }, drums: PAWS },
    { name: 'on the warm bench', bars: 16, prog: T, parts: { low: { line: [[0, 0, 11, 0.7]] }, pizz: { comp: [[4, 2, 0.35], [8, 2, 0.3]] }, strings: { notes: TRIO } } },
    { name: 'off again', bars: 16, prog: A, parts: { low: LOW, pizz: OOM, clarinet: { notes: CAT }, strings: { notes: line(12, 0.5, 'C5/12', 'E5/12', 'D5/12', 'E5/12', 'D5/12', 'B4/12', 'C5/12', 'C5/12', 'E5/12', 'E5/12', 'D5/12', 'F5/12', 'E5/12', 'D5/12', 'C5/12', 'B4/12'), octave: -1 }, tick: { notes: TICK } }, drums: PAWS },
    { name: 'run down', bars: 4, prog: ['Am', 'E7', 'Am', 'Am'], parts: { low: LOW, tick: { notes: TICK }, glock: { notes: line(12, 0.5, 'A5/4 E5/4 C5/4', 'B4/4 G#4/4 E4/4', 'A4/12', './12'), octave: 1 } } },
  ],
};

})();

tracks["concrete-garden"] = (() => {
// Concrete Garden — half-time chillhop with a deep sine bass, bell-like keys and busy hats, in F# minor.

const COMP = { comp: [[0, 12, 0.8]], strum: 0.02 };
const BASS_A = [
  [[0, 'F#2', 10, 1], [12, 'E3', 3, 0.7]],
  [[0, 'D2', 10, 1], [12, 'C#3', 3, 0.7]],
  [[0, 'E2', 10, 1], [12, 'D3', 3, 0.7]],
  [[0, 'C#2', 10, 1], [12, 'B2', 3, 0.7]],
  [[0, 'F#2', 10, 1], [12, 'E3', 3, 0.7]],
  [[0, 'D2', 10, 1], [12, 'C#3', 3, 0.7]],
  [[0, 'E2', 10, 1], [12, 'D3', 3, 0.7]],
  [[0, 'C#2', 10, 1], [12, 'B2', 3, 0.7]],
];
const BASS_B = [
  [[0, 'F#2', 10, 1], [12, 'E3', 3, 0.7]],
  [[0, 'B1', 10, 1], [12, 'A2', 3, 0.7]],
  [[0, 'F#2', 10, 1], [12, 'E3', 3, 0.7]],
  [[0, 'B1', 10, 1], [12, 'A2', 3, 0.7]],
  [[0, 'F#2', 10, 1], [12, 'E3', 3, 0.7]],
  [[0, 'B1', 10, 1], [12, 'A2', 3, 0.7]],
  [[0, 'F#2', 10, 1], [12, 'E3', 3, 0.7]],
  [[0, 'B1', 10, 1], [12, 'A2', 3, 0.7]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_B = [
  [[0, 'A5', 3], [3, 'C#6', 3], [9, 'C#6', 3]],
  [[0, 'B5', 3], [3, 'C#6', 3], [6, 'B5', 3], [9, 'C#6', 3], [12, 'A5', 4]],
  [[2, 'F#5', 4], [8, 'A5', 6]],
  [[0, 'B5', 2], [2, 'C#6', 2], [4, 'A5', 4], [8, 'C#6', 8]],
  [[0, 'A5', 3], [3, 'G#5', 3], [6, 'B5', 2], [12, 'F#5', 4]],
  [[0, 'A5', 3], [8, 'F#5', 4], [12, 'D5', 4]],
  [[2, 'C#5', 4], [8, 'E5', 6]],
  [[0, 'D5', 6], [6, 'C#5', 2], [8, 'F#5', 8]],
];
const LEAD_A = [
  [[0, 'C#6', 4], [4, 'B5', 2], [8, 'C#6', 2], [10, 'B5', 2]],
  [[0, 'D6', 4], [6, 'E6', 2], [10, 'D6', 2], [12, 'C#6', 4]],
  [[2, 'B5', 4], [8, 'D6', 6]],
  [[0, 'C#6', 6], [6, 'B5', 2], [8, 'C#6', 8]],
  [[0, 'E6', 3], [3, 'D6', 3], [6, 'C#6', 3], [12, 'C#6', 4]],
  [[0, 'D6', 3], [3, 'C#6', 3], [9, 'C#6', 3], [12, 'A5', 4]],
  [[0, 'B5', 6]],
  [[0, 'C#6', 2], [2, 'A5', 2], [4, 'B5', 4], [8, 'C#6', 8]],
];
const GROOVE = { kick: 'X.....x.x.x.....', snare: '........X.......', hat: 'x.x.x.x.x.xxxxx.' };
const FILL = { snare: '........X.....xx' };
const SOFT = { hat: 'x.x.x.x.x.x.x.x.' };
const BRK = { hat: 'x.x.x.x.x.xxxxx.' };
const FULL = { kick: 'X.....x.x.x.....', snare: '........X.......', hat: 'x.x.x.x.x.xxxxx.' };

return {
  id: 'concrete-garden',
  title: 'Concrete Garden',
  mood: ['lofi', 'chillhop'],
  use: 'city park, rooftop plants, walking hub',
  key: 'F# minor',
  bpm: 66,
  swing: 0.1,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.5, tone: 4479, drive: 1.72, duck: 0.43, reverb: 0.37, reverbTime: 2.08, drumTone: 7038, echoSteps: 3 },
  kit: {
    kick: { from: 110, to: 42, sweep: 0.07, decay: 0.38, level: 0.441 },
    snare: { freq: 1800, q: 0.6, level: 0.198, decay: 0.16, body: 200, bodyLevel: 0.18, late: 0.008 },
    hat: { freq: 8000, level: 0.04, decay: 0.03 },
    clap: { freq: 1500, level: 0.111, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.43, indexDecay: 0.3, decay: 0.9, sustain: 0.2, release: 0.3, level: 0.2, tremolo: 0.26, tremoloRate: 5.18, reverb: 0.3, duck: true },
    bass: { type: 'synth', wave: 'sine', env: [0.004, 0.9, 0.6, 0.3], level: 0.113, glide: { from: 7, time: 0.05 }, dist: 1.4 },
    lead: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.178, tremolo: 0.5, tremoloRate: 4.98, reverb: 0.5, echo: 0.25, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.1, tremolo: 0.1, tremoloRate: 0.3, reverb: 0.85, echo: 0.2 },
  },
  chords: {
    'F#m9': ['F#2', 'A3', 'C#4', 'E4', 'G#4'],
    'Dmaj7': ['D2', 'F#3', 'A3', 'C#4'],
    'E9': ['E2', 'G#3', 'B3', 'D4', 'F#4'],
    'C#7b9': ['C#2', 'F3', 'G#3', 'B3', 'D4'],
    'Bm9': ['B1', 'D4', 'F#4', 'A4', 'C#5'],
  },
  sections: [
    { name: 'mist', bars: 4, prog: ['F#m9', 'Dmaj7', 'E9', 'C#7b9'], parts: { keys: COMP, pad: PAD } },
    { name: 'verse', bars: 8, prog: ['F#m9', 'Dmaj7', 'E9', 'C#7b9', 'F#m9', 'Dmaj7', 'E9', 'C#7b9'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'hook', bars: 8, prog: ['F#m9', 'Bm9', 'F#m9', 'Bm9', 'F#m9', 'Bm9', 'F#m9', 'Bm9'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: GROOVE, fill: FILL },
    { name: 'verse, again', bars: 8, prog: ['F#m9', 'Dmaj7', 'E9', 'C#7b9', 'F#m9', 'Dmaj7', 'E9', 'C#7b9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'fade', bars: 4, prog: ['F#m9', 'Dmaj7', 'E9', 'C#7b9'], parts: { keys: COMP } },
  ],
};

})();

tracks["concrete-kings"] = (() => {
// Concrete Kings — trap in F minor. 32 steps per bar are 32nd notes, so hi-hat rolls fit; bpm 280 plays as 140 half-time.

const BELL = [
  [[0, 'C5', 4], [4, 'Ab5', 4], [8, 'G5', 4], [12, 'F5', 4], [16, 'C5', 4], [20, 'Ab5', 4], [24, 'G5', 4], [28, 'Eb5', 4]],
  [[0, 'Db5', 4], [4, 'Ab5', 4], [8, 'G5', 4], [12, 'F5', 4], [16, 'Db5', 4], [20, 'Ab5', 4], [24, 'F5', 8]],
  [[0, 'Db5', 4], [4, 'Bb5', 4], [8, 'Ab5', 4], [12, 'F5', 4], [16, 'Db5', 4], [20, 'Bb5', 4], [24, 'Ab5', 4], [28, 'F5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C6', 4], [12, 'Bb5', 4], [16, 'G5', 8], [24, 'E5', 8]],
];
const PAD = { comp: [[0, 32, 0.7]] };
const B808 = { line: [[0, 0, 14, 1], [14, 0, 2, 0.6], [16, 0, 10, 0.9], [28, 12, 4, 0.7]] };
const DRUMS = {
  kick: ['X.....X.........X.......X.......', 'X.....X...X.............X...X...'],
  clap: '................X...............',
  hat: ['x...x...x...x...x...x.x.xxxxx...', 'x...x...x.x.x...x...x...xxxxxxxx', 'x...x...x...x...x.x.x.x.x...x...', 'x...x...xxx.x...x...x...x.x.xxxx'],
};

return {
  id: 'concrete-kings',
  title: 'Concrete Kings',
  mood: ['trap', 'dark'],
  use: 'city, street, menu, character select',
  key: 'F minor',
  bpm: 280,
  displayBpm: 140,
  stepsPerBar: 32,
  humanize: 0,
  master: { tone: 10000, drive: 1.6, duck: 0.6, reverb: 0.35, reverbTime: 2, drumTone: 12000 },
  kit: {
    kick: { from: 160, to: 50, sweep: 0.03, decay: 0.15, level: 0.9 },
    clap: { freq: 1500, level: 0.55, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.025 },
  },
  instruments: {
    bell: { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.4, sustain: 0.12, release: 0.4, level: 0.25, reverb: 0.4, echo: 0.2, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 700, env: [0.8, 1, 0.8, 1.2], level: 0.06, reverb: 0.6, duck: true },
    sub: { volume: 0.55, type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.25 }], env: [0.004, 1.2, 0.35, 0.15], level: 0.34, dist: 1.8, cab: 2000 },
  },
  chords: {
    Fm: ['F1', 'F3', 'Ab3', 'C4'],
    Db: ['Db2', 'F3', 'Ab3', 'Db4'],
    Bbm: ['Bb1', 'F3', 'Bb3', 'Db4'],
    C: ['C2', 'E3', 'G3', 'C4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: ['Fm', 'Db', 'Bbm', 'C'], parts: { bell: { notes: BELL }, pad: PAD } },
    { name: 'verse', bars: 8, prog: ['Fm', 'Db', 'Bbm', 'C'], parts: { bell: { notes: BELL }, pad: PAD, sub: B808 }, drums: DRUMS },
    { name: 'break', bars: 4, prog: ['Fm', 'Db', 'Bbm', 'C'], parts: { bell: { notes: BELL, octave: -1 }, sub: B808 }, drums: { hat: 'x.......x.......x.......x.......' } },
    { name: 'verse, again', bars: 8, prog: ['Fm', 'Db', 'Bbm', 'C'], parts: { bell: { notes: BELL }, pad: PAD, sub: B808 }, drums: DRUMS },
  ],
};

})();

tracks["coral-bubbles"] = (() => {
// Coral Bubbles — playful underwater theme in F: bubbly sine arpeggios with echo, a round bass, a wobbly vibraphone tune.

const BUBBLES = { arp: '0.2.4.2.1.3.4.3.', len: 0.8, octave: 1 };
const BASS = { line: [[0, 0, 3, 1], [6, 7, 2, 0.7], [8, 12, 3, 0.8], [14, 7, 2, 0.7]] };
const PERC = { tom: 'h.....m.....h.m.', kick: 'o.......o.......' };

const VIBES = [
  [[0, 'A5', 3], [3, 'G5', 1], [4, 'F5', 4], [8, 'C6', 4], [12, 'A5', 4]],
  [[0, 'Bb5', 3], [3, 'A5', 1], [4, 'G5', 4], [8, 'D5', 8]],
  [[0, 'G5', 3], [3, 'A5', 1], [4, 'Bb5', 4], [8, 'E6', 4], [12, 'C6', 4]],
  [[0, 'F5', 16]],
];
const PROG = ['Fmaj7', 'Gm7', 'C7', 'Fmaj7'];

return {
  id: 'coral-bubbles',
  title: 'Coral Bubbles',
  mood: ['underwater', 'playful'],
  use: 'reef level, aquarium, swimming minigame',
  key: 'F major',
  bpm: 92,
  swing: 0.08,
  humanize: 0.005,
  master: { tone: 5500, drive: 1, wobble: true, duck: 0, reverb: 0.7, reverbTime: 2.6, echoSteps: 3, echoFeedback: 0.45, drumTone: 5000 },
  kit: {
    kick: { from: 80, to: 45, sweep: 0.1, decay: 0.3, level: 0.6 },
    tom: { from: 500, to: 300, decay: 0.08, level: 0.3 },
  },
  instruments: {
    bubbles: { type: 'synth', wave: 'sine', env: [0.002, 0.12, 0.1, 0.1], level: 0.36, echo: 0.5, reverb: 0.4, pan: -0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 500, env: [0.01, 0.3, 0.5, 0.12], level: 0.22 },
    vibes: { type: 'epiano', ratio: 4, index: 0.5, decay: 1.2, sustain: 0.2, release: 0.8, level: 0.26, tremolo: 0.35, tremoloRate: 4, reverb: 0.5, pan: 0.2 },
  },
  chords: {
    Fmaj7: ['F2', 'F4', 'A4', 'C5', 'E5'],
    Gm7: ['G1', 'F4', 'G4', 'Bb4', 'D5'],
    C7: ['C2', 'E4', 'G4', 'Bb4', 'C5'],
  },
  sections: [
    { name: 'dive', bars: 4, prog: PROG, parts: { bubbles: BUBBLES, bass: BASS } },
    { name: 'reef', bars: 8, prog: PROG, parts: { bubbles: BUBBLES, bass: BASS, vibes: { notes: VIBES } }, drums: PERC },
    { name: 'deeper', bars: 8, prog: PROG, parts: { bubbles: BUBBLES, bass: BASS, vibes: { notes: VIBES, octave: -1 } }, drums: PERC },
  ],
};

})();

tracks["corner-bakery"] = (() => {
// Corner Bakery — lofi in E major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a vibes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Emaj9', 'C#m9', 'Amaj9', 'B9'];
const PROG_B = ['Amaj9', 'B9', 'Emaj9', 'C#m9', 'F#m7', 'B9', 'Emaj9', 'B9'];

const THEME = [
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'C#6', 4], [4, 'B5', 4], [8, 'G#5', 8]],
  [[0, 'A5', 4], [4, 'C#6', 4], [8, 'E6', 8]],
  [[0, 'D#6', 4], [4, 'B5', 4], [8, 'F#5', 8]],
];
const BRIDGE = [
  [[0, 'A5', 4], [4, 'C#6', 4], [8, 'E6', 8]],
  [[0, 'D#6', 4], [4, 'B5', 4], [8, 'F#5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E5', 8]],
  [[0, 'E5', 4], [4, 'G#5', 4], [8, 'C#6', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'C#6', 8]],
  [[0, 'D#6', 4], [4, 'A5', 4], [8, 'F#5', 8]],
  [[0, 'B5', 4], [4, 'G#5', 4], [8, 'E5', 8]],
  [[0, 'F#5', 8], [8, 'D#5', 8]],
];

return {
  id: 'corner-bakery',
  title: 'Corner Bakery',
  mood: ['lofi', 'sweet'],
  use: 'morning shop, cafe menu, friendly town',
  key: 'E major',
  bpm: 80,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.3, tone: 5400, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.177, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, echo: 0.12, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Emaj9: ['E2', 'G#3', 'B3', 'D#4', 'F#4'],
    'C#m9': ['C#2', 'E3', 'G#3', 'B3', 'D#4'],
    Amaj9: ['A1', 'G#3', 'B3', 'C#4', 'E4'],
    B9: ['B1', 'A3', 'D#4', 'F#4', 'C#5'],
    'F#m7': ['F#1', 'E3', 'A3', 'C#4', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["corner-shop"] = (() => {
// Corner Shop — a cheerful shop theme in F: bouncy bass, glockenspiel melody, ukulele strums, a light shaker. Loops seamlessly.

const UKE = { comp: [[0, 2, 0.9], [3, 1, 0.6], [4, 2, 0.8], [8, 2, 0.9], [11, 1, 0.6], [12, 2, 0.8]], strum: 0.012 };
const BASS = { line: [[0, 0, 2, 1], [4, 7, 2, 0.8], [8, 12, 2, 0.9], [12, 7, 2, 0.8]] };
const SHAKE = { hat: 'x.xox.xox.xox.xo', kick: 'x.......x.......' };

const GLOCK = [
  [[0, 'C6', 2], [2, 'A5', 2], [4, 'F5', 2], [6, 'A5', 2], [8, 'C6', 4], [12, 'D6', 4]],
  [[0, 'C6', 2], [2, 'Bb5', 2], [4, 'G5', 2], [6, 'Bb5', 2], [8, 'A5', 8]],
  [[0, 'G5', 2], [2, 'A5', 2], [4, 'Bb5', 2], [6, 'D6', 2], [8, 'C6', 4], [12, 'A5', 4]],
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'C5', 2], [6, 'E5', 2], [8, 'F5', 8]],
];
const PROG = ['F', 'Bb', 'Gm', 'C'];

return {
  id: 'corner-shop',
  title: 'Corner Shop',
  mood: ['shop', 'cheerful'],
  use: 'item shop, upgrade menu, merchant',
  key: 'F major',
  bpm: 116,
  swing: 0.1,
  humanize: 0.004,
  master: { tone: 9000, drive: 1, duck: 0, reverb: 0.35, reverbTime: 1.5, drumTone: 8000 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.05, decay: 0.2, level: 0.6 },
    hat: { freq: 6000, level: 0.16, decay: 0.04 },
  },
  instruments: {
    uke: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'square', gain: 0.2 }], cutoff: 2400, filterEnv: 2500, filterDecay: 0.03, env: [0.002, 0.18, 0.1, 0.08], level: 0.3, pan: -0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 700, env: [0.004, 0.2, 0.3, 0.08], level: 0.32 },
    glock: { type: 'epiano', ratio: 5, index: 0.6, decay: 0.6, sustain: 0.08, release: 0.5, level: 0.31, reverb: 0.4, pan: 0.2 },
  },
  chords: {
    F: ['F2', 'F3', 'A3', 'C4'],
    Bb: ['Bb1', 'F3', 'Bb3', 'D4'],
    Gm: ['G1', 'G3', 'Bb3', 'D4'],
    C: ['C2', 'E3', 'G3', 'C4'],
  },
  sections: [
    { name: 'welcome', bars: 8, prog: PROG, parts: { uke: UKE, bass: BASS, glock: { notes: GLOCK } }, drums: SHAKE },
    { name: 'browsing', bars: 8, prog: PROG, parts: { uke: UKE, bass: BASS, glock: { notes: GLOCK, octave: -1 } }, drums: SHAKE },
  ],
};

})();

tracks["cracked-vinyl"] = (() => {
// Cracked Vinyl — boom-bap lofi: a chopped chord loop, heavy snare and a crunchy master, in E dorian.

const COMP = { comp: [[0, 1, 1], [3, 2, 0.7], [7, 1, 0.6], [10, 3, 0.9]], strum: 0 };
const BASS_A = [
  [[0, 'E2', 3, 1], [6, 'E2', 2, 0.8], [10, 'B2', 2, 0.7]],
  [[0, 'B1', 3, 1], [6, 'B1', 2, 0.8], [10, 'F#2', 2, 0.7]],
  [[0, 'E2', 3, 1], [6, 'E2', 2, 0.8], [10, 'B2', 2, 0.7]],
  [[0, 'B1', 3, 1], [6, 'B1', 2, 0.8], [10, 'F#2', 2, 0.7]],
  [[0, 'E2', 3, 1], [6, 'E2', 2, 0.8], [10, 'B2', 2, 0.7]],
  [[0, 'B1', 3, 1], [6, 'B1', 2, 0.8], [10, 'F#2', 2, 0.7]],
  [[0, 'E2', 3, 1], [6, 'E2', 2, 0.8], [10, 'B2', 2, 0.7]],
  [[0, 'B1', 3, 1], [6, 'B1', 2, 0.8], [10, 'F#2', 2, 0.7]],
];
const LEAD_A = [
  [[0, 'G4', 6], [8, 'B4', 8]],
  [[0, 'F#4', 6], [8, 'B4', 8]],
  [[0, 'G4', 6], [8, 'B4', 8]],
  [[0, 'F#4', 6], [6, 'E4', 2], [8, 'E4', 8]],
  [[0, 'G4', 2], [2, 'A4', 2], [4, 'B4', 4], [8, 'G4', 2], [12, 'E4', 4]],
  [[0, 'A4', 2], [2, 'B4', 2], [8, 'A4', 2], [10, 'B4', 2], [12, 'F#4', 4]],
  [[0, 'E4', 2], [8, 'A4', 2], [10, 'F#4', 2], [12, 'G4', 4]],
  [[0, 'F#4', 4], [4, 'D4', 4], [8, 'E4', 8]],
];
const GROOVE = { kick: 'X..X..x...X.....', snare: '....X.......X..x', hat: 'x.xxx.x.x.xxx.x.' };
const FILL = { kick: 'X..X..x...X.x.x.', snare: '....X.......XXXX' };
const SOFT = { hat: 'x.xxx.x.x.xxx.x.' };
const BRK = { hat: 'x.xxx.x.x.xxx.x.' };
const FULL = { kick: 'X..X..x...X.....', snare: '....X.......X..x', hat: 'x.xxx.x.x.xxx.x.' };

return {
  id: 'cracked-vinyl',
  title: 'Cracked Vinyl',
  mood: ['lofi', 'boom-bap'],
  use: 'skate park, headphones-on level, city rooftop',
  key: 'E dorian',
  bpm: 90,
  swing: 0.27,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.65, tone: 4133, drive: 1.96, duck: 0.33, reverb: 0.29, reverbTime: 1.34, drumTone: 5210, echoSteps: 3 },
  kit: {
    kick: { from: 105, to: 44, sweep: 0.07, decay: 0.34, level: 0.297 },
    snare: { freq: 1500, q: 0.6, level: 0.164, decay: 0.14, body: 200, bodyLevel: 0.22, late: 0.008 },
    hat: { freq: 6000, level: 0.03, decay: 0.03 },
    clap: { freq: 1500, level: 0.075, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.66, indexDecay: 0.3, decay: 0.9, sustain: 0.2, release: 0.3, level: 0.111, tremolo: 0.33, tremoloRate: 6.07, reverb: 0.3, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'sine' }], cutoff: 600, filterEnv: 500, filterDecay: 0.08, env: [0.005, 0.2, 0.55, 0.06], level: 0.141, dist: 1.2 },
    lead: { type: 'synth', oscs: [{ wave: 'square', gain: 0.35 }, { wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.3 }], cutoff: 1900, env: [0.005, 0.05, 0.8, 0.06], level: 0.131, tremolo: 0.2, tremoloRate: 6, reverb: 0.3, echo: 0.3, gate: 0.6 },
  },
  chords: {
    'Em9': ['E2', 'G3', 'B3', 'D4', 'F#4'],
    'Bm7': ['B1', 'D4', 'F#4', 'A4'],
    'Em11': ['E2', 'G3', 'B3', 'D4', 'A4'],
    'Dmaj9': ['D2', 'F#3', 'A3', 'C#4', 'E4'],
  },
  sections: [
    { name: 'the sample', bars: 4, prog: ['Em9', 'Bm7', 'Em9', 'Bm7'], parts: { keys: COMP } },
    { name: 'beat drops', bars: 8, prog: ['Em9', 'Bm7', 'Em9', 'Bm7', 'Em9', 'Bm7', 'Em9', 'Bm7'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'chops', bars: 8, prog: ['Em9', 'Bm7', 'Em9', 'Bm7', 'Em9', 'Bm7', 'Em9', 'Bm7'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'break', bars: 4, prog: ['Em9', 'Bm7', 'Em9', 'Bm7'], parts: { keys: COMP, lead: { notes: LEAD_A } }, drums: BRK },
    { name: 'chops, again', bars: 8, prog: ['Em9', 'Bm7', 'Em9', 'Bm7', 'Em9', 'Bm7', 'Em9', 'Bm7'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'tape out', bars: 4, prog: ['Em9', 'Bm7', 'Em9', 'Bm7'], parts: { keys: COMP } },
  ],
};

})();

tracks["cradle-moon"] = (() => {
// Cradle Moon — a lullaby in F, 3/4 (12 steps): celesta melody, soft harp arpeggios, a warm pad.

const HARP = { arp: '0.1.2.3.2.1.', len: 2 };
const PAD = { comp: [[0, 12, 0.7]] };
const BASS = { line: [[0, 0, 12, 0.8]] };

const SONG = [
  [[0, 'C5', 4], [4, 'A4', 2], [6, 'C5', 2], [8, 'F5', 4]],
  [[0, 'E5', 4], [4, 'D5', 4], [8, 'C5', 4]],
  [[0, 'D5', 4], [4, 'Bb4', 2], [6, 'D5', 2], [8, 'G5', 4]],
  [[0, 'F5', 4], [4, 'E5', 4], [8, 'C5', 4]],
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'F5', 2], [8, 'D5', 4]],
  [[0, 'C5', 4], [4, 'A4', 4], [8, 'F4', 4]],
  [[0, 'G4', 4], [4, 'A4', 2], [6, 'Bb4', 2], [8, 'E5', 4]],
  [[0, 'F5', 12]],
];
const PROG = ['F', 'C', 'Gm', 'C', 'Dm', 'F', 'C', 'F'];

return {
  id: 'cradle-moon',
  title: 'Cradle Moon',
  mood: ['lullaby', 'tender'],
  use: 'sleep scene, nursery, cozy ending',
  key: 'F major',
  bpm: 96,
  displayBpm: 64,
  stepsPerBar: 12,
  humanize: 0.008,
  master: { tone: 6000, drive: 1, duck: 0, reverb: 0.8, reverbTime: 3.5, echoSteps: 3, echoFeedback: 0.3 },
  instruments: {
    celesta: { type: 'epiano', ratio: 4, index: 0.7, decay: 1.4, sustain: 0.1, release: 1.2, level: 0.25, reverb: 0.7, echo: 0.2 },
    harp: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', octave: 1, gain: 0.3 }], cutoff: 2000, filterEnv: 1500, filterDecay: 0.08, env: [0.002, 0.8, 0.1, 0.6], level: 0.2, reverb: 0.6, pan: -0.2 },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -6 }, { wave: 'sine', detune: 6 }], cutoff: 1200, env: [1, 1, 0.8, 1.5], level: 0.064, reverb: 0.8 },
    bass: { type: 'synth', wave: 'sine', env: [0.05, 0.8, 0.5, 0.8], level: 0.22 },
  },
  chords: {
    F: ['F2', 'F3', 'A3', 'C4', 'F4'],
    C: ['C2', 'E3', 'G3', 'C4', 'E4'],
    Gm: ['G1', 'G3', 'Bb3', 'D4', 'G4'],
    Dm: ['D2', 'D3', 'F3', 'A3', 'D4'],
  },
  sections: [
    { name: 'hush', bars: 4, prog: ['F', 'C', 'F', 'C'], parts: { harp: HARP, pad: PAD } },
    { name: 'song', bars: 8, prog: PROG, parts: { harp: HARP, pad: PAD, bass: BASS, celesta: { notes: SONG } } },
    { name: 'song, softer', bars: 8, prog: PROG, parts: { harp: HARP, pad: PAD, celesta: { notes: SONG, octave: 1 } } },
  ],
};

})();

tracks["dead-lot"] = (() => {
// Dead Lot — dark synth action loop in A minor. Steady enough to run under a long survival game.

const PAD = { comp: [[0, 16, 0.7]] };
const ARP = { arp: '0.1.2.1.0.1.2.1.', len: 1.4, octave: 1 };
const BASS = { line: '0.0.c.0.0.0.c.0.', len: 0.9 };
const DRUMS = { kick: 'X...X...X...X...', snare: '....X.......X...', hat: 'x.o.x.o.x.o.x.oO' };
const FILL = { snare: '....X.......X.xx' };

const PROG_A = ['Am', 'Am', 'F', 'G'];
const PROG_B = ['Dm', 'F', 'Am', 'E'];

const THEME = [
  [[0, 'E5', 4], [4, 'A5', 4], [8, 'G5', 2], [10, 'E5', 6]],
  [[0, 'C5', 4], [4, 'D5', 4], [8, 'E5', 8]],
  [[0, 'F5', 4], [4, 'E5', 2], [6, 'C5', 6], [12, 'A4', 4]],
  [[0, 'B4', 4], [4, 'D5', 4], [8, 'G5', 8]],
];
const TURN = [
  [[0, 'F5', 6], [6, 'E5', 2], [8, 'D5', 8]],
  [[0, 'C5', 4], [4, 'F5', 4], [8, 'A5', 8]],
  [[0, 'E5', 4], [4, 'A5', 4], [8, 'C6', 4], [12, 'B5', 4]],
  [[0, 'G#5', 8], [8, 'E5', 8]],
];

return {
  id: 'dead-lot',
  title: 'Dead Lot',
  mood: ['action', 'tense'],
  use: 'survival run, waves, open map',
  key: 'A minor',
  bpm: 124,
  humanize: 0.002,
  master: { tone: 7000, drive: 1.6, duck: 0.6, reverb: 0.4, reverbTime: 2, drumTone: 9000 },
  kit: {
    kick: { from: 140, to: 44, sweep: 0.08, decay: 0.28, level: 0.9 },
    snare: { freq: 1900, level: 0.45, decay: 0.2, body: 190, bodyLevel: 0.25, late: 0 },
    hat: { freq: 7500, level: 0.09, decay: 0.035, open: 0.16 },
  },
  instruments: {
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'sawtooth', detune: 9 }], cutoff: 900, env: [0.6, 1, 0.85, 1.2], level: 0.07, reverb: 0.5, duck: true },
    arp: { type: 'synth', wave: 'pulse25', cutoff: 2600, env: [0.003, 0.15, 0.4, 0.08], level: 0.2, echo: 0.3, pan: 0.25, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.6 }], cutoff: 380, filterEnv: 900, filterDecay: 0.06, q: 1.5, env: [0.004, 0.2, 0.7, 0.06], level: 0.2 },
    lead: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'square', detune: 5, gain: 0.5 }], cutoff: 2400,
      env: [0.02, 0.4, 0.75, 0.2], level: 0.21, vibrato: { rate: 5.5, depth: 0.005, delay: 0.25 }, echo: 0.3, reverb: 0.3, gate: 0.92,
    },
  },
  chords: {
    Am: ['A1', 'A3', 'C4', 'E4'],
    F: ['F1', 'A3', 'C4', 'F4'],
    G: ['G1', 'G3', 'B3', 'D4'],
    Dm: ['D2', 'A3', 'D4', 'F4'],
    E: ['E2', 'G#3', 'B3', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { pad: PAD, arp: ARP }, drums: { hat: DRUMS.hat } },
    { name: 'drive', bars: 8, prog: PROG_A, parts: { pad: PAD, arp: ARP, bass: BASS }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { pad: PAD, bass: BASS, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
    { name: 'turn', bars: 8, prog: PROG_B, parts: { pad: PAD, arp: ARP, bass: BASS, lead: { notes: TURN } }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { pad: PAD, arp: ARP, bass: BASS, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
    { name: 'breakdown', bars: 4, prog: PROG_A, parts: { pad: PAD, arp: ARP }, drums: { hat: DRUMS.hat } },
  ],
};

})();

tracks["desk-lamp"] = (() => {
// Desk Lamp, 2 a.m. — lofi, ii-V-I-vi in C with a bridge that borrows a backdoor chord.

const KEYS = { comp: [[0, 9, 0.9], [10, 5, 0.55]], strum: 0.018 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 5, 1], [7, 12, 1.2, 0.7], [10, 0, 3, 0.9], [14, 7, 1.6, 0.75]] };
const DRUMS = {
  kick: ['X.........x.....', 'X......x..x.....'],
  snare: '....X.......X...',
  hat: ['X.x.X.x.X.xoX.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.xoX.x.', 'X.x.X.x.X.x.X.O.'],
};
const FILL = { kick: 'X.........xx....', snare: '....X.......X..o' };

const PROG_A = ['Dm9', 'G13', 'Cmaj9', 'Am9'];
const PROG_B = ['Fmaj9', 'Bb9', 'Em7', 'A9', 'Dm9', 'G13', 'Cmaj9', 'Cmaj9'];

const THEME = [
  [[0, 'E5', 3], [3, 'D5', 1], [4, 'C5', 2], [6, 'A4', 4]],
  [[2, 'B4', 2], [4, 'A4', 2], [6, 'G4', 2], [8, 'E4', 6]],
  [[0, 'G4', 2], [2, 'B4', 2], [4, 'D5', 4], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'C5', 6], [8, 'B4', 2], [10, 'G4', 2], [12, 'E4', 4]],
  [[0, 'F5', 2], [2, 'E5', 2], [4, 'C5', 2], [6, 'A4', 2], [10, 'C5', 2], [12, 'D5', 2], [14, 'E5', 2]],
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'B4', 6]],
  [[2, 'G4', 2], [4, 'A4', 2], [6, 'B4', 2], [8, 'D5', 6]],
  [[0, 'E5', 2], [3, 'C5', 3], [6, 'A4', 8]],
];
const BRIDGE = [
  [[0, 'A4', 4], [4, 'C5', 2], [6, 'E5', 6]],
  [[0, 'D5', 3], [3, 'C5', 3], [6, 'Ab4', 6]],
  [[0, 'G4', 2], [2, 'B4', 2], [4, 'D5', 4], [10, 'B4', 2], [12, 'G4', 4]],
  [[0, 'E5', 4], [4, 'C#5', 4], [8, 'B4', 2], [10, 'A4', 6]],
  [[0, 'F5', 2], [2, 'E5', 2], [4, 'D5', 2], [6, 'C5', 2], [8, 'A4', 8]],
  [[2, 'B4', 2], [4, 'D5', 2], [6, 'E5', 2], [8, 'D5', 2], [10, 'B4', 6]],
  [[0, 'C5', 8], [8, 'G4', 4], [12, 'E4', 4]],
  [[2, 'D4', 2], [4, 'E4', 12]],
];

return {
  id: 'desk-lamp',
  title: 'Desk Lamp, 2 a.m.',
  mood: ['lofi', 'calm'],
  use: 'focus, menus, credits',
  key: 'C major',
  bpm: 78,
  swing: 0.16,
  master: { wobble: true, crackle: 0.45, tone: 5200 },
  instruments: {
    keys: { type: 'epiano', level: 0.2, tremolo: 0.1, duck: true, reverb: 0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine' }], cutoff: 420, env: [0.012, 0.6, 0.7, 0.15], level: 0.16 },
    lead: {
      type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', octave: 1, gain: 0.18 }], cutoff: 2200,
      env: [0.025, 0.9, 0.7, 0.27], level: 0.23, vibrato: { rate: 5.2, depth: 0.005, delay: 0.35 },
      duck: true, echo: 0.15, reverb: 0.35, gate: 0.92,
    },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    G13: ['G2', 'F3', 'A3', 'B3', 'E4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    Am9: ['A2', 'G3', 'B3', 'C4', 'E4'],
    Fmaj9: ['F2', 'E3', 'G3', 'A3', 'C4'],
    Bb9: ['Bb1', 'Ab3', 'C4', 'D4', 'F4'],
    Em7: ['E2', 'G3', 'B3', 'D4', 'E4'],
    A9: ['A1', 'G3', 'B3', 'C#4', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["dhol-rush"] = (() => {
// Dhol Rush — bhangra in D: the dhol's chaal rhythm (dagga on the low head, tilli on the high), a tumbi riff, hey-shout synth stabs.

const TUMBI = [
  [[0, 'D5', 1], [2, 'D5', 1], [3, 'F5', 1], [4, 'G5', 2], [6, 'F5', 1], [7, 'D5', 1], [8, 'C5', 2], [10, 'D5', 2], [12, 'D5', 1], [14, 'A4', 2]],
  [[0, 'D5', 1], [2, 'D5', 1], [3, 'F5', 1], [4, 'A5', 2], [6, 'G5', 1], [7, 'F5', 1], [8, 'G5', 2], [10, 'F5', 2], [12, 'D5', 4]],
];
const LEAD = [
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'F5', 2], [8, 'G5', 4], [12, 'A5', 4]],
  [[0, 'C6', 4], [4, 'A5', 2], [6, 'G5', 2], [8, 'F5', 2], [10, 'G5', 2], [12, 'D5', 4]],
];
const BASS = { line: '0..0..0.0..0..c.', len: 1.2 };
// chaal: dagga (low) on the long beats, tilli (high) filling
const DHOL = { tom: ['l..h.hl.l..h.hl.', 'l..h.hl.l.hh.hhh'], kick: 'X.....X.X.....X.', hat: 'x.x.x.x.x.x.x.x.' };
const STABS = { comp: [[0, 1, 1], [6, 1, 0.9]] };
const PROG = ['Dm', 'Dm', 'C', 'Dm'];

return {
  id: 'dhol-rush',
  title: 'Dhol Rush',
  mood: ['bhangra', 'energetic'],
  use: 'wedding party, festival race, celebration',
  key: 'D Dorian',
  bpm: 100,
  humanize: 0.004,
  master: { tone: 9500, drive: 1.4, duck: 0.4, reverb: 0.35, reverbTime: 1.5, drumTone: 10000 },
  kit: {
    kick: { from: 90, to: 45, sweep: 0.08, decay: 0.3, level: 0.9 },
    tom: { from: 160, to: 90, decay: 0.2, level: 0.55, skin: 0.25 },
    hat: { freq: 7000, level: 0.06, decay: 0.025 },
  },
  instruments: {
    tumbi: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5, octave: 1 }], cutoff: 2600, filterEnv: 3500, filterDecay: 0.03, q: 3, env: [0.001, 0.12, 0.1, 0.08], level: 0.6, pan: 0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1.2 }], cutoff: 500, filterEnv: 600, filterDecay: 0.05, env: [0.003, 0.2, 0.6, 0.05], level: 0.15 },
    stabs: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 3000, env: [0.005, 0.15, 0.3, 0.08], level: 0.19, reverb: 0.3 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 2800, env: [0.02, 0.2, 0.85, 0.1], level: 0.16, vibrato: { rate: 6, depth: 0.012, delay: 0.15 }, reverb: 0.3, echo: 0.2, gate: 0.92 },
  },
  chords: {
    Dm: ['D2', 'D4', 'F4', 'A4'],
    C: ['C2', 'C4', 'E4', 'G4'],
  },
  sections: [
    { name: 'dhol', bars: 4, prog: PROG, parts: { bass: BASS }, drums: DHOL },
    { name: 'tumbi', bars: 8, prog: PROG, parts: { tumbi: { notes: TUMBI }, bass: BASS, stabs: STABS }, drums: DHOL },
    { name: 'balle', bars: 8, prog: PROG, parts: { tumbi: { notes: TUMBI }, bass: BASS, stabs: STABS, lead: { notes: LEAD } }, drums: DHOL },
  ],
};

})();

tracks["dim-floor"] = (() => {
// Dim Floor — lofi house: a soft four-on-the-floor kick, chopped chord stabs and an off-beat bass, in D dorian.

const COMP = { comp: [[2, 2, 0.8], [6, 2, 0.8], [10, 2, 0.8], [14, 2, 0.7]], strum: 0.006 };
const BASS_A = [
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'C2', 2, 1], [6, 'C2', 2, 0.9], [10, 'C2', 2, 1], [14, 'G2', 2, 0.8]],
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'C2', 2, 1], [6, 'C2', 2, 0.9], [10, 'C2', 2, 1], [14, 'G2', 2, 0.8]],
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'C2', 2, 1], [6, 'C2', 2, 0.9], [10, 'C2', 2, 1], [14, 'G2', 2, 0.8]],
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'C2', 2, 1], [6, 'C2', 2, 0.9], [10, 'C2', 2, 1], [14, 'G2', 2, 0.8]],
];
const BASS_B = [
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'A1', 2, 1], [6, 'A1', 2, 0.9], [10, 'A1', 2, 1], [14, 'E2', 2, 0.8]],
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'A1', 2, 1], [6, 'A1', 2, 0.9], [10, 'A1', 2, 1], [14, 'E2', 2, 0.8]],
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'A1', 2, 1], [6, 'A1', 2, 0.9], [10, 'A1', 2, 1], [14, 'E2', 2, 0.8]],
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'A1', 2, 1], [6, 'A1', 2, 0.9], [10, 'A1', 2, 1], [14, 'E2', 2, 0.8]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[4, 'C6', 4]],
  [[4, 'C6', 4]],
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'A5', 2], [8, 'G5', 2], [10, 'A5', 2], [12, 'C6', 4]],
  [[0, 'B5', 4], [4, 'G5', 4], [8, 'A5', 8]],
  [[0, 'C6', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'G5', 2], [12, 'C6', 4]],
  [[0, 'B5', 4], [6, 'F5', 2], [10, 'G5', 2]],
  [[0, 'A5', 6], [8, 'C6', 8]],
  [[0, 'B5', 2], [2, 'C6', 2], [4, 'B5', 4], [8, 'A5', 8]],
];
const LEAD_B = [
  [[0, 'F5', 4], [4, 'E5', 2], [6, 'F5', 2], [8, 'G5', 2], [10, 'B5', 2], [12, 'A5', 4]],
  [[0, 'G5', 4], [4, 'F5', 2], [6, 'A5', 2], [8, 'A5', 2], [12, 'A5', 4]],
  [[0, 'C6', 2], [2, 'A5', 2], [4, 'F5', 2]],
  [[0, 'C5', 2], [2, 'B4', 2], [4, 'C5', 4], [8, 'D5', 8]],
  [[2, 'C5', 2], [4, 'B4', 3], [7, 'C5', 3], [10, 'D5', 2], [12, 'C5', 4]],
  [[2, 'E5', 2], [10, 'F5', 2]],
  [[0, 'F5', 4], [6, 'F5', 2], [8, 'E5', 2], [10, 'D5', 2], [12, 'F5', 4]],
  [[0, 'E5', 2], [2, 'F5', 2], [4, 'G5', 4], [8, 'A5', 8]],
];
const GROOVE = { kick: 'X...X...X...X...', clap: '....x.......x...', hat: '..O...O...O...O.' };
const FILL = { clap: '....x.......xxxx' };
const SOFT = { hat: '..x...x...x...x.' };
const BRK = { hat: '..O...O...O...O.' };
const FULL = { kick: 'X...X...X...X...', clap: '....x.......x...', hat: '..O...O...O...O.' };

return {
  id: 'dim-floor',
  title: 'Dim Floor',
  mood: ['lofi', 'house'],
  use: 'late club, after-party hub, low-light menu',
  key: 'D dorian',
  bpm: 108,
  swing: 0.08,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.18, tone: 5560, drive: 1.36, duck: 0.45, reverb: 0.46, reverbTime: 1.88, drumTone: 7292, echoSteps: 3 },
  kit: {
    kick: { from: 115, to: 46, sweep: 0.07, decay: 0.28, level: 0.388 },
    snare: { freq: 2400, q: 0.6, level: 0.087, decay: 0.1, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 7500, level: 0.035, decay: 0.04 },
    clap: { freq: 1500, level: 0.108, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.53, indexDecay: 0.3, decay: 0.9, sustain: 0.2, release: 0.3, level: 0.125, tremolo: 0.44, tremoloRate: 5.44, reverb: 0.3, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'sine' }], cutoff: 600, filterEnv: 500, filterDecay: 0.08, env: [0.005, 0.2, 0.55, 0.06], level: 0.151, dist: 1.2 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }], cutoff: 2200, filterEnv: 800, filterDecay: 0.3, env: [0.03, 0.2, 0.7, 0.25], level: 0.264, vibrato: { rate: 5, depth: 0.006, delay: 0.3 }, reverb: 0.4, echo: 0.25, gate: 0.92, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 1100, env: [1.4, 1, 0.85, 1.8], level: 0.074, reverb: 0.75 },
  },
  chords: {
    'Dm11': ['D2', 'F3', 'A3', 'C4', 'G4'],
    'Cmaj9': ['C2', 'E3', 'G3', 'B3', 'D4'],
    'Dm9': ['D2', 'F3', 'A3', 'C4', 'E4'],
    'Am7': ['A1', 'C4', 'E4', 'G4'],
  },
  sections: [
    { name: 'warm up', bars: 4, prog: ['Dm11', 'Cmaj9', 'Dm11', 'Cmaj9'], parts: { keys: COMP }, drums: SOFT },
    { name: 'groove', bars: 8, prog: ['Dm11', 'Cmaj9', 'Dm11', 'Cmaj9', 'Dm11', 'Cmaj9', 'Dm11', 'Cmaj9'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'hook', bars: 8, prog: ['Dm11', 'Cmaj9', 'Dm11', 'Cmaj9', 'Dm11', 'Cmaj9', 'Dm11', 'Cmaj9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'breakdown', bars: 8, prog: ['Dm9', 'Am7', 'Dm9', 'Am7', 'Dm9', 'Am7', 'Dm9', 'Am7'], parts: { pad: PAD, lead: { notes: LEAD_B } } },
    { name: 'hook, again', bars: 8, prog: ['Dm11', 'Cmaj9', 'Dm11', 'Cmaj9', 'Dm11', 'Cmaj9', 'Dm11', 'Cmaj9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A }, pad: PAD }, drums: GROOVE, fill: FILL },
    { name: 'cool down', bars: 4, prog: ['Dm11', 'Cmaj9', 'Dm11', 'Cmaj9'], parts: { keys: COMP }, drums: SOFT },
  ],
};

})();

tracks["drop-zone"] = (() => {
// Drop Zone — EDM festival track in C minor. Pluck verse, snare-roll build with a riser, pumping supersaw drop.

const HOOK = [
  [[0, 'G5', 2], [3, 'Eb5', 2], [6, 'C5', 2], [8, 'G5', 2], [10, 'Bb5', 2], [12, 'G5', 4]],
  [[0, 'Ab5', 2], [3, 'Eb5', 2], [6, 'C5', 2], [8, 'Ab5', 2], [10, 'C6', 2], [12, 'Ab5', 4]],
  [[0, 'G5', 2], [3, 'Eb5', 2], [6, 'Bb4', 2], [8, 'G5', 2], [10, 'Bb5', 2], [12, 'Eb6', 4]],
  [[0, 'F5', 2], [3, 'D5', 2], [6, 'Bb4', 2], [8, 'F5', 2], [10, 'D6', 2], [12, 'Bb5', 4]],
];
const STABS = { comp: [[0, 2, 1], [3, 2, 0.9], [6, 2, 1], [10, 2, 0.9], [12, 3, 1]] };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: '..0...0...0...0.', len: 1.6 };
const SUB = { line: [[0, 0, 16, 1]] };
const FOUR = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: '..O...O...O...O.' };
const BUILD = {
  snare: ['x.......x.......', 'x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxXXXXXXXX'],
  riser: ['X...............', '................', '................', '................'],
};
const DROP = { ...FOUR, crash: ['X...............', '................', '................', '................'] };
const PROG = ['Cm', 'Ab', 'Eb', 'Bb'];

return {
  id: 'drop-zone',
  title: 'Drop Zone',
  mood: ['EDM', 'festival'],
  use: 'arena, high score chase, launch trailer',
  key: 'C minor',
  bpm: 128,
  humanize: 0,
  master: { tone: 12000, drive: 1.5, duck: 0.3, reverb: 0.5, reverbTime: 2.4, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 42, sweep: 0.05, decay: 0.3, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    pluck: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5, detune: 7 }], cutoff: 900, filterEnv: 4000, filterDecay: 0.08, env: [0.002, 0.2, 0.15, 0.15], level: 0.38, echo: 0.35, reverb: 0.35, duck: true },
    saws: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -18 }, { wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }, { wave: 'sawtooth', detune: 18 }, { wave: 'sawtooth', octave: -1, gain: 0.5 }],
      cutoff: 4500, env: [0.005, 0.2, 0.8, 0.1], level: 0.056, reverb: 0.4, duck: true,
    },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1500, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 500, filterEnv: 900, filterDecay: 0.06, q: 2, env: [0.003, 0.1, 0.7, 0.05], level: 0.16, duck: true },
    sub: { type: 'synth', wave: 'sine', env: [0.01, 0.5, 0.9, 0.1], level: 0.17, duck: true },
  },
  chords: {
    Cm: ['C2', 'G3', 'C4', 'Eb4', 'G4'],
    Ab: ['Ab1', 'Ab3', 'C4', 'Eb4'],
    Eb: ['Eb2', 'G3', 'Bb3', 'Eb4'],
    Bb: ['Bb1', 'F3', 'Bb3', 'D4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { pluck: { notes: HOOK }, bass: BASS }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'build', bars: 4, prog: PROG, parts: { pluck: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop', bars: 8, prog: PROG, parts: { saws: STABS, pluck: { notes: HOOK, octave: 1 }, bass: BASS, sub: SUB }, drums: DROP },
    { name: 'breathe', bars: 4, prog: PROG, parts: { pad: PAD, pluck: { notes: HOOK } } },
    { name: 'build, again', bars: 4, prog: PROG, parts: { pluck: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop, again', bars: 8, prog: PROG, parts: { saws: STABS, pluck: { notes: HOOK, octave: 1 }, bass: BASS, sub: SUB }, drums: DROP },
  ],
};

})();

tracks["dust-road-song"] = (() => {
// Dust Road Song — an original folk-rock tune in the spirit of Thai "songs for life": strummed acoustic guitar,
// a harmonica-like lead, steady bass and drums, a plain singable melody, in E minor.

const STRUM = { comp: [[0, 3, 0.9], [4, 2, 0.6], [6, 2, 0.8], [10, 2, 0.6], [12, 2, 0.8], [14, 2, 0.6]], strum: 0.016 };
const BASS = { line: [[0, 0, 4, 1], [6, 7, 2, 0.7], [8, 0, 4, 0.9], [14, 7, 2, 0.7]] };
const DRUMS = { kick: 'X.......X.X.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };

const HARP = [
  [[0, 'B4', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'F#5', 2], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'B4', 2], [8, 'A4', 8]],
  [[0, 'G4', 2], [2, 'A4', 2], [4, 'B4', 4], [8, 'D5', 2], [10, 'E5', 2], [12, 'G5', 4]],
  [[0, 'F#5', 4], [4, 'E5', 4], [8, 'E5', 8]],
];
const PROG = ['Em', 'C', 'G', 'D'];

return {
  id: 'dust-road-song',
  title: 'Dust Road Song',
  mood: ['songs for life', 'thai', 'folk rock'],
  use: 'road trip, farmland, hard-times story scene',
  key: 'E minor',
  bpm: 100,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.2, duck: 0, reverb: 0.45, reverbTime: 1.8, drumTone: 9000 },
  kit: {
    kick: { from: 110, to: 48, sweep: 0.06, decay: 0.25, level: 0.8 },
    snare: { freq: 1900, q: 0.7, level: 0.42, decay: 0.15, body: 200, bodyLevel: 0.2, late: 0.005 },
    hat: { freq: 7000, level: 0.07, decay: 0.035 },
  },
  instruments: {
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 1800, filterEnv: 2500, filterDecay: 0.06, env: [0.003, 0.3, 0.15, 0.2], level: 0.26, reverb: 0.3, pan: -0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.008, 0.3, 0.6, 0.1], level: 0.2 },
    harmonica: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.4, detune: 10 }], cutoff: 2000, q: 2, env: [0.03, 0.2, 0.85, 0.1], level: 0.24, vibrato: { rate: 6, depth: 0.01, delay: 0.2 }, tremolo: 0.2, tremoloRate: 7, reverb: 0.35, gate: 0.94, pan: 0.15 },
  },
  chords: {
    Em: ['E2', 'E3', 'G3', 'B3', 'E4'],
    C: ['C2', 'E3', 'G3', 'C4', 'E4'],
    G: ['G1', 'G3', 'B3', 'D4', 'G4'],
    D: ['D2', 'D3', 'A3', 'D4', 'F#4'],
  },
  sections: [
    { name: 'road', bars: 4, prog: PROG, parts: { guitar: STRUM, bass: BASS } },
    { name: 'verse', bars: 8, prog: PROG, parts: { guitar: STRUM, bass: BASS, harmonica: { notes: HARP } }, drums: DRUMS },
    { name: 'verse, again', bars: 8, prog: PROG, parts: { guitar: STRUM, bass: BASS, harmonica: { notes: HARP, octave: 1 } }, drums: DRUMS },
  ],
};

})();

tracks["dusty-boots"] = (() => {
// Dusty Boots — bluegrass in G: banjo rolls, boom-chick guitar and upright bass, a fast fiddle breakdown.

const ROLL = { arp: '0214021402140214', len: 0.9, octave: 1 };
const CHICK = { comp: [[4, 2, 0.8], [12, 2, 0.8]], strum: 0.01 };
const BOOM = { line: [[0, 0, 3, 1], [8, 7, 3, 0.9]] };
const SNARE = { snare: '....x.......x...', kick: 'o.......o.......' };

const FIDDLE = [
  [[0, 'D5', 1], [1, 'E5', 1], [2, 'G5', 2], [4, 'G5', 1], [5, 'A5', 1], [6, 'B5', 2], [8, 'A5', 1], [9, 'G5', 1], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 1], [1, 'G5', 1], [2, 'C6', 2], [4, 'B5', 1], [5, 'A5', 1], [6, 'G5', 2], [8, 'E5', 2], [10, 'C5', 2], [12, 'E5', 4]],
  [[0, 'D5', 1], [1, 'E5', 1], [2, 'G5', 2], [4, 'B5', 2], [6, 'D6', 2], [8, 'B5', 1], [9, 'A5', 1], [10, 'G5', 2], [12, 'B5', 4]],
  [[0, 'A5', 1], [1, 'B5', 1], [2, 'A5', 1], [3, 'F#5', 1], [4, 'D5', 2], [6, 'E5', 2], [8, 'F#5', 2], [10, 'A5', 2], [12, 'G5', 4]],
];
const PROG = ['G', 'C', 'G', 'D'];

return {
  id: 'dusty-boots',
  title: 'Dusty Boots',
  mood: ['bluegrass', 'hoedown'],
  use: 'farm, county fair, train ride',
  key: 'G major',
  bpm: 132,
  humanize: 0.005,
  master: { tone: 8500, drive: 1.1, duck: 0, reverb: 0.35, reverbTime: 1.5, drumTone: 7000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.06, decay: 0.2, level: 1 },
    snare: { freq: 3000, q: 1, level: 0.6, decay: 0.06, body: 250, bodyLevel: 0.05, late: 0 },
  },
  instruments: {
    banjo: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.4 }], cutoff: 3000, filterEnv: 3000, filterDecay: 0.02, q: 2, env: [0.001, 0.12, 0.05, 0.08], level: 0.25, pan: 0.25 },
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 1800, filterEnv: 2500, filterDecay: 0.04, env: [0.002, 0.2, 0.1, 0.1], level: 0.3, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.6 }], cutoff: 500, env: [0.006, 0.25, 0.3, 0.1], level: 0.34 },
    fiddle: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 6, gain: 0.6 }], cutoff: 2800, q: 1.5, env: [0.02, 0.2, 0.85, 0.06], level: 0.27, vibrato: { rate: 6, depth: 0.006, delay: 0.15 }, reverb: 0.3, gate: 0.9 },
  },
  chords: {
    G: ['G1', 'G3', 'B3', 'D4'],
    C: ['C2', 'G3', 'C4', 'E4'],
    D: ['D2', 'F#3', 'A3', 'D4'],
  },
  sections: [
    { name: 'banjo kicks off', bars: 4, prog: PROG, parts: { banjo: ROLL, bass: BOOM, guitar: CHICK } },
    { name: 'fiddle', bars: 8, prog: PROG, parts: { banjo: { arp: '0...0...0...0...', len: 1, octave: 1 }, bass: BOOM, guitar: CHICK, fiddle: { notes: FIDDLE } }, drums: SNARE },
    { name: 'banjo break', bars: 8, prog: PROG, parts: { banjo: ROLL, bass: BOOM, guitar: CHICK }, drums: SNARE },
    { name: 'everyone', bars: 8, prog: PROG, parts: { banjo: ROLL, bass: BOOM, guitar: CHICK, fiddle: { notes: FIDDLE, octave: 1 } }, drums: SNARE },
  ],
};

})();

tracks["dusty-break"] = (() => {
// Dusty Break — boom-bap lofi in C minor: a two-chord-pair sample loop chopped into stabs, a heavy kick-and-snare break, a crunchy master and a short vocal-style chop.

const STABS = { comp: [[0, 2, 1], [3, 1, 0.6], [6, 2, 0.9], [10, 1, 0.5]] };
const BASS = { line: '0..0....0.0.....', len: 1.5 };
const CHOP = [
  [[0, 'G5', 1], [3, 'Eb5', 1], [6, 'G5', 2], [10, 'Bb5', 1]],
  [[0, 'Ab5', 1], [3, 'F5', 1], [6, 'Ab5', 2], [10, 'C6', 1]],
  [[0, 'G5', 1], [3, 'Eb5', 1], [6, 'C5', 2], [10, 'Eb5', 1]],
  [[0, 'D5', 1], [3, 'F5', 1], [6, 'B5', 2], [10, 'G5', 1]],
];
const BREAK = { kick: 'X.....x...x.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.xx' };
const FILL = { kick: 'X.....x...x.x.x.', snare: '....X.....X.XXXX' };
const PROG = ['Cm7', 'Fm7', 'Abmaj7', 'G7'];

return {
  id: 'dusty-break',
  title: 'Dusty Break',
  mood: ['lofi', 'boom-bap'],
  use: 'skate park, city rooftop, headphones-on level',
  key: 'C minor',
  bpm: 88,
  swing: 0.26,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.8, tone: 4200, drive: 1.9, duck: 0.35, reverb: 0.25, reverbTime: 1.4, echoSteps: 3, drumTone: 5200 },
  kit: {
    kick: { from: 105, to: 44, sweep: 0.07, decay: 0.34, level: 1 },
    snare: { freq: 1500, q: 0.7, level: 0.55, decay: 0.14, body: 180, bodyLevel: 0.32, late: 0.012 },
    hat: { freq: 6000, level: 0.1, decay: 0.03 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.3, indexDecay: 0.4, decay: 0.5, sustain: 0.1, release: 0.15, level: 0.2, tremolo: 0.25, tremoloRate: 3, reverb: 0.2, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 400, env: [0.006, 0.3, 0.6, 0.08], level: 0.12, dist: 1.4, cab: 1500 },
    chop: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4, detune: 6 }], cutoff: 1700, filterEnv: 900, filterDecay: 0.05, env: [0.004, 0.1, 0.3, 0.05], level: 0.3, reverb: 0.2, echo: 0.2, duck: true },
  },
  chords: {
    Cm7: ['C2', 'Bb3', 'Eb4', 'G4'],
    Fm7: ['F1', 'Eb3', 'Ab3', 'C4'],
    Abmaj7: ['Ab1', 'G3', 'C4', 'Eb4'],
    G7: ['G1', 'F3', 'B3', 'D4'],
  },
  sections: [
    { name: 'the sample', bars: 4, prog: PROG, parts: { keys: STABS } },
    { name: 'beat drops', bars: 8, prog: PROG, parts: { keys: STABS, bass: BASS }, drums: BREAK, fill: FILL },
    { name: 'chops', bars: 8, prog: PROG, parts: { keys: STABS, bass: BASS, chop: { notes: CHOP } }, drums: BREAK, fill: FILL },
    { name: 'break', bars: 4, prog: PROG, parts: { keys: STABS, chop: { notes: CHOP } }, drums: { hat: BREAK.hat } },
    { name: 'chops, again', bars: 8, prog: PROG, parts: { keys: STABS, bass: BASS, chop: { notes: CHOP } }, drums: BREAK, fill: FILL },
    { name: 'tape out', bars: 4, prog: PROG, parts: { keys: STABS } },
  ],
};

})();

tracks["dusty-records"] = (() => {
// Dusty Records — lofi in C# minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a vibes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['C#m9', 'F#m9', 'B9', 'Emaj9'];
const PROG_B = ['Amaj9', 'G#7b9', 'C#m9', 'F#m9', 'Emaj9', 'B9', 'Amaj7', 'G#7b9'];

const THEME = [
  [[0, 'G#5', 2], [2, 'B5', 2], [4, 'G#5', 4], [8, 'B5', 4], [12, 'B5', 4]],
  [[0, 'A5', 4], [4, 'B5', 4], [8, 'A5', 8]],
  [[0, 'A5', 6], [6, 'B5', 2], [8, 'B5', 8]],
  [[0, 'B5', 4], [4, 'G#5', 4], [8, 'E5', 4], [12, 'D#5', 4]],
];
const BRIDGE = [
  [[0, 'A5', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'A5', 8]],
  [[0, 'G#5', 4], [4, 'A5', 4], [8, 'B5', 4], [12, 'G#5', 4]],
  [[0, 'G#5', 4], [4, 'F#5', 4], [8, 'D#5', 4], [12, 'C#5', 4]],
  [[0, 'C#5', 2], [2, 'A4', 2], [4, 'B4', 4], [8, 'G#4', 4], [12, 'A4', 4]],
  [[0, 'G#4', 4], [4, 'G#4', 4], [8, 'A4', 4], [12, 'B4', 4]],
  [[0, 'B4', 4], [4, 'D#5', 2], [6, 'F#5', 2], [8, 'F#5', 8]],
  [[0, 'E5', 4], [4, 'C#5', 4], [8, 'B4', 4], [12, 'A4', 4]],
  [[0, 'G#4', 2], [2, 'B4', 2], [4, 'C#5', 4], [8, 'A4', 4], [12, 'G#4', 4]],
];

return {
  id: 'dusty-records',
  title: 'Dusty Records',
  mood: ['lofi', 'crate-digging'],
  use: 'record shop, collection menu, vinyl corner',
  key: 'C# minor',
  bpm: 75,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.8, tone: 4300, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.12, env: [0.004, 0.9, 0.25, 0.3], level: 0.34, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    'C#m9': ['C#2', 'E3', 'G#3', 'B3', 'D#4'],
    'F#m9': ['F#2', 'A3', 'C#4', 'E4', 'G#4'],
    B9: ['B1', 'D#3', 'F#3', 'A3', 'C#4'],
    Emaj9: ['E2', 'G#3', 'B3', 'D#4', 'F#4'],
    Amaj9: ['A1', 'C#4', 'E4', 'G#4', 'B4'],
    'G#7b9': ['G#1', 'C4', 'D#4', 'F#4', 'A4'],
    Amaj7: ['A1', 'C#4', 'E4', 'G#4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["elevator-to-the-40th"] = (() => {
// Elevator to the 40th — a 6/8 lounge shuffle in Eb: sliding fretless bass, vibes, a swelling string pad and a little bell for every floor.

const KEYS = { comp: [[0, 3, 0.7], [6, 3, 0.6]], strum: 0.012 };
const PAD = { comp: [[0, 12, 0.7]] };
const BASS = [
  [[0, 'Eb2', 4], [6, 'Bb2', 3], [9, 'Eb3', 3]],
  [[0, 'Ab1', 4], [6, 'Eb2', 3], [9, 'Ab2', 3]],
  [[0, 'G1', 4], [6, 'D2', 3], [9, 'G2', 3]],
  [[0, 'F1', 4], [6, 'C2', 3], [9, 'F2', 3]],
  [[0, 'Bb1', 4], [6, 'F2', 3], [9, 'Bb2', 3]],
  [[0, 'Eb2', 4], [6, 'Bb2', 3], [9, 'G2', 3]],
];
const VIBES = [
  [[0, 'G5', 6], [6, 'A5', 3], [9, 'Bb5', 3]],
  [[0, 'C6', 6], [6, 'Bb5', 3], [9, 'G5', 3]],
  [[0, 'F5', 3], [3, 'G5', 3], [6, 'Bb5', 6]],
  [[0, 'Ab5', 6], [6, 'G5', 3], [9, 'F5', 3]],
  [[0, 'D5', 3], [3, 'F5', 3], [6, 'Ab5', 6]],
  [[0, 'G5', 12]],
];
const DING = [[[0, 'Bb6', 12]], [], [], [], [], []];
const SWAY = { kick: 'X...........', snare: '......x.....', hat: 'x.x.x.x.x.x.' };
const IDLE = { hat: 'x...x...x...' };

return {
  id: 'elevator-to-the-40th',
  title: 'Elevator to the 40th',
  mood: ['lofi', 'lounge'],
  use: 'hotel lobby, skyscraper level, quiet ascent, loading between floors',
  key: 'Eb lydian',
  bpm: 92,
  stepsPerBar: 12,
  swing: 0.16,
  humanize: 0.01,
  master: { wobble: true, crackle: 0.15, tone: 6400, drive: 1.1, duck: 0.15, reverb: 0.55, reverbTime: 2.4, echoSteps: 3, drumTone: 7500 },
  kit: {
    kick: { from: 95, to: 52, sweep: 0.07, decay: 0.24, level: 1.057 },
    snare: { freq: 3000, q: 0.6, level: 0.381, decay: 0.12, body: 200, bodyLevel: 0.06, late: 0.006 },
    hat: { freq: 6800, level: 0.148, decay: 0.04 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.8, indexDecay: 0.5, decay: 1.2, sustain: 0.25, release: 0.4, level: 0.2, tremolo: 0.2, tremoloRate: 4, reverb: 0.35, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth' }, { wave: 'sawtooth', detune: 12 }], cutoff: 1100, env: [1.3, 0.8, 0.85, 1.6], level: 0.08, vibrato: { rate: 5, depth: 0.003, delay: 0.8 }, reverb: 0.7 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.6 }], cutoff: 700, env: [0.01, 0.4, 0.6, 0.12], level: 0.145, glide: { from: -2, time: 0.08 } },
    vibes: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.2, tremolo: 0.5, tremoloRate: 5, reverb: 0.5, echo: 0.25, duck: true },
    ding: { type: 'epiano', ratio: 5, index: 0.3, indexDecay: 0.4, decay: 2.5, sustain: 0.02, release: 1.5, level: 0.217, reverb: 0.7, echo: 0.2 },
  },
  chords: {
    Ebmaj7s11: ['Eb2', 'Bb3', 'D4', 'G4', 'A4'],
    Abmaj9: ['Ab1', 'G3', 'Bb3', 'C4', 'Eb4'],
    Gm9: ['G1', 'F3', 'A3', 'Bb3', 'D4'],
    Fm7: ['F2', 'Eb3', 'Ab3', 'C4'],
    Bb9: ['Bb1', 'Ab3', 'D4', 'F4', 'C5'],
  },
  sections: [
    { name: 'lobby', bars: 6, prog: ['Ebmaj7s11', 'Abmaj9', 'Gm9', 'Fm7', 'Bb9', 'Ebmaj7s11'], parts: { keys: KEYS, pad: PAD } },
    { name: 'ride up', bars: 12, prog: ['Ebmaj7s11', 'Abmaj9', 'Gm9', 'Fm7', 'Bb9', 'Ebmaj7s11'], parts: { keys: KEYS, bass: { notes: BASS } }, drums: SWAY },
    { name: 'floor 40', bars: 12, prog: ['Ebmaj7s11', 'Abmaj9', 'Gm9', 'Fm7', 'Bb9', 'Ebmaj7s11'], parts: { keys: KEYS, bass: { notes: BASS }, vibes: { notes: VIBES }, ding: { notes: DING } }, drums: SWAY },
    { name: 'sky lounge', bars: 6, prog: ['Ebmaj7s11', 'Abmaj9', 'Gm9', 'Fm7', 'Bb9', 'Ebmaj7s11'], parts: { pad: PAD, vibes: { notes: VIBES } }, drums: IDLE },
    { name: 'ride down', bars: 12, prog: ['Ebmaj7s11', 'Abmaj9', 'Gm9', 'Fm7', 'Bb9', 'Ebmaj7s11'], parts: { keys: KEYS, pad: PAD, bass: { notes: BASS }, vibes: { notes: VIBES, octave: -1 } }, drums: SWAY },
  ],
};

})();

tracks["event-horizon"] = (() => {
// Event Horizon — an original cinematic cue in A minor, in the spirit of big space-epic scores: a slow pipe-organ arpeggio in 6/8,
// a string pad that swells, a long horn theme and a timpani-driven climax that falls back into silence. The notes are original.

const ARP_A = { arp: '0.1.2.3.4.3.', len: 2.2 };
const ARP_B = { arp: '0.2.4.3.2.1.', len: 2.2 };
const PAD = { comp: [[0, 12, 0.8]] };
const SUB = { line: [[0, 0, 12, 1]] };

const THEME = [
  [[0, 'E5', 6], [6, 'A5', 6]],
  [[0, 'C6', 6], [6, 'A5', 6]],
  [[0, 'G5', 6], [6, 'E5', 6]],
  [[0, 'D5', 12]],
];
const HIGH = [
  [[0, 'A5', 6], [6, 'E6', 6]],
  [[0, 'F6', 6], [6, 'E6', 6]],
  [[0, 'C6', 4], [4, 'D6', 4], [8, 'E6', 4]],
  [[0, 'D6', 12]],
];
const TIMP = { tom: 'l.....l.....', kick: 'X...........' };
const RISE = {
  tom: ['l.....l.....', 'l..l..l..l..', 'l.l.l.l.l.l.', 'llllllllllll'],
  riser: ['X...........', '............', '............', '............'],
};
const PEAK = { tom: 'l.....l..m..', kick: 'X.....x.....', crash: ['X...........', '............'] };
const PROG = ['Am', 'F', 'C', 'G'];

return {
  id: 'event-horizon',
  title: 'Event Horizon',
  mood: ['epic', 'cinematic'],
  use: 'space travel, wormhole, planet landing, an emotional final scene',
  key: 'A minor',
  bpm: 120,
  displayBpm: 80,
  stepsPerBar: 12,
  humanize: 0.004,
  master: { tone: 8500, drive: 1.05, duck: 0, reverb: 0.7, reverbTime: 3.6, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 70, to: 38, sweep: 0.08, decay: 0.55, level: 0.6 },
    tom: { from: 95, to: 62, decay: 0.55, level: 0.6, skin: 0.1 },
    crash: { freq: 4500, level: 0.22, decay: 3.2 },
    riser: { len: 4, level: 0.14, from: 250, to: 9000 },
  },
  instruments: {
    organ: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.5 }, { wave: 'sine', octave: 2, gain: 0.22 }, { wave: 'triangle', octave: -1, gain: 0.35 }], cutoff: 4500, env: [0.03, 0.1, 0.9, 0.2], level: 0.14, reverb: 0.75, echo: 0.12, gate: 1 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }, { wave: 'triangle', octave: -1, gain: 0.5 }], cutoff: 1300, env: [1.4, 1, 0.85, 1.6], level: 0.11, reverb: 0.8 },
    horn: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4, detune: 5 }], cutoff: 1500, filterEnv: 900, filterDecay: 0.25, env: [0.12, 0.3, 0.85, 0.35], level: 0.3, vibrato: { rate: 5, depth: 0.004, delay: 0.5 }, reverb: 0.65, gate: 0.97 },
    sub: { type: 'synth', wave: 'sine', env: [0.6, 1, 0.9, 1], level: 0.12 },
  },
  chords: {
    Am: ['A1', 'A3', 'E4', 'A4', 'C5', 'E5'],
    F: ['F1', 'A3', 'C4', 'F4', 'A4', 'C5'],
    C: ['C2', 'G3', 'C4', 'E4', 'G4', 'C5'],
    G: ['G1', 'G3', 'D4', 'G4', 'B4', 'D5'],
  },
  sections: [
    { name: 'orbit', bars: 8, prog: PROG, parts: { organ: ARP_A } },
    { name: 'drift', bars: 8, prog: PROG, parts: { organ: ARP_B, pad: PAD, sub: SUB } },
    { name: 'ascent', bars: 8, prog: PROG, parts: { organ: ARP_A, pad: PAD, sub: SUB, horn: { notes: THEME } }, drums: TIMP },
    { name: 'rising', bars: 4, prog: PROG, parts: { organ: ARP_B, pad: PAD, sub: SUB }, drums: RISE },
    { name: 'horizon', bars: 8, prog: PROG, parts: { organ: ARP_A, pad: PAD, sub: SUB, horn: { notes: HIGH } }, drums: PEAK },
    { name: 'silence', bars: 4, prog: PROG, parts: { organ: ARP_B } },
  ],
};

})();

tracks["every-light-left-on"] = (() => {
// Every Light Left On — an ending theme: felt piano alone, then harp, horn and strings. The whole tune climbs from C to D for the last chorus.

// a bar is 'note/length ...': '.' rests, '!' is louder, '-' softer, '/4+8' rings on 8 steps into the next bar
const line = (steps, vel, ...bars) => bars.map(b => {
  let at = 0;
  const out = [];
  for (const x of b.split(' ')) {
    const [, note, len, over, mark] = /^([^/]+)\/(\d+)(?:\+(\d+))?([!-]?)$/.exec(x);
    if (note !== '.') out.push([at, note, +len + +(over || 0), vel + (mark === '!' ? 0.15 : mark === '-' ? -0.18 : 0)]);
    at += +len;
  }
  if (at !== steps) throw new Error('Bar is ' + at + ' steps, not ' + steps + ': ' + b);
  return out;
});

const TUNE_C = line(16, 0.72,
  'G4/4 C5/4 E5/6! D5/2-', 'D5/8 B4/4 G4/4-', 'A4/4 C5/4 E5/6! C5/2-', 'A5/6! G5/2- F5/8',
  'G5/8 E5/4 C5/4-', 'F5/6! E5/2- C5/8', 'D5/4 F5/4 A5/4! F5/4', 'G5/8 D5/8-');
const TUNE_D = line(16, 0.8, // the same tune a whole step up
  'A4/4 D5/4 F#5/6! E5/2-', 'E5/8 C#5/4 A4/4-', 'B4/4 D5/4 F#5/6! D5/2-', 'B5/6! A5/2- G5/8',
  'A5/8 F#5/4 D5/4-', 'G5/6! F#5/2- D5/8', 'E5/4 G5/4 B5/4! G5/4', 'A5/8 E5/8-');
const HORN = line(16, 0.72,
  'E4/8 C4/4 E4/4', 'F4/8! C4/8-', 'E4/6 F4/2- G4/8!', 'D4/14 ./2', 'E4/8 A4/8!', 'A4/6! G4/2- F4/8', 'D4/8 F4/8', 'E4/8 A4/8!');
const HORN_D = line(16, 0.62, // under the last chorus
  'F#4/16', 'E4/12 C#4/4', 'D4/12 F#4/4', 'G4/16', 'F#4/12 A4/4', 'G4/12 D4/4', 'E4/8 G4/8', 'E4/16');
const pad = (...bars) => bars.map(b => b.split(' ').map(n => [0, n, 15.5, 0.65]));
const PAD_C = pad('E4 G4', 'D4 G4', 'C4 E4', 'C4 F4', 'C4 G4', 'A3 F4', 'A3 F4', 'B3 G4');
const PAD_H = pad('C4 A4', 'C4 A4', 'C4 G4', 'B3 G4', 'C4 A4', 'C4 A4', 'D4 Bb4', 'C#4 A4');
const PAD_D = pad('D4 A4', 'C#4 A4', 'D4 B4', 'D4 B4', 'D4 A4', 'D4 B4', 'E4 B4', 'C#4 A4');
const HARP = { arp: '0.1.2.3.4.3.2.1.', len: 8, vel: 0.55 };
const HARP_UP = { arp: '0123456754321210', len: 8, vel: 0.5 };
const ROOT = { line: [[0, 0, 15, 0.75]] };
const WALK = { line: [[0, 0, 7, 0.85], [8, 0, 4, 0.65], [12, 12, 4, 0.5]] };
const A = ['C', 'GB', 'Am', 'F', 'CE', 'F', 'Dm', 'G'];
const H = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Bb', 'A'];
const D = ['D', 'AC', 'Bm', 'Gx', 'DF', 'Gx', 'Em', 'A'];
const HEART = { kick: 'X.......x.......' };
const FULL = { kick: ['X.....x.X.......', 'X.....x.X.....x.'], snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' };

return {
  id: 'every-light-left-on',
  title: 'Every Light Left On',
  mood: ['epic', 'ending'],
  use: 'credits, coming home, final cutscene, looking back over the map',
  key: 'C major to D major',
  bpm: 80,
  humanize: 0.006,
  feel: { snare: 0.008, loose: 0.004 },
  master: { tone: 9500, drive: 1.05, duck: 0.9, reverb: 1.5, reverbTime: 3, reverbDamp: 0.6, drumTone: 6000, level: 0.94 },
  kit: { dusty: true, kick: { level: 0.3, tune: 0.85, room: 0.3 }, snare: { level: 0.24, room: 0.6, tune: 0.9 }, hat: { level: 0.05 }, crash: { level: 0.1, decay: 2.4 }, riser: { len: 1, level: 0.05 } },
  instruments: {
    piano: { type: 'felt', level: 0.6, hard: 0.55, hammer: 0.5, cutoff: 6500, release: 0.35, loose: 0.007, spread: 0.3, reverb: 0.4 },
    harp: { type: 'pluck', level: 0.46, damp: 0.12, bright: 0.45, pick: 0.45, ring: 6, cutoff: 6000, release: 0.5, loose: 0.004, pan: -0.3, spread: 0.4, reverb: 0.5, finger: 0.2, body: [[180, 4, 0.6], [360, 5, 0.4]] },
    horn: { type: 'wind', roll: 0.5, air: 0.03, vib: 5, attack: 0.1, level: 0.3, cutoff: 2600, release: 0.16, loose: 0.01, pan: -0.2, reverb: 0.8 },
    violins: { type: 'bow', players: 5, dark: 0.05, vib: 15, attack: 0.12, air: 0.03, level: 0.32, cutoff: 6500, release: 0.18, loose: 0.01, reverb: 0.6 },
    violas: { type: 'bow', players: 4, dark: 0.1, vib: 10, attack: 0.4, air: 0.03, level: 0.15, cutoff: 3200, release: 0.3, reverb: 0.6 },
    cellos: { type: 'bow', players: 3, dark: 0.12, vib: 9, attack: 0.14, air: 0.03, level: 0.24, cutoff: 1800, release: 0.2, reverb: 0.4 },
  },
  chords: {
    C: ['C2', 'C3', 'G3', 'C4', 'E4', 'G4'], GB: ['B1', 'G3', 'B3', 'D4', 'G4', 'B4'], Am: ['A1', 'A2', 'E3', 'A3', 'C4', 'E4'], F: ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], CE: ['E2', 'C3', 'G3', 'C4', 'E4', 'G4'],
    Dm: ['D2', 'D3', 'A3', 'D4', 'F4', 'A4'], G: ['G1', 'D3', 'G3', 'B3', 'D4', 'G4'], Bb: ['Bb1', 'D3', 'F3', 'Bb3', 'D4', 'F4'], A: ['A1', 'E3', 'A3', 'C#4', 'E4', 'A4'],
    D: ['D2', 'D3', 'A3', 'D4', 'F#4', 'A4'], AC: ['C#2', 'A3', 'C#4', 'E4', 'A4', 'C#5'], Bm: ['B1', 'B2', 'F#3', 'B3', 'D4', 'F#4'], Gx: ['G1', 'D3', 'G3', 'B3', 'D4', 'G4'], DF: ['F#1', 'D3', 'A3', 'D4', 'F#4', 'A4'], Em: ['E2', 'E3', 'B3', 'E4', 'G4', 'B4'],
  },
  sections: [
    { name: 'one window', bars: 8, prog: A, parts: { piano: { notes: TUNE_C, line: ROOT.line } } },
    { name: 'the next one', bars: 8, prog: A, parts: { piano: { notes: TUNE_C, line: ROOT.line }, harp: HARP, violas: { notes: PAD_C } } },
    { name: 'the street', bars: 8, prog: H, parts: { horn: { notes: HORN }, harp: HARP, violas: { notes: PAD_H }, cellos: ROOT }, drums: HEART, fill: { riser: 'X...............' } },
    { name: 'every light', bars: 8, prog: D, parts: { violins: { notes: TUNE_D }, piano: { notes: TUNE_D }, horn: { notes: HORN_D }, harp: HARP_UP, violas: { notes: PAD_D }, cellos: WALK }, drums: { ...FULL, crash: ['X...............', ...Array(7).fill('................')] } },
    { name: 'every light, from the hill', bars: 8, prog: D, parts: { violins: { notes: TUNE_D }, horn: { notes: HORN_D }, harp: HARP_UP, violas: { notes: PAD_D }, cellos: WALK }, drums: FULL },
    { name: 'left on', bars: 4, prog: ['D', 'Bm', 'Gx', 'G'], parts: { piano: { notes: line(16, 0.55, 'F#5/6 E5/2 D5/8', 'B4/4 D5/4 F#5/8', 'D5/12 B4/4', 'G4/16'), line: ROOT.line }, violas: { notes: pad('D4 A4', 'D4 F#4', 'D4 G4', 'B3 D4') }, harp: { ...HARP, vel: 0.4 } } },
  ],
};

})();

tracks["fault-line"] = (() => {
// Fault Line — dubstep in F minor, 140 half-time. Wobble bass faked with re-triggered filter sweeps on a triplet-ish grid.

const WOB = { line: ['0.0.0.000.0.0000', '0...0.0.000.c.00', '0.0.0.000.0.0000', '5.5.5.555.3.3333'], len: 0.9 };
const SUB = { line: [[0, 0, 16, 1]] };
const PAD = { comp: [[0, 16, 0.7]] };
const BELLS = [
  [[0, 'C6', 2], [2, 'Ab5', 2], [4, 'F5', 4], [8, 'G5', 2], [10, 'Ab5', 2], [12, 'C6', 4]],
  [[0, 'Db6', 4], [4, 'C6', 4], [8, 'Ab5', 8]],
];
const HALF = { kick: 'X.........X.....', snare: '........X.......', hat: 'x.x.x.x.x.x.x.x.' };
const BUILD = { snare: ['x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx', 'XXXXXXXXXXXXXXXX'], riser: ['X...............', '................', '................', '................'] };
const PROG = ['Fm', 'Db', 'Fm', 'C'];

return {
  id: 'fault-line',
  title: 'Fault Line',
  mood: ['dubstep', 'heavy'],
  use: 'boss phase two, mech fight, cyber arena',
  key: 'F minor',
  bpm: 140,
  humanize: 0,
  master: { tone: 12000, drive: 1.6, duck: 0.6, reverb: 0.4, reverbTime: 2.2, drumTone: 13000 },
  kit: {
    kick: { from: 160, to: 45, sweep: 0.04, decay: 0.25, level: 1 },
    snare: { freq: 1700, q: 0.6, level: 0.6, decay: 0.2, body: 190, bodyLevel: 0.35, late: 0 },
    hat: { freq: 9000, level: 0.06, decay: 0.03 },
    riser: { len: 4, level: 0.15, from: 300, to: 11000 },
  },
  instruments: {
    wob: { volume: 0.29, type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'square', detune: 8 }], cutoff: 200, filterEnv: 2600, filterDecay: 0.09, q: 6, env: [0.003, 0.1, 0.8, 0.03], level: 0.25, dist: 3, cab: 4000, duck: true },
    sub: { type: 'synth', wave: 'sine', env: [0.01, 0.5, 0.9, 0.1], level: 0.15, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1200, env: [0.6, 1, 0.8, 1], level: 0.06, reverb: 0.7, duck: true },
    bells: { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.6, sustain: 0.1, release: 0.6, level: 0.25, reverb: 0.5, echo: 0.3 },
  },
  chords: {
    Fm: ['F1', 'F3', 'Ab3', 'C4'],
    Db: ['Db2', 'F3', 'Ab3', 'Db4'],
    C: ['C2', 'E3', 'G3', 'C4'],
  },
  sections: [
    { name: 'tremor', bars: 4, prog: PROG, parts: { pad: PAD, bells: { notes: BELLS } } },
    { name: 'build', bars: 4, prog: PROG, parts: { pad: PAD, bells: { notes: BELLS } }, drums: BUILD },
    { name: 'drop', bars: 8, prog: PROG, parts: { wob: WOB, sub: SUB }, drums: HALF },
    { name: 'calm', bars: 4, prog: PROG, parts: { pad: PAD, bells: { notes: BELLS } }, drums: { hat: HALF.hat } },
    { name: 'drop, again', bars: 8, prog: PROG, parts: { wob: WOB, sub: SUB, bells: { notes: BELLS, octave: 1 } }, drums: HALF },
  ],
};

})();

tracks["fishbowl"] = (() => {
// Fishbowl — lofi in A major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a musicbox melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Amaj9', 'F#m9', 'Dmaj9', 'E9'];
const PROG_B = ['Dmaj9', 'E9', 'C#m7', 'F#m9', 'Bm7', 'E9', 'Amaj9', 'E9'];

const THEME = [
  [[0, 'C#6', 4], [4, 'E6', 4], [8, 'A5', 8]],
  [[0, 'A5', 4], [4, 'C#6', 4], [8, 'F#5', 8]],
  [[0, 'D6', 4], [4, 'A5', 4], [8, 'F#5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E6', 8]],
];
const BRIDGE = [
  [[0, 'A5', 4], [4, 'C#6', 4], [8, 'F#5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'D6', 8]],
  [[0, 'B5', 4], [4, 'G#5', 4], [8, 'E5', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'C#6', 8]],
  [[0, 'D6', 4], [4, 'B5', 4], [8, 'F#5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'C#6', 4], [4, 'A5', 4], [8, 'E5', 8]],
  [[0, 'B5', 8], [8, 'G#5', 8]],
];

return {
  id: 'fishbowl',
  title: 'Fishbowl',
  mood: ['lofi', 'dreamy'],
  use: 'aquarium level, lazy afternoon, shop window',
  key: 'A major',
  bpm: 77,
  swing: 0.17,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.55, tone: 4400, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.255, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Amaj9: ['A1', 'G#3', 'B3', 'C#4', 'E4'],
    'F#m9': ['F#1', 'E3', 'A3', 'C#4', 'G#4'],
    Dmaj9: ['D2', 'F#3', 'A3', 'C#4', 'E4'],
    E9: ['E2', 'D3', 'G#3', 'B3', 'F#4'],
    Bm7: ['B1', 'A3', 'D4', 'F#4', 'A4'],
    'C#m7': ['C#2', 'B3', 'E4', 'G#4', 'B4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["flea-market-dusk"] = (() => {
// Flea Market Dusk — a lofi klezmer-style dance in D phrygian dominant: an oom-pah bass, off-beat accordion, a breathy clarinet tune full of the flat second, and a tambourine.

const ACC = { comp: [[2, 2, 0.7], [6, 2, 0.7], [10, 2, 0.7], [14, 2, 0.7]], strum: 0.01 };
const BASS = [
  [[0, 'D2', 3], [8, 'A2', 3]],
  [[0, 'G1', 3], [8, 'D2', 3]],
  [[0, 'D2', 3], [8, 'A2', 3]],
  [[0, 'A1', 3], [8, 'E2', 3]],
];
const BASS_B = [
  [[0, 'Eb2', 3], [8, 'Bb2', 3]],
  [[0, 'D2', 3], [8, 'A2', 3]],
  [[0, 'G1', 3], [8, 'D2', 3]],
  [[0, 'A1', 3], [8, 'E2', 3]],
];
const TUNE = [
  [[0, 'A4', 2], [2, 'Bb4', 2], [4, 'A4', 2], [6, 'F#4', 2], [8, 'D5', 8]],
  [[0, 'Bb4', 4], [4, 'G4', 4], [8, 'A4', 4], [12, 'Bb4', 4]],
  [[0, 'A4', 2], [2, 'Bb4', 2], [4, 'C5', 2], [6, 'Bb4', 2], [8, 'A4', 4], [12, 'F#4', 4]],
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'C#5', 2], [8, 'A4', 8]],
  [[0, 'D5', 2], [2, 'Eb5', 2], [4, 'F#5', 4], [8, 'E5', 4], [12, 'D5', 4]],
  [[0, 'D5', 4], [4, 'Bb4', 4], [8, 'G4', 8]],
  [[0, 'F#4', 2], [2, 'G4', 2], [4, 'A4', 4], [8, 'Bb4', 4], [12, 'A4', 4]],
  [[0, 'G4', 4], [4, 'A4', 4], [8, 'D5', 8]],
];
const POLKA = { kick: 'X.......X.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' };
const TAMB = { hat: 'x.x.x.x.x.x.x.x.' };

return {
  id: 'flea-market-dusk',
  title: 'Flea Market Dusk',
  mood: ['lofi', 'klezmer'],
  use: 'old-town market, street musicians, dusty trade hub, festival evening',
  key: 'D phrygian dominant',
  bpm: 96,
  swing: 0.12,
  humanize: 0.014,
  master: { wobble: true, crackle: 0.45, tone: 5200, drive: 1.3, duck: 0.1, reverb: 0.4, reverbTime: 1.7, echoSteps: 3, drumTone: 8000 },
  kit: {
    kick: { from: 100, to: 52, sweep: 0.07, decay: 0.25, level: 0.666 },
    snare: { freq: 2400, q: 0.6, level: 0.244, decay: 0.12, body: 200, bodyLevel: 0.08, late: 0 },
    hat: { freq: 7500, level: 0.111, decay: 0.05 },
  },
  instruments: {
    acc: { type: 'synth', oscs: [{ wave: 'square', gain: 0.35 }, { wave: 'sawtooth', gain: 0.3, detune: 8 }, { wave: 'sine', octave: 1, gain: 0.3 }], cutoff: 1700, env: [0.01, 0.08, 0.75, 0.08], level: 0.238, tremolo: 0.25, tremoloRate: 6, reverb: 0.3, gate: 0.6 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.292 },
    clarinet: { type: 'synth', oscs: [{ wave: 'square', gain: 0.5 }, { wave: 'triangle' }], cutoff: 1700, env: [0.04, 0.2, 0.8, 0.15], level: 0.142, vibrato: { rate: 5.5, depth: 0.009, delay: 0.25 }, breath: { level: 0.05, freq: 2.5, q: 2 }, glide: { from: -1, time: 0.04 }, reverb: 0.35, echo: 0.15, gate: 0.9 },
  },
  chords: {
    Dmaj: ['D2', 'A3', 'D4', 'F#4', 'A4'],
    Gm: ['G1', 'Bb3', 'D4', 'G4'],
    A7: ['A1', 'G3', 'C#4', 'E4', 'A4'],
    Ebmaj: ['Eb2', 'Bb3', 'Eb4', 'G4'],
  },
  sections: [
    { name: 'market opens', bars: 4, prog: ['Dmaj', 'Gm', 'Dmaj', 'A7'], parts: { acc: ACC } },
    { name: 'oom-pah', bars: 8, prog: ['Dmaj', 'Gm', 'Dmaj', 'A7'], parts: { acc: ACC, bass: { notes: BASS } }, drums: POLKA },
    { name: 'tune', bars: 8, prog: ['Dmaj', 'Gm', 'Dmaj', 'A7'], parts: { acc: ACC, bass: { notes: BASS }, clarinet: { notes: TUNE } }, drums: POLKA },
    { name: 'intermezzo', bars: 4, prog: ['Ebmaj', 'Dmaj', 'Gm', 'A7'], parts: { acc: ACC, bass: { notes: BASS_B } }, drums: TAMB },
    { name: 'tune, again', bars: 8, prog: ['Dmaj', 'Gm', 'Dmaj', 'A7'], parts: { acc: ACC, bass: { notes: BASS }, clarinet: { notes: TUNE } }, drums: POLKA },
    { name: 'stalls close', bars: 4, prog: ['Dmaj', 'Gm', 'Dmaj', 'A7'], parts: { acc: ACC } },
  ],
};

})();

tracks["fog-station"] = (() => {
// Fog Station — ambient lofi with a slow pad, sparse bells and a bed of rain noise, in F major.

const COMP = { comp: [[0, 16, 0.9]], strum: 0.02 };
const BASS_A = [
  [[0, 'F2', 16, 0.8]],
  [[0, 'D2', 16, 0.8]],
  [[0, 'Bb1', 16, 0.8]],
  [[0, 'A1', 16, 0.8]],
  [[0, 'F2', 16, 0.8]],
  [[0, 'D2', 16, 0.8]],
  [[0, 'Bb1', 16, 0.8]],
  [[0, 'A1', 16, 0.8]],
];
const BASS_B = [
  [[0, 'F2', 16, 0.8]],
  [[0, 'Db2', 16, 0.8]],
  [[0, 'Bb1', 16, 0.8]],
  [[0, 'Eb2', 16, 0.8]],
  [[0, 'F2', 16, 0.8]],
  [[0, 'Db2', 16, 0.8]],
  [[0, 'Bb1', 16, 0.8]],
  [[0, 'Eb2', 16, 0.8]],
];
const LEAD_A = [
  [[0, 'F5', 12], [12, 'E5', 4]],
  [[0, 'A5', 12], [12, 'F5', 4]],
  [[4, 'A5', 4], [10, 'G5', 6]],
  [[0, 'E5', 6], [6, 'G5', 2], [8, 'F5', 8]],
  [[0, 'E5', 8], [8, 'C5', 8]],
  [[0, 'D5', 8], [8, 'C5', 8]],
  [[0, 'F5', 6], [8, 'D5', 8]],
  [[0, 'C5', 6], [6, 'D5', 2], [8, 'C5', 8]],
];
const LEAD_B = [
  [[0, 'C5', 8], [8, 'F5', 8]],
  [[0, 'C5', 8], [8, 'F5', 8]],
  [[0, 'F5', 8], [10, 'G5', 4]],
  [[0, 'F5', 4], [4, 'Bb5', 4], [8, 'C6', 8]],
  [[0, 'F5', 6], [8, 'C6', 8]],
  [[0, 'F5', 6], [8, 'C6', 8]],
  [[4, 'Bb5', 4], [10, 'D6', 6]],
  [[0, 'Bb5', 4], [4, 'Bb5', 4], [8, 'C6', 8]],
];
const GROOVE = { hat: 'x.xxx.xx.xxxx.x.' };
const SOFT = { hat: 'x.x...x...x...x.' };
const BRK = { hat: 'x.xxx.xx.xxxx.x.' };
const FULL = { hat: 'x.xxx.xx.xxxx.x.' };

return {
  id: 'fog-station',
  title: 'Fog Station',
  mood: ['lofi', 'ambient'],
  use: 'empty platform, sleep menu, foggy town',
  key: 'F major',
  bpm: 50,
  swing: 0.0,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.53, tone: 4395, drive: 1.01, duck: 0, reverb: 0.81, reverbTime: 3.51, drumTone: 10113, echoSteps: 3 },
  kit: {
    kick: { from: 90, to: 48, sweep: 0.07, decay: 0.3, level: 2.42 },
    snare: { freq: 2400, q: 0.6, level: 0.968, decay: 0.12, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 4000, level: 0.242, decay: 0.1 },
    clap: { freq: 1500, level: 1.21, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.1, tremolo: 0.1, tremoloRate: 0.3, reverb: 0.85, echo: 0.2 },
    bass: { type: 'synth', wave: 'sine', env: [0.5, 1, 0.9, 1], level: 0.195 },
    lead: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.314, tremolo: 0.5, tremoloRate: 5.01, reverb: 0.5, echo: 0.25, duck: true },
  },
  chords: {
    'Fmaj9': ['F2', 'A3', 'C4', 'E4', 'G4'],
    'Dm9': ['D2', 'F3', 'A3', 'C4', 'E4'],
    'Bbmaj7s11': ['Bb1', 'D4', 'F4', 'A4', 'E5'],
    'Am9': ['A1', 'C4', 'E4', 'G4', 'B4'],
    'Fm9': ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    'Dbmaj7': ['Db2', 'F3', 'Ab3', 'C4'],
    'Bbm9': ['Bb1', 'Db4', 'F4', 'Ab4', 'C5'],
    'Ebsus2': ['Eb2', 'F3', 'Bb3', 'Eb4', 'F4'],
  },
  sections: [
    { name: 'first light', bars: 8, prog: ['Fmaj9', 'Dm9', 'Bbmaj7s11', 'Am9', 'Fmaj9', 'Dm9', 'Bbmaj7s11', 'Am9'], parts: { keys: COMP, bass: { notes: BASS_A } } },
    { name: 'drift', bars: 8, prog: ['Fm9', 'Dbmaj7', 'Bbm9', 'Ebsus2', 'Fm9', 'Dbmaj7', 'Bbm9', 'Ebsus2'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_A } }, drums: SOFT },
    { name: 'stillness', bars: 8, prog: ['Fmaj9', 'Dm9', 'Bbmaj7s11', 'Am9', 'Fmaj9', 'Dm9', 'Bbmaj7s11', 'Am9'], parts: { keys: COMP, lead: { notes: LEAD_B } } },
    { name: 'fade', bars: 4, prog: ['Fmaj9', 'Dm9', 'Bbmaj7s11', 'Am9'], parts: { keys: COMP } },
  ],
};

})();

tracks["future-bloom"] = (() => {
// Future Bloom — future bass in Eb: chopped pitched vocal-style chords, a huge supersaw drop, a half-time trap-ish beat, a sweet lead.

const CHOP = { comp: [[0, 2, 1], [3, 1, 0.8], [6, 2, 1], [10, 1, 0.8], [12, 3, 0.9]] };
const SUPER = { comp: [[0, 6, 1], [6, 2, 0.9], [8, 8, 1]] };
const SUB = { line: [[0, 0, 6, 1], [8, 0, 8, 0.9]] };
const HALF = { kick: 'X.........X.....', snare: '........X.......', hat: 'x.x.x.x.xxx.x.x.' };
const BUILD = { snare: ['x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx', 'XXXXXXXXXXXXXXXX'], riser: ['X...............', '................', '................', '................'] };

const LEAD = [
  [[0, 'Bb5', 4], [4, 'G5', 2], [6, 'Eb5', 2], [8, 'F5', 8]],
  [[0, 'Ab5', 4], [4, 'F5', 2], [6, 'C5', 2], [8, 'Eb5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 2], [6, 'Eb6', 2], [8, 'D6', 8]],
  [[0, 'C6', 4], [4, 'Bb5', 4], [8, 'G5', 8]],
];
const PROG = ['Eb', 'Cm', 'Ab', 'Bb'];

return {
  id: 'future-bloom',
  title: 'Future Bloom',
  mood: ['future bass', 'sweet'],
  use: 'festival level, anime opening, victory lap',
  key: 'Eb major',
  bpm: 150,
  humanize: 0,
  master: { tone: 12000, drive: 1.5, duck: 0.65, reverb: 0.5, reverbTime: 2.4, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 44, sweep: 0.05, decay: 0.26, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.55, decay: 0.2, body: 200, bodyLevel: 0.3, late: 0 },
    hat: { freq: 9000, level: 0.07, decay: 0.03 },
    riser: { len: 4, level: 0.15, from: 300, to: 12000 },
  },
  instruments: {
    chop: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }, { wave: 'square', octave: 1, gain: 0.2 }], cutoff: 2800, filterEnv: 2000, filterDecay: 0.12, env: [0.004, 0.12, 0.4, 0.06], level: 0.1, reverb: 0.45, echo: 0.3, pan: -0.2, duck: true },
    super: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -20 }, { wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }, { wave: 'sawtooth', detune: 20 }], cutoff: 5000, env: [0.01, 0.3, 0.85, 0.15], level: 0.045, reverb: 0.4, duck: true },
    sub: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 500, env: [0.01, 0.5, 0.9, 0.1], level: 0.15, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -7 }, { wave: 'square', detune: 7, gain: 0.5 }], cutoff: 4000, env: [0.02, 0.3, 0.85, 0.15], level: 0.19, vibrato: { rate: 5.5, depth: 0.006, delay: 0.3 }, echo: 0.3, reverb: 0.4, gate: 0.92 },
  },
  chords: {
    Eb: ['Eb2', 'Bb3', 'Eb4', 'G4'],
    Cm: ['C2', 'G3', 'C4', 'Eb4'],
    Ab: ['Ab1', 'Eb4', 'Ab4', 'C5'],
    Bb: ['Bb1', 'F4', 'Bb4', 'D5'],
  },
  sections: [
    { name: 'petals', bars: 4, prog: PROG, parts: { chop: CHOP, lead: { notes: LEAD } } },
    { name: 'build', bars: 4, prog: PROG, parts: { chop: CHOP }, drums: BUILD },
    { name: 'bloom', bars: 8, prog: PROG, parts: { super: SUPER, sub: SUB, lead: { notes: LEAD, octave: 1 } }, drums: HALF },
    { name: 'breath', bars: 4, prog: PROG, parts: { chop: CHOP, lead: { notes: LEAD } }, drums: { hat: HALF.hat } },
    { name: 'bloom, again', bars: 8, prog: PROG, parts: { super: SUPER, chop: CHOP, sub: SUB, lead: { notes: LEAD, octave: 1 } }, drums: HALF },
  ],
};

})();

tracks["garden-hose"] = (() => {
// Garden Hose — lofi in D major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a flute melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Dmaj9', 'Gbm7', 'Gmaj9', 'A9'];
const PROG_B = ['Gmaj9', 'A9', 'Gbm7', 'Bm9', 'Em9', 'A9', 'Dmaj9', 'A9'];

const THEME = [
  [[0, 'A5', 4], [4, 'B5', 4], [8, 'A5', 8]],
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'B5', 2], [8, 'A5', 8]],
  [[0, 'Gb5', 4], [4, 'A5', 2], [6, 'B5', 2], [8, 'B5', 8]],
  [[0, 'A5', 2], [2, 'G5', 2], [4, 'E5', 4], [8, 'D5', 4], [12, 'Db5', 4]],
];
const BRIDGE = [
  [[0, 'G5', 6], [6, 'A5', 2], [8, 'G5', 8]],
  [[0, 'G5', 4], [4, 'A5', 4], [8, 'Gb5', 4], [12, 'G5', 4]],
  [[0, 'Gb5', 6], [6, 'G5', 2], [8, 'Gb5', 8]],
  [[0, 'Gb5', 2], [2, 'E5', 2], [4, 'Db5', 4], [8, 'A4', 4], [12, 'A4', 4]],
  [[0, 'G4', 4], [4, 'G4', 2], [6, 'A4', 2], [8, 'B4', 8]],
  [[0, 'A4', 2], [2, 'G4', 2], [4, 'A4', 4], [8, 'Db5', 4], [12, 'Db5', 4]],
  [[0, 'D5', 4], [4, 'Gb5', 4], [8, 'Gb5', 8]],
  [[0, 'E5', 2], [2, 'Gb5', 2], [4, 'E5', 4], [8, 'D5', 4], [12, 'E5', 4]],
];

return {
  id: 'garden-hose',
  title: 'Garden Hose',
  mood: ['lofi', 'summery'],
  use: 'backyard, water play, lazy weekend',
  key: 'D major',
  bpm: 81,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.3, tone: 5400, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.167, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, echo: 0.12, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Dmaj9: ['D2', 'Gb3', 'A3', 'Db4', 'E4'],
    Gbm7: ['Gb2', 'A3', 'Db4', 'E4'],
    Gmaj9: ['G1', 'B3', 'D4', 'Gb4', 'A4'],
    A9: ['A1', 'Db4', 'E4', 'G4', 'B4'],
    Bm9: ['B1', 'D3', 'Gb3', 'A3', 'Db4'],
    Em9: ['E2', 'G3', 'B3', 'D4', 'Gb4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["gear-logic"] = (() => {
// Gear Logic — puzzle music in C: a clockwork marimba ostinato, pizzicato bass, a curious clarinet, wood-block ticks.

const MARIMBA = { arp: ['0213021302130213', '0312031203120312'], len: 0.8 };
const BASS = { line: [[0, 0, 2, 1], [4, 7, 2, 0.8], [8, 0, 2, 0.9], [12, 4, 2, 0.8]] };
const CLOCK = { tom: 'h...m...h...m...', hat: '..x...x...x...x.' };

const CLARINET = [
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'C6', 4], [8, 'B5', 2], [10, 'G5', 2], [12, 'A5', 4]],
  [[0, 'F5', 4], [4, 'A5', 2], [6, 'G5', 2], [8, 'E5', 8]],
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'A5', 4], [8, 'G#5', 2], [10, 'B5', 2], [12, 'D6', 4]],
  [[0, 'C6', 4], [4, 'B5', 4], [8, 'G5', 8]],
];
const PROG = ['C', 'F', 'Dm', 'G'];

return {
  id: 'gear-logic',
  title: 'Gear Logic',
  mood: ['puzzle', 'curious'],
  use: 'puzzle level, workshop, inventory screen',
  key: 'C major',
  bpm: 108,
  humanize: 0.004,
  master: { tone: 8500, drive: 1, duck: 0, reverb: 0.45, reverbTime: 1.8, drumTone: 9000 },
  kit: {
    tom: { from: 900, to: 850, decay: 0.05, level: 0.7, skin: 0.05 },
    hat: { freq: 7000, level: 0.1, decay: 0.02 },
  },
  instruments: {
    marimba: { type: 'epiano', ratio: 4, index: 0.5, indexDecay: 0.05, decay: 0.35, sustain: 0.02, release: 0.2, level: 0.175, reverb: 0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 700, env: [0.003, 0.18, 0.05, 0.1], level: 0.45 },
    clarinet: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'triangle', gain: 0.5 }], cutoff: 1600, env: [0.04, 0.2, 0.85, 0.12], level: 0.2, vibrato: { rate: 5, depth: 0.004, delay: 0.4 }, reverb: 0.4, gate: 0.9, pan: 0.2 },
  },
  chords: {
    C: ['C2', 'C4', 'E4', 'G4', 'C5'],
    F: ['F2', 'F4', 'A4', 'C5', 'F5'],
    Dm: ['D2', 'D4', 'F4', 'A4', 'D5'],
    G: ['G1', 'G4', 'B4', 'D5', 'F5'],
  },
  sections: [
    { name: 'wind up', bars: 4, prog: PROG, parts: { marimba: MARIMBA, bass: BASS }, drums: CLOCK },
    { name: 'think', bars: 8, prog: PROG, parts: { marimba: MARIMBA, bass: BASS, clarinet: { notes: CLARINET } }, drums: CLOCK },
    { name: 'click', bars: 8, prog: PROG, parts: { marimba: { arp: '0123401234012340', len: 0.8 }, bass: BASS, clarinet: { notes: CLARINET, octave: -1 } }, drums: CLOCK },
  ],
};

})();

tracks["glass-ceiling"] = (() => {
// Glass Ceiling — shoegaze in B minor: a wall of detuned, heavily reverbed guitars, a pulsing bass, a floating melody, a steady beat.

const WALL = { comp: [[0, 16, 0.9]] };
const SHIMMER = { arp: '0.1.2.1.0.1.2.1.', len: 3, octave: 1 };
const BASS = { line: [[0, 0, 16, 1]] };
const DRUMS = { kick: 'X.......X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const FILL = { snare: '....X...X.X.XXXX' };

const MELODY = [
  [[0, 'F#5', 8], [8, 'E5', 4], [12, 'D5', 4]],
  [[0, 'B4', 6], [6, 'D5', 2], [8, 'F#5', 8]],
  [[0, 'G5', 8], [8, 'F#5', 4], [12, 'E5', 4]],
  [[0, 'D5', 8], [8, 'C#5', 8]],
];
const PROG = ['Bm', 'G', 'D', 'A'];

return {
  id: 'glass-ceiling',
  title: 'Glass Ceiling',
  mood: ['shoegaze', 'hazy'],
  use: 'dream sequence, rooftop at dawn, emotional beat',
  key: 'B minor',
  bpm: 118,
  humanize: 0.004,
  master: { tone: 6500, drive: 1.5, duck: 0.2, reverb: 1, reverbTime: 4.5, echoSteps: 3, echoFeedback: 0.45, drumTone: 7500 },
  kit: {
    kick: { from: 100, to: 48, sweep: 0.06, decay: 0.28, level: 0.8 },
    snare: { freq: 1600, q: 0.6, level: 0.5, decay: 0.3, body: 190, bodyLevel: 0.25, late: 0.01 },
    hat: { freq: 6000, level: 0.07, decay: 0.04 },
  },
  instruments: {
    wall: { volume: 0.085, type: 'synth', oscs: [{ wave: 'sawtooth', detune: -16 }, { wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'sawtooth', detune: 16 }], cutoff: 1800, env: [0.2, 1, 0.85, 1.2], level: 0.18, dist: 5, cab: 2600, vibrato: { rate: 4, depth: 0.004, delay: 0.5 }, reverb: 0.8, duck: true },
    shimmer: { type: 'epiano', ratio: 3.01, index: 0.5, decay: 1.2, sustain: 0.2, release: 1.2, level: 0.056, reverb: 0.9, echo: 0.5, pan: 0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 400, env: [0.02, 0.5, 0.8, 0.3], level: 0.08, tremolo: 0.3, tremoloRate: 8 },
    melody: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.2, detune: 7 }], cutoff: 2400, env: [0.15, 0.5, 0.85, 0.8], level: 0.17, vibrato: { rate: 5, depth: 0.006, delay: 0.5 }, reverb: 0.9, echo: 0.4 },
  },
  chords: {
    Bm: ['B1', 'B3', 'D4', 'F#4'],
    G: ['G1', 'G3', 'B3', 'D4'],
    D: ['D2', 'D3', 'F#3', 'A3'],
    A: ['A1', 'A3', 'C#4', 'E4'],
  },
  sections: [
    { name: 'haze', bars: 4, prog: PROG, parts: { wall: WALL, shimmer: SHIMMER } },
    { name: 'wall of sound', bars: 8, prog: PROG, parts: { wall: WALL, shimmer: SHIMMER, bass: BASS, melody: { notes: MELODY } }, drums: DRUMS, fill: FILL },
    { name: 'dissolve', bars: 8, prog: PROG, parts: { wall: WALL, shimmer: SHIMMER, melody: { notes: MELODY, octave: 1 } }, drums: { hat: DRUMS.hat } },
  ],
};

})();

tracks["glass-rain"] = (() => {
// Glass Rain — ambient lofi in D lydian with no drums: a slow pad, sparse glassy bells, long sine bass notes and a bed of rain made from soft filtered noise.

const PAD = { comp: [[0, 16, 0.9]] };
const BASS = { line: [[0, 0, 16, 0.8]] };
const BELL = [
  [[0, 'F#5', 8], [10, 'A5', 4]],
  [[2, 'D6', 6], [10, 'B5', 6]],
  [[0, 'G5', 6], [8, 'C#6', 8]],
  [[4, 'F#5', 4], [12, 'D5', 4]],
];
const DRIZZLE = { hat: 'x.xxx.xx.xxxx.x.' };
const POUR = { hat: 'xxxxxxxxxxxxxxxx' };
const PROG = ['Dmaj7', 'Bm9', 'Gmaj7s11', 'Em9'];

return {
  id: 'glass-rain',
  title: 'Glass Rain',
  mood: ['lofi', 'ambient'],
  use: 'rainy window, sleep menu, quiet study, calm exploration',
  key: 'D lydian',
  bpm: 56,
  swing: 0,
  humanize: 0.02,
  master: { wobble: true, crackle: 0.6, tone: 4000, drive: 1, duck: 0, reverb: 0.8, reverbTime: 4, echoSteps: 3, drumTone: 11000 },
  kit: {
    hat: { freq: 4000, level: 0.05, decay: 0.1 },
  },
  instruments: {
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 800, env: [1.5, 1, 0.85, 2], level: 0.07, reverb: 0.8 },
    bell: { type: 'epiano', ratio: 5, index: 0.4, indexDecay: 0.5, decay: 2.5, sustain: 0.1, release: 1.5, level: 0.25, reverb: 0.8, echo: 0.35 },
    bass: { type: 'synth', wave: 'sine', env: [0.4, 1, 0.9, 1], level: 0.14 },
  },
  chords: {
    Dmaj7: ['D2', 'A3', 'C#4', 'F#4', 'A4'],
    Bm9: ['B1', 'A3', 'C#4', 'D4', 'F#4'],
    Gmaj7s11: ['G1', 'B3', 'D4', 'F#4', 'C#5'],
    Em9: ['E2', 'G3', 'B3', 'D4', 'F#4'],
  },
  sections: [
    { name: 'drizzle', bars: 8, prog: PROG, parts: { pad: PAD }, drums: DRIZZLE },
    { name: 'bells', bars: 8, prog: PROG, parts: { pad: PAD, bass: BASS, bell: { notes: BELL } }, drums: DRIZZLE },
    { name: 'downpour', bars: 8, prog: PROG, parts: { pad: PAD, bass: BASS, bell: { notes: BELL, octave: 1 } }, drums: POUR },
    { name: 'clearing', bars: 8, prog: PROG, parts: { pad: PAD, bell: { notes: BELL } } },
  ],
};

})();

tracks["gold-rush"] = (() => {
// Gold Rush — house in A minor. Four on the floor, off-beat bass, syncopated piano stabs, a short hook.

const PIANO = { comp: [[0, 2, 0.9], [3, 2, 0.7], [6, 2, 0.8], [10, 2, 0.7], [12, 2, 0.8]], strum: 0.006 };
const BASS = { line: [[2, 0, 1.5, 1], [6, 0, 1.5, 0.9], [10, 0, 1.5, 1], [14, 12, 1.5, 0.8]] };
const PAD = { comp: [[0, 16, 0.6]] };
const DRUMS = { kick: 'X...X...X...X...', snare: '....X.......X...', hat: 'x.O.x.O.x.O.x.O.' };
const FILL = { snare: '....X.......XxXX' };
const HOOK = [
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'A5', 3], [8, 'G5', 2], [10, 'E5', 2], [12, 'C5', 2], [14, 'D5', 2]],
  [[0, 'E5', 3], [4, 'C5', 2], [6, 'A4', 6]],
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'C6', 3], [8, 'B5', 2], [10, 'G5', 2], [12, 'E5', 2], [14, 'G5', 2]],
  [[0, 'B5', 3], [4, 'A5', 2], [6, 'G5', 6]],
];
const PROG = ['Am7', 'Fmaj7', 'Cmaj7', 'G6'];

return {
  id: 'gold-rush',
  title: 'Gold Rush',
  mood: ['house', 'upbeat'],
  use: 'reward screen, shop, endless runner',
  key: 'A minor',
  bpm: 122,
  humanize: 0.002,
  master: { tone: 9000, drive: 1.3, duck: 0.55, reverb: 0.35, reverbTime: 1.8, drumTone: 11000 },
  kit: {
    kick: { from: 130, to: 45, sweep: 0.06, decay: 0.3, level: 1 },
    snare: { freq: 1600, q: 0.6, level: 0.4, decay: 0.16, body: 180, bodyLevel: 0.03, late: 0 },
    hat: { freq: 8500, level: 0.07, decay: 0.03, open: 0.14 },
  },
  instruments: {
    piano: { type: 'epiano', level: 0.155, index: 2, decay: 0.3, sustain: 0.3, duck: true, reverb: 0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sawtooth', gain: 0.35 }], cutoff: 600, filterEnv: 600, filterDecay: 0.05, env: [0.003, 0.15, 0.7, 0.05], level: 0.275 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'sawtooth', detune: 9 }], cutoff: 1200, env: [0.4, 1, 0.8, 0.8], level: 0.077, reverb: 0.5, duck: true },
    hook: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'square', gain: 0.25 }], cutoff: 3000, env: [0.01, 0.2, 0.7, 0.1], level: 0.225, echo: 0.3, reverb: 0.3, gate: 0.9 },
  },
  chords: {
    Am7: ['A1', 'G3', 'C4', 'E4'],
    Fmaj7: ['F1', 'E3', 'A3', 'C4'],
    Cmaj7: ['C2', 'E3', 'G3', 'B3'],
    G6: ['G1', 'B3', 'D4', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { bass: BASS }, drums: DRUMS, fill: FILL },
    { name: 'keys', bars: 8, prog: PROG, parts: { bass: BASS, piano: PIANO }, drums: DRUMS, fill: FILL },
    { name: 'hook', bars: 8, prog: PROG, parts: { bass: BASS, piano: PIANO, hook: { notes: HOOK } }, drums: DRUMS, fill: FILL },
    { name: 'break', bars: 4, prog: PROG, parts: { piano: PIANO, pad: PAD }, drums: { hat: '..O...O...O...O.' }, fill: { snare: 'x.x.x.x.XxXxXXXX' } },
    { name: 'hook, again', bars: 8, prog: PROG, parts: { bass: BASS, piano: PIANO, pad: PAD, hook: { notes: HOOK } }, drums: DRUMS, fill: FILL },
    { name: 'out', bars: 4, prog: PROG, parts: { bass: BASS }, drums: DRUMS },
  ],
};

})();

tracks["golden-pavilion"] = (() => {
// Golden Pavilion — an original piece in the style of Thai classical piphat: running ranat (xylophone) lines in octaves,
// a gong-circle answer, ching on the off-beat and chap on the beat, a taphon-like drum, on a five-note scale in G.

const GONGS = { arp: '0...2...1...3...', len: 3 };
const CHING = { hat: '..O...x...O...x.', tom: 'l...m...l.l.m...', kick: 'x.......x.......' };

const RANAT = [
  [[0, 'D5', 1], [1, 'E5', 1], [2, 'G5', 1], [3, 'A5', 1], [4, 'B5', 2], [6, 'A5', 2], [8, 'G5', 1], [9, 'A5', 1], [10, 'G5', 1], [11, 'E5', 1], [12, 'D5', 4]],
  [[0, 'E5', 1], [1, 'G5', 1], [2, 'A5', 1], [3, 'G5', 1], [4, 'E5', 2], [6, 'D5', 2], [8, 'B4', 1], [9, 'D5', 1], [10, 'E5', 1], [11, 'D5', 1], [12, 'B4', 2], [14, 'A4', 2]],
  [[0, 'G4', 1], [1, 'A4', 1], [2, 'B4', 1], [3, 'D5', 1], [4, 'E5', 1], [5, 'G5', 1], [6, 'A5', 2], [8, 'B5', 1], [9, 'A5', 1], [10, 'G5', 1], [11, 'E5', 1], [12, 'G5', 4]],
  [[0, 'A5', 1], [1, 'G5', 1], [2, 'E5', 1], [3, 'D5', 1], [4, 'B4', 1], [5, 'D5', 1], [6, 'E5', 2], [8, 'D5', 1], [9, 'B4', 1], [10, 'A4', 1], [11, 'B4', 1], [12, 'G4', 4]],
];
const PROG = ['G', 'Em', 'G', 'D'];

return {
  id: 'golden-pavilion',
  title: 'Golden Pavilion',
  mood: ['thai classical', 'thai', 'graceful'],
  use: 'palace, temple courtyard, Thai heritage scene',
  key: 'G pentatonic',
  bpm: 100,
  humanize: 0.006,
  master: { tone: 9000, drive: 1.1, duck: 0, reverb: 0.55, reverbTime: 2.2, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 55, sweep: 0.06, decay: 0.25, level: 0.5 },
    hat: { freq: 6500, level: 0.09, decay: 0.03, open: 0.5 },
    tom: { from: 130, to: 95, decay: 0.25, level: 0.45, skin: 0.2 },
  },
  instruments: {
    ranat: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: -1, gain: 0.6 }, { wave: 'sine', octave: 2, gain: 0.15 }], cutoff: 3000, filterEnv: 2000, filterDecay: 0.03, env: [0.001, 0.18, 0.05, 0.12], level: 0.44, reverb: 0.35 },
    gongs: { type: 'epiano', ratio: 2.76, index: 0.8, decay: 1.5, sustain: 0.15, release: 1, level: 0.14, reverb: 0.5, pan: -0.25 },
    pi: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 2200, q: 2, env: [0.03, 0.2, 0.85, 0.1], level: 0.2, vibrato: { rate: 6, depth: 0.012, delay: 0.15 }, reverb: 0.4, gate: 0.92, pan: 0.25 },
  },
  chords: {
    G: ['G2', 'G4', 'B4', 'D5', 'E5'],
    Em: ['E2', 'E4', 'G4', 'B4', 'D5'],
    D: ['D2', 'D4', 'E4', 'A4', 'B4'],
  },
  sections: [
    { name: 'overture', bars: 4, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RANAT } } },
    { name: 'ranat', bars: 8, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RANAT } }, drums: CHING },
    { name: 'pi joins', bars: 8, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RANAT }, pi: { notes: RANAT.map(b => b.filter(n => n[2] >= 2)) } }, drums: CHING },
  ],
};

})();

tracks["greenhouse"] = (() => {
// Greenhouse — lofi in A minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a pluck melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Am9', 'Fmaj9', 'Dm9', 'E7'];
const PROG_B = ['Cmaj9', 'G6', 'Fmaj9', 'E7', 'Dm9', 'G6', 'Cmaj9', 'E7'];

const THEME = [
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'C6', 4], [8, 'B5', 4], [12, 'A5', 4]],
  [[0, 'A5', 4], [4, 'G5', 4], [8, 'E5', 8]],
  [[0, 'F5', 2], [2, 'A5', 2], [4, 'C6', 4], [8, 'A5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E5', 8]],
];
const BRIDGE = [
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'D6', 4], [4, 'B5', 4], [8, 'G5', 8]],
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'F5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'B5', 4], [4, 'G5', 4], [8, 'D5', 8]],
  [[0, 'C6', 4], [4, 'E6', 4], [8, 'G5', 8]],
  [[0, 'B5', 8], [8, 'G#5', 8]],
];

return {
  id: 'greenhouse',
  title: 'Greenhouse',
  mood: ['lofi', 'warm'],
  use: 'garden scene, farming hub, plant shop',
  key: 'A minor',
  bpm: 84,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.3, tone: 5600, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.31, vibrato: { rate: 4.8, depth: 0.003, delay: 0.4 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Am9: ['A1', 'G3', 'C4', 'E4', 'B4'],
    Fmaj9: ['F1', 'E3', 'G3', 'A3', 'C4'],
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    E7: ['E2', 'D3', 'G#3', 'B3', 'E4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    G6: ['G1', 'E3', 'B3', 'D4', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["hammock-hour"] = (() => {
// Hammock Hour — lofi in Eb major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a musicbox melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Ebmaj9', 'Cm9', 'Abmaj9', 'Bb9'];
const PROG_B = ['Abmaj9', 'Bb9', 'Gm7', 'Cm9', 'Fm9', 'Bb9', 'Ebmaj9', 'Bb9'];

const THEME = [
  [[0, 'G5', 2], [2, 'F5', 2], [4, 'D5', 4], [8, 'C5', 4], [12, 'Bb4', 4]],
  [[0, 'Bb4', 4], [4, 'D5', 4], [8, 'Bb4', 4], [12, 'Bb4', 4]],
  [[0, 'Ab4', 2], [2, 'G4', 2], [4, 'G4', 4], [8, 'G4', 4], [12, 'G4', 4]],
  [[0, 'Bb4', 4], [4, 'C5', 2], [6, 'Ab4', 2], [8, 'Ab4', 8]],
];
const BRIDGE = [
  [[0, 'Eb5', 4], [4, 'F5', 4], [8, 'Eb5', 8]],
  [[0, 'F5', 4], [4, 'Eb5', 2], [6, 'C5', 2], [8, 'D5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'G5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 2], [6, 'G5', 2], [8, 'G5', 8]],
  [[0, 'Ab5', 4], [4, 'G5', 2], [6, 'Eb5', 2], [8, 'Eb5', 8]],
  [[0, 'F5', 6], [6, 'D5', 2], [8, 'D5', 8]],
  [[0, 'D5', 6], [6, 'Eb5', 2], [8, 'Eb5', 8]],
  [[0, 'D5', 2], [2, 'Eb5', 2], [4, 'G5', 4], [8, 'Ab5', 4], [12, 'Ab5', 4]],
];

return {
  id: 'hammock-hour',
  title: 'Hammock Hour',
  mood: ['lofi', 'lazy'],
  use: 'lazy afternoon, garden break, campsite',
  key: 'Eb major',
  bpm: 70,
  swing: 0.17,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.35, tone: 5300, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.173, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, echo: 0.12, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Ebmaj9: ['Eb2', 'G3', 'Bb3', 'D4', 'F4'],
    Cm9: ['C2', 'Eb3', 'G3', 'Bb3', 'D4'],
    Abmaj9: ['Ab1', 'C4', 'Eb4', 'G4', 'Bb4'],
    Bb9: ['Bb1', 'D3', 'F3', 'Ab3', 'C4'],
    Gm7: ['G1', 'Bb3', 'D4', 'F4'],
    Fm9: ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["hanami-walk"] = (() => {
// Hanami Walk — spring cherry-blossom lofi in D major pentatonic: a music-box arpeggio, a warm Rhodes, a shakuhachi-style tune and a very light shaker beat.

const BOX = { arp: '0.1.2.3.2.1.2.3.', len: 2 };
const KEYS = { comp: [[0, 8, 0.7], [8, 8, 0.6]], strum: 0.015 };
const BASS = { line: [[0, 0, 6, 0.9], [8, 7, 6, 0.6]] };
const FLUTE = [
  [[0, 'F#5', 6], [6, 'A5', 2], [8, 'B5', 8]],
  [[0, 'A5', 4], [4, 'F#5', 4], [8, 'D5', 8]],
  [[0, 'B4', 4], [4, 'D5', 4], [8, 'F#5', 8]],
  [[0, 'E5', 6], [6, 'F#5', 2], [8, 'A5', 4], [12, 'E5', 4]],
];
const SHAKE = { hat: 'x.x.x.x.x.x.x.x.' };
const WALK = { kick: 'X.......X.......', snare: '....o.......o...', hat: 'x.x.x.x.x.x.x.x.' };
const PROG = ['Dmaj9', 'Bm7', 'Gmaj7', 'Asus'];

return {
  id: 'hanami-walk',
  title: 'Hanami Walk',
  mood: ['lofi', 'japanese'],
  use: 'spring festival, school path, cherry-blossom scene, gentle credits',
  key: 'D major pentatonic',
  bpm: 78,
  swing: 0.12,
  humanize: 0.012,
  master: { crackle: 0.3, tone: 6500, drive: 1.1, duck: 0.1, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 9000 },
  kit: {
    kick: { from: 95, to: 52, sweep: 0.07, decay: 0.24, level: 0.6 },
    snare: { freq: 2800, q: 0.6, level: 0.15, decay: 0.1, body: 220, bodyLevel: 0.06, late: 0 },
    hat: { freq: 5000, level: 0.07, decay: 0.04 },
  },
  instruments: {
    box: { type: 'epiano', ratio: 4, index: 0.35, indexDecay: 0.3, decay: 1, sustain: 0.05, release: 0.5, level: 0.2, reverb: 0.5, echo: 0.25 },
    keys: { type: 'epiano', ratio: 1, index: 1, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.4, level: 0.22, tremolo: 0.15, tremoloRate: 3.5, reverb: 0.4, duck: true },
    flute: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.25 }], cutoff: 2200, env: [0.07, 0.3, 0.75, 0.35], level: 0.16, vibrato: { rate: 5, depth: 0.007, delay: 0.35 }, breath: { level: 0.07, freq: 2.5, q: 2 }, reverb: 0.5, echo: 0.2, gate: 0.95 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.2 },
  },
  chords: {
    Dmaj9: ['D2', 'A3', 'C#4', 'E4', 'F#4'],
    Bm7: ['B1', 'A3', 'D4', 'F#4'],
    Gmaj7: ['G1', 'B3', 'D4', 'F#4'],
    Asus: ['A1', 'E4', 'A4', 'B4'],
  },
  sections: [
    { name: 'petals', bars: 4, prog: PROG, parts: { box: BOX } },
    { name: 'walk', bars: 8, prog: PROG, parts: { box: BOX, keys: KEYS, bass: BASS }, drums: SHAKE },
    { name: 'tune', bars: 8, prog: PROG, parts: { box: BOX, keys: KEYS, bass: BASS, flute: { notes: FLUTE } }, drums: WALK },
    { name: 'tune, again', bars: 8, prog: PROG, parts: { box: BOX, keys: KEYS, bass: BASS, flute: { notes: FLUTE, octave: 1 } }, drums: WALK },
    { name: 'blossom fall', bars: 4, prog: PROG, parts: { box: BOX, keys: KEYS } },
  ],
};

})();

tracks["harbor-lights"] = (() => {
// Harbor Lights — city pop in the 80s style: FM electric piano, slap bass, bright brass stabs, a smooth lead, in F.

const KEYS = { comp: [[0, 3, 0.8], [6, 2, 0.6], [10, 3, 0.7], [14, 2, 0.5]] };
const SLAP = { line: '0..c..0.7.0.c.0.', len: 0.8 };
const STABS = { comp: [[6, 1, 0.9], [14, 1, 0.8]] };
const DRUMS = { kick: 'X.....X...X.....', snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xO' };
const FILL = { tom: '............hmll', snare: '....X.......x.x.' };

const LEAD = [
  [[0, 'A5', 2], [2, 'G5', 2], [4, 'E5', 2], [6, 'C5', 4], [12, 'D5', 2], [14, 'E5', 2]],
  [[0, 'F5', 6], [6, 'E5', 2], [8, 'D5', 4], [12, 'C5', 4]],
  [[0, 'G5', 2], [2, 'A5', 2], [4, 'C6', 4], [8, 'B5', 2], [10, 'A5', 2], [12, 'G5', 4]],
  [[0, 'A5', 12], [12, 'G5', 2], [14, 'F5', 2]],
];
const PROG = ['Bbmaj7', 'Am7', 'Gm7', 'C7sus', 'Bbmaj7', 'Am7', 'Dm7', 'C7sus'];

return {
  id: 'harbor-lights',
  title: 'Harbor Lights',
  mood: ['city pop', 'breezy'],
  use: 'driving at dusk, menu, seaside town',
  key: 'F major',
  bpm: 112,
  humanize: 0.004,
  master: { tone: 9000, drive: 1.2, duck: 0, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 10000 },
  kit: {
    kick: { from: 120, to: 50, sweep: 0.05, decay: 0.22, level: 0.85 },
    snare: { freq: 2000, q: 0.8, level: 0.4, decay: 0.15, body: 210, bodyLevel: 0.2, late: 0 },
    hat: { freq: 8000, level: 0.08, decay: 0.03, open: 0.15 },
    tom: { from: 170, to: 100, decay: 0.3, level: 0.45 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.4, indexDecay: 0.4, decay: 1.2, sustain: 0.3, release: 0.3, level: 0.16, reverb: 0.4, tremolo: 0.2, tremoloRate: 5 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 600, filterEnv: 1800, filterDecay: 0.04, q: 2, env: [0.002, 0.15, 0.5, 0.05], level: 0.2 },
    brass: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }], cutoff: 2600, filterEnv: 1500, filterDecay: 0.08, env: [0.01, 0.15, 0.5, 0.08], level: 0.18, reverb: 0.3, pan: 0.25 },
    lead: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.3, detune: 5 }], cutoff: 3000, env: [0.02, 0.3, 0.8, 0.15], level: 0.17, vibrato: { rate: 5.5, depth: 0.006, delay: 0.3 }, echo: 0.3, reverb: 0.4, gate: 0.92 },
  },
  chords: {
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4'],
    Am7: ['A1', 'G3', 'C4', 'E4'],
    Gm7: ['G1', 'F3', 'Bb3', 'D4'],
    C7sus: ['C2', 'Bb3', 'F4', 'G4'],
    Dm7: ['D2', 'C4', 'F4', 'A4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: ['Bbmaj7', 'Am7', 'Gm7', 'C7sus'], parts: { keys: KEYS, bass: SLAP, brass: STABS }, drums: DRUMS, fill: FILL },
    { name: 'verse', bars: 8, prog: PROG, parts: { keys: KEYS, bass: SLAP, lead: { notes: LEAD } }, drums: DRUMS, fill: FILL },
    { name: 'chorus', bars: 8, prog: PROG, parts: { keys: KEYS, bass: SLAP, brass: STABS, lead: { notes: LEAD, octave: 1 } }, drums: DRUMS, fill: FILL },
  ],
};

})();

tracks["hard-reset"] = (() => {
// Hard Reset — big-room EDM in B minor: pounding kick, a distorted lead hook, a long riser and a huge double drop.

const HOOK = [
  [[0, 'F#5', 2], [3, 'B5', 2], [6, 'D6', 2], [8, 'C#6', 2], [10, 'B5', 2], [12, 'F#5', 4]],
  [[0, 'D5', 2], [3, 'G5', 2], [6, 'B5', 2], [8, 'A5', 2], [10, 'G5', 2], [12, 'D5', 4]],
  [[0, 'A5', 2], [3, 'D6', 2], [6, 'F#5', 2], [8, 'A5', 2], [10, 'D6', 2], [12, 'A5', 4]],
  [[0, 'E5', 2], [3, 'A5', 2], [6, 'C#6', 2], [8, 'E6', 2], [10, 'C#6', 2], [12, 'A5', 4]],
];
const STABS = { comp: [[0, 2, 1], [3, 2, 0.9], [6, 2, 1], [10, 2, 0.9], [12, 3, 1]] };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: '.0.0.0.0.0.0.0.0', len: 0.8 };
const SUB = { line: [[0, 0, 16, 1]] };
const FOUR = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: '..O...O...O...O.' };
const BUILD = { snare: ['x.......x.......', 'x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxXXXXXXXX'], riser: ['X...............', '................', '................', '................'] };
const DROP = { kick: 'X..xX..xX..xX..x', clap: '....X.......X...', hat: '..O...O...O...O.', crash: ['X...............', '................', '................', '................'] };
const PROG = ['Bm', 'G', 'D', 'A'];

return {
  id: 'hard-reset',
  title: 'Hard Reset',
  mood: ['EDM', 'big room'],
  use: 'final wave, arena opener, power-up rush',
  key: 'B minor',
  bpm: 150,
  humanize: 0,
  master: { tone: 12000, drive: 1.7, duck: 0.3, reverb: 0.4, reverbTime: 2, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 170, to: 46, sweep: 0.05, decay: 0.24, level: 1 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
  },
  instruments: {
    lead: { volume: 0.3, type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'sawtooth', detune: 9 }, { wave: 'square', gain: 0.4 }], cutoff: 3200, env: [0.004, 0.2, 0.7, 0.08], level: 0.3, dist: 2.2, cab: 4200, echo: 0.25, reverb: 0.3, gate: 0.9, duck: true },
    saws: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -18 }, { wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }, { wave: 'sawtooth', detune: 18 }, { wave: 'sawtooth', octave: -1, gain: 0.5 }], cutoff: 4500, env: [0.005, 0.2, 0.8, 0.1], level: 0.056, reverb: 0.4, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1500, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 500, filterEnv: 900, filterDecay: 0.06, q: 2, env: [0.003, 0.1, 0.7, 0.05], level: 0.16, duck: true },
    sub: { type: 'synth', wave: 'sine', env: [0.01, 0.5, 0.9, 0.1], level: 0.17, duck: true },
  },
  chords: {
    Bm: ['B1', 'F#3', 'B3', 'D4', 'F#4'],
    G: ['G1', 'D4', 'G4', 'B4'],
    D: ['D2', 'A3', 'D4', 'F#4'],
    A: ['A1', 'E4', 'A4', 'C#5'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { lead: { notes: HOOK }, bass: BASS }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'build', bars: 4, prog: PROG, parts: { lead: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop', bars: 8, prog: PROG, parts: { saws: STABS, lead: { notes: HOOK, octave: 1 }, bass: BASS, sub: SUB }, drums: DROP },
    { name: 'breathe', bars: 4, prog: PROG, parts: { pad: PAD, lead: { notes: HOOK } } },
    { name: 'build, again', bars: 4, prog: PROG, parts: { lead: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop, again', bars: 8, prog: PROG, parts: { saws: STABS, lead: { notes: HOOK, octave: 1 }, bass: BASS, sub: SUB }, drums: DROP },
  ],
};

})();

tracks["high-noon"] = (() => {
// High Noon — spaghetti western in A minor. Twangy echo guitar, galloping drums, a lonely whistle, a trumpet answer.

const TWANG = { arp: '0.2.1.2.0.2.1.2.', len: 1.6 };
const BASS = { line: [[0, 0, 3, 1], [4, 7, 2, 0.7], [8, 0, 3, 0.9], [12, 7, 2, 0.7]] };
const GALLOP = { hat: 'x.xXx.xXx.xXx.xX', kick: 'X.......X.......', tom: '................' };
const FILL = { tom: '........l.l.mmhh' };

const WHISTLE = [
  [[0, 'E5', 4], [4, 'A5', 8], [12, 'B5', 2], [14, 'C6', 2]],
  [[0, 'B5', 8], [8, 'A5', 4], [12, 'E5', 4]],
  [[0, 'D5', 4], [4, 'G5', 8], [12, 'A5', 2], [14, 'B5', 2]],
  [[0, 'A5', 8], [8, 'G5', 4], [12, 'D5', 4]],
  [[0, 'C5', 4], [4, 'F5', 8], [12, 'E5', 2], [14, 'D5', 2]],
  [[0, 'C5', 8], [8, 'A4', 8]],
  [[0, 'B4', 4], [4, 'E5', 4], [8, 'G#5', 8]],
  [[0, 'E5', 16]],
];
const TRUMPET = [
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'C6', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'E5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'A5', 16]],
];
const PROG = ['Am', 'Am', 'G', 'G', 'F', 'F', 'E', 'E'];

return {
  id: 'high-noon',
  title: 'High Noon',
  mood: ['western', 'dusty'],
  use: 'desert town, duel, bounty board',
  key: 'A minor',
  bpm: 100,
  humanize: 0.004,
  master: { tone: 7000, drive: 1.2, duck: 0, reverb: 0.7, reverbTime: 2.8, echoSteps: 3, echoFeedback: 0.45, drumTone: 7000 },
  kit: {
    kick: { from: 90, to: 45, sweep: 0.08, decay: 0.35, level: 0.7 },
    hat: { freq: 3500, level: 0.1, decay: 0.05 },
    tom: { from: 130, to: 80, decay: 0.4, level: 0.55, skin: 0.15 },
  },
  instruments: {
    twang: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 1400, filterEnv: 3000, filterDecay: 0.05, q: 2, env: [0.002, 0.5, 0.2, 0.3], level: 0.17, vibrato: { rate: 5, depth: 0.004, delay: 0.3 }, echo: 0.5, reverb: 0.4, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.3, 0.7, 0.12], level: 0.19 },
    whistle: { type: 'synth', oscs: [{ wave: 'sine' }], env: [0.05, 0.3, 0.9, 0.2], level: 0.18, vibrato: { rate: 5.5, depth: 0.009, delay: 0.3 }, reverb: 0.7, echo: 0.3, gate: 0.95 },
    trumpet: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.3 }], cutoff: 1800, filterEnv: 1200, filterDecay: 0.15, q: 1.5, env: [0.04, 0.3, 0.85, 0.2], level: 0.25, vibrato: { rate: 5.5, depth: 0.007, delay: 0.3 }, reverb: 0.7, gate: 0.95, pan: 0.2 },
  },
  chords: {
    Am: ['A1', 'A3', 'C4', 'E4'],
    G: ['G1', 'G3', 'B3', 'D4'],
    F: ['F1', 'F3', 'A3', 'C4'],
    E: ['E2', 'E3', 'G#3', 'B3'],
    Dm: ['D2', 'D3', 'F3', 'A3'],
  },
  sections: [
    { name: 'dust', bars: 4, prog: ['Am', 'G', 'F', 'E'], parts: { twang: TWANG, bass: BASS }, drums: GALLOP, fill: FILL },
    { name: 'stranger', bars: 8, prog: PROG, parts: { twang: TWANG, bass: BASS, whistle: { notes: WHISTLE } }, drums: GALLOP, fill: FILL },
    { name: 'standoff', bars: 4, prog: ['Dm', 'Am', 'E', 'Am'], parts: { bass: BASS, trumpet: { notes: TRUMPET } }, drums: { tom: 'l.......l.......' } },
    { name: 'stranger, again', bars: 8, prog: PROG, parts: { twang: TWANG, bass: BASS, whistle: { notes: WHISTLE }, trumpet: { notes: [[], [], [], [], [], [], [[0, 'B5', 4], [4, 'E6', 4], [8, 'G#6', 8]], [[0, 'A6', 16]]], octave: -1 } }, drums: GALLOP, fill: FILL },
    { name: 'sunset', bars: 4, prog: ['Am', 'F', 'E', 'Am'], parts: { twang: TWANG }, drums: { tom: 'l...............' } },
  ],
};

})();

tracks["hillside-jig"] = (() => {
// Hillside Jig — Celtic jig in D, 6/8 (12 eighth-note steps per bar). Tin whistle, fiddle, guitar, bodhran.

const GUITAR = { comp: [[0, 3, 0.85], [6, 3, 0.7]], strum: 0.012 };
const BASS = { line: [[0, 0, 5, 1], [6, 7, 5, 0.75]] };
const BODHRAN = { tom: 'l.ml.ml.ml.h', kick: 'x.....x.....' };

const A = [
  [[0, 'A4', 2], [2, 'D5', 2], [4, 'D5', 2], [6, 'F#5', 2], [8, 'D5', 2], [10, 'F#5', 2]],
  [[0, 'G5', 2], [2, 'B5', 2], [4, 'G5', 2], [6, 'F#5', 2], [8, 'G5', 2], [10, 'E5', 2]],
  [[0, 'F#5', 2], [2, 'A5', 2], [4, 'F#5', 2], [6, 'D5', 2], [8, 'F#5', 2], [10, 'A5', 2]],
  [[0, 'E5', 2], [2, 'C#5', 2], [4, 'A4', 2], [6, 'E5', 4], [10, 'C#5', 2]],
  [[0, 'D5', 2], [2, 'F#5', 2], [4, 'A5', 2], [6, 'D6', 2], [8, 'A5', 2], [10, 'F#5', 2]],
  [[0, 'G5', 2], [2, 'B5', 2], [4, 'D6', 2], [6, 'B5', 2], [8, 'G5', 2], [10, 'E5', 2]],
  [[0, 'C#5', 2], [2, 'E5', 2], [4, 'A5', 2], [6, 'G5', 2], [8, 'E5', 2], [10, 'C#5', 2]],
  [[0, 'D5', 6], [6, 'D5', 2], [8, 'E5', 2], [10, 'F#5', 2]],
];
const B = [
  [[0, 'B5', 2], [2, 'F#5', 2], [4, 'D5', 2], [6, 'B4', 2], [8, 'D5', 2], [10, 'F#5', 2]],
  [[0, 'G5', 2], [2, 'B5', 2], [4, 'D6', 2], [6, 'G5', 4], [10, 'B5', 2]],
  [[0, 'A5', 2], [2, 'F#5', 2], [4, 'D5', 2], [6, 'A5', 2], [8, 'F#5', 2], [10, 'D5', 2]],
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'C#6', 2], [6, 'A5', 4], [10, 'E5', 2]],
  [[0, 'F#5', 2], [2, 'D5', 2], [4, 'B4', 2], [6, 'D5', 2], [8, 'F#5', 2], [10, 'B5', 2]],
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'B4', 2], [6, 'G5', 2], [8, 'B5', 2], [10, 'D6', 2]],
  [[0, 'C#6', 2], [2, 'A5', 2], [4, 'E5', 2], [6, 'C#5', 2], [8, 'E5', 2], [10, 'A5', 2]],
  [[0, 'D6', 6], [6, 'A5', 2], [8, 'F#5', 2], [10, 'D5', 2]],
];

return {
  id: 'hillside-jig',
  title: 'Hillside Jig',
  mood: ['celtic', 'lively'],
  use: 'adventure, forest, tavern',
  key: 'D major',
  bpm: 96,
  displayBpm: 128,
  stepsPerBar: 12,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.1, duck: 0, reverb: 0.5, reverbTime: 2, drumTone: 6000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.08, decay: 0.3, level: 0.6 },
    tom: { from: 110, to: 75, decay: 0.25, level: 0.45, skin: 0.15 },
  },
  instruments: {
    whistle: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.25 }], env: [0.02, 0.2, 0.85, 0.08], level: 0.17, vibrato: { rate: 6, depth: 0.006, delay: 0.15 }, reverb: 0.4, gate: 0.9 },
    fiddle: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 6, gain: 0.6 }], cutoff: 2600, q: 1.5, env: [0.03, 0.2, 0.85, 0.08], level: 0.2, vibrato: { rate: 6, depth: 0.007, delay: 0.12 }, reverb: 0.4, gate: 0.92, pan: 0.25 },
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.2 }], cutoff: 1500, filterEnv: 2500, filterDecay: 0.06, env: [0.002, 0.3, 0.15, 0.2], level: 0.37, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 600, env: [0.01, 0.3, 0.6, 0.12], level: 0.2 },
  },
  chords: {
    D: ['D2', 'F#3', 'A3', 'D4'],
    G: ['G2', 'G3', 'B3', 'D4'],
    A: ['A1', 'E3', 'A3', 'C#4'],
    Bm: ['B1', 'F#3', 'B3', 'D4'],
  },
  sections: [
    { name: 'A, whistle', bars: 8, prog: ['D', 'G', 'D', 'A', 'D', 'G', 'A', 'D'], parts: { guitar: GUITAR, bass: BASS, whistle: { notes: A } }, drums: BODHRAN },
    { name: 'B, fiddle', bars: 8, prog: ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'A', 'D'], parts: { guitar: GUITAR, bass: BASS, fiddle: { notes: B } }, drums: BODHRAN },
    { name: 'A, together', bars: 8, prog: ['D', 'G', 'D', 'A', 'D', 'G', 'A', 'D'], parts: { guitar: GUITAR, bass: BASS, whistle: { notes: A }, fiddle: { notes: A, octave: -1 } }, drums: BODHRAN },
    { name: 'B, together', bars: 8, prog: ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'A', 'D'], parts: { guitar: GUITAR, bass: BASS, whistle: { notes: B }, fiddle: { notes: B, octave: -1 } }, drums: BODHRAN },
  ],
};

})();

tracks["hollow-stairs"] = (() => {
// Hollow Stairs — dungeon theme in E minor, 6/8 (12 sixteenth steps per bar).

const DRONE = { comp: [[0, 11, 0.8]] };
const HARP = { arp: ['0.1.2.3.2.1.', '0.2.1.3.1.2.'], len: 2, octave: 1 };
const BASS = { line: [[0, 0, 11, 1]] };
const DRUMS = { kick: 'X.....o.....', hat: '..o.o...o.o.' };

const PROG_A = ['Em', 'C', 'Am', 'B'];
const PROG_B = ['Em', 'D', 'C', 'B'];

const THEME = [
  [[0, 'B4', 6], [6, 'E5', 4], [10, 'F#5', 2]],
  [[0, 'G5', 8], [8, 'E5', 4]],
  [[0, 'C5', 6], [6, 'E5', 4], [10, 'D5', 2]],
  [[0, 'D#5', 8], [8, 'B4', 4]],
  [[0, 'E5', 4], [4, 'G5', 2], [6, 'B5', 6]],
  [[0, 'C6', 6], [6, 'B5', 2], [8, 'G5', 4]],
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'E5', 4], [10, 'C5', 2]],
  [[0, 'B4', 6], [6, 'D#5', 6]],
];
const DESCENT = [
  [[0, 'G5', 2], [2, 'F#5', 2], [4, 'E5', 2], [6, 'B5', 6]],
  [[0, 'A5', 2], [2, 'G5', 2], [4, 'F#5', 2], [6, 'D5', 6]],
  [[0, 'G5', 2], [2, 'F#5', 2], [4, 'E5', 2], [6, 'C5', 4], [10, 'E5', 2]],
  [[0, 'F#5', 6], [6, 'D#5', 6]],
];

return {
  id: 'hollow-stairs',
  title: 'Hollow Stairs',
  mood: ['dungeon', 'dark'],
  use: 'dungeon, cave, mystery',
  key: 'E minor',
  bpm: 84,
  stepsPerBar: 12,
  humanize: 0.005,
  master: { tone: 3800, drive: 1.2, duck: 0, reverb: 0.9, reverbTime: 4, echoFeedback: 0.35, drumTone: 4000 },
  kit: {
    kick: { from: 90, to: 38, sweep: 0.12, decay: 0.55, level: 0.7 },
    hat: { freq: 2400, level: 0.07, decay: 0.05 },
  },
  instruments: {
    drone: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'sawtooth', detune: 9 }], cutoff: 450,
      env: [1.5, 1, 0.9, 2.5], level: 0.07, reverb: 0.5,
    },
    harp: {
      type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 900, filterEnv: 2000, filterDecay: 0.1,
      env: [0.004, 0.5, 0.12, 0.6], level: 0.2, reverb: 0.6, echo: 0.3,
    },
    flute: {
      type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.35 }],
      env: [0.08, 0.4, 0.85, 0.35], level: 0.16, vibrato: { rate: 4.8, depth: 0.006, delay: 0.4 }, reverb: 0.7, echo: 0.2, gate: 0.95,
    },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 300, env: [0.03, 0.5, 0.85, 0.5], level: 0.15 },
  },
  chords: {
    Em: ['E2', 'E3', 'G3', 'B3'],
    C: ['C2', 'E3', 'G3', 'C4'],
    Am: ['A1', 'E3', 'A3', 'C4'],
    B: ['B1', 'D#3', 'F#3', 'B3'],
    D: ['D2', 'D3', 'F#3', 'A3'],
  },
  sections: [
    { name: 'entrance', bars: 4, prog: PROG_A, parts: { drone: DRONE, harp: HARP } },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { drone: DRONE, harp: HARP, bass: BASS, flute: { notes: THEME } } },
    { name: 'descent', bars: 8, prog: PROG_B, parts: { drone: DRONE, harp: HARP, bass: BASS, flute: { notes: DESCENT } }, drums: DRUMS },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { drone: DRONE, harp: HARP, bass: BASS, flute: { notes: THEME } }, drums: DRUMS },
    { name: 'echo', bars: 4, prog: PROG_A, parts: { drone: DRONE, bass: BASS, harp: { arp: '0.....2.....', len: 4, octave: 1 } } },
  ],
};

})();

tracks["honky-tonk"] = (() => {
// Saloon Keys — honky-tonk piano in C: stride left hand, bluesy right-hand licks, brushed shuffle, upright bass.

const STRIDE = { comp: [[4, 2, 0.8], [12, 2, 0.8]] };
const BASS = { line: [[0, 0, 3, 1], [6, 4, 2, 0.7], [8, 7, 3, 0.9], [14, 9, 2, 0.7]] };
const SHUFFLE = { snare: 'o..x.o.xo..x.o.x', kick: 'x.......x.......' };

const LICKS = [
  [[0, 'E5', 1], [1, 'G5', 1], [2, 'C6', 2], [4, 'Bb5', 2], [6, 'G5', 2], [8, 'Eb5', 1], [9, 'E5', 1], [10, 'C5', 2], [12, 'G4', 4]],
  [[0, 'A5', 2], [2, 'G5', 2], [4, 'F5', 2], [6, 'A5', 2], [8, 'C6', 4], [12, 'A5', 4]],
  [[0, 'G5', 1], [1, 'A5', 1], [2, 'G5', 2], [4, 'E5', 2], [6, 'C5', 2], [8, 'Eb5', 1], [9, 'E5', 1], [10, 'G5', 2], [12, 'C6', 4]],
  [[0, 'D6', 2], [2, 'B5', 2], [4, 'G5', 2], [6, 'F5', 2], [8, 'D5', 4], [12, 'G4', 4]],
];
const PROG = ['C', 'F', 'C', 'G7'];

return {
  id: 'honky-tonk',
  title: 'Saloon Keys',
  mood: ['honky-tonk', 'rowdy'],
  use: 'saloon, poker table, frontier town',
  key: 'C major',
  bpm: 132,
  swing: 0.22,
  humanize: 0.006,
  master: { tone: 7000, drive: 1.2, crackle: 0.15, duck: 0, reverb: 0.35, reverbTime: 1.4, drumTone: 7000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.06, decay: 0.2, level: 0.6 },
    snare: { freq: 3000, q: 0.5, level: 0.5, decay: 0.12, body: 200, bodyLevel: 0.05, late: 0 },
  },
  instruments: {
    left: { type: 'epiano', ratio: 1, index: 1.4, indexDecay: 0.1, decay: 0.6, sustain: 0.1, release: 0.2, level: 0.2, pan: -0.15 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 600, env: [0.005, 0.25, 0.3, 0.1], level: 0.24 },
    right: { type: 'epiano', ratio: 1.005, index: 1.6, indexDecay: 0.1, decay: 0.8, sustain: 0.15, release: 0.2, level: 0.27, pan: 0.15 },
  },
  chords: {
    C: ['C2', 'E4', 'G4', 'C5'],
    F: ['F2', 'F4', 'A4', 'C5'],
    G7: ['G1', 'F4', 'B4', 'D5'],
  },
  sections: [
    { name: 'swinging doors', bars: 4, prog: PROG, parts: { left: STRIDE, bass: BASS }, drums: SHUFFLE },
    { name: 'licks', bars: 8, prog: PROG, parts: { left: STRIDE, bass: BASS, right: { notes: LICKS } }, drums: SHUFFLE },
    { name: 'licks, higher', bars: 8, prog: PROG, parts: { left: STRIDE, bass: BASS, right: { notes: LICKS, octave: 1 } }, drums: SHUFFLE },
  ],
};

})();

tracks["hymn-for-the-night-bus"] = (() => {
// Hymn for the Night Bus — a slow organ chorale in Eb major with a four-square melody, a plain walking bass, strings that arrive in the second verse and the idle hiss of an engine instead of drums.

const ORGAN = { comp: [[0, 16, 0.8]] };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = [
  [[0, 'Eb2', 6], [8, 'Bb2', 6]],
  [[0, 'C2', 6], [8, 'G2', 6]],
  [[0, 'Ab1', 6], [8, 'Eb2', 6]],
  [[0, 'Bb1', 6], [8, 'F2', 6]],
  [[0, 'Eb2', 6], [8, 'Bb2', 6]],
  [[0, 'F2', 6], [8, 'C3', 6]],
  [[0, 'Bb1', 6], [8, 'F2', 6]],
  [[0, 'Bb1', 16]],
];
const TUNE = [
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'G5', 4], [12, 'Eb5', 4]],
  [[0, 'Eb5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'C6', 4], [4, 'Eb6', 4], [8, 'C6', 4], [12, 'Ab5', 4]],
  [[0, 'Bb5', 8], [8, 'D6', 4], [12, 'Bb5', 4]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'Eb6', 8]],
  [[0, 'Ab5', 4], [4, 'C6', 4], [8, 'F6', 4], [12, 'Eb6', 4]],
  [[0, 'Eb6', 8], [8, 'D6', 8]],
  [[0, 'D6', 16]],
];
const IDLE = { hat: 'x.x.x.x.x.x.x.x.' };

return {
  id: 'hymn-for-the-night-bus',
  title: 'Hymn for the Night Bus',
  mood: ['lofi', 'hymn'],
  use: 'last bus home, quiet reflection, small chapel scene, slow ending',
  key: 'Eb major',
  bpm: 58,
  swing: 0,
  humanize: 0.016,
  master: { wobble: true, crackle: 0.5, tone: 4600, drive: 1.1, duck: 0, reverb: 0.65, reverbTime: 3, echoSteps: 3, drumTone: 3500 },
  kit: {
    hat: { freq: 3000, level: 0.532, decay: 0.12 },
  },
  instruments: {
    organ: { type: 'synth', oscs: [{ wave: 'square', gain: 0.3 }, { wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.35 }], cutoff: 1800, env: [0.05, 0.1, 0.85, 0.3], level: 0.07, tremolo: 0.12, tremoloRate: 5, reverb: 0.5, gate: 0.98 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth' }, { wave: 'sawtooth', detune: 12 }], cutoff: 1000, env: [1.3, 0.8, 0.85, 1.6], level: 0.088, vibrato: { rate: 5, depth: 0.003, delay: 0.8 }, reverb: 0.7 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.02, 0.5, 0.7, 0.3], level: 0.15 },
    voice: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2400, env: [0.1, 0.3, 0.85, 0.5], level: 0.145, vibrato: { rate: 4.8, depth: 0.006, delay: 0.5 }, breath: { level: 0.04, freq: 2.5, q: 2 }, reverb: 0.55, gate: 0.98 },
  },
  chords: {
    Eb: ['Eb2', 'Bb3', 'Eb4', 'G4', 'Bb4'],
    Cm: ['C2', 'G3', 'C4', 'Eb4', 'G4'],
    Ab: ['Ab1', 'Eb4', 'Ab4', 'C5'],
    Bb: ['Bb1', 'D4', 'F4', 'Bb4'],
    Fm: ['F2', 'C4', 'F4', 'Ab4'],
    Bbsus: ['Bb1', 'Eb4', 'F4', 'Bb4'],
  },
  sections: [
    { name: 'depot', bars: 4, prog: ['Eb', 'Cm', 'Ab', 'Bb'], parts: { organ: ORGAN }, drums: IDLE },
    { name: 'verse one', bars: 8, prog: ['Eb', 'Cm', 'Ab', 'Bb', 'Eb', 'Fm', 'Bbsus', 'Bb'], parts: { organ: ORGAN, voice: { notes: TUNE } }, drums: IDLE },
    { name: 'verse two', bars: 8, prog: ['Eb', 'Cm', 'Ab', 'Bb', 'Eb', 'Fm', 'Bbsus', 'Bb'], parts: { organ: ORGAN, pad: PAD, bass: { notes: BASS }, voice: { notes: TUNE, octave: 0 } }, drums: IDLE },
    { name: 'amen', bars: 4, prog: ['Ab', 'Eb', 'Ab', 'Eb'], parts: { organ: ORGAN, pad: PAD, bass: { notes: BASS.slice(2, 3) } }, drums: IDLE },
  ],
};

})();

tracks["iron-gate"] = (() => {
// Iron Gate — metal in E minor. Palm-muted chugs, distorted power chords, a singing lead, double kick in the chorus.

const CHUG = { arp: '0.00.00.0.00.0.0', len: 0.6 };
const POWER = { comp: [[0, 6, 1], [8, 6, 0.9]] };
const HITS = { comp: [[0, 3, 1], [6, 2, 0.9], [12, 4, 1]] };
const BASS = { line: '0.00.00.0.00.0.0', len: 0.7 };
const VERSE_D = { kick: 'X.....X.X.....X.', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const CHORUS_D = { kick: 'XxXxXxXxXxXxXxXx', snare: '....X.......X...', hat: 'X...X...X...X...', crash: ['X...............', '................', '................', '................'] };
const FILL = { snare: '....X.......XXXX', tom: '............hhml' };

const VERSE = [
  [[0, 'B4', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'F#5', 2], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 6], [6, 'B4', 2], [8, 'E5', 8]],
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'C5', 4], [8, 'E5', 2], [10, 'G5', 2], [12, 'C6', 4]],
  [[0, 'A5', 4], [4, 'F#5', 4], [8, 'D5', 8]],
];
const CHORUS = [
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'E6', 8]],
  [[0, 'D6', 4], [4, 'C6', 4], [8, 'G5', 8]],
  [[0, 'F#5', 4], [4, 'B5', 4], [8, 'D#6', 8]],
  [[0, 'B5', 16]],
];

return {
  id: 'iron-gate',
  title: 'Iron Gate',
  mood: ['metal', 'heavy'],
  use: 'boss fight, arena, final level',
  key: 'E minor',
  bpm: 150,
  humanize: 0.002,
  master: { tone: 9000, drive: 1.3, duck: 0.85, reverb: 0.25, reverbTime: 1.4, drumTone: 10000 },
  kit: {
    kick: { from: 140, to: 50, sweep: 0.04, decay: 0.16, level: 0.9 },
    snare: { freq: 1900, q: 0.7, level: 0.55, decay: 0.18, body: 200, bodyLevel: 0.35, late: 0 },
    hat: { freq: 7500, level: 0.08, decay: 0.05 },
    crash: { freq: 4500, level: 0.2, decay: 1.4 },
    tom: { from: 200, to: 110, decay: 0.3, level: 0.5 },
  },
  instruments: {
    chug: { volume: 0.4, type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.6, detune: 6 }], cutoff: 900, filterEnv: 1200, filterDecay: 0.04, env: [0.002, 0.08, 0.3, 0.04], level: 0.2, dist: 6, cab: 3000, pan: -0.35 },
    rhythm: { volume: 0.27, type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 9 }], cutoff: 2400, env: [0.005, 0.3, 0.8, 0.12], level: 0.16, dist: 8, cab: 3200, pan: 0.35 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 500, env: [0.003, 0.1, 0.7, 0.04], level: 0.2 },
    lead: { volume: 0.2,
      type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 3500, env: [0.01, 0.4, 0.9, 0.15],
      level: 0.11, dist: 10, cab: 3800, vibrato: { rate: 6, depth: 0.008, delay: 0.25 }, echo: 0.3, reverb: 0.3, gate: 0.95,
    },
  },
  chords: {
    E5: ['E1', 'E2', 'B2', 'E3'],
    C5: ['C2', 'C3', 'G3', 'C4'],
    D5: ['D2', 'D3', 'A3', 'D4'],
    A5: ['A1', 'A2', 'E3', 'A3'],
    B5: ['B1', 'B2', 'F#3', 'B3'],
  },
  sections: [
    { name: 'gate', bars: 4, prog: ['E5', 'E5', 'C5', 'D5'], parts: { chug: CHUG, bass: BASS }, drums: VERSE_D, fill: FILL },
    { name: 'verse', bars: 8, prog: ['E5', 'E5', 'C5', 'D5'], parts: { chug: CHUG, bass: BASS, lead: { notes: VERSE } }, drums: VERSE_D, fill: FILL },
    { name: 'chorus', bars: 8, prog: ['A5', 'C5', 'B5', 'B5'], parts: { rhythm: POWER, bass: BASS, lead: { notes: CHORUS } }, drums: CHORUS_D, fill: FILL },
    { name: 'verse, again', bars: 8, prog: ['E5', 'E5', 'C5', 'D5'], parts: { chug: CHUG, rhythm: HITS, bass: BASS, lead: { notes: VERSE } }, drums: VERSE_D, fill: FILL },
    { name: 'chorus, again', bars: 8, prog: ['A5', 'C5', 'B5', 'B5'], parts: { rhythm: POWER, chug: CHUG, bass: BASS, lead: { notes: CHORUS } }, drums: CHORUS_D, fill: FILL },
    { name: 'slam', bars: 4, prog: ['E5', 'C5', 'D5', 'E5'], parts: { rhythm: HITS, bass: BASS }, drums: { kick: 'X.....X.....X...', snare: '....X.......X...', crash: 'X...............' } },
  ],
};

})();

tracks["island-time"] = (() => {
// Island Time — reggae one-drop in G. Off-beat skank, organ bubble, a walking bass that leads, melodica on top.

const SKANK = { comp: [[2, 1, 0.85], [6, 1, 0.75], [10, 1, 0.85], [14, 1, 0.75]] };
const BUBBLE = { arp: '.0.1.0.2.0.1.0.2', len: 0.8 };
const DRUMS = { kick: '........X.......', snare: '........X.......', hat: 'x.x.x.x.x.x.x.xo' };
const FILL = { snare: '........X...x.xx', tom: '............mmll' };

const BASS = [
  [[0, 'G1', 3], [4, 'B1', 2], [6, 'D2', 2], [10, 'G1', 2], [12, 'A1', 2], [14, 'B1', 2]],
  [[0, 'C2', 3], [4, 'E2', 2], [6, 'G2', 2], [10, 'C2', 4], [14, 'B1', 2]],
  [[0, 'G1', 3], [4, 'B1', 2], [6, 'D2', 2], [10, 'G1', 2], [12, 'A1', 2], [14, 'B1', 2]],
  [[0, 'D2', 3], [4, 'F#2', 2], [6, 'A2', 2], [10, 'D2', 2], [12, 'C2', 2], [14, 'A1', 2]],
  [[0, 'E2', 3], [4, 'G2', 2], [6, 'B2', 2], [10, 'E2', 4], [14, 'D2', 2]],
  [[0, 'C2', 3], [4, 'E2', 2], [6, 'G2', 2], [10, 'C2', 4], [14, 'B1', 2]],
  [[0, 'G1', 3], [4, 'B1', 2], [6, 'D2', 2], [10, 'G1', 2], [12, 'A1', 2], [14, 'B1', 2]],
  [[0, 'D2', 3], [4, 'F#2', 2], [6, 'A2', 2], [10, 'D2', 2], [12, 'E2', 2], [14, 'F#2', 2]],
];
const TUNE = [
  [[0, 'B4', 2], [2, 'D5', 2], [4, 'G5', 4], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 4], [4, 'C5', 4], [8, 'G4', 8]],
  [[0, 'B4', 2], [2, 'D5', 2], [4, 'G5', 2], [6, 'A5', 2], [8, 'B5', 4], [12, 'A5', 4]],
  [[0, 'F#5', 6], [6, 'E5', 2], [8, 'D5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'B4', 8]],
  [[0, 'C5', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'E5', 4], [12, 'C5', 4]],
  [[0, 'D5', 4], [4, 'B4', 4], [8, 'G4', 8]],
  [[0, 'A4', 4], [4, 'C5', 4], [8, 'F#5', 4], [12, 'A5', 4]],
];
const PROG = ['G', 'C', 'G', 'D', 'Em', 'C', 'G', 'D'];

return {
  id: 'island-time',
  title: 'Island Time',
  mood: ['reggae', 'laid-back'],
  use: 'beach, island hub, fishing',
  key: 'G major',
  bpm: 76,
  swing: 0.12,
  humanize: 0.006,
  master: { tone: 7000, drive: 1.2, duck: 0, reverb: 0.4, reverbTime: 1.8, echoSteps: 3, echoFeedback: 0.4, drumTone: 9000 },
  kit: {
    kick: { from: 100, to: 45, sweep: 0.08, decay: 0.4, level: 1 },
    snare: { freq: 2600, q: 3, level: 0.5, decay: 0.06, body: 400, bodyLevel: 0.15, late: 0 },
    hat: { freq: 7000, level: 0.1, decay: 0.04, open: 0.15 },
    tom: { from: 160, to: 90, decay: 0.3, level: 0.4 },
  },
  instruments: {
    skank: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 1800, filterEnv: 1500, filterDecay: 0.04, env: [0.002, 0.07, 0.2, 0.04], level: 0.4, pan: 0.3, echo: 0.25 },
    organ: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.5 }, { wave: 'sine', octave: 2, gain: 0.25 }], env: [0.005, 0.1, 0.6, 0.04], level: 0.15, pan: -0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 400, env: [0.008, 0.3, 0.8, 0.08], level: 0.17 },
    melodica: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 1800, env: [0.03, 0.3, 0.8, 0.12], level: 0.14, vibrato: { rate: 5.5, depth: 0.006, delay: 0.25 }, reverb: 0.3, echo: 0.35, gate: 0.92 },
  },
  chords: {
    G: ['G1', 'G3', 'B3', 'D4'],
    C: ['C2', 'G3', 'C4', 'E4'],
    D: ['D2', 'F#3', 'A3', 'D4'],
    Em: ['E2', 'G3', 'B3', 'E4'],
  },
  sections: [
    { name: 'shore', bars: 4, prog: PROG, parts: { skank: SKANK, bass: { notes: BASS } }, drums: DRUMS, fill: FILL },
    { name: 'tune', bars: 8, prog: PROG, parts: { skank: SKANK, organ: BUBBLE, bass: { notes: BASS }, melodica: { notes: TUNE } }, drums: DRUMS, fill: FILL },
    { name: 'dub', bars: 8, prog: PROG, parts: { skank: { comp: [[2, 1, 0.9], [10, 1, 0.9]] }, bass: { notes: BASS } }, drums: { kick: DRUMS.kick, snare: DRUMS.snare, hat: 'x...x...x...x...' }, fill: FILL },
    { name: 'tune, again', bars: 8, prog: PROG, parts: { skank: SKANK, organ: BUBBLE, bass: { notes: BASS }, melodica: { notes: TUNE } }, drums: DRUMS, fill: FILL },
  ],
};

})();

tracks["jade-river"] = (() => {
// Jade River — Chinese-flavoured pentatonic in D (D E F# A B): guzheng glissandi and plucks, a bamboo flute, soft temple percussion.

const GUZHENG = { arp: ['0.1.2.3.4.3.2.1.', '01234.3.2.1.0...'], len: 1.6 };
const BASS = { line: [[0, 0, 8, 1], [8, 7, 8, 0.8]] };
const PERC = { tom: 'h.......m.......', hat: '....x.......x...' };

const DIZI = [
  [[0, 'A5', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'F#5', 4], [12, 'E5', 4]],
  [[0, 'D5', 4], [4, 'E5', 2], [6, 'F#5', 2], [8, 'A5', 8]],
  [[0, 'B5', 2], [2, 'D6', 2], [4, 'B5', 4], [8, 'A5', 2], [10, 'F#5', 2], [12, 'E5', 4]],
  [[0, 'F#5', 2], [2, 'E5', 2], [4, 'D5', 4], [8, 'D5', 8]],
];
const PROG = ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'Em', 'D'];

return {
  id: 'jade-river',
  title: 'Jade River',
  mood: ['guzheng', 'serene'],
  use: 'mountain temple, river village, tea house',
  key: 'D major pentatonic',
  bpm: 80,
  humanize: 0.008,
  master: { tone: 8000, drive: 1, duck: 0, reverb: 0.75, reverbTime: 3, echoSteps: 3, echoFeedback: 0.35, drumTone: 6000 },
  kit: {
    tom: { from: 400, to: 380, decay: 0.12, level: 0.5, skin: 0.05 },
    hat: { freq: 5000, level: 0.1, decay: 0.3 },
  },
  instruments: {
    guzheng: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }, { wave: 'sine', octave: 1, gain: 0.25 }], cutoff: 2000, filterEnv: 3000, filterDecay: 0.06, env: [0.002, 0.8, 0.15, 0.6], level: 0.2, vibrato: { rate: 5, depth: 0.006, delay: 0.25 }, reverb: 0.5 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 500, env: [0.02, 0.6, 0.5, 0.4], level: 0.18 },
    dizi: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], env: [0.06, 0.3, 0.85, 0.2], level: 0.17, vibrato: { rate: 5.5, depth: 0.01, delay: 0.25 }, reverb: 0.6, echo: 0.25, gate: 0.95 },
  },
  chords: {
    D: ['D2', 'D4', 'E4', 'F#4', 'A4', 'B4'],
    Bm: ['B1', 'D4', 'E4', 'F#4', 'A4', 'B4'],
    G: ['G1', 'D4', 'E4', 'A4', 'B4', 'D5'],
    A: ['A1', 'E4', 'F#4', 'A4', 'B4', 'D5'],
    Em: ['E2', 'E4', 'F#4', 'A4', 'B4', 'D5'],
  },
  sections: [
    { name: 'mist', bars: 4, prog: ['D', 'Bm', 'G', 'A'], parts: { guzheng: GUZHENG, bass: BASS } },
    { name: 'river', bars: 8, prog: PROG, parts: { guzheng: GUZHENG, bass: BASS, dizi: { notes: DIZI } }, drums: PERC },
    { name: 'upstream', bars: 8, prog: PROG, parts: { guzheng: { arp: '0123401234012340', len: 1 }, bass: BASS, dizi: { notes: DIZI, octave: 1 } }, drums: PERC },
  ],
};

})();

tracks["jingle-defeat"] = (() => {
// jingle-defeat: a short one-shot cue (loop: false), plays once and stops.

const brass = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'square', gain: 0.3 }], cutoff: 2400, filterEnv: 1500, filterDecay: 0.12, env: [0.02, 0.3, 0.85, 0.25], level: 0.12, reverb: 0.4 };
const bell = { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.6, sustain: 0.15, release: 0.8, level: 0.35, reverb: 0.5 };
const pad = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1500, env: [0.05, 0.6, 0.8, 0.8], level: 0.06, reverb: 0.5 };
const low = { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.5, 0.8, 0.5], level: 0.25 };
const base = { humanize: 0.002, loop: false, tail: 2.5, master: { tone: 10000, drive: 1.1, duck: 0, reverb: 0.6, reverbTime: 2.4 } };

return {
  ...base,
  id: 'jingle-defeat', title: 'Jingle: Defeat', mood: ['jingle', 'lose'], use: 'game over, run lost', key: 'A minor', bpm: 72,
  instruments: { bell: { ...bell, ratio: 2, level: 0.3 }, pad, low },
  chords: { Am: ['A1', 'A3', 'C4', 'E4'], Fm: ['F1', 'F3', 'Ab3', 'C4'] },
  sections: [{
    name: 'fall', bars: 2, prog: ['Am', 'Fm'],
    parts: { bell: { notes: [[[0, 'E5', 4], [4, 'D#5', 4], [8, 'D5', 4], [12, 'C#5', 4]], [[0, 'C5', 14]]] }, pad: { comp: [[0, 16, 0.8]] }, low: { line: [[0, 0, 16, 1]] } },
  }],
};

})();

tracks["jingle-level-up"] = (() => {
// jingle-level-up: a short one-shot cue (loop: false), plays once and stops.

const brass = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'square', gain: 0.3 }], cutoff: 2400, filterEnv: 1500, filterDecay: 0.12, env: [0.02, 0.3, 0.85, 0.25], level: 0.12, reverb: 0.4 };
const bell = { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.6, sustain: 0.15, release: 0.8, level: 0.35, reverb: 0.5 };
const pad = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1500, env: [0.05, 0.6, 0.8, 0.8], level: 0.06, reverb: 0.5 };
const low = { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.5, 0.8, 0.5], level: 0.25 };
const base = { humanize: 0.002, loop: false, tail: 2.5, master: { tone: 10000, drive: 1.1, duck: 0, reverb: 0.6, reverbTime: 2.4 } };

return {
  ...base,
  id: 'jingle-level-up', title: 'Jingle: Level Up', mood: ['jingle', 'reward'], use: 'level up, upgrade bought', key: 'C major', bpm: 140, tail: 2,
  instruments: { bell, pad },
  chords: { C: ['C2', 'C4', 'E4', 'G4', 'C5'] },
  sections: [{
    name: 'rise', bars: 1, prog: ['C'],
    parts: { bell: { notes: [[[0, 'C5', 1], [1, 'E5', 1], [2, 'G5', 1], [3, 'C6', 1], [4, 'E6', 1], [5, 'G6', 3], [8, 'C7', 8]]] }, pad: { comp: [[0, 16, 0.8]] } },
  }],
};

})();

tracks["jingle-treasure"] = (() => {
// jingle-treasure: a short one-shot cue (loop: false), plays once and stops.

const brass = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'square', gain: 0.3 }], cutoff: 2400, filterEnv: 1500, filterDecay: 0.12, env: [0.02, 0.3, 0.85, 0.25], level: 0.12, reverb: 0.4 };
const bell = { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.6, sustain: 0.15, release: 0.8, level: 0.35, reverb: 0.5 };
const pad = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1500, env: [0.05, 0.6, 0.8, 0.8], level: 0.06, reverb: 0.5 };
const low = { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.5, 0.8, 0.5], level: 0.25 };
const base = { humanize: 0.002, loop: false, tail: 2.5, master: { tone: 10000, drive: 1.1, duck: 0, reverb: 0.6, reverbTime: 2.4 } };

return {
  ...base,
  id: 'jingle-treasure', title: 'Jingle: Treasure', mood: ['jingle', 'reward'], use: 'chest opened, rare drop', key: 'D major', bpm: 110,
  instruments: { bell, brass: { ...brass, level: 0.08 }, low },
  chords: { D: ['D2', 'D4', 'F#4', 'A4'], A: ['A1', 'C#4', 'E4', 'A4'] },
  sections: [{
    name: 'open', bars: 2, prog: ['A', 'D'],
    parts: {
      bell: { notes: [[[0, 'D5', 2], [2, 'F#5', 2], [4, 'A5', 2], [6, 'D6', 2], [8, 'C#6', 2], [10, 'E6', 2]], [[0, 'F#6', 12]]] },
      brass: { comp: [[12, 4, 0.7]] }, low: { line: [[0, 0, 16, 1]] },
    },
  }],
};

})();

tracks["jingle-victory"] = (() => {
// jingle-victory: a short one-shot cue (loop: false), plays once and stops.

const brass = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'square', gain: 0.3 }], cutoff: 2400, filterEnv: 1500, filterDecay: 0.12, env: [0.02, 0.3, 0.85, 0.25], level: 0.12, reverb: 0.4 };
const bell = { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.6, sustain: 0.15, release: 0.8, level: 0.35, reverb: 0.5 };
const pad = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1500, env: [0.05, 0.6, 0.8, 0.8], level: 0.06, reverb: 0.5 };
const low = { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.5, 0.8, 0.5], level: 0.25 };
const base = { humanize: 0.002, loop: false, tail: 2.5, master: { tone: 10000, drive: 1.1, duck: 0, reverb: 0.6, reverbTime: 2.4 } };

return {
  ...base,
  id: 'jingle-victory', title: 'Jingle: Victory', mood: ['jingle', 'win'], use: 'level clear, boss down', key: 'C major', bpm: 120,
  kit: { tom: { from: 110, to: 70, decay: 0.5, level: 0.6, skin: 0.15 }, crash: { freq: 4500, level: 0.2, decay: 2 } },
  instruments: { brass, pad, low },
  chords: { C: ['C2', 'C4', 'E4', 'G4'], G: ['G1', 'B3', 'D4', 'G4'] },
  sections: [{
    name: 'fanfare', bars: 2, prog: ['G', 'C'],
    parts: {
      brass: { notes: [[[0, 'G4', 2], [2, 'C5', 2], [4, 'E5', 2], [6, 'G5', 4], [10, 'E5', 2], [12, 'G5', 4]], [[0, 'C6', 14]]] },
      pad: { comp: [[0, 16, 0.8]] }, low: { line: [[0, 0, 16, 1]] },
    },
    drums: { tom: ['l.l.l.m.....l.ll', 'l...............'], crash: ['................', 'X...............'] },
  }],
};

})();

tracks["juniper-road"] = (() => {
// Juniper Road — an acoustic folk tune in G for two steel-string guitars, upright bass and a wooden flute. The thumb never stops: root, fifth, root, fifth.

// a bar is 'note/length ...': '.' rests, '!' is louder, '-' softer, '/4+8' rings on 8 steps into the next bar
const line = (steps, vel, ...bars) => bars.map(b => {
  let at = 0;
  const out = [];
  for (const x of b.split(' ')) {
    const [, note, len, over, mark] = /^([^/]+)\/(\d+)(?:\+(\d+))?([!-]?)$/.exec(x);
    if (note !== '.') out.push([at, note, +len + +(over || 0), vel + (mark === '!' ? 0.15 : mark === '-' ? -0.18 : 0)]);
    at += +len;
  }
  if (at !== steps) throw new Error('Bar is ' + at + ' steps, not ' + steps + ': ' + b);
  return out;
});

const TUNE = line(16, 0.75,
  'D5/2 B4/2 D5/4 G5/4! E5/2 D5/2-', 'A4/4 D5/6! A4/2- F#4/4', 'G4/2 A4/2 B4/4 D5/4! E5/4', 'D5/6 E5/2 G4/8',
  'D5/2 B4/2 D5/4 G5/4! A5/2 B5/2!', 'A5/4! G5/4 E5/4 C5/4-', 'E5/4 D5/2 C5/2 B4/4 G4/4-', 'A4/10 B4/2- C5/2 C#5/2');
const FLUTE = line(16, 0.75,
  'E5/4 G5/4 B5/6! A5/2-', 'G5/8 E5/4 D5/4-', 'D5/4 G5/4 B5/4 D6/4!', 'A5/12 F#5/4-',
  'B5/4! A5/2- G5/2 E5/8', 'G5/4 E5/4 D5/4 C5/4-', 'C5/4 E5/4 A5/4! G5/4', 'F#5/6 E5/2- D5/8');
const HIGH = line(16, 0.5, // the second guitar under the flute
  './8 G4/2 B4/2 E5/4', './8 G4/2 C5/2 E5/4', './8 G4/2 B4/2 D5/4', './8 F#4/2 A4/2 D5/4',
  './8 G4/2 B4/2 E5/4', './8 G4/2 C5/2 E5/4', './8 G4/2 C5/2 E5/4', './4 A4/2 D5/2 F#5/4 D5/4');
const FLUTE_LAST = line(16, 0.55, // long notes above the tune
  'B5/12 ./4', 'A5/12 ./4', 'G5/12 ./4', 'E5/8 G5/8', 'B5/8 D6/8', 'C6/12 ./4', 'G5/8 E5/8', 'F#5/12 ./4');
const PICK = { line: [[0, 0, 7, 0.8], [8, 0, 7, 0.7]], arp: ['...21.0...2.1.3.', '...21.0..3..2.1.'], len: 6, vel: 0.5 };
const BASS = { line: [[0, 0, 7, 0.85], [8, 0, 5, 0.65], [14, 0, 2, 0.45]] };
const A = ['G', 'DF', 'Em', 'C', 'G', 'Am', 'C', 'D'];
const B = ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'D'];
const FEET = { kick: ['X.......x.......', 'X.......x.....o.'], rim: '....x.......x...', hat: 'x.o.x.o.x.o.x.oo' };

return {
  id: 'juniper-road',
  title: 'Juniper Road',
  mood: ['folk', 'acoustic'],
  use: 'walking map, hill country, campsite, first morning of a journey',
  key: 'G major',
  bpm: 98,
  swing: 0.08,
  humanize: 0.005,
  feel: { rim: 0.008, hat: 0.002, loose: 0.005 },
  master: { tone: 9500, drive: 1, duck: 1, reverb: 1, reverbTime: 1.6, reverbDamp: 0.6, drumTone: 6500, level: 0.88 },
  kit: { dusty: true, kick: { level: 0.2, tune: 0.95 }, rim: { level: 0.2, room: 0.4 }, hat: { level: 0.07 } },
  instruments: {
    pick: { type: 'pluck', level: 0.42, damp: 0.12, bright: 0.65, pick: 0.16, ring: 7, cutoff: 7000, release: 0.18, loose: 0.005, pan: -0.38, reverb: 0.3, body: [[98, 6, 0.9], [200, 8, 0.7], [420, 5, 0.4]] },
    lead: { type: 'pluck', level: 0.66, damp: 0.08, bright: 0.75, pick: 0.13, ring: 8, cutoff: 8000, release: 0.16, loose: 0.007, late: 0.006, pan: 0.34, reverb: 0.38 },
    flute: { type: 'wind', level: 0.42, roll: 1, air: 0.16, vib: 12, attack: 0.06, cutoff: 6500, release: 0.09, loose: 0.01, pan: 0.05, reverb: 0.6 },
    bass: { type: 'pluck', level: 0.36, damp: 0.45, bright: 0.2, pick: 0.35, ring: 2.4, cutoff: 900, release: 0.07, loose: 0.004, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.3]], finger: 0.3 },
  },
  chords: {
    G: ['G2', 'D3', 'G3', 'B3', 'D4'], DF: ['F#2', 'D3', 'A3', 'D4', 'F#4'], Em: ['E2', 'E3', 'G3', 'B3', 'D4'], C: ['C3', 'E3', 'G3', 'D4', 'E4'],
    Am: ['A2', 'E3', 'G3', 'C4', 'E4'], D: ['D3', 'A3', 'D4', 'F#4', 'A4'],
  },
  sections: [
    { name: 'gate', bars: 4, prog: ['G', 'C', 'G', 'D'], parts: { pick: PICK } },
    { name: 'the road', bars: 8, prog: A, parts: { pick: PICK, lead: { notes: TUNE } } },
    { name: 'with company', bars: 8, prog: A, parts: { pick: PICK, lead: { notes: TUNE }, bass: { ...BASS, octave: -1 } }, drums: FEET },
    { name: 'ridge', bars: 8, prog: B, parts: { pick: PICK, lead: { notes: HIGH }, flute: { notes: FLUTE }, bass: { ...BASS, octave: -1 } }, drums: FEET },
    { name: 'shade', bars: 4, prog: ['Em', 'C', 'G', 'D'], parts: { pick: PICK, flute: { notes: line(16, 0.5, 'G5/12 ./4', 'E5/12 ./4', 'D5/12 ./4', 'A4/12 ./4') } } },
    { name: 'all the way', bars: 8, prog: A, parts: { pick: PICK, lead: { notes: TUNE }, flute: { notes: FLUTE_LAST }, bass: { ...BASS, octave: -1 } }, drums: FEET },
    { name: 'ridge again', bars: 8, prog: B, parts: { pick: PICK, lead: { notes: HIGH }, flute: { notes: FLUTE }, bass: { ...BASS, octave: -1 } }, drums: FEET },
    { name: 'porch', bars: 4, prog: ['C', 'D', 'G', 'G'], parts: { pick: PICK, lead: { notes: line(16, 0.6, 'E5/8 G5/8', 'F#5/8 D5/8', 'B4/4 D5/4 G5/8', './16') } } },
  ],
};

})();

tracks["kantrum-surin"] = (() => {
// Surin Nights — an original tune in the style of kantrum (southern Isan, Khmer-Thai): a bowed tro fiddle with slides,
// skor drums in a steady trot, ching and chap, a plucked kse diev-like drone, on an A minor pentatonic.

const DRONE = { arp: '0...0...0...0...', len: 3.5 };
const BASS = { line: [[0, 0, 3, 1], [6, 7, 2, 0.7], [8, 0, 3, 0.9], [14, 7, 2, 0.7]] };
const SKOR = { tom: ['l.m.l.m.l.mml.m.', 'l.m.l.m.l.m.hhmm'], hat: 'O...x...O...x...', kick: 'X.......X.......' };

const TRO = [
  [[0, 'E5', 3], [3, 'D5', 1], [4, 'C5', 2], [6, 'D5', 2], [8, 'E5', 2], [10, 'G5', 2], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'C5', 2], [4, 'A4', 4], [8, 'C5', 2], [10, 'D5', 2], [12, 'A4', 4]],
  [[0, 'A5', 3], [3, 'G5', 1], [4, 'E5', 2], [6, 'G5', 2], [8, 'A5', 2], [10, 'C6', 2], [12, 'A5', 4]],
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'D5', 2], [6, 'C5', 2], [8, 'A4', 8]],
];
const PROG = ['Am', 'G', 'Am', 'Am'];

return {
  id: 'kantrum-surin',
  title: 'Surin Nights',
  mood: ['kantrum', 'thai', 'trance-like'],
  use: 'Isan village night, ritual, festival dance',
  key: 'A minor pentatonic',
  bpm: 118,
  humanize: 0.006,
  master: { tone: 8500, drive: 1.2, duck: 0, reverb: 0.5, reverbTime: 2, echoSteps: 3, echoFeedback: 0.25, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.3, level: 0.6 },
    hat: { freq: 6500, level: 0.08, decay: 0.03, open: 0.4 },
    tom: { from: 150, to: 95, decay: 0.22, level: 0.4, skin: 0.2 },
  },
  instruments: {
    tro: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 9, gain: 0.5 }], cutoff: 2200, q: 2.5, env: [0.06, 0.2, 0.85, 0.12], level: 0.28, vibrato: { rate: 6, depth: 0.016, delay: 0.1 }, reverb: 0.4, gate: 0.95 },
    drone: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 1400, filterEnv: 2000, filterDecay: 0.06, env: [0.002, 0.8, 0.2, 0.5], level: 0.2, reverb: 0.4, pan: -0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.3, 0.6, 0.1], level: 0.2 },
  },
  chords: {
    Am: ['A1', 'A3', 'E4'],
    G: ['G1', 'G3', 'D4'],
  },
  sections: [
    { name: 'call', bars: 4, prog: PROG, parts: { drone: DRONE, tro: { notes: TRO.slice(2) } } },
    { name: 'trot', bars: 8, prog: PROG, parts: { drone: DRONE, bass: BASS, tro: { notes: TRO } }, drums: SKOR },
    { name: 'trot, higher', bars: 8, prog: PROG, parts: { drone: DRONE, bass: BASS, tro: { notes: TRO, octave: 1 } }, drums: SKOR },
  ],
};

})();

tracks["keyboard-storm"] = (() => {
// Keyboard Storm — an original piano sprint in E minor: relentless left-hand ostinato, right-hand runs at thirty-second-note speed and a big-chord finish. Written in the spirit of the "impossible piano" internet challenge pieces, with its own notes.

const PRE_R = [
  [[0,  'E5',  8],  [8,  'B4',  8],  [16,  'G5',  8],  [24,  'E5',  8]],
  [[0,  'E5',  8],  [8,  'C5',  8],  [16,  'G5',  8],  [24,  'E5',  8]],
  [[0,  'E5',  8],  [8,  'A4',  8],  [16,  'C5',  8],  [24,  'E5',  8]],
  [[0,  'D#5',  8],  [8,  'F#5',  8],  [16,  'B4',  8],  [24,  'D#5',  8]],
];

const PRE_L = [
  [[0,  'E2',  8],  [8,  'E3',  8],  [16,  'B2',  8],  [24,  'E3',  8]],
  [[0,  'C3',  8],  [8,  'C4',  8],  [16,  'G3',  8],  [24,  'C4',  8]],
  [[0,  'A2',  8],  [8,  'A3',  8],  [16,  'E3',  8],  [24,  'A3',  8]],
  [[0,  'B2',  8],  [8,  'B3',  8],  [16,  'F#3',  8],  [24,  'B3',  8]],
];

const CLIMB_R = [
  [[0,  'E4',  2],  [2,  'G4',  2],  [4,  'B4',  2],  [6,  'E5',  2],  [8,  'G5',  2],  [10,  'B5',  2],  [12,  'E6',  2],  [14,  'B5',  2],  [16,  'G5',  2],  [18,  'E5',  2],  [20,  'B4',  2],  [22,  'G4',  2],  [24,  'E4',  2],  [26,  'G4',  2],  [28,  'B4',  2],  [30,  'E5',  2]],
  [[0,  'E4',  2],  [2,  'G4',  2],  [4,  'C5',  2],  [6,  'E5',  2],  [8,  'G5',  2],  [10,  'C6',  2],  [12,  'E6',  2],  [14,  'C6',  2],  [16,  'G5',  2],  [18,  'E5',  2],  [20,  'C5',  2],  [22,  'G4',  2],  [24,  'E4',  2],  [26,  'G4',  2],  [28,  'C5',  2],  [30,  'E5',  2]],
  [[0,  'E4',  2],  [2,  'A4',  2],  [4,  'C5',  2],  [6,  'E5',  2],  [8,  'A5',  2],  [10,  'C6',  2],  [12,  'E6',  2],  [14,  'C6',  2],  [16,  'A5',  2],  [18,  'E5',  2],  [20,  'C5',  2],  [22,  'A4',  2],  [24,  'E4',  2],  [26,  'A4',  2],  [28,  'C5',  2],  [30,  'E5',  2]],
  [[0,  'F#4',  2],  [2,  'A4',  2],  [4,  'B4',  2],  [6,  'D#5',  2],  [8,  'F#5',  2],  [10,  'A5',  2],  [12,  'B5',  2],  [14,  'D#6',  2],  [16,  'B5',  2],  [18,  'A5',  2],  [20,  'F#5',  2],  [22,  'D#5',  2],  [24,  'B4',  2],  [26,  'A4',  2],  [28,  'F#4',  2],  [30,  'A4',  2]],
];

const CLIMB_L = [
  [[0,  'E2',  4],  [4,  'E3',  4],  [8,  'B2',  4],  [12,  'E3',  4],  [16,  'E2',  4],  [20,  'E3',  4],  [24,  'B2',  4],  [28,  'E3',  4]],
  [[0,  'C3',  4],  [4,  'C4',  4],  [8,  'G3',  4],  [12,  'C4',  4],  [16,  'C3',  4],  [20,  'C4',  4],  [24,  'G3',  4],  [28,  'C4',  4]],
  [[0,  'A2',  4],  [4,  'A3',  4],  [8,  'E3',  4],  [12,  'A3',  4],  [16,  'A2',  4],  [20,  'A3',  4],  [24,  'E3',  4],  [28,  'A3',  4]],
  [[0,  'B2',  4],  [4,  'B3',  4],  [8,  'F#3',  4],  [12,  'B3',  4],  [16,  'B2',  4],  [20,  'B3',  4],  [24,  'F#3',  4],  [28,  'B3',  4]],
];

const RUSH_R = [
  [[0,  'E4',  1],  [1,  'G4',  1],  [2,  'B4',  1],  [3,  'E5',  1],  [4,  'G5',  1],  [5,  'B5',  1],  [6,  'E6',  1],  [7,  'B5',  1],  [8,  'G5',  1],  [9,  'E5',  1],  [10,  'B4',  1],  [11,  'G4',  1],  [12,  'E4',  1],  [13,  'G4',  1],  [14,  'B4',  1],  [15,  'E5',  1],  [16,  'G5',  1],  [17,  'B5',  1],  [18,  'E6',  1],  [19,  'B5',  1],  [20,  'G5',  1],  [21,  'E5',  1],  [22,  'B4',  1],  [23,  'G4',  1],  [24,  'E4',  1],  [25,  'G4',  1],  [26,  'B4',  1],  [27,  'E5',  1],  [28,  'G5',  1],  [29,  'B5',  1],  [30,  'E6',  1],  [31,  'B5',  1]],
  [[0,  'E4',  1],  [1,  'G4',  1],  [2,  'C5',  1],  [3,  'E5',  1],  [4,  'G5',  1],  [5,  'C6',  1],  [6,  'E6',  1],  [7,  'C6',  1],  [8,  'G5',  1],  [9,  'E5',  1],  [10,  'C5',  1],  [11,  'G4',  1],  [12,  'E4',  1],  [13,  'G4',  1],  [14,  'C5',  1],  [15,  'E5',  1],  [16,  'G5',  1],  [17,  'C6',  1],  [18,  'E6',  1],  [19,  'C6',  1],  [20,  'G5',  1],  [21,  'E5',  1],  [22,  'C5',  1],  [23,  'G4',  1],  [24,  'E4',  1],  [25,  'G4',  1],  [26,  'C5',  1],  [27,  'E5',  1],  [28,  'G5',  1],  [29,  'C6',  1],  [30,  'E6',  1],  [31,  'C6',  1]],
  [[0,  'E4',  1],  [1,  'A4',  1],  [2,  'C5',  1],  [3,  'E5',  1],  [4,  'A5',  1],  [5,  'C6',  1],  [6,  'E6',  1],  [7,  'C6',  1],  [8,  'A5',  1],  [9,  'E5',  1],  [10,  'C5',  1],  [11,  'A4',  1],  [12,  'E4',  1],  [13,  'A4',  1],  [14,  'C5',  1],  [15,  'E5',  1],  [16,  'A5',  1],  [17,  'C6',  1],  [18,  'E6',  1],  [19,  'C6',  1],  [20,  'A5',  1],  [21,  'E5',  1],  [22,  'C5',  1],  [23,  'A4',  1],  [24,  'E4',  1],  [25,  'A4',  1],  [26,  'C5',  1],  [27,  'E5',  1],  [28,  'A5',  1],  [29,  'C6',  1],  [30,  'E6',  1],  [31,  'C6',  1]],
  [[0,  'F#4',  1],  [1,  'A4',  1],  [2,  'B4',  1],  [3,  'D#5',  1],  [4,  'F#5',  1],  [5,  'A5',  1],  [6,  'B5',  1],  [7,  'D#6',  1],  [8,  'B5',  1],  [9,  'A5',  1],  [10,  'F#5',  1],  [11,  'D#5',  1],  [12,  'B4',  1],  [13,  'A4',  1],  [14,  'F#4',  1],  [15,  'A4',  1],  [16,  'B4',  1],  [17,  'D#5',  1],  [18,  'F#5',  1],  [19,  'A5',  1],  [20,  'B5',  1],  [21,  'D#6',  1],  [22,  'B5',  1],  [23,  'A5',  1],  [24,  'F#5',  1],  [25,  'D#5',  1],  [26,  'B4',  1],  [27,  'A4',  1],  [28,  'F#4',  1],  [29,  'A4',  1],  [30,  'B4',  1],  [31,  'D#5',  1]],
];

const RUSH_L = [
  [[0,  'E2',  2],  [2,  'E3',  2],  [4,  'B2',  2],  [6,  'E3',  2],  [8,  'E2',  2],  [10,  'E3',  2],  [12,  'B2',  2],  [14,  'E3',  2],  [16,  'E2',  2],  [18,  'E3',  2],  [20,  'B2',  2],  [22,  'E3',  2],  [24,  'E2',  2],  [26,  'E3',  2],  [28,  'B2',  2],  [30,  'E3',  2]],
  [[0,  'C3',  2],  [2,  'C4',  2],  [4,  'G3',  2],  [6,  'C4',  2],  [8,  'C3',  2],  [10,  'C4',  2],  [12,  'G3',  2],  [14,  'C4',  2],  [16,  'C3',  2],  [18,  'C4',  2],  [20,  'G3',  2],  [22,  'C4',  2],  [24,  'C3',  2],  [26,  'C4',  2],  [28,  'G3',  2],  [30,  'C4',  2]],
  [[0,  'A2',  2],  [2,  'A3',  2],  [4,  'E3',  2],  [6,  'A3',  2],  [8,  'A2',  2],  [10,  'A3',  2],  [12,  'E3',  2],  [14,  'A3',  2],  [16,  'A2',  2],  [18,  'A3',  2],  [20,  'E3',  2],  [22,  'A3',  2],  [24,  'A2',  2],  [26,  'A3',  2],  [28,  'E3',  2],  [30,  'A3',  2]],
  [[0,  'B2',  2],  [2,  'B3',  2],  [4,  'F#3',  2],  [6,  'B3',  2],  [8,  'B2',  2],  [10,  'B3',  2],  [12,  'F#3',  2],  [14,  'B3',  2],  [16,  'B2',  2],  [18,  'B3',  2],  [20,  'F#3',  2],  [22,  'B3',  2],  [24,  'B2',  2],  [26,  'B3',  2],  [28,  'F#3',  2],  [30,  'B3',  2]],
];

const STORM_R = [
  [[0,  'E4',  1],  [1,  'G4',  1],  [2,  'B4',  1],  [3,  'E5',  1],  [4,  'G5',  1],  [5,  'B5',  1],  [6,  'E6',  1],  [7,  'B5',  1],  [8,  'G5',  1],  [9,  'E5',  1],  [10,  'B4',  1],  [11,  'G4',  1],  [12,  'E4',  1],  [13,  'G4',  1],  [14,  'B4',  1],  [15,  'E5',  1],  [16,  'G5',  1],  [17,  'B5',  1],  [18,  'E6',  1],  [19,  'B5',  1],  [20,  'G5',  1],  [21,  'E5',  1],  [22,  'B4',  1],  [23,  'G4',  1],  [24,  'E4',  1],  [25,  'G4',  1],  [26,  'B4',  1],  [27,  'E5',  1],  [28,  'G5',  1],  [29,  'B5',  1],  [30,  'E6',  1],  [31,  'B5',  1]],
  [[0,  'A4',  1],  [1,  'B4',  1],  [2,  'C5',  1],  [3,  'D#5',  1],  [4,  'E5',  1],  [5,  'F#5',  1],  [6,  'G5',  1],  [7,  'A5',  1],  [8,  'B5',  1],  [9,  'C6',  1],  [10,  'D#6',  1],  [11,  'E6',  1],  [12,  'D#6',  1],  [13,  'C6',  1],  [14,  'B5',  1],  [15,  'A5',  1],  [16,  'G5',  1],  [17,  'F#5',  1],  [18,  'E5',  1],  [19,  'D#5',  1],  [20,  'C5',  1],  [21,  'B4',  1],  [22,  'A4',  1],  [23,  'G4',  1],  [24,  'F#4',  1],  [25,  'E4',  1],  [26,  'F#4',  1],  [27,  'G4',  1],  [28,  'A4',  1],  [29,  'B4',  1],  [30,  'C5',  1],  [31,  'D#5',  1]],
  [[0,  'E6',  1],  [1,  'C6',  1],  [2,  'A5',  1],  [3,  'E5',  1],  [4,  'C5',  1],  [5,  'A4',  1],  [6,  'E4',  1],  [7,  'A4',  1],  [8,  'C5',  1],  [9,  'E5',  1],  [10,  'A5',  1],  [11,  'C6',  1],  [12,  'E6',  1],  [13,  'C6',  1],  [14,  'A5',  1],  [15,  'E5',  1],  [16,  'C5',  1],  [17,  'A4',  1],  [18,  'E4',  1],  [19,  'A4',  1],  [20,  'C5',  1],  [21,  'E5',  1],  [22,  'A5',  1],  [23,  'C6',  1],  [24,  'E6',  1],  [25,  'C6',  1],  [26,  'A5',  1],  [27,  'E5',  1],  [28,  'C5',  1],  [29,  'A4',  1],  [30,  'E4',  1],  [31,  'A4',  1]],
  [[0,  'G5',  1],  [1,  'A5',  1],  [2,  'B5',  1],  [3,  'C6',  1],  [4,  'D#6',  1],  [5,  'E6',  1],  [6,  'D#6',  1],  [7,  'C6',  1],  [8,  'B5',  1],  [9,  'A5',  1],  [10,  'G5',  1],  [11,  'F#5',  1],  [12,  'E5',  1],  [13,  'D#5',  1],  [14,  'C5',  1],  [15,  'B4',  1],  [16,  'A4',  1],  [17,  'G4',  1],  [18,  'F#4',  1],  [19,  'E4',  1],  [20,  'F#4',  1],  [21,  'G4',  1],  [22,  'A4',  1],  [23,  'B4',  1],  [24,  'C5',  1],  [25,  'D#5',  1],  [26,  'E5',  1],  [27,  'F#5',  1],  [28,  'G5',  1],  [29,  'A5',  1],  [30,  'B5',  1],  [31,  'C6',  1]],
];

const STORM_S = [
  [[0,  'G4',  6],  [0,  'E5',  6],  [8,  'G4',  6],  [8,  'E5',  6],  [16,  'G4',  6],  [16,  'E5',  6],  [24,  'G4',  6],  [24,  'E5',  6]],
  [[0,  'E4',  6],  [0,  'C5',  6],  [8,  'E4',  6],  [8,  'C5',  6],  [16,  'E4',  6],  [16,  'C5',  6],  [24,  'E4',  6],  [24,  'C5',  6]],
  [[0,  'E4',  6],  [0,  'C5',  6],  [8,  'E4',  6],  [8,  'C5',  6],  [16,  'E4',  6],  [16,  'C5',  6],  [24,  'E4',  6],  [24,  'C5',  6]],
  [[0,  'F#4',  6],  [0,  'B4',  6],  [8,  'F#4',  6],  [8,  'B4',  6],  [16,  'F#4',  6],  [16,  'B4',  6],  [24,  'F#4',  6],  [24,  'B4',  6]],
];

const FINAL_R = [
  [[0,  'E5',  8],  [8,  'B5',  8],  [16,  'G5',  8],  [24,  'E6',  8]],
  [[0,  'E5',  8],  [8,  'C6',  8],  [16,  'G5',  8],  [24,  'E6',  8]],
  [[0,  'E5',  8],  [8,  'C6',  8],  [16,  'A5',  8],  [24,  'E6',  8]],
  [[0,  'F#5',  8],  [8,  'B5',  8],  [16,  'A5',  8],  [24,  'D#6',  8]],
];

const FINAL_L = [
  [[0,  'E2',  4],  [4,  'E3',  4],  [8,  'B2',  4],  [12,  'E3',  4],  [16,  'E2',  4],  [20,  'E3',  4],  [24,  'B2',  4],  [28,  'E3',  4]],
  [[0,  'C3',  4],  [4,  'C4',  4],  [8,  'G3',  4],  [12,  'C4',  4],  [16,  'C3',  4],  [20,  'C4',  4],  [24,  'G3',  4],  [28,  'C4',  4]],
  [[0,  'A2',  4],  [4,  'A3',  4],  [8,  'E3',  4],  [12,  'A3',  4],  [16,  'A2',  4],  [20,  'A3',  4],  [24,  'E3',  4],  [28,  'A3',  4]],
  [[0,  'B2',  4],  [4,  'B3',  4],  [8,  'F#3',  4],  [12,  'B3',  4],  [16,  'B2',  4],  [20,  'B3',  4],  [24,  'F#3',  4],  [28,  'B3',  4]],
];

const PROG = ['Em', 'C', 'Am', 'B7'];

return {
  id: 'keyboard-storm',
  title: 'Keyboard Storm',
  mood: ['action', 'piano rush'],
  use: 'speedrun, final stage, meme challenge, hands-on-fire moment',
  key: 'E minor',
  bpm: 400,
  displayBpm: 200,
  stepsPerBar: 32,
  humanize: 0,
  master: { tone: 11000, drive: 1.1, duck: 0, reverb: 0.22, reverbTime: 1.6, echoSteps: 3, drumTone: 9000 },
  kit: {},
  instruments: {
    right: { type: 'epiano', ratio: 1, index: 0.55, indexDecay: 0.15, decay: 0.28, sustain: 0.02, release: 0.12, level: 0.2, reverb: 0.2, pan: 0.15 },
    left: { type: 'epiano', ratio: 1, index: 0.4, indexDecay: 0.15, decay: 0.4, sustain: 0.05, release: 0.15, level: 0.2, reverb: 0.15, pan: -0.15 },
    chord: { type: 'epiano', ratio: 1, index: 0.6, indexDecay: 0.2, decay: 0.5, sustain: 0.05, release: 0.2, level: 0.14, reverb: 0.3 },
  },
  chords: {
    Em: ['E2', 'B3', 'E4', 'G4'],
    C: ['C2', 'G3', 'C4', 'E4'],
    Am: ['A1', 'E4', 'A4', 'C5'],
    B7: ['B1', 'D#4', 'A4', 'B4'],
  },
  sections: [
    { name: 'prelude', bars: 4, prog: PROG, parts: { right: { notes: PRE_R }, left: { notes: PRE_L } } },
    { name: 'climb', bars: 8, prog: PROG, parts: { right: { notes: CLIMB_R }, left: { notes: CLIMB_L } } },
    { name: 'rush', bars: 8, prog: PROG, parts: { right: { notes: RUSH_R }, left: { notes: RUSH_L } } },
    { name: 'storm', bars: 8, prog: PROG, parts: { right: { notes: STORM_R }, left: { notes: RUSH_L }, chord: { notes: STORM_S } } },
    { name: 'rush, again', bars: 8, prog: PROG, parts: { right: { notes: RUSH_R }, left: { notes: RUSH_L }, chord: { notes: STORM_S } } },
    { name: 'finale', bars: 4, prog: PROG, parts: { right: { notes: FINAL_R }, left: { notes: FINAL_L }, chord: { notes: STORM_S } } },
  ],
};

})();

tracks["khlui-dawn"] = (() => {
// Khlui Dawn — a calm piece for the khlui (Thai bamboo flute) over a hammered khim and a soft ranat roll, in D pentatonic. The notes are original.

const THEME = [
  [[0,  'F#5',  6],  [6,  'A5',  2],  [8,  'B5',  8]],
  [[0,  'A5',  4],  [4,  'F#5',  4],  [8,  'D5',  8]],
  [[0,  'E5',  4],  [4,  'F#5',  4],  [8,  'A5',  4],  [12,  'F#5',  4]],
  [[0,  'D5',  12],  [12,  'E5',  4]],
];

const ANSWER = [
  [[0,  'B5',  4],  [4,  'A5',  2],  [6,  'F#5',  2],  [8,  'A5',  8]],
  [[0,  'B5',  6],  [6,  'D6',  2],  [8,  'B5',  8]],
  [[0,  'A5',  4],  [4,  'F#5',  2],  [6,  'E5',  2],  [8,  'F#5',  8]],
  [[0,  'D5',  16]],
];

const ROLL = [
  [[0,  'D5',  16]],
  [[0,  'B4',  16]],
  [[0,  'D5',  16]],
  [[0,  'E5',  16]],
];

const KHIM = { arp: '0.1.2.1.0.1.2.1.', len: 1.2, octave: 1 };

const DRONE = { comp: [[0, 16, 0.8]] };

const PROG = ['D', 'Bm', 'D', 'A'];

return {
  id: 'khlui-dawn',
  title: 'Khlui Dawn',
  mood: ['thai classical', 'serene'],
  use: 'sunrise at a temple, meditation, calm village morning',
  key: 'D pentatonic',
  bpm: 58,
  humanize: 0.006,
  master: { tone: 9000, drive: 1.1, duck: 0, reverb: 0.55, reverbTime: 2.2, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 55, sweep: 0.06, decay: 0.25, level: 0.5 },
    hat: { freq: 6500, level: 0.09, decay: 0.03, open: 0.5 },
    tom: { from: 130, to: 95, decay: 0.25, level: 0.45, skin: 0.2 },
  },
  instruments: {
    khlui: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: 1, gain: 0.12 }], cutoff: 3500, env: [0.06, 0.2, 0.85, 0.2], level: 0.2, vibrato: { rate: 5.2, depth: 0.006, delay: 0.35 }, breath: { level: 0.06, freq: 3, q: 3 }, reverb: 0.5, echo: 0.2, gate: 0.95 },
    khim: { type: 'epiano', ratio: 3, index: 0.9, decay: 0.5, sustain: 0.05, release: 0.4, level: 0.32, reverb: 0.4, echo: 0.2, roll: 0.11, rollVel: 0.55 },
    ranat: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: -1, gain: 0.6 }, { wave: 'sine', octave: 2, gain: 0.15 }], cutoff: 3000, filterEnv: 2000, filterDecay: 0.03, env: [0.001, 0.18, 0.05, 0.12], level: 0.3, reverb: 0.35, roll: 0.075, rollVel: 0.65 },
    drone: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: -1, gain: 0.6 }], cutoff: 700, env: [1.2, 1, 0.9, 1.5], level: 0.07, reverb: 0.5 },
  },
  chords: {
    D: ['D2',  'A3',  'D4',  'F#4'],
    Bm: ['B1',  'F#3',  'B3',  'D4'],
    A: ['A1',  'E4',  'A4',  'B4'],
  },
  sections: [
    { name: 'first light', bars: 4, prog: PROG, parts: { khim: KHIM, drone: DRONE } },
    { name: 'flute', bars: 8, prog: PROG, parts: { khlui: { notes: THEME }, khim: KHIM, drone: DRONE } },
    { name: 'sun rises', bars: 8, prog: PROG, parts: { khlui: { notes: ANSWER }, khim: KHIM, ranat: { notes: ROLL }, drone: DRONE } },
    { name: 'quiet', bars: 4, prog: PROG, parts: { khlui: { notes: THEME }, drone: DRONE } },
  ],
};

})();

tracks["kite-season"] = (() => {
// Kite Season — in the manner of northern Thai (Lanna) ensembles: a plucked sueng, a khlui flute and a bowed salo share one pentatonic tune.
// They play it heterophonically: the same melody at the same time, each in its own hand. The ching opens, the chap closes on the strong beat.

// a bar is 'note/length ...': '.' rests, '!' is louder, '-' softer, '/4+8' rings on 8 steps into the next bar
const line = (steps, vel, ...bars) => bars.map(b => {
  let at = 0;
  const out = [];
  for (const x of b.split(' ')) {
    const [, note, len, over, mark] = /^([^/]+)\/(\d+)(?:\+(\d+))?([!-]?)$/.exec(x);
    if (note !== '.') out.push([at, note, +len + +(over || 0), vel + (mark === '!' ? 0.15 : mark === '-' ? -0.18 : 0)]);
    at += +len;
  }
  if (at !== steps) throw new Error('Bar is ' + at + ' steps, not ' + steps + ': ' + b);
  return out;
});

const TUNE = line(16, 0.75,
  'E5/4 G5/4 A5/4! G5/4', 'E5/4 D5/2- C5/2 D5/8', 'C5/4 D5/4 E5/4 G5/4', 'A5/6! G5/2- E5/8',
  'G5/4 A5/4 C6/6! A5/2-', 'G5/4 E5/4 D5/4 E5/4', 'C5/4 A4/4 C5/2 D5/2 E5/4', 'D5/4 C5/2- A4/2 C5/8');
const LOW = line(16, 0.75,
  'A4/6 C5/2- D5/8', 'E5/4! D5/4 C5/4 A4/4', 'G4/6 A4/2- C5/8', 'D5/4 E5/2! D5/2- C5/4 A4/4',
  'A4/4 C5/4 E5/4 G5/4', 'A5/6! G5/2- E5/8', 'D5/4 E5/2 D5/2- C5/4 A4/4', 'G4/4 A4/4 C5/8');
const DUSK = line(16, 0.7, // the same five notes, but A is home now
  'A4/8 E5/8!', 'D5/4 C5/4 A4/8', 'C5/4 D5/4 E5/8', 'G5/6! E5/2- D5/8', 'E5/4 G5/4 A5/8!', 'G5/4 E5/4 D5/4 C5/4', 'D5/6 E5/2- C5/4 G4/4', 'A4/14 ./2');
// the sueng cannot hold a note, so it re-strikes in eighths and leans on the next scale step before moving on
const SCALE = ['G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6'];
const restrike = bars => bars.map(b => b.flatMap(([at, n, len, v]) => Array.from({ length: Math.floor(len / 2) }, (_, k) => {
  const last = k > 0 && k === Math.floor(len / 2) - 1, i = SCALE.indexOf(n);
  return [at + k * 2, last ? SCALE[i + 1] : n, 2, k ? v - 0.2 : v];
})));
const DRONE = { line: [[0, 0, 6, 0.7], [6, 7, 4, 0.45], [8, 12, 6, 0.55], [14, 7, 2, 0.4]] };
const CHING = { ching: { notes: [[[8, 'E7', 8, 0.6]]] }, chap: { notes: [[[0, 'D7', 1, 0.7]]] } };
const DRUM = { tom: ['l.....m.l...m.m.', 'l.....m.l.m.h.m.'] };
const SOFT = { tom: ['l.......l.......', 'l.......l...m...'] };
const C = ['C'], Am = ['Am'];

return {
  id: 'kite-season',
  title: 'Kite Season',
  mood: ['lanna', 'folk'],
  use: 'mountain village, cold season fair, rice terrace, kite festival',
  key: 'C pentatonic',
  bpm: 96,
  humanize: 0.006,
  feel: { tom: 0.004, loose: 0.006 },
  master: { tone: 9000, drive: 1, duck: 1, reverb: 1, reverbTime: 1.8, reverbDamp: 0.6, drumTone: 3500, level: 0.88 },
  kit: { tom: { from: 150, to: 92, decay: 0.3, level: 0.2, skin: 0.16 } },
  instruments: {
    sueng: { type: 'pluck', level: 0.5, damp: 0.16, bright: 0.8, pick: 0.1, ring: 2.2, cutoff: 7500, release: 0.08, loose: 0.008, pan: -0.35, reverb: 0.25, body: [[240, 6, 1], [520, 7, 0.8], [980, 6, 0.4]] },
    khlui: { type: 'wind', roll: 0.95, air: 0.24, vib: 16, vibRate: 5.6, attack: 0.05, level: 0.38, cutoff: 6500, release: 0.07, slide: -0.7, late: 0.01, loose: 0.015, pan: 0.15, reverb: 0.55 },
    salo: { type: 'bow', dark: 0.02, vib: 18, vibRate: 5.8, air: 0.1, attack: 0.06, level: 0.34, cutoff: 4800, release: 0.07, slide: -1.2, late: 0.02, loose: 0.015, pan: 0.42, reverb: 0.45 },
    drone: { type: 'pluck', level: 0.5, damp: 0.25, bright: 0.45, pick: 0.15, ring: 4, cutoff: 3200, release: 0.2, loose: 0.006, pan: -0.12, reverb: 0.25 },
    ching: { type: 'mallet', modes: [[1, 1, 3.2], [1.503, 0.5, 2.4], [2.61, 0.3, 1]], stick: 0.1, level: 0.17, cutoff: 11000, release: 0.5, pan: 0.3, reverb: 0.4 },
    chap: { type: 'mallet', modes: [[1, 1, 0.12], [1.47, 0.8, 0.09], [2.3, 0.6, 0.06]], stick: 0.5, level: 0.17, cutoff: 10000, release: 0.02, pan: 0.3, reverb: 0.2 },
  },
  chords: { C: ['C2', 'G3', 'C4'], Am: ['A1', 'E3', 'A3'] },
  sections: [
    { name: 'string and paper', bars: 4, prog: C, parts: { drone: DRONE, sueng: { notes: restrike(TUNE.slice(0, 4)) } } },
    { name: 'first wind', bars: 8, prog: C, parts: { drone: DRONE, sueng: { notes: restrike(TUNE) }, khlui: { notes: TUNE }, ...CHING }, drums: DRUM },
    { name: 'the long tail', bars: 8, prog: C, parts: { drone: DRONE, sueng: { notes: restrike(LOW) }, salo: { notes: LOW }, ...CHING }, drums: DRUM },
    { name: 'dusk', bars: 8, prog: Am, parts: { drone: { line: [[0, 0, 14, 0.7], [8, 7, 7, 0.45]] }, khlui: { notes: DUSK } }, drums: SOFT },
    { name: 'dusk, two voices', bars: 8, prog: Am, parts: { drone: { line: [[0, 0, 14, 0.7], [8, 7, 7, 0.45]] }, salo: { notes: DUSK }, sueng: { notes: restrike(DUSK) }, ...CHING }, drums: SOFT },
    { name: 'everyone up the hill', bars: 16, prog: C, parts: { drone: DRONE, sueng: { notes: restrike([...TUNE, ...LOW]) }, khlui: { notes: [...TUNE, ...LOW] }, salo: { notes: [...TUNE, ...LOW], octave: -1 }, ...CHING }, drums: DRUM },
    { name: 'line cut', bars: 2, prog: C, parts: { drone: { line: [[0, 0, 15, 0.7], [2, 12, 13, 0.5]] }, khlui: { notes: line(16, 0.6, 'G5/4 E5/4 D5/8', 'C5/14 ./2') } } },
  ],
};

})();

tracks["koto-rain"] = (() => {
// Koto Rain — Japanese lofi in A, built on the hirajoshi-style scale (A B C E F): plucked koto arpeggios, a breathy shakuhachi tune, a distant temple bell and rain.

const KOTO = { arp: '0.1.2.3.2.1.0.1.', len: 3 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 16, 0.8]] };
const FLUTE = [
  [[0, 'E5', 6], [6, 'C5', 2], [8, 'A4', 8]],
  [[0, 'F5', 4], [4, 'E5', 4], [8, 'C5', 8]],
  [[0, 'A5', 6], [6, 'F5', 2], [8, 'E5', 4], [12, 'C5', 4]],
  [[0, 'B4', 4], [4, 'E5', 4], [8, 'A4', 8]],
];
const BELL = [[[0, 'A5', 16]], [], [], []];
const RAIN = { hat: 'x.xxx.xx.xxxx.x.' };
const SOFT = { kick: 'X.........x.....', snare: '....x.......x...', hat: 'x.xxx.xx.xxxx.x.' };
const PROG = ['Am9', 'Fmaj7', 'Dm9', 'Esus'];

return {
  id: 'koto-rain',
  title: 'Koto Rain',
  mood: ['lofi', 'japanese'],
  use: 'rainy shrine, tea house, quiet town level, night study',
  key: 'A hirajoshi',
  bpm: 68,
  swing: 0.1,
  humanize: 0.015,
  master: { wobble: true, crackle: 0.5, tone: 5000, drive: 1.2, duck: 0.1, reverb: 0.6, reverbTime: 2.8, echoSteps: 3, drumTone: 9000 },
  kit: {
    kick: { from: 95, to: 50, sweep: 0.07, decay: 0.28, level: 0.7 },
    snare: { freq: 2200, q: 0.6, level: 0.2, decay: 0.12, body: 190, bodyLevel: 0.1, late: 0.01 },
    hat: { freq: 4000, level: 0.05, decay: 0.1 },
  },
  instruments: {
    koto: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.18 }], cutoff: 1400, filterEnv: 2500, filterDecay: 0.06, env: [0.002, 0.9, 0.04, 0.4], level: 0.3, glide: { from: -1, time: 0.04 }, reverb: 0.5, echo: 0.2 },
    flute: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.25 }], cutoff: 2000, env: [0.08, 0.3, 0.75, 0.4], level: 0.16, vibrato: { rate: 4.8, depth: 0.008, delay: 0.4 }, breath: { level: 0.08, freq: 2.2, q: 2 }, reverb: 0.55, echo: 0.2, gate: 0.95 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'triangle', detune: 8 }], cutoff: 700, env: [1.4, 1, 0.85, 2], level: 0.1, reverb: 0.8 },
    bell: { type: 'epiano', ratio: 3.5, index: 0.5, indexDecay: 0.6, decay: 4, sustain: 0.05, release: 2, level: 0.16, reverb: 0.8, echo: 0.3 },
    bass: { type: 'synth', wave: 'sine', env: [0.2, 1, 0.9, 0.8], level: 0.14 },
  },
  chords: {
    Am9: ['A1', 'E3', 'B3', 'C4', 'E4'],
    Fmaj7: ['F1', 'C3', 'E3', 'A3', 'C4'],
    Dm9: ['D2', 'A3', 'C4', 'E4', 'F4'],
    Esus: ['E2', 'B3', 'E4', 'A4'],
  },
  sections: [
    { name: 'rain', bars: 4, prog: PROG, parts: { pad: PAD, bell: { notes: BELL } }, drums: RAIN },
    { name: 'koto', bars: 8, prog: PROG, parts: { pad: PAD, koto: KOTO, bass: BASS }, drums: RAIN },
    { name: 'shakuhachi', bars: 8, prog: PROG, parts: { pad: PAD, koto: KOTO, bass: BASS, flute: { notes: FLUTE } }, drums: SOFT },
    { name: 'shakuhachi, again', bars: 8, prog: PROG, parts: { pad: PAD, koto: KOTO, bass: BASS, flute: { notes: FLUTE, octave: 1 } }, drums: SOFT },
    { name: 'bell', bars: 4, prog: PROG, parts: { pad: PAD, koto: KOTO, bell: { notes: BELL } }, drums: RAIN },
  ],
};

})();

tracks["lagoon-sway"] = (() => {
// Lagoon Sway — Hawaiian-style island tune in C: ukulele strum, slack-key bass, a steel-guitar slide melody, soft shaker, 6/8 sway.

const UKE = { comp: [[0, 2, 0.9], [3, 1, 0.6], [6, 2, 0.8], [9, 1, 0.6]], strum: 0.012 };
const BASS = { line: [[0, 0, 5, 1], [6, 7, 5, 0.7]] };
const SHAKE = { hat: 'x.xx.xx.xx.x', kick: 'o.....o.....' };

const STEEL = [
  [[0, 'E5', 6], [6, 'G5', 3], [9, 'E5', 3]],
  [[0, 'D5', 6], [6, 'F5', 3], [9, 'D5', 3]],
  [[0, 'C5', 3], [3, 'E5', 3], [6, 'G5', 6]],
  [[0, 'F5', 4], [4, 'E5', 4], [8, 'D5', 4]],
  [[0, 'E5', 3], [3, 'G5', 3], [6, 'C6', 6]],
  [[0, 'B5', 6], [6, 'A5', 3], [9, 'G5', 3]],
  [[0, 'A5', 4], [4, 'F5', 4], [8, 'D5', 4]],
  [[0, 'C5', 12]],
];
const PROG = ['C', 'Am', 'F', 'G7', 'C', 'Am', 'D7', 'G7'];

return {
  id: 'lagoon-sway',
  title: 'Lagoon Sway',
  mood: ['hawaiian', 'sunny'],
  use: 'beach resort, island hub, relaxed minigame',
  key: 'C major',
  bpm: 88,
  displayBpm: 88,
  stepsPerBar: 12,
  humanize: 0.008,
  master: { tone: 8000, drive: 1, duck: 0, reverb: 0.55, reverbTime: 2, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.25, level: 0.9 },
    hat: { freq: 6500, level: 0.45, decay: 0.045 },
  },
  instruments: {
    uke: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'square', gain: 0.15 }], cutoff: 2400, filterEnv: 2000, filterDecay: 0.04, env: [0.002, 0.2, 0.1, 0.1], level: 0.39, pan: -0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.4, 0.5, 0.15], level: 0.2 },
    steel: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }, { wave: 'sine', octave: 1, gain: 0.1 }], env: [0.08, 0.4, 0.85, 0.5], level: 0.22, vibrato: { rate: 5, depth: 0.012, delay: 0.3 }, reverb: 0.6, echo: 0.3, gate: 0.97, pan: 0.2 },
  },
  chords: {
    C: ['C2', 'E3', 'G3', 'C4'],
    Am: ['A1', 'E3', 'A3', 'C4'],
    F: ['F2', 'C3', 'F3', 'A3'],
    G7: ['G1', 'F3', 'B3', 'D4'],
    D7: ['D2', 'F#3', 'C4', 'D4'],
  },
  sections: [
    { name: 'tide in', bars: 4, prog: ['C', 'Am', 'F', 'G7'], parts: { uke: UKE, bass: BASS } },
    { name: 'sway', bars: 8, prog: PROG, parts: { uke: UKE, bass: BASS, steel: { notes: STEEL } }, drums: SHAKE },
    { name: 'sway, again', bars: 8, prog: PROG, parts: { uke: UKE, bass: BASS, steel: { notes: STEEL, octave: 1 } }, drums: SHAKE },
  ],
};

})();

tracks["lagos-sunrise"] = (() => {
// Lagos Sunrise — afrobeat in A minor: interlocking guitars, a long bass ostinato, horn riffs, shekere and busy toms.

const GUITAR_A = { arp: '0.1.0.1.0.1.0.1.', len: 0.5 };
const GUITAR_B = { arp: '.2.2..2..2.2..2.', len: 0.5 };
const BASS = { line: ['0..7.0..a..7.5..', '0..7.0..c.a.7...'], len: 1.4 };
const DRUMS = { kick: 'X.....X...X.....', snare: '....x.......x..x', hat: 'xxxxxxxxxxxxxxxx', tom: '......m.....l...' };
const HORN_RIFF = [
  [[0, 'E5', 2], [3, 'G5', 2], [6, 'A5', 4]],
  [[0, 'C6', 2], [3, 'A5', 2], [6, 'G5', 2], [8, 'E5', 4]],
];

return {
  id: 'lagos-sunrise',
  title: 'Lagos Sunrise',
  mood: ['afrobeat', 'groove'],
  use: 'market city, crafting loop, open world travel',
  key: 'A minor (Dorian)',
  bpm: 112,
  humanize: 0.005,
  master: { tone: 9000, drive: 1.3, duck: 0, reverb: 0.35, reverbTime: 1.6, drumTone: 10000 },
  kit: {
    kick: { from: 110, to: 48, sweep: 0.06, decay: 0.25, level: 0.85 },
    snare: { freq: 2200, q: 1, level: 0.35, decay: 0.1, body: 230, bodyLevel: 0.2, late: 0 },
    hat: { freq: 6500, level: 0.06, decay: 0.025 },
    tom: { from: 150, to: 95, decay: 0.25, level: 0.4 },
  },
  instruments: {
    gtrA: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2500, filterEnv: 1500, filterDecay: 0.03, env: [0.002, 0.08, 0.2, 0.04], level: 0.27, pan: -0.35 },
    gtrB: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2800, filterEnv: 1500, filterDecay: 0.03, env: [0.002, 0.08, 0.2, 0.04], level: 0.4, pan: 0.35 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 550, env: [0.004, 0.2, 0.6, 0.05], level: 0.15 },
    horns: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }, { wave: 'square', octave: -1, gain: 0.4 }], cutoff: 2200, filterEnv: 1400, filterDecay: 0.1, env: [0.02, 0.2, 0.8, 0.1], level: 0.26, reverb: 0.3, gate: 0.88 },
  },
  chords: {
    Am7: ['A1', 'G3', 'C4', 'E4'],
    D9: ['D2', 'F#3', 'C4', 'E4'],
  },
  sections: [
    { name: 'groove', bars: 4, prog: ['Am7', 'Am7', 'D9', 'Am7'], parts: { gtrA: GUITAR_A, bass: BASS }, drums: DRUMS },
    { name: 'interlock', bars: 8, prog: ['Am7', 'Am7', 'D9', 'Am7'], parts: { gtrA: GUITAR_A, gtrB: GUITAR_B, bass: BASS }, drums: DRUMS },
    { name: 'horns', bars: 8, prog: ['Am7', 'Am7', 'D9', 'Am7'], parts: { gtrA: GUITAR_A, gtrB: GUITAR_B, bass: BASS, horns: { notes: HORN_RIFF } }, drums: DRUMS },
  ],
};

})();

tracks["lanna-mist"] = (() => {
// Lanna Mist — an original tune in the style of northern Thai (Lanna) salo-so-sueng music: the sueng (plucked lute)
// picking, the salo (bowed fiddle) singing above, a slow gong-drum pulse, on a G major pentatonic.

const SUENG = { arp: ['0.1.2.1.0.1.2.3.', '0.2.1.2.0.2.3.2.'], len: 1.2 };
const BASS = { line: [[0, 0, 8, 1], [8, 7, 8, 0.8]] };
const PULSE = { tom: 'l.......m.......', hat: '....x.......x...' };

const SALO = [
  [[0, 'D5', 4], [4, 'E5', 2], [6, 'G5', 2], [8, 'A5', 6], [14, 'G5', 2]],
  [[0, 'E5', 4], [4, 'D5', 4], [8, 'B4', 8]],
  [[0, 'G5', 4], [4, 'A5', 2], [6, 'B5', 2], [8, 'D6', 4], [12, 'B5', 4]],
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'E5', 2], [8, 'G5', 8]],
];
const PROG = ['G', 'Em', 'C', 'G'];

return {
  id: 'lanna-mist',
  title: 'Lanna Mist',
  mood: ['lanna', 'thai', 'misty'],
  use: 'northern mountains, hill village, morning mist',
  key: 'G major pentatonic',
  bpm: 84,
  humanize: 0.008,
  master: { tone: 7500, drive: 1, duck: 0, reverb: 0.7, reverbTime: 3, echoSteps: 3, echoFeedback: 0.3, drumTone: 6000 },
  kit: {
    tom: { from: 100, to: 70, decay: 0.6, level: 0.45, skin: 0.1 },
    hat: { freq: 5500, level: 0.2, decay: 0.3 },
  },
  instruments: {
    sueng: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }, { wave: 'triangle', detune: 6 }], cutoff: 1800, filterEnv: 2500, filterDecay: 0.05, q: 1.5, env: [0.002, 0.5, 0.15, 0.4], level: 0.22, reverb: 0.4, pan: -0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 450, env: [0.03, 0.8, 0.5, 0.6], level: 0.18 },
    salo: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 8, gain: 0.5 }], cutoff: 1800, q: 2.5, env: [0.1, 0.3, 0.85, 0.25], level: 0.39, vibrato: { rate: 5.5, depth: 0.012, delay: 0.2 }, reverb: 0.6, echo: 0.2, gate: 0.96, pan: 0.15 },
  },
  chords: {
    G: ['G1', 'G3', 'B3', 'D4', 'E4'],
    Em: ['E2', 'E3', 'G3', 'B3', 'D4'],
    C: ['C2', 'E3', 'G3', 'A3', 'D4'],
  },
  sections: [
    { name: 'mist', bars: 4, prog: PROG, parts: { sueng: SUENG, bass: BASS } },
    { name: 'salo sings', bars: 8, prog: PROG, parts: { sueng: SUENG, bass: BASS, salo: { notes: SALO } }, drums: PULSE },
    { name: 'sun through', bars: 8, prog: PROG, parts: { sueng: SUENG, bass: BASS, salo: { notes: SALO, octave: -1 } }, drums: PULSE },
  ],
};

})();

tracks["lantern-alley"] = (() => {
// Lantern Alley — lofi in D minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a guitar melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Dm9', 'Bbmaj9', 'Gm9', 'A7'];
const PROG_B = ['Fmaj7', 'C9', 'Bbmaj9', 'A7', 'Dm9', 'Gm9', 'Bbmaj9', 'A7'];

const THEME = [
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'D6', 4], [4, 'A5', 4], [8, 'F5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'Bb5', 8]],
  [[0, 'C#5', 4], [4, 'E5', 4], [8, 'A5', 8]],
];
const BRIDGE = [
  [[0, 'E5', 4], [4, 'A5', 4], [8, 'C6', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'C5', 8]],
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'E5', 4], [4, 'A5', 4], [8, 'C#6', 8]],
  [[0, 'A5', 4], [4, 'F5', 4], [8, 'D5', 8]],
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'D5', 8]],
  [[0, 'D6', 4], [4, 'F5', 4], [8, 'Bb5', 8]],
  [[0, 'A5', 8], [8, 'C#6', 8]],
];

return {
  id: 'lantern-alley',
  title: 'Lantern Alley',
  mood: ['lofi', 'moody'],
  use: 'night market, back street, quiet detective scene',
  key: 'D minor',
  bpm: 73,
  swing: 0.19,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.5, tone: 4500, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.31, vibrato: { rate: 4.8, depth: 0.003, delay: 0.4 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    Bbmaj9: ['Bb1', 'A3', 'C4', 'D4', 'F4'],
    Gm9: ['G1', 'Bb3', 'D4', 'F4', 'A4'],
    A7: ['A1', 'G3', 'C#4', 'E4', 'A4'],
    Fmaj7: ['F1', 'E3', 'A3', 'C4', 'E4'],
    C9: ['C2', 'E3', 'Bb3', 'D4', 'G4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["last-banner"] = (() => {
// Last Banner — epic orchestral in D minor. String ostinato, war drums, brass theme, choir pad.

const OSTINATO = { arp: '0101010101010101', len: 0.8 };
const CHOIR = { comp: [[0, 16, 0.8]] };
const LOW = { line: [[0, 0, 8, 1], [8, 0, 8, 0.85]] };
const TAIKO = { tom: ['l..m..l.l..m.h.h', 'l..m..l.l.ml.hhh'], kick: 'X.......X.......' };
const SOFT_TAIKO = { tom: 'l.......l.......' };
const CLIMAX = { tom: ['l..m..l.l..m.h.h', 'l..m..l.l.ml.hhh'], kick: 'X.......X.......', crash: ['X...............', '................', '................', '................'] };

const THEME = [
  [[0, 'D5', 6], [6, 'E5', 2], [8, 'F5', 8]],
  [[0, 'F5', 4], [4, 'D5', 4], [8, 'Bb4', 8]],
  [[0, 'A4', 4], [4, 'C5', 4], [8, 'F5', 6], [14, 'E5', 2]],
  [[0, 'E5', 8], [8, 'G5', 8]],
  [[0, 'G5', 6], [6, 'F5', 2], [8, 'D5', 8]],
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'C#6', 8], [8, 'A5', 4], [12, 'E5', 4]],
  [[0, 'A5', 16]],
];
const PROG = ['Dm', 'Bb', 'F', 'C', 'Gm', 'Dm', 'A', 'A'];

return {
  id: 'last-banner',
  title: 'Last Banner',
  mood: ['epic', 'orchestral'],
  use: 'opening, war map, final boss, victory march',
  key: 'D minor',
  bpm: 90,
  humanize: 0.004,
  master: { tone: 8000, drive: 1.3, duck: 0.8, reverb: 0.9, reverbTime: 3.2, drumTone: 8000 },
  kit: {
    kick: { from: 80, to: 38, sweep: 0.12, decay: 0.7, level: 0.6 },
    tom: { from: 120, to: 70, decay: 0.55, level: 0.42, skin: 0.2 },
    crash: { freq: 3500, level: 0.22, decay: 2.5 },
    riser: { len: 4, level: 0.1, from: 200, to: 6000 },
  },
  instruments: {
    strings: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }], cutoff: 1600, filterEnv: 1200, filterDecay: 0.08, env: [0.01, 0.15, 0.5, 0.08], level: 0.1, reverb: 0.4, duck: true },
    choir: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25, detune: 8 }, { wave: 'sine', octave: 1, gain: 0.3 }], cutoff: 1200, env: [0.8, 1, 0.85, 1.5], level: 0.06, vibrato: { rate: 4.5, depth: 0.004, delay: 0.5 }, reverb: 0.8, duck: true },
    low: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1.2 }], cutoff: 400, env: [0.05, 0.5, 0.8, 0.4], level: 0.11 },
    brass: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'sawtooth', octave: -1, gain: 0.5 }],
      cutoff: 1400, filterEnv: 1400, filterDecay: 0.25, q: 1.2, env: [0.06, 0.3, 0.85, 0.3], level: 0.19, vibrato: { rate: 5, depth: 0.004, delay: 0.4 }, reverb: 0.5, gate: 0.95,
    },
  },
  chords: {
    Dm: ['D2', 'D3', 'A3', 'D4', 'F4'],
    Bb: ['Bb1', 'D3', 'F3', 'Bb3', 'D4'],
    F: ['F2', 'C3', 'F3', 'A3', 'C4'],
    C: ['C2', 'C3', 'G3', 'C4', 'E4'],
    Gm: ['G1', 'D3', 'G3', 'Bb3', 'D4'],
    A: ['A1', 'E3', 'A3', 'C#4', 'E4'],
  },
  sections: [
    { name: 'muster', bars: 4, prog: ['Dm', 'Bb', 'F', 'C'], parts: { strings: OSTINATO, choir: CHOIR, low: LOW }, drums: { ...SOFT_TAIKO, riser: ['X...............', '................', '................', '................'] } },
    { name: 'march', bars: 8, prog: PROG, parts: { strings: OSTINATO, choir: CHOIR, low: LOW, brass: { notes: THEME } }, drums: TAIKO },
    { name: 'charge', bars: 8, prog: PROG, parts: { strings: OSTINATO, choir: CHOIR, low: LOW, brass: { notes: THEME, octave: 1 } }, drums: CLIMAX },
    { name: 'after', bars: 4, prog: ['Dm', 'Bb', 'A', 'Dm'], parts: { choir: CHOIR, low: LOW }, drums: SOFT_TAIKO },
  ],
};

})();

tracks["last-page"] = (() => {
// Last Page — lofi in G minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a rhodes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Gm9', 'Ebmaj9', 'Cm9', 'D7b9'];
const PROG_B = ['Bbmaj7', 'F9', 'Ebmaj9', 'D7b9', 'Gm9', 'Cm9', 'Bbmaj7', 'D7b9'];

const THEME = [
  [[0, 'G5', 2], [2, 'Bb5', 2], [4, 'A5', 4], [8, 'G5', 4], [12, 'G5', 4]],
  [[0, 'G5', 2], [2, 'F5', 2], [4, 'G5', 4], [8, 'Eb5', 4], [12, 'Eb5', 4]],
  [[0, 'Eb5', 4], [4, 'G5', 2], [6, 'F5', 2], [8, 'Eb5', 8]],
  [[0, 'D5', 4], [4, 'Eb5', 2], [6, 'D5', 2], [8, 'D5', 8]],
];
const BRIDGE = [
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'C6', 4], [12, 'A5', 4]],
  [[0, 'A5', 4], [4, 'Bb5', 4], [8, 'C6', 4], [12, 'C6', 4]],
  [[0, 'Bb5', 6], [6, 'A5', 2], [8, 'Bb5', 8]],
  [[0, 'A5', 4], [4, 'F5', 4], [8, 'D5', 8]],
  [[0, 'D5', 6], [6, 'Eb5', 2], [8, 'D5', 8]],
  [[0, 'C5', 2], [2, 'A4', 2], [4, 'G4', 4], [8, 'G4', 4], [12, 'G4', 4]],
  [[0, 'A4', 2], [2, 'C5', 2], [4, 'D5', 4], [8, 'Eb5', 4], [12, 'D5', 4]],
  [[0, 'D5', 2], [2, 'Eb5', 2], [4, 'F5', 4], [8, 'D5', 4], [12, 'D5', 4]],
];

return {
  id: 'last-page',
  title: 'Last Page',
  mood: ['lofi', 'reflective'],
  use: 'reading nook, closing chapter, soft credits',
  key: 'G minor',
  bpm: 68,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.5, tone: 4500, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.22, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Gm9: ['G1', 'Bb3', 'D4', 'F4', 'A4'],
    Ebmaj9: ['Eb2', 'G3', 'Bb3', 'D4', 'F4'],
    Cm9: ['C2', 'Eb3', 'G3', 'Bb3', 'D4'],
    D7b9: ['D2', 'Gb3', 'A3', 'C4', 'Eb4'],
    Bbmaj7: ['Bb1', 'D3', 'F3', 'A3'],
    F9: ['F2', 'A3', 'C4', 'Eb4', 'G4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["last-table"] = (() => {
// Last Table — a slow jazz ballad in F, AABA, for clarinet, felt piano and upright bass with brushes. Twelve steps to the bar: every beat is a triplet.

// a bar is 'note/length ...': '.' rests, '!' is louder, '-' softer, '/4+8' rings on 8 steps into the next bar
const line = (steps, vel, ...bars) => bars.map(b => {
  let at = 0;
  const out = [];
  for (const x of b.split(' ')) {
    const [, note, len, over, mark] = /^([^/]+)\/(\d+)(?:\+(\d+))?([!-]?)$/.exec(x);
    if (note !== '.') out.push([at, note, +len + +(over || 0), vel + (mark === '!' ? 0.15 : mark === '-' ? -0.18 : 0)]);
    at += +len;
  }
  if (at !== steps) throw new Error('Bar is ' + at + ' steps, not ' + steps + ': ' + b);
  return out;
});

const VOICE = {
  Fmaj9: 'A3 C4 E4 G4', D7b9: 'F#3 C4 Eb4 A4', Gm9: 'F3 Bb3 D4', C13: 'E3 Bb3 D4 A4', Am7: 'G3 C4 E4', C7b9: 'E3 Bb3 Db4 G4', F13: 'Eb3 A3 D4 G4',
  Bbmaj9: 'D3 A3 C4 F4', Eb13: 'Db3 G3 C4 F4', F69: 'A3 D4 G4', Cm9: 'Eb3 Bb3 D4 G4', Bbm9: 'Db3 Ab3 C4 F4', Abmaj9: 'G3 Bb3 C4 Eb4', Am7b5: 'Eb3 G3 C4', G13: 'F3 B3 E4 A4',
};
// 'A B' is two chords in the bar, one name is the whole bar with a soft second touch
const comp = (...bars) => bars.map(b => {
  const [x, y] = b.split(' ');
  const hits = y ? [[0, x, 5.5, 0.55], [6, y, 5.5, 0.5]] : [[0, x, 7, 0.55], [8, x, 3.5, 0.36]];
  return hits.flatMap(([at, name, len, vel]) => VOICE[name].split(' ').map((n, k) => [at + k * 0.05, n, len, vel - k * 0.02]));
});
const KEYS_A = comp('Fmaj9 D7b9', 'Gm9 C13', 'Am7 D7b9', 'Gm9 C7b9', 'Fmaj9 F13', 'Bbmaj9 Eb13', 'Gm9 C7b9', 'F69 C13');
const KEYS_B = comp('Cm9 F13', 'Bbmaj9', 'Bbm9 Eb13', 'Abmaj9', 'Am7b5 D7b9', 'Gm9', 'G13', 'C13 C7b9');
const BASS_A = line(12, 0.75,
  'F1/5 C2/1- D2/5 A1/1-', 'G1/5 D2/1- C2/5 G1/1-', 'A1/5 E2/1- D2/5 A1/1-', 'G1/5 D2/1- C2/3 E1/3-',
  'F1/5 C2/1- F1/3 A1/3', 'Bb1/5 F2/1- Eb2/5 Bb1/1-', 'G1/5 D2/1- C2/3 E1/3', 'F1/6 C2/3- E1/3-');
const BASS_B = line(12, 0.75,
  'C2/5 G1/1- F1/5 C2/1-', 'Bb1/6 F2/3- D2/3-', 'Bb1/5 F1/1- Eb2/5 Bb1/1-', 'Ab1/6 Eb2/3- C2/3-',
  'A1/5 Eb2/1- D2/5 A1/1-', 'G1/6 D2/3- Bb1/3-', 'G1/5 D2/1- G1/3 B1/3', 'C2/6 C2/3 G1/3-');
const HEAD = line(12, 0.75,
  'C5/3 A4/2- C5/1- Eb5/3! D5/2 C5/1-', 'Bb4/5 A4/1- D5/6', 'E5/3! C5/2- E5/1 F#5/5! Eb5/1-', 'D5/6 Bb4/3- G4/3-',
  'C5/3 A4/2- C5/1- G5/3! F5/2 Eb5/1-', 'D5/6 C5/3 F5/3', 'D5/3 Bb4/2- A4/1- G4/3 Db5/3!', 'C5/9 ./3');
const HEAD_2 = line(12, 0.75,
  './1 A4/1- C5/1 E5/2 C5/1- Eb5/3! D5/1 C5/1- A4/1-', 'Bb4/3 D5/2 F5/1 A5/5! G5/1-', 'E5/3 G5/2 E5/1- F#5/2! A5/1 Eb5/3', 'D5/4 C5/1- Bb4/1- G4/6-',
  'A4/1- C5/1 E5/1 G5/3! F5/1 Eb5/1 D5/1- C5/3-', 'D5/3 F5/2 A5/1 G5/3! F5/3-', 'D5/3 Bb4/2- A4/1- G4/3 Db5/3!', 'C5/3 A4/9');
const BRIDGE = line(12, 0.62, // the piano takes the middle eight
  'G5/3! F5/2 Eb5/1- D5/3 G4/3-', 'F5/9 D5/3-', 'F5/3! Eb5/2 Db5/1- C5/3 F4/3-', 'Eb5/9 C5/3-',
  'G5/3! Eb5/2 C5/1- F#5/3 A4/3-', 'Bb4/3 D5/3 A5/6!', 'B4/3 E5/3 A5/3! G5/3-', 'E5/3 D5/3 Db5/3 Bb4/3-');
const BRUSH = { kick: ['o...........', 'o.....o.....'], snare: 'o..x..o..x..', hat: ['...x.o...x.o', '...x.....x.o'] };

return {
  id: 'last-table',
  title: 'Last Table',
  mood: ['jazz', 'ballad'],
  use: 'bar after closing, slow dance, detective at home, end of the night',
  key: 'F major',
  bpm: 49,
  displayBpm: 65,
  stepsPerBar: 12,
  humanize: 0.006,
  feel: { snare: 0.01, hat: 0.004, loose: 0.007 },
  master: { tone: 7000, drive: 1.1, duck: 1, reverb: 1.3, reverbTime: 2.1, reverbDamp: 0.9, drumTone: 4500, level: 1 },
  kit: { dusty: true, kick: { level: 0.2 }, snare: { level: 0.19, room: 0.4, tune: 1.25 }, hat: { level: 0.08 } },
  instruments: {
    clarinet: { type: 'wind', odd: 0.9, roll: 0.32, air: 0.09, vib: 9, vibRate: 4.8, attack: 0.06, level: 0.44, cutoff: 4200, release: 0.08, late: 0.025, loose: 0.015, pan: 0.12, reverb: 0.5 },
    keys: { type: 'felt', level: 0.42, hard: 0.42, hammer: 0.5, cutoff: 4000, release: 0.22, loose: 0.008, pan: -0.2, spread: 0.25, reverb: 0.35 },
    solo: { type: 'felt', level: 0.6, hard: 0.55, hammer: 0.5, cutoff: 5500, release: 0.25, loose: 0.01, late: 0.015, pan: -0.05, spread: 0.2, reverb: 0.4 },
    bass: { type: 'pluck', level: 0.42, damp: 0.42, bright: 0.22, pick: 0.35, ring: 3, cutoff: 1000, release: 0.08, loose: 0.006, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.3]], finger: 0.4 },
  },
  chords: {},
  sections: [
    { name: 'chairs up', bars: 2, parts: { keys: { notes: comp('Gm9', 'C13 C7b9') } } },
    { name: 'head', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, clarinet: { notes: HEAD } }, drums: BRUSH },
    { name: 'head, looser', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, clarinet: { notes: HEAD_2 } }, drums: BRUSH },
    { name: 'bridge', bars: 8, parts: { keys: { notes: KEYS_B }, bass: { notes: BASS_B }, solo: { notes: BRIDGE } }, drums: BRUSH },
    { name: 'last head', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, clarinet: { notes: HEAD } }, drums: BRUSH },
    { name: 'lights', bars: 2, parts: { keys: { notes: comp('Gm9 C7b9', 'F69') }, bass: { notes: line(12, 0.7, 'G1/6 C2/6', 'F1/12') }, clarinet: { notes: line(12, 0.6, 'D5/3 Bb4/3 G4/6', 'A4/12') } } },
  ],
};

})();

tracks["last-train-glow"] = (() => {
// Last Train Glow — lofi in C minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a sax melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Cm9', 'Abmaj9', 'Fm9', 'G7b9'];
const PROG_B = ['Ebmaj7', 'Bb13', 'Abmaj9', 'G7b9', 'Cm9', 'Fm9', 'Ebmaj7', 'G7b9'];

const THEME = [
  [[0, 'G4', 6], [6, 'Bb4', 2], [8, 'C5', 8]],
  [[0, 'Eb5', 4], [4, 'C5', 4], [8, 'Ab4', 8]],
  [[0, 'F5', 4], [4, 'Eb5', 2], [6, 'C5', 2], [8, 'Ab4', 8]],
  [[0, 'B4', 4], [4, 'D5', 4], [8, 'G5', 8]],
];
const BRIDGE = [
  [[0, 'Bb4', 4], [4, 'D5', 4], [8, 'G5', 8]],
  [[0, 'F5', 4], [4, 'D5', 4], [8, 'Bb4', 8]],
  [[0, 'Eb5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'D5', 4], [4, 'B4', 4], [8, 'Ab5', 8]],
  [[0, 'G5', 4], [4, 'Eb5', 4], [8, 'C5', 8]],
  [[0, 'C5', 4], [4, 'Ab5', 4], [8, 'F5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'D6', 8]],
  [[0, 'B5', 8], [8, 'G5', 8]],
];

return {
  id: 'last-train-glow',
  title: 'Last Train Glow',
  mood: ['lofi', 'nostalgic'],
  use: 'night commute, city credits, wistful scene',
  key: 'C minor',
  bpm: 78,
  swing: 0.19,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.5, tone: 4600, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.45 }], cutoff: 1300, q: 1.2, env: [0.08, 0.3, 0.8, 0.25], level: 0.14, vibrato: { rate: 4.8, depth: 0.007, delay: 0.35 }, reverb: 0.55, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Cm9: ['C2', 'Eb3', 'G3', 'Bb3', 'D4'],
    Abmaj9: ['Ab1', 'C4', 'Eb4', 'G4', 'Bb4'],
    Fm9: ['F1', 'Ab3', 'C4', 'Eb4', 'G4'],
    G7b9: ['G1', 'F3', 'B3', 'D4', 'Ab4'],
    Ebmaj7: ['Eb2', 'D3', 'G3', 'Bb3', 'D4'],
    Bb13: ['Bb1', 'Ab3', 'D4', 'F4', 'G4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["last-wave"] = (() => {
// Last Wave — battle theme in D minor. Galloping bass, 3-3-2 chord stabs, saw lead.

const once = n => ['X...............', ...Array(n - 1).fill('................')];

const BASS = { line: '0.00c.000.00c.0c', len: 0.9 };
const STAB = { comp: [[0, 3, 1], [6, 2, 0.8], [12, 3, 0.9]] };
const ARP = { arp: '0123210301232103', len: 0.8, octave: 1 };
const DRUMS = { kick: 'X...X...X...X...', snare: '....X.......X...', hat: 'xoxoxoxoxoxoxoxo', crash: once(8) };
const FILL = { snare: '....X.......XxXX' };

const PROG_A = ['Dm', 'Dm', 'Bb', 'C'];
const PROG_B = ['Gm', 'Bb', 'C', 'A', 'Gm', 'Bb', 'A', 'A'];

const THEME = [
  [[0, 'D5', 3], [3, 'F5', 3], [6, 'A5', 6], [12, 'G5', 2], [14, 'F5', 2]],
  [[0, 'E5', 3], [3, 'F5', 3], [6, 'D5', 6], [12, 'A4', 4]],
  [[0, 'Bb4', 3], [3, 'D5', 3], [6, 'F5', 6], [12, 'G5', 2], [14, 'A5', 2]],
  [[0, 'G5', 3], [3, 'E5', 3], [6, 'C5', 4], [10, 'E5', 2], [12, 'G5', 4]],
  [[0, 'A5', 3], [3, 'D6', 3], [6, 'A5', 6], [12, 'G5', 2], [14, 'F5', 2]],
  [[0, 'G5', 3], [3, 'A5', 3], [6, 'F5', 6], [12, 'D5', 4]],
  [[0, 'F5', 2], [2, 'G5', 2], [4, 'A5', 2], [6, 'Bb5', 6], [12, 'A5', 2], [14, 'G5', 2]],
  [[0, 'E5', 3], [3, 'G5', 3], [6, 'C6', 6], [12, 'E5', 4]],
];
const SURGE = [
  [[0, 'Bb5', 6], [6, 'A5', 2], [8, 'G5', 8]],
  [[0, 'D6', 6], [6, 'C6', 2], [8, 'Bb5', 8]],
  [[0, 'G5', 4], [4, 'C6', 4], [8, 'E6', 6], [14, 'D6', 2]],
  [[0, 'C#6', 8], [8, 'A5', 4], [12, 'E5', 4]],
  [[0, 'G5', 2], [2, 'Bb5', 2], [4, 'D6', 4], [8, 'C6', 2], [10, 'Bb5', 2], [12, 'G5', 4]],
  [[0, 'F5', 2], [2, 'Bb5', 2], [4, 'D6', 4], [8, 'C6', 2], [10, 'Bb5', 2], [12, 'F5', 4]],
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'C#6', 4], [8, 'E6', 8]],
  [[0, 'E6', 4], [4, 'C#6', 4], [8, 'A5', 2], [10, 'C#6', 2], [12, 'E6', 4]],
];

return {
  id: 'last-wave',
  title: 'Last Wave',
  mood: ['battle', 'intense'],
  use: 'combat, boss wave, countdown',
  key: 'D minor',
  bpm: 150,
  humanize: 0.001,
  master: { tone: 9000, drive: 2, duck: 0.6, reverb: 0.35, reverbTime: 1.6, drumTone: 10000 },
  kit: {
    kick: { from: 150, to: 45, sweep: 0.07, decay: 0.25, level: 1 },
    snare: { freq: 2200, level: 0.5, decay: 0.16, body: 220, bodyLevel: 0.3, late: 0 },
    hat: { freq: 8000, level: 0.09, decay: 0.03 },
  },
  instruments: {
    bass: {
      type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 500, filterEnv: 1400, filterDecay: 0.07, q: 2,
      env: [0.004, 0.15, 0.6, 0.06], level: 0.15,
    },
    stab: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1600, filterEnv: 1500, filterDecay: 0.15,
      env: [0.005, 0.3, 0.5, 0.12], level: 0.095, reverb: 0.25, duck: true,
    },
    lead: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }, { wave: 'square', octave: -1, gain: 0.3 }], cutoff: 3200,
      env: [0.01, 0.3, 0.8, 0.12], level: 0.16, vibrato: { rate: 6, depth: 0.006, delay: 0.18 }, echo: 0.3, reverb: 0.25, gate: 0.9,
    },
    arp: { type: 'synth', wave: 'pulse25', env: [0.003, 0.1, 0.5, 0.05], level: 0.135, echo: 0.25, pan: -0.3 },
  },
  chords: {
    Dm: ['D2', 'D4', 'F4', 'A4'],
    Bb: ['Bb1', 'D4', 'F4', 'Bb4'],
    C: ['C2', 'E4', 'G4', 'C5'],
    Gm: ['G1', 'D4', 'G4', 'Bb4'],
    A: ['A1', 'C#4', 'E4', 'A4'],
  },
  sections: [
    { name: 'build', bars: 4, prog: ['Dm'], parts: { bass: BASS, arp: ARP }, drums: { kick: DRUMS.kick, hat: DRUMS.hat }, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { bass: BASS, stab: STAB, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
    { name: 'surge', bars: 8, prog: PROG_B, parts: { bass: BASS, stab: STAB, arp: ARP, lead: { notes: SURGE } }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { bass: BASS, stab: STAB, arp: ARP, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
    { name: 'breath', bars: 4, prog: PROG_A, parts: { stab: { comp: [[0, 14, 0.7]] }, arp: ARP }, drums: { hat: 'x...x...x...x...' }, fill: { snare: 'x...x...x.x.XxXX', kick: 'X...X...X...X...' } },
  ],
};

})();

tracks["late-bus-home"] = (() => {
// Late Bus Home — lofi in A minor: dusty Rhodes minor-ninths, a soft nylon-guitar melody, a heavy-lidded swung beat, vinyl crackle.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = {
  kick: ['X.....x...x.....', 'X.......x.x.....'],
  snare: '....X.......X...',
  hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'],
};
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Am9', 'Dm9', 'G13', 'Cmaj9'];
const PROG_B = ['Fmaj9', 'Em7', 'Dm9', 'E7b9', 'Am9', 'Dm9', 'G13', 'Cmaj9'];

const THEME = [
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'C5', 2], [8, 'A4', 8]],
  [[2, 'F5', 2], [4, 'E5', 2], [6, 'D5', 2], [8, 'A4', 6], [14, 'C5', 2]],
  [[0, 'D5', 4], [4, 'B4', 2], [6, 'G4', 2], [8, 'B4', 4], [12, 'D5', 4]],
  [[0, 'E5', 6], [8, 'G4', 4], [12, 'C5', 4]],
];
const BRIDGE = [
  [[0, 'C5', 4], [4, 'A4', 2], [6, 'F4', 2], [8, 'A4', 8]],
  [[0, 'G4', 4], [4, 'B4', 4], [8, 'E5', 8]],
  [[0, 'F5', 2], [2, 'E5', 2], [4, 'D5', 4], [8, 'A4', 8]],
  [[0, 'G#4', 4], [4, 'B4', 4], [8, 'D5', 4], [12, 'E5', 4]],
  [[0, 'E5', 3], [3, 'D5', 1], [4, 'C5', 4], [8, 'A4', 8]],
  [[2, 'F5', 2], [4, 'E5', 2], [6, 'D5', 2], [8, 'C5', 8]],
  [[0, 'D5', 4], [4, 'B4', 4], [8, 'G4', 8]],
  [[0, 'E5', 12], [12, 'C5', 4]],
];

return {
  id: 'late-bus-home',
  title: 'Late Bus Home',
  mood: ['lofi', 'drowsy'],
  use: 'night study, idle menu, travel montage',
  key: 'A minor',
  bpm: 72,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.5, tone: 4600, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.31, vibrato: { rate: 4.8, depth: 0.003, delay: 0.4 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Am9: ['A1', 'G3', 'B3', 'C4', 'E4'],
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    G13: ['G1', 'F3', 'A3', 'B3', 'E4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    Fmaj9: ['F2', 'E3', 'G3', 'A3', 'C4'],
    Em7: ['E2', 'G3', 'B3', 'D4', 'E4'],
    E7b9: ['E2', 'G#3', 'D4', 'F4', 'B4'],
  },
  sections: [
    { name: 'last stop', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'window seat', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, guitar: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, guitar: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, guitar: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'home', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["lazy-veranda"] = (() => {
// Lazy Veranda — bossa-nova lofi with a nylon-style comp, a patient bass and a light clave pattern, in F minor.

const COMP = { comp: [[0, 3, 0.8], [3, 3, 0.6], [6, 2, 0.7], [10, 3, 0.7], [13, 3, 0.6]], strum: 0.012 };
const BASS_A = [
  [[0, 'F2', 3, 1], [4, 'C3', 2, 0.7], [8, 'F2', 3, 0.9], [12, 'C3', 3, 0.7]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 2, 0.7], [8, 'Bb1', 3, 0.9], [12, 'F2', 3, 0.7]],
  [[0, 'G1', 3, 1], [4, 'Db2', 2, 0.7], [8, 'G1', 3, 0.9], [12, 'Db2', 3, 0.7]],
  [[0, 'C2', 3, 1], [4, 'G2', 2, 0.7], [8, 'C2', 3, 0.9], [12, 'G2', 3, 0.7]],
  [[0, 'F2', 3, 1], [4, 'C3', 2, 0.7], [8, 'F2', 3, 0.9], [12, 'C3', 3, 0.7]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 2, 0.7], [8, 'Bb1', 3, 0.9], [12, 'F2', 3, 0.7]],
  [[0, 'G1', 3, 1], [4, 'Db2', 2, 0.7], [8, 'G1', 3, 0.9], [12, 'Db2', 3, 0.7]],
  [[0, 'C2', 3, 1], [4, 'G2', 2, 0.7], [8, 'C2', 3, 0.9], [12, 'G2', 3, 0.7]],
];
const BASS_B = [
  [[0, 'F2', 3, 1], [4, 'C3', 2, 0.7], [8, 'F2', 3, 0.9], [12, 'C3', 3, 0.7]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 2, 0.7], [8, 'Bb1', 3, 0.9], [12, 'F2', 3, 0.7]],
  [[0, 'Eb2', 3, 1], [4, 'Bb2', 2, 0.7], [8, 'Eb2', 3, 0.9], [12, 'Bb2', 3, 0.7]],
  [[0, 'Ab1', 3, 1], [4, 'Eb2', 2, 0.7], [8, 'Ab1', 3, 0.9], [12, 'Eb2', 3, 0.7]],
  [[0, 'F2', 3, 1], [4, 'C3', 2, 0.7], [8, 'F2', 3, 0.9], [12, 'C3', 3, 0.7]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 2, 0.7], [8, 'Bb1', 3, 0.9], [12, 'F2', 3, 0.7]],
  [[0, 'Eb2', 3, 1], [4, 'Bb2', 2, 0.7], [8, 'Eb2', 3, 0.9], [12, 'Bb2', 3, 0.7]],
  [[0, 'Ab1', 3, 1], [4, 'Eb2', 2, 0.7], [8, 'Ab1', 3, 0.9], [12, 'Eb2', 3, 0.7]],
];
const LEAD_A = [
  [[0, 'C5', 4], [4, 'F5', 4], [8, 'Db5', 2], [10, 'Bb4', 2], [12, 'C5', 4]],
  [[0, 'Db5', 4], [4, 'Ab5', 4], [8, 'F5', 2], [10, 'Db5', 2], [12, 'F5', 4]],
  [[0, 'G5', 3], [3, 'F5', 3], [6, 'G5', 2], [8, 'F5', 4], [12, 'G5', 4]],
  [[0, 'Bb5', 4], [4, 'C6', 4], [8, 'C6', 8]],
  [[0, 'Ab5', 4], [4, 'C6', 2], [6, 'Db6', 2], [8, 'C6', 8]],
  [[0, 'Bb5', 4], [4, 'C6', 2], [8, 'Db6', 8]],
  [[2, 'Bb5', 4]],
  [[0, 'Bb5', 2], [2, 'Ab5', 2], [4, 'G5', 4], [8, 'F5', 8]],
];
const LEAD_B = [
  [[0, 'F5', 2], [4, 'F5', 4], [8, 'Eb5', 4]],
  [[0, 'Db5', 2], [2, 'Db5', 2], [4, 'F5', 4], [8, 'Db5', 4], [12, 'F5', 4]],
  [[0, 'Bb5', 4], [4, 'Db6', 2], [6, 'C6', 2], [8, 'Db6', 8]],
  [[0, 'Eb6', 2], [2, 'Eb6', 2], [4, 'C6', 4], [8, 'F5', 8]],
  [[4, 'Eb5', 4], [10, 'Db5', 6]],
  [[4, 'F5', 4], [10, 'Db5', 6]],
  [[0, 'Bb4', 3], [3, 'C5', 3], [8, 'Eb5', 4]],
  [[0, 'C6', 4], [4, 'Ab5', 4], [8, 'C6', 8]],
];
const GROOVE = { kick: 'X..x..X..x..X..x', snare: 'x..x..x..x..x...', hat: 'x.x.x.x.x.x.x.x.' };
const SOFT = { snare: 'x..x..x...x..x..' };
const BRK = { hat: 'x.x.x.x.x.x.x.x.' };
const FULL = { kick: 'X..x..X..x..X..x', snare: 'x..x..x..x..x...', hat: 'x.x.x.x.x.x.x.x.' };

return {
  id: 'lazy-veranda',
  title: 'Lazy Veranda',
  mood: ['lofi', 'bossa'],
  use: 'villa porch, afternoon tea, slow cafe',
  key: 'F minor',
  bpm: 85,
  swing: 0.05,
  humanize: 0.012,
  master: { wobble: false, crackle: 0.16, tone: 6333, drive: 1.02, duck: 0.14, reverb: 0.37, reverbTime: 1.57, drumTone: 7963, echoSteps: 3 },
  kit: {
    kick: { from: 95, to: 52, sweep: 0.07, decay: 0.22, level: 0.5 },
    snare: { freq: 3200, q: 0.6, level: 0.16, decay: 0.05, body: 200, bodyLevel: 0.06, late: 0.008 },
    hat: { freq: 6500, level: 0.07, decay: 0.04 },
    clap: { freq: 1500, level: 0.25, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1700, filterEnv: 1500, filterDecay: 0.08, env: [0.003, 0.8, 0.2, 0.3], level: 0.201, reverb: 0.35, echo: 0.12, gate: 0.95, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.293 },
    lead: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.2, tremolo: 0.5, tremoloRate: 4.61, reverb: 0.5, echo: 0.25, duck: true },
  },
  chords: {
    'Fm6': ['F2', 'Ab3', 'C4', 'D4', 'G4'],
    'Bbm9': ['Bb1', 'Db4', 'F4', 'Ab4', 'C5'],
    'Gm7b5': ['G1', 'Bb3', 'Db4', 'F4', 'A4'],
    'C7b9': ['C2', 'E4', 'G4', 'Bb4', 'Db5'],
    'Fm9': ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    'Bbm7': ['Bb1', 'Db4', 'F4', 'Ab4'],
    'Eb9': ['Eb2', 'G3', 'Bb3', 'Db4', 'F4'],
    'Abmaj9': ['Ab1', 'C4', 'Eb4', 'G4', 'Bb4'],
  },
  sections: [
    { name: 'veranda', bars: 4, prog: ['Fm6', 'Bbm9', 'Gm7b5', 'C7b9'], parts: { keys: COMP }, drums: SOFT },
    { name: 'groove', bars: 8, prog: ['Fm6', 'Bbm9', 'Gm7b5', 'C7b9', 'Fm6', 'Bbm9', 'Gm7b5', 'C7b9'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE },
    { name: 'melody', bars: 8, prog: ['Fm6', 'Bbm9', 'Gm7b5', 'C7b9', 'Fm6', 'Bbm9', 'Gm7b5', 'C7b9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'turn', bars: 8, prog: ['Fm9', 'Bbm7', 'Eb9', 'Abmaj9', 'Fm9', 'Bbm7', 'Eb9', 'Abmaj9'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: GROOVE },
    { name: 'melody, again', bars: 8, prog: ['Fm6', 'Bbm9', 'Gm7b5', 'C7b9', 'Fm6', 'Bbm9', 'Gm7b5', 'C7b9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'siesta', bars: 4, prog: ['Fm6', 'Bbm9', 'Gm7b5', 'C7b9'], parts: { keys: COMP }, drums: SOFT },
  ],
};

})();

tracks["lemon-window"] = (() => {
// Lemon Window — lofi in A major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a rhodes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Bm9', 'E9', 'Amaj9', 'Gbm7'];
const PROG_B = ['Dmaj9', 'E9', 'Dbm7', 'Gbm9', 'Bm9', 'E9', 'Amaj9', 'E9'];

const THEME = [
  [[0, 'Gb5', 4], [4, 'A5', 2], [6, 'B5', 2], [8, 'B5', 8]],
  [[0, 'B5', 4], [4, 'B5', 4], [8, 'Ab5', 4], [12, 'Ab5', 4]],
  [[0, 'A5', 4], [4, 'B5', 4], [8, 'A5', 8]],
  [[0, 'A5', 4], [4, 'Ab5', 2], [6, 'E5', 2], [8, 'E5', 8]],
];
const BRIDGE = [
  [[0, 'D5', 4], [4, 'B4', 2], [6, 'Ab4', 2], [8, 'A4', 8]],
  [[0, 'Ab4', 6], [6, 'B4', 2], [8, 'B4', 8]],
  [[0, 'B4', 4], [4, 'Db5', 2], [6, 'A4', 2], [8, 'Ab4', 8]],
  [[0, 'A4', 4], [4, 'B4', 4], [8, 'A4', 4], [12, 'A4', 4]],
  [[0, 'A4', 2], [2, 'B4', 2], [4, 'A4', 4], [8, 'Ab4', 4], [12, 'A4', 4]],
  [[0, 'Ab4', 4], [4, 'Ab4', 4], [8, 'Ab4', 8]],
  [[0, 'A4', 4], [4, 'Ab4', 4], [8, 'Ab4', 8]],
  [[0, 'Ab4', 4], [4, 'A4', 4], [8, 'Ab4', 4], [12, 'Ab4', 4]],
];

return {
  id: 'lemon-window',
  title: 'Lemon Window',
  mood: ['lofi', 'sunny'],
  use: 'kitchen window, breakfast scene, bright morning',
  key: 'A major',
  bpm: 85,
  swing: 0.21,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.35, tone: 5300, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.22, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Bm9: ['B1', 'D3', 'Gb3', 'A3', 'Db4'],
    E9: ['E2', 'Ab3', 'B3', 'D4', 'Gb4'],
    Amaj9: ['A1', 'Db4', 'E4', 'Ab4', 'B4'],
    Gbm7: ['Gb2', 'A3', 'Db4', 'E4'],
    Dmaj9: ['D2', 'Gb3', 'A3', 'Db4', 'E4'],
    Dbm7: ['Db2', 'E3', 'Ab3', 'B3'],
    Gbm9: ['Gb2', 'A3', 'Db4', 'E4', 'Ab4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["letters-to-the-tide"] = (() => {
// Letters to the Tide — a neoclassical piece in D minor, 3/4, for felt piano and cello. The piano has the tune, the cello answers in F, then they change places.

// a bar is 'note/length ...': '.' rests, '!' is louder, '-' softer, '/4+8' rings on 8 steps into the next bar
const line = (steps, vel, ...bars) => bars.map(b => {
  let at = 0;
  const out = [];
  for (const x of b.split(' ')) {
    const [, note, len, over, mark] = /^([^/]+)\/(\d+)(?:\+(\d+))?([!-]?)$/.exec(x);
    if (note !== '.') out.push([at, note, +len + +(over || 0), vel + (mark === '!' ? 0.15 : mark === '-' ? -0.18 : 0)]);
    at += +len;
  }
  if (at !== steps) throw new Error('Bar is ' + at + ' steps, not ' + steps + ': ' + b);
  return out;
});

const TUNE = line(12, 0.72,
  'A4/6 D5/4 E5/2-', 'F5/8! E5/2- D5/2-', 'C5/6 A4/6-', 'G4/4 C5/4 E5/4',
  'D5/6! Bb4/4 C5/2-', 'A4/8 F4/4-', 'D5/4 C5/4 Bb4/4', 'C#5/4 E5/4 A4/4-');
const TUNE_2 = line(12, 0.76,
  'A4/4 D5/2 F5/2 E5/2 D5/2-', 'F5/6! A5/4! F5/2-', 'E5/4 C5/4 A4/4-', 'G4/2 C5/2 D5/2 E5/2 G5/4!',
  'D5/6 Bb5/4! A5/2-', 'F5/8 D5/4-', 'D5/4 F5/2 E5/2 D5/4', 'E5/4 C#5/4 A4/4-');
const CELLO_B = line(12, 0.75,
  'C4/4 F4/4 A4/4!', 'G4/8 E4/4', 'F4/4! E4/4 D4/4', 'E4/8 C4/4-',
  'D4/4 F4/4 Bb4/4!', 'A4/6 G4/2- F4/4', 'G4/4 Bb4/2! A4/2 G4/4', 'E4/6 F4/2- E4/2 C#4/2-');
const DROPS = line(12, 0.45,
  './12', './6 C5/2 E5/2 G5/2', './12', './6 E5/2 C5/2 A4/2',
  './12', './6 C5/2 F5/2 A5/2', './8 D5/4', './6 A4/2 C#5/2 E5/2');
const CELLO_TUNE = line(12, 0.8,
  'A3/6 D4/4 E4/2-', 'F4/8! E4/2- D4/2-', 'C4/6 A3/6', 'G3/4 C4/4 E4/4',
  'D4/6! Bb3/4 C4/2-', 'A3/8 F3/4', 'D4/4 C4/4 Bb3/4', 'C#4/4 E4/4 A3/4');
const OVER = line(12, 0.5,
  'F5/12', 'A5/8 F5/4', 'E5/8 F5/4', 'E5/6 D5/2 C5/4',
  'Bb5/8 G5/4', 'F5/6 E5/2 D5/4', 'F5/8 D5/4', 'E5/6 C#5/6');
const ROCK = { arp: '0.1.2.3.2.1.', len: 5, vel: 0.42 };
const PEDAL = { line: [[0, 0, 12, 0.62]] };
const A = ['Dm', 'Bb', 'F', 'C', 'Gm', 'DmF', 'Bb', 'A7'];
const B = ['F', 'CE', 'Dm', 'Am', 'Bb', 'FA', 'Gm', 'A7'];

return {
  id: 'letters-to-the-tide',
  title: 'Letters to the Tide',
  mood: ['neoclassical', 'waltz'],
  use: 'empty beach, reading a letter, memory scene, quiet ending',
  key: 'D minor',
  bpm: 84,
  stepsPerBar: 12,
  humanize: 0.008,
  master: { tone: 7500, drive: 0.9, reverb: 1.5, reverbTime: 3, reverbDamp: 0.7, level: 1 },
  instruments: {
    left: { type: 'felt', level: 0.42, hard: 0.35, hammer: 0.6, cutoff: 3600, release: 0.3, loose: 0.008, pan: -0.1, spread: 0.25, reverb: 0.35 },
    piano: { type: 'felt', level: 0.62, hard: 0.5, hammer: 0.6, cutoff: 6000, release: 0.35, loose: 0.008, late: 0.012, pan: 0.1, spread: 0.25, reverb: 0.45 },
    cello: { type: 'bow', level: 0.46, attack: 0.11, vib: 14, vibRate: 5, dark: 0.09, air: 0.05, cutoff: 4200, release: 0.14, loose: 0.01, pan: -0.25, reverb: 0.6 },
  },
  chords: {
    Dm: ['D2', 'A2', 'D3', 'F3', 'A3'], Bb: ['Bb1', 'F2', 'D3', 'F3', 'Bb3'], F: ['F2', 'C3', 'F3', 'A3', 'C4'], C: ['C2', 'G2', 'D3', 'E3', 'G3'],
    Gm: ['G2', 'D3', 'G3', 'Bb3', 'D4'], DmF: ['F2', 'A2', 'D3', 'F3', 'A3'], A7: ['A1', 'E2', 'G2', 'C#3', 'E3'],
    CE: ['E2', 'C3', 'G3', 'C4', 'E4'], Am: ['A2', 'E3', 'A3', 'C4', 'E4'], FA: ['A2', 'F3', 'A3', 'C4', 'F4'],
  },
  sections: [
    { name: 'low water', bars: 4, prog: ['Dm', 'Bb', 'Dm', 'A7'], parts: { left: { ...ROCK, line: PEDAL.line } } },
    { name: 'dear you', bars: 8, prog: A, parts: { left: { ...ROCK, ...PEDAL }, piano: { notes: TUNE } } },
    { name: 'second page', bars: 8, prog: A, parts: { left: { ...ROCK, ...PEDAL }, piano: { notes: TUNE_2 } } },
    { name: 'the answer', bars: 8, prog: B, parts: { left: { ...ROCK, ...PEDAL }, cello: { notes: CELLO_B } } },
    { name: 'the answer, closer', bars: 8, prog: B, parts: { left: { ...ROCK, ...PEDAL }, cello: { notes: CELLO_B }, piano: { notes: DROPS } } },
    { name: 'changed places', bars: 8, prog: A, parts: { left: { ...ROCK, ...PEDAL }, cello: { notes: CELLO_TUNE }, piano: { notes: OVER } } },
    { name: 'tide out', bars: 4, prog: ['Dm', 'Bb', 'Gm', 'Dm'], parts: { left: { ...ROCK, ...PEDAL }, cello: { notes: line(12, 0.55, 'A3/12', 'D4/12', 'Bb3/12', 'A3/12') }, piano: { notes: line(12, 0.5, './12', 'F5/8 D5/4', './12', 'D5/12') } } },
  ],
};

})();

tracks["likay-stage"] = (() => {
// Likay Stage — an original theatrical tune in the style of Thai likay (folk opera) bands: a bright khim-like hammered
// dulcimer, a reedy pi lead, ching-chap and klong in a lively two-step, with a dramatic cadence, in C pentatonic.

const KHIM = { arp: ['0101232301012323', '2323010123230121'], len: 0.7 };
const BASS = { line: [[0, 0, 3, 1], [4, 7, 3, 0.8], [8, 0, 3, 0.9], [12, 7, 3, 0.8]] };
const KLONG = { tom: 'l...m.l.l...m.mm', hat: 'O.x.O.x.O.x.O.x.', kick: 'X.......X.......' };
const CADENCE = { tom: 'l.l.l.mmmmhhhh..', hat: 'O...O...O...O...' };

const PI = [
  [[0, 'G5', 2], [2, 'A5', 1], [3, 'G5', 1], [4, 'E5', 2], [6, 'D5', 2], [8, 'C5', 2], [10, 'D5', 2], [12, 'E5', 4]],
  [[0, 'G5', 2], [2, 'C6', 2], [4, 'A5', 2], [6, 'G5', 2], [8, 'E5', 4], [12, 'G5', 4]],
  [[0, 'A5', 2], [2, 'G5', 1], [3, 'A5', 1], [4, 'C6', 2], [6, 'D6', 2], [8, 'C6', 2], [10, 'A5', 2], [12, 'G5', 4]],
  [[0, 'E5', 2], [2, 'D5', 2], [4, 'C5', 4], [8, 'C5', 8]],
];
const PROG = ['C', 'Am', 'G', 'C'];

return {
  id: 'likay-stage',
  title: 'Likay Stage',
  mood: ['likay', 'thai', 'theatrical'],
  use: 'village stage show, comedy scene, royal costume drama',
  key: 'C pentatonic',
  bpm: 126,
  humanize: 0.005,
  master: { tone: 9000, drive: 1.2, duck: 0, reverb: 0.45, reverbTime: 1.8, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.06, decay: 0.25, level: 0.6 },
    tom: { from: 140, to: 90, decay: 0.22, level: 0.45, skin: 0.2 },
    hat: { freq: 6500, level: 0.08, decay: 0.03, open: 0.35 },
  },
  instruments: {
    khim: { type: 'epiano', ratio: 2, index: 1.2, indexDecay: 0.05, decay: 0.5, sustain: 0.05, release: 0.3, level: 0.14, reverb: 0.3, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.008, 0.25, 0.6, 0.08], level: 0.2 },
    pi: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 2400, q: 2.5, env: [0.02, 0.2, 0.85, 0.08], level: 0.235, vibrato: { rate: 6.5, depth: 0.012, delay: 0.12 }, reverb: 0.35, gate: 0.94, pan: 0.15 },
  },
  chords: {
    C: ['C2', 'C4', 'D4', 'E4', 'G4'],
    Am: ['A1', 'C4', 'D4', 'E4', 'A4'],
    G: ['G1', 'D4', 'E4', 'G4', 'A4'],
  },
  sections: [
    { name: 'curtain', bars: 4, prog: PROG, parts: { khim: KHIM, bass: BASS }, drums: KLONG, fill: CADENCE },
    { name: 'entrance', bars: 8, prog: PROG, parts: { khim: KHIM, bass: BASS, pi: { notes: PI } }, drums: KLONG, fill: CADENCE },
    { name: 'drama', bars: 8, prog: PROG, parts: { khim: KHIM, bass: BASS, pi: { notes: PI, octave: 1 } }, drums: KLONG, fill: CADENCE },
  ],
};

})();

tracks["little-lantern"] = (() => {
// Little Lantern — a lullaby in 6/8 with a music-box pattern and a very soft pulse, in D major pentatonic.

const COMP = { comp: [[0, 12, 0.8]], strum: 0.02 };
const ARP = { arp: '0.1.2.1.2.3.', len: 2.2 };
const BASS_A = [
  [[0, 'D2', 12, 0.8]],
  [[0, 'B1', 12, 0.8]],
  [[0, 'G1', 12, 0.8]],
  [[0, 'A1', 12, 0.8]],
  [[0, 'D2', 12, 0.8]],
  [[0, 'B1', 12, 0.8]],
  [[0, 'G1', 12, 0.8]],
  [[0, 'A1', 12, 0.8]],
];
const BASS_B = [
  [[0, 'D2', 12, 0.8]],
  [[0, 'G1', 12, 0.8]],
  [[0, 'B1', 12, 0.8]],
  [[0, 'A1', 12, 0.8]],
  [[0, 'D2', 12, 0.8]],
  [[0, 'G1', 12, 0.8]],
  [[0, 'B1', 12, 0.8]],
  [[0, 'A1', 12, 0.8]],
];
const PAD = { comp: [[0, 12, 0.7]] };
const LEAD_A = [
  [[0, 'D6', 4], [8, 'D6', 4]],
  [[0, 'B5', 4], [4, 'D6', 4], [8, 'F#5', 4]],
  [[0, 'B5', 4], [4, 'D6', 4], [8, 'B5', 4]],
  [[0, 'A5', 6], [6, 'D6', 6]],
  [[0, 'A5', 6], [6, 'D6', 3], [9, 'F#6', 3]],
  [[0, 'B5', 6], [6, 'E6', 3], [9, 'A6', 3]],
  [[0, 'B5', 3], [3, 'E6', 3], [6, 'F#6', 6]],
  [[0, 'E6', 6], [6, 'D6', 6]],
];
const LEAD_B = [
  [[0, 'D6', 6], [6, 'A5', 3]],
  [[0, 'A6', 6], [6, 'B5', 3], [9, 'E6', 3]],
  [[0, 'D6', 6], [6, 'E6', 3], [9, 'F#6', 3]],
  [[0, 'E6', 6], [6, 'A6', 6]],
  [[0, 'F#6', 4], [4, 'E6', 8]],
  [[0, 'A6', 4], [4, 'B5', 8]],
  [[0, 'F#6', 6], [6, 'E6', 3], [9, 'A6', 3]],
  [[0, 'E6', 6], [6, 'A6', 6]],
];
const GROOVE = { kick: 'X...........', hat: '..x...x...x.' };
const SOFT = { hat: 'x...........' };
const BRK = { hat: '..x...x...x.' };
const FULL = { kick: 'X...........', hat: '..x...x...x.' };

return {
  id: 'little-lantern',
  title: 'Little Lantern',
  mood: ['lofi', 'lullaby'],
  use: 'bedtime scene, child hero hub, soft intro',
  key: 'D major pentatonic',
  bpm: 63,
  stepsPerBar: 12,
  swing: 0.04,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.32, tone: 4682, drive: 1.02, duck: 0.0, reverb: 0.56, reverbTime: 2.99, drumTone: 7482, echoSteps: 3 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.25, level: 1.257 },
    snare: { freq: 2600, q: 0.6, level: 0.472, decay: 0.1, body: 200, bodyLevel: 0.06, late: 0.008 },
    hat: { freq: 7000, level: 0.189, decay: 0.04 },
    clap: { freq: 1500, level: 0.786, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 4, index: 0.34, indexDecay: 0.3, decay: 1, sustain: 0.05, release: 0.5, level: 0.2, reverb: 0.5, echo: 0.25 },
    bass: { type: 'synth', wave: 'sine', env: [0.5, 1, 0.9, 1], level: 0.198 },
    lead: { type: 'epiano', ratio: 4, index: 0.35, indexDecay: 0.3, decay: 1, sustain: 0.05, release: 0.5, level: 0.36, reverb: 0.5, echo: 0.25 },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.088, tremolo: 0.1, tremoloRate: 0.3, reverb: 0.85, echo: 0.2 },
  },
  chords: {
    'D': ['D2', 'F#3', 'A3', 'D4', 'F#4'],
    'Bm': ['B1', 'D4', 'F#4', 'B4', 'D5'],
    'G': ['G1', 'B3', 'D4', 'G4', 'B4'],
    'A': ['A1', 'C#4', 'E4', 'A4', 'C#5'],
    'Dadd9': ['D2', 'F#3', 'A3', 'E4', 'F#4'],
    'Gadd9': ['G1', 'B3', 'D4', 'A4', 'B4'],
    'Asus4': ['A1', 'D4', 'E4', 'A4', 'D5'],
  },
  sections: [
    { name: 'night light', bars: 8, prog: ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'G', 'A'], parts: { keys: ARP, pad: PAD } },
    { name: 'gentle', bars: 8, prog: ['Dadd9', 'Gadd9', 'Bm', 'Asus4', 'Dadd9', 'Gadd9', 'Bm', 'Asus4'], parts: { keys: ARP, pad: PAD, lead: { notes: LEAD_A } }, drums: SOFT },
    { name: 'dream', bars: 8, prog: ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'G', 'A'], parts: { keys: ARP, pad: PAD, bass: { notes: BASS_A }, lead: { notes: LEAD_B } }, drums: GROOVE },
    { name: 'quiet', bars: 4, prog: ['D', 'Bm', 'G', 'A'], parts: { keys: ARP } },
  ],
};

})();

tracks["long-take"] = (() => {
// Long Take — cinematic lofi with a swelling string pad, a piano theme and a heartbeat pulse, in A minor.

const COMP = { comp: [[0, 16, 0.8]], strum: 0.04 };
const BASS_A = [
  [[0, 'A1', 8, 1], [8, 'E2', 8, 0.7]],
  [[0, 'F2', 8, 1], [8, 'C3', 8, 0.7]],
  [[0, 'C2', 8, 1], [8, 'G2', 8, 0.7]],
  [[0, 'G1', 8, 1], [8, 'D2', 8, 0.7]],
  [[0, 'A1', 8, 1], [8, 'E2', 8, 0.7]],
  [[0, 'F2', 8, 1], [8, 'C3', 8, 0.7]],
  [[0, 'C2', 8, 1], [8, 'G2', 8, 0.7]],
  [[0, 'G1', 8, 1], [8, 'D2', 8, 0.7]],
];
const BASS_B = [
  [[0, 'A1', 8, 1], [8, 'E2', 8, 0.7]],
  [[0, 'E2', 8, 1], [8, 'B2', 8, 0.7]],
  [[0, 'F2', 8, 1], [8, 'C3', 8, 0.7]],
  [[0, 'C2', 8, 1], [8, 'G2', 8, 0.7]],
  [[0, 'A1', 8, 1], [8, 'E2', 8, 0.7]],
  [[0, 'E2', 8, 1], [8, 'B2', 8, 0.7]],
  [[0, 'F2', 8, 1], [8, 'C3', 8, 0.7]],
  [[0, 'C2', 8, 1], [8, 'G2', 8, 0.7]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[0, 'E5', 12]],
  [[0, 'F5', 12], [12, 'E5', 4]],
  [[0, 'C5', 4], [4, 'D5', 2], [6, 'C5', 2], [8, 'E5', 8]],
  [[0, 'D5', 4], [4, 'G5', 4], [8, 'A5', 8]],
  [[0, 'E5', 6], [6, 'F5', 2], [8, 'E5', 4]],
  [[0, 'E5', 6], [6, 'G5', 2], [8, 'F5', 4], [12, 'A5', 4]],
  [[0, 'G5', 6], [6, 'E5', 10]],
  [[0, 'D5', 4], [4, 'G5', 4], [8, 'A5', 8]],
];
const LEAD_B = [
  [[0, 'A5', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'C6', 8]],
  [[0, 'B5', 4], [4, 'D6', 2], [6, 'C6', 2], [8, 'B5', 8]],
  [[2, 'C6', 4], [8, 'A5', 6]],
  [[0, 'E5', 6], [6, 'C5', 2], [8, 'E5', 8]],
  [[2, 'C5', 4], [8, 'E5', 6]],
  [[2, 'G5', 4], [8, 'B5', 6]],
  [[0, 'A5', 8]],
  [[0, 'E5', 2], [2, 'D5', 2], [4, 'E5', 4], [8, 'E5', 8]],
];
const GROOVE = { kick: 'X.....o.X.....o.', snare: '............x...' };
const SOFT = { kick: 'X...............' };
const BRK = { kick: 'X.....o.X.....o.' };
const FULL = { kick: 'X.....o.X.....o.', snare: '............x...' };

return {
  id: 'long-take',
  title: 'Long Take',
  mood: ['lofi', 'cinematic'],
  use: 'film scene, wide landscape, patient story',
  key: 'A minor',
  bpm: 74,
  swing: 0.05,
  humanize: 0.012,
  master: { wobble: false, crackle: 0.27, tone: 4745, drive: 1.15, duck: 0.01, reverb: 0.72, reverbTime: 3.66, drumTone: 6271, echoSteps: 3 },
  kit: {
    kick: { from: 85, to: 45, sweep: 0.07, decay: 0.35, level: 0.594 },
    snare: { freq: 1800, q: 0.6, level: 0.238, decay: 0.2, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 6500, level: 0.048, decay: 0.05 },
    clap: { freq: 1500, level: 0.297, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.15, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.182, tremolo: 0.28, tremoloRate: 3.71, reverb: 0.35, echo: 0.12, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 300, env: [0.01, 0.8, 0.8, 0.3], level: 0.165 },
    lead: { type: 'epiano', ratio: 1, index: 0.97, indexDecay: 0.22, decay: 0.9, sustain: 0.1, release: 0.4, level: 0.432, reverb: 0.4, echo: 0.08, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth' }, { wave: 'sawtooth', detune: 12 }], cutoff: 1100, env: [1.3, 0.8, 0.85, 1.6], level: 0.08, vibrato: { rate: 5, depth: 0.003, delay: 0.8 }, reverb: 0.7 },
  },
  chords: {
    'Am9': ['A1', 'C4', 'E4', 'G4', 'B4'],
    'Fmaj7': ['F2', 'A3', 'C4', 'E4'],
    'C': ['C2', 'E3', 'G3', 'C4', 'E4'],
    'G': ['G1', 'B3', 'D4', 'G4', 'B4'],
    'Am': ['A1', 'C4', 'E4', 'A4', 'C5'],
    'Em': ['E2', 'G3', 'B3', 'E4', 'G4'],
  },
  sections: [
    { name: 'title card', bars: 4, prog: ['Am9', 'Fmaj7', 'C', 'G'], parts: { pad: PAD } },
    { name: 'first scene', bars: 8, prog: ['Am9', 'Fmaj7', 'C', 'G', 'Am9', 'Fmaj7', 'C', 'G'], parts: { pad: PAD, keys: COMP, bass: { notes: BASS_A } }, drums: SOFT },
    { name: 'the theme', bars: 8, prog: ['Am9', 'Fmaj7', 'C', 'G', 'Am9', 'Fmaj7', 'C', 'G'], parts: { pad: PAD, keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'turning point', bars: 8, prog: ['Am', 'Em', 'Fmaj7', 'C', 'Am', 'Em', 'Fmaj7', 'C'], parts: { pad: PAD, keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: GROOVE },
    { name: 'the theme, again', bars: 8, prog: ['Am9', 'Fmaj7', 'C', 'G', 'Am9', 'Fmaj7', 'C', 'G'], parts: { pad: PAD, keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'end credits', bars: 4, prog: ['Am9', 'Fmaj7', 'C', 'G'], parts: { pad: PAD, keys: COMP } },
  ],
};

})();

tracks["luk-thung-bus-stop"] = (() => {
// Bus Stop Ballad — an original tune in the style of luk thung (Thai country): accordion-like reed chords,
// a crying lead with wide vibrato, trumpet answers, rumba-ish bongos and an off-beat bass, in D minor.

const REED = { comp: [[0, 2, 0.8], [3, 1, 0.6], [6, 2, 0.8], [10, 2, 0.7], [12, 2, 0.8], [14, 2, 0.6]] };
const BASS = { line: [[0, 0, 3, 1], [3, 7, 1, 0.7], [6, 0, 2, 0.8], [8, 7, 3, 0.9], [11, 0, 1, 0.6], [14, 7, 2, 0.7]] };
const BONGO = { tom: ['h..m..h.h.m.h.m.', 'h..m..h.h.m.hhml'], kick: 'X..x....X..x....', hat: '..x...x...x...x.' };

const VOICE = [
  [[0, 'A4', 2], [2, 'D5', 2], [4, 'F5', 4], [8, 'E5', 2], [10, 'D5', 2], [12, 'A4', 4]],
  [[0, 'C5', 2], [2, 'D5', 1], [3, 'C5', 1], [4, 'A4', 4], [8, 'G4', 8]],
  [[0, 'A4', 2], [2, 'C5', 2], [4, 'D5', 4], [8, 'F5', 2], [10, 'G5', 2], [12, 'A5', 4]],
  [[0, 'G5', 2], [2, 'F5', 1], [3, 'E5', 1], [4, 'D5', 12]],
];
const TRUMPET = [[], [[8, 'A5', 2], [10, 'G5', 2], [12, 'E5', 4]], [], [[8, 'D6', 2], [10, 'C6', 2], [12, 'A5', 4]]];
const PROG = ['Dm', 'C', 'Bb', 'Dm', 'Dm', 'C', 'A', 'Dm'];

return {
  id: 'luk-thung-bus-stop',
  title: 'Bus Stop Ballad',
  mood: ['luk thung', 'thai', 'bittersweet'],
  use: 'Thai town, bus station, homecoming scene',
  key: 'D minor',
  bpm: 108,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.2, duck: 0, reverb: 0.55, reverbTime: 2, echoSteps: 3, echoFeedback: 0.3, drumTone: 8000 },
  kit: {
    kick: { from: 90, to: 48, sweep: 0.08, decay: 0.3, level: 0.6 },
    hat: { freq: 6000, level: 0.1, decay: 0.04 },
    tom: { from: 260, to: 200, decay: 0.15, level: 0.4, skin: 0.1 },
  },
  instruments: {
    reed: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }, { wave: 'square', gain: 0.4 }], cutoff: 1500, env: [0.02, 0.2, 0.6, 0.06], level: 0.12, tremolo: 0.25, tremoloRate: 6, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.008, 0.3, 0.6, 0.1], level: 0.19 },
    voice: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2400, env: [0.04, 0.3, 0.85, 0.2], level: 0.2, vibrato: { rate: 5.5, depth: 0.014, delay: 0.25 }, reverb: 0.5, echo: 0.25, gate: 0.95 },
    trumpet: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.3 }], cutoff: 1900, filterEnv: 1200, filterDecay: 0.15, env: [0.03, 0.3, 0.85, 0.15], level: 0.24, vibrato: { rate: 5.5, depth: 0.006, delay: 0.2 }, reverb: 0.5, gate: 0.9, pan: 0.25 },
  },
  chords: {
    Dm: ['D2', 'D3', 'F3', 'A3'],
    C: ['C2', 'C3', 'E3', 'G3'],
    Bb: ['Bb1', 'D3', 'F3', 'Bb3'],
    A: ['A1', 'C#3', 'E3', 'A3'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: ['Dm', 'C', 'A', 'Dm'], parts: { reed: REED, bass: BASS, trumpet: { notes: [[[0, 'D5', 2], [2, 'F5', 2], [4, 'A5', 4], [8, 'G5', 2], [10, 'F5', 2], [12, 'E5', 4]], [[0, 'D5', 16]]] } }, drums: BONGO },
    { name: 'verse', bars: 8, prog: PROG, parts: { reed: REED, bass: BASS, voice: { notes: VOICE }, trumpet: { notes: TRUMPET } }, drums: BONGO },
    { name: 'verse, again', bars: 8, prog: PROG, parts: { reed: REED, bass: BASS, voice: { notes: VOICE, octave: 1 }, trumpet: { notes: TRUMPET } }, drums: BONGO },
  ],
};

})();

tracks["lute-and-lantern"] = (() => {
// Lute and Lantern — medieval tavern in D Dorian, 6/8 (12 steps): plucked lute, recorder melody, a drone, frame drum.

const LUTE = { arp: '0.1.2.0.1.2.', len: 1.4 };
const DRONE = { comp: [[0, 12, 0.7]] };
const FRAME = { tom: 'l..m.ml..m.m', hat: '...x.....x..' };

const RECORDER = [
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'F5', 2], [6, 'G5', 4], [10, 'F5', 2]],
  [[0, 'E5', 2], [2, 'D5', 2], [4, 'C5', 2], [6, 'D5', 6]],
  [[0, 'A5', 2], [2, 'G5', 2], [4, 'F5', 2], [6, 'E5', 2], [8, 'F5', 2], [10, 'G5', 2]],
  [[0, 'A5', 4], [4, 'B5', 2], [6, 'A5', 6]],
  [[0, 'C6', 2], [2, 'B5', 2], [4, 'A5', 2], [6, 'G5', 4], [10, 'F5', 2]],
  [[0, 'E5', 2], [2, 'F5', 2], [4, 'G5', 2], [6, 'A5', 6]],
  [[0, 'G5', 2], [2, 'F5', 2], [4, 'E5', 2], [6, 'C5', 4], [10, 'E5', 2]],
  [[0, 'D5', 12]],
];
const PROG = ['Dm', 'C', 'Dm', 'Am', 'F', 'Dm', 'C', 'Dm'];

return {
  id: 'lute-and-lantern',
  title: 'Lute and Lantern',
  mood: ['medieval', 'cozy'],
  use: 'tavern, castle town, RPG inn',
  key: 'D Dorian',
  bpm: 90,
  displayBpm: 90,
  stepsPerBar: 12,
  humanize: 0.008,
  master: { tone: 7000, drive: 1.1, duck: 0, reverb: 0.55, reverbTime: 2, drumTone: 6000 },
  kit: {
    tom: { from: 120, to: 80, decay: 0.3, level: 0.45, skin: 0.2 },
    hat: { freq: 5000, level: 0.07, decay: 0.08 },
  },
  instruments: {
    lute: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 1500, filterEnv: 2500, filterDecay: 0.05, q: 1.5, env: [0.002, 0.5, 0.1, 0.3], level: 0.32, reverb: 0.4, pan: -0.2 },
    drone: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 700, env: [0.6, 1, 0.85, 1], level: 0.05, reverb: 0.5 },
    recorder: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], env: [0.03, 0.2, 0.85, 0.1], level: 0.23, vibrato: { rate: 5.5, depth: 0.005, delay: 0.25 }, reverb: 0.5, gate: 0.92, pan: 0.15 },
  },
  chords: {
    Dm: ['D2', 'D3', 'F3', 'A3'],
    C: ['C2', 'C3', 'E3', 'G3'],
    Am: ['A1', 'A2', 'C3', 'E3'],
    F: ['F2', 'C3', 'F3', 'A3'],
  },
  sections: [
    { name: 'hearth', bars: 4, prog: ['Dm', 'C', 'Dm', 'Dm'], parts: { lute: LUTE, drone: DRONE } },
    { name: 'song', bars: 8, prog: PROG, parts: { lute: LUTE, drone: DRONE, recorder: { notes: RECORDER } }, drums: FRAME },
    { name: 'song, again', bars: 8, prog: PROG, parts: { lute: LUTE, drone: DRONE, recorder: { notes: RECORDER, octave: 1 } }, drums: FRAME },
  ],
};

})();

tracks["mall-fountain"] = (() => {
// Mall Fountain — vaporwave in Db: slowed, warbly FM keys, a lush major-seventh loop, gated snare, tape wobble.

const KEYS = { comp: [[0, 6, 0.8], [6, 2, 0.6], [8, 8, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [6, 7, 2, 0.7], [8, 0, 6, 0.9], [14, 12, 2, 0.6]] };
const DRUMS = { kick: 'X.......X.......', snare: '....X.......X...', hat: '..x...x...x...x.' };

const SAX = [
  [[0, 'F5', 4], [4, 'Eb5', 2], [6, 'C5', 2], [8, 'Ab5', 8]],
  [[0, 'Gb5', 6], [6, 'F5', 2], [8, 'Eb5', 8]],
];
const PROG = ['Dbmaj7', 'Bbm9', 'Gbmaj7', 'Ab13'];

return {
  id: 'mall-fountain',
  title: 'Mall Fountain',
  mood: ['vaporwave', 'dreamy'],
  use: 'empty mall, retro menu, surreal level',
  key: 'Db major',
  bpm: 80,
  humanize: 0.004,
  master: { tone: 5000, drive: 1.3, wobble: true, crackle: 0.1, duck: 0.3, reverb: 0.9, reverbTime: 3.5, echoSteps: 6, echoFeedback: 0.4, drumTone: 6000 },
  kit: {
    kick: { from: 110, to: 46, sweep: 0.06, decay: 0.3, level: 0.8 },
    snare: { freq: 1500, q: 0.6, level: 0.5, decay: 0.35, body: 180, bodyLevel: 0.25, late: 0 },
    hat: { freq: 4500, level: 0.12, decay: 0.04 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.8, indexDecay: 0.6, decay: 2, sustain: 0.35, release: 0.6, level: 0.15, tremolo: 0.25, tremoloRate: 3, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 450, env: [0.02, 0.4, 0.7, 0.2], level: 0.135 },
    sax: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.6 }], cutoff: 1500, q: 1.5, env: [0.08, 0.3, 0.8, 0.3], level: 0.14, vibrato: { rate: 4.5, depth: 0.01, delay: 0.3 }, reverb: 0.8, echo: 0.4, gate: 0.95 },
  },
  chords: {
    Dbmaj7: ['Db2', 'C4', 'F4', 'Ab4'],
    Bbm9: ['Bb1', 'Db4', 'F4', 'C5'],
    Gbmaj7: ['Gb1', 'Bb3', 'Db4', 'F4'],
    Ab13: ['Ab1', 'Gb3', 'C4', 'F4'],
  },
  sections: [
    { name: 'escalator', bars: 4, prog: PROG, parts: { keys: KEYS, bass: BASS } },
    { name: 'food court', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS }, drums: DRUMS },
    { name: 'fountain', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, sax: { notes: SAX } }, drums: DRUMS },
  ],
};

})();

tracks["mango-breeze"] = (() => {
// Mango Breeze — tropical lofi with marimba patterns, a bouncing bass and a light shaker groove, in Bb mixolydian.

const COMP = { comp: [[0, 3, 0.8], [3, 3, 0.6], [8, 3, 0.7], [12, 3, 0.6]], strum: 0.01 };
const ARP = { arp: '0.12.30.12.30.12', len: 1.6 };
const BASS_A = [
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'Ab1', 2, 1], [3, 'Eb2', 2, 0.7], [6, 'Ab2', 2, 0.8], [10, 'Eb2', 2, 0.7], [12, 'Ab1', 3, 0.8]],
  [[0, 'Eb2', 2, 1], [3, 'Bb2', 2, 0.7], [6, 'Eb3', 2, 0.8], [10, 'Bb2', 2, 0.7], [12, 'Eb2', 3, 0.8]],
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'Ab1', 2, 1], [3, 'Eb2', 2, 0.7], [6, 'Ab2', 2, 0.8], [10, 'Eb2', 2, 0.7], [12, 'Ab1', 3, 0.8]],
  [[0, 'Eb2', 2, 1], [3, 'Bb2', 2, 0.7], [6, 'Eb3', 2, 0.8], [10, 'Bb2', 2, 0.7], [12, 'Eb2', 3, 0.8]],
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
];
const BASS_B = [
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'Eb2', 2, 1], [3, 'Bb2', 2, 0.7], [6, 'Eb3', 2, 0.8], [10, 'Bb2', 2, 0.7], [12, 'Eb2', 3, 0.8]],
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'F2', 2, 1], [3, 'C3', 2, 0.7], [6, 'F3', 2, 0.8], [10, 'C3', 2, 0.7], [12, 'F2', 3, 0.8]],
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'Eb2', 2, 1], [3, 'Bb2', 2, 0.7], [6, 'Eb3', 2, 0.8], [10, 'Bb2', 2, 0.7], [12, 'Eb2', 3, 0.8]],
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'F2', 2, 1], [3, 'C3', 2, 0.7], [6, 'F3', 2, 0.8], [10, 'C3', 2, 0.7], [12, 'F2', 3, 0.8]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[0, 'F5', 3], [3, 'Ab5', 3], [9, 'C6', 3], [12, 'Bb5', 4]],
  [[0, 'Ab5', 3], [3, 'Bb5', 3], [6, 'Ab5', 3], [9, 'G5', 3], [12, 'Eb5', 4]],
  [[0, 'Bb4', 2], [3, 'D5', 2], [6, 'Eb5', 4], [10, 'C5', 2], [14, 'D5', 2]],
  [[0, 'F5', 4], [4, 'Bb5', 4], [8, 'F5', 8]],
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'Bb5', 4], [8, 'D6', 4], [12, 'Bb5', 4]],
  [[0, 'C5', 2], [2, 'Eb5', 2], [4, 'Ab5', 4], [8, 'C6', 4], [12, 'Ab5', 4]],
  [[0, 'Bb5', 2], [2, 'D6', 2], [4, 'Bb5', 4], [8, 'G5', 2], [10, 'Bb5', 2], [12, 'G5', 4]],
  [[0, 'D5', 6], [6, 'Eb5', 2], [8, 'Bb4', 8]],
];
const LEAD_B = [
  [[0, 'F5', 2], [2, 'Ab5', 2], [4, 'F5', 4], [8, 'D5', 2], [10, 'Eb5', 2], [12, 'D5', 4]],
  [[0, 'G5', 2], [2, 'C6', 2], [4, 'Bb5', 4], [8, 'F5', 2], [10, 'G5', 2], [12, 'Eb5', 4]],
  [[0, 'F5', 4], [4, 'G5', 2], [6, 'F5', 2], [8, 'D5', 8]],
  [[0, 'C5', 6], [6, 'Eb5', 2], [8, 'F5', 8]],
  [[0, 'Ab5', 2], [2, 'G5', 2], [4, 'Eb5', 2], [6, 'G5', 2], [12, 'D5', 4]],
  [[0, 'G5', 2], [2, 'Ab5', 2], [4, 'G5', 2], [6, 'F5', 2], [8, 'Eb5', 4]],
  [[0, 'Ab5', 4], [4, 'C6', 2], [6, 'Bb5', 2], [8, 'Ab5', 8]],
  [[0, 'F5', 6], [6, 'G5', 2], [8, 'Bb5', 8]],
];
const GROOVE = { kick: 'X..x....X.......', snare: '..x...x...x...x.', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { snare: '....x.....x.xxxx' };
const SOFT = { hat: 'x.x.x.x.x.x.x.x.' };
const BRK = { hat: 'x.xxx.xxx.xxx.xx' };
const FULL = { kick: 'X..x....X.......', snare: '..x...x...x...x.', hat: 'x.xxx.xxx.xxx.xx' };

return {
  id: 'mango-breeze',
  title: 'Mango Breeze',
  mood: ['lofi', 'tropical'],
  use: 'beach town, island hub, sunny market',
  key: 'Bb mixolydian',
  bpm: 102,
  swing: 0.14,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.21, tone: 6346, drive: 1.27, duck: 0.16, reverb: 0.38, reverbTime: 1.68, drumTone: 7743, echoSteps: 3 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.24, level: 0.6 },
    snare: { freq: 3000, q: 0.6, level: 0.2, decay: 0.08, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 6500, level: 0.09, decay: 0.04 },
    clap: { freq: 1500, level: 0.25, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 3, index: 0.82, indexDecay: 0.08, decay: 0.4, sustain: 0, release: 0.15, level: 0.217, reverb: 0.3, echo: 0.2, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.247 },
    lead: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.18, tremolo: 0.5, tremoloRate: 4.53, reverb: 0.5, echo: 0.25, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.087, tremolo: 0.1, tremoloRate: 0.3, reverb: 0.85, echo: 0.2 },
  },
  chords: {
    'Bb': ['Bb1', 'D4', 'F4', 'Bb4', 'D5'],
    'Ab': ['Ab1', 'C4', 'Eb4', 'Ab4', 'C5'],
    'Eb': ['Eb2', 'G3', 'Bb3', 'Eb4', 'G4'],
    'Bb9': ['Bb1', 'D4', 'F4', 'Ab4', 'C5'],
    'Eb9': ['Eb2', 'G3', 'Bb3', 'Db4', 'F4'],
    'F9': ['F2', 'A3', 'C4', 'Eb4', 'G4'],
  },
  sections: [
    { name: 'shore', bars: 4, prog: ['Bb', 'Ab', 'Eb', 'Bb'], parts: { keys: COMP }, drums: SOFT },
    { name: 'sand', bars: 8, prog: ['Bb', 'Ab', 'Eb', 'Bb', 'Bb', 'Ab', 'Eb', 'Bb'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'breeze', bars: 8, prog: ['Bb', 'Ab', 'Eb', 'Bb', 'Bb', 'Ab', 'Eb', 'Bb'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'shade', bars: 8, prog: ['Bb9', 'Eb9', 'Bb9', 'F9', 'Bb9', 'Eb9', 'Bb9', 'F9'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B }, pad: PAD }, drums: GROOVE, fill: FILL },
    { name: 'breeze, again', bars: 8, prog: ['Bb', 'Ab', 'Eb', 'Bb', 'Bb', 'Ab', 'Eb', 'Bb'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'sunset', bars: 4, prog: ['Bb', 'Ab', 'Eb', 'Bb'], parts: { keys: COMP, pad: PAD } },
  ],
};

})();

tracks["midnight-diner"] = (() => {
// Midnight Diner — lofi in B minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a sax melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Bm9', 'Gmaj9', 'Em9', 'F#7b9'];
const PROG_B = ['Dmaj7', 'A13', 'Gmaj9', 'F#7b9', 'Bm9', 'Em9', 'Dmaj7', 'F#7b9'];

const THEME = [
  [[0, 'F#5', 6], [6, 'A5', 2], [8, 'B5', 8]],
  [[0, 'D6', 4], [4, 'B5', 4], [8, 'G5', 8]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'B5', 8]],
  [[0, 'A#5', 4], [4, 'C#6', 4], [8, 'F#5', 8]],
];
const BRIDGE = [
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'C#6', 4], [4, 'A5', 4], [8, 'E5', 8]],
  [[0, 'D5', 4], [4, 'G5', 4], [8, 'B5', 8]],
  [[0, 'A#5', 4], [4, 'F#5', 4], [8, 'E5', 8]],
  [[0, 'B5', 4], [4, 'D6', 4], [8, 'F#5', 8]],
  [[0, 'G5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'D6', 4], [4, 'A5', 4], [8, 'F#5', 8]],
  [[0, 'C#6', 8], [8, 'A#5', 8]],
];

return {
  id: 'midnight-diner',
  title: 'Midnight Diner',
  mood: ['lofi', 'smoky'],
  use: 'late-night cafe, noir hub, quiet bar',
  key: 'B minor',
  bpm: 74,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.5, tone: 4500, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.45 }], cutoff: 1300, q: 1.2, env: [0.08, 0.3, 0.8, 0.25], level: 0.14, vibrato: { rate: 4.8, depth: 0.007, delay: 0.35 }, reverb: 0.55, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Bm9: ['B1', 'A3', 'C#4', 'D4', 'F#4'],
    Gmaj9: ['G1', 'F#3', 'A3', 'B3', 'D4'],
    Em9: ['E2', 'G3', 'B3', 'D4', 'F#4'],
    'F#7b9': ['F#1', 'E3', 'A#3', 'C#4', 'G4'],
    Dmaj7: ['D2', 'A3', 'C#4', 'F#4', 'A4'],
    A13: ['A1', 'G3', 'C#4', 'F#4', 'B4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["midnight-laundromat"] = (() => {
// Midnight Laundromat — lofi in B minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a sax melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Bm9', 'Gmaj9', 'Em9', 'Gb7b9'];
const PROG_B = ['Dmaj7', 'A9', 'Gmaj9', 'Gb7b9', 'Bm9', 'Em9', 'Dmaj7', 'Gb7b9'];

const THEME = [
  [[0, 'D5', 4], [4, 'E5', 4], [8, 'Db5', 4], [12, 'D5', 4]],
  [[0, 'D5', 6], [6, 'Gb5', 2], [8, 'Gb5', 8]],
  [[0, 'G5', 4], [4, 'Gb5', 2], [6, 'A5', 2], [8, 'G5', 8]],
  [[0, 'Gb5', 2], [2, 'G5', 2], [4, 'E5', 4], [8, 'Db5', 4], [12, 'Db5', 4]],
];
const BRIDGE = [
  [[0, 'D5', 4], [4, 'E5', 4], [8, 'Gb5', 4], [12, 'Gb5', 4]],
  [[0, 'A5', 4], [4, 'Gb5', 2], [6, 'E5', 2], [8, 'E5', 8]],
  [[0, 'D5', 4], [4, 'Db5', 4], [8, 'B4', 8]],
  [[0, 'Db5', 4], [4, 'B4', 2], [6, 'D5', 2], [8, 'Db5', 8]],
  [[0, 'D5', 4], [4, 'E5', 2], [6, 'G5', 2], [8, 'Gb5', 8]],
  [[0, 'E5', 6], [6, 'Gb5', 2], [8, 'G5', 8]],
  [[0, 'Gb5', 4], [4, 'G5', 4], [8, 'A5', 8]],
  [[0, 'Gb5', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'A5', 4], [12, 'Gb5', 4]],
];

return {
  id: 'midnight-laundromat',
  title: 'Midnight Laundromat',
  mood: ['lofi', 'neon'],
  use: 'laundromat, late night, city interlude',
  key: 'B minor',
  bpm: 72,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.55, tone: 4400, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.45 }], cutoff: 1300, q: 1.2, env: [0.08, 0.3, 0.8, 0.25], level: 0.14, vibrato: { rate: 4.8, depth: 0.007, delay: 0.35 }, reverb: 0.55, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Bm9: ['B1', 'D3', 'Gb3', 'A3', 'Db4'],
    Gmaj9: ['G1', 'B3', 'D4', 'Gb4', 'A4'],
    Em9: ['E2', 'G3', 'B3', 'D4', 'Gb4'],
    Gb7b9: ['Gb2', 'Bb3', 'Db4', 'E4', 'G4'],
    Dmaj7: ['D2', 'Gb3', 'A3', 'Db4'],
    A9: ['A1', 'Db4', 'E4', 'G4', 'B4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["mirror-ball"] = (() => {
// Mirror Ball — 80s synth-pop in C# minor: gated-reverb snare, sequenced octave bass, bright poly-synth chords, a hooky lead.

const SEQ = { line: '0c0c0c0c0c0c0c0c', len: 0.8 };
const CHORDS = { comp: [[0, 3, 0.9], [6, 2, 0.7], [10, 4, 0.9]] };
const DRUMS = { kick: 'X.......X.X.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const FILL = { tom: '........hhmmllll', snare: '....X...........' };

const HOOK = [
  [[0, 'G#5', 2], [2, 'E5', 2], [4, 'C#5', 2], [6, 'E5', 2], [8, 'G#5', 4], [12, 'F#5', 2], [14, 'E5', 2]],
  [[0, 'F#5', 2], [2, 'E5', 2], [4, 'D#5', 2], [6, 'E5', 2], [8, 'B4', 8]],
  [[0, 'A5', 2], [2, 'G#5', 2], [4, 'E5', 2], [6, 'C#5', 2], [8, 'E5', 4], [12, 'F#5', 4]],
  [[0, 'G#5', 12], [12, 'D#5', 4]],
];
const PROG = ['C#m', 'A', 'E', 'B'];

return {
  id: 'mirror-ball',
  title: 'Mirror Ball',
  mood: ['synth-pop', '80s'],
  use: 'arcade, roller rink, retro menu',
  key: 'C# minor',
  bpm: 118,
  humanize: 0.001,
  master: { tone: 10000, drive: 1.3, duck: 0.3, reverb: 0.6, reverbTime: 1.2, echoSteps: 3, drumTone: 11000 },
  kit: {
    kick: { from: 130, to: 48, sweep: 0.05, decay: 0.25, level: 0.95 },
    snare: { freq: 1600, q: 0.6, level: 0.55, decay: 0.3, body: 190, bodyLevel: 0.3, late: 0 },
    hat: { freq: 8500, level: 0.07, decay: 0.03 },
    tom: { from: 220, to: 110, decay: 0.3, level: 0.5 },
  },
  instruments: {
    seq: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 800, filterEnv: 1500, filterDecay: 0.05, q: 3, env: [0.002, 0.1, 0.5, 0.04], level: 0.14, duck: true },
    poly: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'pulse25', detune: 9 }], cutoff: 3200, filterEnv: 1500, filterDecay: 0.2, env: [0.01, 0.3, 0.6, 0.2], level: 0.155, reverb: 0.4, pan: -0.2, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.5, detune: 7 }], cutoff: 3500, env: [0.01, 0.3, 0.8, 0.12], level: 0.24, vibrato: { rate: 5.5, depth: 0.005, delay: 0.3 }, echo: 0.35, reverb: 0.3, gate: 0.9, pan: 0.15 },
  },
  chords: {
    'C#m': ['C#2', 'G#3', 'C#4', 'E4'],
    A: ['A1', 'A3', 'C#4', 'E4'],
    E: ['E2', 'G#3', 'B3', 'E4'],
    B: ['B1', 'F#3', 'B3', 'D#4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG, parts: { seq: SEQ, poly: CHORDS }, drums: DRUMS, fill: FILL },
    { name: 'verse', bars: 8, prog: PROG, parts: { seq: SEQ, lead: { notes: HOOK } }, drums: DRUMS, fill: FILL },
    { name: 'chorus', bars: 8, prog: PROG, parts: { seq: SEQ, poly: CHORDS, lead: { notes: HOOK, octave: 1 } }, drums: DRUMS, fill: FILL },
  ],
};

})();

tracks["molam-night-fair"] = (() => {
// Mor Lam Night Fair — an original dance tune in the style of mor lam sing: khaen (free-reed mouth organ) chords
// with a constant drone, a fast phin riff, a singing lead with turns, pumping bass and a ching-chap four-on-the-floor.

const KHAEN = { comp: [[0, 3, 0.9], [4, 3, 0.7], [8, 3, 0.9], [12, 3, 0.7]] };
const DRONE = { notes: [[[0, 'A3', 16, 0.8], [0, 'E4', 16, 0.7]]] };
const PHIN = { arp: '0123210301232103', len: 0.9, octave: 1 };
const BASS = { line: '0.0.7.0.0.0.7.0.', len: 1.2 };
const BEAT = { kick: 'X...X...X...X...', snare: '....X.......X...', hat: 'O.x.O.x.O.x.O.x.', tom: '........l..m.m..' };
const FILL = { tom: '........l.l.mmhh', snare: '....X.......XxXX' };

const LAM = [
  [[0, 'E5', 2], [2, 'G5', 1], [3, 'A5', 5], [8, 'G5', 1], [9, 'E5', 1], [10, 'D5', 2], [12, 'E5', 4]],
  [[0, 'C5', 2], [2, 'D5', 2], [4, 'E5', 2], [6, 'D5', 1], [7, 'C5', 1], [8, 'A4', 8]],
  [[0, 'G4', 2], [2, 'A4', 2], [4, 'C5', 2], [6, 'D5', 2], [8, 'E5', 2], [10, 'D5', 1], [11, 'C5', 1], [12, 'D5', 4]],
  [[0, 'E5', 4], [4, 'D5', 1], [5, 'C5', 1], [6, 'A4', 10]],
  [[0, 'A5', 2], [2, 'A5', 1], [3, 'G5', 1], [4, 'A5', 4], [8, 'C6', 2], [10, 'A5', 2], [12, 'G5', 4]],
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'E5', 2], [6, 'D5', 2], [8, 'C5', 4], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'E5', 1], [9, 'D5', 1], [10, 'C5', 2], [12, 'D5', 4]],
  [[0, 'A4', 16]],
];
const PROG = ['Am', 'Am', 'G', 'Am', 'Am', 'C', 'G', 'Am'];

return {
  id: 'molam-night-fair',
  title: 'Mor Lam Night Fair',
  mood: ['mor lam', 'isan', 'dance'],
  use: 'temple fair, festival stage, Thai party scene',
  key: 'A minor pentatonic',
  bpm: 142,
  humanize: 0.003,
  master: { tone: 9500, drive: 1.4, duck: 0.65, reverb: 0.35, reverbTime: 1.6, echoSteps: 3, echoFeedback: 0.25, drumTone: 11000 },
  kit: {
    kick: { from: 130, to: 45, sweep: 0.05, decay: 0.22, level: 0.8 },
    snare: { freq: 2000, q: 0.8, level: 0.36, decay: 0.14, body: 220, bodyLevel: 0.25, late: 0 },
    hat: { freq: 7000, level: 0.07, decay: 0.03, open: 0.3 },
    tom: { from: 150, to: 85, decay: 0.3, level: 0.5, skin: 0.15 },
  },
  instruments: {
    // khaen: reedy pulse through a soft bandpass-like lowpass, slight breath vibrato
    khaen: { type: 'synth', oscs: [{ wave: 'pulse25' }, { wave: 'sawtooth', gain: 0.3, detune: 6 }], cutoff: 1700, q: 3, env: [0.03, 0.2, 0.8, 0.08], level: 0.087, vibrato: { rate: 5, depth: 0.003, delay: 0.1 }, reverb: 0.3, duck: true },
    drone: { type: 'synth', oscs: [{ wave: 'pulse25' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 1200, q: 3, env: [0.1, 0.5, 0.9, 0.3], level: 0.063, duck: true },
    phin: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', detune: 7 }], cutoff: 2200, filterEnv: 4000, filterDecay: 0.04, q: 2.5, env: [0.001, 0.15, 0.15, 0.1], level: 0.165, pan: 0.3, echo: 0.15, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1.2 }], cutoff: 450, filterEnv: 700, filterDecay: 0.05, env: [0.003, 0.15, 0.7, 0.05], level: 0.12 },
    // the singer's line on a reedy lead with a wide, slow vibrato
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'pulse25', gain: 0.5 }], cutoff: 2600, q: 1.5, env: [0.02, 0.3, 0.85, 0.12], level: 0.235, vibrato: { rate: 5.5, depth: 0.012, delay: 0.2 }, reverb: 0.35, echo: 0.2, gate: 0.94 },
  },
  chords: {
    Am: ['A1', 'E3', 'A3', 'C4', 'E4'],
    G: ['G1', 'D3', 'G3', 'A3', 'D4'],
    C: ['C2', 'E3', 'G3', 'A3', 'C4'],
  },
  sections: [
    { name: 'khaen calls', bars: 4, prog: ['Am', 'Am', 'G', 'Am'], parts: { khaen: KHAEN, drone: DRONE } },
    { name: 'phin kicks in', bars: 8, prog: PROG, parts: { khaen: KHAEN, drone: DRONE, phin: PHIN, bass: BASS }, drums: BEAT, fill: FILL },
    { name: 'lam', bars: 8, prog: PROG, parts: { khaen: KHAEN, drone: DRONE, bass: BASS, lead: { notes: LAM } }, drums: BEAT, fill: FILL },
    { name: 'lam, everyone dancing', bars: 8, prog: PROG, parts: { khaen: KHAEN, drone: DRONE, phin: PHIN, bass: BASS, lead: { notes: LAM } }, drums: BEAT, fill: FILL },
    { name: 'khaen solo', bars: 4, prog: ['Am', 'C', 'G', 'Am'], parts: { khaen: { comp: [[0, 2, 1], [2, 2, 0.8], [4, 2, 1], [6, 2, 0.8], [8, 2, 1], [10, 2, 0.8], [12, 4, 1]] }, drone: DRONE, bass: BASS }, drums: BEAT, fill: FILL },
  ],
};

})();

tracks["moon-bus"] = (() => {
// Moon Bus — lofi in F# major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a flute melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['F#maj9', 'D#m9', 'Bmaj9', 'C#9'];
const PROG_B = ['Bmaj9', 'C#9', 'A#m7', 'D#m9', 'G#m9', 'C#9', 'F#maj9', 'C#9'];

const THEME = [
  [[0, 'A#5', 4], [4, 'B5', 2], [6, 'B5', 2], [8, 'A#5', 8]],
  [[0, 'A#5', 2], [2, 'F#5', 2], [4, 'A#5', 4], [8, 'B5', 4], [12, 'A#5', 4]],
  [[0, 'B5', 4], [4, 'B5', 2], [6, 'B5', 2], [8, 'B5', 8]],
  [[0, 'B5', 4], [4, 'G#5', 2], [6, 'F#5', 2], [8, 'F5', 8]],
];
const BRIDGE = [
  [[0, 'D#5', 4], [4, 'F5', 4], [8, 'F#5', 8]],
  [[0, 'F5', 6], [6, 'F#5', 2], [8, 'F5', 8]],
  [[0, 'F5', 6], [6, 'D#5', 2], [8, 'F5', 8]],
  [[0, 'F#5', 6], [6, 'A#5', 2], [8, 'A#5', 8]],
  [[0, 'B5', 2], [2, 'G#5', 2], [4, 'F#5', 4], [8, 'F5', 4], [12, 'F#5', 4]],
  [[0, 'F5', 2], [2, 'F#5', 2], [4, 'D#5', 4], [8, 'F5', 4], [12, 'F5', 4]],
  [[0, 'F5', 2], [2, 'G#5', 2], [4, 'F5', 4], [8, 'G#5', 4], [12, 'F5', 4]],
  [[0, 'F5', 4], [4, 'C#5', 4], [8, 'C#5', 8]],
];

return {
  id: 'moon-bus',
  title: 'Moon Bus',
  mood: ['lofi', 'sleepy'],
  use: 'night ride home, empty route, window reflections',
  key: 'F# major',
  bpm: 72,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.55, tone: 4600, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.167, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, echo: 0.12, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    'F#maj9': ['F#2', 'A#3', 'C#4', 'F4', 'G#4'],
    'D#m9': ['D#2', 'F#3', 'A#3', 'C#4', 'F4'],
    Bmaj9: ['B1', 'D#3', 'F#3', 'A#3', 'C#4'],
    'C#9': ['C#2', 'F3', 'G#3', 'B3', 'D#4'],
    'A#m7': ['A#1', 'C#4', 'F4', 'G#4'],
    'G#m9': ['G#1', 'B3', 'D#4', 'F#4', 'A#4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["moonlit-rave"] = (() => {
// Moonlit Rave — psytrance in D minor: a galloping sixteenth bass, an eerie arpeggio hook and a driving kick, all under a pad.

const HOOK = [
  [[0,  'D5',  2],  [2,  'F5',  2],  [4,  'A5',  2],  [6,  'D6',  2],  [8,  'C6',  2],  [10,  'A5',  2],  [12,  'F5',  4]],
  [[0,  'D5',  2],  [2,  'F5',  2],  [4,  'A5',  2],  [6,  'D6',  2],  [8,  'E6',  2],  [10,  'D6',  2],  [12,  'A5',  4]],
  [[0,  'Bb4',  2],  [2,  'D5',  2],  [4,  'F5',  2],  [6,  'Bb5',  2],  [8,  'A5',  2],  [10,  'F5',  2],  [12,  'D5',  4]],
  [[0,  'C5',  2],  [2,  'E5',  2],  [4,  'G5',  2],  [6,  'C6',  2],  [8,  'B5',  2],  [10,  'G5',  2],  [12,  'E5',  4]],
];
const PAD = { comp: [[0, 16, 0.8]] };
const PSY = { line: '.000.000.000.000', len: 0.55 };
const SUB = { line: [[0, 0, 16, 0.8]] };
const FOUR = { kick: 'X...X...X...X...', hat: '..O...O...O...O.', clap: '....x.......x...' };
const BUILD = { snare: ['x...............', 'x...x...........', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx'], riser: ['X...............', '................', '................', '................'] };
const PEAK = { ...FOUR, hat: 'x.O.x.O.x.O.x.O.', crash: ['X...............', '................', '................', '................'] };

const PROG = ['Dm', 'Dm', 'Bb', 'C'];

return {
  id: 'moonlit-rave',
  title: 'Moonlit Rave',
  mood: ['EDM', 'psytrance'],
  use: 'jungle rave, alien temple, night chase',
  key: 'D minor',
  bpm: 145,
  humanize: 0,
  master: { tone: 12000, drive: 1.5, duck: 0.3, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 44, sweep: 0.05, decay: 0.3, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    psybass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 300, filterEnv: 1800, filterDecay: 0.05, q: 4, env: [0.002, 0.08, 0.6, 0.03], level: 0.1, dist: 1.8, cab: 3200, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'square', detune: 8, gain: 0.5 }], cutoff: 2800, filterEnv: 1800, filterDecay: 0.1, env: [0.004, 0.15, 0.5, 0.1], level: 0.28, echo: 0.5, reverb: 0.4, gate: 0.7, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1500, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    sub: { type: 'synth', wave: 'sine', env: [0.01, 0.5, 0.9, 0.1], level: 0.17, duck: true },
  },
  chords: {
    Dm: ['D2',  'A3',  'D4',  'F4'],
    Bb: ['Bb1',  'F4',  'Bb4',  'D5'],
    C: ['C2',  'G3',  'C4',  'E4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { psybass: PSY, pad: PAD }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'rise', bars: 4, prog: PROG, parts: { pad: PAD, lead: { notes: HOOK } }, drums: BUILD },
    { name: 'peak', bars: 16, prog: PROG, parts: { psybass: PSY, lead: { notes: HOOK }, pad: PAD, sub: SUB }, drums: PEAK },
    { name: 'mist', bars: 8, prog: PROG, parts: { pad: PAD, lead: { notes: HOOK, octave: -1 } } },
    { name: 'peak, again', bars: 16, prog: PROG, parts: { psybass: PSY, lead: { notes: HOOK, octave: 1 }, pad: PAD, sub: SUB }, drums: PEAK },
  ],
};

})();

tracks["moth-and-lamp"] = (() => {
// Moth and Lamp — lofi in D major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a vibes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Dmaj9', 'Bm9', 'Gmaj9', 'A9'];
const PROG_B = ['Gmaj9', 'A9', 'Gbm7', 'Bm9', 'Em9', 'A9', 'Dmaj9', 'A9'];

const THEME = [
  [[0, 'D5', 2], [2, 'Gb5', 2], [4, 'E5', 4], [8, 'Gb5', 4], [12, 'Gb5', 4]],
  [[0, 'Gb5', 4], [4, 'A5', 4], [8, 'A5', 8]],
  [[0, 'G5', 4], [4, 'Gb5', 2], [6, 'D5', 2], [8, 'D5', 8]],
  [[0, 'Db5', 6], [6, 'D5', 2], [8, 'Db5', 8]],
];
const BRIDGE = [
  [[0, 'G5', 4], [4, 'A5', 4], [8, 'B5', 8]],
  [[0, 'A5', 2], [2, 'Gb5', 2], [4, 'G5', 4], [8, 'Gb5', 4], [12, 'E5', 4]],
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'B4', 2], [8, 'A4', 8]],
  [[0, 'B4', 4], [4, 'D5', 4], [8, 'B4', 4], [12, 'B4', 4]],
  [[0, 'B4', 4], [4, 'D5', 2], [6, 'Db5', 2], [8, 'D5', 8]],
  [[0, 'Db5', 4], [4, 'D5', 4], [8, 'E5', 4], [12, 'E5', 4]],
  [[0, 'D5', 4], [4, 'Gb5', 4], [8, 'Gb5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'E5', 8]],
];

return {
  id: 'moth-and-lamp',
  title: 'Moth and Lamp',
  mood: ['lofi', 'gentle'],
  use: 'quiet night scene, camp, bug-catching',
  key: 'D major',
  bpm: 75,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.45, tone: 4800, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.12, env: [0.004, 0.9, 0.25, 0.3], level: 0.34, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Dmaj9: ['D2', 'Gb3', 'A3', 'Db4', 'E4'],
    Bm9: ['B1', 'D3', 'Gb3', 'A3', 'Db4'],
    Gmaj9: ['G1', 'B3', 'D4', 'Gb4', 'A4'],
    A9: ['A1', 'Db4', 'E4', 'G4', 'B4'],
    Gbm7: ['Gb2', 'A3', 'Db4', 'E4'],
    Em9: ['E2', 'G3', 'B3', 'D4', 'Gb4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["music-box-waltz"] = (() => {
// Music Box Waltz — a slightly haunted waltz in D minor, 3/4 (12 sixteenth steps per bar).

const OOM = { line: [[0, 0, 4, 1]] };
const PAH = { comp: [[4, 2, 0.5], [8, 2, 0.45]] };
const STRINGS = { comp: [[0, 12, 0.6]] };
const TICK = { hat: 'x...o...o...' };

const A = [
  [[0, 'A5', 4], [4, 'D6', 4], [8, 'F6', 4]],
  [[0, 'E6', 8], [8, 'D6', 4]],
  [[0, 'C#6', 4], [4, 'E6', 4], [8, 'G6', 4]],
  [[0, 'F6', 8], [8, 'E6', 4]],
  [[0, 'D6', 4], [4, 'Bb5', 4], [8, 'G5', 4]],
  [[0, 'A5', 4], [4, 'F5', 4], [8, 'D5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C#6', 4]],
  [[0, 'D6', 12]],
];
const B = [
  [[0, 'D6', 4], [4, 'F6', 4], [8, 'D6', 4]],
  [[0, 'C6', 8], [8, 'A5', 4]],
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'E5', 4]],
  [[0, 'F5', 8], [8, 'A5', 4]],
  [[0, 'Bb5', 4], [4, 'D6', 4], [8, 'F6', 4]],
  [[0, 'E6', 4], [4, 'C6', 4], [8, 'A5', 4]],
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'D5', 4]],
  [[0, 'C#5', 8], [8, 'E5', 4]],
];
const PROG_A = ['Dm', 'Dm', 'A7', 'A7', 'Gm', 'Dm', 'A7', 'Dm'];
const PROG_B = ['Bb', 'F', 'C7', 'F', 'Bb', 'F', 'Gm', 'A7'];

return {
  id: 'music-box-waltz',
  title: 'Music Box Waltz',
  mood: ['waltz', 'eerie'],
  use: 'haunted house, puzzle room, story intro',
  key: 'D minor',
  bpm: 144,
  stepsPerBar: 12,
  humanize: 0.008,
  master: { tone: 7000, drive: 1, wobble: true, crackle: 0.2, duck: 0, reverb: 0.8, reverbTime: 3, drumTone: 8000 },
  kit: { hat: { freq: 5000, level: 0.35, decay: 0.04 } },
  instruments: {
    box: { type: 'epiano', ratio: 5, index: 0.5, decay: 0.5, sustain: 0.1, release: 0.8, level: 0.37, reverb: 0.6 },
    cello: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.5 }], cutoff: 600, env: [0.05, 0.3, 0.7, 0.2], level: 0.25, vibrato: { rate: 5, depth: 0.004, delay: 0.2 }, reverb: 0.4 },
    chords: { type: 'epiano', level: 0.21, index: 0.8, reverb: 0.4 },
    strings: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 900, env: [0.4, 0.5, 0.8, 0.6], level: 0.1, vibrato: { rate: 5, depth: 0.003, delay: 0.3 }, reverb: 0.6 },
  },
  chords: {
    Dm: ['D2', 'D4', 'F4', 'A4'],
    A7: ['A1', 'C#4', 'E4', 'G4'],
    Gm: ['G1', 'D4', 'G4', 'Bb4'],
    Bb: ['Bb1', 'D4', 'F4', 'Bb4'],
    F: ['F1', 'A3', 'C4', 'F4'],
    C7: ['C2', 'E4', 'G4', 'Bb4'],
  },
  sections: [
    { name: 'wound up', bars: 8, prog: PROG_A, parts: { box: { notes: A } }, drums: TICK },
    { name: 'waltz', bars: 8, prog: PROG_A, parts: { box: { notes: A }, cello: OOM, chords: PAH }, drums: TICK },
    { name: 'ballroom', bars: 8, prog: PROG_B, parts: { box: { notes: B }, cello: OOM, chords: PAH, strings: STRINGS }, drums: TICK },
    { name: 'waltz, again', bars: 8, prog: PROG_A, parts: { box: { notes: A }, cello: OOM, chords: PAH, strings: STRINGS }, drums: TICK },
    { name: 'winding down', bars: 8, prog: PROG_A, parts: { box: { notes: A, octave: -1 } } },
  ],
};

})();

tracks["neon-drive"] = (() => {
// Neon Drive — synthwave in F# minor. Rolling 16th bass, gated snare, wide pad, saw lead with a dotted-8th echo.

const PAD = { comp: [[0, 16, 0.8]] };
const BASS = { line: '0000000000000000', len: 0.75 };
const ARP = { arp: '0120012001200120', len: 0.9, octave: 1 };
const DRUMS = { kick: 'X.......X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const FILL = { snare: '....X.......XxXX', crash: '................' };

const VERSE = [
  [[0, 'C#5', 4], [4, 'F#5', 4], [8, 'E5', 4], [12, 'C#5', 4]],
  [[0, 'D5', 6], [6, 'C#5', 2], [8, 'A4', 8]],
  [[0, 'C#5', 4], [4, 'E5', 4], [8, 'A5', 6], [14, 'G#5', 2]],
  [[0, 'G#5', 8], [8, 'B4', 4], [12, 'E5', 4]],
];
const CHORUS = [
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'E6', 4], [4, 'D6', 4], [8, 'B5', 8]],
  [[0, 'C#6', 6], [6, 'A5', 2], [8, 'F#5', 8]],
  [[0, 'F#5', 12]],
];

return {
  id: 'neon-drive',
  title: 'Neon Drive',
  mood: ['synthwave', 'driving'],
  use: 'racing, night city, highscore screen',
  key: 'F# minor',
  bpm: 100,
  humanize: 0.001,
  master: { tone: 8000, drive: 1.4, duck: 0.6, reverb: 0.6, reverbTime: 2.8, echoSteps: 3, echoFeedback: 0.38, drumTone: 9000 },
  kit: {
    kick: { from: 120, to: 42, sweep: 0.08, decay: 0.32, level: 1 },
    snare: { freq: 1500, q: 0.6, level: 0.68, decay: 0.32, body: 180, bodyLevel: 0.28, late: 0 },
    hat: { freq: 8000, level: 0.09, decay: 0.03 },
    crash: { freq: 4500, level: 0.18, decay: 1.6 },
  },
  instruments: {
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth', detune: 12 }, { wave: 'sawtooth', octave: -1, gain: 0.4 }], cutoff: 1400, env: [0.5, 1, 0.85, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 8 }], cutoff: 420, filterEnv: 700, filterDecay: 0.05, q: 2, env: [0.003, 0.1, 0.6, 0.05], level: 0.15 },
    arp: { type: 'synth', wave: 'square', cutoff: 3000, env: [0.002, 0.1, 0.3, 0.05], level: 0.125, echo: 0.35, pan: -0.3, duck: true },
    lead: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }], cutoff: 3200,
      env: [0.02, 0.5, 0.8, 0.3], level: 0.19, vibrato: { rate: 5, depth: 0.006, delay: 0.3 }, echo: 0.45, reverb: 0.4, gate: 0.94,
    },
  },
  chords: {
    'F#m': ['F#1', 'F#3', 'A3', 'C#4', 'E4'],
    D: ['D2', 'F#3', 'A3', 'D4', 'E4'],
    A: ['A1', 'E3', 'A3', 'C#4', 'E4'],
    E: ['E2', 'E3', 'G#3', 'B3', 'D#4'],
  },
  sections: [
    { name: 'night', bars: 4, prog: ['F#m', 'D', 'A', 'E'], parts: { pad: PAD, arp: ARP } },
    { name: 'verse', bars: 8, prog: ['F#m', 'D', 'A', 'E'], parts: { pad: PAD, bass: BASS, lead: { notes: VERSE } }, drums: DRUMS, fill: FILL },
    { name: 'chorus', bars: 8, prog: ['D', 'E', 'F#m', 'F#m'], parts: { pad: PAD, bass: BASS, arp: ARP, lead: { notes: CHORUS } }, drums: { ...DRUMS, crash: ['X...............', '................', '................', '................'] }, fill: FILL },
    { name: 'verse, again', bars: 8, prog: ['F#m', 'D', 'A', 'E'], parts: { pad: PAD, bass: BASS, arp: ARP, lead: { notes: VERSE } }, drums: DRUMS, fill: FILL },
    { name: 'chorus, again', bars: 8, prog: ['D', 'E', 'F#m', 'F#m'], parts: { pad: PAD, bass: BASS, arp: ARP, lead: { notes: CHORUS } }, drums: { ...DRUMS, crash: ['X...............', '................', '................', '................'] }, fill: FILL },
    { name: 'tail lights', bars: 4, prog: ['F#m', 'D', 'A', 'E'], parts: { pad: PAD, arp: ARP } },
  ],
};

})();

tracks["neon-overdrive"] = (() => {
// Neon Overdrive — eurobeat/trance in A minor. Octave bass, supersaw lead, four on the floor, risers into the chorus.

const BASS = { line: '0.c.0.c.0.c.0.c.', len: 0.9 };
const ARP = { arp: '0120012001200120', len: 0.8, octave: 1 };
const PAD = { comp: [[0, 16, 0.7]] };
const DRUMS = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: 'x.O.x.O.x.O.x.O.' };
const UP = { riser: ['................', '................', '................', 'X...............'], kick: 'X...X...X...X...', clap: '....X.......X...', hat: 'x.O.x.O.x.O.x.O.' };
const UP_FILL = { kick: 'X...X...X.X.XXXX', clap: '....X...X.X.XXXX' };
const CHORUS_D = { ...DRUMS, crash: ['X...............', '................', '................', '................'] };

const VERSE = [
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 2], [6, 'G5', 2], [8, 'A5', 4], [12, 'C6', 2], [14, 'D6', 2]],
  [[0, 'B5', 2], [2, 'D6', 2], [4, 'B5', 2], [6, 'A5', 2], [8, 'G5', 4], [12, 'B5', 2], [14, 'D6', 2]],
  [[0, 'E6', 4], [4, 'D6', 2], [6, 'B5', 2], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'A5', 8], [8, 'E5', 4], [12, 'G5', 2], [14, 'A5', 2]],
];
const CHORUS = [
  [[0, 'C6', 4], [4, 'A5', 4], [8, 'F5', 4], [12, 'A5', 4]],
  [[0, 'D6', 4], [4, 'B5', 4], [8, 'G5', 4], [12, 'B5', 4]],
  [[0, 'E6', 6], [6, 'D6', 2], [8, 'C6', 4], [12, 'B5', 4]],
  [[0, 'A5', 12], [12, 'E6', 4]],
];

return {
  id: 'neon-overdrive',
  title: 'Neon Overdrive',
  mood: ['eurobeat', 'trance', 'fast'],
  use: 'racing, drift, rhythm game',
  key: 'A minor',
  bpm: 155,
  humanize: 0.001,
  master: { tone: 11000, drive: 1.5, duck: 0.55, reverb: 0.45, reverbTime: 2.2, echoSteps: 3, drumTone: 12000 },
  kit: {
    kick: { from: 150, to: 45, sweep: 0.05, decay: 0.22, level: 1 },
    clap: { freq: 1400, level: 0.45, decay: 0.15 },
    hat: { freq: 9000, level: 0.07, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.18, decay: 1.5 },
    riser: { len: 1, level: 0.14, from: 400, to: 10000 },
  },
  instruments: {
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 700, filterEnv: 1500, filterDecay: 0.05, q: 2, env: [0.002, 0.1, 0.6, 0.04], level: 0.19 },
    arp: { type: 'synth', wave: 'pulse25', cutoff: 3500, env: [0.002, 0.08, 0.3, 0.04], level: 0.22, echo: 0.3, pan: 0.3, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth', detune: 12 }], cutoff: 2200, env: [0.3, 1, 0.8, 0.6], level: 0.068, reverb: 0.5, duck: true },
    lead: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -15 }, { wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }, { wave: 'sawtooth', detune: 15 }],
      cutoff: 5000, env: [0.005, 0.3, 0.75, 0.1], level: 0.145, echo: 0.3, reverb: 0.35, gate: 0.9, duck: true,
    },
  },
  chords: {
    F: ['F1', 'F3', 'A3', 'C4'],
    G: ['G1', 'G3', 'B3', 'D4'],
    Em: ['E2', 'E3', 'G3', 'B3'],
    Am: ['A1', 'A3', 'C4', 'E4'],
  },
  sections: [
    { name: 'ignition', bars: 8, prog: ['F', 'G', 'Em', 'Am'], parts: { bass: BASS, arp: ARP }, drums: UP, fill: UP_FILL },
    { name: 'verse', bars: 8, prog: ['F', 'G', 'Em', 'Am'], parts: { bass: BASS, pad: PAD, lead: { notes: VERSE } }, drums: UP, fill: UP_FILL },
    { name: 'chorus', bars: 8, prog: ['F', 'G', 'Am', 'Am'], parts: { bass: BASS, pad: PAD, arp: ARP, lead: { notes: CHORUS } }, drums: CHORUS_D },
    { name: 'verse, again', bars: 8, prog: ['F', 'G', 'Em', 'Am'], parts: { bass: BASS, arp: ARP, lead: { notes: VERSE } }, drums: UP, fill: UP_FILL },
    { name: 'chorus, again', bars: 8, prog: ['F', 'G', 'Am', 'Am'], parts: { bass: BASS, pad: PAD, arp: ARP, lead: { notes: CHORUS } }, drums: CHORUS_D },
  ],
};

})();

tracks["neon-runner"] = (() => {
// Neon Runner — progressive house in A minor: offbeat bass, plucked hook, a snare-roll build and a wide supersaw drop.

const HOOK = [
  [[0, 'E5', 2], [3, 'A5', 2], [6, 'C6', 2], [8, 'B5', 2], [10, 'A5', 2], [12, 'E5', 4]],
  [[0, 'F5', 2], [3, 'A5', 2], [6, 'C6', 2], [8, 'A5', 2], [10, 'F5', 2], [12, 'C5', 4]],
  [[0, 'G5', 2], [3, 'E5', 2], [6, 'C5', 2], [8, 'E5', 2], [10, 'G5', 2], [12, 'C6', 4]],
  [[0, 'D6', 2], [3, 'B5', 2], [6, 'G5', 2], [8, 'B5', 2], [10, 'D6', 2], [12, 'G5', 4]],
];
const STABS = { comp: [[0, 3, 1], [4, 3, 0.8], [8, 3, 1], [12, 3, 0.8]] };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: '.0.0.0.0.0.0.0.0', len: 0.9 };
const FOUR = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: '..O...O...O...O.' };
const BUILD = { snare: ['x.......x.......', 'x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxXXXXXXXX'], riser: ['X...............', '................', '................', '................'] };
const DROP = { ...FOUR, hat: 'x.O.x.O.x.O.x.O.', crash: ['X...............', '................', '................', '................'] };
const PROG = ['Am', 'F', 'C', 'G'];

return {
  id: 'neon-runner',
  title: 'Neon Runner',
  mood: ['EDM', 'progressive house'],
  use: 'night race, endless runner, city dash',
  key: 'A minor',
  bpm: 124,
  humanize: 0,
  master: { tone: 12000, drive: 1.5, duck: 0.3, reverb: 0.45, reverbTime: 2.2, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 44, sweep: 0.05, decay: 0.3, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    pluck: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5, detune: 7 }], cutoff: 900, filterEnv: 4000, filterDecay: 0.08, env: [0.002, 0.2, 0.15, 0.15], level: 0.38, echo: 0.35, reverb: 0.35, duck: true },
    saws: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -18 }, { wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }, { wave: 'sawtooth', detune: 18 }, { wave: 'sawtooth', octave: -1, gain: 0.5 }], cutoff: 4500, env: [0.005, 0.2, 0.8, 0.1], level: 0.056, reverb: 0.4, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1500, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 500, filterEnv: 900, filterDecay: 0.06, q: 2, env: [0.003, 0.1, 0.7, 0.05], level: 0.16, duck: true },
  },
  chords: {
    Am: ['A1', 'E3', 'A3', 'C4', 'E4'],
    F: ['F1', 'F3', 'A3', 'C4'],
    C: ['C2', 'G3', 'C4', 'E4'],
    G: ['G1', 'D3', 'G3', 'B3'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { pluck: { notes: HOOK }, bass: BASS }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'build', bars: 4, prog: PROG, parts: { pluck: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop', bars: 8, prog: PROG, parts: { saws: STABS, pluck: { notes: HOOK, octave: 1 }, bass: BASS }, drums: DROP },
    { name: 'breathe', bars: 4, prog: PROG, parts: { pad: PAD, pluck: { notes: HOOK } } },
    { name: 'build, again', bars: 4, prog: PROG, parts: { pluck: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop, again', bars: 8, prog: PROG, parts: { saws: STABS, pluck: { notes: HOOK, octave: 1 }, bass: BASS }, drums: DROP },
  ],
};

})();

tracks["night-ferry"] = (() => {
// Night Ferry — lofi in E minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a guitar melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Em9', 'Cmaj9', 'Am9', 'B7b9'];
const PROG_B = ['Am9', 'Dmaj7', 'Gmaj7', 'Cmaj9', 'Am9', 'B7b9', 'Em9', 'Em9'];

const THEME = [
  [[0, 'B4', 4], [4, 'E5', 4], [8, 'G5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'B4', 8]],
  [[0, 'C5', 4], [4, 'E5', 2], [6, 'G5', 2], [8, 'B5', 8]],
  [[0, 'D#5', 4], [4, 'F#5', 4], [8, 'A5', 4], [12, 'F#5', 4]],
];
const BRIDGE = [
  [[0, 'C5', 4], [4, 'E5', 4], [8, 'A5', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'C#6', 8]],
  [[0, 'B5', 4], [4, 'F#5', 4], [8, 'D5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'B4', 8]],
  [[0, 'A5', 4], [4, 'E5', 4], [8, 'C5', 8]],
  [[0, 'D#5', 4], [4, 'F#5', 4], [8, 'C6', 8]],
  [[0, 'B5', 8], [8, 'G5', 8]],
  [[0, 'E5', 16]],
];

return {
  id: 'night-ferry',
  title: 'Night Ferry',
  mood: ['lofi', 'drifting'],
  use: 'harbor at night, travel menu, calm sea',
  key: 'E minor',
  bpm: 72,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.45, tone: 4700, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.241, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Em9: ['E2', 'G3', 'B3', 'D4', 'F#4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    Am9: ['A1', 'G3', 'C4', 'E4', 'B4'],
    B7b9: ['B1', 'A3', 'D#4', 'F#4', 'C5'],
    Dmaj7: ['D2', 'A3', 'C#4', 'F#4', 'A4'],
    Gmaj7: ['G1', 'F#3', 'B3', 'D4', 'F#4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["night-shift-vending"] = (() => {
// Night Shift Vending — a minimalist phasing piece in D: a bell pattern three bars long, a marimba line four bars long, and a held drone. The layers drift against each other and only meet every twelve bars.

const BELL3 = [
  [[0, 'D5', 2, 0.9], [2, 'A5', 2, 0.6], [4, 'F#5', 2, 0.9], [6, 'A5', 2, 0.6], [8, 'E5', 2, 0.9], [10, 'A5', 2, 0.6], [12, 'F#5', 2, 0.9], [14, 'A5', 2, 0.6]],
  [[0, 'E5', 2, 0.9], [2, 'A5', 2, 0.6], [4, 'B5', 2, 0.9], [6, 'A5', 2, 0.6], [8, 'F#5', 2, 0.9], [10, 'A5', 2, 0.6], [12, 'E5', 2, 0.9], [14, 'A5', 2, 0.6]],
  [[0, 'F#5', 2, 0.9], [2, 'A5', 2, 0.6], [4, 'D6', 2, 0.9], [6, 'A5', 2, 0.6], [8, 'B5', 2, 0.9], [10, 'A5', 2, 0.6], [12, 'F#5', 2, 0.9], [14, 'A5', 2, 0.6]],
];
const MARIMBA4 = [
  [[0, 'D4', 4], [8, 'A4', 4]],
  [[0, 'F#4', 4], [8, 'E4', 4]],
  [[0, 'B3', 4], [8, 'F#4', 4]],
  [[0, 'A3', 4], [6, 'D4', 4], [12, 'E4', 4]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const DRONE = { line: [[0, 0, 16, 0.8]] };
const PULSE = { kick: 'X...............' };

return {
  id: 'night-shift-vending',
  title: 'Night Shift Vending',
  mood: ['lofi', 'minimal'],
  use: 'empty office at night, vending machine glow, long idle, focus loop',
  key: 'D major',
  bpm: 78,
  swing: 0,
  humanize: 0.004,
  master: { crackle: 0.35, tone: 5400, drive: 1.1, duck: 0, reverb: 0.55, reverbTime: 2.6, echoSteps: 3, drumTone: 6500 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.3, level: 1.301 },
  },
  instruments: {
    bell: { type: 'epiano', ratio: 5, index: 0.5, indexDecay: 0.3, decay: 1.2, sustain: 0.05, release: 0.8, level: 0.2, reverb: 0.6, echo: 0.3 },
    marimba: { type: 'epiano', ratio: 3, index: 0.75, indexDecay: 0.08, decay: 0.4, sustain: 0, release: 0.15, level: 0.551, reverb: 0.3, echo: 0.2 },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.1, reverb: 0.85, echo: 0.2 },
    bass: { type: 'synth', wave: 'sine', env: [0.5, 1, 0.9, 1], level: 0.193 },
  },
  chords: {
    Dsus2: ['D2', 'E4', 'A4', 'D5'],
    Asus2: ['A1', 'B3', 'E4', 'A4'],
    Gsus2: ['G1', 'A3', 'D4', 'G4'],
  },
  sections: [
    { name: 'one bell', bars: 9, prog: ['Dsus2', 'Dsus2', 'Asus2', 'Gsus2'], parts: { bell: { notes: BELL3 } } },
    { name: 'a second voice', bars: 12, prog: ['Dsus2', 'Dsus2', 'Asus2', 'Gsus2'], parts: { bell: { notes: BELL3 }, marimba: { notes: MARIMBA4 } } },
    { name: 'drone in', bars: 12, prog: ['Dsus2', 'Dsus2', 'Asus2', 'Gsus2'], parts: { bell: { notes: BELL3 }, marimba: { notes: MARIMBA4 }, pad: PAD, bass: DRONE }, drums: PULSE },
    { name: 'thinning', bars: 12, prog: ['Dsus2', 'Dsus2', 'Asus2', 'Gsus2'], parts: { marimba: { notes: MARIMBA4 }, pad: PAD, bass: DRONE } },
    { name: 'last bell', bars: 3, prog: ['Dsus2', 'Asus2', 'Gsus2'], parts: { bell: { notes: BELL3 }, pad: PAD } },
  ],
};

})();

tracks["nine-lamps"] = (() => {
// Nine Lamps — a process piece for two marimbas. Both play the same nine-note pattern; every section the second one starts it a step later.
// A vibraphone counts in fives over the twelve-step bar, so its line only meets the downbeat every fifth bar.

const LAMP = '012.31.20.13';
const later = k => LAMP.slice(-k || LAMP.length) + (k ? LAMP.slice(0, -k) : '');
// a pattern of any length laid across bars of twelve
const across = (pattern, bars) => Array.from({ length: bars }, (_, b) => Array.from({ length: 12 }, (_, s) => pattern[(b * 12 + s) % pattern.length]).join(''));
const FIVES = across('4..2.', 10);
const swell = (...names) => names.map(n => n.split(' ').map(x => [0, x, 11.5, 0.6]));

const HOME = ['E', 'E', 'Cs', 'Cs', 'A', 'A', 'Fs', 'B'];
const AWAY = ['C', 'C', 'G', 'G', 'A', 'A', 'B', 'B'];
const one = { arp: LAMP, len: 3, vel: 0.62 };
const two = k => ({ arp: later(k), len: 3, vel: 0.55 });
const BASS = { line: [[0, 0, 5, 0.8], [6, 0, 2, 0.5], [9, 7, 3, 0.55]] };
const PULSE = { kick: 'X.....x.....', hat: 'x..x..x..x..' };
const CHOIR_HOME = swell('B3 G#4', 'B3 F#4', 'C#4 G#4', 'B3 E4', 'C#4 G#4', 'B3 E4', 'A3 C#4', 'A3 D#4');
const CHOIR_AWAY = swell('G3 E4', 'G3 D4', 'B3 D4', 'A3 D4', 'C#4 E4', 'B3 E4', 'B3 F#4', 'A3 D#4');

return {
  id: 'nine-lamps',
  title: 'Nine Lamps',
  mood: ['minimalism', 'puzzle'],
  use: 'machine room, light puzzle, map that slowly opens, time-lapse',
  key: 'E major',
  bpm: 96,
  displayBpm: 128,
  stepsPerBar: 12,
  humanize: 0.003,
  master: { tone: 9000, drive: 1, duck: 0.9, reverb: 1.1, reverbTime: 2.4, reverbDamp: 0.5, drumTone: 6500, level: 1 },
  kit: { dusty: true, kick: { level: 0.24, tune: 0.9 }, hat: { level: 0.06 } },
  instruments: {
    left: { type: 'mallet', level: 0.4, cutoff: 6000, release: 0.25, pan: -0.55, reverb: 0.3 },
    right: { type: 'mallet', level: 0.4, cutoff: 6000, release: 0.25, pan: 0.55, reverb: 0.3, stick: 0.25 },
    vibes: { type: 'mallet', modes: [[1, 1, 1.7], [4, 0.16, 0.5], [10.2, 0.03, 0.1]], stick: 0.12, level: 0.24, cutoff: 7000, release: 0.5, tremolo: 0.25, tremoloRate: 5.1, reverb: 0.6 },
    choir: { type: 'wind', odd: 0.85, roll: 0.5, air: 0.08, vib: 5, attack: 0.5, cutoff: 1800, level: 0.26, release: 0.35, spread: 0.5, reverb: 0.7 },
    bass: { type: 'pluck', level: 0.4, damp: 0.42, bright: 0.25, pick: 0.35, ring: 2.6, cutoff: 1000, release: 0.08, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.3]], finger: 0.3 },
  },
  chords: {
    E: ['E2', 'E4', 'F#4', 'G#4', 'B4'], Cs: ['C#2', 'E4', 'F#4', 'G#4', 'C#5'], A: ['A1', 'E4', 'G#4', 'B4', 'C#5'], Fs: ['F#1', 'E4', 'F#4', 'A4', 'C#5'], B: ['B1', 'D#4', 'F#4', 'A4', 'C#5'],
    C: ['C2', 'E4', 'G4', 'B4', 'D5'], G: ['G1', 'D4', 'F#4', 'A4', 'B4'],
  },
  sections: [
    { name: 'one lamp', bars: 8, prog: ['E', 'E', 'E', 'E', 'Cs', 'Cs', 'Cs', 'Cs'], parts: { left: one } },
    { name: 'its reflection', bars: 8, prog: HOME, parts: { left: one, right: two(1), bass: { line: [[0, 0, 11, 0.7]] } } },
    { name: 'three apart', bars: 8, prog: HOME, parts: { left: one, right: two(3), bass: BASS, choir: { notes: CHOIR_HOME } }, drums: PULSE },
    { name: 'counting fives', bars: 10, prog: ['E', 'E', 'Cs', 'Cs', 'A', 'A', 'Fs', 'Fs', 'B', 'B'], parts: { left: one, right: two(4), bass: BASS, vibes: { arp: FIVES, len: 5, vel: 0.7 } }, drums: PULSE },
    { name: 'other colour', bars: 8, prog: AWAY, parts: { left: one, right: two(6), choir: { notes: CHOIR_AWAY }, vibes: { arp: FIVES.slice(0, 8), len: 5, vel: 0.6 }, bass: { line: [[0, 0, 11, 0.75]] } } },
    { name: 'all nine', bars: 16, prog: HOME, parts: { left: one, right: { arp: [...Array(8).fill(later(7)), ...Array(8).fill(later(10))], len: 3, vel: 0.6 }, bass: BASS, choir: { notes: CHOIR_HOME }, vibes: { arp: across('4..2.', 16), len: 5, vel: 0.7 } }, drums: { ...PULSE, rim: '...o.....o..' } },
    { name: 'together again', bars: 8, prog: ['Cs', 'Cs', 'A', 'A', 'E', 'E', 'E', 'E'], parts: { left: one, right: two(0) } },
  ],
};

})();

tracks["noodle-steam"] = (() => {
// Noodle Steam — lofi in A minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a guitar melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Am9', 'Fmaj9', 'Dm9', 'E7b9'];
const PROG_B = ['Cmaj7', 'G9', 'Fmaj9', 'E7b9', 'Am9', 'Dm9', 'Cmaj7', 'E7b9'];

const THEME = [
  [[0, 'E5', 4], [4, 'F5', 2], [6, 'D5', 2], [8, 'C5', 8]],
  [[0, 'C5', 4], [4, 'A4', 4], [8, 'A4', 8]],
  [[0, 'A4', 4], [4, 'G4', 4], [8, 'G4', 4], [12, 'A4', 4]],
  [[0, 'B4', 2], [2, 'C5', 2], [4, 'D5', 4], [8, 'F5', 4], [12, 'E5', 4]],
];
const BRIDGE = [
  [[0, 'G5', 6], [6, 'B5', 2], [8, 'B5', 8]],
  [[0, 'B5', 4], [4, 'C6', 2], [6, 'A5', 2], [8, 'G5', 8]],
  [[0, 'F5', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'B5', 4], [12, 'A5', 4]],
  [[0, 'B5', 4], [4, 'G5', 4], [8, 'F5', 4], [12, 'E5', 4]],
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'B4', 2], [8, 'A4', 8]],
  [[0, 'A4', 4], [4, 'G4', 4], [8, 'A4', 8]],
  [[0, 'B4', 4], [4, 'D5', 4], [8, 'C5', 4], [12, 'C5', 4]],
  [[0, 'B4', 4], [4, 'C5', 2], [6, 'A4', 2], [8, 'B4', 8]],
];

return {
  id: 'noodle-steam',
  title: 'Noodle Steam',
  mood: ['lofi', 'warm'],
  use: 'street food, night stall, hungry hub',
  key: 'A minor',
  bpm: 80,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.4, tone: 5200, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.31, vibrato: { rate: 4.8, depth: 0.003, delay: 0.4 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Am9: ['A1', 'C4', 'E4', 'G4', 'B4'],
    Fmaj9: ['F2', 'A3', 'C4', 'E4', 'G4'],
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    E7b9: ['E2', 'Ab3', 'B3', 'D4', 'F4'],
    Cmaj7: ['C2', 'E3', 'G3', 'B3'],
    G9: ['G1', 'B3', 'D4', 'F4', 'A4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["nora-tide"] = (() => {
// Nora Tide — an original tune in the style of southern Thai nora dance music: a fast, insistent drum (thap) pattern,
// a reedy pi (oboe) lead with quick turns, ching and a kong-like low gong, on a D minor pentatonic.

const GONG = { line: [[0, 0, 4, 1], [8, 7, 4, 0.8]] };
const THAP = { tom: ['hhl.hhl.hhl.h.hl', 'hhl.hhl.hl.lhhhh'], hat: 'O...x...O...x...', kick: 'X.......X.....x.' };

const PI = [
  [[0, 'A5', 1], [1, 'C6', 1], [2, 'A5', 2], [4, 'G5', 1], [5, 'F5', 1], [6, 'D5', 2], [8, 'F5', 2], [10, 'G5', 2], [12, 'A5', 4]],
  [[0, 'C6', 2], [2, 'A5', 1], [3, 'G5', 1], [4, 'A5', 4], [8, 'G5', 1], [9, 'F5', 1], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'D5', 1], [1, 'F5', 1], [2, 'G5', 2], [4, 'A5', 2], [6, 'C6', 2], [8, 'D6', 2], [10, 'C6', 1], [11, 'A5', 1], [12, 'G5', 4]],
  [[0, 'F5', 2], [2, 'G5', 1], [3, 'F5', 1], [4, 'D5', 4], [8, 'D5', 8]],
];
const PROG = ['Dm', 'C', 'Dm', 'Dm'];

return {
  id: 'nora-tide',
  title: 'Nora Tide',
  mood: ['nora', 'thai', 'driving'],
  use: 'southern coast, festival dance, fast travel',
  key: 'D minor pentatonic',
  bpm: 138,
  humanize: 0.004,
  master: { tone: 9000, drive: 1.3, duck: 0, reverb: 0.4, reverbTime: 1.6, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.06, decay: 0.25, level: 0.6 },
    tom: { from: 180, to: 110, decay: 0.15, level: 0.45, skin: 0.25 },
    hat: { freq: 6500, level: 0.08, decay: 0.03, open: 0.4 },
  },
  instruments: {
    gong: { type: 'epiano', ratio: 1.41, index: 0.7, decay: 1.5, sustain: 0.3, release: 1, level: 0.24, reverb: 0.4 },
    pi: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 2400, q: 2.5, env: [0.02, 0.2, 0.85, 0.08], level: 0.163, vibrato: { rate: 6.5, depth: 0.012, delay: 0.12 }, reverb: 0.35, gate: 0.94 },
  },
  chords: {
    Dm: ['D2', 'D3', 'A3'],
    C: ['C2', 'C3', 'G3'],
  },
  sections: [
    { name: 'thap', bars: 4, prog: PROG, parts: { gong: GONG }, drums: THAP },
    { name: 'pi', bars: 8, prog: PROG, parts: { gong: GONG, pi: { notes: PI } }, drums: THAP },
    { name: 'pi, higher', bars: 8, prog: PROG, parts: { gong: GONG, pi: { notes: PI, octave: 1 } }, drums: THAP },
  ],
};

})();

tracks["one-chord-garden"] = (() => {
// One Chord Garden — a hypnotic modal vamp with layered patterns and almost no harmonic movement, in A mixolydian.

const COMP = { comp: [[0, 3, 0.8], [6, 3, 0.6], [12, 3, 0.7]], strum: 0.012 };
const ARP = { arp: '0.1.2.3.2.1.', len: 2 };
const BASS_A = [
  [[0, 'A1', 6, 1], [8, 'A1', 4, 0.8]],
  [[0, 'G1', 6, 1], [8, 'G1', 4, 0.8]],
  [[0, 'D2', 6, 1], [8, 'D2', 4, 0.8]],
  [[0, 'A1', 6, 1], [8, 'A1', 4, 0.8]],
  [[0, 'A1', 6, 1], [8, 'A1', 4, 0.8]],
  [[0, 'G1', 6, 1], [8, 'G1', 4, 0.8]],
  [[0, 'D2', 6, 1], [8, 'D2', 4, 0.8]],
  [[0, 'A1', 6, 1], [8, 'A1', 4, 0.8]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[0, 'E5', 4], [6, 'E5', 2], [8, 'A5', 8]],
  [[0, 'G5', 4], [4, 'E5', 2], [6, 'F#5', 2], [8, 'B5', 8]],
  [[2, 'A5', 4], [8, 'F#5', 6]],
  [[0, 'A5', 2], [2, 'B5', 2], [4, 'C#6', 4], [8, 'E6', 8]],
  [[0, 'C#6', 4], [4, 'E6', 4], [8, 'F#6', 2], [10, 'E6', 2]],
  [[0, 'D6', 4], [8, 'F#6', 2], [10, 'E6', 2]],
  [[4, 'A5', 4]],
  [[0, 'A5', 4], [4, 'E5', 4], [8, 'A5', 8]],
];
const GROOVE = { kick: 'X.....x..x......', hat: 'x.x.xxx.x.x.xxx.', snare: '............x...' };
const SOFT = { hat: '..x...x...x...x.' };
const BRK = { hat: 'x.x.xxx.x.x.xxx.' };
const FULL = { kick: 'X.....x..x......', hat: 'x.x.xxx.x.x.xxx.', snare: '............x...' };

return {
  id: 'one-chord-garden',
  title: 'One Chord Garden',
  mood: ['lofi', 'modal'],
  use: 'meditation, repeat-loop level, quiet minigame',
  key: 'A mixolydian',
  bpm: 81,
  swing: 0.1,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.32, tone: 5101, drive: 1.26, duck: 0.23, reverb: 0.55, reverbTime: 2.57, drumTone: 7882, echoSteps: 3 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.26, level: 0.673 },
    snare: { freq: 2600, q: 0.6, level: 0.224, decay: 0.1, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 7000, level: 0.079, decay: 0.04 },
    clap: { freq: 1500, level: 0.281, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.94, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.152, tremolo: 0.26, tremoloRate: 4.79, reverb: 0.35, echo: 0.12, duck: true },
    arp: { type: 'epiano', ratio: 1, index: 1.32, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.155, tremolo: 0.13, tremoloRate: 4.67, reverb: 0.35, echo: 0.12, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.45 }], cutoff: 520, env: [0.012, 0.5, 0.6, 0.15], level: 0.2 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.168, vibrato: { rate: 4.69, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 1100, env: [1.4, 1, 0.85, 1.8], level: 0.1, reverb: 0.75 },
  },
  chords: {
    'A': ['A1', 'C#4', 'E4', 'A4', 'C#5'],
    'G': ['G1', 'B3', 'D4', 'G4', 'B4'],
    'D': ['D2', 'F#3', 'A3', 'D4', 'F#4'],
    'E': ['E2', 'G#3', 'B3', 'E4', 'G#4'],
  },
  sections: [
    { name: 'hum', bars: 4, prog: ['A', 'G', 'D', 'A'], parts: { pad: PAD } },
    { name: 'pulse', bars: 8, prog: ['A', 'G', 'D', 'A', 'A', 'G', 'D', 'A'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE },
    { name: 'layers', bars: 16, prog: ['A', 'G', 'D', 'A', 'A', 'G', 'D', 'A', 'A', 'G', 'D', 'A', 'A', 'G', 'D', 'A'], parts: { keys: COMP, arp: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'thin', bars: 8, prog: ['A', 'G', 'D', 'A', 'A', 'G', 'D', 'A'], parts: { keys: COMP, pad: PAD }, drums: SOFT },
  ],
};

})();

tracks["orange-peel"] = (() => {
// Orange Peel — lofi in G major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a pluck melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Gmaj7', 'Bm7', 'Cmaj9', 'D13'];
const PROG_B = ['Em9', 'Am7', 'Cmaj9', 'D13', 'Gmaj7', 'Bm7', 'Am7', 'D13'];

const THEME = [
  [[0, 'D5', 4], [4, 'G5', 4], [8, 'B5', 8]],
  [[0, 'F#5', 4], [4, 'D5', 4], [8, 'B4', 8]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'B5', 4], [4, 'A5', 4], [8, 'F#5', 8]],
];
const BRIDGE = [
  [[0, 'G5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'C6', 4], [4, 'A5', 4], [8, 'E5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'C5', 8]],
  [[0, 'A5', 4], [4, 'F#5', 4], [8, 'D5', 8]],
  [[0, 'D6', 4], [4, 'B5', 4], [8, 'G5', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'E5', 4], [4, 'A5', 4], [8, 'C6', 8]],
  [[0, 'B5', 8], [8, 'A5', 8]],
];

return {
  id: 'orange-peel',
  title: 'Orange Peel',
  mood: ['lofi', 'bright'],
  use: 'kitchen scene, morning stretch, cheerful hub',
  key: 'G major',
  bpm: 84,
  swing: 0.21,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.3, tone: 5600, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.179, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, echo: 0.12, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Gmaj7: ['G1', 'F#3', 'B3', 'D4', 'F#4'],
    Bm7: ['B1', 'A3', 'D4', 'F#4', 'A4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    D13: ['D2', 'C4', 'F#4', 'A4', 'B4'],
    Em9: ['E2', 'G3', 'B3', 'D4', 'F#4'],
    Am7: ['A1', 'G3', 'C4', 'E4', 'G4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["orbit-hall"] = (() => {
// Orbit Hall — space exploration in D Lydian: shimmering arpeggios, a huge slow pad, a soaring lead, distant pulses.

const SHIMMER = { arp: '0123432101234321', len: 1.5, octave: 1 };
const PAD = { comp: [[0, 16, 0.75]] };
const BASS = { line: [[0, 0, 16, 1]] };
const PULSE = { kick: 'x...............', hat: '........o.......' };

const LEAD = [
  [[0, 'A5', 8], [8, 'G#5', 4], [12, 'E5', 4]],
  [[0, 'F#5', 12], [12, 'A5', 4]],
  [[0, 'B5', 8], [8, 'C#6', 4], [12, 'E6', 4]],
  [[0, 'D6', 16]],
];
const PROG = ['D', 'E', 'Bm', 'D'];

return {
  id: 'orbit-hall',
  title: 'Orbit Hall',
  mood: ['space', 'wonder'],
  use: 'star map, spaceship hub, space exploration',
  key: 'D Lydian',
  bpm: 84,
  humanize: 0.004,
  master: { tone: 8000, drive: 1.1, duck: 0, reverb: 0.95, reverbTime: 5, echoSteps: 3, echoFeedback: 0.45, drumTone: 5000 },
  kit: {
    kick: { from: 60, to: 35, sweep: 0.15, decay: 0.6, level: 0.6 },
    hat: { freq: 4000, level: 0.04, decay: 0.2, open: 0.6 },
  },
  instruments: {
    shimmer: { type: 'epiano', ratio: 3, index: 0.6, decay: 0.8, sustain: 0.1, release: 1, level: 0.09, reverb: 0.8, echo: 0.4, pan: 0.3 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -14 }, { wave: 'sawtooth', detune: 14 }, { wave: 'triangle', octave: 1, gain: 0.4 }], cutoff: 1400, env: [2.5, 1, 0.85, 3], level: 0.06, reverb: 0.9 },
    bass: { type: 'synth', wave: 'sine', env: [1, 1, 0.9, 2], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }], cutoff: 2600, env: [0.3, 0.5, 0.85, 1], level: 0.19, vibrato: { rate: 4.5, depth: 0.006, delay: 0.6 }, reverb: 0.8, echo: 0.35 },
  },
  chords: {
    D: ['D2', 'D3', 'F#3', 'A3', 'E4'],
    E: ['E2', 'E3', 'G#3', 'B3', 'F#4'],
    Bm: ['B1', 'D3', 'F#3', 'B3', 'C#4'],
  },
  sections: [
    { name: 'launch', bars: 4, prog: PROG, parts: { pad: PAD, bass: BASS, shimmer: SHIMMER } },
    { name: 'drift', bars: 8, prog: PROG, parts: { pad: PAD, bass: BASS, shimmer: SHIMMER, lead: { notes: LEAD } }, drums: PULSE },
    { name: 'deep field', bars: 8, prog: PROG, parts: { pad: PAD, bass: BASS, shimmer: SHIMMER, lead: { notes: LEAD, octave: -1 } }, drums: PULSE },
  ],
};

})();

tracks["overclock"] = (() => {
// Overclock — liquid drum & bass in A minor. Two-step breakbeat, reese bass, airy pad and a bell hook.

const PAD = { comp: [[0, 16, 0.8]] };
const REESE = { line: [[0, 0, 6, 1], [6, 0, 2, 0.8], [10, 12, 2, 0.7], [12, 0, 4, 0.9]] };
const BREAK = { kick: 'X.........X.....', snare: '....X.......X...', hat: 'xoxoxoxoxoxoxoxo' };
const BREAK2 = { kick: 'X.........X..x..', snare: '....X..o....X...', hat: 'xoxoxoxoxoxoxoxO' };
const FILL = { snare: '....X.......XoXX' };
const HOOK = [
  [[0, 'E5', 6], [6, 'G5', 2], [8, 'A5', 8]],
  [[0, 'C6', 6], [6, 'A5', 2], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'F5', 6], [6, 'E5', 2], [8, 'D5', 8]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'B5', 8]],
];
const PROG = ['Am9', 'Fmaj7', 'Dm9', 'Em7'];

return {
  id: 'overclock',
  title: 'Overclock',
  mood: ['drum & bass', 'fast'],
  use: 'chase, speedrun, timer level',
  key: 'A minor',
  bpm: 172,
  humanize: 0.002,
  master: { tone: 9000, drive: 1.5, duck: 0.6, reverb: 0.5, reverbTime: 2.5, echoSteps: 3, drumTone: 11000 },
  kit: {
    kick: { from: 160, to: 48, sweep: 0.05, decay: 0.2, level: 1 },
    snare: { freq: 2400, q: 0.7, level: 0.55, decay: 0.15, body: 240, bodyLevel: 0.3, late: 0 },
    hat: { freq: 9000, level: 0.07, decay: 0.025, open: 0.12 },
  },
  instruments: {
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -11 }, { wave: 'sawtooth', detune: 11 }], cutoff: 1800, env: [0.8, 1, 0.8, 1.5], level: 0.062, reverb: 0.7, duck: true },
    reese: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -16 }, { wave: 'sawtooth', detune: 16 }, { wave: 'sine', gain: 0.8 }], cutoff: 320, q: 1.2, env: [0.01, 0.3, 0.85, 0.08], level: 0.11 },
    bell: { type: 'epiano', ratio: 3, index: 0.9, decay: 0.5, sustain: 0.2, release: 0.5, level: 0.26, reverb: 0.5, echo: 0.35, duck: true },
  },
  chords: {
    Am9: ['A1', 'G3', 'B3', 'C4', 'E4'],
    Fmaj7: ['F1', 'E3', 'A3', 'C4'],
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    Em7: ['E2', 'G3', 'B3', 'D4'],
  },
  sections: [
    { name: 'boot', bars: 8, prog: PROG, parts: { pad: PAD }, drums: { hat: BREAK.hat }, fill: { snare: '........XoXoXXXX' } },
    { name: 'drop', bars: 16, prog: PROG, parts: { pad: PAD, reese: REESE, bell: { notes: HOOK } }, drums: [BREAK, BREAK2].reduce((a, b) => ({ kick: [a.kick, b.kick], snare: [a.snare, b.snare], hat: [a.hat, b.hat] })), fill: FILL },
    { name: 'cool down', bars: 8, prog: PROG, parts: { pad: PAD, bell: { notes: HOOK } }, fill: { snare: '........XoXoXXXX' }, drums: { hat: 'x...x...x...x...' } },
    { name: 'drop, again', bars: 16, prog: PROG, parts: { pad: PAD, reese: REESE, bell: { notes: HOOK } }, drums: [BREAK, BREAK2].reduce((a, b) => ({ kick: [a.kick, b.kick], snare: [a.snare, b.snare], hat: [a.hat, b.hat] })), fill: FILL },
  ],
};

})();

tracks["paper-boats"] = (() => {
// Paper Boats — lofi in E minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a flute melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Em9', 'Cmaj9', 'Am9', 'B7b9'];
const PROG_B = ['Gmaj7', 'D9', 'Cmaj9', 'B7b9', 'Em9', 'Am9', 'Gmaj7', 'B7b9'];

const THEME = [
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'G5', 4], [12, 'G5', 4]],
  [[0, 'G5', 4], [4, 'A5', 4], [8, 'Gb5', 4], [12, 'G5', 4]],
  [[0, 'G5', 6], [6, 'Gb5', 2], [8, 'E5', 8]],
  [[0, 'Gb5', 4], [4, 'D5', 4], [8, 'B4', 8]],
];
const BRIDGE = [
  [[0, 'Gb5', 2], [2, 'A5', 2], [4, 'G5', 4], [8, 'E5', 4], [12, 'Gb5', 4]],
  [[0, 'Gb5', 6], [6, 'A5', 2], [8, 'A5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'C5', 4], [12, 'C5', 4]],
  [[0, 'B4', 4], [4, 'C5', 4], [8, 'B4', 8]],
  [[0, 'B4', 2], [2, 'G4', 2], [4, 'B4', 4], [8, 'G4', 4], [12, 'G4', 4]],
  [[0, 'G4', 4], [4, 'G4', 4], [8, 'G4', 8]],
  [[0, 'G4', 6], [6, 'G4', 2], [8, 'G4', 8]],
  [[0, 'A4', 4], [4, 'G4', 2], [6, 'A4', 2], [8, 'A4', 8]],
];

return {
  id: 'paper-boats',
  title: 'Paper Boats',
  mood: ['lofi', 'drifting'],
  use: 'rain puddles, quiet river, childhood scene',
  key: 'E minor',
  bpm: 73,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.6, tone: 4500, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.167, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, echo: 0.12, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Em9: ['E2', 'G3', 'B3', 'D4', 'Gb4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    Am9: ['A1', 'C4', 'E4', 'G4', 'B4'],
    B7b9: ['B1', 'Eb3', 'Gb3', 'A3', 'C4'],
    Gmaj7: ['G1', 'B3', 'D4', 'Gb4'],
    D9: ['D2', 'Gb3', 'A3', 'C4', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["paper-lanterns"] = (() => {
// Paper Lanterns — slow and warm in G major. Pad, plucked arpeggio, bell melody.

const PAD = { comp: [[0, 15, 0.8]] };
const PLUCK = { arp: ['0.1.2.3.2.1.2.1.', '0.1.2.3.2.1.0.1.'], len: 2 };
const BASS = { line: [[0, 0, 10, 1], [10, 7, 5, 0.6]] };
const SHAKER = { hat: '..o...o...o...o.' };

const PROG_A = ['Gadd9', 'Em7', 'Cmaj7', 'D'];
const PROG_B = ['Cmaj7', 'G/B', 'Am7', 'D'];

const THEME = [
  [[0, 'B5', 4], [4, 'D6', 4], [8, 'A5', 8]],
  [[0, 'G5', 6], [8, 'E5', 4], [12, 'G5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'B5', 8]],
  [[0, 'A5', 6], [8, 'F#5', 8]],
  [[0, 'D6', 4], [4, 'B5', 4], [8, 'G5', 4], [12, 'A5', 4]],
  [[0, 'B5', 8], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'C6', 4], [12, 'B5', 4]],
  [[0, 'A5', 12]],
];
const DRIFT = [
  [[0, 'E6', 6], [6, 'D6', 2], [8, 'B5', 8]],
  [[0, 'D6', 4], [4, 'B5', 4], [8, 'G5', 8]],
  [[0, 'C6', 4], [4, 'A5', 4], [8, 'E5', 4], [12, 'G5', 4]],
  [[0, 'A5', 4], [4, 'D6', 4], [8, 'F#5', 8]],
];

return {
  id: 'paper-lanterns',
  title: 'Paper Lanterns',
  mood: ['calm', 'warm'],
  use: 'village, shop, save room',
  key: 'G major',
  bpm: 66,
  humanize: 0.006,
  master: { tone: 6000, drive: 1.2, wobble: true, duck: 0, reverb: 0.8, reverbTime: 3.5, echoFeedback: 0.3 },
  kit: { hat: { freq: 3000, level: 0.2, decay: 0.08 } },
  instruments: {
    pad: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }], cutoff: 800,
      env: [1.2, 1, 0.9, 2], level: 0.06, reverb: 0.6,
    },
    pluck: {
      type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', octave: 1, gain: 0.25 }], cutoff: 1200, filterEnv: 2600, filterDecay: 0.12,
      env: [0.004, 0.5, 0.15, 0.5], level: 0.22, reverb: 0.5, echo: 0.3,
    },
    bell: { type: 'epiano', ratio: 3.5, index: 0.7, decay: 0.35, sustain: 0.12, release: 0.6, level: 0.47, reverb: 0.6, echo: 0.25 },
    bass: { type: 'synth', wave: 'sine', env: [0.03, 0.5, 0.8, 0.4], level: 0.17 },
  },
  chords: {
    Gadd9: ['G2', 'B3', 'D4', 'A4'],
    Em7: ['E2', 'B3', 'D4', 'G4'],
    Cmaj7: ['C3', 'B3', 'E4', 'G4'],
    D: ['D3', 'A3', 'D4', 'F#4'],
    'G/B': ['B2', 'B3', 'D4', 'G4'],
    Am7: ['A2', 'C4', 'E4', 'G4'],
  },
  sections: [
    { name: 'dusk', bars: 4, prog: PROG_A, parts: { pad: PAD, pluck: PLUCK } },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { pad: PAD, pluck: PLUCK, bass: BASS, bell: { notes: THEME } } },
    { name: 'drift', bars: 8, prog: PROG_B, parts: { pad: PAD, pluck: PLUCK, bass: BASS, bell: { notes: DRIFT } }, drums: SHAKER },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { pad: PAD, pluck: PLUCK, bass: BASS, bell: { notes: THEME } }, drums: SHAKER },
    { name: 'embers', bars: 4, prog: PROG_A, parts: { pad: PAD, bass: BASS, bell: { notes: [[[0, 'B5', 8]], [[0, 'G5', 8]], [[0, 'E5', 8]], [[0, 'D5', 12]]] } } },
  ],
};

})();

tracks["paper-planes"] = (() => {
// Paper Planes — lofi in G major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a guitar melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Gmaj7', 'Em9', 'Cmaj9', 'D9'];
const PROG_B = ['Am9', 'D9', 'Gmaj7', 'Em9', 'Am9', 'D9', 'Cmaj9', 'D9'];

const THEME = [
  [[0, 'B4', 2], [2, 'D5', 2], [4, 'G5', 4], [10, 'F#5', 2], [12, 'D5', 4]],
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'B4', 2], [8, 'G4', 8]],
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'B5', 4], [8, 'A5', 4], [12, 'G5', 4]],
  [[0, 'F#5', 4], [4, 'E5', 4], [8, 'D5', 8]],
];
const BRIDGE = [
  [[0, 'C5', 4], [4, 'E5', 4], [8, 'A5', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'C6', 4], [12, 'A5', 4]],
  [[0, 'B5', 4], [4, 'A5', 2], [6, 'G5', 2], [8, 'D5', 8]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'B4', 8]],
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'C6', 4], [8, 'B5', 8]],
  [[0, 'A5', 4], [4, 'F#5', 4], [8, 'D5', 4], [12, 'E5', 4]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'C5', 8]],
  [[0, 'D5', 4], [4, 'F#5', 4], [8, 'A5', 8]],
];

return {
  id: 'paper-planes',
  title: 'Paper Planes',
  mood: ['lofi', 'sunny'],
  use: 'daydreaming, study break, loading screen',
  key: 'G major',
  bpm: 80,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.35, tone: 5200, drive: 1.4, duck: 0.4, reverb: 0.5, reverbTime: 2, echoSteps: 3, drumTone: 6500 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.31, vibrato: { rate: 4.8, depth: 0.003, delay: 0.4 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Gmaj7: ['G1', 'B3', 'D4', 'F#4', 'A4'],
    Em9: ['E2', 'G3', 'B3', 'D4', 'F#4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    D9: ['D2', 'F#3', 'A3', 'C4', 'E4'],
    Am9: ['A1', 'G3', 'C4', 'E4', 'B4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["phin-and-ranat"] = (() => {
// Phin and Ranat — a walking tune for phin, ranat and khlui with a light ching groove, in A minor pentatonic. The notes are original.

const TUNE = [
  [[0,  'A4',  2],  [2,  'C5',  2],  [4,  'E5',  2],  [6,  'D5',  2],  [8,  'C5',  4],  [12,  'A4',  4]],
  [[0,  'C5',  2],  [2,  'E5',  2],  [4,  'G5',  2],  [6,  'E5',  2],  [8,  'C5',  4],  [12,  'D5',  4]],
  [[0,  'D5',  2],  [2,  'E5',  2],  [4,  'A5',  2],  [6,  'G5',  2],  [8,  'E5',  4],  [12,  'D5',  4]],
  [[0,  'E5',  2],  [2,  'D5',  2],  [4,  'C5',  2],  [6,  'A4',  2],  [8,  'A4',  8]],
];

const LONG = [
  [[0,  'E5',  8],  [8,  'A5',  8]],
  [[0,  'G5',  8],  [8,  'E5',  8]],
  [[0,  'A5',  8],  [8,  'D5',  8]],
  [[0,  'C5',  16]],
];

const DRONE = { comp: [[0, 16, 0.8]] };

const PERC = { hat: '..O...x...O...x.', tom: 'l...m...l.l.m...', kick: 'x.......x.......' };

const PROG = ['Am', 'C', 'D', 'Am'];

return {
  id: 'phin-and-ranat',
  title: 'Phin and Ranat',
  mood: ['phin', 'travel'],
  use: 'road trip, village quest, market day',
  key: 'A minor pentatonic',
  bpm: 96,
  humanize: 0.006,
  master: { tone: 9000, drive: 1.1, duck: 0, reverb: 0.55, reverbTime: 2.2, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 55, sweep: 0.06, decay: 0.25, level: 0.5 },
    hat: { freq: 6500, level: 0.09, decay: 0.03, open: 0.5 },
    tom: { from: 130, to: 95, decay: 0.25, level: 0.45, skin: 0.2 },
  },
  instruments: {
    phin: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', detune: 7 }, { wave: 'square', octave: 1, gain: 0.15 }], cutoff: 2200, filterEnv: 4500, filterDecay: 0.04, q: 2.5, env: [0.001, 0.3, 0.15, 0.2], level: 0.4, echo: 0.15, reverb: 0.3 },
    ranat: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: -1, gain: 0.6 }, { wave: 'sine', octave: 2, gain: 0.15 }], cutoff: 3000, filterEnv: 2000, filterDecay: 0.03, env: [0.001, 0.18, 0.05, 0.12], level: 0.3, reverb: 0.35, roll: 0.075, rollVel: 0.65 },
    khlui: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: 1, gain: 0.12 }], cutoff: 3500, env: [0.06, 0.2, 0.85, 0.2], level: 0.2, vibrato: { rate: 5.2, depth: 0.006, delay: 0.35 }, breath: { level: 0.06, freq: 3, q: 3 }, reverb: 0.5, echo: 0.2, gate: 0.95 },
    drone: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: -1, gain: 0.6 }], cutoff: 700, env: [1.2, 1, 0.9, 1.5], level: 0.07, reverb: 0.5 },
  },
  chords: {
    Am: ['A1',  'E3',  'A3',  'C4',  'E4'],
    C: ['C2',  'G3',  'C4',  'E4'],
    D: ['D2',  'A3',  'D4',  'E4'],
  },
  sections: [
    { name: 'walking', bars: 4, prog: PROG, parts: { phin: { notes: TUNE }, drone: DRONE } },
    { name: 'road', bars: 8, prog: PROG, parts: { phin: { notes: TUNE }, drone: DRONE }, drums: PERC },
    { name: 'market', bars: 8, prog: PROG, parts: { phin: { notes: TUNE }, ranat: { notes: TUNE, octave: 1 }, drone: DRONE }, drums: PERC },
    { name: 'sunset', bars: 8, prog: PROG, parts: { phin: { notes: TUNE }, ranat: { notes: TUNE, octave: 1 }, khlui: { notes: LONG }, drone: DRONE }, drums: PERC },
    { name: 'home', bars: 4, prog: PROG, parts: { phin: { notes: TUNE }, khlui: { notes: LONG }, drone: DRONE } },
  ],
};

})();

tracks["phin-moonlight"] = (() => {
// Phin Under the Moon — an original tune in the style of Isan phin (lute) music: a bright plucked lead with
// quick ornaments over open-string drones, on the A minor pentatonic (A C D E G), with ching, chap and klong.

// open strings ring on the off-beats under the tune
const DRONE = { arp: '..0...1...0...1.', len: 3 };
const BASS = { line: [[0, 0, 4, 1], [8, 7, 4, 0.7]] };
// ching (open, ringing) on the beat, chap (closed) between; klong drum underneath
const PERC = { hat: 'O...x...O...x...', tom: 'l.....l.l.....m.', kick: 'x.......x.......' };
const PERC_FAST = { hat: 'O.x.O.x.O.x.O.x.', tom: 'l..l..l.l..m.m..', kick: 'X...x...X...x...' };

const TUNE = [
  [[0, 'E5', 1], [1, 'G5', 1], [2, 'A5', 2], [4, 'G5', 1], [5, 'E5', 1], [6, 'D5', 2], [8, 'E5', 2], [10, 'C5', 2], [12, 'A4', 4]],
  [[0, 'C5', 1], [1, 'D5', 1], [2, 'E5', 2], [4, 'G5', 2], [6, 'E5', 2], [8, 'D5', 1], [9, 'C5', 1], [10, 'A4', 2], [12, 'C5', 2], [14, 'D5', 2]],
  [[0, 'E5', 2], [2, 'E5', 1], [3, 'G5', 1], [4, 'A5', 2], [6, 'C6', 2], [8, 'A5', 2], [10, 'G5', 2], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'G5', 2], [4, 'D5', 1], [5, 'C5', 1], [6, 'A4', 2], [8, 'G4', 2], [10, 'A4', 2], [12, 'C5', 2], [14, 'D5', 2]],
  [[0, 'E5', 1], [1, 'D5', 1], [2, 'C5', 1], [3, 'D5', 1], [4, 'E5', 2], [6, 'G5', 2], [8, 'A5', 4], [12, 'G5', 2], [14, 'E5', 2]],
  [[0, 'A5', 2], [2, 'G5', 1], [3, 'A5', 1], [4, 'C6', 2], [6, 'A5', 2], [8, 'G5', 2], [10, 'E5', 2], [12, 'D5', 2], [14, 'C5', 2]],
  [[0, 'D5', 2], [2, 'A4', 2], [4, 'D5', 2], [6, 'E5', 2], [8, 'G5', 2], [10, 'E5', 2], [12, 'D5', 2], [14, 'C5', 2]],
  [[0, 'A4', 4], [4, 'C5', 1], [5, 'D5', 1], [6, 'E5', 2], [8, 'A4', 8]],
];
const PROG = ['A', 'A', 'A', 'G', 'A', 'A', 'D', 'A'];

return {
  id: 'phin-moonlight',
  title: 'Phin Under the Moon',
  mood: ['phin', 'isan', 'lively'],
  use: 'village festival, Thai setting, night market',
  key: 'A minor pentatonic',
  bpm: 124,
  humanize: 0.005,
  master: { tone: 9000, drive: 1.2, duck: 0, reverb: 0.4, reverbTime: 1.8, echoSteps: 3, echoFeedback: 0.25, drumTone: 10000 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.3, level: 0.6 },
    hat: { freq: 6500, level: 0.07, decay: 0.03, open: 0.35 },
    tom: { from: 140, to: 85, decay: 0.3, level: 0.5, skin: 0.15 },
  },
  instruments: {
    // phin: bright metallic pluck, a little detune between its doubled strings
    phin: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', detune: 7 }, { wave: 'square', octave: 1, gain: 0.15 }], cutoff: 2200, filterEnv: 4500, filterDecay: 0.04, q: 2.5, env: [0.001, 0.3, 0.15, 0.2], level: 0.27, echo: 0.15, reverb: 0.3 },
    drone: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', detune: 5 }], cutoff: 1600, filterEnv: 2500, filterDecay: 0.05, q: 2, env: [0.001, 0.5, 0.2, 0.4], level: 0.15, reverb: 0.3, pan: -0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.3, 0.6, 0.12], level: 0.23 },
  },
  chords: {
    A: ['A1', 'A3', 'E4'],
    G: ['G1', 'G3', 'D4'],
    D: ['D2', 'D3', 'A3'],
  },
  sections: [
    { name: 'tuning up', bars: 4, prog: ['A', 'A', 'A', 'A'], parts: { phin: { notes: TUNE.slice(4, 8) }, drone: DRONE } },
    { name: 'tune', bars: 8, prog: PROG, parts: { phin: { notes: TUNE }, drone: DRONE, bass: BASS }, drums: PERC },
    { name: 'tune, faster feet', bars: 8, prog: PROG, parts: { phin: { notes: TUNE }, drone: DRONE, bass: BASS }, drums: PERC_FAST },
    { name: 'high strings', bars: 8, prog: PROG, parts: { phin: { notes: TUNE, octave: 1 }, drone: DRONE, bass: BASS }, drums: PERC_FAST },
    { name: 'last round', bars: 4, prog: ['A', 'G', 'D', 'A'], parts: { phin: { notes: TUNE.slice(4, 8) }, drone: DRONE, bass: BASS }, drums: PERC },
  ],
};

})();

tracks["phone-booth"] = (() => {
// Phone Booth — two voices talk across the beat: a flute asks, a vibraphone answers a bar later. Bb major, a loose bossa-ish hip-hop beat and a quiet Rhodes underneath.

const KEYS = { comp: [[0, 4, 0.8], [6, 2, 0.5], [8, 4, 0.7], [14, 2, 0.5]], strum: 0.012 };
const BASS = [
  [[0, 'Bb1', 6], [8, 'F2', 6]],
  [[0, 'G1', 6], [8, 'D2', 6]],
  [[0, 'C2', 6], [8, 'G2', 6]],
  [[0, 'F1', 6], [8, 'C2', 4], [12, 'Eb2', 3]],
];
const ASK = [
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'Bb5', 6]], [],
  [[0, 'C5', 2], [2, 'Eb5', 2], [4, 'G5', 6]], [],
  [[0, 'F5', 2], [2, 'D5', 2], [4, 'Bb4', 6]], [],
  [[0, 'Eb5', 2], [2, 'C5', 2], [4, 'G4', 6]], [],
];
const ANSWER = [
  [],
  [[2, 'A5', 2], [4, 'G5', 2], [6, 'F5', 4], [12, 'D5', 4]],
  [],
  [[2, 'G5', 2], [4, 'A5', 2], [6, 'C6', 4], [12, 'A5', 4]],
  [],
  [[0, 'D6', 2], [2, 'C6', 2], [4, 'A5', 6]],
  [],
  [[2, 'C6', 2], [4, 'A5', 2], [6, 'G5', 4], [12, 'Eb5', 4]],
];
const BEAT = { kick: 'X..x....X.......', snare: '....x...x..x....', hat: 'x.x.x.x.x.x.x.xx' };
const FILL = { snare: '....x...x.x.xxxx' };

return {
  id: 'phone-booth',
  title: 'Phone Booth',
  mood: ['lofi', 'call-and-response'],
  use: 'dialogue scene, two characters, hotline mini-game, chatty cafe',
  key: 'Bb major',
  bpm: 90,
  swing: 0.2,
  humanize: 0.012,
  master: { crackle: 0.3, tone: 6200, drive: 1.2, duck: 0.2, reverb: 0.4, reverbTime: 1.8, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.27, level: 0.617 },
    snare: { freq: 2600, q: 0.6, level: 0.264, decay: 0.12, body: 210, bodyLevel: 0.12, late: 0.008 },
    hat: { freq: 7000, level: 0.07, decay: 0.04 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.9, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.14, tremolo: 0.2, tremoloRate: 4, reverb: 0.35, echo: 0.12, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.155 },
    flute: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.289, vibrato: { rate: 5, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
    vibes: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.276, tremolo: 0.5, tremoloRate: 5, reverb: 0.5, echo: 0.25, duck: true },
  },
  chords: {
    Bbmaj9: ['Bb1', 'A3', 'C4', 'D4', 'F4'],
    Gm9: ['G1', 'F3', 'A3', 'Bb3', 'D4'],
    Cm9: ['C2', 'Bb3', 'D4', 'Eb4', 'G4'],
    F9: ['F1', 'Eb3', 'A3', 'C4', 'G4'],
  },
  sections: [
    { name: 'dial tone', bars: 4, prog: ['Bbmaj9', 'Gm9', 'Cm9', 'F9'], parts: { keys: KEYS } },
    { name: 'ringing', bars: 8, prog: ['Bbmaj9', 'Gm9', 'Cm9', 'F9'], parts: { keys: KEYS, bass: { notes: BASS }, flute: { notes: ASK } }, drums: BEAT, fill: FILL },
    { name: 'pick up', bars: 8, prog: ['Bbmaj9', 'Gm9', 'Cm9', 'F9'], parts: { keys: KEYS, bass: { notes: BASS }, flute: { notes: ASK }, vibes: { notes: ANSWER } }, drums: BEAT, fill: FILL },
    { name: 'static', bars: 4, prog: ['Bbmaj9', 'Gm9', 'Cm9', 'F9'], parts: { keys: KEYS, vibes: { notes: ANSWER } }, drums: { hat: BEAT.hat } },
    { name: 'hang up', bars: 8, prog: ['Bbmaj9', 'Gm9', 'Cm9', 'F9'], parts: { keys: KEYS, bass: { notes: BASS }, flute: { notes: ASK, octave: 1 }, vibes: { notes: ANSWER } }, drums: BEAT, fill: FILL },
  ],
};

})();

tracks["pillow-talk"] = (() => {
// Pillow Talk — lofi in F# minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a flute melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['F#m9', 'Dmaj9', 'Bm9', 'C#7b9'];
const PROG_B = ['Amaj7', 'E9', 'Dmaj9', 'C#7b9', 'F#m9', 'Bm9', 'Amaj7', 'C#7b9'];

const THEME = [
  [[0, 'E5', 2], [2, 'C#5', 2], [4, 'B4', 4], [8, 'G#4', 4], [12, 'A4', 4]],
  [[0, 'A4', 2], [2, 'G#4', 2], [4, 'A4', 4], [8, 'G#4', 4], [12, 'A4', 4]],
  [[0, 'A4', 2], [2, 'G#4', 2], [4, 'G#4', 4], [8, 'G#4', 4], [12, 'A4', 4]],
  [[0, 'G#4', 4], [4, 'G#4', 2], [6, 'A4', 2], [8, 'B4', 8]],
];
const BRIDGE = [
  [[0, 'A5', 2], [2, 'G#5', 2], [4, 'F#5', 4], [8, 'G#5', 4], [12, 'G#5', 4]],
  [[0, 'G#5', 4], [4, 'E5', 2], [6, 'F#5', 2], [8, 'G#5', 8]],
  [[0, 'A5', 6], [6, 'F#5', 2], [8, 'F#5', 8]],
  [[0, 'G#5', 6], [6, 'A5', 2], [8, 'B5', 8]],
  [[0, 'A5', 6], [6, 'B5', 2], [8, 'A5', 8]],
  [[0, 'A5', 2], [2, 'G#5', 2], [4, 'F#5', 4], [8, 'E5', 4], [12, 'D5', 4]],
  [[0, 'C#5', 4], [4, 'B4', 4], [8, 'G#4', 8]],
  [[0, 'G#4', 6], [6, 'A4', 2], [8, 'G#4', 8]],
];

return {
  id: 'pillow-talk',
  title: 'Pillow Talk',
  mood: ['lofi', 'tender'],
  use: 'late chat, bedtime story, soft credits',
  key: 'F# minor',
  bpm: 67,
  swing: 0.17,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.4, tone: 4800, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.167, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, echo: 0.12, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    'F#m9': ['F#2', 'A3', 'C#4', 'E4', 'G#4'],
    Dmaj9: ['D2', 'F#3', 'A3', 'C#4', 'E4'],
    Bm9: ['B1', 'D3', 'F#3', 'A3', 'C#4'],
    'C#7b9': ['C#2', 'F3', 'G#3', 'B3', 'D4'],
    Amaj7: ['A1', 'C#4', 'E4', 'G#4'],
    E9: ['E2', 'G#3', 'B3', 'D4', 'F#4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["pink-neon-taxi"] = (() => {
// Pink Neon Taxi — city-pop lofi with a bouncing bass, lush chords and a bright synth tune, in Eb major.

const COMP = { comp: [[0, 3, 0.8], [3, 1, 0.5], [6, 2, 0.7], [10, 3, 0.7], [14, 1, 0.5]], strum: 0.012 };
const BASS_A = [
  [[0, 'F2', 2, 1], [3, 'F3', 1, 0.7], [6, 'F2', 2, 0.8], [8, 'C3', 2, 0.8], [11, 'F2', 1, 0.6], [12, 'Eb3', 2, 0.7]],
  [[0, 'Bb1', 2, 1], [3, 'Bb2', 1, 0.7], [6, 'Bb1', 2, 0.8], [8, 'F2', 2, 0.8], [11, 'Bb1', 1, 0.6], [12, 'Ab2', 2, 0.7]],
  [[0, 'Eb2', 2, 1], [3, 'Eb3', 1, 0.7], [6, 'Eb2', 2, 0.8], [8, 'Bb2', 2, 0.8], [11, 'Eb2', 1, 0.6], [12, 'D3', 2, 0.7]],
  [[0, 'C2', 2, 1], [3, 'C3', 1, 0.7], [6, 'C2', 2, 0.8], [8, 'G2', 2, 0.8], [11, 'C2', 1, 0.6], [12, 'Bb2', 2, 0.7]],
  [[0, 'F2', 2, 1], [3, 'F3', 1, 0.7], [6, 'F2', 2, 0.8], [8, 'C3', 2, 0.8], [11, 'F2', 1, 0.6], [12, 'Eb3', 2, 0.7]],
  [[0, 'Bb1', 2, 1], [3, 'Bb2', 1, 0.7], [6, 'Bb1', 2, 0.8], [8, 'F2', 2, 0.8], [11, 'Bb1', 1, 0.6], [12, 'Ab2', 2, 0.7]],
  [[0, 'Eb2', 2, 1], [3, 'Eb3', 1, 0.7], [6, 'Eb2', 2, 0.8], [8, 'Bb2', 2, 0.8], [11, 'Eb2', 1, 0.6], [12, 'D3', 2, 0.7]],
  [[0, 'C2', 2, 1], [3, 'C3', 1, 0.7], [6, 'C2', 2, 0.8], [8, 'G2', 2, 0.8], [11, 'C2', 1, 0.6], [12, 'Bb2', 2, 0.7]],
];
const BASS_B = [
  [[0, 'Ab1', 2, 1], [3, 'Ab2', 1, 0.7], [6, 'Ab1', 2, 0.8], [8, 'Eb2', 2, 0.8], [11, 'Ab1', 1, 0.6], [12, 'G2', 2, 0.7]],
  [[0, 'G1', 2, 1], [3, 'G2', 1, 0.7], [6, 'G1', 2, 0.8], [8, 'D2', 2, 0.8], [11, 'G1', 1, 0.6], [12, 'F2', 2, 0.7]],
  [[0, 'F2', 2, 1], [3, 'F3', 1, 0.7], [6, 'F2', 2, 0.8], [8, 'C3', 2, 0.8], [11, 'F2', 1, 0.6], [12, 'Eb3', 2, 0.7]],
  [[0, 'Bb1', 2, 1], [3, 'Bb2', 1, 0.7], [6, 'Bb1', 2, 0.8], [8, 'F2', 2, 0.8], [11, 'Bb1', 1, 0.6], [12, 'Ab2', 2, 0.7]],
  [[0, 'Ab1', 2, 1], [3, 'Ab2', 1, 0.7], [6, 'Ab1', 2, 0.8], [8, 'Eb2', 2, 0.8], [11, 'Ab1', 1, 0.6], [12, 'G2', 2, 0.7]],
  [[0, 'G1', 2, 1], [3, 'G2', 1, 0.7], [6, 'G1', 2, 0.8], [8, 'D2', 2, 0.8], [11, 'G1', 1, 0.6], [12, 'F2', 2, 0.7]],
  [[0, 'F2', 2, 1], [3, 'F3', 1, 0.7], [6, 'F2', 2, 0.8], [8, 'C3', 2, 0.8], [11, 'F2', 1, 0.6], [12, 'Eb3', 2, 0.7]],
  [[0, 'Bb1', 2, 1], [3, 'Bb2', 1, 0.7], [6, 'Bb1', 2, 0.8], [8, 'F2', 2, 0.8], [11, 'Bb1', 1, 0.6], [12, 'Ab2', 2, 0.7]],
];
const LEAD_A = [
  [[0, 'F5', 4], [4, 'G5', 2], [6, 'F5', 2], [10, 'F5', 2], [12, 'Ab5', 4]],
  [[0, 'F5', 4], [4, 'F5', 2], [6, 'Eb5', 2], [8, 'F5', 2], [10, 'Eb5', 2], [12, 'F5', 4]],
  [[0, 'G5', 3], [3, 'Ab5', 3], [6, 'G5', 3], [12, 'D5', 4]],
  [[0, 'C5', 6], [6, 'Bb4', 2], [8, 'Eb5', 8]],
  [[0, 'F5', 2], [2, 'D5', 2], [4, 'Eb5', 4], [8, 'C5', 2], [10, 'D5', 2], [12, 'Eb5', 4]],
  [[0, 'F5', 2], [2, 'D5', 2], [4, 'F5', 4], [8, 'C5', 2], [10, 'D5', 2]],
  [[0, 'Eb5', 6], [6, 'F5', 2], [8, 'G5', 4], [12, 'Bb5', 4]],
  [[0, 'C6', 6], [6, 'Bb5', 2], [8, 'Bb5', 8]],
];
const LEAD_B = [
  [[0, 'C6', 2], [3, 'D6', 2], [6, 'D6', 4], [10, 'Bb5', 2], [14, 'G5', 2]],
  [[0, 'D6', 2], [3, 'D6', 2], [6, 'D6', 4], [14, 'Ab5', 2]],
  [[0, 'Eb5', 2], [2, 'F5', 2], [4, 'D5', 2], [6, 'Eb5', 2], [8, 'Ab5', 4], [12, 'F5', 4]],
  [[0, 'Bb5', 6], [6, 'C6', 2], [8, 'Bb5', 8]],
  [[0, 'Ab5', 4], [4, 'G5', 2], [6, 'Eb5', 2], [8, 'F5', 2], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'Bb5', 4], [4, 'C6', 2], [6, 'F5', 2], [8, 'G5', 2], [12, 'D5', 4]],
  [[2, 'C5', 2], [4, 'D5', 3], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'Bb4', 2], [2, 'Ab4', 2], [4, 'Bb4', 4], [8, 'Bb4', 8]],
];
const GROOVE = { kick: 'X.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' };
const FILL = { snare: '....x.....x.xxxx' };
const SOFT = { hat: 'x.x.x.x.x.x.x.xx' };
const BRK = { hat: 'x.x.x.x.x.x.x.xx' };
const FULL = { kick: 'X.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' };

return {
  id: 'pink-neon-taxi',
  title: 'Pink Neon Taxi',
  mood: ['lofi', 'city-pop'],
  use: 'night cab, retro city, 80s shop',
  key: 'Eb major',
  bpm: 103,
  swing: 0.12,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.24, tone: 6887, drive: 1.23, duck: 0.31, reverb: 0.43, reverbTime: 1.73, drumTone: 7162, echoSteps: 3 },
  kit: {
    kick: { from: 105, to: 48, sweep: 0.07, decay: 0.28, level: 0.621 },
    snare: { freq: 2400, q: 0.6, level: 0.272, decay: 0.14, body: 200, bodyLevel: 0.14, late: 0.008 },
    hat: { freq: 7500, level: 0.062, decay: 0.035 },
    clap: { freq: 1500, level: 0.194, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.22, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.122, tremolo: 0.12, tremoloRate: 4.81, reverb: 0.35, echo: 0.12, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'sine' }], cutoff: 600, filterEnv: 500, filterDecay: 0.08, env: [0.005, 0.2, 0.55, 0.06], level: 0.164, dist: 1.2 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.3 }], cutoff: 1800, env: [0.04, 0.15, 0.8, 0.12], level: 0.2, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, breath: { level: 0.04, freq: 3, q: 2 }, reverb: 0.4, echo: 0.35, gate: 0.9 },
  },
  chords: {
    'Fm9': ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    'Bb9': ['Bb1', 'D4', 'F4', 'Ab4', 'C5'],
    'Ebmaj9': ['Eb2', 'G3', 'Bb3', 'D4', 'F4'],
    'Cm7': ['C2', 'Eb3', 'G3', 'Bb3'],
    'Abmaj9': ['Ab1', 'C4', 'Eb4', 'G4', 'Bb4'],
    'Gm7': ['G1', 'Bb3', 'D4', 'F4'],
    'Bb7sus': ['Bb1', 'Eb3', 'F3', 'Ab3', 'C4'],
  },
  sections: [
    { name: 'radio on', bars: 4, prog: ['Fm9', 'Bb9', 'Ebmaj9', 'Cm7'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'verse', bars: 8, prog: ['Fm9', 'Bb9', 'Ebmaj9', 'Cm7', 'Fm9', 'Bb9', 'Ebmaj9', 'Cm7'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'chorus', bars: 8, prog: ['Abmaj9', 'Gm7', 'Fm9', 'Bb7sus', 'Abmaj9', 'Gm7', 'Fm9', 'Bb7sus'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: GROOVE, fill: FILL },
    { name: 'verse, again', bars: 8, prog: ['Fm9', 'Bb9', 'Ebmaj9', 'Cm7', 'Fm9', 'Bb9', 'Ebmaj9', 'Cm7'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'fade', bars: 4, prog: ['Fm9', 'Bb9', 'Ebmaj9', 'Cm7'], parts: { keys: COMP } },
  ],
};

})();

tracks["pixel-parade"] = (() => {
// Pixel Parade — chiptune. Pulse lead, pulse arpeggio, triangle bass, noise drums.

const BASS = { line: '0.c.0.c.0.c.0.c.', len: 1.7 };
const ARP = { arp: '0120012001200120', len: 0.9, octave: 1 };
const DRUMS = { kick: 'X.......X.x.....', snare: '....X.......X...', hat: 'x.o.x.o.x.o.x.o.' };
const FILL = { snare: '....X.......XxXX', kick: 'X.......X.x.....' };

const PROG_A = ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'];
const PROG_B = ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'];

const THEME = [
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'C6', 3], [8, 'G5', 2], [10, 'E5', 2], [12, 'G5', 4]],
  [[0, 'D5', 2], [2, 'G5', 2], [4, 'B5', 3], [8, 'G5', 2], [10, 'D5', 2], [12, 'G5', 4]],
  [[0, 'C5', 2], [2, 'E5', 2], [4, 'A5', 3], [8, 'G5', 2], [10, 'E5', 2], [12, 'C5', 2], [14, 'E5', 2]],
  [[0, 'A5', 3], [4, 'G5', 2], [6, 'F5', 2], [8, 'E5', 2], [10, 'D5', 2], [12, 'C5', 2], [14, 'D5', 2]],
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'C6', 3], [8, 'D6', 2], [10, 'C6', 2], [12, 'G5', 4]],
  [[0, 'B5', 3], [4, 'A5', 2], [6, 'G5', 2], [8, 'D5', 4], [12, 'G5', 2], [14, 'B5', 2]],
  [[0, 'C6', 3], [4, 'A5', 2], [6, 'F5', 2], [8, 'A5', 4], [12, 'C6', 2], [14, 'A5', 2]],
  [[0, 'B5', 2], [2, 'G5', 2], [4, 'B5', 2], [6, 'D6', 2], [8, 'G5', 4], [12, 'D5', 2], [14, 'G5', 2]],
];
const CHORUS = [
  [[0, 'A5', 6], [6, 'C6', 2], [8, 'A5', 4], [12, 'F5', 4]],
  [[0, 'B5', 6], [6, 'D6', 2], [8, 'B5', 4], [12, 'G5', 4]],
  [[0, 'G5', 4], [4, 'B5', 4], [8, 'E6', 6], [14, 'D6', 2]],
  [[0, 'C6', 6], [6, 'B5', 2], [8, 'A5', 8]],
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 2], [6, 'C6', 2], [8, 'F5', 2], [10, 'A5', 2], [12, 'C6', 4]],
  [[0, 'B5', 2], [2, 'D6', 2], [4, 'B5', 2], [6, 'D6', 2], [8, 'G5', 2], [10, 'B5', 2], [12, 'D6', 4]],
  [[0, 'E6', 4], [4, 'D6', 2], [6, 'C6', 6], [12, 'G5', 4]],
  [[0, 'C6', 8]],
];

return {
  id: 'pixel-parade',
  title: 'Pixel Parade',
  mood: ['chiptune', 'bright'],
  use: 'title screen, level select',
  key: 'C major',
  bpm: 140,
  humanize: 0,
  master: { tone: 11000, drive: 1, duck: 0, reverb: 0.12, reverbTime: 1, drumTone: 12000, echoFeedback: 0.25 },
  kit: {
    kick: { from: 170, to: 55, sweep: 0.05, decay: 0.13, level: 1 },
    snare: { freq: 3200, q: 0.5, level: 0.5, decay: 0.09, body: 260, bodyLevel: 0.12, late: 0 },
    hat: { freq: 9500, level: 0.11, decay: 0.025, open: 0.1 },
  },
  instruments: {
    lead: { type: 'synth', wave: 'pulse25', env: [0.004, 0.12, 0.75, 0.04], level: 0.34, vibrato: { rate: 6, depth: 0.004, delay: 0.2 }, gate: 0.85, echo: 0.18, reverb: 0.2 },
    arp: { type: 'synth', wave: 'pulse12', env: [0.002, 0.08, 0.4, 0.03], level: 0.39, pan: 0.3 },
    bass: { type: 'synth', wave: 'triangle', env: [0.004, 0.1, 0.9, 0.04], level: 0.24 },
  },
  chords: {
    C: ['C3', 'C4', 'E4', 'G4'],
    G: ['G2', 'B3', 'D4', 'G4'],
    Am: ['A2', 'A3', 'C4', 'E4'],
    F: ['F2', 'A3', 'C4', 'F4'],
    Em: ['E2', 'G3', 'B3', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: ['C', 'G', 'Am', 'F'], parts: { bass: BASS, arp: ARP }, drums: { hat: DRUMS.hat }, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { bass: BASS, arp: ARP, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
    { name: 'chorus', bars: 8, prog: PROG_B, parts: { bass: BASS, arp: ARP, lead: { notes: CHORUS } }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { bass: BASS, arp: ARP, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
  ],
};

})();

tracks["pixel-picnic"] = (() => {
// Pixel Picnic — chiptune-flavoured lofi: square-wave arps, a triangle bass and crisp soft drums, in E major.

const COMP = { comp: [[0, 3, 0.8], [4, 3, 0.6], [8, 3, 0.7], [12, 3, 0.6]], strum: 0 };
const ARP = { arp: '0.1.2.3.2.1.0.1.', len: 1.4 };
const BASS_A = [
  [[0, 'E2', 4, 1], [4, 'B2', 4, 0.8], [8, 'E2', 4, 0.9], [12, 'E3', 3, 0.8]],
  [[0, 'C#2', 4, 1], [4, 'G#2', 4, 0.8], [8, 'C#2', 4, 0.9], [12, 'C#3', 3, 0.8]],
  [[0, 'A1', 4, 1], [4, 'E2', 4, 0.8], [8, 'A1', 4, 0.9], [12, 'A2', 3, 0.8]],
  [[0, 'B1', 4, 1], [4, 'F#2', 4, 0.8], [8, 'B1', 4, 0.9], [12, 'B2', 3, 0.8]],
  [[0, 'E2', 4, 1], [4, 'B2', 4, 0.8], [8, 'E2', 4, 0.9], [12, 'E3', 3, 0.8]],
  [[0, 'C#2', 4, 1], [4, 'G#2', 4, 0.8], [8, 'C#2', 4, 0.9], [12, 'C#3', 3, 0.8]],
  [[0, 'A1', 4, 1], [4, 'E2', 4, 0.8], [8, 'A1', 4, 0.9], [12, 'A2', 3, 0.8]],
  [[0, 'B1', 4, 1], [4, 'F#2', 4, 0.8], [8, 'B1', 4, 0.9], [12, 'B2', 3, 0.8]],
];
const BASS_B = [
  [[0, 'E2', 4, 1], [4, 'B2', 4, 0.8], [8, 'E2', 4, 0.9], [12, 'E3', 3, 0.8]],
  [[0, 'C2', 4, 1], [4, 'G2', 4, 0.8], [8, 'C2', 4, 0.9], [12, 'C3', 3, 0.8]],
  [[0, 'D2', 4, 1], [4, 'A2', 4, 0.8], [8, 'D2', 4, 0.9], [12, 'D3', 3, 0.8]],
  [[0, 'B1', 4, 1], [4, 'F#2', 4, 0.8], [8, 'B1', 4, 0.9], [12, 'B2', 3, 0.8]],
  [[0, 'E2', 4, 1], [4, 'B2', 4, 0.8], [8, 'E2', 4, 0.9], [12, 'E3', 3, 0.8]],
  [[0, 'C2', 4, 1], [4, 'G2', 4, 0.8], [8, 'C2', 4, 0.9], [12, 'C3', 3, 0.8]],
  [[0, 'D2', 4, 1], [4, 'A2', 4, 0.8], [8, 'D2', 4, 0.9], [12, 'D3', 3, 0.8]],
  [[0, 'B1', 4, 1], [4, 'F#2', 4, 0.8], [8, 'B1', 4, 0.9], [12, 'B2', 3, 0.8]],
];
const LEAD_A = [
  [[0, 'G#4', 2], [2, 'A4', 2], [4, 'B4', 4], [12, 'E5', 4]],
  [[0, 'G#4', 2], [4, 'C#5', 4], [8, 'D#5', 2], [10, 'C#5', 2], [12, 'G#4', 4]],
  [[0, 'E4', 2], [2, 'F#4', 2], [4, 'A4', 4], [10, 'D#5', 2], [12, 'E5', 2], [14, 'G#5', 2]],
  [[0, 'B5', 4], [4, 'B5', 4], [8, 'B5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'A5', 2], [10, 'G#5', 2], [12, 'B5', 4]],
  [[0, 'G#5', 4], [4, 'E5', 4], [8, 'B5', 2], [10, 'A5', 2]],
  [[0, 'E5', 2], [2, 'G#5', 2], [8, 'F#5', 2], [10, 'G#5', 2], [12, 'F#5', 2], [14, 'G#5', 2]],
  [[0, 'F#5', 4], [4, 'D#5', 4], [8, 'B4', 8]],
];
const LEAD_B = [
  [[0, 'B4', 4], [4, 'D#5', 2], [8, 'G#5', 2], [10, 'F#5', 2], [12, 'E5', 4]],
  [[0, 'E4', 4], [4, 'D#5', 2], [10, 'F#5', 2]],
  [[0, 'A4', 4], [4, 'B4', 2], [6, 'G#4', 2], [8, 'A4', 8]],
  [[0, 'B4', 2], [2, 'D#5', 2], [4, 'F#5', 4], [8, 'E5', 8]],
  [[0, 'B4', 2], [2, 'D#5', 2], [4, 'B4', 2], [6, 'C#5', 2], [8, 'A4', 2], [10, 'B4', 2], [14, 'B4', 2]],
  [[0, 'E5', 2], [2, 'E5', 2], [4, 'C#5', 2], [6, 'D#5', 2], [8, 'B4', 2], [10, 'C#5', 2], [12, 'A4', 2], [14, 'C#5', 2]],
  [[0, 'A4', 6], [6, 'G#4', 2], [8, 'A4', 4], [12, 'F#4', 4]],
  [[0, 'F#4', 2], [2, 'A4', 2], [4, 'B4', 4], [8, 'B4', 8]],
];
const GROOVE = { kick: 'X.....x.X.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' };
const FILL = { snare: '....x.......xxxx' };
const SOFT = { hat: 'x...x...x...x...' };
const BRK = { hat: 'x.x.x.x.x.x.x.xx' };
const FULL = { kick: 'X.....x.X.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' };

return {
  id: 'pixel-picnic',
  title: 'Pixel Picnic',
  mood: ['lofi', 'chiptune'],
  use: 'retro park level, cartridge hub, sunny map',
  key: 'E major',
  bpm: 101,
  swing: 0.02,
  humanize: 0.004,
  master: { wobble: false, crackle: 0.29, tone: 5497, drive: 1.45, duck: 0.22, reverb: 0.3, reverbTime: 1.4, drumTone: 9283, echoSteps: 3 },
  kit: {
    kick: { from: 110, to: 50, sweep: 0.07, decay: 0.2, level: 0.6 },
    snare: { freq: 3800, q: 0.6, level: 0.25, decay: 0.08, body: 200, bodyLevel: 0.1, late: 0.008 },
    hat: { freq: 9000, level: 0.07, decay: 0.03 },
    clap: { freq: 1500, level: 0.25, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'square', gain: 0.3, detune: 8 }], cutoff: 3200, env: [0.004, 0.12, 0.55, 0.06], level: 0.138, reverb: 0.2, echo: 0.2, gate: 0.85, duck: true },
    arp: { type: 'epiano', ratio: 3, index: 0.74, indexDecay: 0.08, decay: 0.4, sustain: 0, release: 0.15, level: 0.2, reverb: 0.3, echo: 0.2, duck: true },
    bass: { type: 'synth', wave: 'triangle', env: [0.004, 0.2, 0.7, 0.05], level: 0.24 },
    lead: { type: 'epiano', ratio: 3, index: 0.71, indexDecay: 0.08, decay: 0.4, sustain: 0, release: 0.15, level: 0.348, reverb: 0.3, echo: 0.2, duck: true },
  },
  chords: {
    'E': ['E2', 'G#3', 'B3', 'E4', 'G#4'],
    'C#m': ['C#2', 'E4', 'G#4', 'C#5', 'E5'],
    'A': ['A1', 'C#4', 'E4', 'A4', 'C#5'],
    'B': ['B1', 'D#4', 'F#4', 'B4', 'D#5'],
    'Em': ['E2', 'G3', 'B3', 'E4', 'G4'],
    'C': ['C2', 'E4', 'G4', 'C5', 'E5'],
    'D': ['D2', 'F#3', 'A3', 'D4', 'F#4'],
  },
  sections: [
    { name: 'title screen', bars: 4, prog: ['E', 'C#m', 'A', 'B'], parts: { keys: COMP } },
    { name: 'stage one', bars: 8, prog: ['E', 'C#m', 'A', 'B', 'E', 'C#m', 'A', 'B'], parts: { keys: COMP, arp: ARP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'boss theme', bars: 8, prog: ['E', 'C#m', 'A', 'B', 'E', 'C#m', 'A', 'B'], parts: { keys: COMP, arp: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'secret room', bars: 8, prog: ['Em', 'C', 'D', 'B', 'Em', 'C', 'D', 'B'], parts: { arp: ARP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: SOFT },
    { name: 'boss theme, again', bars: 8, prog: ['E', 'C#m', 'A', 'B', 'E', 'C#m', 'A', 'B'], parts: { keys: COMP, arp: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_A, octave: 1 } }, drums: GROOVE, fill: FILL },
    { name: 'game over', bars: 4, prog: ['E', 'C#m', 'A', 'B'], parts: { keys: COMP } },
  ],
};

})();

tracks["plaza-cumbia"] = (() => {
// Plaza Cumbia — cumbia in A minor: the scraped güira on every 8th, accordion melody, a two-note bass, off-beat keys.

const KEYS = { comp: [[2, 1, 0.8], [6, 1, 0.7], [10, 1, 0.8], [14, 1, 0.7]] };
const BASS = { line: [[0, 0, 3, 1], [6, 7, 2, 0.8], [8, 0, 3, 0.9], [14, 7, 2, 0.8]] };
const PERC = { hat: 'xXxXxXxXxXxXxXxX', tom: '....m.......m.ll', kick: 'X.......X.......' };

const ACCORDION = [
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'A5', 2], [6, 'G5', 1], [7, 'A5', 1], [8, 'C6', 4], [12, 'B5', 2], [14, 'A5', 2]],
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'D5', 2], [6, 'E5', 2], [8, 'G5', 8]],
  [[0, 'F5', 2], [2, 'A5', 2], [4, 'C6', 2], [6, 'A5', 2], [8, 'G5', 2], [10, 'F5', 2], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'G#5', 2], [6, 'B5', 2], [8, 'A5', 8]],
];
const PROG = ['Am', 'G', 'F', 'E'];

return {
  id: 'plaza-cumbia',
  title: 'Plaza Cumbia',
  mood: ['cumbia', 'sunny'],
  use: 'town square, market, dance minigame',
  key: 'A minor',
  bpm: 96,
  humanize: 0.005,
  master: { tone: 8500, drive: 1.2, duck: 0, reverb: 0.4, reverbTime: 1.6, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 48, sweep: 0.07, decay: 0.3, level: 0.75 },
    hat: { freq: 5000, level: 0.07, decay: 0.04 },
    tom: { from: 180, to: 120, decay: 0.2, level: 0.4, skin: 0.15 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'triangle', gain: 0.6 }], cutoff: 2000, env: [0.003, 0.1, 0.3, 0.05], level: 0.22, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.006, 0.25, 0.6, 0.08], level: 0.2 },
    accordion: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'square', detune: 8, gain: 0.6 }], cutoff: 2200, env: [0.02, 0.2, 0.85, 0.08], level: 0.29, tremolo: 0.2, tremoloRate: 6.5, reverb: 0.3, gate: 0.9, pan: 0.2 },
  },
  chords: {
    Am: ['A1', 'A3', 'C4', 'E4'],
    G: ['G1', 'G3', 'B3', 'D4'],
    F: ['F1', 'F3', 'A3', 'C4'],
    E: ['E2', 'G#3', 'B3', 'E4'],
  },
  sections: [
    { name: 'güira', bars: 4, prog: PROG, parts: { keys: KEYS, bass: BASS }, drums: PERC },
    { name: 'accordion', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, accordion: { notes: ACCORDION } }, drums: PERC },
    { name: 'accordion, high', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, accordion: { notes: ACCORDION, octave: 1 } }, drums: PERC },
  ],
};

})();

tracks["pocket-radio"] = (() => {
// Pocket Radio — lofi in Bb major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a guitar melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Bbmaj9', 'Dm7', 'Ebmaj9', 'F9'];
const PROG_B = ['Ebmaj9', 'F9', 'Dm7', 'Gm9', 'Cm9', 'F9', 'Bbmaj9', 'F9'];

const THEME = [
  [[0, 'F5', 4], [4, 'Eb5', 4], [8, 'D5', 8]],
  [[0, 'D5', 4], [4, 'Eb5', 2], [6, 'C5', 2], [8, 'C5', 8]],
  [[0, 'D5', 6], [6, 'Bb4', 2], [8, 'Bb4', 8]],
  [[0, 'A4', 4], [4, 'G4', 4], [8, 'G4', 4], [12, 'A4', 4]],
];
const BRIDGE = [
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'G5', 8]],
  [[0, 'F5', 6], [6, 'A5', 2], [8, 'A5', 8]],
  [[0, 'A5', 6], [6, 'G5', 2], [8, 'A5', 8]],
  [[0, 'Bb5', 4], [4, 'C6', 4], [8, 'A5', 4], [12, 'Bb5', 4]],
  [[0, 'Bb5', 2], [2, 'C6', 2], [4, 'C6', 4], [8, 'Bb5', 4], [12, 'Bb5', 4]],
  [[0, 'A5', 4], [4, 'F5', 4], [8, 'G5', 4], [12, 'F5', 4]],
  [[0, 'F5', 4], [4, 'D5', 4], [8, 'Bb4', 4], [12, 'Bb4', 4]],
  [[0, 'A4', 4], [4, 'G4', 4], [8, 'G4', 4], [12, 'A4', 4]],
];

return {
  id: 'pocket-radio',
  title: 'Pocket Radio',
  mood: ['lofi', 'retro'],
  use: 'old radio, junk shop, dusty attic',
  key: 'Bb major',
  bpm: 83,
  swing: 0.21,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.7, tone: 4200, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.31, vibrato: { rate: 4.8, depth: 0.003, delay: 0.4 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Bbmaj9: ['Bb1', 'D3', 'F3', 'A3', 'C4'],
    Dm7: ['D2', 'F3', 'A3', 'C4'],
    Ebmaj9: ['Eb2', 'G3', 'Bb3', 'D4', 'F4'],
    F9: ['F2', 'A3', 'C4', 'Eb4', 'G4'],
    Gm9: ['G1', 'Bb3', 'D4', 'F4', 'A4'],
    Cm9: ['C2', 'Eb3', 'G3', 'Bb3', 'D4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["porch-light"] = (() => {
// Porch Light — acoustic folk in G. Fingerpicked guitar with an alternating thumb, a strummed second guitar, mandolin melody.

const PICK = { arp: ['..2.1.2...2.1.2.', '..2.1.3...2.1.3.'], len: 2.2 };
const THUMB = { line: [[0, 0, 3, 1], [4, 7, 3, 0.75], [8, 0, 3, 0.9], [12, 7, 3, 0.75]] };
const STRUM = { comp: [[0, 3, 0.8], [6, 2, 0.55], [8, 3, 0.7], [11, 2, 0.5], [14, 2, 0.6]], strum: 0.016 };
const SHAKER = { hat: 'xoxoxoxoxoxoxoxo', kick: 'o.......o.......' };

const VERSE = [
  [[0, 'B4', 2], [2, 'D5', 2], [4, 'G5', 4], [8, 'F#5', 2], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'E5', 4], [12, 'D5', 4]],
  [[0, 'B4', 6], [6, 'D5', 2], [8, 'G5', 4], [12, 'F#5', 4]],
  [[0, 'A5', 8], [8, 'F#5', 4], [12, 'D5', 4]],
];
const CHORUS = [
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'B5', 4], [4, 'A5', 2], [6, 'G5', 2], [8, 'D5', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'B5', 8], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'B5', 4], [4, 'D6', 4], [8, 'G5', 8]],
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'E5', 4], [12, 'G5', 4]],
  [[0, 'F#5', 16]],
];

return {
  id: 'porch-light',
  title: 'Porch Light',
  mood: ['acoustic', 'warm'],
  use: 'home base, crafting, end credits',
  key: 'G major',
  bpm: 92,
  swing: 0.06,
  humanize: 0.007,
  master: { tone: 8000, drive: 1, duck: 0, reverb: 0.45, reverbTime: 2, drumTone: 8000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.08, decay: 0.3, level: 1 },
    hat: { freq: 5500, level: 0.28, decay: 0.05 },
  },
  instruments: {
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.18 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 3000, filterDecay: 0.05, env: [0.002, 0.6, 0.12, 0.5], level: 0.34, reverb: 0.35, pan: -0.2 },
    thumb: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 900, filterEnv: 1200, filterDecay: 0.05, env: [0.002, 0.5, 0.2, 0.3], level: 0.26 },
    strum: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 1800, filterEnv: 2500, filterDecay: 0.06, env: [0.003, 0.3, 0.15, 0.2], level: 0.27, reverb: 0.3, pan: 0.3 },
    mandolin: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25, detune: 6 }, { wave: 'triangle', detune: -6 }], cutoff: 2600, filterEnv: 3000, filterDecay: 0.04, env: [0.002, 0.3, 0.3, 0.15], level: 0.35, reverb: 0.35, gate: 0.9 },
  },
  chords: {
    G: ['G1', 'B3', 'D4', 'G4'],
    Cadd9: ['C2', 'G3', 'D4', 'E4'],
    Em7: ['E2', 'G3', 'D4', 'E4'],
    D: ['D2', 'A3', 'D4', 'F#4'],
    Am7: ['A1', 'G3', 'C4', 'E4'],
  },
  sections: [
    { name: 'evening', bars: 4, prog: ['G', 'Cadd9', 'Em7', 'D'], parts: { guitar: PICK, thumb: THUMB } },
    { name: 'verse', bars: 8, prog: ['G', 'Cadd9', 'Em7', 'D'], parts: { guitar: PICK, thumb: THUMB, mandolin: { notes: VERSE } }, drums: SHAKER },
    { name: 'chorus', bars: 8, prog: ['Cadd9', 'G', 'D', 'Em7', 'Cadd9', 'G', 'Am7', 'D'], parts: { guitar: PICK, thumb: THUMB, strum: STRUM, mandolin: { notes: CHORUS } }, drums: SHAKER },
    { name: 'verse, again', bars: 8, prog: ['G', 'Cadd9', 'Em7', 'D'], parts: { guitar: PICK, thumb: THUMB, strum: STRUM, mandolin: { notes: VERSE } }, drums: SHAKER },
    { name: 'lights out', bars: 4, prog: ['Cadd9', 'G', 'D', 'G'], parts: { guitar: PICK, thumb: THUMB } },
  ],
};

})();

tracks["porch-strings"] = (() => {
// Porch Strings — folk lofi in D major: a fingerpicked guitar pattern, a gentle flute tune, a soft cajon-and-shaker beat and no Rhodes at all.

const PICK = { arp: '0.1.2.3.2.1.2.1.', len: 2.6 };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 6, 0.7]] };
const TUNE = [
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'B5', 4], [4, 'A5', 4], [8, 'G5', 8]],
  [[0, 'F#5', 4], [4, 'D5', 4], [8, 'B4', 8]],
  [[0, 'E5', 4], [4, 'C#5', 4], [8, 'A4', 4], [12, 'C#5', 4]],
];
const SHAKE = { hat: 'x.x.x.x.x.x.x.x.' };
const CAJON = { kick: 'X.......X.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' };
const PROG = ['D', 'G', 'Bm', 'A'];

return {
  id: 'porch-strings',
  title: 'Porch Strings',
  mood: ['lofi', 'folk'],
  use: 'farmhouse, road trip, campfire, slow sunny day',
  key: 'D major',
  bpm: 74,
  swing: 0.15,
  humanize: 0.01,
  master: { crackle: 0.25, tone: 6000, drive: 1.2, duck: 0, reverb: 0.35, reverbTime: 1.6, echoSteps: 3, drumTone: 9000 },
  kit: {
    kick: { from: 95, to: 55, sweep: 0.06, decay: 0.22, level: 0.45 },
    snare: { freq: 2600, q: 0.6, level: 0.2, decay: 0.1, body: 220, bodyLevel: 0.1, late: 0 },
    hat: { freq: 4500, level: 0.08, decay: 0.04 },
  },
  instruments: {
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1800, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.3, reverb: 0.35, echo: 0.12 },
    flute: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.18, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, breath: { level: 0.04, freq: 3, q: 3 }, reverb: 0.4, echo: 0.12, gate: 0.95 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.2 },
  },
  chords: {
    D: ['D2', 'A3', 'D4', 'F#4', 'A4'],
    G: ['G1', 'B3', 'D4', 'G4', 'B4'],
    Bm: ['B1', 'B3', 'D4', 'F#4', 'B4'],
    A: ['A1', 'A3', 'C#4', 'E4', 'A4'],
  },
  sections: [
    { name: 'strum', bars: 4, prog: PROG, parts: { guitar: PICK } },
    { name: 'verse', bars: 8, prog: PROG, parts: { guitar: PICK, bass: BASS }, drums: SHAKE },
    { name: 'tune', bars: 8, prog: PROG, parts: { guitar: PICK, bass: BASS, flute: { notes: TUNE } }, drums: SHAKE },
    { name: 'tune, with cajon', bars: 8, prog: PROG, parts: { guitar: PICK, bass: BASS, flute: { notes: TUNE } }, drums: CAJON },
    { name: 'last chord', bars: 4, prog: PROG, parts: { guitar: PICK, flute: { notes: TUNE } } },
  ],
};

})();

tracks["quiet-arcade"] = (() => {
// Quiet Arcade — lofi in Bb minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a guitar melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Bbm9', 'Ebm9', 'Ab9', 'Dbmaj9'];
const PROG_B = ['Gbmaj9', 'F7b9', 'Bbm9', 'Ebm9', 'Dbmaj9', 'Ab9', 'Gbmaj7', 'F7b9'];

const THEME = [
  [[0, 'F5', 2], [2, 'Gb5', 2], [4, 'Ab5', 4], [8, 'Gb5', 4], [12, 'Ab5', 4]],
  [[0, 'Gb5', 4], [4, 'F5', 2], [6, 'Eb5', 2], [8, 'Eb5', 8]],
  [[0, 'Eb5', 2], [2, 'Db5', 2], [4, 'C5', 4], [8, 'Eb5', 4], [12, 'Eb5', 4]],
  [[0, 'Db5', 4], [4, 'Eb5', 4], [8, 'Db5', 8]],
];
const BRIDGE = [
  [[0, 'Gb5', 6], [6, 'Ab5', 2], [8, 'Gb5', 8]],
  [[0, 'Eb5', 4], [4, 'Gb5', 4], [8, 'F5', 4], [12, 'F5', 4]],
  [[0, 'F5', 4], [4, 'Eb5', 4], [8, 'Gb5', 4], [12, 'F5', 4]],
  [[0, 'Gb5', 4], [4, 'F5', 4], [8, 'Ab5', 4], [12, 'Bb5', 4]],
  [[0, 'C6', 4], [4, 'Bb5', 2], [6, 'Gb5', 2], [8, 'F5', 8]],
  [[0, 'Eb5', 2], [2, 'Db5', 2], [4, 'F5', 4], [8, 'Gb5', 4], [12, 'Gb5', 4]],
  [[0, 'Gb5', 4], [4, 'Bb5', 4], [8, 'Gb5', 4], [12, 'Gb5', 4]],
  [[0, 'F5', 4], [4, 'Ab5', 2], [6, 'Gb5', 2], [8, 'F5', 8]],
];

return {
  id: 'quiet-arcade',
  title: 'Quiet Arcade',
  mood: ['lofi', 'neon-lit'],
  use: 'arcade after closing, retro shop, idle hub',
  key: 'Bb minor',
  bpm: 76,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.6, tone: 4400, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.12, env: [0.004, 0.9, 0.25, 0.3], level: 0.29, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Bbm9: ['Bb1', 'Db4', 'F4', 'Ab4', 'C5'],
    Ebm9: ['Eb2', 'Gb3', 'Bb3', 'Db4', 'F4'],
    Ab9: ['Ab1', 'C4', 'Eb4', 'Gb4', 'Bb4'],
    Dbmaj9: ['Db2', 'F3', 'Ab3', 'C4', 'Eb4'],
    Gbmaj9: ['Gb2', 'Bb3', 'Db4', 'F4', 'Ab4'],
    F7b9: ['F2', 'A3', 'C4', 'Eb4', 'Gb4'],
    Gbmaj7: ['Gb2', 'Bb3', 'Db4', 'F4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["quiet-letters"] = (() => {
// Quiet Letters — a piano ballad in Eb: broken-chord left hand, a singing right-hand melody, soft strings later.

const LEFT = { arp: '0.1.2.1.0.1.2.1.', len: 2.5, octave: -1 };
const STRINGS = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 16, 0.9]] };

const RIGHT = [
  [[0, 'G5', 4], [4, 'F5', 2], [6, 'Eb5', 2], [8, 'Bb5', 6], [14, 'G5', 2]],
  [[0, 'Ab5', 6], [6, 'G5', 2], [8, 'F5', 4], [12, 'C5', 4]],
  [[0, 'Eb5', 4], [4, 'F5', 2], [6, 'G5', 2], [8, 'C6', 4], [12, 'Bb5', 4]],
  [[0, 'Ab5', 4], [4, 'G5', 2], [6, 'F5', 2], [8, 'G5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 2], [6, 'Eb6', 2], [8, 'D6', 6], [14, 'C6', 2]],
  [[0, 'C6', 6], [6, 'Bb5', 2], [8, 'Ab5', 4], [12, 'F5', 4]],
  [[0, 'G5', 4], [4, 'Ab5', 2], [6, 'Bb5', 2], [8, 'F5', 4], [12, 'D5', 4]],
  [[0, 'Eb5', 16]],
];
const PROG = ['Eb', 'Ab', 'Cm', 'Bb', 'Eb', 'Fm', 'Bb', 'Eb'];

return {
  id: 'quiet-letters',
  title: 'Quiet Letters',
  mood: ['ballad', 'piano'],
  use: 'memories, ending credits, farewell scene',
  key: 'Eb major',
  bpm: 72,
  humanize: 0.01,
  master: { tone: 7000, drive: 1, duck: 0, reverb: 0.7, reverbTime: 3 },
  instruments: {
    left: { type: 'epiano', ratio: 1, index: 0.6, decay: 2, sustain: 0.2, release: 0.6, level: 0.14, reverb: 0.5, pan: -0.15 },
    right: { type: 'epiano', ratio: 1, index: 0.9, decay: 2.2, sustain: 0.25, release: 0.8, level: 0.26, reverb: 0.5, pan: 0.15 },
    strings: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1500, env: [1.2, 1, 0.85, 1.5], level: 0.088, vibrato: { rate: 5, depth: 0.004, delay: 0.5 }, reverb: 0.8 },
    bass: { type: 'synth', wave: 'sine', env: [0.05, 1, 0.6, 1], level: 0.18 },
  },
  chords: {
    Eb: ['Eb2', 'Eb4', 'G4', 'Bb4'],
    Ab: ['Ab1', 'Eb4', 'Ab4', 'C5'],
    Cm: ['C2', 'Eb4', 'G4', 'C5'],
    Bb: ['Bb1', 'D4', 'F4', 'Bb4'],
    Fm: ['F1', 'F4', 'Ab4', 'C5'],
  },
  sections: [
    { name: 'opening', bars: 4, prog: ['Eb', 'Ab', 'Bb', 'Eb'], parts: { left: LEFT } },
    { name: 'letter', bars: 8, prog: PROG, parts: { left: LEFT, bass: BASS, right: { notes: RIGHT } } },
    { name: 'reply', bars: 8, prog: PROG, parts: { left: LEFT, bass: BASS, strings: STRINGS, right: { notes: RIGHT } } },
  ],
};

})();

tracks["quiet-library"] = (() => {
// Quiet Library — lofi in F# minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a vibes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['F#m9', 'Dmaj9', 'Bm9', 'C#7'];
const PROG_B = ['Amaj7', 'Dmaj9', 'Emaj7', 'C#7', 'F#m9', 'Bm9', 'Amaj7', 'C#7'];

const THEME = [
  [[0, 'C#5', 4], [4, 'F#5', 4], [8, 'A5', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'C#6', 8]],
  [[0, 'D5', 4], [4, 'F#5', 4], [8, 'A5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'C#6', 8]],
];
const BRIDGE = [
  [[0, 'A5', 4], [4, 'C#6', 4], [8, 'E6', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'D#6', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'C#6', 4], [4, 'A5', 4], [8, 'F#5', 8]],
  [[0, 'D6', 4], [4, 'B5', 4], [8, 'F#5', 8]],
  [[0, 'C#6', 4], [4, 'E6', 4], [8, 'A5', 8]],
  [[0, 'G#5', 8], [8, 'B5', 8]],
];

return {
  id: 'quiet-library',
  title: 'Quiet Library',
  mood: ['lofi', 'studious'],
  use: 'study mode, archive menu, reading room',
  key: 'F# minor',
  bpm: 76,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.4, tone: 4900, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.12, env: [0.004, 0.9, 0.25, 0.3], level: 0.34, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    'F#m9': ['F#1', 'E3', 'A3', 'C#4', 'G#4'],
    Dmaj9: ['D2', 'F#3', 'A3', 'C#4', 'E4'],
    Bm9: ['B1', 'A3', 'C#4', 'D4', 'F#4'],
    'C#7': ['C#2', 'B3', 'F4', 'G#4', 'B4'],
    Amaj7: ['A1', 'G#3', 'C#4', 'E4', 'G#4'],
    Emaj7: ['E2', 'D#3', 'G#3', 'B3', 'D#4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["rain-delay"] = (() => {
// Rain Delay — a loop in C minor where the bass repeats every 3 bars, the glass tune every 5 and the chords every 4, so the layers never line up the same way twice. A ticking clock keeps time.

const KEYS = { comp: [[0, 10, 0.7]] };
const PAD = { comp: [[0, 16, 0.6]] };
const BASS3 = [
  [[0, 'C2', 8], [10, 'G2', 4]],
  [[2, 'Eb2', 4], [8, 'F2', 8]],
  [[0, 'G2', 6], [8, 'Bb1', 8]],
];
const GLASS5 = [
  [[4, 'G5', 4]],
  [[0, 'Eb6', 2], [2, 'D6', 2], [8, 'C6', 6]],
  [[6, 'Bb5', 4], [12, 'G5', 4]],
  [[2, 'C6', 6]],
  [[0, 'G5', 4], [8, 'Eb5', 8]],
];
const CLOCK = { hat: 'x...x...x...x...', snare: ['................', '............x...'] };
const DRIPS = { hat: 'x...x...x...x...', kick: 'X...............', snare: ['................', '............x...'] };

return {
  id: 'rain-delay',
  title: 'Rain Delay',
  mood: ['lofi', 'polymetric'],
  use: 'waiting scene, stopped match, rainy bus shelter, idle puzzle',
  key: 'C minor',
  bpm: 70,
  swing: 0.08,
  humanize: 0.02,
  master: { wobble: true, crackle: 0.5, tone: 4800, drive: 1.1, duck: 0.1, reverb: 0.6, reverbTime: 2.8, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.26, level: 4.792 },
    snare: { freq: 3200, q: 0.8, level: 1.492, decay: 0.07, body: 240, bodyLevel: 0.04, late: 0 },
    hat: { freq: 4200, level: 0.746, decay: 0.03 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.7, indexDecay: 0.3, decay: 0.9, sustain: 0.2, release: 0.3, level: 0.27, tremolo: 0.4, tremoloRate: 5.5, reverb: 0.4, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.113, reverb: 0.85, echo: 0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.45 }], cutoff: 520, env: [0.012, 0.5, 0.6, 0.15], level: 0.17 },
    glass: { type: 'epiano', ratio: 5, index: 0.5, indexDecay: 0.3, decay: 1.5, sustain: 0.05, release: 1, level: 0.273, reverb: 0.65, echo: 0.35, duck: true },
  },
  chords: {
    Cm9: ['C2', 'Bb3', 'D4', 'Eb4', 'G4'],
    Abmaj9: ['Ab1', 'G3', 'Bb3', 'C4', 'Eb4'],
    Fm9: ['F1', 'Eb3', 'G3', 'Ab3', 'C4'],
    G7b9: ['G1', 'F3', 'Ab3', 'B3', 'D4'],
  },
  sections: [
    { name: 'first drops', bars: 8, prog: ['Cm9', 'Abmaj9', 'Fm9', 'G7b9'], parts: { keys: KEYS, pad: PAD }, drums: CLOCK },
    { name: 'delay', bars: 16, prog: ['Cm9', 'Abmaj9', 'Fm9', 'G7b9'], parts: { keys: KEYS, pad: PAD, bass: { notes: BASS3 }, glass: { notes: GLASS5 } }, drums: CLOCK },
    { name: 'puddles', bars: 16, prog: ['Cm9', 'Abmaj9', 'Fm9', 'G7b9'], parts: { keys: KEYS, bass: { notes: BASS3 }, glass: { notes: GLASS5, octave: -1 } }, drums: DRIPS },
    { name: 'it clears', bars: 8, prog: ['Cm9', 'Abmaj9', 'Fm9', 'G7b9'], parts: { keys: KEYS, pad: PAD, glass: { notes: GLASS5 } } },
  ],
};

})();

tracks["ramwong-evening"] = (() => {
// Ramwong Evening — an original tune in the style of Thai ramwong (circle dance): the "ting-ting-ting-tong" drum
// pattern, ching on every beat, a sweet saxophone-like lead, an organ comp and a bouncing bass, in a major pentatonic.

const ORGAN = { comp: [[2, 2, 0.8], [6, 2, 0.7], [10, 2, 0.8], [14, 2, 0.7]] };
const BASS = { line: [[0, 0, 3, 1], [4, 7, 3, 0.8], [8, 9, 3, 0.9], [12, 7, 3, 0.8]] };
// thon-like drum: ting ting ting tong
const DRUM = { tom: 'h...h...h...l...', hat: 'O...O...O...O...', kick: 'x...........x...' };

const SAX = [
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'D5', 2], [6, 'E5', 2], [8, 'G5', 4], [12, 'A5', 4]],
  [[0, 'C6', 2], [2, 'A5', 2], [4, 'G5', 4], [8, 'E5', 2], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'G5', 2], [6, 'A5', 2], [8, 'G5', 2], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 2], [2, 'D5', 2], [4, 'C5', 4], [8, 'C5', 8]],
];
const PROG = ['C', 'Am', 'G', 'C'];

return {
  id: 'ramwong-evening',
  title: 'Ramwong Evening',
  mood: ['ramwong', 'thai', 'sweet'],
  use: 'Thai temple fair, garden party, gentle dance',
  key: 'C major pentatonic',
  bpm: 112,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.1, duck: 0, reverb: 0.5, reverbTime: 2, echoSteps: 3, drumTone: 8000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.3, level: 0.6 },
    tom: { from: 200, to: 140, decay: 0.2, level: 0.5, skin: 0.15 },
    hat: { freq: 6500, level: 0.06, decay: 0.03, open: 0.35 },
  },
  instruments: {
    organ: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.5 }, { wave: 'square', octave: 1, gain: 0.06 }], env: [0.005, 0.1, 0.6, 0.05], level: 0.18, tremolo: 0.2, tremoloRate: 6, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.008, 0.25, 0.6, 0.08], level: 0.2 },
    sax: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.3 }], cutoff: 1800, q: 1.2, env: [0.04, 0.3, 0.85, 0.15], level: 0.28, vibrato: { rate: 5.5, depth: 0.01, delay: 0.25 }, reverb: 0.45, echo: 0.2, gate: 0.94, pan: 0.15 },
  },
  chords: {
    C: ['C2', 'C4', 'E4', 'G4'],
    Am: ['A1', 'C4', 'E4', 'A4'],
    G: ['G1', 'D4', 'G4', 'B4'],
  },
  sections: [
    { name: 'circle forms', bars: 4, prog: PROG, parts: { organ: ORGAN, bass: BASS }, drums: DRUM },
    { name: 'dance', bars: 8, prog: PROG, parts: { organ: ORGAN, bass: BASS, sax: { notes: SAX } }, drums: DRUM },
    { name: 'dance, higher', bars: 8, prog: PROG, parts: { organ: ORGAN, bass: BASS, sax: { notes: SAX, octave: 1 } }, drums: DRUM },
  ],
};

})();

tracks["ranat-chase"] = (() => {
// Ranat Chase — a fast piphat-style chase: running ranat sixteenths, a pi (shawm) lead, gongs and a taphon-like drum, in G pentatonic. The notes are original.

const RUN = [
  [[0,  'G5',  1],  [1,  'A5',  1],  [2,  'B5',  1],  [3,  'D6',  1],  [4,  'B5',  2],  [6,  'A5',  2],  [8,  'G5',  1],  [9,  'E5',  1],  [10,  'D5',  1],  [11,  'E5',  1],  [12,  'G5',  4]],
  [[0,  'E5',  1],  [1,  'G5',  1],  [2,  'A5',  1],  [3,  'B5',  1],  [4,  'A5',  2],  [6,  'G5',  2],  [8,  'E5',  1],  [9,  'D5',  1],  [10,  'B4',  1],  [11,  'D5',  1],  [12,  'E5',  4]],
  [[0,  'D5',  1],  [1,  'E5',  1],  [2,  'G5',  1],  [3,  'A5',  1],  [4,  'B5',  1],  [5,  'A5',  1],  [6,  'G5',  1],  [7,  'E5',  1],  [8,  'D5',  2],  [10,  'E5',  2],  [12,  'G5',  4]],
  [[0,  'A5',  1],  [1,  'B5',  1],  [2,  'D6',  1],  [3,  'B5',  1],  [4,  'A5',  2],  [6,  'G5',  2],  [8,  'A5',  1],  [9,  'G5',  1],  [10,  'E5',  1],  [11,  'D5',  1],  [12,  'D5',  4]],
];

const GONGS = { arp: '0...2...1...3...', len: 3 };

const PERC = { hat: '..O.x.O...O.x.O.', tom: 'l..ml..ml.m.l.m.', kick: 'x...x...x...x...' };

const PROG = ['G', 'Em', 'G', 'D'];

return {
  id: 'ranat-chase',
  title: 'Ranat Chase',
  mood: ['thai classical', 'adventure'],
  use: 'jungle chase, temple raid, quick-footed boss intro',
  key: 'G pentatonic',
  bpm: 128,
  humanize: 0.006,
  master: { tone: 9000, drive: 1.1, duck: 0, reverb: 0.55, reverbTime: 2.2, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 55, sweep: 0.06, decay: 0.25, level: 0.5 },
    hat: { freq: 6500, level: 0.09, decay: 0.03, open: 0.5 },
    tom: { from: 130, to: 95, decay: 0.25, level: 0.45, skin: 0.2 },
  },
  instruments: {
    ranat: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: -1, gain: 0.6 }, { wave: 'sine', octave: 2, gain: 0.15 }], cutoff: 3000, filterEnv: 2000, filterDecay: 0.03, env: [0.001, 0.18, 0.05, 0.12], level: 0.4, reverb: 0.35, roll: 0.075, rollVel: 0.65 },
    gongs: { type: 'epiano', ratio: 2.76, index: 0.8, decay: 1.5, sustain: 0.15, release: 1, level: 0.14, reverb: 0.5, pan: -0.25 },
    pi: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 2200, q: 2, env: [0.03, 0.2, 0.85, 0.1], level: 0.3, vibrato: { rate: 6, depth: 0.012, delay: 0.15 }, breath: { level: 0.03, freq: 2, q: 2 }, reverb: 0.4, gate: 0.92, pan: 0.25 },
  },
  chords: {
    G: ['G2',  'G4',  'B4',  'D5',  'E5'],
    Em: ['E2',  'E4',  'G4',  'B4',  'D5'],
    D: ['D2',  'D4',  'E4',  'A4',  'B4'],
  },
  sections: [
    { name: 'alarm', bars: 4, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RUN } } },
    { name: 'run', bars: 8, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RUN } }, drums: PERC },
    { name: 'pi joins', bars: 8, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RUN }, pi: { notes: RUN.map(b => b.filter(n => n[2] >= 2)) } }, drums: PERC },
    { name: 'catch me', bars: 4, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RUN, octave: -1 }, pi: { notes: RUN.map(b => b.filter(n => n[2] >= 2)) } }, drums: PERC },
  ],
};

})();

tracks["red-corridor"] = (() => {
// Red Corridor — tango in A minor: marcato piano on every beat, a bandoneon lead, a 3-3-2 bass, staccato strings.

const MARCATO = { comp: [[0, 1, 1], [4, 1, 0.7], [8, 1, 0.9], [12, 1, 0.7]] };
const SYNCOPA = { comp: [[0, 2, 1], [3, 2, 0.9], [6, 2, 1], [12, 2, 0.8]] };
const BASS = { line: [[0, 0, 2, 1], [3, 7, 2, 0.9], [6, 12, 2, 0.8], [8, 0, 2, 1], [12, 7, 2, 0.8]] };
const PERC = { kick: 'X.......X.......', hat: 'x...x...x...x...' };

const MELODY = [
  [[0, 'E5', 3], [3, 'F5', 1], [4, 'E5', 4], [8, 'C5', 2], [10, 'B4', 2], [12, 'A4', 4]],
  [[0, 'D5', 3], [3, 'E5', 1], [4, 'D5', 4], [8, 'B4', 2], [10, 'G#4', 2], [12, 'E4', 4]],
  [[0, 'F5', 3], [3, 'G5', 1], [4, 'F5', 4], [8, 'D5', 2], [10, 'C5', 2], [12, 'A4', 4]],
  [[0, 'B4', 2], [2, 'C5', 2], [4, 'D5', 2], [6, 'E5', 2], [8, 'G#5', 4], [12, 'A5', 4]],
];
const PROG = ['Am', 'E7', 'Dm', 'E7', 'Am', 'E7', 'Dm', 'Am'];

return {
  id: 'red-corridor',
  title: 'Red Corridor',
  mood: ['tango', 'dramatic'],
  use: 'heist, ballroom, duel of wits',
  key: 'A minor',
  bpm: 116,
  humanize: 0.004,
  master: { tone: 8000, drive: 1.2, duck: 0, reverb: 0.5, reverbTime: 2, drumTone: 6000 },
  kit: {
    kick: { from: 80, to: 45, sweep: 0.08, decay: 0.25, level: 0.6 },
    hat: { freq: 4000, level: 0.05, decay: 0.03 },
  },
  instruments: {
    piano: { type: 'epiano', ratio: 1, index: 0.8, decay: 0.6, sustain: 0.1, release: 0.15, level: 0.16, reverb: 0.3, pan: -0.2 },
    strings: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }], cutoff: 2000, env: [0.005, 0.1, 0.3, 0.05], level: 0.18, reverb: 0.4, pan: 0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.8 }], cutoff: 600, env: [0.005, 0.2, 0.5, 0.06], level: 0.19 },
    bandoneon: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'square', detune: 8, gain: 0.6 }], cutoff: 2000, q: 1.5, env: [0.04, 0.2, 0.85, 0.1], level: 0.21, vibrato: { rate: 6, depth: 0.004, delay: 0.3 }, tremolo: 0.15, tremoloRate: 7, reverb: 0.4, gate: 0.9 },
  },
  chords: {
    Am: ['A1', 'A3', 'C4', 'E4'],
    E7: ['E2', 'G#3', 'D4', 'E4'],
    Dm: ['D2', 'D3', 'F3', 'A3'],
  },
  sections: [
    { name: 'entrance', bars: 4, prog: ['Am', 'E7', 'Dm', 'E7'], parts: { piano: MARCATO, bass: BASS }, drums: PERC },
    { name: 'tango', bars: 8, prog: PROG, parts: { piano: MARCATO, bass: BASS, bandoneon: { notes: MELODY } }, drums: PERC },
    { name: 'tension', bars: 8, prog: PROG, parts: { piano: SYNCOPA, strings: SYNCOPA, bass: BASS, bandoneon: { notes: MELODY, octave: 1 } }, drums: PERC },
  ],
};

})();

tracks["rice-field-morning"] = (() => {
// Rice Field Morning — folk tune on the major pentatonic (C D E G A). Hammered strings, flute, small cymbal.

const PLUCK = { arp: ['0.1.2.3.2.1.2.1.', '0.2.1.3.2.1.0.2.'], len: 1.6 };
const PLUCK_FAST = { arp: '0123210301232103', len: 1 };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 6, 0.75]] };
const PERC = { kick: 'x.......o.......', hat: '....x.......x...' };
const DANCE = { kick: 'x...o...x...o...', hat: '..x...x...x...x.', snare: '....o.......o...' };

const TUNE = [
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'A5', 4], [8, 'G5', 2], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'C5', 4], [4, 'D5', 2], [6, 'E5', 2], [8, 'A4', 8]],
  [[0, 'C5', 2], [2, 'E5', 2], [4, 'G5', 2], [6, 'A5', 2], [8, 'C6', 4], [12, 'A5', 4]],
  [[0, 'G5', 6], [6, 'E5', 2], [8, 'D5', 8]],
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 2], [6, 'G5', 2], [8, 'E5', 4], [12, 'G5', 4]],
  [[0, 'C5', 2], [2, 'D5', 2], [4, 'E5', 4], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'D5', 4], [4, 'E5', 2], [6, 'D5', 2], [8, 'A4', 4], [12, 'C5', 4]],
  [[0, 'C5', 12]],
];
const PROG = ['C6', 'Am7', 'C6', 'Gsus2', 'Am7', 'C6', 'Gsus2', 'C6'];

return {
  id: 'rice-field-morning',
  title: 'Rice Field Morning',
  mood: ['folk', 'sunny'],
  use: 'farm, village, travel map',
  key: 'C major pentatonic',
  bpm: 96,
  humanize: 0.006,
  master: { tone: 8000, drive: 1, duck: 0, reverb: 0.5, reverbTime: 2.2, drumTone: 9000 },
  kit: {
    kick: { from: 110, to: 60, sweep: 0.08, decay: 0.3, level: 1 },
    snare: { freq: 1200, q: 2, level: 0.3, decay: 0.08, body: 300, bodyLevel: 0.15, late: 0 },
    hat: { freq: 4500, level: 0.15, decay: 0.25 },
  },
  instruments: {
    strings: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'square', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.3 }], cutoff: 1600, filterEnv: 3500, filterDecay: 0.06, env: [0.002, 0.4, 0.1, 0.35], level: 0.235, reverb: 0.35 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 500, env: [0.01, 0.4, 0.7, 0.2], level: 0.2 },
    flute: {
      type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], env: [0.04, 0.3, 0.85, 0.2], level: 0.16,
      vibrato: { rate: 5.5, depth: 0.007, delay: 0.25 }, reverb: 0.4, echo: 0.15, gate: 0.94,
    },
  },
  chords: {
    C6: ['C2', 'E3', 'G3', 'A3', 'C4'],
    Am7: ['A1', 'G3', 'C4', 'E4'],
    Gsus2: ['G1', 'D3', 'G3', 'A3', 'D4'],
  },
  sections: [
    { name: 'sunrise', bars: 4, prog: PROG, parts: { strings: PLUCK, bass: BASS } },
    { name: 'tune', bars: 8, prog: PROG, parts: { strings: PLUCK, bass: BASS, flute: { notes: TUNE } }, drums: PERC },
    { name: 'dance', bars: 8, prog: PROG, parts: { strings: PLUCK_FAST, bass: BASS, flute: { notes: TUNE, octave: 1 } }, drums: DANCE },
    { name: 'tune, again', bars: 8, prog: PROG, parts: { strings: PLUCK, bass: BASS, flute: { notes: TUNE } }, drums: PERC },
    { name: 'noon', bars: 4, prog: ['Am7', 'C6', 'Gsus2', 'C6'], parts: { strings: PLUCK, bass: BASS } },
  ],
};

})();

tracks["rice-moon-lam"] = (() => {
// Rice Moon Lam — a slow mor lam (lam toei / lam ploen style): the khaen carries the drone and a flowing melody over
// a gentle ching-chap, with phin ornaments and a soft bass, on a D minor pentatonic. Original tune.

const KHAEN = { comp: [[0, 8, 0.8], [8, 8, 0.7]] };
const DRONE = { notes: [[[0, 'D3', 16, 0.7], [0, 'A3', 16, 0.6]]] };
const PHIN = { arp: '0.1.2.1.0.1.2.3.', len: 1.5, octave: 1 };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 6, 0.8]] };
const SOFT = { hat: 'O...x...O...x...', tom: 'l.......m.......', kick: 'x.......x.......' };

const KHAEN_LINE = [
  [[0, 'A4', 4], [4, 'C5', 2], [6, 'D5', 2], [8, 'F5', 4], [12, 'D5', 4]],
  [[0, 'C5', 4], [4, 'A4', 4], [8, 'G4', 8]],
  [[0, 'D5', 4], [4, 'F5', 2], [6, 'G5', 2], [8, 'A5', 6], [14, 'G5', 2]],
  [[0, 'F5', 4], [4, 'D5', 4], [8, 'C5', 2], [10, 'D5', 2], [12, 'A4', 4]],
];
const PROG = ['Dm', 'C', 'Dm', 'Am'];

return {
  id: 'rice-moon-lam',
  title: 'Rice Moon Lam',
  mood: ['mor lam', 'isan', 'slow'],
  use: 'night paddy fields, quiet village, emotional Isan scene',
  key: 'D minor pentatonic',
  bpm: 88,
  humanize: 0.008,
  master: { tone: 7500, drive: 1.1, duck: 0, reverb: 0.6, reverbTime: 2.6, echoSteps: 3, echoFeedback: 0.3, drumTone: 7500 },
  kit: {
    kick: { from: 90, to: 48, sweep: 0.08, decay: 0.3, level: 0.5 },
    hat: { freq: 6000, level: 0.1, decay: 0.03, open: 0.35 },
    tom: { from: 130, to: 85, decay: 0.3, level: 0.4, skin: 0.15 },
  },
  instruments: {
    khaen: { type: 'synth', oscs: [{ wave: 'pulse25' }, { wave: 'sawtooth', gain: 0.3, detune: 6 }], cutoff: 1700, q: 3, env: [0.06, 0.3, 0.85, 0.2], level: 0.3, vibrato: { rate: 4.8, depth: 0.004, delay: 0.3 }, reverb: 0.5, gate: 0.97, pan: 0.1 },
    drone: { type: 'synth', oscs: [{ wave: 'pulse25' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 1000, q: 3, env: [0.5, 0.5, 0.9, 0.8], level: 0.11 },
    phin: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', detune: 7 }], cutoff: 2200, filterEnv: 4000, filterDecay: 0.04, q: 2.5, env: [0.001, 0.3, 0.15, 0.2], level: 0.26, echo: 0.2, reverb: 0.4, pan: -0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 450, env: [0.02, 0.5, 0.6, 0.3], level: 0.2 },
  },
  chords: {
    Dm: ['D2', 'D3', 'F3', 'A3'],
    C: ['C2', 'C3', 'E3', 'G3'],
    Am: ['A1', 'A2', 'C3', 'E3'],
  },
  sections: [
    { name: 'moonrise', bars: 4, prog: PROG, parts: { khaen: KHAEN, drone: DRONE } },
    { name: 'lam', bars: 8, prog: PROG, parts: { khaen: KHAEN, drone: DRONE, bass: BASS, phin: PHIN } , drums: SOFT },
    { name: 'khaen sings', bars: 8, prog: PROG, parts: { khaen: KHAEN_LINE.length ? { notes: KHAEN_LINE } : KHAEN, drone: DRONE, bass: BASS, phin: PHIN }, drums: SOFT },
  ],
};

})();

tracks["rooftop-jazz"] = (() => {
// Rooftop Jazz — swing trio in Bb. 12 steps per bar is a triplet grid, so every off-beat swings.
// The engine counts 16th steps, so bpm 160 here plays as a swung 120.

const PIANO = { comp: [[0, 2, 0.75], [5, 1, 0.6]], strum: 0.01 };
const RIDE = { hat: 'x..X.xx..X.x', kick: 'o..o..o..o..', snare: '.....o.....o' };
const NO_RIDE = { hat: 'x.....x.....', kick: 'o.....o.....' };

// walking bass, one written bar per chord: quarter notes on the beats (steps 0, 3, 6, 9)
const walk = (...n) => n.map((note, i) => [i * 3, note, 3, i === 0 ? 1 : 0.8]);
const WALK = [
  walk('Bb1', 'D2', 'F2', 'A2'),
  walk('G1', 'B1', 'D2', 'Db2'),
  walk('C2', 'D2', 'Eb2', 'E2'),
  walk('F1', 'A1', 'C2', 'C#2'),
  walk('D2', 'F2', 'A2', 'Ab2'),
  walk('G1', 'B1', 'D2', 'Db2'),
  walk('C2', 'D2', 'Eb2', 'E2'),
  walk('F2', 'Eb2', 'C2', 'A1'),
];
const HEAD = [
  [[0, 'D5', 2], [2, 'F5', 1], [3, 'A5', 5], [9, 'G5', 3]],
  [[0, 'F5', 2], [2, 'D5', 1], [3, 'B4', 6], [9, 'D5', 3]],
  [[0, 'Eb5', 2], [2, 'G5', 1], [3, 'Bb5', 3], [6, 'A5', 2], [8, 'G5', 1], [9, 'Eb5', 3]],
  [[0, 'F5', 6], [6, 'Eb5', 2], [8, 'C5', 1], [9, 'A4', 3]],
  [[0, 'C5', 2], [2, 'D5', 1], [3, 'F5', 3], [6, 'A5', 6]],
  [[0, 'G5', 2], [2, 'F5', 1], [3, 'D5', 3], [6, 'B4', 6]],
  [[0, 'C5', 2], [2, 'Eb5', 1], [3, 'G5', 2], [5, 'Bb5', 4], [9, 'A5', 3]],
  [[0, 'G5', 2], [2, 'F5', 1], [3, 'Eb5', 3], [6, 'C5', 6]],
];
const PROG = ['Bbmaj7', 'G7', 'Cm7', 'F7', 'Dm7', 'G7', 'Cm7', 'F7'];

return {
  id: 'rooftop-jazz',
  title: 'Rooftop Jazz',
  mood: ['jazz', 'swing'],
  use: 'lounge, detective, level map',
  key: 'Bb major',
  bpm: 160,
  displayBpm: 120,
  stepsPerBar: 12,
  humanize: 0.006,
  master: { tone: 6500, drive: 1.1, duck: 0, reverb: 0.4, reverbTime: 1.6, drumTone: 9000 },
  kit: {
    kick: { from: 80, to: 50, sweep: 0.05, decay: 0.18, level: 0.6 },
    snare: { freq: 2500, q: 0.4, level: 0.18, decay: 0.12, body: 180, bodyLevel: 0.04, late: 0 },
    hat: { freq: 5500, level: 0.14, decay: 0.22 },
  },
  instruments: {
    piano: { type: 'epiano', level: 0.18, index: 1.6, decay: 0.35, sustain: 0.25, reverb: 0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.6 }], cutoff: 700, filterEnv: 400, filterDecay: 0.05, env: [0.005, 0.25, 0.5, 0.08], level: 0.23, gate: 0.9 },
    vibes: { type: 'epiano', ratio: 4, index: 0.6, decay: 0.6, sustain: 0.3, release: 0.5, level: 0.29, tremolo: 0.2, tremoloRate: 5.5, reverb: 0.4 },
  },
  chords: {
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4'],
    G7: ['G1', 'F3', 'B3', 'E4'],
    Cm7: ['C2', 'Bb3', 'Eb4', 'G4'],
    F7: ['F1', 'A3', 'Eb4', 'G4'],
    Dm7: ['D2', 'C4', 'F4', 'A4'],
  },
  sections: [
    { name: 'count in', bars: 4, prog: ['Cm7', 'F7', 'Cm7', 'F7'], parts: { piano: PIANO, bass: { notes: [WALK[2], WALK[3]] } }, drums: NO_RIDE },
    { name: 'head', bars: 8, prog: PROG, parts: { piano: PIANO, bass: { notes: WALK }, vibes: { notes: HEAD } }, drums: RIDE },
    { name: 'piano chorus', bars: 8, prog: PROG, parts: { piano: { comp: [[0, 2, 0.8], [5, 1, 0.65], [8, 1, 0.55], [11, 1, 0.6]], strum: 0.01 }, bass: { notes: WALK } }, drums: RIDE },
    { name: 'head, again', bars: 8, prog: PROG, parts: { piano: PIANO, bass: { notes: WALK }, vibes: { notes: HEAD } }, drums: RIDE },
    { name: 'tag', bars: 4, prog: ['Cm7', 'F7', 'Bbmaj7', 'Bbmaj7'], parts: { piano: { comp: [[0, 11, 0.7]] }, bass: { notes: [WALK[2], walk('F1', 'A1', 'C2', 'A1'), [[0, 'Bb1', 12, 1]], [[0, 'Bb1', 12, 0.01]]] } }, drums: NO_RIDE },
  ],
};

})();

tracks["rooftop-tea"] = (() => {
// Rooftop Tea — lofi in C major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a vibes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Cmaj9', 'Am9', 'Fmaj9', 'G9'];
const PROG_B = ['Dm9', 'G9', 'Cmaj9', 'Am9', 'Fmaj9', 'Em7', 'Dm9', 'G9'];

const THEME = [
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'B5', 4], [4, 'A5', 4], [8, 'E5', 8]],
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'F5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'B5', 8]],
];
const BRIDGE = [
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'B5', 4], [4, 'G5', 4], [8, 'D5', 8]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'C6', 4], [4, 'A5', 4], [8, 'E5', 8]],
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'F5', 8]],
  [[0, 'B5', 4], [4, 'G5', 4], [8, 'E5', 8]],
  [[0, 'A5', 4], [4, 'F5', 4], [8, 'D5', 8]],
  [[0, 'G5', 8], [8, 'B5', 8]],
];

return {
  id: 'rooftop-tea',
  title: 'Rooftop Tea',
  mood: ['lofi', 'airy'],
  use: 'afternoon break, city rooftop, friendly menu',
  key: 'C major',
  bpm: 79,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.35, tone: 5300, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.244, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    Am9: ['A1', 'G3', 'C4', 'E4', 'B4'],
    Fmaj9: ['F1', 'E3', 'G3', 'A3', 'C4'],
    G9: ['G1', 'F3', 'B3', 'D4', 'A4'],
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    Em7: ['E2', 'D3', 'G3', 'B3', 'D4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["salt-and-rope"] = (() => {
// Salt and Rope — a sea shanty in D minor, 6/8 (12 steps): stomp-and-clap, concertina chords, a fiddle tune, a low "crew" drone.

const SQUEEZE = { comp: [[0, 3, 0.9], [6, 3, 0.7]] };
const BASS = { line: [[0, 0, 5, 1], [6, 7, 5, 0.8]] };
const DECK = { kick: 'X.....X.....', clap: '...X.....X..', tom: '............' };
const CREW = { comp: [[0, 12, 0.8]] };

const TUNE = [
  [[0, 'A4', 2], [2, 'D5', 2], [4, 'D5', 2], [6, 'D5', 3], [9, 'E5', 1], [10, 'F5', 2]],
  [[0, 'E5', 2], [2, 'C5', 2], [4, 'C5', 2], [6, 'C5', 4], [10, 'A4', 2]],
  [[0, 'Bb4', 2], [2, 'D5', 2], [4, 'F5', 2], [6, 'A5', 4], [10, 'F5', 2]],
  [[0, 'E5', 2], [2, 'D5', 2], [4, 'C#5', 2], [6, 'D5', 6]],
];
const PROG = ['Dm', 'C', 'Bb', 'Dm', 'Dm', 'C', 'A', 'Dm'];

return {
  id: 'salt-and-rope',
  title: 'Salt and Rope',
  mood: ['sea shanty', 'rowdy'],
  use: 'pirate ship, harbour tavern, sailing map',
  key: 'D minor',
  bpm: 84,
  displayBpm: 112,
  stepsPerBar: 12,
  humanize: 0.008,
  master: { tone: 7500, drive: 1.2, duck: 0, reverb: 0.5, reverbTime: 1.8, drumTone: 6000 },
  kit: {
    kick: { from: 80, to: 42, sweep: 0.08, decay: 0.3, level: 0.85 },
    clap: { freq: 1200, level: 0.4, decay: 0.12 },
  },
  instruments: {
    squeeze: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'square', detune: 6, gain: 0.5 }], cutoff: 1600, env: [0.03, 0.2, 0.8, 0.08], level: 0.17, tremolo: 0.2, tremoloRate: 6, reverb: 0.3, pan: -0.25 },
    crew: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.6 }], cutoff: 700, env: [0.2, 0.5, 0.8, 0.4], level: 0.06, vibrato: { rate: 4.5, depth: 0.005, delay: 0.2 }, reverb: 0.5 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 600, env: [0.01, 0.3, 0.6, 0.12], level: 0.17 },
    fiddle: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 6, gain: 0.6 }], cutoff: 2600, q: 1.5, env: [0.03, 0.2, 0.85, 0.08], level: 0.35, vibrato: { rate: 6, depth: 0.007, delay: 0.12 }, reverb: 0.4, gate: 0.92, pan: 0.2 },
  },
  chords: {
    Dm: ['D2', 'D3', 'F3', 'A3'],
    C: ['C2', 'C3', 'E3', 'G3'],
    Bb: ['Bb1', 'D3', 'F3', 'Bb3'],
    A: ['A1', 'C#3', 'E3', 'A3'],
  },
  sections: [
    { name: 'haul away', bars: 4, prog: ['Dm', 'C', 'A', 'Dm'], parts: { crew: CREW, bass: BASS }, drums: DECK },
    { name: 'verse', bars: 8, prog: PROG, parts: { squeeze: SQUEEZE, crew: CREW, bass: BASS, fiddle: { notes: TUNE } }, drums: DECK },
    { name: 'all hands', bars: 8, prog: PROG, parts: { squeeze: SQUEEZE, crew: CREW, bass: BASS, fiddle: { notes: TUNE, octave: 1 } }, drums: { ...DECK, tom: 'l.....l..l..' } },
  ],
};

})();

tracks["sand-kings"] = (() => {
// Sand Kings — desert theme on E Phrygian dominant (E F G# A B C D). Plucked oud, darbuka, drone, breathy ney.

const DRONE = { comp: [[0, 16, 0.8]] };
const OUD = { arp: ['0.1.2.1.0.1.3.1.', '0.2.1.2.0.1.2.3.'], len: 1.1 };
const BASS = { line: [[0, 0, 6, 1], [8, 0, 4, 0.8], [12, 7, 4, 0.7]] };
// maqsum: doum . tek . . . tek . doum . . . tek . . .
const DARBUKA = { tom: ['l.h...h.l...h...', 'l.h.h.h.l.l.h.hh'], hat: '..x...x...x...x.' };

const NEY = [
  [[0, 'E5', 4], [4, 'F5', 2], [6, 'G#5', 2], [8, 'A5', 4], [12, 'G#5', 4]],
  [[0, 'F5', 2], [2, 'G#5', 2], [4, 'A5', 2], [6, 'B5', 2], [8, 'C6', 4], [12, 'B5', 4]],
  [[0, 'A5', 2], [2, 'G#5', 2], [4, 'F5', 4], [8, 'E5', 8]],
  [[0, 'G#5', 4], [4, 'F5', 4], [8, 'E5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'A5', 8]],
  [[0, 'C6', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'G#5', 4], [12, 'A5', 4]],
  [[0, 'B5', 2], [2, 'A5', 2], [4, 'G#5', 2], [6, 'F5', 2], [8, 'E5', 8]],
  [[0, 'E5', 16]],
];
const PROG = ['E', 'F', 'E', 'E', 'Dm', 'F', 'E', 'E'];

return {
  id: 'sand-kings',
  title: 'Sand Kings',
  mood: ['desert', 'mystic'],
  use: 'desert, ruins, bazaar, tomb',
  key: 'E Phrygian dominant',
  bpm: 92,
  humanize: 0.006,
  master: { tone: 7500, drive: 1.2, duck: 0, reverb: 0.7, reverbTime: 3, echoSteps: 3, drumTone: 9000 },
  kit: {
    tom: { from: 150, to: 85, decay: 0.3, level: 0.55, skin: 0.25 },
    hat: { freq: 6000, level: 0.06, decay: 0.04 },
  },
  instruments: {
    drone: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }], cutoff: 600, env: [1.5, 1, 0.9, 2], level: 0.06, reverb: 0.6 },
    oud: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.35 }], cutoff: 1300, filterEnv: 2800, filterDecay: 0.05, q: 2, env: [0.002, 0.25, 0.1, 0.2], level: 0.35, reverb: 0.3, pan: -0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 450, env: [0.01, 0.4, 0.7, 0.2], level: 0.17 },
    ney: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.2 }], env: [0.12, 0.4, 0.85, 0.3], level: 0.17, vibrato: { rate: 5, depth: 0.01, delay: 0.35 }, reverb: 0.7, echo: 0.25, gate: 0.96 },
  },
  chords: {
    E: ['E2', 'E3', 'G#3', 'B3'],
    F: ['F2', 'F3', 'A3', 'C4'],
    Dm: ['D2', 'D3', 'F3', 'A3'],
  },
  sections: [
    { name: 'dunes', bars: 4, prog: ['E', 'F', 'E', 'E'], parts: { drone: DRONE, oud: OUD } },
    { name: 'caravan', bars: 8, prog: PROG, parts: { drone: DRONE, oud: OUD, bass: BASS, ney: { notes: NEY } }, drums: DARBUKA },
    { name: 'bazaar', bars: 8, prog: PROG, parts: { oud: { arp: '0123210301232103', len: 0.9 }, bass: BASS }, drums: DARBUKA },
    { name: 'caravan, again', bars: 8, prog: PROG, parts: { drone: DRONE, oud: OUD, bass: BASS, ney: { notes: NEY } }, drums: DARBUKA },
    { name: 'mirage', bars: 4, prog: ['E', 'F', 'E', 'E'], parts: { drone: DRONE, ney: { notes: [[[0, 'E5', 16]], [[0, 'F5', 16]], [[0, 'G#5', 8], [8, 'F5', 8]], [[0, 'E5', 16]]] } } },
  ],
};

})();

tracks["saw-u-river"] = (() => {
// Saw U River — a lament for the saw u (bowed Thai fiddle) with a sliding bow, a khim answering and a khlui echo, in E minor pentatonic. The notes are original.

const THEME = [
  [[0,  'B4',  6],  [6,  'D5',  2],  [8,  'E5',  8]],
  [[0,  'D5',  4],  [4,  'B4',  4],  [8,  'A4',  8]],
  [[0,  'G4',  4],  [4,  'B4',  4],  [8,  'E5',  4],  [12,  'D5',  4]],
  [[0,  'B4',  6],  [6,  'A4',  2],  [8,  'B4',  8]],
];

const ANSWER = [
  [[0,  'E5',  4],  [4,  'G5',  4],  [8,  'B5',  8]],
  [[0,  'A5',  4],  [4,  'G5',  4],  [8,  'E5',  8]],
  [[0,  'D5',  4],  [4,  'E5',  4],  [8,  'G5',  4],  [12,  'E5',  4]],
  [[0,  'B4',  16]],
];

const KHIM = { arp: '0.1.2.1.0.1.2.1.', len: 1.2, octave: 1 };

const DRONE = { comp: [[0, 16, 0.8]] };

const CHING = { hat: '....O.......O...' };

const PROG = ['Em', 'D', 'Em', 'Am'];

return {
  id: 'saw-u-river',
  title: 'Saw U River',
  mood: ['thai classical', 'melancholy'],
  use: 'river at dusk, farewell scene, sad village',
  key: 'E minor pentatonic',
  bpm: 66,
  humanize: 0.006,
  master: { tone: 9000, drive: 1.1, duck: 0, reverb: 0.55, reverbTime: 2.2, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 55, sweep: 0.06, decay: 0.25, level: 0.5 },
    hat: { freq: 6500, level: 0.09, decay: 0.03, open: 0.5 },
    tom: { from: 130, to: 95, decay: 0.25, level: 0.45, skin: 0.2 },
  },
  instruments: {
    sawu: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.5 }], cutoff: 1400, q: 1.5, env: [0.06, 0.3, 0.8, 0.25], level: 0.27, vibrato: { rate: 5.5, depth: 0.012, delay: 0.25 }, glide: { from: -1.5, time: 0.07 }, breath: { level: 0.02, freq: 2, q: 1 }, reverb: 0.45, gate: 0.95 },
    khim: { type: 'epiano', ratio: 3, index: 0.9, decay: 0.5, sustain: 0.05, release: 0.4, level: 0.32, reverb: 0.4, echo: 0.2, roll: 0.11, rollVel: 0.55 },
    khlui: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: 1, gain: 0.12 }], cutoff: 3500, env: [0.06, 0.2, 0.85, 0.2], level: 0.2, vibrato: { rate: 5.2, depth: 0.006, delay: 0.35 }, breath: { level: 0.06, freq: 3, q: 3 }, reverb: 0.5, echo: 0.2, gate: 0.95 },
    drone: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: -1, gain: 0.6 }], cutoff: 700, env: [1.2, 1, 0.9, 1.5], level: 0.07, reverb: 0.5 },
  },
  chords: {
    Em: ['E2',  'B3',  'E4',  'G4'],
    D: ['D2',  'A3',  'D4',  'E4'],
    Am: ['A1',  'E4',  'A4',  'B4'],
  },
  sections: [
    { name: 'mist', bars: 4, prog: PROG, parts: { khim: KHIM, drone: DRONE } },
    { name: 'lament', bars: 8, prog: PROG, parts: { sawu: { notes: THEME }, khim: KHIM, drone: DRONE } },
    { name: 'reply', bars: 8, prog: PROG, parts: { sawu: { notes: ANSWER }, khlui: { notes: THEME, octave: 1 }, khim: KHIM, drone: DRONE }, drums: CHING },
    { name: 'farewell', bars: 4, prog: PROG, parts: { sawu: { notes: THEME }, drone: DRONE } },
  ],
};

})();

tracks["second-blanket"] = (() => {
// Second Blanket — a sleepy lofi tune in B minor: electric piano, vibraphone, wooden flute, upright bass and dusty drums at half speed.

// a bar is 'note/length ...': '.' rests, '!' is louder, '-' softer, '/4+8' rings on 8 steps into the next bar
const line = (steps, vel, ...bars) => bars.map(b => {
  let at = 0;
  const out = [];
  for (const x of b.split(' ')) {
    const [, note, len, over, mark] = /^([^/]+)\/(\d+)(?:\+(\d+))?([!-]?)$/.exec(x);
    if (note !== '.') out.push([at, note, +len + +(over || 0), vel + (mark === '!' ? 0.15 : mark === '-' ? -0.18 : 0)]);
    at += +len;
  }
  if (at !== steps) throw new Error('Bar is ' + at + ' steps, not ' + steps + ': ' + b);
  return out;
});

const VOICE = { G: 'F#3 A3 B3 D4', Fs: 'E3 A3 C#4', Em: 'D3 G3 B3 E4', A: 'G3 C#4 F#4', FsAlt: 'E3 A#3 D4', Bm: 'D3 A3 C#4 F#4', Am: 'G3 C4 E4', D: 'F#3 C4 E4' };
const roll = (at, name, len, vel) => VOICE[name].split(' ').map((n, k) => [at + k * 0.11, n, len, vel - k * 0.02]);
const comp = (...bars) => bars.map((b, i) => {
  const [x, y] = b.split(' ');
  return [...roll(0, x, y ? 7 : 9, 0.68), ...roll(y ? 8 : i % 2 ? 11 : 10, y || x, y ? 7 : 4, 0.48)];
});
const KEYS_A = comp('G', 'Fs', 'Em', 'A', 'G', 'FsAlt', 'Bm', 'Am D');
const KEYS_B = comp('Em', 'Fs', 'G', 'A', 'Em', 'FsAlt', 'Bm', 'Bm');
const BASS_A = line(16, 0.8,
  'G1/7 D2/3- G1/4 A1/2-', 'F#1/7 C#2/3- F#1/4 F1/2-', 'E1/7 B1/3- E2/4 G1/2-', 'A1/7 E2/3- A1/4 G#1/2-',
  'G1/7 D2/3- G1/6', 'F#1/7 A#1/3- E2/4 F#1/2-', 'B1/7 F#1/3- B1/6', 'A1/8 D2/6 G#1/2-');
const BASS_B = line(16, 0.8,
  'E1/10 B1/6-', 'F#1/10 C#2/6-', 'G1/10 D2/6-', 'A1/10 E2/4- C#2/2-', 'E1/10 B1/6-', 'F#1/10 A#1/6-', 'B1/10 F#1/6-', 'B1/7 A1/3- F#1/6-');
const VIBES = line(16, 0.7,
  './4 B4/2 D5/2 F#5/6! E5/2-', 'C#5/10 A4/3- B4/3-', 'D5/3 B4/1- G4/4 F#4/8', './4 E4/2- F#4/2 B4/4 C#5/4',
  './4 B4/2 D5/2 F#5/4 A5/4!', 'F#5/3 E5/1- D5/4 A#4/8', 'C#5/3 D5/1- F#5/4! B4/8', 'E5/4 C5/4 B4/4 A4/4-');
const FLUTE = line(16, 0.65,
  'B5/6! A5/2- F#5/8', 'E5/4 A5/4 C#6/8!', 'B5/6 A5/2- D5/8', 'E5/4 F#5/4 B5/8!',
  'G5/4 F#5/2- E5/2 B5/8!', 'A#5/6 F#5/2- E5/4 D5/4-', 'C#5/4 E5/4 F#5/8', 'B4/12 ./4');
const STARS = line(16, 0.4, './10 E5/2 B5/4', './16', './10 F#5/2 B5/4', './16', './10 E5/2 G5/4', './16', './10 A5/2 F#5/4', './8 D5/2 F#5/2 A5/4');
const BEAT = {
  kick: ['X.........x.....', 'X......x..x.....', 'X.........x...o.', 'X..x......x.....'],
  snare: ['........X.....o.', '........X.......', '........X..o....', '.......oX.....o.'],
  hat: ['x...x.o.x...x...', 'x...x...x.o.x.x.'],
};

return {
  id: 'second-blanket',
  title: 'Second Blanket',
  mood: ['lofi', 'sleepy'],
  use: 'winter bedroom, save point, reading late, falling asleep to a menu',
  key: 'B minor',
  bpm: 74,
  swing: 0.28,
  humanize: 0.004,
  feel: { snare: 0.02, hat: -0.003, loose: 0.005 },
  master: { wobble: true, crackle: 0.09, tone: 5600, drive: 1.2, duck: 0.68, reverb: 1.3, reverbTime: 2.2, reverbDamp: 1, echoSteps: 3, echoFeedback: 0.32, drumTone: 5200, level: 0.95 },
  kit: { dusty: true, kick: { level: 0.33 }, snare: { level: 0.38, room: 0.35, tune: 0.94 }, hat: { level: 0.11 } },
  instruments: {
    keys: { type: 'tine', level: 0.42, bark: 0.8, bell: 0.05, cutoff: 3000, release: 0.2, loose: 0.007, late: 0.008, autopan: 0.35, autopanRate: 0.9, reverb: 0.25, duck: true },
    vibes: { type: 'mallet', modes: [[1, 1, 1.4], [4, 0.14, 0.4], [10.2, 0.025, 0.08]], stick: 0.12, level: 0.56, cutoff: 5000, release: 0.35, tremolo: 0.22, tremoloRate: 4.2, loose: 0.008, late: 0.014, pan: 0.2, reverb: 0.5, echo: 0.15, duck: true },
    flute: { type: 'wind', roll: 1.15, air: 0.2, vib: 10, vibRate: 4.6, attack: 0.09, level: 0.37, cutoff: 4500, release: 0.12, late: 0.015, loose: 0.01, pan: -0.15, reverb: 0.7, echo: 0.12 },
    bass: { type: 'pluck', level: 0.42, damp: 0.46, bright: 0.18, pick: 0.35, ring: 2.6, cutoff: 850, release: 0.07, loose: 0.004, late: 0.008, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.3]], finger: 0.3 },
  },
  chords: {},
  sections: [
    { name: 'cold floor', bars: 4, tone: 1400, toneTime: 0.02, parts: { keys: { notes: KEYS_A.slice(4) } } },
    { name: 'first blanket', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, vibes: { notes: VIBES } }, drums: BEAT },
    { name: 'breathing', bars: 8, parts: { keys: { notes: KEYS_B }, bass: { notes: BASS_B }, flute: { notes: FLUTE }, vibes: { notes: STARS } }, drums: { hat: BEAT.hat, rim: '........x.......' } },
    { name: 'second blanket', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, vibes: { notes: VIBES } }, drums: BEAT, fill: { snare: '........X..o.oxx' } },
    { name: 'breathing, deeper', bars: 8, parts: { keys: { notes: KEYS_B }, bass: { notes: BASS_B }, flute: { notes: FLUTE }, vibes: { notes: STARS } }, drums: BEAT },
    { name: 'asleep', bars: 4, tone: 1200, toneTime: 4, parts: { keys: { notes: KEYS_A.slice(0, 4) }, vibes: { notes: VIBES.slice(0, 4) } } },
  ],
};

})();

tracks["shadow-vent"] = (() => {
// Shadow Vent — stealth in E minor: muted pizzicato pulse, a low tense pad, ticking hats, sparse bass hits, a vibraphone motif.

const PIZZ = { arp: '0.0.1.0.0.0.2.0.', len: 0.6 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 2, 1], [10, 0, 2, 0.7]] };
const TICK = { hat: 'x.xx.x.xx.x.xx.x', kick: 'x.........x.....' };

const VIBES = [
  [[0, 'B4', 2], [4, 'G5', 2], [8, 'F#5', 4]],
  [[0, 'E5', 2], [6, 'D5', 2], [8, 'C5', 6]],
  [[0, 'B4', 2], [4, 'G5', 2], [8, 'A#5', 4]],
  [[0, 'B5', 8]],
];
const PROG = ['Em', 'Cmaj7', 'Em', 'B7'];

return {
  id: 'shadow-vent',
  title: 'Shadow Vent',
  mood: ['stealth', 'tense'],
  use: 'sneaking, infiltration, guard patrols',
  key: 'E minor',
  bpm: 96,
  humanize: 0.004,
  master: { tone: 6500, drive: 1.2, duck: 0, reverb: 0.6, reverbTime: 2.4, echoSteps: 3, echoFeedback: 0.35, drumTone: 9000 },
  kit: {
    kick: { from: 70, to: 40, sweep: 0.08, decay: 0.3, level: 1 },
    hat: { freq: 8000, level: 0.1, decay: 0.02 },
  },
  instruments: {
    pizz: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 1200, filterEnv: 1500, filterDecay: 0.03, env: [0.002, 0.1, 0.05, 0.06], level: 0.5, pan: -0.2 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth', detune: 12 }], cutoff: 600, q: 2, env: [1.5, 1, 0.8, 1.5], level: 0.07, reverb: 0.6 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 300, env: [0.005, 0.4, 0.2, 0.3], level: 0.44 },
    vibes: { type: 'epiano', ratio: 4, index: 0.5, decay: 1.2, sustain: 0.15, release: 0.8, level: 0.31, tremolo: 0.3, tremoloRate: 5, reverb: 0.5, echo: 0.4, pan: 0.2 },
  },
  chords: {
    Em: ['E1', 'E3', 'G3', 'B3'],
    Cmaj7: ['C2', 'E3', 'G3', 'B3'],
    B7: ['B1', 'D#3', 'A3', 'B3'],
  },
  sections: [
    { name: 'lights off', bars: 4, prog: PROG, parts: { pad: PAD, bass: BASS }, drums: { hat: TICK.hat } },
    { name: 'crawl', bars: 8, prog: PROG, parts: { pizz: PIZZ, pad: PAD, bass: BASS }, drums: TICK },
    { name: 'close call', bars: 8, prog: PROG, parts: { pizz: PIZZ, pad: PAD, bass: BASS, vibes: { notes: VIBES } }, drums: TICK },
  ],
};

})();

tracks["shibuya-nights"] = (() => {
// Shibuya Nights — city-pop lofi in F major: lush maj9 Rhodes, a bouncing bass, a soft synth lead and an eight-bar turnaround through Em7 and C7.

const KEYS = { comp: [[0, 3, 0.8], [3, 1, 0.5], [6, 2, 0.7], [10, 3, 0.7], [14, 1, 0.5]], strum: 0.012 };
const BASS = { line: [[0, 0, 3, 1], [4, 0, 1, 0.6], [6, 12, 2, 0.8], [8, 7, 3, 0.8], [12, 0, 2, 0.7], [14, 5, 2, 0.6]] };
const LEAD = [
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'F5', 2], [8, 'C5', 8]],
  [[0, 'B4', 4], [4, 'D5', 4], [8, 'G5', 6], [14, 'F#5', 2]],
  [[0, 'E5', 4], [4, 'A5', 4], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'F5', 6], [6, 'E5', 2], [8, 'D5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'Bb5', 6], [14, 'A5', 2]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'Bb4', 4], [12, 'C5', 4]],
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 4], [8, 'G5', 4], [12, 'F5', 4]],
  [[0, 'E5', 8], [8, 'G5', 4], [12, 'Bb5', 4]],
];
const GROOVE = { kick: 'X.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' };
const FILL = { snare: '....x.....x.xxxx' };
const PROG = ['Fmaj9', 'Em7', 'Am7', 'Dm9', 'Gm9', 'C7', 'Fmaj9', 'C7'];

return {
  id: 'shibuya-nights',
  title: 'Shibuya Nights',
  mood: ['lofi', 'japanese'],
  use: 'neon city, night taxi, retro shop, 80s-style drive',
  key: 'F major',
  bpm: 98,
  swing: 0.18,
  humanize: 0.01,
  master: { wobble: true, crackle: 0.25, tone: 6500, drive: 1.3, duck: 0.35, reverb: 0.45, reverbTime: 1.8, echoSteps: 3, drumTone: 7500 },
  kit: {
    kick: { from: 105, to: 48, sweep: 0.08, decay: 0.28, level: 0.8 },
    snare: { freq: 2400, q: 0.6, level: 0.35, decay: 0.14, body: 200, bodyLevel: 0.15, late: 0.008 },
    hat: { freq: 7500, level: 0.08, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.1, sustain: 0.25, release: 0.35, level: 0.17, tremolo: 0.2, tremoloRate: 4, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.4 }, { wave: 'sine' }], cutoff: 600, filterEnv: 500, filterDecay: 0.08, env: [0.005, 0.2, 0.55, 0.06], level: 0.26 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }], cutoff: 1800, filterEnv: 800, filterDecay: 0.3, env: [0.03, 0.2, 0.7, 0.25], level: 0.24, vibrato: { rate: 5, depth: 0.006, delay: 0.3 }, reverb: 0.4, echo: 0.25, gate: 0.92, duck: true },
  },
  chords: {
    Fmaj9: ['F2', 'A3', 'C4', 'E4', 'G4'],
    Em7: ['E2', 'G3', 'B3', 'D4', 'G4'],
    Am7: ['A1', 'G3', 'C4', 'E4', 'G4'],
    Dm9: ['D2', 'C4', 'E4', 'F4', 'A4'],
    Gm9: ['G1', 'F3', 'A3', 'Bb3', 'D4'],
    C7: ['C2', 'Bb3', 'E4', 'G4', 'Bb4'],
  },
  sections: [
    { name: 'neon', bars: 4, prog: PROG.slice(0, 4), parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS }, drums: GROOVE, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, lead: { notes: LEAD } }, drums: GROOVE, fill: FILL },
    { name: 'theme, higher', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, lead: { notes: LEAD, octave: 1 } }, drums: GROOVE, fill: FILL },
    { name: 'taillights', bars: 4, prog: PROG.slice(0, 4), parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["skankin-pier"] = (() => {
// Skankin' Pier — fast ska in Bb: upstroke guitar and organ on every off-beat, a walking bass, a horn section melody.

const UPS = { comp: [[2, 1, 0.9], [6, 1, 0.8], [10, 1, 0.9], [14, 1, 0.8]] };
const BASS = { line: '0.4.7.9.c.9.7.4.', len: 1.6 };
const DRUMS = { kick: 'X.......X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const FILL = { snare: '....X...X.XXXXXX', crash: '................' };

const HORNS = [
  [[0, 'F5', 2], [2, 'D5', 2], [4, 'Bb4', 2], [6, 'D5', 2], [8, 'F5', 4], [12, 'G5', 2], [14, 'F5', 2]],
  [[0, 'Eb5', 4], [4, 'G5', 4], [8, 'Bb5', 6], [14, 'A5', 2]],
  [[0, 'G5', 2], [2, 'F5', 2], [4, 'D5', 2], [6, 'Bb4', 2], [8, 'C5', 4], [12, 'D5', 4]],
  [[0, 'C5', 2], [2, 'D5', 2], [4, 'F5', 2], [6, 'A5', 2], [8, 'Bb5', 8]],
];
const PROG = ['Bb', 'Eb', 'Gm', 'F'];

return {
  id: 'skankin-pier',
  title: "Skankin' Pier",
  mood: ['ska', 'upbeat'],
  use: 'arcade pier, minigame, cheerful chase',
  key: 'Bb major',
  bpm: 152,
  humanize: 0.003,
  master: { tone: 9000, drive: 1.3, duck: 0, reverb: 0.35, reverbTime: 1.5, drumTone: 10000 },
  kit: {
    kick: { from: 110, to: 48, sweep: 0.05, decay: 0.22, level: 0.85 },
    snare: { freq: 2200, q: 1, level: 0.45, decay: 0.1, body: 240, bodyLevel: 0.2, late: 0 },
    hat: { freq: 7500, level: 0.08, decay: 0.03 },
  },
  instruments: {
    guitar: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 2400, filterEnv: 1500, filterDecay: 0.03, env: [0.002, 0.06, 0.2, 0.03], level: 0.3, pan: 0.3 },
    organ: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.5 }, { wave: 'square', octave: 1, gain: 0.08 }], env: [0.004, 0.1, 0.6, 0.03], level: 0.14, pan: -0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.8 }], cutoff: 700, env: [0.005, 0.2, 0.6, 0.05], level: 0.125 },
    horns: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }, { wave: 'sawtooth', octave: -1, gain: 0.5 }], cutoff: 2200, filterEnv: 1500, filterDecay: 0.1, env: [0.02, 0.2, 0.8, 0.1], level: 0.22, reverb: 0.3, gate: 0.88 },
  },
  chords: {
    Bb: ['Bb1', 'Bb3', 'D4', 'F4'],
    Eb: ['Eb2', 'Bb3', 'Eb4', 'G4'],
    Gm: ['G1', 'Bb3', 'D4', 'G4'],
    F: ['F1', 'A3', 'C4', 'F4'],
  },
  sections: [
    { name: 'pick-up', bars: 4, prog: PROG, parts: { guitar: UPS, bass: { line: BASS.line, len: 1.6 } }, drums: DRUMS, fill: FILL },
    { name: 'horns', bars: 8, prog: PROG, parts: { guitar: UPS, organ: UPS, bass: BASS, horns: { notes: HORNS } }, drums: DRUMS, fill: FILL },
    { name: 'organ break', bars: 4, prog: PROG, parts: { organ: { comp: [[2, 1, 1], [6, 1, 0.9], [10, 1, 1], [12, 1, 0.8], [14, 1, 0.9]] }, bass: BASS }, drums: { kick: DRUMS.kick, hat: DRUMS.hat } },
    { name: 'horns, again', bars: 8, prog: PROG, parts: { guitar: UPS, organ: UPS, bass: BASS, horns: { notes: HORNS, octave: 1 } }, drums: DRUMS, fill: FILL },
  ],
};

})();

tracks["sky-lantern"] = (() => {
// Sky Lantern — uplifting trance in E minor: rolling bass, 16th arpeggios, a long riser and a soaring supersaw lead.

const LEAD = [
  [[0, 'B5', 4], [4, 'G5', 2], [6, 'E5', 2], [8, 'B5', 4], [12, 'D6', 4]],
  [[0, 'C6', 4], [4, 'G5', 2], [6, 'E5', 2], [8, 'C6', 4], [12, 'E6', 4]],
  [[0, 'D6', 4], [4, 'B5', 2], [6, 'G5', 2], [8, 'D6', 4], [12, 'G6', 4]],
  [[0, 'A5', 4], [4, 'F#5', 2], [6, 'D5', 2], [8, 'A5', 4], [12, 'D6', 4]],
];
const ARP = { arp: '0123210123210123', len: 0.6, octave: 1 };
const PAD = { comp: [[0, 16, 0.8]] };
const BASS = { line: '.000.000.000.000', len: 0.8 };
const FOUR = { kick: 'X...X...X...X...', hat: '..O...O...O...O.', clap: '....x.......x...' };
const BUILD = { snare: ['x...............', 'x.......x.......', 'x...x...x...x...', 'x.x.x.x.xxxxxxxx'], riser: ['X...............', '................', '................', '................'] };
const DROP = { ...FOUR, crash: ['X...............', '................', '................', '................'] };
const PROG = ['Em', 'C', 'G', 'D'];

return {
  id: 'sky-lantern',
  title: 'Sky Lantern',
  mood: ['EDM', 'trance'],
  use: 'ascent, festival finale, flying level',
  key: 'E minor',
  bpm: 138,
  humanize: 0,
  master: { tone: 12000, drive: 1.5, duck: 0.3, reverb: 0.55, reverbTime: 2.6, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 44, sweep: 0.05, decay: 0.28, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    arp: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4, detune: 6 }], cutoff: 1800, filterEnv: 2500, filterDecay: 0.06, env: [0.002, 0.12, 0.2, 0.06], level: 0.3, echo: 0.4, reverb: 0.4, pan: 0.2, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -16 }, { wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'sawtooth', detune: 16 }], cutoff: 5000, env: [0.01, 0.3, 0.85, 0.2], level: 0.12, vibrato: { rate: 5.5, depth: 0.004, delay: 0.4 }, reverb: 0.5, echo: 0.35, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1600, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 500, filterEnv: 900, filterDecay: 0.06, q: 2, env: [0.003, 0.1, 0.7, 0.05], level: 0.16, duck: true },
  },
  chords: {
    Em: ['E2', 'B3', 'E4', 'G4'],
    C: ['C2', 'G3', 'C4', 'E4'],
    G: ['G1', 'D4', 'G4', 'B4'],
    D: ['D2', 'A3', 'D4', 'F#4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { arp: ARP, bass: BASS }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'build', bars: 4, prog: PROG, parts: { arp: ARP, pad: PAD }, drums: BUILD },
    { name: 'lift', bars: 8, prog: PROG, parts: { arp: ARP, lead: { notes: LEAD }, bass: BASS, pad: PAD }, drums: DROP },
    { name: 'breathe', bars: 4, prog: PROG, parts: { pad: PAD, lead: { notes: LEAD } } },
    { name: 'build, again', bars: 4, prog: PROG, parts: { arp: ARP, pad: PAD }, drums: BUILD },
    { name: 'lift, again', bars: 8, prog: PROG, parts: { arp: ARP, lead: { notes: LEAD, octave: 1 }, bass: BASS, pad: PAD }, drums: DROP },
  ],
};

})();

tracks["slow-elevator"] = (() => {
// Slow Elevator — lofi in D minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a sax melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Dm9', 'Bbmaj7', 'Gm9', 'A7b9'];
const PROG_B = ['Gm9', 'A7b9', 'Dm9', 'Bbmaj7', 'Em7b5', 'A7b9', 'Dm9', 'Dm9'];

const THEME = [
  [[0, 'A4', 6], [6, 'C5', 2], [8, 'F5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'Bb4', 8]],
  [[2, 'G5', 2], [4, 'F5', 4], [8, 'D5', 4], [12, 'A4', 4]],
  [[0, 'C#5', 4], [4, 'E5', 4], [8, 'D5', 8]],
];
const BRIDGE = [
  [[0, 'Bb4', 4], [4, 'D5', 4], [8, 'G5', 8]],
  [[0, 'E5', 4], [4, 'C#5', 4], [8, 'Bb4', 8]],
  [[0, 'F5', 6], [6, 'E5', 2], [8, 'D5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'A5', 8]],
  [[0, 'G5', 4], [4, 'Bb4', 4], [8, 'D5', 8]],
  [[0, 'C#5', 4], [4, 'E5', 4], [8, 'Bb5', 4], [12, 'A5', 4]],
  [[0, 'D5', 8], [8, 'F5', 4], [12, 'A4', 4]],
  [[0, 'D5', 16]],
];

return {
  id: 'slow-elevator',
  title: 'Slow Elevator',
  mood: ['lofi', 'jazzy'],
  use: 'hotel lobby, noir menu, waiting room',
  key: 'D minor',
  bpm: 70,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.45, tone: 4400, drive: 1.5, duck: 0.45, reverb: 0.55, reverbTime: 2.4, echoSteps: 3, drumTone: 5800 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.45 }], cutoff: 1300, q: 1.2, env: [0.08, 0.3, 0.8, 0.25], level: 0.14, vibrato: { rate: 4.8, depth: 0.007, delay: 0.35 }, reverb: 0.55, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4', 'C5'],
    Gm9: ['G1', 'Bb3', 'D4', 'F4', 'A4'],
    A7b9: ['A1', 'G3', 'C#4', 'E4', 'Bb4'],
    Em7b5: ['E2', 'G3', 'Bb3', 'D4', 'A4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["slow-signal"] = (() => {
// Slow Signal — trip-hop in C minor: a heavy, slow broken beat, a dark bass, a spy-film string drone, a lonely Rhodes motif.

const RHODES = [
  [[0, 'G4', 4], [6, 'Eb5', 2], [8, 'D5', 6]],
  [[0, 'C5', 4], [6, 'Bb4', 2], [8, 'G4', 8]],
  [[0, 'Ab4', 4], [6, 'C5', 2], [8, 'Eb5', 6]],
  [[0, 'D5', 8], [8, 'B4', 8]],
];
const BASS = { line: [[0, 0, 6, 1], [7, 0, 1, 0.6], [10, 3, 4, 0.8]] };
const DRONE = { comp: [[0, 16, 0.7]] };
const DRUMS = { kick: 'X.....X...X.....', snare: '....X.......X..x', hat: 'x.x.x.xxx.x.x.x.' };
const PROG = ['Cm', 'Cm', 'Ab', 'G'];

return {
  id: 'slow-signal',
  title: 'Slow Signal',
  mood: ['trip-hop', 'noir'],
  use: 'detective office, rainy alley, spy briefing',
  key: 'C minor',
  bpm: 82,
  swing: 0.1,
  humanize: 0.006,
  master: { tone: 5200, drive: 1.6, crackle: 0.2, duck: 0.4, reverb: 0.6, reverbTime: 2.6, echoSteps: 3, echoFeedback: 0.4, drumTone: 6500 },
  kit: {
    kick: { from: 100, to: 42, sweep: 0.08, decay: 0.4, level: 1 },
    snare: { freq: 1500, q: 0.6, level: 0.55, decay: 0.25, body: 180, bodyLevel: 0.3, late: 0.02 },
    hat: { freq: 5000, level: 0.12, decay: 0.035 },
  },
  instruments: {
    rhodes: { type: 'epiano', ratio: 1, index: 1.3, indexDecay: 0.5, decay: 1.8, sustain: 0.3, release: 0.5, level: 0.22, tremolo: 0.3, tremoloRate: 4, reverb: 0.5, echo: 0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 350, env: [0.01, 0.5, 0.6, 0.2], level: 0.19 },
    drone: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'sawtooth', detune: 9 }], cutoff: 900, q: 2, env: [1.5, 1, 0.85, 2], level: 0.06, vibrato: { rate: 5, depth: 0.004, delay: 0.5 }, reverb: 0.7, duck: true },
  },
  chords: {
    Cm: ['C2', 'G3', 'C4', 'Eb4'],
    Ab: ['Ab1', 'Ab3', 'C4', 'Eb4'],
    G: ['G1', 'G3', 'B3', 'D4'],
  },
  sections: [
    { name: 'static', bars: 4, prog: PROG, parts: { drone: DRONE, bass: BASS } },
    { name: 'tail', bars: 8, prog: PROG, parts: { drone: DRONE, bass: BASS, rhodes: { notes: RHODES } }, drums: DRUMS },
    { name: 'dead drop', bars: 8, prog: PROG, parts: { bass: BASS, rhodes: { notes: RHODES, octave: 1 } }, drums: DRUMS },
  ],
};

})();

tracks["slow-tide"] = (() => {
// Slow Tide — lofi in B major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a musicbox melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Dbm9', 'Gb9', 'Bmaj9', 'Abm7'];
const PROG_B = ['Emaj9', 'Gb9', 'Ebm7', 'Abm9', 'Dbm9', 'Gb9', 'Bmaj9', 'Gb9'];

const THEME = [
  [[0, 'E5', 2], [2, 'Ab5', 2], [4, 'Bb5', 4], [8, 'Gb5', 4], [12, 'Ab5', 4]],
  [[0, 'Gb5', 2], [2, 'Ab5', 2], [4, 'Gb5', 4], [8, 'Eb5', 4], [12, 'E5', 4]],
  [[0, 'Eb5', 6], [6, 'Db5', 2], [8, 'B4', 8]],
  [[0, 'B4', 4], [4, 'Eb5', 4], [8, 'E5', 4], [12, 'Eb5', 4]],
];
const BRIDGE = [
  [[0, 'Eb5', 4], [4, 'Db5', 2], [6, 'B4', 2], [8, 'B4', 8]],
  [[0, 'Bb4', 2], [2, 'B4', 2], [4, 'Eb5', 4], [8, 'B4', 4], [12, 'Db5', 4]],
  [[0, 'Db5', 6], [6, 'Bb4', 2], [8, 'Bb4', 8]],
  [[0, 'B4', 4], [4, 'Ab4', 4], [8, 'Ab4', 8]],
  [[0, 'Ab4', 4], [4, 'Ab4', 4], [8, 'Ab4', 8]],
  [[0, 'Bb4', 4], [4, 'Ab4', 4], [8, 'Bb4', 8]],
  [[0, 'Bb4', 2], [2, 'Ab4', 2], [4, 'Bb4', 4], [8, 'Ab4', 4], [12, 'Bb4', 4]],
  [[0, 'Bb4', 4], [4, 'Db5', 2], [6, 'B4', 2], [8, 'Db5', 8]],
];

return {
  id: 'slow-tide',
  title: 'Slow Tide',
  mood: ['lofi', 'calm'],
  use: 'beach at dusk, seaside town, harbor',
  key: 'B major',
  bpm: 68,
  swing: 0.17,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.4, tone: 5000, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.173, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, echo: 0.12, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Dbm9: ['Db2', 'E3', 'Ab3', 'B3', 'Eb4'],
    Gb9: ['Gb2', 'Bb3', 'Db4', 'E4', 'Ab4'],
    Bmaj9: ['B1', 'Eb3', 'Gb3', 'Bb3', 'Db4'],
    Abm7: ['Ab1', 'B3', 'Eb4', 'Gb4'],
    Emaj9: ['E2', 'Ab3', 'B3', 'Eb4', 'Gb4'],
    Ebm7: ['Eb2', 'Gb3', 'Bb3', 'Db4'],
    Abm9: ['Ab1', 'B3', 'Eb4', 'Gb4', 'Bb4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["slow-waltz-home"] = (() => {
// Slow Waltz Home — a lofi waltz in 3/4 in E minor: oom-pah-pah Rhodes, a bass on the downbeat, soft brushes and a warm guitar tune.

const KEYS = { comp: [[4, 3, 0.65], [8, 3, 0.6]], strum: 0.015 };
const BASS = { line: [[0, 0, 3, 1]] };
const TUNE = [
  [[0, 'B4', 4], [4, 'E5', 4], [8, 'G5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'B5', 4]],
  [[0, 'A5', 4], [4, 'G5', 4], [8, 'E5', 4]],
  [[0, 'D#5', 4], [4, 'F#5', 4], [8, 'B4', 4]],
];
const BRIDGE = [
  [[0, 'C6', 6], [6, 'B5', 3], [9, 'A5', 3]],
  [[0, 'B5', 6], [6, 'A5', 3], [9, 'F#5', 3]],
  [[0, 'G5', 4], [4, 'B5', 4], [8, 'E6', 4]],
  [[0, 'E6', 6], [6, 'D6', 3], [9, 'B5', 3]],
];
const BRUSH = { kick: 'X...........', hat: 'x...x...x...' };
const PROG_A = ['Em9', 'Cmaj7', 'Am7', 'B7'];
const PROG_B = ['Am7', 'B7', 'Em9', 'Cmaj7'];

return {
  id: 'slow-waltz-home',
  title: 'Slow Waltz Home',
  mood: ['lofi', 'waltz'],
  use: 'walking home at dusk, old music box scene, tender credits',
  key: 'E minor',
  bpm: 104,
  stepsPerBar: 12,
  displayBpm: 52,
  swing: 0.1,
  humanize: 0.01,
  master: { wobble: true, crackle: 0.4, tone: 5200, drive: 1.3, duck: 0.15, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.28, level: 0.9 },
    hat: { freq: 6500, level: 0.12, decay: 0.05 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.2, sustain: 0.25, release: 0.4, level: 0.2, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.24 },
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.12, env: [0.004, 0.9, 0.25, 0.3], level: 0.26, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
  },
  chords: {
    Em9: ['E2', 'G3', 'B3', 'D4', 'F#4'],
    Cmaj7: ['C2', 'G3', 'B3', 'E4'],
    Am7: ['A1', 'G3', 'C4', 'E4'],
    B7: ['B1', 'A3', 'D#4', 'F#4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'waltz', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, guitar: { notes: TUNE } }, drums: BRUSH },
    { name: 'turn', bars: 4, prog: PROG_B, parts: { keys: KEYS, bass: BASS, guitar: { notes: BRIDGE } }, drums: BRUSH },
    { name: 'waltz, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, guitar: { notes: TUNE } }, drums: BRUSH },
    { name: 'home', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["snow-day"] = (() => {
// Snow Day — lofi in Ab major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a musicbox melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Abmaj9', 'Fm9', 'Dbmaj9', 'Eb9'];
const PROG_B = ['Dbmaj9', 'Eb9', 'Abmaj9', 'Fm9', 'Bbm7', 'Eb9', 'Dbmaj9', 'Eb9'];

const THEME = [
  [[0, 'C6', 4], [4, 'Eb6', 4], [8, 'Ab5', 8]],
  [[0, 'F6', 4], [4, 'C6', 4], [8, 'Ab5', 8]],
  [[0, 'Db6', 4], [4, 'Ab5', 4], [8, 'F5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'Eb6', 8]],
];
const BRIDGE = [
  [[0, 'F5', 4], [4, 'Ab5', 4], [8, 'Db6', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'Db6', 8]],
  [[0, 'Eb5', 4], [4, 'C6', 4], [8, 'Ab5', 8]],
  [[0, 'C6', 4], [4, 'Ab5', 4], [8, 'F5', 8]],
  [[0, 'F5', 4], [4, 'Db6', 4], [8, 'Ab5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'F5', 8]],
  [[0, 'Db6', 4], [4, 'Ab5', 4], [8, 'F5', 8]],
  [[0, 'Eb6', 8], [8, 'Bb5', 8]],
];

return {
  id: 'snow-day',
  title: 'Snow Day',
  mood: ['lofi', 'hushed'],
  use: 'winter village, day off, pillow-fort menu',
  key: 'Ab major',
  bpm: 70,
  swing: 0.17,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.6, tone: 4400, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.12, env: [0.004, 0.9, 0.25, 0.3], level: 0.34, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Abmaj9: ['Ab1', 'G3', 'Bb3', 'C4', 'Eb4'],
    Fm9: ['F1', 'Eb3', 'Ab3', 'C4', 'G4'],
    Dbmaj9: ['Db2', 'F3', 'Ab3', 'C4', 'Eb4'],
    Eb9: ['Eb2', 'Db3', 'G3', 'Bb3', 'F4'],
    Bbm7: ['Bb1', 'Ab3', 'Db4', 'F4', 'Ab4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["snow-globe"] = (() => {
// Snow Globe — winter theme in Eb: sleigh bells, celesta, pizzicato strings, a warm horn, soft brushed snare.

const PIZZ = { arp: '0.2.1.2.0.2.1.2.', len: 0.6 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 4, 1], [8, 7, 4, 0.8]] };
const BELLS = { hat: 'xxxxxxxxxxxxxxxx', snare: '....o.......o...' };

const CELESTA = [
  [[0, 'Bb5', 2], [2, 'G5', 2], [4, 'Eb5', 2], [6, 'G5', 2], [8, 'Bb5', 4], [12, 'C6', 4]],
  [[0, 'Bb5', 2], [2, 'Ab5', 2], [4, 'F5', 2], [6, 'Ab5', 2], [8, 'G5', 8]],
  [[0, 'C6', 2], [2, 'Bb5', 2], [4, 'G5', 2], [6, 'Eb5', 2], [8, 'F5', 4], [12, 'Ab5', 4]],
  [[0, 'G5', 4], [4, 'F5', 4], [8, 'Eb5', 8]],
];
const PROG = ['Eb', 'Ab', 'Cm', 'Bb'];

return {
  id: 'snow-globe',
  title: 'Snow Globe',
  mood: ['winter', 'festive'],
  use: 'snow level, holiday event, cozy village',
  key: 'Eb major',
  bpm: 104,
  humanize: 0.005,
  master: { tone: 8500, drive: 1, duck: 0, reverb: 0.7, reverbTime: 2.8, echoSteps: 3, drumTone: 10000 },
  kit: {
    hat: { freq: 6000, level: 0.35, decay: 0.06 },
    snare: { freq: 3000, q: 0.5, level: 0.45, decay: 0.2, body: 200, bodyLevel: 0.02, late: 0 },
  },
  instruments: {
    pizz: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 1500, filterEnv: 1500, filterDecay: 0.03, env: [0.002, 0.12, 0.05, 0.08], level: 0.5, pan: -0.2 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'triangle', detune: 6 }], cutoff: 1200, env: [0.8, 1, 0.85, 1.2], level: 0.07, vibrato: { rate: 5, depth: 0.004, delay: 0.5 }, reverb: 0.7 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 500, env: [0.02, 0.4, 0.5, 0.3], level: 0.25 },
    celesta: { type: 'epiano', ratio: 4, index: 0.7, decay: 1.2, sustain: 0.1, release: 0.8, level: 0.28, reverb: 0.6, pan: 0.2 },
  },
  chords: {
    Eb: ['Eb2', 'Eb4', 'G4', 'Bb4'],
    Ab: ['Ab1', 'Eb4', 'Ab4', 'C5'],
    Cm: ['C2', 'Eb4', 'G4', 'C5'],
    Bb: ['Bb1', 'D4', 'F4', 'Bb4'],
  },
  sections: [
    { name: 'first flakes', bars: 4, prog: PROG, parts: { pizz: PIZZ, pad: PAD } },
    { name: 'sleigh', bars: 8, prog: PROG, parts: { pizz: PIZZ, pad: PAD, bass: BASS, celesta: { notes: CELESTA } }, drums: BELLS },
    { name: 'sleigh, higher', bars: 8, prog: PROG, parts: { pizz: PIZZ, pad: PAD, bass: BASS, celesta: { notes: CELESTA, octave: 1 } }, drums: BELLS },
  ],
};

})();

tracks["soft-bass-yard"] = (() => {
// Soft Bass Yard — dub-flavoured lofi: an off-beat skank, a deep bass and a one-drop beat with long echoes, in G minor.

const COMP = { comp: [[2, 1, 0.8], [6, 1, 0.8], [10, 1, 0.8], [14, 1, 0.8]], strum: 0 };
const BASS_A = [
  [[0, 'G1', 6, 1], [8, 'G1', 3, 0.8], [12, 'D2', 3, 0.7]],
  [[0, 'F2', 6, 1], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.7]],
  [[0, 'Eb2', 6, 1], [8, 'Eb2', 3, 0.8], [12, 'Bb2', 3, 0.7]],
  [[0, 'F2', 6, 1], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.7]],
  [[0, 'G1', 6, 1], [8, 'G1', 3, 0.8], [12, 'D2', 3, 0.7]],
  [[0, 'F2', 6, 1], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.7]],
  [[0, 'Eb2', 6, 1], [8, 'Eb2', 3, 0.8], [12, 'Bb2', 3, 0.7]],
  [[0, 'F2', 6, 1], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.7]],
];
const BASS_B = [
  [[0, 'G1', 6, 1], [8, 'G1', 3, 0.8], [12, 'D2', 3, 0.7]],
  [[0, 'C2', 6, 1], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.7]],
  [[0, 'G1', 6, 1], [8, 'G1', 3, 0.8], [12, 'D2', 3, 0.7]],
  [[0, 'C2', 6, 1], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.7]],
  [[0, 'G1', 6, 1], [8, 'G1', 3, 0.8], [12, 'D2', 3, 0.7]],
  [[0, 'C2', 6, 1], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.7]],
  [[0, 'G1', 6, 1], [8, 'G1', 3, 0.8], [12, 'D2', 3, 0.7]],
  [[0, 'C2', 6, 1], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.7]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[0, 'G5', 2], [2, 'F5', 2], [4, 'G5', 4], [8, 'Bb5', 4]],
  [[0, 'F5', 2], [2, 'Eb5', 2], [4, 'F5', 4], [8, 'Eb5', 4], [12, 'Eb6', 4]],
  [[0, 'D6', 8]],
  [[0, 'F5', 2], [2, 'G5', 2], [4, 'Eb5', 4], [8, 'G5', 8]],
  [[0, 'Bb5', 2], [2, 'C6', 2], [4, 'D6', 4]],
  [[0, 'C6', 2], [2, 'D6', 2], [4, 'Eb6', 4]],
  [[0, 'D6', 8], [10, 'C6', 4]],
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 4], [8, 'G5', 8]],
];
const GROOVE = { kick: '........X.......', snare: '........x.......', hat: '..x...x...x...x.' };
const FILL = { snare: '........x...xxxx' };
const SOFT = { hat: '..x...x...x...x.' };
const BRK = { hat: '..x...x...x...x.' };
const FULL = { kick: '........X.......', snare: '........x.......', hat: '..x...x...x...x.' };

return {
  id: 'soft-bass-yard',
  title: 'Soft Bass Yard',
  mood: ['lofi', 'dub'],
  use: 'island hub, sound-system lot, slow party',
  key: 'G minor',
  bpm: 76,
  swing: 0.14,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.35, tone: 4290, drive: 1.44, duck: 0.19, reverb: 0.59, reverbTime: 2.4, echoSteps: 6, drumTone: 6078 },
  kit: {
    kick: { from: 95, to: 45, sweep: 0.07, decay: 0.34, level: 0.9 },
    snare: { freq: 1600, q: 0.6, level: 0.35, decay: 0.2, body: 200, bodyLevel: 0.14, late: 0.008 },
    hat: { freq: 7000, level: 0.08, decay: 0.05 },
    clap: { freq: 1500, level: 0.25, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.93, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.14, tremolo: 0.18, tremoloRate: 3.46, reverb: 0.35, echo: 0.12, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 300, env: [0.01, 0.8, 0.8, 0.3], level: 0.159 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.163, vibrato: { rate: 5.26, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 700, env: [1.4, 1, 0.85, 1.8], level: 0.1, reverb: 0.75 },
  },
  chords: {
    'Gm7': ['G1', 'Bb3', 'D4', 'F4'],
    'F9': ['F2', 'A3', 'C4', 'Eb4', 'G4'],
    'Ebmaj7': ['Eb2', 'G3', 'Bb3', 'D4'],
    'Cm7': ['C2', 'Eb4', 'G4', 'Bb4'],
  },
  sections: [
    { name: 'tuning in', bars: 4, prog: ['Gm7', 'F9', 'Ebmaj7', 'F9'], parts: { bass: { notes: BASS_A } }, drums: SOFT },
    { name: 'skank', bars: 8, prog: ['Gm7', 'F9', 'Ebmaj7', 'F9', 'Gm7', 'F9', 'Ebmaj7', 'F9'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'melodica', bars: 8, prog: ['Gm7', 'F9', 'Ebmaj7', 'F9', 'Gm7', 'F9', 'Ebmaj7', 'F9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'echo chamber', bars: 8, prog: ['Gm7', 'Cm7', 'Gm7', 'Cm7', 'Gm7', 'Cm7', 'Gm7', 'Cm7'], parts: { keys: COMP, bass: { notes: BASS_B }, pad: PAD }, drums: GROOVE, fill: FILL },
    { name: 'melodica, again', bars: 8, prog: ['Gm7', 'F9', 'Ebmaj7', 'F9', 'Gm7', 'F9', 'Ebmaj7', 'F9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'tape stop', bars: 4, prog: ['Gm7', 'F9', 'Ebmaj7', 'F9'], parts: { bass: { notes: BASS_A } }, drums: SOFT },
  ],
};

})();

tracks["soft-launch"] = (() => {
// Soft Launch — lofi in Db major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a guitar melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Dbmaj9', 'Fm7', 'Gbmaj9', 'Ab9'];
const PROG_B = ['Gbmaj9', 'Ab9', 'Fm7', 'Bbm9', 'Ebm9', 'Ab9', 'Dbmaj9', 'Ab9'];

const THEME = [
  [[0, 'Ab5', 4], [4, 'C6', 2], [6, 'Bb5', 2], [8, 'C6', 8]],
  [[0, 'C6', 4], [4, 'C6', 4], [8, 'C6', 8]],
  [[0, 'Bb5', 4], [4, 'C6', 4], [8, 'C6', 4], [12, 'Bb5', 4]],
  [[0, 'Ab5', 4], [4, 'Gb5', 4], [8, 'Gb5', 8]],
];
const BRIDGE = [
  [[0, 'F5', 4], [4, 'Db5', 4], [8, 'C5', 4], [12, 'Db5', 4]],
  [[0, 'Eb5', 4], [4, 'Gb5', 4], [8, 'F5', 4], [12, 'Gb5', 4]],
  [[0, 'F5', 2], [2, 'Eb5', 2], [4, 'C5', 4], [8, 'Ab4', 4], [12, 'Ab4', 4]],
  [[0, 'Ab4', 4], [4, 'Ab4', 2], [6, 'Ab4', 2], [8, 'Ab4', 8]],
  [[0, 'Bb4', 4], [4, 'C5', 2], [6, 'Eb5', 2], [8, 'Db5', 8]],
  [[0, 'Eb5', 4], [4, 'Gb5', 4], [8, 'Ab5', 4], [12, 'Ab5', 4]],
  [[0, 'Ab5', 6], [6, 'F5', 2], [8, 'F5', 8]],
  [[0, 'Gb5', 6], [6, 'Bb5', 2], [8, 'C6', 8]],
];

return {
  id: 'soft-launch',
  title: 'Soft Launch',
  mood: ['lofi', 'hopeful'],
  use: 'new beginning, start menu, first day',
  key: 'Db major',
  bpm: 79,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.35, tone: 5200, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.12, env: [0.004, 0.9, 0.25, 0.3], level: 0.31, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Dbmaj9: ['Db2', 'F3', 'Ab3', 'C4', 'Eb4'],
    Fm7: ['F2', 'Ab3', 'C4', 'Eb4'],
    Gbmaj9: ['Gb2', 'Bb3', 'Db4', 'F4', 'Ab4'],
    Ab9: ['Ab1', 'C4', 'Eb4', 'Gb4', 'Bb4'],
    Bbm9: ['Bb1', 'Db4', 'F4', 'Ab4', 'C5'],
    Ebm9: ['Eb2', 'Gb3', 'Bb3', 'Db4', 'F4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["starter-pistol"] = (() => {
// Starter Pistol — energetic power pop-rock in A: driving eighth-note guitars, a bright lead, a lift into a big chorus.

const EIGHTHS = { arp: '0000000000000000', len: 0.7 };
const POWER = { comp: [[0, 4, 1], [4, 4, 0.9], [8, 4, 1], [12, 4, 0.9]] };
const BASS = { line: '0.0.0.0.0.0.0.0.', len: 1.6 };
const VERSE_D = { kick: 'X.....X.X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const CHORUS_D = { kick: 'X...X...X...X...', snare: '....X.......X...', hat: 'X.X.X.X.X.X.X.X.', crash: ['X...............', '................', '................', '................'] };
const FILL = { snare: '........X.X.XXXX', tom: '........hhmm....' };

const VERSE = [
  [[0, 'E5', 2], [2, 'E5', 2], [4, 'C#5', 2], [6, 'E5', 2], [8, 'F#5', 4], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'D5', 2], [4, 'B4', 2], [6, 'D5', 2], [8, 'E5', 8]],
];
const CHORUS = [
  [[0, 'A5', 4], [4, 'G#5', 2], [6, 'F#5', 2], [8, 'E5', 4], [12, 'C#5', 4]],
  [[0, 'D5', 4], [4, 'E5', 2], [6, 'F#5', 2], [8, 'B5', 8]],
  [[0, 'A5', 4], [4, 'B5', 2], [6, 'C#6', 2], [8, 'E6', 4], [12, 'C#6', 4]],
  [[0, 'B5', 8], [8, 'A5', 8]],
];

return {
  id: 'starter-pistol',
  title: 'Starter Pistol',
  mood: ['power pop', 'heroic'],
  use: 'opening credits, race start, hero montage',
  key: 'A major',
  bpm: 168,
  humanize: 0.002,
  master: { tone: 9500, drive: 1.4, duck: 0.5, reverb: 0.35, reverbTime: 1.5, drumTone: 11000 },
  kit: {
    kick: { from: 130, to: 50, sweep: 0.04, decay: 0.18, level: 0.9 },
    snare: { freq: 1900, q: 0.7, level: 0.5, decay: 0.16, body: 200, bodyLevel: 0.3, late: 0 },
    hat: { freq: 7500, level: 0.07, decay: 0.04 },
    crash: { freq: 4500, level: 0.18, decay: 1.4 },
    tom: { from: 190, to: 110, decay: 0.25, level: 0.45 },
  },
  instruments: {
    chug: { volume: 0.35, type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5, detune: 7 }], cutoff: 1600, filterEnv: 1200, filterDecay: 0.04, env: [0.002, 0.08, 0.4, 0.04], level: 0.18, dist: 4, cab: 3200, pan: -0.3 },
    power: { volume: 0.22, type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 9 }], cutoff: 2600, env: [0.005, 0.3, 0.8, 0.1], level: 0.15, dist: 6, cab: 3400, pan: 0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 600, env: [0.003, 0.1, 0.7, 0.04], level: 0.115 },
    lead: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.5, detune: 6 }], cutoff: 3500, env: [0.01, 0.3, 0.85, 0.1], level: 0.15, vibrato: { rate: 6, depth: 0.006, delay: 0.25 }, reverb: 0.3, echo: 0.2, gate: 0.92 },
  },
  chords: {
    A: ['A1', 'A2', 'E3', 'A3'],
    E: ['E2', 'E3', 'B3', 'E4'],
    'F#m': ['F#1', 'F#2', 'C#3', 'F#3'],
    D: ['D2', 'D3', 'A3', 'D4'],
  },
  sections: [
    { name: 'count-in', bars: 4, prog: ['A', 'E', 'F#m', 'D'], parts: { chug: EIGHTHS, bass: BASS }, drums: VERSE_D, fill: FILL },
    { name: 'verse', bars: 8, prog: ['A', 'E', 'F#m', 'D'], parts: { chug: EIGHTHS, bass: BASS, lead: { notes: VERSE } }, drums: VERSE_D, fill: FILL },
    { name: 'chorus', bars: 8, prog: ['D', 'E', 'A', 'E'], parts: { power: POWER, bass: BASS, lead: { notes: CHORUS } }, drums: CHORUS_D, fill: FILL },
  ],
};

})();

tracks["static-dreams"] = (() => {
// Static Dreams — lofi in Eb minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a vibes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Ebm9', 'Abm9', 'Db9', 'Gbmaj9'];
const PROG_B = ['Bmaj9', 'Bb7b9', 'Ebm9', 'Abm9', 'Gbmaj9', 'Db9', 'Bmaj7', 'Bb7b9'];

const THEME = [
  [[0, 'Gb5', 2], [2, 'Bb5', 2], [4, 'Gb5', 4], [8, 'Bb5', 4], [12, 'Bb5', 4]],
  [[0, 'B5', 4], [4, 'Ab5', 2], [6, 'F5', 2], [8, 'Gb5', 8]],
  [[0, 'F5', 4], [4, 'Eb5', 4], [8, 'F5', 4], [12, 'F5', 4]],
  [[0, 'F5', 4], [4, 'Db5', 4], [8, 'Db5', 8]],
];
const BRIDGE = [
  [[0, 'Gb5', 2], [2, 'Eb5', 2], [4, 'F5', 4], [8, 'Eb5', 4], [12, 'Eb5', 4]],
  [[0, 'F5', 6], [6, 'Gb5', 2], [8, 'F5', 8]],
  [[0, 'Gb5', 6], [6, 'Ab5', 2], [8, 'Gb5', 8]],
  [[0, 'Gb5', 4], [4, 'Bb5', 2], [6, 'B5', 2], [8, 'B5', 8]],
  [[0, 'Bb5', 2], [2, 'Ab5', 2], [4, 'Gb5', 4], [8, 'Eb5', 4], [12, 'F5', 4]],
  [[0, 'F5', 4], [4, 'Ab5', 4], [8, 'Ab5', 8]],
  [[0, 'B5', 6], [6, 'B5', 2], [8, 'B5', 8]],
  [[0, 'Bb5', 6], [6, 'B5', 2], [8, 'Bb5', 8]],
];

return {
  id: 'static-dreams',
  title: 'Static Dreams',
  mood: ['lofi', 'sleepy'],
  use: 'bedtime scene, dream hub, night radio',
  key: 'Eb minor',
  bpm: 66,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.65, tone: 4200, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.22, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Ebm9: ['Eb2', 'Gb3', 'Bb3', 'Db4', 'F4'],
    Abm9: ['Ab1', 'B3', 'Eb4', 'Gb4', 'Bb4'],
    Db9: ['Db2', 'F3', 'Ab3', 'B3', 'Eb4'],
    Gbmaj9: ['Gb2', 'Bb3', 'Db4', 'F4', 'Ab4'],
    Bmaj9: ['B1', 'Eb3', 'Gb3', 'Bb3', 'Db4'],
    Bb7b9: ['Bb1', 'D3', 'F3', 'Ab3', 'B3'],
    Bmaj7: ['B1', 'Eb3', 'Gb3', 'Bb3'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["steel-furnace"] = (() => {
// Steel Furnace — industrial in D minor: distorted machine bass, metallic clangs, stomping kick and clap, a cold siren lead.

const MACHINE = { line: '0.00.0.00.00.0.3', len: 0.7 };
const CLANG = { notes: [[[4, 'G#5', 1], [12, 'D6', 1]], [[4, 'G#5', 1], [10, 'A5', 1], [12, 'D6', 1]]] };
const STOMP = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: 'xxXxxxXxxxXxxxXx' };
const SIREN = [
  [[0, 'D5', 8], [8, 'F5', 8]],
  [[0, 'E5', 8], [8, 'C#5', 8]],
];
const PROG = ['Dm', 'Dm', 'Bb', 'A'];

return {
  id: 'steel-furnace',
  title: 'Steel Furnace',
  mood: ['industrial', 'grinding'],
  use: 'factory level, robot boss, boss rush',
  key: 'D minor',
  bpm: 128,
  humanize: 0,
  master: { tone: 9000, drive: 1.7, duck: 0.6, reverb: 0.35, reverbTime: 1.6, drumTone: 11000 },
  kit: {
    kick: { from: 150, to: 40, sweep: 0.04, decay: 0.22, level: 1 },
    clap: { freq: 1600, level: 0.5, decay: 0.15 },
    hat: { freq: 6000, level: 0.07, decay: 0.03 },
  },
  instruments: {
    machine: { volume: 0.235, type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', detune: 10 }], cutoff: 700, filterEnv: 1500, filterDecay: 0.05, q: 4, env: [0.002, 0.1, 0.5, 0.03], level: 0.25, dist: 5, cab: 3000, duck: true },
    clang: { type: 'epiano', ratio: 3.73, index: 2.5, decay: 0.4, sustain: 0.05, release: 0.4, level: 0.22, reverb: 0.4, echo: 0.3, pan: 0.3 },
    siren: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 2400, q: 3, env: [0.3, 0.5, 0.85, 0.5], level: 0.14, vibrato: { rate: 3, depth: 0.012, delay: 0.3 }, reverb: 0.5, duck: true },
  },
  chords: {
    Dm: ['D2', 'D3', 'F3', 'A3'],
    Bb: ['Bb1', 'D3', 'F3', 'Bb3'],
    A: ['A1', 'C#3', 'E3', 'A3'],
  },
  sections: [
    { name: 'ignite', bars: 4, prog: PROG, parts: { machine: MACHINE, clang: CLANG }, drums: { kick: STOMP.kick, hat: STOMP.hat } },
    { name: 'press', bars: 8, prog: PROG, parts: { machine: MACHINE, clang: CLANG, siren: { notes: SIREN } }, drums: STOMP },
    { name: 'press, harder', bars: 8, prog: PROG, parts: { machine: MACHINE, clang: CLANG, siren: { notes: SIREN, octave: 1 } }, drums: STOMP },
  ],
};

})();

tracks["store-3am"] = (() => {
// Convenience Store, 3 a.m. — lofi in Eb major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a vibes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Ebmaj9', 'Cm9', 'Abmaj9', 'Bb13'];
const PROG_B = ['Abmaj9', 'Gm7', 'Cm9', 'F9', 'Abmaj9', 'Bb13', 'Ebmaj9', 'Ebmaj9'];

const THEME = [
  [[0, 'G5', 4], [4, 'Bb5', 2], [6, 'G5', 2], [8, 'F5', 8]],
  [[2, 'Eb5', 2], [4, 'G5', 4], [8, 'C5', 8]],
  [[0, 'Eb5', 4], [4, 'C5', 2], [6, 'Eb5', 2], [8, 'G5', 8]],
  [[0, 'F5', 6], [6, 'D5', 2], [8, 'Bb4', 8]],
];
const BRIDGE = [
  [[0, 'C6', 4], [4, 'Ab5', 4], [8, 'Eb5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'G5', 8]],
  [[0, 'Eb5', 4], [4, 'G5', 2], [6, 'Bb5', 2], [8, 'C6', 8]],
  [[0, 'A5', 4], [4, 'G5', 4], [8, 'F5', 8]],
  [[0, 'Eb6', 4], [4, 'C6', 4], [8, 'Ab5', 8]],
  [[0, 'F5', 4], [4, 'D5', 4], [8, 'Bb4', 8]],
  [[0, 'G5', 6], [6, 'Bb5', 2], [8, 'G5', 8]],
  [[0, 'G5', 16]],
];

return {
  id: 'store-3am',
  title: 'Convenience Store, 3 a.m.',
  mood: ['lofi', 'hushed'],
  use: 'night shift, shop menu, quiet city',
  key: 'Eb major',
  bpm: 76,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.4, tone: 4800, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.171, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, echo: 0.12, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Ebmaj9: ['Eb2', 'G3', 'Bb3', 'D4', 'F4'],
    Cm9: ['C2', 'Eb3', 'G3', 'Bb3', 'D4'],
    Abmaj9: ['Ab1', 'C4', 'Eb4', 'G4', 'Bb4'],
    Bb13: ['Bb1', 'Ab3', 'D4', 'F4', 'G4'],
    Gm7: ['G1', 'F3', 'Bb3', 'D4', 'G4'],
    F9: ['F2', 'Eb3', 'A3', 'C4', 'G4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["sugar-rush"] = (() => {
// Sugar Rush — candy pop in E: bouncy square bass, sparkly arps, handclaps, a cute bell-and-square lead, a big sing-along hook.

const BASS = { line: '0.0c0.0c0.0c0.7c', len: 0.8 };
const SPARKLE = { arp: '0123012301230123', len: 0.6, octave: 1 };
const DRUMS = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: '..x...x...x...x.' };
const FILL = { clap: '....X...X.X.XXXX' };

const HOOK = [
  [[0, 'B5', 2], [2, 'G#5', 2], [4, 'E5', 2], [6, 'G#5', 2], [8, 'B5', 2], [10, 'C#6', 2], [12, 'B5', 4]],
  [[0, 'A5', 2], [2, 'F#5', 2], [4, 'D#5', 2], [6, 'F#5', 2], [8, 'A5', 4], [12, 'G#5', 4]],
  [[0, 'G#5', 2], [2, 'A5', 2], [4, 'B5', 2], [6, 'E6', 2], [8, 'D#6', 2], [10, 'C#6', 2], [12, 'B5', 4]],
  [[0, 'C#6', 4], [4, 'B5', 4], [8, 'E6', 8]],
];
const PROG = ['E', 'B', 'C#m', 'A'];

return {
  id: 'sugar-rush',
  title: 'Sugar Rush',
  mood: ['candy pop', 'cute'],
  use: 'candy level, match-3 game, dress-up',
  key: 'E major',
  bpm: 132,
  humanize: 0.001,
  master: { tone: 11000, drive: 1.2, duck: 0.35, reverb: 0.4, reverbTime: 1.6, echoSteps: 3, drumTone: 12000 },
  kit: {
    kick: { from: 140, to: 50, sweep: 0.04, decay: 0.2, level: 0.9 },
    clap: { freq: 1500, level: 0.45, decay: 0.15 },
    hat: { freq: 9000, level: 0.07, decay: 0.03 },
  },
  instruments: {
    bass: { type: 'synth', wave: 'square', cutoff: 900, filterEnv: 1200, filterDecay: 0.05, env: [0.002, 0.1, 0.5, 0.04], level: 0.2, duck: true },
    sparkle: { type: 'epiano', ratio: 5, index: 0.5, decay: 0.3, sustain: 0.05, release: 0.2, level: 0.1, echo: 0.3, pan: 0.3, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'pulse25' }, { wave: 'sine', octave: 1, gain: 0.4 }], cutoff: 4000, env: [0.005, 0.2, 0.8, 0.08], level: 0.26, vibrato: { rate: 6, depth: 0.005, delay: 0.2 }, reverb: 0.3, echo: 0.2, gate: 0.88 },
  },
  chords: {
    E: ['E2', 'E4', 'G#4', 'B4'],
    B: ['B1', 'D#4', 'F#4', 'B4'],
    'C#m': ['C#2', 'E4', 'G#4', 'C#5'],
    A: ['A1', 'E4', 'A4', 'C#5'],
  },
  sections: [
    { name: 'unwrap', bars: 4, prog: PROG, parts: { bass: BASS, sparkle: SPARKLE }, drums: DRUMS, fill: FILL },
    { name: 'hook', bars: 8, prog: PROG, parts: { bass: BASS, sparkle: SPARKLE, lead: { notes: HOOK } }, drums: DRUMS, fill: FILL },
    { name: 'hook, high', bars: 8, prog: PROG, parts: { bass: BASS, sparkle: SPARKLE, lead: { notes: HOOK, octave: 1 } }, drums: DRUMS, fill: FILL },
  ],
};

})();

tracks["sunday-choir"] = (() => {
// Sunday Choir — gospel in Ab, 12/8 shuffle (12 steps): church organ with swell, piano gospel chords, choir pad, claps on 2 and 4.

const ORGAN = { comp: [[0, 12, 0.8]] };
const PIANO = { comp: [[0, 2, 0.9], [3, 1, 0.6], [5, 1, 0.7], [6, 2, 0.9], [9, 1, 0.6], [11, 1, 0.7]], strum: 0.01 };
const BASS = { line: [[0, 0, 3, 1], [5, 7, 1, 0.7], [6, 12, 3, 0.9], [11, 10, 1, 0.7]] };
const DRUMS = { kick: 'X.....X.....', clap: '...X.....X..', hat: 'x.xx.xx.xx.x' };

const CALL = [
  [[0, 'Eb5', 3], [3, 'C5', 3], [6, 'Eb5', 2], [8, 'F5', 1], [9, 'Ab5', 3]],
  [[0, 'Bb5', 6], [6, 'Ab5', 3], [9, 'F5', 3]],
  [[0, 'Eb5', 3], [3, 'F5', 3], [6, 'Ab5', 3], [9, 'C6', 3]],
  [[0, 'Bb5', 3], [3, 'Ab5', 3], [6, 'Ab5', 6]],
];
const PROG = ['Ab', 'Db', 'Ab', 'Eb7', 'Fm7', 'Db', 'Eb7', 'Ab'];

return {
  id: 'sunday-choir',
  title: 'Sunday Choir',
  mood: ['gospel', 'uplifting'],
  use: 'revival, hub town, happy ending',
  key: 'Ab major',
  bpm: 81,
  displayBpm: 81,
  stepsPerBar: 12,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.2, duck: 0, reverb: 0.7, reverbTime: 2.6, drumTone: 8000 },
  kit: {
    kick: { from: 100, to: 48, sweep: 0.07, decay: 0.3, level: 0.8 },
    clap: { freq: 1300, level: 0.45, decay: 0.18 },
    hat: { freq: 7000, level: 0.06, decay: 0.03 },
  },
  instruments: {
    organ: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.6 }, { wave: 'sine', octave: 2, gain: 0.3 }, { wave: 'square', octave: 1, gain: 0.05 }], env: [0.15, 0.5, 0.9, 0.3], level: 0.06, tremolo: 0.3, tremoloRate: 6.5, reverb: 0.4, pan: -0.2 },
    piano: { type: 'epiano', ratio: 1, index: 1, decay: 0.8, sustain: 0.15, release: 0.2, level: 0.11, reverb: 0.3, pan: 0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.3, 0.6, 0.1], level: 0.19 },
    choir: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25, detune: 8 }, { wave: 'triangle', detune: -8 }], cutoff: 1800, env: [0.08, 0.4, 0.85, 0.4], level: 0.17, vibrato: { rate: 5, depth: 0.008, delay: 0.25 }, reverb: 0.7, gate: 0.95 },
  },
  chords: {
    Ab: ['Ab1', 'Eb3', 'Ab3', 'C4', 'Eb4'],
    Db: ['Db2', 'F3', 'Ab3', 'Db4', 'F4'],
    Eb7: ['Eb2', 'G3', 'Db4', 'Eb4', 'Bb4'],
    Fm7: ['F1', 'Eb3', 'Ab3', 'C4', 'F4'],
  },
  sections: [
    { name: 'organ call', bars: 4, prog: ['Ab', 'Db', 'Eb7', 'Ab'], parts: { organ: ORGAN, bass: BASS } },
    { name: 'choir', bars: 8, prog: PROG, parts: { organ: ORGAN, piano: PIANO, bass: BASS, choir: { notes: CALL } }, drums: DRUMS },
    { name: 'choir, lifted', bars: 8, prog: PROG, parts: { organ: ORGAN, piano: PIANO, bass: BASS, choir: { notes: CALL, octave: 1 } }, drums: DRUMS },
  ],
};

})();

tracks["sunday-laundry"] = (() => {
// Sunday Laundry — lofi in F major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a vibes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Fmaj9', 'Dm9', 'Bbmaj9', 'C9'];
const PROG_B = ['Gm9', 'C9', 'Fmaj9', 'Dm9', 'Gm9', 'C9', 'Bbmaj9', 'C9'];

const THEME = [
  [[0, 'A4', 4], [4, 'C5', 4], [8, 'F5', 8]],
  [[0, 'D5', 4], [4, 'F5', 2], [6, 'A5', 2], [8, 'G5', 8]],
  [[0, 'F5', 4], [4, 'D5', 4], [8, 'Bb4', 8]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'Bb5', 4], [12, 'G5', 4]],
];
const BRIDGE = [
  [[0, 'D5', 4], [4, 'G5', 4], [8, 'Bb5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'C5', 8]],
  [[0, 'A5', 4], [4, 'F5', 4], [8, 'C5', 8]],
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'D5', 8]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'D6', 4], [4, 'Bb5', 4], [8, 'F5', 8]],
  [[0, 'G5', 8], [8, 'E5', 8]],
];

return {
  id: 'sunday-laundry',
  title: 'Sunday Laundry',
  mood: ['lofi', 'cozy'],
  use: 'home chores, slow morning, relaxed hub',
  key: 'F major',
  bpm: 82,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.35, tone: 5200, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.12, env: [0.004, 0.9, 0.25, 0.3], level: 0.34, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Fmaj9: ['F1', 'E3', 'G3', 'A3', 'C4'],
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    Bbmaj9: ['Bb1', 'A3', 'C4', 'D4', 'F4'],
    C9: ['C2', 'E3', 'Bb3', 'D4', 'G4'],
    Gm9: ['G1', 'Bb3', 'D4', 'F4', 'A4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["sunday-market"] = (() => {
// Sunday Market — bossa nova in F. Nylon-style plucked chords, root-fifth bass, rim clave, shaker, soft flute.

const GUITAR = { comp: [[0, 2, 0.85], [3, 2, 0.6], [6, 2, 0.75], [10, 2, 0.6], [12, 2, 0.75]], strum: 0.012 };
const BASS = { line: [[0, 0, 3, 1], [6, 7, 2, 0.7], [8, 7, 3, 0.9], [14, 0, 2, 0.7]] };
const KEYS = { comp: [[0, 6, 0.5], [8, 6, 0.45]] };
const PERC = { kick: 'x.....o.x.....o.', snare: 'x..x..x...x..x..', hat: 'xoxoxoxoxoxoxoxo' };

const A = [
  [[0, 'A4', 2], [2, 'C5', 2], [4, 'E5', 6], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'A4', 6], [6, 'F4', 2], [8, 'A4', 2], [10, 'C5', 6]],
  [[0, 'Bb4', 2], [2, 'D5', 2], [4, 'F5', 6], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 6], [6, 'C5', 2], [8, 'Bb4', 8]],
];
const B = [
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'A5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'C5', 8]],
  [[0, 'F5', 2], [2, 'E5', 2], [4, 'D5', 4], [8, 'Bb4', 4], [12, 'D5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'Bb5', 4], [12, 'E5', 4]],
];

return {
  id: 'sunday-market',
  title: 'Sunday Market',
  mood: ['bossa nova', 'sunny'],
  use: 'shop, cafe, casual puzzle',
  key: 'F major',
  bpm: 136,
  humanize: 0.006,
  master: { tone: 7000, drive: 1.1, duck: 0, reverb: 0.45, reverbTime: 1.8, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.06, decay: 0.2, level: 0.8 },
    snare: { freq: 3200, q: 5, level: 0.45, decay: 0.035, body: 900, bodyLevel: 0.08, late: 0 },
    hat: { freq: 6000, level: 0.1, decay: 0.05 },
  },
  instruments: {
    guitar: {
      type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }], cutoff: 1100, filterEnv: 1800, filterDecay: 0.08,
      env: [0.003, 0.35, 0.15, 0.25], level: 0.22, reverb: 0.3,
    },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.006, 0.4, 0.6, 0.12], level: 0.19 },
    keys: { type: 'epiano', level: 0.18, tremolo: 0.08, reverb: 0.3 },
    flute: {
      type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], env: [0.05, 0.3, 0.85, 0.2],
      level: 0.17, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, gate: 0.92,
    },
  },
  chords: {
    Fmaj7: ['F2', 'E3', 'A3', 'C4'],
    Dm7: ['D2', 'C4', 'F3', 'A3'],
    Gm7: ['G2', 'F3', 'Bb3', 'D4'],
    C7: ['C2', 'E3', 'Bb3', 'D4'],
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4'],
    Am7: ['A2', 'G3', 'C4', 'E4'],
  },
  sections: [
    { name: 'morning', bars: 4, prog: ['Fmaj7', 'Dm7', 'Gm7', 'C7'], parts: { guitar: GUITAR, bass: BASS }, drums: { hat: PERC.hat } },
    { name: 'stroll', bars: 8, prog: ['Fmaj7', 'Dm7', 'Gm7', 'C7'], parts: { guitar: GUITAR, bass: BASS, flute: { notes: A } }, drums: PERC },
    { name: 'stalls', bars: 8, prog: ['Bbmaj7', 'Am7', 'Gm7', 'C7'], parts: { guitar: GUITAR, bass: BASS, keys: KEYS, flute: { notes: B } }, drums: PERC },
    { name: 'stroll, again', bars: 8, prog: ['Fmaj7', 'Dm7', 'Gm7', 'C7'], parts: { guitar: GUITAR, bass: BASS, keys: KEYS, flute: { notes: A } }, drums: PERC },
    { name: 'packing up', bars: 4, prog: ['Fmaj7', 'Dm7', 'Gm7', 'Fmaj7'], parts: { guitar: GUITAR, bass: BASS }, drums: { hat: PERC.hat } },
  ],
};

})();

tracks["sunset-deep"] = (() => {
// Sunset Deep — deep house in G minor: soft four-on-the-floor, warm Rhodes chords, an offbeat bass and a mellow lead.

const KEYS = { comp: [[0, 3, 0.9], [6, 2, 0.7], [10, 3, 0.8], [14, 2, 0.6]], strum: 0.012 };
const LEAD = [
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'Bb5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'D6', 8]],
  [[0, 'G5', 4], [4, 'Eb5', 4], [8, 'C5', 8]],
  [[0, 'A5', 4], [4, 'F#5', 4], [8, 'D5', 8]],
];
const BASS = { line: '.0..0..0.0..0..0', len: 1.2 };
const SUB = { line: [[0, 0, 16, 0.8]] };
const GROOVE = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: ['..x...x...x...xo', '..x...x...x...x.'] };
const PROG = ['Gm7', 'Ebmaj7', 'Cm7', 'D7'];

return {
  id: 'sunset-deep',
  title: 'Sunset Deep',
  mood: ['house', 'deep'],
  use: 'beach club, sunset drive, lounge level',
  key: 'G minor',
  bpm: 120,
  humanize: 0.004,
  master: { tone: 9000, drive: 1.3, duck: 0.35, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 10000 },
  kit: {
    kick: { from: 130, to: 46, sweep: 0.05, decay: 0.28, level: 0.95 },
    clap: { freq: 1300, level: 0.4, decay: 0.18 },
    hat: { freq: 8000, level: 0.07, decay: 0.03, open: 0.1 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.1, indexDecay: 0.5, decay: 1.2, sustain: 0.25, release: 0.4, level: 0.13, tremolo: 0.15, tremoloRate: 3, reverb: 0.4, echo: 0.25, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 2200, filterEnv: 1200, filterDecay: 0.2, env: [0.02, 0.4, 0.6, 0.3], level: 0.22, vibrato: { rate: 5, depth: 0.004, delay: 0.4 }, reverb: 0.5, echo: 0.4, gate: 0.9, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 0.6 }], cutoff: 420, filterEnv: 700, filterDecay: 0.08, q: 2, env: [0.004, 0.2, 0.6, 0.08], level: 0.24, duck: true },
    sub: { type: 'synth', wave: 'sine', env: [0.02, 0.5, 0.9, 0.1], level: 0.12, duck: true },
  },
  chords: {
    Gm7: ['G2', 'D4', 'F4', 'Bb4'],
    Ebmaj7: ['Eb2', 'Bb3', 'D4', 'G4'],
    Cm7: ['C2', 'G3', 'Bb3', 'Eb4'],
    D7: ['D2', 'A3', 'C4', 'F#4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { keys: KEYS }, drums: { kick: GROOVE.kick, hat: GROOVE.hat } },
    { name: 'groove', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS }, drums: GROOVE },
    { name: 'break', bars: 4, prog: PROG, parts: { keys: KEYS, lead: { notes: LEAD } } },
    { name: 'groove, again', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, sub: SUB, lead: { notes: LEAD, octave: 1 } }, drums: GROOVE },
    { name: 'outro', bars: 4, prog: PROG, parts: { keys: KEYS, bass: BASS }, drums: { kick: GROOVE.kick, hat: GROOVE.hat } },
  ],
};

})();

tracks["temple-bronze"] = (() => {
// Temple Bronze — gamelan-inspired: interlocking metallophones on a five-note pelog-like scale (C Db Eb G Ab),
// a big gong every phrase, kempul strokes, a slow kendang drum.

const SARON = { arp: ['0123210301232103', '1234321412343214'], len: 1.6 };
const KEMPUL = { line: [[0, 0, 8, 0.8], [8, 7, 8, 0.7]] };
const GONG = { notes: [[[0, 'C2', 16]], [], [], []] };
const KENDANG = { tom: 'l.....m.l.m.....', hat: '................' };

const MELODY = [
  [[0, 'Eb5', 4], [4, 'G5', 4], [8, 'Ab5', 4], [12, 'G5', 4]],
  [[0, 'Eb5', 4], [4, 'Db5', 4], [8, 'C5', 8]],
  [[0, 'G5', 4], [4, 'Ab5', 4], [8, 'C6', 4], [12, 'Ab5', 4]],
  [[0, 'G5', 4], [4, 'Eb5', 4], [8, 'C5', 8]],
];

return {
  id: 'temple-bronze',
  title: 'Temple Bronze',
  mood: ['gamelan', 'hypnotic'],
  use: 'island temple, ritual, puzzle shrine',
  key: 'C pelog-like',
  bpm: 92,
  humanize: 0.004,
  master: { tone: 8000, drive: 1.1, duck: 0, reverb: 0.7, reverbTime: 3, drumTone: 6000 },
  kit: {
    tom: { from: 110, to: 80, decay: 0.3, level: 0.45, skin: 0.2 },
  },
  instruments: {
    saron: { type: 'epiano', ratio: 3.9, index: 0.7, decay: 0.7, sustain: 0.1, release: 0.5, level: 0.135, reverb: 0.4, pan: 0.2 },
    bonang: { type: 'epiano', ratio: 2.4, index: 0.9, decay: 1.2, sustain: 0.2, release: 0.8, level: 0.3, reverb: 0.5, pan: -0.2 },
    kempul: { type: 'epiano', ratio: 1.41, index: 0.6, decay: 2, sustain: 0.3, release: 1.5, level: 0.25, reverb: 0.5 },
    gong: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', detune: 4, octave: 1, gain: 0.3 }], env: [0.02, 4, 0.2, 3], level: 0.3, tremolo: 0.3, tremoloRate: 3, reverb: 0.6 },
  },
  chords: {
    C: ['C3', 'C5', 'Db5', 'Eb5', 'G5', 'Ab5'],
    Ab: ['Ab2', 'C5', 'Db5', 'Eb5', 'G5', 'Ab5'],
  },
  sections: [
    { name: 'gong', bars: 4, prog: ['C', 'C', 'Ab', 'C'], parts: { gong: GONG, kempul: KEMPUL } },
    { name: 'saron', bars: 8, prog: ['C', 'C', 'Ab', 'C'], parts: { gong: GONG, kempul: KEMPUL, saron: SARON }, drums: KENDANG },
    { name: 'bonang sings', bars: 8, prog: ['C', 'C', 'Ab', 'C'], parts: { gong: GONG, kempul: KEMPUL, saron: SARON, bonang: { notes: MELODY } }, drums: KENDANG },
  ],
};

})();

tracks["temple-rain"] = (() => {
// Temple Rain — an ambient night of monsoon rain at a temple: a slow khim melody, a soft ranat roll and a distant khlui, in C pentatonic. The notes are original.

const MEL = [
  [[0,  'E5',  4],  [4,  'G5',  4],  [8,  'C6',  8]],
  [[0,  'A5',  4],  [4,  'G5',  4],  [8,  'E5',  8]],
  [[0,  'D5',  4],  [4,  'E5',  4],  [8,  'A5',  8]],
  [[0,  'G5',  8],  [8,  'E5',  8]],
];

const FLUTE = [
  [[0,  'G5',  16]],
  [[0,  'E5',  16]],
  [[0,  'A5',  8],  [8,  'G5',  8]],
  [[0,  'C5',  16]],
];

const ROLL = [
  [[0,  'G4',  16]],
  [[0,  'A4',  16]],
  [[0,  'A4',  16]],
  [[0,  'G4',  16]],
];

const DRONE = { comp: [[0, 16, 0.8]] };

const PROG = ['C', 'Am', 'D', 'G'];

return {
  id: 'temple-rain',
  title: 'Temple Rain',
  mood: ['thai classical', 'rainy'],
  use: 'temple in monsoon, quiet night, reflective menu',
  key: 'C pentatonic',
  bpm: 52,
  humanize: 0.006,
  master: { tone: 9000, drive: 1.1, duck: 0, reverb: 0.55, reverbTime: 2.2, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 55, sweep: 0.06, decay: 0.25, level: 0.5 },
    hat: { freq: 6500, level: 0.09, decay: 0.03, open: 0.5 },
    tom: { from: 130, to: 95, decay: 0.25, level: 0.45, skin: 0.2 },
  },
  instruments: {
    khim: { type: 'epiano', ratio: 3, index: 0.9, decay: 0.5, sustain: 0.05, release: 0.4, level: 0.32, reverb: 0.4, echo: 0.2, roll: 0.11, rollVel: 0.55 },
    khlui: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: 1, gain: 0.12 }], cutoff: 3500, env: [0.06, 0.2, 0.85, 0.2], level: 0.15, vibrato: { rate: 5.2, depth: 0.006, delay: 0.35 }, breath: { level: 0.06, freq: 3, q: 3 }, reverb: 0.5, echo: 0.2, gate: 0.95 },
    ranat: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: -1, gain: 0.6 }, { wave: 'sine', octave: 2, gain: 0.15 }], cutoff: 3000, filterEnv: 2000, filterDecay: 0.03, env: [0.001, 0.18, 0.05, 0.12], level: 0.22, reverb: 0.35, roll: 0.075, rollVel: 0.65 },
    drone: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: -1, gain: 0.6 }], cutoff: 700, env: [1.2, 1, 0.9, 1.5], level: 0.07, reverb: 0.5 },
  },
  chords: {
    C: ['C2',  'G3',  'C4',  'E4'],
    Am: ['A1',  'E3',  'A3',  'C4',  'E4'],
    D: ['D2',  'A3',  'D4',  'E4'],
    G: ['G1',  'D4',  'G4',  'B4'],
  },
  sections: [
    { name: 'drops', bars: 4, prog: PROG, parts: { ranat: { notes: ROLL }, drone: DRONE } },
    { name: 'gather', bars: 8, prog: PROG, parts: { khim: { notes: MEL }, ranat: { notes: ROLL }, drone: DRONE } },
    { name: 'sing', bars: 8, prog: PROG, parts: { khim: { notes: MEL }, khlui: { notes: FLUTE }, ranat: { notes: ROLL }, drone: DRONE } },
    { name: 'fade', bars: 4, prog: PROG, parts: { khim: { notes: MEL, octave: 1 }, drone: DRONE } },
  ],
};

})();

tracks["third-witness"] = (() => {
// The Third Witness — a mystery cue in E minor, 7/8 counted 2+2+3: plucked bass, marimba, felt piano, clarinet and low strings that lean in slowly.

// a bar is 'note/length ...': '.' rests, '!' is louder, '-' softer, '/4+8' rings on 8 steps into the next bar
const line = (steps, vel, ...bars) => bars.map(b => {
  let at = 0;
  const out = [];
  for (const x of b.split(' ')) {
    const [, note, len, over, mark] = /^([^/]+)\/(\d+)(?:\+(\d+))?([!-]?)$/.exec(x);
    if (note !== '.') out.push([at, note, +len + +(over || 0), vel + (mark === '!' ? 0.15 : mark === '-' ? -0.18 : 0)]);
    at += +len;
  }
  if (at !== steps) throw new Error('Bar is ' + at + ' steps, not ' + steps + ': ' + b);
  return out;
});

const CLUE = line(14, 0.7,
  './4 B4/2 G5/2 F#5/6!', 'E5/14', './4 B4/2 G5/2 E5/6', './14', './4 C5/2 A5/2! F#5/6', 'E5/4 C5/10-', 'D#5/4 F#5/4 A5/6!', 'C6/4! B5/10-');
const VOICE = line(14, 0.72,
  'E5/6 C5/2- A4/6', 'B4/8 G4/6-', 'C5/6 E5/2 A5/6!', 'F#5/4 D#5/4 B4/6-', 'E5/6 F#5/2- A5/6!', 'G5/8 E5/6-', 'G5/4! E5/4 C5/6-', 'B4/14');
const STRINGS_A = [['E3', 'B3'], ['E3', 'G3'], ['E3', 'G3'], ['C3', 'G3'], ['E3', 'A3'], ['C3', 'F#3'], ['D#3', 'A3'], ['F#3', 'B3']].map(v => v.map(n => [0, n, 13.5, 0.7]));
const STRINGS_B = [['E3', 'C4'], ['E3', 'B3'], ['E3', 'C4'], ['D#3', 'A3'], ['E3', 'C4'], ['E3', 'B3'], ['E3', 'G3'], ['D#3', 'A3']].map(v => v.map(n => [0, n, 13.5, 0.75]));
const STEPS = { line: [[0, 0, 3, 0.9], [4, 7, 2, 0.55], [8, 0, 1.6, 0.8], [10, 12, 1.6, 0.6], [12, 7, 2, 0.55]] };
const WATCH = { arp: ['0.1.2.1.0.2.1.', '0.1.2.1.0.12.1'], len: 2, vel: 0.5 };
const A = ['Em', 'Em', 'C', 'C', 'Am', 'Am', 'B7', 'B7'];
const B = ['Am', 'Em', 'Fs', 'B7', 'Am', 'Em', 'C', 'B7'];
const CREEP = { rim: '....x...x.....', hat: 'x.o.x.o.x.o.o.' };
const CHASE = { kick: ['X.......X.....', 'X.....x.X.....'], rim: '....x.......x.', hat: 'x.x.x.x.x.x.x.', tom: ['..............', '..........h.m.'] };

return {
  id: 'third-witness',
  title: 'The Third Witness',
  mood: ['stealth', 'mystery'],
  use: 'searching a room, interrogation, evidence board, being followed',
  key: 'E minor',
  bpm: 112,
  stepsPerBar: 14,
  humanize: 0.004,
  feel: { rim: 0.004, loose: 0.004 },
  master: { tone: 7500, drive: 1.15, duck: 0.9, reverb: 1.2, reverbTime: 2.2, reverbDamp: 0.8, echoSteps: 6, echoFeedback: 0.3, drumTone: 6000, level: 0.85 },
  kit: { dusty: true, kick: { level: 0.3 }, rim: { level: 0.24, room: 0.5 }, hat: { level: 0.07 }, tom: { from: 140, to: 70, level: 0.25 } },
  instruments: {
    bass: { type: 'pluck', level: 0.4, damp: 0.4, bright: 0.3, pick: 0.3, ring: 2, cutoff: 1400, release: 0.05, loose: 0.003, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.4]], finger: 0.4 },
    marimba: { type: 'mallet', level: 0.38, cutoff: 5000, release: 0.15, loose: 0.004, pan: -0.42, reverb: 0.35 },
    piano: { type: 'felt', level: 0.48, hard: 0.5, hammer: 0.6, cutoff: 5000, release: 0.3, loose: 0.007, pan: 0.25, reverb: 0.55, echo: 0.2 },
    clarinet: { type: 'wind', odd: 0.9, roll: 0.35, air: 0.09, vib: 8, attack: 0.06, level: 0.44, cutoff: 3800, release: 0.08, loose: 0.01, pan: 0.15, reverb: 0.55 },
    strings: { type: 'bow', players: 4, dark: 0.12, vib: 9, attack: 0.45, air: 0.05, level: 0.17, cutoff: 2600, release: 0.25, spread: 0.5, reverb: 0.5 },
  },
  chords: { Em: ['E2', 'B3', 'E4', 'G4'], C: ['C2', 'C4', 'E4', 'G4'], Am: ['A1', 'C4', 'E4', 'F#4'], B7: ['B1', 'A3', 'D#4', 'F#4'], Fs: ['F#1', 'A3', 'C4', 'E4'] },
  sections: [
    { name: 'no lights', bars: 4, prog: ['Em'], parts: { bass: STEPS } },
    { name: 'the desk', bars: 8, prog: A, parts: { bass: STEPS, piano: { notes: CLUE } }, drums: CREEP },
    { name: 'the drawer', bars: 8, prog: A, parts: { bass: STEPS, piano: { notes: CLUE }, marimba: WATCH, strings: { notes: STRINGS_A } }, drums: CREEP },
    { name: 'what they said', bars: 8, prog: B, parts: { bass: STEPS, clarinet: { notes: VOICE }, marimba: WATCH, strings: { notes: STRINGS_B } }, drums: CHASE },
    { name: 'footsteps', bars: 4, prog: ['Em', 'Em', 'B7', 'B7'], parts: { bass: STEPS, strings: { notes: [STRINGS_A[0], STRINGS_A[1], STRINGS_A[6], STRINGS_A[7]] } }, drums: { rim: '....x...x.....' } },
    { name: 'it fits', bars: 16, prog: [...A, ...B], parts: { bass: STEPS, piano: { notes: [...CLUE, ...line(14, 0.4, ...Array(8).fill('./14'))] }, clarinet: { notes: [...line(14, 0.4, ...Array(8).fill('./14')), ...VOICE] }, marimba: WATCH, strings: { notes: [...STRINGS_A, ...STRINGS_B] } }, drums: CHASE },
    { name: 'door left open', bars: 4, prog: ['Em', 'C', 'Em', 'Em'], parts: { marimba: WATCH, piano: { notes: line(14, 0.5, './4 B4/2 G5/2 F#5/6', 'E5/14', './14', './14') }, strings: { notes: [STRINGS_A[0], STRINGS_A[2], STRINGS_A[1], STRINGS_A[0]] } } },
  ],
};

})();

tracks["ticket-stub"] = (() => {
// Ticket Stub — lofi in Bb minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a sax melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Bbm9', 'Gbmaj9', 'Ebm9', 'F7b9'];
const PROG_B = ['Dbmaj7', 'Ab13', 'Gbmaj9', 'F7b9', 'Bbm9', 'Ebm9', 'Dbmaj7', 'F7b9'];

const THEME = [
  [[0, 'F5', 6], [6, 'Ab5', 2], [8, 'Bb5', 8]],
  [[0, 'Db6', 4], [4, 'Bb5', 4], [8, 'F5', 8]],
  [[0, 'Gb5', 4], [4, 'Bb5', 4], [8, 'Db6', 8]],
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'F5', 8]],
];
const BRIDGE = [
  [[0, 'F5', 4], [4, 'Ab5', 4], [8, 'Db6', 8]],
  [[0, 'C6', 4], [4, 'Ab5', 4], [8, 'Eb5', 8]],
  [[0, 'Db5', 4], [4, 'Gb5', 4], [8, 'Bb5', 8]],
  [[0, 'A5', 4], [4, 'F5', 4], [8, 'Eb5', 8]],
  [[0, 'Bb5', 4], [4, 'Db6', 4], [8, 'F5', 8]],
  [[0, 'Gb5', 4], [4, 'Bb5', 4], [8, 'Db6', 8]],
  [[0, 'Ab5', 4], [4, 'F5', 4], [8, 'Db5', 8]],
  [[0, 'C6', 8], [8, 'A5', 8]],
];

return {
  id: 'ticket-stub',
  title: 'Ticket Stub',
  mood: ['lofi', 'wistful'],
  use: 'old cinema, memory scene, end credits',
  key: 'Bb minor',
  bpm: 69,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.6, tone: 4300, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.45 }], cutoff: 1300, q: 1.2, env: [0.08, 0.3, 0.8, 0.25], level: 0.14, vibrato: { rate: 4.8, depth: 0.007, delay: 0.35 }, reverb: 0.55, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Bbm9: ['Bb1', 'Ab3', 'Db4', 'F4', 'C5'],
    Gbmaj9: ['Gb1', 'F3', 'Ab3', 'Bb3', 'Db4'],
    Ebm9: ['Eb2', 'Gb3', 'Bb3', 'Db4', 'F4'],
    F7b9: ['F1', 'Eb3', 'A3', 'C4', 'Gb4'],
    Dbmaj7: ['Db2', 'Ab3', 'C4', 'F4', 'Ab4'],
    Ab13: ['Ab1', 'Gb3', 'C4', 'F4', 'Bb4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["tidal-pulse"] = (() => {
// Tidal Pulse — melodic techno in A minor: a rolling arpeggio, a dark pad, a steady kick and a slow, sparse lead that never drops.

const LEAD = [
  [[0,  'E5',  6],  [6,  'A5',  2],  [8,  'C6',  8]],
  [[0,  'C6',  4],  [4,  'A5',  4],  [8,  'F5',  8]],
  [[0,  'D6',  6],  [6,  'B5',  2],  [8,  'G5',  8]],
  [[0,  'G5',  4],  [4,  'B5',  4],  [8,  'E5',  8]],
];
const ARP = { arp: '0123210130123210', len: 0.6, octave: 1 };
const ARP2 = { arp: '0120123101201231', len: 0.5, octave: 2 };
const PAD = { comp: [[0, 16, 0.8]] };
const BASS = { line: '.0.0.0.0.0.0.0.0', len: 0.9 };
const FOUR = { kick: 'X...X...X...X...', hat: '..O...O...O...O.', clap: '....x.......x...' };

const PROG = ['Am', 'F', 'G', 'Em'];

return {
  id: 'tidal-pulse',
  title: 'Tidal Pulse',
  mood: ['EDM', 'melodic techno'],
  use: 'underground club, tense exploration, night heist',
  key: 'A minor',
  bpm: 126,
  humanize: 0,
  master: { tone: 10000, drive: 1.5, duck: 0.3, reverb: 0.55, reverbTime: 2.2, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 44, sweep: 0.05, decay: 0.3, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    arp: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4, detune: 6 }], cutoff: 1500, filterEnv: 2200, filterDecay: 0.07, env: [0.002, 0.12, 0.2, 0.06], level: 0.22, echo: 0.45, reverb: 0.4, pan: 0.2, duck: true },
    arp2: { type: 'synth', wave: 'pulse25', env: [0.001, 0.08, 0.1, 0.05], level: 0.3, echo: 0.5, reverb: 0.4, pan: -0.25, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2400, env: [0.02, 0.4, 0.6, 0.4], level: 0.2, vibrato: { rate: 5, depth: 0.004, delay: 0.4 }, reverb: 0.6, echo: 0.4, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1500, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 500, filterEnv: 900, filterDecay: 0.06, q: 2, env: [0.003, 0.1, 0.7, 0.05], level: 0.16, duck: true },
  },
  chords: {
    Am: ['A1',  'E3',  'A3',  'C4',  'E4'],
    F: ['F1',  'C4',  'F4',  'A4'],
    G: ['G1',  'D4',  'G4',  'B4'],
    Em: ['E2',  'B3',  'E4',  'G4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { bass: BASS, pad: PAD }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'pulse', bars: 16, prog: PROG, parts: { arp: ARP, bass: BASS, pad: PAD }, drums: FOUR },
    { name: 'mist', bars: 8, prog: PROG, parts: { pad: PAD, lead: { notes: LEAD } } },
    { name: 'pulse, again', bars: 16, prog: PROG, parts: { arp: ARP, arp2: ARP2, lead: { notes: LEAD }, bass: BASS, pad: PAD }, drums: FOUR },
    { name: 'outro', bars: 4, prog: PROG, parts: { arp: ARP, pad: PAD }, drums: { kick: FOUR.kick } },
  ],
};

})();

tracks["tide-pool"] = (() => {
// Tide Pool — ambient in D. Slow pads, sub bass, scattered bells. No drums.

const PAD = { comp: [[0, 32, 0.8]] };
const SHIMMER = { arp: ['0.......2.......', '....1.......3...'], len: 6, octave: 1 };
const SUB = { line: [[0, 0, 16, 1]] };
const BELLS = [
  [[0, 'F#5', 8]], [[4, 'A5', 8], [12, 'E5', 4]],
  [[0, 'D5', 12]], [[8, 'C#6', 8]],
  [[0, 'B5', 8], [8, 'A5', 8]], [[0, 'F#5', 16]],
  [[4, 'E5', 4], [8, 'A5', 8]], [[0, 'B5', 16]],
];
// two bars per chord
const PROG = ['Dmaj9', 'Dmaj9', 'Bm9', 'Bm9', 'Gmaj7', 'Gmaj7', 'Asus2', 'Asus2'];

return {
  id: 'tide-pool',
  title: 'Tide Pool',
  mood: ['ambient', 'still'],
  use: 'title screen, pause, meditation, underwater',
  key: 'D major',
  bpm: 60,
  humanize: 0.01,
  master: { tone: 5000, drive: 0.8, duck: 0, reverb: 1, reverbTime: 5, echoSteps: 6, echoFeedback: 0.45 },
  instruments: {
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }, { wave: 'sine', octave: -1, gain: 0.8 }], cutoff: 700, env: [3, 2, 0.9, 4], level: 0.042, reverb: 0.7 },
    shimmer: { type: 'epiano', ratio: 5, index: 0.4, decay: 1.2, sustain: 0.2, release: 1.5, level: 0.16, reverb: 0.8, echo: 0.5 },
    sub: { type: 'synth', wave: 'sine', env: [1.5, 1, 0.9, 2], level: 0.13 },
    bell: { type: 'epiano', ratio: 3.5, index: 0.8, decay: 1, sustain: 0.15, release: 1.2, level: 0.42, reverb: 0.8, echo: 0.4 },
  },
  chords: {
    Dmaj9: ['D2', 'F#3', 'A3', 'C#4', 'E4'],
    Bm9: ['B1', 'D3', 'F#3', 'A3', 'C#4'],
    Gmaj7: ['G1', 'F#3', 'A3', 'B3', 'D4'],
    Asus2: ['A1', 'E3', 'A3', 'B3', 'E4'],
  },
  sections: [
    { name: 'low tide', bars: 8, prog: PROG, parts: { pad: PAD, shimmer: SHIMMER } },
    { name: 'pools', bars: 8, prog: PROG, parts: { pad: PAD, shimmer: SHIMMER, sub: SUB, bell: { notes: BELLS } } },
    { name: 'drift', bars: 8, prog: PROG, parts: { pad: PAD, sub: SUB, bell: { notes: BELLS.slice(4).concat(BELLS.slice(0, 4)) } } },
  ],
};

})();

tracks["tin-roof-rain"] = (() => {
// Tin Roof Rain — lofi in Bb major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a musicbox melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Bbmaj9', 'Gm9', 'Ebmaj9', 'F9'];
const PROG_B = ['Ebmaj9', 'Dm7', 'Gm9', 'F9', 'Ebmaj9', 'Cm7', 'F9', 'Bbmaj9'];

const THEME = [
  [[0, 'F5', 3], [3, 'D5', 1], [4, 'Bb4', 4], [8, 'D5', 4], [12, 'F5', 4]],
  [[0, 'G5', 4], [4, 'F5', 2], [6, 'D5', 2], [8, 'Bb4', 8]],
  [[0, 'G5', 2], [2, 'Bb5', 2], [4, 'G5', 4], [8, 'Eb5', 8]],
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'C6', 4], [12, 'A5', 4]],
];
const BRIDGE = [
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'Eb6', 8]],
  [[0, 'D6', 4], [4, 'A5', 4], [8, 'F5', 8]],
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'D5', 8]],
  [[0, 'C6', 4], [4, 'A5', 4], [8, 'E5', 4], [12, 'F5', 4]],
  [[0, 'G5', 4], [4, 'Bb5', 2], [6, 'G5', 2], [8, 'Eb5', 8]],
  [[0, 'G5', 4], [4, 'Eb5', 4], [8, 'C5', 8]],
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'F6', 8]],
  [[0, 'D6', 12], [12, 'F5', 4]],
];

return {
  id: 'tin-roof-rain',
  title: 'Tin Roof Rain',
  mood: ['lofi', 'rainy'],
  use: 'rainy day, reading nook, sleepy village',
  key: 'Bb major',
  bpm: 74,
  swing: 0.17,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.75, tone: 4500, drive: 1.4, duck: 0.4, reverb: 0.6, reverbTime: 2.6, echoSteps: 3, drumTone: 5500 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.233, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Bbmaj9: ['Bb1', 'A3', 'D4', 'F4', 'C5'],
    Gm9: ['G1', 'Bb3', 'D4', 'F4', 'A4'],
    Ebmaj9: ['Eb2', 'G3', 'Bb3', 'D4', 'F4'],
    F9: ['F1', 'Eb3', 'A3', 'C4', 'G4'],
    Dm7: ['D2', 'F3', 'A3', 'C4', 'E4'],
    Cm7: ['C2', 'Eb3', 'G3', 'Bb3', 'D4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["torii-mist"] = (() => {
// Torii Mist — Japanese-scale lofi: a koto-like pluck pattern, a breathy flute and gentle rain, in E minor pentatonic.

const COMP = { comp: [[0, 16, 0.8]], strum: 0.03 };
const ARP = { arp: '0.1.2.3.2.1.0.1.', len: 3 };
const BASS_A = [
  [[0, 'E2', 16, 0.8]],
  [[0, 'G1', 16, 0.8]],
  [[0, 'A1', 16, 0.8]],
  [[0, 'D2', 16, 0.8]],
  [[0, 'E2', 16, 0.8]],
  [[0, 'G1', 16, 0.8]],
  [[0, 'A1', 16, 0.8]],
  [[0, 'D2', 16, 0.8]],
];
const BASS_B = [
  [[0, 'E2', 16, 0.8]],
  [[0, 'D2', 16, 0.8]],
  [[0, 'C2', 16, 0.8]],
  [[0, 'B1', 16, 0.8]],
  [[0, 'E2', 16, 0.8]],
  [[0, 'D2', 16, 0.8]],
  [[0, 'C2', 16, 0.8]],
  [[0, 'B1', 16, 0.8]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[0, 'G5', 16]],
  [[0, 'B5', 16]],
  [[0, 'E6', 4], [4, 'E6', 4], [8, 'D6', 2], [10, 'B5', 2], [12, 'E6', 4]],
  [[0, 'D6', 4], [4, 'A5', 4], [8, 'E6', 8]],
  [[0, 'D6', 8], [10, 'B5', 4]],
  [[0, 'D6', 8], [10, 'B5', 4]],
  [[0, 'E6', 8], [8, 'A5', 8]],
  [[0, 'D6', 6], [6, 'B5', 2], [8, 'E6', 8]],
];
const LEAD_B = [
  [[0, 'G5', 8], [10, 'A5', 4]],
  [[0, 'D5', 8]],
  [[2, 'B5', 4], [8, 'E6', 6]],
  [[0, 'B5', 6], [6, 'A5', 2], [8, 'E6', 8]],
  [[4, 'D6', 4], [10, 'A5', 6]],
  [[4, 'D6', 4], [10, 'G5', 6]],
  [[2, 'B5', 4]],
  [[0, 'B5', 6], [6, 'D6', 2], [8, 'E6', 8]],
];
const GROOVE = { hat: 'x.x.x.x.x.x.x.x.' };
const SOFT = { hat: '..x...x...x...x.' };
const FULL = { kick: 'X.......x.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' };
const BRK = { hat: 'x.x.x.x.x.x.x.x.' };

return {
  id: 'torii-mist',
  title: 'Torii Mist',
  mood: ['lofi', 'japanese'],
  use: 'shrine path, morning fog, quiet pilgrimage',
  key: 'E minor pentatonic',
  bpm: 70,
  swing: 0.09,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.52, tone: 5315, drive: 1.28, duck: 0.15, reverb: 0.57, reverbTime: 2.88, drumTone: 9305, echoSteps: 3 },
  kit: {
    kick: { from: 95, to: 50, sweep: 0.07, decay: 0.28, level: 0.809 },
    snare: { freq: 2200, q: 0.6, level: 0.243, decay: 0.12, body: 200, bodyLevel: 0.07, late: 0.008 },
    hat: { freq: 4000, level: 0.067, decay: 0.1 },
    clap: { freq: 1500, level: 0.337, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.18 }], cutoff: 1400, filterEnv: 2500, filterDecay: 0.06, env: [0.002, 0.9, 0.04, 0.4], level: 0.208, glide: { from: -1, time: 0.04 }, reverb: 0.5, echo: 0.2 },
    bass: { type: 'synth', wave: 'sine', env: [0.5, 1, 0.9, 1], level: 0.174 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.155, vibrato: { rate: 5.05, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 700, env: [1.4, 1, 0.85, 1.8], level: 0.074, reverb: 0.75 },
  },
  chords: {
    'Em9': ['E2', 'G3', 'B3', 'D4', 'F#4'],
    'Gmaj7': ['G1', 'B3', 'D4', 'F#4'],
    'Am9': ['A1', 'C4', 'E4', 'G4', 'B4'],
    'Dmaj9': ['D2', 'F#3', 'A3', 'C#4', 'E4'],
    'Em7': ['E2', 'G3', 'B3', 'D4'],
    'Cmaj7': ['C2', 'E4', 'G4', 'B4'],
    'Bsus4': ['B1', 'E4', 'F#4', 'B4', 'E5'],
  },
  sections: [
    { name: 'rain', bars: 4, prog: ['Em9', 'Gmaj7', 'Am9', 'Dmaj9'], parts: { pad: PAD }, drums: SOFT },
    { name: 'koto', bars: 8, prog: ['Em9', 'Gmaj7', 'Am9', 'Dmaj9', 'Em9', 'Gmaj7', 'Am9', 'Dmaj9'], parts: { pad: PAD, keys: ARP, bass: { notes: BASS_A } }, drums: SOFT },
    { name: 'flute', bars: 8, prog: ['Em9', 'Gmaj7', 'Am9', 'Dmaj9', 'Em9', 'Gmaj7', 'Am9', 'Dmaj9'], parts: { pad: PAD, keys: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: FULL },
    { name: 'flute, again', bars: 8, prog: ['Em7', 'Dmaj9', 'Cmaj7', 'Bsus4', 'Em7', 'Dmaj9', 'Cmaj7', 'Bsus4'], parts: { pad: PAD, keys: ARP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: FULL },
    { name: 'bell', bars: 4, prog: ['Em9', 'Gmaj7', 'Am9', 'Dmaj9'], parts: { pad: PAD, keys: ARP }, drums: SOFT },
  ],
};

})();

tracks["toy-march"] = (() => {
// Toy March — a wind-up toy band in C. Glockenspiel tune, oom-pah tuba, snare drum, a trio in F.

const TUBA = { line: [[0, 0, 3, 1], [4, 7, 2, 0.6], [8, 0, 3, 0.9], [12, 7, 2, 0.6]] };
const BRASS = { comp: [[4, 2, 0.6], [12, 2, 0.6]] };
const DRUMS = { kick: 'X.......X.......', snare: 'X.xxX.x.X.xxX.x.', crash: ['X...............', ...Array(7).fill('................')] };
const FILL = { snare: 'X.xxX.x.XxxxXxXX' };

const A = [
  [[0, 'G5', 2], [2, 'G5', 2], [4, 'E5', 2], [6, 'C5', 2], [8, 'E5', 4], [12, 'G5', 4]],
  [[0, 'F5', 2], [2, 'F5', 2], [4, 'D5', 2], [6, 'B4', 2], [8, 'D5', 4], [12, 'F5', 4]],
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'C6', 4], [8, 'A5', 2], [10, 'F5', 2], [12, 'A5', 4]],
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'D5', 2], [6, 'B4', 2], [8, 'D5', 8]],
  [[0, 'G5', 2], [2, 'G5', 2], [4, 'E5', 2], [6, 'C5', 2], [8, 'E5', 4], [12, 'G5', 4]],
  [[0, 'F5', 2], [2, 'F5', 2], [4, 'D5', 2], [6, 'B4', 2], [8, 'D5', 4], [12, 'G5', 4]],
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 2], [6, 'F5', 2], [8, 'E5', 2], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'C5', 4], [4, 'G4', 4], [8, 'C5', 8]],
];
const TRIO = [
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'A5', 4], [12, 'F5', 4]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'F5', 2], [2, 'G5', 2], [4, 'A5', 2], [6, 'Bb5', 2], [8, 'C6', 8]],
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'E5', 8]],
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'A5', 4], [12, 'F5', 4]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'B5', 4], [4, 'D6', 4], [8, 'B5', 4], [12, 'G5', 4]],
  [[0, 'F5', 4], [4, 'D5', 4], [8, 'B4', 8]],
];

return {
  id: 'toy-march',
  title: 'Toy March',
  mood: ['march', 'playful'],
  use: 'kids game, tutorial, toy shop',
  key: 'C major',
  bpm: 116,
  humanize: 0.003,
  master: { tone: 9000, drive: 1, duck: 0, reverb: 0.35, reverbTime: 1.5, drumTone: 10000 },
  kit: {
    kick: { from: 90, to: 45, sweep: 0.08, decay: 0.35, level: 0.9 },
    snare: { freq: 2800, q: 0.9, level: 0.4, decay: 0.09, body: 240, bodyLevel: 0.12, late: 0 },
    crash: { freq: 5000, level: 0.18, decay: 1.4 },
  },
  instruments: {
    glock: { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.4, sustain: 0.15, release: 0.5, level: 0.35, reverb: 0.4 },
    tuba: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'triangle', gain: 0.8 }], cutoff: 450, filterEnv: 300, filterDecay: 0.08, env: [0.02, 0.2, 0.7, 0.08], level: 0.18, gate: 0.8 },
    brass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 1300, filterEnv: 900, filterDecay: 0.08, env: [0.02, 0.2, 0.6, 0.08], level: 0.25, reverb: 0.25, pan: 0.2 },
  },
  chords: {
    C: ['C2', 'E3', 'G3', 'C4'],
    G7: ['G1', 'F3', 'B3', 'D4'],
    F: ['F1', 'A3', 'C4', 'F4'],
    C7: ['C2', 'E3', 'Bb3', 'C4'],
  },
  sections: [
    { name: 'wind up', bars: 4, prog: ['C', 'G7', 'C', 'G7'], parts: { tuba: TUBA, brass: BRASS }, drums: { snare: DRUMS.snare, kick: DRUMS.kick }, fill: FILL },
    { name: 'parade', bars: 8, prog: ['C', 'G7', 'F', 'G7', 'C', 'G7', 'F', 'C'], parts: { tuba: TUBA, brass: BRASS, glock: { notes: A } }, drums: DRUMS, fill: FILL },
    { name: 'trio', bars: 8, prog: ['F', 'C7', 'F', 'C7', 'F', 'C7', 'G7', 'G7'], parts: { tuba: TUBA, brass: BRASS, glock: { notes: TRIO } }, drums: DRUMS, fill: FILL },
    { name: 'parade, again', bars: 8, prog: ['C', 'G7', 'F', 'G7', 'C', 'G7', 'F', 'C'], parts: { tuba: TUBA, brass: BRASS, glock: { notes: A } }, drums: DRUMS, fill: { kick: 'X.......X...X...', snare: 'X.xxX.x.X...X...' } },
  ],
};

})();

tracks["tram-line-9"] = (() => {
// Tram Line 9 — a lofi head in 5/4 (3+2) in A dorian: piano comp, walking bass, vibes tune, brushes and a bridge that leaves the mode.

const KEYS = { comp: [[0, 5, 0.8], [6, 2, 0.5], [12, 4, 0.7], [16, 3, 0.6]], strum: 0.01 };
const BASS_A = [
  [[0, 'A2', 3], [4, 'E3', 3], [8, 'G3', 3], [12, 'E3', 3], [16, 'C3', 3]],
  [[0, 'D2', 3], [4, 'A2', 3], [8, 'C3', 3], [12, 'F#2', 3], [16, 'A2', 3]],
  [[0, 'G2', 3], [4, 'D3', 3], [8, 'B2', 3], [12, 'F#2', 3], [16, 'D3', 3]],
  [[0, 'E2', 3], [4, 'B2', 3], [8, 'D3', 3], [12, 'B2', 3], [16, 'G2', 3]],
];
const BASS_B = [
  [[0, 'F2', 3], [4, 'C3', 3], [8, 'A2', 3], [12, 'E3', 3], [16, 'C3', 3]],
  [[0, 'E2', 3], [4, 'B2', 3], [8, 'G2', 3], [12, 'D3', 3], [16, 'B2', 3]],
  [[0, 'D2', 3], [4, 'A2', 3], [8, 'F2', 3], [12, 'C3', 3], [16, 'A2', 3]],
  [[0, 'E2', 3], [4, 'B2', 3], [8, 'G#2', 3], [12, 'D3', 3], [16, 'B2', 3]],
];
const HEAD = [
  [[0, 'E5', 4], [4, 'G5', 2], [6, 'A5', 6], [12, 'G5', 4], [16, 'E5', 4]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'C6', 4], [12, 'A5', 4], [16, 'F#5', 4]],
  [[0, 'D5', 6], [6, 'G5', 2], [8, 'B5', 6], [14, 'A5', 2], [16, 'G5', 4]],
  [[0, 'G5', 4], [4, 'E5', 2], [6, 'D5', 2], [8, 'B4', 8], [16, 'E5', 4]],
  [[0, 'A5', 6], [6, 'G5', 2], [8, 'E5', 4], [12, 'C5', 4], [16, 'E5', 4]],
  [[0, 'D5', 4], [4, 'F#5', 4], [8, 'A5', 6], [14, 'C6', 2], [16, 'A5', 4]],
  [[0, 'B5', 4], [4, 'A5', 2], [6, 'G5', 2], [8, 'D5', 6], [14, 'F#5', 2], [16, 'G5', 4]],
  [[0, 'E5', 8], [8, 'B4', 4], [12, 'D5', 4], [16, 'E5', 4]],
];
const BRIDGE = [
  [[0, 'A5', 6], [6, 'C6', 2], [8, 'B5', 6], [14, 'A5', 6]],
  [[0, 'G5', 4], [4, 'B5', 4], [8, 'A5', 4], [12, 'G5', 4], [16, 'E5', 4]],
  [[0, 'F5', 6], [6, 'E5', 2], [8, 'D5', 6], [14, 'C5', 6]],
  [[0, 'D5', 4], [4, 'G#5', 4], [8, 'B5', 8], [16, 'G#5', 4]],
];
const GROOVE = { kick: 'X...........X.......', snare: '........x.......x...', hat: 'x.x.x.x.x.x.x.x.x.x.' };
const SOFT = { hat: 'x.x.x.x.x.x.x.x.x.x.' };
const FILL = { snare: '........x.......xxxx' };

return {
  id: 'tram-line-9',
  title: 'Tram Line 9',
  mood: ['lofi', 'odd-meter'],
  use: 'city tram ride, odd-time cafe, thoughtful commute',
  key: 'A dorian',
  bpm: 84,
  stepsPerBar: 20,
  swing: 0.14,
  humanize: 0.01,
  master: { crackle: 0.3, tone: 6000, drive: 1.2, duck: 0.15, reverb: 0.45, reverbTime: 1.9, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.26, level: 0.832 },
    snare: { freq: 2800, q: 0.6, level: 0.297, decay: 0.12, body: 200, bodyLevel: 0.1, late: 0.006 },
    hat: { freq: 6800, level: 0.083, decay: 0.04 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.9, indexDecay: 0.22, decay: 0.9, sustain: 0.1, release: 0.4, level: 0.2, reverb: 0.4, echo: 0.08, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.219 },
    lead: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.2, tremolo: 0.5, tremoloRate: 5, reverb: 0.5, echo: 0.25, duck: true },
  },
  chords: {
    Am9: ['A1', 'G3', 'B3', 'C4', 'E4'],
    D9: ['D2', 'C4', 'E4', 'F#4', 'A4'],
    Gmaj7: ['G1', 'B3', 'D4', 'F#4'],
    Em7: ['E2', 'D4', 'G4', 'B4'],
    Fmaj7s11: ['F2', 'A3', 'C4', 'E4', 'B4'],
    Dm9: ['D2', 'C4', 'E4', 'F4', 'A4'],
    E7: ['E2', 'D4', 'G#4', 'B4'],
  },
  sections: [
    { name: 'platform', bars: 2, prog: ['Am9', 'D9'], parts: { keys: KEYS } },
    { name: 'head', bars: 8, prog: ['Am9', 'D9', 'Gmaj7', 'Em7'], parts: { keys: KEYS, bass: { notes: BASS_A }, lead: { notes: HEAD } }, drums: GROOVE, fill: FILL },
    { name: 'bridge', bars: 4, prog: ['Fmaj7s11', 'Em7', 'Dm9', 'E7'], parts: { keys: KEYS, bass: { notes: BASS_B }, lead: { notes: BRIDGE } }, drums: GROOVE, fill: FILL },
    { name: 'head, again', bars: 8, prog: ['Am9', 'D9', 'Gmaj7', 'Em7'], parts: { keys: KEYS, bass: { notes: BASS_A }, lead: { notes: HEAD } }, drums: GROOVE, fill: FILL },
    { name: 'terminus', bars: 2, prog: ['Am9', 'D9'], parts: { keys: KEYS, bass: { notes: BASS_A } }, drums: SOFT },
  ],
};

})();

tracks["two-chords-one-window"] = (() => {
// Two Chords, One Window — the same two-chord loop climbs a step each time the light changes: D, E, F, then back down at night. Piano arpeggios, a cello-like tune and a faint shaker.

const ARP = { arp: '0.1.2.3.2.1.0.1.', len: 3 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 16, 0.8]] };
const CELLO_D = [
  [[0, 'F#4', 6], [6, 'A4', 2], [8, 'B4', 8]],
  [[0, 'A4', 4], [4, 'F#4', 4], [8, 'E4', 8]],
];
const CELLO_E = [
  [[0, 'G#4', 6], [6, 'B4', 2], [8, 'C#5', 8]],
  [[0, 'B4', 4], [4, 'G#4', 4], [8, 'F#4', 8]],
];
const CELLO_F = [
  [[0, 'A4', 6], [6, 'C5', 2], [8, 'D5', 8]],
  [[0, 'C5', 4], [4, 'A4', 4], [8, 'G4', 8]],
];
const SHAKE = { hat: 'x.x.x.x.x.x.x.x.' };
const BEAT = { kick: 'X.......X.......', hat: 'x.x.x.x.x.x.x.x.', snare: '............x...' };

return {
  id: 'two-chords-one-window',
  title: 'Two Chords, One Window',
  mood: ['lofi', 'modulating'],
  use: 'a day passing, time-lapse, long window scene, loading screen',
  key: 'D major, rising',
  bpm: 72,
  swing: 0.1,
  humanize: 0.012,
  master: { crackle: 0.3, tone: 5600, drive: 1.1, duck: 0.05, reverb: 0.5, reverbTime: 2.4, echoSteps: 3, drumTone: 8500 },
  kit: {
    kick: { from: 95, to: 52, sweep: 0.07, decay: 0.24, level: 5.324 },
    snare: { freq: 2400, q: 0.6, level: 1.597, decay: 0.1, body: 200, bodyLevel: 0.06, late: 0 },
    hat: { freq: 5500, level: 0.638, decay: 0.04 },
  },
  instruments: {
    arp: { type: 'epiano', ratio: 1, index: 0.8, indexDecay: 0.22, decay: 0.9, sustain: 0.1, release: 0.4, level: 0.161, reverb: 0.4, echo: 0.1, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 800, env: [1.4, 1, 0.85, 1.8], level: 0.08, reverb: 0.75 },
    cello: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.5 }], cutoff: 900, env: [0.12, 0.3, 0.8, 0.4], level: 0.2, vibrato: { rate: 5.2, depth: 0.007, delay: 0.2 }, reverb: 0.5, echo: 0.1, gate: 0.97 },
    bass: { type: 'synth', wave: 'sine', env: [0.2, 1, 0.9, 0.8], level: 0.187 },
  },
  chords: {
    Dmaj9: ['D2', 'A3', 'C#4', 'E4', 'F#4'],
    Bm9: ['B1', 'A3', 'C#4', 'D4', 'F#4'],
    Emaj9: ['E2', 'B3', 'D#4', 'F#4', 'G#4'],
    'C#m9': ['C#2', 'B3', 'D#4', 'E4', 'G#4'],
    Fmaj9: ['F2', 'C4', 'E4', 'G4', 'A4'],
    Dm9: ['D2', 'C4', 'E4', 'F4', 'A4'],
  },
  sections: [
    { name: 'dawn', bars: 8, prog: ['Dmaj9', 'Bm9'], parts: { arp: ARP, pad: PAD } },
    { name: 'morning', bars: 8, prog: ['Dmaj9', 'Bm9'], parts: { arp: ARP, pad: PAD, bass: BASS, cello: { notes: CELLO_D } }, drums: SHAKE },
    { name: 'noon', bars: 8, prog: ['Emaj9', 'C#m9'], parts: { arp: ARP, pad: PAD, bass: BASS, cello: { notes: CELLO_E } }, drums: BEAT },
    { name: 'dusk', bars: 8, prog: ['Fmaj9', 'Dm9'], parts: { arp: ARP, pad: PAD, bass: BASS, cello: { notes: CELLO_F } }, drums: BEAT },
    { name: 'night', bars: 8, prog: ['Dmaj9', 'Bm9'], parts: { arp: { ...ARP, octave: -1 }, pad: PAD, cello: { notes: CELLO_D, octave: -1 } } },
  ],
};

})();

tracks["unsent-letter"] = (() => {
// Unsent Letter — a slow piano ballad with sparse chords, a pad that swells and a tender tune, in F minor.

const COMP = { comp: [[0, 6, 0.65], [6, 4, 0.5], [10, 6, 0.55]], strum: 0.03 };
const BASS_A = [
  [[0, 'F2', 12, 0.9]],
  [[0, 'C2', 12, 0.9]],
  [[0, 'Db2', 12, 0.9]],
  [[0, 'Ab1', 12, 0.9]],
  [[0, 'F2', 12, 0.9]],
  [[0, 'C2', 12, 0.9]],
  [[0, 'Db2', 12, 0.9]],
  [[0, 'Ab1', 12, 0.9]],
];
const BASS_B = [
  [[0, 'F2', 12, 0.9]],
  [[0, 'Db2', 12, 0.9]],
  [[0, 'Ab1', 12, 0.9]],
  [[0, 'Eb2', 12, 0.9]],
  [[0, 'F2', 12, 0.9]],
  [[0, 'Db2', 12, 0.9]],
  [[0, 'Ab1', 12, 0.9]],
  [[0, 'Eb2', 12, 0.9]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[0, 'Ab5', 4], [4, 'C6', 4], [8, 'Db6', 2], [10, 'Eb6', 2], [12, 'F6', 4]],
  [[0, 'C6', 4], [4, 'Eb6', 4], [10, 'F6', 2], [12, 'G6', 4]],
  [[0, 'F6', 16]],
  [[0, 'Ab6', 6], [6, 'G6', 2], [8, 'F6', 8]],
  [[0, 'Ab6', 6], [6, 'G6', 10]],
  [[0, 'C7', 6], [6, 'Bb6', 10]],
  [[0, 'Ab6', 6], [8, 'F6', 8]],
  [[0, 'Eb6', 4], [4, 'C6', 4], [8, 'F6', 8]],
];
const LEAD_B = [
  [[0, 'Eb6', 6], [8, 'C6', 8]],
  [[0, 'Ab6', 6], [8, 'F6', 8]],
  [[0, 'Eb6', 8], [8, 'Ab6', 8]],
  [[0, 'G6', 2], [2, 'Eb6', 2], [4, 'G6', 4], [8, 'C7', 8]],
  [[0, 'Ab6', 16]],
  [[0, 'C7', 16]],
  [[0, 'Ab6', 4], [8, 'Ab6', 8]],
  [[0, 'G6', 4], [4, 'Eb6', 4], [8, 'C6', 8]],
];
const GROOVE = { kick: 'X...............' };
const SOFT = { hat: 'x.......x.......' };
const BRK = { kick: 'X...............' };
const FULL = { kick: 'X...............' };

return {
  id: 'unsent-letter',
  title: 'Unsent Letter',
  mood: ['lofi', 'piano'],
  use: 'sad memory, mailbox scene, slow reflection',
  key: 'F minor',
  bpm: 68,
  swing: 0.08,
  humanize: 0.012,
  master: { wobble: false, crackle: 0.46, tone: 4801, drive: 1.0, duck: 0.06, reverb: 0.52, reverbTime: 2.67, drumTone: 6976, echoSteps: 3 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.25, level: 1.338 },
    snare: { freq: 2600, q: 0.6, level: 0.573, decay: 0.1, body: 200, bodyLevel: 0.06, late: 0.008 },
    hat: { freq: 7000, level: 0.191, decay: 0.04 },
    clap: { freq: 1500, level: 0.956, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.82, indexDecay: 0.22, decay: 0.9, sustain: 0.1, release: 0.4, level: 0.258, reverb: 0.4, echo: 0.08, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.45 }], cutoff: 520, env: [0.012, 0.5, 0.6, 0.15], level: 0.2 },
    lead: { type: 'epiano', ratio: 5, index: 0.5, indexDecay: 0.3, decay: 1.2, sustain: 0.05, release: 0.8, level: 0.348, reverb: 0.6, echo: 0.3, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth' }, { wave: 'sawtooth', detune: 12 }], cutoff: 1100, env: [1.3, 0.8, 0.85, 1.6], level: 0.09, vibrato: { rate: 5, depth: 0.003, delay: 0.8 }, reverb: 0.7 },
  },
  chords: {
    'Fm': ['F2', 'Ab3', 'C4', 'F4', 'Ab4'],
    'Cm': ['C2', 'Eb4', 'G4', 'C5', 'Eb5'],
    'Dbmaj7': ['Db2', 'F3', 'Ab3', 'C4'],
    'Ab': ['Ab1', 'C4', 'Eb4', 'Ab4', 'C5'],
    'Fm9': ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    'Eb': ['Eb2', 'G3', 'Bb3', 'Eb4', 'G4'],
  },
  sections: [
    { name: 'first lines', bars: 4, prog: ['Fm', 'Cm', 'Dbmaj7', 'Ab'], parts: { keys: COMP } },
    { name: 'verse', bars: 8, prog: ['Fm', 'Cm', 'Dbmaj7', 'Ab', 'Fm', 'Cm', 'Dbmaj7', 'Ab'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: SOFT },
    { name: 'melody', bars: 8, prog: ['Fm', 'Cm', 'Dbmaj7', 'Ab', 'Fm', 'Cm', 'Dbmaj7', 'Ab'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A }, pad: PAD }, drums: GROOVE },
    { name: 'bridge', bars: 8, prog: ['Fm9', 'Dbmaj7', 'Ab', 'Eb', 'Fm9', 'Dbmaj7', 'Ab', 'Eb'], parts: { keys: COMP, pad: PAD, lead: { notes: LEAD_B } } },
    { name: 'last verse', bars: 8, prog: ['Fm', 'Cm', 'Dbmaj7', 'Ab', 'Fm', 'Cm', 'Dbmaj7', 'Ab'], parts: { keys: COMP, bass: { notes: BASS_A }, pad: PAD, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'after', bars: 4, prog: ['Fm', 'Cm', 'Dbmaj7', 'Ab'], parts: { keys: COMP } },
  ],
};

})();

tracks["velvet-floor"] = (() => {
// Velvet Floor — disco in G minor: octave-jumping bass, open hi-hats on the off-beat, string stabs, funky guitar, a soaring string line.

const BASS = { line: '0c0c0c0c5h5h7j7j', len: 0.9 };
const GUITAR = { arp: '.0.1.0.1.0.1.0.1', len: 0.4 };
const STABS = { comp: [[6, 1, 0.9], [14, 2, 0.8]] };
const DRUMS = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: 'x.O.x.O.x.O.x.O.' };

const STRINGS = [
  [[0, 'D6', 4], [4, 'Bb5', 4], [8, 'G5', 4], [12, 'A5', 4]],
  [[0, 'Bb5', 4], [4, 'C6', 4], [8, 'D6', 8]],
  [[0, 'F6', 4], [4, 'Eb6', 4], [8, 'D6', 4], [12, 'C6', 4]],
  [[0, 'D6', 12], [12, 'A5', 4]],
];
const PROG = ['Gm7', 'Gm7', 'Cm7', 'D7'];

return {
  id: 'velvet-floor',
  title: 'Velvet Floor',
  mood: ['disco', 'glam'],
  use: 'night club, fashion show, dance battle',
  key: 'G minor',
  bpm: 120,
  humanize: 0.002,
  master: { tone: 10000, drive: 1.3, duck: 0.3, reverb: 0.45, reverbTime: 1.8, drumTone: 11000 },
  kit: {
    kick: { from: 120, to: 48, sweep: 0.05, decay: 0.22, level: 0.9 },
    clap: { freq: 1400, level: 0.45, decay: 0.16 },
    hat: { freq: 8000, level: 0.08, decay: 0.03, open: 0.18 },
  },
  instruments: {
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 700, filterEnv: 1200, filterDecay: 0.05, env: [0.003, 0.1, 0.6, 0.04], level: 0.12 },
    guitar: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2600, filterEnv: 1500, filterDecay: 0.02, q: 2, env: [0.002, 0.05, 0.1, 0.03], level: 0.32, pan: -0.3 },
    stabs: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 3000, env: [0.005, 0.15, 0.3, 0.1], level: 0.24, reverb: 0.4, pan: 0.3 },
    strings: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }], cutoff: 3200, env: [0.08, 0.3, 0.85, 0.3], level: 0.19, vibrato: { rate: 5.5, depth: 0.005, delay: 0.3 }, reverb: 0.5, duck: true },
  },
  chords: {
    Gm7: ['G1', 'F4', 'Bb4', 'D5'],
    Cm7: ['C2', 'Eb4', 'G4', 'Bb4'],
    D7: ['D2', 'F#4', 'A4', 'C5'],
  },
  sections: [
    { name: 'doors', bars: 4, prog: PROG, parts: { bass: BASS, guitar: GUITAR }, drums: DRUMS },
    { name: 'floor', bars: 8, prog: PROG, parts: { bass: BASS, guitar: GUITAR, stabs: STABS }, drums: DRUMS },
    { name: 'strings', bars: 8, prog: PROG, parts: { bass: BASS, guitar: GUITAR, stabs: STABS, strings: { notes: STRINGS } }, drums: DRUMS },
  ],
};

})();

tracks["velvet-operator"] = (() => {
// Velvet Operator — smooth quiet-storm groove in D minor: a running funk bass written note by note, dry cut-up guitar, Rhodes pads and an original saxophone-style tune on top. A style study; the melody and changes are new.

const KEYS = { comp: [[0, 8, 0.75], [8, 8, 0.65]], strum: 0.012 };
const GTR = { comp: [[2, 1, 0.8], [5, 1, 0.55], [7, 1, 0.7], [10, 1, 0.8], [13, 1, 0.55], [15, 1, 0.6]], strum: 0.008 };
const BASS = [
  [[0, 'D2', 3], [4, 'D3', 1], [6, 'C3', 1], [7, 'A2', 1], [8, 'F2', 3], [12, 'A2', 2], [14, 'C3', 2]],
  [[0, 'Bb1', 3], [4, 'Bb2', 1], [6, 'A2', 1], [7, 'F2', 1], [8, 'D2', 3], [12, 'F2', 2], [14, 'A2', 2]],
  [[0, 'G1', 3], [4, 'G2', 1], [6, 'F2', 1], [7, 'D2', 1], [8, 'Bb1', 3], [12, 'D2', 2], [14, 'F2', 2]],
  [[0, 'A1', 3], [4, 'A2', 1], [6, 'G2', 1], [7, 'E2', 1], [8, 'C#2', 3], [12, 'E2', 2], [14, 'G2', 2]],
];
const SAX = [
  [[2, 'A4', 3], [6, 'D5', 2], [8, 'F5', 6], [14, 'E5', 2]],
  [[0, 'D5', 4], [4, 'C5', 2], [6, 'A4', 2], [8, 'F4', 8]],
  [[2, 'Bb4', 3], [6, 'D5', 2], [8, 'G5', 4], [12, 'F5', 4]],
  [[0, 'E5', 6], [6, 'C#5', 2], [8, 'A4', 4], [14, 'G4', 2]],
];
const SAX2 = [
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'G5', 2], [10, 'F5', 2], [12, 'D5', 4]],
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'A5', 6], [10, 'G5', 2], [12, 'F5', 4]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'A5', 2], [10, 'G5', 2], [12, 'D5', 4]],
  [[0, 'C#5', 4], [4, 'E5', 4], [8, 'A5', 6], [14, 'G5', 2]],
];
const GROOVE = { kick: 'X.....x..x.x....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.xo', clap: '................' };
const FILL = { snare: '....X.....X.xxxx' };
const PROG = ['Dm9', 'Bbmaj9', 'Gm9', 'A7'];

return {
  id: 'velvet-operator',
  title: 'Velvet Operator',
  mood: ['lofi', 'quiet-storm'],
  use: 'night drive, hotel lounge, slick heist planning, late radio',
  key: 'D minor',
  bpm: 116,
  swing: 0.12,
  humanize: 0.008,
  master: { crackle: 0, tone: 7500, drive: 1.1, duck: 0.15, reverb: 0.4, reverbTime: 1.7, echoSteps: 3, drumTone: 8000 },
  kit: {
    kick: { from: 110, to: 50, sweep: 0.07, decay: 0.26, level: 0.8 },
    snare: { freq: 2400, q: 0.6, level: 0.38, decay: 0.13, body: 200, bodyLevel: 0.18, late: 0.006 },
    hat: { freq: 7500, level: 0.08, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.1, indexDecay: 0.5, decay: 1.2, sustain: 0.3, release: 0.4, level: 0.15, tremolo: 0.15, tremoloRate: 4, reverb: 0.35, duck: true },
    gtr: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.2, detune: 7 }], cutoff: 1900, filterEnv: 1500, filterDecay: 0.05, env: [0.003, 0.12, 0.1, 0.06], level: 0.34, reverb: 0.25, echo: 0.2, gate: 0.9 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'sine' }], cutoff: 600, filterEnv: 500, filterDecay: 0.08, env: [0.005, 0.2, 0.55, 0.06], level: 0.15, dist: 1.2 },
    sax: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.25, detune: 4 }], cutoff: 1500, filterEnv: 700, filterDecay: 0.25, env: [0.05, 0.2, 0.75, 0.2], level: 0.3, vibrato: { rate: 5.2, depth: 0.008, delay: 0.35 }, breath: { level: 0.05, freq: 2.5, q: 2 }, glide: { from: -1, time: 0.06 }, reverb: 0.4, echo: 0.2, gate: 0.92 },
  },
  chords: {
    Dm9: ['D2', 'C4', 'E4', 'F4', 'A4'],
    Bbmaj9: ['Bb1', 'A3', 'C4', 'D4', 'F4'],
    Gm9: ['G1', 'F3', 'A3', 'Bb3', 'D4'],
    A7: ['A1', 'G3', 'C#4', 'E4', 'A4'],
  },
  sections: [
    { name: 'lounge', bars: 4, prog: PROG, parts: { keys: KEYS } },
    { name: 'groove in', bars: 8, prog: PROG, parts: { keys: KEYS, gtr: GTR, bass: { notes: BASS } }, drums: GROOVE, fill: FILL },
    { name: 'tune', bars: 8, prog: PROG, parts: { keys: KEYS, gtr: GTR, bass: { notes: BASS }, sax: { notes: SAX } }, drums: GROOVE, fill: FILL },
    { name: 'tune, higher', bars: 8, prog: PROG, parts: { keys: KEYS, gtr: GTR, bass: { notes: BASS }, sax: { notes: SAX2 } }, drums: GROOVE, fill: FILL },
    { name: 'tune, again', bars: 8, prog: PROG, parts: { keys: KEYS, gtr: GTR, bass: { notes: BASS }, sax: { notes: SAX } }, drums: GROOVE, fill: FILL },
    { name: 'fade', bars: 4, prog: PROG, parts: { keys: KEYS, bass: { notes: BASS } } },
  ],
};

})();

tracks["velvet-trio"] = (() => {
// Velvet Trio — jazz-hop in Bb major: acoustic-leaning piano, a walking bass written note by note, soft brushes and a solo chorus between two heads.

const COMP = { comp: [[0, 3, 0.8], [6, 2, 0.5], [10, 3, 0.7]], strum: 0.01 };
const BASS = [
  [[0, 'Bb1', 3], [4, 'D2', 3], [8, 'F2', 3], [12, 'A2', 3]],
  [[0, 'G1', 3], [4, 'Bb1', 3], [8, 'D2', 3], [12, 'F2', 3]],
  [[0, 'C2', 3], [4, 'Eb2', 3], [8, 'G2', 3], [12, 'Bb2', 3]],
  [[0, 'F2', 3], [4, 'A2', 3], [8, 'C3', 3], [12, 'Eb3', 3]],
  [[0, 'Bb1', 3], [4, 'D2', 3], [8, 'F2', 3], [12, 'A2', 3]],
  [[0, 'G1', 3], [4, 'Bb1', 3], [8, 'D2', 3], [12, 'F2', 3]],
  [[0, 'Eb2', 3], [4, 'G2', 3], [8, 'Bb2', 3], [12, 'D3', 3]],
  [[0, 'F2', 3], [4, 'A2', 3], [8, 'C3', 3], [12, 'E3', 3]],
];
const HEAD = [
  [[0, 'F5', 4], [4, 'D5', 2], [6, 'F5', 2], [8, 'A5', 6], [14, 'G5', 2]],
  [[0, 'G5', 4], [4, 'F5', 4], [8, 'D5', 8]],
  [[0, 'Eb5', 4], [4, 'G5', 4], [8, 'Bb5', 4], [12, 'G5', 4]],
  [[0, 'A5', 4], [4, 'F5', 2], [6, 'Eb5', 2], [8, 'C5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'Bb5', 6], [14, 'A5', 2]],
  [[0, 'G5', 4], [4, 'D5', 4], [8, 'Bb4', 8]],
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'D5', 8]],
  [[0, 'C5', 2], [2, 'Eb5', 2], [4, 'F5', 4], [8, 'A4', 8]],
];
const SOLO = [
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'A5', 2], [6, 'C6', 2], [8, 'Bb5', 4], [12, 'F5', 4]],
  [[0, 'G5', 2], [2, 'F5', 2], [4, 'D5', 2], [6, 'Bb4', 2], [8, 'D5', 4], [12, 'F5', 4]],
  [[0, 'G5', 2], [2, 'Bb5', 2], [4, 'Eb6', 4], [8, 'D6', 2], [10, 'Bb5', 2], [12, 'G5', 4]],
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'Eb6', 2], [6, 'C6', 2], [8, 'A5', 4], [12, 'F5', 4]],
  [[0, 'F5', 2], [2, 'A5', 2], [4, 'D6', 4], [8, 'C6', 2], [10, 'A5', 2], [12, 'F5', 4]],
  [[0, 'D6', 2], [2, 'Bb5', 2], [4, 'G5', 2], [6, 'F5', 2], [8, 'D5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'D6', 4], [12, 'Bb5', 4]],
  [[0, 'C6', 2], [2, 'A5', 2], [4, 'Eb5', 2], [6, 'F5', 2], [8, 'A5', 8]],
];
const BRUSH = { kick: 'X.........x.....', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { snare: '....x.......xxxx' };
const PROG = ['Bbmaj7', 'Gm7', 'Cm7', 'F7', 'Bbmaj7', 'Gm7', 'Ebmaj7', 'F7'];

return {
  id: 'velvet-trio',
  title: 'Velvet Trio',
  mood: ['lofi', 'jazz-hop'],
  use: 'jazz club, detective office, late-night menu',
  key: 'Bb major',
  bpm: 80,
  swing: 0.24,
  humanize: 0.01,
  master: { crackle: 0.2, tone: 6500, drive: 1.2, duck: 0.2, reverb: 0.45, reverbTime: 1.8, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 100, to: 48, sweep: 0.08, decay: 0.3, level: 0.85 },
    snare: { freq: 3000, q: 0.6, level: 0.4, decay: 0.2, body: 200, bodyLevel: 0.08, late: 0.01 },
    hat: { freq: 6500, level: 0.1, decay: 0.05 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.8, indexDecay: 0.3, decay: 0.9, sustain: 0.15, release: 0.35, level: 0.2, reverb: 0.3, duck: true },
    piano: { type: 'epiano', ratio: 1, index: 0.8, indexDecay: 0.3, decay: 0.9, sustain: 0.15, release: 0.35, level: 0.32, reverb: 0.35, echo: 0.1, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 700, env: [0.01, 0.4, 0.5, 0.12], level: 0.19 },
  },
  chords: {
    Bbmaj7: ['Bb1', 'D3', 'A3', 'C4', 'F4'],
    Gm7: ['G1', 'F3', 'Bb3', 'D4', 'G4'],
    Cm7: ['C2', 'Bb3', 'Eb4', 'G4'],
    F7: ['F1', 'Eb3', 'A3', 'C4', 'F4'],
    Ebmaj7: ['Eb2', 'D3', 'G3', 'Bb3', 'D4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG.slice(0, 4), parts: { keys: COMP } },
    { name: 'head', bars: 8, prog: PROG, parts: { keys: COMP, bass: { notes: BASS }, piano: { notes: HEAD } }, drums: BRUSH, fill: FILL },
    { name: 'solo', bars: 8, prog: PROG, parts: { keys: COMP, bass: { notes: BASS }, piano: { notes: SOLO } }, drums: BRUSH, fill: FILL },
    { name: 'head, again', bars: 8, prog: PROG, parts: { keys: COMP, bass: { notes: BASS }, piano: { notes: HEAD } }, drums: BRUSH, fill: FILL },
    { name: 'last call', bars: 4, prog: PROG.slice(0, 4), parts: { keys: COMP, bass: { notes: BASS.slice(0, 4) } } },
  ],
};

})();

tracks["window-rain"] = (() => {
// Window Rain — chillhop in D minor: dusty swung drums, warm Rhodes ninths, a mellow bass, rain crackle, a muted trumpet line.

const RHODES = { comp: [[0, 6, 0.8], [7, 2, 0.6], [10, 5, 0.7]] };
const BASS = { line: [[0, 0, 5, 1], [6, 7, 2, 0.7], [10, 12, 3, 0.8], [14, 10, 2, 0.6]] };
const DRUMS = { kick: 'X......X..X.....', snare: '....X.......X...', hat: 'x.x.x.xxx.x.x.x.' };

const HORN = [
  [[0, 'A4', 3], [4, 'C5', 2], [6, 'D5', 2], [8, 'F5', 6]],
  [[0, 'E5', 4], [6, 'D5', 2], [8, 'C5', 8]],
  [[0, 'Bb4', 3], [4, 'D5', 2], [6, 'F5', 2], [8, 'A5', 4], [12, 'G5', 4]],
  [[0, 'F5', 4], [4, 'E5', 4], [8, 'D5', 8]],
];
const PROG = ['Dm9', 'Gm9', 'Bbmaj7', 'A7'];

return {
  id: 'window-rain',
  title: 'Window Rain',
  mood: ['chillhop', 'rainy'],
  use: 'rainy room, study, idle menu',
  key: 'D minor',
  bpm: 84,
  swing: 0.18,
  humanize: 0.008,
  master: { tone: 4800, drive: 1.5, wobble: true, crackle: 0.35, duck: 0.4, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 110, to: 46, sweep: 0.08, decay: 0.3, level: 0.9 },
    snare: { freq: 1700, q: 0.7, level: 0.4, decay: 0.15, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 5000, level: 0.12, decay: 0.035 },
  },
  instruments: {
    rhodes: { type: 'epiano', ratio: 1, index: 1.3, indexDecay: 0.5, decay: 1.5, sustain: 0.3, release: 0.4, level: 0.12, tremolo: 0.25, tremoloRate: 4, reverb: 0.4, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 450, env: [0.01, 0.3, 0.6, 0.12], level: 0.17 },
    horn: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.6 }], cutoff: 1100, q: 1.5, env: [0.05, 0.3, 0.8, 0.2], level: 0.15, vibrato: { rate: 5, depth: 0.006, delay: 0.3 }, reverb: 0.5, echo: 0.3, gate: 0.92 },
  },
  chords: {
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    Gm9: ['G1', 'Bb3', 'D4', 'F4', 'A4'],
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4'],
    A7: ['A1', 'G3', 'C#4', 'E4'],
  },
  sections: [
    { name: 'drizzle', bars: 4, prog: PROG, parts: { rhodes: RHODES } },
    { name: 'groove', bars: 8, prog: PROG, parts: { rhodes: RHODES, bass: BASS }, drums: DRUMS },
    { name: 'horn', bars: 8, prog: PROG, parts: { rhodes: RHODES, bass: BASS, horn: { notes: HORN } }, drums: DRUMS },
  ],
};

})();

tracks["window-seat"] = (() => {
// Window Seat — lofi in F minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a sax melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Fm9', 'Dbmaj9', 'Bbm9', 'C7b9'];
const PROG_B = ['Abmaj7', 'Eb9', 'Dbmaj9', 'C7b9', 'Fm9', 'Bbm9', 'Abmaj7', 'C7b9'];

const THEME = [
  [[0, 'F5', 2], [2, 'Ab5', 2], [4, 'Bb5', 4], [8, 'C6', 4], [12, 'C6', 4]],
  [[0, 'C6', 4], [4, 'C6', 4], [8, 'C6', 8]],
  [[0, 'Ab5', 4], [4, 'Bb5', 2], [6, 'C6', 2], [8, 'Bb5', 8]],
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'G5', 8]],
];
const BRIDGE = [
  [[0, 'Eb5', 4], [4, 'Db5', 2], [6, 'Bb4', 2], [8, 'G4', 8]],
  [[0, 'G4', 4], [4, 'Ab4', 4], [8, 'G4', 4], [12, 'G4', 4]],
  [[0, 'Ab4', 2], [2, 'C5', 2], [4, 'Db5', 4], [8, 'Eb5', 4], [12, 'Db5', 4]],
  [[0, 'C5', 4], [4, 'Bb4', 2], [6, 'Ab4', 2], [8, 'G4', 8]],
  [[0, 'Ab4', 4], [4, 'Bb4', 4], [8, 'C5', 4], [12, 'C5', 4]],
  [[0, 'Bb4', 2], [2, 'G4', 2], [4, 'G4', 4], [8, 'G4', 4], [12, 'Ab4', 4]],
  [[0, 'Ab4', 4], [4, 'G4', 4], [8, 'G4', 8]],
  [[0, 'G4', 4], [4, 'Ab4', 4], [8, 'C5', 4], [12, 'C5', 4]],
];

return {
  id: 'window-seat',
  title: 'Window Seat',
  mood: ['lofi', 'pensive'],
  use: 'train ride, rainy commute, long trip',
  key: 'F minor',
  bpm: 71,
  swing: 0.19,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.5, tone: 4500, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.45 }], cutoff: 1300, q: 1.2, env: [0.08, 0.3, 0.8, 0.25], level: 0.14, vibrato: { rate: 4.8, depth: 0.007, delay: 0.35 }, reverb: 0.55, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Fm9: ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    Dbmaj9: ['Db2', 'F3', 'Ab3', 'C4', 'Eb4'],
    Bbm9: ['Bb1', 'Db4', 'F4', 'Ab4', 'C5'],
    C7b9: ['C2', 'E3', 'G3', 'Bb3', 'Db4'],
    Abmaj7: ['Ab1', 'C4', 'Eb4', 'G4'],
    Eb9: ['Eb2', 'G3', 'Bb3', 'Db4', 'F4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["winter-kitchen"] = (() => {
// Winter Kitchen — lofi in C minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a rhodes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Cm9', 'Fm9', 'Bb9', 'Ebmaj9'];
const PROG_B = ['Abmaj9', 'G7b9', 'Cm9', 'Fm9', 'Ebmaj9', 'Bb9', 'Abmaj7', 'G7b9'];

const THEME = [
  [[0, 'Eb5', 4], [4, 'D5', 2], [6, 'Eb5', 2], [8, 'Eb5', 8]],
  [[0, 'Eb5', 4], [4, 'F5', 4], [8, 'Eb5', 4], [12, 'Eb5', 4]],
  [[0, 'D5', 4], [4, 'Bb4', 2], [6, 'G4', 2], [8, 'Ab4', 8]],
  [[0, 'G4', 2], [2, 'G4', 2], [4, 'G4', 4], [8, 'Bb4', 4], [12, 'Bb4', 4]],
];
const BRIDGE = [
  [[0, 'G5', 2], [2, 'Eb5', 2], [4, 'D5', 4], [8, 'Eb5', 4], [12, 'Eb5', 4]],
  [[0, 'D5', 4], [4, 'Eb5', 4], [8, 'G5', 4], [12, 'G5', 4]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'Ab5', 4], [12, 'Bb5', 4]],
  [[0, 'C6', 4], [4, 'C6', 2], [6, 'C6', 2], [8, 'C6', 8]],
  [[0, 'Bb5', 6], [6, 'C6', 2], [8, 'Bb5', 8]],
  [[0, 'Bb5', 2], [2, 'Ab5', 2], [4, 'G5', 4], [8, 'Bb5', 4], [12, 'Ab5', 4]],
  [[0, 'G5', 4], [4, 'Eb5', 4], [8, 'Eb5', 8]],
  [[0, 'D5', 6], [6, 'Eb5', 2], [8, 'D5', 8]],
];

return {
  id: 'winter-kitchen',
  title: 'Winter Kitchen',
  mood: ['lofi', 'cozy'],
  use: 'snowed-in home, cooking scene, warm hub',
  key: 'C minor',
  bpm: 70,
  swing: 0.19,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.55, tone: 4400, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.22, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Cm9: ['C2', 'Eb3', 'G3', 'Bb3', 'D4'],
    Fm9: ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    Bb9: ['Bb1', 'D3', 'F3', 'Ab3', 'C4'],
    Ebmaj9: ['Eb2', 'G3', 'Bb3', 'D4', 'F4'],
    Abmaj9: ['Ab1', 'C4', 'Eb4', 'G4', 'Bb4'],
    G7b9: ['G1', 'B3', 'D4', 'F4', 'Ab4'],
    Abmaj7: ['Ab1', 'C4', 'Eb4', 'G4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};

})();

tracks["wub-temple"] = (() => {
// Wub Temple — dubstep in D minor: half-time beat, a growling wobble bass, a sparse bell lead and a snare-roll build.

const BELL = [
  [[0, 'A5', 4], [4, 'F5', 4], [8, 'D5', 8]],
  [[0, 'Bb5', 4], [4, 'F5', 4], [8, 'D5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'D6', 8]],
  [[0, 'E5', 4], [4, 'A5', 4], [8, 'C#6', 8]],
];
const WOB = { line: [[0, 0, 2, 1], [2, 0, 2, 0.9], [4, 0, 2, 1], [6, 0, 2, 0.9], [8, 0, 2, 1], [10, 0, 2, 0.9], [12, 0, 4, 1]] };
const SUB = { line: [[0, 0, 16, 1]] };
const PAD = { comp: [[0, 16, 0.7]] };
const HALF = { kick: 'X.....x.........', snare: '........X.......', hat: 'x.x.x.x.x.x.x.x.' };
const BUILD = { snare: ['x.......x.......', 'x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxXXXXXXXX'], riser: ['X...............', '................', '................', '................'] };
const PROG = ['Dm', 'Bb', 'Gm', 'A'];

return {
  id: 'wub-temple',
  title: 'Wub Temple',
  mood: ['dubstep', 'heavy'],
  use: 'boss arena, dark ruins, drop moment',
  key: 'D minor',
  bpm: 140,
  humanize: 0,
  master: { tone: 12000, drive: 1.6, duck: 0.25, reverb: 0.4, reverbTime: 2, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 140, to: 42, sweep: 0.05, decay: 0.3, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.55, decay: 0.2, body: 200, bodyLevel: 0.3, late: 0 },
    hat: { freq: 9000, level: 0.07, decay: 0.03 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    wob: { volume: 0.2, type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'square', detune: 8 }], cutoff: 200, filterEnv: 2600, filterDecay: 0.09, q: 6, env: [0.003, 0.1, 0.8, 0.03], level: 0.25, dist: 3, cab: 4000, duck: true },
    sub: { volume: 0.4, type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.25 }], env: [0.004, 1.2, 0.35, 0.15], level: 0.34, dist: 1.8, cab: 2000 },
    bell: { type: 'epiano', ratio: 7, index: 0.8, decay: 1.4, sustain: 0.1, release: 0.8, level: 0.22, reverb: 0.6, echo: 0.4 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1200, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
  },
  chords: {
    Dm: ['D2', 'A3', 'D4', 'F4'],
    Bb: ['Bb1', 'F4', 'Bb4', 'D5'],
    Gm: ['G1', 'D4', 'G4', 'Bb4'],
    A: ['A1', 'E4', 'A4', 'C#5'],
  },
  sections: [
    { name: 'temple', bars: 8, prog: PROG, parts: { pad: PAD, bell: { notes: BELL } } },
    { name: 'build', bars: 4, prog: PROG, parts: { pad: PAD, bell: { notes: BELL } }, drums: BUILD },
    { name: 'drop', bars: 8, prog: PROG, parts: { wob: WOB, sub: SUB, bell: { notes: BELL, octave: 1 } }, drums: HALF },
    { name: 'breath', bars: 4, prog: PROG, parts: { pad: PAD, bell: { notes: BELL } } },
    { name: 'build, again', bars: 4, prog: PROG, parts: { pad: PAD, bell: { notes: BELL } }, drums: BUILD },
    { name: 'drop, again', bars: 8, prog: PROG, parts: { wob: WOB, sub: SUB, pad: PAD, bell: { notes: BELL, octave: 1 } }, drums: HALF },
  ],
};

})();

return { createPlayer, renderBuffer, renderWav, trackSeconds, trackBars, midi, createSfx, SFX_GROUPS, tracks };
})();
