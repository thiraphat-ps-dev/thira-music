// High Noon — spaghetti western in A minor. Twangy echo guitar, galloping drums, a lonely whistle, a trumpet answer.

const TWANG = { arp: '0.2.1.2.0.2.1.2.', len: 1.6 };
const BASS = { line: [[0, 0, 3, 1], [4, 7, 2, 0.7], [8, 0, 3, 0.9], [12, 7, 2, 0.7]] };
const GALLOP = { hat: 'x.xXx.xXx.xXx.xX', kick: 'X.......X.......', tom: '................' };
const FILL = { tom: '........l.l.mmhh' };

const WHISTLE = [
  [[0, 'E5', 4], [4, 'A5', 8], [12, 'B5', 2], [14, 'C6', 2]],
  [[0, 'B5', 8], [8, 'A5', 4], [12, 'E5', 4]],
  [[0, 'D5', 4], [4, 'G5', 8], [12, 'A5', 2], [14, 'B5', 2]],
  [[0, 'A5', 8], [8, 'G5', 4], [12, 'D5', 4]],
  [[0, 'C5', 4], [4, 'F5', 8], [12, 'E5', 2], [14, 'D5', 2]],
  [[0, 'C5', 8], [8, 'A4', 8]],
  [[0, 'B4', 4], [4, 'E5', 4], [8, 'G#5', 8]],
  [[0, 'E5', 16]],
];
const TRUMPET = [
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'C6', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'E5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'A5', 16]],
];
const PROG = ['Am', 'Am', 'G', 'G', 'F', 'F', 'E', 'E'];

export default {
  id: 'high-noon',
  title: 'High Noon',
  mood: ['western', 'dusty'],
  use: 'desert town, duel, bounty board',
  key: 'A minor',
  bpm: 100,
  humanize: 0.004,
  master: { tone: 7000, drive: 1.2, duck: 0, reverb: 0.7, reverbTime: 2.8, echoSteps: 3, echoFeedback: 0.45, drumTone: 7000 },
  kit: {
    kick: { from: 90, to: 45, sweep: 0.08, decay: 0.35, level: 0.7 },
    hat: { freq: 3500, level: 0.1, decay: 0.05 },
    tom: { from: 130, to: 80, decay: 0.4, level: 0.55, skin: 0.15 },
  },
  instruments: {
    twang: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 1400, filterEnv: 3000, filterDecay: 0.05, q: 2, env: [0.002, 0.5, 0.2, 0.3], level: 0.17, vibrato: { rate: 5, depth: 0.004, delay: 0.3 }, echo: 0.5, reverb: 0.4, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.3, 0.7, 0.12], level: 0.19 },
    whistle: { type: 'synth', oscs: [{ wave: 'sine' }], env: [0.05, 0.3, 0.9, 0.2], level: 0.18, vibrato: { rate: 5.5, depth: 0.009, delay: 0.3 }, reverb: 0.7, echo: 0.3, gate: 0.95 },
    trumpet: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.3 }], cutoff: 1800, filterEnv: 1200, filterDecay: 0.15, q: 1.5, env: [0.04, 0.3, 0.85, 0.2], level: 0.25, vibrato: { rate: 5.5, depth: 0.007, delay: 0.3 }, reverb: 0.7, gate: 0.95, pan: 0.2 },
  },
  chords: {
    Am: ['A1', 'A3', 'C4', 'E4'],
    G: ['G1', 'G3', 'B3', 'D4'],
    F: ['F1', 'F3', 'A3', 'C4'],
    E: ['E2', 'E3', 'G#3', 'B3'],
    Dm: ['D2', 'D3', 'F3', 'A3'],
  },
  sections: [
    { name: 'dust', bars: 4, prog: ['Am', 'G', 'F', 'E'], parts: { twang: TWANG, bass: BASS }, drums: GALLOP, fill: FILL },
    { name: 'stranger', bars: 8, prog: PROG, parts: { twang: TWANG, bass: BASS, whistle: { notes: WHISTLE } }, drums: GALLOP, fill: FILL },
    { name: 'standoff', bars: 4, prog: ['Dm', 'Am', 'E', 'Am'], parts: { bass: BASS, trumpet: { notes: TRUMPET } }, drums: { tom: 'l.......l.......' } },
    { name: 'stranger, again', bars: 8, prog: PROG, parts: { twang: TWANG, bass: BASS, whistle: { notes: WHISTLE }, trumpet: { notes: [[], [], [], [], [], [], [[0, 'B5', 4], [4, 'E6', 4], [8, 'G#6', 8]], [[0, 'A6', 16]]], octave: -1 } }, drums: GALLOP, fill: FILL },
    { name: 'sunset', bars: 4, prog: ['Am', 'F', 'E', 'Am'], parts: { twang: TWANG }, drums: { tom: 'l...............' } },
  ],
};
