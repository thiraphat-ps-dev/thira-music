// Window Rain — chillhop in D minor: dusty swung drums, warm Rhodes ninths, a mellow bass, rain crackle, a muted trumpet line.

const RHODES = { comp: [[0, 6, 0.8], [7, 2, 0.6], [10, 5, 0.7]] };
const BASS = { line: [[0, 0, 5, 1], [6, 7, 2, 0.7], [10, 12, 3, 0.8], [14, 10, 2, 0.6]] };
const DRUMS = { kick: 'X......X..X.....', snare: '....X.......X...', hat: 'x.x.x.xxx.x.x.x.' };

const HORN = [
  [[0, 'A4', 3], [4, 'C5', 2], [6, 'D5', 2], [8, 'F5', 6]],
  [[0, 'E5', 4], [6, 'D5', 2], [8, 'C5', 8]],
  [[0, 'Bb4', 3], [4, 'D5', 2], [6, 'F5', 2], [8, 'A5', 4], [12, 'G5', 4]],
  [[0, 'F5', 4], [4, 'E5', 4], [8, 'D5', 8]],
];
const PROG = ['Dm9', 'Gm9', 'Bbmaj7', 'A7'];

export default {
  id: 'window-rain',
  title: 'Window Rain',
  mood: ['chillhop', 'rainy'],
  use: 'rainy room, study, idle menu',
  key: 'D minor',
  bpm: 84,
  swing: 0.18,
  humanize: 0.008,
  master: { tone: 4800, drive: 1.5, wobble: true, crackle: 0.35, duck: 0.4, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 6000 },
  kit: {
    kick: { from: 110, to: 46, sweep: 0.08, decay: 0.3, level: 0.9 },
    snare: { freq: 1700, q: 0.7, level: 0.4, decay: 0.15, body: 190, bodyLevel: 0.2, late: 0.015 },
    hat: { freq: 5000, level: 0.12, decay: 0.035 },
  },
  instruments: {
    rhodes: { type: 'epiano', ratio: 1, index: 1.3, indexDecay: 0.5, decay: 1.5, sustain: 0.3, release: 0.4, level: 0.12, tremolo: 0.25, tremoloRate: 4, reverb: 0.4, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 450, env: [0.01, 0.3, 0.6, 0.12], level: 0.17 },
    horn: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.6 }], cutoff: 1100, q: 1.5, env: [0.05, 0.3, 0.8, 0.2], level: 0.15, vibrato: { rate: 5, depth: 0.006, delay: 0.3 }, reverb: 0.5, echo: 0.3, gate: 0.92 },
  },
  chords: {
    Dm9: ['D2', 'F3', 'A3', 'C4', 'E4'],
    Gm9: ['G1', 'Bb3', 'D4', 'F4', 'A4'],
    Bbmaj7: ['Bb1', 'A3', 'D4', 'F4'],
    A7: ['A1', 'G3', 'C#4', 'E4'],
  },
  sections: [
    { name: 'drizzle', bars: 4, prog: PROG, parts: { rhodes: RHODES } },
    { name: 'groove', bars: 8, prog: PROG, parts: { rhodes: RHODES, bass: BASS }, drums: DRUMS },
    { name: 'horn', bars: 8, prog: PROG, parts: { rhodes: RHODES, bass: BASS, horn: { notes: HORN } }, drums: DRUMS },
  ],
};
