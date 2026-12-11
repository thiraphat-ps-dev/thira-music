// Builds one classic <script> file that sets a global ThiraMusic: the engine, the sound effects and the chosen tracks.
// Use it to paste thira-music into a single-file game that cannot import modules.
//
//   node scripts/build.mjs                                   all tracks -> dist/thira-music.js
//   node scripts/build.mjs --tracks dead-lot,last-wave --out ../game/thira-music.js

import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : null; };

const all = readdirSync(join(root, 'tracks')).filter(f => f.endsWith('.js') && f !== 'index.js').map(f => f.slice(0, -3)).sort();
const ids = opt('tracks') ? opt('tracks').split(',').map(s => s.trim()) : all;
for (const id of ids) if (!all.includes(id)) throw new Error('No track ' + id + '. Tracks: ' + all.join(', '));
const out = opt('out') || join(root, 'dist', 'thira-music.js');

// module source -> plain script source: drop `export`, keep everything else
const plain = src => src.replace(/^export (default )?/gm, (m, d) => (d ? 'return ' : ''));
const read = p => readFileSync(join(root, p), 'utf8');

const body = [
  plain(read('src/engine.js')),
  plain(read('src/sfx.js')),
  'const tracks = {};',
  ...ids.map(id => `tracks[${JSON.stringify(id)}] = (() => {\n${plain(read('tracks/' + id + '.js'))}\n})();`),
  'return { createPlayer, renderBuffer, renderWav, trackSeconds, trackBars, midi, createSfx, SFX_GROUPS, tracks };',
].join('\n\n');

const banner = `/* thira-music (https://github.com/thiraphat-ps-dev/thira-music), MIT. Built by scripts/build.mjs; do not edit by hand.
   Tracks: ${ids.join(', ')} */`;
const js = `${banner}\nvar ThiraMusic = (() => {\n'use strict';\n${body}\n})();\n`;

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, js);
console.log(`wrote ${out} (${(js.length / 1024).toFixed(1)} KB, ${ids.length} tracks)`);
