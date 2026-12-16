// Tram Line 9 — a lofi head in 5/4 (3+2) in A dorian: piano comp, walking bass, vibes tune, brushes and a bridge that leaves the mode.

const KEYS = { comp: [[0, 5, 0.8], [6, 2, 0.5], [12, 4, 0.7], [16, 3, 0.6]], strum: 0.01 };
const BASS_A = [
  [[0, 'A2', 3], [4, 'E3', 3], [8, 'G3', 3], [12, 'E3', 3], [16, 'C3', 3]],
  [[0, 'D2', 3], [4, 'A2', 3], [8, 'C3', 3], [12, 'F#2', 3], [16, 'A2', 3]],
  [[0, 'G2', 3], [4, 'D3', 3], [8, 'B2', 3], [12, 'F#2', 3], [16, 'D3', 3]],
  [[0, 'E2', 3], [4, 'B2', 3], [8, 'D3', 3], [12, 'B2', 3], [16, 'G2', 3]],
];
const BASS_B = [
  [[0, 'F2', 3], [4, 'C3', 3], [8, 'A2', 3], [12, 'E3', 3], [16, 'C3', 3]],
  [[0, 'E2', 3], [4, 'B2', 3], [8, 'G2', 3], [12, 'D3', 3], [16, 'B2', 3]],
  [[0, 'D2', 3], [4, 'A2', 3], [8, 'F2', 3], [12, 'C3', 3], [16, 'A2', 3]],
  [[0, 'E2', 3], [4, 'B2', 3], [8, 'G#2', 3], [12, 'D3', 3], [16, 'B2', 3]],
];
const HEAD = [
  [[0, 'E5', 4], [4, 'G5', 2], [6, 'A5', 6], [12, 'G5', 4], [16, 'E5', 4]],
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'C6', 4], [12, 'A5', 4], [16, 'F#5', 4]],
  [[0, 'D5', 6], [6, 'G5', 2], [8, 'B5', 6], [14, 'A5', 2], [16, 'G5', 4]],
  [[0, 'G5', 4], [4, 'E5', 2], [6, 'D5', 2], [8, 'B4', 8], [16, 'E5', 4]],
  [[0, 'A5', 6], [6, 'G5', 2], [8, 'E5', 4], [12, 'C5', 4], [16, 'E5', 4]],
  [[0, 'D5', 4], [4, 'F#5', 4], [8, 'A5', 6], [14, 'C6', 2], [16, 'A5', 4]],
  [[0, 'B5', 4], [4, 'A5', 2], [6, 'G5', 2], [8, 'D5', 6], [14, 'F#5', 2], [16, 'G5', 4]],
  [[0, 'E5', 8], [8, 'B4', 4], [12, 'D5', 4], [16, 'E5', 4]],
];
const BRIDGE = [
  [[0, 'A5', 6], [6, 'C6', 2], [8, 'B5', 6], [14, 'A5', 6]],
  [[0, 'G5', 4], [4, 'B5', 4], [8, 'A5', 4], [12, 'G5', 4], [16, 'E5', 4]],
  [[0, 'F5', 6], [6, 'E5', 2], [8, 'D5', 6], [14, 'C5', 6]],
  [[0, 'D5', 4], [4, 'G#5', 4], [8, 'B5', 8], [16, 'G#5', 4]],
];
const GROOVE = { kick: 'X...........X.......', snare: '........x.......x...', hat: 'x.x.x.x.x.x.x.x.x.x.' };
const SOFT = { hat: 'x.x.x.x.x.x.x.x.x.x.' };
const FILL = { snare: '........x.......xxxx' };

export default {
  id: 'tram-line-9',
  title: 'Tram Line 9',
  mood: ['lofi', 'odd-meter'],
  use: 'city tram ride, odd-time cafe, thoughtful commute',
  key: 'A dorian',
  bpm: 84,
  stepsPerBar: 20,
  swing: 0.14,
  humanize: 0.01,
  master: { crackle: 0.3, tone: 6000, drive: 1.2, duck: 0.15, reverb: 0.45, reverbTime: 1.9, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.26, level: 0.832 },
    snare: { freq: 2800, q: 0.6, level: 0.297, decay: 0.12, body: 200, bodyLevel: 0.1, late: 0.006 },
    hat: { freq: 6800, level: 0.083, decay: 0.04 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.9, indexDecay: 0.22, decay: 0.9, sustain: 0.1, release: 0.4, level: 0.2, reverb: 0.4, echo: 0.08, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.219 },
    lead: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.2, tremolo: 0.5, tremoloRate: 5, reverb: 0.5, echo: 0.25, duck: true },
  },
  chords: {
    Am9: ['A1', 'G3', 'B3', 'C4', 'E4'],
    D9: ['D2', 'C4', 'E4', 'F#4', 'A4'],
    Gmaj7: ['G1', 'B3', 'D4', 'F#4'],
    Em7: ['E2', 'D4', 'G4', 'B4'],
    Fmaj7s11: ['F2', 'A3', 'C4', 'E4', 'B4'],
    Dm9: ['D2', 'C4', 'E4', 'F4', 'A4'],
    E7: ['E2', 'D4', 'G#4', 'B4'],
  },
  sections: [
    { name: 'platform', bars: 2, prog: ['Am9', 'D9'], parts: { keys: KEYS } },
    { name: 'head', bars: 8, prog: ['Am9', 'D9', 'Gmaj7', 'Em7'], parts: { keys: KEYS, bass: { notes: BASS_A }, lead: { notes: HEAD } }, drums: GROOVE, fill: FILL },
    { name: 'bridge', bars: 4, prog: ['Fmaj7s11', 'Em7', 'Dm9', 'E7'], parts: { keys: KEYS, bass: { notes: BASS_B }, lead: { notes: BRIDGE } }, drums: GROOVE, fill: FILL },
    { name: 'head, again', bars: 8, prog: ['Am9', 'D9', 'Gmaj7', 'Em7'], parts: { keys: KEYS, bass: { notes: BASS_A }, lead: { notes: HEAD } }, drums: GROOVE, fill: FILL },
    { name: 'terminus', bars: 2, prog: ['Am9', 'D9'], parts: { keys: KEYS, bass: { notes: BASS_A } }, drums: SOFT },
  ],
};
