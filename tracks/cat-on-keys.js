// Cat on the Keyboard — lofi in A major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a pluck melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Amaj9', 'F#m9', 'Dmaj9', 'E9'];
const PROG_B = ['Dmaj9', 'E9', 'C#m7', 'F#m9', 'Dmaj9', 'E9', 'Amaj9', 'E9'];

const THEME = [
  [[0, 'E5', 1], [2, 'A5', 1], [4, 'C#6', 2], [6, 'B5', 1], [8, 'A5', 2], [12, 'E5', 2]],
  [[0, 'F#5', 1], [2, 'A5', 1], [4, 'C#6', 2], [8, 'B5', 2], [12, 'A5', 2]],
  [[0, 'F#5', 1], [2, 'A5', 1], [4, 'D6', 2], [6, 'C#6', 1], [8, 'A5', 2], [12, 'F#5', 2]],
  [[0, 'G#5', 2], [4, 'B5', 2], [8, 'A5', 4], [12, 'E5', 2]],
];
const BRIDGE = [
  [[0, 'F#5', 2], [2, 'A5', 2], [4, 'D6', 4], [8, 'C#6', 4], [12, 'A5', 4]],
  [[0, 'B5', 2], [2, 'G#5', 2], [4, 'E5', 4], [8, 'F#5', 8]],
  [[0, 'E5', 2], [2, 'G#5', 2], [4, 'B5', 4], [8, 'A5', 4], [12, 'G#5', 4]],
  [[0, 'A5', 2], [2, 'C#6', 2], [4, 'E6', 4], [8, 'C#6', 8]],
  [[0, 'D6', 2], [2, 'C#6', 2], [4, 'A5', 4], [8, 'F#5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'C#6', 4], [4, 'A5', 4], [8, 'E5', 4], [12, 'A5', 4]],
  [[0, 'G#5', 8], [8, 'B5', 8]],
];

export default {
  id: 'cat-on-keys',
  title: 'Cat on the Keyboard',
  mood: ['lofi', 'playful'],
  use: 'cozy home, pet scene, light puzzle',
  key: 'A major',
  bpm: 86,
  swing: 0.22,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.3, tone: 5600, drive: 1.4, duck: 0.4, reverb: 0.4, reverbTime: 1.8, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'square', gain: 0.2 }], cutoff: 2600, filterEnv: 1800, filterDecay: 0.06, env: [0.002, 0.15, 0.1, 0.1], level: 0.55, reverb: 0.35, echo: 0.15, gate: 0.8, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Amaj9: ['A1', 'G#3', 'B3', 'C#4', 'E4'],
    'F#m9': ['F#1', 'A3', 'C#4', 'E4', 'G#4'],
    Dmaj9: ['D2', 'F#3', 'A3', 'C#4', 'E4'],
    E9: ['E2', 'G#3', 'B3', 'D4', 'F#4'],
    'C#m7': ['C#2', 'E3', 'G#3', 'B3', 'E4'],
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
