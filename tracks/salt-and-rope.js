// Salt and Rope — a sea shanty in D minor, 6/8 (12 steps): stomp-and-clap, concertina chords, a fiddle tune, a low "crew" drone.

const SQUEEZE = { comp: [[0, 3, 0.9], [6, 3, 0.7]] };
const BASS = { line: [[0, 0, 5, 1], [6, 7, 5, 0.8]] };
const DECK = { kick: 'X.....X.....', clap: '...X.....X..', tom: '............' };
const CREW = { comp: [[0, 12, 0.8]] };

const TUNE = [
  [[0, 'A4', 2], [2, 'D5', 2], [4, 'D5', 2], [6, 'D5', 3], [9, 'E5', 1], [10, 'F5', 2]],
  [[0, 'E5', 2], [2, 'C5', 2], [4, 'C5', 2], [6, 'C5', 4], [10, 'A4', 2]],
  [[0, 'Bb4', 2], [2, 'D5', 2], [4, 'F5', 2], [6, 'A5', 4], [10, 'F5', 2]],
  [[0, 'E5', 2], [2, 'D5', 2], [4, 'C#5', 2], [6, 'D5', 6]],
];
const PROG = ['Dm', 'C', 'Bb', 'Dm', 'Dm', 'C', 'A', 'Dm'];

export default {
  id: 'salt-and-rope',
  title: 'Salt and Rope',
  mood: ['sea shanty', 'rowdy'],
  use: 'pirate ship, harbour tavern, sailing map',
  key: 'D minor',
  bpm: 84,
  displayBpm: 112,
  stepsPerBar: 12,
  humanize: 0.008,
  master: { tone: 7500, drive: 1.2, duck: 0, reverb: 0.5, reverbTime: 1.8, drumTone: 6000 },
  kit: {
    kick: { from: 80, to: 42, sweep: 0.08, decay: 0.3, level: 0.85 },
    clap: { freq: 1200, level: 0.4, decay: 0.12 },
  },
  instruments: {
    squeeze: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'square', detune: 6, gain: 0.5 }], cutoff: 1600, env: [0.03, 0.2, 0.8, 0.08], level: 0.17, tremolo: 0.2, tremoloRate: 6, reverb: 0.3, pan: -0.25 },
    crew: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.6 }], cutoff: 700, env: [0.2, 0.5, 0.8, 0.4], level: 0.06, vibrato: { rate: 4.5, depth: 0.005, delay: 0.2 }, reverb: 0.5 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 600, env: [0.01, 0.3, 0.6, 0.12], level: 0.17 },
    fiddle: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 6, gain: 0.6 }], cutoff: 2600, q: 1.5, env: [0.03, 0.2, 0.85, 0.08], level: 0.35, vibrato: { rate: 6, depth: 0.007, delay: 0.12 }, reverb: 0.4, gate: 0.92, pan: 0.2 },
  },
  chords: {
    Dm: ['D2', 'D3', 'F3', 'A3'],
    C: ['C2', 'C3', 'E3', 'G3'],
    Bb: ['Bb1', 'D3', 'F3', 'Bb3'],
    A: ['A1', 'C#3', 'E3', 'A3'],
  },
  sections: [
    { name: 'haul away', bars: 4, prog: ['Dm', 'C', 'A', 'Dm'], parts: { crew: CREW, bass: BASS }, drums: DECK },
    { name: 'verse', bars: 8, prog: PROG, parts: { squeeze: SQUEEZE, crew: CREW, bass: BASS, fiddle: { notes: TUNE } }, drums: DECK },
    { name: 'all hands', bars: 8, prog: PROG, parts: { squeeze: SQUEEZE, crew: CREW, bass: BASS, fiddle: { notes: TUNE, octave: 1 } }, drums: { ...DECK, tom: 'l.....l..l..' } },
  ],
};
