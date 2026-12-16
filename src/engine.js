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
    const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = m.tone;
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
    this.verb = ctx.createConvolver(); this.verb.buffer = this.impulse(m.reverbTime);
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
    const hit = (tt, v, d) => def.type === 'epiano' ? this.epiano(def, this.inp[name], tt, m, d, v) : this.synth(def, this.inp[name], tt, m, d, v);
    // roll: a long note is struck again and again (ranat / xylophone sustain)
    if (def.roll && dur > def.roll * 1.8) {
      const n = Math.floor(dur / def.roll);
      for (let i = 0; i < n; i++) hit(t + i * def.roll, vel * (i ? def.rollVel ?? 0.6 : 1), def.roll * 1.1);
    } else hit(t, vel, dur);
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
      const pump = () => {
        s.pump(ctx.currentTime + 0.15, limit);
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
  s.pump(Infinity, trackBars(track) * s.spb * loops);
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
