// Tidal Pulse — melodic techno in A minor: a rolling arpeggio, a dark pad, a steady kick and a slow, sparse lead that never drops.

const LEAD = [
  [[0,  'E5',  6],  [6,  'A5',  2],  [8,  'C6',  8]],
  [[0,  'C6',  4],  [4,  'A5',  4],  [8,  'F5',  8]],
  [[0,  'D6',  6],  [6,  'B5',  2],  [8,  'G5',  8]],
  [[0,  'G5',  4],  [4,  'B5',  4],  [8,  'E5',  8]],
];
const ARP = { arp: '0123210130123210', len: 0.6, octave: 1 };
const ARP2 = { arp: '0120123101201231', len: 0.5, octave: 2 };
const PAD = { comp: [[0, 16, 0.8]] };
const BASS = { line: '.0.0.0.0.0.0.0.0', len: 0.9 };
const FOUR = { kick: 'X...X...X...X...', hat: '..O...O...O...O.', clap: '....x.......x...' };

const PROG = ['Am', 'F', 'G', 'Em'];

export default {
  id: 'tidal-pulse',
  title: 'Tidal Pulse',
  mood: ['EDM', 'melodic techno'],
  use: 'underground club, tense exploration, night heist',
  key: 'A minor',
  bpm: 126,
  humanize: 0,
  master: { tone: 10000, drive: 1.5, duck: 0.3, reverb: 0.55, reverbTime: 2.2, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 44, sweep: 0.05, decay: 0.3, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    arp: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4, detune: 6 }], cutoff: 1500, filterEnv: 2200, filterDecay: 0.07, env: [0.002, 0.12, 0.2, 0.06], level: 0.22, echo: 0.45, reverb: 0.4, pan: 0.2, duck: true },
    arp2: { type: 'synth', wave: 'pulse25', env: [0.001, 0.08, 0.1, 0.05], level: 0.3, echo: 0.5, reverb: 0.4, pan: -0.25, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2400, env: [0.02, 0.4, 0.6, 0.4], level: 0.2, vibrato: { rate: 5, depth: 0.004, delay: 0.4 }, reverb: 0.6, echo: 0.4, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1500, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 500, filterEnv: 900, filterDecay: 0.06, q: 2, env: [0.003, 0.1, 0.7, 0.05], level: 0.16, duck: true },
  },
  chords: {
    Am: ['A1',  'E3',  'A3',  'C4',  'E4'],
    F: ['F1',  'C4',  'F4',  'A4'],
    G: ['G1',  'D4',  'G4',  'B4'],
    Em: ['E2',  'B3',  'E4',  'G4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { bass: BASS, pad: PAD }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'pulse', bars: 16, prog: PROG, parts: { arp: ARP, bass: BASS, pad: PAD }, drums: FOUR },
    { name: 'mist', bars: 8, prog: PROG, parts: { pad: PAD, lead: { notes: LEAD } } },
    { name: 'pulse, again', bars: 16, prog: PROG, parts: { arp: ARP, arp2: ARP2, lead: { notes: LEAD }, bass: BASS, pad: PAD }, drums: FOUR },
    { name: 'outro', bars: 4, prog: PROG, parts: { arp: ARP, pad: PAD }, drums: { kick: FOUR.kick } },
  ],
};
