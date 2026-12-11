// Cassette Summer — 90s Asian string-band pop: clean chorus guitar arpeggios, a synth-string pad, a bright lead,
// a slap-ish bass and a tight pop beat, in D major.

const ARP = { arp: '0123212301232123', len: 1.2 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 3, 1], [3, 0, 1, 0.6], [6, 7, 2, 0.8], [8, 0, 3, 0.9], [12, 12, 2, 0.7], [14, 7, 2, 0.6]] };
const DRUMS = { kick: 'X.....X.X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.xo' };
const FILL = { tom: '............hmll' };

const LEAD = [
  [[0, 'F#5', 2], [2, 'A5', 2], [4, 'B5', 4], [8, 'A5', 2], [10, 'F#5', 2], [12, 'E5', 4]],
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'F#5', 4], [8, 'E5', 2], [10, 'D5', 2], [12, 'B4', 4]],
  [[0, 'G5', 2], [2, 'A5', 2], [4, 'B5', 4], [8, 'D6', 4], [12, 'C#6', 4]],
  [[0, 'A5', 12], [12, 'E5', 4]],
];
const PROG = ['D', 'Bm', 'G', 'A'];

export default {
  id: 'cassette-90s',
  title: 'Cassette Summer',
  mood: ['90s pop', 'nostalgic'],
  use: 'school days flashback, summer town, dating sim',
  key: 'D major',
  bpm: 104,
  humanize: 0.004,
  master: { tone: 8500, drive: 1.2, wobble: true, duck: 0, reverb: 0.55, reverbTime: 2, echoSteps: 3, drumTone: 9000 },
  kit: {
    kick: { from: 120, to: 50, sweep: 0.05, decay: 0.22, level: 0.85 },
    snare: { freq: 1800, q: 0.7, level: 0.45, decay: 0.2, body: 200, bodyLevel: 0.25, late: 0 },
    hat: { freq: 7500, level: 0.07, decay: 0.03, open: 0.15 },
    tom: { from: 180, to: 100, decay: 0.3, level: 0.45 },
  },
  instruments: {
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.2, detune: 8 }, { wave: 'triangle', detune: -8 }], cutoff: 2600, filterEnv: 2000, filterDecay: 0.05, env: [0.002, 0.4, 0.15, 0.3], level: 0.14, echo: 0.3, reverb: 0.4, pan: -0.25 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1600, env: [0.5, 1, 0.8, 0.8], level: 0.078, reverb: 0.6 },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 1 }], cutoff: 650, filterEnv: 1200, filterDecay: 0.04, env: [0.003, 0.15, 0.5, 0.05], level: 0.17 },
    lead: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.4, detune: 6 }], cutoff: 3000, env: [0.01, 0.3, 0.8, 0.15], level: 0.23, vibrato: { rate: 5.5, depth: 0.006, delay: 0.3 }, echo: 0.3, reverb: 0.4, gate: 0.92, pan: 0.15 },
  },
  chords: {
    D: ['D2', 'D4', 'F#4', 'A4'],
    Bm: ['B1', 'D4', 'F#4', 'B4'],
    G: ['G1', 'D4', 'G4', 'B4'],
    A: ['A1', 'C#4', 'E4', 'A4'],
  },
  sections: [
    { name: 'rewind', bars: 4, prog: PROG, parts: { guitar: ARP, pad: PAD } },
    { name: 'verse', bars: 8, prog: PROG, parts: { guitar: ARP, bass: BASS, lead: { notes: LEAD } }, drums: DRUMS, fill: FILL },
    { name: 'chorus', bars: 8, prog: PROG, parts: { guitar: ARP, pad: PAD, bass: BASS, lead: { notes: LEAD, octave: 1 } }, drums: DRUMS, fill: FILL },
  ],
};
