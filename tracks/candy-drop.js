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

export default {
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
