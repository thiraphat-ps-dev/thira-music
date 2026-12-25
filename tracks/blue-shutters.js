// Blue Shutters — a bossa nova in D for nylon guitar, flute, upright bass and felt piano. One bar here is two bars of bossa: sixteen eighth notes, one turn of the clave.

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

const TUNE = line(16, 0.72,
  'F#5/3! E5/3 C#5/6 A4/4-', 'C#5/3 D5/3 F#5/10', 'E5/3! D5/3 Bb4/6 D5/4-', 'C#5/3 E5/3 A4/10-',
  'C#5/3 E5/3 A5/6! G#5/4', 'F#5/3 D#5/3 C5/10-', 'B4/3 D5/3 F#5/6! G5/4-', 'E5/3 C#5/3 Bb4/10-');
const BRIDGE = line(16, 0.7,
  'B5/6! A5/3 F#5/7-', 'Bb5/6! A5/3 E5/7-', 'A5/6! G#5/3 E5/7-', 'F#5/6 D#5/3 C5/7-',
  'G5/3! F#5/3 D5/6 B4/4-', 'C#5/3 E5/3 G5/10!', 'F#5/12 ./4', 'E5/3 F#5/3 B4/10-');
const SOLO = line(16, 0.72, // the guitar's chorus: the tune is still in there, on the long notes
  'A4/2 C#5/1- E5/3 F#5/4! E5/2 C#5/2 A4/2-', 'B4/2 C#5/1- D5/3 F#5/6! D5/2- B4/2-', 'Bb4/2 D5/1 E5/3 G5/4! E5/2 D5/2 Bb4/2-', 'A4/3 C#5/3 E5/10',
  'G#5/3! E5/3 C#5/4 E5/2 G#5/2 A5/2', 'F#5/3 D#5/1- C5/2 A4/4 C5/2 D#5/2 F#5/2', 'G5/3! F#5/3 D5/2 B4/2 D5/2 F#5/2 E5/2-', 'E5/2 C#5/1- Bb4/3 G4/4 A4/6-');
const BATIDA = { comp: [[[0, 2, 0.6], [3, 2, 0.5], [6, 2, 0.45], [10, 2, 0.6], [13, 2, 0.5]], [[0, 2, 0.6], [3, 2, 0.5], [7, 2, 0.5], [10, 3, 0.6], [14, 2, 0.42]]], strum: 0.004 };
const BASS = { line: [[0, 0, 3, 0.85], [3, 7, 1, 0.5], [4, 7, 3, 0.7], [7, 0, 1, 0.45], [8, 0, 3, 0.8], [11, 7, 1, 0.5], [12, 7, 3, 0.65], [15, 0, 1, 0.45]] };
const A = ['D', 'Bm', 'Gm', 'D', 'Fs', 'B7', 'Em', 'A7'];
const B = ['G', 'Gm', 'Fs', 'B7', 'Em', 'A7', 'D', 'A13'];
const TAPS = line(16, 0.4, './8 A5/2 C#6/6', './16', './8 G5/2 Bb5/6', './16', './8 G#5/2 C#6/6', './16', './10 B5/6', './16');
const GROOVE = { rim: 'x..x..x...x..x..', kick: 'x..ox..ox..ox..o', hat: 'xoxoxoxoxoxoxoxo' };

export default {
  id: 'blue-shutters',
  title: 'Blue Shutters',
  mood: ['bossa nova', 'calm'],
  use: 'seaside cafe, holiday town, hotel desk, slow afternoon',
  key: 'D major',
  bpm: 68,
  displayBpm: 136,
  humanize: 0.004,
  feel: { rim: 0.005, hat: 0.002, loose: 0.004 },
  master: { tone: 8500, drive: 1.05, duck: 1, reverb: 1.1, reverbTime: 1.6, reverbDamp: 0.8, drumTone: 6500, level: 1 },
  kit: { dusty: true, kick: { level: 0.2 }, rim: { level: 0.17, room: 0.35 }, hat: { level: 0.055 } },
  instruments: {
    guitar: { type: 'pluck', level: 0.36, damp: 0.2, bright: 0.4, pick: 0.26, ring: 4, cutoff: 4500, release: 0.06, loose: 0.005, pan: -0.32, reverb: 0.3 },
    solo: { type: 'pluck', level: 0.66, damp: 0.13, bright: 0.5, pick: 0.2, ring: 6, cutoff: 6000, release: 0.12, loose: 0.008, late: 0.01, pan: 0.2, reverb: 0.38 },
    flute: { type: 'wind', roll: 1.05, air: 0.17, vib: 11, vibRate: 5, attack: 0.05, level: 0.43, cutoff: 6000, release: 0.09, late: 0.012, loose: 0.012, pan: 0.18, reverb: 0.5 },
    piano: { type: 'felt', level: 0.5, hard: 0.5, hammer: 0.5, cutoff: 5500, release: 0.25, loose: 0.007, pan: 0.32, reverb: 0.45 },
    bass: { type: 'pluck', level: 0.4, damp: 0.45, bright: 0.2, pick: 0.35, ring: 2.2, cutoff: 950, release: 0.05, loose: 0.004, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.3]], finger: 0.3 },
  },
  chords: {
    D: ['D2', 'F#3', 'A3', 'C#4', 'E4'], Bm: ['B1', 'D3', 'A3', 'C#4', 'F#4'], Gm: ['G1', 'Bb3', 'D4', 'E4', 'G4'], Fs: ['F#1', 'E3', 'A3', 'C#4', 'E4'], B7: ['B1', 'D#3', 'A3', 'C4', 'F#4'],
    Em: ['E2', 'D3', 'G3', 'B3', 'F#4'], A7: ['A1', 'C#3', 'G3', 'Bb3', 'E4'], A13: ['A1', 'G3', 'B3', 'C#4', 'F#4'], G: ['G1', 'F#3', 'A3', 'B3', 'D4'],
  },
  sections: [
    { name: 'shade', bars: 2, prog: ['Em', 'A13'], parts: { guitar: BATIDA } },
    { name: 'tune', bars: 8, prog: A, parts: { guitar: BATIDA, bass: BASS, flute: { notes: TUNE } }, drums: GROOVE },
    { name: 'sea side', bars: 8, prog: B, parts: { guitar: BATIDA, bass: BASS, flute: { notes: BRIDGE } }, drums: GROOVE },
    { name: 'guitar', bars: 8, prog: A, parts: { guitar: BATIDA, bass: BASS, solo: { notes: SOLO }, piano: { notes: TAPS } }, drums: GROOVE },
    { name: 'piano by the window', bars: 8, prog: B, parts: { guitar: BATIDA, bass: BASS, piano: { notes: BRIDGE } }, drums: { ...GROOVE, rim: '................' } },
    { name: 'tune again', bars: 8, prog: A, parts: { guitar: BATIDA, bass: BASS, flute: { notes: TUNE }, piano: { notes: TAPS } }, drums: GROOVE },
    { name: 'closing them', bars: 2, prog: ['Em', 'A13'], parts: { guitar: BATIDA, bass: BASS, flute: { notes: line(16, 0.6, 'B4/3 D5/3 F#5/10', 'E5/3 C#5/3 B4/10') } } },
  ],
};
