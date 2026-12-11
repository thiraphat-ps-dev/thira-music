// Hillside Jig — Celtic jig in D, 6/8 (12 eighth-note steps per bar). Tin whistle, fiddle, guitar, bodhran.

const GUITAR = { comp: [[0, 3, 0.85], [6, 3, 0.7]], strum: 0.012 };
const BASS = { line: [[0, 0, 5, 1], [6, 7, 5, 0.75]] };
const BODHRAN = { tom: 'l.ml.ml.ml.h', kick: 'x.....x.....' };

const A = [
  [[0, 'A4', 2], [2, 'D5', 2], [4, 'D5', 2], [6, 'F#5', 2], [8, 'D5', 2], [10, 'F#5', 2]],
  [[0, 'G5', 2], [2, 'B5', 2], [4, 'G5', 2], [6, 'F#5', 2], [8, 'G5', 2], [10, 'E5', 2]],
  [[0, 'F#5', 2], [2, 'A5', 2], [4, 'F#5', 2], [6, 'D5', 2], [8, 'F#5', 2], [10, 'A5', 2]],
  [[0, 'E5', 2], [2, 'C#5', 2], [4, 'A4', 2], [6, 'E5', 4], [10, 'C#5', 2]],
  [[0, 'D5', 2], [2, 'F#5', 2], [4, 'A5', 2], [6, 'D6', 2], [8, 'A5', 2], [10, 'F#5', 2]],
  [[0, 'G5', 2], [2, 'B5', 2], [4, 'D6', 2], [6, 'B5', 2], [8, 'G5', 2], [10, 'E5', 2]],
  [[0, 'C#5', 2], [2, 'E5', 2], [4, 'A5', 2], [6, 'G5', 2], [8, 'E5', 2], [10, 'C#5', 2]],
  [[0, 'D5', 6], [6, 'D5', 2], [8, 'E5', 2], [10, 'F#5', 2]],
];
const B = [
  [[0, 'B5', 2], [2, 'F#5', 2], [4, 'D5', 2], [6, 'B4', 2], [8, 'D5', 2], [10, 'F#5', 2]],
  [[0, 'G5', 2], [2, 'B5', 2], [4, 'D6', 2], [6, 'G5', 4], [10, 'B5', 2]],
  [[0, 'A5', 2], [2, 'F#5', 2], [4, 'D5', 2], [6, 'A5', 2], [8, 'F#5', 2], [10, 'D5', 2]],
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'C#6', 2], [6, 'A5', 4], [10, 'E5', 2]],
  [[0, 'F#5', 2], [2, 'D5', 2], [4, 'B4', 2], [6, 'D5', 2], [8, 'F#5', 2], [10, 'B5', 2]],
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'B4', 2], [6, 'G5', 2], [8, 'B5', 2], [10, 'D6', 2]],
  [[0, 'C#6', 2], [2, 'A5', 2], [4, 'E5', 2], [6, 'C#5', 2], [8, 'E5', 2], [10, 'A5', 2]],
  [[0, 'D6', 6], [6, 'A5', 2], [8, 'F#5', 2], [10, 'D5', 2]],
];

export default {
  id: 'hillside-jig',
  title: 'Hillside Jig',
  mood: ['celtic', 'lively'],
  use: 'adventure, forest, tavern',
  key: 'D major',
  bpm: 96,
  displayBpm: 128,
  stepsPerBar: 12,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.1, duck: 0, reverb: 0.5, reverbTime: 2, drumTone: 6000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.08, decay: 0.3, level: 0.6 },
    tom: { from: 110, to: 75, decay: 0.25, level: 0.45, skin: 0.15 },
  },
  instruments: {
    whistle: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.25 }], env: [0.02, 0.2, 0.85, 0.08], level: 0.17, vibrato: { rate: 6, depth: 0.006, delay: 0.15 }, reverb: 0.4, gate: 0.9 },
    fiddle: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 6, gain: 0.6 }], cutoff: 2600, q: 1.5, env: [0.03, 0.2, 0.85, 0.08], level: 0.2, vibrato: { rate: 6, depth: 0.007, delay: 0.12 }, reverb: 0.4, gate: 0.92, pan: 0.25 },
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.2 }], cutoff: 1500, filterEnv: 2500, filterDecay: 0.06, env: [0.002, 0.3, 0.15, 0.2], level: 0.37, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 600, env: [0.01, 0.3, 0.6, 0.12], level: 0.2 },
  },
  chords: {
    D: ['D2', 'F#3', 'A3', 'D4'],
    G: ['G2', 'G3', 'B3', 'D4'],
    A: ['A1', 'E3', 'A3', 'C#4'],
    Bm: ['B1', 'F#3', 'B3', 'D4'],
  },
  sections: [
    { name: 'A, whistle', bars: 8, prog: ['D', 'G', 'D', 'A', 'D', 'G', 'A', 'D'], parts: { guitar: GUITAR, bass: BASS, whistle: { notes: A } }, drums: BODHRAN },
    { name: 'B, fiddle', bars: 8, prog: ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'A', 'D'], parts: { guitar: GUITAR, bass: BASS, fiddle: { notes: B } }, drums: BODHRAN },
    { name: 'A, together', bars: 8, prog: ['D', 'G', 'D', 'A', 'D', 'G', 'A', 'D'], parts: { guitar: GUITAR, bass: BASS, whistle: { notes: A }, fiddle: { notes: A, octave: -1 } }, drums: BODHRAN },
    { name: 'B, together', bars: 8, prog: ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'A', 'D'], parts: { guitar: GUITAR, bass: BASS, whistle: { notes: B }, fiddle: { notes: B, octave: -1 } }, drums: BODHRAN },
  ],
};
