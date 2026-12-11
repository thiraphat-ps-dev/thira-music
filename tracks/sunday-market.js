// Sunday Market — bossa nova in F. Nylon-style plucked chords, root-fifth bass, rim clave, shaker, soft flute.

const GUITAR = { comp: [[0, 2, 0.85], [3, 2, 0.6], [6, 2, 0.75], [10, 2, 0.6], [12, 2, 0.75]], strum: 0.012 };
const BASS = { line: [[0, 0, 3, 1], [6, 7, 2, 0.7], [8, 7, 3, 0.9], [14, 0, 2, 0.7]] };
const KEYS = { comp: [[0, 6, 0.5], [8, 6, 0.45]] };
const PERC = { kick: 'x.....o.x.....o.', snare: 'x..x..x...x..x..', hat: 'xoxoxoxoxoxoxoxo' };

const A = [
  [[0, 'A4', 2], [2, 'C5', 2], [4, 'E5', 6], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'A4', 6], [6, 'F4', 2], [8, 'A4', 2], [10, 'C5', 6]],
  [[0, 'Bb4', 2], [2, 'D5', 2], [4, 'F5', 6], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 6], [6, 'C5', 2], [8, 'Bb4', 8]],
];
const B = [
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'A5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'C5', 8]],
  [[0, 'F5', 2], [2, 'E5', 2], [4, 'D5', 4], [8, 'Bb4', 4], [12, 'D5', 4]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'Bb5', 4], [12, 'E5', 4]],
];

export default {
  id: 'sunday-market',
  title: 'Sunday Market',
  mood: ['bossa nova', 'sunny'],
  use: 'shop, cafe, casual puzzle',
  key: 'F major',
  bpm: 136,
  humanize: 0.006,
  master: { tone: 7000, drive: 1.1, duck: 0, reverb: 0.45, reverbTime: 1.8, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.06, decay: 0.2, level: 0.8 },
    snare: { freq: 3200, q: 5, level: 0.45, decay: 0.035, body: 900, bodyLevel: 0.08, late: 0 },
    hat: { freq: 6000, level: 0.1, decay: 0.05 },
  },
  instruments: {
    guitar: {
      type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }], cutoff: 1100, filterEnv: 1800, filterDecay: 0.08,
      env: [0.003, 0.35, 0.15, 0.25], level: 0.22, reverb: 0.3,
    },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.006, 0.4, 0.6, 0.12], level: 0.19 },
    keys: { type: 'epiano', level: 0.18, tremolo: 0.08, reverb: 0.3 },
    flute: {
      type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], env: [0.05, 0.3, 0.85, 0.2],
      level: 0.17, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, gate: 0.92,
    },
  },
  chords: {
    Fmaj7: ['F2', 'E3', 'A3', 'C4'],
    Dm7: ['D2', 'C4', 'F3', 'A3'],
    Gm7: ['G2', 'F3', 'Bb3', 'D4'],
    C7: ['C2', 'E3', 'Bb3', 'D4'],
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4'],
    Am7: ['A2', 'G3', 'C4', 'E4'],
  },
  sections: [
    { name: 'morning', bars: 4, prog: ['Fmaj7', 'Dm7', 'Gm7', 'C7'], parts: { guitar: GUITAR, bass: BASS }, drums: { hat: PERC.hat } },
    { name: 'stroll', bars: 8, prog: ['Fmaj7', 'Dm7', 'Gm7', 'C7'], parts: { guitar: GUITAR, bass: BASS, flute: { notes: A } }, drums: PERC },
    { name: 'stalls', bars: 8, prog: ['Bbmaj7', 'Am7', 'Gm7', 'C7'], parts: { guitar: GUITAR, bass: BASS, keys: KEYS, flute: { notes: B } }, drums: PERC },
    { name: 'stroll, again', bars: 8, prog: ['Fmaj7', 'Dm7', 'Gm7', 'C7'], parts: { guitar: GUITAR, bass: BASS, keys: KEYS, flute: { notes: A } }, drums: PERC },
    { name: 'packing up', bars: 4, prog: ['Fmaj7', 'Dm7', 'Gm7', 'Fmaj7'], parts: { guitar: GUITAR, bass: BASS }, drums: { hat: PERC.hat } },
  ],
};
