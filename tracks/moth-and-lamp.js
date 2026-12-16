// Moth and Lamp — lofi in D major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a vibes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Dmaj9', 'Bm9', 'Gmaj9', 'A9'];
const PROG_B = ['Gmaj9', 'A9', 'Gbm7', 'Bm9', 'Em9', 'A9', 'Dmaj9', 'A9'];

const THEME = [
  [[0, 'D5', 2], [2, 'Gb5', 2], [4, 'E5', 4], [8, 'Gb5', 4], [12, 'Gb5', 4]],
  [[0, 'Gb5', 4], [4, 'A5', 4], [8, 'A5', 8]],
  [[0, 'G5', 4], [4, 'Gb5', 2], [6, 'D5', 2], [8, 'D5', 8]],
  [[0, 'Db5', 6], [6, 'D5', 2], [8, 'Db5', 8]],
];
const BRIDGE = [
  [[0, 'G5', 4], [4, 'A5', 4], [8, 'B5', 8]],
  [[0, 'A5', 2], [2, 'Gb5', 2], [4, 'G5', 4], [8, 'Gb5', 4], [12, 'E5', 4]],
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'B4', 2], [8, 'A4', 8]],
  [[0, 'B4', 4], [4, 'D5', 4], [8, 'B4', 4], [12, 'B4', 4]],
  [[0, 'B4', 4], [4, 'D5', 2], [6, 'Db5', 2], [8, 'D5', 8]],
  [[0, 'Db5', 4], [4, 'D5', 4], [8, 'E5', 4], [12, 'E5', 4]],
  [[0, 'D5', 4], [4, 'Gb5', 4], [8, 'Gb5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'E5', 8]],
];

export default {
  id: 'moth-and-lamp',
  title: 'Moth and Lamp',
  mood: ['lofi', 'gentle'],
  use: 'quiet night scene, camp, bug-catching',
  key: 'D major',
  bpm: 75,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.45, tone: 4800, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.12, env: [0.004, 0.9, 0.25, 0.3], level: 0.34, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Dmaj9: ['D2', 'Gb3', 'A3', 'Db4', 'E4'],
    Bm9: ['B1', 'D3', 'Gb3', 'A3', 'Db4'],
    Gmaj9: ['G1', 'B3', 'D4', 'Gb4', 'A4'],
    A9: ['A1', 'Db4', 'E4', 'G4', 'B4'],
    Gbm7: ['Gb2', 'A3', 'Db4', 'E4'],
    Em9: ['E2', 'G3', 'B3', 'D4', 'Gb4'],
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
