// Dhol Rush — bhangra in D: the dhol's chaal rhythm (dagga on the low head, tilli on the high), a tumbi riff, hey-shout synth stabs.

const TUMBI = [
  [[0, 'D5', 1], [2, 'D5', 1], [3, 'F5', 1], [4, 'G5', 2], [6, 'F5', 1], [7, 'D5', 1], [8, 'C5', 2], [10, 'D5', 2], [12, 'D5', 1], [14, 'A4', 2]],
  [[0, 'D5', 1], [2, 'D5', 1], [3, 'F5', 1], [4, 'A5', 2], [6, 'G5', 1], [7, 'F5', 1], [8, 'G5', 2], [10, 'F5', 2], [12, 'D5', 4]],
];
const LEAD = [
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'F5', 2], [8, 'G5', 4], [12, 'A5', 4]],
  [[0, 'C6', 4], [4, 'A5', 2], [6, 'G5', 2], [8, 'F5', 2], [10, 'G5', 2], [12, 'D5', 4]],
];
const BASS = { line: '0..0..0.0..0..c.', len: 1.2 };
// chaal: dagga (low) on the long beats, tilli (high) filling
const DHOL = { tom: ['l..h.hl.l..h.hl.', 'l..h.hl.l.hh.hhh'], kick: 'X.....X.X.....X.', hat: 'x.x.x.x.x.x.x.x.' };
const STABS = { comp: [[0, 1, 1], [6, 1, 0.9]] };
const PROG = ['Dm', 'Dm', 'C', 'Dm'];

export default {
  id: 'dhol-rush',
  title: 'Dhol Rush',
  mood: ['bhangra', 'energetic'],
  use: 'wedding party, festival race, celebration',
  key: 'D Dorian',
  bpm: 100,
  humanize: 0.004,
  master: { tone: 9500, drive: 1.4, duck: 0.4, reverb: 0.35, reverbTime: 1.5, drumTone: 10000 },
  kit: {
    kick: { from: 90, to: 45, sweep: 0.08, decay: 0.3, level: 0.9 },
    tom: { from: 160, to: 90, decay: 0.2, level: 0.55, skin: 0.25 },
    hat: { freq: 7000, level: 0.06, decay: 0.025 },
  },
  instruments: {
    tumbi: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5, octave: 1 }], cutoff: 2600, filterEnv: 3500, filterDecay: 0.03, q: 3, env: [0.001, 0.12, 0.1, 0.08], level: 0.6, pan: 0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1.2 }], cutoff: 500, filterEnv: 600, filterDecay: 0.05, env: [0.003, 0.2, 0.6, 0.05], level: 0.15 },
    stabs: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 3000, env: [0.005, 0.15, 0.3, 0.08], level: 0.19, reverb: 0.3 },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 2800, env: [0.02, 0.2, 0.85, 0.1], level: 0.16, vibrato: { rate: 6, depth: 0.012, delay: 0.15 }, reverb: 0.3, echo: 0.2, gate: 0.92 },
  },
  chords: {
    Dm: ['D2', 'D4', 'F4', 'A4'],
    C: ['C2', 'C4', 'E4', 'G4'],
  },
  sections: [
    { name: 'dhol', bars: 4, prog: PROG, parts: { bass: BASS }, drums: DHOL },
    { name: 'tumbi', bars: 8, prog: PROG, parts: { tumbi: { notes: TUMBI }, bass: BASS, stabs: STABS }, drums: DHOL },
    { name: 'balle', bars: 8, prog: PROG, parts: { tumbi: { notes: TUMBI }, bass: BASS, stabs: STABS, lead: { notes: LEAD } }, drums: DHOL },
  ],
};
