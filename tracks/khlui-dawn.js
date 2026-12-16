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

export default {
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
