// Drop Zone — EDM festival track in C minor. Pluck verse, snare-roll build with a riser, pumping supersaw drop.

const HOOK = [
  [[0, 'G5', 2], [3, 'Eb5', 2], [6, 'C5', 2], [8, 'G5', 2], [10, 'Bb5', 2], [12, 'G5', 4]],
  [[0, 'Ab5', 2], [3, 'Eb5', 2], [6, 'C5', 2], [8, 'Ab5', 2], [10, 'C6', 2], [12, 'Ab5', 4]],
  [[0, 'G5', 2], [3, 'Eb5', 2], [6, 'Bb4', 2], [8, 'G5', 2], [10, 'Bb5', 2], [12, 'Eb6', 4]],
  [[0, 'F5', 2], [3, 'D5', 2], [6, 'Bb4', 2], [8, 'F5', 2], [10, 'D6', 2], [12, 'Bb5', 4]],
];
const STABS = { comp: [[0, 2, 1], [3, 2, 0.9], [6, 2, 1], [10, 2, 0.9], [12, 3, 1]] };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: '..0...0...0...0.', len: 1.6 };
const SUB = { line: [[0, 0, 16, 1]] };
const FOUR = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: '..O...O...O...O.' };
const BUILD = {
  snare: ['x.......x.......', 'x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxXXXXXXXX'],
  riser: ['X...............', '................', '................', '................'],
};
const DROP = { ...FOUR, crash: ['X...............', '................', '................', '................'] };
const PROG = ['Cm', 'Ab', 'Eb', 'Bb'];

export default {
  id: 'drop-zone',
  title: 'Drop Zone',
  mood: ['EDM', 'festival'],
  use: 'arena, high score chase, launch trailer',
  key: 'C minor',
  bpm: 128,
  humanize: 0,
  master: { tone: 12000, drive: 1.5, duck: 0.3, reverb: 0.5, reverbTime: 2.4, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 42, sweep: 0.05, decay: 0.3, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    pluck: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5, detune: 7 }], cutoff: 900, filterEnv: 4000, filterDecay: 0.08, env: [0.002, 0.2, 0.15, 0.15], level: 0.38, echo: 0.35, reverb: 0.35, duck: true },
    saws: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -18 }, { wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }, { wave: 'sawtooth', detune: 18 }, { wave: 'sawtooth', octave: -1, gain: 0.5 }],
      cutoff: 4500, env: [0.005, 0.2, 0.8, 0.1], level: 0.056, reverb: 0.4, duck: true,
    },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1500, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 500, filterEnv: 900, filterDecay: 0.06, q: 2, env: [0.003, 0.1, 0.7, 0.05], level: 0.16, duck: true },
    sub: { type: 'synth', wave: 'sine', env: [0.01, 0.5, 0.9, 0.1], level: 0.17, duck: true },
  },
  chords: {
    Cm: ['C2', 'G3', 'C4', 'Eb4', 'G4'],
    Ab: ['Ab1', 'Ab3', 'C4', 'Eb4'],
    Eb: ['Eb2', 'G3', 'Bb3', 'Eb4'],
    Bb: ['Bb1', 'F3', 'Bb3', 'D4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { pluck: { notes: HOOK }, bass: BASS }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'build', bars: 4, prog: PROG, parts: { pluck: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop', bars: 8, prog: PROG, parts: { saws: STABS, pluck: { notes: HOOK, octave: 1 }, bass: BASS, sub: SUB }, drums: DROP },
    { name: 'breathe', bars: 4, prog: PROG, parts: { pad: PAD, pluck: { notes: HOOK } } },
    { name: 'build, again', bars: 4, prog: PROG, parts: { pluck: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop, again', bars: 8, prog: PROG, parts: { saws: STABS, pluck: { notes: HOOK, octave: 1 }, bass: BASS, sub: SUB }, drums: DROP },
  ],
};
