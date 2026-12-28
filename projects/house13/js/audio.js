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
  const pad = (t, notes, len, vol = 0.03, lp = 900, type = 'sawtooth') => { for (const n of notes) s.tone(t, midi(n), { type, a: Math.min(1.5, len / 3), len, d: 0.5, sus: 0.8, vol, lp, rel: 0.6 }); };
  const box = (t, m, v = 0.06) => { s.tone(t, midi(m), { type: 'sine', d: 0.9, vol: v }); s.tone(t, midi(m + 12), { type: 'sine', d: 0.35, vol: v * 0.25 }); };
  // A: eerie music box over the town and its rule (0 – 16)
  const mel = [69, 72, 76, 75, 72, 69, 68, 71, 74, 72, 69, 65]; for (let i = 0; i < 30; i++) { const t = 0.3 + i * 0.5; if (t > 15.6) break; box(t, mel[i % 12] - (i >= 12 ? 1 : 0), 0.05); }
  pad(0.2, [45, 52], 8, 0.025, 600); pad(8.2, [44, 51], 8, 0.025, 600);
  s.boom(5.75, 0.5); s.tone(5.75, midi(33), { type: 'sawtooth', a: 0.02, len: 1.2, d: 1, sus: 0.6, vol: 0.06, lp: 400 }); // NEVER
  // B: dusk walk — soft, slightly sour piano (16 – 23.3)
  for (let i = 0; i < 14; i++) { const t = 16.2 + i * 0.5; if (t > 23.1) break; s.tone(t, midi([57, 60, 64, 63][i % 4]), { type: 'triangle', d: 0.5, vol: 0.06 }); if (i % 2 === 0) s.tone(t, midi(45), { type: 'triangle', d: 0.9, vol: 0.06 }); }
  // C: the reveal — low drone, rising dissonance, hit on 13 (23.3 – 29.7)
  s.tone(23.3, midi(29), { type: 'sawtooth', a: 1.0, len: 6.0, d: 1, sus: 0.9, vol: 0.09, lp: 300, rel: 0.4 }); pad(23.3, [53, 54], 5.5, 0.02, 1200, 'triangle');
  s.boom(28.2, 1.1); pad(28.2, [41, 47, 53], 1.6, 0.05, 1500);
  // D: playful-creepy pizzicato while he laughs (29.7 – 34.9)
  for (let i = 0; i < 10; i++) s.tone(29.8 + i * 0.5, midi([57, 64, 60, 63][i % 4]), { type: 'triangle', d: 0.14, vol: 0.07 });
  // E: approach — heartbeat bass + tension (34.9 – 40.3), silence for the knocks
  for (let i = 0; i < 6; i++) { const t = 35.0 + i * 0.55; s.tone(t, midi(31), { type: 'sine', d: 0.25, vol: 0.12 }); }
  // F: warm, sickly-sweet "home" waltz for mom (42.6 – 49.6) then a sour turn
  for (let i = 0; i < 14; i++) { const t = 42.7 + i * 0.5, ch = [[57, 61, 64], [54, 57, 61], [52, 56, 59], [57, 61, 64]][Math.floor(i / 3) % 4]; s.tone(t, midi(ch[0] - 12), { type: 'triangle', d: 0.4, vol: 0.06 }); if (i % 3) for (const n of ch) s.tone(t, midi(n), { type: 'sine', d: 0.3, vol: 0.02, detune: i > 8 ? -30 : 0 }); }
  s.boom(49.65, 0.6); pad(49.65, [40, 46], 4.6, 0.03, 700);
  // G: the changed world — cold drone, wind-like pads (54.4 – 62)
  s.boom(55.6, 0.9); s.tone(54.5, midi(26), { type: 'sawtooth', a: 1.4, len: 7.4, d: 1, sus: 0.9, vol: 0.1, lp: 260, rel: 0.6 }); pad(55.6, [50, 51, 57], 6.2, 0.022, 900, 'triangle');
  // H: phone & dread (62 – 84) — pulses that speed up, a gap of silence at 73.7–75
  for (let i = 0, t = 66.3; t < 73.6; i++) { s.tone(t, midi(36), { type: 'sine', d: 0.3, vol: 0.12 }); t += Math.max(0.42, 0.85 - i * 0.03); }
  s.tone(75.1, midi(24), { type: 'sawtooth', a: 2.0, len: 8.8, d: 1, sus: 0.9, vol: 0.09, lp: 220, rel: 0.4 });
  for (let i = 0; i < 9; i++) box(78.6 + i * 0.6, [76, 75, 72, 71, 69, 68, 65, 64, 63][i], 0.03); // the music box, broken
  // I: the smile — rising cluster to the slam (84 – 94.6)
  for (let i = 0; i < 24; i++) { const t = 84.2 + i * 0.42; if (t > 94.4) break; s.tone(t, midi(48 + i), { type: 'sawtooth', d: 0.6, vol: 0.012 + i * 0.0012, lp: 1800 }); }
  s.noise(86.0, 8.5, { type: 'bandpass', f: 300, f2: 4000, glide: 8.5, q: 2, vol: 0.06, a: 8, shape: 'lin' });
  s.boom(94.55, 1.4); s.kick(94.55, 1);
  // J: morning — a calm, almost sweet lullaby... with one wrong note (97.2 – 108.3)
  const lul = [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 83, 79, 76, 75]; lul.forEach((m, i) => box(97.4 + i * 0.6, m, 0.045)); pad(97.3, [60, 64, 67], 10.6, 0.016, 1200, 'triangle');
  s.boom(104.4, 0.7); pad(104.4, [39, 45, 46], 3.6, 0.035, 700);
  // K: ending card
  s.boom(108.4, 0.9); for (let i = 0; i < 8; i++) box(108.6 + i * 0.55, [69, 72, 76, 75, 72, 69, 68, 64][i], 0.05); pad(108.4, [45, 48, 51], 6, 0.03, 800);
}

// ---------------- SFX ----------------
function sfx(s) {
  const steps = (t0, t1, dt, v = 0.14, f = 900) => { for (let t = t0, i = 0; t < t1; t += dt, i++) s.noise(t, 0.07, { type: 'bandpass', f: f * (i % 2 ? 1 : 0.85), q: 1.2, vol: v, pan: i % 2 ? 0.1 : -0.1 }); };
  const wind = (t, d, v = 0.06) => s.noise(t, d, { type: 'bandpass', f: 500, f2: 900, glide: d, q: 0.6, vol: v, a: d * 0.3, shape: 'lin' });
  const knock = (t) => { s.tone(t, 140, { f2: 70, glide: 0.08, d: 0.18, vol: 0.6 }); s.noise(t, 0.12, { type: 'lowpass', f: 900, vol: 0.5 }); s.noise(t + 0.12, 0.5, { type: 'lowpass', f: 400, vol: 0.08 }); };
  const beat = (t, v = 0.5) => { s.tone(t, 60, { f2: 38, glide: 0.1, d: 0.18, vol: v }); s.tone(t + 0.18, 55, { f2: 36, glide: 0.1, d: 0.2, vol: v * 0.75 }); };
  const ring = (t) => { for (let k = 0; k < 2; k++) { s.tone(t + k * 0.18, 1318, { type: 'sine', d: 0.15, vol: 0.09 }); s.tone(t + k * 0.18, 1760, { type: 'sine', d: 0.15, vol: 0.06 }); } for (let i = 0; i < 8; i++) s.noise(t + i * 0.06, 0.05, { type: 'bandpass', f: 180, q: 3, vol: 0.12 }); };
  // day town: birds, light breeze
  wind(0, 16, 0.025); for (let t = 0.6; t < 15.5; t += 0.9) { s.tone(t, 3200, { f2: 4200, glide: 0.06, d: 0.08, vol: 0.025 }); s.tone(t + 0.12, 3600, { f2: 2900, glide: 0.06, d: 0.08, vol: 0.02 }); }
  s.noise(0.2, 1.6, { f: 300, f2: 2400, glide: 1.6, q: 0.8, vol: 0.18, a: 1.0, shape: 'lin' }); // descent whoosh
  // dusk walk: footsteps, distant dog, crickets
  steps(16.0, 21.4, 0.31); for (let t = 16.5; t < 34.8; t += 0.45) { s.tone(t, 4400, { type: 'sine', d: 0.04, vol: 0.01 }); s.tone(t + 0.07, 4400, { type: 'sine', d: 0.04, vol: 0.01 }); }
  wind(23.2, 6.5, 0.08); for (const t of [24.4, 25.1]) { s.tone(t, 900, { f2: 520, glide: 0.25, d: 0.32, vol: 0.05, type: 'sawtooth', lp: 1400 }); } // crow
  s.noise(28.15, 2.4, { type: 'lowpass', f: 700, f2: 120, vol: 0.55 }); s.noise(28.15, 0.2, { type: 'highpass', f: 3000, vol: 0.25 }); // thunder crack
  steps(34.9, 37.8, 0.32, 0.15, 800); for (const t of [38.05, 38.75, 39.45]) knock(t);
  // the door: long creak, warm room tone
  s.tone(40.45, 220, { f2: 330, glide: 1.8, d: 2.0, vol: 0.05, type: 'sawtooth', lp: 1200 }); s.noise(40.45, 2.0, { type: 'bandpass', f: 700, f2: 1200, glide: 2, q: 8, vol: 0.12, shape: 'lin' });
  s.noise(42.0, 12, { type: 'lowpass', f: 300, vol: 0.02, a: 1, shape: 'lin' });
  // turn: the world changes
  s.noise(54.5, 1.2, { f: 2000, f2: 200, glide: 1.2, q: 0.8, vol: 0.22, shape: 'lin' }); wind(55.0, 20, 0.12); for (let t = 56.2; t < 61; t += 1.7) s.tone(t, 70, { type: 'sine', d: 1.2, vol: 0.03 }); // creaking metal
  s.noise(58.0, 0.8, { type: 'bandpass', f: 600, f2: 300, q: 6, vol: 0.06 });
  // phone
  for (let t = 62.2; t < 66.0; t += 0.9) ring(t); s.noise(66.2, 0.1, { type: 'highpass', f: 2000, vol: 0.08 });
  s.noise(66.3, 17.0, { type: 'bandpass', f: 2500, q: 1.5, vol: 0.012, shape: 'lin' }); // line hiss
  for (let i = 0, t = 69.2; t < 73.6; i++) { beat(t, 0.35 + i * 0.02); t += 0.62 - i * 0.02; }
  // silence, then heartbeat under the whisper
  for (let t = 75.2; t < 84.0; t += 0.78) beat(t, 0.4);
  // the smile: wet creaking, rising
  for (let i = 0; i < 6; i++) s.noise(86.2 + i * 0.75, 0.5, { type: 'bandpass', f: 600 + i * 150, f2: 1200 + i * 200, q: 10, vol: 0.05 });
  s.noise(93.9, 0.6, { f: 400, f2: 3000, glide: 0.6, q: 0.7, vol: 0.2, a: 0.5, shape: 'lin' }); // rush
  s.kick(94.55, 1); s.noise(94.55, 0.4, { type: 'lowpass', f: 1200, vol: 0.7 }); s.noise(94.6, 2.4, { type: 'lowpass', f: 500, f2: 80, vol: 0.2 }); // SLAM + echo
  // morning
  for (let t = 97.6; t < 107.5; t += 0.7) { s.tone(t, 3400, { f2: 4400, glide: 0.05, d: 0.07, vol: 0.03 }); if (t % 1.4 < 0.7) s.tone(t + 0.15, 2900, { f2: 3800, glide: 0.06, d: 0.09, vol: 0.025 }); }
  wind(97.2, 11, 0.02); for (let i = 0; i < 14; i++) s.noise(103.4 + i * 0.09, 0.08, { type: 'bandpass', f: 3500 + (i % 3) * 600, q: 4, vol: 0.05 }); // scratching
  // ending: whisper-like noise
  for (const t of [108.5, 109.6]) s.noise(t, 0.7, { type: 'bandpass', f: 4500, q: 2, vol: 0.06, a: 0.2, shape: 'lin' });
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
