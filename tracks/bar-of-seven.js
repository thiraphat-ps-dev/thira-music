// Bar of Seven — a lofi groove in 7/8 (2+2+3) in A: plucked steel guitar, a springy bass, a marimba tune that climbs and falls inside each bar, and a snare that lands late on purpose.

const GTR = { comp: [[0, 3, 0.8], [4, 3, 0.6], [8, 5, 0.7]], strum: 0.01 };
const BASS = [
  [[0, 'A2', 3], [4, 'E3', 3], [8, 'A2', 3], [11, 'C3', 3]],
  [[0, 'Bb2', 3], [4, 'F3', 3], [8, 'Bb2', 3], [11, 'D3', 3]],
  [[0, 'A2', 3], [4, 'E3', 3], [8, 'A2', 3], [11, 'C3', 3]],
  [[0, 'G2', 3], [4, 'D3', 3], [8, 'B2', 3], [11, 'D3', 3]],
];
const TUNE = [
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'C6', 4], [8, 'B5', 2], [10, 'A5', 2], [12, 'E5', 2]],
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'A5', 4], [8, 'F5', 2], [10, 'D5', 2], [12, 'Bb4', 2]],
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'C6', 4], [8, 'D6', 2], [10, 'C6', 2], [12, 'B5', 2]],
  [[0, 'B5', 4], [4, 'A5', 4], [8, 'F#5', 2], [10, 'D5', 4]],
];
const GROOVE = { kick: 'X.......X.....', snare: '....x.......x.', hat: 'x.x.x.x.x.x.x.' };
const FILL = { snare: '....x.......xx' };
const SOFT = { hat: 'x...x...x.....' };

export default {
  id: 'bar-of-seven',
  title: 'Bar of Seven',
  mood: ['lofi', 'odd-meter'],
  use: 'puzzle level, clockwork scene, quirky workshop, balkan cafe',
  key: 'A phrygian',
  bpm: 100,
  stepsPerBar: 14,
  swing: 0.06,
  humanize: 0.01,
  master: { crackle: 0.3, tone: 5800, drive: 1.3, duck: 0.15, reverb: 0.4, reverbTime: 1.7, echoSteps: 3, drumTone: 7500 },
  kit: {
    kick: { from: 105, to: 50, sweep: 0.07, decay: 0.25, level: 0.653 },
    snare: { freq: 2400, q: 0.6, level: 0.261, decay: 0.12, body: 210, bodyLevel: 0.12, late: 0.01 },
    hat: { freq: 7000, level: 0.07, decay: 0.04 },
  },
  instruments: {
    gtr: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'triangle' }], cutoff: 2300, filterEnv: 1800, filterDecay: 0.1, env: [0.003, 0.6, 0.15, 0.3], level: 0.213, reverb: 0.35, echo: 0.15, gate: 0.95, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.2 },
    marimba: { type: 'epiano', ratio: 3, index: 0.75, indexDecay: 0.08, decay: 0.4, sustain: 0, release: 0.15, level: 0.27, reverb: 0.3, echo: 0.2, duck: true },
  },
  chords: {
    Am7: ['A1', 'G3', 'C4', 'E4'],
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4'],
    Gmaj9: ['G1', 'B3', 'D4', 'F#4', 'A4'],
  },
  sections: [
    { name: 'tuning', bars: 2, prog: ['Am7', 'Bbmaj7'], parts: { gtr: GTR } },
    { name: 'groove', bars: 8, prog: ['Am7', 'Bbmaj7', 'Am7', 'Gmaj9'], parts: { gtr: GTR, bass: { notes: BASS } }, drums: GROOVE, fill: FILL },
    { name: 'tune', bars: 8, prog: ['Am7', 'Bbmaj7', 'Am7', 'Gmaj9'], parts: { gtr: GTR, bass: { notes: BASS }, marimba: { notes: TUNE } }, drums: GROOVE, fill: FILL },
    { name: 'half-time', bars: 4, prog: ['Am7', 'Bbmaj7', 'Am7', 'Gmaj9'], parts: { gtr: GTR, marimba: { notes: TUNE } }, drums: SOFT },
    { name: 'tune, again', bars: 8, prog: ['Am7', 'Bbmaj7', 'Am7', 'Gmaj9'], parts: { gtr: GTR, bass: { notes: BASS }, marimba: { notes: TUNE } }, drums: GROOVE, fill: FILL },
    { name: 'last bar', bars: 2, prog: ['Am7', 'Bbmaj7'], parts: { gtr: GTR, bass: { notes: BASS } } },
  ],
};
