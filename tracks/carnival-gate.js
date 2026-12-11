// Carnival Gate — samba batucada in C: surdo, tamborim, shaker, cavaquinho strums and a whistle-bright lead.

const CAVACO = { comp: [[0, 1, 0.9], [3, 1, 0.7], [6, 1, 0.8], [8, 1, 0.7], [10, 1, 0.9], [13, 1, 0.7]], strum: 0.008 };
const BASS = { line: [[0, 0, 3, 1], [6, 7, 2, 0.8], [8, 0, 3, 1], [14, 7, 2, 0.8]] };
const BATERIA = {
  kick: 'x.......X.......',
  tom: 'l.......l.....ll',
  hat: 'xxXxxxXxxxXxxxXx',
  clap: ['X..X..X...X..X..', 'X..X..X...X.X...'],
};
const FILL = { clap: 'X.X.X.X.XXXXXXXX' };

const LEAD = [
  [[0, 'G5', 1], [1, 'A5', 1], [2, 'G5', 2], [4, 'E5', 2], [6, 'C5', 2], [8, 'D5', 2], [10, 'E5', 2], [12, 'G5', 4]],
  [[0, 'F5', 2], [3, 'E5', 2], [6, 'D5', 2], [8, 'A5', 4], [12, 'G5', 4]],
  [[0, 'E5', 1], [1, 'F5', 1], [2, 'E5', 2], [4, 'C5', 2], [6, 'A4', 2], [8, 'D5', 2], [10, 'F5', 2], [12, 'A5', 4]],
  [[0, 'G5', 2], [3, 'F5', 2], [6, 'D5', 2], [8, 'C5', 8]],
];
const PROG = ['C', 'Am', 'Dm', 'G7'];

export default {
  id: 'carnival-gate',
  title: 'Carnival Gate',
  mood: ['samba', 'party'],
  use: 'parade, festival map, bonus round',
  key: 'C major',
  bpm: 104,
  humanize: 0.004,
  master: { tone: 9000, drive: 1.3, duck: 0, reverb: 0.4, reverbTime: 1.6, drumTone: 10000 },
  kit: {
    kick: { from: 70, to: 40, sweep: 0.1, decay: 0.45, level: 0.9 },
    tom: { from: 110, to: 70, decay: 0.3, level: 0.4 },
    hat: { freq: 7000, level: 0.07, decay: 0.025 },
    clap: { freq: 2800, level: 0.25, decay: 0.04 },
  },
  instruments: {
    cavaco: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.35 }], cutoff: 2200, filterEnv: 3000, filterDecay: 0.03, env: [0.002, 0.12, 0.1, 0.06], level: 0.3, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.008, 0.25, 0.6, 0.08], level: 0.19 },
    lead: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'triangle', gain: 0.5 }], cutoff: 3200, env: [0.01, 0.2, 0.75, 0.1], level: 0.15, vibrato: { rate: 6, depth: 0.005, delay: 0.2 }, reverb: 0.35, echo: 0.2, gate: 0.9 },
  },
  chords: {
    C: ['C2', 'E3', 'G3', 'C4'],
    Am: ['A1', 'E3', 'A3', 'C4'],
    Dm: ['D2', 'F3', 'A3', 'D4'],
    G7: ['G1', 'F3', 'B3', 'D4'],
  },
  sections: [
    { name: 'drums arrive', bars: 4, prog: PROG, parts: { bass: BASS }, drums: BATERIA, fill: FILL },
    { name: 'parade', bars: 8, prog: PROG, parts: { cavaco: CAVACO, bass: BASS, lead: { notes: LEAD } }, drums: BATERIA, fill: FILL },
    { name: 'parade, higher', bars: 8, prog: PROG, parts: { cavaco: CAVACO, bass: BASS, lead: { notes: LEAD, octave: 1 } }, drums: BATERIA, fill: FILL },
  ],
};
