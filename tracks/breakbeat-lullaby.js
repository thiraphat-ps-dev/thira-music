// Breakbeat Lullaby — a busy chopped drum break under a music-box tune in G minor: the drums do all the talking while a long pad and a sub bass sing the lullaby.

const PAD = { comp: [[0, 16, 0.7]] };
const SUB = [
  [[0, 'G1', 6], [8, 'G1', 4], [12, 'D2', 2]],
  [[0, 'Eb1', 6], [8, 'Eb1', 4], [12, 'Bb1', 2]],
  [[0, 'C2', 6], [8, 'C2', 4], [12, 'G1', 2]],
  [[0, 'D2', 6], [8, 'D2', 4], [12, 'A1', 2]],
];
const BOX = [
  [[0, 'D5', 2], [2, 'G5', 2], [4, 'Bb5', 4], [8, 'A5', 2], [10, 'G5', 2], [12, 'D5', 4]],
  [[0, 'Eb5', 2], [2, 'G5', 2], [4, 'Bb5', 4], [8, 'G5', 8]],
  [[0, 'C5', 2], [2, 'Eb5', 2], [4, 'G5', 4], [8, 'Eb5', 2], [10, 'D5', 2], [12, 'C5', 4]],
  [[0, 'A4', 2], [2, 'C5', 2], [4, 'D5', 2], [6, 'F#5', 2], [8, 'A5', 8]],
];
const BREAK = { kick: 'X.....X..XX.....', snare: '....X..x.X.....x', hat: 'x.xxx.x.xxx.x.xx' };
const FILL = { kick: 'X.....X..XX.X.X.', snare: '....X..x.X.XXXXX' };
const DUST = { hat: 'x.x...x...x...x.' };
const HEART = { kick: 'X.....x.........' };

export default {
  id: 'breakbeat-lullaby',
  title: 'Breakbeat Lullaby',
  mood: ['lofi', 'breakbeat'],
  use: 'sleepy chase scene, night-time arcade, busy-but-gentle level',
  key: 'G minor',
  bpm: 84,
  swing: 0.1,
  humanize: 0.008,
  master: { wobble: true, crackle: 0.5, tone: 5000, drive: 1.6, duck: 0.35, reverb: 0.4, reverbTime: 2, echoSteps: 3, drumTone: 7500 },
  kit: {
    kick: { from: 110, to: 46, sweep: 0.08, decay: 0.28, level: 0.367 },
    snare: { freq: 1900, q: 0.7, level: 0.163, decay: 0.15, body: 190, bodyLevel: 0.18, late: 0.006 },
    hat: { freq: 7500, level: 0.037, decay: 0.03 },
  },
  instruments: {
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 900, env: [1.4, 1, 0.85, 1.8], level: 0.072, reverb: 0.75 },
    sub: { type: 'synth', wave: 'sine', env: [0.004, 0.9, 0.6, 0.3], level: 0.118, glide: { from: 7, time: 0.05 }, dist: 1.4 },
    box: { type: 'epiano', ratio: 4, index: 0.4, indexDecay: 0.3, decay: 1, sustain: 0.05, release: 0.5, level: 0.2, reverb: 0.5, echo: 0.25, duck: true },
  },
  chords: {
    Gm9: ['G1', 'F3', 'A3', 'Bb3', 'D4'],
    Ebmaj7: ['Eb2', 'D4', 'G4', 'Bb4'],
    Cm7: ['C2', 'Bb3', 'Eb4', 'G4'],
    D7: ['D2', 'C4', 'F#4', 'A4'],
  },
  sections: [
    { name: 'dust', bars: 4, prog: ['Gm9', 'Ebmaj7', 'Cm7', 'D7'], parts: { pad: PAD }, drums: DUST },
    { name: 'break', bars: 8, prog: ['Gm9', 'Ebmaj7', 'Cm7', 'D7'], parts: { pad: PAD, sub: { notes: SUB } }, drums: BREAK, fill: FILL },
    { name: 'music box', bars: 8, prog: ['Gm9', 'Ebmaj7', 'Cm7', 'D7'], parts: { pad: PAD, sub: { notes: SUB }, box: { notes: BOX } }, drums: BREAK, fill: FILL },
    { name: 'strip', bars: 4, prog: ['Gm9', 'Ebmaj7', 'Cm7', 'D7'], parts: { box: { notes: BOX, octave: 1 } }, drums: { kick: BREAK.kick, hat: BREAK.hat } },
    { name: 'break, again', bars: 8, prog: ['Gm9', 'Ebmaj7', 'Cm7', 'D7'], parts: { pad: PAD, sub: { notes: SUB }, box: { notes: BOX } }, drums: BREAK, fill: FILL },
    { name: 'sleep', bars: 4, prog: ['Gm9', 'Ebmaj7', 'Cm7', 'D7'], parts: { pad: PAD, box: { notes: BOX } }, drums: HEART },
  ],
};
