// Lute and Lantern — medieval tavern in D Dorian, 6/8 (12 steps): plucked lute, recorder melody, a drone, frame drum.

const LUTE = { arp: '0.1.2.0.1.2.', len: 1.4 };
const DRONE = { comp: [[0, 12, 0.7]] };
const FRAME = { tom: 'l..m.ml..m.m', hat: '...x.....x..' };

const RECORDER = [
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'F5', 2], [6, 'G5', 4], [10, 'F5', 2]],
  [[0, 'E5', 2], [2, 'D5', 2], [4, 'C5', 2], [6, 'D5', 6]],
  [[0, 'A5', 2], [2, 'G5', 2], [4, 'F5', 2], [6, 'E5', 2], [8, 'F5', 2], [10, 'G5', 2]],
  [[0, 'A5', 4], [4, 'B5', 2], [6, 'A5', 6]],
  [[0, 'C6', 2], [2, 'B5', 2], [4, 'A5', 2], [6, 'G5', 4], [10, 'F5', 2]],
  [[0, 'E5', 2], [2, 'F5', 2], [4, 'G5', 2], [6, 'A5', 6]],
  [[0, 'G5', 2], [2, 'F5', 2], [4, 'E5', 2], [6, 'C5', 4], [10, 'E5', 2]],
  [[0, 'D5', 12]],
];
const PROG = ['Dm', 'C', 'Dm', 'Am', 'F', 'Dm', 'C', 'Dm'];

export default {
  id: 'lute-and-lantern',
  title: 'Lute and Lantern',
  mood: ['medieval', 'cozy'],
  use: 'tavern, castle town, RPG inn',
  key: 'D Dorian',
  bpm: 90,
  displayBpm: 90,
  stepsPerBar: 12,
  humanize: 0.008,
  master: { tone: 7000, drive: 1.1, duck: 0, reverb: 0.55, reverbTime: 2, drumTone: 6000 },
  kit: {
    tom: { from: 120, to: 80, decay: 0.3, level: 0.45, skin: 0.2 },
    hat: { freq: 5000, level: 0.07, decay: 0.08 },
  },
  instruments: {
    lute: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 1500, filterEnv: 2500, filterDecay: 0.05, q: 1.5, env: [0.002, 0.5, 0.1, 0.3], level: 0.32, reverb: 0.4, pan: -0.2 },
    drone: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 700, env: [0.6, 1, 0.85, 1], level: 0.05, reverb: 0.5 },
    recorder: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], env: [0.03, 0.2, 0.85, 0.1], level: 0.23, vibrato: { rate: 5.5, depth: 0.005, delay: 0.25 }, reverb: 0.5, gate: 0.92, pan: 0.15 },
  },
  chords: {
    Dm: ['D2', 'D3', 'F3', 'A3'],
    C: ['C2', 'C3', 'E3', 'G3'],
    Am: ['A1', 'A2', 'C3', 'E3'],
    F: ['F2', 'C3', 'F3', 'A3'],
  },
  sections: [
    { name: 'hearth', bars: 4, prog: ['Dm', 'C', 'Dm', 'Dm'], parts: { lute: LUTE, drone: DRONE } },
    { name: 'song', bars: 8, prog: PROG, parts: { lute: LUTE, drone: DRONE, recorder: { notes: RECORDER } }, drums: FRAME },
    { name: 'song, again', bars: 8, prog: PROG, parts: { lute: LUTE, drone: DRONE, recorder: { notes: RECORDER, octave: 1 } }, drums: FRAME },
  ],
};
