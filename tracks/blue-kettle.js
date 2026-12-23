// Blue Kettle — a slow soul-jazz lofi tune in Eb major for modelled instruments: electric piano, nylon guitar, upright bass, felt piano.
// The guitar sings the A tune, the piano sings the B tune, and in the last chorus they trade bars.

// [step, 'notes of the voicing', length, velocity] -> one event per note, rolled slightly from the bottom
const chord = (at, names, len, vel) => names.split(' ').map((n, k) => [at + k * 0.09, n, len, vel - k * 0.02]);
const bar = (...hits) => hits.flatMap(h => chord(...h));

// ----- chords: rootless voicings, every voice moves by a step or stays -----
const KEYS_A = [
  bar([0, 'G3 C4 Eb4 Bb4', 6, 0.72], [7, 'C4 Eb4', 2, 0.4], [10, 'G3 C4 Eb4 Bb4', 5, 0.55]),   // Abmaj9
  bar([0, 'F3 B3 Eb4 Ab4', 6, 0.7], [10, 'F3 B3 Eb4 G4', 5, 0.56]),                             // G7 altered
  bar([0, 'Eb3 Bb3 D4 G4', 6, 0.74], [7, 'Bb3 D4', 2, 0.4], [11, 'Eb3 Bb3 D4 G4', 4, 0.5]),     // Cm9
  bar([0, 'Ab3 C4 Db4 F4', 6, 0.68], [7, 'G3 C4 Db4 F4', 7, 0.6]),                              // Bbm9, Eb13 pushed
  bar([0, 'G3 C4 Eb4 Bb4', 6, 0.74], [7, 'C4 Eb4', 2, 0.4], [10, 'G3 C4 Eb4 Bb4', 5, 0.55]),    // Abmaj9
  bar([0, 'F3 B3 Eb4 G4', 7, 0.72], [10, 'F3 B3 Eb4 G4', 5, 0.52]),                             // Db9#11
  bar([0, 'F3 Bb3 D4 F4', 6, 0.68], [7, 'E3 Bb3 Db4 G4', 7, 0.64]),                             // Gm7, C7b9 pushed
  bar([0, 'Eb3 Ab3 C4 G4', 7, 0.7], [8, 'Ab3 C4 Eb4 G4', 4, 0.55], [12, 'Ab3 B3 D4 G4', 4, 0.6]), // Fm9, Bb13sus, Bb7b9
];
const KEYS_B = [
  bar([0, 'Eb3 Ab3 C4 G4', 9, 0.7], [10, 'Ab3 C4 Eb4', 5, 0.48]),                               // Fm9
  bar([0, 'Ab3 C4 D4 G4', 9, 0.68], [10, 'Ab3 D4 G4', 5, 0.48]),                                // Bb13
  bar([0, 'G3 D4 F4 Bb4', 9, 0.72], [10, 'G3 D4 F4', 5, 0.48]),                                 // Ebmaj9
  bar([0, 'G3 D4 F4 Bb4', 7, 0.66], [8, 'G3 Db4 E4 Bb4', 7, 0.62]),                             // Ebmaj9, E dim
  bar([0, 'Ab3 C4 Eb4 G4', 9, 0.74], [10, 'Ab3 C4 Eb4', 5, 0.5]),                               // Fm9
  bar([0, 'B3 Eb4 F4 Bb4', 7, 0.7], [8, 'B3 Eb4 F4 Ab4', 7, 0.62]),                             // Abm6/9 over Ab, then Db
  bar([0, 'F3 Bb3 D4 G4', 7, 0.68], [8, 'E3 Bb3 Eb4 Ab4', 7, 0.66]),                            // Gm7, C7 altered
  bar([0, 'Eb3 Ab3 C4 G4', 7, 0.68], [8, 'Ab3 C4 Eb4 F4', 7, 0.6]),                             // Fm11, Bb7sus
];

// ----- upright bass -----
const BASS_A = [
  [[0, 'Ab1', 6, 0.9], [7, 'Eb2', 1.5, 0.55], [10, 'Ab1', 3.5, 0.75], [14, 'Ab1', 1.6, 0.6]],
  [[0, 'G1', 6, 0.9], [7, 'D2', 1.5, 0.5], [10, 'G1', 3.5, 0.75], [14, 'B1', 1.8, 0.7]],
  [[0, 'C2', 6, 0.9], [7, 'G1', 1.5, 0.55], [10, 'C2', 3.5, 0.75], [14, 'B1', 1.8, 0.65]],
  [[0, 'Bb1', 5, 0.9], [7, 'Eb2', 5, 0.8], [12, 'Bb1', 1.6, 0.6], [14, 'G1', 1.8, 0.7]],
  [[0, 'Ab1', 6, 0.9], [7, 'Eb2', 1.5, 0.55], [10, 'Ab1', 3, 0.75], [13, 'Bb1', 1, 0.5], [14, 'C2', 1.8, 0.7]],
  [[0, 'Db2', 6, 0.9], [7, 'Ab1', 1.5, 0.55], [10, 'Db2', 3.5, 0.75], [14, 'Ab1', 1.8, 0.65]],
  [[0, 'G1', 5, 0.9], [7, 'C2', 5, 0.8], [12, 'G1', 1.6, 0.6], [14, 'E1', 1.8, 0.75]],
  [[0, 'F1', 6, 0.9], [7, 'C2', 1, 0.5], [8, 'Bb1', 3.5, 0.8], [12, 'F1', 1.6, 0.6], [14, 'Bb1', 1, 0.7], [15, 'A1', 1, 0.6]],
];
const BASS_B = [
  [[0, 'F1', 7, 0.9], [8, 'C2', 3.5, 0.65], [12, 'F2', 2, 0.6], [14, 'C2', 1.8, 0.6]],
  [[0, 'Bb1', 7, 0.9], [8, 'F2', 3.5, 0.65], [12, 'D2', 3.5, 0.65]],
  [[0, 'Eb2', 7, 0.9], [8, 'Bb1', 3.5, 0.65], [12, 'G1', 3.5, 0.65]],
  [[0, 'Eb2', 7, 0.85], [8, 'E2', 5, 0.8], [14, 'Db2', 1.8, 0.6]],
  [[0, 'F1', 7, 0.9], [8, 'C2', 3.5, 0.65], [12, 'F1', 2, 0.7], [14, 'G1', 1.8, 0.65]],
  [[0, 'Ab1', 7, 0.9], [8, 'Db2', 5, 0.8], [14, 'Ab1', 1.8, 0.65]],
  [[0, 'G1', 7, 0.9], [8, 'C2', 3.5, 0.8], [12, 'Bb1', 1.8, 0.6], [14, 'G1', 1.8, 0.65]],
  [[0, 'F1', 7, 0.9], [8, 'Bb1', 5, 0.8], [14, 'Bb1', 1, 0.65], [15, 'A1', 1, 0.6]],
];

// ----- the A tune: a rising question, answered lower each time -----
const TUNE = [
  [[4, 'C5', 2, 0.7], [6, 'Eb5', 2, 0.8], [8, 'D5', 3, 0.85], [11, 'Bb4', 5, 0.65]],
  [[4, 'B4', 2, 0.7], [6, 'Eb5', 2, 0.8], [8, 'F5', 3, 0.9], [11, 'Eb5', 5, 0.65]],
  [[0, 'D5', 3, 0.85], [3, 'C5', 1, 0.55], [4, 'G4', 8, 0.75], [14, 'Bb4', 2, 0.55]],
  [[0, 'C5', 3, 0.8], [3, 'Db5', 1, 0.6], [4, 'C5', 2, 0.65], [6, 'Ab4', 5, 0.7], [12, 'G4', 2, 0.6], [14, 'Bb4', 2, 0.65]],
  [[4, 'C5', 2, 0.7], [6, 'Eb5', 2, 0.8], [8, 'G5', 3, 0.95], [11, 'Eb5', 5, 0.7]],
  [[4, 'F5', 2, 0.8], [6, 'Eb5', 2, 0.7], [8, 'B4', 3, 0.8], [11, 'G4', 5, 0.65]],
  [[0, 'Bb4', 3, 0.7], [3, 'D5', 1, 0.6], [4, 'F5', 4, 0.9], [8, 'E5', 2, 0.8], [10, 'Db5', 2, 0.7], [12, 'Bb4', 2, 0.65], [14, 'G4', 2, 0.6]],
  [[0, 'Ab4', 3, 0.75], [3, 'G4', 1, 0.55], [4, 'C5', 6, 0.8], [12, 'B4', 4, 0.6]],
];
// second time: same bones, with slips, pickups and thirds underneath
const TUNE_2 = [
  [[2, 'Bb4', 2, 0.5], [4, 'C5', 2, 0.75], [6, 'Eb5', 2, 0.8], [8, 'D5', 3, 0.85], [8.1, 'Bb4', 3, 0.5], [11, 'Bb4', 5, 0.65]],
  [[4, 'B4', 1, 0.65], [5, 'C5', 1, 0.5], [6, 'Eb5', 2, 0.8], [8, 'F5', 3, 0.9], [8.1, 'B4', 3, 0.5], [11, 'Eb5', 3, 0.7], [14, 'F5', 2, 0.6]],
  [[0, 'G5', 3, 0.9], [3, 'F5', 1, 0.55], [4, 'D5', 2, 0.75], [6, 'C5', 2, 0.65], [8, 'G4', 7, 0.7]],
  [[0, 'C5', 3, 0.8], [3, 'Db5', 1, 0.6], [4, 'F5', 3, 0.8], [7, 'Db5', 1, 0.55], [8, 'C5', 4, 0.7], [12, 'G4', 2, 0.55], [14, 'Bb4', 2, 0.65]],
  [[4, 'C5', 2, 0.75], [6, 'Eb5', 2, 0.8], [8, 'G5', 3, 0.95], [8.1, 'Eb5', 3, 0.55], [11, 'Bb5', 2, 0.75], [13, 'G5', 3, 0.6]],
  [[2, 'G5', 2, 0.6], [4, 'F5', 2, 0.8], [6, 'Eb5', 2, 0.7], [8, 'B4', 3, 0.8], [11, 'G4', 5, 0.65]],
  TUNE[6],
  [[0, 'Ab4', 3, 0.75], [3, 'Bb4', 1, 0.55], [4, 'C5', 3, 0.8], [7, 'Eb5', 1, 0.6], [8, 'Eb5', 4, 0.75], [12, 'D5', 4, 0.6]],
];
// piano answers in the gaps the guitar leaves
const ANSWERS = [
  [[14, 'G5', 1, 0.4], [15, 'Eb5', 1, 0.35]], [], [[10, 'D5', 1, 0.4], [11, 'Eb5', 1, 0.42], [12, 'G5', 4, 0.5]], [],
  [], [[13, 'B4', 1, 0.35], [14, 'Eb5', 2, 0.42]], [], [[12, 'D5', 1, 0.4], [13, 'F5', 1, 0.42], [14, 'G5', 2, 0.5]],
];

// ----- the B tune, on piano: long notes over the turning harmony -----
const PIANO_B = [
  [[0, 'C5', 2, 0.65], [2, 'Eb5', 2, 0.7], [4, 'G5', 7, 0.85], [12, 'F5', 2, 0.6], [14, 'Eb5', 2, 0.6]],
  [[0, 'D5', 6, 0.75], [6, 'C5', 2, 0.55], [8, 'G4', 7, 0.65]],
  [[0, 'Bb4', 2, 0.65], [2, 'D5', 2, 0.7], [4, 'F5', 7, 0.85], [12, 'Eb5', 2, 0.6], [14, 'D5', 2, 0.6]],
  [[0, 'Bb4', 7, 0.7], [8, 'Db5', 3, 0.65], [11, 'E5', 1, 0.65], [12, 'G5', 4, 0.75]],
  [[0, 'Ab5', 3, 0.9], [3, 'G5', 1, 0.6], [4, 'Eb5', 4, 0.75], [8, 'C5', 7, 0.65]],
  [[0, 'B4', 3, 0.7], [3, 'Eb5', 1, 0.6], [4, 'F5', 4, 0.8], [8, 'Eb5', 3, 0.7], [11, 'B4', 5, 0.6]],
  [[0, 'Bb4', 4, 0.7], [4, 'D5', 4, 0.75], [8, 'Eb5', 3, 0.75], [11, 'Db5', 1, 0.55], [12, 'Ab4', 4, 0.6]],
  [[0, 'G4', 7, 0.65], [8, 'Bb4', 2, 0.55], [10, 'C5', 2, 0.6], [12, 'Eb5', 4, 0.65]],
];
const GUITAR_B = [ // open fifths and tenths, low in the mix
  [[8, 'C4', 2, 0.4], [10, 'G4', 5, 0.45]], [[8, 'D4', 2, 0.4], [10, 'Ab4', 5, 0.42]], [[8, 'D4', 2, 0.4], [10, 'F4', 5, 0.45]], [],
  [[10, 'C4', 2, 0.4], [12, 'G4', 4, 0.45]], [], [], [[8, 'F4', 2, 0.4], [10, 'Ab4', 5, 0.42]],
];

// ----- last chorus: guitar and piano trade bars -----
const TRADE_G = [TUNE[0], [], TUNE_2[2], [], TUNE_2[4], [], TUNE[6], TUNE[7]];
const TRADE_P = [
  [], [[2, 'D5', 1, 0.5], [3, 'Eb5', 1, 0.55], [4, 'F5', 3, 0.75], [7, 'Ab5', 1, 0.6], [8, 'G5', 3, 0.75], [11, 'Eb5', 1, 0.5], [12, 'B4', 4, 0.6]],
  [], [[0, 'F5', 3, 0.7], [3, 'Eb5', 1, 0.5], [4, 'Db5', 3, 0.65], [7, 'C5', 5, 0.7], [12, 'Bb4', 2, 0.5], [14, 'G4', 2, 0.5]],
  [], [[2, 'Eb5', 1, 0.5], [3, 'F5', 1, 0.55], [4, 'G5', 4, 0.8], [8, 'F5', 2, 0.65], [10, 'Eb5', 2, 0.6], [12, 'B4', 4, 0.6]],
  [], [[8, 'Eb5', 2, 0.45], [10, 'G5', 2, 0.5], [12, 'F5', 4, 0.55]],
];

// ----- drums: a lazy pocket, with ghost notes and two kick answers -----
const BEAT = {
  kick: ['X......x..X.....', 'X......x..x...o.', 'X......x..X.....', 'X..x......X..x..'],
  snare: ['....X..o....X...', '....X....o..X..o', '....X..o....X...', '....X..o.o..X...'],
  hat: ['x.xox.x.x.xox.x.', 'x.x.x.xox.x.x.O.', 'x.xox.x.x.x.x.xo', 'x.x.x.xox.xox...'],
};
const FILL = { kick: 'X......x..X.....', snare: '....X..o.oo.X.xx', hat: 'x.x.x.x.x...O...' };
const HALF = { kick: ['X.........x.....', 'X......x........'], rim: ['....x.......x...', '....x.......x..o'], hat: ['x...x...x...x...', 'x...x...x...x.o.'] };

const PAD_A = [['Eb4', 'G4'], ['Eb4', 'F4'], ['D4', 'G4'], ['Db4', 'F4'], ['Eb4', 'G4'], ['Eb4', 'F4'], ['G4', 'Bb4'], ['F4', 'Ab4']].map(v => v.map(n => [0, n, 15, 0.7]));
const PAD_B = [['C4', 'Eb4'], ['D4', 'F4'], ['D4', 'G4'], ['G4', 'Bb4'], ['Eb4', 'Ab4'], ['Eb4', 'F4'], ['Bb3', 'Bb4'], ['C4', 'F4']].map(v => v.map(n => [0, n, 15, 0.75]));

export default {
  id: 'blue-kettle',
  title: 'Blue Kettle',
  mood: ['lofi', 'soul-jazz'],
  use: 'rainy kitchen, late study, quiet cafe, long focus',
  key: 'Eb major',
  bpm: 76,
  swing: 0.3,
  humanize: 0.003,
  // the snare sits behind the beat, the hats pull slightly ahead
  feel: { kick: 0, snare: 0.016, rim: 0.014, hat: -0.004, loose: 0.004 },
  master: { wobble: true, crackle: 0.1, rain: 0.05, tone: 6800, drive: 1.15, duck: 0.72, reverb: 1.3, reverbTime: 1.9, reverbDamp: 1, echoSteps: 3, echoFeedback: 0.28, drumTone: 6200, level: 0.95 },
  kit: {
    dusty: true,
    kick: { level: 0.37, tune: 1.06 },
    snare: { level: 0.42, room: 0.25 },
    rim: { level: 0.4, room: 0.4 },
    hat: { level: 0.13 },
  },
  instruments: {
    keys: { type: 'tine', level: 0.48, bark: 1.25, bell: 0.035, cutoff: 3600, release: 0.16, loose: 0.006, late: 0.006, autopan: 0.5, autopanRate: 1.27, reverb: 0.22, duck: true },
    guitar: { type: 'pluck', level: 0.6, damp: 0.13, bright: 0.4, pick: 0.27, ring: 6, cutoff: 5200, release: 0.14, loose: 0.009, late: 0.012, pan: -0.3, reverb: 0.4, echo: 0.12 },
    piano: { type: 'felt', level: 0.43, hard: 0.42, hammer: 0.7, cutoff: 4800, release: 0.2, loose: 0.007, late: 0.008, pan: 0.26, spread: 0.3, reverb: 0.45, echo: 0.08, duck: true },
    bass: { type: 'pluck', level: 0.36, damp: 0.45, bright: 0.2, pick: 0.35, ring: 2.4, cutoff: 950, release: 0.06, loose: 0.004, late: 0.006, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.3]], finger: 0.35 },
    pad: { type: 'synth', oscs: [{ wave: 'triangle', detune: -7 }, { wave: 'triangle', detune: 7 }, { wave: 'sawtooth', gain: 0.18 }], cutoff: 900, env: [0.9, 0.8, 0.85, 1.4], level: 0.03, reverb: 0.8, duck: true },
  },
  chords: {},
  sections: [
    { name: 'water on', bars: 4, tone: 1500, toneTime: 0.02, parts: { keys: { notes: KEYS_A.slice(4) } } },
    { name: 'first cup', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, guitar: { notes: TUNE } }, drums: BEAT, fill: FILL },
    { name: 'steam', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, guitar: { notes: TUNE_2 }, piano: { notes: ANSWERS }, pad: { notes: PAD_A } }, drums: BEAT, fill: FILL },
    { name: 'window', bars: 8, parts: { keys: { notes: KEYS_B }, bass: { notes: BASS_B }, piano: { notes: PIANO_B }, guitar: { notes: GUITAR_B }, pad: { notes: PAD_B } }, drums: HALF, fill: { snare: '............o.xx' } },
    { name: 'just rain', bars: 4, tone: 2600, toneTime: 0.8, parts: { keys: { notes: KEYS_A.slice(0, 4) }, guitar: { notes: TUNE.slice(0, 4) } } },
    { name: 'trading bars', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, guitar: { notes: TRADE_G }, piano: { notes: TRADE_P }, pad: { notes: PAD_A } }, drums: BEAT, fill: FILL },
    { name: 'window, again', bars: 8, parts: { keys: { notes: KEYS_B }, bass: { notes: BASS_B }, piano: { notes: PIANO_B }, guitar: { notes: GUITAR_B }, pad: { notes: PAD_B } }, drums: { ...BEAT, hat: HALF.hat }, fill: FILL },
    { name: 'last sip', bars: 4, tone: 1500, toneTime: 3, parts: { keys: { notes: KEYS_A.slice(0, 4) }, bass: { notes: BASS_A.slice(0, 4) }, guitar: { notes: [TUNE[0], TUNE[1], TUNE[2], []] } } },
  ],
};
