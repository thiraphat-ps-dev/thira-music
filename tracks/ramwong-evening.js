// Ramwong Evening — an original tune in the style of Thai ramwong (circle dance): the "ting-ting-ting-tong" drum
// pattern, ching on every beat, a sweet saxophone-like lead, an organ comp and a bouncing bass, in a major pentatonic.

const ORGAN = { comp: [[2, 2, 0.8], [6, 2, 0.7], [10, 2, 0.8], [14, 2, 0.7]] };
const BASS = { line: [[0, 0, 3, 1], [4, 7, 3, 0.8], [8, 9, 3, 0.9], [12, 7, 3, 0.8]] };
// thon-like drum: ting ting ting tong
const DRUM = { tom: 'h...h...h...l...', hat: 'O...O...O...O...', kick: 'x...........x...' };

const SAX = [
  [[0, 'G5', 2], [2, 'E5', 2], [4, 'D5', 2], [6, 'E5', 2], [8, 'G5', 4], [12, 'A5', 4]],
  [[0, 'C6', 2], [2, 'A5', 2], [4, 'G5', 4], [8, 'E5', 2], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'D5', 2], [2, 'E5', 2], [4, 'G5', 2], [6, 'A5', 2], [8, 'G5', 2], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 2], [2, 'D5', 2], [4, 'C5', 4], [8, 'C5', 8]],
];
const PROG = ['C', 'Am', 'G', 'C'];

export default {
  id: 'ramwong-evening',
  title: 'Ramwong Evening',
  mood: ['ramwong', 'thai', 'sweet'],
  use: 'Thai temple fair, garden party, gentle dance',
  key: 'C major pentatonic',
  bpm: 112,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.1, duck: 0, reverb: 0.5, reverbTime: 2, echoSteps: 3, drumTone: 8000 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.3, level: 0.6 },
    tom: { from: 200, to: 140, decay: 0.2, level: 0.5, skin: 0.15 },
    hat: { freq: 6500, level: 0.06, decay: 0.03, open: 0.35 },
  },
  instruments: {
    organ: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.5 }, { wave: 'square', octave: 1, gain: 0.06 }], env: [0.005, 0.1, 0.6, 0.05], level: 0.18, tremolo: 0.2, tremoloRate: 6, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.008, 0.25, 0.6, 0.08], level: 0.2 },
    sax: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.3 }], cutoff: 1800, q: 1.2, env: [0.04, 0.3, 0.85, 0.15], level: 0.28, vibrato: { rate: 5.5, depth: 0.01, delay: 0.25 }, reverb: 0.45, echo: 0.2, gate: 0.94, pan: 0.15 },
  },
  chords: {
    C: ['C2', 'C4', 'E4', 'G4'],
    Am: ['A1', 'C4', 'E4', 'A4'],
    G: ['G1', 'D4', 'G4', 'B4'],
  },
  sections: [
    { name: 'circle forms', bars: 4, prog: PROG, parts: { organ: ORGAN, bass: BASS }, drums: DRUM },
    { name: 'dance', bars: 8, prog: PROG, parts: { organ: ORGAN, bass: BASS, sax: { notes: SAX } }, drums: DRUM },
    { name: 'dance, higher', bars: 8, prog: PROG, parts: { organ: ORGAN, bass: BASS, sax: { notes: SAX, octave: 1 } }, drums: DRUM },
  ],
};
