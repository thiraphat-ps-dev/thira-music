// Gear Logic — puzzle music in C: a clockwork marimba ostinato, pizzicato bass, a curious clarinet, wood-block ticks.

const MARIMBA = { arp: ['0213021302130213', '0312031203120312'], len: 0.8 };
const BASS = { line: [[0, 0, 2, 1], [4, 7, 2, 0.8], [8, 0, 2, 0.9], [12, 4, 2, 0.8]] };
const CLOCK = { tom: 'h...m...h...m...', hat: '..x...x...x...x.' };

const CLARINET = [
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'C6', 4], [8, 'B5', 2], [10, 'G5', 2], [12, 'A5', 4]],
  [[0, 'F5', 4], [4, 'A5', 2], [6, 'G5', 2], [8, 'E5', 8]],
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'A5', 4], [8, 'G#5', 2], [10, 'B5', 2], [12, 'D6', 4]],
  [[0, 'C6', 4], [4, 'B5', 4], [8, 'G5', 8]],
];
const PROG = ['C', 'F', 'Dm', 'G'];

export default {
  id: 'gear-logic',
  title: 'Gear Logic',
  mood: ['puzzle', 'curious'],
  use: 'puzzle level, workshop, inventory screen',
  key: 'C major',
  bpm: 108,
  humanize: 0.004,
  master: { tone: 8500, drive: 1, duck: 0, reverb: 0.45, reverbTime: 1.8, drumTone: 9000 },
  kit: {
    tom: { from: 900, to: 850, decay: 0.05, level: 0.7, skin: 0.05 },
    hat: { freq: 7000, level: 0.1, decay: 0.02 },
  },
  instruments: {
    marimba: { type: 'epiano', ratio: 4, index: 0.5, indexDecay: 0.05, decay: 0.35, sustain: 0.02, release: 0.2, level: 0.175, reverb: 0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 700, env: [0.003, 0.18, 0.05, 0.1], level: 0.45 },
    clarinet: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'triangle', gain: 0.5 }], cutoff: 1600, env: [0.04, 0.2, 0.85, 0.12], level: 0.2, vibrato: { rate: 5, depth: 0.004, delay: 0.4 }, reverb: 0.4, gate: 0.9, pan: 0.2 },
  },
  chords: {
    C: ['C2', 'C4', 'E4', 'G4', 'C5'],
    F: ['F2', 'F4', 'A4', 'C5', 'F5'],
    Dm: ['D2', 'D4', 'F4', 'A4', 'D5'],
    G: ['G1', 'G4', 'B4', 'D5', 'F5'],
  },
  sections: [
    { name: 'wind up', bars: 4, prog: PROG, parts: { marimba: MARIMBA, bass: BASS }, drums: CLOCK },
    { name: 'think', bars: 8, prog: PROG, parts: { marimba: MARIMBA, bass: BASS, clarinet: { notes: CLARINET } }, drums: CLOCK },
    { name: 'click', bars: 8, prog: PROG, parts: { marimba: { arp: '0123401234012340', len: 0.8 }, bass: BASS, clarinet: { notes: CLARINET, octave: -1 } }, drums: CLOCK },
  ],
};
