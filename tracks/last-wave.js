// Last Wave — battle theme in D minor. Galloping bass, 3-3-2 chord stabs, saw lead.

const once = n => ['X...............', ...Array(n - 1).fill('................')];

const BASS = { line: '0.00c.000.00c.0c', len: 0.9 };
const STAB = { comp: [[0, 3, 1], [6, 2, 0.8], [12, 3, 0.9]] };
const ARP = { arp: '0123210301232103', len: 0.8, octave: 1 };
const DRUMS = { kick: 'X...X...X...X...', snare: '....X.......X...', hat: 'xoxoxoxoxoxoxoxo', crash: once(8) };
const FILL = { snare: '....X.......XxXX' };

const PROG_A = ['Dm', 'Dm', 'Bb', 'C'];
const PROG_B = ['Gm', 'Bb', 'C', 'A', 'Gm', 'Bb', 'A', 'A'];

const THEME = [
  [[0, 'D5', 3], [3, 'F5', 3], [6, 'A5', 6], [12, 'G5', 2], [14, 'F5', 2]],
  [[0, 'E5', 3], [3, 'F5', 3], [6, 'D5', 6], [12, 'A4', 4]],
  [[0, 'Bb4', 3], [3, 'D5', 3], [6, 'F5', 6], [12, 'G5', 2], [14, 'A5', 2]],
  [[0, 'G5', 3], [3, 'E5', 3], [6, 'C5', 4], [10, 'E5', 2], [12, 'G5', 4]],
  [[0, 'A5', 3], [3, 'D6', 3], [6, 'A5', 6], [12, 'G5', 2], [14, 'F5', 2]],
  [[0, 'G5', 3], [3, 'A5', 3], [6, 'F5', 6], [12, 'D5', 4]],
  [[0, 'F5', 2], [2, 'G5', 2], [4, 'A5', 2], [6, 'Bb5', 6], [12, 'A5', 2], [14, 'G5', 2]],
  [[0, 'E5', 3], [3, 'G5', 3], [6, 'C6', 6], [12, 'E5', 4]],
];
const SURGE = [
  [[0, 'Bb5', 6], [6, 'A5', 2], [8, 'G5', 8]],
  [[0, 'D6', 6], [6, 'C6', 2], [8, 'Bb5', 8]],
  [[0, 'G5', 4], [4, 'C6', 4], [8, 'E6', 6], [14, 'D6', 2]],
  [[0, 'C#6', 8], [8, 'A5', 4], [12, 'E5', 4]],
  [[0, 'G5', 2], [2, 'Bb5', 2], [4, 'D6', 4], [8, 'C6', 2], [10, 'Bb5', 2], [12, 'G5', 4]],
  [[0, 'F5', 2], [2, 'Bb5', 2], [4, 'D6', 4], [8, 'C6', 2], [10, 'Bb5', 2], [12, 'F5', 4]],
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'C#6', 4], [8, 'E6', 8]],
  [[0, 'E6', 4], [4, 'C#6', 4], [8, 'A5', 2], [10, 'C#6', 2], [12, 'E6', 4]],
];

export default {
  id: 'last-wave',
  title: 'Last Wave',
  mood: ['battle', 'intense'],
  use: 'combat, boss wave, countdown',
  key: 'D minor',
  bpm: 150,
  humanize: 0.001,
  master: { tone: 9000, drive: 2, duck: 0.6, reverb: 0.35, reverbTime: 1.6, drumTone: 10000 },
  kit: {
    kick: { from: 150, to: 45, sweep: 0.07, decay: 0.25, level: 1 },
    snare: { freq: 2200, level: 0.5, decay: 0.16, body: 220, bodyLevel: 0.3, late: 0 },
    hat: { freq: 8000, level: 0.09, decay: 0.03 },
  },
  instruments: {
    bass: {
      type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 500, filterEnv: 1400, filterDecay: 0.07, q: 2,
      env: [0.004, 0.15, 0.6, 0.06], level: 0.15,
    },
    stab: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1600, filterEnv: 1500, filterDecay: 0.15,
      env: [0.005, 0.3, 0.5, 0.12], level: 0.095, reverb: 0.25, duck: true,
    },
    lead: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }, { wave: 'square', octave: -1, gain: 0.3 }], cutoff: 3200,
      env: [0.01, 0.3, 0.8, 0.12], level: 0.16, vibrato: { rate: 6, depth: 0.006, delay: 0.18 }, echo: 0.3, reverb: 0.25, gate: 0.9,
    },
    arp: { type: 'synth', wave: 'pulse25', env: [0.003, 0.1, 0.5, 0.05], level: 0.135, echo: 0.25, pan: -0.3 },
  },
  chords: {
    Dm: ['D2', 'D4', 'F4', 'A4'],
    Bb: ['Bb1', 'D4', 'F4', 'Bb4'],
    C: ['C2', 'E4', 'G4', 'C5'],
    Gm: ['G1', 'D4', 'G4', 'Bb4'],
    A: ['A1', 'C#4', 'E4', 'A4'],
  },
  sections: [
    { name: 'build', bars: 4, prog: ['Dm'], parts: { bass: BASS, arp: ARP }, drums: { kick: DRUMS.kick, hat: DRUMS.hat }, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { bass: BASS, stab: STAB, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
    { name: 'surge', bars: 8, prog: PROG_B, parts: { bass: BASS, stab: STAB, arp: ARP, lead: { notes: SURGE } }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { bass: BASS, stab: STAB, arp: ARP, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
    { name: 'breath', bars: 4, prog: PROG_A, parts: { stab: { comp: [[0, 14, 0.7]] }, arp: ARP }, drums: { hat: 'x...x...x...x...' }, fill: { snare: 'x...x...x.x.XxXX', kick: 'X...X...X...X...' } },
  ],
};
