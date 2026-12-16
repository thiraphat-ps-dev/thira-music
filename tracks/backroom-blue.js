// Backroom Blue — a minor-blues lofi shuffle over twelve bars with a walking bass, in F blues.

const COMP = { comp: [[0, 3, 0.8], [6, 3, 0.6], [12, 3, 0.7]], strum: 0.012 };
const BASS_A = [
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'Bb1', 3, 1], [4, 'Db2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'G2', 3, 0.8]],
  [[0, 'Bb1', 3, 1], [4, 'Db2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'G2', 3, 0.8]],
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'C2', 3, 1], [4, 'E2', 3, 0.8], [8, 'G2', 3, 0.8], [12, 'A2', 3, 0.8]],
  [[0, 'Bb1', 3, 1], [4, 'Db2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'G2', 3, 0.8]],
  [[0, 'F2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'C3', 3, 0.8], [12, 'D3', 3, 0.8]],
  [[0, 'C2', 3, 1], [4, 'E2', 3, 0.8], [8, 'G2', 3, 0.8], [12, 'A2', 3, 0.8]],
];
const LEAD_A = [
  [[0, 'Eb5', 8], [10, 'C5', 4]],
  [[0, 'Eb5', 8], [10, 'B4', 4]],
  [[0, 'C5', 4], [4, 'B4', 2], [6, 'Ab4', 2], [8, 'F4', 8]],
  [[0, 'Ab4', 4], [4, 'C5', 4], [8, 'F4', 8]],
  [[0, 'Ab4', 6], [6, 'Bb4', 2], [8, 'Ab4', 4], [12, 'F4', 4]],
  [[0, 'Bb4', 6], [6, 'C5', 2], [8, 'Bb4', 4], [12, 'Ab4', 4]],
  [[4, 'F4', 4], [10, 'Eb4', 6]],
  [[0, 'Ab4', 2], [2, 'Bb4', 2], [4, 'C5', 4], [8, 'F5', 8]],
  [[4, 'C5', 4], [10, 'Eb5', 6]],
  [[4, 'F5', 4]],
  [[0, 'Ab5', 2], [3, 'F5', 2], [14, 'F5', 2]],
  [[0, 'C5', 6], [6, 'B4', 2], [8, 'C5', 8]],
];
const LEAD_B = [
  [[0, 'C5', 4], [4, 'Ab4', 4], [8, 'Bb4', 2]],
  [[0, 'C5', 4], [4, 'F4', 4], [12, 'Ab4', 4]],
  [[0, 'F4', 2], [3, 'Bb4', 2], [6, 'F4', 4], [14, 'F4', 2]],
  [[0, 'Ab4', 6], [6, 'Bb4', 2], [8, 'C5', 8]],
  [[0, 'F5', 6], [6, 'Eb5', 2], [8, 'Bb4', 4], [12, 'Ab4', 4]],
  [[0, 'F5', 6], [6, 'Eb5', 2], [8, 'Bb4', 4], [12, 'Ab4', 4]],
  [[0, 'F4', 4], [10, 'Ab4', 2]],
  [[0, 'Ab4', 2], [2, 'Bb4', 2], [4, 'C5', 4], [8, 'F5', 8]],
  [[4, 'C5', 4], [10, 'Eb5', 6]],
  [[4, 'F5', 4]],
  [[0, 'F5', 4], [4, 'Eb5', 4], [8, 'F5', 2], [12, 'Eb5', 4]],
  [[0, 'C5', 6], [6, 'Eb5', 2], [8, 'F5', 8]],
];
const GROOVE = { kick: 'X.....x.X.......', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { snare: '....x.....x.xxxx' };
const SOFT = { hat: 'x.xxx.xxx.xxx.xx' };
const BRK = { hat: 'x.xxx.xxx.xxx.xx' };
const FULL = { kick: 'X.....x.X.......', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx' };

export default {
  id: 'backroom-blue',
  title: 'Backroom Blue',
  mood: ['lofi', 'blues'],
  use: 'smoky bar, detective lounge, slow case',
  key: 'F blues',
  bpm: 76,
  swing: 0.34,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.41, tone: 5402, drive: 1.48, duck: 0.17, reverb: 0.41, reverbTime: 1.72, drumTone: 6898, echoSteps: 3 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.26, level: 0.61 },
    snare: { freq: 2400, q: 0.6, level: 0.261, decay: 0.14, body: 200, bodyLevel: 0.12, late: 0.008 },
    hat: { freq: 6500, level: 0.07, decay: 0.04 },
    clap: { freq: 1500, level: 0.218, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.6, indexDecay: 0.3, decay: 0.9, sustain: 0.2, release: 0.3, level: 0.2, tremolo: 0.38, tremoloRate: 5.71, reverb: 0.3, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.22 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.25, detune: 4 }], cutoff: 1500, filterEnv: 700, filterDecay: 0.25, env: [0.05, 0.2, 0.75, 0.2], level: 0.273, vibrato: { rate: 5.2, depth: 0.008, delay: 0.35 }, breath: { level: 0.05, freq: 2.5, q: 2 }, glide: { from: -1, time: 0.06 }, reverb: 0.4, echo: 0.2, gate: 0.92, duck: true },
  },
  chords: {
    'Fm7': ['F2', 'Ab3', 'C4', 'Eb4'],
    'Bbm7': ['Bb1', 'Db4', 'F4', 'Ab4'],
    'C7': ['C2', 'E4', 'G4', 'Bb4'],
  },
  sections: [
    { name: 'count in', bars: 4, prog: ['Fm7', 'Fm7', 'Fm7', 'Fm7'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: SOFT },
    { name: 'chorus one', bars: 12, prog: ['Fm7', 'Fm7', 'Fm7', 'Fm7', 'Bbm7', 'Bbm7', 'Fm7', 'Fm7', 'C7', 'Bbm7', 'Fm7', 'C7'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'chorus two', bars: 12, prog: ['Fm7', 'Fm7', 'Fm7', 'Fm7', 'Bbm7', 'Bbm7', 'Fm7', 'Fm7', 'C7', 'Bbm7', 'Fm7', 'C7'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_B } }, drums: GROOVE, fill: FILL },
    { name: 'tag', bars: 4, prog: ['Fm7', 'Fm7', 'Fm7', 'Fm7'], parts: { keys: COMP } },
  ],
};
