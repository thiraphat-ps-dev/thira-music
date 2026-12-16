// One Chord Garden — a hypnotic modal vamp with layered patterns and almost no harmonic movement, in A mixolydian.

const COMP = { comp: [[0, 3, 0.8], [6, 3, 0.6], [12, 3, 0.7]], strum: 0.012 };
const ARP = { arp: '0.1.2.3.2.1.', len: 2 };
const BASS_A = [
  [[0, 'A1', 6, 1], [8, 'A1', 4, 0.8]],
  [[0, 'G1', 6, 1], [8, 'G1', 4, 0.8]],
  [[0, 'D2', 6, 1], [8, 'D2', 4, 0.8]],
  [[0, 'A1', 6, 1], [8, 'A1', 4, 0.8]],
  [[0, 'A1', 6, 1], [8, 'A1', 4, 0.8]],
  [[0, 'G1', 6, 1], [8, 'G1', 4, 0.8]],
  [[0, 'D2', 6, 1], [8, 'D2', 4, 0.8]],
  [[0, 'A1', 6, 1], [8, 'A1', 4, 0.8]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[0, 'E5', 4], [6, 'E5', 2], [8, 'A5', 8]],
  [[0, 'G5', 4], [4, 'E5', 2], [6, 'F#5', 2], [8, 'B5', 8]],
  [[2, 'A5', 4], [8, 'F#5', 6]],
  [[0, 'A5', 2], [2, 'B5', 2], [4, 'C#6', 4], [8, 'E6', 8]],
  [[0, 'C#6', 4], [4, 'E6', 4], [8, 'F#6', 2], [10, 'E6', 2]],
  [[0, 'D6', 4], [8, 'F#6', 2], [10, 'E6', 2]],
  [[4, 'A5', 4]],
  [[0, 'A5', 4], [4, 'E5', 4], [8, 'A5', 8]],
];
const GROOVE = { kick: 'X.....x..x......', hat: 'x.x.xxx.x.x.xxx.', snare: '............x...' };
const SOFT = { hat: '..x...x...x...x.' };
const BRK = { hat: 'x.x.xxx.x.x.xxx.' };
const FULL = { kick: 'X.....x..x......', hat: 'x.x.xxx.x.x.xxx.', snare: '............x...' };

export default {
  id: 'one-chord-garden',
  title: 'One Chord Garden',
  mood: ['lofi', 'modal'],
  use: 'meditation, repeat-loop level, quiet minigame',
  key: 'A mixolydian',
  bpm: 81,
  swing: 0.1,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.32, tone: 5101, drive: 1.26, duck: 0.23, reverb: 0.55, reverbTime: 2.57, drumTone: 7882, echoSteps: 3 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.26, level: 0.673 },
    snare: { freq: 2600, q: 0.6, level: 0.224, decay: 0.1, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 7000, level: 0.079, decay: 0.04 },
    clap: { freq: 1500, level: 0.281, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.94, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.152, tremolo: 0.26, tremoloRate: 4.79, reverb: 0.35, echo: 0.12, duck: true },
    arp: { type: 'epiano', ratio: 1, index: 1.32, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.155, tremolo: 0.13, tremoloRate: 4.67, reverb: 0.35, echo: 0.12, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.45 }], cutoff: 520, env: [0.012, 0.5, 0.6, 0.15], level: 0.2 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.168, vibrato: { rate: 4.69, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 1100, env: [1.4, 1, 0.85, 1.8], level: 0.1, reverb: 0.75 },
  },
  chords: {
    'A': ['A1', 'C#4', 'E4', 'A4', 'C#5'],
    'G': ['G1', 'B3', 'D4', 'G4', 'B4'],
    'D': ['D2', 'F#3', 'A3', 'D4', 'F#4'],
    'E': ['E2', 'G#3', 'B3', 'E4', 'G#4'],
  },
  sections: [
    { name: 'hum', bars: 4, prog: ['A', 'G', 'D', 'A'], parts: { pad: PAD } },
    { name: 'pulse', bars: 8, prog: ['A', 'G', 'D', 'A', 'A', 'G', 'D', 'A'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE },
    { name: 'layers', bars: 16, prog: ['A', 'G', 'D', 'A', 'A', 'G', 'D', 'A', 'A', 'G', 'D', 'A', 'A', 'G', 'D', 'A'], parts: { keys: COMP, arp: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'thin', bars: 8, prog: ['A', 'G', 'D', 'A', 'A', 'G', 'D', 'A'], parts: { keys: COMP, pad: PAD }, drums: SOFT },
  ],
};
