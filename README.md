# thira-music

Original music for games and web pages, written as code. Every sound is synthesized live with the Web Audio API: no samples, no audio files, no dependencies, no build step.

Each track is a small JavaScript data file (chords, patterns, melody). The engine is one file, about 360 lines.

## Tracks

| #  | Title              | Mood               | BPM | Made for                     |
| -- | ------------------ | ------------------ | --- | ---------------------------- |
| 01 | Desk Lamp, 2 a.m.  | lofi, calm         | 78  | focus, menus, credits        |
| 02 | Pixel Parade       | chiptune, bright   | 140 | title screen, level select   |
| 03 | Last Wave          | battle, intense    | 150 | combat, boss wave, countdown |
| 04 | Paper Lanterns     | calm, warm         | 66  | village, shop, save room     |
| 05 | Hollow Stairs      | dungeon, dark, 6/8 | 84  | dungeon, cave, mystery       |

Open `index.html` through any static server to listen (ES modules do not load from `file://`):

```sh
python3 -m http.server 8000
```

The page can also render any track to a WAV file in the browser.

## Use a track in your page

```html
<script type="module">
  import { createPlayer } from './src/engine.js';
  import lastWave from './tracks/last-wave.js';

  const player = createPlayer();
  // Browsers only allow audio after a user gesture.
  document.querySelector('#start').addEventListener('click', () => player.play(lastWave));
</script>
```

| Call                          | What it does                                                        |
| ----------------------------- | ------------------------------------------------------------------- |
| `createPlayer()`              | Makes a player. One track at a time; the track loops.               |
| `player.play(track)`          | Starts a track (stops the current one first).                       |
| `player.stop()`               | Stops with a short fade.                                            |
| `player.setVolume(0..1)`      | Master volume.                                                      |
| `player.position()`           | `{ bar, loop, section }` for what is sounding now.                  |
| `player.analyser`             | An `AnalyserNode` for visualizers.                                  |
| `renderWav(track, { loops })` | Renders offline and resolves to a 16-bit stereo WAV `Blob`.         |

## Track format

A track is a plain object:

```js
export default {
  id: 'my-track', title: 'My Track', bpm: 120,
  swing: 0,            // 0..0.3, delays every second 16th
  stepsPerBar: 16,     // 12 gives 6/8
  master: { tone: 5200, reverb: 0.5, wobble: false, crackle: 0 },
  instruments: {
    keys: { type: 'epiano' },
    lead: { type: 'synth', wave: 'pulse25', env: [0.01, 0.2, 0.7, 0.1], level: 0.1 },
  },
  chords: { Am: ['A2', 'A3', 'C4', 'E4'] },   // first note is the bass root
  sections: [
    {
      name: 'theme', bars: 8, prog: ['Am'],
      parts: {
        keys: { comp: [[0, 8, 1]] },                   // chord: [step, length, velocity]
        bass: { line: '0.c.0.c.0.c.0.c.' },            // semitones above the root, base 36
        arp:  { arp: '0121012101210121' },             // chord tone index per step
        lead: { notes: [[[0, 'E5', 4], [4, 'G5', 4]]] } // per bar: [step, note, length]
      },
      drums: { kick: 'X.......X.......', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
      fill: { snare: '....X.......XxXX' },             // replaces lanes on the last bar
    },
  ],
};
```

Drum characters: `X` accent, `x` normal, `o` soft, `O` open hat, `.` rest.

Instrument types: `epiano` (two-operator FM; raise `ratio` for bells) and `synth` (one or more oscillators, optional lowpass with envelope, ADSR, vibrato). Waves: `sine`, `triangle`, `square`, `sawtooth`, and `pulse12` / `pulse25` for chiptune.

## License

MIT. Use the code and the tracks in your own projects, including commercial ones.
