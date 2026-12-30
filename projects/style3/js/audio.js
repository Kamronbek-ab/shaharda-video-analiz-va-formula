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
const SUR = 37.48;
function music(s) {
  const B = 60 / 84; // gentle 84 bpm
  const keys = (t, m, v = 0.05, d = 0.9) => s.tone(t, midi(m), { type: 'triangle', a: 0.004, d, vol: v });
  const pad = (t, ch, len, v = 0.016) => { for (const n of ch) s.tone(t, midi(n), { type: 'sine', a: 0.4, len, d: 0.5, sus: 0.8, vol: v, rel: 0.6 }); };
  const bass = (t, m, v = 0.09) => s.tone(t, midi(m), { type: 'sine', d: 0.5, vol: v });
  const prog = [[48, [64, 67, 71, 74]], [45, [64, 67, 72, 76]], [41, [64, 69, 72, 76]], [43, [62, 67, 71, 74]]]; // Cmaj7 Am7 Fmaj7 G6
  const mel = [76, 74, 72, 74, 76, 79, 76, 74, 72, 69, 72, 74, 71, 74, 72, 67];
  const lofi = (t0, t1, v = 1, drums = 0, melody = true) => { for (let t = t0, i = 0; t < t1 - 0.05; t += B, i++) { const [b, ch] = prog[Math.floor(i / 4) % 4];
    if (i % 4 === 0) { bass(t, b, 0.09 * v); pad(t, ch, B * 3.6, 0.012 * v); } if (i % 4 === 2) bass(t, b + 7, 0.05 * v);
    keys(t, ch[i % 4], 0.03 * v, 0.6); keys(t + B / 2, ch[(i + 2) % 4], 0.022 * v, 0.5); if (melody && i % 2 === 0) keys(t, mel[(i / 2) % 16] + 12, 0.022 * v, 0.8);
    if (drums) { if (i % 2 === 0) s.kick(t, 0.22 * v * drums); else s.snare(t, 0.07 * v * drums); s.hat(t + B / 2, 0.03 * v * drums); } } };
  lofi(0.3, 5.0, 0.8, 0);
  lofi(5.0, 19.3, 1.0, 1);
  pad(19.3, [57, 64, 67, 72], 3.6, 0.016); for (let i = 0; i < 5; i++) keys(19.4 + i * 0.75, [72, 71, 69, 67, 64][i], 0.03, 0.9);
  lofi(23.2, 34.6, 1.0, 0.9);
  pad(34.7, [45, 52, 57], 2.6, 0.012); // hush: Grandma walks in
  // SURPRISE! then a party groove in C
  s.boom(SUR, 0.5); for (const n of [60, 64, 67, 72, 76]) s.tone(SUR, midi(n), { type: 'sawtooth', a: 0.01, d: 1.0, vol: 0.025, lp: 3500 });
  const BP = 60 / 120; for (let t = SUR + 0.5, i = 0; t < 46.0; t += BP, i++) { const [b, ch] = prog[Math.floor(i / 4) % 4]; s.kick(t, 0.32); if (i % 2) { s.snare(t, 0.12); s.noise(t, 0.06, { f: 2400, q: 1, vol: 0.06 }); } s.hat(t + BP / 2, 0.045);
    bass(t, b, 0.1); bass(t + BP / 2, b + 12, 0.05); s.tone(t + BP / 2, midi(ch[i % 4] + 12), { type: 'square', d: 0.15, vol: 0.016, lp: 3000 }); if (i % 2 === 0) keys(t, mel[(i / 2) % 16] + 12, 0.03, 0.4); }
  // sneaky secrets theme (A minor pizzicato)
  const BS = 60 / 100; const sn = [57, 60, 64, 60, 59, 62, 65, 62, 57, 60, 64, 67, 64, 62, 60, 59];
  for (let t = 46.1, i = 0; t < 58.1; t += BS / 2, i++) { s.tone(t, midi(sn[i % 16]), { type: 'triangle', d: 0.14, vol: 0.05 }); if (i % 4 === 0) { bass(t, sn[i % 16] - 24, 0.09); s.kick(t, 0.15); } if (i % 4 === 2) s.hat(t, 0.04); if (i % 8 === 4) s.snare(t, 0.05); }
  // "Which makes me..." riser, then the sting
  for (let i = 0; i < 16; i++) s.tone(58.2 + i * 0.11, midi(57 + i), { type: 'sine', d: 0.2, vol: 0.012 + i * 0.001 });
  s.boom(60.1, 0.6); for (const n of [33, 45, 48, 52]) s.tone(60.1, midi(n), { type: 'sawtooth', a: 0.02, len: 1.6, d: 0.6, sus: 0.7, vol: 0.035, lp: 900, rel: 1.2 });
  lofi(62.0, 65.0, 0.7, 0, false);
}
function sfx(s) {
  const step = (t, v = 0.04) => s.noise(t, 0.06, { type: 'bandpass', f: 700, q: 1.2, vol: v });
  const chime = t => { for (let i = 0; i < 5; i++) s.tone(t + i * 0.06, 1800 + i * 320, { type: 'sine', d: 0.45, vol: 0.014 }); }; // a thought appears
  const cricket = (t0, t1, v = 0.012) => { for (let t = t0; t < t1; t += 0.9) for (let k = 0; k < 3; k++) s.tone(t + k * 0.05, 4600, { type: 'sine', d: 0.03, vol: v }); };
  cricket(0.3, 5.0); cricket(23.2, 37.4, 0.014); cricket(46.1, 65, 0.01);
  for (const t of [0.4, 0.65, 0.9, 1.15, 5.6, 9.25, 12.7]) chime(t);
  for (let t = 0.4; t < 5; t += 0.32) step(t, 0.025);
  s.noise(7.05, 0.25, { type: 'bandpass', f: 500, q: 1, vol: 0.03 });
  for (let t = 9.0; t < 12.2; t += 0.34) step(t);
  s.tone(10.15, 520, { type: 'sawtooth', f2: 760, glide: 0.25, d: 0.7, vol: 0.05, lp: 2500 }); s.noise(10.15, 0.2, { type: 'highpass', f: 3000, vol: 0.08 }); // party horn + pop
  s.tone(11.3, 420, { type: 'sawtooth', f2: 180, glide: 0.6, d: 0.7, vol: 0.03, lp: 1500 }); // deflating
  s.tone(17.25, 900, { type: 'triangle', f2: 1400, glide: 0.08, d: 0.2, vol: 0.04 }); s.noise(17.85, 0.4, { type: 'bandpass', f: 1200, q: 0.8, vol: 0.05 }); // found! + bush rustle
  s.noise(19.8, 2.9, { type: 'highpass', f: 1500, vol: 0.05, shape: 'lin' }); // static
  for (let t = 23.2; t < 26.3; t += 0.31) step(t, 0.035);
  for (let t = 30.6; t < 33.2; t += 0.38) step(t, 0.03);
  s.tone(35.0, 300, { type: 'sawtooth', f2: 420, glide: 0.5, d: 0.6, vol: 0.02, lp: 1200 }); // gate creak
  for (let t = 35.2; t < 37.2; t += 0.4) step(t, 0.045);
  s.noise(SUR - 0.02, 0.05, { type: 'highpass', f: 2000, vol: 0.2 }); // light switch
  for (let i = 0; i < 8; i++) s.noise(SUR + i * 0.05, 0.12, { type: 'highpass', f: 2500, vol: 0.12 }); // confetti poppers
  for (let i = 0; i < 4; i++) s.tone(SUR + 0.05 + i * 0.07, 480 + i * 60, { type: 'sawtooth', f2: 700 + i * 60, glide: 0.2, d: 0.8, vol: 0.03, lp: 2500 }); // horns
  s.noise(SUR + 0.1, 2.4, { type: 'bandpass', f: 900, q: 0.5, vol: 0.12, shape: 'lin' }); // cheering
  s.noise(42.95, 0.5, { type: 'bandpass', f: 1600, q: 1.5, vol: 0.04 });
  for (let i = 0; i < 6; i++) s.tone(43.9 + i * 0.13, 520 + (i % 2) * 90, { type: 'triangle', d: 0.1, vol: 0.02 }); // giggles
  for (const t of [49.7, 51.1, 52.6]) s.noise(t, 0.9, { type: 'bandpass', f: 3500, q: 0.6, vol: 0.035, shape: 'lin' }); // whispers
  s.noise(55.3, 2.4, { type: 'highpass', f: 1500, vol: 0.045, shape: 'lin' }); // static again
  s.tone(59.15, 2600, { type: 'square', d: 0.05, vol: 0.03, lp: 5000 }); s.tone(59.22, 3200, { type: 'sine', d: 0.5, vol: 0.03 }); // shades click + glint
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
