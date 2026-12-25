// Juniper Road — an acoustic folk tune in G for two steel-string guitars, upright bass and a wooden flute. The thumb never stops: root, fifth, root, fifth.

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
  'D5/2 B4/2 D5/4 G5/4! E5/2 D5/2-', 'A4/4 D5/6! A4/2- F#4/4', 'G4/2 A4/2 B4/4 D5/4! E5/4', 'D5/6 E5/2 G4/8',
  'D5/2 B4/2 D5/4 G5/4! A5/2 B5/2!', 'A5/4! G5/4 E5/4 C5/4-', 'E5/4 D5/2 C5/2 B4/4 G4/4-', 'A4/10 B4/2- C5/2 C#5/2');
const FLUTE = line(16, 0.75,
  'E5/4 G5/4 B5/6! A5/2-', 'G5/8 E5/4 D5/4-', 'D5/4 G5/4 B5/4 D6/4!', 'A5/12 F#5/4-',
  'B5/4! A5/2- G5/2 E5/8', 'G5/4 E5/4 D5/4 C5/4-', 'C5/4 E5/4 A5/4! G5/4', 'F#5/6 E5/2- D5/8');
const HIGH = line(16, 0.5, // the second guitar under the flute
  './8 G4/2 B4/2 E5/4', './8 G4/2 C5/2 E5/4', './8 G4/2 B4/2 D5/4', './8 F#4/2 A4/2 D5/4',
  './8 G4/2 B4/2 E5/4', './8 G4/2 C5/2 E5/4', './8 G4/2 C5/2 E5/4', './4 A4/2 D5/2 F#5/4 D5/4');
const FLUTE_LAST = line(16, 0.55, // long notes above the tune
  'B5/12 ./4', 'A5/12 ./4', 'G5/12 ./4', 'E5/8 G5/8', 'B5/8 D6/8', 'C6/12 ./4', 'G5/8 E5/8', 'F#5/12 ./4');
const PICK = { line: [[0, 0, 7, 0.8], [8, 0, 7, 0.7]], arp: ['...21.0...2.1.3.', '...21.0..3..2.1.'], len: 6, vel: 0.5 };
const BASS = { line: [[0, 0, 7, 0.85], [8, 0, 5, 0.65], [14, 0, 2, 0.45]] };
const A = ['G', 'DF', 'Em', 'C', 'G', 'Am', 'C', 'D'];
const B = ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'D'];
const FEET = { kick: ['X.......x.......', 'X.......x.....o.'], rim: '....x.......x...', hat: 'x.o.x.o.x.o.x.oo' };

export default {
  id: 'juniper-road',
  title: 'Juniper Road',
  mood: ['folk', 'acoustic'],
  use: 'walking map, hill country, campsite, first morning of a journey',
  key: 'G major',
  bpm: 98,
  swing: 0.08,
  humanize: 0.005,
  feel: { rim: 0.008, hat: 0.002, loose: 0.005 },
  master: { tone: 9500, drive: 1, duck: 1, reverb: 1, reverbTime: 1.6, reverbDamp: 0.6, drumTone: 6500, level: 0.88 },
  kit: { dusty: true, kick: { level: 0.2, tune: 0.95 }, rim: { level: 0.2, room: 0.4 }, hat: { level: 0.07 } },
  instruments: {
    pick: { type: 'pluck', level: 0.42, damp: 0.12, bright: 0.65, pick: 0.16, ring: 7, cutoff: 7000, release: 0.18, loose: 0.005, pan: -0.38, reverb: 0.3, body: [[98, 6, 0.9], [200, 8, 0.7], [420, 5, 0.4]] },
    lead: { type: 'pluck', level: 0.66, damp: 0.08, bright: 0.75, pick: 0.13, ring: 8, cutoff: 8000, release: 0.16, loose: 0.007, late: 0.006, pan: 0.34, reverb: 0.38 },
    flute: { type: 'wind', level: 0.42, roll: 1, air: 0.16, vib: 12, attack: 0.06, cutoff: 6500, release: 0.09, loose: 0.01, pan: 0.05, reverb: 0.6 },
    bass: { type: 'pluck', level: 0.36, damp: 0.45, bright: 0.2, pick: 0.35, ring: 2.4, cutoff: 900, release: 0.07, loose: 0.004, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.3]], finger: 0.3 },
  },
  chords: {
    G: ['G2', 'D3', 'G3', 'B3', 'D4'], DF: ['F#2', 'D3', 'A3', 'D4', 'F#4'], Em: ['E2', 'E3', 'G3', 'B3', 'D4'], C: ['C3', 'E3', 'G3', 'D4', 'E4'],
    Am: ['A2', 'E3', 'G3', 'C4', 'E4'], D: ['D3', 'A3', 'D4', 'F#4', 'A4'],
  },
  sections: [
    { name: 'gate', bars: 4, prog: ['G', 'C', 'G', 'D'], parts: { pick: PICK } },
    { name: 'the road', bars: 8, prog: A, parts: { pick: PICK, lead: { notes: TUNE } } },
    { name: 'with company', bars: 8, prog: A, parts: { pick: PICK, lead: { notes: TUNE }, bass: { ...BASS, octave: -1 } }, drums: FEET },
    { name: 'ridge', bars: 8, prog: B, parts: { pick: PICK, lead: { notes: HIGH }, flute: { notes: FLUTE }, bass: { ...BASS, octave: -1 } }, drums: FEET },
    { name: 'shade', bars: 4, prog: ['Em', 'C', 'G', 'D'], parts: { pick: PICK, flute: { notes: line(16, 0.5, 'G5/12 ./4', 'E5/12 ./4', 'D5/12 ./4', 'A4/12 ./4') } } },
    { name: 'all the way', bars: 8, prog: A, parts: { pick: PICK, lead: { notes: TUNE }, flute: { notes: FLUTE_LAST }, bass: { ...BASS, octave: -1 } }, drums: FEET },
    { name: 'ridge again', bars: 8, prog: B, parts: { pick: PICK, lead: { notes: HIGH }, flute: { notes: FLUTE }, bass: { ...BASS, octave: -1 } }, drums: FEET },
    { name: 'porch', bars: 4, prog: ['C', 'D', 'G', 'G'], parts: { pick: PICK, lead: { notes: line(16, 0.6, 'E5/8 G5/8', 'F#5/8 D5/8', 'B4/4 D5/4 G5/8', './16') } } },
  ],
};
