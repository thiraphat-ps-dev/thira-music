// Skankin' Pier — fast ska in Bb: upstroke guitar and organ on every off-beat, a walking bass, a horn section melody.

const UPS = { comp: [[2, 1, 0.9], [6, 1, 0.8], [10, 1, 0.9], [14, 1, 0.8]] };
const BASS = { line: '0.4.7.9.c.9.7.4.', len: 1.6 };
const DRUMS = { kick: 'X.......X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const FILL = { snare: '....X...X.XXXXXX', crash: '................' };

const HORNS = [
  [[0, 'F5', 2], [2, 'D5', 2], [4, 'Bb4', 2], [6, 'D5', 2], [8, 'F5', 4], [12, 'G5', 2], [14, 'F5', 2]],
  [[0, 'Eb5', 4], [4, 'G5', 4], [8, 'Bb5', 6], [14, 'A5', 2]],
  [[0, 'G5', 2], [2, 'F5', 2], [4, 'D5', 2], [6, 'Bb4', 2], [8, 'C5', 4], [12, 'D5', 4]],
  [[0, 'C5', 2], [2, 'D5', 2], [4, 'F5', 2], [6, 'A5', 2], [8, 'Bb5', 8]],
];
const PROG = ['Bb', 'Eb', 'Gm', 'F'];

export default {
  id: 'skankin-pier',
  title: "Skankin' Pier",
  mood: ['ska', 'upbeat'],
  use: 'arcade pier, minigame, cheerful chase',
  key: 'Bb major',
  bpm: 152,
  humanize: 0.003,
  master: { tone: 9000, drive: 1.3, duck: 0, reverb: 0.35, reverbTime: 1.5, drumTone: 10000 },
  kit: {
    kick: { from: 110, to: 48, sweep: 0.05, decay: 0.22, level: 0.85 },
    snare: { freq: 2200, q: 1, level: 0.45, decay: 0.1, body: 240, bodyLevel: 0.2, late: 0 },
    hat: { freq: 7500, level: 0.08, decay: 0.03 },
  },
  instruments: {
    guitar: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4 }], cutoff: 2400, filterEnv: 1500, filterDecay: 0.03, env: [0.002, 0.06, 0.2, 0.03], level: 0.3, pan: 0.3 },
    organ: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.5 }, { wave: 'square', octave: 1, gain: 0.08 }], env: [0.004, 0.1, 0.6, 0.03], level: 0.14, pan: -0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.8 }], cutoff: 700, env: [0.005, 0.2, 0.6, 0.05], level: 0.125 },
    horns: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }, { wave: 'sawtooth', octave: -1, gain: 0.5 }], cutoff: 2200, filterEnv: 1500, filterDecay: 0.1, env: [0.02, 0.2, 0.8, 0.1], level: 0.22, reverb: 0.3, gate: 0.88 },
  },
  chords: {
    Bb: ['Bb1', 'Bb3', 'D4', 'F4'],
    Eb: ['Eb2', 'Bb3', 'Eb4', 'G4'],
    Gm: ['G1', 'Bb3', 'D4', 'G4'],
    F: ['F1', 'A3', 'C4', 'F4'],
  },
  sections: [
    { name: 'pick-up', bars: 4, prog: PROG, parts: { guitar: UPS, bass: { line: BASS.line, len: 1.6 } }, drums: DRUMS, fill: FILL },
    { name: 'horns', bars: 8, prog: PROG, parts: { guitar: UPS, organ: UPS, bass: BASS, horns: { notes: HORNS } }, drums: DRUMS, fill: FILL },
    { name: 'organ break', bars: 4, prog: PROG, parts: { organ: { comp: [[2, 1, 1], [6, 1, 0.9], [10, 1, 1], [12, 1, 0.8], [14, 1, 0.9]] }, bass: BASS }, drums: { kick: DRUMS.kick, hat: DRUMS.hat } },
    { name: 'horns, again', bars: 8, prog: PROG, parts: { guitar: UPS, organ: UPS, bass: BASS, horns: { notes: HORNS, octave: 1 } }, drums: DRUMS, fill: FILL },
  ],
};
