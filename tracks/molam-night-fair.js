// Mor Lam Night Fair — an original dance tune in the style of mor lam sing: khaen (free-reed mouth organ) chords
// with a constant drone, a fast phin riff, a singing lead with turns, pumping bass and a ching-chap four-on-the-floor.

const KHAEN = { comp: [[0, 3, 0.9], [4, 3, 0.7], [8, 3, 0.9], [12, 3, 0.7]] };
const DRONE = { notes: [[[0, 'A3', 16, 0.8], [0, 'E4', 16, 0.7]]] };
const PHIN = { arp: '0123210301232103', len: 0.9, octave: 1 };
const BASS = { line: '0.0.7.0.0.0.7.0.', len: 1.2 };
const BEAT = { kick: 'X...X...X...X...', snare: '....X.......X...', hat: 'O.x.O.x.O.x.O.x.', tom: '........l..m.m..' };
const FILL = { tom: '........l.l.mmhh', snare: '....X.......XxXX' };

const LAM = [
  [[0, 'E5', 2], [2, 'G5', 1], [3, 'A5', 5], [8, 'G5', 1], [9, 'E5', 1], [10, 'D5', 2], [12, 'E5', 4]],
  [[0, 'C5', 2], [2, 'D5', 2], [4, 'E5', 2], [6, 'D5', 1], [7, 'C5', 1], [8, 'A4', 8]],
  [[0, 'G4', 2], [2, 'A4', 2], [4, 'C5', 2], [6, 'D5', 2], [8, 'E5', 2], [10, 'D5', 1], [11, 'C5', 1], [12, 'D5', 4]],
  [[0, 'E5', 4], [4, 'D5', 1], [5, 'C5', 1], [6, 'A4', 10]],
  [[0, 'A5', 2], [2, 'A5', 1], [3, 'G5', 1], [4, 'A5', 4], [8, 'C6', 2], [10, 'A5', 2], [12, 'G5', 4]],
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'E5', 2], [6, 'D5', 2], [8, 'C5', 4], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'E5', 1], [9, 'D5', 1], [10, 'C5', 2], [12, 'D5', 4]],
  [[0, 'A4', 16]],
];
const PROG = ['Am', 'Am', 'G', 'Am', 'Am', 'C', 'G', 'Am'];

export default {
  id: 'molam-night-fair',
  title: 'Mor Lam Night Fair',
  mood: ['mor lam', 'isan', 'dance'],
  use: 'temple fair, festival stage, Thai party scene',
  key: 'A minor pentatonic',
  bpm: 142,
  humanize: 0.003,
  master: { tone: 9500, drive: 1.4, duck: 0.65, reverb: 0.35, reverbTime: 1.6, echoSteps: 3, echoFeedback: 0.25, drumTone: 11000 },
  kit: {
    kick: { from: 130, to: 45, sweep: 0.05, decay: 0.22, level: 0.8 },
    snare: { freq: 2000, q: 0.8, level: 0.36, decay: 0.14, body: 220, bodyLevel: 0.25, late: 0 },
    hat: { freq: 7000, level: 0.07, decay: 0.03, open: 0.3 },
    tom: { from: 150, to: 85, decay: 0.3, level: 0.5, skin: 0.15 },
  },
  instruments: {
    // khaen: reedy pulse through a soft bandpass-like lowpass, slight breath vibrato
    khaen: { type: 'synth', oscs: [{ wave: 'pulse25' }, { wave: 'sawtooth', gain: 0.3, detune: 6 }], cutoff: 1700, q: 3, env: [0.03, 0.2, 0.8, 0.08], level: 0.087, vibrato: { rate: 5, depth: 0.003, delay: 0.1 }, reverb: 0.3, duck: true },
    drone: { type: 'synth', oscs: [{ wave: 'pulse25' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 1200, q: 3, env: [0.1, 0.5, 0.9, 0.3], level: 0.063, duck: true },
    phin: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', detune: 7 }], cutoff: 2200, filterEnv: 4000, filterDecay: 0.04, q: 2.5, env: [0.001, 0.15, 0.15, 0.1], level: 0.165, pan: 0.3, echo: 0.15, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1.2 }], cutoff: 450, filterEnv: 700, filterDecay: 0.05, env: [0.003, 0.15, 0.7, 0.05], level: 0.12 },
    // the singer's line on a reedy lead with a wide, slow vibrato
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'pulse25', gain: 0.5 }], cutoff: 2600, q: 1.5, env: [0.02, 0.3, 0.85, 0.12], level: 0.235, vibrato: { rate: 5.5, depth: 0.012, delay: 0.2 }, reverb: 0.35, echo: 0.2, gate: 0.94 },
  },
  chords: {
    Am: ['A1', 'E3', 'A3', 'C4', 'E4'],
    G: ['G1', 'D3', 'G3', 'A3', 'D4'],
    C: ['C2', 'E3', 'G3', 'A3', 'C4'],
  },
  sections: [
    { name: 'khaen calls', bars: 4, prog: ['Am', 'Am', 'G', 'Am'], parts: { khaen: KHAEN, drone: DRONE } },
    { name: 'phin kicks in', bars: 8, prog: PROG, parts: { khaen: KHAEN, drone: DRONE, phin: PHIN, bass: BASS }, drums: BEAT, fill: FILL },
    { name: 'lam', bars: 8, prog: PROG, parts: { khaen: KHAEN, drone: DRONE, bass: BASS, lead: { notes: LAM } }, drums: BEAT, fill: FILL },
    { name: 'lam, everyone dancing', bars: 8, prog: PROG, parts: { khaen: KHAEN, drone: DRONE, phin: PHIN, bass: BASS, lead: { notes: LAM } }, drums: BEAT, fill: FILL },
    { name: 'khaen solo', bars: 4, prog: ['Am', 'C', 'G', 'Am'], parts: { khaen: { comp: [[0, 2, 1], [2, 2, 0.8], [4, 2, 1], [6, 2, 0.8], [8, 2, 1], [10, 2, 0.8], [12, 4, 1]] }, drone: DRONE, bass: BASS }, drums: BEAT, fill: FILL },
  ],
};
