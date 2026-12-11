// Iron Gate — metal in E minor. Palm-muted chugs, distorted power chords, a singing lead, double kick in the chorus.

const CHUG = { arp: '0.00.00.0.00.0.0', len: 0.6 };
const POWER = { comp: [[0, 6, 1], [8, 6, 0.9]] };
const HITS = { comp: [[0, 3, 1], [6, 2, 0.9], [12, 4, 1]] };
const BASS = { line: '0.00.00.0.00.0.0', len: 0.7 };
const VERSE_D = { kick: 'X.....X.X.....X.', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const CHORUS_D = { kick: 'XxXxXxXxXxXxXxXx', snare: '....X.......X...', hat: 'X...X...X...X...', crash: ['X...............', '................', '................', '................'] };
const FILL = { snare: '....X.......XXXX', tom: '............hhml' };

const VERSE = [
  [[0, 'B4', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'F#5', 2], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 6], [6, 'B4', 2], [8, 'E5', 8]],
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'C5', 4], [8, 'E5', 2], [10, 'G5', 2], [12, 'C6', 4]],
  [[0, 'A5', 4], [4, 'F#5', 4], [8, 'D5', 8]],
];
const CHORUS = [
  [[0, 'A5', 4], [4, 'C6', 4], [8, 'E6', 8]],
  [[0, 'D6', 4], [4, 'C6', 4], [8, 'G5', 8]],
  [[0, 'F#5', 4], [4, 'B5', 4], [8, 'D#6', 8]],
  [[0, 'B5', 16]],
];

export default {
  id: 'iron-gate',
  title: 'Iron Gate',
  mood: ['metal', 'heavy'],
  use: 'boss fight, arena, final level',
  key: 'E minor',
  bpm: 150,
  humanize: 0.002,
  master: { tone: 9000, drive: 1.3, duck: 0.85, reverb: 0.25, reverbTime: 1.4, drumTone: 10000 },
  kit: {
    kick: { from: 140, to: 50, sweep: 0.04, decay: 0.16, level: 0.9 },
    snare: { freq: 1900, q: 0.7, level: 0.55, decay: 0.18, body: 200, bodyLevel: 0.35, late: 0 },
    hat: { freq: 7500, level: 0.08, decay: 0.05 },
    crash: { freq: 4500, level: 0.2, decay: 1.4 },
    tom: { from: 200, to: 110, decay: 0.3, level: 0.5 },
  },
  instruments: {
    chug: { volume: 0.4, type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.6, detune: 6 }], cutoff: 900, filterEnv: 1200, filterDecay: 0.04, env: [0.002, 0.08, 0.3, 0.04], level: 0.2, dist: 6, cab: 3000, pan: -0.35 },
    rhythm: { volume: 0.27, type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 9 }], cutoff: 2400, env: [0.005, 0.3, 0.8, 0.12], level: 0.16, dist: 8, cab: 3200, pan: 0.35 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 500, env: [0.003, 0.1, 0.7, 0.04], level: 0.2 },
    lead: { volume: 0.2,
      type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 3500, env: [0.01, 0.4, 0.9, 0.15],
      level: 0.11, dist: 10, cab: 3800, vibrato: { rate: 6, depth: 0.008, delay: 0.25 }, echo: 0.3, reverb: 0.3, gate: 0.95,
    },
  },
  chords: {
    E5: ['E1', 'E2', 'B2', 'E3'],
    C5: ['C2', 'C3', 'G3', 'C4'],
    D5: ['D2', 'D3', 'A3', 'D4'],
    A5: ['A1', 'A2', 'E3', 'A3'],
    B5: ['B1', 'B2', 'F#3', 'B3'],
  },
  sections: [
    { name: 'gate', bars: 4, prog: ['E5', 'E5', 'C5', 'D5'], parts: { chug: CHUG, bass: BASS }, drums: VERSE_D, fill: FILL },
    { name: 'verse', bars: 8, prog: ['E5', 'E5', 'C5', 'D5'], parts: { chug: CHUG, bass: BASS, lead: { notes: VERSE } }, drums: VERSE_D, fill: FILL },
    { name: 'chorus', bars: 8, prog: ['A5', 'C5', 'B5', 'B5'], parts: { rhythm: POWER, bass: BASS, lead: { notes: CHORUS } }, drums: CHORUS_D, fill: FILL },
    { name: 'verse, again', bars: 8, prog: ['E5', 'E5', 'C5', 'D5'], parts: { chug: CHUG, rhythm: HITS, bass: BASS, lead: { notes: VERSE } }, drums: VERSE_D, fill: FILL },
    { name: 'chorus, again', bars: 8, prog: ['A5', 'C5', 'B5', 'B5'], parts: { rhythm: POWER, chug: CHUG, bass: BASS, lead: { notes: CHORUS } }, drums: CHORUS_D, fill: FILL },
    { name: 'slam', bars: 4, prog: ['E5', 'C5', 'D5', 'E5'], parts: { rhythm: HITS, bass: BASS }, drums: { kick: 'X.....X.....X...', snare: '....X.......X...', crash: 'X...............' } },
  ],
};
