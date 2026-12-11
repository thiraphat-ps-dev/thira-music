// Concrete Kings — trap in F minor. 32 steps per bar are 32nd notes, so hi-hat rolls fit; bpm 280 plays as 140 half-time.

const BELL = [
  [[0, 'C5', 4], [4, 'Ab5', 4], [8, 'G5', 4], [12, 'F5', 4], [16, 'C5', 4], [20, 'Ab5', 4], [24, 'G5', 4], [28, 'Eb5', 4]],
  [[0, 'Db5', 4], [4, 'Ab5', 4], [8, 'G5', 4], [12, 'F5', 4], [16, 'Db5', 4], [20, 'Ab5', 4], [24, 'F5', 8]],
  [[0, 'Db5', 4], [4, 'Bb5', 4], [8, 'Ab5', 4], [12, 'F5', 4], [16, 'Db5', 4], [20, 'Bb5', 4], [24, 'Ab5', 4], [28, 'F5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'C6', 4], [12, 'Bb5', 4], [16, 'G5', 8], [24, 'E5', 8]],
];
const PAD = { comp: [[0, 32, 0.7]] };
const B808 = { line: [[0, 0, 14, 1], [14, 0, 2, 0.6], [16, 0, 10, 0.9], [28, 12, 4, 0.7]] };
const DRUMS = {
  kick: ['X.....X.........X.......X.......', 'X.....X...X.............X...X...'],
  clap: '................X...............',
  hat: ['x...x...x...x...x...x.x.xxxxx...', 'x...x...x.x.x...x...x...xxxxxxxx', 'x...x...x...x...x.x.x.x.x...x...', 'x...x...xxx.x...x...x...x.x.xxxx'],
};

export default {
  id: 'concrete-kings',
  title: 'Concrete Kings',
  mood: ['trap', 'dark'],
  use: 'city, street, menu, character select',
  key: 'F minor',
  bpm: 280,
  displayBpm: 140,
  stepsPerBar: 32,
  humanize: 0,
  master: { tone: 10000, drive: 1.6, duck: 0.6, reverb: 0.35, reverbTime: 2, drumTone: 12000 },
  kit: {
    kick: { from: 160, to: 50, sweep: 0.03, decay: 0.15, level: 0.9 },
    clap: { freq: 1500, level: 0.55, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.025 },
  },
  instruments: {
    bell: { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.4, sustain: 0.12, release: 0.4, level: 0.25, reverb: 0.4, echo: 0.2, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 700, env: [0.8, 1, 0.8, 1.2], level: 0.06, reverb: 0.6, duck: true },
    sub: { volume: 0.55, type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.25 }], env: [0.004, 1.2, 0.35, 0.15], level: 0.34, dist: 1.8, cab: 2000 },
  },
  chords: {
    Fm: ['F1', 'F3', 'Ab3', 'C4'],
    Db: ['Db2', 'F3', 'Ab3', 'Db4'],
    Bbm: ['Bb1', 'F3', 'Bb3', 'Db4'],
    C: ['C2', 'E3', 'G3', 'C4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: ['Fm', 'Db', 'Bbm', 'C'], parts: { bell: { notes: BELL }, pad: PAD } },
    { name: 'verse', bars: 8, prog: ['Fm', 'Db', 'Bbm', 'C'], parts: { bell: { notes: BELL }, pad: PAD, sub: B808 }, drums: DRUMS },
    { name: 'break', bars: 4, prog: ['Fm', 'Db', 'Bbm', 'C'], parts: { bell: { notes: BELL, octave: -1 }, sub: B808 }, drums: { hat: 'x.......x.......x.......x.......' } },
    { name: 'verse, again', bars: 8, prog: ['Fm', 'Db', 'Bbm', 'C'], parts: { bell: { notes: BELL }, pad: PAD, sub: B808 }, drums: DRUMS },
  ],
};
