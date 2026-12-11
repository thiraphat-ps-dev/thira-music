// Phin Under the Moon — an original tune in the style of Isan phin (lute) music: a bright plucked lead with
// quick ornaments over open-string drones, on the A minor pentatonic (A C D E G), with ching, chap and klong.

// open strings ring on the off-beats under the tune
const DRONE = { arp: '..0...1...0...1.', len: 3 };
const BASS = { line: [[0, 0, 4, 1], [8, 7, 4, 0.7]] };
// ching (open, ringing) on the beat, chap (closed) between; klong drum underneath
const PERC = { hat: 'O...x...O...x...', tom: 'l.....l.l.....m.', kick: 'x.......x.......' };
const PERC_FAST = { hat: 'O.x.O.x.O.x.O.x.', tom: 'l..l..l.l..m.m..', kick: 'X...x...X...x...' };

const TUNE = [
  [[0, 'E5', 1], [1, 'G5', 1], [2, 'A5', 2], [4, 'G5', 1], [5, 'E5', 1], [6, 'D5', 2], [8, 'E5', 2], [10, 'C5', 2], [12, 'A4', 4]],
  [[0, 'C5', 1], [1, 'D5', 1], [2, 'E5', 2], [4, 'G5', 2], [6, 'E5', 2], [8, 'D5', 1], [9, 'C5', 1], [10, 'A4', 2], [12, 'C5', 2], [14, 'D5', 2]],
  [[0, 'E5', 2], [2, 'E5', 1], [3, 'G5', 1], [4, 'A5', 2], [6, 'C6', 2], [8, 'A5', 2], [10, 'G5', 2], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'G5', 2], [4, 'D5', 1], [5, 'C5', 1], [6, 'A4', 2], [8, 'G4', 2], [10, 'A4', 2], [12, 'C5', 2], [14, 'D5', 2]],
  [[0, 'E5', 1], [1, 'D5', 1], [2, 'C5', 1], [3, 'D5', 1], [4, 'E5', 2], [6, 'G5', 2], [8, 'A5', 4], [12, 'G5', 2], [14, 'E5', 2]],
  [[0, 'A5', 2], [2, 'G5', 1], [3, 'A5', 1], [4, 'C6', 2], [6, 'A5', 2], [8, 'G5', 2], [10, 'E5', 2], [12, 'D5', 2], [14, 'C5', 2]],
  [[0, 'D5', 2], [2, 'A4', 2], [4, 'D5', 2], [6, 'E5', 2], [8, 'G5', 2], [10, 'E5', 2], [12, 'D5', 2], [14, 'C5', 2]],
  [[0, 'A4', 4], [4, 'C5', 1], [5, 'D5', 1], [6, 'E5', 2], [8, 'A4', 8]],
];
const PROG = ['A', 'A', 'A', 'G', 'A', 'A', 'D', 'A'];

export default {
  id: 'phin-moonlight',
  title: 'Phin Under the Moon',
  mood: ['phin', 'isan', 'lively'],
  use: 'village festival, Thai setting, night market',
  key: 'A minor pentatonic',
  bpm: 124,
  humanize: 0.005,
  master: { tone: 9000, drive: 1.2, duck: 0, reverb: 0.4, reverbTime: 1.8, echoSteps: 3, echoFeedback: 0.25, drumTone: 10000 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.3, level: 0.6 },
    hat: { freq: 6500, level: 0.07, decay: 0.03, open: 0.35 },
    tom: { from: 140, to: 85, decay: 0.3, level: 0.5, skin: 0.15 },
  },
  instruments: {
    // phin: bright metallic pluck, a little detune between its doubled strings
    phin: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', detune: 7 }, { wave: 'square', octave: 1, gain: 0.15 }], cutoff: 2200, filterEnv: 4500, filterDecay: 0.04, q: 2.5, env: [0.001, 0.3, 0.15, 0.2], level: 0.27, echo: 0.15, reverb: 0.3 },
    drone: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', detune: 5 }], cutoff: 1600, filterEnv: 2500, filterDecay: 0.05, q: 2, env: [0.001, 0.5, 0.2, 0.4], level: 0.15, reverb: 0.3, pan: -0.3 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.3, 0.6, 0.12], level: 0.23 },
  },
  chords: {
    A: ['A1', 'A3', 'E4'],
    G: ['G1', 'G3', 'D4'],
    D: ['D2', 'D3', 'A3'],
  },
  sections: [
    { name: 'tuning up', bars: 4, prog: ['A', 'A', 'A', 'A'], parts: { phin: { notes: TUNE.slice(4, 8) }, drone: DRONE } },
    { name: 'tune', bars: 8, prog: PROG, parts: { phin: { notes: TUNE }, drone: DRONE, bass: BASS }, drums: PERC },
    { name: 'tune, faster feet', bars: 8, prog: PROG, parts: { phin: { notes: TUNE }, drone: DRONE, bass: BASS }, drums: PERC_FAST },
    { name: 'high strings', bars: 8, prog: PROG, parts: { phin: { notes: TUNE, octave: 1 }, drone: DRONE, bass: BASS }, drums: PERC_FAST },
    { name: 'last round', bars: 4, prog: ['A', 'G', 'D', 'A'], parts: { phin: { notes: TUNE.slice(4, 8) }, drone: DRONE, bass: BASS }, drums: PERC },
  ],
};
