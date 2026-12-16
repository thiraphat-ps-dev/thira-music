// Bedroom Window — lofi in Db major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a musicbox melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Dbmaj9', 'Bbm9', 'Gbmaj9', 'Ab9'];
const PROG_B = ['Gbmaj9', 'Ab9', 'Dbmaj9', 'Bbm9', 'Ebm7', 'Ab9', 'Gbmaj9', 'Ab9'];

const THEME = [
  [[0, 'F5', 4], [4, 'Ab5', 4], [8, 'C6', 8]],
  [[0, 'Db6', 4], [4, 'Ab5', 4], [8, 'F5', 8]],
  [[0, 'Bb5', 4], [4, 'Ab5', 2], [6, 'F5', 2], [8, 'Db5', 8]],
  [[0, 'Eb5', 4], [4, 'Gb5', 4], [8, 'Bb5', 8]],
];
const BRIDGE = [
  [[0, 'Bb4', 4], [4, 'Db5', 4], [8, 'Gb5', 8]],
  [[0, 'Eb5', 4], [4, 'C5', 4], [8, 'Gb5', 8]],
  [[0, 'F5', 4], [4, 'Ab5', 4], [8, 'Db6', 8]],
  [[0, 'Db6', 4], [4, 'Ab5', 4], [8, 'F5', 8]],
  [[0, 'Gb5', 4], [4, 'Bb5', 4], [8, 'Eb6', 8]],
  [[0, 'Eb5', 4], [4, 'C5', 4], [8, 'Ab5', 8]],
  [[0, 'Bb5', 4], [4, 'Gb5', 4], [8, 'Db5', 8]],
  [[0, 'Eb5', 8], [8, 'C6', 8]],
];

export default {
  id: 'bedroom-window',
  title: 'Bedroom Window',
  mood: ['lofi', 'dreamy'],
  use: 'sleepy scene, pillow-fort menu, late evening',
  key: 'Db major',
  bpm: 68,
  swing: 0.17,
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
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.244, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Dbmaj9: ['Db2', 'F3', 'Ab3', 'C4', 'Eb4'],
    Bbm9: ['Bb1', 'Db4', 'F4', 'Ab4', 'C5'],
    Gbmaj9: ['Gb1', 'Bb3', 'Db4', 'F4', 'Ab4'],
    Ab9: ['Ab1', 'Gb3', 'C4', 'Eb4', 'Bb4'],
    Ebm7: ['Eb2', 'Db3', 'Gb3', 'Bb3', 'Db4'],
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
