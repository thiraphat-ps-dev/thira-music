// Pillow Talk — lofi in F# minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a flute melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['F#m9', 'Dmaj9', 'Bm9', 'C#7b9'];
const PROG_B = ['Amaj7', 'E9', 'Dmaj9', 'C#7b9', 'F#m9', 'Bm9', 'Amaj7', 'C#7b9'];

const THEME = [
  [[0, 'E5', 2], [2, 'C#5', 2], [4, 'B4', 4], [8, 'G#4', 4], [12, 'A4', 4]],
  [[0, 'A4', 2], [2, 'G#4', 2], [4, 'A4', 4], [8, 'G#4', 4], [12, 'A4', 4]],
  [[0, 'A4', 2], [2, 'G#4', 2], [4, 'G#4', 4], [8, 'G#4', 4], [12, 'A4', 4]],
  [[0, 'G#4', 4], [4, 'G#4', 2], [6, 'A4', 2], [8, 'B4', 8]],
];
const BRIDGE = [
  [[0, 'A5', 2], [2, 'G#5', 2], [4, 'F#5', 4], [8, 'G#5', 4], [12, 'G#5', 4]],
  [[0, 'G#5', 4], [4, 'E5', 2], [6, 'F#5', 2], [8, 'G#5', 8]],
  [[0, 'A5', 6], [6, 'F#5', 2], [8, 'F#5', 8]],
  [[0, 'G#5', 6], [6, 'A5', 2], [8, 'B5', 8]],
  [[0, 'A5', 6], [6, 'B5', 2], [8, 'A5', 8]],
  [[0, 'A5', 2], [2, 'G#5', 2], [4, 'F#5', 4], [8, 'E5', 4], [12, 'D5', 4]],
  [[0, 'C#5', 4], [4, 'B4', 4], [8, 'G#4', 8]],
  [[0, 'G#4', 6], [6, 'A4', 2], [8, 'G#4', 8]],
];

export default {
  id: 'pillow-talk',
  title: 'Pillow Talk',
  mood: ['lofi', 'tender'],
  use: 'late chat, bedtime story, soft credits',
  key: 'F# minor',
  bpm: 67,
  swing: 0.17,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.4, tone: 4800, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.167, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, echo: 0.12, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    'F#m9': ['F#2', 'A3', 'C#4', 'E4', 'G#4'],
    Dmaj9: ['D2', 'F#3', 'A3', 'C#4', 'E4'],
    Bm9: ['B1', 'D3', 'F#3', 'A3', 'C#4'],
    'C#7b9': ['C#2', 'F3', 'G#3', 'B3', 'D4'],
    Amaj7: ['A1', 'C#4', 'E4', 'G#4'],
    E9: ['E2', 'G#3', 'B3', 'D4', 'F#4'],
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
