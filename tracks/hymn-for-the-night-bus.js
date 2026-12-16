// Hymn for the Night Bus — a slow organ chorale in Eb major with a four-square melody, a plain walking bass, strings that arrive in the second verse and the idle hiss of an engine instead of drums.

const ORGAN = { comp: [[0, 16, 0.8]] };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = [
  [[0, 'Eb2', 6], [8, 'Bb2', 6]],
  [[0, 'C2', 6], [8, 'G2', 6]],
  [[0, 'Ab1', 6], [8, 'Eb2', 6]],
  [[0, 'Bb1', 6], [8, 'F2', 6]],
  [[0, 'Eb2', 6], [8, 'Bb2', 6]],
  [[0, 'F2', 6], [8, 'C3', 6]],
  [[0, 'Bb1', 6], [8, 'F2', 6]],
  [[0, 'Bb1', 16]],
];
const TUNE = [
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'G5', 4], [12, 'Eb5', 4]],
  [[0, 'Eb5', 4], [4, 'G5', 4], [8, 'C6', 8]],
  [[0, 'C6', 4], [4, 'Eb6', 4], [8, 'C6', 4], [12, 'Ab5', 4]],
  [[0, 'Bb5', 8], [8, 'D6', 4], [12, 'Bb5', 4]],
  [[0, 'G5', 4], [4, 'Bb5', 4], [8, 'Eb6', 8]],
  [[0, 'Ab5', 4], [4, 'C6', 4], [8, 'F6', 4], [12, 'Eb6', 4]],
  [[0, 'Eb6', 8], [8, 'D6', 8]],
  [[0, 'D6', 16]],
];
const IDLE = { hat: 'x.x.x.x.x.x.x.x.' };

export default {
  id: 'hymn-for-the-night-bus',
  title: 'Hymn for the Night Bus',
  mood: ['lofi', 'hymn'],
  use: 'last bus home, quiet reflection, small chapel scene, slow ending',
  key: 'Eb major',
  bpm: 58,
  swing: 0,
  humanize: 0.016,
  master: { wobble: true, crackle: 0.5, tone: 4600, drive: 1.1, duck: 0, reverb: 0.65, reverbTime: 3, echoSteps: 3, drumTone: 3500 },
  kit: {
    hat: { freq: 3000, level: 0.532, decay: 0.12 },
  },
  instruments: {
    organ: { type: 'synth', oscs: [{ wave: 'square', gain: 0.3 }, { wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.35 }], cutoff: 1800, env: [0.05, 0.1, 0.85, 0.3], level: 0.07, tremolo: 0.12, tremoloRate: 5, reverb: 0.5, gate: 0.98 },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth' }, { wave: 'sawtooth', detune: 12 }], cutoff: 1000, env: [1.3, 0.8, 0.85, 1.6], level: 0.088, vibrato: { rate: 5, depth: 0.003, delay: 0.8 }, reverb: 0.7 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.02, 0.5, 0.7, 0.3], level: 0.15 },
    voice: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2400, env: [0.1, 0.3, 0.85, 0.5], level: 0.145, vibrato: { rate: 4.8, depth: 0.006, delay: 0.5 }, breath: { level: 0.04, freq: 2.5, q: 2 }, reverb: 0.55, gate: 0.98 },
  },
  chords: {
    Eb: ['Eb2', 'Bb3', 'Eb4', 'G4', 'Bb4'],
    Cm: ['C2', 'G3', 'C4', 'Eb4', 'G4'],
    Ab: ['Ab1', 'Eb4', 'Ab4', 'C5'],
    Bb: ['Bb1', 'D4', 'F4', 'Bb4'],
    Fm: ['F2', 'C4', 'F4', 'Ab4'],
    Bbsus: ['Bb1', 'Eb4', 'F4', 'Bb4'],
  },
  sections: [
    { name: 'depot', bars: 4, prog: ['Eb', 'Cm', 'Ab', 'Bb'], parts: { organ: ORGAN }, drums: IDLE },
    { name: 'verse one', bars: 8, prog: ['Eb', 'Cm', 'Ab', 'Bb', 'Eb', 'Fm', 'Bbsus', 'Bb'], parts: { organ: ORGAN, voice: { notes: TUNE } }, drums: IDLE },
    { name: 'verse two', bars: 8, prog: ['Eb', 'Cm', 'Ab', 'Bb', 'Eb', 'Fm', 'Bbsus', 'Bb'], parts: { organ: ORGAN, pad: PAD, bass: { notes: BASS }, voice: { notes: TUNE, octave: 0 } }, drums: IDLE },
    { name: 'amen', bars: 4, prog: ['Ab', 'Eb', 'Ab', 'Eb'], parts: { organ: ORGAN, pad: PAD, bass: { notes: BASS.slice(2, 3) } }, drums: IDLE },
  ],
};
