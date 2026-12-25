// Second Blanket — a sleepy lofi tune in B minor: electric piano, vibraphone, wooden flute, upright bass and dusty drums at half speed.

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

const VOICE = { G: 'F#3 A3 B3 D4', Fs: 'E3 A3 C#4', Em: 'D3 G3 B3 E4', A: 'G3 C#4 F#4', FsAlt: 'E3 A#3 D4', Bm: 'D3 A3 C#4 F#4', Am: 'G3 C4 E4', D: 'F#3 C4 E4' };
const roll = (at, name, len, vel) => VOICE[name].split(' ').map((n, k) => [at + k * 0.11, n, len, vel - k * 0.02]);
const comp = (...bars) => bars.map((b, i) => {
  const [x, y] = b.split(' ');
  return [...roll(0, x, y ? 7 : 9, 0.68), ...roll(y ? 8 : i % 2 ? 11 : 10, y || x, y ? 7 : 4, 0.48)];
});
const KEYS_A = comp('G', 'Fs', 'Em', 'A', 'G', 'FsAlt', 'Bm', 'Am D');
const KEYS_B = comp('Em', 'Fs', 'G', 'A', 'Em', 'FsAlt', 'Bm', 'Bm');
const BASS_A = line(16, 0.8,
  'G1/7 D2/3- G1/4 A1/2-', 'F#1/7 C#2/3- F#1/4 F1/2-', 'E1/7 B1/3- E2/4 G1/2-', 'A1/7 E2/3- A1/4 G#1/2-',
  'G1/7 D2/3- G1/6', 'F#1/7 A#1/3- E2/4 F#1/2-', 'B1/7 F#1/3- B1/6', 'A1/8 D2/6 G#1/2-');
const BASS_B = line(16, 0.8,
  'E1/10 B1/6-', 'F#1/10 C#2/6-', 'G1/10 D2/6-', 'A1/10 E2/4- C#2/2-', 'E1/10 B1/6-', 'F#1/10 A#1/6-', 'B1/10 F#1/6-', 'B1/7 A1/3- F#1/6-');
const VIBES = line(16, 0.7,
  './4 B4/2 D5/2 F#5/6! E5/2-', 'C#5/10 A4/3- B4/3-', 'D5/3 B4/1- G4/4 F#4/8', './4 E4/2- F#4/2 B4/4 C#5/4',
  './4 B4/2 D5/2 F#5/4 A5/4!', 'F#5/3 E5/1- D5/4 A#4/8', 'C#5/3 D5/1- F#5/4! B4/8', 'E5/4 C5/4 B4/4 A4/4-');
const FLUTE = line(16, 0.65,
  'B5/6! A5/2- F#5/8', 'E5/4 A5/4 C#6/8!', 'B5/6 A5/2- D5/8', 'E5/4 F#5/4 B5/8!',
  'G5/4 F#5/2- E5/2 B5/8!', 'A#5/6 F#5/2- E5/4 D5/4-', 'C#5/4 E5/4 F#5/8', 'B4/12 ./4');
const STARS = line(16, 0.4, './10 E5/2 B5/4', './16', './10 F#5/2 B5/4', './16', './10 E5/2 G5/4', './16', './10 A5/2 F#5/4', './8 D5/2 F#5/2 A5/4');
const BEAT = {
  kick: ['X.........x.....', 'X......x..x.....', 'X.........x...o.', 'X..x......x.....'],
  snare: ['........X.....o.', '........X.......', '........X..o....', '.......oX.....o.'],
  hat: ['x...x.o.x...x...', 'x...x...x.o.x.x.'],
};

export default {
  id: 'second-blanket',
  title: 'Second Blanket',
  mood: ['lofi', 'sleepy'],
  use: 'winter bedroom, save point, reading late, falling asleep to a menu',
  key: 'B minor',
  bpm: 74,
  swing: 0.28,
  humanize: 0.004,
  feel: { snare: 0.02, hat: -0.003, loose: 0.005 },
  master: { wobble: true, crackle: 0.09, tone: 5600, drive: 1.2, duck: 0.68, reverb: 1.3, reverbTime: 2.2, reverbDamp: 1, echoSteps: 3, echoFeedback: 0.32, drumTone: 5200, level: 0.95 },
  kit: { dusty: true, kick: { level: 0.33 }, snare: { level: 0.38, room: 0.35, tune: 0.94 }, hat: { level: 0.11 } },
  instruments: {
    keys: { type: 'tine', level: 0.42, bark: 0.8, bell: 0.05, cutoff: 3000, release: 0.2, loose: 0.007, late: 0.008, autopan: 0.35, autopanRate: 0.9, reverb: 0.25, duck: true },
    vibes: { type: 'mallet', modes: [[1, 1, 1.4], [4, 0.14, 0.4], [10.2, 0.025, 0.08]], stick: 0.12, level: 0.56, cutoff: 5000, release: 0.35, tremolo: 0.22, tremoloRate: 4.2, loose: 0.008, late: 0.014, pan: 0.2, reverb: 0.5, echo: 0.15, duck: true },
    flute: { type: 'wind', roll: 1.15, air: 0.2, vib: 10, vibRate: 4.6, attack: 0.09, level: 0.37, cutoff: 4500, release: 0.12, late: 0.015, loose: 0.01, pan: -0.15, reverb: 0.7, echo: 0.12 },
    bass: { type: 'pluck', level: 0.42, damp: 0.46, bright: 0.18, pick: 0.35, ring: 2.6, cutoff: 850, release: 0.07, loose: 0.004, late: 0.008, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.3]], finger: 0.3 },
  },
  chords: {},
  sections: [
    { name: 'cold floor', bars: 4, tone: 1400, toneTime: 0.02, parts: { keys: { notes: KEYS_A.slice(4) } } },
    { name: 'first blanket', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, vibes: { notes: VIBES } }, drums: BEAT },
    { name: 'breathing', bars: 8, parts: { keys: { notes: KEYS_B }, bass: { notes: BASS_B }, flute: { notes: FLUTE }, vibes: { notes: STARS } }, drums: { hat: BEAT.hat, rim: '........x.......' } },
    { name: 'second blanket', bars: 8, parts: { keys: { notes: KEYS_A }, bass: { notes: BASS_A }, vibes: { notes: VIBES } }, drums: BEAT, fill: { snare: '........X..o.oxx' } },
    { name: 'breathing, deeper', bars: 8, parts: { keys: { notes: KEYS_B }, bass: { notes: BASS_B }, flute: { notes: FLUTE }, vibes: { notes: STARS } }, drums: BEAT },
    { name: 'asleep', bars: 4, tone: 1200, toneTime: 4, parts: { keys: { notes: KEYS_A.slice(0, 4) }, vibes: { notes: VIBES.slice(0, 4) } } },
  ],
};
