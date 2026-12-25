// Kite Season — in the manner of northern Thai (Lanna) ensembles: a plucked sueng, a khlui flute and a bowed salo share one pentatonic tune.
// They play it heterophonically: the same melody at the same time, each in its own hand. The ching opens, the chap closes on the strong beat.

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

const TUNE = line(16, 0.75,
  'E5/4 G5/4 A5/4! G5/4', 'E5/4 D5/2- C5/2 D5/8', 'C5/4 D5/4 E5/4 G5/4', 'A5/6! G5/2- E5/8',
  'G5/4 A5/4 C6/6! A5/2-', 'G5/4 E5/4 D5/4 E5/4', 'C5/4 A4/4 C5/2 D5/2 E5/4', 'D5/4 C5/2- A4/2 C5/8');
const LOW = line(16, 0.75,
  'A4/6 C5/2- D5/8', 'E5/4! D5/4 C5/4 A4/4', 'G4/6 A4/2- C5/8', 'D5/4 E5/2! D5/2- C5/4 A4/4',
  'A4/4 C5/4 E5/4 G5/4', 'A5/6! G5/2- E5/8', 'D5/4 E5/2 D5/2- C5/4 A4/4', 'G4/4 A4/4 C5/8');
const DUSK = line(16, 0.7, // the same five notes, but A is home now
  'A4/8 E5/8!', 'D5/4 C5/4 A4/8', 'C5/4 D5/4 E5/8', 'G5/6! E5/2- D5/8', 'E5/4 G5/4 A5/8!', 'G5/4 E5/4 D5/4 C5/4', 'D5/6 E5/2- C5/4 G4/4', 'A4/14 ./2');
// the sueng cannot hold a note, so it re-strikes in eighths and leans on the next scale step before moving on
const SCALE = ['G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6'];
const restrike = bars => bars.map(b => b.flatMap(([at, n, len, v]) => Array.from({ length: Math.floor(len / 2) }, (_, k) => {
  const last = k > 0 && k === Math.floor(len / 2) - 1, i = SCALE.indexOf(n);
  return [at + k * 2, last ? SCALE[i + 1] : n, 2, k ? v - 0.2 : v];
})));
const DRONE = { line: [[0, 0, 6, 0.7], [6, 7, 4, 0.45], [8, 12, 6, 0.55], [14, 7, 2, 0.4]] };
const CHING = { ching: { notes: [[[8, 'E7', 8, 0.6]]] }, chap: { notes: [[[0, 'D7', 1, 0.7]]] } };
const DRUM = { tom: ['l.....m.l...m.m.', 'l.....m.l.m.h.m.'] };
const SOFT = { tom: ['l.......l.......', 'l.......l...m...'] };
const C = ['C'], Am = ['Am'];

export default {
  id: 'kite-season',
  title: 'Kite Season',
  mood: ['lanna', 'folk'],
  use: 'mountain village, cold season fair, rice terrace, kite festival',
  key: 'C pentatonic',
  bpm: 96,
  humanize: 0.006,
  feel: { tom: 0.004, loose: 0.006 },
  master: { tone: 9000, drive: 1, duck: 1, reverb: 1, reverbTime: 1.8, reverbDamp: 0.6, drumTone: 3500, level: 0.88 },
  kit: { tom: { from: 150, to: 92, decay: 0.3, level: 0.2, skin: 0.16 } },
  instruments: {
    sueng: { type: 'pluck', level: 0.5, damp: 0.16, bright: 0.8, pick: 0.1, ring: 2.2, cutoff: 7500, release: 0.08, loose: 0.008, pan: -0.35, reverb: 0.25, body: [[240, 6, 1], [520, 7, 0.8], [980, 6, 0.4]] },
    khlui: { type: 'wind', roll: 0.95, air: 0.24, vib: 16, vibRate: 5.6, attack: 0.05, level: 0.38, cutoff: 6500, release: 0.07, slide: -0.7, late: 0.01, loose: 0.015, pan: 0.15, reverb: 0.55 },
    salo: { type: 'bow', dark: 0.02, vib: 18, vibRate: 5.8, air: 0.1, attack: 0.06, level: 0.34, cutoff: 4800, release: 0.07, slide: -1.2, late: 0.02, loose: 0.015, pan: 0.42, reverb: 0.45 },
    drone: { type: 'pluck', level: 0.5, damp: 0.25, bright: 0.45, pick: 0.15, ring: 4, cutoff: 3200, release: 0.2, loose: 0.006, pan: -0.12, reverb: 0.25 },
    ching: { type: 'mallet', modes: [[1, 1, 3.2], [1.503, 0.5, 2.4], [2.61, 0.3, 1]], stick: 0.1, level: 0.17, cutoff: 11000, release: 0.5, pan: 0.3, reverb: 0.4 },
    chap: { type: 'mallet', modes: [[1, 1, 0.12], [1.47, 0.8, 0.09], [2.3, 0.6, 0.06]], stick: 0.5, level: 0.17, cutoff: 10000, release: 0.02, pan: 0.3, reverb: 0.2 },
  },
  chords: { C: ['C2', 'G3', 'C4'], Am: ['A1', 'E3', 'A3'] },
  sections: [
    { name: 'string and paper', bars: 4, prog: C, parts: { drone: DRONE, sueng: { notes: restrike(TUNE.slice(0, 4)) } } },
    { name: 'first wind', bars: 8, prog: C, parts: { drone: DRONE, sueng: { notes: restrike(TUNE) }, khlui: { notes: TUNE }, ...CHING }, drums: DRUM },
    { name: 'the long tail', bars: 8, prog: C, parts: { drone: DRONE, sueng: { notes: restrike(LOW) }, salo: { notes: LOW }, ...CHING }, drums: DRUM },
    { name: 'dusk', bars: 8, prog: Am, parts: { drone: { line: [[0, 0, 14, 0.7], [8, 7, 7, 0.45]] }, khlui: { notes: DUSK } }, drums: SOFT },
    { name: 'dusk, two voices', bars: 8, prog: Am, parts: { drone: { line: [[0, 0, 14, 0.7], [8, 7, 7, 0.45]] }, salo: { notes: DUSK }, sueng: { notes: restrike(DUSK) }, ...CHING }, drums: SOFT },
    { name: 'everyone up the hill', bars: 16, prog: C, parts: { drone: DRONE, sueng: { notes: restrike([...TUNE, ...LOW]) }, khlui: { notes: [...TUNE, ...LOW] }, salo: { notes: [...TUNE, ...LOW], octave: -1 }, ...CHING }, drums: DRUM },
    { name: 'line cut', bars: 2, prog: C, parts: { drone: { line: [[0, 0, 15, 0.7], [2, 12, 13, 0.5]] }, khlui: { notes: line(16, 0.6, 'G5/4 E5/4 D5/8', 'C5/14 ./2') } } },
  ],
};
