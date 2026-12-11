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

export default {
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
