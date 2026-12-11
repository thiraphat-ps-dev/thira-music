// Starter Pistol — energetic power pop-rock in A: driving eighth-note guitars, a bright lead, a lift into a big chorus.

const EIGHTHS = { arp: '0000000000000000', len: 0.7 };
const POWER = { comp: [[0, 4, 1], [4, 4, 0.9], [8, 4, 1], [12, 4, 0.9]] };
const BASS = { line: '0.0.0.0.0.0.0.0.', len: 1.6 };
const VERSE_D = { kick: 'X.....X.X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const CHORUS_D = { kick: 'X...X...X...X...', snare: '....X.......X...', hat: 'X.X.X.X.X.X.X.X.', crash: ['X...............', '................', '................', '................'] };
const FILL = { snare: '........X.X.XXXX', tom: '........hhmm....' };

const VERSE = [
  [[0, 'E5', 2], [2, 'E5', 2], [4, 'C#5', 2], [6, 'E5', 2], [8, 'F#5', 4], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'D5', 2], [4, 'B4', 2], [6, 'D5', 2], [8, 'E5', 8]],
];
const CHORUS = [
  [[0, 'A5', 4], [4, 'G#5', 2], [6, 'F#5', 2], [8, 'E5', 4], [12, 'C#5', 4]],
  [[0, 'D5', 4], [4, 'E5', 2], [6, 'F#5', 2], [8, 'B5', 8]],
  [[0, 'A5', 4], [4, 'B5', 2], [6, 'C#6', 2], [8, 'E6', 4], [12, 'C#6', 4]],
  [[0, 'B5', 8], [8, 'A5', 8]],
];

export default {
  id: 'starter-pistol',
  title: 'Starter Pistol',
  mood: ['power pop', 'heroic'],
  use: 'opening credits, race start, hero montage',
  key: 'A major',
  bpm: 168,
  humanize: 0.002,
  master: { tone: 9500, drive: 1.4, duck: 0.5, reverb: 0.35, reverbTime: 1.5, drumTone: 11000 },
  kit: {
    kick: { from: 130, to: 50, sweep: 0.04, decay: 0.18, level: 0.9 },
    snare: { freq: 1900, q: 0.7, level: 0.5, decay: 0.16, body: 200, bodyLevel: 0.3, late: 0 },
    hat: { freq: 7500, level: 0.07, decay: 0.04 },
    crash: { freq: 4500, level: 0.18, decay: 1.4 },
    tom: { from: 190, to: 110, decay: 0.25, level: 0.45 },
  },
  instruments: {
    chug: { volume: 0.35, type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5, detune: 7 }], cutoff: 1600, filterEnv: 1200, filterDecay: 0.04, env: [0.002, 0.08, 0.4, 0.04], level: 0.18, dist: 4, cab: 3200, pan: -0.3 },
    power: { volume: 0.22, type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 9 }], cutoff: 2600, env: [0.005, 0.3, 0.8, 0.1], level: 0.15, dist: 6, cab: 3400, pan: 0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 600, env: [0.003, 0.1, 0.7, 0.04], level: 0.115 },
    lead: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.5, detune: 6 }], cutoff: 3500, env: [0.01, 0.3, 0.85, 0.1], level: 0.15, vibrato: { rate: 6, depth: 0.006, delay: 0.25 }, reverb: 0.3, echo: 0.2, gate: 0.92 },
  },
  chords: {
    A: ['A1', 'A2', 'E3', 'A3'],
    E: ['E2', 'E3', 'B3', 'E4'],
    'F#m': ['F#1', 'F#2', 'C#3', 'F#3'],
    D: ['D2', 'D3', 'A3', 'D4'],
  },
  sections: [
    { name: 'count-in', bars: 4, prog: ['A', 'E', 'F#m', 'D'], parts: { chug: EIGHTHS, bass: BASS }, drums: VERSE_D, fill: FILL },
    { name: 'verse', bars: 8, prog: ['A', 'E', 'F#m', 'D'], parts: { chug: EIGHTHS, bass: BASS, lead: { notes: VERSE } }, drums: VERSE_D, fill: FILL },
    { name: 'chorus', bars: 8, prog: ['D', 'E', 'A', 'E'], parts: { power: POWER, bass: BASS, lead: { notes: CHORUS } }, drums: CHORUS_D, fill: FILL },
  ],
};
