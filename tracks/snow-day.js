// Snow Day — lofi in Ab major: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a musicbox melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Abmaj9', 'Fm9', 'Dbmaj9', 'Eb9'];
const PROG_B = ['Dbmaj9', 'Eb9', 'Abmaj9', 'Fm9', 'Bbm7', 'Eb9', 'Dbmaj9', 'Eb9'];

const THEME = [
  [[0, 'C6', 4], [4, 'Eb6', 4], [8, 'Ab5', 8]],
  [[0, 'F6', 4], [4, 'C6', 4], [8, 'Ab5', 8]],
  [[0, 'Db6', 4], [4, 'Ab5', 4], [8, 'F5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'Eb6', 8]],
];
const BRIDGE = [
  [[0, 'F5', 4], [4, 'Ab5', 4], [8, 'Db6', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'Db6', 8]],
  [[0, 'Eb5', 4], [4, 'C6', 4], [8, 'Ab5', 8]],
  [[0, 'C6', 4], [4, 'Ab5', 4], [8, 'F5', 8]],
  [[0, 'F5', 4], [4, 'Db6', 4], [8, 'Ab5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'F5', 8]],
  [[0, 'Db6', 4], [4, 'Ab5', 4], [8, 'F5', 8]],
  [[0, 'Eb6', 8], [8, 'Bb5', 8]],
];

export default {
  id: 'snow-day',
  title: 'Snow Day',
  mood: ['lofi', 'hushed'],
  use: 'winter village, day off, pillow-fort menu',
  key: 'Ab major',
  bpm: 70,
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
    lead: { type: 'epiano', ratio: 5, index: 0.6, decay: 0.9, sustain: 0.1, release: 0.7, level: 0.3, reverb: 0.6, echo: 0.35, duck: true },
  },
  chords: {
    Abmaj9: ['Ab1', 'G3', 'Bb3', 'C4', 'Eb4'],
    Fm9: ['F1', 'Eb3', 'Ab3', 'C4', 'G4'],
    Dbmaj9: ['Db2', 'F3', 'Ab3', 'C4', 'Eb4'],
    Eb9: ['Eb2', 'Db3', 'G3', 'Bb3', 'F4'],
    Bbm7: ['Bb1', 'Ab3', 'Db4', 'F4', 'Ab4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG_A, parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS }, drums: DRUMS, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
    { name: 'bridge', bars: 8, prog: PROG_B, parts: { keys: KEYS, bass: BASS, lead: { notes: BRIDGE } }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { keys: KEYS, bass: BASS, lead: { notes: THEME, octave: 1 } }, drums: DRUMS, fill: FILL },
    { name: 'outro', bars: 4, prog: PROG_A, parts: { keys: KEYS, bass: BASS } },
  ],
};
