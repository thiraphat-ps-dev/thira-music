// Chrome Rave — electro house in F minor: a gritty distorted bass riff, a squealing saw lead and a snare-roll build.

const HOOK = [
  [[0,  'C5',  2],  [3,  'F5',  2],  [6,  'Ab5',  2],  [8,  'C6',  2],  [10,  'Ab5',  2],  [12,  'F5',  4]],
  [[0,  'Db5',  2],  [3,  'F5',  2],  [6,  'Ab5',  2],  [8,  'Db6',  2],  [10,  'C6',  2],  [12,  'Ab5',  4]],
  [[0,  'Eb5',  2],  [3,  'Ab5',  2],  [6,  'C6',  2],  [8,  'Eb6',  2],  [10,  'C6',  2],  [12,  'Ab5',  4]],
  [[0,  'Eb5',  2],  [3,  'G5',  2],  [6,  'Bb5',  2],  [8,  'G5',  2],  [10,  'Eb5',  2],  [12,  'Bb4',  4]],
];
const STABS = { comp: [[0, 2, 1], [3, 2, 0.9], [6, 2, 1], [10, 2, 0.9], [12, 3, 1]] };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: '0..0..0.0..0.0..', len: 0.7 };
const FOUR = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: '..O...O...O...O.' };
const BUILD = { snare: ['x.......x.......', 'x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxXXXXXXXX'], riser: ['X...............', '................', '................', '................'] };
const DROP = { ...FOUR, snare: '...............x', crash: ['X...............', '................', '................', '................'] };

const PROG = ['Fm', 'Db', 'Ab', 'Eb'];

export default {
  id: 'chrome-rave',
  title: 'Chrome Rave',
  mood: ['EDM', 'electro house'],
  use: 'chase scene, neon garage, rival race',
  key: 'F minor',
  bpm: 128,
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
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'sawtooth', detune: 9 }, { wave: 'square', gain: 0.4 }], cutoff: 3000, env: [0.004, 0.2, 0.7, 0.08], level: 0.08, dist: 2, cab: 4200, echo: 0.25, reverb: 0.3, gate: 0.9, duck: true },
    stab: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -18 }, { wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }, { wave: 'sawtooth', detune: 18 }, { wave: 'sawtooth', octave: -1, gain: 0.5 }], cutoff: 4500, env: [0.005, 0.2, 0.8, 0.1], level: 0.056, reverb: 0.4, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1500, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 420, filterEnv: 1600, filterDecay: 0.07, q: 4, env: [0.003, 0.1, 0.7, 0.05], level: 0.09, dist: 2.5, cab: 3500, duck: true },
  },
  chords: {
    Fm: ['F1',  'C3',  'F3',  'Ab3',  'C4'],
    Db: ['Db2',  'Ab3',  'Db4',  'F4'],
    Ab: ['Ab1',  'Eb4',  'Ab4',  'C5'],
    Eb: ['Eb2',  'Bb3',  'Eb4',  'G4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { lead: { notes: HOOK }, bass: BASS }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'build', bars: 4, prog: PROG, parts: { lead: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop', bars: 8, prog: PROG, parts: { stab: STABS, lead: { notes: HOOK, octave: 1 }, bass: BASS }, drums: DROP },
    { name: 'breathe', bars: 4, prog: PROG, parts: { pad: PAD, lead: { notes: HOOK } } },
    { name: 'build, again', bars: 4, prog: PROG, parts: { lead: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop, again', bars: 8, prog: PROG, parts: { stab: STABS, lead: { notes: HOOK, octave: 1 }, bass: BASS }, drums: DROP },
  ],
};
