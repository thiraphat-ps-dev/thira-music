// Concrete Garden — half-time chillhop with a deep sine bass, bell-like keys and busy hats, in F# minor.

const COMP = { comp: [[0, 12, 0.8]], strum: 0.02 };
const BASS_A = [
  [[0, 'F#2', 10, 1], [12, 'E3', 3, 0.7]],
  [[0, 'D2', 10, 1], [12, 'C#3', 3, 0.7]],
  [[0, 'E2', 10, 1], [12, 'D3', 3, 0.7]],
  [[0, 'C#2', 10, 1], [12, 'B2', 3, 0.7]],
  [[0, 'F#2', 10, 1], [12, 'E3', 3, 0.7]],
  [[0, 'D2', 10, 1], [12, 'C#3', 3, 0.7]],
  [[0, 'E2', 10, 1], [12, 'D3', 3, 0.7]],
  [[0, 'C#2', 10, 1], [12, 'B2', 3, 0.7]],
];
const BASS_B = [
  [[0, 'F#2', 10, 1], [12, 'E3', 3, 0.7]],
  [[0, 'B1', 10, 1], [12, 'A2', 3, 0.7]],
  [[0, 'F#2', 10, 1], [12, 'E3', 3, 0.7]],
  [[0, 'B1', 10, 1], [12, 'A2', 3, 0.7]],
  [[0, 'F#2', 10, 1], [12, 'E3', 3, 0.7]],
  [[0, 'B1', 10, 1], [12, 'A2', 3, 0.7]],
  [[0, 'F#2', 10, 1], [12, 'E3', 3, 0.7]],
  [[0, 'B1', 10, 1], [12, 'A2', 3, 0.7]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_B = [
  [[0, 'A5', 3], [3, 'C#6', 3], [9, 'C#6', 3]],
  [[0, 'B5', 3], [3, 'C#6', 3], [6, 'B5', 3], [9, 'C#6', 3], [12, 'A5', 4]],
  [[2, 'F#5', 4], [8, 'A5', 6]],
  [[0, 'B5', 2], [2, 'C#6', 2], [4, 'A5', 4], [8, 'C#6', 8]],
  [[0, 'A5', 3], [3, 'G#5', 3], [6, 'B5', 2], [12, 'F#5', 4]],
  [[0, 'A5', 3], [8, 'F#5', 4], [12, 'D5', 4]],
  [[2, 'C#5', 4], [8, 'E5', 6]],
  [[0, 'D5', 6], [6, 'C#5', 2], [8, 'F#5', 8]],
];
const LEAD_A = [
  [[0, 'C#6', 4], [4, 'B5', 2], [8, 'C#6', 2], [10, 'B5', 2]],
  [[0, 'D6', 4], [6, 'E6', 2], [10, 'D6', 2], [12, 'C#6', 4]],
  [[2, 'B5', 4], [8, 'D6', 6]],
  [[0, 'C#6', 6], [6, 'B5', 2], [8, 'C#6', 8]],
  [[0, 'E6', 3], [3, 'D6', 3], [6, 'C#6', 3], [12, 'C#6', 4]],
  [[0, 'D6', 3], [3, 'C#6', 3], [9, 'C#6', 3], [12, 'A5', 4]],
  [[0, 'B5', 6]],
  [[0, 'C#6', 2], [2, 'A5', 2], [4, 'B5', 4], [8, 'C#6', 8]],
];
const GROOVE = { kick: 'X.....x.x.x.....', snare: '........X.......', hat: 'x.x.x.x.x.xxxxx.' };
const FILL = { snare: '........X.....xx' };
const SOFT = { hat: 'x.x.x.x.x.x.x.x.' };
const BRK = { hat: 'x.x.x.x.x.xxxxx.' };
const FULL = { kick: 'X.....x.x.x.....', snare: '........X.......', hat: 'x.x.x.x.x.xxxxx.' };

export default {
  id: 'concrete-garden',
  title: 'Concrete Garden',
  mood: ['lofi', 'chillhop'],
  use: 'city park, rooftop plants, walking hub',
  key: 'F# minor',
  bpm: 66,
  swing: 0.1,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.5, tone: 4479, drive: 1.72, duck: 0.43, reverb: 0.37, reverbTime: 2.08, drumTone: 7038, echoSteps: 3 },
  kit: {
    kick: { from: 110, to: 42, sweep: 0.07, decay: 0.38, level: 0.441 },
    snare: { freq: 1800, q: 0.6, level: 0.198, decay: 0.16, body: 200, bodyLevel: 0.18, late: 0.008 },
    hat: { freq: 8000, level: 0.04, decay: 0.03 },
    clap: { freq: 1500, level: 0.111, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.43, indexDecay: 0.3, decay: 0.9, sustain: 0.2, release: 0.3, level: 0.2, tremolo: 0.26, tremoloRate: 5.18, reverb: 0.3, duck: true },
    bass: { type: 'synth', wave: 'sine', env: [0.004, 0.9, 0.6, 0.3], level: 0.113, glide: { from: 7, time: 0.05 }, dist: 1.4 },
    lead: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.178, tremolo: 0.5, tremoloRate: 4.98, reverb: 0.5, echo: 0.25, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.1, tremolo: 0.1, tremoloRate: 0.3, reverb: 0.85, echo: 0.2 },
  },
  chords: {
    'F#m9': ['F#2', 'A3', 'C#4', 'E4', 'G#4'],
    'Dmaj7': ['D2', 'F#3', 'A3', 'C#4'],
    'E9': ['E2', 'G#3', 'B3', 'D4', 'F#4'],
    'C#7b9': ['C#2', 'F3', 'G#3', 'B3', 'D4'],
    'Bm9': ['B1', 'D4', 'F#4', 'A4', 'C#5'],
  },
  sections: [
    { name: 'mist', bars: 4, prog: ['F#m9', 'Dmaj7', 'E9', 'C#7b9'], parts: { keys: COMP, pad: PAD } },
    { name: 'verse', bars: 8, prog: ['F#m9', 'Dmaj7', 'E9', 'C#7b9', 'F#m9', 'Dmaj7', 'E9', 'C#7b9'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'hook', bars: 8, prog: ['F#m9', 'Bm9', 'F#m9', 'Bm9', 'F#m9', 'Bm9', 'F#m9', 'Bm9'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: GROOVE, fill: FILL },
    { name: 'verse, again', bars: 8, prog: ['F#m9', 'Dmaj7', 'E9', 'C#7b9', 'F#m9', 'Dmaj7', 'E9', 'C#7b9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'fade', bars: 4, prog: ['F#m9', 'Dmaj7', 'E9', 'C#7b9'], parts: { keys: COMP } },
  ],
};
