// Dim Floor — lofi house: a soft four-on-the-floor kick, chopped chord stabs and an off-beat bass, in D dorian.

const COMP = { comp: [[2, 2, 0.8], [6, 2, 0.8], [10, 2, 0.8], [14, 2, 0.7]], strum: 0.006 };
const BASS_A = [
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'C2', 2, 1], [6, 'C2', 2, 0.9], [10, 'C2', 2, 1], [14, 'G2', 2, 0.8]],
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'C2', 2, 1], [6, 'C2', 2, 0.9], [10, 'C2', 2, 1], [14, 'G2', 2, 0.8]],
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'C2', 2, 1], [6, 'C2', 2, 0.9], [10, 'C2', 2, 1], [14, 'G2', 2, 0.8]],
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'C2', 2, 1], [6, 'C2', 2, 0.9], [10, 'C2', 2, 1], [14, 'G2', 2, 0.8]],
];
const BASS_B = [
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'A1', 2, 1], [6, 'A1', 2, 0.9], [10, 'A1', 2, 1], [14, 'E2', 2, 0.8]],
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'A1', 2, 1], [6, 'A1', 2, 0.9], [10, 'A1', 2, 1], [14, 'E2', 2, 0.8]],
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'A1', 2, 1], [6, 'A1', 2, 0.9], [10, 'A1', 2, 1], [14, 'E2', 2, 0.8]],
  [[2, 'D2', 2, 1], [6, 'D2', 2, 0.9], [10, 'D2', 2, 1], [14, 'A2', 2, 0.8]],
  [[2, 'A1', 2, 1], [6, 'A1', 2, 0.9], [10, 'A1', 2, 1], [14, 'E2', 2, 0.8]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[4, 'C6', 4]],
  [[4, 'C6', 4]],
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'A5', 2], [8, 'G5', 2], [10, 'A5', 2], [12, 'C6', 4]],
  [[0, 'B5', 4], [4, 'G5', 4], [8, 'A5', 8]],
  [[0, 'C6', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'G5', 2], [12, 'C6', 4]],
  [[0, 'B5', 4], [6, 'F5', 2], [10, 'G5', 2]],
  [[0, 'A5', 6], [8, 'C6', 8]],
  [[0, 'B5', 2], [2, 'C6', 2], [4, 'B5', 4], [8, 'A5', 8]],
];
const LEAD_B = [
  [[0, 'F5', 4], [4, 'E5', 2], [6, 'F5', 2], [8, 'G5', 2], [10, 'B5', 2], [12, 'A5', 4]],
  [[0, 'G5', 4], [4, 'F5', 2], [6, 'A5', 2], [8, 'A5', 2], [12, 'A5', 4]],
  [[0, 'C6', 2], [2, 'A5', 2], [4, 'F5', 2]],
  [[0, 'C5', 2], [2, 'B4', 2], [4, 'C5', 4], [8, 'D5', 8]],
  [[2, 'C5', 2], [4, 'B4', 3], [7, 'C5', 3], [10, 'D5', 2], [12, 'C5', 4]],
  [[2, 'E5', 2], [10, 'F5', 2]],
  [[0, 'F5', 4], [6, 'F5', 2], [8, 'E5', 2], [10, 'D5', 2], [12, 'F5', 4]],
  [[0, 'E5', 2], [2, 'F5', 2], [4, 'G5', 4], [8, 'A5', 8]],
];
const GROOVE = { kick: 'X...X...X...X...', clap: '....x.......x...', hat: '..O...O...O...O.' };
const FILL = { clap: '....x.......xxxx' };
const SOFT = { hat: '..x...x...x...x.' };
const BRK = { hat: '..O...O...O...O.' };
const FULL = { kick: 'X...X...X...X...', clap: '....x.......x...', hat: '..O...O...O...O.' };

export default {
  id: 'dim-floor',
  title: 'Dim Floor',
  mood: ['lofi', 'house'],
  use: 'late club, after-party hub, low-light menu',
  key: 'D dorian',
  bpm: 108,
  swing: 0.08,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.18, tone: 5560, drive: 1.36, duck: 0.45, reverb: 0.46, reverbTime: 1.88, drumTone: 7292, echoSteps: 3 },
  kit: {
    kick: { from: 115, to: 46, sweep: 0.07, decay: 0.28, level: 0.388 },
    snare: { freq: 2400, q: 0.6, level: 0.087, decay: 0.1, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 7500, level: 0.035, decay: 0.04 },
    clap: { freq: 1500, level: 0.108, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.53, indexDecay: 0.3, decay: 0.9, sustain: 0.2, release: 0.3, level: 0.125, tremolo: 0.44, tremoloRate: 5.44, reverb: 0.3, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'sine' }], cutoff: 600, filterEnv: 500, filterDecay: 0.08, env: [0.005, 0.2, 0.55, 0.06], level: 0.151, dist: 1.2 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }], cutoff: 2200, filterEnv: 800, filterDecay: 0.3, env: [0.03, 0.2, 0.7, 0.25], level: 0.264, vibrato: { rate: 5, depth: 0.006, delay: 0.3 }, reverb: 0.4, echo: 0.25, gate: 0.92, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 1100, env: [1.4, 1, 0.85, 1.8], level: 0.074, reverb: 0.75 },
  },
  chords: {
    'Dm11': ['D2', 'F3', 'A3', 'C4', 'G4'],
    'Cmaj9': ['C2', 'E3', 'G3', 'B3', 'D4'],
    'Dm9': ['D2', 'F3', 'A3', 'C4', 'E4'],
    'Am7': ['A1', 'C4', 'E4', 'G4'],
  },
  sections: [
    { name: 'warm up', bars: 4, prog: ['Dm11', 'Cmaj9', 'Dm11', 'Cmaj9'], parts: { keys: COMP }, drums: SOFT },
    { name: 'groove', bars: 8, prog: ['Dm11', 'Cmaj9', 'Dm11', 'Cmaj9', 'Dm11', 'Cmaj9', 'Dm11', 'Cmaj9'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'hook', bars: 8, prog: ['Dm11', 'Cmaj9', 'Dm11', 'Cmaj9', 'Dm11', 'Cmaj9', 'Dm11', 'Cmaj9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'breakdown', bars: 8, prog: ['Dm9', 'Am7', 'Dm9', 'Am7', 'Dm9', 'Am7', 'Dm9', 'Am7'], parts: { pad: PAD, lead: { notes: LEAD_B } } },
    { name: 'hook, again', bars: 8, prog: ['Dm11', 'Cmaj9', 'Dm11', 'Cmaj9', 'Dm11', 'Cmaj9', 'Dm11', 'Cmaj9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A }, pad: PAD }, drums: GROOVE, fill: FILL },
    { name: 'cool down', bars: 4, prog: ['Dm11', 'Cmaj9', 'Dm11', 'Cmaj9'], parts: { keys: COMP }, drums: SOFT },
  ],
};
