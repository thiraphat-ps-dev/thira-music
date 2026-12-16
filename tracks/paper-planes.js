// Paper Planes — lofi in G major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a guitar melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Gmaj7', 'Em9', 'Cmaj9', 'D9'];
const PROG_B = ['Am9', 'D9', 'Gmaj7', 'Em9', 'Am9', 'D9', 'Cmaj9', 'D9'];

const THEME = [
  [[0, 'B4', 2], [2, 'D5', 2], [4, 'G5', 4], [10, 'F#5', 2], [12, 'D5', 4]],
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'B4', 2], [8, 'G4', 8]],
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'B5', 4], [8, 'A5', 4], [12, 'G5', 4]],
  [[0, 'F#5', 4], [4, 'E5', 4], [8, 'D5', 8]],
];
const BRIDGE = [
  [[0, 'C5', 4], [4, 'E5', 4], [8, 'A5', 8]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'C6', 4], [12, 'A5', 4]],
  [[0, 'B5', 4], [4, 'A5', 2], [6, 'G5', 2], [8, 'D5', 8]],
  [[0, 'E5', 4], [4, 'G5', 4], [8, 'B4', 8]],
  [[0, 'E5', 2], [2, 'A5', 2], [4, 'C6', 4], [8, 'B5', 8]],
  [[0, 'A5', 4], [4, 'F#5', 4], [8, 'D5', 4], [12, 'E5', 4]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'C5', 8]],
  [[0, 'D5', 4], [4, 'F#5', 4], [8, 'A5', 8]],
];

export default {
  id: 'paper-planes',
  title: 'Paper Planes',
  mood: ['lofi', 'sunny'],
  use: 'daydreaming, study break, loading screen',
  key: 'G major',
  bpm: 80,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.35, tone: 5200, drive: 1.4, duck: 0.4, reverb: 0.5, reverbTime: 2, echoSteps: 3, drumTone: 6500 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.31, vibrato: { rate: 4.8, depth: 0.003, delay: 0.4 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Gmaj7: ['G1', 'B3', 'D4', 'F#4', 'A4'],
    Em9: ['E2', 'G3', 'B3', 'D4', 'F#4'],
    Cmaj9: ['C2', 'E3', 'G3', 'B3', 'D4'],
    D9: ['D2', 'F#3', 'A3', 'C4', 'E4'],
    Am9: ['A1', 'G3', 'C4', 'E4', 'B4'],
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
