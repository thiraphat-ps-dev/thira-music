// The Clockmaker's Cat — a sly little waltz in A minor for pizzicato strings, clarinet and glockenspiel, with a warm trio in F for a bowed section.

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

const CAT = line(12, 0.75,
  'A4/2 B4/2- C5/4 E5/4', 'A5/8! E5/4-', 'G#5/4! F5/4 D5/4-', 'B4/8 E4/4-',
  'G#4/2 A4/2- B4/4 D5/4', 'F5/8! D5/4-', 'E5/4 C5/4 A4/4-', 'E5/8 ./4',
  'A5/4! G5/4 E5/4-', 'C#5/4 E5/4 G5/4', 'F5/8! E5/2- F5/2', 'D5/8 ./4',
  'C5/4 B4/2- C5/2 E5/4!', 'D5/4 G#4/4 B4/4', 'A4/8 ./4', './4 E5/2 ./2 E5/2- ./2');
const SHELF = line(12, 0.7,
  'G5/4! E5/4 C5/4-', 'E5/8 D5/2- E5/2', 'F5/4 D5/4 B4/4-', 'D5/8 ./4', 'B4/2 C5/2- D5/4 F5/4', 'A5/4! G5/4 F5/4-', 'E5/4 G5/4 C6/4!', 'G5/8 ./4',
  'A5/4! F5/4 C5/4-', 'F5/2 G5/2- A5/4 C6/4!', 'G5/4 E5/4 C5/4-', 'C#5/4 E5/4 A5/4!', 'F5/4 D5/4 A4/4-', 'B4/4 D5/4 F5/4', 'E5/4 D5/4 C5/4-', 'B4/4 G#4/4 E4/4-');
const TRIO = line(12, 0.7,
  'A4/8 C5/4', 'F5/8! E5/4-', 'D5/8 C5/4-', 'Bb4/12', 'Bb4/8 D5/4', 'G5/8! E5/4-', 'F5/12', 'C5/8 ./4',
  'D5/8 F5/4', 'A5/8! F5/4-', 'G5/8 D5/4-', 'Bb4/12', 'Db5/8 F5/4', 'Bb5/8! Ab5/4-', 'A5/8 F5/4-', 'E5/8 ./4');
// tick-tock behind the tune: the clocks on the wall never agree with the waltz, they count in twos
const TICK = [[[0, 'A6', 1, 0.5], [8, 'E6', 1, 0.35]], [[4, 'A6', 1, 0.5]]];
const OOM = { comp: [[4, 2, 0.5], [8, 2, 0.42]] };
const LOW = { line: [[0, 0, 4, 0.85]] };
const A = ['Am', 'Am', 'E7', 'E7', 'E7', 'E7', 'Am', 'Am', 'A7', 'A7', 'Dm', 'Dm', 'Am', 'E7', 'Am', 'E7'];
const B = ['C', 'C', 'G7', 'G7', 'G7', 'G7', 'C', 'C', 'F', 'F', 'C', 'A7', 'Dm', 'G7', 'C', 'E7'];
const T = ['F', 'F', 'C7', 'C7', 'Gm', 'C7', 'F', 'F', 'Dm', 'Dm', 'Gm', 'Gm', 'Bbm', 'Bbm', 'F', 'E7'];
const PAWS = { rim: ['....o...o...', '....o...o.o.'], kick: 'o...........' };

export default {
  id: 'clockmakers-cat',
  title: "The Clockmaker's Cat",
  mood: ['waltz', 'playful'],
  use: 'curiosity shop, tinkering screen, stealing a biscuit, puzzle hint',
  key: 'A minor',
  bpm: 152,
  stepsPerBar: 12,
  humanize: 0.005,
  feel: { loose: 0.004 },
  master: { tone: 9500, drive: 1, duck: 1, reverb: 1, reverbTime: 1.5, reverbDamp: 0.5, drumTone: 6500, level: 1.3 },
  kit: { dusty: true, kick: { level: 0.18 }, rim: { level: 0.16, room: 0.4 } },
  instruments: {
    pizz: { type: 'pluck', level: 0.42, damp: 0.4, bright: 0.45, pick: 0.3, ring: 0.9, cutoff: 4500, release: 0.05, loose: 0.006, pan: -0.25, spread: 0.3, reverb: 0.45, body: [[280, 5, 1], [480, 6, 0.8], [1150, 6, 0.3]] },
    low: { type: 'pluck', level: 0.48, damp: 0.42, bright: 0.3, pick: 0.3, ring: 1.5, cutoff: 1800, release: 0.07, loose: 0.004, pan: 0.15, reverb: 0.4, body: [[100, 4, 1], [230, 5, 0.7]] },
    clarinet: { type: 'wind', odd: 0.92, roll: 0.26, air: 0.06, vib: 5, attack: 0.03, level: 0.38, cutoff: 5200, release: 0.05, loose: 0.007, pan: 0.18, reverb: 0.4, gate: 0.86 },
    glock: { type: 'mallet', modes: [[1, 1, 2.4], [2.76, 0.35, 1], [5.4, 0.12, 0.3]], stick: 0.1, level: 0.26, cutoff: 11000, release: 0.4, loose: 0.005, pan: -0.1, reverb: 0.5 },
    strings: { type: 'bow', players: 4, dark: 0.07, vib: 13, attack: 0.12, air: 0.03, level: 0.27, cutoff: 5000, release: 0.14, loose: 0.01, reverb: 0.55 },
    tick: { type: 'mallet', modes: [[1, 1, 0.08], [2.4, 0.5, 0.04]], stick: 0.6, level: 0.25, cutoff: 9000, release: 0.02, pan: 0.5, reverb: 0.3 },
  },
  chords: {
    Am: ['A2', 'C4', 'E4', 'A4'], E7: ['E2', 'B3', 'D4', 'G#4'], A7: ['A2', 'C#4', 'E4', 'G4'], Dm: ['D2', 'A3', 'D4', 'F4'],
    C: ['C3', 'G3', 'C4', 'E4'], G7: ['G2', 'B3', 'D4', 'F4'], F: ['F2', 'A3', 'C4', 'F4'], C7: ['C2', 'Bb3', 'C4', 'E4'], Gm: ['G2', 'Bb3', 'D4', 'G4'], Bbm: ['Bb2', 'Bb3', 'Db4', 'F4'],
  },
  sections: [
    { name: 'wound up', bars: 4, prog: ['Am', 'E7'], parts: { tick: { notes: TICK }, low: LOW, pizz: OOM } },
    { name: 'the cat', bars: 16, prog: A, parts: { low: LOW, pizz: OOM, clarinet: { notes: CAT } }, drums: PAWS },
    { name: 'top shelf', bars: 16, prog: B, parts: { low: LOW, pizz: OOM, glock: { notes: SHELF, octave: 1 }, tick: { notes: TICK } } },
    { name: 'the cat, caught', bars: 16, prog: A, parts: { low: LOW, pizz: OOM, clarinet: { notes: CAT }, glock: { notes: CAT, octave: 1 } }, drums: PAWS },
    { name: 'on the warm bench', bars: 16, prog: T, parts: { low: { line: [[0, 0, 11, 0.7]] }, pizz: { comp: [[4, 2, 0.35], [8, 2, 0.3]] }, strings: { notes: TRIO } } },
    { name: 'off again', bars: 16, prog: A, parts: { low: LOW, pizz: OOM, clarinet: { notes: CAT }, strings: { notes: line(12, 0.5, 'C5/12', 'E5/12', 'D5/12', 'E5/12', 'D5/12', 'B4/12', 'C5/12', 'C5/12', 'E5/12', 'E5/12', 'D5/12', 'F5/12', 'E5/12', 'D5/12', 'C5/12', 'B4/12'), octave: -1 }, tick: { notes: TICK } }, drums: PAWS },
    { name: 'run down', bars: 4, prog: ['Am', 'E7', 'Am', 'Am'], parts: { low: LOW, tick: { notes: TICK }, glock: { notes: line(12, 0.5, 'A5/4 E5/4 C5/4', 'B4/4 G#4/4 E4/4', 'A4/12', './12'), octave: 1 } } },
  ],
};
