// Candle Waltz — a lofi waltz in 3/4 with an oom-pah-pah comp and a warm tune, in G minor.

const COMP = { comp: [[3, 3, 0.65], [6, 3, 0.6], [9, 3, 0.55]], strum: 0.015 };
const BASS_A = [
  [[0, 'G1', 3, 1]],
  [[0, 'F2', 3, 1]],
  [[0, 'Eb2', 3, 1]],
  [[0, 'D2', 3, 1]],
  [[0, 'G1', 3, 1]],
  [[0, 'F2', 3, 1]],
  [[0, 'Eb2', 3, 1]],
  [[0, 'D2', 3, 1]],
];
const BASS_B = [
  [[0, 'G1', 3, 1]],
  [[0, 'Bb1', 3, 1]],
  [[0, 'C2', 3, 1]],
  [[0, 'D2', 3, 1]],
  [[0, 'G1', 3, 1]],
  [[0, 'Bb1', 3, 1]],
  [[0, 'C2', 3, 1]],
  [[0, 'D2', 3, 1]],
];
const LEAD_A = [
  [[0, 'F5', 2], [2, 'G5', 2], [4, 'D5', 4], [8, 'F5', 4]],
  [[0, 'A5', 2], [4, 'F5', 4], [8, 'A5', 4]],
  [[0, 'Bb5', 2], [4, 'Eb5', 4], [8, 'D5', 4]],
  [[0, 'C5', 4], [4, 'D5', 2], [6, 'G5', 6]],
  [[0, 'Bb5', 6], [6, 'D6', 3], [9, 'C6', 3]],
  [[0, 'A5', 6], [9, 'C6', 3]],
  [[0, 'D6', 2], [4, 'D6', 4]],
  [[0, 'C6', 4], [4, 'Bb5', 2], [6, 'D6', 6]],
];
const LEAD_B = [
  [[0, 'G5', 4]],
  [[0, 'A5', 4], [4, 'Bb5', 8]],
  [[0, 'C6', 6], [6, 'Bb5', 6]],
  [[0, 'C6', 6], [6, 'D6', 6]],
  [[0, 'Bb5', 12]],
  [[0, 'D6', 12]],
  [[0, 'Eb6', 6], [6, 'F6', 3], [9, 'Eb6', 3]],
  [[0, 'C6', 6], [6, 'D6', 6]],
];
const GROOVE = { kick: 'X...........', hat: 'x...x...x...' };
const SOFT = { hat: 'x...x...x...' };
const BRK = { hat: 'x...x...x...' };
const FULL = { kick: 'X...........', hat: 'x...x...x...' };

export default {
  id: 'candle-waltz',
  title: 'Candle Waltz',
  mood: ['lofi', 'waltz'],
  use: 'candlelit hall, tender scene, old mansion',
  key: 'G minor',
  bpm: 97,
  stepsPerBar: 12,
  swing: 0.08,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.44, tone: 5360, drive: 1.26, duck: 0.15, reverb: 0.5, reverbTime: 2.25, drumTone: 6351, echoSteps: 3 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.28, level: 0.8 },
    snare: { freq: 2600, q: 0.6, level: 0.2, decay: 0.1, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 6500, level: 0.12, decay: 0.05 },
    clap: { freq: 1500, level: 0.25, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.08, indexDecay: 0.22, decay: 0.9, sustain: 0.1, release: 0.4, level: 0.178, reverb: 0.4, echo: 0.08, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.45 }], cutoff: 520, env: [0.012, 0.5, 0.6, 0.15], level: 0.252 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.168, vibrato: { rate: 5.31, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
  },
  chords: {
    'Gm9': ['G1', 'Bb3', 'D4', 'F4', 'A4'],
    'F9': ['F2', 'A3', 'C4', 'Eb4', 'G4'],
    'Ebmaj7': ['Eb2', 'G3', 'Bb3', 'D4'],
    'D7b9': ['D2', 'Gb3', 'A3', 'C4', 'Eb4'],
    'Gm7': ['G1', 'Bb3', 'D4', 'F4'],
    'Bbmaj7': ['Bb1', 'D4', 'F4', 'A4'],
    'Cm7': ['C2', 'Eb4', 'G4', 'Bb4'],
  },
  sections: [
    { name: 'music hall', bars: 4, prog: ['Gm9', 'F9', 'Ebmaj7', 'D7b9'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: SOFT },
    { name: 'first turn', bars: 8, prog: ['Gm9', 'F9', 'Ebmaj7', 'D7b9', 'Gm9', 'F9', 'Ebmaj7', 'D7b9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'second turn', bars: 8, prog: ['Gm7', 'Bbmaj7', 'Cm7', 'D7b9', 'Gm7', 'Bbmaj7', 'Cm7', 'D7b9'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: GROOVE },
    { name: 'bow', bars: 4, prog: ['Gm9', 'F9', 'Ebmaj7', 'D7b9'], parts: { keys: COMP } },
  ],
};
