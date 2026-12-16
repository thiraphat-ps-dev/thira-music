// Cracked Vinyl — boom-bap lofi: a chopped chord loop, heavy snare and a crunchy master, in E dorian.

const COMP = { comp: [[0, 1, 1], [3, 2, 0.7], [7, 1, 0.6], [10, 3, 0.9]], strum: 0 };
const BASS_A = [
  [[0, 'E2', 3, 1], [6, 'E2', 2, 0.8], [10, 'B2', 2, 0.7]],
  [[0, 'B1', 3, 1], [6, 'B1', 2, 0.8], [10, 'F#2', 2, 0.7]],
  [[0, 'E2', 3, 1], [6, 'E2', 2, 0.8], [10, 'B2', 2, 0.7]],
  [[0, 'B1', 3, 1], [6, 'B1', 2, 0.8], [10, 'F#2', 2, 0.7]],
  [[0, 'E2', 3, 1], [6, 'E2', 2, 0.8], [10, 'B2', 2, 0.7]],
  [[0, 'B1', 3, 1], [6, 'B1', 2, 0.8], [10, 'F#2', 2, 0.7]],
  [[0, 'E2', 3, 1], [6, 'E2', 2, 0.8], [10, 'B2', 2, 0.7]],
  [[0, 'B1', 3, 1], [6, 'B1', 2, 0.8], [10, 'F#2', 2, 0.7]],
];
const LEAD_A = [
  [[0, 'G4', 6], [8, 'B4', 8]],
  [[0, 'F#4', 6], [8, 'B4', 8]],
  [[0, 'G4', 6], [8, 'B4', 8]],
  [[0, 'F#4', 6], [6, 'E4', 2], [8, 'E4', 8]],
  [[0, 'G4', 2], [2, 'A4', 2], [4, 'B4', 4], [8, 'G4', 2], [12, 'E4', 4]],
  [[0, 'A4', 2], [2, 'B4', 2], [8, 'A4', 2], [10, 'B4', 2], [12, 'F#4', 4]],
  [[0, 'E4', 2], [8, 'A4', 2], [10, 'F#4', 2], [12, 'G4', 4]],
  [[0, 'F#4', 4], [4, 'D4', 4], [8, 'E4', 8]],
];
const GROOVE = { kick: 'X..X..x...X.....', snare: '....X.......X..x', hat: 'x.xxx.x.x.xxx.x.' };
const FILL = { kick: 'X..X..x...X.x.x.', snare: '....X.......XXXX' };
const SOFT = { hat: 'x.xxx.x.x.xxx.x.' };
const BRK = { hat: 'x.xxx.x.x.xxx.x.' };
const FULL = { kick: 'X..X..x...X.....', snare: '....X.......X..x', hat: 'x.xxx.x.x.xxx.x.' };

export default {
  id: 'cracked-vinyl',
  title: 'Cracked Vinyl',
  mood: ['lofi', 'boom-bap'],
  use: 'skate park, headphones-on level, city rooftop',
  key: 'E dorian',
  bpm: 90,
  swing: 0.27,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.65, tone: 4133, drive: 1.96, duck: 0.33, reverb: 0.29, reverbTime: 1.34, drumTone: 5210, echoSteps: 3 },
  kit: {
    kick: { from: 105, to: 44, sweep: 0.07, decay: 0.34, level: 0.297 },
    snare: { freq: 1500, q: 0.6, level: 0.164, decay: 0.14, body: 200, bodyLevel: 0.22, late: 0.008 },
    hat: { freq: 6000, level: 0.03, decay: 0.03 },
    clap: { freq: 1500, level: 0.075, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.66, indexDecay: 0.3, decay: 0.9, sustain: 0.2, release: 0.3, level: 0.111, tremolo: 0.33, tremoloRate: 6.07, reverb: 0.3, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'sine' }], cutoff: 600, filterEnv: 500, filterDecay: 0.08, env: [0.005, 0.2, 0.55, 0.06], level: 0.141, dist: 1.2 },
    lead: { type: 'synth', oscs: [{ wave: 'square', gain: 0.35 }, { wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.3 }], cutoff: 1900, env: [0.005, 0.05, 0.8, 0.06], level: 0.131, tremolo: 0.2, tremoloRate: 6, reverb: 0.3, echo: 0.3, gate: 0.6 },
  },
  chords: {
    'Em9': ['E2', 'G3', 'B3', 'D4', 'F#4'],
    'Bm7': ['B1', 'D4', 'F#4', 'A4'],
    'Em11': ['E2', 'G3', 'B3', 'D4', 'A4'],
    'Dmaj9': ['D2', 'F#3', 'A3', 'C#4', 'E4'],
  },
  sections: [
    { name: 'the sample', bars: 4, prog: ['Em9', 'Bm7', 'Em9', 'Bm7'], parts: { keys: COMP } },
    { name: 'beat drops', bars: 8, prog: ['Em9', 'Bm7', 'Em9', 'Bm7', 'Em9', 'Bm7', 'Em9', 'Bm7'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'chops', bars: 8, prog: ['Em9', 'Bm7', 'Em9', 'Bm7', 'Em9', 'Bm7', 'Em9', 'Bm7'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'break', bars: 4, prog: ['Em9', 'Bm7', 'Em9', 'Bm7'], parts: { keys: COMP, lead: { notes: LEAD_A } }, drums: BRK },
    { name: 'chops, again', bars: 8, prog: ['Em9', 'Bm7', 'Em9', 'Bm7', 'Em9', 'Bm7', 'Em9', 'Bm7'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'tape out', bars: 4, prog: ['Em9', 'Bm7', 'Em9', 'Bm7'], parts: { keys: COMP } },
  ],
};
