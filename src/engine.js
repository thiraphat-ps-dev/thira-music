// thira-music engine: plays a track (plain data) with Web Audio. No samples, no dependencies.

const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** 'C4' -> 60, 'Bb1' -> 34. Numbers pass through. */
export function midi(n) {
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

export const trackBars = track => track.sections.reduce((n, s) => n + s.bars, 0);
export const trackSeconds = track => trackBars(track) * (track.stepsPerBar || 16) * 60 / track.bpm / 4;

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
export function createPlayer({ context = null, destination = null, fadeIn = 0 } = {}) {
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
export async function renderBuffer(track, { loops = 1, tail = 3 } = {}) {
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
export async function renderWav(track, opts) {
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
