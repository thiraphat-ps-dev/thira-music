// Toy March — a wind-up toy band in C. Glockenspiel tune, oom-pah tuba, snare drum, a trio in F.

const TUBA = { line: [[0, 0, 3, 1], [4, 7, 2, 0.6], [8, 0, 3, 0.9], [12, 7, 2, 0.6]] };
const BRASS = { comp: [[4, 2, 0.6], [12, 2, 0.6]] };
const DRUMS = { kick: 'X.......X.......', snare: 'X.xxX.x.X.xxX.x.', crash: ['X...............', ...Array(7).fill('................')] };
const FILL = { snare: 'X.xxX.x.XxxxXxXX' };

const A = [
  [[0, 'G5', 2], [2, 'G5', 2], [4, 'E5', 2], [6, 'C5', 2], [8, 'E5', 4], [12, 'G5', 4]],
  [[0, 'F5', 2], [2, 'F5', 2], [4, 'D5', 2], [6, 'B4', 2], [8, 'D5', 4], [12, 'F5', 4]],
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'C6', 4], [8, 'A5', 2], [10, 'F5', 2], [12, 'A5', 4]],
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'D5', 2], [6, 'B4', 2], [8, 'D5', 8]],
  [[0, 'G5', 2], [2, 'G5', 2], [4, 'E5', 2], [6, 'C5', 2], [8, 'E5', 4], [12, 'G5', 4]],
  [[0, 'F5', 2], [2, 'F5', 2], [4, 'D5', 2], [6, 'B4', 2], [8, 'D5', 4], [12, 'G5', 4]],
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 2], [6, 'F5', 2], [8, 'E5', 2], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'C5', 4], [4, 'G4', 4], [8, 'C5', 8]],
];
const TRIO = [
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'A5', 4], [12, 'F5', 4]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'F5', 2], [2, 'G5', 2], [4, 'A5', 2], [6, 'Bb5', 2], [8, 'C6', 8]],
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'E5', 8]],
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'A5', 4], [12, 'F5', 4]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'B5', 4], [4, 'D6', 4], [8, 'B5', 4], [12, 'G5', 4]],
  [[0, 'F5', 4], [4, 'D5', 4], [8, 'B4', 8]],
];

export default {
  id: 'toy-march',
  title: 'Toy March',
  mood: ['march', 'playful'],
  use: 'kids game, tutorial, toy shop',
  key: 'C major',
  bpm: 116,
  humanize: 0.003,
  master: { tone: 9000, drive: 1, duck: 0, reverb: 0.35, reverbTime: 1.5, drumTone: 10000 },
  kit: {
    kick: { from: 90, to: 45, sweep: 0.08, decay: 0.35, level: 0.9 },
    snare: { freq: 2800, q: 0.9, level: 0.4, decay: 0.09, body: 240, bodyLevel: 0.12, late: 0 },
    crash: { freq: 5000, level: 0.18, decay: 1.4 },
  },
  instruments: {
    glock: { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.4, sustain: 0.15, release: 0.5, level: 0.35, reverb: 0.4 },
    tuba: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'triangle', gain: 0.8 }], cutoff: 450, filterEnv: 300, filterDecay: 0.08, env: [0.02, 0.2, 0.7, 0.08], level: 0.18, gate: 0.8 },
    brass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 1300, filterEnv: 900, filterDecay: 0.08, env: [0.02, 0.2, 0.6, 0.08], level: 0.25, reverb: 0.25, pan: 0.2 },
  },
  chords: {
    C: ['C2', 'E3', 'G3', 'C4'],
    G7: ['G1', 'F3', 'B3', 'D4'],
    F: ['F1', 'A3', 'C4', 'F4'],
    C7: ['C2', 'E3', 'Bb3', 'C4'],
  },
  sections: [
    { name: 'wind up', bars: 4, prog: ['C', 'G7', 'C', 'G7'], parts: { tuba: TUBA, brass: BRASS }, drums: { snare: DRUMS.snare, kick: DRUMS.kick }, fill: FILL },
    { name: 'parade', bars: 8, prog: ['C', 'G7', 'F', 'G7', 'C', 'G7', 'F', 'C'], parts: { tuba: TUBA, brass: BRASS, glock: { notes: A } }, drums: DRUMS, fill: FILL },
    { name: 'trio', bars: 8, prog: ['F', 'C7', 'F', 'C7', 'F', 'C7', 'G7', 'G7'], parts: { tuba: TUBA, brass: BRASS, glock: { notes: TRIO } }, drums: DRUMS, fill: FILL },
    { name: 'parade, again', bars: 8, prog: ['C', 'G7', 'F', 'G7', 'C', 'G7', 'F', 'C'], parts: { tuba: TUBA, brass: BRASS, glock: { notes: A } }, drums: DRUMS, fill: { kick: 'X.......X...X...', snare: 'X.xxX.x.X...X...' } },
  ],
};
