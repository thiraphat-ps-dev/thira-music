// Torii Mist — Japanese-scale lofi: a koto-like pluck pattern, a breathy flute and gentle rain, in E minor pentatonic.

const COMP = { comp: [[0, 16, 0.8]], strum: 0.03 };
const ARP = { arp: '0.1.2.3.2.1.0.1.', len: 3 };
const BASS_A = [
  [[0, 'E2', 16, 0.8]],
  [[0, 'G1', 16, 0.8]],
  [[0, 'A1', 16, 0.8]],
  [[0, 'D2', 16, 0.8]],
  [[0, 'E2', 16, 0.8]],
  [[0, 'G1', 16, 0.8]],
  [[0, 'A1', 16, 0.8]],
  [[0, 'D2', 16, 0.8]],
];
const BASS_B = [
  [[0, 'E2', 16, 0.8]],
  [[0, 'D2', 16, 0.8]],
  [[0, 'C2', 16, 0.8]],
  [[0, 'B1', 16, 0.8]],
  [[0, 'E2', 16, 0.8]],
  [[0, 'D2', 16, 0.8]],
  [[0, 'C2', 16, 0.8]],
  [[0, 'B1', 16, 0.8]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[0, 'G5', 16]],
  [[0, 'B5', 16]],
  [[0, 'E6', 4], [4, 'E6', 4], [8, 'D6', 2], [10, 'B5', 2], [12, 'E6', 4]],
  [[0, 'D6', 4], [4, 'A5', 4], [8, 'E6', 8]],
  [[0, 'D6', 8], [10, 'B5', 4]],
  [[0, 'D6', 8], [10, 'B5', 4]],
  [[0, 'E6', 8], [8, 'A5', 8]],
  [[0, 'D6', 6], [6, 'B5', 2], [8, 'E6', 8]],
];
const LEAD_B = [
  [[0, 'G5', 8], [10, 'A5', 4]],
  [[0, 'D5', 8]],
  [[2, 'B5', 4], [8, 'E6', 6]],
  [[0, 'B5', 6], [6, 'A5', 2], [8, 'E6', 8]],
  [[4, 'D6', 4], [10, 'A5', 6]],
  [[4, 'D6', 4], [10, 'G5', 6]],
  [[2, 'B5', 4]],
  [[0, 'B5', 6], [6, 'D6', 2], [8, 'E6', 8]],
];
const GROOVE = { hat: 'x.x.x.x.x.x.x.x.' };
const SOFT = { hat: '..x...x...x...x.' };
const FULL = { kick: 'X.......x.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' };
const BRK = { hat: 'x.x.x.x.x.x.x.x.' };

export default {
  id: 'torii-mist',
  title: 'Torii Mist',
  mood: ['lofi', 'japanese'],
  use: 'shrine path, morning fog, quiet pilgrimage',
  key: 'E minor pentatonic',
  bpm: 70,
  swing: 0.09,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.52, tone: 5315, drive: 1.28, duck: 0.15, reverb: 0.57, reverbTime: 2.88, drumTone: 9305, echoSteps: 3 },
  kit: {
    kick: { from: 95, to: 50, sweep: 0.07, decay: 0.28, level: 0.809 },
    snare: { freq: 2200, q: 0.6, level: 0.243, decay: 0.12, body: 200, bodyLevel: 0.07, late: 0.008 },
    hat: { freq: 4000, level: 0.067, decay: 0.1 },
    clap: { freq: 1500, level: 0.337, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.18 }], cutoff: 1400, filterEnv: 2500, filterDecay: 0.06, env: [0.002, 0.9, 0.04, 0.4], level: 0.208, glide: { from: -1, time: 0.04 }, reverb: 0.5, echo: 0.2 },
    bass: { type: 'synth', wave: 'sine', env: [0.5, 1, 0.9, 1], level: 0.174 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.155, vibrato: { rate: 5.05, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 700, env: [1.4, 1, 0.85, 1.8], level: 0.074, reverb: 0.75 },
  },
  chords: {
    'Em9': ['E2', 'G3', 'B3', 'D4', 'F#4'],
    'Gmaj7': ['G1', 'B3', 'D4', 'F#4'],
    'Am9': ['A1', 'C4', 'E4', 'G4', 'B4'],
    'Dmaj9': ['D2', 'F#3', 'A3', 'C#4', 'E4'],
    'Em7': ['E2', 'G3', 'B3', 'D4'],
    'Cmaj7': ['C2', 'E4', 'G4', 'B4'],
    'Bsus4': ['B1', 'E4', 'F#4', 'B4', 'E5'],
  },
  sections: [
    { name: 'rain', bars: 4, prog: ['Em9', 'Gmaj7', 'Am9', 'Dmaj9'], parts: { pad: PAD }, drums: SOFT },
    { name: 'koto', bars: 8, prog: ['Em9', 'Gmaj7', 'Am9', 'Dmaj9', 'Em9', 'Gmaj7', 'Am9', 'Dmaj9'], parts: { pad: PAD, keys: ARP, bass: { notes: BASS_A } }, drums: SOFT },
    { name: 'flute', bars: 8, prog: ['Em9', 'Gmaj7', 'Am9', 'Dmaj9', 'Em9', 'Gmaj7', 'Am9', 'Dmaj9'], parts: { pad: PAD, keys: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: FULL },
    { name: 'flute, again', bars: 8, prog: ['Em7', 'Dmaj9', 'Cmaj7', 'Bsus4', 'Em7', 'Dmaj9', 'Cmaj7', 'Bsus4'], parts: { pad: PAD, keys: ARP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: FULL },
    { name: 'bell', bars: 4, prog: ['Em9', 'Gmaj7', 'Am9', 'Dmaj9'], parts: { pad: PAD, keys: ARP }, drums: SOFT },
  ],
};
