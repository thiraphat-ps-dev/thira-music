// Flea Market Dusk — a lofi klezmer-style dance in D phrygian dominant: an oom-pah bass, off-beat accordion, a breathy clarinet tune full of the flat second, and a tambourine.

const ACC = { comp: [[2, 2, 0.7], [6, 2, 0.7], [10, 2, 0.7], [14, 2, 0.7]], strum: 0.01 };
const BASS = [
  [[0, 'D2', 3], [8, 'A2', 3]],
  [[0, 'G1', 3], [8, 'D2', 3]],
  [[0, 'D2', 3], [8, 'A2', 3]],
  [[0, 'A1', 3], [8, 'E2', 3]],
];
const BASS_B = [
  [[0, 'Eb2', 3], [8, 'Bb2', 3]],
  [[0, 'D2', 3], [8, 'A2', 3]],
  [[0, 'G1', 3], [8, 'D2', 3]],
  [[0, 'A1', 3], [8, 'E2', 3]],
];
const TUNE = [
  [[0, 'A4', 2], [2, 'Bb4', 2], [4, 'A4', 2], [6, 'F#4', 2], [8, 'D5', 8]],
  [[0, 'Bb4', 4], [4, 'G4', 4], [8, 'A4', 4], [12, 'Bb4', 4]],
  [[0, 'A4', 2], [2, 'Bb4', 2], [4, 'C5', 2], [6, 'Bb4', 2], [8, 'A4', 4], [12, 'F#4', 4]],
  [[0, 'E5', 4], [4, 'D5', 2], [6, 'C#5', 2], [8, 'A4', 8]],
  [[0, 'D5', 2], [2, 'Eb5', 2], [4, 'F#5', 4], [8, 'E5', 4], [12, 'D5', 4]],
  [[0, 'D5', 4], [4, 'Bb4', 4], [8, 'G4', 8]],
  [[0, 'F#4', 2], [2, 'G4', 2], [4, 'A4', 4], [8, 'Bb4', 4], [12, 'A4', 4]],
  [[0, 'G4', 4], [4, 'A4', 4], [8, 'D5', 8]],
];
const POLKA = { kick: 'X.......X.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' };
const TAMB = { hat: 'x.x.x.x.x.x.x.x.' };

export default {
  id: 'flea-market-dusk',
  title: 'Flea Market Dusk',
  mood: ['lofi', 'klezmer'],
  use: 'old-town market, street musicians, dusty trade hub, festival evening',
  key: 'D phrygian dominant',
  bpm: 96,
  swing: 0.12,
  humanize: 0.014,
  master: { wobble: true, crackle: 0.45, tone: 5200, drive: 1.3, duck: 0.1, reverb: 0.4, reverbTime: 1.7, echoSteps: 3, drumTone: 8000 },
  kit: {
    kick: { from: 100, to: 52, sweep: 0.07, decay: 0.25, level: 0.666 },
    snare: { freq: 2400, q: 0.6, level: 0.244, decay: 0.12, body: 200, bodyLevel: 0.08, late: 0 },
    hat: { freq: 7500, level: 0.111, decay: 0.05 },
  },
  instruments: {
    acc: { type: 'synth', oscs: [{ wave: 'square', gain: 0.35 }, { wave: 'sawtooth', gain: 0.3, detune: 8 }, { wave: 'sine', octave: 1, gain: 0.3 }], cutoff: 1700, env: [0.01, 0.08, 0.75, 0.08], level: 0.238, tremolo: 0.25, tremoloRate: 6, reverb: 0.3, gate: 0.6 },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.292 },
    clarinet: { type: 'synth', oscs: [{ wave: 'square', gain: 0.5 }, { wave: 'triangle' }], cutoff: 1700, env: [0.04, 0.2, 0.8, 0.15], level: 0.142, vibrato: { rate: 5.5, depth: 0.009, delay: 0.25 }, breath: { level: 0.05, freq: 2.5, q: 2 }, glide: { from: -1, time: 0.04 }, reverb: 0.35, echo: 0.15, gate: 0.9 },
  },
  chords: {
    Dmaj: ['D2', 'A3', 'D4', 'F#4', 'A4'],
    Gm: ['G1', 'Bb3', 'D4', 'G4'],
    A7: ['A1', 'G3', 'C#4', 'E4', 'A4'],
    Ebmaj: ['Eb2', 'Bb3', 'Eb4', 'G4'],
  },
  sections: [
    { name: 'market opens', bars: 4, prog: ['Dmaj', 'Gm', 'Dmaj', 'A7'], parts: { acc: ACC } },
    { name: 'oom-pah', bars: 8, prog: ['Dmaj', 'Gm', 'Dmaj', 'A7'], parts: { acc: ACC, bass: { notes: BASS } }, drums: POLKA },
    { name: 'tune', bars: 8, prog: ['Dmaj', 'Gm', 'Dmaj', 'A7'], parts: { acc: ACC, bass: { notes: BASS }, clarinet: { notes: TUNE } }, drums: POLKA },
    { name: 'intermezzo', bars: 4, prog: ['Ebmaj', 'Dmaj', 'Gm', 'A7'], parts: { acc: ACC, bass: { notes: BASS_B } }, drums: TAMB },
    { name: 'tune, again', bars: 8, prog: ['Dmaj', 'Gm', 'Dmaj', 'A7'], parts: { acc: ACC, bass: { notes: BASS }, clarinet: { notes: TUNE } }, drums: POLKA },
    { name: 'stalls close', bars: 4, prog: ['Dmaj', 'Gm', 'Dmaj', 'A7'], parts: { acc: ACC } },
  ],
};
