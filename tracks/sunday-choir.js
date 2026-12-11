// Sunday Choir — gospel in Ab, 12/8 shuffle (12 steps): church organ with swell, piano gospel chords, choir pad, claps on 2 and 4.

const ORGAN = { comp: [[0, 12, 0.8]] };
const PIANO = { comp: [[0, 2, 0.9], [3, 1, 0.6], [5, 1, 0.7], [6, 2, 0.9], [9, 1, 0.6], [11, 1, 0.7]], strum: 0.01 };
const BASS = { line: [[0, 0, 3, 1], [5, 7, 1, 0.7], [6, 12, 3, 0.9], [11, 10, 1, 0.7]] };
const DRUMS = { kick: 'X.....X.....', clap: '...X.....X..', hat: 'x.xx.xx.xx.x' };

const CALL = [
  [[0, 'Eb5', 3], [3, 'C5', 3], [6, 'Eb5', 2], [8, 'F5', 1], [9, 'Ab5', 3]],
  [[0, 'Bb5', 6], [6, 'Ab5', 3], [9, 'F5', 3]],
  [[0, 'Eb5', 3], [3, 'F5', 3], [6, 'Ab5', 3], [9, 'C6', 3]],
  [[0, 'Bb5', 3], [3, 'Ab5', 3], [6, 'Ab5', 6]],
];
const PROG = ['Ab', 'Db', 'Ab', 'Eb7', 'Fm7', 'Db', 'Eb7', 'Ab'];

export default {
  id: 'sunday-choir',
  title: 'Sunday Choir',
  mood: ['gospel', 'uplifting'],
  use: 'revival, hub town, happy ending',
  key: 'Ab major',
  bpm: 81,
  displayBpm: 81,
  stepsPerBar: 12,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.2, duck: 0, reverb: 0.7, reverbTime: 2.6, drumTone: 8000 },
  kit: {
    kick: { from: 100, to: 48, sweep: 0.07, decay: 0.3, level: 0.8 },
    clap: { freq: 1300, level: 0.45, decay: 0.18 },
    hat: { freq: 7000, level: 0.06, decay: 0.03 },
  },
  instruments: {
    organ: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', octave: 1, gain: 0.6 }, { wave: 'sine', octave: 2, gain: 0.3 }, { wave: 'square', octave: 1, gain: 0.05 }], env: [0.15, 0.5, 0.9, 0.3], level: 0.06, tremolo: 0.3, tremoloRate: 6.5, reverb: 0.4, pan: -0.2 },
    piano: { type: 'epiano', ratio: 1, index: 1, decay: 0.8, sustain: 0.15, release: 0.2, level: 0.11, reverb: 0.3, pan: 0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.01, 0.3, 0.6, 0.1], level: 0.19 },
    choir: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.25, detune: 8 }, { wave: 'triangle', detune: -8 }], cutoff: 1800, env: [0.08, 0.4, 0.85, 0.4], level: 0.17, vibrato: { rate: 5, depth: 0.008, delay: 0.25 }, reverb: 0.7, gate: 0.95 },
  },
  chords: {
    Ab: ['Ab1', 'Eb3', 'Ab3', 'C4', 'Eb4'],
    Db: ['Db2', 'F3', 'Ab3', 'Db4', 'F4'],
    Eb7: ['Eb2', 'G3', 'Db4', 'Eb4', 'Bb4'],
    Fm7: ['F1', 'Eb3', 'Ab3', 'C4', 'F4'],
  },
  sections: [
    { name: 'organ call', bars: 4, prog: ['Ab', 'Db', 'Eb7', 'Ab'], parts: { organ: ORGAN, bass: BASS } },
    { name: 'choir', bars: 8, prog: PROG, parts: { organ: ORGAN, piano: PIANO, bass: BASS, choir: { notes: CALL } }, drums: DRUMS },
    { name: 'choir, lifted', bars: 8, prog: PROG, parts: { organ: ORGAN, piano: PIANO, bass: BASS, choir: { notes: CALL, octave: 1 } }, drums: DRUMS },
  ],
};
