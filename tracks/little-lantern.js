// Little Lantern — a lullaby in 6/8 with a music-box pattern and a very soft pulse, in D major pentatonic.

const COMP = { comp: [[0, 12, 0.8]], strum: 0.02 };
const ARP = { arp: '0.1.2.1.2.3.', len: 2.2 };
const BASS_A = [
  [[0, 'D2', 12, 0.8]],
  [[0, 'B1', 12, 0.8]],
  [[0, 'G1', 12, 0.8]],
  [[0, 'A1', 12, 0.8]],
  [[0, 'D2', 12, 0.8]],
  [[0, 'B1', 12, 0.8]],
  [[0, 'G1', 12, 0.8]],
  [[0, 'A1', 12, 0.8]],
];
const BASS_B = [
  [[0, 'D2', 12, 0.8]],
  [[0, 'G1', 12, 0.8]],
  [[0, 'B1', 12, 0.8]],
  [[0, 'A1', 12, 0.8]],
  [[0, 'D2', 12, 0.8]],
  [[0, 'G1', 12, 0.8]],
  [[0, 'B1', 12, 0.8]],
  [[0, 'A1', 12, 0.8]],
];
const PAD = { comp: [[0, 12, 0.7]] };
const LEAD_A = [
  [[0, 'D6', 4], [8, 'D6', 4]],
  [[0, 'B5', 4], [4, 'D6', 4], [8, 'F#5', 4]],
  [[0, 'B5', 4], [4, 'D6', 4], [8, 'B5', 4]],
  [[0, 'A5', 6], [6, 'D6', 6]],
  [[0, 'A5', 6], [6, 'D6', 3], [9, 'F#6', 3]],
  [[0, 'B5', 6], [6, 'E6', 3], [9, 'A6', 3]],
  [[0, 'B5', 3], [3, 'E6', 3], [6, 'F#6', 6]],
  [[0, 'E6', 6], [6, 'D6', 6]],
];
const LEAD_B = [
  [[0, 'D6', 6], [6, 'A5', 3]],
  [[0, 'A6', 6], [6, 'B5', 3], [9, 'E6', 3]],
  [[0, 'D6', 6], [6, 'E6', 3], [9, 'F#6', 3]],
  [[0, 'E6', 6], [6, 'A6', 6]],
  [[0, 'F#6', 4], [4, 'E6', 8]],
  [[0, 'A6', 4], [4, 'B5', 8]],
  [[0, 'F#6', 6], [6, 'E6', 3], [9, 'A6', 3]],
  [[0, 'E6', 6], [6, 'A6', 6]],
];
const GROOVE = { kick: 'X...........', hat: '..x...x...x.' };
const SOFT = { hat: 'x...........' };
const BRK = { hat: '..x...x...x.' };
const FULL = { kick: 'X...........', hat: '..x...x...x.' };

export default {
  id: 'little-lantern',
  title: 'Little Lantern',
  mood: ['lofi', 'lullaby'],
  use: 'bedtime scene, child hero hub, soft intro',
  key: 'D major pentatonic',
  bpm: 63,
  stepsPerBar: 12,
  swing: 0.04,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.32, tone: 4682, drive: 1.02, duck: 0.0, reverb: 0.56, reverbTime: 2.99, drumTone: 7482, echoSteps: 3 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.25, level: 1.257 },
    snare: { freq: 2600, q: 0.6, level: 0.472, decay: 0.1, body: 200, bodyLevel: 0.06, late: 0.008 },
    hat: { freq: 7000, level: 0.189, decay: 0.04 },
    clap: { freq: 1500, level: 0.786, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 4, index: 0.34, indexDecay: 0.3, decay: 1, sustain: 0.05, release: 0.5, level: 0.2, reverb: 0.5, echo: 0.25 },
    bass: { type: 'synth', wave: 'sine', env: [0.5, 1, 0.9, 1], level: 0.198 },
    lead: { type: 'epiano', ratio: 4, index: 0.35, indexDecay: 0.3, decay: 1, sustain: 0.05, release: 0.5, level: 0.36, reverb: 0.5, echo: 0.25 },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.088, tremolo: 0.1, tremoloRate: 0.3, reverb: 0.85, echo: 0.2 },
  },
  chords: {
    'D': ['D2', 'F#3', 'A3', 'D4', 'F#4'],
    'Bm': ['B1', 'D4', 'F#4', 'B4', 'D5'],
    'G': ['G1', 'B3', 'D4', 'G4', 'B4'],
    'A': ['A1', 'C#4', 'E4', 'A4', 'C#5'],
    'Dadd9': ['D2', 'F#3', 'A3', 'E4', 'F#4'],
    'Gadd9': ['G1', 'B3', 'D4', 'A4', 'B4'],
    'Asus4': ['A1', 'D4', 'E4', 'A4', 'D5'],
  },
  sections: [
    { name: 'night light', bars: 8, prog: ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'G', 'A'], parts: { keys: ARP, pad: PAD } },
    { name: 'gentle', bars: 8, prog: ['Dadd9', 'Gadd9', 'Bm', 'Asus4', 'Dadd9', 'Gadd9', 'Bm', 'Asus4'], parts: { keys: ARP, pad: PAD, lead: { notes: LEAD_A } }, drums: SOFT },
    { name: 'dream', bars: 8, prog: ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'G', 'A'], parts: { keys: ARP, pad: PAD, bass: { notes: BASS_A }, lead: { notes: LEAD_B } }, drums: GROOVE },
    { name: 'quiet', bars: 4, prog: ['D', 'Bm', 'G', 'A'], parts: { keys: ARP } },
  ],
};
