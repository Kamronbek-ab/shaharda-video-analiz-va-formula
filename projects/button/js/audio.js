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
  const chordPad = (t, notes, len, vol = 0.03, lp = 1400) => { for (const n of notes) s.tone(t, midi(n), { type: 'sawtooth', a: 0.08, len, d: 0.4, sus: 0.6, vol, lp, rel: 0.3 }); };
  // A: curious, bouncy town theme (0 – 7.85), stops dead on "NEVER PRESS IT"
  const B = 60 / 112, prog = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]];
  for (let b = 0, t = 0.05; t < 5.5; b++, t = 0.05 + b * B) { const ch = prog[Math.floor(b / 2) % 4];
    s.kick(t, b % 2 ? 0.4 : 0.65); if (b % 2) s.snare(t, 0.18); s.hat(t + B / 2, 0.07);
    s.tone(t, midi(ch[0] - 12), { type: 'triangle', d: B * 0.8, vol: 0.3 }); for (let i = 0; i < 2; i++) s.tone(t + i * B / 2, midi(ch[(b + i) % 3] + 24), { type: 'square', d: 0.14, vol: 0.03, lp: 2600, pan: i ? 0.3 : -0.3 }); }
  [72, 74, 76, 79, 76, 72, 74, 71].forEach((m, i) => s.tone(0.05 + i * B, midi(m), { type: 'sine', d: 0.3, vol: 0.06 }));
  chordPad(5.6, [45, 48, 52], 2.2, 0.035, 800); s.tone(5.6, midi(33), { type: 'sawtooth', a: 0.3, len: 2.2, d: 1, sus: 0.9, vol: 0.07, lp: 300 });
  for (const t of [5.9, 6.62, 7.37]) { s.boom(t, 0.55); s.tone(t, midi(57), { type: 'sawtooth', d: 0.5, vol: 0.06, lp: 1800 }); }
  // B: flashback music box (7.85 – 14.6)
  const mb = [76, 79, 84, 79, 77, 81, 84, 81, 76, 79, 83, 79, 74, 77, 81, 77]; for (let i = 0; i < 26; i++) { const t = 7.9 + i * 0.3; if (t > 12.25) break; s.tone(t, midi(mb[i % 16]), { type: 'sine', d: 0.5, vol: 0.07 }); s.tone(t, midi(mb[i % 16] + 12), { type: 'sine', d: 0.2, vol: 0.015 }); }
  chordPad(7.9, [52, 55, 60], 4.2, 0.02, 900);
  s.tone(12.3, midi(40), { type: 'sawtooth', a: 0.2, len: 1.1, d: 1, sus: 0.9, vol: 0.06, lp: 600 }); // dread
  for (let i = 0; i < 6; i++) s.tone(13.7 + i * 0.16, midi([69, 68, 67, 66, 65, 64][i]), { type: 'triangle', d: 0.3, vol: 0.06 }); // sad descent
  // C: hip-hop swagger for Jake (15.85 – 22.3)
  const HB = 60 / 96;
  for (let b = 0, t = 15.9; t < 22.25; b++, t = 15.9 + b * HB / 2) { const st = b % 8;
    if (st === 0 || st === 3 || st === 5) s.kick(t, 0.75); if (st === 2 || st === 6) s.snare(t, 0.3); s.hat(t, 0.06); if (b % 2) s.hat(t + HB / 4, 0.04);
    if (b % 4 === 0) s.tone(t, midi([41, 41, 43, 39][Math.floor(b / 8) % 4]), { type: 'sawtooth', d: HB * 1.6, vol: 0.12, lp: 400 }); }
  [[17.3, 84], [17.6, 82], [17.9, 79], [19.6, 86], [20.0, 91]].forEach(([t, m]) => s.tone(t, midi(m), { type: 'square', d: 0.15, vol: 0.03, lp: 3000 }));
  // D: sneaky whisper (22.3 – 27.3)
  for (let i = 0, t = 22.35; t < 27.2; i++, t = 22.35 + i * 0.32) s.tone(t, midi([45, 48, 52, 51, 50, 48, 47, 48][i % 8]), { type: 'triangle', d: 0.14, vol: i % 2 ? 0.08 : 0.12 });
  s.tone(24.9, midi(81), { type: 'sine', a: 0.3, len: 1.4, d: 0.5, sus: 0.7, vol: 0.03 });
  // E: night tension (27.3 – 31.6), then silence in the black
  s.tone(27.35, midi(38), { type: 'sawtooth', a: 1.5, len: 3.8, d: 1, sus: 0.9, vol: 0.06, lp: 380, rel: 0.4 });
  for (let i = 0; i < 18; i++) { const t = 27.4 + i * 0.235; if (t > 31.5) break; s.tone(t, midi(62 + (i % 2)), { type: 'sine', d: 0.16, vol: 0.02 + i * 0.002 }); }
  s.tone(31.4, midi(26), { type: 'sawtooth', a: 0.01, len: 0.2, d: 0.5, sus: 0.6, vol: 0.12, lp: 200 }); s.boom(31.42, 0.8);
  s.tone(32.2, midi(30), { type: 'sine', a: 1.2, len: 2.2, d: 1, sus: 0.8, vol: 0.06, rel: 0.4 }); // deep void hum
  // F: cheesy lounge / elevator muzak in the waiting room (34.8 – 55.6)
  const LB = 60 / 104, lp = [[53, 57, 60, 64], [50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59]];
  for (let b = 0, t = 34.9; t < 55.55; b++, t = 34.9 + b * LB) { const ch = lp[Math.floor(b / 4) % 4]; if (t > 42.55 && t < 43.7) continue; if (t > 47.85 && t < 51.0) continue;
    s.tone(t, midi(ch[0] - 24), { type: 'triangle', d: LB * 0.9, vol: 0.2 }); if (b % 2 === 0) s.tone(t + LB * 0.5, midi(ch[0] - 17), { type: 'triangle', d: LB * 0.4, vol: 0.12 });
    s.hat(t, 0.03); s.hat(t + LB * 0.66, 0.02); for (const n of ch) s.tone(t + LB * 0.5, midi(n), { type: 'sine', d: 0.25, vol: 0.022 }); }
  const lm = [76, 74, 72, 71, 72, 69, 67, 69, 72, 76, 74, 71]; lm.forEach((m, i) => { s.tone(36.0 + i * LB, midi(m), { type: 'sine', d: 0.4, vol: 0.05 }); s.tone(36.0 + i * LB, midi(m + 12), { type: 'sine', d: 0.2, vol: 0.012 }); });
  s.boom(41.25, 0.9); chordPad(41.25, [50, 54, 57, 62], 1.2, 0.05, 2600); // the reveal sting
  s.tone(48.3, midi(67), { type: 'triangle', d: 0.4, vol: 0.12 }); s.tone(48.7, midi(66), { type: 'triangle', d: 0.4, vol: 0.12 }); s.tone(49.1, midi(65), { type: 'triangle', d: 0.4, vol: 0.12 }); s.tone(49.5, midi(64), { type: 'triangle', a: 0.02, len: 0.9, d: 0.5, sus: 0.8, vol: 0.12, f2: midi(62), glide: 0.9 }); // sad trombone
  // G: suspense + the big reveal (55.6 – 63.4)
  s.tone(55.7, midi(36), { type: 'sawtooth', a: 0.05, len: 5.2, d: 1, sus: 0.9, vol: 0.08, lp: 500, rel: 0.2 });
  for (let i = 0; i < 20; i++) { const t = 58.4 + i * (0.13 - i * 0.003); if (t > 60.9) break; s.tone(t, midi(60 + i), { type: 'square', d: 0.08, vol: 0.02 + i * 0.002, lp: 3000 }); } // riser
  s.noise(59.4, 1.5, { type: 'bandpass', f: 400, f2: 6000, glide: 1.5, q: 1.5, vol: 0.12, a: 1.4, shape: 'lin' });
  s.boom(61.0, 1.2); s.kick(61.0, 1); chordPad(61.0, [36, 43, 48, 51, 55], 1.7, 0.06, 1800); s.boom(62.24, 0.8);
  // H: comedic outro (63.5 – 70.5)
  s.tone(66.75, midi(55), { type: 'triangle', d: 0.4, vol: 0.13 }); s.tone(67.15, midi(54), { type: 'triangle', d: 0.4, vol: 0.13 }); s.tone(67.55, midi(53), { type: 'triangle', a: 0.02, len: 0.7, d: 0.5, sus: 0.8, vol: 0.13, f2: midi(51), glide: 0.7 });
  for (let b = 0, t = 68.0; t < 69.7; b++, t = 68.0 + b * 0.25) { s.tone(t, midi([60, 64, 67, 72, 67, 64, 60][b % 7]), { type: 'square', d: 0.12, vol: 0.04, lp: 2600 }); if (b % 2 === 0) s.kick(t, 0.4); } // 8-bit game jingle
  chordPad(69.75, [60, 64, 67, 72], 0.7, 0.05, 3000); [72, 76, 79, 84].forEach((m, i) => s.tone(69.75 + i * 0.07, midi(m), { type: 'square', d: 0.3, vol: 0.05, lp: 3500 }));
}

// ---------------- SFX ----------------
function sfx(s) {
  const steps = (t0, t1, dt, v = 0.16, f = 900, pan = 0) => { for (let t = t0, i = 0; t < t1; t += dt, i++) s.noise(t, 0.07, { type: 'bandpass', f: f * (i % 2 ? 1 : 0.85), q: 1.2, vol: v, pan: pan + (i % 2 ? 0.1 : -0.1) }); };
  const whoosh = (t, d = 0.35, v = 0.25) => s.noise(t, d, { f: 300, f2: 2500, glide: d, q: 0.8, vol: v, a: d * 0.6, shape: 'lin' });
  const click = (t, v = 0.5) => { s.noise(t, 0.03, { type: 'highpass', f: 2500, vol: v }); s.tone(t, 1800, { type: 'square', d: 0.03, vol: v * 0.3, lp: 5000 }); s.tone(t + 0.04, 900, { type: 'square', d: 0.03, vol: v * 0.2, lp: 4000 }); };
  const beat = (t, v = 0.5) => { s.tone(t, 60, { f2: 38, glide: 0.1, d: 0.18, vol: v }); s.tone(t + 0.18, 55, { f2: 36, glide: 0.1, d: 0.2, vol: v * 0.75 }); };
  const teleport = (t, v = 0.3) => { s.tone(t, 200, { f2: 2400, glide: 0.6, d: 0.8, vol: v * 0.5, type: 'sawtooth', lp: 3000 }); for (let i = 0; i < 10; i++) s.tone(t + 0.3 + i * 0.04, 800 + i * 220, { type: 'sine', d: 0.15, vol: v * 0.25 }); s.noise(t + 0.5, 0.6, { type: 'bandpass', f: 1500, f2: 7000, vol: v * 0.6 }); };
  // S1 town: ambience, birds, traffic, footsteps, heartbeat
  s.noise(0, 7.8, { type: 'bandpass', f: 500, q: 0.4, vol: 0.03, a: 0.5, shape: 'lin' }); whoosh(0.1, 1.2, 0.25); whoosh(1.4, 0.8, 0.2);
  for (let t = 0.6; t < 5; t += 0.83) { s.tone(t, 3200, { f2: 4200, glide: 0.06, d: 0.08, vol: 0.03, type: 'sine' }); s.tone(t + 0.1, 3600, { f2: 2900, glide: 0.06, d: 0.08, vol: 0.025 }); }
  steps(2.2, 4.4, 0.31, 0.14); for (const t of [5.9, 6.62, 7.37]) beat(t, 0.7); whoosh(5.5, 0.3, 0.2);
  // S2 living room: clock tick, TV, click, teleport, remote spin
  for (let t = 7.9; t < 12.2; t += 0.5) s.noise(t, 0.02, { type: 'highpass', f: 5000, vol: 0.06 });
  s.noise(7.9, 4.2, { type: 'bandpass', f: 1200, q: 2, vol: 0.012, shape: 'lin' }); // TV murmur
  click(11.95, 0.6); s.tone(12.05, 880, { type: 'sine', d: 0.4, vol: 0.06 }); s.tone(12.3, 120, { f2: 800, glide: 0.75, d: 0.9, vol: 0.12, type: 'sawtooth', lp: 1500 }); // charging hum
  teleport(12.9, 0.45); s.noise(13.05, 0.5, { type: 'lowpass', f: 2400, f2: 300, vol: 0.4 });
  for (let i = 0; i < 10; i++) s.noise(13.1 + i * 0.07, 0.05, { type: 'bandpass', f: 2200 - i * 120, q: 3, vol: 0.06 }); // spinning remote
  s.noise(14.0, 0.05, { type: 'bandpass', f: 600, vol: 0.2 }); // remote lands
  // S3 police stamp, school ambience, car
  s.noise(14.7, 1.1, { type: 'bandpass', f: 800, q: 0.5, vol: 0.02, shape: 'lin' }); s.kick(15.1, 0.5); s.noise(15.1, 0.08, { type: 'lowpass', f: 900, vol: 0.4 });
  s.noise(15.85, 6.4, { type: 'bandpass', f: 1400, q: 0.7, vol: 0.03, a: 0.4, shape: 'lin' }); // kids chatter
  s.tone(17.1, 70, { f2: 160, glide: 1.0, d: 1.4, vol: 0.2, type: 'sawtooth', lp: 700 }); s.tone(17.2, 140, { f2: 320, glide: 0.9, d: 1.2, vol: 0.08, type: 'sawtooth', lp: 1200 }); // engine roar
  s.noise(17.6, 0.9, { type: 'bandpass', f: 3000, f2: 1600, q: 6, vol: 0.18 }); // brake screech
  s.noise(18.95, 0.7, { type: 'highpass', f: 3000, f2: 800, vol: 0.12 }); s.tone(19.0, 300, { f2: 600, glide: 0.6, d: 0.7, vol: 0.05, type: 'sine' }); // hydraulic door
  steps(19.4, 20.7, 0.33, 0.14, 1000);
  for (let i = 0; i < 5; i++) s.tone(20.0 + i * 0.05, 2800 + i * 400, { type: 'sine', d: 0.35, vol: 0.07 }); // bling
  for (let i = 0; i < 24; i++) s.noise(20.85 + i * 0.06, 0.04, { type: 'bandpass', f: 3500, q: 2, vol: 0.05 }); // cash rain
  s.noise(21.3, 0.8, { type: 'bandpass', f: 900, f2: 500, q: 0.6, vol: 0.12, a: 0.1 }); // crowd gasp "ooooh"
  // S4 steps, whisper hush
  steps(22.3, 23.6, 0.32, 0.12, 950); s.noise(24.85, 0.5, { type: 'highpass', f: 4000, vol: 0.06, a: 0.2, shape: 'lin' });
  s.tone(26.4, 110, { f2: 60, glide: 0.8, d: 0.9, vol: 0.2 }); whoosh(26.3, 0.4, 0.2);
  // S5 bedroom: crickets, lock click, curtains, heartbeat accelerating, press click, power-down
  for (let t = 27.4; t < 31.5; t += 0.4) { s.tone(t, 4400, { type: 'sine', d: 0.04, vol: 0.012 }); s.tone(t + 0.06, 4400, { type: 'sine', d: 0.04, vol: 0.012 }); }
  click(28.35, 0.55); s.noise(28.4, 0.05, { type: 'bandpass', f: 1800, vol: 0.25 }); s.noise(28.95, 0.6, { type: 'bandpass', f: 2400, f2: 900, q: 0.6, vol: 0.1, a: 0.2, shape: 'lin' });
  for (let i = 0, t = 29.7; t < 31.35; i++) { beat(t, 0.4 + i * 0.05); t += 0.6 - i * 0.07; }
  click(31.4, 0.8); s.tone(31.45, 900, { f2: 40, glide: 0.5, d: 0.7, vol: 0.2, type: 'sawtooth', lp: 2000 });
  for (const t of [32.6, 33.4, 34.2]) beat(t, 0.3);
  // S6 waiting room ambience
  s.noise(34.8, 20.8, { type: 'bandpass', f: 700, q: 0.4, vol: 0.035, a: 0.6, shape: 'lin' });
  for (let i = 0; i < 40; i++) { const t = 35.2 + i * 0.5 + (i % 3) * 0.11; if (t > 55.5) break; s.tone(t, [988, 1319, 1568, 784][i % 4], { type: 'square', d: 0.05, vol: 0.012, lp: 3000, pan: (i % 5) / 2.5 - 0.8 }); } // distant game bleeps
  s.noise(37.5, 0.12, { type: 'lowpass', f: 600, vol: 0.12 }); s.noise(37.9, 0.12, { type: 'lowpass', f: 600, vol: 0.1 }); // munch
  for (let i = 0; i < 10; i++) s.noise(38.0 + i * 0.06, 0.03, { type: 'highpass', f: 3000, vol: 0.05 }); // button mashing
  steps(38.6, 40.9, 0.31, 0.12, 1100);
  // S7
  s.noise(42.95, 0.25, { type: 'bandpass', f: 1500, vol: 0.3 }); s.noise(43.05, 0.15, { type: 'bandpass', f: 900, vol: 0.2 }); // controller clatter
  steps(43.05, 43.75, 0.12, 0.18, 1000); for (let i = 0; i < 8; i++) s.tone(43.75 + i * 0.12, 220 + (i % 2) * 60, { type: 'triangle', d: 0.08, vol: 0.06 }); // shaking wobble
  s.tone(48.5, 2600, { type: 'sine', d: 0.25, vol: 0.05 }); // glasses glint
  // S8 lights go out, screen powers on, hits
  s.kick(55.7, 0.6); s.noise(55.7, 0.15, { type: 'lowpass', f: 400, vol: 0.4 }); s.tone(55.95, 50, { f2: 400, glide: 0.8, d: 1.2, vol: 0.2, type: 'sawtooth', lp: 900 }); s.noise(55.95, 0.6, { type: 'highpass', f: 6000, vol: 0.05 });
  s.tone(56.0, 15750 / 2, { type: 'sine', d: 1.4, vol: 0.006 }); for (const t of [57.4, 58.4, 59.2, 60.2]) { s.tone(t, 1200, { type: 'square', d: 0.06, vol: 0.05, lp: 3000 }); }
  for (const t of [61.0, 62.24]) beat(t, 0.6);
  // S9 phone notification, wah, controller, collapse, freeze
  s.tone(63.6, 1318, { type: 'sine', d: 0.25, vol: 0.12 }); s.tone(63.75, 1760, { type: 'sine', d: 0.35, vol: 0.12 }); for (let i = 0; i < 6; i++) s.noise(63.6 + i * 0.09, 0.06, { type: 'bandpass', f: 180, q: 3, vol: 0.12 }); // ding + buzz
  s.noise(64.3, 0.15, { type: 'highpass', f: 3000, vol: 0.06 });
  s.tone(66.6, 3000, { f2: 2000, glide: 0.4, d: 0.5, vol: 0.02, type: 'sine' }); // cricket-silence
  s.noise(68.2, 0.08, { type: 'bandpass', f: 900, vol: 0.12 }); whoosh(68.9, 0.4, 0.28);
  s.kick(69.3, 0.9); s.tone(69.35, 180, { f2: 520, glide: 0.25, d: 0.35, vol: 0.12, type: 'sine' }); s.noise(69.3, 0.3, { type: 'lowpass', f: 600, vol: 0.4 }); // flop + boing
  s.tone(69.75, 2400, { type: 'sine', d: 0.4, vol: 0.04 }); s.noise(69.75, 0.08, { type: 'highpass', f: 5000, vol: 0.2 }); // freeze snap
  for (const t of [7.85, 14.65, 15.85, 22.3, 27.3, 42.6, 53.6, 63.5]) whoosh(t - 0.12, 0.3, 0.14);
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
