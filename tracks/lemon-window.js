// Lemon Window — lofi in A major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a rhodes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Bm9', 'E9', 'Amaj9', 'Gbm7'];
const PROG_B = ['Dmaj9', 'E9', 'Dbm7', 'Gbm9', 'Bm9', 'E9', 'Amaj9', 'E9'];

const THEME = [
  [[0, 'Gb5', 4], [4, 'A5', 2], [6, 'B5', 2], [8, 'B5', 8]],
  [[0, 'B5', 4], [4, 'B5', 4], [8, 'Ab5', 4], [12, 'Ab5', 4]],
  [[0, 'A5', 4], [4, 'B5', 4], [8, 'A5', 8]],
  [[0, 'A5', 4], [4, 'Ab5', 2], [6, 'E5', 2], [8, 'E5', 8]],
];
const BRIDGE = [
  [[0, 'D5', 4], [4, 'B4', 2], [6, 'Ab4', 2], [8, 'A4', 8]],
  [[0, 'Ab4', 6], [6, 'B4', 2], [8, 'B4', 8]],
  [[0, 'B4', 4], [4, 'Db5', 2], [6, 'A4', 2], [8, 'Ab4', 8]],
  [[0, 'A4', 4], [4, 'B4', 4], [8, 'A4', 4], [12, 'A4', 4]],
  [[0, 'A4', 2], [2, 'B4', 2], [4, 'A4', 4], [8, 'Ab4', 4], [12, 'A4', 4]],
  [[0, 'Ab4', 4], [4, 'Ab4', 4], [8, 'Ab4', 8]],
  [[0, 'A4', 4], [4, 'Ab4', 4], [8, 'Ab4', 8]],
  [[0, 'Ab4', 4], [4, 'A4', 4], [8, 'Ab4', 4], [12, 'Ab4', 4]],
];

export default {
  id: 'lemon-window',
  title: 'Lemon Window',
  mood: ['lofi', 'sunny'],
  use: 'kitchen window, breakfast scene, bright morning',
  key: 'A major',
  bpm: 85,
  swing: 0.21,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.35, tone: 5300, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.22, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Bm9: ['B1', 'D3', 'Gb3', 'A3', 'Db4'],
    E9: ['E2', 'Ab3', 'B3', 'D4', 'Gb4'],
    Amaj9: ['A1', 'Db4', 'E4', 'Ab4', 'B4'],
    Gbm7: ['Gb2', 'A3', 'Db4', 'E4'],
    Dmaj9: ['D2', 'Gb3', 'A3', 'Db4', 'E4'],
    Dbm7: ['Db2', 'E3', 'Ab3', 'B3'],
    Gbm9: ['Gb2', 'A3', 'Db4', 'E4', 'Ab4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};
