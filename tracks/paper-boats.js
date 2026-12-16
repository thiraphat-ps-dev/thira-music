// Paper Boats — lofi in E minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a flute melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Em9', 'Cmaj9', 'Am9', 'B7b9'];
const PROG_B = ['Gmaj7', 'D9', 'Cmaj9', 'B7b9', 'Em9', 'Am9', 'Gmaj7', 'B7b9'];

const THEME = [
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'G5', 4], [12, 'G5', 4]],
  [[0, 'G5', 4], [4, 'A5', 4], [8, 'Gb5', 4], [12, 'G5', 4]],
  [[0, 'G5', 6], [6, 'Gb5', 2], [8, 'E5', 8]],
  [[0, 'Gb5', 4], [4, 'D5', 4], [8, 'B4', 8]],
];
const BRIDGE = [
  [[0, 'Gb5', 2], [2, 'A5', 2], [4, 'G5', 4], [8, 'E5', 4], [12, 'Gb5', 4]],
  [[0, 'Gb5', 6], [6, 'A5', 2], [8, 'A5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'C5', 4], [12, 'C5', 4]],
  [[0, 'B4', 4], [4, 'C5', 4], [8, 'B4', 8]],
  [[0, 'B4', 2], [2, 'G4', 2], [4, 'B4', 4], [8, 'G4', 4], [12, 'G4', 4]],
  [[0, 'G4', 4], [4, 'G4', 4], [8, 'G4', 8]],
  [[0, 'G4', 6], [6, 'G4', 2], [8, 'G4', 8]],
  [[0, 'A4', 4], [4, 'G4', 2], [6, 'A4', 2], [8, 'A4', 8]],
];

export default {
  id: 'paper-boats',
  title: 'Paper Boats',
  mood: ['lofi', 'drifting'],
  use: 'rain puddles, quiet river, childhood scene',
  key: 'E minor',
  bpm: 73,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.6, tone: 4500, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.167, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, reverb: 0.4, echo: 0.12, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Em9: ['E2', 'G3', 'B3', 'D4', 'Gb4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    Am9: ['A1', 'C4', 'E4', 'G4', 'B4'],
    B7b9: ['B1', 'Eb3', 'Gb3', 'A3', 'C4'],
    Gmaj7: ['G1', 'B3', 'D4', 'Gb4'],
    D9: ['D2', 'Gb3', 'A3', 'C4', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE, octave: -1 }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME }, pad: PAD }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};
