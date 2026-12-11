// Orbit Hall — space exploration in D Lydian: shimmering arpeggios, a huge slow pad, a soaring lead, distant pulses.

const SHIMMER = { arp: '0123432101234321', len: 1.5, octave: 1 };
const PAD = { comp: [[0, 16, 0.75]] };
const BASS = { line: [[0, 0, 16, 1]] };
const PULSE = { kick: 'x...............', hat: '........o.......' };

const LEAD = [
  [[0, 'A5', 8], [8, 'G#5', 4], [12, 'E5', 4]],
  [[0, 'F#5', 12], [12, 'A5', 4]],
  [[0, 'B5', 8], [8, 'C#6', 4], [12, 'E6', 4]],
  [[0, 'D6', 16]],
];
const PROG = ['D', 'E', 'Bm', 'D'];

export default {
  id: 'orbit-hall',
  title: 'Orbit Hall',
  mood: ['space', 'wonder'],
  use: 'star map, spaceship hub, space exploration',
  key: 'D Lydian',
  bpm: 84,
  humanize: 0.004,
  master: { tone: 8000, drive: 1.1, duck: 0, reverb: 0.95, reverbTime: 5, echoSteps: 3, echoFeedback: 0.45, drumTone: 5000 },
  kit: {
    kick: { from: 60, to: 35, sweep: 0.15, decay: 0.6, level: 0.6 },
    hat: { freq: 4000, level: 0.04, decay: 0.2, open: 0.6 },
  },
  instruments: {
    shimmer: { type: 'epiano', ratio: 3, index: 0.6, decay: 0.8, sustain: 0.1, release: 1, level: 0.09, reverb: 0.8, echo: 0.4, pan: 0.3 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -14 }, { wave: 'sawtooth', detune: 14 }, { wave: 'triangle', octave: 1, gain: 0.4 }], cutoff: 1400, env: [2.5, 1, 0.85, 3], level: 0.06, reverb: 0.9 },
    bass: { type: 'synth', wave: 'sine', env: [1, 1, 0.9, 2], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }], cutoff: 2600, env: [0.3, 0.5, 0.85, 1], level: 0.19, vibrato: { rate: 4.5, depth: 0.006, delay: 0.6 }, reverb: 0.8, echo: 0.35 },
  },
  chords: {
    D: ['D2', 'D3', 'F#3', 'A3', 'E4'],
    E: ['E2', 'E3', 'G#3', 'B3', 'F#4'],
    Bm: ['B1', 'D3', 'F#3', 'B3', 'C#4'],
  },
  sections: [
    { name: 'launch', bars: 4, prog: PROG, parts: { pad: PAD, bass: BASS, shimmer: SHIMMER } },
    { name: 'drift', bars: 8, prog: PROG, parts: { pad: PAD, bass: BASS, shimmer: SHIMMER, lead: { notes: LEAD } }, drums: PULSE },
    { name: 'deep field', bars: 8, prog: PROG, parts: { pad: PAD, bass: BASS, shimmer: SHIMMER, lead: { notes: LEAD, octave: -1 } }, drums: PULSE },
  ],
};
