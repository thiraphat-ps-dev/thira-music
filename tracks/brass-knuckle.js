// Brass Knuckle — funk in E. Syncopated 16th bass, clav-style stabs, a horn riff.

const BASS = { line: '0..0.c.0..0a.7..', len: 0.8 };
const CLAV = { comp: [[2, 1, 0.7], [3, 1, 0.5], [6, 1, 0.8], [10, 1, 0.6], [11, 1, 0.7], [14, 1, 0.6]] };
const HITS = { comp: [[0, 2, 1], [7, 1, 0.85]] };
const DRUMS = { kick: 'X..x..X...X..x..', snare: '....X..o.o..X...', hat: 'xoxoxoxoxoxoxoxo' };
const FILL = { snare: '....X..o.o..XoXX' };

const RIFF = [
  [[0, 'E5', 1], [2, 'G5', 1], [3, 'A5', 2], [6, 'B5', 1], [8, 'D6', 2], [10, 'B5', 1], [12, 'A5', 2], [14, 'G5', 2]],
  [[0, 'E5', 4], [6, 'D5', 1], [7, 'E5', 3]],
  [[0, 'C#5', 1], [2, 'E5', 1], [3, 'G5', 2], [6, 'A5', 1], [8, 'B5', 2], [10, 'A5', 1], [12, 'G5', 2], [14, 'E5', 2]],
  [[0, 'E5', 2], [3, 'G5', 1], [4, 'E5', 4]],
];
const BRIDGE = [
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'B5', 4], [12, 'A5', 4]],
  [[0, 'C#6', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'D6', 4], [12, 'B5', 4]],
  [[0, 'D#5', 4], [4, 'F#5', 4], [8, 'A5', 4], [12, 'B5', 4]],
];

export default {
  id: 'brass-knuckle',
  title: 'Brass Knuckle',
  mood: ['funk', 'groovy'],
  use: 'heist, sports, upgrade shop',
  key: 'E dorian',
  bpm: 104,
  swing: 0.08,
  humanize: 0.004,
  master: { tone: 8000, drive: 1.4, duck: 0.75, reverb: 0.25, reverbTime: 1.2, drumTone: 10000 },
  kit: {
    kick: { from: 110, to: 48, sweep: 0.06, decay: 0.22, level: 0.9 },
    snare: { freq: 2000, q: 0.8, level: 0.5, decay: 0.14, body: 210, bodyLevel: 0.25, late: 0.006 },
    hat: { freq: 8000, level: 0.08, decay: 0.03 },
  },
  instruments: {
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 500, filterEnv: 1600, filterDecay: 0.05, q: 3, env: [0.003, 0.12, 0.6, 0.05], level: 0.28 },
    clav: { type: 'synth', wave: 'pulse25', cutoff: 1800, filterEnv: 2200, filterDecay: 0.04, q: 4, env: [0.002, 0.08, 0.2, 0.04], level: 0.43, pan: 0.35, duck: true },
    hits: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1400, filterEnv: 2500, filterDecay: 0.1, env: [0.01, 0.2, 0.4, 0.1], level: 0.28, reverb: 0.3, pan: -0.3 },
    horns: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }, { wave: 'square', octave: -1, gain: 0.3 }],
      cutoff: 1800, filterEnv: 1600, filterDecay: 0.12, env: [0.02, 0.2, 0.75, 0.08], level: 0.26, reverb: 0.25, gate: 0.85,
    },
  },
  chords: {
    E9: ['E1', 'G#3', 'D4', 'F#4'],
    A9: ['A1', 'C#4', 'G4', 'B4'],
    G6: ['G1', 'B3', 'E4', 'G4'],
    B7: ['B1', 'D#4', 'A4', 'C#5'],
  },
  sections: [
    { name: 'groove', bars: 4, prog: ['E9', 'E9', 'A9', 'E9'], parts: { bass: BASS, clav: CLAV }, drums: DRUMS, fill: FILL },
    { name: 'riff', bars: 8, prog: ['E9', 'E9', 'A9', 'E9'], parts: { bass: BASS, clav: CLAV, horns: { notes: RIFF } }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: ['G6', 'A9', 'G6', 'B7'], parts: { bass: BASS, hits: HITS, horns: { notes: BRIDGE } }, drums: DRUMS, fill: FILL },
    { name: 'riff, again', bars: 8, prog: ['E9', 'E9', 'A9', 'E9'], parts: { bass: BASS, clav: CLAV, hits: HITS, horns: { notes: RIFF } }, drums: DRUMS, fill: FILL },
    { name: 'out', bars: 4, prog: ['E9', 'E9', 'A9', 'E9'], parts: { bass: BASS, clav: CLAV }, drums: DRUMS, fill: { kick: 'X...............', snare: '................', hat: 'X...............' } },
  ],
};
