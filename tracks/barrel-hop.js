// Barrel Hop — polka in Bb: oom-pah tuba and off-beat chords, a clarinet-and-accordion tune, a bright snare.

const OOM = { line: [[0, 0, 2, 1], [8, 7, 2, 0.9]] };
const PAH = { comp: [[4, 2, 0.8], [12, 2, 0.8]] };
const DRUMS = { kick: 'X.......X.......', snare: '....x.......x..x', crash: '................' };

const TUNE = [
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'Bb5', 2], [6, 'F5', 2], [8, 'D5', 2], [10, 'F5', 2], [12, 'Bb5', 4]],
  [[0, 'C6', 2], [2, 'A5', 2], [4, 'F5', 2], [6, 'A5', 2], [8, 'C6', 4], [12, 'Eb6', 4]],
  [[0, 'D6', 2], [2, 'C6', 2], [4, 'Bb5', 2], [6, 'A5', 2], [8, 'G5', 2], [10, 'F5', 2], [12, 'Eb5', 2], [14, 'C5', 2]],
  [[0, 'D5', 4], [4, 'F5', 2], [6, 'Eb5', 2], [8, 'D5', 4], [12, 'Bb4', 4]],
];
const PROG = ['Bb', 'F7', 'F7', 'Bb'];

export default {
  id: 'barrel-hop',
  title: 'Barrel Hop',
  mood: ['polka', 'silly'],
  use: 'beer hall, village fair, comedy chase',
  key: 'Bb major',
  bpm: 124,
  humanize: 0.004,
  master: { tone: 8500, drive: 1.1, duck: 0, reverb: 0.35, reverbTime: 1.4, drumTone: 8000 },
  kit: {
    kick: { from: 90, to: 48, sweep: 0.06, decay: 0.25, level: 0.7 },
    snare: { freq: 2600, q: 1.5, level: 0.4, decay: 0.08, body: 260, bodyLevel: 0.15, late: 0 },
  },
  instruments: {
    tuba: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 500, filterEnv: 400, filterDecay: 0.1, env: [0.02, 0.2, 0.5, 0.08], level: 0.3 },
    pah: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'square', detune: 6, gain: 0.5 }], cutoff: 2000, env: [0.005, 0.1, 0.3, 0.05], level: 0.32, tremolo: 0.2, tremoloRate: 6, pan: -0.2 },
    clarinet: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'triangle', gain: 0.5 }], cutoff: 2200, env: [0.02, 0.2, 0.85, 0.08], level: 0.2, vibrato: { rate: 5.5, depth: 0.005, delay: 0.3 }, reverb: 0.3, gate: 0.88, pan: 0.2 },
  },
  chords: {
    Bb: ['Bb1', 'D4', 'F4', 'Bb4'],
    F7: ['F1', 'Eb4', 'F4', 'A4'],
  },
  sections: [
    { name: 'oom-pah', bars: 4, prog: PROG, parts: { tuba: OOM, pah: PAH }, drums: DRUMS },
    { name: 'tune', bars: 8, prog: PROG, parts: { tuba: OOM, pah: PAH, clarinet: { notes: TUNE } }, drums: DRUMS },
    { name: 'tune, up', bars: 8, prog: PROG, parts: { tuba: OOM, pah: PAH, clarinet: { notes: TUNE, octave: 1 } }, drums: { ...DRUMS, crash: ['X...............', '................', '................', '................'] } },
  ],
};
