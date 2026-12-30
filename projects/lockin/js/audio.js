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
const L = {"n01": [0.5, 4.17], "n02": [4.37, 6.36], "n03": [6.66, 9.83], "n04": [10.08, 13.75], "n05": [14.0, 19.17], "n06": [19.42, 22.63], "n07": [23.08, 28.29], "n08": [28.49, 30.38], "n09": [30.68, 33.99], "n10": [34.39, 38.98], "n11": [39.58, 42.47], "n12": [42.77, 47.06], "n13": [47.36, 50.87], "n14": [51.22, 55.85], "n15": [56.15, 58.38], "n16": [58.98, 60.87], "m01": [61.47, 64.121], "m02": [64.521, 67.45], "n17": [68.25, 70.88], "n18": [71.48, 73.87]};
const st = k => L[k][0], en = k => L[k][1];

const wAt = (w, after = 0) => { const WS = window.WORDS || []; const x = WS.find(q => q[1] >= after && q[0].toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return x ? x[1] : after; };
function music(s) {
  const B = 60 / 92; // lazy, wobbly comedy groove in C
  const pl = (t, m, v = 0.05, d = 0.25) => s.tone(t, midi(m), { type: 'triangle', a: 0.003, d, vol: v });
  const bass = (t, m, v = 0.1) => s.tone(t, midi(m), { type: 'triangle', d: 0.3, vol: v, lp: 800 });
  const prog = [[36, [64, 67, 72]], [33, [64, 69, 72]], [29, [65, 69, 72]], [31, [65, 67, 71]]];
  const mel = [76, 74, 72, 74, 76, -1, 79, 77, 76, 74, 72, -1, 71, 72, 74, -1];
  const groove = (t0, t1, v = 1) => { for (let t = t0, i = 0; t < t1 - 0.05; t += B / 2, i++) { const [b, ch] = prog[Math.floor(i / 8) % 4];
    if (i % 4 === 0) bass(t, b, 0.11 * v); if (i % 4 === 2) bass(t, b + 7, 0.08 * v); if (i % 2 === 1) for (const n of ch) pl(t, n, 0.012 * v, 0.12);
    const m = mel[i % 16]; if (m > 0 && i % 1 === 0 && i % 2 === 0) s.tone(t, midi(m), { type: 'sine', a: 0.01, d: 0.4, vol: 0.035 * v, detune: Math.sin(i) * 18 }); s.hat(t, 0.018 * v); if (i % 8 === 4) s.snare(t, 0.04 * v); } };
  const SONG = wAt('plays', 26);
  groove(0.3, SONG - 0.1, 1);
  // the tower's song: a soft hypnotic music box with a wide pad
  const box = [84, 79, 76, 79, 84, 86, 83, 79, 81, 76, 72, 76, 81, 83, 79, 74];
  for (let t = SONG, i = 0; t < st('n11') - 0.3; t += 0.36, i++) { s.tone(t, midi(box[i % 16]), { type: 'sine', d: 0.9, vol: 0.04, detune: (i % 3) * 10 }); if (i % 4 === 0) for (const n of [48, 55, 60]) s.tone(t, midi(n), { type: 'sine', a: 0.4, len: 1.2, d: 0.3, sus: 0.8, vol: 0.016, rel: 0.6 }); }
  // night: low drone + the same song, faint and far away, until it stops
  const drone = (t0, t1, notes, v = 0.03, lp = 700) => { for (const n of notes) s.tone(t0, midi(n), { type: 'sawtooth', a: 1.2, len: t1 - t0 - 1, d: 0.5, sus: 0.85, vol: v, lp, rel: 1.0 }); };
  const STOP = st('n16') + 0.6;
  drone(st('n11') - 0.2, STOP, [33, 40], 0.02, 500);
  for (let t = st('n11'), i = 0; t < STOP; t += 0.36, i++) s.tone(t, midi(box[i % 16] - 12), { type: 'sine', d: 0.7, vol: 0.016, detune: -20 + (i % 3) * 10 });
  for (let t = st('n12') + 0.6; t < STOP; t += 0.8) { s.tone(t, 55, { d: 0.18, vol: 0.1 }); s.tone(t + 0.16, 50, { d: 0.16, vol: 0.07 }); } // heartbeat
  s.boom(wAt('huge', 43.5) - 0.1, 0.5);
  // silence after the music stops, then the mayor: low strings
  drone(st('m01') - 0.9, st('n17'), [30, 37, 42], 0.026, 600);
  for (let i = 0; i < 16; i++) s.tone(st('m02') + i * 0.12, midi(46 + i), { type: 'sawtooth', d: 0.2, vol: 0.006 + i * 0.0012, lp: 1400 }); // rising: the volume goes up
  s.boom(wAt('louder', 65.5) - 0.1, 0.9);
  for (let i = 0; i < 12; i++) s.tone(st('n17') + i * 0.3, midi(box[i] - 12), { type: 'sine', d: 0.6, vol: 0.02, detune: -40 }); // the song, broken
  const E2 = st('n18') - 0.35; s.boom(E2, 0.9); for (const n of [36, 43, 48, 51]) s.tone(E2, midi(n), { type: 'sawtooth', a: 0.02, len: 2.4, d: 0.6, sus: 0.7, vol: 0.028, lp: 900, rel: 1.2 });
}
function sfx(s) {
  const step = (t, v = 0.035, f = 700) => s.noise(t, 0.06, { type: 'bandpass', f, q: 1.2, vol: v });
  const thud = (t, v = 0.3) => { s.tone(t, 80, { f2: 45, glide: 0.15, d: 0.3, vol: v }); s.noise(t, 0.08, { type: 'lowpass', f: 500, vol: v * 0.4 }); };
  for (let t = 0.3; t < 4.2; t += 0.38) step(t);
  const BONK = wAt('except', 2) - 0.7; s.tone(BONK, 520, { type: 'square', f2: 380, glide: 0.25, d: 0.5, vol: 0.05, lp: 2400 }); thud(BONK, 0.25); s.tone(BONK + 0.05, 1800, { type: 'sine', d: 0.9, vol: 0.02 });
  // teacher snore
  const SL = wAt('asleep', 7); for (let i = 0; i < 3; i++) { s.noise(SL + 0.4 + i * 1.0, 0.55, { type: 'bandpass', f: 220, q: 2, vol: 0.06 }); s.tone(SL + 0.95 + i * 1.0, 900, { type: 'sine', f2: 1400, glide: 0.3, d: 0.3, vol: 0.012 }); }
  // bus engine circling + a confused horn
  s.tone(st('n04'), 70, { type: 'sawtooth', a: 0.2, len: 3.4, d: 0.3, sus: 0.8, vol: 0.03, lp: 260, rel: 0.4 }); s.tone(wAt('again', 12), 330, { type: 'square', d: 0.25, vol: 0.025, lp: 1200 }); s.tone(wAt('again', 12) + 0.3, 311, { type: 'square', d: 0.4, vol: 0.025, lp: 1200 });
  // cat video, laughing, fire
  for (const t of [st('n05') + 0.3, st('n05') + 1.4]) s.tone(t, 700, { type: 'triangle', f2: 1100, glide: 0.15, d: 0.4, vol: 0.03 }); // meow
  s.noise(st('n05'), 5.2, { type: 'bandpass', f: 1200, q: 0.5, vol: 0.03, shape: 'lin' }); for (let i = 0; i < 26; i++) s.noise(st('n05') + i * 0.2, 0.04, { type: 'highpass', f: 2500, vol: 0.03 }); // crackle
  // rock, paper, scissors: three table knocks
  for (const w of ['rock', 'paper', 'scissors']) thud(wAt(w, 20), 0.18);
  // the clock strikes eight
  for (let i = 0; i < 4; i++) for (const f of [392, 784, 1176]) s.tone(wAt('eight', 25) + i * 0.6, f, { type: 'sine', d: 1.6, vol: 0.03 / (f / 392) });
  for (let i = 0; i < 10; i++) s.tone(wAt('plays', 26) + i * 0.08, 1800 + i * 160, { type: 'sine', d: 0.5, vol: 0.012 }); // shimmer
  // climbing: metal rungs
  for (let t = st('n11') + 0.2; t < st('n12'); t += 0.33) s.tone(t, 900 + Math.sin(t * 9) * 80, { type: 'square', d: 0.06, vol: 0.012, lp: 3000 });
  s.tone(st('n12') + 0.6, 60, { type: 'sawtooth', a: 0.4, len: STOPd(), d: 0.4, sus: 0.9, vol: 0.022, lp: 240, rel: 0.2 }); // speaker hum
  for (let t = st('n14'); t < st('n14') + 1.6; t += 0.42) step(t, 0.025, 500);
  // the music stops: a needle scratch, then the chair creaks round
  s.noise(st('n16') + 0.55, 0.22, { type: 'bandpass', f: 2200, q: 1.5, vol: 0.06 });
  s.tone(st('m01') - 0.9, 240, { type: 'sawtooth', f2: 330, glide: 1.0, d: 1.1, vol: 0.02, lp: 900 });
  for (let i = 0; i < 8; i++) s.noise(st('m02') + 0.9 + i * 0.1, 0.03, { type: 'highpass', f: 3000, vol: 0.05 }); // dial clicks
  for (let t = st('n17'); t < st('n17') + 2.6; t += 0.21) if (Math.sin(t * 41) > 0.6) s.noise(t, 0.08, { type: 'highpass', f: 3000, vol: 0.04 }); // buzzing light
  function STOPd() { return st('n16') + 0.6 - st('n12') - 0.6; }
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
