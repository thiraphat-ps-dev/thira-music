// Slow Elevator — lofi in D minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a sax melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Dm9', 'Bbmaj7', 'Gm9', 'A7b9'];
const PROG_B = ['Gm9', 'A7b9', 'Dm9', 'Bbmaj7', 'Em7b5', 'A7b9', 'Dm9', 'Dm9'];

const THEME = [
  [[0, 'A4', 6], [6, 'C5', 2], [8, 'F5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'Bb4', 8]],
  [[2, 'G5', 2], [4, 'F5', 4], [8, 'D5', 4], [12, 'A4', 4]],
  [[0, 'C#5', 4], [4, 'E5', 4], [8, 'D5', 8]],
];
const BRIDGE = [
  [[0, 'Bb4', 4], [4, 'D5', 4], [8, 'G5', 8]],
  [[0, 'E5', 4], [4, 'C#5', 4], [8, 'Bb4', 8]],
  [[0, 'F5', 6], [6, 'E5', 2], [8, 'D5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'A5', 8]],
  [[0, 'G5', 4], [4, 'Bb4', 4], [8, 'D5', 8]],
  [[0, 'C#5', 4], [4, 'E5', 4], [8, 'Bb5', 4], [12, 'A5', 4]],
  [[0, 'D5', 8], [8, 'F5', 4], [12, 'A4', 4]],
  [[0, 'D5', 16]],
];

export default {
  id: 'slow-elevator',
  title: 'Slow Elevator',
  mood: ['lofi', 'jazzy'],
  use: 'hotel lobby, noir menu, waiting room',
  key: 'D minor',
  bpm: 70,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.45, tone: 4400, drive: 1.5, duck: 0.45, reverb: 0.55, reverbTime: 2.4, echoSteps: 3, drumTone: 5800 },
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
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4', 'C5'],
    Gm9: ['G1', 'Bb3', 'D4', 'F4', 'A4'],
    A7b9: ['A1', 'G3', 'C#4', 'E4', 'Bb4'],
    Em7b5: ['E2', 'G3', 'Bb3', 'D4', 'A4'],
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
