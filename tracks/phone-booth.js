// Phone Booth — two voices talk across the beat: a flute asks, a vibraphone answers a bar later. Bb major, a loose bossa-ish hip-hop beat and a quiet Rhodes underneath.

const KEYS = { comp: [[0, 4, 0.8], [6, 2, 0.5], [8, 4, 0.7], [14, 2, 0.5]], strum: 0.012 };
const BASS = [
  [[0, 'Bb1', 6], [8, 'F2', 6]],
  [[0, 'G1', 6], [8, 'D2', 6]],
  [[0, 'C2', 6], [8, 'G2', 6]],
  [[0, 'F1', 6], [8, 'C2', 4], [12, 'Eb2', 3]],
];
const ASK = [
  [[0, 'D5', 2], [2, 'F5', 2], [4, 'Bb5', 6]], [],
  [[0, 'C5', 2], [2, 'Eb5', 2], [4, 'G5', 6]], [],
  [[0, 'F5', 2], [2, 'D5', 2], [4, 'Bb4', 6]], [],
  [[0, 'Eb5', 2], [2, 'C5', 2], [4, 'G4', 6]], [],
];
const ANSWER = [
  [],
  [[2, 'A5', 2], [4, 'G5', 2], [6, 'F5', 4], [12, 'D5', 4]],
  [],
  [[2, 'G5', 2], [4, 'A5', 2], [6, 'C6', 4], [12, 'A5', 4]],
  [],
  [[0, 'D6', 2], [2, 'C6', 2], [4, 'A5', 6]],
  [],
  [[2, 'C6', 2], [4, 'A5', 2], [6, 'G5', 4], [12, 'Eb5', 4]],
];
const BEAT = { kick: 'X..x....X.......', snare: '....x...x..x....', hat: 'x.x.x.x.x.x.x.xx' };
const FILL = { snare: '....x...x.x.xxxx' };

export default {
  id: 'phone-booth',
  title: 'Phone Booth',
  mood: ['lofi', 'call-and-response'],
  use: 'dialogue scene, two characters, hotline mini-game, chatty cafe',
  key: 'Bb major',
  bpm: 90,
  swing: 0.2,
  humanize: 0.012,
  master: { crackle: 0.3, tone: 6200, drive: 1.2, duck: 0.2, reverb: 0.4, reverbTime: 1.8, echoSteps: 3, drumTone: 7000 },
  kit: {
    kick: { from: 100, to: 50, sweep: 0.07, decay: 0.27, level: 0.617 },
    snare: { freq: 2600, q: 0.6, level: 0.264, decay: 0.12, body: 210, bodyLevel: 0.12, late: 0.008 },
    hat: { freq: 7000, level: 0.07, decay: 0.04 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.9, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.14, tremolo: 0.2, tremoloRate: 4, reverb: 0.35, echo: 0.12, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.155 },
    flute: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.3 }], cutoff: 2200, env: [0.05, 0.3, 0.7, 0.3], level: 0.289, vibrato: { rate: 5, depth: 0.006, delay: 0.3 }, breath: { level: 0.05, freq: 3, q: 3 }, reverb: 0.4, echo: 0.15, gate: 0.95, duck: true },
    vibes: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.276, tremolo: 0.5, tremoloRate: 5, reverb: 0.5, echo: 0.25, duck: true },
  },
  chords: {
    Bbmaj9: ['Bb1', 'A3', 'C4', 'D4', 'F4'],
    Gm9: ['G1', 'F3', 'A3', 'Bb3', 'D4'],
    Cm9: ['C2', 'Bb3', 'D4', 'Eb4', 'G4'],
    F9: ['F1', 'Eb3', 'A3', 'C4', 'G4'],
  },
  sections: [
    { name: 'dial tone', bars: 4, prog: ['Bbmaj9', 'Gm9', 'Cm9', 'F9'], parts: { keys: KEYS } },
    { name: 'ringing', bars: 8, prog: ['Bbmaj9', 'Gm9', 'Cm9', 'F9'], parts: { keys: KEYS, bass: { notes: BASS }, flute: { notes: ASK } }, drums: BEAT, fill: FILL },
    { name: 'pick up', bars: 8, prog: ['Bbmaj9', 'Gm9', 'Cm9', 'F9'], parts: { keys: KEYS, bass: { notes: BASS }, flute: { notes: ASK }, vibes: { notes: ANSWER } }, drums: BEAT, fill: FILL },
    { name: 'static', bars: 4, prog: ['Bbmaj9', 'Gm9', 'Cm9', 'F9'], parts: { keys: KEYS, vibes: { notes: ANSWER } }, drums: { hat: BEAT.hat } },
    { name: 'hang up', bars: 8, prog: ['Bbmaj9', 'Gm9', 'Cm9', 'F9'], parts: { keys: KEYS, bass: { notes: BASS }, flute: { notes: ASK, octave: 1 }, vibes: { notes: ANSWER } }, drums: BEAT, fill: FILL },
  ],
};
