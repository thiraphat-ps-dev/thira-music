// Glass Ceiling — shoegaze in B minor: a wall of detuned, heavily reverbed guitars, a pulsing bass, a floating melody, a steady beat.

const WALL = { comp: [[0, 16, 0.9]] };
const SHIMMER = { arp: '0.1.2.1.0.1.2.1.', len: 3, octave: 1 };
const BASS = { line: [[0, 0, 16, 1]] };
const DRUMS = { kick: 'X.......X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const FILL = { snare: '....X...X.X.XXXX' };

const MELODY = [
  [[0, 'F#5', 8], [8, 'E5', 4], [12, 'D5', 4]],
  [[0, 'B4', 6], [6, 'D5', 2], [8, 'F#5', 8]],
  [[0, 'G5', 8], [8, 'F#5', 4], [12, 'E5', 4]],
  [[0, 'D5', 8], [8, 'C#5', 8]],
];
const PROG = ['Bm', 'G', 'D', 'A'];

export default {
  id: 'glass-ceiling',
  title: 'Glass Ceiling',
  mood: ['shoegaze', 'hazy'],
  use: 'dream sequence, rooftop at dawn, emotional beat',
  key: 'B minor',
  bpm: 118,
  humanize: 0.004,
  master: { tone: 6500, drive: 1.5, duck: 0.2, reverb: 1, reverbTime: 4.5, echoSteps: 3, echoFeedback: 0.45, drumTone: 7500 },
  kit: {
    kick: { from: 100, to: 48, sweep: 0.06, decay: 0.28, level: 0.8 },
    snare: { freq: 1600, q: 0.6, level: 0.5, decay: 0.3, body: 190, bodyLevel: 0.25, late: 0.01 },
    hat: { freq: 6000, level: 0.07, decay: 0.04 },
  },
  instruments: {
    wall: { volume: 0.085, type: 'synth', oscs: [{ wave: 'sawtooth', detune: -16 }, { wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'sawtooth', detune: 16 }], cutoff: 1800, env: [0.2, 1, 0.85, 1.2], level: 0.18, dist: 5, cab: 2600, vibrato: { rate: 4, depth: 0.004, delay: 0.5 }, reverb: 0.8, duck: true },
    shimmer: { type: 'epiano', ratio: 3.01, index: 0.5, decay: 1.2, sustain: 0.2, release: 1.2, level: 0.056, reverb: 0.9, echo: 0.5, pan: 0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 400, env: [0.02, 0.5, 0.8, 0.3], level: 0.08, tremolo: 0.3, tremoloRate: 8 },
    melody: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.2, detune: 7 }], cutoff: 2400, env: [0.15, 0.5, 0.85, 0.8], level: 0.17, vibrato: { rate: 5, depth: 0.006, delay: 0.5 }, reverb: 0.9, echo: 0.4 },
  },
  chords: {
    Bm: ['B1', 'B3', 'D4', 'F#4'],
    G: ['G1', 'G3', 'B3', 'D4'],
    D: ['D2', 'D3', 'F#3', 'A3'],
    A: ['A1', 'A3', 'C#4', 'E4'],
  },
  sections: [
    { name: 'haze', bars: 4, prog: PROG, parts: { wall: WALL, shimmer: SHIMMER } },
    { name: 'wall of sound', bars: 8, prog: PROG, parts: { wall: WALL, shimmer: SHIMMER, bass: BASS, melody: { notes: MELODY } }, drums: DRUMS, fill: FILL },
    { name: 'dissolve', bars: 8, prog: PROG, parts: { wall: WALL, shimmer: SHIMMER, melody: { notes: MELODY, octave: 1 } }, drums: { hat: DRUMS.hat } },
  ],
};
