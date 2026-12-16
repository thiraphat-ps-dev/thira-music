// Slow Waltz Home — a lofi waltz in 3/4 in E minor: oom-pah-pah Rhodes, a bass on the downbeat, soft brushes and a warm guitar tune.

const KEYS = { comp: [[4, 3, 0.65], [8, 3, 0.6]], strum: 0.015 };
const BASS = { line: [[0, 0, 3, 1]] };
const TUNE = [
  [[0, 'B4', 4], [4, 'E5', 4], [8, 'G5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'B5', 4]],
  [[0, 'A5', 4], [4, 'G5', 4], [8, 'E5', 4]],
  [[0, 'D#5', 4], [4, 'F#5', 4], [8, 'B4', 4]],
];
const BRIDGE = [
  [[0, 'C6', 6], [6, 'B5', 3], [9, 'A5', 3]],
  [[0, 'B5', 6], [6, 'A5', 3], [9, 'F#5', 3]],
  [[0, 'G5', 4], [4, 'B5', 4], [8, 'E6', 4]],
  [[0, 'E6', 6], [6, 'D6', 3], [9, 'B5', 3]],
];
const BRUSH = { kick: 'X...........', hat: 'x...x...x...' };
const PROG_A = ['Em9', 'Cmaj7', 'Am7', 'B7'];
const PROG_B = ['Am7', 'B7', 'Em9', 'Cmaj7'];

export default {
  id: 'slow-waltz-home',
  title: 'Slow Waltz Home',
  mood: ['lofi', 'waltz'],
  use: 'walking home at dusk, old music box scene, tender credits',
  key: 'E minor',
  bpm: 104,
  stepsPerBar: 12,
  displayBpm: 52,
  swing: 0.1,
  humanize: 0.01,
  master: { wobble: true, crackle: 0.4, tone: 5200, drive: 1.3, duck: 0.15, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.28, level: 0.9 },
    hat: { freq: 6500, level: 0.12, decay: 0.05 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.2, sustain: 0.25, release: 0.4, level: 0.2, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.24 },
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.12, env: [0.004, 0.9, 0.25, 0.3], level: 0.26, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
  },
  chords: {
    Em9: ['E2', 'G3', 'B3', 'D4', 'F#4'],
    Cmaj7: ['C2', 'G3', 'B3', 'E4'],
    Am7: ['A1', 'G3', 'C4', 'E4'],
    B7: ['B1', 'A3', 'D#4', 'F#4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'waltz', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, guitar: { notes: TUNE } }, drums: BRUSH },
    { name: 'turn', bars: 4, prog: PROG_B, parts: { keys: KEYS, bass: BASS, guitar: { notes: BRIDGE } }, drums: BRUSH },
    { name: 'waltz, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, guitar: { notes: TUNE } }, drums: BRUSH },
    { name: 'home', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};
