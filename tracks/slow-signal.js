// Slow Signal — trip-hop in C minor: a heavy, slow broken beat, a dark bass, a spy-film string drone, a lonely Rhodes motif.

const RHODES = [
  [[0, 'G4', 4], [6, 'Eb5', 2], [8, 'D5', 6]],
  [[0, 'C5', 4], [6, 'Bb4', 2], [8, 'G4', 8]],
  [[0, 'Ab4', 4], [6, 'C5', 2], [8, 'Eb5', 6]],
  [[0, 'D5', 8], [8, 'B4', 8]],
];
const BASS = { line: [[0, 0, 6, 1], [7, 0, 1, 0.6], [10, 3, 4, 0.8]] };
const DRONE = { comp: [[0, 16, 0.7]] };
const DRUMS = { kick: 'X.....X...X.....', snare: '....X.......X..x', hat: 'x.x.x.xxx.x.x.x.' };
const PROG = ['Cm', 'Cm', 'Ab', 'G'];

export default {
  id: 'slow-signal',
  title: 'Slow Signal',
  mood: ['trip-hop', 'noir'],
  use: 'detective office, rainy alley, spy briefing',
  key: 'C minor',
  bpm: 82,
  swing: 0.1,
  humanize: 0.006,
  master: { tone: 5200, drive: 1.6, crackle: 0.2, duck: 0.4, reverb: 0.6, reverbTime: 2.6, echoSteps: 3, echoFeedback: 0.4, drumTone: 6500 },
  kit: {
    kick: { from: 100, to: 42, sweep: 0.08, decay: 0.4, level: 1 },
    snare: { freq: 1500, q: 0.6, level: 0.55, decay: 0.25, body: 180, bodyLevel: 0.3, late: 0.02 },
    hat: { freq: 5000, level: 0.12, decay: 0.035 },
  },
  instruments: {
    rhodes: { type: 'epiano', ratio: 1, index: 1.3, indexDecay: 0.5, decay: 1.8, sustain: 0.3, release: 0.5, level: 0.22, tremolo: 0.3, tremoloRate: 4, reverb: 0.5, echo: 0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 350, env: [0.01, 0.5, 0.6, 0.2], level: 0.19 },
    drone: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'sawtooth', detune: 9 }], cutoff: 900, q: 2, env: [1.5, 1, 0.85, 2], level: 0.06, vibrato: { rate: 5, depth: 0.004, delay: 0.5 }, reverb: 0.7, duck: true },
  },
  chords: {
    Cm: ['C2', 'G3', 'C4', 'Eb4'],
    Ab: ['Ab1', 'Ab3', 'C4', 'Eb4'],
    G: ['G1', 'G3', 'B3', 'D4'],
  },
  sections: [
    { name: 'static', bars: 4, prog: PROG, parts: { drone: DRONE, bass: BASS } },
    { name: 'tail', bars: 8, prog: PROG, parts: { drone: DRONE, bass: BASS, rhodes: { notes: RHODES } }, drums: DRUMS },
    { name: 'dead drop', bars: 8, prog: PROG, parts: { bass: BASS, rhodes: { notes: RHODES, octave: 1 } }, drums: DRUMS },
  ],
};
