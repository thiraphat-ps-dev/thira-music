// jingle-treasure: a short one-shot cue (loop: false), plays once and stops.

const brass = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'square', gain: 0.3 }], cutoff: 2400, filterEnv: 1500, filterDecay: 0.12, env: [0.02, 0.3, 0.85, 0.25], level: 0.12, reverb: 0.4 };
const bell = { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.6, sustain: 0.15, release: 0.8, level: 0.35, reverb: 0.5 };
const pad = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1500, env: [0.05, 0.6, 0.8, 0.8], level: 0.06, reverb: 0.5 };
const low = { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.5, 0.8, 0.5], level: 0.25 };
const base = { humanize: 0.002, loop: false, tail: 2.5, master: { tone: 10000, drive: 1.1, duck: 0, reverb: 0.6, reverbTime: 2.4 } };

export default {
  ...base,
  id: 'jingle-treasure', title: 'Jingle: Treasure', mood: ['jingle', 'reward'], use: 'chest opened, rare drop', key: 'D major', bpm: 110,
  instruments: { bell, brass: { ...brass, level: 0.08 }, low },
  chords: { D: ['D2', 'D4', 'F#4', 'A4'], A: ['A1', 'C#4', 'E4', 'A4'] },
  sections: [{
    name: 'open', bars: 2, prog: ['A', 'D'],
    parts: {
      bell: { notes: [[[0, 'D5', 2], [2, 'F#5', 2], [4, 'A5', 2], [6, 'D6', 2], [8, 'C#6', 2], [10, 'E6', 2]], [[0, 'F#6', 12]]] },
      brass: { comp: [[12, 4, 0.7]] }, low: { line: [[0, 0, 16, 1]] },
    },
  }],
};
