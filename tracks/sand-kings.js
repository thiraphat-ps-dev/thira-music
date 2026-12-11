// Sand Kings — desert theme on E Phrygian dominant (E F G# A B C D). Plucked oud, darbuka, drone, breathy ney.

const DRONE = { comp: [[0, 16, 0.8]] };
const OUD = { arp: ['0.1.2.1.0.1.3.1.', '0.2.1.2.0.1.2.3.'], len: 1.1 };
const BASS = { line: [[0, 0, 6, 1], [8, 0, 4, 0.8], [12, 7, 4, 0.7]] };
// maqsum: doum . tek . . . tek . doum . . . tek . . .
const DARBUKA = { tom: ['l.h...h.l...h...', 'l.h.h.h.l.l.h.hh'], hat: '..x...x...x...x.' };

const NEY = [
  [[0, 'E5', 4], [4, 'F5', 2], [6, 'G#5', 2], [8, 'A5', 4], [12, 'G#5', 4]],
  [[0, 'F5', 2], [2, 'G#5', 2], [4, 'A5', 2], [6, 'B5', 2], [8, 'C6', 4], [12, 'B5', 4]],
  [[0, 'A5', 2], [2, 'G#5', 2], [4, 'F5', 4], [8, 'E5', 8]],
  [[0, 'G#5', 4], [4, 'F5', 4], [8, 'E5', 8]],
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'A5', 8]],
  [[0, 'C6', 4], [4, 'B5', 2], [6, 'A5', 2], [8, 'G#5', 4], [12, 'A5', 4]],
  [[0, 'B5', 2], [2, 'A5', 2], [4, 'G#5', 2], [6, 'F5', 2], [8, 'E5', 8]],
  [[0, 'E5', 16]],
];
const PROG = ['E', 'F', 'E', 'E', 'Dm', 'F', 'E', 'E'];

export default {
  id: 'sand-kings',
  title: 'Sand Kings',
  mood: ['desert', 'mystic'],
  use: 'desert, ruins, bazaar, tomb',
  key: 'E Phrygian dominant',
  bpm: 92,
  humanize: 0.006,
  master: { tone: 7500, drive: 1.2, duck: 0, reverb: 0.7, reverbTime: 3, echoSteps: 3, drumTone: 9000 },
  kit: {
    tom: { from: 150, to: 85, decay: 0.3, level: 0.55, skin: 0.25 },
    hat: { freq: 6000, level: 0.06, decay: 0.04 },
  },
  instruments: {
    drone: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }], cutoff: 600, env: [1.5, 1, 0.9, 2], level: 0.06, reverb: 0.6 },
    oud: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.35 }], cutoff: 1300, filterEnv: 2800, filterDecay: 0.05, q: 2, env: [0.002, 0.25, 0.1, 0.2], level: 0.35, reverb: 0.3, pan: -0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 450, env: [0.01, 0.4, 0.7, 0.2], level: 0.17 },
    ney: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.2 }], env: [0.12, 0.4, 0.85, 0.3], level: 0.17, vibrato: { rate: 5, depth: 0.01, delay: 0.35 }, reverb: 0.7, echo: 0.25, gate: 0.96 },
  },
  chords: {
    E: ['E2', 'E3', 'G#3', 'B3'],
    F: ['F2', 'F3', 'A3', 'C4'],
    Dm: ['D2', 'D3', 'F3', 'A3'],
  },
  sections: [
    { name: 'dunes', bars: 4, prog: ['E', 'F', 'E', 'E'], parts: { drone: DRONE, oud: OUD } },
    { name: 'caravan', bars: 8, prog: PROG, parts: { drone: DRONE, oud: OUD, bass: BASS, ney: { notes: NEY } }, drums: DARBUKA },
    { name: 'bazaar', bars: 8, prog: PROG, parts: { oud: { arp: '0123210301232103', len: 0.9 }, bass: BASS }, drums: DARBUKA },
    { name: 'caravan, again', bars: 8, prog: PROG, parts: { drone: DRONE, oud: OUD, bass: BASS, ney: { notes: NEY } }, drums: DARBUKA },
    { name: 'mirage', bars: 4, prog: ['E', 'F', 'E', 'E'], parts: { drone: DRONE, ney: { notes: [[[0, 'E5', 16]], [[0, 'F5', 16]], [[0, 'G#5', 8], [8, 'F5', 8]], [[0, 'E5', 16]]] } } },
  ],
};
