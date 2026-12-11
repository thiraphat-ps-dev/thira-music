// Nora Tide — an original tune in the style of southern Thai nora dance music: a fast, insistent drum (thap) pattern,
// a reedy pi (oboe) lead with quick turns, ching and a kong-like low gong, on a D minor pentatonic.

const GONG = { line: [[0, 0, 4, 1], [8, 7, 4, 0.8]] };
const THAP = { tom: ['hhl.hhl.hhl.h.hl', 'hhl.hhl.hl.lhhhh'], hat: 'O...x...O...x...', kick: 'X.......X.....x.' };

const PI = [
  [[0, 'A5', 1], [1, 'C6', 1], [2, 'A5', 2], [4, 'G5', 1], [5, 'F5', 1], [6, 'D5', 2], [8, 'F5', 2], [10, 'G5', 2], [12, 'A5', 4]],
  [[0, 'C6', 2], [2, 'A5', 1], [3, 'G5', 1], [4, 'A5', 4], [8, 'G5', 1], [9, 'F5', 1], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'D5', 1], [1, 'F5', 1], [2, 'G5', 2], [4, 'A5', 2], [6, 'C6', 2], [8, 'D6', 2], [10, 'C6', 1], [11, 'A5', 1], [12, 'G5', 4]],
  [[0, 'F5', 2], [2, 'G5', 1], [3, 'F5', 1], [4, 'D5', 4], [8, 'D5', 8]],
];
const PROG = ['Dm', 'C', 'Dm', 'Dm'];

export default {
  id: 'nora-tide',
  title: 'Nora Tide',
  mood: ['nora', 'thai', 'driving'],
  use: 'southern coast, festival dance, fast travel',
  key: 'D minor pentatonic',
  bpm: 138,
  humanize: 0.004,
  master: { tone: 9000, drive: 1.3, duck: 0, reverb: 0.4, reverbTime: 1.6, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.06, decay: 0.25, level: 0.6 },
    tom: { from: 180, to: 110, decay: 0.15, level: 0.45, skin: 0.25 },
    hat: { freq: 6500, level: 0.08, decay: 0.03, open: 0.4 },
  },
  instruments: {
    gong: { type: 'epiano', ratio: 1.41, index: 0.7, decay: 1.5, sustain: 0.3, release: 1, level: 0.24, reverb: 0.4 },
    pi: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 2400, q: 2.5, env: [0.02, 0.2, 0.85, 0.08], level: 0.163, vibrato: { rate: 6.5, depth: 0.012, delay: 0.12 }, reverb: 0.35, gate: 0.94 },
  },
  chords: {
    Dm: ['D2', 'D3', 'A3'],
    C: ['C2', 'C3', 'G3'],
  },
  sections: [
    { name: 'thap', bars: 4, prog: PROG, parts: { gong: GONG }, drums: THAP },
    { name: 'pi', bars: 8, prog: PROG, parts: { gong: GONG, pi: { notes: PI } }, drums: THAP },
    { name: 'pi, higher', bars: 8, prog: PROG, parts: { gong: GONG, pi: { notes: PI, octave: 1 } }, drums: THAP },
  ],
};
