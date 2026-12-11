// Neon Drive — synthwave in F# minor. Rolling 16th bass, gated snare, wide pad, saw lead with a dotted-8th echo.

const PAD = { comp: [[0, 16, 0.8]] };
const BASS = { line: '0000000000000000', len: 0.75 };
const ARP = { arp: '0120012001200120', len: 0.9, octave: 1 };
const DRUMS = { kick: 'X.......X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };
const FILL = { snare: '....X.......XxXX', crash: '................' };

const VERSE = [
  [[0, 'C#5', 4], [4, 'F#5', 4], [8, 'E5', 4], [12, 'C#5', 4]],
  [[0, 'D5', 6], [6, 'C#5', 2], [8, 'A4', 8]],
  [[0, 'C#5', 4], [4, 'E5', 4], [8, 'A5', 6], [14, 'G#5', 2]],
  [[0, 'G#5', 8], [8, 'B4', 4], [12, 'E5', 4]],
];
const CHORUS = [
  [[0, 'F#5', 4], [4, 'A5', 4], [8, 'D6', 8]],
  [[0, 'E6', 4], [4, 'D6', 4], [8, 'B5', 8]],
  [[0, 'C#6', 6], [6, 'A5', 2], [8, 'F#5', 8]],
  [[0, 'F#5', 12]],
];

export default {
  id: 'neon-drive',
  title: 'Neon Drive',
  mood: ['synthwave', 'driving'],
  use: 'racing, night city, highscore screen',
  key: 'F# minor',
  bpm: 100,
  humanize: 0.001,
  master: { tone: 8000, drive: 1.4, duck: 0.6, reverb: 0.6, reverbTime: 2.8, echoSteps: 3, echoFeedback: 0.38, drumTone: 9000 },
  kit: {
    kick: { from: 120, to: 42, sweep: 0.08, decay: 0.32, level: 1 },
    snare: { freq: 1500, q: 0.6, level: 0.68, decay: 0.32, body: 180, bodyLevel: 0.28, late: 0 },
    hat: { freq: 8000, level: 0.09, decay: 0.03 },
    crash: { freq: 4500, level: 0.18, decay: 1.6 },
  },
  instruments: {
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth', detune: 12 }, { wave: 'sawtooth', octave: -1, gain: 0.4 }], cutoff: 1400, env: [0.5, 1, 0.85, 1], level: 0.05, reverb: 0.6, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 8 }], cutoff: 420, filterEnv: 700, filterDecay: 0.05, q: 2, env: [0.003, 0.1, 0.6, 0.05], level: 0.15 },
    arp: { type: 'synth', wave: 'square', cutoff: 3000, env: [0.002, 0.1, 0.3, 0.05], level: 0.125, echo: 0.35, pan: -0.3, duck: true },
    lead: {
      type: 'synth', oscs: [{ wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }], cutoff: 3200,
      env: [0.02, 0.5, 0.8, 0.3], level: 0.19, vibrato: { rate: 5, depth: 0.006, delay: 0.3 }, echo: 0.45, reverb: 0.4, gate: 0.94,
    },
  },
  chords: {
    'F#m': ['F#1', 'F#3', 'A3', 'C#4', 'E4'],
    D: ['D2', 'F#3', 'A3', 'D4', 'E4'],
    A: ['A1', 'E3', 'A3', 'C#4', 'E4'],
    E: ['E2', 'E3', 'G#3', 'B3', 'D#4'],
  },
  sections: [
    { name: 'night', bars: 4, prog: ['F#m', 'D', 'A', 'E'], parts: { pad: PAD, arp: ARP } },
    { name: 'verse', bars: 8, prog: ['F#m', 'D', 'A', 'E'], parts: { pad: PAD, bass: BASS, lead: { notes: VERSE } }, drums: DRUMS, fill: FILL },
    { name: 'chorus', bars: 8, prog: ['D', 'E', 'F#m', 'F#m'], parts: { pad: PAD, bass: BASS, arp: ARP, lead: { notes: CHORUS } }, drums: { ...DRUMS, crash: ['X...............', '................', '................', '................'] }, fill: FILL },
    { name: 'verse, again', bars: 8, prog: ['F#m', 'D', 'A', 'E'], parts: { pad: PAD, bass: BASS, arp: ARP, lead: { notes: VERSE } }, drums: DRUMS, fill: FILL },
    { name: 'chorus, again', bars: 8, prog: ['D', 'E', 'F#m', 'F#m'], parts: { pad: PAD, bass: BASS, arp: ARP, lead: { notes: CHORUS } }, drums: { ...DRUMS, crash: ['X...............', '................', '................', '................'] }, fill: FILL },
    { name: 'tail lights', bars: 4, prog: ['F#m', 'D', 'A', 'E'], parts: { pad: PAD, arp: ARP } },
  ],
};
