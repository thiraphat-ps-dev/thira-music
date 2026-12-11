// Jade River — Chinese-flavoured pentatonic in D (D E F# A B): guzheng glissandi and plucks, a bamboo flute, soft temple percussion.

const GUZHENG = { arp: ['0.1.2.3.4.3.2.1.', '01234.3.2.1.0...'], len: 1.6 };
const BASS = { line: [[0, 0, 8, 1], [8, 7, 8, 0.8]] };
const PERC = { tom: 'h.......m.......', hat: '....x.......x...' };

const DIZI = [
  [[0, 'A5', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'F#5', 4], [12, 'E5', 4]],
  [[0, 'D5', 4], [4, 'E5', 2], [6, 'F#5', 2], [8, 'A5', 8]],
  [[0, 'B5', 2], [2, 'D6', 2], [4, 'B5', 4], [8, 'A5', 2], [10, 'F#5', 2], [12, 'E5', 4]],
  [[0, 'F#5', 2], [2, 'E5', 2], [4, 'D5', 4], [8, 'D5', 8]],
];
const PROG = ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'Em', 'D'];

export default {
  id: 'jade-river',
  title: 'Jade River',
  mood: ['guzheng', 'serene'],
  use: 'mountain temple, river village, tea house',
  key: 'D major pentatonic',
  bpm: 80,
  humanize: 0.008,
  master: { tone: 8000, drive: 1, duck: 0, reverb: 0.75, reverbTime: 3, echoSteps: 3, echoFeedback: 0.35, drumTone: 6000 },
  kit: {
    tom: { from: 400, to: 380, decay: 0.12, level: 0.5, skin: 0.05 },
    hat: { freq: 5000, level: 0.1, decay: 0.3 },
  },
  instruments: {
    guzheng: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }, { wave: 'sine', octave: 1, gain: 0.25 }], cutoff: 2000, filterEnv: 3000, filterDecay: 0.06, env: [0.002, 0.8, 0.15, 0.6], level: 0.2, vibrato: { rate: 5, depth: 0.006, delay: 0.25 }, reverb: 0.5 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 500, env: [0.02, 0.6, 0.5, 0.4], level: 0.18 },
    dizi: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], env: [0.06, 0.3, 0.85, 0.2], level: 0.17, vibrato: { rate: 5.5, depth: 0.01, delay: 0.25 }, reverb: 0.6, echo: 0.25, gate: 0.95 },
  },
  chords: {
    D: ['D2', 'D4', 'E4', 'F#4', 'A4', 'B4'],
    Bm: ['B1', 'D4', 'E4', 'F#4', 'A4', 'B4'],
    G: ['G1', 'D4', 'E4', 'A4', 'B4', 'D5'],
    A: ['A1', 'E4', 'F#4', 'A4', 'B4', 'D5'],
    Em: ['E2', 'E4', 'F#4', 'A4', 'B4', 'D5'],
  },
  sections: [
    { name: 'mist', bars: 4, prog: ['D', 'Bm', 'G', 'A'], parts: { guzheng: GUZHENG, bass: BASS } },
    { name: 'river', bars: 8, prog: PROG, parts: { guzheng: GUZHENG, bass: BASS, dizi: { notes: DIZI } }, drums: PERC },
    { name: 'upstream', bars: 8, prog: PROG, parts: { guzheng: { arp: '0123401234012340', len: 1 }, bass: BASS, dizi: { notes: DIZI, octave: 1 } }, drums: PERC },
  ],
};
