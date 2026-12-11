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

export default {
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
