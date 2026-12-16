// Pink Neon Taxi — city-pop lofi with a bouncing bass, lush chords and a bright synth tune, in Eb major.

const COMP = { comp: [[0, 3, 0.8], [3, 1, 0.5], [6, 2, 0.7], [10, 3, 0.7], [14, 1, 0.5]], strum: 0.012 };
const BASS_A = [
  [[0, 'F2', 2, 1], [3, 'F3', 1, 0.7], [6, 'F2', 2, 0.8], [8, 'C3', 2, 0.8], [11, 'F2', 1, 0.6], [12, 'Eb3', 2, 0.7]],
  [[0, 'Bb1', 2, 1], [3, 'Bb2', 1, 0.7], [6, 'Bb1', 2, 0.8], [8, 'F2', 2, 0.8], [11, 'Bb1', 1, 0.6], [12, 'Ab2', 2, 0.7]],
  [[0, 'Eb2', 2, 1], [3, 'Eb3', 1, 0.7], [6, 'Eb2', 2, 0.8], [8, 'Bb2', 2, 0.8], [11, 'Eb2', 1, 0.6], [12, 'D3', 2, 0.7]],
  [[0, 'C2', 2, 1], [3, 'C3', 1, 0.7], [6, 'C2', 2, 0.8], [8, 'G2', 2, 0.8], [11, 'C2', 1, 0.6], [12, 'Bb2', 2, 0.7]],
  [[0, 'F2', 2, 1], [3, 'F3', 1, 0.7], [6, 'F2', 2, 0.8], [8, 'C3', 2, 0.8], [11, 'F2', 1, 0.6], [12, 'Eb3', 2, 0.7]],
  [[0, 'Bb1', 2, 1], [3, 'Bb2', 1, 0.7], [6, 'Bb1', 2, 0.8], [8, 'F2', 2, 0.8], [11, 'Bb1', 1, 0.6], [12, 'Ab2', 2, 0.7]],
  [[0, 'Eb2', 2, 1], [3, 'Eb3', 1, 0.7], [6, 'Eb2', 2, 0.8], [8, 'Bb2', 2, 0.8], [11, 'Eb2', 1, 0.6], [12, 'D3', 2, 0.7]],
  [[0, 'C2', 2, 1], [3, 'C3', 1, 0.7], [6, 'C2', 2, 0.8], [8, 'G2', 2, 0.8], [11, 'C2', 1, 0.6], [12, 'Bb2', 2, 0.7]],
];
const BASS_B = [
  [[0, 'Ab1', 2, 1], [3, 'Ab2', 1, 0.7], [6, 'Ab1', 2, 0.8], [8, 'Eb2', 2, 0.8], [11, 'Ab1', 1, 0.6], [12, 'G2', 2, 0.7]],
  [[0, 'G1', 2, 1], [3, 'G2', 1, 0.7], [6, 'G1', 2, 0.8], [8, 'D2', 2, 0.8], [11, 'G1', 1, 0.6], [12, 'F2', 2, 0.7]],
  [[0, 'F2', 2, 1], [3, 'F3', 1, 0.7], [6, 'F2', 2, 0.8], [8, 'C3', 2, 0.8], [11, 'F2', 1, 0.6], [12, 'Eb3', 2, 0.7]],
  [[0, 'Bb1', 2, 1], [3, 'Bb2', 1, 0.7], [6, 'Bb1', 2, 0.8], [8, 'F2', 2, 0.8], [11, 'Bb1', 1, 0.6], [12, 'Ab2', 2, 0.7]],
  [[0, 'Ab1', 2, 1], [3, 'Ab2', 1, 0.7], [6, 'Ab1', 2, 0.8], [8, 'Eb2', 2, 0.8], [11, 'Ab1', 1, 0.6], [12, 'G2', 2, 0.7]],
  [[0, 'G1', 2, 1], [3, 'G2', 1, 0.7], [6, 'G1', 2, 0.8], [8, 'D2', 2, 0.8], [11, 'G1', 1, 0.6], [12, 'F2', 2, 0.7]],
  [[0, 'F2', 2, 1], [3, 'F3', 1, 0.7], [6, 'F2', 2, 0.8], [8, 'C3', 2, 0.8], [11, 'F2', 1, 0.6], [12, 'Eb3', 2, 0.7]],
  [[0, 'Bb1', 2, 1], [3, 'Bb2', 1, 0.7], [6, 'Bb1', 2, 0.8], [8, 'F2', 2, 0.8], [11, 'Bb1', 1, 0.6], [12, 'Ab2', 2, 0.7]],
];
const LEAD_A = [
  [[0, 'F5', 4], [4, 'G5', 2], [6, 'F5', 2], [10, 'F5', 2], [12, 'Ab5', 4]],
  [[0, 'F5', 4], [4, 'F5', 2], [6, 'Eb5', 2], [8, 'F5', 2], [10, 'Eb5', 2], [12, 'F5', 4]],
  [[0, 'G5', 3], [3, 'Ab5', 3], [6, 'G5', 3], [12, 'D5', 4]],
  [[0, 'C5', 6], [6, 'Bb4', 2], [8, 'Eb5', 8]],
  [[0, 'F5', 2], [2, 'D5', 2], [4, 'Eb5', 4], [8, 'C5', 2], [10, 'D5', 2], [12, 'Eb5', 4]],
  [[0, 'F5', 2], [2, 'D5', 2], [4, 'F5', 4], [8, 'C5', 2], [10, 'D5', 2]],
  [[0, 'Eb5', 6], [6, 'F5', 2], [8, 'G5', 4], [12, 'Bb5', 4]],
  [[0, 'C6', 6], [6, 'Bb5', 2], [8, 'Bb5', 8]],
];
const LEAD_B = [
  [[0, 'C6', 2], [3, 'D6', 2], [6, 'D6', 4], [10, 'Bb5', 2], [14, 'G5', 2]],
  [[0, 'D6', 2], [3, 'D6', 2], [6, 'D6', 4], [14, 'Ab5', 2]],
  [[0, 'Eb5', 2], [2, 'F5', 2], [4, 'D5', 2], [6, 'Eb5', 2], [8, 'Ab5', 4], [12, 'F5', 4]],
  [[0, 'Bb5', 6], [6, 'C6', 2], [8, 'Bb5', 8]],
  [[0, 'Ab5', 4], [4, 'G5', 2], [6, 'Eb5', 2], [8, 'F5', 2], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'Bb5', 4], [4, 'C6', 2], [6, 'F5', 2], [8, 'G5', 2], [12, 'D5', 4]],
  [[2, 'C5', 2], [4, 'D5', 3], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'Bb4', 2], [2, 'Ab4', 2], [4, 'Bb4', 4], [8, 'Bb4', 8]],
];
const GROOVE = { kick: 'X.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' };
const FILL = { snare: '....x.....x.xxxx' };
const SOFT = { hat: 'x.x.x.x.x.x.x.xx' };
const BRK = { hat: 'x.x.x.x.x.x.x.xx' };
const FULL = { kick: 'X.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' };

export default {
  id: 'pink-neon-taxi',
  title: 'Pink Neon Taxi',
  mood: ['lofi', 'city-pop'],
  use: 'night cab, retro city, 80s shop',
  key: 'Eb major',
  bpm: 103,
  swing: 0.12,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.24, tone: 6887, drive: 1.23, duck: 0.31, reverb: 0.43, reverbTime: 1.73, drumTone: 7162, echoSteps: 3 },
  kit: {
    kick: { from: 105, to: 48, sweep: 0.07, decay: 0.28, level: 0.621 },
    snare: { freq: 2400, q: 0.6, level: 0.272, decay: 0.14, body: 200, bodyLevel: 0.14, late: 0.008 },
    hat: { freq: 7500, level: 0.062, decay: 0.035 },
    clap: { freq: 1500, level: 0.194, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.22, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.122, tremolo: 0.12, tremoloRate: 4.81, reverb: 0.35, echo: 0.12, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'sine' }], cutoff: 600, filterEnv: 500, filterDecay: 0.08, env: [0.005, 0.2, 0.55, 0.06], level: 0.164, dist: 1.2 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.3 }], cutoff: 1800, env: [0.04, 0.15, 0.8, 0.12], level: 0.2, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, breath: { level: 0.04, freq: 3, q: 2 }, reverb: 0.4, echo: 0.35, gate: 0.9 },
  },
  chords: {
    'Fm9': ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    'Bb9': ['Bb1', 'D4', 'F4', 'Ab4', 'C5'],
    'Ebmaj9': ['Eb2', 'G3', 'Bb3', 'D4', 'F4'],
    'Cm7': ['C2', 'Eb3', 'G3', 'Bb3'],
    'Abmaj9': ['Ab1', 'C4', 'Eb4', 'G4', 'Bb4'],
    'Gm7': ['G1', 'Bb3', 'D4', 'F4'],
    'Bb7sus': ['Bb1', 'Eb3', 'F3', 'Ab3', 'C4'],
  },
  sections: [
    { name: 'radio on', bars: 4, prog: ['Fm9', 'Bb9', 'Ebmaj9', 'Cm7'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'verse', bars: 8, prog: ['Fm9', 'Bb9', 'Ebmaj9', 'Cm7', 'Fm9', 'Bb9', 'Ebmaj9', 'Cm7'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'chorus', bars: 8, prog: ['Abmaj9', 'Gm7', 'Fm9', 'Bb7sus', 'Abmaj9', 'Gm7', 'Fm9', 'Bb7sus'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: GROOVE, fill: FILL },
    { name: 'verse, again', bars: 8, prog: ['Fm9', 'Bb9', 'Ebmaj9', 'Cm7', 'Fm9', 'Bb9', 'Ebmaj9', 'Cm7'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'fade', bars: 4, prog: ['Fm9', 'Bb9', 'Ebmaj9', 'Cm7'], parts: { keys: COMP } },
  ],
};
