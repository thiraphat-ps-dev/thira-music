// Hanami Walk — spring cherry-blossom lofi in D major pentatonic: a music-box arpeggio, a warm Rhodes, a shakuhachi-style tune and a very light shaker beat.

const BOX = { arp: '0.1.2.3.2.1.2.3.', len: 2 };
const KEYS = { comp: [[0, 8, 0.7], [8, 8, 0.6]], strum: 0.015 };
const BASS = { line: [[0, 0, 6, 0.9], [8, 7, 6, 0.6]] };
const FLUTE = [
  [[0, 'F#5', 6], [6, 'A5', 2], [8, 'B5', 8]],
  [[0, 'A5', 4], [4, 'F#5', 4], [8, 'D5', 8]],
  [[0, 'B4', 4], [4, 'D5', 4], [8, 'F#5', 8]],
  [[0, 'E5', 6], [6, 'F#5', 2], [8, 'A5', 4], [12, 'E5', 4]],
];
const SHAKE = { hat: 'x.x.x.x.x.x.x.x.' };
const WALK = { kick: 'X.......X.......', snare: '....o.......o...', hat: 'x.x.x.x.x.x.x.x.' };
const PROG = ['Dmaj9', 'Bm7', 'Gmaj7', 'Asus'];

export default {
  id: 'hanami-walk',
  title: 'Hanami Walk',
  mood: ['lofi', 'japanese'],
  use: 'spring festival, school path, cherry-blossom scene, gentle credits',
  key: 'D major pentatonic',
  bpm: 78,
  swing: 0.12,
  humanize: 0.012,
  master: { crackle: 0.3, tone: 6500, drive: 1.1, duck: 0.1, reverb: 0.5, reverbTime: 2.2, echoSteps: 3, drumTone: 9000 },
  kit: {
    kick: { from: 95, to: 52, sweep: 0.07, decay: 0.24, level: 0.6 },
    snare: { freq: 2800, q: 0.6, level: 0.15, decay: 0.1, body: 220, bodyLevel: 0.06, late: 0 },
    hat: { freq: 5000, level: 0.07, decay: 0.04 },
  },
  instruments: {
    box: { type: 'epiano', ratio: 4, index: 0.35, indexDecay: 0.3, decay: 1, sustain: 0.05, release: 0.5, level: 0.2, reverb: 0.5, echo: 0.25 },
    keys: { type: 'epiano', ratio: 1, index: 1, indexDecay: 0.5, decay: 1.3, sustain: 0.3, release: 0.4, level: 0.22, tremolo: 0.15, tremoloRate: 3.5, reverb: 0.4, duck: true },
    flute: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.25 }], cutoff: 2200, env: [0.07, 0.3, 0.75, 0.35], level: 0.16, vibrato: { rate: 5, depth: 0.007, delay: 0.35 }, breath: { level: 0.07, freq: 2.5, q: 2 }, reverb: 0.5, echo: 0.2, gate: 0.95 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.5 }], cutoff: 420, env: [0.012, 0.5, 0.6, 0.15], level: 0.2 },
  },
  chords: {
    Dmaj9: ['D2', 'A3', 'C#4', 'E4', 'F#4'],
    Bm7: ['B1', 'A3', 'D4', 'F#4'],
    Gmaj7: ['G1', 'B3', 'D4', 'F#4'],
    Asus: ['A1', 'E4', 'A4', 'B4'],
  },
  sections: [
    { name: 'petals', bars: 4, prog: PROG, parts: { box: BOX } },
    { name: 'walk', bars: 8, prog: PROG, parts: { box: BOX, keys: KEYS, bass: BASS }, drums: SHAKE },
    { name: 'tune', bars: 8, prog: PROG, parts: { box: BOX, keys: KEYS, bass: BASS, flute: { notes: FLUTE } }, drums: WALK },
    { name: 'tune, again', bars: 8, prog: PROG, parts: { box: BOX, keys: KEYS, bass: BASS, flute: { notes: FLUTE, octave: 1 } }, drums: WALK },
    { name: 'blossom fall', bars: 4, prog: PROG, parts: { box: BOX, keys: KEYS } },
  ],
};
