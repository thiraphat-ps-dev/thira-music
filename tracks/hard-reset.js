// Hard Reset — big-room EDM in B minor: pounding kick, a distorted lead hook, a long riser and a huge double drop.

const HOOK = [
  [[0, 'F#5', 2], [3, 'B5', 2], [6, 'D6', 2], [8, 'C#6', 2], [10, 'B5', 2], [12, 'F#5', 4]],
  [[0, 'D5', 2], [3, 'G5', 2], [6, 'B5', 2], [8, 'A5', 2], [10, 'G5', 2], [12, 'D5', 4]],
  [[0, 'A5', 2], [3, 'D6', 2], [6, 'F#5', 2], [8, 'A5', 2], [10, 'D6', 2], [12, 'A5', 4]],
  [[0, 'E5', 2], [3, 'A5', 2], [6, 'C#6', 2], [8, 'E6', 2], [10, 'C#6', 2], [12, 'A5', 4]],
];
const STABS = { comp: [[0, 2, 1], [3, 2, 0.9], [6, 2, 1], [10, 2, 0.9], [12, 3, 1]] };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: '.0.0.0.0.0.0.0.0', len: 0.8 };
const SUB = { line: [[0, 0, 16, 1]] };
const FOUR = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: '..O...O...O...O.' };
const BUILD = { snare: ['x.......x.......', 'x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxXXXXXXXX'], riser: ['X...............', '................', '................', '................'] };
const DROP = { kick: 'X..xX..xX..xX..x', clap: '....X.......X...', hat: '..O...O...O...O.', crash: ['X...............', '................', '................', '................'] };
const PROG = ['Bm', 'G', 'D', 'A'];

export default {
  id: 'hard-reset',
  title: 'Hard Reset',
  mood: ['EDM', 'big room'],
  use: 'final wave, arena opener, power-up rush',
  key: 'B minor',
  bpm: 150,
  humanize: 0,
  master: { tone: 12000, drive: 1.7, duck: 0.3, reverb: 0.4, reverbTime: 2, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 170, to: 46, sweep: 0.05, decay: 0.24, level: 1 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
  },
  instruments: {
    lead: { volume: 0.3, type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'sawtooth', detune: 9 }, { wave: 'square', gain: 0.4 }], cutoff: 3200, env: [0.004, 0.2, 0.7, 0.08], level: 0.3, dist: 2.2, cab: 4200, echo: 0.25, reverb: 0.3, gate: 0.9, duck: true },
    saws: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -18 }, { wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }, { wave: 'sawtooth', detune: 18 }, { wave: 'sawtooth', octave: -1, gain: 0.5 }], cutoff: 4500, env: [0.005, 0.2, 0.8, 0.1], level: 0.056, reverb: 0.4, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1500, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 500, filterEnv: 900, filterDecay: 0.06, q: 2, env: [0.003, 0.1, 0.7, 0.05], level: 0.16, duck: true },
    sub: { type: 'synth', wave: 'sine', env: [0.01, 0.5, 0.9, 0.1], level: 0.17, duck: true },
  },
  chords: {
    Bm: ['B1', 'F#3', 'B3', 'D4', 'F#4'],
    G: ['G1', 'D4', 'G4', 'B4'],
    D: ['D2', 'A3', 'D4', 'F#4'],
    A: ['A1', 'E4', 'A4', 'C#5'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { lead: { notes: HOOK }, bass: BASS }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'build', bars: 4, prog: PROG, parts: { lead: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop', bars: 8, prog: PROG, parts: { saws: STABS, lead: { notes: HOOK, octave: 1 }, bass: BASS, sub: SUB }, drums: DROP },
    { name: 'breathe', bars: 4, prog: PROG, parts: { pad: PAD, lead: { notes: HOOK } } },
    { name: 'build, again', bars: 4, prog: PROG, parts: { lead: { notes: HOOK }, pad: PAD }, drums: BUILD },
    { name: 'drop, again', bars: 8, prog: PROG, parts: { saws: STABS, lead: { notes: HOOK, octave: 1 }, bass: BASS, sub: SUB }, drums: DROP },
  ],
};
