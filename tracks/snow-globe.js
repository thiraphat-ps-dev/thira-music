// Snow Globe — winter theme in Eb: sleigh bells, celesta, pizzicato strings, a warm horn, soft brushed snare.

const PIZZ = { arp: '0.2.1.2.0.2.1.2.', len: 0.6 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 4, 1], [8, 7, 4, 0.8]] };
const BELLS = { hat: 'xxxxxxxxxxxxxxxx', snare: '....o.......o...' };

const CELESTA = [
  [[0, 'Bb5', 2], [2, 'G5', 2], [4, 'Eb5', 2], [6, 'G5', 2], [8, 'Bb5', 4], [12, 'C6', 4]],
  [[0, 'Bb5', 2], [2, 'Ab5', 2], [4, 'F5', 2], [6, 'Ab5', 2], [8, 'G5', 8]],
  [[0, 'C6', 2], [2, 'Bb5', 2], [4, 'G5', 2], [6, 'Eb5', 2], [8, 'F5', 4], [12, 'Ab5', 4]],
  [[0, 'G5', 4], [4, 'F5', 4], [8, 'Eb5', 8]],
];
const PROG = ['Eb', 'Ab', 'Cm', 'Bb'];

export default {
  id: 'snow-globe',
  title: 'Snow Globe',
  mood: ['winter', 'festive'],
  use: 'snow level, holiday event, cozy village',
  key: 'Eb major',
  bpm: 104,
  humanize: 0.005,
  master: { tone: 8500, drive: 1, duck: 0, reverb: 0.7, reverbTime: 2.8, echoSteps: 3, drumTone: 10000 },
  kit: {
    hat: { freq: 6000, level: 0.35, decay: 0.06 },
    snare: { freq: 3000, q: 0.5, level: 0.45, decay: 0.2, body: 200, bodyLevel: 0.02, late: 0 },
  },
  instruments: {
    pizz: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 1500, filterEnv: 1500, filterDecay: 0.03, env: [0.002, 0.12, 0.05, 0.08], level: 0.5, pan: -0.2 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'triangle', detune: 6 }], cutoff: 1200, env: [0.8, 1, 0.85, 1.2], level: 0.07, vibrato: { rate: 5, depth: 0.004, delay: 0.5 }, reverb: 0.7 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 500, env: [0.02, 0.4, 0.5, 0.3], level: 0.25 },
    celesta: { type: 'epiano', ratio: 4, index: 0.7, decay: 1.2, sustain: 0.1, release: 0.8, level: 0.28, reverb: 0.6, pan: 0.2 },
  },
  chords: {
    Eb: ['Eb2', 'Eb4', 'G4', 'Bb4'],
    Ab: ['Ab1', 'Eb4', 'Ab4', 'C5'],
    Cm: ['C2', 'Eb4', 'G4', 'C5'],
    Bb: ['Bb1', 'D4', 'F4', 'Bb4'],
  },
  sections: [
    { name: 'first flakes', bars: 4, prog: PROG, parts: { pizz: PIZZ, pad: PAD } },
    { name: 'sleigh', bars: 8, prog: PROG, parts: { pizz: PIZZ, pad: PAD, bass: BASS, celesta: { notes: CELESTA } }, drums: BELLS },
    { name: 'sleigh, higher', bars: 8, prog: PROG, parts: { pizz: PIZZ, pad: PAD, bass: BASS, celesta: { notes: CELESTA, octave: 1 } }, drums: BELLS },
  ],
};
