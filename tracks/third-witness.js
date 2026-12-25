// The Third Witness — a mystery cue in E minor, 7/8 counted 2+2+3: plucked bass, marimba, felt piano, clarinet and low strings that lean in slowly.

// a bar is 'note/length ...': '.' rests, '!' is louder, '-' softer, '/4+8' rings on 8 steps into the next bar
const line = (steps, vel, ...bars) => bars.map(b => {
  let at = 0;
  const out = [];
  for (const x of b.split(' ')) {
    const [, note, len, over, mark] = /^([^/]+)\/(\d+)(?:\+(\d+))?([!-]?)$/.exec(x);
    if (note !== '.') out.push([at, note, +len + +(over || 0), vel + (mark === '!' ? 0.15 : mark === '-' ? -0.18 : 0)]);
    at += +len;
  }
  if (at !== steps) throw new Error('Bar is ' + at + ' steps, not ' + steps + ': ' + b);
  return out;
});

const CLUE = line(14, 0.7,
  './4 B4/2 G5/2 F#5/6!', 'E5/14', './4 B4/2 G5/2 E5/6', './14', './4 C5/2 A5/2! F#5/6', 'E5/4 C5/10-', 'D#5/4 F#5/4 A5/6!', 'C6/4! B5/10-');
const VOICE = line(14, 0.72,
  'E5/6 C5/2- A4/6', 'B4/8 G4/6-', 'C5/6 E5/2 A5/6!', 'F#5/4 D#5/4 B4/6-', 'E5/6 F#5/2- A5/6!', 'G5/8 E5/6-', 'G5/4! E5/4 C5/6-', 'B4/14');
const STRINGS_A = [['E3', 'B3'], ['E3', 'G3'], ['E3', 'G3'], ['C3', 'G3'], ['E3', 'A3'], ['C3', 'F#3'], ['D#3', 'A3'], ['F#3', 'B3']].map(v => v.map(n => [0, n, 13.5, 0.7]));
const STRINGS_B = [['E3', 'C4'], ['E3', 'B3'], ['E3', 'C4'], ['D#3', 'A3'], ['E3', 'C4'], ['E3', 'B3'], ['E3', 'G3'], ['D#3', 'A3']].map(v => v.map(n => [0, n, 13.5, 0.75]));
const STEPS = { line: [[0, 0, 3, 0.9], [4, 7, 2, 0.55], [8, 0, 1.6, 0.8], [10, 12, 1.6, 0.6], [12, 7, 2, 0.55]] };
const WATCH = { arp: ['0.1.2.1.0.2.1.', '0.1.2.1.0.12.1'], len: 2, vel: 0.5 };
const A = ['Em', 'Em', 'C', 'C', 'Am', 'Am', 'B7', 'B7'];
const B = ['Am', 'Em', 'Fs', 'B7', 'Am', 'Em', 'C', 'B7'];
const CREEP = { rim: '....x...x.....', hat: 'x.o.x.o.x.o.o.' };
const CHASE = { kick: ['X.......X.....', 'X.....x.X.....'], rim: '....x.......x.', hat: 'x.x.x.x.x.x.x.', tom: ['..............', '..........h.m.'] };

export default {
  id: 'third-witness',
  title: 'The Third Witness',
  mood: ['stealth', 'mystery'],
  use: 'searching a room, interrogation, evidence board, being followed',
  key: 'E minor',
  bpm: 112,
  stepsPerBar: 14,
  humanize: 0.004,
  feel: { rim: 0.004, loose: 0.004 },
  master: { tone: 7500, drive: 1.15, duck: 0.9, reverb: 1.2, reverbTime: 2.2, reverbDamp: 0.8, echoSteps: 6, echoFeedback: 0.3, drumTone: 6000, level: 0.85 },
  kit: { dusty: true, kick: { level: 0.3 }, rim: { level: 0.24, room: 0.5 }, hat: { level: 0.07 }, tom: { from: 140, to: 70, level: 0.25 } },
  instruments: {
    bass: { type: 'pluck', level: 0.4, damp: 0.4, bright: 0.3, pick: 0.3, ring: 2, cutoff: 1400, release: 0.05, loose: 0.003, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.4]], finger: 0.4 },
    marimba: { type: 'mallet', level: 0.38, cutoff: 5000, release: 0.15, loose: 0.004, pan: -0.42, reverb: 0.35 },
    piano: { type: 'felt', level: 0.48, hard: 0.5, hammer: 0.6, cutoff: 5000, release: 0.3, loose: 0.007, pan: 0.25, reverb: 0.55, echo: 0.2 },
    clarinet: { type: 'wind', odd: 0.9, roll: 0.35, air: 0.09, vib: 8, attack: 0.06, level: 0.44, cutoff: 3800, release: 0.08, loose: 0.01, pan: 0.15, reverb: 0.55 },
    strings: { type: 'bow', players: 4, dark: 0.12, vib: 9, attack: 0.45, air: 0.05, level: 0.17, cutoff: 2600, release: 0.25, spread: 0.5, reverb: 0.5 },
  },
  chords: { Em: ['E2', 'B3', 'E4', 'G4'], C: ['C2', 'C4', 'E4', 'G4'], Am: ['A1', 'C4', 'E4', 'F#4'], B7: ['B1', 'A3', 'D#4', 'F#4'], Fs: ['F#1', 'A3', 'C4', 'E4'] },
  sections: [
    { name: 'no lights', bars: 4, prog: ['Em'], parts: { bass: STEPS } },
    { name: 'the desk', bars: 8, prog: A, parts: { bass: STEPS, piano: { notes: CLUE } }, drums: CREEP },
    { name: 'the drawer', bars: 8, prog: A, parts: { bass: STEPS, piano: { notes: CLUE }, marimba: WATCH, strings: { notes: STRINGS_A } }, drums: CREEP },
    { name: 'what they said', bars: 8, prog: B, parts: { bass: STEPS, clarinet: { notes: VOICE }, marimba: WATCH, strings: { notes: STRINGS_B } }, drums: CHASE },
    { name: 'footsteps', bars: 4, prog: ['Em', 'Em', 'B7', 'B7'], parts: { bass: STEPS, strings: { notes: [STRINGS_A[0], STRINGS_A[1], STRINGS_A[6], STRINGS_A[7]] } }, drums: { rim: '....x...x.....' } },
    { name: 'it fits', bars: 16, prog: [...A, ...B], parts: { bass: STEPS, piano: { notes: [...CLUE, ...line(14, 0.4, ...Array(8).fill('./14'))] }, clarinet: { notes: [...line(14, 0.4, ...Array(8).fill('./14')), ...VOICE] }, marimba: WATCH, strings: { notes: [...STRINGS_A, ...STRINGS_B] } }, drums: CHASE },
    { name: 'door left open', bars: 4, prog: ['Em', 'C', 'Em', 'Em'], parts: { marimba: WATCH, piano: { notes: line(14, 0.5, './4 B4/2 G5/2 F#5/6', 'E5/14', './14', './14') }, strings: { notes: [STRINGS_A[0], STRINGS_A[2], STRINGS_A[1], STRINGS_A[0]] } } },
  ],
};
