// Lagos Sunrise — afrobeat in A minor: interlocking guitars, a long bass ostinato, horn riffs, shekere and busy toms.

const GUITAR_A = { arp: '0.1.0.1.0.1.0.1.', len: 0.5 };
const GUITAR_B = { arp: '.2.2..2..2.2..2.', len: 0.5 };
const BASS = { line: ['0..7.0..a..7.5..', '0..7.0..c.a.7...'], len: 1.4 };
const DRUMS = { kick: 'X.....X...X.....', snare: '....x.......x..x', hat: 'xxxxxxxxxxxxxxxx', tom: '......m.....l...' };
const HORN_RIFF = [
  [[0, 'E5', 2], [3, 'G5', 2], [6, 'A5', 4]],
  [[0, 'C6', 2], [3, 'A5', 2], [6, 'G5', 2], [8, 'E5', 4]],
];

export default {
  id: 'lagos-sunrise',
  title: 'Lagos Sunrise',
  mood: ['afrobeat', 'groove'],
  use: 'market city, crafting loop, open world travel',
  key: 'A minor (Dorian)',
  bpm: 112,
  humanize: 0.005,
  master: { tone: 9000, drive: 1.3, duck: 0, reverb: 0.35, reverbTime: 1.6, drumTone: 10000 },
  kit: {
    kick: { from: 110, to: 48, sweep: 0.06, decay: 0.25, level: 0.85 },
    snare: { freq: 2200, q: 1, level: 0.35, decay: 0.1, body: 230, bodyLevel: 0.2, late: 0 },
    hat: { freq: 6500, level: 0.06, decay: 0.025 },
    tom: { from: 150, to: 95, decay: 0.25, level: 0.4 },
  },
  instruments: {
    gtrA: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2500, filterEnv: 1500, filterDecay: 0.03, env: [0.002, 0.08, 0.2, 0.04], level: 0.27, pan: -0.35 },
    gtrB: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2800, filterEnv: 1500, filterDecay: 0.03, env: [0.002, 0.08, 0.2, 0.04], level: 0.4, pan: 0.35 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 550, env: [0.004, 0.2, 0.6, 0.05], level: 0.15 },
    horns: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -6 }, { wave: 'sawtooth', detune: 6 }, { wave: 'square', octave: -1, gain: 0.4 }], cutoff: 2200, filterEnv: 1400, filterDecay: 0.1, env: [0.02, 0.2, 0.8, 0.1], level: 0.26, reverb: 0.3, gate: 0.88 },
  },
  chords: {
    Am7: ['A1', 'G3', 'C4', 'E4'],
    D9: ['D2', 'F#3', 'C4', 'E4'],
  },
  sections: [
    { name: 'groove', bars: 4, prog: ['Am7', 'Am7', 'D9', 'Am7'], parts: { gtrA: GUITAR_A, bass: BASS }, drums: DRUMS },
    { name: 'interlock', bars: 8, prog: ['Am7', 'Am7', 'D9', 'Am7'], parts: { gtrA: GUITAR_A, gtrB: GUITAR_B, bass: BASS }, drums: DRUMS },
    { name: 'horns', bars: 8, prog: ['Am7', 'Am7', 'D9', 'Am7'], parts: { gtrA: GUITAR_A, gtrB: GUITAR_B, bass: BASS, horns: { notes: HORN_RIFF } }, drums: DRUMS },
  ],
};
