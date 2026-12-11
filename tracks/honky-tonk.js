// Saloon Keys — honky-tonk piano in C: stride left hand, bluesy right-hand licks, brushed shuffle, upright bass.

const STRIDE = { comp: [[4, 2, 0.8], [12, 2, 0.8]] };
const BASS = { line: [[0, 0, 3, 1], [6, 4, 2, 0.7], [8, 7, 3, 0.9], [14, 9, 2, 0.7]] };
const SHUFFLE = { snare: 'o..x.o.xo..x.o.x', kick: 'x.......x.......' };

const LICKS = [
  [[0, 'E5', 1], [1, 'G5', 1], [2, 'C6', 2], [4, 'Bb5', 2], [6, 'G5', 2], [8, 'Eb5', 1], [9, 'E5', 1], [10, 'C5', 2], [12, 'G4', 4]],
  [[0, 'A5', 2], [2, 'G5', 2], [4, 'F5', 2], [6, 'A5', 2], [8, 'C6', 4], [12, 'A5', 4]],
  [[0, 'G5', 1], [1, 'A5', 1], [2, 'G5', 2], [4, 'E5', 2], [6, 'C5', 2], [8, 'Eb5', 1], [9, 'E5', 1], [10, 'G5', 2], [12, 'C6', 4]],
  [[0, 'D6', 2], [2, 'B5', 2], [4, 'G5', 2], [6, 'F5', 2], [8, 'D5', 4], [12, 'G4', 4]],
];
const PROG = ['C', 'F', 'C', 'G7'];

export default {
  id: 'honky-tonk',
  title: 'Saloon Keys',
  mood: ['honky-tonk', 'rowdy'],
  use: 'saloon, poker table, frontier town',
  key: 'C major',
  bpm: 132,
  swing: 0.22,
  humanize: 0.006,
  master: { tone: 7000, drive: 1.2, crackle: 0.15, duck: 0, reverb: 0.35, reverbTime: 1.4, drumTone: 7000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.06, decay: 0.2, level: 0.6 },
    snare: { freq: 3000, q: 0.5, level: 0.5, decay: 0.12, body: 200, bodyLevel: 0.05, late: 0 },
  },
  instruments: {
    left: { type: 'epiano', ratio: 1, index: 1.4, indexDecay: 0.1, decay: 0.6, sustain: 0.1, release: 0.2, level: 0.2, pan: -0.15 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 600, env: [0.005, 0.25, 0.3, 0.1], level: 0.24 },
    right: { type: 'epiano', ratio: 1.005, index: 1.6, indexDecay: 0.1, decay: 0.8, sustain: 0.15, release: 0.2, level: 0.27, pan: 0.15 },
  },
  chords: {
    C: ['C2', 'E4', 'G4', 'C5'],
    F: ['F2', 'F4', 'A4', 'C5'],
    G7: ['G1', 'F4', 'B4', 'D5'],
  },
  sections: [
    { name: 'swinging doors', bars: 4, prog: PROG, parts: { left: STRIDE, bass: BASS }, drums: SHUFFLE },
    { name: 'licks', bars: 8, prog: PROG, parts: { left: STRIDE, bass: BASS, right: { notes: LICKS } }, drums: SHUFFLE },
    { name: 'licks, higher', bars: 8, prog: PROG, parts: { left: STRIDE, bass: BASS, right: { notes: LICKS, octave: 1 } }, drums: SHUFFLE },
  ],
};
