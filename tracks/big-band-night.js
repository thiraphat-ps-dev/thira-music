// Big Band Night — swing big band in F: walking bass, ride swing, sax-section riff, brass hits, a muted trumpet solo.

const WALK = { line: '0.4.7.9.c.9.7.4.', len: 1.6 };
const COMP = { comp: [[0, 1, 0.8], [4, 1, 0.6], [8, 1, 0.8], [12, 1, 0.6]] };
const HITS = { comp: [[6, 1, 1], [14, 2, 0.9]] };
const DRUMS = { kick: 'x.......x.......', snare: '....o.......o.x.', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { snare: '....o...x.x.xxxx', tom: '............hmll' };

const SAXES = [
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 2], [6, 'F5', 2], [8, 'G5', 4], [12, 'A5', 2], [14, 'G5', 2]],
  [[0, 'F5', 2], [2, 'A5', 2], [4, 'C6', 2], [6, 'Bb5', 2], [8, 'A5', 8]],
];
const TRUMPET = [
  [[0, 'C6', 3], [4, 'Bb5', 1], [5, 'A5', 1], [6, 'G5', 2], [8, 'F5', 4], [12, 'A5', 4]],
  [[0, 'D6', 4], [4, 'C6', 2], [6, 'Bb5', 2], [8, 'G5', 8]],
  [[0, 'E6', 2], [2, 'D6', 2], [4, 'C6', 4], [8, 'A5', 4], [12, 'F5', 4]],
  [[0, 'G5', 4], [4, 'A5', 4], [8, 'C6', 8]],
];
const PROG = ['F6', 'D7', 'Gm7', 'C7'];

export default {
  id: 'big-band-night',
  title: 'Big Band Night',
  mood: ['big band', 'swing'],
  use: 'jazz club, 1940s heist, ballroom',
  key: 'F major',
  bpm: 168,
  displayBpm: 168,
  swing: 0.28,
  humanize: 0.006,
  master: { tone: 7500, drive: 1.2, crackle: 0.1, duck: 0, reverb: 0.4, reverbTime: 1.6, drumTone: 8000 },
  kit: {
    kick: { from: 85, to: 50, sweep: 0.06, decay: 0.2, level: 0.5 },
    snare: { freq: 2800, q: 0.6, level: 0.3, decay: 0.12, body: 220, bodyLevel: 0.1, late: 0 },
    hat: { freq: 5500, level: 0.08, decay: 0.05 },
    tom: { from: 150, to: 90, decay: 0.3, level: 0.4 },
  },
  instruments: {
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 600, env: [0.005, 0.25, 0.3, 0.1], level: 0.14 },
    piano: { type: 'epiano', ratio: 1, index: 1, indexDecay: 0.1, decay: 0.5, sustain: 0.1, release: 0.15, level: 0.2, pan: -0.2 },
    saxes: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }, { wave: 'square', gain: 0.25 }], cutoff: 2000, q: 1.2, env: [0.03, 0.2, 0.85, 0.1], level: 0.2, vibrato: { rate: 5.5, depth: 0.006, delay: 0.3 }, reverb: 0.3, gate: 0.9, pan: -0.15 },
    brass: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }], cutoff: 2400, filterEnv: 1800, filterDecay: 0.1, env: [0.01, 0.15, 0.6, 0.1], level: 0.16, reverb: 0.3, pan: 0.2 },
    trumpet: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 1500, q: 2.5, env: [0.03, 0.2, 0.85, 0.1], level: 0.2, vibrato: { rate: 5.5, depth: 0.007, delay: 0.25 }, reverb: 0.4, gate: 0.92, pan: 0.15 },
  },
  chords: {
    F6: ['F2', 'A3', 'C4', 'D4'],
    D7: ['D2', 'F#3', 'C4', 'E4'],
    Gm7: ['G1', 'F3', 'Bb3', 'D4'],
    C7: ['C2', 'E3', 'Bb3', 'D4'],
  },
  sections: [
    { name: 'count off', bars: 4, prog: PROG, parts: { bass: WALK, piano: COMP }, drums: DRUMS, fill: FILL },
    { name: 'saxes', bars: 8, prog: PROG, parts: { bass: WALK, piano: COMP, saxes: { notes: SAXES } }, drums: DRUMS, fill: FILL },
    { name: 'solo', bars: 8, prog: PROG, parts: { bass: WALK, piano: COMP, trumpet: { notes: TRUMPET } }, drums: DRUMS, fill: FILL },
    { name: 'shout chorus', bars: 8, prog: PROG, parts: { bass: WALK, piano: COMP, saxes: { notes: SAXES, octave: 1 }, brass: HITS }, drums: DRUMS, fill: FILL },
  ],
};
