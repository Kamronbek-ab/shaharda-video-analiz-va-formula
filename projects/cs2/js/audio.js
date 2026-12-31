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
const L = {"n01": [0.5, 3.907], "g01": [4.057, 4.887], "n02": [5.337, 8.861], "n03": [9.111, 11.693], "h01": [11.793, 12.463], "n04": [12.763, 15.707], "h02": [15.807, 16.477], "n05": [16.777, 19.743], "h03": [19.843, 20.513], "n06": [20.963, 22.151], "g02": [22.301, 23.131], "n07": [23.631, 29.565], "n08": [30.015, 34.44], "n09": [34.69, 38.281], "n10": [38.581, 43.751], "n11": [44.101, 46.527], "g03": [46.627, 47.457], "n12": [47.807, 50.876], "g04": [50.976, 51.806], "n13": [52.156, 56.432], "g05": [56.532, 57.362], "n14": [57.912, 61.669], "n15": [61.919, 64.646], "n16": [65.146, 70.731], "h04": [70.881, 71.551], "n17": [72.151, 74.914]};
const st = k => L[k][0], en = k => L[k][1];

const wAt = (w, after = 0) => { const WS = window.WORDS || []; const x = WS.find(q => q[1] >= after && q[0].toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return x ? x[1] : after; };
const GO = { g: [0.0, 0.26, 0.54], h: [0.06, 0.26, 0.46] };
function music(s) {
  const B = 60 / 112; // bouncy sports-montage comedy groove in F
  const bass = (t, m, v = 0.1) => s.tone(t, midi(m), { type: 'triangle', d: 0.22, vol: v, lp: 900 });
  const stab = (t, ch, v = 0.016) => { for (const n of ch) s.tone(t, midi(n), { type: 'square', d: 0.12, vol: v, lp: 2200 }); };
  const prog = [[41, [65, 69, 72]], [46, [65, 70, 74]], [48, [67, 70, 72]], [41, [65, 69, 72]]];
  const mel = [77, -1, 79, 81, -1, 79, 77, 74, 72, -1, 74, 77, -1, 76, 77, -1];
  const groove = (t0, t1, v = 1, drums = true) => { for (let t = t0, i = 0; t < t1 - 0.05; t += B / 2, i++) { const [b, ch] = prog[Math.floor(i / 8) % 4];
    if (i % 2 === 0) bass(t, i % 4 === 0 ? b : b + 12, 0.1 * v); if (i % 4 === 2) stab(t, ch, 0.016 * v); const m = mel[i % 16]; if (m > 0) s.tone(t, midi(m), { type: 'triangle', d: 0.2, vol: 0.03 * v });
    if (drums) { if (i % 4 === 0) s.kick(t, 0.5 * v); if (i % 4 === 2) s.snare(t, 0.18 * v); s.hat(t, 0.03 * v); } } };
  groove(0.3, st('n07') - 0.1, 0.9);
  // the stare: everything stops, one awkward cricket chirp
  for (let i = 0; i < 3; i++) s.tone(wAt('stares', 24) + 0.3 + i * 0.5, 4200, { type: 'sine', d: 0.05, vol: 0.02 }), s.tone(wAt('stares', 24) + 0.38 + i * 0.5, 4200, { type: 'sine', d: 0.05, vol: 0.02 });
  // the tug of war: march drums, tense when losing, the full groove when the town joins in
  for (let t = st('n08'), i = 0; t < st('n10'); t += B, i++) { s.kick(t, 0.35); if (i % 2) s.snare(t, 0.12); bass(t, i % 4 < 2 ? 41 : 36, 0.07); }
  for (let t = st('n10'), i = 0; t < st('g03'); t += B / 2, i++) { s.tone(t, midi(i % 2 ? 53 : 52), { type: 'sawtooth', d: 0.2, vol: 0.014, lp: 1200 }); if (i % 2 === 0) s.kick(t, 0.3); }
  for (const g of ['g03', 'g04', 'g05']) for (const o of GO.g) { s.kick(st(g) + o, 0.7); s.noise(st(g) + o, 0.1, { type: 'lowpass', f: 1200, vol: 0.12 }); }
  groove(st('n12'), st('n14') + 0.4, 1.0);
  // flying: a slide whistle, then the win
  s.tone(st('n14') + 0.5, 600, { type: 'sine', f2: 2400, glide: 1.4, d: 1.5, vol: 0.05 });
  for (const n of [65, 69, 72, 77]) s.tone(st('n15'), midi(n), { type: 'square', a: 0.01, len: 1.2, d: 0.3, sus: 0.6, vol: 0.02, lp: 2600, rel: 0.6 });
  groove(st('n15'), en('n16') - 0.2, 0.85);
  // Huss: everything drops to a single low thump for each huss, then a little sting
  for (const o of GO.h) s.kick(st('h04') + o, 0.4);
  groove(en('h04') + 0.3, en('n17') + 0.2, 0.6, false);
  const E2 = en('n17') + 0.6; for (const [i, n] of [72, 76, 79, 84].entries()) s.tone(E2 + i * 0.09, midi(n), { type: 'triangle', d: 0.4, vol: 0.05 });
}
function sfx(s) {
  const thud = (t, v = 0.3) => { s.tone(t, 80, { f2: 45, glide: 0.15, d: 0.3, vol: v }); s.noise(t, 0.08, { type: 'lowpass', f: 500, vol: v * 0.4 }); };
  const whoosh = (t, v = 0.05) => s.noise(t, 0.35, { type: 'bandpass', f: 600, f2: 2600, q: 0.8, vol: v, shape: 'lin' });
  const clank = (t, v = 0.04) => { s.tone(t, 1250, { type: 'square', d: 0.08, vol: v, lp: 4000 }); s.tone(t, 1870, { type: 'sine', d: 0.25, vol: v * 0.6 }); };
  for (const o of GO.g) whoosh(st('g01') + o, 0.04), whoosh(st('g02') + o, 0.04);
  for (const h of ['h01', 'h02', 'h03']) for (const o of GO.h) thud(st(h) + o + 0.05, 0.12);
  for (const o of GO.h) clank(st('h03') + o + 0.05, 0.03); // the stroller bar
  // the stare: record scratch
  s.noise(st('n07') - 0.15, 0.25, { type: 'bandpass', f: 2600, f2: 700, q: 1.5, vol: 0.08 });
  // the field: whistle and a crowd murmur
  s.tone(st('n08') + 0.2, 2600, { type: 'square', d: 0.5, vol: 0.02, lp: 4000 }); s.tone(st('n08') + 0.25, 2900, { type: 'sine', d: 0.5, vol: 0.02 });
  s.noise(st('n08'), en('n15') - st('n08') + 1, { type: 'bandpass', f: 900, q: 0.4, vol: 0.022, shape: 'lin' });
  for (let t = st('n10'); t < st('g03'); t += 0.33) s.noise(t, 0.12, { type: 'bandpass', f: 400, q: 2, vol: 0.03 }); // feet sliding
  s.tone(wAt('crying', 41.5) + 0.05, 700, { type: 'sine', f2: 500, glide: 0.4, d: 0.5, vol: 0.02 }); // sniff-whimper
  // flight + splashes
  for (let i = 0; i < 6; i++) { const tl = st('n14') + 0.5 + i * 0.12 + 1.8; s.noise(tl, 0.7, { type: 'lowpass', f: 1600, vol: 0.12 }); s.noise(tl, 0.25, { type: 'highpass', f: 2500, vol: 0.05 }); }
  for (let i = 0; i < 6; i++) whoosh(st('n14') + 0.5 + i * 0.12, 0.05);
  // the win: cheering
  s.noise(st('n15'), 2.8, { type: 'bandpass', f: 1400, q: 0.5, vol: 0.06, shape: 'lin' }); for (let i = 0; i < 14; i++) s.noise(st('n15') + i * 0.18, 0.05, { type: 'highpass', f: 3500, vol: 0.03 });
  // Huss's dumbbell
  for (const o of GO.h) clank(st('h04') + o + 0.08, 0.025);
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
