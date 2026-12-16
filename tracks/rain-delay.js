// Rain Delay — a loop in C minor where the bass repeats every 3 bars, the glass tune every 5 and the chords every 4, so the layers never line up the same way twice. A ticking clock keeps time.

const KEYS = { comp: [[0, 10, 0.7]] };
const PAD = { comp: [[0, 16, 0.6]] };
const BASS3 = [
  [[0, 'C2', 8], [10, 'G2', 4]],
  [[2, 'Eb2', 4], [8, 'F2', 8]],
  [[0, 'G2', 6], [8, 'Bb1', 8]],
];
const GLASS5 = [
  [[4, 'G5', 4]],
  [[0, 'Eb6', 2], [2, 'D6', 2], [8, 'C6', 6]],
  [[6, 'Bb5', 4], [12, 'G5', 4]],
  [[2, 'C6', 6]],
  [[0, 'G5', 4], [8, 'Eb5', 8]],
];
const CLOCK = { hat: 'x...x...x...x...', snare: ['................', '............x...'] };
const DRIPS = { hat: 'x...x...x...x...', kick: 'X...............', snare: ['................', '............x...'] };

export default {
  id: 'rain-delay',
  title: 'Rain Delay',
  mood: ['lofi', 'polymetric'],
  use: 'waiting scene, stopped match, rainy bus shelter, idle puzzle',
  key: 'C minor',
  bpm: 70,
  swing: 0.08,
  humanize: 0.02,
  master: { wobble: true, crackle: 0.5, tone: 4800, drive: 1.1, duck: 0.1, reverb: 0.6, reverbTime: 2.8, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.26, level: 4.792 },
    snare: { freq: 3200, q: 0.8, level: 1.492, decay: 0.07, body: 240, bodyLevel: 0.04, late: 0 },
    hat: { freq: 4200, level: 0.746, decay: 0.03 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.7, indexDecay: 0.3, decay: 0.9, sustain: 0.2, release: 0.3, level: 0.27, tremolo: 0.4, tremoloRate: 5.5, reverb: 0.4, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.113, reverb: 0.85, echo: 0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.45 }], cutoff: 520, env: [0.012, 0.5, 0.6, 0.15], level: 0.17 },
    glass: { type: 'epiano', ratio: 5, index: 0.5, indexDecay: 0.3, decay: 1.5, sustain: 0.05, release: 1, level: 0.273, reverb: 0.65, echo: 0.35, duck: true },
  },
  chords: {
    Cm9: ['C2', 'Bb3', 'D4', 'Eb4', 'G4'],
    Abmaj9: ['Ab1', 'G3', 'Bb3', 'C4', 'Eb4'],
    Fm9: ['F1', 'Eb3', 'G3', 'Ab3', 'C4'],
    G7b9: ['G1', 'F3', 'Ab3', 'B3', 'D4'],
  },
  sections: [
    { name: 'first drops', bars: 8, prog: ['Cm9', 'Abmaj9', 'Fm9', 'G7b9'], parts: { keys: KEYS, pad: PAD }, drums: CLOCK },
    { name: 'delay', bars: 16, prog: ['Cm9', 'Abmaj9', 'Fm9', 'G7b9'], parts: { keys: KEYS, pad: PAD, bass: { notes: BASS3 }, glass: { notes: GLASS5 } }, drums: CLOCK },
    { name: 'puddles', bars: 16, prog: ['Cm9', 'Abmaj9', 'Fm9', 'G7b9'], parts: { keys: KEYS, bass: { notes: BASS3 }, glass: { notes: GLASS5, octave: -1 } }, drums: DRIPS },
    { name: 'it clears', bars: 8, prog: ['Cm9', 'Abmaj9', 'Fm9', 'G7b9'], parts: { keys: KEYS, pad: PAD, glass: { notes: GLASS5 } } },
  ],
};
