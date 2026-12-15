// Sky Lantern — uplifting trance in E minor: rolling bass, 16th arpeggios, a long riser and a soaring supersaw lead.

const LEAD = [
  [[0, 'B5', 4], [4, 'G5', 2], [6, 'E5', 2], [8, 'B5', 4], [12, 'D6', 4]],
  [[0, 'C6', 4], [4, 'G5', 2], [6, 'E5', 2], [8, 'C6', 4], [12, 'E6', 4]],
  [[0, 'D6', 4], [4, 'B5', 2], [6, 'G5', 2], [8, 'D6', 4], [12, 'G6', 4]],
  [[0, 'A5', 4], [4, 'F#5', 2], [6, 'D5', 2], [8, 'A5', 4], [12, 'D6', 4]],
];
const ARP = { arp: '0123210123210123', len: 0.6, octave: 1 };
const PAD = { comp: [[0, 16, 0.8]] };
const BASS = { line: '.000.000.000.000', len: 0.8 };
const FOUR = { kick: 'X...X...X...X...', hat: '..O...O...O...O.', clap: '....x.......x...' };
const BUILD = { snare: ['x...............', 'x.......x.......', 'x...x...x...x...', 'x.x.x.x.xxxxxxxx'], riser: ['X...............', '................', '................', '................'] };
const DROP = { ...FOUR, crash: ['X...............', '................', '................', '................'] };
const PROG = ['Em', 'C', 'G', 'D'];

export default {
  id: 'sky-lantern',
  title: 'Sky Lantern',
  mood: ['EDM', 'trance'],
  use: 'ascent, festival finale, flying level',
  key: 'E minor',
  bpm: 138,
  humanize: 0,
  master: { tone: 12000, drive: 1.5, duck: 0.3, reverb: 0.55, reverbTime: 2.6, echoSteps: 3, drumTone: 13000 },
  kit: {
    kick: { from: 150, to: 44, sweep: 0.05, decay: 0.28, level: 1 },
    snare: { freq: 1800, q: 0.7, level: 0.4, decay: 0.12, body: 220, bodyLevel: 0.2, late: 0 },
    clap: { freq: 1300, level: 0.5, decay: 0.2 },
    hat: { freq: 9000, level: 0.08, decay: 0.03, open: 0.12 },
    crash: { freq: 5000, level: 0.2, decay: 2 },
    riser: { len: 4, level: 0.16, from: 300, to: 12000 },
  },
  instruments: {
    arp: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.4, detune: 6 }], cutoff: 1800, filterEnv: 2500, filterDecay: 0.06, env: [0.002, 0.12, 0.2, 0.06], level: 0.3, echo: 0.4, reverb: 0.4, pan: 0.2, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -16 }, { wave: 'sawtooth', detune: -5 }, { wave: 'sawtooth', detune: 5 }, { wave: 'sawtooth', detune: 16 }], cutoff: 5000, env: [0.01, 0.3, 0.85, 0.2], level: 0.12, vibrato: { rate: 5.5, depth: 0.004, delay: 0.4 }, reverb: 0.5, echo: 0.35, gate: 0.95, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -10 }, { wave: 'sawtooth', detune: 10 }], cutoff: 1600, env: [0.6, 1, 0.8, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.5 }], cutoff: 500, filterEnv: 900, filterDecay: 0.06, q: 2, env: [0.003, 0.1, 0.7, 0.05], level: 0.16, duck: true },
  },
  chords: {
    Em: ['E2', 'B3', 'E4', 'G4'],
    C: ['C2', 'G3', 'C4', 'E4'],
    G: ['G1', 'D4', 'G4', 'B4'],
    D: ['D2', 'A3', 'D4', 'F#4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { arp: ARP, bass: BASS }, drums: { kick: FOUR.kick, hat: FOUR.hat } },
    { name: 'build', bars: 4, prog: PROG, parts: { arp: ARP, pad: PAD }, drums: BUILD },
    { name: 'lift', bars: 8, prog: PROG, parts: { arp: ARP, lead: { notes: LEAD }, bass: BASS, pad: PAD }, drums: DROP },
    { name: 'breathe', bars: 4, prog: PROG, parts: { pad: PAD, lead: { notes: LEAD } } },
    { name: 'build, again', bars: 4, prog: PROG, parts: { arp: ARP, pad: PAD }, drums: BUILD },
    { name: 'lift, again', bars: 8, prog: PROG, parts: { arp: ARP, lead: { notes: LEAD, octave: 1 }, bass: BASS, pad: PAD }, drums: DROP },
  ],
};
