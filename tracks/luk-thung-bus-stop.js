// Bus Stop Ballad — an original tune in the style of luk thung (Thai country): accordion-like reed chords,
// a crying lead with wide vibrato, trumpet answers, rumba-ish bongos and an off-beat bass, in D minor.

const REED = { comp: [[0, 2, 0.8], [3, 1, 0.6], [6, 2, 0.8], [10, 2, 0.7], [12, 2, 0.8], [14, 2, 0.6]] };
const BASS = { line: [[0, 0, 3, 1], [3, 7, 1, 0.7], [6, 0, 2, 0.8], [8, 7, 3, 0.9], [11, 0, 1, 0.6], [14, 7, 2, 0.7]] };
const BONGO = { tom: ['h..m..h.h.m.h.m.', 'h..m..h.h.m.hhml'], kick: 'X..x....X..x....', hat: '..x...x...x...x.' };

const VOICE = [
  [[0, 'A4', 2], [2, 'D5', 2], [4, 'F5', 4], [8, 'E5', 2], [10, 'D5', 2], [12, 'A4', 4]],
  [[0, 'C5', 2], [2, 'D5', 1], [3, 'C5', 1], [4, 'A4', 4], [8, 'G4', 8]],
  [[0, 'A4', 2], [2, 'C5', 2], [4, 'D5', 4], [8, 'F5', 2], [10, 'G5', 2], [12, 'A5', 4]],
  [[0, 'G5', 2], [2, 'F5', 1], [3, 'E5', 1], [4, 'D5', 12]],
];
const TRUMPET = [[], [[8, 'A5', 2], [10, 'G5', 2], [12, 'E5', 4]], [], [[8, 'D6', 2], [10, 'C6', 2], [12, 'A5', 4]]];
const PROG = ['Dm', 'C', 'Bb', 'Dm', 'Dm', 'C', 'A', 'Dm'];

export default {
  id: 'luk-thung-bus-stop',
  title: 'Bus Stop Ballad',
  mood: ['luk thung', 'thai', 'bittersweet'],
  use: 'Thai town, bus station, homecoming scene',
  key: 'D minor',
  bpm: 108,
  humanize: 0.006,
  master: { tone: 8000, drive: 1.2, duck: 0, reverb: 0.55, reverbTime: 2, echoSteps: 3, echoFeedback: 0.3, drumTone: 8000 },
  kit: {
    kick: { from: 90, to: 48, sweep: 0.08, decay: 0.3, level: 0.6 },
    hat: { freq: 6000, level: 0.1, decay: 0.04 },
    tom: { from: 260, to: 200, decay: 0.15, level: 0.4, skin: 0.1 },
  },
  instruments: {
    reed: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -7 }, { wave: 'sawtooth', detune: 7 }, { wave: 'square', gain: 0.4 }], cutoff: 1500, env: [0.02, 0.2, 0.6, 0.06], level: 0.12, tremolo: 0.25, tremoloRate: 6, pan: -0.25 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 500, env: [0.008, 0.3, 0.6, 0.1], level: 0.19 },
    voice: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }], cutoff: 2400, env: [0.04, 0.3, 0.85, 0.2], level: 0.2, vibrato: { rate: 5.5, depth: 0.014, delay: 0.25 }, reverb: 0.5, echo: 0.25, gate: 0.95 },
    trumpet: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'square', gain: 0.3 }], cutoff: 1900, filterEnv: 1200, filterDecay: 0.15, env: [0.03, 0.3, 0.85, 0.15], level: 0.24, vibrato: { rate: 5.5, depth: 0.006, delay: 0.2 }, reverb: 0.5, gate: 0.9, pan: 0.25 },
  },
  chords: {
    Dm: ['D2', 'D3', 'F3', 'A3'],
    C: ['C2', 'C3', 'E3', 'G3'],
    Bb: ['Bb1', 'D3', 'F3', 'Bb3'],
    A: ['A1', 'C#3', 'E3', 'A3'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: ['Dm', 'C', 'A', 'Dm'], parts: { reed: REED, bass: BASS, trumpet: { notes: [[[0, 'D5', 2], [2, 'F5', 2], [4, 'A5', 4], [8, 'G5', 2], [10, 'F5', 2], [12, 'E5', 4]], [[0, 'D5', 16]]] } }, drums: BONGO },
    { name: 'verse', bars: 8, prog: PROG, parts: { reed: REED, bass: BASS, voice: { notes: VOICE }, trumpet: { notes: TRUMPET } }, drums: BONGO },
    { name: 'verse, again', bars: 8, prog: PROG, parts: { reed: REED, bass: BASS, voice: { notes: VOICE, octave: 1 }, trumpet: { notes: TRUMPET } }, drums: BONGO },
  ],
};
