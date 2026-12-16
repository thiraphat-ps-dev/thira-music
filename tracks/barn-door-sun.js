// Barn Door Sun — folk lofi: fingerpicked strings, a gentle tune and a soft shaker beat, in F major.

const COMP = { comp: [[0, 16, 0.8]], strum: 0.02 };
const ARP = { arp: '0..1.2.3..2.1.2.', len: 2.4 };
const BASS_A = [
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.6], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.6]],
  [[0, 'A1', 3, 1], [4, 'E2', 3, 0.6], [8, 'A1', 3, 0.8], [12, 'E2', 3, 0.6]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 3, 0.6], [8, 'Bb1', 3, 0.8], [12, 'F2', 3, 0.6]],
  [[0, 'C2', 3, 1], [4, 'G2', 3, 0.6], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.6]],
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.6], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.6]],
  [[0, 'A1', 3, 1], [4, 'E2', 3, 0.6], [8, 'A1', 3, 0.8], [12, 'E2', 3, 0.6]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 3, 0.6], [8, 'Bb1', 3, 0.8], [12, 'F2', 3, 0.6]],
  [[0, 'C2', 3, 1], [4, 'G2', 3, 0.6], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.6]],
];
const BASS_B = [
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.6], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.6]],
  [[0, 'C2', 3, 1], [4, 'G2', 3, 0.6], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.6]],
  [[0, 'D2', 3, 1], [4, 'A2', 3, 0.6], [8, 'D2', 3, 0.8], [12, 'A2', 3, 0.6]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 3, 0.6], [8, 'Bb1', 3, 0.8], [12, 'F2', 3, 0.6]],
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.6], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.6]],
  [[0, 'C2', 3, 1], [4, 'G2', 3, 0.6], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.6]],
  [[0, 'D2', 3, 1], [4, 'A2', 3, 0.6], [8, 'D2', 3, 0.8], [12, 'A2', 3, 0.6]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 3, 0.6], [8, 'Bb1', 3, 0.8], [12, 'F2', 3, 0.6]],
];
const LEAD_A = [
  [[0, 'C6', 6], [8, 'F6', 8]],
  [[0, 'C6', 6], [8, 'E6', 8]],
  [[0, 'D6', 4], [4, 'Bb5', 4], [8, 'A5', 2], [10, 'G5', 2], [12, 'Bb5', 4]],
  [[0, 'C6', 2], [2, 'D6', 2], [4, 'C6', 4], [8, 'F5', 8]],
  [[0, 'A5', 12]],
  [[0, 'A5', 12], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'C5', 2], [4, 'F5', 4], [8, 'F5', 4], [12, 'Bb5', 4]],
  [[0, 'G5', 6], [6, 'A5', 2], [8, 'C6', 8]],
];
const LEAD_B = [
  [[0, 'C5', 8], [8, 'F5', 8]],
  [[0, 'C5', 8], [8, 'E5', 8]],
  [[0, 'D5', 2], [2, 'F5', 2], [8, 'F5', 4], [12, 'A5', 4]],
  [[0, 'F5', 2], [2, 'G5', 2], [4, 'F5', 4], [8, 'C6', 8]],
  [[0, 'F6', 2], [2, 'E6', 2], [4, 'F6', 4], [12, 'A5', 4]],
  [[0, 'G5', 2], [2, 'D6', 2], [4, 'E6', 4], [8, 'C6', 4]],
  [[0, 'F5', 4], [4, 'G5', 2]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'C5', 8]],
];
const GROOVE = { hat: 'x.x.x.x.x.x.x.x.' };
const SOFT = { hat: '..x...x...x...x.' };
const FULL = { kick: 'X.......X.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' };
const BRK = { hat: 'x.x.x.x.x.x.x.x.' };

export default {
  id: 'barn-door-sun',
  title: 'Barn Door Sun',
  mood: ['lofi', 'folk'],
  use: 'farm level, road trip, sunny porch',
  key: 'F major',
  bpm: 79,
  swing: 0.16,
  humanize: 0.012,
  master: { wobble: false, crackle: 0.22, tone: 6405, drive: 1.2, duck: 0, reverb: 0.32, reverbTime: 1.49, drumTone: 9039, echoSteps: 3 },
  kit: {
    kick: { from: 95, to: 55, sweep: 0.07, decay: 0.22, level: 2.178 },
    snare: { freq: 2600, q: 0.6, level: 0.968, decay: 0.1, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 4500, level: 0.387, decay: 0.04 },
    clap: { freq: 1500, level: 1.21, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.12 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1400, filterEnv: 1500, filterDecay: 0.08, env: [0.003, 0.8, 0.2, 0.3], level: 0.217, reverb: 0.35, echo: 0.12, gate: 0.95, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.45 }], cutoff: 520, env: [0.012, 0.5, 0.6, 0.15], level: 0.2 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.159, vibrato: { rate: 5.21, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
  },
  chords: {
    'F': ['F2', 'A3', 'C4', 'F4', 'A4'],
    'Am': ['A1', 'C4', 'E4', 'A4', 'C5'],
    'Bb': ['Bb1', 'D4', 'F4', 'Bb4', 'D5'],
    'Csus4': ['C2', 'F3', 'G3', 'C4', 'F4'],
    'C': ['C2', 'E3', 'G3', 'C4', 'E4'],
    'Dm': ['D2', 'F3', 'A3', 'D4', 'F4'],
  },
  sections: [
    { name: 'strum', bars: 4, prog: ['F', 'Am', 'Bb', 'Csus4'], parts: { keys: ARP } },
    { name: 'verse', bars: 8, prog: ['F', 'Am', 'Bb', 'Csus4', 'F', 'Am', 'Bb', 'Csus4'], parts: { keys: ARP, bass: { notes: BASS_A } }, drums: GROOVE },
    { name: 'tune', bars: 8, prog: ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Dm', 'Bb'], parts: { keys: ARP, bass: { notes: BASS_B }, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'tune, with cajon', bars: 8, prog: ['F', 'Am', 'Bb', 'Csus4', 'F', 'Am', 'Bb', 'Csus4'], parts: { keys: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_B } }, drums: FULL },
    { name: 'last chord', bars: 4, prog: ['F', 'Am', 'Bb', 'Csus4'], parts: { keys: ARP, lead: { notes: LEAD_A } } },
  ],
};
