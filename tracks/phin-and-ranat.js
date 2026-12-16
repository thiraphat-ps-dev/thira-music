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

export default {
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
