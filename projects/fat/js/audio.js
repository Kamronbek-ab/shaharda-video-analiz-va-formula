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
const L = {"n01": [0.5, 4.33], "n02": [4.53, 7.0], "n03": [7.3, 11.842], "n04": [12.142, 15.052], "n05": [15.202, 17.372], "n06": [17.522, 20.812], "n07": [21.212, 25.382], "n08": [25.482, 27.292], "n09": [27.692, 30.402], "n10": [30.602, 32.052], "g01": [32.202, 33.506], "n11": [34.206, 37.236], "n12": [37.536, 40.706], "n13": [40.906, 43.896], "n14": [44.096, 47.406], "n15": [47.906, 52.015], "n16": [52.165, 54.715], "n17": [55.315, 57.325], "n18": [57.825, 63.155], "g02": [63.655, 68.674], "g03": [69.024, 71.117], "n19": [71.917, 74.747], "n20": [75.347, 77.797]};
const st = k => L[k][0], en = k => L[k][1];

function music(s) {
  const B = 60 / 104; // bouncy comedy oompah in F
  const keys = (t, m, v = 0.05, d = 0.5, type = 'triangle') => s.tone(t, midi(m), { type, a: 0.004, d, vol: v });
  const bass = (t, m, v = 0.11) => s.tone(t, midi(m), { type: 'triangle', d: 0.32, vol: v, lp: 900 });
  const prog = [[41, [65, 69, 72]], [36, [64, 67, 70]], [38, [65, 69, 74]], [36, [64, 67, 72]]]; // F C7 Dm C
  const mel = [72, 74, 76, 72, 77, 76, 74, 72, 70, 72, 74, 70, 69, 67, 69, 72];
  const oompah = (t0, t1, v = 1) => { for (let t = t0, i = 0; t < t1 - 0.05; t += B, i++) { const [b, ch] = prog[Math.floor(i / 4) % 4];
    if (i % 2 === 0) bass(t, b - (i % 4 === 2 ? 5 : 0), 0.12 * v); else for (const n of ch) keys(t, n, 0.016 * v, 0.18, 'square');
    if (i % 2 === 0) keys(t, mel[(i / 2) % 16], 0.04 * v, 0.3); s.hat(t + B / 2, 0.025 * v); if (i % 4 === 3) s.snare(t, 0.05 * v); } };
  oompah(0.3, 21.0, 1); oompah(21.0, 33.6, 0.75);
  // "Love, sweetie" — a sweet chord, then one wrong note
  for (const n of [65, 69, 72, 77]) s.tone(st('g01'), midi(n), { type: 'sine', a: 0.2, len: 1.0, d: 0.4, sus: 0.8, vol: 0.02, rel: 0.4 });
  s.tone(en('g01') + 0.1, midi(66), { type: 'sawtooth', a: 0.01, d: 0.5, vol: 0.03, lp: 1400 }); s.tone(en('g01') + 0.1, midi(42), { type: 'sine', d: 1.2, vol: 0.12 });
  // night: drone + ticking + heartbeat
  const drone = (t0, t1, notes, v = 0.03, lp = 700) => { for (const n of notes) s.tone(t0, midi(n), { type: 'sawtooth', a: 1.2, len: t1 - t0 - 1, d: 0.5, sus: 0.85, vol: v, lp, rel: 1.0 }); };
  drone(34.0, 55.2, [33, 40], 0.022, 500);
  for (let t = 34.3, i = 0; t < 55.0; t += 0.5, i++) { s.tone(t, midi([69, 72, 71, 68][i % 4]), { type: 'triangle', d: 0.08, vol: 0.022 }); if (i % 2 === 0) { s.tone(t, 55, { d: 0.18, vol: 0.12 }); s.tone(t + 0.16, 50, { d: 0.16, vol: 0.08 }); } }
  const FEED = L.n14[0] + 1.75; s.boom(FEED, 0.6); for (const n of [33, 36, 39, 45]) s.tone(FEED, midi(n), { type: 'sawtooth', a: 0.01, len: 1.6, d: 0.5, sus: 0.6, vol: 0.03, lp: 1000, rel: 1.0 });
  // Rosa: a music box in A minor, sweet and wrong
  const box = [81, 84, 88, 84, 83, 86, 89, 86, 81, 84, 88, 91, 89, 88, 86, 83];
  for (let t = st('n18'), i = 0; t < st('n19') - 0.2; t += 0.3, i++) s.tone(t, midi(box[i % 16]), { type: 'sine', d: 0.5, vol: 0.03, detune: (i % 3) * 14 });
  drone(st('n18'), st('n19'), [33, 39, 45], 0.028, 600);
  for (let i = 0; i < 14; i++) s.tone(st('g02') - 0.6 + i * 0.05, midi(40 + i), { type: 'sine', d: 0.2, vol: 0.006 + i * 0.0008 });
  s.boom(st('g03') + 0.05, 0.5); s.boom(en('g03') + 0.15, 0.8);
  // end card: hit + low pad
  const E2 = st('n20') - 0.35; s.boom(E2, 0.9); for (const n of [33, 40, 45, 48]) s.tone(E2, midi(n), { type: 'sawtooth', a: 0.02, len: 2.4, d: 0.6, sus: 0.7, vol: 0.03, lp: 900, rel: 1.2 });
}
function sfx(s) {
  const step = (t, v = 0.04, f = 700) => s.noise(t, 0.07, { type: 'bandpass', f, q: 1.2, vol: v });
  const thud = (t, v = 0.3) => { s.tone(t, 70, { f2: 40, glide: 0.15, d: 0.3, vol: v }); s.noise(t, 0.08, { type: 'lowpass', f: 400, vol: v * 0.4 }); };
  const boing = (t, f = 180) => s.tone(t, f, { type: 'sine', f2: f * 3, glide: 0.25, d: 0.4, vol: 0.06 });
  for (let t = 0.3; t < 4.4; t += 0.36) thud(t, 0.05); // heavy footsteps on the street
  s.tone(wordT(L, 'n02'), 900, { type: 'triangle', f2: 1500, glide: 0.06, d: 0.15, vol: 0.02 });
  for (let i = 0; i < 6; i++) boing(7.6 + i * 0.32, 140 + i * 10); // belly jiggle
  for (let i = 0; i < 9; i++) thud(9.6 + i * 0.26, 0.12); s.tone(9.6, 600, { type: 'sine', f2: 200, glide: 2.2, d: 2.3, vol: 0.03 }); // rolling
  for (let t = st('n04'); t < st('n05'); t += 0.42) thud(t, 0.08);
  s.tone(st('n05') + 0.4, 220, { type: 'sawtooth', f2: 120, glide: 0.5, d: 0.6, vol: 0.05, lp: 900 }); thud(st('n05') + 0.42, 0.35); // chair creak + plop
  s.noise(st('n06'), 1.6, { type: 'lowpass', f: 300, vol: 0.08, shape: 'lin' }); s.tone(st('n06') + 1.5, 330, { type: 'square', d: 0.2, vol: 0.03, lp: 1200 }); s.tone(st('n06') + 1.75, 330, { type: 'square', d: 0.35, vol: 0.03, lp: 1200 }); // bus + horn
  s.noise(st('n06') + 1.6, 0.4, { type: 'highpass', f: 2000, vol: 0.05 }); // brakes hiss
  for (let i = 0; i < 6; i++) s.tone(st('n08') + i * 0.05, 2400 + i * 300, { type: 'sine', d: 0.6, vol: 0.02 }); // shop bell
  for (let t = st('n11'); t < st('n12'); t += 0.45) step(t, 0.03, 500);
  s.tone(st('n11') + 1.2, 260, { type: 'sawtooth', f2: 380, glide: 0.6, d: 0.7, vol: 0.02, lp: 900 }); // door creak
  for (let i = 0; i < 4; i++) s.noise(st('n12') + 0.4 + i * 0.3, 0.3, { type: 'lowpass', f: 600, vol: 0.06 }); // sacks dragged
  s.tone(st('n13'), 300, { type: 'sawtooth', f2: 200, glide: 0.6, d: 0.7, vol: 0.025, lp: 800 }); // tiny door
  s.tone(st('n13') + 1.0, 55, { type: 'sawtooth', a: 0.4, len: 21, d: 0.4, sus: 0.9, vol: 0.025, lp: 220, rel: 0.6 }); // machine hum
  for (let i = 0; i < 16; i++) s.tone(st('n15') + 0.2 + i * 0.55, 180 + (i % 3) * 30, { type: 'sine', f2: 90, glide: 0.2, d: 0.25, vol: 0.04 }); // glug
  s.noise(st('n15'), 7, { type: 'bandpass', f: 1800, q: 0.6, vol: 0.018, shape: 'lin' }); // hiss of the stream
  for (const t of [st('n17') + 0.1, st('n17') + 0.75, st('n17') + 1.4, st('n17') + 2.05]) thud(t, 0.45); // footsteps
  s.noise(st('n18') + 1.6, 3.6, { type: 'lowpass', f: 260, f2: 120, vol: 0.09, shape: 'lin' }); s.tone(st('n18') + 2.0, 60, { type: 'sawtooth', f2: 38, glide: 3, d: 3.2, vol: 0.06, lp: 300 }); // growl
  for (let t = st('n19'); t < st('n19') + 2.8; t += 0.21) if (Math.sin(t * 41) > 0.6) s.noise(t, 0.08, { type: 'highpass', f: 3000, vol: 0.04 }); // light buzz
}
function wordT(L, k) { return L[k][0]; }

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
