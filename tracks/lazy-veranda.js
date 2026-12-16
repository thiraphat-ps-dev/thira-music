// Lazy Veranda — bossa-nova lofi with a nylon-style comp, a patient bass and a light clave pattern, in F minor.

const COMP = { comp: [[0, 3, 0.8], [3, 3, 0.6], [6, 2, 0.7], [10, 3, 0.7], [13, 3, 0.6]], strum: 0.012 };
const BASS_A = [
  [[0, 'F2', 3, 1], [4, 'C3', 2, 0.7], [8, 'F2', 3, 0.9], [12, 'C3', 3, 0.7]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 2, 0.7], [8, 'Bb1', 3, 0.9], [12, 'F2', 3, 0.7]],
  [[0, 'G1', 3, 1], [4, 'Db2', 2, 0.7], [8, 'G1', 3, 0.9], [12, 'Db2', 3, 0.7]],
  [[0, 'C2', 3, 1], [4, 'G2', 2, 0.7], [8, 'C2', 3, 0.9], [12, 'G2', 3, 0.7]],
  [[0, 'F2', 3, 1], [4, 'C3', 2, 0.7], [8, 'F2', 3, 0.9], [12, 'C3', 3, 0.7]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 2, 0.7], [8, 'Bb1', 3, 0.9], [12, 'F2', 3, 0.7]],
  [[0, 'G1', 3, 1], [4, 'Db2', 2, 0.7], [8, 'G1', 3, 0.9], [12, 'Db2', 3, 0.7]],
  [[0, 'C2', 3, 1], [4, 'G2', 2, 0.7], [8, 'C2', 3, 0.9], [12, 'G2', 3, 0.7]],
];
const BASS_B = [
  [[0, 'F2', 3, 1], [4, 'C3', 2, 0.7], [8, 'F2', 3, 0.9], [12, 'C3', 3, 0.7]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 2, 0.7], [8, 'Bb1', 3, 0.9], [12, 'F2', 3, 0.7]],
  [[0, 'Eb2', 3, 1], [4, 'Bb2', 2, 0.7], [8, 'Eb2', 3, 0.9], [12, 'Bb2', 3, 0.7]],
  [[0, 'Ab1', 3, 1], [4, 'Eb2', 2, 0.7], [8, 'Ab1', 3, 0.9], [12, 'Eb2', 3, 0.7]],
  [[0, 'F2', 3, 1], [4, 'C3', 2, 0.7], [8, 'F2', 3, 0.9], [12, 'C3', 3, 0.7]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 2, 0.7], [8, 'Bb1', 3, 0.9], [12, 'F2', 3, 0.7]],
  [[0, 'Eb2', 3, 1], [4, 'Bb2', 2, 0.7], [8, 'Eb2', 3, 0.9], [12, 'Bb2', 3, 0.7]],
  [[0, 'Ab1', 3, 1], [4, 'Eb2', 2, 0.7], [8, 'Ab1', 3, 0.9], [12, 'Eb2', 3, 0.7]],
];
const LEAD_A = [
  [[0, 'C5', 4], [4, 'F5', 4], [8, 'Db5', 2], [10, 'Bb4', 2], [12, 'C5', 4]],
  [[0, 'Db5', 4], [4, 'Ab5', 4], [8, 'F5', 2], [10, 'Db5', 2], [12, 'F5', 4]],
  [[0, 'G5', 3], [3, 'F5', 3], [6, 'G5', 2], [8, 'F5', 4], [12, 'G5', 4]],
  [[0, 'Bb5', 4], [4, 'C6', 4], [8, 'C6', 8]],
  [[0, 'Ab5', 4], [4, 'C6', 2], [6, 'Db6', 2], [8, 'C6', 8]],
  [[0, 'Bb5', 4], [4, 'C6', 2], [8, 'Db6', 8]],
  [[2, 'Bb5', 4]],
  [[0, 'Bb5', 2], [2, 'Ab5', 2], [4, 'G5', 4], [8, 'F5', 8]],
];
const LEAD_B = [
  [[0, 'F5', 2], [4, 'F5', 4], [8, 'Eb5', 4]],
  [[0, 'Db5', 2], [2, 'Db5', 2], [4, 'F5', 4], [8, 'Db5', 4], [12, 'F5', 4]],
  [[0, 'Bb5', 4], [4, 'Db6', 2], [6, 'C6', 2], [8, 'Db6', 8]],
  [[0, 'Eb6', 2], [2, 'Eb6', 2], [4, 'C6', 4], [8, 'F5', 8]],
  [[4, 'Eb5', 4], [10, 'Db5', 6]],
  [[4, 'F5', 4], [10, 'Db5', 6]],
  [[0, 'Bb4', 3], [3, 'C5', 3], [8, 'Eb5', 4]],
  [[0, 'C6', 4], [4, 'Ab5', 4], [8, 'C6', 8]],
];
const GROOVE = { kick: 'X..x..X..x..X..x', snare: 'x..x..x..x..x...', hat: 'x.x.x.x.x.x.x.x.' };
const SOFT = { snare: 'x..x..x...x..x..' };
const BRK = { hat: 'x.x.x.x.x.x.x.x.' };
const FULL = { kick: 'X..x..X..x..X..x', snare: 'x..x..x..x..x...', hat: 'x.x.x.x.x.x.x.x.' };

export default {
  id: 'lazy-veranda',
  title: 'Lazy Veranda',
  mood: ['lofi', 'bossa'],
  use: 'villa porch, afternoon tea, slow cafe',
  key: 'F minor',
  bpm: 85,
  swing: 0.05,
  humanize: 0.012,
  master: { wobble: false, crackle: 0.16, tone: 6333, drive: 1.02, duck: 0.14, reverb: 0.37, reverbTime: 1.57, drumTone: 7963, echoSteps: 3 },
  kit: {
    kick: { from: 95, to: 52, sweep: 0.07, decay: 0.22, level: 0.5 },
    snare: { freq: 3200, q: 0.6, level: 0.16, decay: 0.05, body: 200, bodyLevel: 0.06, late: 0.008 },
    hat: { freq: 6500, level: 0.07, decay: 0.04 },
    clap: { freq: 1500, level: 0.25, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1700, filterEnv: 1500, filterDecay: 0.08, env: [0.003, 0.8, 0.2, 0.3], level: 0.201, reverb: 0.35, echo: 0.12, gate: 0.95, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.293 },
    lead: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.2, tremolo: 0.5, tremoloRate: 4.61, reverb: 0.5, echo: 0.25, duck: true },
  },
  chords: {
    'Fm6': ['F2', 'Ab3', 'C4', 'D4', 'G4'],
    'Bbm9': ['Bb1', 'Db4', 'F4', 'Ab4', 'C5'],
    'Gm7b5': ['G1', 'Bb3', 'Db4', 'F4', 'A4'],
    'C7b9': ['C2', 'E4', 'G4', 'Bb4', 'Db5'],
    'Fm9': ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    'Bbm7': ['Bb1', 'Db4', 'F4', 'Ab4'],
    'Eb9': ['Eb2', 'G3', 'Bb3', 'Db4', 'F4'],
    'Abmaj9': ['Ab1', 'C4', 'Eb4', 'G4', 'Bb4'],
  },
  sections: [
    { name: 'veranda', bars: 4, prog: ['Fm6', 'Bbm9', 'Gm7b5', 'C7b9'], parts: { keys: COMP }, drums: SOFT },
    { name: 'groove', bars: 8, prog: ['Fm6', 'Bbm9', 'Gm7b5', 'C7b9', 'Fm6', 'Bbm9', 'Gm7b5', 'C7b9'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE },
    { name: 'melody', bars: 8, prog: ['Fm6', 'Bbm9', 'Gm7b5', 'C7b9', 'Fm6', 'Bbm9', 'Gm7b5', 'C7b9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'turn', bars: 8, prog: ['Fm9', 'Bbm7', 'Eb9', 'Abmaj9', 'Fm9', 'Bbm7', 'Eb9', 'Abmaj9'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: GROOVE },
    { name: 'melody, again', bars: 8, prog: ['Fm6', 'Bbm9', 'Gm7b5', 'C7b9', 'Fm6', 'Bbm9', 'Gm7b5', 'C7b9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'siesta', bars: 4, prog: ['Fm6', 'Bbm9', 'Gm7b5', 'C7b9'], parts: { keys: COMP }, drums: SOFT },
  ],
};
