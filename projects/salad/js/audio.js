import { L } from './lines.js';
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

const st = k => L[k][0], en = k => L[k][1];

const wAt = (w, after = 0) => { const WS = window.WORDS || []; const x = WS.find(q => q[1] >= after && q[0].toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return x ? x[1] : after; };
const GO = { g: [0.0, 0.26, 0.54], h: [0.06, 0.26, 0.46] };
function music(s) {
  const B = 60 / 108; // light, bouncy comedy groove in F
  const bass = (t, m, v = 0.1) => s.tone(t, midi(m), { type: 'triangle', d: 0.22, vol: v, lp: 900 });
  const stab = (t, ch, v = 0.016) => { for (const n of ch) s.tone(t, midi(n), { type: 'square', d: 0.12, vol: v, lp: 2200 }); };
  const prog = [[41, [65, 69, 72]], [46, [65, 70, 74]], [48, [67, 70, 72]], [41, [65, 69, 72]]];
  const mel = [72, -1, 74, 77, -1, 74, 72, 69, 70, -1, 72, 74, -1, 72, 69, -1];
  const groove = (t0, t1, v = 1, drums = true) => { for (let t = t0, i = 0; t < t1 - 0.05; t += B / 2, i++) { const [b, ch] = prog[Math.floor(i / 8) % 4];
    if (i % 2 === 0) bass(t, i % 4 === 0 ? b : b + 12, 0.1 * v); if (i % 4 === 2) stab(t, ch, 0.016 * v); const m = mel[i % 16]; if (m > 0) s.tone(t, midi(m), { type: 'triangle', d: 0.2, vol: 0.03 * v });
    if (drums) { if (i % 4 === 0) s.kick(t, 0.5 * v); if (i % 4 === 2) s.snare(t, 0.18 * v); s.hat(t, 0.03 * v); } } };
  groove(0.3, st('g01') - 0.05, 0.9); for (const o of GO.g) s.kick(st('g01') + o, 0.6);
  groove(st('n02'), st('g02') - 0.05, 0.85); for (const o of GO.g) s.kick(st('g02') + o, 0.6);
  // the stare: everything stops, one wobbly note
  s.tone(st('n07') + 0.2, midi(46), { type: 'sawtooth', f2: midi(40), glide: 1.2, d: 1.4, vol: 0.04, lp: 700 });
  groove(st('n08'), st('n10') + 1.0, 0.75);
  // boring: sad trombone
  const yl = wAt('boring', 44); [58, 57, 56, 55].forEach((n, i) => s.tone(yl + 0.5 + i * 0.35, midi(n), { type: 'sawtooth', d: i === 3 ? 0.9 : 0.32, vol: 0.05, lp: 1100 }));
  // suspense: tiptoe pizzicato and a rising roll
  for (let t = st('n11'), i = 0; t < st('n13') - 0.1; t += B / 2, i++) s.tone(t, midi([65, 68, 72, 68][i % 4] + (t > st('n12') ? 3 : 0)), { type: 'triangle', d: 0.08, vol: 0.035 });
  for (let t = st('n12'); t < st('n13'); t += 0.06) s.snare(t, 0.05 + 0.15 * (t - st('n12')) / (st('n13') - st('n12')));
  // CHOCOLATE: big chord
  for (const n of [53, 65, 69, 72, 77]) s.tone(st('n13'), midi(n), { type: 'square', a: 0.01, len: 1.4, d: 0.3, sus: 0.6, vol: 0.022, lp: 2800, rel: 0.6 });
  s.boom(st('n13'), 0.5); for (const o of GO.g) s.kick(st('g03') + o, 0.8);
  groove(st('n14'), st('n15') + 2.5, 1.0);
  // Assi alone with his salad: slow, sad
  [69, 67, 65, 64].forEach((n, i) => s.tone(st('n16') + i * 0.8, midi(n), { type: 'triangle', d: 0.7, vol: 0.04 }));
  for (const o of GO.g) s.kick(st('g04') + o, 0.6);
  const E2 = en('g04') + 0.3; for (const [i, n] of [72, 76, 79, 84].entries()) s.tone(E2 + i * 0.09, midi(n), { type: 'triangle', d: 0.4, vol: 0.05 });
}
function sfx(s) {
  const whoosh = (t, v = 0.05) => s.noise(t, 0.35, { type: 'bandpass', f: 600, f2: 2600, q: 0.8, vol: v, shape: 'lin' });
  const crunch = (t, v = 0.12) => { for (let i = 0; i < 4; i++) s.noise(t + i * 0.035, 0.05, { type: 'highpass', f: 2500 + i * 400, vol: v }); };
  const buzz = (t0, t1, v = 0.012) => { for (let t = t0; t < t1; t += 0.5) s.tone(t, 230 + Math.sin(t * 3) * 40, { type: 'sawtooth', f2: 260 + Math.cos(t * 2) * 50, glide: 0.5, a: 0.1, len: 0.45, d: 0.2, sus: 1, vol: v, lp: 1800 }); };
  const pop = (t, v = 0.05) => s.tone(t, 500, { f2: 1400, glide: 0.06, d: 0.1, vol: v });
  for (const id of ['g01', 'g02', 'g04']) for (const o of GO.g) whoosh(st(id) + o, 0.04);
  buzz(st('n02'), st('n03') - 0.1);
  for (let i = 0; i < 3; i++) crunch(wAt('crunch', 10) + i * 0.55);
  for (let t = st('n03'); t < wAt('crunch', 10) - 0.2; t += 0.9) crunch(t, 0.05);
  pop(wAt('lettuce', 15) + 0.2, 0.05);
  for (let i = 0; i < 4; i++) s.noise(st('n05') + 0.4 + i * 0.45, 0.3, { type: 'bandpass', f: 1200, f2: 600, q: 3, vol: 0.04 }); // slurp
  pop(wAt('cherry', 23) + 0.05, 0.08);
  s.tone(st('n07') + 0.1, 120, { type: 'sawtooth', f2: 70, glide: 0.4, d: 0.5, vol: 0.05, lp: 500 }); // stink "bwomp"
  buzz(wAt('brought', 35), st('n10'), 0.014);
  s.noise(st('n08'), st('n11') - st('n08'), { type: 'bandpass', f: 900, q: 0.4, vol: 0.02, shape: 'lin' }); // picnic chatter
  s.noise(wAt('yelled', 44) + 0.1, 0.3, { type: 'bandpass', f: 1800, q: 1, vol: 0.05 }); // spit
  crunch(wAt('bite', 51) + 0.2, 0.08);
  for (let i = 0; i < 10; i++) s.tone(st('n13') + i * 0.06, 2000 + i * 180, { type: 'sine', d: 0.15, vol: 0.02 }); // sparkle
  s.noise(st('g03') - 0.1, 2.6, { type: 'bandpass', f: 1400, q: 0.5, vol: 0.07, shape: 'lin' }); // crowd
  for (let i = 0; i < 12; i++) s.noise(st('g03') + 0.9 + i * 0.16, 0.05, { type: 'highpass', f: 3000, vol: 0.05 }); // claps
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
