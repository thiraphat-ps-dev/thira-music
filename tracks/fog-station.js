// Fog Station — ambient lofi with a slow pad, sparse bells and a bed of rain noise, in F major.

const COMP = { comp: [[0, 16, 0.9]], strum: 0.02 };
const BASS_A = [
  [[0, 'F2', 16, 0.8]],
  [[0, 'D2', 16, 0.8]],
  [[0, 'Bb1', 16, 0.8]],
  [[0, 'A1', 16, 0.8]],
  [[0, 'F2', 16, 0.8]],
  [[0, 'D2', 16, 0.8]],
  [[0, 'Bb1', 16, 0.8]],
  [[0, 'A1', 16, 0.8]],
];
const BASS_B = [
  [[0, 'F2', 16, 0.8]],
  [[0, 'Db2', 16, 0.8]],
  [[0, 'Bb1', 16, 0.8]],
  [[0, 'Eb2', 16, 0.8]],
  [[0, 'F2', 16, 0.8]],
  [[0, 'Db2', 16, 0.8]],
  [[0, 'Bb1', 16, 0.8]],
  [[0, 'Eb2', 16, 0.8]],
];
const LEAD_A = [
  [[0, 'F5', 12], [12, 'E5', 4]],
  [[0, 'A5', 12], [12, 'F5', 4]],
  [[4, 'A5', 4], [10, 'G5', 6]],
  [[0, 'E5', 6], [6, 'G5', 2], [8, 'F5', 8]],
  [[0, 'E5', 8], [8, 'C5', 8]],
  [[0, 'D5', 8], [8, 'C5', 8]],
  [[0, 'F5', 6], [8, 'D5', 8]],
  [[0, 'C5', 6], [6, 'D5', 2], [8, 'C5', 8]],
];
const LEAD_B = [
  [[0, 'C5', 8], [8, 'F5', 8]],
  [[0, 'C5', 8], [8, 'F5', 8]],
  [[0, 'F5', 8], [10, 'G5', 4]],
  [[0, 'F5', 4], [4, 'Bb5', 4], [8, 'C6', 8]],
  [[0, 'F5', 6], [8, 'C6', 8]],
  [[0, 'F5', 6], [8, 'C6', 8]],
  [[4, 'Bb5', 4], [10, 'D6', 6]],
  [[0, 'Bb5', 4], [4, 'Bb5', 4], [8, 'C6', 8]],
];
const GROOVE = { hat: 'x.xxx.xx.xxxx.x.' };
const SOFT = { hat: 'x.x...x...x...x.' };
const BRK = { hat: 'x.xxx.xx.xxxx.x.' };
const FULL = { hat: 'x.xxx.xx.xxxx.x.' };

export default {
  id: 'fog-station',
  title: 'Fog Station',
  mood: ['lofi', 'ambient'],
  use: 'empty platform, sleep menu, foggy town',
  key: 'F major',
  bpm: 50,
  swing: 0.0,
  humanize: 0.012,
  master: { wobble: true, crackle: 0.53, tone: 4395, drive: 1.01, duck: 0, reverb: 0.81, reverbTime: 3.51, drumTone: 10113, echoSteps: 3 },
  kit: {
    kick: { from: 90, to: 48, sweep: 0.07, decay: 0.3, level: 2.42 },
    snare: { freq: 2400, q: 0.6, level: 0.968, decay: 0.12, body: 200, bodyLevel: 0.08, late: 0.008 },
    hat: { freq: 4000, level: 0.242, decay: 0.1 },
    clap: { freq: 1500, level: 1.21, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'synth', oscs: [{ wave: 'triangle', detune: -5 }, { wave: 'sine', octave: 1, gain: 0.6, detune: 5 }], cutoff: 3000, env: [1.2, 1, 0.8, 2.2], level: 0.1, tremolo: 0.1, tremoloRate: 0.3, reverb: 0.85, echo: 0.2 },
    bass: { type: 'synth', wave: 'sine', env: [0.5, 1, 0.9, 1], level: 0.195 },
    lead: { type: 'epiano', ratio: 4, index: 0.3, indexDecay: 0.5, decay: 2.2, sustain: 0.3, release: 1, level: 0.314, tremolo: 0.5, tremoloRate: 5.01, reverb: 0.5, echo: 0.25, duck: true },
  },
  chords: {
    'Fmaj9': ['F2', 'A3', 'C4', 'E4', 'G4'],
    'Dm9': ['D2', 'F3', 'A3', 'C4', 'E4'],
    'Bbmaj7s11': ['Bb1', 'D4', 'F4', 'A4', 'E5'],
    'Am9': ['A1', 'C4', 'E4', 'G4', 'B4'],
    'Fm9': ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    'Dbmaj7': ['Db2', 'F3', 'Ab3', 'C4'],
    'Bbm9': ['Bb1', 'Db4', 'F4', 'Ab4', 'C5'],
    'Ebsus2': ['Eb2', 'F3', 'Bb3', 'Eb4', 'F4'],
  },
  sections: [
    { name: 'first light', bars: 8, prog: ['Fmaj9', 'Dm9', 'Bbmaj7s11', 'Am9', 'Fmaj9', 'Dm9', 'Bbmaj7s11', 'Am9'], parts: { keys: COMP, bass: { notes: BASS_A } } },
    { name: 'drift', bars: 8, prog: ['Fm9', 'Dbmaj7', 'Bbm9', 'Ebsus2', 'Fm9', 'Dbmaj7', 'Bbm9', 'Ebsus2'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_A } }, drums: SOFT },
    { name: 'stillness', bars: 8, prog: ['Fmaj9', 'Dm9', 'Bbmaj7s11', 'Am9', 'Fmaj9', 'Dm9', 'Bbmaj7s11', 'Am9'], parts: { keys: COMP, lead: { notes: LEAD_B } } },
    { name: 'fade', bars: 4, prog: ['Fmaj9', 'Dm9', 'Bbmaj7s11', 'Am9'], parts: { keys: COMP } },
  ],
};
