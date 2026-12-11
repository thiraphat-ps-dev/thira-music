// Likay Stage — an original theatrical tune in the style of Thai likay (folk opera) bands: a bright khim-like hammered
// dulcimer, a reedy pi lead, ching-chap and klong in a lively two-step, with a dramatic cadence, in C pentatonic.

const KHIM = { arp: ['0101232301012323', '2323010123230121'], len: 0.7 };
const BASS = { line: [[0, 0, 3, 1], [4, 7, 3, 0.8], [8, 0, 3, 0.9], [12, 7, 3, 0.8]] };
const KLONG = { tom: 'l...m.l.l...m.mm', hat: 'O.x.O.x.O.x.O.x.', kick: 'X.......X.......' };
const CADENCE = { tom: 'l.l.l.mmmmhhhh..', hat: 'O...O...O...O...' };

const PI = [
  [[0, 'G5', 2], [2, 'A5', 1], [3, 'G5', 1], [4, 'E5', 2], [6, 'D5', 2], [8, 'C5', 2], [10, 'D5', 2], [12, 'E5', 4]],
  [[0, 'G5', 2], [2, 'C6', 2], [4, 'A5', 2], [6, 'G5', 2], [8, 'E5', 4], [12, 'G5', 4]],
  [[0, 'A5', 2], [2, 'G5', 1], [3, 'A5', 1], [4, 'C6', 2], [6, 'D6', 2], [8, 'C6', 2], [10, 'A5', 2], [12, 'G5', 4]],
  [[0, 'E5', 2], [2, 'D5', 2], [4, 'C5', 4], [8, 'C5', 8]],
];
const PROG = ['C', 'Am', 'G', 'C'];

export default {
  id: 'likay-stage',
  title: 'Likay Stage',
  mood: ['likay', 'thai', 'theatrical'],
  use: 'village stage show, comedy scene, royal costume drama',
  key: 'C pentatonic',
  bpm: 126,
  humanize: 0.005,
  master: { tone: 9000, drive: 1.2, duck: 0, reverb: 0.45, reverbTime: 1.8, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.06, decay: 0.25, level: 0.6 },
    tom: { from: 140, to: 90, decay: 0.22, level: 0.45, skin: 0.2 },
    hat: { freq: 6500, level: 0.08, decay: 0.03, open: 0.35 },
  },
  instruments: {
    khim: { type: 'epiano', ratio: 2, index: 1.2, indexDecay: 0.05, decay: 0.5, sustain: 0.05, release: 0.3, level: 0.14, reverb: 0.3, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.008, 0.25, 0.6, 0.08], level: 0.2 },
    pi: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 2400, q: 2.5, env: [0.02, 0.2, 0.85, 0.08], level: 0.235, vibrato: { rate: 6.5, depth: 0.012, delay: 0.12 }, reverb: 0.35, gate: 0.94, pan: 0.15 },
  },
  chords: {
    C: ['C2', 'C4', 'D4', 'E4', 'G4'],
    Am: ['A1', 'C4', 'D4', 'E4', 'A4'],
    G: ['G1', 'D4', 'E4', 'G4', 'A4'],
  },
  sections: [
    { name: 'curtain', bars: 4, prog: PROG, parts: { khim: KHIM, bass: BASS }, drums: KLONG, fill: CADENCE },
    { name: 'entrance', bars: 8, prog: PROG, parts: { khim: KHIM, bass: BASS, pi: { notes: PI } }, drums: KLONG, fill: CADENCE },
    { name: 'drama', bars: 8, prog: PROG, parts: { khim: KHIM, bass: BASS, pi: { notes: PI, octave: 1 } }, drums: KLONG, fill: CADENCE },
  ],
};
