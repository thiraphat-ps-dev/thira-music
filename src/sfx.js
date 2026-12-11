// thira-music sound effects: short synthesized sounds for games and UIs. No samples.
// Each sound is a few nodes that free themselves, so they are cheap enough to fire many times a second.

/** Names grouped for menus and docs. */
export const SFX_GROUPS = {
  ui: ['click', 'tick', 'confirm', 'back', 'error', 'equip'],
  pickup: ['coin', 'gem', 'heal', 'powerup'],
  combat: ['shot', 'laser', 'hit', 'kill', 'hurt', 'impact', 'explosion', 'dash', 'jump', 'missile'],
  event: ['levelup', 'unlock', 'alarm', 'win', 'lose'],
};

/**
 * Makes the sound set for an AudioContext. `out` is the node the sounds play into (a volume bus).
 * Every sound takes an optional { v } volume multiplier and { at } start time.
 */
export function createSfx(ctx, out = ctx.destination) {
  let nb = null;
  const noiseBuf = () => {
    if (!nb) {
      nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return nb;
  };
  const now = o => (o && o.at) || ctx.currentTime;
  const vol = o => (o && o.v != null ? o.v : 1);
  const rnd = (a, b) => a + Math.random() * (b - a);

  // one oscillator with a pitch glide and a fast attack, exponential decay
  function tone(t, type, f, f2, dur, v, attack = 0.004) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2 && f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + dur + 0.02);
  }
  // a burst of filtered noise; the filter can sweep from f to f2
  function noise(t, type, f, f2, q, dur, v, attack = 0.002) {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf();
    fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t);
    if (f2 && f2 !== f) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(out);
    s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.02);
  }
  // notes in a row: [frequency, gap after it]
  function seq(t, type, notes, dur, v) {
    let at = t;
    for (const [f, gap] of notes) { tone(at, type, f, f, dur, v); at += gap; }
  }

  const s = {
    // ----- UI -----
    click: o => { const t = now(o), v = vol(o); tone(t, 'square', 1800, 900, 0.03, 0.05 * v); noise(t, 'highpass', 4000, 4000, 0.7, 0.02, 0.05 * v); },
    tick: o => { const t = now(o); tone(t, 'sine', 2400, 2000, 0.025, 0.04 * vol(o)); },
    confirm: o => { const t = now(o), v = vol(o); seq(t, 'triangle', [[880, 0.06], [1320, 0]], 0.12, 0.09 * v); tone(t + 0.06, 'sine', 2640, 2640, 0.14, 0.02 * v); },
    back: o => { const t = now(o); seq(t, 'triangle', [[880, 0.06], [587, 0]], 0.1, 0.08 * vol(o)); },
    error: o => { const t = now(o), v = vol(o); tone(t, 'square', 180, 150, 0.12, 0.05 * v); tone(t + 0.13, 'square', 150, 120, 0.16, 0.05 * v); },
    equip: o => { const t = now(o), v = vol(o); noise(t, 'bandpass', 2500, 1200, 3, 0.08, 0.12 * v); tone(t + 0.03, 'triangle', 300, 180, 0.08, 0.08 * v); tone(t + 0.05, 'square', 2200, 2200, 0.05, 0.02 * v); },

    // ----- pickups -----
    coin: o => { const t = now(o), v = vol(o); tone(t, 'square', 988, 988, 0.06, 0.035 * v); tone(t + 0.06, 'square', 1319, 1319, 0.2, 0.035 * v); },
    gem: o => { const t = now(o), f = rnd(1300, 1700), v = vol(o); tone(t, 'sine', f, f * 1.5, 0.07, 0.05 * v); tone(t, 'triangle', f * 2, f * 2, 0.05, 0.015 * v); },
    heal: o => { const t = now(o), v = vol(o); seq(t, 'sine', [[523, 0.07], [659, 0.07], [784, 0.07], [1047, 0]], 0.22, 0.07 * v); noise(t, 'bandpass', 3000, 6000, 2, 0.35, 0.03 * v, 0.1); },
    powerup: o => { const t = now(o), v = vol(o); tone(t, 'square', 330, 1320, 0.28, 0.035 * v, 0.01); tone(t, 'triangle', 660, 2640, 0.28, 0.04 * v, 0.01); },

    // ----- combat -----
    shot: o => { const t = now(o), v = vol(o); noise(t, 'bandpass', rnd(1800, 2400), 500, 1.2, 0.07, 0.14 * v); tone(t, 'square', rnd(420, 520), 110, 0.06, 0.04 * v); },
    laser: o => { const t = now(o), v = vol(o); tone(t, 'sawtooth', 2200, 180, 0.13, 0.04 * v); tone(t, 'square', 1500, 120, 0.11, 0.02 * v); },
    hit: o => { const t = now(o), v = vol(o); noise(t, 'bandpass', 1400, 600, 1.5, 0.05, 0.12 * v); tone(t, 'triangle', 240, 140, 0.05, 0.06 * v); },
    // wet splat plus a low drop: the horde kill
    kill: o => { const t = now(o), v = vol(o); noise(t, 'lowpass', rnd(1400, 2000), 200, 1, 0.12, 0.13 * v); tone(t, 'triangle', rnd(150, 210), 60, 0.1, 0.07 * v); },
    hurt: o => { const t = now(o), v = vol(o); tone(t, 'sawtooth', 260, 90, 0.22, 0.07 * v); noise(t, 'lowpass', 1200, 200, 0.8, 0.15, 0.14 * v); tone(t, 'sine', 120, 50, 0.2, 0.12 * v); },
    impact: o => { const t = now(o), v = vol(o); tone(t, 'sine', 110, 38, 0.35, 0.22 * v); noise(t, 'lowpass', 900, 80, 0.7, 0.3, 0.2 * v); },
    explosion: o => {
      const t = now(o), v = vol(o);
      noise(t, 'lowpass', 2400, 70, 0.8, 0.8, 0.32 * v);
      noise(t, 'bandpass', 900, 200, 0.9, 0.35, 0.18 * v);
      tone(t, 'sine', 130, 32, 0.55, 0.26 * v);
    },
    dash: o => { const t = now(o), v = vol(o); noise(t, 'bandpass', 900, 4500, 1.4, 0.18, 0.12 * v, 0.03); tone(t, 'sine', 420, 1100, 0.14, 0.03 * v); },
    jump: o => { const t = now(o); tone(t, 'square', 300, 720, 0.14, 0.04 * vol(o)); },
    missile: o => { const t = now(o), v = vol(o); noise(t, 'bandpass', 600, 3200, 1.1, 0.35, 0.12 * v, 0.05); tone(t, 'sawtooth', 160, 90, 0.3, 0.02 * v); },

    // ----- events -----
    levelup: o => { const t = now(o), v = vol(o); seq(t, 'square', [[523, 0.07], [659, 0.07], [784, 0.07], [1047, 0]], 0.16, 0.045 * v); tone(t + 0.21, 'triangle', 2093, 2093, 0.4, 0.035 * v); },
    unlock: o => { const t = now(o), v = vol(o); seq(t, 'triangle', [[784, 0.09], [988, 0.09], [1175, 0.09], [1568, 0]], 0.3, 0.07 * v); noise(t + 0.27, 'highpass', 7000, 7000, 0.7, 0.4, 0.03 * v, 0.05); },
    alarm: o => { const t = now(o), v = vol(o); for (let i = 0; i < 3; i++) { tone(t + i * 0.32, 'sawtooth', 440, 880, 0.15, 0.05 * v, 0.01); tone(t + i * 0.32 + 0.15, 'sawtooth', 880, 440, 0.15, 0.05 * v, 0.01); } },
    win: o => { const t = now(o), v = vol(o); seq(t, 'square', [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.18], [784, 0.1], [1047, 0]], 0.2, 0.045 * v); tone(t + 0.68, 'triangle', 523, 523, 0.9, 0.06 * v, 0.02); },
    lose: o => { const t = now(o), v = vol(o); seq(t, 'triangle', [[392, 0.2], [370, 0.2], [349, 0.2], [330, 0]], 0.3, 0.08 * v); tone(t + 0.6, 'sine', 165, 82, 0.9, 0.1 * v, 0.02); },
  };
  // loudness trim, measured: brings each sound to a peak of about 0.3 (UI) to 0.75 (explosion) at v = 1
  const TRIM = {
    click: 4.3, tick: 6.2, confirm: 3.5, back: 3.75, error: 7, equip: 5,
    coin: 11.7, gem: 5.8, heal: 5, powerup: 5.7,
    shot: 5.7, laser: 8, hit: 4.4, kill: 4, hurt: 3.9, impact: 2.7, explosion: 1.8, dash: 8, jump: 8.75, missile: 7.5,
    levelup: 6.4, unlock: 1.3, alarm: 9, win: 8.3, lose: 3.6,
  };
  for (const n in s) {
    const raw = s[n], k = TRIM[n] || 1;
    s[n] = (o = {}) => raw({ ...o, v: vol(o) * k });
  }
  return s;
}
