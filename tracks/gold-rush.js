// Gold Rush — house in A minor. Four on the floor, off-beat bass, syncopated piano stabs, a short hook.

const PIANO = { comp: [[0, 2, 0.9], [3, 2, 0.7], [6, 2, 0.8], [10, 2, 0.7], [12, 2, 0.8]], strum: 0.006 };
const BASS = { line: [[2, 0, 1.5, 1], [6, 0, 1.5, 0.9], [10, 0, 1.5, 1], [14, 12, 1.5, 0.8]] };
const PAD = { comp: [[0, 16, 0.6]] };
const DRUMS = { kick: 'X...X...X...X...', snare: '....X.......X...', hat: 'x.O.x.O.x.O.x.O.' };
const FILL = { snare: '....X.......XxXX' };
const HOOK = [
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'A5', 3], [8, 'G5', 2], [10, 'E5', 2], [12, 'C5', 2], [14, 'D5', 2]],
  [[0, 'E5', 3], [4, 'C5', 2], [6, 'A4', 6]],
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'C6', 3], [8, 'B5', 2], [10, 'G5', 2], [12, 'E5', 2], [14, 'G5', 2]],
  [[0, 'B5', 3], [4, 'A5', 2], [6, 'G5', 6]],
];
const PROG = ['Am7', 'Fmaj7', 'Cmaj7', 'G6'];

export default {
  id: 'gold-rush',
  title: 'Gold Rush',
  mood: ['house', 'upbeat'],
  use: 'reward screen, shop, endless runner',
  key: 'A minor',
  bpm: 122,
  humanize: 0.002,
  master: { tone: 9000, drive: 1.3, duck: 0.55, reverb: 0.35, reverbTime: 1.8, drumTone: 11000 },
  kit: {
    kick: { from: 130, to: 45, sweep: 0.06, decay: 0.3, level: 1 },
    snare: { freq: 1600, q: 0.6, level: 0.4, decay: 0.16, body: 180, bodyLevel: 0.03, late: 0 },
    hat: { freq: 8500, level: 0.07, decay: 0.03, open: 0.14 },
  },
  instruments: {
    piano: { type: 'epiano', level: 0.155, index: 2, decay: 0.3, sustain: 0.3, duck: true, reverb: 0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sawtooth', gain: 0.35 }], cutoff: 600, filterEnv: 600, filterDecay: 0.05, env: [0.003, 0.15, 0.7, 0.05], level: 0.275 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'sawtooth', detune: 9 }], cutoff: 1200, env: [0.4, 1, 0.8, 0.8], level: 0.077, reverb: 0.5, duck: true },
    hook: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'square', gain: 0.25 }], cutoff: 3000, env: [0.01, 0.2, 0.7, 0.1], level: 0.225, echo: 0.3, reverb: 0.3, gate: 0.9 },
  },
  chords: {
    Am7: ['A1', 'G3', 'C4', 'E4'],
    Fmaj7: ['F1', 'E3', 'A3', 'C4'],
    Cmaj7: ['C2', 'E3', 'G3', 'B3'],
    G6: ['G1', 'B3', 'D4', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { bass: BASS }, drums: DRUMS, fill: FILL },
    { name: 'keys', bars: 8, prog: PROG, parts: { bass: BASS, piano: PIANO }, drums: DRUMS, fill: FILL },
    { name: 'hook', bars: 8, prog: PROG, parts: { bass: BASS, piano: PIANO, hook: { notes: HOOK } }, drums: DRUMS, fill: FILL },
    { name: 'break', bars: 4, prog: PROG, parts: { piano: PIANO, pad: PAD }, drums: { hat: '..O...O...O...O.' }, fill: { snare: 'x.x.x.x.XxXxXXXX' } },
    { name: 'hook, again', bars: 8, prog: PROG, parts: { bass: BASS, piano: PIANO, pad: PAD, hook: { notes: HOOK } }, drums: DRUMS, fill: FILL },
    { name: 'out', bars: 4, prog: PROG, parts: { bass: BASS }, drums: DRUMS },
  ],
};
