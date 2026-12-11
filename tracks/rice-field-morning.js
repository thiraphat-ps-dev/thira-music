// Rice Field Morning — folk tune on the major pentatonic (C D E G A). Hammered strings, flute, small cymbal.

const PLUCK = { arp: ['0.1.2.3.2.1.2.1.', '0.2.1.3.2.1.0.2.'], len: 1.6 };
const PLUCK_FAST = { arp: '0123210301232103', len: 1 };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 6, 0.75]] };
const PERC = { kick: 'x.......o.......', hat: '....x.......x...' };
const DANCE = { kick: 'x...o...x...o...', hat: '..x...x...x...x.', snare: '....o.......o...' };

const TUNE = [
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'A5', 4], [8, 'G5', 2], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'C5', 4], [4, 'D5', 2], [6, 'E5', 2], [8, 'A4', 8]],
  [[0, 'C5', 2], [2, 'E5', 2], [4, 'G5', 2], [6, 'A5', 2], [8, 'C6', 4], [12, 'A5', 4]],
  [[0, 'G5', 6], [6, 'E5', 2], [8, 'D5', 8]],
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 2], [6, 'G5', 2], [8, 'E5', 4], [12, 'G5', 4]],
  [[0, 'C5', 2], [2, 'D5', 2], [4, 'E5', 4], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'D5', 4], [4, 'E5', 2], [6, 'D5', 2], [8, 'A4', 4], [12, 'C5', 4]],
  [[0, 'C5', 12]],
];
const PROG = ['C6', 'Am7', 'C6', 'Gsus2', 'Am7', 'C6', 'Gsus2', 'C6'];

export default {
  id: 'rice-field-morning',
  title: 'Rice Field Morning',
  mood: ['folk', 'sunny'],
  use: 'farm, village, travel map',
  key: 'C major pentatonic',
  bpm: 96,
  humanize: 0.006,
  master: { tone: 8000, drive: 1, duck: 0, reverb: 0.5, reverbTime: 2.2, drumTone: 9000 },
  kit: {
    kick: { from: 110, to: 60, sweep: 0.08, decay: 0.3, level: 1 },
    snare: { freq: 1200, q: 2, level: 0.3, decay: 0.08, body: 300, bodyLevel: 0.15, late: 0 },
    hat: { freq: 4500, level: 0.15, decay: 0.25 },
  },
  instruments: {
    strings: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'square', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.3 }], cutoff: 1600, filterEnv: 3500, filterDecay: 0.06, env: [0.002, 0.4, 0.1, 0.35], level: 0.235, reverb: 0.35 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 500, env: [0.01, 0.4, 0.7, 0.2], level: 0.2 },
    flute: {
      type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], env: [0.04, 0.3, 0.85, 0.2], level: 0.16,
      vibrato: { rate: 5.5, depth: 0.007, delay: 0.25 }, reverb: 0.4, echo: 0.15, gate: 0.94,
    },
  },
  chords: {
    C6: ['C2', 'E3', 'G3', 'A3', 'C4'],
    Am7: ['A1', 'G3', 'C4', 'E4'],
    Gsus2: ['G1', 'D3', 'G3', 'A3', 'D4'],
  },
  sections: [
    { name: 'sunrise', bars: 4, prog: PROG, parts: { strings: PLUCK, bass: BASS } },
    { name: 'tune', bars: 8, prog: PROG, parts: { strings: PLUCK, bass: BASS, flute: { notes: TUNE } }, drums: PERC },
    { name: 'dance', bars: 8, prog: PROG, parts: { strings: PLUCK_FAST, bass: BASS, flute: { notes: TUNE, octave: 1 } }, drums: DANCE },
    { name: 'tune, again', bars: 8, prog: PROG, parts: { strings: PLUCK, bass: BASS, flute: { notes: TUNE } }, drums: PERC },
    { name: 'noon', bars: 4, prog: ['Am7', 'C6', 'Gsus2', 'C6'], parts: { strings: PLUCK, bass: BASS } },
  ],
};
