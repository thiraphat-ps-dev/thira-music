// Fault Line — dubstep in F minor, 140 half-time. Wobble bass faked with re-triggered filter sweeps on a triplet-ish grid.

const WOB = { line: ['0.0.0.000.0.0000', '0...0.0.000.c.00', '0.0.0.000.0.0000', '5.5.5.555.3.3333'], len: 0.9 };
const SUB = { line: [[0, 0, 16, 1]] };
const PAD = { comp: [[0, 16, 0.7]] };
const BELLS = [
  [[0, 'C6', 2], [2, 'Ab5', 2], [4, 'F5', 4], [8, 'G5', 2], [10, 'Ab5', 2], [12, 'C6', 4]],
  [[0, 'Db6', 4], [4, 'C6', 4], [8, 'Ab5', 8]],
];
const HALF = { kick: 'X.........X.....', snare: '........X.......', hat: 'x.x.x.x.x.x.x.x.' };
const BUILD = { snare: ['x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx', 'XXXXXXXXXXXXXXXX'], riser: ['X...............', '................', '................', '................'] };
const PROG = ['Fm', 'Db', 'Fm', 'C'];

export default {
  id: 'fault-line',
  title: 'Fault Line',
  mood: ['dubstep', 'heavy'],
  use: 'boss phase two, mech fight, cyber arena',
  key: 'F minor',
  bpm: 140,
  humanize: 0,
  master: { tone: 12000, drive: 1.6, duck: 0.6, reverb: 0.4, reverbTime: 2.2, drumTone: 13000 },
  kit: {
    kick: { from: 160, to: 45, sweep: 0.04, decay: 0.25, level: 1 },
    snare: { freq: 1700, q: 0.6, level: 0.6, decay: 0.2, body: 190, bodyLevel: 0.35, late: 0 },
    hat: { freq: 9000, level: 0.06, decay: 0.03 },
    riser: { len: 4, level: 0.15, from: 300, to: 11000 },
  },
  instruments: {
    wob: { volume: 0.29, type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'square', detune: 8 }], cutoff: 200, filterEnv: 2600, filterDecay: 0.09, q: 6, env: [0.003, 0.1, 0.8, 0.03], level: 0.25, dist: 3, cab: 4000, duck: true },
    sub: { type: 'synth', wave: 'sine', env: [0.01, 0.5, 0.9, 0.1], level: 0.15, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1200, env: [0.6, 1, 0.8, 1], level: 0.06, reverb: 0.7, duck: true },
    bells: { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.6, sustain: 0.1, release: 0.6, level: 0.25, reverb: 0.5, echo: 0.3 },
  },
  chords: {
    Fm: ['F1', 'F3', 'Ab3', 'C4'],
    Db: ['Db2', 'F3', 'Ab3', 'Db4'],
    C: ['C2', 'E3', 'G3', 'C4'],
  },
  sections: [
    { name: 'tremor', bars: 4, prog: PROG, parts: { pad: PAD, bells: { notes: BELLS } } },
    { name: 'build', bars: 4, prog: PROG, parts: { pad: PAD, bells: { notes: BELLS } }, drums: BUILD },
    { name: 'drop', bars: 8, prog: PROG, parts: { wob: WOB, sub: SUB }, drums: HALF },
    { name: 'calm', bars: 4, prog: PROG, parts: { pad: PAD, bells: { notes: BELLS } }, drums: { hat: HALF.hat } },
    { name: 'drop, again', bars: 8, prog: PROG, parts: { wob: WOB, sub: SUB, bells: { notes: BELLS, octave: 1 } }, drums: HALF },
  ],
};
