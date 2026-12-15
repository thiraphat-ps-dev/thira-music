// Lagoon Sway — Hawaiian-style island tune in C: ukulele strum, slack-key bass, a steel-guitar slide melody, soft shaker, 6/8 sway.

const UKE = { comp: [[0, 2, 0.9], [3, 1, 0.6], [6, 2, 0.8], [9, 1, 0.6]], strum: 0.012 };
const BASS = { line: [[0, 0, 5, 1], [6, 7, 5, 0.7]] };
const SHAKE = { hat: 'x.xx.xx.xx.x', kick: 'o.....o.....' };

const STEEL = [
  [[0, 'E5', 6], [6, 'G5', 3], [9, 'E5', 3]],
  [[0, 'D5', 6], [6, 'F5', 3], [9, 'D5', 3]],
  [[0, 'C5', 3], [3, 'E5', 3], [6, 'G5', 6]],
  [[0, 'F5', 4], [4, 'E5', 4], [8, 'D5', 4]],
  [[0, 'E5', 3], [3, 'G5', 3], [6, 'C6', 6]],
  [[0, 'B5', 6], [6, 'A5', 3], [9, 'G5', 3]],
  [[0, 'A5', 4], [4, 'F5', 4], [8, 'D5', 4]],
  [[0, 'C5', 12]],
];
const PROG = ['C', 'Am', 'F', 'G7', 'C', 'Am', 'D7', 'G7'];

export default {
  id: 'lagoon-sway',
  title: 'Lagoon Sway',
  mood: ['hawaiian', 'sunny'],
  use: 'beach resort, island hub, relaxed minigame',
  key: 'C major',
  bpm: 88,
  displayBpm: 88,
  stepsPerBar: 12,
  humanize: 0.008,
  master: { tone: 8000, drive: 1, duck: 0, reverb: 0.55, reverbTime: 2, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.25, level: 0.9 },
    hat: { freq: 6500, level: 0.45, decay: 0.045 },
  },
  instruments: {
    uke: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'square', gain: 0.15 }], cutoff: 2400, filterEnv: 2000, filterDecay: 0.04, env: [0.002, 0.2, 0.1, 0.1], level: 0.39, pan: -0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.4, 0.5, 0.15], level: 0.2 },
    steel: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }, { wave: 'sine', octave: 1, gain: 0.1 }], env: [0.08, 0.4, 0.85, 0.5], level: 0.22, vibrato: { rate: 5, depth: 0.012, delay: 0.3 }, reverb: 0.6, echo: 0.3, gate: 0.97, pan: 0.2 },
  },
  chords: {
    C: ['C2', 'E3', 'G3', 'C4'],
    Am: ['A1', 'E3', 'A3', 'C4'],
    F: ['F2', 'C3', 'F3', 'A3'],
    G7: ['G1', 'F3', 'B3', 'D4'],
    D7: ['D2', 'F#3', 'C4', 'D4'],
  },
  sections: [
    { name: 'tide in', bars: 4, prog: ['C', 'Am', 'F', 'G7'], parts: { uke: UKE, bass: BASS } },
    { name: 'sway', bars: 8, prog: PROG, parts: { uke: UKE, bass: BASS, steel: { notes: STEEL } }, drums: SHAKE },
    { name: 'sway, again', bars: 8, prog: PROG, parts: { uke: UKE, bass: BASS, steel: { notes: STEEL, octave: 1 } }, drums: SHAKE },
  ],
};
