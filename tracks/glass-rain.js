// Glass Rain — ambient lofi in D lydian with no drums: a slow pad, sparse glassy bells, long sine bass notes and a bed of rain made from soft filtered noise.

const PAD = { comp: [[0, 16, 0.9]] };
const BASS = { line: [[0, 0, 16, 0.8]] };
const BELL = [
  [[0, 'F#5', 8], [10, 'A5', 4]],
  [[2, 'D6', 6], [10, 'B5', 6]],
  [[0, 'G5', 6], [8, 'C#6', 8]],
  [[4, 'F#5', 4], [12, 'D5', 4]],
];
const DRIZZLE = { hat: 'x.xxx.xx.xxxx.x.' };
const POUR = { hat: 'xxxxxxxxxxxxxxxx' };
const PROG = ['Dmaj7', 'Bm9', 'Gmaj7s11', 'Em9'];

export default {
  id: 'glass-rain',
  title: 'Glass Rain',
  mood: ['lofi', 'ambient'],
  use: 'rainy window, sleep menu, quiet study, calm exploration',
  key: 'D lydian',
  bpm: 56,
  swing: 0,
  humanize: 0.02,
  master: { wobble: true, crackle: 0.6, tone: 4000, drive: 1, duck: 0, reverb: 0.8, reverbTime: 4, echoSteps: 3, drumTone: 11000 },
  kit: {
    hat: { freq: 4000, level: 0.05, decay: 0.1 },
  },
  instruments: {
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 800, env: [1.5, 1, 0.85, 2], level: 0.07, reverb: 0.8 },
    bell: { type: 'epiano', ratio: 5, index: 0.4, indexDecay: 0.5, decay: 2.5, sustain: 0.1, release: 1.5, level: 0.25, reverb: 0.8, echo: 0.35 },
    bass: { type: 'synth', wave: 'sine', env: [0.4, 1, 0.9, 1], level: 0.14 },
  },
  chords: {
    Dmaj7: ['D2', 'A3', 'C#4', 'F#4', 'A4'],
    Bm9: ['B1', 'A3', 'C#4', 'D4', 'F#4'],
    Gmaj7s11: ['G1', 'B3', 'D4', 'F#4', 'C#5'],
    Em9: ['E2', 'G3', 'B3', 'D4', 'F#4'],
  },
  sections: [
    { name: 'drizzle', bars: 8, prog: PROG, parts: { pad: PAD }, drums: DRIZZLE },
    { name: 'bells', bars: 8, prog: PROG, parts: { pad: PAD, bass: BASS, bell: { notes: BELL } }, drums: DRIZZLE },
    { name: 'downpour', bars: 8, prog: PROG, parts: { pad: PAD, bass: BASS, bell: { notes: BELL, octave: 1 } }, drums: POUR },
    { name: 'clearing', bars: 8, prog: PROG, parts: { pad: PAD, bell: { notes: BELL } } },
  ],
};
