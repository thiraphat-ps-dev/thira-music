// Moon Bus — lofi in F# major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a flute melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['F#maj9', 'D#m9', 'Bmaj9', 'C#9'];
const PROG_B = ['Bmaj9', 'C#9', 'A#m7', 'D#m9', 'G#m9', 'C#9', 'F#maj9', 'C#9'];

const THEME = [
  [[0, 'A#5', 4], [4, 'B5', 2], [6, 'B5', 2], [8, 'A#5', 8]],
  [[0, 'A#5', 2], [2, 'F#5', 2], [4, 'A#5', 4], [8, 'B5', 4], [12, 'A#5', 4]],
  [[0, 'B5', 4], [4, 'B5', 2], [6, 'B5', 2], [8, 'B5', 8]],
  [[0, 'B5', 4], [4, 'G#5', 2], [6, 'F#5', 2], [8, 'F5', 8]],
];
const BRIDGE = [
  [[0, 'D#5', 4], [4, 'F5', 4], [8, 'F#5', 8]],
  [[0, 'F5', 6], [6, 'F#5', 2], [8, 'F5', 8]],
  [[0, 'F5', 6], [6, 'D#5', 2], [8, 'F5', 8]],
  [[0, 'F#5', 6], [6, 'A#5', 2], [8, 'A#5', 8]],
  [[0, 'B5', 2], [2, 'G#5', 2], [4, 'F#5', 4], [8, 'F5', 4], [12, 'F#5', 4]],
  [[0, 'F5', 2], [2, 'F#5', 2], [4, 'D#5', 4], [8, 'F5', 4], [12, 'F5', 4]],
  [[0, 'F5', 2], [2, 'G#5', 2], [4, 'F5', 4], [8, 'G#5', 4], [12, 'F5', 4]],
  [[0, 'F5', 4], [4, 'C#5', 4], [8, 'C#5', 8]],
];

export default {
  id: 'moon-bus',
  title: 'Moon Bus',
  mood: ['lofi', 'sleepy'],
  use: 'night ride home, empty route, window reflections',
  key: 'F# major',
  bpm: 72,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.55, tone: 4600, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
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
    'F#maj9': ['F#2', 'A#3', 'C#4', 'F4', 'G#4'],
    'D#m9': ['D#2', 'F#3', 'A#3', 'C#4', 'F4'],
    Bmaj9: ['B1', 'D#3', 'F#3', 'A#3', 'C#4'],
    'C#9': ['C#2', 'F3', 'G#3', 'B3', 'D#4'],
    'A#m7': ['A#1', 'C#4', 'F4', 'G#4'],
    'G#m9': ['G#1', 'B3', 'D#4', 'F#4', 'A#4'],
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
