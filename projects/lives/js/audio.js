// Original music + sound effects, synthesised deterministically with the Web Audio API (OfflineAudioContext).
export const SR = 44100;

function prng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function noiseBuf(ctx, sec, seed = 1) { const r = prng(seed), n = Math.floor(sec * ctx.sampleRate), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = r() * 2 - 1; return b; }
const midi = m => 440 * Math.pow(2, (m - 69) / 12);

class Synth {
  constructor(ctx, out) { this.ctx = ctx; this.out = out; this.nb = noiseBuf(ctx, 2.0, 7); }
  env(g, t, a, peak, d, sus = 0, rel = 0.05, len = 0) { const p = g.gain; p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak, t + a); if (len) { p.setTargetAtTime(sus * peak, t + a, d / 3); p.setValueAtTime(Math.max(0.0001, sus * peak), t + len); p.linearRampToValueAtTime(0, t + len + rel); } else p.exponentialRampToValueAtTime(0.0001, t + a + d); }
  tone(t, f, { type = 'sine', a = 0.005, d = 0.3, vol = 0.2, len = 0, sus = 0.6, rel = 0.08, f2 = null, glide = 0.1, lp = null, q = 1, pan = 0, detune = 0 } = {}) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune; if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + glide);
    let n = o; if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; fl.Q.value = q; o.connect(fl); n = fl; }
    const p = c.createStereoPanner(); p.pan.value = pan; n.connect(g); g.connect(p); p.connect(this.out); this.env(g, t, a, vol, d, sus, rel, len); o.start(t); o.stop(t + a + (len ? len + rel : d) + 0.05);
  }
  noise(t, dur, { type = 'bandpass', f = 1000, f2 = null, q = 1, vol = 0.2, a = 0.005, glide = null, pan = 0, shape = 'exp' } = {}) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.nb; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + (glide || dur));
    const g = c.createGain(), p = c.createStereoPanner(); p.pan.value = pan; s.connect(fl); fl.connect(g); g.connect(p); p.connect(this.out);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); if (shape === 'exp') g.gain.exponentialRampToValueAtTime(0.0001, t + dur); else { g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.linearRampToValueAtTime(0, t + dur); }
    s.start(t, (t * 0.37) % 1.5); s.stop(t + dur + 0.05);
  }
  kick(t, v = 0.9) { this.tone(t, 150, { f2: 42, glide: 0.12, d: 0.32, vol: v }); this.noise(t, 0.02, { type: 'highpass', f: 3000, vol: v * 0.15 }); }
  snare(t, v = 0.35) { this.noise(t, 0.16, { f: 1800, q: 0.7, vol: v }); this.tone(t, 200, { d: 0.08, vol: v * 0.6, type: 'triangle' }); }
  hat(t, v = 0.12, open = false) { this.noise(t, open ? 0.18 : 0.04, { type: 'highpass', f: 7500, vol: v }); }
  boom(t, v = 1) { this.tone(t, 90, { f2: 28, glide: 0.9, d: 1.8, vol: v }); this.noise(t, 1.4, { type: 'lowpass', f: 900, f2: 120, vol: v * 0.5 }); }
}

// ---------------- MUSIC ----------------
function music(s) {
  const B = 60 / 118; // bright theme tempo
  // --- A: bright bouncy town theme (0 – 19.1) ---
  const prog = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]]; // C G Am F
  for (let b = 0, t = 0.02; t < 19.05; b++, t = 0.02 + b * B) {
    const ch = prog[Math.floor(b / 4) % 4];
    s.kick(t, b % 2 ? 0.45 : 0.75); if (b % 4 === 1 || b % 4 === 3) s.snare(t, 0.22); s.hat(t + B / 2, 0.08); s.hat(t, 0.05);
    s.tone(t, midi(ch[0] - 12), { type: 'triangle', d: B * 0.8, vol: 0.32 });
    const arp = [ch[0] + 24, ch[1] + 24, ch[2] + 24, ch[1] + 24];
    for (let i = 0; i < 2; i++) s.tone(t + i * B / 2, midi(arp[(b * 2 + i) % 4]), { type: 'sine', d: 0.22, vol: 0.12, pan: i ? 0.3 : -0.3 });
    if (b % 8 === 0) for (const n of ch) s.tone(t, midi(n + 12), { type: 'sawtooth', a: 0.05, len: B * 3.6, d: 0.4, sus: 0.5, vol: 0.025, lp: 1400 });
  }
  // little melody hook
  const mel = [72, 74, 76, 79, 76, 74, 72, 67, 69, 72, 74, 72]; mel.forEach((m, i) => { s.tone(0.02 + i * B, midi(m), { type: 'square', d: 0.18, vol: 0.035, lp: 2600 }); s.tone(9.5 + i * B, midi(m), { type: 'square', d: 0.18, vol: 0.03, lp: 2600 }); });
  // --- B: mystery in the hallway (19.1 – 27.45) ---
  for (let i = 0; i < 4; i++) { const t = 19.1 + i * 0.34; s.tone(t, midi([57, 60, 64, 60][i] + 12), { type: 'triangle', d: 0.2, vol: 0.15 }); }
  s.tone(20.45, midi(33), { type: 'sawtooth', a: 0.4, len: 2.4, d: 1, sus: 0.8, vol: 0.06, lp: 400 }); // tension drone after everyone stops
  for (let i = 0; i < 6; i++) s.tone(21.6 + i * 0.6, midi([45, 45, 46, 45, 44, 45][i]), { type: 'triangle', d: 0.5, vol: 0.28 }); // slow-mo heavy steps theme
  s.boom(23.05, 0.8); for (const n of [57, 60, 64, 69]) s.tone(23.05, midi(n), { type: 'sawtooth', a: 0.01, len: 1.1, d: 0.5, sus: 0.4, vol: 0.05, lp: 2400 });
  for (let i = 0; i < 12; i++) { const t = 24.5 + i * 0.25; s.tone(t, midi([69, 72, 71, 68][i % 4] + 12), { type: 'sine', d: 0.2, vol: 0.06 }); } // music-box mystery
  // --- C: night sneaking (27.45 – 35) ---
  s.tone(27.45, midi(45), { type: 'sawtooth', a: 1.2, len: 4, d: 1, sus: 0.8, vol: 0.05, lp: 500, rel: 0.4 });
  for (let i = 0, t = 28.0; t < 31.55; i++, t = 28.0 + i * 0.3) s.tone(t, midi([57, 60, 64, 62, 60, 57, 55, 57][i % 8]), { type: 'triangle', d: 0.12, vol: 0.14 }); // tiptoe pizzicato
  s.tone(32.1, midi(70), { type: 'sawtooth', a: 0.005, d: 0.8, vol: 0.09, lp: 3000 }); s.tone(32.1, midi(71), { type: 'sawtooth', a: 0.005, d: 0.8, vol: 0.09, lp: 3000 }); s.boom(32.1, 0.5);
  for (let i = 0, t = 33.0; t < 35.0; i++, t = 33.0 + i * 0.3) s.tone(t, midi([57, 60, 64, 62][i % 4]), { type: 'triangle', d: 0.12, vol: 0.1 });
  // --- D: the lab (35 – 49.45) ---
  const LB = 60 / 124;
  for (let b = 0, t = 35.0; t < 49.4; b++, t = 35.0 + b * LB / 2) {
    const root = [45, 45, 41, 43][Math.floor(b / 16) % 4]; s.tone(t, midi(root - 12), { type: 'sawtooth', d: LB * 0.4, vol: 0.12, lp: 300 + 600 * ((b % 16) / 16) });
    if (t > 43.2) { if (b % 4 === 0) s.kick(t, 0.6); if (b % 8 === 4) s.snare(t, 0.2); s.hat(t, 0.05); }
    if (b % 2 === 0 && t > 36.4) s.tone(t, midi(root + 24 + [0, 3, 7, 10][(b / 2) % 4]), { type: 'sine', d: 0.25, vol: 0.05, pan: ((b / 2) % 2) ? 0.4 : -0.4 });
  }
  s.boom(36.45, 0.9); for (const n of [45, 52, 57, 60]) s.tone(36.45, midi(n), { type: 'sawtooth', a: 0.3, len: 2.0, d: 1, sus: 0.6, vol: 0.04, lp: 1500, rel: 1 });
  s.boom(41.96, 0.8); for (const n of [44, 51, 56, 59]) s.tone(41.96, midi(n), { type: 'sawtooth', a: 0.02, len: 1.0, d: 0.6, sus: 0.5, vol: 0.06, lp: 2000, rel: 0.5 });
  s.boom(45.9, 0.6);
  // --- E: relief when the officer arrives (49.45 – 52.8) ---
  for (const [t, ch] of [[49.45, [53, 57, 60, 65]], [51.1, [48, 55, 60, 64]]]) for (const n of ch) s.tone(t, midi(n), { type: 'sawtooth', a: 0.15, len: 1.5, d: 0.6, sus: 0.7, vol: 0.045, lp: 1800, rel: 0.2 });
  for (let i = 0; i < 8; i++) s.tone(49.6 + i * 0.4, midi([65, 69, 72, 77, 72, 69, 72, 76][i]), { type: 'triangle', d: 0.25, vol: 0.09 });
  // --- record scratch -> awkward comedy (52.8 – 57.25) ---
  for (let i = 0; i < 9; i++) s.tone(53.5 + i * 0.42, midi([43, 43, 47, 43, 50, 47, 43, 42, 43][i]), { type: 'square', d: 0.16, vol: 0.06, lp: 900 }); // bassoon-ish oompah
  // --- F: suspense riser + big reveal (57.25 – 64.5) ---
  s.tone(57.3, midi(40), { type: 'sawtooth', f2: midi(64), glide: 2.8, a: 0.2, len: 2.6, d: 1, sus: 1, vol: 0.06, lp: 1800, rel: 0.1 });
  s.noise(57.3, 2.8, { f: 400, f2: 6000, glide: 2.8, q: 2, vol: 0.12, a: 2.5, shape: 'lin' });
  s.boom(60.1, 1.1); for (const n of [36, 48, 55, 60, 63, 67]) s.tone(60.1, midi(n), { type: 'sawtooth', a: 0.01, len: 2.2, d: 0.8, sus: 0.5, vol: 0.05, lp: 2600, rel: 0.6 });
  for (let b = 0; b < 8; b++) { const t = 60.1 + b * 0.31; s.kick(t, 0.7); if (b % 2) s.snare(t, 0.3); }
  for (const n of [60, 64, 67, 72]) s.tone(64.05, midi(n), { type: 'square', a: 0.005, d: 0.4, vol: 0.05, lp: 3000 }); // freeze-frame "ta-da"
}

// ---------------- SFX ----------------
function sfx(s) {
  const steps = (t0, t1, dt, v = 0.18, f = 900, pan = 0) => { for (let t = t0, i = 0; t < t1; t += dt, i++) s.noise(t, 0.07, { type: 'bandpass', f: f * (i % 2 ? 1 : 0.85), q: 1.2, vol: v, pan: pan + (i % 2 ? 0.1 : -0.1) }); };
  const whoosh = (t, d = 0.35, v = 0.25) => s.noise(t, d, { f: 300, f2: 2500, glide: d, q: 0.8, vol: v, a: d * 0.6, shape: 'lin' });
  const pop = (t, v = 0.3) => { s.tone(t, 500, { f2: 1600, glide: 0.06, d: 0.12, vol: v, type: 'square', lp: 4000 }); s.noise(t, 0.05, { type: 'highpass', f: 4000, vol: v * 0.6 }); };
  // ambience
  s.noise(0, 19.1, { type: 'bandpass', f: 600, q: 0.4, vol: 0.02, a: 0.5, shape: 'lin' }); // town air
  for (const t of [0.2, 1.0]) whoosh(t, 0.7, 0.18); // aerial dive
  for (let t = 1.2; t < 5; t += 0.9) s.tone(t, 2200 + (t * 300 % 500), { type: 'sine', d: 0.25, vol: 0.02, f2: 3000, glide: 0.05 }); // heart shimmer
  steps(1.7, 2.9, 0.32, 0.08); steps(5.2, 6.4, 0.3, 0.12, 800);
  s.tone(6.4, 400, { f2: 1700, glide: 0.4, d: 0.5, vol: 0.12, type: 'sine' }); // slide whistle slip
  whoosh(6.6, 0.25, 0.22); whoosh(6.85, 0.25, 0.22);
  pop(7.15, 0.32); s.noise(7.3, 0.45, { type: 'lowpass', f: 1400, f2: 200, vol: 0.4 }); // heart pop + poof
  for (let i = 0; i < 4; i++) s.tone(7.35 + i * 0.05, 1200 - i * 200, { type: 'square', d: 0.06, vol: 0.05, lp: 3000 }); // pixel break
  [60, 64, 67, 72, 76].forEach((m, i) => s.tone(8.2 + i * 0.06, midi(m + 12), { type: 'square', d: 0.15, vol: 0.06, lp: 5000 })); // respawn arpeggio
  s.noise(8.2, 0.6, { f: 2000, f2: 8000, q: 3, vol: 0.06 });
  steps(9.3, 10.25, 0.3, 0.12, 800);
  s.tone(10.3, 320, { f2: 200, glide: 0.25, d: 0.3, vol: 0.05, type: 'triangle' }); // Alex "huh"
  // city craziness
  s.noise(11.3, 0.8, { type: 'bandpass', f: 500, q: 0.5, vol: 0.06 }); // roof wind
  steps(11.3, 12.0, 0.15, 0.1, 1000);
  s.noise(12.0, 1.3, { f: 200, f2: 3000, glide: 1.3, q: 1, vol: 0.22, a: 1.0, shape: 'lin' }); // falling whoosh
  for (const t of [13.3, 14.9]) { s.tone(t, 180, { f2: 420, glide: 0.25, d: 0.5, vol: 0.35, type: 'sine' }); s.tone(t + 0.02, 90, { f2: 60, glide: 0.2, d: 0.3, vol: 0.4 }); } // boing
  steps(14.8, 16.4, 0.34, 0.12); steps(18.0, 19.1, 0.34, 0.1);
  s.noise(15.75, 0.55, { type: 'bandpass', f: 3200, q: 6, vol: 0.12 }); // tyre screech
  for (const f of [392, 494]) s.tone(16.3, f, { type: 'square', a: 0.01, len: 0.55, d: 0.2, sus: 1, vol: 0.06, lp: 1800, rel: 0.05 }); // horn
  for (const f of [392, 494]) s.tone(16.95, f, { type: 'square', a: 0.01, len: 0.18, d: 0.1, sus: 1, vol: 0.05, lp: 1800, rel: 0.05 });
  s.tone(18.15, 700, { f2: 300, glide: 0.4, d: 0.45, vol: 0.06, type: 'sine' }); // disbelief whistle down
  // hallway
  s.noise(19.1, 1.4, { type: 'bandpass', f: 800, q: 0.6, vol: 0.05, shape: 'lin' }); // chatter bed
  for (let i = 0; i < 10; i++) s.tone(19.15 + i * 0.13, 300 + (i * 97) % 400, { type: 'triangle', d: 0.1, vol: 0.02 });
  steps(19.1, 20.45, 0.18, 0.07, 1300);
  s.tone(20.55, 70, { f2: 110, glide: 0.5, type: 'sawtooth', d: 0.6, vol: 0.05, lp: 700 }); s.noise(20.55, 0.6, { f: 500, q: 8, vol: 0.06 }); // door creak
  for (let t = 21.1; t < 27.4; t += 0.6) s.noise(t, 0.12, { type: 'lowpass', f: 500, vol: 0.2 }); // Max's slow heavy steps
  // night
  s.noise(27.45, 7.6, { type: 'bandpass', f: 380, f2: 700, glide: 7.6, q: 0.7, vol: 0.1, a: 1.0, shape: 'lin' }); // wind
  for (let i = 0; i < 12; i++) s.tone(27.6 + i * 0.62, 4200, { type: 'sine', d: 0.05, vol: 0.012 }); // crickets
  steps(28.9, 31.45, 0.4, 0.05, 700); steps(32.95, 33.85, 0.4, 0.05, 700);
  s.noise(31.6, 0.05, { type: 'highpass', f: 2500, vol: 0.7 }); s.noise(31.62, 0.18, { f: 1400, q: 2, vol: 0.4 }); // stick snap
  whoosh(32.1, 0.22, 0.25); // Max turns
  s.noise(33.0, 0.5, { f: 900, q: 0.6, vol: 0.12 }); // bush rustle
  s.tone(34.2, 60, { f2: 95, glide: 0.8, type: 'sawtooth', d: 0.9, vol: 0.06, lp: 600 }); s.noise(34.2, 0.8, { f: 420, q: 10, vol: 0.08 }); // trapdoor creak
  // lab
  for (let t = 35.0; t < 36.45; t += 0.2) s.noise(t, 0.08, { f: 2200, q: 4, vol: 0.12 }); // metal stairs
  s.tone(35.0, 55, { type: 'sawtooth', a: 1, len: 28, d: 1, sus: 1, vol: 0.035, lp: 220, rel: 0.5 }); s.tone(35.0, 110.5, { type: 'sine', a: 1, len: 28, d: 1, sus: 1, vol: 0.02, rel: 0.5 }); // machinery hum
  for (let t = 35.5; t < 49.4; t += 0.7) s.noise(t, 0.25, { type: 'bandpass', f: 180, q: 2, vol: 0.05 }); // pumps
  for (let t = 36.6; t < 49.4; t += 1.37) s.tone(t, 1760, { type: 'sine', d: 0.06, vol: 0.025 }); // lab blips
  s.noise(36.45, 0.8, { f: 300, f2: 4000, q: 1, vol: 0.12, glide: 0.8 });
  for (let t = 43.25; t < 44.75; t += 0.25) s.tone(t, 1320, { type: 'square', d: 0.05, vol: 0.03, lp: 3000 }); // monitor beeps
  s.tone(44.9, 880, { type: 'square', d: 0.25, vol: 0.05, lp: 3000 }); s.tone(45.1, 660, { type: 'square', d: 0.3, vol: 0.05, lp: 3000 });
  pop(45.0, 0.25);
  s.tone(45.65, 1800, { f2: 200, glide: 0.9, d: 1.0, vol: 0.08, type: 'sine' }); s.noise(45.65, 0.9, { f: 3000, f2: 600, q: 3, vol: 0.06, glide: 0.9 }); // energy travels the tube
  s.tone(46.5, 300, { f2: 90, glide: 0.3, d: 0.4, vol: 0.12, type: 'square', lp: 1200 }); // collected!
  [[1209, 697], [1336, 941], [1209, 697]].forEach(([a, b], i) => { s.tone(47.6 + i * 0.22, a, { d: 0.14, vol: 0.06 }); s.tone(47.6 + i * 0.22, b, { d: 0.14, vol: 0.06 }); }); // dialing 9-1-1
  for (const t of [48.35, 48.95]) { s.tone(t, 440, { type: 'sine', a: 0.01, len: 0.4, d: 0.1, sus: 1, vol: 0.05, rel: 0.05 }); s.tone(t, 480, { type: 'sine', a: 0.01, len: 0.4, d: 0.1, sus: 1, vol: 0.05, rel: 0.05 }); } // ringing
  steps(49.45, 52.05, 0.36, 0.2, 500);
  // record scratch
  s.noise(52.62, 0.38, { f: 900, f2: 3800, glide: 0.12, q: 4, vol: 0.55, a: 0.01 }); s.noise(52.76, 0.22, { f: 3800, f2: 600, glide: 0.2, q: 4, vol: 0.5, a: 0.01 });
  steps(57.25, 59.85, 0.22, 0.06, 1800); // tiny steps
  for (let i = 0; i < 3; i++) s.tone(57.6 + i * 0.7, 1500 + i * 200, { type: 'sine', d: 0.12, vol: 0.03 }); // teddy squeak
  s.noise(60.1, 1.0, { f: 300, f2: 5000, q: 1, vol: 0.12, glide: 1.0 });
  s.tone(62.6, 1600, { f2: 180, glide: 0.6, d: 0.7, vol: 0.09, type: 'sine' }); // cartoon fall
  s.tone(63.0, 120, { f2: 50, glide: 0.15, d: 0.35, vol: 0.5 }); s.noise(63.0, 0.25, { type: 'lowpass', f: 800, vol: 0.35 }); // thud
  s.tone(64.05, 2400, { type: 'sine', d: 0.4, vol: 0.04 }); s.noise(64.05, 0.08, { type: 'highpass', f: 5000, vol: 0.2 }); // camera snap (freeze frame)
  // whip-pan whooshes on scene changes
  for (const t of [5.15, 11.2, 14.75, 19.0, 27.35, 34.9, 43.15, 49.35, 57.2]) whoosh(t - 0.1, 0.3, 0.16);
}

export async function renderStems(T, sr = SR) {
  const mk = async (fn) => { const ctx = new OfflineAudioContext(2, Math.ceil(T * sr), sr); const bus = ctx.createGain(); const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; bus.connect(comp); comp.connect(ctx.destination); fn(new Synth(ctx, bus)); return ctx.startRendering(); };
  return { music: await mk(music), sfx: await mk(sfx) };
}
export function wavBase64(buf) {
  const ch = buf.numberOfChannels, n = buf.length, dv = new DataView(new ArrayBuffer(44 + n * ch * 2)); const w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true); dv.setUint32(24, buf.sampleRate, true); dv.setUint32(28, buf.sampleRate * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * ch * 2, true);
  const d = [...Array(ch)].map((_, i) => buf.getChannelData(i)); let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { dv.setInt16(o, Math.max(-1, Math.min(1, d[c][i])) * 32767, true); o += 2; }
  const u8 = new Uint8Array(dv.buffer); let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s);
}
