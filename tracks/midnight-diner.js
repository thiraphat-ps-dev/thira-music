// Midnight Diner — lofi in B minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a sax melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Bm9', 'Gmaj9', 'Em9', 'F#7b9'];
const PROG_B = ['Dmaj7', 'A13', 'Gmaj9', 'F#7b9', 'Bm9', 'Em9', 'Dmaj7', 'F#7b9'];

const THEME = [
  [[0, 'F#5', 6], [6, 'A5', 2], [8, 'B5', 8]],
  [[0, 'D6', 4], [4, 'B5', 4], [8, 'G5', 8]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'B5', 8]],
  [[0, 'A#5', 4], [4, 'C#6', 4], [8, 'F#5', 8]],
];
const BRIDGE = [
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'C#6', 4], [4, 'A5', 4], [8, 'E5', 8]],
  [[0, 'D5', 4], [4, 'G5', 4], [8, 'B5', 8]],
  [[0, 'A#5', 4], [4, 'F#5', 4], [8, 'E5', 8]],
  [[0, 'B5', 4], [4, 'D6', 4], [8, 'F#5', 8]],
  [[0, 'G5', 4], [4, 'B5', 4], [8, 'E6', 8]],
  [[0, 'D6', 4], [4, 'A5', 4], [8, 'F#5', 8]],
  [[0, 'C#6', 8], [8, 'A#5', 8]],
];

export default {
  id: 'midnight-diner',
  title: 'Midnight Diner',
  mood: ['lofi', 'smoky'],
  use: 'late-night cafe, noir hub, quiet bar',
  key: 'B minor',
  bpm: 74,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.5, tone: 4500, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.45 }], cutoff: 1300, q: 1.2, env: [0.08, 0.3, 0.8, 0.25], level: 0.14, vibrato: { rate: 4.8, depth: 0.007, delay: 0.35 }, reverb: 0.55, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Bm9: ['B1', 'A3', 'C#4', 'D4', 'F#4'],
    Gmaj9: ['G1', 'F#3', 'A3', 'B3', 'D4'],
    Em9: ['E2', 'G3', 'B3', 'D4', 'F#4'],
    'F#7b9': ['F#1', 'E3', 'A#3', 'C#4', 'G4'],
    Dmaj7: ['D2', 'A3', 'C#4', 'F#4', 'A4'],
    A13: ['A1', 'G3', 'C#4', 'F#4', 'B4'],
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
