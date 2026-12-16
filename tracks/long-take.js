// Long Take — cinematic lofi with a swelling string pad, a piano theme and a heartbeat pulse, in A minor.

const COMP = { comp: [[0, 16, 0.8]], strum: 0.04 };
const BASS_A = [
  [[0, 'A1', 8, 1], [8, 'E2', 8, 0.7]],
  [[0, 'F2', 8, 1], [8, 'C3', 8, 0.7]],
  [[0, 'C2', 8, 1], [8, 'G2', 8, 0.7]],
  [[0, 'G1', 8, 1], [8, 'D2', 8, 0.7]],
  [[0, 'A1', 8, 1], [8, 'E2', 8, 0.7]],
  [[0, 'F2', 8, 1], [8, 'C3', 8, 0.7]],
  [[0, 'C2', 8, 1], [8, 'G2', 8, 0.7]],
  [[0, 'G1', 8, 1], [8, 'D2', 8, 0.7]],
];
const BASS_B = [
  [[0, 'A1', 8, 1], [8, 'E2', 8, 0.7]],
  [[0, 'E2', 8, 1], [8, 'B2', 8, 0.7]],
  [[0, 'F2', 8, 1], [8, 'C3', 8, 0.7]],
  [[0, 'C2', 8, 1], [8, 'G2', 8, 0.7]],
  [[0, 'A1', 8, 1], [8, 'E2', 8, 0.7]],
  [[0, 'E2', 8, 1], [8, 'B2', 8, 0.7]],
  [[0, 'F2', 8, 1], [8, 'C3', 8, 0.7]],
  [[0, 'C2', 8, 1], [8, 'G2', 8, 0.7]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[0, 'E5', 12]],
  [[0, 'F5', 12], [12, 'E5', 4]],
  [[0, 'C5', 4], [4, 'D5', 2], [6, 'C5', 2], [8, 'E5', 8]],
  [[0, 'D5', 4], [4, 'G5', 4], [8, 'A5', 8]],
  [[0, 'E5', 6], [6, 'F5', 2], [8, 'E5', 4]],
  [[0, 'E5', 6], [6, 'G5', 2], [8, 'F5', 4], [12, 'A5', 4]],
  [[0, 'G5', 6], [6, 'E5', 10]],
  [[0, 'D5', 4], [4, 'G5', 4], [8, 'A5', 8]],
];
const LEAD_B = [
  [[0, 'A5', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'C6', 8]],
  [[0, 'B5', 4], [4, 'D6', 2], [6, 'C6', 2], [8, 'B5', 8]],
  [[2, 'C6', 4], [8, 'A5', 6]],
  [[0, 'E5', 6], [6, 'C5', 2], [8, 'E5', 8]],
  [[2, 'C5', 4], [8, 'E5', 6]],
  [[2, 'G5', 4], [8, 'B5', 6]],
  [[0, 'A5', 8]],
  [[0, 'E5', 2], [2, 'D5', 2], [4, 'E5', 4], [8, 'E5', 8]],
];
const GROOVE = { kick: 'X.....o.X.....o.', snare: '............x...' };
const SOFT = { kick: 'X...............' };
const BRK = { kick: 'X.....o.X.....o.' };
const FULL = { kick: 'X.....o.X.....o.', snare: '............x...' };

export default {
  id: 'long-take',
  title: 'Long Take',
  mood: ['lofi', 'cinematic'],
  use: 'film scene, wide landscape, patient story',
  key: 'A minor',
  bpm: 74,
  swing: 0.05,
  humanize: 0.012,
  master: { wobble: false, crackle: 0.27, tone: 4745, drive: 1.15, duck: 0.01, reverb: 0.72, reverbTime: 3.66, drumTone: 6271, echoSteps: 3 },
  kit: {
    kick: { from: 85, to: 45, sweep: 0.07, decay: 0.35, level: 0.594 },
    snare: { freq: 1800, q: 0.6, level: 0.238, decay: 0.2, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 6500, level: 0.048, decay: 0.05 },
    clap: { freq: 1500, level: 0.297, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.15, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.182, tremolo: 0.28, tremoloRate: 3.71, reverb: 0.35, echo: 0.12, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 300, env: [0.01, 0.8, 0.8, 0.3], level: 0.165 },
    lead: { type: 'epiano', ratio: 1, index: 0.97, indexDecay: 0.22, decay: 0.9, sustain: 0.1, release: 0.4, level: 0.432, reverb: 0.4, echo: 0.08, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth' }, { wave: 'sawtooth', detune: 12 }], cutoff: 1100, env: [1.3, 0.8, 0.85, 1.6], level: 0.08, vibrato: { rate: 5, depth: 0.003, delay: 0.8 }, reverb: 0.7 },
  },
  chords: {
    'Am9': ['A1', 'C4', 'E4', 'G4', 'B4'],
    'Fmaj7': ['F2', 'A3', 'C4', 'E4'],
    'C': ['C2', 'E3', 'G3', 'C4', 'E4'],
    'G': ['G1', 'B3', 'D4', 'G4', 'B4'],
    'Am': ['A1', 'C4', 'E4', 'A4', 'C5'],
    'Em': ['E2', 'G3', 'B3', 'E4', 'G4'],
  },
  sections: [
    { name: 'title card', bars: 4, prog: ['Am9', 'Fmaj7', 'C', 'G'], parts: { pad: PAD } },
    { name: 'first scene', bars: 8, prog: ['Am9', 'Fmaj7', 'C', 'G', 'Am9', 'Fmaj7', 'C', 'G'], parts: { pad: PAD, keys: COMP, bass: { notes: BASS_A } }, drums: SOFT },
    { name: 'the theme', bars: 8, prog: ['Am9', 'Fmaj7', 'C', 'G', 'Am9', 'Fmaj7', 'C', 'G'], parts: { pad: PAD, keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'turning point', bars: 8, prog: ['Am', 'Em', 'Fmaj7', 'C', 'Am', 'Em', 'Fmaj7', 'C'], parts: { pad: PAD, keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: GROOVE },
    { name: 'the theme, again', bars: 8, prog: ['Am9', 'Fmaj7', 'C', 'G', 'Am9', 'Fmaj7', 'C', 'G'], parts: { pad: PAD, keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'end credits', bars: 4, prog: ['Am9', 'Fmaj7', 'C', 'G'], parts: { pad: PAD, keys: COMP } },
  ],
};
