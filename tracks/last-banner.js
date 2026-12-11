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

export default {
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
