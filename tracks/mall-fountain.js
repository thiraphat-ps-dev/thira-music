// Mall Fountain — vaporwave in Db: slowed, warbly FM keys, a lush major-seventh loop, gated snare, tape wobble.

const KEYS = { comp: [[0, 6, 0.8], [6, 2, 0.6], [8, 8, 0.7]] };
const BASS = { line: [[0, 0, 6, 1], [6, 7, 2, 0.7], [8, 0, 6, 0.9], [14, 12, 2, 0.6]] };
const DRUMS = { kick: 'X.......X.......', snare: '....X.......X...', hat: '..x...x...x...x.' };

const SAX = [
  [[0, 'F5', 4], [4, 'Eb5', 2], [6, 'C5', 2], [8, 'Ab5', 8]],
  [[0, 'Gb5', 6], [6, 'F5', 2], [8, 'Eb5', 8]],
];
const PROG = ['Dbmaj7', 'Bbm9', 'Gbmaj7', 'Ab13'];

export default {
  id: 'mall-fountain',
  title: 'Mall Fountain',
  mood: ['vaporwave', 'dreamy'],
  use: 'empty mall, retro menu, surreal level',
  key: 'Db major',
  bpm: 80,
  humanize: 0.004,
  master: { tone: 5000, drive: 1.3, wobble: true, crackle: 0.1, duck: 0.3, reverb: 0.9, reverbTime: 3.5, echoSteps: 6, echoFeedback: 0.4, drumTone: 6000 },
  kit: {
    kick: { from: 110, to: 46, sweep: 0.06, decay: 0.3, level: 0.8 },
    snare: { freq: 1500, q: 0.6, level: 0.5, decay: 0.35, body: 180, bodyLevel: 0.25, late: 0 },
    hat: { freq: 4500, level: 0.12, decay: 0.04 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.8, indexDecay: 0.6, decay: 2, sustain: 0.35, release: 0.6, level: 0.15, tremolo: 0.25, tremoloRate: 3, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 450, env: [0.02, 0.4, 0.7, 0.2], level: 0.135 },
    sax: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.6 }], cutoff: 1500, q: 1.5, env: [0.08, 0.3, 0.8, 0.3], level: 0.14, vibrato: { rate: 4.5, depth: 0.01, delay: 0.3 }, reverb: 0.8, echo: 0.4, gate: 0.95 },
  },
  chords: {
    Dbmaj7: ['Db2', 'C4', 'F4', 'Ab4'],
    Bbm9: ['Bb1', 'Db4', 'F4', 'C5'],
    Gbmaj7: ['Gb1', 'Bb3', 'Db4', 'F4'],
    Ab13: ['Ab1', 'Gb3', 'C4', 'F4'],
  },
  sections: [
    { name: 'escalator', bars: 4, prog: PROG, parts: { keys: KEYS, bass: BASS } },
    { name: 'food court', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS }, drums: DRUMS },
    { name: 'fountain', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, sax: { notes: SAX } }, drums: DRUMS },
  ],
};
