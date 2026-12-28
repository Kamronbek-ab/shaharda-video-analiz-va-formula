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
  const pluck = (t, m, v = 0.07) => s.tone(t, midi(m), { type: 'triangle', d: 0.22, vol: v });
  const bass = (t, m, v = 0.1) => s.tone(t, midi(m), { type: 'sine', d: 0.3, vol: v });
  // bouncy school theme, 120 bpm (0.5 s per beat), C major
  const prog = [[48, [64, 67, 72]], [53, [65, 69, 72]], [55, [67, 71, 74]], [48, [64, 67, 72]]];
  const mel = [72, 74, 76, 79, 76, 74, 72, 67, 69, 72, 74, 72, 71, 67, 69, 71];
  const groove = (t0, t1, v = 1, drums = true) => { for (let t = t0, i = 0; t < t1 - 0.05; t += 0.5, i++) { const [b, ch] = prog[Math.floor(i / 4) % 4];
    bass(t, b, 0.1 * v); if (i % 2) bass(t + 0.25, b + 7, 0.06 * v); pluck(t + 0.25, ch[i % 3], 0.04 * v); if (i % 2 === 0) pluck(t, mel[(i / 2) % 16], 0.06 * v);
    if (drums) { if (i % 2 === 0) s.kick(t, 0.35 * v); else s.snare(t, 0.12 * v); s.hat(t + 0.25, 0.04 * v); } } };
  groove(0.2, 6.3, 0.9);
  // panic: frantic tremolo
  for (let t = 6.4; t < 8.5; t += 0.08) s.tone(t, midi(84 + (Math.floor(t * 12) % 3)), { type: 'square', d: 0.06, vol: 0.02, lp: 3000 });
  s.tone(6.4, midi(36), { type: 'sawtooth', a: 0.02, len: 2.0, d: 0.5, sus: 0.7, vol: 0.05, lp: 500 });
  // Kevin's sneaky plan: pizzicato sneak in a minor
  for (let i = 0; i < 21; i++) { const t = 8.6 + i * 0.5; if (t > 19.2) break; pluck(t, [57, 60, 64, 63, 62, 60, 59, 60][i % 8], 0.07); if (i % 2 === 0) bass(t, 45, 0.08); }
  s.tone(17.6, midi(84), { type: 'sine', d: 0.6, vol: 0.06 }); s.tone(17.7, midi(91), { type: 'sine', d: 0.6, vol: 0.05 }); // lightbulb ding
  groove(19.3, 26.1, 0.7);
  // the explanation: light sneaky groove, no drums
  groove(26.2, 37.7, 0.55, false);
  // the stare: silence then a dull tone; zero = sad trombone
  for (const [k, m] of [[0, 55], [1, 54], [2, 53], [3, 52]]) s.tone(41.0 + k * 0.42, midi(m), { type: 'sawtooth', a: 0.03, len: k === 3 ? 0.9 : 0.32, d: 0.3, sus: 0.8, vol: 0.06, lp: 900, rel: 0.2 });
  // WAIT: dramatic stab
  s.boom(44.3, 0.6); for (const n of [48, 51, 54, 57]) s.tone(44.3, midi(n), { type: 'sawtooth', a: 0.01, len: 0.6, d: 0.4, sus: 0.6, vol: 0.03, lp: 2200 });
  // the celebration: big stadium anthem
  for (let t = 49.7, i = 0; t < 63.2; t += 0.5, i++) { const [b, ch] = prog[Math.floor(i / 4) % 4]; bass(t, b, 0.12); s.kick(t, 0.5); if (i % 2) s.snare(t, 0.25); s.hat(t + 0.25, 0.06, i % 4 === 3);
    for (const n of ch) s.tone(t, midi(n), { type: 'sawtooth', d: 0.35, vol: 0.018, lp: 2600 }); if (i % 2 === 0) s.tone(t, midi(mel[(i / 2) % 16] + 12), { type: 'square', d: 0.3, vol: 0.025, lp: 3500 }); }
  for (const t of [49.7, 50.0, 50.3]) for (const n of [60, 64, 67, 72]) s.tone(t, midi(n), { type: 'sawtooth', d: 0.28, vol: 0.03, lp: 3000 }); // fanfare
  // principal: everything stops; tension
  s.tone(63.4, midi(31), { type: 'sawtooth', a: 0.3, len: 4.4, d: 1, sus: 0.8, vol: 0.06, lp: 400, rel: 0.3 });
  // NEW RECORD: anthem back
  for (let t = 68.0, i = 0; t < 70.6; t += 0.5, i++) { s.kick(t, 0.5); if (i % 2) s.snare(t, 0.25); for (const n of prog[i % 4][1]) s.tone(t, midi(n), { type: 'sawtooth', d: 0.35, vol: 0.02, lp: 2600 }); }
  // freeze + ba-dum-tss
  s.kick(72.7, 0.6); s.snare(72.9, 0.35); s.hat(73.15, 0.18, true);
  groove(73.6, 77.0, 0.8);
}

// ---------------- SFX ----------------
function sfx(s) {
  const steps = (t0, t1, dt, v = 0.12, f = 1100) => { for (let t = t0, i = 0; t < t1; t += dt, i++) s.noise(t, 0.06, { type: 'bandpass', f: f * (i % 2 ? 1 : 0.85), q: 1.2, vol: v }); };
  const crowd = (t, d, v) => { s.noise(t, d, { type: 'bandpass', f: 900, f2: 1500, glide: d, q: 0.5, vol: v, a: 0.2, shape: 'lin' }); s.noise(t, d, { type: 'bandpass', f: 2200, q: 0.7, vol: v * 0.6, a: 0.2, shape: 'lin' }); };
  const paper = (t) => s.noise(t, 0.25, { type: 'highpass', f: 2500, vol: 0.12 });
  // class chatter, door, teacher footsteps
  s.noise(0, 3.5, { type: 'bandpass', f: 1200, q: 0.6, vol: 0.03, shape: 'lin' }); steps(0.3, 3.2, 0.36);
  s.noise(3.65, 0.3, { type: 'lowpass', f: 600, vol: 0.4 }); // papers slapped on desk
  crowd(6.4, 2.0, 0.12); for (const t of [6.5, 6.9, 7.3]) s.tone(t, 900, { f2: 600, glide: 0.2, d: 0.25, vol: 0.03, type: 'triangle' }); // gasps
  for (let t = 19.5; t < 21.6; t += 0.35) paper(t); steps(19.4, 21.6, 0.33, 0.1);
  for (let t = 21.8; t < 22.9; t += 0.09) s.noise(t, 0.06, { type: 'bandpass', f: 3500, q: 3, vol: 0.06 }); // pencil
  s.noise(23.0, 0.4, { type: 'lowpass', f: 300, vol: 0.25 }); // chair scrape
  s.noise(23.0, 0.5, { type: 'bandpass', f: 500, f2: 250, glide: 0.5, q: 4, vol: 0.1 });
  steps(23.2, 25.0, 0.34, 0.13); paper(25.0); s.tone(25.0, 880, { d: 0.2, vol: 0.05 }); s.tone(25.1, 1320, { d: 0.3, vol: 0.05 });
  s.tone(26.3, 520, { f2: 760, glide: 0.4, d: 0.5, vol: 0.05, type: 'sine' }); // "huh?"
  s.tone(37.8, 200, { d: 1.0, vol: 0.02 }); for (let t = 38.0; t < 39.6; t += 0.5) s.tone(t, 2400, { d: 0.03, vol: 0.03 }); // clock tick in the silence
  for (let t = 40.7; t < 41.5; t += 0.07) s.noise(t, 0.05, { type: 'bandpass', f: 2800, q: 3, vol: 0.07 }); // red pen
  s.noise(42.8, 0.25, { type: 'bandpass', f: 1500, f2: 200, glide: 0.25, q: 2, vol: 0.2 }); // record scratch
  s.noise(46.4, 1.2, { type: 'bandpass', f: 600, f2: 300, glide: 1.2, q: 1, vol: 0.08, a: 0.1, shape: 'lin' }); // sigh
  for (let t = 48.5; t < 49.0; t += 0.07) s.noise(t, 0.05, { type: 'bandpass', f: 2800, q: 3, vol: 0.07 }); s.tone(49.1, 1320, { d: 0.25, vol: 0.06 });
  // stadium: crowd roar, air horn, whistle
  crowd(49.7, 4.6, 0.2); for (const t of [49.8, 51.2]) { for (const f of [466, 554, 698]) s.tone(t, f, { type: 'sawtooth', a: 0.01, len: 0.6, d: 0.3, sus: 0.9, vol: 0.03, lp: 3000 }); }
  s.tone(52.6, 2600, { f2: 3000, glide: 0.1, d: 0.5, vol: 0.04, type: 'square', lp: 4000 });
  for (let t = 50.0; t < 54.0; t += 0.25) s.noise(t, 0.04, { type: 'bandpass', f: 400, q: 2, vol: 0.06 }); // stomping
  // door creak, principal steps
  s.tone(63.45, 300, { f2: 420, glide: 1, d: 1.1, vol: 0.04, type: 'sawtooth', lp: 1200 }); s.noise(63.45, 1.1, { type: 'bandpass', f: 800, q: 6, vol: 0.06, shape: 'lin' });
  steps(64.0, 65.6, 0.4, 0.15, 700);
  crowd(68.0, 2.6, 0.12); for (const f of [466, 554, 698]) s.tone(68.05, f, { type: 'sawtooth', a: 0.01, len: 0.7, d: 0.3, sus: 0.9, vol: 0.03, lp: 3000 });
  s.noise(70.6, 0.3, { type: 'highpass', f: 3000, vol: 0.15 }); s.kick(71.3, 0.7); // freeze + stamp
  s.noise(73.3, 1.6, { type: 'bandpass', f: 1600, q: 0.6, vol: 0.06, a: 0.1, shape: 'lin' }); // laugh track-ish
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
