// Coral Bubbles — playful underwater theme in F: bubbly sine arpeggios with echo, a round bass, a wobbly vibraphone tune.

const BUBBLES = { arp: '0.2.4.2.1.3.4.3.', len: 0.8, octave: 1 };
const BASS = { line: [[0, 0, 3, 1], [6, 7, 2, 0.7], [8, 12, 3, 0.8], [14, 7, 2, 0.7]] };
const PERC = { tom: 'h.....m.....h.m.', kick: 'o.......o.......' };

const VIBES = [
  [[0, 'A5', 3], [3, 'G5', 1], [4, 'F5', 4], [8, 'C6', 4], [12, 'A5', 4]],
  [[0, 'Bb5', 3], [3, 'A5', 1], [4, 'G5', 4], [8, 'D5', 8]],
  [[0, 'G5', 3], [3, 'A5', 1], [4, 'Bb5', 4], [8, 'E6', 4], [12, 'C6', 4]],
  [[0, 'F5', 16]],
];
const PROG = ['Fmaj7', 'Gm7', 'C7', 'Fmaj7'];

export default {
  id: 'coral-bubbles',
  title: 'Coral Bubbles',
  mood: ['underwater', 'playful'],
  use: 'reef level, aquarium, swimming minigame',
  key: 'F major',
  bpm: 92,
  swing: 0.08,
  humanize: 0.005,
  master: { tone: 5500, drive: 1, wobble: true, duck: 0, reverb: 0.7, reverbTime: 2.6, echoSteps: 3, echoFeedback: 0.45, drumTone: 5000 },
  kit: {
    kick: { from: 80, to: 45, sweep: 0.1, decay: 0.3, level: 0.6 },
    tom: { from: 500, to: 300, decay: 0.08, level: 0.3 },
  },
  instruments: {
    bubbles: { type: 'synth', wave: 'sine', env: [0.002, 0.12, 0.1, 0.1], level: 0.36, echo: 0.5, reverb: 0.4, pan: -0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 500, env: [0.01, 0.3, 0.5, 0.12], level: 0.22 },
    vibes: { type: 'epiano', ratio: 4, index: 0.5, decay: 1.2, sustain: 0.2, release: 0.8, level: 0.26, tremolo: 0.35, tremoloRate: 4, reverb: 0.5, pan: 0.2 },
  },
  chords: {
    Fmaj7: ['F2', 'F4', 'A4', 'C5', 'E5'],
    Gm7: ['G1', 'F4', 'G4', 'Bb4', 'D5'],
    C7: ['C2', 'E4', 'G4', 'Bb4', 'C5'],
  },
  sections: [
    { name: 'dive', bars: 4, prog: PROG, parts: { bubbles: BUBBLES, bass: BASS } },
    { name: 'reef', bars: 8, prog: PROG, parts: { bubbles: BUBBLES, bass: BASS, vibes: { notes: VIBES } }, drums: PERC },
    { name: 'deeper', bars: 8, prog: PROG, parts: { bubbles: BUBBLES, bass: BASS, vibes: { notes: VIBES, octave: -1 } }, drums: PERC },
  ],
};
