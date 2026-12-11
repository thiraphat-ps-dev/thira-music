// Sugar Rush — candy pop in E: bouncy square bass, sparkly arps, handclaps, a cute bell-and-square lead, a big sing-along hook.

const BASS = { line: '0.0c0.0c0.0c0.7c', len: 0.8 };
const SPARKLE = { arp: '0123012301230123', len: 0.6, octave: 1 };
const DRUMS = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: '..x...x...x...x.' };
const FILL = { clap: '....X...X.X.XXXX' };

const HOOK = [
  [[0, 'B5', 2], [2, 'G#5', 2], [4, 'E5', 2], [6, 'G#5', 2], [8, 'B5', 2], [10, 'C#6', 2], [12, 'B5', 4]],
  [[0, 'A5', 2], [2, 'F#5', 2], [4, 'D#5', 2], [6, 'F#5', 2], [8, 'A5', 4], [12, 'G#5', 4]],
  [[0, 'G#5', 2], [2, 'A5', 2], [4, 'B5', 2], [6, 'E6', 2], [8, 'D#6', 2], [10, 'C#6', 2], [12, 'B5', 4]],
  [[0, 'C#6', 4], [4, 'B5', 4], [8, 'E6', 8]],
];
const PROG = ['E', 'B', 'C#m', 'A'];

export default {
  id: 'sugar-rush',
  title: 'Sugar Rush',
  mood: ['candy pop', 'cute'],
  use: 'candy level, match-3 game, dress-up',
  key: 'E major',
  bpm: 132,
  humanize: 0.001,
  master: { tone: 11000, drive: 1.2, duck: 0.35, reverb: 0.4, reverbTime: 1.6, echoSteps: 3, drumTone: 12000 },
  kit: {
    kick: { from: 140, to: 50, sweep: 0.04, decay: 0.2, level: 0.9 },
    clap: { freq: 1500, level: 0.45, decay: 0.15 },
    hat: { freq: 9000, level: 0.07, decay: 0.03 },
  },
  instruments: {
    bass: { type: 'synth', wave: 'square', cutoff: 900, filterEnv: 1200, filterDecay: 0.05, env: [0.002, 0.1, 0.5, 0.04], level: 0.2, duck: true },
    sparkle: { type: 'epiano', ratio: 5, index: 0.5, decay: 0.3, sustain: 0.05, release: 0.2, level: 0.1, echo: 0.3, pan: 0.3, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'pulse25' }, { wave: 'sine', octave: 1, gain: 0.4 }], cutoff: 4000, env: [0.005, 0.2, 0.8, 0.08], level: 0.26, vibrato: { rate: 6, depth: 0.005, delay: 0.2 }, reverb: 0.3, echo: 0.2, gate: 0.88 },
  },
  chords: {
    E: ['E2', 'E4', 'G#4', 'B4'],
    B: ['B1', 'D#4', 'F#4', 'B4'],
    'C#m': ['C#2', 'E4', 'G#4', 'C#5'],
    A: ['A1', 'E4', 'A4', 'C#5'],
  },
  sections: [
    { name: 'unwrap', bars: 4, prog: PROG, parts: { bass: BASS, sparkle: SPARKLE }, drums: DRUMS, fill: FILL },
    { name: 'hook', bars: 8, prog: PROG, parts: { bass: BASS, sparkle: SPARKLE, lead: { notes: HOOK } }, drums: DRUMS, fill: FILL },
    { name: 'hook, high', bars: 8, prog: PROG, parts: { bass: BASS, sparkle: SPARKLE, lead: { notes: HOOK, octave: 1 } }, drums: DRUMS, fill: FILL },
  ],
};
