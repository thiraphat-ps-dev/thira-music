// Quiet Arcade — lofi in Bb minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a guitar melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Bbm9', 'Ebm9', 'Ab9', 'Dbmaj9'];
const PROG_B = ['Gbmaj9', 'F7b9', 'Bbm9', 'Ebm9', 'Dbmaj9', 'Ab9', 'Gbmaj7', 'F7b9'];

const THEME = [
  [[0, 'F5', 2], [2, 'Gb5', 2], [4, 'Ab5', 4], [8, 'Gb5', 4], [12, 'Ab5', 4]],
  [[0, 'Gb5', 4], [4, 'F5', 2], [6, 'Eb5', 2], [8, 'Eb5', 8]],
  [[0, 'Eb5', 2], [2, 'Db5', 2], [4, 'C5', 4], [8, 'Eb5', 4], [12, 'Eb5', 4]],
  [[0, 'Db5', 4], [4, 'Eb5', 4], [8, 'Db5', 8]],
];
const BRIDGE = [
  [[0, 'Gb5', 6], [6, 'Ab5', 2], [8, 'Gb5', 8]],
  [[0, 'Eb5', 4], [4, 'Gb5', 4], [8, 'F5', 4], [12, 'F5', 4]],
  [[0, 'F5', 4], [4, 'Eb5', 4], [8, 'Gb5', 4], [12, 'F5', 4]],
  [[0, 'Gb5', 4], [4, 'F5', 4], [8, 'Ab5', 4], [12, 'Bb5', 4]],
  [[0, 'C6', 4], [4, 'Bb5', 2], [6, 'Gb5', 2], [8, 'F5', 8]],
  [[0, 'Eb5', 2], [2, 'Db5', 2], [4, 'F5', 4], [8, 'Gb5', 4], [12, 'Gb5', 4]],
  [[0, 'Gb5', 4], [4, 'Bb5', 4], [8, 'Gb5', 4], [12, 'Gb5', 4]],
  [[0, 'F5', 4], [4, 'Ab5', 2], [6, 'Gb5', 2], [8, 'F5', 8]],
];

export default {
  id: 'quiet-arcade',
  title: 'Quiet Arcade',
  mood: ['lofi', 'neon-lit'],
  use: 'arcade after closing, retro shop, idle hub',
  key: 'Bb minor',
  bpm: 76,
  swing: 0.2,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.6, tone: 4400, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }], cutoff: 1100, filterEnv: 900, filterDecay: 0.12, env: [0.004, 0.9, 0.25, 0.3], level: 0.29, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Bbm9: ['Bb1', 'Db4', 'F4', 'Ab4', 'C5'],
    Ebm9: ['Eb2', 'Gb3', 'Bb3', 'Db4', 'F4'],
    Ab9: ['Ab1', 'C4', 'Eb4', 'Gb4', 'Bb4'],
    Dbmaj9: ['Db2', 'F3', 'Ab3', 'C4', 'Eb4'],
    Gbmaj9: ['Gb2', 'Bb3', 'Db4', 'F4', 'Ab4'],
    F7b9: ['F2', 'A3', 'C4', 'Eb4', 'Gb4'],
    Gbmaj7: ['Gb2', 'Bb3', 'Db4', 'F4'],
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
