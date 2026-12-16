// Koto Rain — Japanese lofi in A, built on the hirajoshi-style scale (A B C E F): plucked koto arpeggios, a breathy shakuhachi tune, a distant temple bell and rain.

const KOTO = { arp: '0.1.2.3.2.1.0.1.', len: 3 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 16, 0.8]] };
const FLUTE = [
  [[0, 'E5', 6], [6, 'C5', 2], [8, 'A4', 8]],
  [[0, 'F5', 4], [4, 'E5', 4], [8, 'C5', 8]],
  [[0, 'A5', 6], [6, 'F5', 2], [8, 'E5', 4], [12, 'C5', 4]],
  [[0, 'B4', 4], [4, 'E5', 4], [8, 'A4', 8]],
];
const BELL = [[[0, 'A5', 16]], [], [], []];
const RAIN = { hat: 'x.xxx.xx.xxxx.x.' };
const SOFT = { kick: 'X.........x.....', snare: '....x.......x...', hat: 'x.xxx.xx.xxxx.x.' };
const PROG = ['Am9', 'Fmaj7', 'Dm9', 'Esus'];

export default {
  id: 'koto-rain',
  title: 'Koto Rain',
  mood: ['lofi', 'japanese'],
  use: 'rainy shrine, tea house, quiet town level, night study',
  key: 'A hirajoshi',
  bpm: 68,
  swing: 0.1,
  humanize: 0.015,
  master: { wobble: true, crackle: 0.5, tone: 5000, drive: 1.2, duck: 0.1, reverb: 0.6, reverbTime: 2.8, echoSteps: 3, drumTone: 9000 },
  kit: {
    kick: { from: 95, to: 50, sweep: 0.07, decay: 0.28, level: 0.7 },
    snare: { freq: 2200, q: 0.6, level: 0.2, decay: 0.12, body: 190, bodyLevel: 0.1, late: 0.01 },
    hat: { freq: 4000, level: 0.05, decay: 0.1 },
  },
  instruments: {
    koto: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.18 }], cutoff: 1400, filterEnv: 2500, filterDecay: 0.06, env: [0.002, 0.9, 0.04, 0.4], level: 0.3, glide: { from: -1, time: 0.04 }, reverb: 0.5, echo: 0.2 },
    flute: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.25 }], cutoff: 2000, env: [0.08, 0.3, 0.75, 0.4], level: 0.16, vibrato: { rate: 4.8, depth: 0.008, delay: 0.4 }, breath: { level: 0.08, freq: 2.2, q: 2 }, reverb: 0.55, echo: 0.2, gate: 0.95 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'triangle', detune: 8 }], cutoff: 700, env: [1.4, 1, 0.85, 2], level: 0.1, reverb: 0.8 },
    bell: { type: 'epiano', ratio: 3.5, index: 0.5, indexDecay: 0.6, decay: 4, sustain: 0.05, release: 2, level: 0.16, reverb: 0.8, echo: 0.3 },
    bass: { type: 'synth', wave: 'sine', env: [0.2, 1, 0.9, 0.8], level: 0.14 },
  },
  chords: {
    Am9: ['A1', 'E3', 'B3', 'C4', 'E4'],
    Fmaj7: ['F1', 'C3', 'E3', 'A3', 'C4'],
    Dm9: ['D2', 'A3', 'C4', 'E4', 'F4'],
    Esus: ['E2', 'B3', 'E4', 'A4'],
  },
  sections: [
    { name: 'rain', bars: 4, prog: PROG, parts: { pad: PAD, bell: { notes: BELL } }, drums: RAIN },
    { name: 'koto', bars: 8, prog: PROG, parts: { pad: PAD, koto: KOTO, bass: BASS }, drums: RAIN },
    { name: 'shakuhachi', bars: 8, prog: PROG, parts: { pad: PAD, koto: KOTO, bass: BASS, flute: { notes: FLUTE } }, drums: SOFT },
    { name: 'shakuhachi, again', bars: 8, prog: PROG, parts: { pad: PAD, koto: KOTO, bass: BASS, flute: { notes: FLUTE, octave: 1 } }, drums: SOFT },
    { name: 'bell', bars: 4, prog: PROG, parts: { pad: PAD, koto: KOTO, bell: { notes: BELL } }, drums: RAIN },
  ],
};
