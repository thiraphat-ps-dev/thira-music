// Moonlit Rave — psytrance in D minor: a galloping sixteenth bass, an eerie arpeggio hook and a driving kick, all under a pad.

const HOOK = [
  [[0,  'D5',  2],  [2,  'F5',  2],  [4,  'A5',  2],  [6,  'D6',  2],  [8,  'C6',  2],  [10,  'A5',  2],  [12,  'F5',  4]],
  [[0,  'D5',  2],  [2,  'F5',  2],  [4,  'A5',  2],  [6,  'D6',  2],  [8,  'E6',  2],  [10,  'D6',  2],  [12,  'A5',  4]],
  [[0,  'Bb4',  2],  [2,  'D5',  2],  [4,  'F5',  2],  [6,  'Bb5',  2],  [8,  'A5',  2],  [10,  'F5',  2],  [12,  'D5',  4]],
  [[0,  'C5',  2],  [2,  'E5',  2],  [4,  'G5',  2],  [6,  'C6',  2],  [8,  'B5',  2],  [10,  'G5',  2],  [12,  'E5',  4]],
];
const PAD = { comp: [[0, 16, 0.8]] };
const PSY = { line: '.000.000.000.000', len: 0.55 };
const SUB = { line: [[0, 0, 16, 0.8]] };
const FOUR = { kick: 'X...X...X...X...', hat: '..O...O...O...O.', clap: '....x.......x...' };
const BUILD = { snare: ['x...............', 'x...x...........', 'x.x.x.x.x.x.x.x.', 'xxxxxxxxxxxxxxxx'], riser: ['X...............', '................', '................', '................'] };
const PEAK = { ...FOUR, hat: 'x.O.x.O.x.O.x.O.', crash: ['X...............', '................', '................', '................'] };

const PROG = ['Dm', 'Dm', 'Bb', 'C'];

export default {
  id: 'moonlit-rave',
  title: 'Moonlit Rave',
  mood: ['EDM', 'psytrance'],
  use: 'jungle rave, alien temple, night chase',
  key: 'D minor',
  bpm: 145,
  humanize: 0,
  master: { tone: 12000, drive: 1.5, duck: 0.3, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 44, sweep: 0.05, decay: 0.3, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    psybass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 300, filterEnv: 1800, filterDecay: 0.05, q: 4, env: [0.002, 0.08, 0.6, 0.03], level: 0.1, dist: 1.8, cab: 3200, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'square', detune: 8, gain: 0.5 }], cutoff: 2800, filterEnv: 1800, filterDecay: 0.1, env: [0.004, 0.15, 0.5, 0.1], level: 0.28, echo: 0.5, reverb: 0.4, gate: 0.7, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1500, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    sub: { type: 'synth', wave: 'sine', env: [0.01, 0.5, 0.9, 0.1], level: 0.17, duck: true },
  },
  chords: {
    Dm: ['D2',  'A3',  'D4',  'F4'],
    Bb: ['Bb1',  'F4',  'Bb4',  'D5'],
    C: ['C2',  'G3',  'C4',  'E4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { psybass: PSY, pad: PAD }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'rise', bars: 4, prog: PROG, parts: { pad: PAD, lead: { notes: HOOK } }, drums: BUILD },
    { name: 'peak', bars: 16, prog: PROG, parts: { psybass: PSY, lead: { notes: HOOK }, pad: PAD, sub: SUB }, drums: PEAK },
    { name: 'mist', bars: 8, prog: PROG, parts: { pad: PAD, lead: { notes: HOOK, octave: -1 } } },
    { name: 'peak, again', bars: 16, prog: PROG, parts: { psybass: PSY, lead: { notes: HOOK, octave: 1 }, pad: PAD, sub: SUB }, drums: PEAK },
  ],
};
