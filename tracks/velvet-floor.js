// Velvet Floor — disco in G minor: octave-jumping bass, open hi-hats on the off-beat, string stabs, funky guitar, a soaring string line.

const BASS = { line: '0c0c0c0c5h5h7j7j', len: 0.9 };
const GUITAR = { arp: '.0.1.0.1.0.1.0.1', len: 0.4 };
const STABS = { comp: [[6, 1, 0.9], [14, 2, 0.8]] };
const DRUMS = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: 'x.O.x.O.x.O.x.O.' };

const STRINGS = [
  [[0, 'D6', 4], [4, 'Bb5', 4], [8, 'G5', 4], [12, 'A5', 4]],
  [[0, 'Bb5', 4], [4, 'C6', 4], [8, 'D6', 8]],
  [[0, 'F6', 4], [4, 'Eb6', 4], [8, 'D6', 4], [12, 'C6', 4]],
  [[0, 'D6', 12], [12, 'A5', 4]],
];
const PROG = ['Gm7', 'Gm7', 'Cm7', 'D7'];

export default {
  id: 'velvet-floor',
  title: 'Velvet Floor',
  mood: ['disco', 'glam'],
  use: 'night club, fashion show, dance battle',
  key: 'G minor',
  bpm: 120,
  humanize: 0.002,
  master: { tone: 10000, drive: 1.3, duck: 0.3, reverb: 0.45, reverbTime: 1.8, drumTone: 11000 },
  kit: {
    kick: { from: 120, to: 48, sweep: 0.05, decay: 0.22, level: 0.9 },
    clap: { freq: 1400, level: 0.45, decay: 0.16 },
    hat: { freq: 8000, level: 0.08, decay: 0.03, open: 0.18 },
  },
  instruments: {
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 700, filterEnv: 1200, filterDecay: 0.05, env: [0.003, 0.1, 0.6, 0.04], level: 0.12 },
    guitar: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2600, filterEnv: 1500, filterDecay: 0.02, q: 2, env: [0.002, 0.05, 0.1, 0.03], level: 0.32, pan: -0.3 },
    stabs: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 3000, env: [0.005, 0.15, 0.3, 0.1], level: 0.24, reverb: 0.4, pan: 0.3 },
    strings: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }], cutoff: 3200, env: [0.08, 0.3, 0.85, 0.3], level: 0.19, vibrato: { rate: 5.5, depth: 0.005, delay: 0.3 }, reverb: 0.5, duck: true },
  },
  chords: {
    Gm7: ['G1', 'F4', 'Bb4', 'D5'],
    Cm7: ['C2', 'Eb4', 'G4', 'Bb4'],
    D7: ['D2', 'F#4', 'A4', 'C5'],
  },
  sections: [
    { name: 'doors', bars: 4, prog: PROG, parts: { bass: BASS, guitar: GUITAR }, drums: DRUMS },
    { name: 'floor', bars: 8, prog: PROG, parts: { bass: BASS, guitar: GUITAR, stabs: STABS }, drums: DRUMS },
    { name: 'strings', bars: 8, prog: PROG, parts: { bass: BASS, guitar: GUITAR, stabs: STABS, strings: { notes: STRINGS } }, drums: DRUMS },
  ],
};
