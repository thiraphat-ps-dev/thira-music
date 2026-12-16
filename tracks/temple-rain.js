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

export default {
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
