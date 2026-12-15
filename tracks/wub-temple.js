// Wub Temple — dubstep in D minor: half-time beat, a growling wobble bass, a sparse bell lead and a snare-roll build.

const BELL = [
  [[0, 'A5', 4], [4, 'F5', 4], [8, 'D5', 8]],
  [[0, 'Bb5', 4], [4, 'F5', 4], [8, 'D5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'D6', 8]],
  [[0, 'E5', 4], [4, 'A5', 4], [8, 'C#6', 8]],
];
const WOB = { line: [[0, 0, 2, 1], [2, 0, 2, 0.9], [4, 0, 2, 1], [6, 0, 2, 0.9], [8, 0, 2, 1], [10, 0, 2, 0.9], [12, 0, 4, 1]] };
const SUB = { line: [[0, 0, 16, 1]] };
const PAD = { comp: [[0, 16, 0.7]] };
const HALF = { kick: 'X.....x.........', snare: '........X.......', hat: 'x.x.x.x.x.x.x.x.' };
const BUILD = { snare: ['x.......x.......', 'x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxXXXXXXXX'], riser: ['X...............', '................', '................', '................'] };
const PROG = ['Dm', 'Bb', 'Gm', 'A'];

export default {
  id: 'wub-temple',
  title: 'Wub Temple',
  mood: ['dubstep', 'heavy'],
  use: 'boss arena, dark ruins, drop moment',
  key: 'D minor',
  bpm: 140,
  humanize: 0,
  master: { tone: 12000, drive: 1.6, duck: 0.25, reverb: 0.4, reverbTime: 2, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 140, to: 42, sweep: 0.05, decay: 0.3, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.55, decay: 0.2, body: 200, bodyLevel: 0.3, late: 0 },
    hat: { freq: 9000, level: 0.07, decay: 0.03 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    wob: { volume: 0.2, type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'square', detune: 8 }], cutoff: 200, filterEnv: 2600, filterDecay: 0.09, q: 6, env: [0.003, 0.1, 0.8, 0.03], level: 0.25, dist: 3, cab: 4000, duck: true },
    sub: { volume: 0.4, type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.25 }], env: [0.004, 1.2, 0.35, 0.15], level: 0.34, dist: 1.8, cab: 2000 },
    bell: { type: 'epiano', ratio: 7, index: 0.8, decay: 1.4, sustain: 0.1, release: 0.8, level: 0.22, reverb: 0.6, echo: 0.4 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1200, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
  },
  chords: {
    Dm: ['D2', 'A3', 'D4', 'F4'],
    Bb: ['Bb1', 'F4', 'Bb4', 'D5'],
    Gm: ['G1', 'D4', 'G4', 'Bb4'],
    A: ['A1', 'E4', 'A4', 'C#5'],
  },
  sections: [
    { name: 'temple', bars: 8, prog: PROG, parts: { pad: PAD, bell: { notes: BELL } } },
    { name: 'build', bars: 4, prog: PROG, parts: { pad: PAD, bell: { notes: BELL } }, drums: BUILD },
    { name: 'drop', bars: 8, prog: PROG, parts: { wob: WOB, sub: SUB, bell: { notes: BELL, octave: 1 } }, drums: HALF },
    { name: 'breath', bars: 4, prog: PROG, parts: { pad: PAD, bell: { notes: BELL } } },
    { name: 'build, again', bars: 4, prog: PROG, parts: { pad: PAD, bell: { notes: BELL } }, drums: BUILD },
    { name: 'drop, again', bars: 8, prog: PROG, parts: { wob: WOB, sub: SUB, pad: PAD, bell: { notes: BELL, octave: 1 } }, drums: HALF },
  ],
};
