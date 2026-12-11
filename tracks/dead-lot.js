// Dead Lot — dark synth action loop in A minor. Steady enough to run under a long survival game.

const PAD = { comp: [[0, 16, 0.7]] };
const ARP = { arp: '0.1.2.1.0.1.2.1.', len: 1.4, octave: 1 };
const BASS = { line: '0.0.c.0.0.0.c.0.', len: 0.9 };
const DRUMS = { kick: 'X...X...X...X...', snare: '....X.......X...', hat: 'x.o.x.o.x.o.x.oO' };
const FILL = { snare: '....X.......X.xx' };

const PROG_A = ['Am', 'Am', 'F', 'G'];
const PROG_B = ['Dm', 'F', 'Am', 'E'];

const THEME = [
  [[0, 'E5', 4], [4, 'A5', 4], [8, 'G5', 2], [10, 'E5', 6]],
  [[0, 'C5', 4], [4, 'D5', 4], [8, 'E5', 8]],
  [[0, 'F5', 4], [4, 'E5', 2], [6, 'C5', 6], [12, 'A4', 4]],
  [[0, 'B4', 4], [4, 'D5', 4], [8, 'G5', 8]],
];
const TURN = [
  [[0, 'F5', 6], [6, 'E5', 2], [8, 'D5', 8]],
  [[0, 'C5', 4], [4, 'F5', 4], [8, 'A5', 8]],
  [[0, 'E5', 4], [4, 'A5', 4], [8, 'C6', 4], [12, 'B5', 4]],
  [[0, 'G#5', 8], [8, 'E5', 8]],
];

export default {
  id: 'dead-lot',
  title: 'Dead Lot',
  mood: ['action', 'tense'],
  use: 'survival run, waves, open map',
  key: 'A minor',
  bpm: 124,
  humanize: 0.002,
  master: { tone: 7000, drive: 1.6, duck: 0.6, reverb: 0.4, reverbTime: 2, drumTone: 9000 },
  kit: {
    kick: { from: 140, to: 44, sweep: 0.08, decay: 0.28, level: 0.9 },
    snare: { freq: 1900, level: 0.45, decay: 0.2, body: 190, bodyLevel: 0.25, late: 0 },
    hat: { freq: 7500, level: 0.09, decay: 0.035, open: 0.16 },
  },
  instruments: {
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'sawtooth', detune: 9 }], cutoff: 900, env: [0.6, 1, 0.85, 1.2], level: 0.07, reverb: 0.5, duck: true },
    arp: { type: 'synth', wave: 'pulse25', cutoff: 2600, env: [0.003, 0.15, 0.4, 0.08], level: 0.2, echo: 0.3, pan: 0.25, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.6 }], cutoff: 380, filterEnv: 900, filterDecay: 0.06, q: 1.5, env: [0.004, 0.2, 0.7, 0.06], level: 0.2 },
    lead: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'square', detune: 5, gain: 0.5 }], cutoff: 2400,
      env: [0.02, 0.4, 0.75, 0.2], level: 0.21, vibrato: { rate: 5.5, depth: 0.005, delay: 0.25 }, echo: 0.3, reverb: 0.3, gate: 0.92,
    },
  },
  chords: {
    Am: ['A1', 'A3', 'C4', 'E4'],
    F: ['F1', 'A3', 'C4', 'F4'],
    G: ['G1', 'G3', 'B3', 'D4'],
    Dm: ['D2', 'A3', 'D4', 'F4'],
    E: ['E2', 'G#3', 'B3', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { pad: PAD, arp: ARP }, drums: { hat: DRUMS.hat } },
    { name: 'drive', bars: 8, prog: PROG_A, parts: { pad: PAD, arp: ARP, bass: BASS }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { pad: PAD, bass: BASS, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
    { name: 'turn', bars: 8, prog: PROG_B, parts: { pad: PAD, arp: ARP, bass: BASS, lead: { notes: TURN } }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { pad: PAD, arp: ARP, bass: BASS, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
    { name: 'breakdown', bars: 4, prog: PROG_A, parts: { pad: PAD, arp: ARP }, drums: { hat: DRUMS.hat } },
  ],
};
