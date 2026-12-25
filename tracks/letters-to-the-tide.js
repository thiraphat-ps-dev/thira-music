// Letters to the Tide — a neoclassical piece in D minor, 3/4, for felt piano and cello. The piano has the tune, the cello answers in F, then they change places.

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

const TUNE = line(12, 0.72,
  'A4/6 D5/4 E5/2-', 'F5/8! E5/2- D5/2-', 'C5/6 A4/6-', 'G4/4 C5/4 E5/4',
  'D5/6! Bb4/4 C5/2-', 'A4/8 F4/4-', 'D5/4 C5/4 Bb4/4', 'C#5/4 E5/4 A4/4-');
const TUNE_2 = line(12, 0.76,
  'A4/4 D5/2 F5/2 E5/2 D5/2-', 'F5/6! A5/4! F5/2-', 'E5/4 C5/4 A4/4-', 'G4/2 C5/2 D5/2 E5/2 G5/4!',
  'D5/6 Bb5/4! A5/2-', 'F5/8 D5/4-', 'D5/4 F5/2 E5/2 D5/4', 'E5/4 C#5/4 A4/4-');
const CELLO_B = line(12, 0.75,
  'C4/4 F4/4 A4/4!', 'G4/8 E4/4', 'F4/4! E4/4 D4/4', 'E4/8 C4/4-',
  'D4/4 F4/4 Bb4/4!', 'A4/6 G4/2- F4/4', 'G4/4 Bb4/2! A4/2 G4/4', 'E4/6 F4/2- E4/2 C#4/2-');
const DROPS = line(12, 0.45,
  './12', './6 C5/2 E5/2 G5/2', './12', './6 E5/2 C5/2 A4/2',
  './12', './6 C5/2 F5/2 A5/2', './8 D5/4', './6 A4/2 C#5/2 E5/2');
const CELLO_TUNE = line(12, 0.8,
  'A3/6 D4/4 E4/2-', 'F4/8! E4/2- D4/2-', 'C4/6 A3/6', 'G3/4 C4/4 E4/4',
  'D4/6! Bb3/4 C4/2-', 'A3/8 F3/4', 'D4/4 C4/4 Bb3/4', 'C#4/4 E4/4 A3/4');
const OVER = line(12, 0.5,
  'F5/12', 'A5/8 F5/4', 'E5/8 F5/4', 'E5/6 D5/2 C5/4',
  'Bb5/8 G5/4', 'F5/6 E5/2 D5/4', 'F5/8 D5/4', 'E5/6 C#5/6');
const ROCK = { arp: '0.1.2.3.2.1.', len: 5, vel: 0.42 };
const PEDAL = { line: [[0, 0, 12, 0.62]] };
const A = ['Dm', 'Bb', 'F', 'C', 'Gm', 'DmF', 'Bb', 'A7'];
const B = ['F', 'CE', 'Dm', 'Am', 'Bb', 'FA', 'Gm', 'A7'];

export default {
  id: 'letters-to-the-tide',
  title: 'Letters to the Tide',
  mood: ['neoclassical', 'waltz'],
  use: 'empty beach, reading a letter, memory scene, quiet ending',
  key: 'D minor',
  bpm: 84,
  stepsPerBar: 12,
  humanize: 0.008,
  master: { tone: 7500, drive: 0.9, reverb: 1.5, reverbTime: 3, reverbDamp: 0.7, level: 1 },
  instruments: {
    left: { type: 'felt', level: 0.42, hard: 0.35, hammer: 0.6, cutoff: 3600, release: 0.3, loose: 0.008, pan: -0.1, spread: 0.25, reverb: 0.35 },
    piano: { type: 'felt', level: 0.62, hard: 0.5, hammer: 0.6, cutoff: 6000, release: 0.35, loose: 0.008, late: 0.012, pan: 0.1, spread: 0.25, reverb: 0.45 },
    cello: { type: 'bow', level: 0.46, attack: 0.11, vib: 14, vibRate: 5, dark: 0.09, air: 0.05, cutoff: 4200, release: 0.14, loose: 0.01, pan: -0.25, reverb: 0.6 },
  },
  chords: {
    Dm: ['D2', 'A2', 'D3', 'F3', 'A3'], Bb: ['Bb1', 'F2', 'D3', 'F3', 'Bb3'], F: ['F2', 'C3', 'F3', 'A3', 'C4'], C: ['C2', 'G2', 'D3', 'E3', 'G3'],
    Gm: ['G2', 'D3', 'G3', 'Bb3', 'D4'], DmF: ['F2', 'A2', 'D3', 'F3', 'A3'], A7: ['A1', 'E2', 'G2', 'C#3', 'E3'],
    CE: ['E2', 'C3', 'G3', 'C4', 'E4'], Am: ['A2', 'E3', 'A3', 'C4', 'E4'], FA: ['A2', 'F3', 'A3', 'C4', 'F4'],
  },
  sections: [
    { name: 'low water', bars: 4, prog: ['Dm', 'Bb', 'Dm', 'A7'], parts: { left: { ...ROCK, line: PEDAL.line } } },
    { name: 'dear you', bars: 8, prog: A, parts: { left: { ...ROCK, ...PEDAL }, piano: { notes: TUNE } } },
    { name: 'second page', bars: 8, prog: A, parts: { left: { ...ROCK, ...PEDAL }, piano: { notes: TUNE_2 } } },
    { name: 'the answer', bars: 8, prog: B, parts: { left: { ...ROCK, ...PEDAL }, cello: { notes: CELLO_B } } },
    { name: 'the answer, closer', bars: 8, prog: B, parts: { left: { ...ROCK, ...PEDAL }, cello: { notes: CELLO_B }, piano: { notes: DROPS } } },
    { name: 'changed places', bars: 8, prog: A, parts: { left: { ...ROCK, ...PEDAL }, cello: { notes: CELLO_TUNE }, piano: { notes: OVER } } },
    { name: 'tide out', bars: 4, prog: ['Dm', 'Bb', 'Gm', 'Dm'], parts: { left: { ...ROCK, ...PEDAL }, cello: { notes: line(12, 0.55, 'A3/12', 'D4/12', 'Bb3/12', 'A3/12') }, piano: { notes: line(12, 0.5, './12', 'F5/8 D5/4', './12', 'D5/12') } } },
  ],
};
