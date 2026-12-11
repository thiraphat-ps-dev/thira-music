// Canopy Drums — jungle adventure in D minor: layered hand drums, a log-drum bass, a bamboo flute call and a choir chant.

const LOG = { line: [[0, 0, 2, 1], [3, 0, 2, 0.8], [6, 7, 2, 0.9], [10, 5, 2, 0.8], [12, 3, 2, 0.9]] };
const CHANT = { comp: [[0, 8, 0.8], [8, 8, 0.7]] };
const HANDS = { tom: ['l.hml.h.l.hml.hh', 'l.hml.h.l.hmlhmh'], kick: 'X.....X...X.....', hat: '..x...x...x...x.' };

const FLUTE = [
  [[0, 'A5', 6], [6, 'G5', 2], [8, 'F5', 2], [10, 'G5', 2], [12, 'A5', 4]],
  [[0, 'D6', 4], [4, 'C6', 4], [8, 'A5', 8]],
  [[0, 'F5', 2], [2, 'G5', 2], [4, 'A5', 4], [8, 'C6', 2], [10, 'A5', 2], [12, 'G5', 4]],
  [[0, 'F5', 4], [4, 'E5', 4], [8, 'D5', 8]],
];
const PROG = ['Dm', 'C', 'Bb', 'Dm'];

export default {
  id: 'canopy-drums',
  title: 'Canopy Drums',
  mood: ['jungle', 'adventure'],
  use: 'jungle level, lost temple, expedition map',
  key: 'D minor',
  bpm: 110,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.3, duck: 0.3, reverb: 0.55, reverbTime: 2.2, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 42, sweep: 0.08, decay: 0.35, level: 0.6 },
    tom: { from: 150, to: 90, decay: 0.25, level: 0.36, skin: 0.2 },
    hat: { freq: 6000, level: 0.06, decay: 0.03 },
  },
  instruments: {
    log: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: 1, gain: 0.3 }], cutoff: 900, filterEnv: 1000, filterDecay: 0.04, env: [0.002, 0.25, 0.1, 0.15], level: 0.38 },
    chant: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25, detune: 8 }, { wave: 'triangle', detune: -8 }], cutoff: 1200, env: [0.1, 0.4, 0.8, 0.3], level: 0.08, vibrato: { rate: 5, depth: 0.006, delay: 0.3 }, reverb: 0.6 },
    flute: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.25 }], env: [0.06, 0.3, 0.85, 0.2], level: 0.165, vibrato: { rate: 5.5, depth: 0.01, delay: 0.25 }, reverb: 0.6, echo: 0.3, gate: 0.95 },
  },
  chords: {
    Dm: ['D2', 'D3', 'F3', 'A3'],
    C: ['C2', 'C3', 'E3', 'G3'],
    Bb: ['Bb1', 'D3', 'F3', 'Bb3'],
  },
  sections: [
    { name: 'trail', bars: 4, prog: PROG, parts: { log: LOG }, drums: HANDS },
    { name: 'call', bars: 8, prog: PROG, parts: { log: LOG, flute: { notes: FLUTE } }, drums: HANDS },
    { name: 'chant', bars: 8, prog: PROG, parts: { log: LOG, chant: CHANT, flute: { notes: FLUTE } }, drums: HANDS },
  ],
};
