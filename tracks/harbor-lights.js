// Harbor Lights — city pop in the 80s style: FM electric piano, slap bass, bright brass stabs, a smooth lead, in F.

const KEYS = { comp: [[0, 3, 0.8], [6, 2, 0.6], [10, 3, 0.7], [14, 2, 0.5]] };
const SLAP = { line: '0..c..0.7.0.c.0.', len: 0.8 };
const STABS = { comp: [[6, 1, 0.9], [14, 1, 0.8]] };
const DRUMS = { kick: 'X.....X...X.....', snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xO' };
const FILL = { tom: '............hmll', snare: '....X.......x.x.' };

const LEAD = [
  [[0, 'A5', 2], [2, 'G5', 2], [4, 'E5', 2], [6, 'C5', 4], [12, 'D5', 2], [14, 'E5', 2]],
  [[0, 'F5', 6], [6, 'E5', 2], [8, 'D5', 4], [12, 'C5', 4]],
  [[0, 'G5', 2], [2, 'A5', 2], [4, 'C6', 4], [8, 'B5', 2], [10, 'A5', 2], [12, 'G5', 4]],
  [[0, 'A5', 12], [12, 'G5', 2], [14, 'F5', 2]],
];
const PROG = ['Bbmaj7', 'Am7', 'Gm7', 'C7sus', 'Bbmaj7', 'Am7', 'Dm7', 'C7sus'];

export default {
  id: 'harbor-lights',
  title: 'Harbor Lights',
  mood: ['city pop', 'breezy'],
  use: 'driving at dusk, menu, seaside town',
  key: 'F major',
  bpm: 112,
  humanize: 0.004,
  master: { tone: 9000, drive: 1.2, duck: 0, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 10000 },
  kit: {
    kick: { from: 120, to: 50, sweep: 0.05, decay: 0.22, level: 0.85 },
    snare: { freq: 2000, q: 0.8, level: 0.4, decay: 0.15, body: 210, bodyLevel: 0.2, late: 0 },
    hat: { freq: 8000, level: 0.08, decay: 0.03, open: 0.15 },
    tom: { from: 170, to: 100, decay: 0.3, level: 0.45 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.4, indexDecay: 0.4, decay: 1.2, sustain: 0.3, release: 0.3, level: 0.16, reverb: 0.4, tremolo: 0.2, tremoloRate: 5 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 600, filterEnv: 1800, filterDecay: 0.04, q: 2, env: [0.002, 0.15, 0.5, 0.05], level: 0.2 },
    brass: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }], cutoff: 2600, filterEnv: 1500, filterDecay: 0.08, env: [0.01, 0.15, 0.5, 0.08], level: 0.18, reverb: 0.3, pan: 0.25 },
    lead: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.3, detune: 5 }], cutoff: 3000, env: [0.02, 0.3, 0.8, 0.15], level: 0.17, vibrato: { rate: 5.5, depth: 0.006, delay: 0.3 }, echo: 0.3, reverb: 0.4, gate: 0.92 },
  },
  chords: {
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4'],
    Am7: ['A1', 'G3', 'C4', 'E4'],
    Gm7: ['G1', 'F3', 'Bb3', 'D4'],
    C7sus: ['C2', 'Bb3', 'F4', 'G4'],
    Dm7: ['D2', 'C4', 'F4', 'A4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: ['Bbmaj7', 'Am7', 'Gm7', 'C7sus'], parts: { keys: KEYS, bass: SLAP, brass: STABS }, drums: DRUMS, fill: FILL },
    { name: 'verse', bars: 8, prog: PROG, parts: { keys: KEYS, bass: SLAP, lead: { notes: LEAD } }, drums: DRUMS, fill: FILL },
    { name: 'chorus', bars: 8, prog: PROG, parts: { keys: KEYS, bass: SLAP, brass: STABS, lead: { notes: LEAD, octave: 1 } }, drums: DRUMS, fill: FILL },
  ],
};
