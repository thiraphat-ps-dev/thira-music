// Plaza Cumbia — cumbia in A minor: the scraped güira on every 8th, accordion melody, a two-note bass, off-beat keys.

const KEYS = { comp: [[2, 1, 0.8], [6, 1, 0.7], [10, 1, 0.8], [14, 1, 0.7]] };
const BASS = { line: [[0, 0, 3, 1], [6, 7, 2, 0.8], [8, 0, 3, 0.9], [14, 7, 2, 0.8]] };
const PERC = { hat: 'xXxXxXxXxXxXxXxX', tom: '....m.......m.ll', kick: 'X.......X.......' };

const ACCORDION = [
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'A5', 2], [6, 'G5', 1], [7, 'A5', 1], [8, 'C6', 4], [12, 'B5', 2], [14, 'A5', 2]],
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'D5', 2], [6, 'E5', 2], [8, 'G5', 8]],
  [[0, 'F5', 2], [2, 'A5', 2], [4, 'C6', 2], [6, 'A5', 2], [8, 'G5', 2], [10, 'F5', 2], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'G#5', 2], [6, 'B5', 2], [8, 'A5', 8]],
];
const PROG = ['Am', 'G', 'F', 'E'];

export default {
  id: 'plaza-cumbia',
  title: 'Plaza Cumbia',
  mood: ['cumbia', 'sunny'],
  use: 'town square, market, dance minigame',
  key: 'A minor',
  bpm: 96,
  humanize: 0.005,
  master: { tone: 8500, drive: 1.2, duck: 0, reverb: 0.4, reverbTime: 1.6, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 48, sweep: 0.07, decay: 0.3, level: 0.75 },
    hat: { freq: 5000, level: 0.07, decay: 0.04 },
    tom: { from: 180, to: 120, decay: 0.2, level: 0.4, skin: 0.15 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'triangle', gain: 0.6 }], cutoff: 2000, env: [0.003, 0.1, 0.3, 0.05], level: 0.22, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.006, 0.25, 0.6, 0.08], level: 0.2 },
    accordion: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'square', detune: 8, gain: 0.6 }], cutoff: 2200, env: [0.02, 0.2, 0.85, 0.08], level: 0.29, tremolo: 0.2, tremoloRate: 6.5, reverb: 0.3, gate: 0.9, pan: 0.2 },
  },
  chords: {
    Am: ['A1', 'A3', 'C4', 'E4'],
    G: ['G1', 'G3', 'B3', 'D4'],
    F: ['F1', 'F3', 'A3', 'C4'],
    E: ['E2', 'G#3', 'B3', 'E4'],
  },
  sections: [
    { name: 'güira', bars: 4, prog: PROG, parts: { keys: KEYS, bass: BASS }, drums: PERC },
    { name: 'accordion', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, accordion: { notes: ACCORDION } }, drums: PERC },
    { name: 'accordion, high', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, accordion: { notes: ACCORDION, octave: 1 } }, drums: PERC },
  ],
};
