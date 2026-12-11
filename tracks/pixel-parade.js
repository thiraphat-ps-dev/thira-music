// Pixel Parade — chiptune. Pulse lead, pulse arpeggio, triangle bass, noise drums.

const BASS = { line: '0.c.0.c.0.c.0.c.', len: 1.7 };
const ARP = { arp: '0120012001200120', len: 0.9, octave: 1 };
const DRUMS = { kick: 'X.......X.x.....', snare: '....X.......X...', hat: 'x.o.x.o.x.o.x.o.' };
const FILL = { snare: '....X.......XxXX', kick: 'X.......X.x.....' };

const PROG_A = ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'];
const PROG_B = ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'];

const THEME = [
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'C6', 3], [8, 'G5', 2], [10, 'E5', 2], [12, 'G5', 4]],
  [[0, 'D5', 2], [2, 'G5', 2], [4, 'B5', 3], [8, 'G5', 2], [10, 'D5', 2], [12, 'G5', 4]],
  [[0, 'C5', 2], [2, 'E5', 2], [4, 'A5', 3], [8, 'G5', 2], [10, 'E5', 2], [12, 'C5', 2], [14, 'E5', 2]],
  [[0, 'A5', 3], [4, 'G5', 2], [6, 'F5', 2], [8, 'E5', 2], [10, 'D5', 2], [12, 'C5', 2], [14, 'D5', 2]],
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'C6', 3], [8, 'D6', 2], [10, 'C6', 2], [12, 'G5', 4]],
  [[0, 'B5', 3], [4, 'A5', 2], [6, 'G5', 2], [8, 'D5', 4], [12, 'G5', 2], [14, 'B5', 2]],
  [[0, 'C6', 3], [4, 'A5', 2], [6, 'F5', 2], [8, 'A5', 4], [12, 'C6', 2], [14, 'A5', 2]],
  [[0, 'B5', 2], [2, 'G5', 2], [4, 'B5', 2], [6, 'D6', 2], [8, 'G5', 4], [12, 'D5', 2], [14, 'G5', 2]],
];
const CHORUS = [
  [[0, 'A5', 6], [6, 'C6', 2], [8, 'A5', 4], [12, 'F5', 4]],
  [[0, 'B5', 6], [6, 'D6', 2], [8, 'B5', 4], [12, 'G5', 4]],
  [[0, 'G5', 4], [4, 'B5', 4], [8, 'E6', 6], [14, 'D6', 2]],
  [[0, 'C6', 6], [6, 'B5', 2], [8, 'A5', 8]],
  [[0, 'A5', 2], [2, 'C6', 2], [4, 'A5', 2], [6, 'C6', 2], [8, 'F5', 2], [10, 'A5', 2], [12, 'C6', 4]],
  [[0, 'B5', 2], [2, 'D6', 2], [4, 'B5', 2], [6, 'D6', 2], [8, 'G5', 2], [10, 'B5', 2], [12, 'D6', 4]],
  [[0, 'E6', 4], [4, 'D6', 2], [6, 'C6', 6], [12, 'G5', 4]],
  [[0, 'C6', 8]],
];

export default {
  id: 'pixel-parade',
  title: 'Pixel Parade',
  mood: ['chiptune', 'bright'],
  use: 'title screen, level select',
  key: 'C major',
  bpm: 140,
  humanize: 0,
  master: { tone: 11000, drive: 1, duck: 0, reverb: 0.12, reverbTime: 1, drumTone: 12000, echoFeedback: 0.25 },
  kit: {
    kick: { from: 170, to: 55, sweep: 0.05, decay: 0.13, level: 1 },
    snare: { freq: 3200, q: 0.5, level: 0.5, decay: 0.09, body: 260, bodyLevel: 0.12, late: 0 },
    hat: { freq: 9500, level: 0.11, decay: 0.025, open: 0.1 },
  },
  instruments: {
    lead: { type: 'synth', wave: 'pulse25', env: [0.004, 0.12, 0.75, 0.04], level: 0.34, vibrato: { rate: 6, depth: 0.004, delay: 0.2 }, gate: 0.85, echo: 0.18, reverb: 0.2 },
    arp: { type: 'synth', wave: 'pulse12', env: [0.002, 0.08, 0.4, 0.03], level: 0.39, pan: 0.3 },
    bass: { type: 'synth', wave: 'triangle', env: [0.004, 0.1, 0.9, 0.04], level: 0.24 },
  },
  chords: {
    C: ['C3', 'C4', 'E4', 'G4'],
    G: ['G2', 'B3', 'D4', 'G4'],
    Am: ['A2', 'A3', 'C4', 'E4'],
    F: ['F2', 'A3', 'C4', 'F4'],
    Em: ['E2', 'G3', 'B3', 'E4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: ['C', 'G', 'Am', 'F'], parts: { bass: BASS, arp: ARP }, drums: { hat: DRUMS.hat }, fill: FILL },
    { name: 'theme', bars: 8, prog: PROG_A, parts: { bass: BASS, arp: ARP, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
    { name: 'chorus', bars: 8, prog: PROG_B, parts: { bass: BASS, arp: ARP, lead: { notes: CHORUS } }, drums: DRUMS, fill: FILL },
    { name: 'theme, again', bars: 8, prog: PROG_A, parts: { bass: BASS, arp: ARP, lead: { notes: THEME } }, drums: DRUMS, fill: FILL },
  ],
};
