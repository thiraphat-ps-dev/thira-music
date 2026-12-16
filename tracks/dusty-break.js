// Dusty Break — boom-bap lofi in C minor: a two-chord-pair sample loop chopped into stabs, a heavy kick-and-snare break, a crunchy master and a short vocal-style chop.

const STABS = { comp: [[0, 2, 1], [3, 1, 0.6], [6, 2, 0.9], [10, 1, 0.5]] };
const BASS = { line: '0..0....0.0.....', len: 1.5 };
const CHOP = [
  [[0, 'G5', 1], [3, 'Eb5', 1], [6, 'G5', 2], [10, 'Bb5', 1]],
  [[0, 'Ab5', 1], [3, 'F5', 1], [6, 'Ab5', 2], [10, 'C6', 1]],
  [[0, 'G5', 1], [3, 'Eb5', 1], [6, 'C5', 2], [10, 'Eb5', 1]],
  [[0, 'D5', 1], [3, 'F5', 1], [6, 'B5', 2], [10, 'G5', 1]],
];
const BREAK = { kick: 'X.....x...x.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.xx' };
const FILL = { kick: 'X.....x...x.x.x.', snare: '....X.....X.XXXX' };
const PROG = ['Cm7', 'Fm7', 'Abmaj7', 'G7'];

export default {
  id: 'dusty-break',
  title: 'Dusty Break',
  mood: ['lofi', 'boom-bap'],
  use: 'skate park, city rooftop, headphones-on level',
  key: 'C minor',
  bpm: 88,
  swing: 0.26,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.8, tone: 4200, drive: 1.9, duck: 0.35, reverb: 0.25, reverbTime: 1.4, echoSteps: 3, drumTone: 5200 },
  kit: {
    kick: { from: 105, to: 44, sweep: 0.07, decay: 0.34, level: 1 },
    snare: { freq: 1500, q: 0.7, level: 0.55, decay: 0.14, body: 180, bodyLevel: 0.32, late: 0.012 },
    hat: { freq: 6000, level: 0.1, decay: 0.03 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.3, indexDecay: 0.4, decay: 0.5, sustain: 0.1, release: 0.15, level: 0.2, tremolo: 0.25, tremoloRate: 3, reverb: 0.2, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 400, env: [0.006, 0.3, 0.6, 0.08], level: 0.12, dist: 1.4, cab: 1500 },
    chop: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4, detune: 6 }], cutoff: 1700, filterEnv: 900, filterDecay: 0.05, env: [0.004, 0.1, 0.3, 0.05], level: 0.3, reverb: 0.2, echo: 0.2, duck: true },
  },
  chords: {
    Cm7: ['C2', 'Bb3', 'Eb4', 'G4'],
    Fm7: ['F1', 'Eb3', 'Ab3', 'C4'],
    Abmaj7: ['Ab1', 'G3', 'C4', 'Eb4'],
    G7: ['G1', 'F3', 'B3', 'D4'],
  },
  sections: [
    { name: 'the sample', bars: 4, prog: PROG, parts: { keys: STABS } },
    { name: 'beat drops', bars: 8, prog: PROG, parts: { keys: STABS, bass: BASS }, drums: BREAK, fill: FILL },
    { name: 'chops', bars: 8, prog: PROG, parts: { keys: STABS, bass: BASS, chop: { notes: CHOP } }, drums: BREAK, fill: FILL },
    { name: 'break', bars: 4, prog: PROG, parts: { keys: STABS, chop: { notes: CHOP } }, drums: { hat: BREAK.hat } },
    { name: 'chops, again', bars: 8, prog: PROG, parts: { keys: STABS, bass: BASS, chop: { notes: CHOP } }, drums: BREAK, fill: FILL },
    { name: 'tape out', bars: 4, prog: PROG, parts: { keys: STABS } },
  ],
};
