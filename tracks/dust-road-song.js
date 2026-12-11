// Dust Road Song — an original folk-rock tune in the spirit of Thai "songs for life": strummed acoustic guitar,
// a harmonica-like lead, steady bass and drums, a plain singable melody, in E minor.

const STRUM = { comp: [[0, 3, 0.9], [4, 2, 0.6], [6, 2, 0.8], [10, 2, 0.6], [12, 2, 0.8], [14, 2, 0.6]], strum: 0.016 };
const BASS = { line: [[0, 0, 4, 1], [6, 7, 2, 0.7], [8, 0, 4, 0.9], [14, 7, 2, 0.7]] };
const DRUMS = { kick: 'X.......X.X.....', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' };

const HARP = [
  [[0, 'B4', 2], [2, 'E5', 2], [4, 'G5', 4], [8, 'F#5', 2], [10, 'E5', 2], [12, 'D5', 4]],
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'B4', 2], [8, 'A4', 8]],
  [[0, 'G4', 2], [2, 'A4', 2], [4, 'B4', 4], [8, 'D5', 2], [10, 'E5', 2], [12, 'G5', 4]],
  [[0, 'F#5', 4], [4, 'E5', 4], [8, 'E5', 8]],
];
const PROG = ['Em', 'C', 'G', 'D'];

export default {
  id: 'dust-road-song',
  title: 'Dust Road Song',
  mood: ['songs for life', 'thai', 'folk rock'],
  use: 'road trip, farmland, hard-times story scene',
  key: 'E minor',
  bpm: 100,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.2, duck: 0, reverb: 0.45, reverbTime: 1.8, drumTone: 9000 },
  kit: {
    kick: { from: 110, to: 48, sweep: 0.06, decay: 0.25, level: 0.8 },
    snare: { freq: 1900, q: 0.7, level: 0.42, decay: 0.15, body: 200, bodyLevel: 0.2, late: 0.005 },
    hat: { freq: 7000, level: 0.07, decay: 0.035 },
  },
  instruments: {
    guitar: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25 }], cutoff: 1800, filterEnv: 2500, filterDecay: 0.06, env: [0.003, 0.3, 0.15, 0.2], level: 0.26, reverb: 0.3, pan: -0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.008, 0.3, 0.6, 0.1], level: 0.2 },
    harmonica: { type: 'synth', oscs: [{ wave: 'square' }, { wave: 'sawtooth', gain: 0.4, detune: 10 }], cutoff: 2000, q: 2, env: [0.03, 0.2, 0.85, 0.1], level: 0.24, vibrato: { rate: 6, depth: 0.01, delay: 0.2 }, tremolo: 0.2, tremoloRate: 7, reverb: 0.35, gate: 0.94, pan: 0.15 },
  },
  chords: {
    Em: ['E2', 'E3', 'G3', 'B3', 'E4'],
    C: ['C2', 'E3', 'G3', 'C4', 'E4'],
    G: ['G1', 'G3', 'B3', 'D4', 'G4'],
    D: ['D2', 'D3', 'A3', 'D4', 'F#4'],
  },
  sections: [
    { name: 'road', bars: 4, prog: PROG, parts: { guitar: STRUM, bass: BASS } },
    { name: 'verse', bars: 8, prog: PROG, parts: { guitar: STRUM, bass: BASS, harmonica: { notes: HARP } }, drums: DRUMS },
    { name: 'verse, again', bars: 8, prog: PROG, parts: { guitar: STRUM, bass: BASS, harmonica: { notes: HARP, octave: 1 } }, drums: DRUMS },
  ],
};
