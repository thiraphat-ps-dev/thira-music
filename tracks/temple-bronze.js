// Temple Bronze — gamelan-inspired: interlocking metallophones on a five-note pelog-like scale (C Db Eb G Ab),
// a big gong every phrase, kempul strokes, a slow kendang drum.

const SARON = { arp: ['0123210301232103', '1234321412343214'], len: 1.6 };
const KEMPUL = { line: [[0, 0, 8, 0.8], [8, 7, 8, 0.7]] };
const GONG = { notes: [[[0, 'C2', 16]], [], [], []] };
const KENDANG = { tom: 'l.....m.l.m.....', hat: '................' };

const MELODY = [
  [[0, 'Eb5', 4], [4, 'G5', 4], [8, 'Ab5', 4], [12, 'G5', 4]],
  [[0, 'Eb5', 4], [4, 'Db5', 4], [8, 'C5', 8]],
  [[0, 'G5', 4], [4, 'Ab5', 4], [8, 'C6', 4], [12, 'Ab5', 4]],
  [[0, 'G5', 4], [4, 'Eb5', 4], [8, 'C5', 8]],
];

export default {
  id: 'temple-bronze',
  title: 'Temple Bronze',
  mood: ['gamelan', 'hypnotic'],
  use: 'island temple, ritual, puzzle shrine',
  key: 'C pelog-like',
  bpm: 92,
  humanize: 0.004,
  master: { tone: 8000, drive: 1.1, duck: 0, reverb: 0.7, reverbTime: 3, drumTone: 6000 },
  kit: {
    tom: { from: 110, to: 80, decay: 0.3, level: 0.45, skin: 0.2 },
  },
  instruments: {
    saron: { type: 'epiano', ratio: 3.9, index: 0.7, decay: 0.7, sustain: 0.1, release: 0.5, level: 0.135, reverb: 0.4, pan: 0.2 },
    bonang: { type: 'epiano', ratio: 2.4, index: 0.9, decay: 1.2, sustain: 0.2, release: 0.8, level: 0.3, reverb: 0.5, pan: -0.2 },
    kempul: { type: 'epiano', ratio: 1.41, index: 0.6, decay: 2, sustain: 0.3, release: 1.5, level: 0.25, reverb: 0.5 },
    gong: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'sine', detune: 4, octave: 1, gain: 0.3 }], env: [0.02, 4, 0.2, 3], level: 0.3, tremolo: 0.3, tremoloRate: 3, reverb: 0.6 },
  },
  chords: {
    C: ['C3', 'C5', 'Db5', 'Eb5', 'G5', 'Ab5'],
    Ab: ['Ab2', 'C5', 'Db5', 'Eb5', 'G5', 'Ab5'],
  },
  sections: [
    { name: 'gong', bars: 4, prog: ['C', 'C', 'Ab', 'C'], parts: { gong: GONG, kempul: KEMPUL } },
    { name: 'saron', bars: 8, prog: ['C', 'C', 'Ab', 'C'], parts: { gong: GONG, kempul: KEMPUL, saron: SARON }, drums: KENDANG },
    { name: 'bonang sings', bars: 8, prog: ['C', 'C', 'Ab', 'C'], parts: { gong: GONG, kempul: KEMPUL, saron: SARON, bonang: { notes: MELODY } }, drums: KENDANG },
  ],
};
