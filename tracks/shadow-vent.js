// Shadow Vent — stealth in E minor: muted pizzicato pulse, a low tense pad, ticking hats, sparse bass hits, a vibraphone motif.

const PIZZ = { arp: '0.0.1.0.0.0.2.0.', len: 0.6 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 2, 1], [10, 0, 2, 0.7]] };
const TICK = { hat: 'x.xx.x.xx.x.xx.x', kick: 'x.........x.....' };

const VIBES = [
  [[0, 'B4', 2], [4, 'G5', 2], [8, 'F#5', 4]],
  [[0, 'E5', 2], [6, 'D5', 2], [8, 'C5', 6]],
  [[0, 'B4', 2], [4, 'G5', 2], [8, 'A#5', 4]],
  [[0, 'B5', 8]],
];
const PROG = ['Em', 'Cmaj7', 'Em', 'B7'];

export default {
  id: 'shadow-vent',
  title: 'Shadow Vent',
  mood: ['stealth', 'tense'],
  use: 'sneaking, infiltration, guard patrols',
  key: 'E minor',
  bpm: 96,
  humanize: 0.004,
  master: { tone: 6500, drive: 1.2, duck: 0, reverb: 0.6, reverbTime: 2.4, echoSteps: 3, echoFeedback: 0.35, drumTone: 9000 },
  kit: {
    kick: { from: 70, to: 40, sweep: 0.08, decay: 0.3, level: 1 },
    hat: { freq: 8000, level: 0.1, decay: 0.02 },
  },
  instruments: {
    pizz: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 1200, filterEnv: 1500, filterDecay: 0.03, env: [0.002, 0.1, 0.05, 0.06], level: 0.5, pan: -0.2 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth', detune: 12 }], cutoff: 600, q: 2, env: [1.5, 1, 0.8, 1.5], level: 0.07, reverb: 0.6 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 300, env: [0.005, 0.4, 0.2, 0.3], level: 0.44 },
    vibes: { type: 'epiano', ratio: 4, index: 0.5, decay: 1.2, sustain: 0.15, release: 0.8, level: 0.31, tremolo: 0.3, tremoloRate: 5, reverb: 0.5, echo: 0.4, pan: 0.2 },
  },
  chords: {
    Em: ['E1', 'E3', 'G3', 'B3'],
    Cmaj7: ['C2', 'E3', 'G3', 'B3'],
    B7: ['B1', 'D#3', 'A3', 'B3'],
  },
  sections: [
    { name: 'lights off', bars: 4, prog: PROG, parts: { pad: PAD, bass: BASS }, drums: { hat: TICK.hat } },
    { name: 'crawl', bars: 8, prog: PROG, parts: { pizz: PIZZ, pad: PAD, bass: BASS }, drums: TICK },
    { name: 'close call', bars: 8, prog: PROG, parts: { pizz: PIZZ, pad: PAD, bass: BASS, vibes: { notes: VIBES } }, drums: TICK },
  ],
};
