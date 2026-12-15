// Rice Moon Lam — a slow mor lam (lam toei / lam ploen style): the khaen carries the drone and a flowing melody over
// a gentle ching-chap, with phin ornaments and a soft bass, on a D minor pentatonic. Original tune.

const KHAEN = { comp: [[0, 8, 0.8], [8, 8, 0.7]] };
const DRONE = { notes: [[[0, 'D3', 16, 0.7], [0, 'A3', 16, 0.6]]] };
const PHIN = { arp: '0.1.2.1.0.1.2.3.', len: 1.5, octave: 1 };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 6, 0.8]] };
const SOFT = { hat: 'O...x...O...x...', tom: 'l.......m.......', kick: 'x.......x.......' };

const KHAEN_LINE = [
  [[0, 'A4', 4], [4, 'C5', 2], [6, 'D5', 2], [8, 'F5', 4], [12, 'D5', 4]],
  [[0, 'C5', 4], [4, 'A4', 4], [8, 'G4', 8]],
  [[0, 'D5', 4], [4, 'F5', 2], [6, 'G5', 2], [8, 'A5', 6], [14, 'G5', 2]],
  [[0, 'F5', 4], [4, 'D5', 4], [8, 'C5', 2], [10, 'D5', 2], [12, 'A4', 4]],
];
const PROG = ['Dm', 'C', 'Dm', 'Am'];

export default {
  id: 'rice-moon-lam',
  title: 'Rice Moon Lam',
  mood: ['mor lam', 'isan', 'slow'],
  use: 'night paddy fields, quiet village, emotional Isan scene',
  key: 'D minor pentatonic',
  bpm: 88,
  humanize: 0.008,
  master: { tone: 7500, drive: 1.1, duck: 0, reverb: 0.6, reverbTime: 2.6, echoSteps: 3, echoFeedback: 0.3, drumTone: 7500 },
  kit: {
    kick: { from: 90, to: 48, sweep: 0.08, decay: 0.3, level: 0.5 },
    hat: { freq: 6000, level: 0.1, decay: 0.03, open: 0.35 },
    tom: { from: 130, to: 85, decay: 0.3, level: 0.4, skin: 0.15 },
  },
  instruments: {
    khaen: { type: 'synth', oscs: [{ wave: 'pulse25' }, { wave: 'sawtooth', gain: 0.3, detune: 6 }], cutoff: 1700, q: 3, env: [0.06, 0.3, 0.85, 0.2], level: 0.3, vibrato: { rate: 4.8, depth: 0.004, delay: 0.3 }, reverb: 0.5, gate: 0.97, pan: 0.1 },
    drone: { type: 'synth', oscs: [{ wave: 'pulse25' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 1000, q: 3, env: [0.5, 0.5, 0.9, 0.8], level: 0.11 },
    phin: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', detune: 7 }], cutoff: 2200, filterEnv: 4000, filterDecay: 0.04, q: 2.5, env: [0.001, 0.3, 0.15, 0.2], level: 0.26, echo: 0.2, reverb: 0.4, pan: -0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 450, env: [0.02, 0.5, 0.6, 0.3], level: 0.2 },
  },
  chords: {
    Dm: ['D2', 'D3', 'F3', 'A3'],
    C: ['C2', 'C3', 'E3', 'G3'],
    Am: ['A1', 'A2', 'C3', 'E3'],
  },
  sections: [
    { name: 'moonrise', bars: 4, prog: PROG, parts: { khaen: KHAEN, drone: DRONE } },
    { name: 'lam', bars: 8, prog: PROG, parts: { khaen: KHAEN, drone: DRONE, bass: BASS, phin: PHIN } , drums: SOFT },
    { name: 'khaen sings', bars: 8, prog: PROG, parts: { khaen: KHAEN_LINE.length ? { notes: KHAEN_LINE } : KHAEN, drone: DRONE, bass: BASS, phin: PHIN }, drums: SOFT },
  ],
};
