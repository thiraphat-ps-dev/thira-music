// Steel Furnace — industrial in D minor: distorted machine bass, metallic clangs, stomping kick and clap, a cold siren lead.

const MACHINE = { line: '0.00.0.00.00.0.3', len: 0.7 };
const CLANG = { notes: [[[4, 'G#5', 1], [12, 'D6', 1]], [[4, 'G#5', 1], [10, 'A5', 1], [12, 'D6', 1]]] };
const STOMP = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: 'xxXxxxXxxxXxxxXx' };
const SIREN = [
  [[0, 'D5', 8], [8, 'F5', 8]],
  [[0, 'E5', 8], [8, 'C#5', 8]],
];
const PROG = ['Dm', 'Dm', 'Bb', 'A'];

export default {
  id: 'steel-furnace',
  title: 'Steel Furnace',
  mood: ['industrial', 'grinding'],
  use: 'factory level, robot boss, boss rush',
  key: 'D minor',
  bpm: 128,
  humanize: 0,
  master: { tone: 9000, drive: 1.7, duck: 0.6, reverb: 0.35, reverbTime: 1.6, drumTone: 11000 },
  kit: {
    kick: { from: 150, to: 40, sweep: 0.04, decay: 0.22, level: 1 },
    clap: { freq: 1600, level: 0.5, decay: 0.15 },
    hat: { freq: 6000, level: 0.07, decay: 0.03 },
  },
  instruments: {
    machine: { volume: 0.235, type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', detune: 10 }], cutoff: 700, filterEnv: 1500, filterDecay: 0.05, q: 4, env: [0.002, 0.1, 0.5, 0.03], level: 0.25, dist: 5, cab: 3000, duck: true },
    clang: { type: 'epiano', ratio: 3.73, index: 2.5, decay: 0.4, sustain: 0.05, release: 0.4, level: 0.22, reverb: 0.4, echo: 0.3, pan: 0.3 },
    siren: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 2400, q: 3, env: [0.3, 0.5, 0.85, 0.5], level: 0.14, vibrato: { rate: 3, depth: 0.012, delay: 0.3 }, reverb: 0.5, duck: true },
  },
  chords: {
    Dm: ['D2', 'D3', 'F3', 'A3'],
    Bb: ['Bb1', 'D3', 'F3', 'Bb3'],
    A: ['A1', 'C#3', 'E3', 'A3'],
  },
  sections: [
    { name: 'ignite', bars: 4, prog: PROG, parts: { machine: MACHINE, clang: CLANG }, drums: { kick: STOMP.kick, hat: STOMP.hat } },
    { name: 'press', bars: 8, prog: PROG, parts: { machine: MACHINE, clang: CLANG, siren: { notes: SIREN } }, drums: STOMP },
    { name: 'press, harder', bars: 8, prog: PROG, parts: { machine: MACHINE, clang: CLANG, siren: { notes: SIREN, octave: 1 } }, drums: STOMP },
  ],
};
