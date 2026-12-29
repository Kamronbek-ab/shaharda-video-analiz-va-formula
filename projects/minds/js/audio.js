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
const SLAP = 44.90;
function music(s) {
  const pluck = (t, m, v = 0.07) => s.tone(t, midi(m), { type: 'triangle', d: 0.22, vol: v });
  const bass = (t, m, v = 0.1) => s.tone(t, midi(m), { type: 'sine', d: 0.3, vol: v });
  // quirky small-town theme in G, 0.5 s beats, with a "mind-reading" shimmer
  const prog = [[43, [67, 71, 74]], [48, [67, 72, 76]], [50, [66, 69, 74]], [43, [67, 71, 74]]];
  const mel = [74, 76, 79, 76, 74, 71, 72, 74, 76, 74, 72, 69, 71, 72, 74, 67];
  const groove = (t0, t1, v = 1, drums = true) => { for (let t = t0, i = 0; t < t1 - 0.05; t += 0.5, i++) { const [b, ch] = prog[Math.floor(i / 4) % 4];
    bass(t, b, 0.1 * v); if (i % 2) bass(t + 0.25, b + 7, 0.06 * v); pluck(t + 0.25, ch[i % 3], 0.04 * v); s.tone(t, midi(mel[i % 16]), { type: 'triangle', d: 0.25, vol: 0.05 * v });
    if (i % 4 === 0) s.tone(t, midi(ch[2] + 12), { type: 'sine', d: 0.9, vol: 0.02 * v });
    if (drums) { if (i % 2 === 0) s.kick(t, 0.3 * v); else s.snare(t, 0.1 * v); s.hat(t + 0.25, 0.04 * v); } } };
  groove(0.2, 4.8, 0.85);
  for (let t = 4.92, i = 0; t < 7.2; t += 0.55, i++) { s.kick(t, 0.6); s.boom(t, 0.15); for (const n of [55, 59, 62]) s.tone(t, midi(n), { type: 'sawtooth', d: 0.3, vol: 0.02, lp: 2200 }); } // the chant
  groove(7.4, 28.6, 0.8);
  // the girl: dreamy romance
  for (let t = 28.7, i = 0; t < SLAP - 0.05; t += 0.75, i++) { const ch = [[67, 71, 74], [64, 67, 71], [60, 64, 67], [62, 66, 69]][Math.floor(i / 2) % 4]; for (const n of ch) s.tone(t, midi(n), { type: 'sine', a: 0.1, len: 0.6, d: 0.3, sus: 0.7, vol: 0.025 }); bass(t, ch[0] - 24, 0.08); s.tone(t + 0.37, midi(ch[2] + 12), { type: 'triangle', d: 0.4, vol: 0.03 }); }
  for (const [k, m] of [[0, 79], [1, 83], [2, 86]]) s.tone(40.4 + k * 0.12, midi(m), { type: 'sine', d: 0.8, vol: 0.05 }); // "yes" sparkle
  // slap: everything stops; record scratch
  s.noise(SLAP + 1.2, 0.35, { type: 'bandpass', f: 3000, f2: 300, q: 2, vol: 0.12 });
  // scream + chase
  for (let t = 50.3; t < 51.6; t += 0.12) s.tone(t, midi(76 + (Math.floor(t * 8) % 2) * 3), { type: 'square', d: 0.1, vol: 0.02, lp: 3000 });
  groove(51.7, 55.6, 0.8);
  for (let t = 55.7, i = 0; t < 57.6; t += 0.55, i++) { s.kick(t, 0.6); s.boom(t, 0.15); for (const n of [55, 59, 62]) s.tone(t, midi(n), { type: 'sawtooth', d: 0.3, vol: 0.02, lp: 2200 }); }
  groove(57.7, 59.9, 0.6);
}
function sfx(s) {
  const step = (t, v = 0.05) => s.noise(t, 0.06, { type: 'bandpass', f: 600, q: 1.2, vol: v });
  const shimmer = (t) => { for (let i = 0; i < 6; i++) s.tone(t + i * 0.05, 2000 + i * 300, { type: 'sine', d: 0.4, vol: 0.02 }); };
  for (const t of [0.6, 7.7, 11.6, 14.6, 18.7, 38.1, 47.9]) shimmer(t); // a mind gets read
  for (let i = 0; i < 4; i++) s.noise(4.92 + i * 0.55, 0.3, { type: 'bandpass', f: 900, q: 0.6, vol: 0.08 }); // crowd shouts
  s.tone(7.5, 1600, { type: 'sine', d: 0.5, vol: 0.05 }); s.tone(7.65, 1250, { type: 'sine', d: 0.5, vol: 0.05 }); // shop bell
  for (let t = 8.0; t < 10.0; t += 0.32) step(t);
  s.tone(9.9, 2093, { type: 'sine', d: 0.6, vol: 0.05 });
  for (let t = 11.3; t < 12.6; t += 0.32) step(t, 0.04);
  for (let t = 14.4; t < 16.0; t += 0.35) step(t, 0.035);
  for (let t = 15.6; t < 16.2; t += 0.15) step(t, 0.07);
  s.tone(16.2, 2400, { type: 'square', d: 0.08, vol: 0.04, lp: 4000 }); s.tone(16.3, 2400, { type: 'square', d: 0.08, vol: 0.04, lp: 4000 }); // cuffs click
  for (let i = 0; i < 4; i++) { s.tone(16.4 + i * 0.4, i % 2 ? 700 : 950, { type: 'square', d: 0.35, vol: 0.02, lp: 2000 }); } // siren
  s.tone(19.8, 300, { type: 'square', f2: 700, glide: 0.15, d: 0.25, vol: 0.03, lp: 1500 }); // dog yelp
  s.noise(22.0, 1.2, { type: 'bandpass', f: 1500, f2: 400, q: 0.8, vol: 0.09 }); // zoom
  s.tone(28.7, 110, { type: 'sawtooth', a: 0.4, len: 1.8, d: 0.5, sus: 0.6, vol: 0.03, lp: 300, rel: 0.4 }); // truck
  for (let t = 35.8; t < 37.4; t += 0.32) step(t);
  s.noise(SLAP, 0.18, { type: 'highpass', f: 1200, vol: 0.35 }); s.kick(SLAP, 0.5);
  for (let t = 50.4; t < 51.6; t += 0.18) step(t, 0.06);
  for (let i = 0; i < 10; i++) s.tone(51.9 + i * 0.17, 300 + (i % 3) * 40, { type: 'sawtooth', d: 0.12, vol: 0.015, lp: 1200 }); // town laughing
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
