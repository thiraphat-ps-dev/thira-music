// Bit Crusher — chiptune boss battle in E minor: 12.5% pulse lead, fast triangle bass, noise drums, arpeggiated chords.

const ARP = { arp: '0120012001200120', len: 0.6, octave: 1 };
const BASS = { line: '0.0c0.0c0.0c0.ac', len: 0.8 };
const DRUMS = { kick: 'X...X...X...X.X.', snare: '....X.......X...', hat: 'xxxxxxxxxxxxxxxx' };
const FILL = { snare: '....X...XXXXXXXX' };

const LEAD = [
  [[0, 'E5', 2], [2, 'G5', 2], [4, 'B5', 2], [6, 'A5', 2], [8, 'G5', 2], [10, 'F#5', 2], [12, 'E5', 2], [14, 'D#5', 2]],
  [[0, 'E5', 4], [4, 'B4', 4], [8, 'C5', 4], [12, 'D5', 4]],
  [[0, 'C5', 2], [2, 'E5', 2], [4, 'G5', 2], [6, 'C6', 2], [8, 'B5', 2], [10, 'A5', 2], [12, 'G5', 2], [14, 'A5', 2]],
  [[0, 'B5', 8], [8, 'D#6', 8]],
];
const PROG = ['Em', 'Em', 'C', 'B'];

export default {
  id: 'bit-crusher',
  title: 'Bit Crusher',
  mood: ['chiptune', 'boss'],
  use: '8-bit boss fight, arcade final stage',
  key: 'E minor',
  bpm: 168,
  humanize: 0,
  master: { tone: 9000, drive: 1.3, duck: 0, reverb: 0.15, reverbTime: 1, echoSteps: 3, echoFeedback: 0.2, drumTone: 10000 },
  kit: {
    kick: { from: 160, to: 50, sweep: 0.03, decay: 0.1, level: 0.85 },
    snare: { freq: 3000, q: 0.5, level: 0.45, decay: 0.08, body: 220, bodyLevel: 0.1, late: 0 },
    hat: { freq: 8000, level: 0.06, decay: 0.015 },
  },
  instruments: {
    arp: { type: 'synth', wave: 'pulse25', env: [0.001, 0.05, 0.6, 0.02], level: 0.22, pan: 0.25 },
    bass: { type: 'synth', wave: 'triangle', env: [0.001, 0.05, 0.9, 0.02], level: 0.235 },
    lead: { type: 'synth', wave: 'pulse12', env: [0.001, 0.1, 0.8, 0.03], level: 0.47, vibrato: { rate: 7, depth: 0.008, delay: 0.15 }, echo: 0.2, gate: 0.9 },
  },
  chords: {
    Em: ['E2', 'E4', 'G4', 'B4'],
    C: ['C2', 'C4', 'E4', 'G4'],
    B: ['B1', 'B3', 'D#4', 'F#4'],
  },
  sections: [
    { name: 'warning', bars: 4, prog: PROG, parts: { arp: ARP, bass: BASS }, drums: DRUMS, fill: FILL },
    { name: 'fight', bars: 8, prog: PROG, parts: { arp: ARP, bass: BASS, lead: { notes: LEAD } }, drums: DRUMS, fill: FILL },
    { name: 'phase two', bars: 8, prog: PROG, parts: { arp: ARP, bass: BASS, lead: { notes: LEAD, octave: 1 } }, drums: DRUMS, fill: FILL },
  ],
};
