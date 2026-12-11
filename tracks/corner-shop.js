// Corner Shop — a cheerful shop theme in F: bouncy bass, glockenspiel melody, ukulele strums, a light shaker. Loops seamlessly.

const UKE = { comp: [[0, 2, 0.9], [3, 1, 0.6], [4, 2, 0.8], [8, 2, 0.9], [11, 1, 0.6], [12, 2, 0.8]], strum: 0.012 };
const BASS = { line: [[0, 0, 2, 1], [4, 7, 2, 0.8], [8, 12, 2, 0.9], [12, 7, 2, 0.8]] };
const SHAKE = { hat: 'x.xox.xox.xox.xo', kick: 'x.......x.......' };

const GLOCK = [
  [[0, 'C6', 2], [2, 'A5', 2], [4, 'F5', 2], [6, 'A5', 2], [8, 'C6', 4], [12, 'D6', 4]],
  [[0, 'C6', 2], [2, 'Bb5', 2], [4, 'G5', 2], [6, 'Bb5', 2], [8, 'A5', 8]],
  [[0, 'G5', 2], [2, 'A5', 2], [4, 'Bb5', 2], [6, 'D6', 2], [8, 'C6', 4], [12, 'A5', 4]],
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'C5', 2], [6, 'E5', 2], [8, 'F5', 8]],
];
const PROG = ['F', 'Bb', 'Gm', 'C'];

export default {
  id: 'corner-shop',
  title: 'Corner Shop',
  mood: ['shop', 'cheerful'],
  use: 'item shop, upgrade menu, merchant',
  key: 'F major',
  bpm: 116,
  swing: 0.1,
  humanize: 0.004,
  master: { tone: 9000, drive: 1, duck: 0, reverb: 0.35, reverbTime: 1.5, drumTone: 8000 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.05, decay: 0.2, level: 0.6 },
    hat: { freq: 6000, level: 0.16, decay: 0.04 },
  },
  instruments: {
    uke: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'square', gain: 0.2 }], cutoff: 2400, filterEnv: 2500, filterDecay: 0.03, env: [0.002, 0.18, 0.1, 0.08], level: 0.3, pan: -0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 700, env: [0.004, 0.2, 0.3, 0.08], level: 0.32 },
    glock: { type: 'epiano', ratio: 5, index: 0.6, decay: 0.6, sustain: 0.08, release: 0.5, level: 0.31, reverb: 0.4, pan: 0.2 },
  },
  chords: {
    F: ['F2', 'F3', 'A3', 'C4'],
    Bb: ['Bb1', 'F3', 'Bb3', 'D4'],
    Gm: ['G1', 'G3', 'Bb3', 'D4'],
    C: ['C2', 'E3', 'G3', 'C4'],
  },
  sections: [
    { name: 'welcome', bars: 8, prog: PROG, parts: { uke: UKE, bass: BASS, glock: { notes: GLOCK } }, drums: SHAKE },
    { name: 'browsing', bars: 8, prog: PROG, parts: { uke: UKE, bass: BASS, glock: { notes: GLOCK, octave: -1 } }, drums: SHAKE },
  ],
};
