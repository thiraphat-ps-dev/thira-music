// Event Horizon — an original cinematic cue in A minor, in the spirit of big space-epic scores: a slow pipe-organ arpeggio in 6/8,
// a string pad that swells, a long horn theme and a timpani-driven climax that falls back into silence. The notes are original.

const ARP_A = { arp: '0.1.2.3.4.3.', len: 2.2 };
const ARP_B = { arp: '0.2.4.3.2.1.', len: 2.2 };
const PAD = { comp: [[0, 12, 0.8]] };
const SUB = { line: [[0, 0, 12, 1]] };

const THEME = [
  [[0, 'E5', 6], [6, 'A5', 6]],
  [[0, 'C6', 6], [6, 'A5', 6]],
  [[0, 'G5', 6], [6, 'E5', 6]],
  [[0, 'D5', 12]],
];
const HIGH = [
  [[0, 'A5', 6], [6, 'E6', 6]],
  [[0, 'F6', 6], [6, 'E6', 6]],
  [[0, 'C6', 4], [4, 'D6', 4], [8, 'E6', 4]],
  [[0, 'D6', 12]],
];
const TIMP = { tom: 'l.....l.....', kick: 'X...........' };
const RISE = {
  tom: ['l.....l.....', 'l..l..l..l..', 'l.l.l.l.l.l.', 'llllllllllll'],
  riser: ['X...........', '............', '............', '............'],
};
const PEAK = { tom: 'l.....l..m..', kick: 'X.....x.....', crash: ['X...........', '............'] };
const PROG = ['Am', 'F', 'C', 'G'];

export default {
  id: 'event-horizon',
  title: 'Event Horizon',
  mood: ['epic', 'cinematic'],
  use: 'space travel, wormhole, planet landing, an emotional final scene',
  key: 'A minor',
  bpm: 120,
  displayBpm: 80,
  stepsPerBar: 12,
  humanize: 0.004,
  master: { tone: 8500, drive: 1.05, duck: 0, reverb: 0.7, reverbTime: 3.6, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 70, to: 38, sweep: 0.08, decay: 0.55, level: 0.6 },
    tom: { from: 95, to: 62, decay: 0.55, level: 0.6, skin: 0.1 },
    crash: { freq: 4500, level: 0.22, decay: 3.2 },
    riser: { len: 4, level: 0.14, from: 250, to: 9000 },
  },
  instruments: {
    organ: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.5 }, { wave: 'sine', octave: 2, gain: 0.22 }, { wave: 'triangle', octave: -1, gain: 0.35 }], cutoff: 4500, env: [0.03, 0.1, 0.9, 0.2], level: 0.14, reverb: 0.75, echo: 0.12, gate: 1 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }, { wave: 'triangle', octave: -1, gain: 0.5 }], cutoff: 1300, env: [1.4, 1, 0.85, 1.6], level: 0.11, reverb: 0.8 },
    horn: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4, detune: 5 }], cutoff: 1500, filterEnv: 900, filterDecay: 0.25, env: [0.12, 0.3, 0.85, 0.35], level: 0.3, vibrato: { rate: 5, depth: 0.004, delay: 0.5 }, reverb: 0.65, gate: 0.97 },
    sub: { type: 'synth', wave: 'sine', env: [0.6, 1, 0.9, 1], level: 0.12 },
  },
  chords: {
    Am: ['A1', 'A3', 'E4', 'A4', 'C5', 'E5'],
    F: ['F1', 'A3', 'C4', 'F4', 'A4', 'C5'],
    C: ['C2', 'G3', 'C4', 'E4', 'G4', 'C5'],
    G: ['G1', 'G3', 'D4', 'G4', 'B4', 'D5'],
  },
  sections: [
    { name: 'orbit', bars: 8, prog: PROG, parts: { organ: ARP_A } },
    { name: 'drift', bars: 8, prog: PROG, parts: { organ: ARP_B, pad: PAD, sub: SUB } },
    { name: 'ascent', bars: 8, prog: PROG, parts: { organ: ARP_A, pad: PAD, sub: SUB, horn: { notes: THEME } }, drums: TIMP },
    { name: 'rising', bars: 4, prog: PROG, parts: { organ: ARP_B, pad: PAD, sub: SUB }, drums: RISE },
    { name: 'horizon', bars: 8, prog: PROG, parts: { organ: ARP_A, pad: PAD, sub: SUB, horn: { notes: HIGH } }, drums: PEAK },
    { name: 'silence', bars: 4, prog: PROG, parts: { organ: ARP_B } },
  ],
};
