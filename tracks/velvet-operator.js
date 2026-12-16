// Velvet Operator — smooth quiet-storm groove in D minor: a running funk bass written note by note, dry cut-up guitar, Rhodes pads and an original saxophone-style tune on top. A style study; the melody and changes are new.

const KEYS = { comp: [[0, 8, 0.75], [8, 8, 0.65]], strum: 0.012 };
const GTR = { comp: [[2, 1, 0.8], [5, 1, 0.55], [7, 1, 0.7], [10, 1, 0.8], [13, 1, 0.55], [15, 1, 0.6]], strum: 0.008 };
const BASS = [
  [[0, 'D2', 3], [4, 'D3', 1], [6, 'C3', 1], [7, 'A2', 1], [8, 'F2', 3], [12, 'A2', 2], [14, 'C3', 2]],
  [[0, 'Bb1', 3], [4, 'Bb2', 1], [6, 'A2', 1], [7, 'F2', 1], [8, 'D2', 3], [12, 'F2', 2], [14, 'A2', 2]],
  [[0, 'G1', 3], [4, 'G2', 1], [6, 'F2', 1], [7, 'D2', 1], [8, 'Bb1', 3], [12, 'D2', 2], [14, 'F2', 2]],
  [[0, 'A1', 3], [4, 'A2', 1], [6, 'G2', 1], [7, 'E2', 1], [8, 'C#2', 3], [12, 'E2', 2], [14, 'G2', 2]],
];
const SAX = [
  [[2, 'A4', 3], [6, 'D5', 2], [8, 'F5', 6], [14, 'E5', 2]],
  [[0, 'D5', 4], [4, 'C5', 2], [6, 'A4', 2], [8, 'F4', 8]],
  [[2, 'Bb4', 3], [6, 'D5', 2], [8, 'G5', 4], [12, 'F5', 4]],
  [[0, 'E5', 6], [6, 'C#5', 2], [8, 'A4', 4], [14, 'G4', 2]],
];
const SAX2 = [
  [[0, 'F5', 4], [4, 'A5', 4], [8, 'G5', 2], [10, 'F5', 2], [12, 'D5', 4]],
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'A5', 6], [10, 'G5', 2], [12, 'F5', 4]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'A5', 2], [10, 'G5', 2], [12, 'D5', 4]],
  [[0, 'C#5', 4], [4, 'E5', 4], [8, 'A5', 6], [14, 'G5', 2]],
];
const GROOVE = { kick: 'X.....x..x.x....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.xo', clap: '................' };
const FILL = { snare: '....X.....X.xxxx' };
const PROG = ['Dm9', 'Bbmaj9', 'Gm9', 'A7'];

export default {
  id: 'velvet-operator',
  title: 'Velvet Operator',
  mood: ['lofi', 'quiet-storm'],
  use: 'night drive, hotel lounge, slick heist planning, late radio',
  key: 'D minor',
  bpm: 116,
  swing: 0.12,
  humanize: 0.008,
  master: { crackle: 0, tone: 7500, drive: 1.1, duck: 0.15, reverb: 0.4, reverbTime: 1.7, echoSteps: 3, drumTone: 8000 },
  kit: {
    kick: { from: 110, to: 50, sweep: 0.07, decay: 0.26, level: 0.8 },
    snare: { freq: 2400, q: 0.6, level: 0.38, decay: 0.13, body: 200, bodyLevel: 0.18, late: 0.006 },
    hat: { freq: 7500, level: 0.08, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.1, indexDecay: 0.5, decay: 1.2, sustain: 0.3, release: 0.4, level: 0.15, tremolo: 0.15, tremoloRate: 4, reverb: 0.35, duck: true },
    gtr: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.2, detune: 7 }], cutoff: 1900, filterEnv: 1500, filterDecay: 0.05, env: [0.003, 0.12, 0.1, 0.06], level: 0.34, reverb: 0.25, echo: 0.2, gate: 0.9 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'sine' }], cutoff: 600, filterEnv: 500, filterDecay: 0.08, env: [0.005, 0.2, 0.55, 0.06], level: 0.15, dist: 1.2 },
    sax: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.25, detune: 4 }], cutoff: 1500, filterEnv: 700, filterDecay: 0.25, env: [0.05, 0.2, 0.75, 0.2], level: 0.3, vibrato: { rate: 5.2, depth: 0.008, delay: 0.35 }, breath: { level: 0.05, freq: 2.5, q: 2 }, glide: { from: -1, time: 0.06 }, reverb: 0.4, echo: 0.2, gate: 0.92 },
  },
  chords: {
    Dm9: ['D2', 'C4', 'E4', 'F4', 'A4'],
    Bbmaj9: ['Bb1', 'A3', 'C4', 'D4', 'F4'],
    Gm9: ['G1', 'F3', 'A3', 'Bb3', 'D4'],
    A7: ['A1', 'G3', 'C#4', 'E4', 'A4'],
  },
  sections: [
    { name: 'lounge', bars: 4, prog: PROG, parts: { keys: KEYS } },
    { name: 'groove in', bars: 8, prog: PROG, parts: { keys: KEYS, gtr: GTR, bass: { notes: BASS } }, drums: GROOVE, fill: FILL },
    { name: 'tune', bars: 8, prog: PROG, parts: { keys: KEYS, gtr: GTR, bass: { notes: BASS }, sax: { notes: SAX } }, drums: GROOVE, fill: FILL },
    { name: 'tune, higher', bars: 8, prog: PROG, parts: { keys: KEYS, gtr: GTR, bass: { notes: BASS }, sax: { notes: SAX2 } }, drums: GROOVE, fill: FILL },
    { name: 'tune, again', bars: 8, prog: PROG, parts: { keys: KEYS, gtr: GTR, bass: { notes: BASS }, sax: { notes: SAX } }, drums: GROOVE, fill: FILL },
    { name: 'fade', bars: 4, prog: PROG, parts: { keys: KEYS, bass: { notes: BASS } } },
  ],
};
