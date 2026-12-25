// Nine Lamps — a process piece for two marimbas. Both play the same nine-note pattern; every section the second one starts it a step later.
// A vibraphone counts in fives over the twelve-step bar, so its line only meets the downbeat every fifth bar.

const LAMP = '012.31.20.13';
const later = k => LAMP.slice(-k || LAMP.length) + (k ? LAMP.slice(0, -k) : '');
// a pattern of any length laid across bars of twelve
const across = (pattern, bars) => Array.from({ length: bars }, (_, b) => Array.from({ length: 12 }, (_, s) => pattern[(b * 12 + s) % pattern.length]).join(''));
const FIVES = across('4..2.', 10);
const swell = (...names) => names.map(n => n.split(' ').map(x => [0, x, 11.5, 0.6]));

const HOME = ['E', 'E', 'Cs', 'Cs', 'A', 'A', 'Fs', 'B'];
const AWAY = ['C', 'C', 'G', 'G', 'A', 'A', 'B', 'B'];
const one = { arp: LAMP, len: 3, vel: 0.62 };
const two = k => ({ arp: later(k), len: 3, vel: 0.55 });
const BASS = { line: [[0, 0, 5, 0.8], [6, 0, 2, 0.5], [9, 7, 3, 0.55]] };
const PULSE = { kick: 'X.....x.....', hat: 'x..x..x..x..' };
const CHOIR_HOME = swell('B3 G#4', 'B3 F#4', 'C#4 G#4', 'B3 E4', 'C#4 G#4', 'B3 E4', 'A3 C#4', 'A3 D#4');
const CHOIR_AWAY = swell('G3 E4', 'G3 D4', 'B3 D4', 'A3 D4', 'C#4 E4', 'B3 E4', 'B3 F#4', 'A3 D#4');

export default {
  id: 'nine-lamps',
  title: 'Nine Lamps',
  mood: ['minimalism', 'puzzle'],
  use: 'machine room, light puzzle, map that slowly opens, time-lapse',
  key: 'E major',
  bpm: 96,
  displayBpm: 128,
  stepsPerBar: 12,
  humanize: 0.003,
  master: { tone: 9000, drive: 1, duck: 0.9, reverb: 1.1, reverbTime: 2.4, reverbDamp: 0.5, drumTone: 6500, level: 1 },
  kit: { dusty: true, kick: { level: 0.24, tune: 0.9 }, hat: { level: 0.06 } },
  instruments: {
    left: { type: 'mallet', level: 0.4, cutoff: 6000, release: 0.25, pan: -0.55, reverb: 0.3 },
    right: { type: 'mallet', level: 0.4, cutoff: 6000, release: 0.25, pan: 0.55, reverb: 0.3, stick: 0.25 },
    vibes: { type: 'mallet', modes: [[1, 1, 1.7], [4, 0.16, 0.5], [10.2, 0.03, 0.1]], stick: 0.12, level: 0.24, cutoff: 7000, release: 0.5, tremolo: 0.25, tremoloRate: 5.1, reverb: 0.6 },
    choir: { type: 'wind', odd: 0.85, roll: 0.5, air: 0.08, vib: 5, attack: 0.5, cutoff: 1800, level: 0.26, release: 0.35, spread: 0.5, reverb: 0.7 },
    bass: { type: 'pluck', level: 0.4, damp: 0.42, bright: 0.25, pick: 0.35, ring: 2.6, cutoff: 1000, release: 0.08, body: [[62, 3, 1], [120, 4, 0.7], [260, 5, 0.3]], finger: 0.3 },
  },
  chords: {
    E: ['E2', 'E4', 'F#4', 'G#4', 'B4'], Cs: ['C#2', 'E4', 'F#4', 'G#4', 'C#5'], A: ['A1', 'E4', 'G#4', 'B4', 'C#5'], Fs: ['F#1', 'E4', 'F#4', 'A4', 'C#5'], B: ['B1', 'D#4', 'F#4', 'A4', 'C#5'],
    C: ['C2', 'E4', 'G4', 'B4', 'D5'], G: ['G1', 'D4', 'F#4', 'A4', 'B4'],
  },
  sections: [
    { name: 'one lamp', bars: 8, prog: ['E', 'E', 'E', 'E', 'Cs', 'Cs', 'Cs', 'Cs'], parts: { left: one } },
    { name: 'its reflection', bars: 8, prog: HOME, parts: { left: one, right: two(1), bass: { line: [[0, 0, 11, 0.7]] } } },
    { name: 'three apart', bars: 8, prog: HOME, parts: { left: one, right: two(3), bass: BASS, choir: { notes: CHOIR_HOME } }, drums: PULSE },
    { name: 'counting fives', bars: 10, prog: ['E', 'E', 'Cs', 'Cs', 'A', 'A', 'Fs', 'Fs', 'B', 'B'], parts: { left: one, right: two(4), bass: BASS, vibes: { arp: FIVES, len: 5, vel: 0.7 } }, drums: PULSE },
    { name: 'other colour', bars: 8, prog: AWAY, parts: { left: one, right: two(6), choir: { notes: CHOIR_AWAY }, vibes: { arp: FIVES.slice(0, 8), len: 5, vel: 0.6 }, bass: { line: [[0, 0, 11, 0.75]] } } },
    { name: 'all nine', bars: 16, prog: HOME, parts: { left: one, right: { arp: [...Array(8).fill(later(7)), ...Array(8).fill(later(10))], len: 3, vel: 0.6 }, bass: BASS, choir: { notes: CHOIR_HOME }, vibes: { arp: across('4..2.', 16), len: 5, vel: 0.7 } }, drums: { ...PULSE, rim: '...o.....o..' } },
    { name: 'together again', bars: 8, prog: ['Cs', 'Cs', 'A', 'A', 'E', 'E', 'E', 'E'], parts: { left: one, right: two(0) } },
  ],
};
