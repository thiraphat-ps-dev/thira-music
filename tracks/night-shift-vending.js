// Night Shift Vending — a minimalist phasing piece in D: a bell pattern three bars long, a marimba line four bars long, and a held drone. The layers drift against each other and only meet every twelve bars.

const BELL3 = [
  [[0, 'D5', 2, 0.9], [2, 'A5', 2, 0.6], [4, 'F#5', 2, 0.9], [6, 'A5', 2, 0.6], [8, 'E5', 2, 0.9], [10, 'A5', 2, 0.6], [12, 'F#5', 2, 0.9], [14, 'A5', 2, 0.6]],
  [[0, 'E5', 2, 0.9], [2, 'A5', 2, 0.6], [4, 'B5', 2, 0.9], [6, 'A5', 2, 0.6], [8, 'F#5', 2, 0.9], [10, 'A5', 2, 0.6], [12, 'E5', 2, 0.9], [14, 'A5', 2, 0.6]],
  [[0, 'F#5', 2, 0.9], [2, 'A5', 2, 0.6], [4, 'D6', 2, 0.9], [6, 'A5', 2, 0.6], [8, 'B5', 2, 0.9], [10, 'A5', 2, 0.6], [12, 'F#5', 2, 0.9], [14, 'A5', 2, 0.6]],
];
const MARIMBA4 = [
  [[0, 'D4', 4], [8, 'A4', 4]],
  [[0, 'F#4', 4], [8, 'E4', 4]],
  [[0, 'B3', 4], [8, 'F#4', 4]],
  [[0, 'A3', 4], [6, 'D4', 4], [12, 'E4', 4]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const DRONE = { line: [[0, 0, 16, 0.8]] };
const PULSE = { kick: 'X...............' };

export default {
  id: 'night-shift-vending',
  title: 'Night Shift Vending',
  mood: ['lofi', 'minimal'],
  use: 'empty office at night, vending machine glow, long idle, focus loop',
  key: 'D major',
  bpm: 78,
  swing: 0,
  humanize: 0.004,
  master: { crackle: 0.35, tone: 5400, drive: 1.1, duck: 0, reverb: 0.55, reverbTime: 2.6, echoSteps: 3, drumTone: 6500 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.3, level: 1.301 },
  },
  instruments: {
    bell: { type: 'epiano', ratio: 5, index: 0.5, indexDecay: 0.3, decay: 1.2, sustain: 0.05, release: 0.8, level: 0.2, reverb: 0.6, echo: 0.3 },
    marimba: { type: 'epiano', ratio: 3, index: 0.75, indexDecay: 0.08, decay: 0.4, sustain: 0, release: 0.15, level: 0.551, reverb: 0.3, echo: 0.2 },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.1, reverb: 0.85, echo: 0.2 },
    bass: { type: 'synth', wave: 'sine', env: [0.5, 1, 0.9, 1], level: 0.193 },
  },
  chords: {
    Dsus2: ['D2', 'E4', 'A4', 'D5'],
    Asus2: ['A1', 'B3', 'E4', 'A4'],
    Gsus2: ['G1', 'A3', 'D4', 'G4'],
  },
  sections: [
    { name: 'one bell', bars: 9, prog: ['Dsus2', 'Dsus2', 'Asus2', 'Gsus2'], parts: { bell: { notes: BELL3 } } },
    { name: 'a second voice', bars: 12, prog: ['Dsus2', 'Dsus2', 'Asus2', 'Gsus2'], parts: { bell: { notes: BELL3 }, marimba: { notes: MARIMBA4 } } },
    { name: 'drone in', bars: 12, prog: ['Dsus2', 'Dsus2', 'Asus2', 'Gsus2'], parts: { bell: { notes: BELL3 }, marimba: { notes: MARIMBA4 }, pad: PAD, bass: DRONE }, drums: PULSE },
    { name: 'thinning', bars: 12, prog: ['Dsus2', 'Dsus2', 'Asus2', 'Gsus2'], parts: { marimba: { notes: MARIMBA4 }, pad: PAD, bass: DRONE } },
    { name: 'last bell', bars: 3, prog: ['Dsus2', 'Asus2', 'Gsus2'], parts: { bell: { notes: BELL3 }, pad: PAD } },
  ],
};
