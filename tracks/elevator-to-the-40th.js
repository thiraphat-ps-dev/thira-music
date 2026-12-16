// Elevator to the 40th — a 6/8 lounge shuffle in Eb: sliding fretless bass, vibes, a swelling string pad and a little bell for every floor.

const KEYS = { comp: [[0, 3, 0.7], [6, 3, 0.6]], strum: 0.012 };
const PAD = { comp: [[0, 12, 0.7]] };
const BASS = [
  [[0, 'Eb2', 4], [6, 'Bb2', 3], [9, 'Eb3', 3]],
  [[0, 'Ab1', 4], [6, 'Eb2', 3], [9, 'Ab2', 3]],
  [[0, 'G1', 4], [6, 'D2', 3], [9, 'G2', 3]],
  [[0, 'F1', 4], [6, 'C2', 3], [9, 'F2', 3]],
  [[0, 'Bb1', 4], [6, 'F2', 3], [9, 'Bb2', 3]],
  [[0, 'Eb2', 4], [6, 'Bb2', 3], [9, 'G2', 3]],
];
const VIBES = [
  [[0, 'G5', 6], [6, 'A5', 3], [9, 'Bb5', 3]],
  [[0, 'C6', 6], [6, 'Bb5', 3], [9, 'G5', 3]],
  [[0, 'F5', 3], [3, 'G5', 3], [6, 'Bb5', 6]],
  [[0, 'Ab5', 6], [6, 'G5', 3], [9, 'F5', 3]],
  [[0, 'D5', 3], [3, 'F5', 3], [6, 'Ab5', 6]],
  [[0, 'G5', 12]],
];
const DING = [[[0, 'Bb6', 12]], [], [], [], [], []];
const SWAY = { kick: 'X...........', snare: '......x.....', hat: 'x.x.x.x.x.x.' };
const IDLE = { hat: 'x...x...x...' };

export default {
  id: 'elevator-to-the-40th',
  title: 'Elevator to the 40th',
  mood: ['lofi', 'lounge'],
  use: 'hotel lobby, skyscraper level, quiet ascent, loading between floors',
  key: 'Eb lydian',
  bpm: 92,
  stepsPerBar: 12,
  swing: 0.16,
  humanize: 0.01,
  master: { wobble: true, crackle: 0.15, tone: 6400, drive: 1.1, duck: 0.15, reverb: 0.55, reverbTime: 2.4, echoSteps: 3, drumTone: 7500 },
  kit: {
    kick: { from: 95, to: 52, sweep: 0.07, decay: 0.24, level: 1.057 },
    snare: { freq: 3000, q: 0.6, level: 0.381, decay: 0.12, body: 200, bodyLevel: 0.06, late: 0.006 },
    hat: { freq: 6800, level: 0.148, decay: 0.04 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.8, indexDecay: 0.5, decay: 1.2, sustain: 0.25, release: 0.4, level: 0.2, tremolo: 0.2, tremoloRate: 4, reverb: 0.35, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth' }, { wave: 'sawtooth', detune: 12 }], cutoff: 1100, env: [1.3, 0.8, 0.85, 1.6], level: 0.08, vibrato: { rate: 5, depth: 0.003, delay: 0.8 }, reverb: 0.7 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.6 }], cutoff: 700, env: [0.01, 0.4, 0.6, 0.12], level: 0.145, glide: { from: -2, time: 0.08 } },
    vibes: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.2, tremolo: 0.5, tremoloRate: 5, reverb: 0.5, echo: 0.25, duck: true },
    ding: { type: 'epiano', ratio: 5, index: 0.3, indexDecay: 0.4, decay: 2.5, sustain: 0.02, release: 1.5, level: 0.217, reverb: 0.7, echo: 0.2 },
  },
  chords: {
    Ebmaj7s11: ['Eb2', 'Bb3', 'D4', 'G4', 'A4'],
    Abmaj9: ['Ab1', 'G3', 'Bb3', 'C4', 'Eb4'],
    Gm9: ['G1', 'F3', 'A3', 'Bb3', 'D4'],
    Fm7: ['F2', 'Eb3', 'Ab3', 'C4'],
    Bb9: ['Bb1', 'Ab3', 'D4', 'F4', 'C5'],
  },
  sections: [
    { name: 'lobby', bars: 6, prog: ['Ebmaj7s11', 'Abmaj9', 'Gm9', 'Fm7', 'Bb9', 'Ebmaj7s11'], parts: { keys: KEYS, pad: PAD } },
    { name: 'ride up', bars: 12, prog: ['Ebmaj7s11', 'Abmaj9', 'Gm9', 'Fm7', 'Bb9', 'Ebmaj7s11'], parts: { keys: KEYS, bass: { notes: BASS } }, drums: SWAY },
    { name: 'floor 40', bars: 12, prog: ['Ebmaj7s11', 'Abmaj9', 'Gm9', 'Fm7', 'Bb9', 'Ebmaj7s11'], parts: { keys: KEYS, bass: { notes: BASS }, vibes: { notes: VIBES }, ding: { notes: DING } }, drums: SWAY },
    { name: 'sky lounge', bars: 6, prog: ['Ebmaj7s11', 'Abmaj9', 'Gm9', 'Fm7', 'Bb9', 'Ebmaj7s11'], parts: { pad: PAD, vibes: { notes: VIBES } }, drums: IDLE },
    { name: 'ride down', bars: 12, prog: ['Ebmaj7s11', 'Abmaj9', 'Gm9', 'Fm7', 'Bb9', 'Ebmaj7s11'], parts: { keys: KEYS, pad: PAD, bass: { notes: BASS }, vibes: { notes: VIBES, octave: -1 } }, drums: SWAY },
  ],
};
