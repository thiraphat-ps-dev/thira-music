// The Cellar Door — horror drone. Clustered low chords, an out-of-tune bell, a heartbeat, a rising hiss.

const DRONE = { comp: [[0, 16, 0.8]] };
const SUB = { line: [[0, 0, 16, 1]] };
const BELL = [
  [[0, 'F#5', 16]],
  [[8, 'C6', 8]],
  [[0, 'G5', 4], [4, 'Db6', 12]],
  [[12, 'B4', 4]],
];
const HEART = { kick: 'X..x............' };

export default {
  id: 'cellar-door',
  title: 'The Cellar Door',
  mood: ['horror', 'dread'],
  use: 'haunted level, dark corridor, jump-scare setup',
  key: 'none (clusters on C)',
  bpm: 60,
  humanize: 0.02,
  master: { tone: 4500, drive: 1.2, wobble: true, crackle: 0.15, duck: 0, reverb: 1, reverbTime: 6, echoSteps: 5, echoFeedback: 0.5, drumTone: 3000 },
  kit: {
    kick: { from: 70, to: 35, sweep: 0.1, decay: 0.4, level: 0.9 },
    riser: { len: 8, level: 0.08, from: 150, to: 4000 },
  },
  instruments: {
    drone: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -25 }, { wave: 'sawtooth', detune: 22 }, { wave: 'square', octave: -1, gain: 0.4 }], cutoff: 380, q: 3, env: [4, 2, 0.9, 5], level: 0.07, reverb: 0.6 },
    sub: { type: 'synth', wave: 'sine', env: [3, 1, 0.9, 4], level: 0.17 },
    bell: { type: 'epiano', ratio: 1.414, index: 1.6, decay: 2, sustain: 0.2, release: 2.5, level: 0.26, reverb: 0.9, echo: 0.5 },
  },
  chords: {
    X1: ['C1', 'C3', 'Db3', 'G3'],
    X2: ['Ab0', 'G2', 'Ab2', 'D3'],
  },
  sections: [
    { name: 'below', bars: 8, prog: ['X1', 'X1', 'X2', 'X2'], parts: { drone: DRONE, sub: SUB } },
    { name: 'something breathes', bars: 8, prog: ['X1', 'X1', 'X2', 'X2'], parts: { drone: DRONE, sub: SUB, bell: { notes: BELL } }, drums: HEART },
    { name: 'it is closer', bars: 8, prog: ['X1', 'X2', 'X1', 'X2'], parts: { drone: DRONE, sub: SUB, bell: { notes: BELL, octave: -1 } }, drums: { kick: 'X..x....X..x....', riser: ['X...............', ...Array(7).fill('................')] } },
  ],
};
