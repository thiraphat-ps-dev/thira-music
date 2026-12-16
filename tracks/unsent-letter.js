// Unsent Letter — a slow piano ballad with sparse chords, a pad that swells and a tender tune, in F minor.

const COMP = { comp: [[0, 6, 0.65], [6, 4, 0.5], [10, 6, 0.55]], strum: 0.03 };
const BASS_A = [
  [[0, 'F2', 12, 0.9]],
  [[0, 'C2', 12, 0.9]],
  [[0, 'Db2', 12, 0.9]],
  [[0, 'Ab1', 12, 0.9]],
  [[0, 'F2', 12, 0.9]],
  [[0, 'C2', 12, 0.9]],
  [[0, 'Db2', 12, 0.9]],
  [[0, 'Ab1', 12, 0.9]],
];
const BASS_B = [
  [[0, 'F2', 12, 0.9]],
  [[0, 'Db2', 12, 0.9]],
  [[0, 'Ab1', 12, 0.9]],
  [[0, 'Eb2', 12, 0.9]],
  [[0, 'F2', 12, 0.9]],
  [[0, 'Db2', 12, 0.9]],
  [[0, 'Ab1', 12, 0.9]],
  [[0, 'Eb2', 12, 0.9]],
];
const PAD = { comp: [[0, 16, 0.7]] };
const LEAD_A = [
  [[0, 'Ab5', 4], [4, 'C6', 4], [8, 'Db6', 2], [10, 'Eb6', 2], [12, 'F6', 4]],
  [[0, 'C6', 4], [4, 'Eb6', 4], [10, 'F6', 2], [12, 'G6', 4]],
  [[0, 'F6', 16]],
  [[0, 'Ab6', 6], [6, 'G6', 2], [8, 'F6', 8]],
  [[0, 'Ab6', 6], [6, 'G6', 10]],
  [[0, 'C7', 6], [6, 'Bb6', 10]],
  [[0, 'Ab6', 6], [8, 'F6', 8]],
  [[0, 'Eb6', 4], [4, 'C6', 4], [8, 'F6', 8]],
];
const LEAD_B = [
  [[0, 'Eb6', 6], [8, 'C6', 8]],
  [[0, 'Ab6', 6], [8, 'F6', 8]],
  [[0, 'Eb6', 8], [8, 'Ab6', 8]],
  [[0, 'G6', 2], [2, 'Eb6', 2], [4, 'G6', 4], [8, 'C7', 8]],
  [[0, 'Ab6', 16]],
  [[0, 'C7', 16]],
  [[0, 'Ab6', 4], [8, 'Ab6', 8]],
  [[0, 'G6', 4], [4, 'Eb6', 4], [8, 'C6', 8]],
];
const GROOVE = { kick: 'X...............' };
const SOFT = { hat: 'x.......x.......' };
const BRK = { kick: 'X...............' };
const FULL = { kick: 'X...............' };

export default {
  id: 'unsent-letter',
  title: 'Unsent Letter',
  mood: ['lofi', 'piano'],
  use: 'sad memory, mailbox scene, slow reflection',
  key: 'F minor',
  bpm: 68,
  swing: 0.08,
  humanize: 0.012,
  master: { wobble: false, crackle: 0.46, tone: 4801, drive: 1.0, duck: 0.06, reverb: 0.52, reverbTime: 2.67, drumTone: 6976, echoSteps: 3 },
  kit: {
    kick: { from: 90, to: 50, sweep: 0.07, decay: 0.25, level: 1.338 },
    snare: { freq: 2600, q: 0.6, level: 0.573, decay: 0.1, body: 200, bodyLevel: 0.06, late: 0.008 },
    hat: { freq: 7000, level: 0.191, decay: 0.04 },
    clap: { freq: 1500, level: 0.956, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.82, indexDecay: 0.22, decay: 0.9, sustain: 0.1, release: 0.4, level: 0.258, reverb: 0.4, echo: 0.08, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.45 }], cutoff: 520, env: [0.012, 0.5, 0.6, 0.15], level: 0.2 },
    lead: { type: 'epiano', ratio: 5, index: 0.5, indexDecay: 0.3, decay: 1.2, sustain: 0.05, release: 0.8, level: 0.348, reverb: 0.6, echo: 0.3, duck: true },
    pad: { type: 'synth', oscs: [{ wave: 'sawtooth', detune: -12 }, { wave: 'sawtooth' }, { wave: 'sawtooth', detune: 12 }], cutoff: 1100, env: [1.3, 0.8, 0.85, 1.6], level: 0.09, vibrato: { rate: 5, depth: 0.003, delay: 0.8 }, reverb: 0.7 },
  },
  chords: {
    'Fm': ['F2', 'Ab3', 'C4', 'F4', 'Ab4'],
    'Cm': ['C2', 'Eb4', 'G4', 'C5', 'Eb5'],
    'Dbmaj7': ['Db2', 'F3', 'Ab3', 'C4'],
    'Ab': ['Ab1', 'C4', 'Eb4', 'Ab4', 'C5'],
    'Fm9': ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    'Eb': ['Eb2', 'G3', 'Bb3', 'Eb4', 'G4'],
  },
  sections: [
    { name: 'first lines', bars: 4, prog: ['Fm', 'Cm', 'Dbmaj7', 'Ab'], parts: { keys: COMP } },
    { name: 'verse', bars: 8, prog: ['Fm', 'Cm', 'Dbmaj7', 'Ab', 'Fm', 'Cm', 'Dbmaj7', 'Ab'], parts: { keys: COMP, bass: { notes: BASS_A } }, drums: SOFT },
    { name: 'melody', bars: 8, prog: ['Fm', 'Cm', 'Dbmaj7', 'Ab', 'Fm', 'Cm', 'Dbmaj7', 'Ab'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A }, pad: PAD }, drums: GROOVE },
    { name: 'bridge', bars: 8, prog: ['Fm9', 'Dbmaj7', 'Ab', 'Eb', 'Fm9', 'Dbmaj7', 'Ab', 'Eb'], parts: { keys: COMP, pad: PAD, lead: { notes: LEAD_B } } },
    { name: 'last verse', bars: 8, prog: ['Fm', 'Cm', 'Dbmaj7', 'Ab', 'Fm', 'Cm', 'Dbmaj7', 'Ab'], parts: { keys: COMP, bass: { notes: BASS_A }, pad: PAD, lead: { notes: LEAD_A } }, drums: GROOVE },
    { name: 'after', bars: 4, prog: ['Fm', 'Cm', 'Dbmaj7', 'Ab'], parts: { keys: COMP } },
  ],
};
