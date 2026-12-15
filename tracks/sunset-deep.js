// Sunset Deep — deep house in G minor: soft four-on-the-floor, warm Rhodes chords, an offbeat bass and a mellow lead.

const KEYS = { comp: [[0, 3, 0.9], [6, 2, 0.7], [10, 3, 0.8], [14, 2, 0.6]], strum: 0.012 };
const LEAD = [
  [[0, 'D5', 4], [4, 'F5', 4], [8, 'Bb5', 8]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'D6', 8]],
  [[0, 'G5', 4], [4, 'Eb5', 4], [8, 'C5', 8]],
  [[0, 'A5', 4], [4, 'F#5', 4], [8, 'D5', 8]],
];
const BASS = { line: '.0..0..0.0..0..0', len: 1.2 };
const SUB = { line: [[0, 0, 16, 0.8]] };
const GROOVE = { kick: 'X...X...X...X...', clap: '....X.......X...', hat: ['..x...x...x...xo', '..x...x...x...x.'] };
const PROG = ['Gm7', 'Ebmaj7', 'Cm7', 'D7'];

export default {
  id: 'sunset-deep',
  title: 'Sunset Deep',
  mood: ['house', 'deep'],
  use: 'beach club, sunset drive, lounge level',
  key: 'G minor',
  bpm: 120,
  humanize: 0.004,
  master: { tone: 9000, drive: 1.3, duck: 0.35, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 10000 },
  kit: {
    kick: { from: 130, to: 46, sweep: 0.05, decay: 0.28, level: 0.95 },
    clap: { freq: 1300, level: 0.4, decay: 0.18 },
    hat: { freq: 8000, level: 0.07, decay: 0.03, open: 0.1 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 1.1, indexDecay: 0.5, decay: 1.2, sustain: 0.25, release: 0.4, level: 0.13, tremolo: 0.15, tremoloRate: 3, reverb: 0.4, echo: 0.25, duck: true },
    lead: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 2200, filterEnv: 1200, filterDecay: 0.2, env: [0.02, 0.4, 0.6, 0.3], level: 0.22, vibrato: { rate: 5, depth: 0.004, delay: 0.4 }, reverb: 0.5, echo: 0.4, gate: 0.9, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sine', gain: 0.6 }], cutoff: 420, filterEnv: 700, filterDecay: 0.08, q: 2, env: [0.004, 0.2, 0.6, 0.08], level: 0.24, duck: true },
    sub: { type: 'synth', wave: 'sine', env: [0.02, 0.5, 0.9, 0.1], level: 0.12, duck: true },
  },
  chords: {
    Gm7: ['G2', 'D4', 'F4', 'Bb4'],
    Ebmaj7: ['Eb2', 'Bb3', 'D4', 'G4'],
    Cm7: ['C2', 'G3', 'Bb3', 'Eb4'],
    D7: ['D2', 'A3', 'C4', 'F#4'],
  },
  sections: [
    { name: 'intro', bars: 8, prog: PROG, parts: { keys: KEYS }, drums: { kick: GROOVE.kick, hat: GROOVE.hat } },
    { name: 'groove', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS }, drums: GROOVE },
    { name: 'break', bars: 4, prog: PROG, parts: { keys: KEYS, lead: { notes: LEAD } } },
    { name: 'groove, again', bars: 8, prog: PROG, parts: { keys: KEYS, bass: BASS, sub: SUB, lead: { notes: LEAD, octave: 1 } }, drums: GROOVE },
    { name: 'outro', bars: 4, prog: PROG, parts: { keys: KEYS, bass: BASS }, drums: { kick: GROOVE.kick, hat: GROOVE.hat } },
  ],
};
