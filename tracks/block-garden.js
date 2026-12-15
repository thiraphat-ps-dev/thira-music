// Block Garden — a gentle, sparse synth-and-piano piece in C major in the spirit of blocky sandbox-game ambience:
// warm square-wave "moog" melody with portamento-like softness, a soft felt piano, long pauses, lots of room. Original tune.

const PIANO = { notes: [
  [[0, 'E4', 4], [4, 'G4', 4], [8, 'C5', 8]],
  [[0, 'D4', 4], [4, 'F4', 4], [8, 'A4', 8]],
  [[0, 'E4', 4], [4, 'G4', 4], [8, 'B4', 8]],
  [[0, 'D4', 4], [4, 'G4', 4], [8, 'G4', 8]],
] };
const BASS = { line: [[0, 0, 16, 0.9]] };
const PAD = { comp: [[0, 16, 0.6]] };

const MOOG = [
  [[0, 'G5', 6], [8, 'E5', 4], [12, 'D5', 4]],
  [[0, 'C5', 8], [10, 'D5', 2], [12, 'E5', 4]],
  [[2, 'F5', 4], [6, 'E5', 2], [8, 'C5', 6]],
  [[0, 'D5', 4], [6, 'B4', 4], [12, 'G4', 4]],
  [[0, 'A5', 6], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'F5', 8], [10, 'E5', 2], [12, 'D5', 4]],
  [[2, 'E5', 4], [6, 'G5', 2], [8, 'F5', 4], [12, 'D5', 4]],
  [[0, 'C5', 14]],
];
const PROG = ['C', 'Am', 'F', 'G', 'C', 'Dm', 'F', 'C'];

export default {
  id: 'block-garden',
  title: 'Block Garden',
  mood: ['ambient', 'gentle', 'sandbox'],
  use: 'building mode, creative world, calm exploration',
  key: 'C major',
  bpm: 66,
  humanize: 0.012,
  master: { tone: 6500, drive: 1, duck: 0, reverb: 0.8, reverbTime: 3.5, echoSteps: 3, echoFeedback: 0.3 },
  instruments: {
    piano: { type: 'epiano', ratio: 1, index: 0.7, indexDecay: 0.3, decay: 2.2, sustain: 0.2, release: 0.8, level: 0.18, reverb: 0.6, pan: -0.15 },
    moog: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.4, detune: 5 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.4, q: 2, env: [0.06, 0.4, 0.75, 0.5], level: 0.26, vibrato: { rate: 4.5, depth: 0.004, delay: 0.5 }, reverb: 0.6, echo: 0.3, gate: 0.98, pan: 0.15 },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -7 }, { wave: 'triangle', detune: 7 }], cutoff: 900, env: [1.5, 1, 0.85, 2], level: 0.08, reverb: 0.8 },
    bass: { type: 'synth', wave: 'sine', env: [0.2, 1, 0.8, 1], level: 0.15 },
  },
  chords: {
    C: ['C2', 'C4', 'E4', 'G4'],
    Am: ['A1', 'C4', 'E4', 'A4'],
    F: ['F1', 'C4', 'F4', 'A4'],
    G: ['G1', 'B3', 'D4', 'G4'],
    Dm: ['D2', 'D4', 'F4', 'A4'],
  },
  sections: [
    { name: 'sunrise', bars: 4, prog: ['C', 'Am', 'F', 'G'], parts: { piano: PIANO, pad: PAD } },
    { name: 'garden', bars: 8, prog: PROG, parts: { piano: PIANO, pad: PAD, bass: BASS, moog: { notes: MOOG } } },
    { name: 'garden, again', bars: 8, prog: PROG, parts: { piano: PIANO, pad: PAD, bass: BASS, moog: { notes: MOOG, octave: 1 } } },
    { name: 'dusk', bars: 4, prog: ['F', 'G', 'Am', 'C'], parts: { piano: PIANO, pad: PAD } },
  ],
};
