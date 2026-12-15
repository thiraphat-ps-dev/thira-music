// Quiet Library — lofi in F# minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a vibes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['F#m9', 'Dmaj9', 'Bm9', 'C#7'];
const PROG_B = ['Amaj7', 'Dmaj9', 'Emaj7', 'C#7', 'F#m9', 'Bm9', 'Amaj7', 'C#7'];

const THEME = [
  [[0, 'C#5', 4], [4, 'F#5', 4], [8, 'A5', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'C#6', 8]],
  [[0, 'D5', 4], [4, 'F#5', 4], [8, 'A5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'C#6', 8]],
];
const BRIDGE = [
  [[0, 'A5', 4], [4, 'C#6', 4], [8, 'E6', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'D#6', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'C#6', 4], [4, 'A5', 4], [8, 'F#5', 8]],
  [[0, 'D6', 4], [4, 'B5', 4], [8, 'F#5', 8]],
  [[0, 'C#6', 4], [4, 'E6', 4], [8, 'A5', 8]],
  [[0, 'G#5', 8], [8, 'B5', 8]],
];

export default {
  id: 'quiet-library',
  title: 'Quiet Library',
  mood: ['lofi', 'studious'],
  use: 'study mode, archive menu, reading room',
  key: 'F# minor',
  bpm: 76,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.4, tone: 4900, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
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
    'F#m9': ['F#1', 'E3', 'A3', 'C#4', 'G#4'],
    Dmaj9: ['D2', 'F#3', 'A3', 'C#4', 'E4'],
    Bm9: ['B1', 'A3', 'C#4', 'D4', 'F#4'],
    'C#7': ['C#2', 'B3', 'F4', 'G#4', 'B4'],
    Amaj7: ['A1', 'G#3', 'C#4', 'E4', 'G#4'],
    Emaj7: ['E2', 'D#3', 'G#3', 'B3', 'D#4'],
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
