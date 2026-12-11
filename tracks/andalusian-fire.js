// Andalusian Fire — flamenco-flavoured in E Phrygian: the Am-G-F-E cadence, rasgueado strums, palmas, a picado guitar lead.

const RASGUEO = { comp: [[0, 2, 1], [2, 1, 0.6], [3, 1, 0.6], [4, 2, 0.9], [8, 2, 1], [10, 1, 0.6], [11, 1, 0.6], [12, 3, 0.9]], strum: 0.02 };
const BASS = { line: [[0, 0, 4, 1], [8, 0, 4, 0.9]] };
const PALMAS = { clap: ['X..X..X...X.X...', 'X..X..X...X.X.X.'], kick: 'x.......x.......' };

const PICADO = [
  [[0, 'E5', 1], [1, 'F5', 1], [2, 'E5', 1], [3, 'D5', 1], [4, 'C5', 2], [6, 'B4', 2], [8, 'A4', 4], [12, 'C5', 2], [14, 'E5', 2]],
  [[0, 'D5', 1], [1, 'E5', 1], [2, 'D5', 1], [3, 'C5', 1], [4, 'B4', 2], [6, 'A4', 2], [8, 'G4', 4], [12, 'B4', 2], [14, 'D5', 2]],
  [[0, 'C5', 1], [1, 'D5', 1], [2, 'C5', 1], [3, 'B4', 1], [4, 'A4', 2], [6, 'G4', 2], [8, 'F4', 4], [12, 'A4', 2], [14, 'C5', 2]],
  [[0, 'B4', 2], [2, 'C5', 1], [3, 'B4', 1], [4, 'A4', 2], [6, 'G#4', 2], [8, 'E4', 8]],
];
const PROG = ['Am', 'G', 'F', 'E'];

export default {
  id: 'andalusian-fire',
  title: 'Andalusian Fire',
  mood: ['flamenco', 'fiery'],
  use: 'Spanish town, sword duel, rooftop chase',
  key: 'E Phrygian',
  bpm: 120,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.2, duck: 0, reverb: 0.5, reverbTime: 1.8, drumTone: 8000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.06, decay: 0.2, level: 0.8 },
    clap: { freq: 1800, level: 0.6, decay: 0.08 },
  },
  instruments: {
    strum: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2000, filterEnv: 3000, filterDecay: 0.04, env: [0.002, 0.3, 0.1, 0.15], level: 0.22, reverb: 0.3, pan: -0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 600, env: [0.004, 0.4, 0.4, 0.2], level: 0.25 },
    picado: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2400, filterEnv: 3000, filterDecay: 0.05, q: 1.5, env: [0.002, 0.3, 0.25, 0.15], level: 0.42, reverb: 0.4, gate: 0.95, pan: 0.15 },
  },
  chords: {
    Am: ['A1', 'A3', 'C4', 'E4'],
    G: ['G1', 'G3', 'B3', 'D4'],
    F: ['F1', 'F3', 'A3', 'C4'],
    E: ['E2', 'E3', 'G#3', 'B3', 'F4'],
  },
  sections: [
    { name: 'falseta', bars: 4, prog: PROG, parts: { picado: { notes: PICADO }, bass: BASS } },
    { name: 'compás', bars: 8, prog: PROG, parts: { strum: RASGUEO, bass: BASS }, drums: PALMAS },
    { name: 'picado', bars: 8, prog: PROG, parts: { strum: RASGUEO, bass: BASS, picado: { notes: PICADO, octave: 1 } }, drums: PALMAS },
  ],
};
