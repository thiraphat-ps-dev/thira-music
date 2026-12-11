// Cradle Moon — a lullaby in F, 3/4 (12 steps): celesta melody, soft harp arpeggios, a warm pad.

const HARP = { arp: '0.1.2.3.2.1.', len: 2 };
const PAD = { comp: [[0, 12, 0.7]] };
const BASS = { line: [[0, 0, 12, 0.8]] };

const SONG = [
  [[0, 'C5', 4], [4, 'A4', 2], [6, 'C5', 2], [8, 'F5', 4]],
  [[0, 'E5', 4], [4, 'D5', 4], [8, 'C5', 4]],
  [[0, 'D5', 4], [4, 'Bb4', 2], [6, 'D5', 2], [8, 'G5', 4]],
  [[0, 'F5', 4], [4, 'E5', 4], [8, 'C5', 4]],
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'F5', 2], [8, 'D5', 4]],
  [[0, 'C5', 4], [4, 'A4', 4], [8, 'F4', 4]],
  [[0, 'G4', 4], [4, 'A4', 2], [6, 'Bb4', 2], [8, 'E5', 4]],
  [[0, 'F5', 12]],
];
const PROG = ['F', 'C', 'Gm', 'C', 'Dm', 'F', 'C', 'F'];

export default {
  id: 'cradle-moon',
  title: 'Cradle Moon',
  mood: ['lullaby', 'tender'],
  use: 'sleep scene, nursery, cozy ending',
  key: 'F major',
  bpm: 96,
  displayBpm: 64,
  stepsPerBar: 12,
  humanize: 0.008,
  master: { tone: 6000, drive: 1, duck: 0, reverb: 0.8, reverbTime: 3.5, echoSteps: 3, echoFeedback: 0.3 },
  instruments: {
    celesta: { type: 'epiano', ratio: 4, index: 0.7, decay: 1.4, sustain: 0.1, release: 1.2, level: 0.25, reverb: 0.7, echo: 0.2 },
    harp: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', octave: 1, gain: 0.3 }], cutoff: 2000, filterEnv: 1500, filterDecay: 0.08, env: [0.002, 0.8, 0.1, 0.6], level: 0.2, reverb: 0.6, pan: -0.2 },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -6 }, { wave: 'sine', detune: 6 }], cutoff: 1200, env: [1, 1, 0.8, 1.5], level: 0.064, reverb: 0.8 },
    bass: { type: 'synth', wave: 'sine', env: [0.05, 0.8, 0.5, 0.8], level: 0.22 },
  },
  chords: {
    F: ['F2', 'F3', 'A3', 'C4', 'F4'],
    C: ['C2', 'E3', 'G3', 'C4', 'E4'],
    Gm: ['G1', 'G3', 'Bb3', 'D4', 'G4'],
    Dm: ['D2', 'D3', 'F3', 'A3', 'D4'],
  },
  sections: [
    { name: 'hush', bars: 4, prog: ['F', 'C', 'F', 'C'], parts: { harp: HARP, pad: PAD } },
    { name: 'song', bars: 8, prog: PROG, parts: { harp: HARP, pad: PAD, bass: BASS, celesta: { notes: SONG } } },
    { name: 'song, softer', bars: 8, prog: PROG, parts: { harp: HARP, pad: PAD, celesta: { notes: SONG, octave: 1 } } },
  ],
};
