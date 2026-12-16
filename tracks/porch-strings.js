// Porch Strings — folk lofi in D major: a fingerpicked guitar pattern, a gentle flute tune, a soft cajon-and-shaker beat and no Rhodes at all.

const PICK = { arp: '0.1.2.3.2.1.2.1.', len: 2.6 };
const BASS = { line: [[0, 0, 6, 1], [8, 7, 6, 0.7]] };
const TUNE = [
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'B5', 4], [4, 'A5', 4], [8, 'G5', 8]],
  [[0, 'F#5', 4], [4, 'D5', 4], [8, 'B4', 8]],
  [[0, 'E5', 4], [4, 'C#5', 4], [8, 'A4', 4], [12, 'C#5', 4]],
];
const SHAKE = { hat: 'x.x.x.x.x.x.x.x.' };
const CAJON = { kick: 'X.......X.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' };
const PROG = ['D', 'G', 'Bm', 'A'];

export default {
  id: 'porch-strings',
  title: 'Porch Strings',
  mood: ['lofi', 'folk'],
  use: 'farmhouse, road trip, campfire, slow sunny day',
  key: 'D major',
  bpm: 74,
  swing: 0.15,
  humanize: 0.01,
  master: { crackle: 0.25, tone: 6000, drive: 1.2, duck: 0, reverb: 0.35, reverbTime: 1.6, echoSteps: 3, drumTone: 9000 },
  kit: {
    kick: { from: 95, to: 55, sweep: 0.06, decay: 0.22, level: 0.45 },
    snare: { freq: 2600, q: 0.6, level: 0.2, decay: 0.1, body: 220, bodyLevel: 0.1, late: 0 },
    hat: { freq: 4500, level: 0.08, decay: 0.04 },
  },
  instruments: {
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.15 }, { wave: 'sine', octave: 1, gain: 0.2 }], cutoff: 1800, filterEnv: 1800, filterDecay: 0.08, env: [0.003, 0.7, 0.2, 0.3], level: 0.3, reverb: 0.35, echo: 0.12 },
    flute: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.18, vibrato: { rate: 5, depth: 0.005, delay: 0.3 }, breath: { level: 0.04, freq: 3, q: 3 }, reverb: 0.4, echo: 0.12, gate: 0.95 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.2 },
  },
  chords: {
    D: ['D2', 'A3', 'D4', 'F#4', 'A4'],
    G: ['G1', 'B3', 'D4', 'G4', 'B4'],
    Bm: ['B1', 'B3', 'D4', 'F#4', 'B4'],
    A: ['A1', 'A3', 'C#4', 'E4', 'A4'],
  },
  sections: [
    { name: 'strum', bars: 4, prog: PROG, parts: { guitar: PICK } },
    { name: 'verse', bars: 8, prog: PROG, parts: { guitar: PICK, bass: BASS }, drums: SHAKE },
    { name: 'tune', bars: 8, prog: PROG, parts: { guitar: PICK, bass: BASS, flute: { notes: TUNE } }, drums: SHAKE },
    { name: 'tune, with cajon', bars: 8, prog: PROG, parts: { guitar: PICK, bass: BASS, flute: { notes: TUNE } }, drums: CAJON },
    { name: 'last chord', bars: 4, prog: PROG, parts: { guitar: PICK, flute: { notes: TUNE } } },
  ],
};
