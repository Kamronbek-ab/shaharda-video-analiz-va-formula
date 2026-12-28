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
const P1 = 27.68, P2 = 41.63, P3 = 64.58, B2 = 22.97, B4 = 37.05, B6 = 57.69, N8 = 48.95;
function music(s) {
  const pluck = (t, m, v = 0.07) => s.tone(t, midi(m), { type: 'triangle', d: 0.22, vol: v });
  const bass = (t, m, v = 0.1) => s.tone(t, midi(m), { type: 'sine', d: 0.3, vol: v });
  // sly "con artist" swing in F
  const prog = [[41, [65, 69, 72]], [46, [65, 70, 74]], [48, [64, 67, 70]], [41, [65, 69, 72]]];
  const mel = [72, 0, 69, 70, 72, 0, 74, 72, 70, 0, 67, 69, 65, 0, 0, 0];
  const groove = (t0, t1, v = 1, drums = true) => { for (let t = t0, i = 0; t < t1 - 0.05; t += 0.535, i++) { const [b, ch] = prog[Math.floor(i / 4) % 4];
    bass(t, b, 0.1 * v); bass(t + 0.33, b + 7, 0.06 * v); pluck(t + 0.33, ch[i % 3], 0.035 * v); const m = mel[(i * 2) % 16], m2 = mel[(i * 2 + 1) % 16]; if (m) s.tone(t, midi(m), { type: 'square', d: 0.18, vol: 0.022 * v, lp: 2400 }); if (m2) s.tone(t + 0.33, midi(m2), { type: 'square', d: 0.14, vol: 0.02 * v, lp: 2400 });
    if (drums) { if (i % 2 === 0) s.kick(t, 0.3 * v); else s.snare(t, 0.1 * v); s.hat(t + 0.33, 0.035 * v); } } };
  groove(0.2, B2 - 0.1, 0.85);
  s.boom(B2, 0.5); for (const n of [60, 63, 66]) s.tone(B2, midi(n), { type: 'sawtooth', a: 0.01, len: 0.5, d: 0.3, sus: 0.6, vol: 0.03, lp: 2200 });
  groove(B2 + 1.6, B4 - 0.1, 0.7);
  s.boom(B4, 0.4);
  groove(B4 + 1.4, N8 - 0.2, 0.7);
  for (const [k, m] of [[0, 69], [1, 67], [2, 65], [3, 64], [4, 65]]) s.tone(N8 + k * 0.7, midi(m), { type: 'sawtooth', a: 0.15, len: 0.6, d: 0.3, sus: 0.8, vol: 0.03, lp: 1400, rel: 0.2 });
  groove(B6 - 2.2, B6 - 0.1, 0.55, false);
  s.boom(B6, 0.6); for (const n of [48, 51, 54, 57]) s.tone(B6, midi(n), { type: 'sawtooth', a: 0.01, len: 0.7, d: 0.4, sus: 0.6, vol: 0.03, lp: 2200 });
  groove(B6 + 1.8, P3 + 1.2, 0.85);
  s.snare(P3 + 1.25, 0.3); s.kick(P3 + 1.45, 0.5); s.noise(P3 + 1.65, 0.9, { type: 'highpass', f: 6000, vol: 0.12 });
  groove(P3 + 2.6, 71.4, 0.6);
}
function sfx(s) {
  const step = (t, v = 0.05) => s.noise(t, 0.06, { type: 'bandpass', f: 600, q: 1.2, vol: v });
  const ching = (t) => { s.noise(t, 0.08, { type: 'highpass', f: 3000, vol: 0.12 }); for (const [d, f] of [[0, 2093], [0.08, 2637], [0.16, 3136]]) s.tone(t + 0.25 + d, f, { type: 'sine', d: 0.9, vol: 0.07 }); s.noise(t + 0.02, 0.35, { type: 'bandpass', f: 1500, q: 2, vol: 0.06 }); };
  for (const t0 of [0.4, 30.4, 44.0]) { for (let i = 0; i < 4; i++) { const t = t0 + i * 0.55; s.tone(t, 3200 + (i % 2) * 500, { f2: 4200, glide: 0.08, d: 0.12, vol: 0.02 }); } }
  s.noise(1.0, 3.0, { type: 'lowpass', f: 400, f2: 900, vol: 0.06, shape: 'lin' });
  s.tone(5.0, midi(84), { type: 'sine', d: 0.8, vol: 0.06 }); s.tone(5.1, midi(88), { type: 'sine', d: 0.8, vol: 0.05 });
  for (let t = 10.7; t < 14.0; t += 0.32) step(t);
  for (let t = 30.35; t < 32.2; t += 0.3) step(t);
  for (let t = 43.95; t < 46.2; t += 0.45) { step(t, 0.04); s.noise(t + 0.2, 0.04, { type: 'bandpass', f: 2600, q: 4, vol: 0.06 }); }
  for (const t of [14.0, 32.2, 46.2]) { s.tone(t, 900, { type: 'sine', d: 0.5, vol: 0.05 }); s.tone(t + 0.15, 700, { type: 'sine', d: 0.6, vol: 0.045 }); }
  for (const t0 of [18.19, 34.66]) for (let i = 0; i < 4; i++) step(t0 + i * 0.32, 0.04);
  s.noise(21.35, 0.4, { type: 'bandpass', f: 1200, q: 2, vol: 0.05 });
  s.noise(B2, 0.6, { type: 'bandpass', f: 2500, f2: 600, q: 1.5, vol: 0.12 }); s.tone(B2, 300, { type: 'square', f2: 900, glide: 0.2, d: 0.3, vol: 0.03, lp: 1500 });
  for (const t of [P1, P2, P3]) ching(t);
  s.noise(B4 - 0.1, 0.35, { type: 'bandpass', f: 600, f2: 2400, q: 1, vol: 0.08 });
  s.noise(N8 + 0.1, 1.0, { type: 'bandpass', f: 500, f2: 300, q: 0.8, vol: 0.05, shape: 'lin' });
  s.noise(52.65, 0.3, { type: 'highpass', f: 2500, vol: 0.06 });
  s.noise(B6 - 0.3, 0.3, { type: 'bandpass', f: 3000, f2: 400, q: 2, vol: 0.12 });
  s.kick(P3 + 1.4, 0.7);
  for (let i = 0; i < 6; i++) s.tone(P3 + 1.6 + i * 0.16, 330 - i * 12, { type: 'sawtooth', d: 0.12, vol: 0.02, lp: 1200 });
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
