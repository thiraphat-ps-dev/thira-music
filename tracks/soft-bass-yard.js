// Soft Bass Yard — dub-flavoured lofi: an off-beat skank, a deep bass and a one-drop beat with long echoes, in G minor.

const COMP = { comp: [[2, 1, 0.8], [6, 1, 0.8], [10, 1, 0.8], [14, 1, 0.8]], strum: 0 };
const BASS_A = [
  [[0, 'G1', 6, 1], [8, 'G1', 3, 0.8], [12, 'D2', 3, 0.7]],
  [[0, 'F2', 6, 1], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.7]],
  [[0, 'Eb2', 6, 1], [8, 'Eb2', 3, 0.8], [12, 'Bb2', 3, 0.7]],
  [[0, 'F2', 6, 1], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.7]],
  [[0, 'G1', 6, 1], [8, 'G1', 3, 0.8], [12, 'D2', 3, 0.7]],
  [[0, 'F2', 6, 1], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.7]],
  [[0, 'Eb2', 6, 1], [8, 'Eb2', 3, 0.8], [12, 'Bb2', 3, 0.7]],
  [[0, 'F2', 6, 1], [8, 'F2', 3, 0.8], [12, 'C3', 3, 0.7]],
];
const BASS_B = [
  [[0, 'G1', 6, 1], [8, 'G1', 3, 0.8], [12, 'D2', 3, 0.7]],
  [[0, 'C2', 6, 1], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.7]],
  [[0, 'G1', 6, 1], [8, 'G1', 3, 0.8], [12, 'D2', 3, 0.7]],
  [[0, 'C2', 6, 1], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.7]],
  [[0, 'G1', 6, 1], [8, 'G1', 3, 0.8], [12, 'D2', 3, 0.7]],
  [[0, 'C2', 6, 1], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.7]],
  [[0, 'G1', 6, 1], [8, 'G1', 3, 0.8], [12, 'D2', 3, 0.7]],
  [[0, 'C2', 6, 1], [8, 'C2', 3, 0.8], [12, 'G2', 3, 0.7]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[0, 'G5', 2], [2, 'F5', 2], [4, 'G5', 4], [8, 'Bb5', 4]],
  [[0, 'F5', 2], [2, 'Eb5', 2], [4, 'F5', 4], [8, 'Eb5', 4], [12, 'Eb6', 4]],
  [[0, 'D6', 8]],
  [[0, 'F5', 2], [2, 'G5', 2], [4, 'Eb5', 4], [8, 'G5', 8]],
  [[0, 'Bb5', 2], [2, 'C6', 2], [4, 'D6', 4]],
  [[0, 'C6', 2], [2, 'D6', 2], [4, 'Eb6', 4]],
  [[0, 'D6', 8], [10, 'C6', 4]],
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 4], [8, 'G5', 8]],
];
const GROOVE = { kick: '........X.......', snare: '........x.......', hat: '..x...x...x...x.' };
const FILL = { snare: '........x...xxxx' };
const SOFT = { hat: '..x...x...x...x.' };
const BRK = { hat: '..x...x...x...x.' };
const FULL = { kick: '........X.......', snare: '........x.......', hat: '..x...x...x...x.' };

export default {
  id: 'soft-bass-yard',
  title: 'Soft Bass Yard',
  mood: ['lofi', 'dub'],
  use: 'island hub, sound-system lot, slow party',
  key: 'G minor',
  bpm: 76,
  swing: 0.14,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.35, tone: 4290, drive: 1.44, duck: 0.19, reverb: 0.59, reverbTime: 2.4, echoSteps: 6, drumTone: 6078 },
  kit: {
    kick: { from: 95, to: 45, sweep: 0.07, decay: 0.34, level: 0.9 },
    snare: { freq: 1600, q: 0.6, level: 0.35, decay: 0.2, body: 200, bodyLevel: 0.14, late: 0.008 },
    hat: { freq: 7000, level: 0.08, decay: 0.05 },
    clap: { freq: 1500, level: 0.25, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.93, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.14, tremolo: 0.18, tremoloRate: 3.46, reverb: 0.35, echo: 0.12, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 300, env: [0.01, 0.8, 0.8, 0.3], level: 0.159 },
    lead: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.163, vibrato: { rate: 5.26, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.45, echo: 0.15, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 700, env: [1.4, 1, 0.85, 1.8], level: 0.1, reverb: 0.75 },
  },
  chords: {
    'Gm7': ['G1', 'Bb3', 'D4', 'F4'],
    'F9': ['F2', 'A3', 'C4', 'Eb4', 'G4'],
    'Ebmaj7': ['Eb2', 'G3', 'Bb3', 'D4'],
    'Cm7': ['C2', 'Eb4', 'G4', 'Bb4'],
  },
  sections: [
    { name: 'tuning in', bars: 4, prog: ['Gm7', 'F9', 'Ebmaj7', 'F9'], parts: { bass: { notes: BASS_A } }, drums: SOFT },
    { name: 'skank', bars: 8, prog: ['Gm7', 'F9', 'Ebmaj7', 'F9', 'Gm7', 'F9', 'Ebmaj7', 'F9'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'melodica', bars: 8, prog: ['Gm7', 'F9', 'Ebmaj7', 'F9', 'Gm7', 'F9', 'Ebmaj7', 'F9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'echo chamber', bars: 8, prog: ['Gm7', 'Cm7', 'Gm7', 'Cm7', 'Gm7', 'Cm7', 'Gm7', 'Cm7'], parts: { keys: COMP, bass: { notes: BASS_B }, pad: PAD }, drums: GROOVE, fill: FILL },
    { name: 'melodica, again', bars: 8, prog: ['Gm7', 'F9', 'Ebmaj7', 'F9', 'Gm7', 'F9', 'Ebmaj7', 'F9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'tape stop', bars: 4, prog: ['Gm7', 'F9', 'Ebmaj7', 'F9'], parts: { bass: { notes: BASS_A } }, drums: SOFT },
  ],
};
