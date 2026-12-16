// Two Chords, One Window — the same two-chord loop climbs a step each time the light changes: D, E, F, then back down at night. Piano arpeggios, a cello-like tune and a faint shaker.

const ARP = { arp: '0.1.2.3.2.1.0.1.', len: 3 };
const PAD = { comp: [[0, 16, 0.7]] };
const BASS = { line: [[0, 0, 16, 0.8]] };
const CELLO_D = [
  [[0, 'F#4', 6], [6, 'A4', 2], [8, 'B4', 8]],
  [[0, 'A4', 4], [4, 'F#4', 4], [8, 'E4', 8]],
];
const CELLO_E = [
  [[0, 'G#4', 6], [6, 'B4', 2], [8, 'C#5', 8]],
  [[0, 'B4', 4], [4, 'G#4', 4], [8, 'F#4', 8]],
];
const CELLO_F = [
  [[0, 'A4', 6], [6, 'C5', 2], [8, 'D5', 8]],
  [[0, 'C5', 4], [4, 'A4', 4], [8, 'G4', 8]],
];
const SHAKE = { hat: 'x.x.x.x.x.x.x.x.' };
const BEAT = { kick: 'X.......X.......', hat: 'x.x.x.x.x.x.x.x.', snare: '............x...' };

export default {
  id: 'two-chords-one-window',
  title: 'Two Chords, One Window',
  mood: ['lofi', 'modulating'],
  use: 'a day passing, time-lapse, long window scene, loading screen',
  key: 'D major, rising',
  bpm: 72,
  swing: 0.1,
  humanize: 0.012,
  master: { crackle: 0.3, tone: 5600, drive: 1.1, duck: 0.05, reverb: 0.5, reverbTime: 2.4, echoSteps: 3, drumTone: 8500 },
  kit: {
    kick: { from: 95, to: 52, sweep: 0.07, decay: 0.24, level: 5.324 },
    snare: { freq: 2400, q: 0.6, level: 1.597, decay: 0.1, body: 200, bodyLevel: 0.06, late: 0 },
    hat: { freq: 5500, level: 0.638, decay: 0.04 },
  },
  instruments: {
    arp: { type: 'epiano', ratio: 1, index: 0.8, indexDecay: 0.22, decay: 0.9, sustain: 0.1, release: 0.4, level: 0.161, reverb: 0.4, echo: 0.1, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -9 }, { wave: 'triangle', detune: 9 }, { wave: 'sine', octave: -1, gain: 0.5 }], cutoff: 800, env: [1.4, 1, 0.85, 1.8], level: 0.08, reverb: 0.75 },
    cello: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'triangle', gain: 0.5 }], cutoff: 900, env: [0.12, 0.3, 0.8, 0.4], level: 0.2, vibrato: { rate: 5.2, depth: 0.007, delay: 0.2 }, reverb: 0.5, echo: 0.1, gate: 0.97 },
    bass: { type: 'synth', wave: 'sine', env: [0.2, 1, 0.9, 0.8], level: 0.187 },
  },
  chords: {
    Dmaj9: ['D2', 'A3', 'C#4', 'E4', 'F#4'],
    Bm9: ['B1', 'A3', 'C#4', 'D4', 'F#4'],
    Emaj9: ['E2', 'B3', 'D#4', 'F#4', 'G#4'],
    'C#m9': ['C#2', 'B3', 'D#4', 'E4', 'G#4'],
    Fmaj9: ['F2', 'C4', 'E4', 'G4', 'A4'],
    Dm9: ['D2', 'C4', 'E4', 'F4', 'A4'],
  },
  sections: [
    { name: 'dawn', bars: 8, prog: ['Dmaj9', 'Bm9'], parts: { arp: ARP, pad: PAD } },
    { name: 'morning', bars: 8, prog: ['Dmaj9', 'Bm9'], parts: { arp: ARP, pad: PAD, bass: BASS, cello: { notes: CELLO_D } }, drums: SHAKE },
    { name: 'noon', bars: 8, prog: ['Emaj9', 'C#m9'], parts: { arp: ARP, pad: PAD, bass: BASS, cello: { notes: CELLO_E } }, drums: BEAT },
    { name: 'dusk', bars: 8, prog: ['Fmaj9', 'Dm9'], parts: { arp: ARP, pad: PAD, bass: BASS, cello: { notes: CELLO_F } }, drums: BEAT },
    { name: 'night', bars: 8, prog: ['Dmaj9', 'Bm9'], parts: { arp: { ...ARP, octave: -1 }, pad: PAD, cello: { notes: CELLO_D, octave: -1 } } },
  ],
};
