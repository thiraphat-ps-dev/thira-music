// Overclock — liquid drum & bass in A minor. Two-step breakbeat, reese bass, airy pad and a bell hook.

const PAD = { comp: [[0, 16, 0.8]] };
const REESE = { line: [[0, 0, 6, 1], [6, 0, 2, 0.8], [10, 12, 2, 0.7], [12, 0, 4, 0.9]] };
const BREAK = { kick: 'X.........X.....', snare: '....X.......X...', hat: 'xoxoxoxoxoxoxoxo' };
const BREAK2 = { kick: 'X.........X..x..', snare: '....X..o....X...', hat: 'xoxoxoxoxoxoxoxO' };
const FILL = { snare: '....X.......XoXX' };
const HOOK = [
  [[0, 'E5', 6], [6, 'G5', 2], [8, 'A5', 8]],
  [[0, 'C6', 6], [6, 'A5', 2], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'F5', 6], [6, 'E5', 2], [8, 'D5', 8]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'B5', 8]],
];
const PROG = ['Am9', 'Fmaj7', 'Dm9', 'Em7'];

export default {
  id: 'overclock',
  title: 'Overclock',
  mood: ['drum & bass', 'fast'],
  use: 'chase, speedrun, timer level',
  key: 'A minor',
  bpm: 172,
  humanize: 0.002,
  master: { tone: 9000, drive: 1.5, duck: 0.6, reverb: 0.5, reverbTime: 2.5, echoSteps: 3, drumTone: 11000 },
  kit: {
    kick: { from: 160, to: 48, sweep: 0.05, decay: 0.2, level: 1 },
    snare: { freq: 2400, q: 0.7, level: 0.55, decay: 0.15, body: 240, bodyLevel: 0.3, late: 0 },
    hat: { freq: 9000, level: 0.07, decay: 0.025, open: 0.12 },
  },
  instruments: {
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -11 }, { wave: 'sawtooth', detune: 11 }], cutoff: 1800, env: [0.8, 1, 0.8, 1.5], level: 0.062, reverb: 0.7, duck: true },
    reese: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -16 }, { wave: 'sawtooth', detune: 16 }, { wave: 'sine', gain: 0.8 }], cutoff: 320, q: 1.2, env: [0.01, 0.3, 0.85, 0.08], level: 0.11 },
    bell: { type: 'epiano', ratio: 3, index: 0.9, decay: 0.5, sustain: 0.2, release: 0.5, level: 0.26, reverb: 0.5, echo: 0.35, duck: true },
  },
  chords: {
    Am9: ['A1', 'G3', 'B3', 'C4', 'E4'],
    Fmaj7: ['F1', 'E3', 'A3', 'C4'],
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    Em7: ['E2', 'G3', 'B3', 'D4'],
  },
  sections: [
    { name: 'boot', bars: 8, prog: PROG, parts: { pad: PAD }, drums: { hat: BREAK.hat }, fill: { snare: '........XoXoXXXX' } },
    { name: 'drop', bars: 16, prog: PROG, parts: { pad: PAD, reese: REESE, bell: { notes: HOOK } }, drums: [BREAK, BREAK2].reduce((a, b) => ({ kick: [a.kick, b.kick], snare: [a.snare, b.snare], hat: [a.hat, b.hat] })), fill: FILL },
    { name: 'cool down', bars: 8, prog: PROG, parts: { pad: PAD, bell: { notes: HOOK } }, fill: { snare: '........XoXoXXXX' }, drums: { hat: 'x...x...x...x...' } },
    { name: 'drop, again', bars: 16, prog: PROG, parts: { pad: PAD, reese: REESE, bell: { notes: HOOK } }, drums: [BREAK, BREAK2].reduce((a, b) => ({ kick: [a.kick, b.kick], snare: [a.snare, b.snare], hat: [a.hat, b.hat] })), fill: FILL },
  ],
};
