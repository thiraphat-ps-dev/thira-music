// Music Box Waltz — a slightly haunted waltz in D minor, 3/4 (12 sixteenth steps per bar).

const OOM = { line: [[0, 0, 4, 1]] };
const PAH = { comp: [[4, 2, 0.5], [8, 2, 0.45]] };
const STRINGS = { comp: [[0, 12, 0.6]] };
const TICK = { hat: 'x...o...o...' };

const A = [
  [[0, 'A5', 4], [4, 'D6', 4], [8, 'F6', 4]],
  [[0, 'E6', 8], [8, 'D6', 4]],
  [[0, 'C#6', 4], [4, 'E6', 4], [8, 'G6', 4]],
  [[0, 'F6', 8], [8, 'E6', 4]],
  [[0, 'D6', 4], [4, 'Bb5', 4], [8, 'G5', 4]],
  [[0, 'A5', 4], [4, 'F5', 4], [8, 'D5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C#6', 4]],
  [[0, 'D6', 12]],
];
const B = [
  [[0, 'D6', 4], [4, 'F6', 4], [8, 'D6', 4]],
  [[0, 'C6', 8], [8, 'A5', 4]],
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'E5', 4]],
  [[0, 'F5', 8], [8, 'A5', 4]],
  [[0, 'Bb5', 4], [4, 'D6', 4], [8, 'F6', 4]],
  [[0, 'E6', 4], [4, 'C6', 4], [8, 'A5', 4]],
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'D5', 4]],
  [[0, 'C#5', 8], [8, 'E5', 4]],
];
const PROG_A = ['Dm', 'Dm', 'A7', 'A7', 'Gm', 'Dm', 'A7', 'Dm'];
const PROG_B = ['Bb', 'F', 'C7', 'F', 'Bb', 'F', 'Gm', 'A7'];

export default {
  id: 'music-box-waltz',
  title: 'Music Box Waltz',
  mood: ['waltz', 'eerie'],
  use: 'haunted house, puzzle room, story intro',
  key: 'D minor',
  bpm: 144,
  stepsPerBar: 12,
  humanize: 0.008,
  master: { tone: 7000, drive: 1, wobble: true, crackle: 0.2, duck: 0, reverb: 0.8, reverbTime: 3, drumTone: 8000 },
  kit: { hat: { freq: 5000, level: 0.35, decay: 0.04 } },
  instruments: {
    box: { type: 'epiano', ratio: 5, index: 0.5, decay: 0.5, sustain: 0.1, release: 0.8, level: 0.37, reverb: 0.6 },
    cello: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.5 }], cutoff: 600, env: [0.05, 0.3, 0.7, 0.2], level: 0.25, vibrato: { rate: 5, depth: 0.004, delay: 0.2 }, reverb: 0.4 },
    chords: { type: 'epiano', level: 0.21, index: 0.8, reverb: 0.4 },
    strings: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 900, env: [0.4, 0.5, 0.8, 0.6], level: 0.1, vibrato: { rate: 5, depth: 0.003, delay: 0.3 }, reverb: 0.6 },
  },
  chords: {
    Dm: ['D2', 'D4', 'F4', 'A4'],
    A7: ['A1', 'C#4', 'E4', 'G4'],
    Gm: ['G1', 'D4', 'G4', 'Bb4'],
    Bb: ['Bb1', 'D4', 'F4', 'Bb4'],
    F: ['F1', 'A3', 'C4', 'F4'],
    C7: ['C2', 'E4', 'G4', 'Bb4'],
  },
  sections: [
    { name: 'wound up', bars: 8, prog: PROG_A, parts: { box: { notes: A } }, drums: TICK },
    { name: 'waltz', bars: 8, prog: PROG_A, parts: { box: { notes: A }, cello: OOM, chords: PAH }, drums: TICK },
    { name: 'ballroom', bars: 8, prog: PROG_B, parts: { box: { notes: B }, cello: OOM, chords: PAH, strings: STRINGS }, drums: TICK },
    { name: 'waltz, again', bars: 8, prog: PROG_A, parts: { box: { notes: A }, cello: OOM, chords: PAH, strings: STRINGS }, drums: TICK },
    { name: 'winding down', bars: 8, prog: PROG_A, parts: { box: { notes: A, octave: -1 } } },
  ],
};
