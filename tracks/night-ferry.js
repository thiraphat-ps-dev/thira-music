// Night Ferry — lofi in E minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a guitar melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Em9', 'Cmaj9', 'Am9', 'B7b9'];
const PROG_B = ['Am9', 'Dmaj7', 'Gmaj7', 'Cmaj9', 'Am9', 'B7b9', 'Em9', 'Em9'];

const THEME = [
  [[0, 'B4', 4], [4, 'E5', 4], [8, 'G5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'B4', 8]],
  [[0, 'C5', 4], [4, 'E5', 2], [6, 'G5', 2], [8, 'B5', 8]],
  [[0, 'D#5', 4], [4, 'F#5', 4], [8, 'A5', 4], [12, 'F#5', 4]],
];
const BRIDGE = [
  [[0, 'C5', 4], [4, 'E5', 4], [8, 'A5', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'C#6', 8]],
  [[0, 'B5', 4], [4, 'F#5', 4], [8, 'D5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'B4', 8]],
  [[0, 'A5', 4], [4, 'E5', 4], [8, 'C5', 8]],
  [[0, 'D#5', 4], [4, 'F#5', 4], [8, 'C6', 8]],
  [[0, 'B5', 8], [8, 'G5', 8]],
  [[0, 'E5', 16]],
];

export default {
  id: 'night-ferry',
  title: 'Night Ferry',
  mood: ['lofi', 'drifting'],
  use: 'harbor at night, travel menu, calm sea',
  key: 'E minor',
  bpm: 72,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.45, tone: 4700, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.241, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Em9: ['E2', 'G3', 'B3', 'D4', 'F#4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    Am9: ['A1', 'G3', 'C4', 'E4', 'B4'],
    B7b9: ['B1', 'A3', 'D#4', 'F#4', 'C5'],
    Dmaj7: ['D2', 'A3', 'C#4', 'F#4', 'A4'],
    Gmaj7: ['G1', 'F#3', 'B3', 'D4', 'F#4'],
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
