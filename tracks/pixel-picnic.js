// Pixel Picnic — chiptune-flavoured lofi: square-wave arps, a triangle bass and crisp soft drums, in E major.

const COMP = { comp: [[0, 3, 0.8], [4, 3, 0.6], [8, 3, 0.7], [12, 3, 0.6]], strum: 0 };
const ARP = { arp: '0.1.2.3.2.1.0.1.', len: 1.4 };
const BASS_A = [
  [[0, 'E2', 4, 1], [4, 'B2', 4, 0.8], [8, 'E2', 4, 0.9], [12, 'E3', 3, 0.8]],
  [[0, 'C#2', 4, 1], [4, 'G#2', 4, 0.8], [8, 'C#2', 4, 0.9], [12, 'C#3', 3, 0.8]],
  [[0, 'A1', 4, 1], [4, 'E2', 4, 0.8], [8, 'A1', 4, 0.9], [12, 'A2', 3, 0.8]],
  [[0, 'B1', 4, 1], [4, 'F#2', 4, 0.8], [8, 'B1', 4, 0.9], [12, 'B2', 3, 0.8]],
  [[0, 'E2', 4, 1], [4, 'B2', 4, 0.8], [8, 'E2', 4, 0.9], [12, 'E3', 3, 0.8]],
  [[0, 'C#2', 4, 1], [4, 'G#2', 4, 0.8], [8, 'C#2', 4, 0.9], [12, 'C#3', 3, 0.8]],
  [[0, 'A1', 4, 1], [4, 'E2', 4, 0.8], [8, 'A1', 4, 0.9], [12, 'A2', 3, 0.8]],
  [[0, 'B1', 4, 1], [4, 'F#2', 4, 0.8], [8, 'B1', 4, 0.9], [12, 'B2', 3, 0.8]],
];
const BASS_B = [
  [[0, 'E2', 4, 1], [4, 'B2', 4, 0.8], [8, 'E2', 4, 0.9], [12, 'E3', 3, 0.8]],
  [[0, 'C2', 4, 1], [4, 'G2', 4, 0.8], [8, 'C2', 4, 0.9], [12, 'C3', 3, 0.8]],
  [[0, 'D2', 4, 1], [4, 'A2', 4, 0.8], [8, 'D2', 4, 0.9], [12, 'D3', 3, 0.8]],
  [[0, 'B1', 4, 1], [4, 'F#2', 4, 0.8], [8, 'B1', 4, 0.9], [12, 'B2', 3, 0.8]],
  [[0, 'E2', 4, 1], [4, 'B2', 4, 0.8], [8, 'E2', 4, 0.9], [12, 'E3', 3, 0.8]],
  [[0, 'C2', 4, 1], [4, 'G2', 4, 0.8], [8, 'C2', 4, 0.9], [12, 'C3', 3, 0.8]],
  [[0, 'D2', 4, 1], [4, 'A2', 4, 0.8], [8, 'D2', 4, 0.9], [12, 'D3', 3, 0.8]],
  [[0, 'B1', 4, 1], [4, 'F#2', 4, 0.8], [8, 'B1', 4, 0.9], [12, 'B2', 3, 0.8]],
];
const LEAD_A = [
  [[0, 'G#4', 2], [2, 'A4', 2], [4, 'B4', 4], [12, 'E5', 4]],
  [[0, 'G#4', 2], [4, 'C#5', 4], [8, 'D#5', 2], [10, 'C#5', 2], [12, 'G#4', 4]],
  [[0, 'E4', 2], [2, 'F#4', 2], [4, 'A4', 4], [10, 'D#5', 2], [12, 'E5', 2], [14, 'G#5', 2]],
  [[0, 'B5', 4], [4, 'B5', 4], [8, 'B5', 8]],
  [[0, 'G#5', 4], [4, 'B5', 4], [8, 'A5', 2], [10, 'G#5', 2], [12, 'B5', 4]],
  [[0, 'G#5', 4], [4, 'E5', 4], [8, 'B5', 2], [10, 'A5', 2]],
  [[0, 'E5', 2], [2, 'G#5', 2], [8, 'F#5', 2], [10, 'G#5', 2], [12, 'F#5', 2], [14, 'G#5', 2]],
  [[0, 'F#5', 4], [4, 'D#5', 4], [8, 'B4', 8]],
];
const LEAD_B = [
  [[0, 'B4', 4], [4, 'D#5', 2], [8, 'G#5', 2], [10, 'F#5', 2], [12, 'E5', 4]],
  [[0, 'E4', 4], [4, 'D#5', 2], [10, 'F#5', 2]],
  [[0, 'A4', 4], [4, 'B4', 2], [6, 'G#4', 2], [8, 'A4', 8]],
  [[0, 'B4', 2], [2, 'D#5', 2], [4, 'F#5', 4], [8, 'E5', 8]],
  [[0, 'B4', 2], [2, 'D#5', 2], [4, 'B4', 2], [6, 'C#5', 2], [8, 'A4', 2], [10, 'B4', 2], [14, 'B4', 2]],
  [[0, 'E5', 2], [2, 'E5', 2], [4, 'C#5', 2], [6, 'D#5', 2], [8, 'B4', 2], [10, 'C#5', 2], [12, 'A4', 2], [14, 'C#5', 2]],
  [[0, 'A4', 6], [6, 'G#4', 2], [8, 'A4', 4], [12, 'F#4', 4]],
  [[0, 'F#4', 2], [2, 'A4', 2], [4, 'B4', 4], [8, 'B4', 8]],
];
const GROOVE = { kick: 'X.....x.X.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' };
const FILL = { snare: '....x.......xxxx' };
const SOFT = { hat: 'x...x...x...x...' };
const BRK = { hat: 'x.x.x.x.x.x.x.xx' };
const FULL = { kick: 'X.....x.X.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' };

export default {
  id: 'pixel-picnic',
  title: 'Pixel Picnic',
  mood: ['lofi', 'chiptune'],
  use: 'retro park level, cartridge hub, sunny map',
  key: 'E major',
  bpm: 101,
  swing: 0.02,
  humanize: 0.004,
  master: { wobble: false, crackle: 0.29, tone: 5497, drive: 1.45, duck: 0.22, reverb: 0.3, reverbTime: 1.4, drumTone: 9283, echoSteps: 3 },
  kit: {
    kick: { from: 110, to: 50, sweep: 0.07, decay: 0.2, level: 0.6 },
    snare: { freq: 3800, q: 0.6, level: 0.25, decay: 0.08, body: 200, bodyLevel: 0.1, late: 0.008 },
    hat: { freq: 9000, level: 0.07, decay: 0.03 },
    clap: { freq: 1500, level: 0.25, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'square', gain: 0.3, detune: 8 }], cutoff: 3200, env: [0.004, 0.12, 0.55, 0.06], level: 0.138, reverb: 0.2, echo: 0.2, gate: 0.85, duck: true },
    arp: { type: 'epiano', ratio: 3, index: 0.74, indexDecay: 0.08, decay: 0.4, sustain: 0, release: 0.15, level: 0.2, reverb: 0.3, echo: 0.2, duck: true },
    bass: { type: 'synth', wave: 'triangle', env: [0.004, 0.2, 0.7, 0.05], level: 0.24 },
    lead: { type: 'epiano', ratio: 3, index: 0.71, indexDecay: 0.08, decay: 0.4, sustain: 0, release: 0.15, level: 0.348, reverb: 0.3, echo: 0.2, duck: true },
  },
  chords: {
    'E': ['E2', 'G#3', 'B3', 'E4', 'G#4'],
    'C#m': ['C#2', 'E4', 'G#4', 'C#5', 'E5'],
    'A': ['A1', 'C#4', 'E4', 'A4', 'C#5'],
    'B': ['B1', 'D#4', 'F#4', 'B4', 'D#5'],
    'Em': ['E2', 'G3', 'B3', 'E4', 'G4'],
    'C': ['C2', 'E4', 'G4', 'C5', 'E5'],
    'D': ['D2', 'F#3', 'A3', 'D4', 'F#4'],
  },
  sections: [
    { name: 'title screen', bars: 4, prog: ['E', 'C#m', 'A', 'B'], parts: { keys: COMP } },
    { name: 'stage one', bars: 8, prog: ['E', 'C#m', 'A', 'B', 'E', 'C#m', 'A', 'B'], parts: { keys: COMP, arp: ARP, bass: { notes: BASS_A } }, drums: GROOVE, fill: FILL },
    { name: 'boss theme', bars: 8, prog: ['E', 'C#m', 'A', 'B', 'E', 'C#m', 'A', 'B'], parts: { keys: COMP, arp: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'secret room', bars: 8, prog: ['Em', 'C', 'D', 'B', 'Em', 'C', 'D', 'B'], parts: { arp: ARP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: SOFT },
    { name: 'boss theme, again', bars: 8, prog: ['E', 'C#m', 'A', 'B', 'E', 'C#m', 'A', 'B'], parts: { keys: COMP, arp: ARP, bass: { notes: BASS_A }, lead: { notes: LEAD_A, octave: 1 } }, drums: GROOVE, fill: FILL },
    { name: 'game over', bars: 4, prog: ['E', 'C#m', 'A', 'B'], parts: { keys: COMP } },
  ],
};
