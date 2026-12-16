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

export default {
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
