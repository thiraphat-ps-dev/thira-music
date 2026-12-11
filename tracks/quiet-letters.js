// Quiet Letters — a piano ballad in Eb: broken-chord left hand, a singing right-hand melody, soft strings later.

const LEFT = { arp: '0.1.2.1.0.1.2.1.', len: 2.5, octave: -1 };
const STRINGS = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 16, 0.9]] };

const RIGHT = [
  [[0, 'G5', 4], [4, 'F5', 2], [6, 'Eb5', 2], [8, 'Bb5', 6], [14, 'G5', 2]],
  [[0, 'Ab5', 6], [6, 'G5', 2], [8, 'F5', 4], [12, 'C5', 4]],
  [[0, 'Eb5', 4], [4, 'F5', 2], [6, 'G5', 2], [8, 'C6', 4], [12, 'Bb5', 4]],
  [[0, 'Ab5', 4], [4, 'G5', 2], [6, 'F5', 2], [8, 'G5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 2], [6, 'Eb6', 2], [8, 'D6', 6], [14, 'C6', 2]],
  [[0, 'C6', 6], [6, 'Bb5', 2], [8, 'Ab5', 4], [12, 'F5', 4]],
  [[0, 'G5', 4], [4, 'Ab5', 2], [6, 'Bb5', 2], [8, 'F5', 4], [12, 'D5', 4]],
  [[0, 'Eb5', 16]],
];
const PROG = ['Eb', 'Ab', 'Cm', 'Bb', 'Eb', 'Fm', 'Bb', 'Eb'];

export default {
  id: 'quiet-letters',
  title: 'Quiet Letters',
  mood: ['ballad', 'piano'],
  use: 'memories, ending credits, farewell scene',
  key: 'Eb major',
  bpm: 72,
  humanize: 0.01,
  master: { tone: 7000, drive: 1, duck: 0, reverb: 0.7, reverbTime: 3 },
  instruments: {
    left: { type: 'epiano', ratio: 1, index: 0.6, decay: 2, sustain: 0.2, release: 0.6, level: 0.14, reverb: 0.5, pan: -0.15 },
    right: { type: 'epiano', ratio: 1, index: 0.9, decay: 2.2, sustain: 0.25, release: 0.8, level: 0.26, reverb: 0.5, pan: 0.15 },
    strings: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1500, env: [1.2, 1, 0.85, 1.5], level: 0.088, vibrato: { rate: 5, depth: 0.004, delay: 0.5 }, reverb: 0.8 },
    bass: { type: 'synth', wave: 'sine', env: [0.05, 1, 0.6, 1], level: 0.18 },
  },
  chords: {
    Eb: ['Eb2', 'Eb4', 'G4', 'Bb4'],
    Ab: ['Ab1', 'Eb4', 'Ab4', 'C5'],
    Cm: ['C2', 'Eb4', 'G4', 'C5'],
    Bb: ['Bb1', 'D4', 'F4', 'Bb4'],
    Fm: ['F1', 'F4', 'Ab4', 'C5'],
  },
  sections: [
    { name: 'opening', bars: 4, prog: ['Eb', 'Ab', 'Bb', 'Eb'], parts: { left: LEFT } },
    { name: 'letter', bars: 8, prog: PROG, parts: { left: LEFT, bass: BASS, right: { notes: RIGHT } } },
    { name: 'reply', bars: 8, prog: PROG, parts: { left: LEFT, bass: BASS, strings: STRINGS, right: { notes: RIGHT } } },
  ],
};
