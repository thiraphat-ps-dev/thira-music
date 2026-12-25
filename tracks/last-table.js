// Last Table — a slow jazz ballad in F, AABA, for clarinet, felt piano and upright bass with brushes. Twelve steps to the bar: every beat is a triplet.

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

const VOICE = {
  Fmaj9: 'A3 C4 E4 G4', D7b9: 'F#3 C4 Eb4 A4', Gm9: 'F3 Bb3 D4', C13: 'E3 Bb3 D4 A4', Am7: 'G3 C4 E4', C7b9: 'E3 Bb3 Db4 G4', F13: 'Eb3 A3 D4 G4',
  Bbmaj9: 'D3 A3 C4 F4', Eb13: 'Db3 G3 C4 F4', F69: 'A3 D4 G4', Cm9: 'Eb3 Bb3 D4 G4', Bbm9: 'Db3 Ab3 C4 F4', Abmaj9: 'G3 Bb3 C4 Eb4', Am7b5: 'Eb3 G3 C4', G13: 'F3 B3 E4 A4',
};
// 'A B' is two chords in the bar, one name is the whole bar with a soft second touch
const comp = (...bars) => bars.map(b => {
  const [x, y] = b.split(' ');
  const hits = y ? [[0, x, 5.5, 0.55], [6, y, 5.5, 0.5]] : [[0, x, 7, 0.55], [8, x, 3.5, 0.36]];
  return hits.flatMap(([at, name, len, vel]) => VOICE[name].split(' ').map((n, k) => [at + k * 0.05, n, len, vel - k * 0.02]));
});
const KEYS_A = comp('Fmaj9 D7b9', 'Gm9 C13', 'Am7 D7b9', 'Gm9 C7b9', 'Fmaj9 F13', 'Bbmaj9 Eb13', 'Gm9 C7b9', 'F69 C13');
const KEYS_B = comp('Cm9 F13', 'Bbmaj9', 'Bbm9 Eb13', 'Abmaj9', 'Am7b5 D7b9', 'Gm9', 'G13', 'C13 C7b9');
const BASS_A = line(12, 0.75,
  'F1/5 C2/1- D2/5 A1/1-', 'G1/5 D2/1- C2/5 G1/1-', 'A1/5 E2/1- D2/5 A1/1-', 'G1/5 D2/1- C2/3 E1/3-',
  'F1/5 C2/1- F1/3 A1/3', 'Bb1/5 F2/1- Eb2/5 Bb1/1-', 'G1/5 D2/1- C2/3 E1/3', 'F1/6 C2/3- E1/3-');
const BASS_B = line(12, 0.75,
  'C2/5 G1/1- F1/5 C2/1-', 'Bb1/6 F2/3- D2/3-', 'Bb1/5 F1/1- Eb2/5 Bb1/1-', 'Ab1/6 Eb2/3- C2/3-',
  'A1/5 Eb2/1- D2/5 A1/1-', 'G1/6 D2/3- Bb1/3-', 'G1/5 D2/1- G1/3 B1/3', 'C2/6 C2/3 G1/3-');
const HEAD = line(12, 0.75,
  'C5/3 A4/2- C5/1- Eb5/3! D5/2 C5/1-', 'Bb4/5 A4/1- D5/6', 'E5/3! C5/2- E5/1 F#5/5! Eb5/1-', 'D5/6 Bb4/3- G4/3-',
  'C5/3 A4/2- C5/1- G5/3! F5/2 Eb5/1-', 'D5/6 C5/3 F5/3', 'D5/3 Bb4/2- A4/1- G4/3 Db5/3!', 'C5/9 ./3');
const HEAD_2 = line(12, 0.75,
  './1 A4/1- C5/1 E5/2 C5/1- Eb5/3! D5/1 C5/1- A4/1-', 'Bb4/3 D5/2 F5/1 A5/5! G5/1-', 'E5/3 G5/2 E5/1- F#5/2! A5/1 Eb5/3', 'D5/4 C5/1- Bb4/1- G4/6-',
  'A4/1- C5/1 E5/1 G5/3! F5/1 Eb5/1 D5/1- C5/3-', 'D5/3 F5/2 A5/1 G5/3! F5/3-', 'D5/3 Bb4/2- A4/1- G4/3 Db5/3!', 'C5/3 A4/9');
const BRIDGE = line(12, 0.62, // the piano takes the middle eight
  'G5/3! F5/2 Eb5/1- D5/3 G4/3-', 'F5/9 D5/3-', 'F5/3! Eb5/2 Db5/1- C5/3 F4/3-', 'Eb5/9 C5/3-',
  'G5/3! Eb5/2 C5/1- F#5/3 A4/3-', 'Bb4/3 D5/3 A5/6!', 'B4/3 E5/3 A5/3! G5/3-', 'E5/3 D5/3 Db5/3 Bb4/3-');
const BRUSH = { kick: ['o...........', 'o.....o.....'], snare: 'o..x..o..x..', hat: ['...x.o...x.o', '...x.....x.o'] };

export default {
  id: 'last-table',
  title: 'Last Table',
  mood: ['jazz', 'ballad'],
  use: 'bar after closing, slow dance, detective at home, end of the night',
  key: 'F major',
  bpm: 49,
  displayBpm: 65,
  stepsPerBar: 12,
  humanize: 0.006,
  feel: { snare: 0.01, hat: 0.004, loose: 0.007 },
  master: { tone: 7000, drive: 1.1, duck: 1, reverb: 1.3, reverbTime: 2.1, reverbDamp: 0.9, drumTone: 4500, level: 1 },
  kit: { dusty: true, kick: { level: 0.2 }, snare: { level: 0.19, room: 0.4, tune: 1.25 }, hat: { level: 0.08 } },
  instruments: {
    clarinet: { type: 'wind', odd: 0.9, roll: 0.32, air: 0.09, vib: 9, vibRate: 4.8, attack: 0.06, level: 0.44, cutoff: 4200, release: 0.08, late: 0.025, loose: 0.015, pan: 0.12, reverb: 0.5 },
    keys: { type: 'felt', level: 0.42, hard: 0.42, hammer: 0.5, cutoff: 4000, release: 0.22, loose: 0.008, pan: -0.2, spread: 0.25, reverb: 0.35 },
    solo: { type: 'felt', level: 0.6, hard: 0.55, hammer: 0.5, cutoff: 5500, release: 0.25, loose: 0.01, late: 0.015, pan: -0.05, spread: 0.2, reverb: 0.4 },
    bass: { type: 'pluck', level: 0.42, damp: 0.42, bright: 0.22, pick: 0.35, ring: 3, cutoff: 1000, release: 0.08, loose: 0.006, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.3]], finger: 0.4 },
  },
  chords: {},
  sections: [
    { name: 'chairs up', bars: 2, parts: { keys: { notes: comp('Gm9', 'C13 C7b9') } } },
    { name: 'head', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, clarinet: { notes: HEAD } }, drums: BRUSH },
    { name: 'head, looser', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, clarinet: { notes: HEAD_2 } }, drums: BRUSH },
    { name: 'bridge', bars: 8, parts: { keys: { notes: KEYS_B }, bass: { notes: BASS_B }, solo: { notes: BRIDGE } }, drums: BRUSH },
    { name: 'last head', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, clarinet: { notes: HEAD } }, drums: BRUSH },
    { name: 'lights', bars: 2, parts: { keys: { notes: comp('Gm9 C7b9', 'F69') }, bass: { notes: line(12, 0.7, 'G1/6 C2/6', 'F1/12') }, clarinet: { notes: line(12, 0.6, 'D5/3 Bb4/3 G4/6', 'A4/12') } } },
  ],
};
