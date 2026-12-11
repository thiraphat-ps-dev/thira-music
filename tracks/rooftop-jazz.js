// Rooftop Jazz — swing trio in Bb. 12 steps per bar is a triplet grid, so every off-beat swings.
// The engine counts 16th steps, so bpm 160 here plays as a swung 120.

const PIANO = { comp: [[0, 2, 0.75], [5, 1, 0.6]], strum: 0.01 };
const RIDE = { hat: 'x..X.xx..X.x', kick: 'o..o..o..o..', snare: '.....o.....o' };
const NO_RIDE = { hat: 'x.....x.....', kick: 'o.....o.....' };

// walking bass, one written bar per chord: quarter notes on the beats (steps 0, 3, 6, 9)
const walk = (...n) => n.map((note, i) => [i * 3, note, 3, i === 0 ? 1 : 0.8]);
const WALK = [
  walk('Bb1', 'D2', 'F2', 'A2'),
  walk('G1', 'B1', 'D2', 'Db2'),
  walk('C2', 'D2', 'Eb2', 'E2'),
  walk('F1', 'A1', 'C2', 'C#2'),
  walk('D2', 'F2', 'A2', 'Ab2'),
  walk('G1', 'B1', 'D2', 'Db2'),
  walk('C2', 'D2', 'Eb2', 'E2'),
  walk('F2', 'Eb2', 'C2', 'A1'),
];
const HEAD = [
  [[0, 'D5', 2], [2, 'F5', 1], [3, 'A5', 5], [9, 'G5', 3]],
  [[0, 'F5', 2], [2, 'D5', 1], [3, 'B4', 6], [9, 'D5', 3]],
  [[0, 'Eb5', 2], [2, 'G5', 1], [3, 'Bb5', 3], [6, 'A5', 2], [8, 'G5', 1], [9, 'Eb5', 3]],
  [[0, 'F5', 6], [6, 'Eb5', 2], [8, 'C5', 1], [9, 'A4', 3]],
  [[0, 'C5', 2], [2, 'D5', 1], [3, 'F5', 3], [6, 'A5', 6]],
  [[0, 'G5', 2], [2, 'F5', 1], [3, 'D5', 3], [6, 'B4', 6]],
  [[0, 'C5', 2], [2, 'Eb5', 1], [3, 'G5', 2], [5, 'Bb5', 4], [9, 'A5', 3]],
  [[0, 'G5', 2], [2, 'F5', 1], [3, 'Eb5', 3], [6, 'C5', 6]],
];
const PROG = ['Bbmaj7', 'G7', 'Cm7', 'F7', 'Dm7', 'G7', 'Cm7', 'F7'];

export default {
  id: 'rooftop-jazz',
  title: 'Rooftop Jazz',
  mood: ['jazz', 'swing'],
  use: 'lounge, detective, level map',
  key: 'Bb major',
  bpm: 160,
  displayBpm: 120,
  stepsPerBar: 12,
  humanize: 0.006,
  master: { tone: 6500, drive: 1.1, duck: 0, reverb: 0.4, reverbTime: 1.6, drumTone: 9000 },
  kit: {
    kick: { from: 80, to: 50, sweep: 0.05, decay: 0.18, level: 0.6 },
    snare: { freq: 2500, q: 0.4, level: 0.18, decay: 0.12, body: 180, bodyLevel: 0.04, late: 0 },
    hat: { freq: 5500, level: 0.14, decay: 0.22 },
  },
  instruments: {
    piano: { type: 'epiano', level: 0.18, index: 1.6, decay: 0.35, sustain: 0.25, reverb: 0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.6 }], cutoff: 700, filterEnv: 400, filterDecay: 0.05, env: [0.005, 0.25, 0.5, 0.08], level: 0.23, gate: 0.9 },
    vibes: { type: 'epiano', ratio: 4, index: 0.6, decay: 0.6, sustain: 0.3, release: 0.5, level: 0.29, tremolo: 0.2, tremoloRate: 5.5, reverb: 0.4 },
  },
  chords: {
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4'],
    G7: ['G1', 'F3', 'B3', 'E4'],
    Cm7: ['C2', 'Bb3', 'Eb4', 'G4'],
    F7: ['F1', 'A3', 'Eb4', 'G4'],
    Dm7: ['D2', 'C4', 'F4', 'A4'],
  },
  sections: [
    { name: 'count in', bars: 4, prog: ['Cm7', 'F7', 'Cm7', 'F7'], parts: { piano: PIANO, bass: { notes: [WALK[2], WALK[3]] } }, drums: NO_RIDE },
    { name: 'head', bars: 8, prog: PROG, parts: { piano: PIANO, bass: { notes: WALK }, vibes: { notes: HEAD } }, drums: RIDE },
    { name: 'piano chorus', bars: 8, prog: PROG, parts: { piano: { comp: [[0, 2, 0.8], [5, 1, 0.65], [8, 1, 0.55], [11, 1, 0.6]], strum: 0.01 }, bass: { notes: WALK } }, drums: RIDE },
    { name: 'head, again', bars: 8, prog: PROG, parts: { piano: PIANO, bass: { notes: WALK }, vibes: { notes: HEAD } }, drums: RIDE },
    { name: 'tag', bars: 4, prog: ['Cm7', 'F7', 'Bbmaj7', 'Bbmaj7'], parts: { piano: { comp: [[0, 11, 0.7]] }, bass: { notes: [WALK[2], walk('F1', 'A1', 'C2', 'A1'), [[0, 'Bb1', 12, 1]], [[0, 'Bb1', 12, 0.01]]] } }, drums: NO_RIDE },
  ],
};
