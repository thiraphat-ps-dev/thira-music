// Shibuya Nights — city-pop lofi in F major: lush maj9 Rhodes, a bouncing bass, a soft synth lead and an eight-bar turnaround through Em7 and C7.

const KEYS = { comp: [[0, 3, 0.8], [3, 1, 0.5], [6, 2, 0.7], [10, 3, 0.7], [14, 1, 0.5]], strum: 0.012 };
const BASS = { line: [[0, 0, 3, 1], [4, 0, 1, 0.6], [6, 12, 2, 0.8], [8, 7, 3, 0.8], [12, 0, 2, 0.7], [14, 5, 2, 0.6]] };
const LEAD = [
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'F5', 2], [8, 'C5', 8]],
  [[0, 'B4', 4], [4, 'D5', 4], [8, 'G5', 6], [14, 'F#5', 2]],
  [[0, 'E5', 4], [4, 'A5', 4], [8, 'G5', 4], [12, 'E5', 4]],
  [[0, 'F5', 6], [6, 'E5', 2], [8, 'D5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'Bb5', 6], [14, 'A5', 2]],
  [[0, 'G5', 4], [4, 'E5', 4], [8, 'Bb4', 4], [12, 'C5', 4]],
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 4], [8, 'G5', 4], [12, 'F5', 4]],
  [[0, 'E5', 8], [8, 'G5', 4], [12, 'Bb5', 4]],
];
const GROOVE = { kick: 'X.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' };
const FILL = { snare: '....x.....x.xxxx' };
const PROG = ['Fmaj9', 'Em7', 'Am7', 'Dm9', 'Gm9', 'C7', 'Fmaj9', 'C7'];

export default {
  id: 'shibuya-nights',
  title: 'Shibuya Nights',
  mood: ['lofi', 'japanese'],
  use: 'neon city, night taxi, retro shop, 80s-style drive',
  key: 'F major',
  bpm: 98,
  swing: 0.18,
  humanize: 0.01,
  master: { wobble: true, crackle: 0.25, tone: 6500, drive: 1.3, duck: 0.35, reverb: 0.45, reverbTime: 1.8, echoSteps: 3, drumTone: 7500 },
  kit: {
    kick: { from: 105, to: 48, sweep: 0.08, decay: 0.28, level: 0.8 },
    snare: { freq: 2400, q: 0.6, level: 0.35, decay: 0.14, body: 200, bodyLevel: 0.15, late: 0.008 },
    hat: { freq: 7500, level: 0.08, decay: 0.035 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.2, indexDecay: 0.5, decay: 1.1, sustain: 0.25, release: 0.35, level: 0.17, tremolo: 0.2, tremoloRate: 4, reverb: 0.35, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth', gain: 0.4 }, { wave: 'sine' }], cutoff: 600, filterEnv: 500, filterDecay: 0.08, env: [0.005, 0.2, 0.55, 0.06], level: 0.26 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }], cutoff: 1800, filterEnv: 800, filterDecay: 0.3, env: [0.03, 0.2, 0.7, 0.25], level: 0.24, vibrato: { rate: 5, depth: 0.006, delay: 0.3 }, reverb: 0.4, echo: 0.25, gate: 0.92, duck: true },
  },
  chords: {
    Fmaj9: ['F2', 'A3', 'C4', 'E4', 'G4'],
    Em7: ['E2', 'G3', 'B3', 'D4', 'G4'],
    Am7: ['A1', 'G3', 'C4', 'E4', 'G4'],
    Dm9: ['D2', 'C4', 'E4', 'F4', 'A4'],
    Gm9: ['G1', 'F3', 'A3', 'Bb3', 'D4'],
    C7: ['C2', 'Bb3', 'E4', 'G4', 'Bb4'],
  },
  sections: [
    { name: 'neon', bars: 4, prog: PROG.slice(0, 4), parts: { keys: KEYS } },
    { name: 'groove', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS }, drums: GROOVE, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, lead: { notes: LEAD } }, drums: GROOVE, fill: FILL },
    { name: 'theme, higher', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, lead: { notes: LEAD, octave: 1 } }, drums: GROOVE, fill: FILL },
    { name: 'taillights', bars: 4, prog: PROG.slice(0, 4), parts: { keys: KEYS, bass: BASS } },
  ],
};
