// Winter Kitchen — lofi in C minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a rhodes melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: ['X.......X.x.....', 'X.....x.X.......'], snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { kick: 'X.......X.x.x...', snare: '....X.......X.xx' };

const PROG_A = ['Cm9', 'Fm9', 'Bb9', 'Ebmaj9'];
const PROG_B = ['Abmaj9', 'G7b9', 'Cm9', 'Fm9', 'Ebmaj9', 'Bb9', 'Abmaj7', 'G7b9'];

const THEME = [
  [[0, 'Eb5', 4], [4, 'D5', 2], [6, 'Eb5', 2], [8, 'Eb5', 8]],
  [[0, 'Eb5', 4], [4, 'F5', 4], [8, 'Eb5', 4], [12, 'Eb5', 4]],
  [[0, 'D5', 4], [4, 'Bb4', 2], [6, 'G4', 2], [8, 'Ab4', 8]],
  [[0, 'G4', 2], [2, 'G4', 2], [4, 'G4', 4], [8, 'Bb4', 4], [12, 'Bb4', 4]],
];
const BRIDGE = [
  [[0, 'G5', 2], [2, 'Eb5', 2], [4, 'D5', 4], [8, 'Eb5', 4], [12, 'Eb5', 4]],
  [[0, 'D5', 4], [4, 'Eb5', 4], [8, 'G5', 4], [12, 'G5', 4]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'Ab5', 4], [12, 'Bb5', 4]],
  [[0, 'C6', 4], [4, 'C6', 2], [6, 'C6', 2], [8, 'C6', 8]],
  [[0, 'Bb5', 6], [6, 'C6', 2], [8, 'Bb5', 8]],
  [[0, 'Bb5', 2], [2, 'Ab5', 2], [4, 'G5', 4], [8, 'Bb5', 4], [12, 'Ab5', 4]],
  [[0, 'G5', 4], [4, 'Eb5', 4], [8, 'Eb5', 8]],
  [[0, 'D5', 6], [6, 'Eb5', 2], [8, 'D5', 8]],
];

export default {
  id: 'winter-kitchen',
  title: 'Winter Kitchen',
  mood: ['lofi', 'cozy'],
  use: 'snowed-in home, cooking scene, warm hub',
  key: 'C minor',
  bpm: 70,
  swing: 0.19,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.55, tone: 4400, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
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
    Cm9: ['C2', 'Eb3', 'G3', 'Bb3', 'D4'],
    Fm9: ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    Bb9: ['Bb1', 'D3', 'F3', 'Ab3', 'C4'],
    Ebmaj9: ['Eb2', 'G3', 'Bb3', 'D4', 'F4'],
    Abmaj9: ['Ab1', 'C4', 'Eb4', 'G4', 'Bb4'],
    G7b9: ['G1', 'B3', 'D4', 'F4', 'Ab4'],
    Abmaj7: ['Ab1', 'C4', 'Eb4', 'G4'],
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
