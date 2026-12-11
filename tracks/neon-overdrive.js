// Neon Overdrive — eurobeat/trance in A minor. Octave bass, supersaw lead, four on the floor, risers into the chorus.

const BASS = { line: '0.c.0.c.0.c.0.c.', len: 0.9 };
const ARP = { arp: '0120012001200120', len: 0.8, octave: 1 };
const PAD = { comp: [[0, 16, 0.7]] };
const DRUMS = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: 'x.O.x.O.x.O.x.O.' };
const UP = { riser: ['................', '................', '................', 'X...............'], kick: 'X...X...X...X...', clap: '....X.......X...', hat: 'x.O.x.O.x.O.x.O.' };
const UP_FILL = { kick: 'X...X...X.X.XXXX', clap: '....X...X.X.XXXX' };
const CHORUS_D = { ...DRUMS, crash: ['X...............', '................', '................', '................'] };

const VERSE = [
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 2], [6, 'G5', 2], [8, 'A5', 4], [12, 'C6', 2], [14, 'D6', 2]],
  [[0, 'B5', 2], [2, 'D6', 2], [4, 'B5', 2], [6, 'A5', 2], [8, 'G5', 4], [12, 'B5', 2], [14, 'D6', 2]],
  [[0, 'E6', 4], [4, 'D6', 2], [6, 'B5', 2], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'A5', 8], [8, 'E5', 4], [12, 'G5', 2], [14, 'A5', 2]],
];
const CHORUS = [
  [[0, 'C6', 4], [4, 'A5', 4], [8, 'F5', 4], [12, 'A5', 4]],
  [[0, 'D6', 4], [4, 'B5', 4], [8, 'G5', 4], [12, 'B5', 4]],
  [[0, 'E6', 6], [6, 'D6', 2], [8, 'C6', 4], [12, 'B5', 4]],
  [[0, 'A5', 12], [12, 'E6', 4]],
];

export default {
  id: 'neon-overdrive',
  title: 'Neon Overdrive',
  mood: ['eurobeat', 'trance', 'fast'],
  use: 'racing, drift, rhythm game',
  key: 'A minor',
  bpm: 155,
  humanize: 0.001,
  master: { tone: 11000, drive: 1.5, duck: 0.55, reverb: 0.45, reverbTime: 2.2, echoSteps: 3, drumTone: 12000 },
  kit: {
    kick: { from: 150, to: 45, sweep: 0.05, decay: 0.22, level: 1 },
    clap: { freq: 1400, level: 0.45, decay: 0.15 },
    hat: { freq: 9000, level: 0.07, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.18, decay: 1.5 },
    riser: { len: 1, level: 0.14, from: 400, to: 10000 },
  },
  instruments: {
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 700, filterEnv: 1500, filterDecay: 0.05, q: 2, env: [0.002, 0.1, 0.6, 0.04], level: 0.19 },
    arp: { type: 'synth', wave: 'pulse25', cutoff: 3500, env: [0.002, 0.08, 0.3, 0.04], level: 0.22, echo: 0.3, pan: 0.3, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth', detune: 12 }], cutoff: 2200, env: [0.3, 1, 0.8, 0.6], level: 0.068, reverb: 0.5, duck: true },
    lead: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -15 }, { wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }, { wave: 'sawtooth', detune: 15 }],
      cutoff: 5000, env: [0.005, 0.3, 0.75, 0.1], level: 0.145, echo: 0.3, reverb: 0.35, gate: 0.9, duck: true,
    },
  },
  chords: {
    F: ['F1', 'F3', 'A3', 'C4'],
    G: ['G1', 'G3', 'B3', 'D4'],
    Em: ['E2', 'E3', 'G3', 'B3'],
    Am: ['A1', 'A3', 'C4', 'E4'],
  },
  sections: [
    { name: 'ignition', bars: 8, prog: ['F', 'G', 'Em', 'Am'], parts: { bass: BASS, arp: ARP }, drums: UP, fill: UP_FILL },
    { name: 'verse', bars: 8, prog: ['F', 'G', 'Em', 'Am'], parts: { bass: BASS, pad: PAD, lead: { notes: VERSE } }, drums: UP, fill: UP_FILL },
    { name: 'chorus', bars: 8, prog: ['F', 'G', 'Am', 'Am'], parts: { bass: BASS, pad: PAD, arp: ARP, lead: { notes: CHORUS } }, drums: CHORUS_D },
    { name: 'verse, again', bars: 8, prog: ['F', 'G', 'Em', 'Am'], parts: { bass: BASS, arp: ARP, lead: { notes: VERSE } }, drums: UP, fill: UP_FILL },
    { name: 'chorus, again', bars: 8, prog: ['F', 'G', 'Am', 'Am'], parts: { bass: BASS, pad: PAD, arp: ARP, lead: { notes: CHORUS } }, drums: CHORUS_D },
  ],
};
