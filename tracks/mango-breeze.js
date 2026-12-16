// Mango Breeze — tropical lofi with marimba patterns, a bouncing bass and a light shaker groove, in Bb mixolydian.

const COMP = { comp: [[0, 3, 0.8], [3, 3, 0.6], [8, 3, 0.7], [12, 3, 0.6]], strum: 0.01 };
const ARP = { arp: '0.12.30.12.30.12', len: 1.6 };
const BASS_A = [
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'Ab1', 2, 1], [3, 'Eb2', 2, 0.7], [6, 'Ab2', 2, 0.8], [10, 'Eb2', 2, 0.7], [12, 'Ab1', 3, 0.8]],
  [[0, 'Eb2', 2, 1], [3, 'Bb2', 2, 0.7], [6, 'Eb3', 2, 0.8], [10, 'Bb2', 2, 0.7], [12, 'Eb2', 3, 0.8]],
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'Ab1', 2, 1], [3, 'Eb2', 2, 0.7], [6, 'Ab2', 2, 0.8], [10, 'Eb2', 2, 0.7], [12, 'Ab1', 3, 0.8]],
  [[0, 'Eb2', 2, 1], [3, 'Bb2', 2, 0.7], [6, 'Eb3', 2, 0.8], [10, 'Bb2', 2, 0.7], [12, 'Eb2', 3, 0.8]],
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
];
const BASS_B = [
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'Eb2', 2, 1], [3, 'Bb2', 2, 0.7], [6, 'Eb3', 2, 0.8], [10, 'Bb2', 2, 0.7], [12, 'Eb2', 3, 0.8]],
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'F2', 2, 1], [3, 'C3', 2, 0.7], [6, 'F3', 2, 0.8], [10, 'C3', 2, 0.7], [12, 'F2', 3, 0.8]],
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'Eb2', 2, 1], [3, 'Bb2', 2, 0.7], [6, 'Eb3', 2, 0.8], [10, 'Bb2', 2, 0.7], [12, 'Eb2', 3, 0.8]],
  [[0, 'Bb1', 2, 1], [3, 'F2', 2, 0.7], [6, 'Bb2', 2, 0.8], [10, 'F2', 2, 0.7], [12, 'Bb1', 3, 0.8]],
  [[0, 'F2', 2, 1], [3, 'C3', 2, 0.7], [6, 'F3', 2, 0.8], [10, 'C3', 2, 0.7], [12, 'F2', 3, 0.8]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[0, 'F5', 3], [3, 'Ab5', 3], [9, 'C6', 3], [12, 'Bb5', 4]],
  [[0, 'Ab5', 3], [3, 'Bb5', 3], [6, 'Ab5', 3], [9, 'G5', 3], [12, 'Eb5', 4]],
  [[0, 'Bb4', 2], [3, 'D5', 2], [6, 'Eb5', 4], [10, 'C5', 2], [14, 'D5', 2]],
  [[0, 'F5', 4], [4, 'Bb5', 4], [8, 'F5', 8]],
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'Bb5', 4], [8, 'D6', 4], [12, 'Bb5', 4]],
  [[0, 'C5', 2], [2, 'Eb5', 2], [4, 'Ab5', 4], [8, 'C6', 4], [12, 'Ab5', 4]],
  [[0, 'Bb5', 2], [2, 'D6', 2], [4, 'Bb5', 4], [8, 'G5', 2], [10, 'Bb5', 2], [12, 'G5', 4]],
  [[0, 'D5', 6], [6, 'Eb5', 2], [8, 'Bb4', 8]],
];
const LEAD_B = [
  [[0, 'F5', 2], [2, 'Ab5', 2], [4, 'F5', 4], [8, 'D5', 2], [10, 'Eb5', 2], [12, 'D5', 4]],
  [[0, 'G5', 2], [2, 'C6', 2], [4, 'Bb5', 4], [8, 'F5', 2], [10, 'G5', 2], [12, 'Eb5', 4]],
  [[0, 'F5', 4], [4, 'G5', 2], [6, 'F5', 2], [8, 'D5', 8]],
  [[0, 'C5', 6], [6, 'Eb5', 2], [8, 'F5', 8]],
  [[0, 'Ab5', 2], [2, 'G5', 2], [4, 'Eb5', 2], [6, 'G5', 2], [12, 'D5', 4]],
  [[0, 'G5', 2], [2, 'Ab5', 2], [4, 'G5', 2], [6, 'F5', 2], [8, 'Eb5', 4]],
  [[0, 'Ab5', 4], [4, 'C6', 2], [6, 'Bb5', 2], [8, 'Ab5', 8]],
  [[0, 'F5', 6], [6, 'G5', 2], [8, 'Bb5', 8]],
];
const GROOVE = { kick: 'X..x....X.......', snare: '..x...x...x...x.', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { snare: '....x.....x.xxxx' };
const SOFT = { hat: 'x.x.x.x.x.x.x.x.' };
const BRK = { hat: 'x.xxx.xxx.xxx.xx' };
const FULL = { kick: 'X..x....X.......', snare: '..x...x...x...x.', hat: 'x.xxx.xxx.xxx.xx' };

export default {
  id: 'mango-breeze',
  title: 'Mango Breeze',
  mood: ['lofi', 'tropical'],
  use: 'beach town, island hub, sunny market',
  key: 'Bb mixolydian',
  bpm: 102,
  swing: 0.14,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.21, tone: 6346, drive: 1.27, duck: 0.16, reverb: 0.38, reverbTime: 1.68, drumTone: 7743, echoSteps: 3 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.24, level: 0.6 },
    snare: { freq: 3000, q: 0.6, level: 0.2, decay: 0.08, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 6500, level: 0.09, decay: 0.04 },
    clap: { freq: 1500, level: 0.25, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 3, index: 0.82, indexDecay: 0.08, decay: 0.4, sustain: 0, release: 0.15, level: 0.217, reverb: 0.3, echo: 0.2, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.247 },
    lead: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.18, tremolo: 0.5, tremoloRate: 4.53, reverb: 0.5, echo: 0.25, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.087, tremolo: 0.1, tremoloRate: 0.3, reverb: 0.85, echo: 0.2 },
  },
  chords: {
    'Bb': ['Bb1', 'D4', 'F4', 'Bb4', 'D5'],
    'Ab': ['Ab1', 'C4', 'Eb4', 'Ab4', 'C5'],
    'Eb': ['Eb2', 'G3', 'Bb3', 'Eb4', 'G4'],
    'Bb9': ['Bb1', 'D4', 'F4', 'Ab4', 'C5'],
    'Eb9': ['Eb2', 'G3', 'Bb3', 'Db4', 'F4'],
    'F9': ['F2', 'A3', 'C4', 'Eb4', 'G4'],
  },
  sections: [
    { name: 'shore', bars: 4, prog: ['Bb', 'Ab', 'Eb', 'Bb'], parts: { keys: COMP }, drums: SOFT },
    { name: 'sand', bars: 8, prog: ['Bb', 'Ab', 'Eb', 'Bb', 'Bb', 'Ab', 'Eb', 'Bb'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'breeze', bars: 8, prog: ['Bb', 'Ab', 'Eb', 'Bb', 'Bb', 'Ab', 'Eb', 'Bb'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'shade', bars: 8, prog: ['Bb9', 'Eb9', 'Bb9', 'F9', 'Bb9', 'Eb9', 'Bb9', 'F9'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B }, pad: PAD }, drums: GROOVE, fill: FILL },
    { name: 'breeze, again', bars: 8, prog: ['Bb', 'Ab', 'Eb', 'Bb', 'Bb', 'Ab', 'Eb', 'Bb'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'sunset', bars: 4, prog: ['Bb', 'Ab', 'Eb', 'Bb'], parts: { keys: COMP, pad: PAD } },
  ],
};
