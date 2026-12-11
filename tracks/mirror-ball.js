// Mirror Ball — 80s synth-pop in C# minor: gated-reverb snare, sequenced octave bass, bright poly-synth chords, a hooky lead.

const SEQ = { line: '0c0c0c0c0c0c0c0c', len: 0.8 };
const CHORDS = { comp: [[0, 3, 0.9], [6, 2, 0.7], [10, 4, 0.9]] };
const DRUMS = { kick: 'X.......X.X.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const FILL = { tom: '........hhmmllll', snare: '....X...........' };

const HOOK = [
  [[0, 'G#5', 2], [2, 'E5', 2], [4, 'C#5', 2], [6, 'E5', 2], [8, 'G#5', 4], [12, 'F#5', 2], [14, 'E5', 2]],
  [[0, 'F#5', 2], [2, 'E5', 2], [4, 'D#5', 2], [6, 'E5', 2], [8, 'B4', 8]],
  [[0, 'A5', 2], [2, 'G#5', 2], [4, 'E5', 2], [6, 'C#5', 2], [8, 'E5', 4], [12, 'F#5', 4]],
  [[0, 'G#5', 12], [12, 'D#5', 4]],
];
const PROG = ['C#m', 'A', 'E', 'B'];

export default {
  id: 'mirror-ball',
  title: 'Mirror Ball',
  mood: ['synth-pop', '80s'],
  use: 'arcade, roller rink, retro menu',
  key: 'C# minor',
  bpm: 118,
  humanize: 0.001,
  master: { tone: 10000, drive: 1.3, duck: 0.3, reverb: 0.6, reverbTime: 1.2, echoSteps: 3, drumTone: 11000 },
  kit: {
    kick: { from: 130, to: 48, sweep: 0.05, decay: 0.25, level: 0.95 },
    snare: { freq: 1600, q: 0.6, level: 0.55, decay: 0.3, body: 190, bodyLevel: 0.3, late: 0 },
    hat: { freq: 8500, level: 0.07, decay: 0.03 },
    tom: { from: 220, to: 110, decay: 0.3, level: 0.5 },
  },
  instruments: {
    seq: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 800, filterEnv: 1500, filterDecay: 0.05, q: 3, env: [0.002, 0.1, 0.5, 0.04], level: 0.14, duck: true },
    poly: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'pulse25', detune: 9 }], cutoff: 3200, filterEnv: 1500, filterDecay: 0.2, env: [0.01, 0.3, 0.6, 0.2], level: 0.155, reverb: 0.4, pan: -0.2, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.5, detune: 7 }], cutoff: 3500, env: [0.01, 0.3, 0.8, 0.12], level: 0.24, vibrato: { rate: 5.5, depth: 0.005, delay: 0.3 }, echo: 0.35, reverb: 0.3, gate: 0.9, pan: 0.15 },
  },
  chords: {
    'C#m': ['C#2', 'G#3', 'C#4', 'E4'],
    A: ['A1', 'A3', 'C#4', 'E4'],
    E: ['E2', 'G#3', 'B3', 'E4'],
    B: ['B1', 'F#3', 'B3', 'D#4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG, parts: { seq: SEQ, poly: CHORDS }, drums: DRUMS, fill: FILL },
    { name: 'verse', bars: 8, prog: PROG, parts: { seq: SEQ, lead: { notes: HOOK } }, drums: DRUMS, fill: FILL },
    { name: 'chorus', bars: 8, prog: PROG, parts: { seq: SEQ, poly: CHORDS, lead: { notes: HOOK, octave: 1 } }, drums: DRUMS, fill: FILL },
  ],
};
