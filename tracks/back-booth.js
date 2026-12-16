// Back Booth — swung jazz-hop with a walking bass, brushed drums and a solo chorus, in F minor.

const COMP = { comp: [[2, 3, 0.7], [8, 3, 0.75], [14, 2, 0.5]], strum: 0.01 };
const BASS_A = [
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.8], [8, 'Ab2', 3, 0.8], [12, 'Bb2', 3, 0.7]],
  [[0, 'Db2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'Gb2', 3, 0.7]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 3, 0.8], [8, 'Db2', 3, 0.8], [12, 'Eb2', 3, 0.7]],
  [[0, 'C2', 3, 1], [4, 'G2', 3, 0.8], [8, 'E2', 3, 0.8], [12, 'F2', 3, 0.7]],
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.8], [8, 'Ab2', 3, 0.8], [12, 'Bb2', 3, 0.7]],
  [[0, 'Db2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'Gb2', 3, 0.7]],
  [[0, 'Bb1', 3, 1], [4, 'F2', 3, 0.8], [8, 'Db2', 3, 0.8], [12, 'Eb2', 3, 0.7]],
  [[0, 'C2', 3, 1], [4, 'G2', 3, 0.8], [8, 'E2', 3, 0.8], [12, 'F2', 3, 0.7]],
];
const BASS_B = [
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.8], [8, 'Ab2', 3, 0.8], [12, 'Bb2', 3, 0.7]],
  [[0, 'Ab1', 3, 1], [4, 'Eb2', 3, 0.8], [8, 'C2', 3, 0.8], [12, 'Db2', 3, 0.7]],
  [[0, 'Db2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'Gb2', 3, 0.7]],
  [[0, 'Eb2', 3, 1], [4, 'Bb2', 3, 0.8], [8, 'G2', 3, 0.8], [12, 'Ab2', 3, 0.7]],
  [[0, 'F2', 3, 1], [4, 'C3', 3, 0.8], [8, 'Ab2', 3, 0.8], [12, 'Bb2', 3, 0.7]],
  [[0, 'Ab1', 3, 1], [4, 'Eb2', 3, 0.8], [8, 'C2', 3, 0.8], [12, 'Db2', 3, 0.7]],
  [[0, 'Db2', 3, 1], [4, 'Ab2', 3, 0.8], [8, 'F2', 3, 0.8], [12, 'Gb2', 3, 0.7]],
  [[0, 'Eb2', 3, 1], [4, 'Bb2', 3, 0.8], [8, 'G2', 3, 0.8], [12, 'Ab2', 3, 0.7]],
];
const LEAD_A = [
  [[4, 'Eb5', 4], [10, 'Db5', 6]],
  [[4, 'C5', 4]],
  [[2, 'F5', 2], [4, 'Ab5', 3], [7, 'Bb5', 3], [10, 'Ab5', 2], [12, 'F5', 4]],
  [[0, 'Bb5', 2], [2, 'C6', 2], [4, 'Bb5', 4], [8, 'F5', 8]],
  [[2, 'Eb5', 2], [4, 'Db5', 3], [7, 'Eb5', 3], [10, 'F5', 2], [12, 'Ab5', 4]],
  [[2, 'F5', 2], [4, 'F5', 3], [7, 'G5', 3], [10, 'Ab5', 2]],
  [[0, 'Bb5', 6], [6, 'Ab5', 2], [8, 'F5', 4], [12, 'Ab5', 4]],
  [[0, 'G5', 2], [2, 'Ab5', 2], [4, 'G5', 4], [8, 'F5', 8]],
];
const LEAD_B = [
  [[0, 'C5', 8], [10, 'Db5', 4]],
  [[0, 'C5', 8], [10, 'Eb5', 4]],
  [[2, 'Db5', 4], [8, 'F5', 6]],
  [[0, 'Db5', 4], [4, 'Eb5', 4], [8, 'C5', 8]],
  [[2, 'Eb5', 4]],
  [[2, 'Eb5', 4], [8, 'Ab4', 6]],
  [[0, 'C5', 4], [4, 'Db5', 2], [6, 'C5', 2], [8, 'Db5', 8]],
  [[0, 'Eb5', 4], [4, 'Db5', 4], [8, 'C5', 8]],
];
const GROOVE = { kick: 'X.....x...x.....', snare: '....x..x....x...', hat: 'x.x.x.xxx.x.x.xx' };
const FILL = { snare: '....x.....x.xxxx' };
const SOFT = { hat: 'x.x.x.xxx.x.x.xx' };
const BRK = { hat: 'x.x.x.xxx.x.x.xx' };
const FULL = { kick: 'X.....x...x.....', snare: '....x..x....x...', hat: 'x.x.x.xxx.x.x.xx' };

export default {
  id: 'back-booth',
  title: 'Back Booth',
  mood: ['lofi', 'jazz-hop'],
  use: 'corner table, noir cafe, late-night menu',
  key: 'F minor',
  bpm: 91,
  swing: 0.21,
  humanize: 0.012,
  master: { wobble: false, crackle: 0.29, tone: 6602, drive: 1.2, duck: 0.25, reverb: 0.49, reverbTime: 1.97, drumTone: 7451, echoSteps: 3 },
  kit: {
    kick: { from: 100, to: 48, sweep: 0.07, decay: 0.3, level: 0.643 },
    snare: { freq: 3000, q: 0.6, level: 0.281, decay: 0.2, body: 200, bodyLevel: 0.14, late: 0.008 },
    hat: { freq: 6500, level: 0.072, decay: 0.05 },
    clap: { freq: 1500, level: 0.201, decay: 0.14 },
  },
  instruments: {
    keys: { type: 'epiano', ratio: 1, index: 0.95, indexDecay: 0.22, decay: 0.9, sustain: 0.1, release: 0.4, level: 0.2, reverb: 0.4, echo: 0.08, duck: true },
    bass: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sine', gain: 0.6 }], cutoff: 650, filterEnv: 400, filterDecay: 0.1, env: [0.006, 0.25, 0.35, 0.1], level: 0.264 },
    lead: { type: 'epiano', ratio: 1, index: 0.76, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.5, level: 0.289, tremolo: 0.16, tremoloRate: 4.58, reverb: 0.35, echo: 0.12, duck: true },
  },
  chords: {
    'Fm9': ['F2', 'Ab3', 'C4', 'Eb4', 'G4'],
    'Dbmaj9': ['Db2', 'F3', 'Ab3', 'C4', 'Eb4'],
    'Bbm9': ['Bb1', 'Db4', 'F4', 'Ab4', 'C5'],
    'C7b9': ['C2', 'E3', 'G3', 'Bb3', 'Db4'],
    'Fm11': ['F2', 'Ab3', 'C4', 'Eb4', 'Bb4'],
    'Abmaj7': ['Ab1', 'C4', 'Eb4', 'G4'],
    'Eb9': ['Eb2', 'G3', 'Bb3', 'Db4', 'F4'],
  },
  sections: [
    { name: 'intro', bars: 4, prog: ['Fm9', 'Dbmaj9', 'Bbm9', 'C7b9'], parts: { keys: COMP } },
    { name: 'head', bars: 8, prog: ['Fm9', 'Dbmaj9', 'Bbm9', 'C7b9', 'Fm9', 'Dbmaj9', 'Bbm9', 'C7b9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'solo', bars: 8, prog: ['Fm11', 'Abmaj7', 'Dbmaj9', 'Eb9', 'Fm11', 'Abmaj7', 'Dbmaj9', 'Eb9'], parts: { keys: COMP, bass: { notes: BASS_B }, lead: { notes: LEAD_B } }, drums: GROOVE, fill: FILL },
    { name: 'head, again', bars: 8, prog: ['Fm9', 'Dbmaj9', 'Bbm9', 'C7b9', 'Fm9', 'Dbmaj9', 'Bbm9', 'C7b9'], parts: { keys: COMP, bass: { notes: BASS_A }, lead: { notes: LEAD_A } }, drums: GROOVE, fill: FILL },
    { name: 'last call', bars: 4, prog: ['Fm9', 'Dbmaj9', 'Bbm9', 'C7b9'], parts: { keys: COMP, bass: { notes: BASS_A } } },
  ],
};
