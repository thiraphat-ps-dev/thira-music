// Last Train Glow — lofi in C minor: dusty Rhodes ninths, a heavy swung beat, vinyl crackle and a sax melody.

const KEYS = { comp: [[0, 7, 0.9], [8, 3, 0.55], [12, 4, 0.6]], strum: 0.022 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 3, 0.7], [12, 0, 3, 0.85]] };
const DRUMS = { kick: 'X.........x.....', snare: '........X.......', hat: 'x...x...x...x.x.' };
const FILL = { kick: 'X.........x.x...', snare: '........X.....xo' };

const PROG_A = ['Cm9', 'Abmaj9', 'Fm9', 'G7b9'];
const PROG_B = ['Ebmaj7', 'Bb13', 'Abmaj9', 'G7b9', 'Cm9', 'Fm9', 'Ebmaj7', 'G7b9'];

const THEME = [
  [[0, 'G4', 6], [6, 'Bb4', 2], [8, 'C5', 8]],
  [[0, 'Eb5', 4], [4, 'C5', 4], [8, 'Ab4', 8]],
  [[0, 'F5', 4], [4, 'Eb5', 2], [6, 'C5', 2], [8, 'Ab4', 8]],
  [[0, 'B4', 4], [4, 'D5', 4], [8, 'G5', 8]],
];
const BRIDGE = [
  [[0, 'Bb4', 4], [4, 'D5', 4], [8, 'G5', 8]],
  [[0, 'F5', 4], [4, 'D5', 4], [8, 'Bb4', 8]],
  [[0, 'Eb5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'D5', 4], [4, 'B4', 4], [8, 'Ab5', 8]],
  [[0, 'G5', 4], [4, 'Eb5', 4], [8, 'C5', 8]],
  [[0, 'C5', 4], [4, 'Ab5', 4], [8, 'F5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'D6', 8]],
  [[0, 'B5', 8], [8, 'G5', 8]],
];

export default {
  id: 'last-train-glow',
  title: 'Last Train Glow',
  mood: ['lofi', 'nostalgic'],
  use: 'night commute, city credits, wistful scene',
  key: 'C minor',
  bpm: 78,
  swing: 0.19,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.5, tone: 4600, drive: 1.5, duck: 0.45, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 105, to: 46, sweep: 0.08, decay: 0.32, level: 0.9 },
    snare: { freq: 1600, q: 0.7, level: 0.4, decay: 0.16, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 4500, level: 0.1, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.6, sustain: 0.3, release: 0.4, level: 0.115, tremolo: 0.2, tremoloRate: 3.5, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.15 },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.45 }], cutoff: 1300, q: 1.2, env: [0.08, 0.3, 0.8, 0.25], level: 0.14, vibrato: { rate: 4.8, depth: 0.007, delay: 0.35 }, reverb: 0.55, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }], cutoff: 900, env: [0.8, 1, 0.8, 1.2], level: 0.05, reverb: 0.5, duck: true },
  },
  chords: {
    Cm9: ['C2', 'Eb3', 'G3', 'Bb3', 'D4'],
    Abmaj9: ['Ab1', 'C4', 'Eb4', 'G4', 'Bb4'],
    Fm9: ['F1', 'Ab3', 'C4', 'Eb4', 'G4'],
    G7b9: ['G1', 'F3', 'B3', 'D4', 'Ab4'],
    Ebmaj7: ['Eb2', 'D3', 'G3', 'Bb3', 'D4'],
    Bb13: ['Bb1', 'Ab3', 'D4', 'F4', 'G4'],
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
