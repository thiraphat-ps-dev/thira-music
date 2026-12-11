// Tide Pool — ambient in D. Slow pads, sub bass, scattered bells. No drums.

const PAD = { comp: [[0, 32, 0.8]] };
const SHIMMER = { arp: ['0.......2.......', '....1.......3...'], len: 6, octave: 1 };
const SUB = { line: [[0, 0, 16, 1]] };
const BELLS = [
  [[0, 'F#5', 8]], [[4, 'A5', 8], [12, 'E5', 4]],
  [[0, 'D5', 12]], [[8, 'C#6', 8]],
  [[0, 'B5', 8], [8, 'A5', 8]], [[0, 'F#5', 16]],
  [[4, 'E5', 4], [8, 'A5', 8]], [[0, 'B5', 16]],
];
// two bars per chord
const PROG = ['Dmaj9', 'Dmaj9', 'Bm9', 'Bm9', 'Gmaj7', 'Gmaj7', 'Asus2', 'Asus2'];

export default {
  id: 'tide-pool',
  title: 'Tide Pool',
  mood: ['ambient', 'still'],
  use: 'title screen, pause, meditation, underwater',
  key: 'D major',
  bpm: 60,
  humanize: 0.01,
  master: { tone: 5000, drive: 0.8, duck: 0, reverb: 1, reverbTime: 5, echoSteps: 6, echoFeedback: 0.45 },
  instruments: {
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }, { wave: 'sine', octave: -1, gain: 0.8 }], cutoff: 700, env: [3, 2, 0.9, 4], level: 0.042, reverb: 0.7 },
    shimmer: { type: 'epiano', ratio: 5, index: 0.4, decay: 1.2, sustain: 0.2, release: 1.5, level: 0.16, reverb: 0.8, echo: 0.5 },
    sub: { type: 'synth', wave: 'sine', env: [1.5, 1, 0.9, 2], level: 0.13 },
    bell: { type: 'epiano', ratio: 3.5, index: 0.8, decay: 1, sustain: 0.15, release: 1.2, level: 0.42, reverb: 0.8, echo: 0.4 },
  },
  chords: {
    Dmaj9: ['D2', 'F#3', 'A3', 'C#4', 'E4'],
    Bm9: ['B1', 'D3', 'F#3', 'A3', 'C#4'],
    Gmaj7: ['G1', 'F#3', 'A3', 'B3', 'D4'],
    Asus2: ['A1', 'E3', 'A3', 'B3', 'E4'],
  },
  sections: [
    { name: 'low tide', bars: 8, prog: PROG, parts: { pad: PAD, shimmer: SHIMMER } },
    { name: 'pools', bars: 8, prog: PROG, parts: { pad: PAD, shimmer: SHIMMER, sub: SUB, bell: { notes: BELLS } } },
    { name: 'drift', bars: 8, prog: PROG, parts: { pad: PAD, sub: SUB, bell: { notes: BELLS.slice(4).concat(BELLS.slice(0, 4)) } } },
  ],
};
