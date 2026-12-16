// Dusty Records — lofi in C# minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a vibes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['C#m9', 'F#m9', 'B9', 'Emaj9'];
const PROG_B = ['Amaj9', 'G#7b9', 'C#m9', 'F#m9', 'Emaj9', 'B9', 'Amaj7', 'G#7b9'];

const THEME = [
  [[0, 'G#5', 2], [2, 'B5', 2], [4, 'G#5', 4], [8, 'B5', 4], [12, 'B5', 4]],
  [[0, 'A5', 4], [4, 'B5', 4], [8, 'A5', 8]],
  [[0, 'A5', 6], [6, 'B5', 2], [8, 'B5', 8]],
  [[0, 'B5', 4], [4, 'G#5', 4], [8, 'E5', 4], [12, 'D#5', 4]],
];
const BRIDGE = [
  [[0, 'A5', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'A5', 8]],
  [[0, 'G#5', 4], [4, 'A5', 4], [8, 'B5', 4], [12, 'G#5', 4]],
  [[0, 'G#5', 4], [4, 'F#5', 4], [8, 'D#5', 4], [12, 'C#5', 4]],
  [[0, 'C#5', 2], [2, 'A4', 2], [4, 'B4', 4], [8, 'G#4', 4], [12, 'A4', 4]],
  [[0, 'G#4', 4], [4, 'G#4', 4], [8, 'A4', 4], [12, 'B4', 4]],
  [[0, 'B4', 4], [4, 'D#5', 2], [6, 'F#5', 2], [8, 'F#5', 8]],
  [[0, 'E5', 4], [4, 'C#5', 4], [8, 'B4', 4], [12, 'A4', 4]],
  [[0, 'G#4', 2], [2, 'B4', 2], [4, 'C#5', 4], [8, 'A4', 4], [12, 'G#4', 4]],
];

export default {
  id: 'dusty-records',
  title: 'Dusty Records',
  mood: ['lofi', 'crate-digging'],
  use: 'record shop, collection menu, vinyl corner',
  key: 'C# minor',
  bpm: 75,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.8, tone: 4300, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 4, index: 0.5, decay: 1.2, sustain: 0.2, release: 0.8, level: 0.28, tremolo: 0.3, tremoloRate: 4.5, reverb: 0.5, echo: 0.4, duck: true },
  },
  chords: {
    'C#m9': ['C#2', 'E3', 'G#3', 'B3', 'D#4'],
    'F#m9': ['F#2', 'A3', 'C#4', 'E4', 'G#4'],
    B9: ['B1', 'D#3', 'F#3', 'A3', 'C#4'],
    Emaj9: ['E2', 'G#3', 'B3', 'D#4', 'F#4'],
    Amaj9: ['A1', 'C#4', 'E4', 'G#4', 'B4'],
    'G#7b9': ['G#1', 'C4', 'D#4', 'F#4', 'A4'],
    Amaj7: ['A1', 'C#4', 'E4', 'G#4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE } }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: 1 } }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};
