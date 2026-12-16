// Late Bus Home — lofi in A minor: dusty Rhodes minor-ninths, a soft nylon-guitar melody, a heavy-lidded swung beat, vinyl crackle.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = {
  kick: ['X.....x...x.....', 'X.......x.x.....'],
  snare: '....X.......X...',
  hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'],
};
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Am9', 'Dm9', 'G13', 'Cmaj9'];
const PROG_B = ['Fmaj9', 'Em7', 'Dm9', 'E7b9', 'Am9', 'Dm9', 'G13', 'Cmaj9'];

const THEME = [
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'C5', 2], [8, 'A4', 8]],
  [[2, 'F5', 2], [4, 'E5', 2], [6, 'D5', 2], [8, 'A4', 6], [14, 'C5', 2]],
  [[0, 'D5', 4], [4, 'B4', 2], [6, 'G4', 2], [8, 'B4', 4], [12, 'D5', 4]],
  [[0, 'E5', 6], [8, 'G4', 4], [12, 'C5', 4]],
];
const BRIDGE = [
  [[0, 'C5', 4], [4, 'A4', 2], [6, 'F4', 2], [8, 'A4', 8]],
  [[0, 'G4', 4], [4, 'B4', 4], [8, 'E5', 8]],
  [[0, 'F5', 2], [2, 'E5', 2], [4, 'D5', 4], [8, 'A4', 8]],
  [[0, 'G#4', 4], [4, 'B4', 4], [8, 'D5', 4], [12, 'E5', 4]],
  [[0, 'E5', 3], [3, 'D5', 1], [4, 'C5', 4], [8, 'A4', 8]],
  [[2, 'F5', 2], [4, 'E5', 2], [6, 'D5', 2], [8, 'C5', 8]],
  [[0, 'D5', 4], [4, 'B4', 4], [8, 'G4', 8]],
  [[0, 'E5', 12], [12, 'C5', 4]],
];

export default {
  id: 'late-bus-home',
  title: 'Late Bus Home',
  mood: ['lofi', 'drowsy'],
  use: 'night study, idle menu, travel montage',
  key: 'A minor',
  bpm: 72,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.5, tone: 4600, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.31, vibrato: { rate: 4.8, depth: 0.003, delay: 0.4 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Am9: ['A1', 'G3', 'B3', 'C4', 'E4'],
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    G13: ['G1', 'F3', 'A3', 'B3', 'E4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    Fmaj9: ['F2', 'E3', 'G3', 'A3', 'C4'],
    Em7: ['E2', 'G3', 'B3', 'D4', 'E4'],
    E7b9: ['E2', 'G#3', 'D4', 'F4', 'B4'],
  },
  sections: [
    { name: 'last stop', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'window seat', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, guitar: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, guitar: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, guitar: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'home', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};
