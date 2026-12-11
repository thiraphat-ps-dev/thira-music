// Island Time — reggae one-drop in G. Off-beat skank, organ bubble, a walking bass that leads, melodica on top.

const SKANK = { comp: [[2, 1, 0.85], [6, 1, 0.75], [10, 1, 0.85], [14, 1, 0.75]] };
const BUBBLE = { arp: '.0.1.0.2.0.1.0.2', len: 0.8 };
const DRUMS = { kick: '........X.......', snare: '........X.......', hat: 'x.x.x.x.x.x.x.xo' };
const FILL = { snare: '........X...x.xx', tom: '............mmll' };

const BASS = [
  [[0, 'G1', 3], [4, 'B1', 2], [6, 'D2', 2], [10, 'G1', 2], [12, 'A1', 2], [14, 'B1', 2]],
  [[0, 'C2', 3], [4, 'E2', 2], [6, 'G2', 2], [10, 'C2', 4], [14, 'B1', 2]],
  [[0, 'G1', 3], [4, 'B1', 2], [6, 'D2', 2], [10, 'G1', 2], [12, 'A1', 2], [14, 'B1', 2]],
  [[0, 'D2', 3], [4, 'F#2', 2], [6, 'A2', 2], [10, 'D2', 2], [12, 'C2', 2], [14, 'A1', 2]],
  [[0, 'E2', 3], [4, 'G2', 2], [6, 'B2', 2], [10, 'E2', 4], [14, 'D2', 2]],
  [[0, 'C2', 3], [4, 'E2', 2], [6, 'G2', 2], [10, 'C2', 4], [14, 'B1', 2]],
  [[0, 'G1', 3], [4, 'B1', 2], [6, 'D2', 2], [10, 'G1', 2], [12, 'A1', 2], [14, 'B1', 2]],
  [[0, 'D2', 3], [4, 'F#2', 2], [6, 'A2', 2], [10, 'D2', 2], [12, 'E2', 2], [14, 'F#2', 2]],
];
const TUNE = [
  [[0, 'B4', 2], [2, 'D5', 2], [4, 'G5', 4], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 4], [4, 'C5', 4], [8, 'G4', 8]],
  [[0, 'B4', 2], [2, 'D5', 2], [4, 'G5', 2], [6, 'A5', 2], [8, 'B5', 4], [12, 'A5', 4]],
  [[0, 'F#5', 6], [6, 'E5', 2], [8, 'D5', 8]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'B4', 8]],
  [[0, 'C5', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'E5', 4], [12, 'C5', 4]],
  [[0, 'D5', 4], [4, 'B4', 4], [8, 'G4', 8]],
  [[0, 'A4', 4], [4, 'C5', 4], [8, 'F#5', 4], [12, 'A5', 4]],
];
const PROG = ['G', 'C', 'G', 'D', 'Em', 'C', 'G', 'D'];

export default {
  id: 'island-time',
  title: 'Island Time',
  mood: ['reggae', 'laid-back'],
  use: 'beach, island hub, fishing',
  key: 'G major',
  bpm: 76,
  swing: 0.12,
  humanize: 0.006,
  master: { tone: 7000, drive: 1.2, duck: 0, reverb: 0.4, reverbTime: 1.8, echoSteps: 3, echoFeedback: 0.4, drumTone: 9000 },
  kit: {
    kick: { from: 100, to: 45, sweep: 0.08, decay: 0.4, level: 1 },
    snare: { freq: 2600, q: 3, level: 0.5, decay: 0.06, body: 400, bodyLevel: 0.15, late: 0 },
    hat: { freq: 7000, level: 0.1, decay: 0.04, open: 0.15 },
    tom: { from: 160, to: 90, decay: 0.3, level: 0.4 },
  },
  instruments: {
    skank: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 1800, filterEnv: 1500, filterDecay: 0.04, env: [0.002, 0.07, 0.2, 0.04], level: 0.4, pan: 0.3, echo: 0.25 },
    organ: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.5 }, { wave: 'sine', octave: 2, gain: 0.25 }], env: [0.005, 0.1, 0.6, 0.04], level: 0.15, pan: -0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 400, env: [0.008, 0.3, 0.8, 0.08], level: 0.17 },
    melodica: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 1800, env: [0.03, 0.3, 0.8, 0.12], level: 0.14, vibrato: { rate: 5.5, depth: 0.006, delay: 0.25 }, reverb: 0.3, echo: 0.35, gate: 0.92 },
  },
  chords: {
    G: ['G1', 'G3', 'B3', 'D4'],
    C: ['C2', 'G3', 'C4', 'E4'],
    D: ['D2', 'F#3', 'A3', 'D4'],
    Em: ['E2', 'G3', 'B3', 'E4'],
  },
  sections: [
    { name: 'shore', bars: 4, prog: PROG, parts: { skank: SKANK, bass: { notes: BASS } }, drums: DRUMS, fill: FILL },
    { name: 'tune', bars: 8, prog: PROG, parts: { skank: SKANK, organ: BUBBLE, bass: { notes: BASS }, melodica: { notes: TUNE } }, drums: DRUMS, fill: FILL },
    { name: 'dub', bars: 8, prog: PROG, parts: { skank: { comp: [[2, 1, 0.9], [10, 1, 0.9]] }, bass: { notes: BASS } }, drums: { kick: DRUMS.kick, snare: DRUMS.snare, hat: 'x...x...x...x...' }, fill: FILL },
    { name: 'tune, again', bars: 8, prog: PROG, parts: { skank: SKANK, organ: BUBBLE, bass: { notes: BASS }, melodica: { notes: TUNE } }, drums: DRUMS, fill: FILL },
  ],
};
