// Blurred Lights — dreamy wash: slow arpeggios, a glassy pad and a deep drone under heavy reverb, in C major.

const COMP = { comp: [[0, 16, 0.8]], strum: 0.03 };
const ARP = { arp: '0..1..2..3..2.1.', len: 5 };
const BASS_A = [
  [[0, 'C2', 16, 0.8]],
  [[0, 'G#1', 16, 0.8]],
  [[0, 'D#2', 16, 0.8]],
  [[0, 'A#1', 16, 0.8]],
  [[0, 'C2', 16, 0.8]],
  [[0, 'G#1', 16, 0.8]],
  [[0, 'D#2', 16, 0.8]],
  [[0, 'A#1', 16, 0.8]],
];
const BASS_B = [
  [[0, 'C2', 16, 0.8]],
  [[0, 'G1', 16, 0.8]],
  [[0, 'A1', 16, 0.8]],
  [[0, 'F2', 16, 0.8]],
  [[0, 'C2', 16, 0.8]],
  [[0, 'G1', 16, 0.8]],
  [[0, 'A1', 16, 0.8]],
  [[0, 'F2', 16, 0.8]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[4, 'C6', 4], [10, 'D6', 6]],
  [[4, 'C6', 4], [10, 'C6', 6]],
  [[0, 'G5', 6], [6, 'A5', 10]],
  [[0, 'C6', 2], [2, 'E6', 2], [4, 'C6', 4], [8, 'G5', 8]],
  [[0, 'C6', 6], [8, 'G5', 8]],
  [[0, 'C6', 6], [8, 'G5', 8]],
  [[0, 'D5', 6], [8, 'G5', 8]],
  [[0, 'F5', 4], [4, 'F5', 4], [8, 'G5', 8]],
];
const LEAD_B = [
  [[0, 'B5', 6], [8, 'C6', 8]],
  [[0, 'D6', 6], [8, 'A5', 8]],
  [[0, 'C6', 12], [12, 'A5', 4]],
  [[0, 'C6', 6], [6, 'E6', 2], [8, 'C6', 8]],
  [[0, 'B5', 8], [10, 'D6', 4]],
  [[0, 'A5', 8], [10, 'D6', 4]],
  [[2, 'C6', 4], [8, 'A5', 6]],
  [[0, 'C6', 4], [4, 'E6', 4], [8, 'C6', 8]],
];
const GROOVE = { kick: 'X...............', snare: '........x.......', hat: 'x...x...x...x...' };
const SOFT = { hat: 'x.......x.......' };
const BRK = { hat: 'x...x...x...x...' };
const FULL = { kick: 'X...............', snare: '........x.......', hat: 'x...x...x...x...' };

export default {
  id: 'blurred-lights',
  title: 'Blurred Lights',
  mood: ['lofi', 'dream'],
  use: 'night city through glass, dream sequence',
  key: 'C major',
  bpm: 74,
  swing: 0.05,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.44, tone: 5102, drive: 1.24, duck: 0.07, reverb: 0.8, reverbTime: 3.62, echoSteps: 3, drumTone: 6519 },
  kit: {
    kick: { from: 95, to: 48, sweep: 0.07, decay: 0.3, level: 1.172 },
    snare: { freq: 2000, q: 0.6, level: 0.469, decay: 0.2, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 6500, level: 0.141, decay: 0.05 },
    clap: { freq: 1500, level: 0.586, decay: 0.14 },
  },
  instruments: {
    arp: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.5 }, { wave: 'triangle' }], cutoff: 2300, filterEnv: 1800, filterDecay: 0.1, env: [0.003, 0.6, 0.15, 0.3], level: 0.187, reverb: 0.35, echo: 0.15, gate: 0.95, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 300, env: [0.01, 0.8, 0.8, 0.3], level: 0.175 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.176, vibrato: { rate: 5.32, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.091, tremolo: 0.1, tremoloRate: 0.3, reverb: 0.85, echo: 0.2 },
  },
  chords: {
    'Cm9': ['C2', 'D#4', 'G4', 'A#4', 'D5'],
    'G#maj7': ['G#1', 'C4', 'D#4', 'G4'],
    'D#maj7': ['D#2', 'G3', 'A#3', 'D4'],
    'A#sus2': ['A#1', 'C4', 'F4', 'A#4', 'C5'],
    'Cmaj7s11': ['C2', 'E4', 'G4', 'B4'],
    'Gsus2': ['G1', 'A3', 'D4', 'G4', 'A4'],
    'Am9': ['A1', 'C4', 'E4', 'G4', 'B4'],
    'Fmaj9': ['F2', 'A3', 'C4', 'E4', 'G4'],
  },
  sections: [
    { name: 'swell', bars: 8, prog: ['Cm9', 'G#maj7', 'D#maj7', 'A#sus2', 'Cm9', 'G#maj7', 'D#maj7', 'A#sus2'], parts: { pad: PAD, bass: { notes: BASS_A } } },
    { name: 'shimmer', bars: 8, prog: ['Cmaj7s11', 'Gsus2', 'Am9', 'Fmaj9', 'Cmaj7s11', 'Gsus2', 'Am9', 'Fmaj9'], parts: { pad: PAD, arp: ARP, bass: { notes: BASS_B } }, drums: SOFT },
    { name: 'halo', bars: 8, prog: ['Cm9', 'G#maj7', 'D#maj7', 'A#sus2', 'Cm9', 'G#maj7', 'D#maj7', 'A#sus2'], parts: { pad: PAD, arp: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'afterimage', bars: 4, prog: ['Cm9', 'G#maj7', 'D#maj7', 'A#sus2'], parts: { pad: PAD, lead: { notes: LEAD_B } } },
  ],
};
