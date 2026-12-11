// Surin Nights — an original tune in the style of kantrum (southern Isan, Khmer-Thai): a bowed tro fiddle with slides,
// skor drums in a steady trot, ching and chap, a plucked kse diev-like drone, on an A minor pentatonic.

const DRONE = { arp: '0...0...0...0...', len: 3.5 };
const BASS = { line: [[0, 0, 3, 1], [6, 7, 2, 0.7], [8, 0, 3, 0.9], [14, 7, 2, 0.7]] };
const SKOR = { tom: ['l.m.l.m.l.mml.m.', 'l.m.l.m.l.m.hhmm'], hat: 'O...x...O...x...', kick: 'X.......X.......' };

const TRO = [
  [[0, 'E5', 3], [3, 'D5', 1], [4, 'C5', 2], [6, 'D5', 2], [8, 'E5', 2], [10, 'G5', 2], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'C5', 2], [4, 'A4', 4], [8, 'C5', 2], [10, 'D5', 2], [12, 'A4', 4]],
  [[0, 'A5', 3], [3, 'G5', 1], [4, 'E5', 2], [6, 'G5', 2], [8, 'A5', 2], [10, 'C6', 2], [12, 'A5', 4]],
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'D5', 2], [6, 'C5', 2], [8, 'A4', 8]],
];
const PROG = ['Am', 'G', 'Am', 'Am'];

export default {
  id: 'kantrum-surin',
  title: 'Surin Nights',
  mood: ['kantrum', 'thai', 'trance-like'],
  use: 'Isan village night, ritual, festival dance',
  key: 'A minor pentatonic',
  bpm: 118,
  humanize: 0.006,
  master: { tone: 8500, drive: 1.2, duck: 0, reverb: 0.5, reverbTime: 2, echoSteps: 3, echoFeedback: 0.25, drumTone: 9000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.3, level: 0.6 },
    hat: { freq: 6500, level: 0.08, decay: 0.03, open: 0.4 },
    tom: { from: 150, to: 95, decay: 0.22, level: 0.4, skin: 0.2 },
  },
  instruments: {
    tro: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 9, gain: 0.5 }], cutoff: 2200, q: 2.5, env: [0.06, 0.2, 0.85, 0.12], level: 0.28, vibrato: { rate: 6, depth: 0.016, delay: 0.1 }, reverb: 0.4, gate: 0.95 },
    drone: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 1400, filterEnv: 2000, filterDecay: 0.06, env: [0.002, 0.8, 0.2, 0.5], level: 0.2, reverb: 0.4, pan: -0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.3, 0.6, 0.1], level: 0.2 },
  },
  chords: {
    Am: ['A1', 'A3', 'E4'],
    G: ['G1', 'G3', 'D4'],
  },
  sections: [
    { name: 'call', bars: 4, prog: PROG, parts: { drone: DRONE, tro: { notes: TRO.slice(2) } } },
    { name: 'trot', bars: 8, prog: PROG, parts: { drone: DRONE, bass: BASS, tro: { notes: TRO } }, drums: SKOR },
    { name: 'trot, higher', bars: 8, prog: PROG, parts: { drone: DRONE, bass: BASS, tro: { notes: TRO, octave: 1 } }, drums: SKOR },
  ],
};
