// Velvet Trio — jazz-hop in Bb major: acoustic-leaning piano, a walking bass written note by note, soft brushes and a solo chorus between two heads.

const COMP = { comp: [[0, 3, 0.8], [6, 2, 0.5], [10, 3, 0.7]], strum: 0.01 };
const BASS = [
  [[0, 'Bb1', 3], [4, 'D2', 3], [8, 'F2', 3], [12, 'A2', 3]],
  [[0, 'G1', 3], [4, 'Bb1', 3], [8, 'D2', 3], [12, 'F2', 3]],
  [[0, 'C2', 3], [4, 'Eb2', 3], [8, 'G2', 3], [12, 'Bb2', 3]],
  [[0, 'F2', 3], [4, 'A2', 3], [8, 'C3', 3], [12, 'Eb3', 3]],
  [[0, 'Bb1', 3], [4, 'D2', 3], [8, 'F2', 3], [12, 'A2', 3]],
  [[0, 'G1', 3], [4, 'Bb1', 3], [8, 'D2', 3], [12, 'F2', 3]],
  [[0, 'Eb2', 3], [4, 'G2', 3], [8, 'Bb2', 3], [12, 'D3', 3]],
  [[0, 'F2', 3], [4, 'A2', 3], [8, 'C3', 3], [12, 'E3', 3]],
];
const HEAD = [
  [[0, 'F5', 4], [4, 'D5', 2], [6, 'F5', 2], [8, 'A5', 6], [14, 'G5', 2]],
  [[0, 'G5', 4], [4, 'F5', 4], [8, 'D5', 8]],
  [[0, 'Eb5', 4], [4, 'G5', 4], [8, 'Bb5', 4], [12, 'G5', 4]],
  [[0, 'A5', 4], [4, 'F5', 2], [6, 'Eb5', 2], [8, 'C5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'Bb5', 6], [14, 'A5', 2]],
  [[0, 'G5', 4], [4, 'D5', 4], [8, 'Bb4', 8]],
  [[0, 'Bb5', 4], [4, 'G5', 4], [8, 'D5', 8]],
  [[0, 'C5', 2], [2, 'Eb5', 2], [4, 'F5', 4], [8, 'A4', 8]],
];
const SOLO = [
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'A5', 2], [6, 'C6', 2], [8, 'Bb5', 4], [12, 'F5', 4]],
  [[0, 'G5', 2], [2, 'F5', 2], [4, 'D5', 2], [6, 'Bb4', 2], [8, 'D5', 4], [12, 'F5', 4]],
  [[0, 'G5', 2], [2, 'Bb5', 2], [4, 'Eb6', 4], [8, 'D6', 2], [10, 'Bb5', 2], [12, 'G5', 4]],
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'Eb6', 2], [6, 'C6', 2], [8, 'A5', 4], [12, 'F5', 4]],
  [[0, 'F5', 2], [2, 'A5', 2], [4, 'D6', 4], [8, 'C6', 2], [10, 'A5', 2], [12, 'F5', 4]],
  [[0, 'D6', 2], [2, 'Bb5', 2], [4, 'G5', 2], [6, 'F5', 2], [8, 'D5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'D6', 4], [12, 'Bb5', 4]],
  [[0, 'C6', 2], [2, 'A5', 2], [4, 'Eb5', 2], [6, 'F5', 2], [8, 'A5', 8]],
];
const BRUSH = { kick: 'X.........x.....', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx' };
const FILL = { snare: '....x.......xxxx' };
const PROG = ['Bbmaj7', 'Gm7', 'Cm7', 'F7', 'Bbmaj7', 'Gm7', 'Ebmaj7', 'F7'];

export default {
  id: 'velvet-trio',
  title: 'Velvet Trio',
  mood: ['lofi', 'jazz-hop'],
  use: 'jazz club, detective office, late-night menu',
  key: 'Bb major',
  bpm: 80,
  swing: 0.24,
  humanize: 0.01,
  master: { crackle: 0.2, tone: 6500, drive: 1.2, duck: 0.2, reverb: 0.45, reverbTime: 1.8, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 100, to: 48, sweep: 0.08, decay: 0.3, level: 0.85 },
    snare: { freq: 3000, q: 0.6, level: 0.4, decay: 0.2, body: 200, bodyLevel: 0.08, late: 0.01 },
    hat: { freq: 6500, level: 0.1, decay: 0.05 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.8, indexDecay: 0.3, decay: 0.9, sustain: 0.15, release: 0.35, level: 0.2, reverb: 0.3, duck: true },
    piano: { type: 'epiano', ratio: 1, index: 0.8, indexDecay: 0.3, decay: 0.9, sustain: 0.15, release: 0.35, level: 0.32, reverb: 0.35, echo: 0.1, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 700, env: [0.01, 0.4, 0.5, 0.12], level: 0.19 },
  },
  chords: {
    Bbmaj7: ['Bb1', 'D3', 'A3', 'C4', 'F4'],
    Gm7: ['G1', 'F3', 'Bb3', 'D4', 'G4'],
    Cm7: ['C2', 'Bb3', 'Eb4', 'G4'],
    F7: ['F1', 'Eb3', 'A3', 'C4', 'F4'],
    Ebmaj7: ['Eb2', 'D3', 'G3', 'Bb3', 'D4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: PROG.slice(0, 4), parts: { keys: COMP } },
    { name: 'head', bars: 8, prog: PROG, parts: { keys: COMP, bass: { notes: BASS }, piano: { notes: HEAD } }, drums: BRUSH, fill: FILL },
    { name: 'solo', bars: 8, prog: PROG, parts: { keys: COMP, bass: { notes: BASS }, piano: { notes: SOLO } }, drums: BRUSH, fill: FILL },
    { name: 'head, again', bars: 8, prog: PROG, parts: { keys: COMP, bass: { notes: BASS }, piano: { notes: HEAD } }, drums: BRUSH, fill: FILL },
    { name: 'last call', bars: 4, prog: PROG.slice(0, 4), parts: { keys: COMP, bass: { notes: BASS.slice(0, 4) } } },
  ],
};
