// Static Dreams — lofi in Eb minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a vibes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.....x...x.....', 'X.......x.x.....'], snare: '....X.......X...', hat: ['x.x.x.x.x.x.x.xo', 'x.x.x.x.x.x.x.x.'] };
const FILL = { kick: 'X.....x...xx....', snare: '....X.......X.xo' };

const PROG_A = ['Ebm9', 'Abm9', 'Db9', 'Gbmaj9'];
const PROG_B = ['Bmaj9', 'Bb7b9', 'Ebm9', 'Abm9', 'Gbmaj9', 'Db9', 'Bmaj7', 'Bb7b9'];

const THEME = [
  [[0, 'Gb5', 2], [2, 'Bb5', 2], [4, 'Gb5', 4], [8, 'Bb5', 4], [12, 'Bb5', 4]],
  [[0, 'B5', 4], [4, 'Ab5', 2], [6, 'F5', 2], [8, 'Gb5', 8]],
  [[0, 'F5', 4], [4, 'Eb5', 4], [8, 'F5', 4], [12, 'F5', 4]],
  [[0, 'F5', 4], [4, 'Db5', 4], [8, 'Db5', 8]],
];
const BRIDGE = [
  [[0, 'Gb5', 2], [2, 'Eb5', 2], [4, 'F5', 4], [8, 'Eb5', 4], [12, 'Eb5', 4]],
  [[0, 'F5', 6], [6, 'Gb5', 2], [8, 'F5', 8]],
  [[0, 'Gb5', 6], [6, 'Ab5', 2], [8, 'Gb5', 8]],
  [[0, 'Gb5', 4], [4, 'Bb5', 2], [6, 'B5', 2], [8, 'B5', 8]],
  [[0, 'Bb5', 2], [2, 'Ab5', 2], [4, 'Gb5', 4], [8, 'Eb5', 4], [12, 'F5', 4]],
  [[0, 'F5', 4], [4, 'Ab5', 4], [8, 'Ab5', 8]],
  [[0, 'B5', 6], [6, 'B5', 2], [8, 'B5', 8]],
  [[0, 'Bb5', 6], [6, 'B5', 2], [8, 'Bb5', 8]],
];

export default {
  id: 'static-dreams',
  title: 'Static Dreams',
  mood: ['lofi', 'sleepy'],
  use: 'bedtime scene, dream hub, night radio',
  key: 'Eb minor',
  bpm: 66,
  swing: 0.18,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.65, tone: 4200, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'epiano', ratio: 1, index: 0.35, indexDecay: 0.6, decay: 1.5, sustain: 0.35, release: 0.7, level: 0.22, tremolo: 0.2, tremoloRate: 3.8, reverb: 0.35, echo: 0.12, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Ebm9: ['Eb2', 'Gb3', 'Bb3', 'Db4', 'F4'],
    Abm9: ['Ab1', 'B3', 'Eb4', 'Gb4', 'Bb4'],
    Db9: ['Db2', 'F3', 'Ab3', 'B3', 'Eb4'],
    Gbmaj9: ['Gb2', 'Bb3', 'Db4', 'F4', 'Ab4'],
    Bmaj9: ['B1', 'Eb3', 'Gb3', 'Bb3', 'Db4'],
    Bb7b9: ['Bb1', 'D3', 'F3', 'Ab3', 'B3'],
    Bmaj7: ['B1', 'Eb3', 'Gb3', 'Bb3'],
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
