// Desk Lamp, 2 a.m. — lofi, ii-V-I-vi in C with a bridge that borrows a backdoor chord.

const KEYS = { comp: [[0, 9, 0.9], [10, 5, 0.55]], strum: 0.018 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 5, 1], [7, 12, 1.2, 0.7], [10, 0, 3, 0.9], [14, 7, 1.6, 0.75]] };
const DRUMS = {
  kick: ['X.........x.....', 'X......x..x.....'],
  snare: '....X.......X...',
  hat: ['X.x.X.x.X.xoX.x.', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.xoX.x.', 'X.x.X.x.X.x.X.O.'],
};
const FILL = { kick: 'X.........xx....', snare: '....X.......X..o' };

const PROG_A = ['Dm9', 'G13', 'Cmaj9', 'Am9'];
const PROG_B = ['Fmaj9', 'Bb9', 'Em7', 'A9', 'Dm9', 'G13', 'Cmaj9', 'Cmaj9'];

const THEME = [
  [[0, 'E5', 3], [3, 'D5', 1], [4, 'C5', 2], [6, 'A4', 4]],
  [[2, 'B4', 2], [4, 'A4', 2], [6, 'G4', 2], [8, 'E4', 6]],
  [[0, 'G4', 2], [2, 'B4', 2], [4, 'D5', 4], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'C5', 6], [8, 'B4', 2], [10, 'G4', 2], [12, 'E4', 4]],
  [[0, 'F5', 2], [2, 'E5', 2], [4, 'C5', 2], [6, 'A4', 2], [10, 'C5', 2], [12, 'D5', 2], [14, 'E5', 2]],
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'B4', 6]],
  [[2, 'G4', 2], [4, 'A4', 2], [6, 'B4', 2], [8, 'D5', 6]],
  [[0, 'E5', 2], [3, 'C5', 3], [6, 'A4', 8]],
];
const BRIDGE = [
  [[0, 'A4', 4], [4, 'C5', 2], [6, 'E5', 6]],
  [[0, 'D5', 3], [3, 'C5', 3], [6, 'Ab4', 6]],
  [[0, 'G4', 2], [2, 'B4', 2], [4, 'D5', 4], [10, 'B4', 2], [12, 'G4', 4]],
  [[0, 'E5', 4], [4, 'C#5', 4], [8, 'B4', 2], [10, 'A4', 6]],
  [[0, 'F5', 2], [2, 'E5', 2], [4, 'D5', 2], [6, 'C5', 2], [8, 'A4', 8]],
  [[2, 'B4', 2], [4, 'D5', 2], [6, 'E5', 2], [8, 'D5', 2], [10, 'B4', 6]],
  [[0, 'C5', 8], [8, 'G4', 4], [12, 'E4', 4]],
  [[2, 'D4', 2], [4, 'E4', 12]],
];

export default {
  id: 'desk-lamp',
  title: 'Desk Lamp, 2 a.m.',
  mood: ['lofi', 'calm'],
  use: 'focus, menus, credits',
  key: 'C major',
  bpm: 78,
  swing: 0.16,
  master: { wobble: true, crackle: 0.45, tone: 5200 },
  instruments: {
    keys: { type: 'epiano', level: 0.2, tremolo: 0.1, duck: true, reverb: 0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine' }], cutoff: 420, env: [0.012, 0.6, 0.7, 0.15], level: 0.16 },
    lead: {
      type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', octave: 1, gain: 0.18 }], cutoff: 2200,
      env: [0.025, 0.9, 0.7, 0.27], level: 0.23, vibrato: { rate: 5.2, depth: 0.005, delay: 0.35 },
      duck: true, echo: 0.15, reverb: 0.35, gate: 0.92,
    },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    G13: ['G2', 'F3', 'A3', 'B3', 'E4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    Am9: ['A2', 'G3', 'B3', 'C4', 'E4'],
    Fmaj9: ['F2', 'E3', 'G3', 'A3', 'C4'],
    Bb9: ['Bb1', 'Ab3', 'C4', 'D4', 'F4'],
    Em7: ['E2', 'G3', 'B3', 'D4', 'E4'],
    A9: ['A1', 'G3', 'B3', 'C#4', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};
