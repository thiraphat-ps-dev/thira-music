// jingle-victory: a short one-shot cue (loop: false), plays once and stops.

const brass = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'square', gain: 0.3 }], cutoff: 2400, filterEnv: 1500, filterDecay: 0.12, env: [0.02, 0.3, 0.85, 0.25], level: 0.12, reverb: 0.4 };
const bell = { type: 'epiano', ratio: 3.5, index: 0.9, decay: 0.6, sustain: 0.15, release: 0.8, level: 0.35, reverb: 0.5 };
const pad = { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -8 }, { wave: 'sawtooth', detune: 8 }], cutoff: 1500, env: [0.05, 0.6, 0.8, 0.8], level: 0.06, reverb: 0.5 };
const low = { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.5, 0.8, 0.5], level: 0.25 };
const base = { humanize: 0.002, loop: false, tail: 2.5, master: { tone: 10000, drive: 1.1, duck: 0, reverb: 0.6, reverbTime: 2.4 } };

export default {
  ...base,
  id: 'jingle-victory', title: 'Jingle: Victory', mood: ['jingle', 'win'], use: 'level clear, boss down', key: 'C major', bpm: 120,
  kit: { tom: { from: 110, to: 70, decay: 0.5, level: 0.6, skin: 0.15 }, crash: { freq: 4500, level: 0.2, decay: 2 } },
  instruments: { brass, pad, low },
  chords: { C: ['C2', 'C4', 'E4', 'G4'], G: ['G1', 'B3', 'D4', 'G4'] },
  sections: [{
    name: 'fanfare', bars: 2, prog: ['G', 'C'],
    parts: {
      brass: { notes: [[[0, 'G4', 2], [2, 'C5', 2], [4, 'E5', 2], [6, 'G5', 4], [10, 'E5', 2], [12, 'G5', 4]], [[0, 'C6', 14]]] },
      pad: { comp: [[0, 16, 0.8]] }, low: { line: [[0, 0, 16, 1]] },
    },
    drums: { tom: ['l.l.l.m.....l.ll', 'l...............'], crash: ['................', 'X...............'] },
  }],
};
