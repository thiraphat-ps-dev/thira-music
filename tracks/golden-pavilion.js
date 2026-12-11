// Golden Pavilion — an original piece in the style of Thai classical piphat: running ranat (xylophone) lines in octaves,
// a gong-circle answer, ching on the off-beat and chap on the beat, a taphon-like drum, on a five-note scale in G.

const GONGS = { arp: '0...2...1...3...', len: 3 };
const CHING = { hat: '..O...x...O...x.', tom: 'l...m...l.l.m...', kick: 'x.......x.......' };

const RANAT = [
  [[0, 'D5', 1], [1, 'E5', 1], [2, 'G5', 1], [3, 'A5', 1], [4, 'B5', 2], [6, 'A5', 2], [8, 'G5', 1], [9, 'A5', 1], [10, 'G5', 1], [11, 'E5', 1], [12, 'D5', 4]],
  [[0, 'E5', 1], [1, 'G5', 1], [2, 'A5', 1], [3, 'G5', 1], [4, 'E5', 2], [6, 'D5', 2], [8, 'B4', 1], [9, 'D5', 1], [10, 'E5', 1], [11, 'D5', 1], [12, 'B4', 2], [14, 'A4', 2]],
  [[0, 'G4', 1], [1, 'A4', 1], [2, 'B4', 1], [3, 'D5', 1], [4, 'E5', 1], [5, 'G5', 1], [6, 'A5', 2], [8, 'B5', 1], [9, 'A5', 1], [10, 'G5', 1], [11, 'E5', 1], [12, 'G5', 4]],
  [[0, 'A5', 1], [1, 'G5', 1], [2, 'E5', 1], [3, 'D5', 1], [4, 'B4', 1], [5, 'D5', 1], [6, 'E5', 2], [8, 'D5', 1], [9, 'B4', 1], [10, 'A4', 1], [11, 'B4', 1], [12, 'G4', 4]],
];
const PROG = ['G', 'Em', 'G', 'D'];

export default {
  id: 'golden-pavilion',
  title: 'Golden Pavilion',
  mood: ['thai classical', 'thai', 'graceful'],
  use: 'palace, temple courtyard, Thai heritage scene',
  key: 'G pentatonic',
  bpm: 100,
  humanize: 0.006,
  master: { tone: 9000, drive: 1.1, duck: 0, reverb: 0.55, reverbTime: 2.2, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 55, sweep: 0.06, decay: 0.25, level: 0.5 },
    hat: { freq: 6500, level: 0.09, decay: 0.03, open: 0.5 },
    tom: { from: 130, to: 95, decay: 0.25, level: 0.45, skin: 0.2 },
  },
  instruments: {
    ranat: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: -1, gain: 0.6 }, { wave: 'sine', octave: 2, gain: 0.15 }], cutoff: 3000, filterEnv: 2000, filterDecay: 0.03, env: [0.001, 0.18, 0.05, 0.12], level: 0.44, reverb: 0.35 },
    gongs: { type: 'epiano', ratio: 2.76, index: 0.8, decay: 1.5, sustain: 0.15, release: 1, level: 0.14, reverb: 0.5, pan: -0.25 },
    pi: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 2200, q: 2, env: [0.03, 0.2, 0.85, 0.1], level: 0.2, vibrato: { rate: 6, depth: 0.012, delay: 0.15 }, reverb: 0.4, gate: 0.92, pan: 0.25 },
  },
  chords: {
    G: ['G2', 'G4', 'B4', 'D5', 'E5'],
    Em: ['E2', 'E4', 'G4', 'B4', 'D5'],
    D: ['D2', 'D4', 'E4', 'A4', 'B4'],
  },
  sections: [
    { name: 'overture', bars: 4, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RANAT } } },
    { name: 'ranat', bars: 8, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RANAT } }, drums: CHING },
    { name: 'pi joins', bars: 8, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RANAT }, pi: { notes: RANAT.map(b => b.filter(n => n[2] >= 2)) } }, drums: CHING },
  ],
};
