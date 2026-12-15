// Afterglow — melodic house in Eb major: warm Rhodes chords, a gentle saw pluck, a floating lead and a soft four-on-the-floor.

const KEYS = { comp: [[0, 3, 0.9], [6, 2, 0.7], [10, 3, 0.8], [14, 2, 0.6]], strum: 0.012 };
const LEAD = [
  [[0,  'G5',  4],  [4,  'Bb5',  4],  [8,  'Eb6',  8]],
  [[0,  'G5',  4],  [4,  'Eb5',  4],  [8,  'C5',  8]],
  [[0,  'Ab5',  4],  [4,  'C6',  4],  [8,  'Eb6',  8]],
  [[0,  'D6',  4],  [4,  'Bb5',  4],  [8,  'F5',  8]],
];
const PLUCK = { arp: '0120120201201202', len: 0.5, octave: 2 };
const BASS = { line: '.0..0..0.0..0..0', len: 1.2 };
const GROOVE = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: ['..x...x...x...xo', '..x...x...x...x.'] };
const LIFT = { snare: ['x...............', 'x...x...........', 'x.x.x.x.........', 'x.x.x.x.x.x.x.x.'], riser: ['X...............', '................', '................', '................'] };

const PROG = ['Ebmaj7', 'Cm', 'Ab', 'Bb'];

export default {
  id: 'afterglow',
  title: 'Afterglow',
  mood: ['house', 'melodic'],
  use: 'credits roll, sunrise scene, victory lap',
  key: 'Eb major',
  bpm: 122,
  humanize: 0,
  master: { tone: 9500, drive: 1.3, duck: 0.35, reverb: 0.55, reverbTime: 2.4, echoSteps: 3, drumTone: 11000 },
  kit: {
    kick: { from: 135, to: 46, sweep: 0.05, decay: 0.28, level: 0.95 },
    clap: { freq: 1300, level: 0.42, decay: 0.18 },
    hat: { freq: 8500, level: 0.07, decay: 0.03, open: 0.1 },
    riser: { len: 4, level: 0.12, from: 300, to: 10000 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.1, indexDecay: 0.5, decay: 1.4, sustain: 0.3, release: 0.5, level: 0.13, tremolo: 0.15, tremoloRate: 3, reverb: 0.45, echo: 0.25, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 2400, filterEnv: 1500, filterDecay: 0.2, env: [0.02, 0.4, 0.6, 0.35], level: 0.22, vibrato: { rate: 5, depth: 0.004, delay: 0.4 }, reverb: 0.55, echo: 0.4, gate: 0.92, duck: true },
    pluck: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4, detune: 6 }], cutoff: 900, filterEnv: 3000, filterDecay: 0.1, env: [0.002, 0.2, 0.1, 0.15], level: 0.2, echo: 0.4, reverb: 0.4, pan: 0.2, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 0.6 }], cutoff: 420, filterEnv: 700, filterDecay: 0.08, q: 2, env: [0.004, 0.2, 0.6, 0.08], level: 0.24, duck: true },
  },
  chords: {
    Ebmaj7: ['Eb2',  'Bb3',  'D4',  'G4'],
    Cm: ['C2',  'G3',  'Bb3',  'Eb4'],
    Ab: ['Ab1',  'Eb4',  'G4',  'C5'],
    Bb: ['Bb1',  'F4',  'Bb4',  'D5'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { keys: KEYS }, drums: { kick: GROOVE.kick, hat: GROOVE.hat } },
    { name: 'groove', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, pluck: PLUCK }, drums: GROOVE },
    { name: 'lift', bars: 4, prog: PROG, parts: { keys: KEYS, lead: { notes: LEAD } }, drums: LIFT },
    { name: 'glow', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, pluck: PLUCK, lead: { notes: LEAD, octave: 1 } }, drums: GROOVE },
    { name: 'outro', bars: 4, prog: PROG, parts: { keys: KEYS, bass: BASS }, drums: { kick: GROOVE.kick, hat: GROOVE.hat } },
  ],
};
