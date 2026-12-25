// Every Light Left On — an ending theme: felt piano alone, then harp, horn and strings. The whole tune climbs from C to D for the last chorus.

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

const TUNE_C = line(16, 0.72,
  'G4/4 C5/4 E5/6! D5/2-', 'D5/8 B4/4 G4/4-', 'A4/4 C5/4 E5/6! C5/2-', 'A5/6! G5/2- F5/8',
  'G5/8 E5/4 C5/4-', 'F5/6! E5/2- C5/8', 'D5/4 F5/4 A5/4! F5/4', 'G5/8 D5/8-');
const TUNE_D = line(16, 0.8, // the same tune a whole step up
  'A4/4 D5/4 F#5/6! E5/2-', 'E5/8 C#5/4 A4/4-', 'B4/4 D5/4 F#5/6! D5/2-', 'B5/6! A5/2- G5/8',
  'A5/8 F#5/4 D5/4-', 'G5/6! F#5/2- D5/8', 'E5/4 G5/4 B5/4! G5/4', 'A5/8 E5/8-');
const HORN = line(16, 0.72,
  'E4/8 C4/4 E4/4', 'F4/8! C4/8-', 'E4/6 F4/2- G4/8!', 'D4/14 ./2', 'E4/8 A4/8!', 'A4/6! G4/2- F4/8', 'D4/8 F4/8', 'E4/8 A4/8!');
const HORN_D = line(16, 0.62, // under the last chorus
  'F#4/16', 'E4/12 C#4/4', 'D4/12 F#4/4', 'G4/16', 'F#4/12 A4/4', 'G4/12 D4/4', 'E4/8 G4/8', 'E4/16');
const pad = (...bars) => bars.map(b => b.split(' ').map(n => [0, n, 15.5, 0.65]));
const PAD_C = pad('E4 G4', 'D4 G4', 'C4 E4', 'C4 F4', 'C4 G4', 'A3 F4', 'A3 F4', 'B3 G4');
const PAD_H = pad('C4 A4', 'C4 A4', 'C4 G4', 'B3 G4', 'C4 A4', 'C4 A4', 'D4 Bb4', 'C#4 A4');
const PAD_D = pad('D4 A4', 'C#4 A4', 'D4 B4', 'D4 B4', 'D4 A4', 'D4 B4', 'E4 B4', 'C#4 A4');
const HARP = { arp: '0.1.2.3.4.3.2.1.', len: 8, vel: 0.55 };
const HARP_UP = { arp: '0123456754321210', len: 8, vel: 0.5 };
const ROOT = { line: [[0, 0, 15, 0.75]] };
const WALK = { line: [[0, 0, 7, 0.85], [8, 0, 4, 0.65], [12, 12, 4, 0.5]] };
const A = ['C', 'GB', 'Am', 'F', 'CE', 'F', 'Dm', 'G'];
const H = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Bb', 'A'];
const D = ['D', 'AC', 'Bm', 'Gx', 'DF', 'Gx', 'Em', 'A'];
const HEART = { kick: 'X.......x.......' };
const FULL = { kick: ['X.....x.X.......', 'X.....x.X.....x.'], snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' };

export default {
  id: 'every-light-left-on',
  title: 'Every Light Left On',
  mood: ['epic', 'ending'],
  use: 'credits, coming home, final cutscene, looking back over the map',
  key: 'C major to D major',
  bpm: 80,
  humanize: 0.006,
  feel: { snare: 0.008, loose: 0.004 },
  master: { tone: 9500, drive: 1.05, duck: 0.9, reverb: 1.5, reverbTime: 3, reverbDamp: 0.6, drumTone: 6000, level: 0.94 },
  kit: { dusty: true, kick: { level: 0.3, tune: 0.85, room: 0.3 }, snare: { level: 0.24, room: 0.6, tune: 0.9 }, hat: { level: 0.05 }, crash: { level: 0.1, decay: 2.4 }, riser: { len: 1, level: 0.05 } },
  instruments: {
    piano: { type: 'felt', level: 0.6, hard: 0.55, hammer: 0.5, cutoff: 6500, release: 0.35, loose: 0.007, spread: 0.3, reverb: 0.4 },
    harp: { type: 'pluck', level: 0.46, damp: 0.12, bright: 0.45, pick: 0.45, ring: 6, cutoff: 6000, release: 0.5, loose: 0.004, pan: -0.3, spread: 0.4, reverb: 0.5, finger: 0.2, body: [[180, 4, 0.6], [360, 5, 0.4]] },
    horn: { type: 'wind', roll: 0.5, air: 0.03, vib: 5, attack: 0.1, level: 0.3, cutoff: 2600, release: 0.16, loose: 0.01, pan: -0.2, reverb: 0.8 },
    violins: { type: 'bow', players: 5, dark: 0.05, vib: 15, attack: 0.12, air: 0.03, level: 0.32, cutoff: 6500, release: 0.18, loose: 0.01, reverb: 0.6 },
    violas: { type: 'bow', players: 4, dark: 0.1, vib: 10, attack: 0.4, air: 0.03, level: 0.15, cutoff: 3200, release: 0.3, reverb: 0.6 },
    cellos: { type: 'bow', players: 3, dark: 0.12, vib: 9, attack: 0.14, air: 0.03, level: 0.24, cutoff: 1800, release: 0.2, reverb: 0.4 },
  },
  chords: {
    C: ['C2', 'C3', 'G3', 'C4', 'E4', 'G4'], GB: ['B1', 'G3', 'B3', 'D4', 'G4', 'B4'], Am: ['A1', 'A2', 'E3', 'A3', 'C4', 'E4'], F: ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], CE: ['E2', 'C3', 'G3', 'C4', 'E4', 'G4'],
    Dm: ['D2', 'D3', 'A3', 'D4', 'F4', 'A4'], G: ['G1', 'D3', 'G3', 'B3', 'D4', 'G4'], Bb: ['Bb1', 'D3', 'F3', 'Bb3', 'D4', 'F4'], A: ['A1', 'E3', 'A3', 'C#4', 'E4', 'A4'],
    D: ['D2', 'D3', 'A3', 'D4', 'F#4', 'A4'], AC: ['C#2', 'A3', 'C#4', 'E4', 'A4', 'C#5'], Bm: ['B1', 'B2', 'F#3', 'B3', 'D4', 'F#4'], Gx: ['G1', 'D3', 'G3', 'B3', 'D4', 'G4'], DF: ['F#1', 'D3', 'A3', 'D4', 'F#4', 'A4'], Em: ['E2', 'E3', 'B3', 'E4', 'G4', 'B4'],
  },
  sections: [
    { name: 'one window', bars: 8, prog: A, parts: { piano: { notes: TUNE_C, line: ROOT.line } } },
    { name: 'the next one', bars: 8, prog: A, parts: { piano: { notes: TUNE_C, line: ROOT.line }, harp: HARP, violas: { notes: PAD_C } } },
    { name: 'the street', bars: 8, prog: H, parts: { horn: { notes: HORN }, harp: HARP, violas: { notes: PAD_H }, cellos: ROOT }, drums: HEART, fill: { riser: 'X...............' } },
    { name: 'every light', bars: 8, prog: D, parts: { violins: { notes: TUNE_D }, piano: { notes: TUNE_D }, horn: { notes: HORN_D }, harp: HARP_UP, violas: { notes: PAD_D }, cellos: WALK }, drums: { ...FULL, crash: ['X...............', ...Array(7).fill('................')] } },
    { name: 'every light, from the hill', bars: 8, prog: D, parts: { violins: { notes: TUNE_D }, horn: { notes: HORN_D }, harp: HARP_UP, violas: { notes: PAD_D }, cellos: WALK }, drums: FULL },
    { name: 'left on', bars: 4, prog: ['D', 'Bm', 'Gx', 'G'], parts: { piano: { notes: line(16, 0.55, 'F#5/6 E5/2 D5/8', 'B4/4 D5/4 F#5/8', 'D5/12 B4/4', 'G4/16'), line: ROOT.line }, violas: { notes: pad('D4 A4', 'D4 F#4', 'D4 G4', 'B3 D4') }, harp: { ...HARP, vel: 0.4 } } },
  ],
};
