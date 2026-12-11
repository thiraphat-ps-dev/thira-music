// jingle-level-up: a short one-shot cue (loop: false), plays once and stops.

const brass = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'square', gain: 0.3 }], cutoff: 2400, filterEnv: 1500, filterDecay: 0.12, env: [0.02, 0.3, 0.85, 0.25], level: 0.12, reverb: 0.4 };
const bell = { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.6, sustain: 0.15, release: 0.8, level: 0.35, reverb: 0.5 };
const pad = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1500, env: [0.05, 0.6, 0.8, 0.8], level: 0.06, reverb: 0.5 };
const low = { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.5, 0.8, 0.5], level: 0.25 };
const base = { humanize: 0.002, loop: false, tail: 2.5, master: { tone: 10000, drive: 1.1, duck: 0, reverb: 0.6, reverbTime: 2.4 } };

export default {
  ...base,
  id: 'jingle-level-up', title: 'Jingle: Level Up', mood: ['jingle', 'reward'], use: 'level up, upgrade bought', key: 'C major', bpm: 140, tail: 2,
  instruments: { bell, pad },
  chords: { C: ['C2', 'C4', 'E4', 'G4', 'C5'] },
  sections: [{
    name: 'rise', bars: 1, prog: ['C'],
    parts: { bell: { notes: [[[0, 'C5', 1], [1, 'E5', 1], [2, 'G5', 1], [3, 'C6', 1], [4, 'E6', 1], [5, 'G6', 3], [8, 'C7', 8]]] }, pad: { comp: [[0, 16, 0.8]] } },
  }],
};
