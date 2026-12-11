// Hollow Stairs — dungeon theme in E minor, 6/8 (12 sixteenth steps per bar).

const DRONE = { comp: [[0, 11, 0.8]] };
const HARP = { arp: ['0.1.2.3.2.1.', '0.2.1.3.1.2.'], len: 2, octave: 1 };
const BASS = { line: [[0, 0, 11, 1]] };
const DRUMS = { kick: 'X.....o.....', hat: '..o.o...o.o.' };

const PROG_A = ['Em', 'C', 'Am', 'B'];
const PROG_B = ['Em', 'D', 'C', 'B'];

const THEME = [
  [[0, 'B4', 6], [6, 'E5', 4], [10, 'F#5', 2]],
  [[0, 'G5', 8], [8, 'E5', 4]],
  [[0, 'C5', 6], [6, 'E5', 4], [10, 'D5', 2]],
  [[0, 'D#5', 8], [8, 'B4', 4]],
  [[0, 'E5', 4], [4, 'G5', 2], [6, 'B5', 6]],
  [[0, 'C6', 6], [6, 'B5', 2], [8, 'G5', 4]],
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'E5', 4], [10, 'C5', 2]],
  [[0, 'B4', 6], [6, 'D#5', 6]],
];
const DESCENT = [
  [[0, 'G5', 2], [2, 'F#5', 2], [4, 'E5', 2], [6, 'B5', 6]],
  [[0, 'A5', 2], [2, 'G5', 2], [4, 'F#5', 2], [6, 'D5', 6]],
  [[0, 'G5', 2], [2, 'F#5', 2], [4, 'E5', 2], [6, 'C5', 4], [10, 'E5', 2]],
  [[0, 'F#5', 6], [6, 'D#5', 6]],
];

export default {
  id: 'hollow-stairs',
  title: 'Hollow Stairs',
  mood: ['dungeon', 'dark'],
  use: 'dungeon, cave, mystery',
  key: 'E minor',
  bpm: 84,
  stepsPerBar: 12,
  humanize: 0.005,
  master: { tone: 3800, drive: 1.2, duck: 0, reverb: 0.9, reverbTime: 4, echoFeedback: 0.35, drumTone: 4000 },
  kit: {
    kick: { from: 90, to: 38, sweep: 0.12, decay: 0.55, level: 0.7 },
    hat: { freq: 2400, level: 0.07, decay: 0.05 },
  },
  instruments: {
    drone: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'sawtooth', detune: 9 }], cutoff: 450,
      env: [1.5, 1, 0.9, 2.5], level: 0.07, reverb: 0.5,
    },
    harp: {
      type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 900, filterEnv: 2000, filterDecay: 0.1,
      env: [0.004, 0.5, 0.12, 0.6], level: 0.2, reverb: 0.6, echo: 0.3,
    },
    flute: {
      type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.35 }],
      env: [0.08, 0.4, 0.85, 0.35], level: 0.16, vibrato: { rate: 4.8, depth: 0.006, delay: 0.4 }, reverb: 0.7, echo: 0.2, gate: 0.95,
    },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 300, env: [0.03, 0.5, 0.85, 0.5], level: 0.15 },
  },
  chords: {
    Em: ['E2', 'E3', 'G3', 'B3'],
    C: ['C2', 'E3', 'G3', 'C4'],
    Am: ['A1', 'E3', 'A3', 'C4'],
    B: ['B1', 'D#3', 'F#3', 'B3'],
    D: ['D2', 'D3', 'F#3', 'A3'],
  },
  sections: [
    { name: 'entrance', bars: 4, prog: PROG_A, parts: { drone: DRONE, harp: HARP } },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { drone: DRONE, harp: HARP, bass: BASS, flute: { notes: THEME } } },
    { name: 'descent', bars: 8, prog: PROG_B, parts: { drone: DRONE, harp: HARP, bass: BASS, flute: { notes: DESCENT } }, drums: DRUMS },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { drone: DRONE, harp: HARP, bass: BASS, flute: { notes: THEME } }, drums: DRUMS },
    { name: 'echo', bars: 4, prog: PROG_A, parts: { drone: DRONE, bass: BASS, harp: { arp: '0.....2.....', len: 4, octave: 1 } } },
  ],
};
