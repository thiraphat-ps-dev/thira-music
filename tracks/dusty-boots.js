// Dusty Boots — bluegrass in G: banjo rolls, boom-chick guitar and upright bass, a fast fiddle breakdown.

const ROLL = { arp: '0214021402140214', len: 0.9, octave: 1 };
const CHICK = { comp: [[4, 2, 0.8], [12, 2, 0.8]], strum: 0.01 };
const BOOM = { line: [[0, 0, 3, 1], [8, 7, 3, 0.9]] };
const SNARE = { snare: '....x.......x...', kick: 'o.......o.......' };

const FIDDLE = [
  [[0, 'D5', 1], [1, 'E5', 1], [2, 'G5', 2], [4, 'G5', 1], [5, 'A5', 1], [6, 'B5', 2], [8, 'A5', 1], [9, 'G5', 1], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 1], [1, 'G5', 1], [2, 'C6', 2], [4, 'B5', 1], [5, 'A5', 1], [6, 'G5', 2], [8, 'E5', 2], [10, 'C5', 2], [12, 'E5', 4]],
  [[0, 'D5', 1], [1, 'E5', 1], [2, 'G5', 2], [4, 'B5', 2], [6, 'D6', 2], [8, 'B5', 1], [9, 'A5', 1], [10, 'G5', 2], [12, 'B5', 4]],
  [[0, 'A5', 1], [1, 'B5', 1], [2, 'A5', 1], [3, 'F#5', 1], [4, 'D5', 2], [6, 'E5', 2], [8, 'F#5', 2], [10, 'A5', 2], [12, 'G5', 4]],
];
const PROG = ['G', 'C', 'G', 'D'];

export default {
  id: 'dusty-boots',
  title: 'Dusty Boots',
  mood: ['bluegrass', 'hoedown'],
  use: 'farm, county fair, train ride',
  key: 'G major',
  bpm: 132,
  humanize: 0.005,
  master: { tone: 8500, drive: 1.1, duck: 0, reverb: 0.35, reverbTime: 1.5, drumTone: 7000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.06, decay: 0.2, level: 1 },
    snare: { freq: 3000, q: 1, level: 0.6, decay: 0.06, body: 250, bodyLevel: 0.05, late: 0 },
  },
  instruments: {
    banjo: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.4 }], cutoff: 3000, filterEnv: 3000, filterDecay: 0.02, q: 2, env: [0.001, 0.12, 0.05, 0.08], level: 0.25, pan: 0.25 },
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 1800, filterEnv: 2500, filterDecay: 0.04, env: [0.002, 0.2, 0.1, 0.1], level: 0.3, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.6 }], cutoff: 500, env: [0.006, 0.25, 0.3, 0.1], level: 0.34 },
    fiddle: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 6, gain: 0.6 }], cutoff: 2800, q: 1.5, env: [0.02, 0.2, 0.85, 0.06], level: 0.27, vibrato: { rate: 6, depth: 0.006, delay: 0.15 }, reverb: 0.3, gate: 0.9 },
  },
  chords: {
    G: ['G1', 'G3', 'B3', 'D4'],
    C: ['C2', 'G3', 'C4', 'E4'],
    D: ['D2', 'F#3', 'A3', 'D4'],
  },
  sections: [
    { name: 'banjo kicks off', bars: 4, prog: PROG, parts: { banjo: ROLL, bass: BOOM, guitar: CHICK } },
    { name: 'fiddle', bars: 8, prog: PROG, parts: { banjo: { arp: '0...0...0...0...', len: 1, octave: 1 }, bass: BOOM, guitar: CHICK, fiddle: { notes: FIDDLE } }, drums: SNARE },
    { name: 'banjo break', bars: 8, prog: PROG, parts: { banjo: ROLL, bass: BOOM, guitar: CHICK }, drums: SNARE },
    { name: 'everyone', bars: 8, prog: PROG, parts: { banjo: ROLL, bass: BOOM, guitar: CHICK, fiddle: { notes: FIDDLE, octave: 1 } }, drums: SNARE },
  ],
};
