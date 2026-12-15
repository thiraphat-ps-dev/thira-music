// Future Bloom — future bass in Eb: chopped pitched vocal-style chords, a huge supersaw drop, a half-time trap-ish beat, a sweet lead.

const CHOP = { comp: [[0, 2, 1], [3, 1, 0.8], [6, 2, 1], [10, 1, 0.8], [12, 3, 0.9]] };
const SUPER = { comp: [[0, 6, 1], [6, 2, 0.9], [8, 8, 1]] };
const SUB = { line: [[0, 0, 6, 1], [8, 0, 8, 0.9]] };
const HALF = { kick: 'X.........X.....', snare: '........X.......', hat: 'x.x.x.x.xxx.x.x.' };
const BUILD = { snare: ['x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx', 'XXXXXXXXXXXXXXXX'], riser: ['X...............', '................', '................', '................'] };

const LEAD = [
  [[0, 'Bb5', 4], [4, 'G5', 2], [6, 'Eb5', 2], [8, 'F5', 8]],
  [[0, 'Ab5', 4], [4, 'F5', 2], [6, 'C5', 2], [8, 'Eb5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 2], [6, 'Eb6', 2], [8, 'D6', 8]],
  [[0, 'C6', 4], [4, 'Bb5', 4], [8, 'G5', 8]],
];
const PROG = ['Eb', 'Cm', 'Ab', 'Bb'];

export default {
  id: 'future-bloom',
  title: 'Future Bloom',
  mood: ['future bass', 'sweet'],
  use: 'festival level, anime opening, victory lap',
  key: 'Eb major',
  bpm: 150,
  humanize: 0,
  master: { tone: 12000, drive: 1.5, duck: 0.65, reverb: 0.5, reverbTime: 2.4, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 44, sweep: 0.05, decay: 0.26, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.55, decay: 0.2, body: 200, bodyLevel: 0.3, late: 0 },
    hat: { freq: 9000, level: 0.07, decay: 0.03 },
    riser: { len: 4, level: 0.15, from: 300, to: 12000 },
  },
  instruments: {
    chop: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }, { wave: 'square', octave: 1, gain: 0.2 }], cutoff: 2800, filterEnv: 2000, filterDecay: 0.12, env: [0.004, 0.12, 0.4, 0.06], level: 0.1, reverb: 0.45, echo: 0.3, pan: -0.2, duck: true },
    super: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -20 }, { wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }, { wave: 'sawtooth', detune: 20 }], cutoff: 5000, env: [0.01, 0.3, 0.85, 0.15], level: 0.045, reverb: 0.4, duck: true },
    sub: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 500, env: [0.01, 0.5, 0.9, 0.1], level: 0.15, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -7 }, { wave: 'square', detune: 7, gain: 0.5 }], cutoff: 4000, env: [0.02, 0.3, 0.85, 0.15], level: 0.19, vibrato: { rate: 5.5, depth: 0.006, delay: 0.3 }, echo: 0.3, reverb: 0.4, gate: 0.92 },
  },
  chords: {
    Eb: ['Eb2', 'Bb3', 'Eb4', 'G4'],
    Cm: ['C2', 'G3', 'C4', 'Eb4'],
    Ab: ['Ab1', 'Eb4', 'Ab4', 'C5'],
    Bb: ['Bb1', 'F4', 'Bb4', 'D5'],
  },
  sections: [
    { name: 'petals', bars: 4, prog: PROG, parts: { chop: CHOP, lead: { notes: LEAD } } },
    { name: 'build', bars: 4, prog: PROG, parts: { chop: CHOP }, drums: BUILD },
    { name: 'bloom', bars: 8, prog: PROG, parts: { super: SUPER, sub: SUB, lead: { notes: LEAD, octave: 1 } }, drums: HALF },
    { name: 'breath', bars: 4, prog: PROG, parts: { chop: CHOP, lead: { notes: LEAD } }, drums: { hat: HALF.hat } },
    { name: 'bloom, again', bars: 8, prog: PROG, parts: { super: SUPER, chop: CHOP, sub: SUB, lead: { notes: LEAD, octave: 1 } }, drums: HALF },
  ],
};
