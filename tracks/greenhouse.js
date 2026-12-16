// Greenhouse — lofi in A minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a pluck melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Am9', 'Fmaj9', 'Dm9', 'E7'];
const PROG_B = ['Cmaj9', 'G6', 'Fmaj9', 'E7', 'Dm9', 'G6', 'Cmaj9', 'E7'];

const THEME = [
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'C6', 4], [8, 'B5', 4], [12, 'A5', 4]],
  [[0, 'A5', 4], [4, 'G5', 4], [8, 'E5', 8]],
  [[0, 'F5', 2], [2, 'A5', 2], [4, 'C6', 4], [8, 'A5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E5', 8]],
];
const BRIDGE = [
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'D6', 4], [4, 'B5', 4], [8, 'G5', 8]],
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'F5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'B5', 4], [4, 'G5', 4], [8, 'D5', 8]],
  [[0, 'C6', 4], [4, 'E6', 4], [8, 'G5', 8]],
  [[0, 'B5', 8], [8, 'G#5', 8]],
];

export default {
  id: 'greenhouse',
  title: 'Greenhouse',
  mood: ['lofi', 'warm'],
  use: 'garden scene, farming hub, plant shop',
  key: 'A minor',
  bpm: 84,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.3, tone: 5600, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.31, vibrato: { rate: 4.8, depth: 0.003, delay: 0.4 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Am9: ['A1', 'G3', 'C4', 'E4', 'B4'],
    Fmaj9: ['F1', 'E3', 'G3', 'A3', 'C4'],
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    E7: ['E2', 'D3', 'G#3', 'B3', 'E4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    G6: ['G1', 'E3', 'B3', 'D4', 'E4'],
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
