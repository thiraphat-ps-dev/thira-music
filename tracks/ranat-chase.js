// Ranat Chase — a fast piphat-style chase: running ranat sixteenths, a pi (shawm) lead, gongs and a taphon-like drum, in G pentatonic. The notes are original.

const RUN = [
  [[0,  'G5',  1],  [1,  'A5',  1],  [2,  'B5',  1],  [3,  'D6',  1],  [4,  'B5',  2],  [6,  'A5',  2],  [8,  'G5',  1],  [9,  'E5',  1],  [10,  'D5',  1],  [11,  'E5',  1],  [12,  'G5',  4]],
  [[0,  'E5',  1],  [1,  'G5',  1],  [2,  'A5',  1],  [3,  'B5',  1],  [4,  'A5',  2],  [6,  'G5',  2],  [8,  'E5',  1],  [9,  'D5',  1],  [10,  'B4',  1],  [11,  'D5',  1],  [12,  'E5',  4]],
  [[0,  'D5',  1],  [1,  'E5',  1],  [2,  'G5',  1],  [3,  'A5',  1],  [4,  'B5',  1],  [5,  'A5',  1],  [6,  'G5',  1],  [7,  'E5',  1],  [8,  'D5',  2],  [10,  'E5',  2],  [12,  'G5',  4]],
  [[0,  'A5',  1],  [1,  'B5',  1],  [2,  'D6',  1],  [3,  'B5',  1],  [4,  'A5',  2],  [6,  'G5',  2],  [8,  'A5',  1],  [9,  'G5',  1],  [10,  'E5',  1],  [11,  'D5',  1],  [12,  'D5',  4]],
];

const GONGS = { arp: '0...2...1...3...', len: 3 };

const PERC = { hat: '..O.x.O...O.x.O.', tom: 'l..ml..ml.m.l.m.', kick: 'x...x...x...x...' };

const PROG = ['G', 'Em', 'G', 'D'];

export default {
  id: 'ranat-chase',
  title: 'Ranat Chase',
  mood: ['thai classical', 'adventure'],
  use: 'jungle chase, temple raid, quick-footed boss intro',
  key: 'G pentatonic',
  bpm: 128,
  humanize: 0.006,
  master: { tone: 9000, drive: 1.1, duck: 0, reverb: 0.55, reverbTime: 2.2, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 55, sweep: 0.06, decay: 0.25, level: 0.5 },
    hat: { freq: 6500, level: 0.09, decay: 0.03, open: 0.5 },
    tom: { from: 130, to: 95, decay: 0.25, level: 0.45, skin: 0.2 },
  },
  instruments: {
    ranat: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', octave: -1, gain: 0.6 }, { wave: 'sine', octave: 2, gain: 0.15 }], cutoff: 3000, filterEnv: 2000, filterDecay: 0.03, env: [0.001, 0.18, 0.05, 0.12], level: 0.4, reverb: 0.35, roll: 0.075, rollVel: 0.65 },
    gongs: { type: 'epiano', ratio: 2.76, index: 0.8, decay: 1.5, sustain: 0.15, release: 1, level: 0.14, reverb: 0.5, pan: -0.25 },
    pi: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 2200, q: 2, env: [0.03, 0.2, 0.85, 0.1], level: 0.3, vibrato: { rate: 6, depth: 0.012, delay: 0.15 }, breath: { level: 0.03, freq: 2, q: 2 }, reverb: 0.4, gate: 0.92, pan: 0.25 },
  },
  chords: {
    G: ['G2',  'G4',  'B4',  'D5',  'E5'],
    Em: ['E2',  'E4',  'G4',  'B4',  'D5'],
    D: ['D2',  'D4',  'E4',  'A4',  'B4'],
  },
  sections: [
    { name: 'alarm', bars: 4, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RUN } } },
    { name: 'run', bars: 8, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RUN } }, drums: PERC },
    { name: 'pi joins', bars: 8, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RUN }, pi: { notes: RUN.map(b => b.filter(n => n[2] >= 2)) } }, drums: PERC },
    { name: 'catch me', bars: 4, prog: PROG, parts: { gongs: GONGS, ranat: { notes: RUN, octave: -1 }, pi: { notes: RUN.map(b => b.filter(n => n[2] >= 2)) } }, drums: PERC },
  ],
};
