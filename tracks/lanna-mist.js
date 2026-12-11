// Lanna Mist — an original tune in the style of northern Thai (Lanna) salo-so-sueng music: the sueng (plucked lute)
// picking, the salo (bowed fiddle) singing above, a slow gong-drum pulse, on a G major pentatonic.

const SUENG = { arp: ['0.1.2.1.0.1.2.3.', '0.2.1.2.0.2.3.2.'], len: 1.2 };
const BASS = { line: [[0, 0, 8, 1], [8, 7, 8, 0.8]] };
const PULSE = { tom: 'l.......m.......', hat: '....x.......x...' };

const SALO = [
  [[0, 'D5', 4], [4, 'E5', 2], [6, 'G5', 2], [8, 'A5', 6], [14, 'G5', 2]],
  [[0, 'E5', 4], [4, 'D5', 4], [8, 'B4', 8]],
  [[0, 'G5', 4], [4, 'A5', 2], [6, 'B5', 2], [8, 'D6', 4], [12, 'B5', 4]],
  [[0, 'A5', 4], [4, 'G5', 2], [6, 'E5', 2], [8, 'G5', 8]],
];
const PROG = ['G', 'Em', 'C', 'G'];

export default {
  id: 'lanna-mist',
  title: 'Lanna Mist',
  mood: ['lanna', 'thai', 'misty'],
  use: 'northern mountains, hill village, morning mist',
  key: 'G major pentatonic',
  bpm: 84,
  humanize: 0.008,
  master: { tone: 7500, drive: 1, duck: 0, reverb: 0.7, reverbTime: 3, echoSteps: 3, echoFeedback: 0.3, drumTone: 6000 },
  kit: {
    tom: { from: 100, to: 70, decay: 0.6, level: 0.45, skin: 0.1 },
    hat: { freq: 5500, level: 0.2, decay: 0.3 },
  },
  instruments: {
    sueng: { type: 'synth', oscs: [{ wave: 'triangle' }, { wave: 'sawtooth', gain: 0.3 }, { wave: 'triangle', detune: 6 }], cutoff: 1800, filterEnv: 2500, filterDecay: 0.05, q: 1.5, env: [0.002, 0.5, 0.15, 0.4], level: 0.22, reverb: 0.4, pan: -0.2 },
    bass: { type: 'synth', oscs: [{ wave: 'sine' }, { wave: 'triangle', gain: 0.4 }], cutoff: 450, env: [0.03, 0.8, 0.5, 0.6], level: 0.18 },
    salo: { type: 'synth', oscs: [{ wave: 'sawtooth' }, { wave: 'sawtooth', detune: 8, gain: 0.5 }], cutoff: 1800, q: 2.5, env: [0.1, 0.3, 0.85, 0.25], level: 0.39, vibrato: { rate: 5.5, depth: 0.012, delay: 0.2 }, reverb: 0.6, echo: 0.2, gate: 0.96, pan: 0.15 },
  },
  chords: {
    G: ['G1', 'G3', 'B3', 'D4', 'E4'],
    Em: ['E2', 'E3', 'G3', 'B3', 'D4'],
    C: ['C2', 'E3', 'G3', 'A3', 'D4'],
  },
  sections: [
    { name: 'mist', bars: 4, prog: PROG, parts: { sueng: SUENG, bass: BASS } },
    { name: 'salo sings', bars: 8, prog: PROG, parts: { sueng: SUENG, bass: BASS, salo: { notes: SALO } }, drums: PULSE },
    { name: 'sun through', bars: 8, prog: PROG, parts: { sueng: SUENG, bass: BASS, salo: { notes: SALO, octave: -1 } }, drums: PULSE },
  ],
};
