// Porch Light — acoustic folk in G. Fingerpicked guitar with an alternating thumb, a strummed second guitar, mandolin melody.

const PICK = { arp: ['..2.1.2...2.1.2.', '..2.1.3...2.1.3.'], len: 2.2 };
const THUMB = { line: [[0, 0, 3, 1], [4, 7, 3, 0.75], [8, 0, 3, 0.9], [12, 7, 3, 0.75]] };
const STRUM = { comp: [[0, 3, 0.8], [6, 2, 0.55], [8, 3, 0.7], [11, 2, 0.5], [14, 2, 0.6]], strum: 0.016 };
const SHAKER = { hat: 'xoxoxoxoxoxoxoxo', kick: 'o.......o.......' };

const VERSE = [
  [[0, 'B4', 2], [2, 'D5', 2], [4, 'G5', 4], [8, 'F#5', 2], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'E5', 4], [12, 'D5', 4]],
  [[0, 'B4', 6], [6, 'D5', 2], [8, 'G5', 4], [12, 'F#5', 4]],
  [[0, 'A5', 8], [8, 'F#5', 4], [12, 'D5', 4]],
];
const CHORUS = [
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'B5', 4], [4, 'A5', 2], [6, 'G5', 2], [8, 'D5', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'B5', 8], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'B5', 4], [4, 'D6', 4], [8, 'G5', 8]],
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'E5', 4], [12, 'G5', 4]],
  [[0, 'F#5', 16]],
];

export default {
  id: 'porch-light',
  title: 'Porch Light',
  mood: ['acoustic', 'warm'],
  use: 'home base, crafting, end credits',
  key: 'G major',
  bpm: 92,
  swing: 0.06,
  humanize: 0.007,
  master: { tone: 8000, drive: 1, duck: 0, reverb: 0.45, reverbTime: 2, drumTone: 8000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.08, decay: 0.3, level: 1 },
    hat: { freq: 5500, level: 0.28, decay: 0.05 },
  },
  instruments: {
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.18 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 3000, filterDecay: 0.05, env: [0.002, 0.6, 0.12, 0.5], level: 0.34, reverb: 0.35, pan: -0.2 },
    thumb: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 900, filterEnv: 1200, filterDecay: 0.05, env: [0.002, 0.5, 0.2, 0.3], level: 0.26 },
    strum: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 1800, filterEnv: 2500, filterDecay: 0.06, env: [0.003, 0.3, 0.15, 0.2], level: 0.27, reverb: 0.3, pan: 0.3 },
    mandolin: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25, detune: 6 }, { wave: 'triangle', detune: -6 }], cutoff: 2600, filterEnv: 3000, filterDecay: 0.04, env: [0.002, 0.3, 0.3, 0.15], level: 0.35, reverb: 0.35, gate: 0.9 },
  },
  chords: {
    G: ['G1', 'B3', 'D4', 'G4'],
    Cadd9: ['C2', 'G3', 'D4', 'E4'],
    Em7: ['E2', 'G3', 'D4', 'E4'],
    D: ['D2', 'A3', 'D4', 'F#4'],
    Am7: ['A1', 'G3', 'C4', 'E4'],
  },
  sections: [
    { name: 'evening', bars: 4, prog: ['G', 'Cadd9', 'Em7', 'D'], parts: { guitar: PICK, thumb: THUMB } },
    { name: 'verse', bars: 8, prog: ['G', 'Cadd9', 'Em7', 'D'], parts: { guitar: PICK, thumb: THUMB, mandolin: { notes: VERSE } }, drums: SHAKER },
    { name: 'chorus', bars: 8, prog: ['Cadd9', 'G', 'D', 'Em7', 'Cadd9', 'G', 'Am7', 'D'], parts: { guitar: PICK, thumb: THUMB, strum: STRUM, mandolin: { notes: CHORUS } }, drums: SHAKER },
    { name: 'verse, again', bars: 8, prog: ['G', 'Cadd9', 'Em7', 'D'], parts: { guitar: PICK, thumb: THUMB, strum: STRUM, mandolin: { notes: VERSE } }, drums: SHAKER },
    { name: 'lights out', bars: 4, prog: ['Cadd9', 'G', 'D', 'G'], parts: { guitar: PICK, thumb: THUMB } },
  ],
};
