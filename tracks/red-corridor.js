// Red Corridor — tango in A minor: marcato piano on every beat, a bandoneon lead, a 3-3-2 bass, staccato strings.

const MARCATO = { comp: [[0, 1, 1], [4, 1, 0.7], [8, 1, 0.9], [12, 1, 0.7]] };
const SYNCOPA = { comp: [[0, 2, 1], [3, 2, 0.9], [6, 2, 1], [12, 2, 0.8]] };
const BASS = { line: [[0, 0, 2, 1], [3, 7, 2, 0.9], [6, 12, 2, 0.8], [8, 0, 2, 1], [12, 7, 2, 0.8]] };
const PERC = { kick: 'X.......X.......', hat: 'x...x...x...x...' };

const MELODY = [
  [[0, 'E5', 3], [3, 'F5', 1], [4, 'E5', 4], [8, 'C5', 2], [10, 'B4', 2], [12, 'A4', 4]],
  [[0, 'D5', 3], [3, 'E5', 1], [4, 'D5', 4], [8, 'B4', 2], [10, 'G#4', 2], [12, 'E4', 4]],
  [[0, 'F5', 3], [3, 'G5', 1], [4, 'F5', 4], [8, 'D5', 2], [10, 'C5', 2], [12, 'A4', 4]],
  [[0, 'B4', 2], [2, 'C5', 2], [4, 'D5', 2], [6, 'E5', 2], [8, 'G#5', 4], [12, 'A5', 4]],
];
const PROG = ['Am', 'E7', 'Dm', 'E7', 'Am', 'E7', 'Dm', 'Am'];

export default {
  id: 'red-corridor',
  title: 'Red Corridor',
  mood: ['tango', 'dramatic'],
  use: 'heist, ballroom, duel of wits',
  key: 'A minor',
  bpm: 116,
  humanize: 0.004,
  master: { tone: 8000, drive: 1.2, duck: 0, reverb: 0.5, reverbTime: 2, drumTone: 6000 },
  kit: {
    kick: { from: 80, to: 45, sweep: 0.08, decay: 0.25, level: 0.6 },
    hat: { freq: 4000, level: 0.05, decay: 0.03 },
  },
  instruments: {
    piano: { type: 'epiano', ratio: 1, index: 0.8, decay: 0.6, sustain: 0.1, release: 0.15, level: 0.16, reverb: 0.3, pan: -0.2 },
    strings: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }], cutoff: 2000, env: [0.005, 0.1, 0.3, 0.05], level: 0.18, reverb: 0.4, pan: 0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.8 }], cutoff: 600, env: [0.005, 0.2, 0.5, 0.06], level: 0.19 },
    bandoneon: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'square', detune: 8, gain: 0.6 }], cutoff: 2000, q: 1.5, env: [0.04, 0.2, 0.85, 0.1], level: 0.21, vibrato: { rate: 6, depth: 0.004, delay: 0.3 }, tremolo: 0.15, tremoloRate: 7, reverb: 0.4, gate: 0.9 },
  },
  chords: {
    Am: ['A1', 'A3', 'C4', 'E4'],
    E7: ['E2', 'G#3', 'D4', 'E4'],
    Dm: ['D2', 'D3', 'F3', 'A3'],
  },
  sections: [
    { name: 'entrance', bars: 4, prog: ['Am', 'E7', 'Dm', 'E7'], parts: { piano: MARCATO, bass: BASS }, drums: PERC },
    { name: 'tango', bars: 8, prog: PROG, parts: { piano: MARCATO, bass: BASS, bandoneon: { notes: MELODY } }, drums: PERC },
    { name: 'tension', bars: 8, prog: PROG, parts: { piano: SYNCOPA, strings: SYNCOPA, bass: BASS, bandoneon: { notes: MELODY, octave: 1 } }, drums: PERC },
  ],
};
