// HUSS HUSS — Go Go Go. Cast, sets, ~1.5 s shots, light and subtitles on one timeline.
import * as E from './engine.js';
import * as Wd from './world.js';
import { T as TT, L } from './lines.js';
const { renderDOF, DOF, THREE, scene, camera, renderer, octx, glc, W, H, PR, PI, V, lerp, clamp, ease, HIDE, cam, setFace, applyFace, rest, idle, walk, run, headOf, handOf, partsBegin, partsEnd, burst, hemi, sun, sunAt, mulberry32 } = E;
export const T = TT;
const st = k => L[k][0], en = k => L[k][1];
const WS = window.WORDS;
const wAt = (w, after = 0) => { const x = WS.find(q => q[1] >= after && q[0].toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return x ? x[1] : after; };
const TX = Wd.TX, SW = 0.36;

// ---------------- cast ----------------
const hussHoodie = E.canvasTex(256, 256, g => { g.fillStyle = '#2a4fd0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1f3ea8'; g.fillRect(0, 0, 256, 16);
  const r = mulberry32(5); for (let i = 0; i < 26; i++) { g.fillStyle = ['#ffffff', '#ffd23a', '#ff8ac8'][i % 3]; g.globalAlpha = 0.7; const x = r() * 256, y = 20 + r() * 230, s = 2 + r() * 3; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? s * 0.45 : s, a = -PI / 2 + k * PI / 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } g.globalAlpha = 1;
  g.fillStyle = '#ffd23a'; g.fillRect(92, 14, 9, 84); g.fillRect(155, 14, 9, 84); g.beginPath(); g.ellipse(96, 104, 7, 10, 0, 0, PI * 2); g.ellipse(160, 104, 7, 10, 0, 0, PI * 2); g.fill();
  g.font = '900 34px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23a'; g.fillText('HUSS HUSS', 128, 186); });
const goTee = E.canvasTex(256, 256, g => { g.fillStyle = '#ff6a1f'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 14); g.font = '900 78px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText('GO!', 128, 130); });
const jersey = (c, s) => E.canvasTex(256, 256, g => { g.fillStyle = c; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '900 96px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 136); });
const mailTex = E.canvasTex(256, 256, g => { g.fillStyle = '#3a6ad0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8a5a2a'; g.save(); g.translate(128, 128); g.rotate(-0.75); g.fillRect(-200, -12, 400, 24); g.restore(); g.fillStyle = '#ffd23a'; g.fillRect(40, 70, 46, 30); });
const A = o => E.avatar({ shoes: 0xf4f4f4, button: false, ...o });
export const huss = A({ shirt: 0x2a4fd0, torsoMap: hussHoodie, pants: 0x2a44b8, hair: 'none', hairColor: 0x2a4fd0, skin: '#f5d9b5', extra: 'iris:#2aa8c8', ph: 1 });
const nar = A({ shirt: 0xff6a1f, torsoMap: goTee, pants: 0x2a2a3a, hair: 'spiky', hairColor: 0x2a1a10, skin: '#e0a878', extra: 'iris:#7a5a3a cheeks', ph: 2 });
const gran = A({ shirt: 0xc86aa8, pants: 0x6a4a8a, shoes: 0xffffff, hair: 'bun', hairColor: 0xe0e0e0, glasses: true, skin: '#f2d2b4', extra: 'iris:#5a8a3a cheeks', ph: 3 });
const mail = A({ shirt: 0x3a6ad0, torsoMap: mailTex, pants: 0x2a3a6a, hair: 'cap', hairColor: 0x2a4a9a, skin: '#c98a5a', extra: 'iris:#3a2a1a mustache', fat: 0.25, ph: 4 });
const babies = [A({ shirt: 0xffd0e8, pants: 0xffd0e8, shoes: 0xffffff, hair: 'small', hairColor: 0xd8a040, skin: '#f5d9b5', extra: 'iris:#3a6ad0 cheeks', ph: 5, scale: 0.45 }), A({ shirt: 0xbfe8ff, pants: 0xbfe8ff, shoes: 0xffffff, hair: 'small', hairColor: 0x2a1a10, skin: '#8a5a3a', extra: 'iris:#3a3a3a cheeks', ph: 6, scale: 0.45 })];
const SHIRTS = [0x3aa86a, 0xffc61a, 0x9a6aff, 0x2ab0c8, 0xf26aa0, 0x5a6a8a];
const HAIRS = ['short', 'long', 'cap', 'messy', 'layered', 'short'];
const SKINS = ['#f5d9b5', '#c98a5a', '#8a5a3a', '#f2d2b4', '#e0a878', '#f5d9b5'];
const IRIS = ['#5a8a3a', '#7a5a3a', '#3a6ad0', '#8a5a2a', '#2a8a8a', '#6a4a9a'];
const F = []; for (let i = 0; i < 6; i++) F.push(A({ shirt: SHIRTS[i], pants: [0x2a2a3a, 0x3a4a6a, 0x5a4a3a][i % 3], hair: HAIRS[i], hairColor: [0x1a1208, 0x5a3a1e, 0x2a1a10, 0x8a5a2a, 0x3a2412, 0xd8a040][i], skin: SKINS[i], extra: `iris:${IRIS[i]} cheeks`, ph: 20 + i }));
const RJ = jersey('#d8302a', 'N'); const RIV = []; for (let i = 0; i < 6; i++) RIV.push(A({ shirt: 0xd8302a, torsoMap: RJ, pants: 0x2a2a2a, hair: ['short', 'spiky', 'messy', 'cap', 'short', 'spiky'][i], hairColor: [0x1a1208, 0x2a1a10, 0x5a3a1e, 0xd8302a, 0x3a2412, 0x8a5a2a][i], skin: SKINS[(i + 2) % 6], extra: `iris:${IRIS[(i + 3) % 6]}${i % 2 ? ' mustache' : ''}`, fat: i === 2 ? 0.3 : 0, ph: 40 + i }));
for (const a of E.actors) { a.rotation.order = 'YXZ'; a.userData.baseExtra = a.userData.extra; }

// Huss's hood
{ const hm = E.lam(0x2a4fd0), hd2 = E.lam(0x1f3ea8), h = huss.userData.head; E.box(1.66, 0.26, 1.62, hm, 0, 0.8, -0.04, h); E.box(1.66, 1.62, 0.24, hm, 0, 0.06, -0.84, h); for (const s of [-1, 1]) E.box(0.24, 1.5, 1.62, hm, s * 0.83, 0.1, -0.04, h); E.box(1.7, 0.2, 0.2, hd2, 0, 0.66, 0.8, h); for (const s of [-1, 1]) E.box(0.2, 1.3, 0.2, hd2, s * 0.83, 0.05, 0.8, h);
  const stT = E.canvasTex(128, 128, g => { g.fillStyle = '#ffd23a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 58, a = -PI / 2 + i * PI / 5; g.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } g.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), new THREE.MeshBasicMaterial({ map: stT, transparent: true })); m.position.set(0.55, 0.62, 0.92); h.add(m); }
// the narrator's headband
E.box(1.36, 0.22, 1.36, E.lam(0xffffff), 0, 0.42, 0, nar.userData.head);

// ---------------- helpers ----------------
function put(a, x, y, z, ry = 0, eyes, mouth) { a.position.set(x, y, z); a.rotation.set(0, ry, 0); if (eyes || mouth) setFace(a, eyes, mouth); }
const hd = (a, up = 0) => headOf(a, up);
const hideAll = () => { for (const a of E.actors) a.position.y = HIDE; for (const b of Wd.bells) b.position.y = -100; };
const focusOn = p => { DOF.focus = camera.position.distanceTo(p); };
const sweat = a => { a.userData.extra = a.userData.baseExtra + ' sweat'; };
// one rep per sound: 1 at each "huss!" / "go!", easing back to 0; a slow rhythm elsewhere
const ON = { g: [0.0, 0.26, 0.54], h: [0.06, 0.26, 0.46] };
function beat(t, id) { const o = ON[id[0]], s = st(id); let d = 9; for (const x of o) if (t >= s + x - 0.04) d = t - (s + x - 0.04); return d < 9 ? Math.exp(-d * 9) : 0; }
function rep(t, ids, rate = 3) { for (const id of ids) if (t > st(id) - 0.2 && t < en(id) + 0.25) return beat(t, id); return 0.5 + 0.5 * Math.sin(t * rate); }
const yell = (a, t, ids, base = 'angry') => { const p = rep(t, ids, 0); setFace(a, base, p > 0.35 ? 'big' : 'grin'); a.userData.head.rotation.x = -0.18 * p; };
// poses
function pushup(a, x, z, k, ry = PI / 2) { const ph = lerp(1.02, 1.2, k); put(a, x, SW, z, ry); a.rotation.x = ph; const U = a.userData; const fl = lerp(0, 0.8, k); U.armL.rotation.x = -ph; U.armR.rotation.x = -ph; U.armL.rotation.z = -fl; U.armR.rotation.z = fl; U.head.rotation.x = -0.9; }
function squat(a, x, z, k, ry = 0) { const al = 0.95 * k; put(a, x, SW - (2 - 2 * Math.cos(al)), z, ry); const U = a.userData; U.legL.rotation.x = -al; U.legR.rotation.x = -al; a.rotation.x = 0.25 * k; U.armL.rotation.x = -1.5; U.armR.rotation.x = -1.5; }
function pullup(a, i, k) { const b = Wd.STROLL_BAR(i); put(a, b.x, b.y - 2.85 + 0.5 * k, b.z, 0); const U = a.userData; U.armL.rotation.x = -PI; U.armR.rotation.x = -PI; U.armL.rotation.z = -0.12; U.armR.rotation.z = 0.12; const s = Math.sin(a.userData.ph + k * 3); U.legL.rotation.x = 0.3 * s; U.legR.rotation.x = -0.3 * s; }
function curl(a, k, kk = k) { const U = a.userData; U.armL.rotation.x = -lerp(0.25, 2.6, k); U.armR.rotation.x = -lerp(0.25, 2.6, kk); U.armL.rotation.z = -0.15; U.armR.rotation.z = 0.15; Wd.bells[0].position.copy(handOf(a, 'armL')); Wd.bells[1].position.copy(handOf(a, 'armR')); Wd.bells[0].rotation.set(0, a.rotation.y, 0); Wd.bells[1].rotation.set(0, a.rotation.y, 0); }
function press(a, k) { const U = a.userData; U.armL.rotation.x = -lerp(2.3, PI, k); U.armR.rotation.x = -lerp(2.3, PI, k); U.armL.rotation.z = -lerp(0.7, 0.15, k); U.armR.rotation.z = lerp(0.7, 0.15, k); Wd.bells[0].position.copy(handOf(a, 'armL')); Wd.bells[1].position.copy(handOf(a, 'armR')); Wd.bells[0].rotation.set(0, a.rotation.y, 0); Wd.bells[1].rotation.set(0, a.rotation.y, 0); }
function jacks(a, k) { const U = a.userData; U.armL.rotation.z = -lerp(0.1, 2.7, k); U.armR.rotation.z = lerp(0.1, 2.7, k); U.legL.rotation.z = -0.35 * k; U.legR.rotation.z = 0.35 * k; a.position.y += 0.4 * k; }

// ---------------- the street ----------------
const NX = -6; // where the narrator trains
function streetCrowd(t, stare = 0) { // townsfolk training (or frozen, staring at the narrator)
  const sf = (a) => { if (stare) { setFace(a, 'wide', 'o'); a.userData.head.rotation.y = 0; } };
  // jogger
  { const a = F[0]; const x = stare ? -16 : -40 + ((t * 5) % 60); put(a, x, SW, 9.2, PI / 2, 'angry', rep(t, ['h01', 'h02', 'h03'], 9) > 0.5 ? 'o' : 'flat'); if (!stare) run(a, t * 9); if (stare) { a.rotation.y = 0.4; sf(a); } }
  { const a = F[1]; put(a, -15, SW, 10.6, 0.2, 'happy', 'o'); if (!stare) jacks(a, rep(t, [], 6)); else { sf(a); a.userData.armL.rotation.z = -2.7; a.userData.armR.rotation.z = 2.7; } }
  { const a = F[2]; put(a, 2, SW, 10.0, -0.3, 'angry', 'o'); press(a, stare ? 1 : rep(t, [], 4)); if (stare) { sf(a); a.rotation.y = -0.6; } Wd.bells[0].position.y = -100; Wd.bells[1].position.y = -100; }
  { const a = F[3]; squat(a, 13, 10.2, stare ? 0.6 : rep(t, [], 5), -0.4); if (stare) { sf(a); a.rotation.y = -0.7; } }
}
function granPush(t, ids) { pushup(gran, Wd.BSX - 2.2, 10.6, 1 - rep(t, ids, 4.5)); setFace(gran, 'angry', rep(t, ids, 4.5) > 0.4 ? 'o' : 'flat'); }
function mailSquat(t, ids) { squat(mail, Wd.MBX - 2.4, 11.0, 1 - rep(t, ids, 4), 0.25); setFace(mail, 'angry', rep(t, ids, 4) > 0.4 ? 'o' : 'flat'); }
function babyPull(t, ids) { babies.forEach((b, i) => { pullup(b, i, rep(t + i * 0.5, ids, 5)); setFace(b, 'angry', rep(t + i * 0.2, ids, 5) > 0.4 ? 'o' : 'flat'); }); }

// ---------------- the tug of war ----------------
let RX = 0; // rope offset along x (+ = the other town is winning)
function ropeX(t) { const a = st('n10'), b = st('g03'), c = st('g05'), d = st('n14') + 0.45;
  if (t < a) return Math.sin(t * 2.3) * 0.25; if (t < b) return lerp(0, 4.2, ease((t - a) / (b - a))) + Math.sin(t * 7) * 0.12;
  if (t < c) return lerp(4.2, 2.0, ease((t - b) / (c - b))) + Math.sin(t * 9) * 0.15; if (t < d) return lerp(2.0, -1.5, ease((t - c) / (d - c)));
  return lerp(-1.5, -9, ease((t - d) / 0.7)); }
const FLY = () => st('n14') + 0.5;
const HOME = () => [nar, gran, mail, F[0], babies[0], F[1], babies[1], F[2], F[3], F[4]];
function pullPose(a, lean, side) { const U = a.userData; a.rotation.x = -lean; U.armL.rotation.x = -1.5; U.armR.rotation.x = -1.5; U.armL.rotation.z = -0.42; U.armR.rotation.z = 0.42; U.legL.rotation.x = 0.35; U.legR.rotation.x = -0.25; }
function tug(t, mood = 'strain') {
  RX = ropeX(t); const RY = 3.05; Wd.rope.position.set(TX + RX, RY, 0); Wd.rope.rotation.set(0, 0, 0);
  const won = t > FLY(), party = t > st('n15') - 0.2;
  HOME().forEach((a, i) => { const baby = babies.includes(a); const x = TX + RX - 3.2 - i * 2.4; const sl = t > st('n10') && t < st('g03') ? Math.sin(t * 13 + i) * 0.08 : 0;
    if (party) { put(a, TX - 6 - i * 2.4 + (i % 2) * 0.6, 0, (i % 2 ? 1.4 : -1.4), PI / 2 - 0.9 + (i % 3) * 0.4, 'happy', 'big'); const j = Math.abs(Math.sin(t * 7 + i)); a.position.y = j * (baby ? 0.6 : 1.2) + (baby ? 0.0 : 0); const U = a.userData; U.armL.rotation.x = -PI + 0.2; U.armR.rotation.x = -PI + 0.2; U.armL.rotation.z = -0.4; U.armR.rotation.z = 0.4; return; }
    put(a, x + sl, baby ? RY - 1.4 : 0, 0, PI / 2); pullPose(a, won ? 0.55 : 0.32 + sl, 1); if (baby) { a.rotation.x = 0; const k = Math.sin(t * 10 + i); a.userData.legL.rotation.x = 0.6 * k; a.userData.legR.rotation.x = -0.6 * k; }
    setFace(a, mood === 'lose' ? 'scared' : 'angry', mood === 'lose' ? 'scared' : 'flat'); if (mood === 'lose') sweat(a); });
  RIV.forEach((a, i) => { const x0 = TX + RX + 3.2 + i * 2.4; const fl = (t - FLY() - i * 0.12) / 1.8;
    if (fl > 0) { if (fl > 1) { a.position.y = HIDE; return; } const p0 = V(TX - 1.5 + 3.2 + i * 2.4, 0, 0), p1 = V(Wd.LAKE_X - 14 + i * 3.2, 0, (i - 2.5) * 3.2); const p = p0.clone().lerp(p1, fl); p.y = Math.sin(fl * PI) * (17 + 2 * i); put(a, p.x, p.y, p.z, -PI / 2 + fl * 6, 'huge', 'o'); a.rotation.x = fl * 9 + i; const U = a.userData; U.armL.rotation.x = -2.8; U.armR.rotation.x = -2.6; U.legL.rotation.x = 0.8; return; }
    put(a, x0, 0, 0, -PI / 2); pullPose(a, 0.3, -1); setFace(a, t < st('g03') ? 'smug' : 'scared', t < st('g03') ? 'grin' : 'scared'); });
}
function splash(t) { RIV.forEach((a, i) => { const tl = FLY() + i * 0.12 + 1.8; const p = V(Wd.LAKE_X - 14 + i * 3.2, 0.3, (i - 2.5) * 3.2); if (t > tl && t < tl + 1.2) burst(p, t - tl, 26, 50 + i, [0xffffff, 0xbfe4ff, 0x6ab8ff], { speed: 7, up: 10, size: 0.32, gravity: 16 }); }); }
function confetti(t) { const t0 = wAt('won', 61); if (t > t0) for (let k = 0; k < 3; k++) { const tt = (t - t0 - k * 0.9); if (tt > 0 && tt < 2.6) burst(V(TX - 14 + k * 6, 9, 0), tt, 60, 70 + k, [0xffd23a, 0xff5a8a, 0x3ac8ff, 0x6aff7a, 0xffffff], { speed: 8, up: 6, size: 0.26, gravity: 4, life: 2.6 }); } }

// ---------------- shots ----------------
const SHOTS = [];
const S = (t0, t1, mode, fn) => SHOTS.push({ t0, t1, mode, fn });
const ex = () => wAt('except', 2) - 0.1;
const narStand = (t, e = 'smug', m = 'smirk', ry = 0.1) => { put(nar, NX, SW, 10.4, ry, e, m); idle(nar, t); };
// 1 — everybody husses
S(0, ex, 'day', (t, k) => { streetCrowd(t); narStand(t, 'half', 'flat', 0.6); cam(V(lerp(-12, -8, ease(k)), 5.6, 27), V(-6, 3.6, 10), 46); focusOn(V(-6, 3, 10)); });
S(ex, () => st('g01') - 0.05, 'day', (t, k) => { streetCrowd(t); narStand(t, 'smug', 'smirk'); curl(nar, 0.1); cam(hd(nar).add(V(lerp(0.6, 0.3, k), -0.6, lerp(7.4, 6.4, ease(k)))), hd(nar).add(V(0, -0.9, 0)), 40); focusOn(hd(nar)); });
// "Go! Go! Go!" — dumbbell curls on every go
S(() => st('g01') - 0.05, () => st('n02') - 0.05, 'day', (t, k) => { streetCrowd(t); narStand(t, 'angry', 'grin'); const p = rep(t, ['g01'], 0); curl(nar, p); setFace(nar, 'angry', p > 0.35 ? 'big' : 'grin'); cam(V(NX + 1.2, 4.6, lerp(22, 21, k)), V(NX, 4.0, 10.4), 42); focusOn(hd(nar)); });
// 2 — huss is the sound you make when you train
S(() => st('n02') - 0.05, () => wAt('everyone', 6) - 0.1, 'day', (t, k) => { streetCrowd(t); narStand(t, 'half', 'flat', 0.3); cam(V(lerp(4, 0, ease(k)), 6.5, 30), V(-2, 3.4, 9.8), 44); DOF.amt = 0.5; });
S(() => wAt('everyone', 6) - 0.1, () => st('n03') - 0.05, 'day', (t, k) => { streetCrowd(t); const a = F[1]; cam(hd(a).add(V(lerp(-1, -0.6, k), -1.0, lerp(7.4, 6.6, ease(k)))), hd(a).add(V(0, -1.3, 0)), 44); focusOn(hd(a)); });
// 3 — grandma at the bus stop
S(() => st('n03') - 0.05, () => st('h01') - 0.15, 'day', (t, k) => { granPush(t, ['h01']); cam(V(Wd.BSX + lerp(-0.6, 0.4, k), 3.4, 22.5), V(Wd.BSX - 0.4, 1.8, 10.6), 40); focusOn(V(Wd.BSX - 1, 1.5, 10.6)); });
S(() => st('h01') - 0.15, () => st('n04') - 0.05, 'day', (t, k) => { granPush(t, ['h01']); const h = hd(gran); cam(V(h.x + 3.2, 1.2, h.z + 2.6), h.clone().add(V(0, -0.2, 0)), 40); focusOn(h); });
// 4 — the mailman squats at every mailbox
S(() => st('n04') - 0.05, () => st('h02') - 0.15, 'day', (t, k) => { mailSquat(t, ['h02']); cam(V(Wd.MBX + lerp(-2.4, -1.6, k), 4.6, 21.5), V(Wd.MBX - 1.2, 2.8, 11), 44); focusOn(V(Wd.MBX - 2.4, 3, 11)); });
S(() => st('h02') - 0.15, () => st('n05') - 0.05, 'day', (t, k) => { mailSquat(t, ['h02']); cam(hd(mail).add(V(-0.6, 0.1, 4.6)), hd(mail).add(V(0, -0.2, 0)), 42); focusOn(hd(mail)); });
// 5 — babies doing pull-ups on their strollers
S(() => st('n05') - 0.05, () => st('h03') - 0.15, 'day', (t, k) => { babyPull(t, ['h03']); cam(V(Wd.STX + lerp(3.4, 2.8, k), 3.6, lerp(18, 17, ease(k))), V(Wd.STX + 2.2, 2.6, 10.4), 44); focusOn(V(Wd.STX + 2.2, 2.6, 10.4)); });
S(() => st('h03') - 0.15, () => st('n06') - 0.05, 'day', (t, k) => { babyPull(t, ['h03']); const b = babies[0]; cam(hd(b).add(V(0.3, 0.3, 3.4)), hd(b).add(V(0, 0.2, 0)), 40); focusOn(hd(b)); });
// 6 — "But when I train..." / Go! Go! Go!
S(() => st('n06') - 0.05, () => st('g02') - 0.05, 'day', (t, k) => { streetCrowd(t); narStand(t, 'angry', 'flat'); const q = clamp((t - st('n06')) / 0.8); press(nar, 0); cam(hd(nar).add(V(lerp(1.4, 0.8, ease(k)), -0.6, lerp(5.0, 4.2, ease(k)))), hd(nar).add(V(0, -0.4, 0)), 40); focusOn(hd(nar)); });
S(() => st('g02') - 0.05, () => st('n07') - 0.05, 'day', (t, k) => { streetCrowd(t); narStand(t, 'angry', 'big'); const p = rep(t, ['g02'], 0); press(nar, p); setFace(nar, 'angry', p > 0.35 ? 'big' : 'grin'); cam(V(NX - 0.8, 2.6, lerp(21, 20, k)), V(NX, 5.4, 10.4), 48); focusOn(hd(nar)); });
// 7 — the whole town stops and stares
const likeAt = () => wAt('like', 26) - 0.1;
S(() => st('n07') - 0.05, () => wAt('and', 24.6) - 0.05, 'day', (t, k) => { streetCrowd(t, 1); granPush(t, []); gran.position.set(-20, SW, 8.8); gran.rotation.set(0, 0.5, 0); rest(gran); setFace(gran, 'wide', 'o'); narStand(t, 'half', 'flat', 0); press(nar, 1); cam(V(-4, 6.5, 30), V(-6, 3.6, 10), 46); DOF.amt = 0.4; });
S(() => wAt('and', 24.6) - 0.05, likeAt, 'day', (t, k) => { streetCrowd(t, 1); const a = F[1]; cam(hd(a).add(V(lerp(0.6, 0.3, k), -0.3, lerp(5.6, 5.0, ease(k)))), hd(a).add(V(0, -0.4, 0)), 38); focusOn(hd(a)); });
S(likeAt, () => wAt('library', 27) + 0.1, 'day', (t, k) => { streetCrowd(t, 1); const a = F[2]; cam(hd(a).add(V(lerp(-0.2, -0.4, k), -0.3, lerp(5.4, 4.8, ease(k)))), hd(a).add(V(0, -0.4, 0)), 38); focusOn(hd(a)); });
S(() => wAt('library', 27) + 0.1, () => st('n08') - 0.05, 'day', (t, k) => { streetCrowd(t, 1); narStand(t, 'side', 'flat', 0); press(nar, 1); nar.userData.head.rotation.y = 0.3; cam(hd(nar).add(V(0.6, -0.6, 4.4)), hd(nar).add(V(0, -0.6, 0)), 42); focusOn(hd(nar)); });
// 8 — the big tug of war
S(() => st('n08') - 0.05, () => wAt('our', 31) - 0.1, 'field', (t, k) => { tug(t); for (const a of [...HOME(), ...RIV]) { a.rotation.x = 0; rest(a); setFace(a, 'happy', 'smile'); } cam(V(TX + lerp(-6, 2, ease(k)), 9, 34), V(TX, 4, -4), 44); DOF.amt = 0.4; });
S(() => wAt('our', 31) - 0.1, () => st('n09') - 0.05, 'field', (t, k) => { tug(t); RIV.forEach((a, i) => { a.rotation.x = 0; rest(a); const U = a.userData; U.armL.rotation.x = -2.6; U.armR.rotation.x = -2.6; U.armL.rotation.z = -1.2; U.armR.rotation.z = 1.2; setFace(a, 'smug', 'grin'); }); cam(V(TX + 8, 4.4, lerp(17, 15.5, ease(k))), V(TX + 10, 3.8, 0), 46); focusOn(hd(RIV[1])); });
// 9 — twelve years in a row
S(() => st('n09') - 0.05, () => st('n10') - 0.05, 'field', (t, k) => { tug(t); const p = V(TX - 26, 7, -12); cam(p.clone().add(V(0.34, 0.02, 0.94).multiplyScalar(lerp(15, 13, ease(k)))), p, 46); focusOn(p); });
// 10 — losing again
S(() => st('n10') - 0.05, () => wAt('everyone', 40) - 0.1, 'field', (t, k) => { tug(t, 'lose'); cam(V(TX + lerp(-4, -2, k), 4.2, 20), V(TX - 2, 2.6, 0), 46); focusOn(V(TX - 4, 3, 0)); });
S(() => wAt('everyone', 40) - 0.1, () => wAt('crying', 41.5) - 0.1, 'field', (t, k) => { tug(t, 'lose'); cam(V(TX + lerp(-5, -4, k), 5.0, 17), V(TX - 9, 2.6, 0), 46); focusOn(V(TX - 9, 2, 0)); });
S(() => wAt('crying', 41.5) - 0.1, () => st('n11') - 0.05, 'field', (t, k) => { tug(t, 'lose'); setFace(gran, 'sad', 'frown'); const h = hd(gran); cam(h.clone().add(V(lerp(3.6, 3.1, ease(k)), 1.3, lerp(3.4, 2.9, ease(k)))), h.clone().add(V(0, -0.35, 0)), 40); focusOn(h); });
// 11 — I grabbed the rope and yelled
S(() => st('n11') - 0.05, () => st('g03') - 0.05, 'field', (t, k) => { tug(t, 'lose'); setFace(nar, 'angry', 'flat'); nar.userData.extra = nar.userData.baseExtra; const h = hd(nar); cam(h.clone().add(V(lerp(4.0, 3.4, ease(k)), 1.4, lerp(3.6, 3.1, ease(k)))), h.clone().add(V(0, -0.45, 0)), 42); focusOn(h); });
S(() => st('g03') - 0.05, () => st('n12') - 0.05, 'field', (t, k) => { tug(t, 'lose'); nar.userData.extra = nar.userData.baseExtra; yell(nar, t, ['g03']); const h = hd(nar); cam(h.clone().add(V(lerp(3.4, 3.0, k), 1.2, 2.8)), h.clone().add(V(0, -0.35, 0)), 40); focusOn(h); });
// 12 — grandma yells it too
S(() => st('n12') - 0.05, () => st('g04') - 0.05, 'field', (t, k) => { tug(t, 'lose'); gran.userData.extra = gran.userData.baseExtra; setFace(gran, 'side', 'o'); gran.userData.head.rotation.y = 0.5; const h = hd(gran); cam(h.clone().add(V(lerp(3.6, 3.2, k), 1.3, 3.0)), h.clone().add(V(0, -0.35, 0)), 40); focusOn(h); });
S(() => st('g04') - 0.05, () => st('n13') - 0.05, 'field', (t, k) => { tug(t); yell(gran, t, ['g04']); const h = hd(gran); cam(h.clone().add(V(lerp(3.4, 3.0, k), 1.2, 2.8)), h.clone().add(V(0, -0.35, 0)), 40); focusOn(h); });
// 13 — then the mailman, the babies, the whole town
const babAt = () => wAt('babies', 53) - 0.1, wholeAt = () => wAt('whole', 54.5) - 0.1;
S(() => st('n13') - 0.05, babAt, 'field', (t, k) => { tug(t); setFace(mail, 'angry', 'big'); const h = hd(mail); cam(h.clone().add(V(3.6, 1.3, 3.0)), h.clone().add(V(0, -0.35, 0)), 40); focusOn(h); });
S(babAt, wholeAt, 'field', (t, k) => { tug(t); for (const b of babies) setFace(b, 'angry', 'big'); const h = hd(babies[0]); cam(h.clone().add(V(1.8, 1.2, 3.4)), h.clone().add(V(-1.0, -0.2, 0)), 40); focusOn(h); });
S(wholeAt, () => st('g05') - 0.05, 'field', (t, k) => { tug(t); for (const a of HOME()) setFace(a, 'angry', 'big'); cam(V(TX - 30, 3.6, lerp(10, 9, k)), V(TX - 12, 3, 0), 44); focusOn(V(TX - 20, 3, 0)); });
S(() => st('g05') - 0.05, () => st('n14') - 0.05, 'field', (t, k) => { tug(t); for (const a of HOME()) yell(a, t, ['g05']); cam(V(TX - 6, 1.4, 12), V(TX - 14, 4.4, 0), 52); DOF.amt = 0.5; });
// 14 — the other town flies into the lake
S(() => st('n14') - 0.05, () => FLY() + 0.3, 'field', (t, k) => { tug(t); for (const a of HOME()) setFace(a, 'angry', 'big'); cam(V(TX + 5, 3.2, 9), V(TX + 12, 3.4, 0), 46); focusOn(hd(RIV[0])); });
S(() => FLY() + 0.3, () => st('n15') - 0.05, 'field', (t, k) => { tug(t); splash(t); const lx = lerp(TX + 10, TX + 44, ease(k)); cam(V(lx - 6, 9, 50), V(lx, 10, 0), 50); DOF.amt = 0.3; });
// 15 — we won!
S(() => st('n15') - 0.05, () => wAt('first', 62.5) - 0.1, 'field', (t, k) => { tug(t); confetti(t); cam(V(TX - 14, 5.5, lerp(22, 19, ease(k))), V(TX - 15, 3.6, 0), 46); focusOn(V(TX - 14, 3, 0)); });
S(() => wAt('first', 62.5) - 0.1, () => st('n16') - 0.05, 'field', (t, k) => { tug(t); confetti(t); Wd.scoreM.map = Wd.SCORE1; const p = V(TX - 26, 7, -12); cam(p.clone().add(V(0.34, 0.02, 0.94).multiplyScalar(lerp(14, 13, k))), p, 46); focusOn(p); });
// 16 — now everybody says go go go… except one guy
function joggers(t) { [F[0], F[1], F[2], F[3], gran, mail, nar].forEach((a, i) => { put(a, -30 + ((t * 4.5 + i * 7) % 60), SW, 8.8 + (i % 3) * 1.4, PI / 2, 'happy', Math.sin(t * 9 + i) > 0 ? 'big' : 'grin'); run(a, t * 9 + i); }); }
function hussLift(t, ids) { put(huss, Wd.BENCHX, SW + 1.3 - 1.95, 9.4, -0.25, 'smug', 'flat'); const U = huss.userData; U.legL.rotation.x = -1.45; U.legR.rotation.x = -1.45; huss.position.y = SW + 1.48 - 2 + 0.2; const p = rep(t, ids, 4); U.armR.rotation.x = -lerp(0.3, 2.5, p); U.armR.rotation.z = 0.1; U.armL.rotation.x = -0.5; setFace(huss, 'smug', p > 0.4 ? 'o' : 'flat'); Wd.bells[2].position.copy(handOf(huss, 'armR')); Wd.bells[2].rotation.set(0, huss.rotation.y, 0); }
const exAt = () => wAt('except', 66) - 0.1;
S(() => st('n16') - 0.05, exAt, 'eve', (t, k) => { joggers(t); hussLift(t, []); cam(V(lerp(-6, 0, k), 5.6, 27), V(2, 3.4, 9.5), 46); DOF.amt = 0.4; });
S(exAt, () => st('h04') - 0.15, 'eve', (t, k) => { joggers(t); hussLift(t, ['h04']); const h = hd(huss); cam(h.clone().add(V(lerp(-2.4, -1.8, ease(k)), -0.4, lerp(10, 9, ease(k)))), h.clone().add(V(0.4, -1.4, 0)), 42); focusOn(h); });
S(() => st('h04') - 0.15, () => st('n17') - 0.05, 'eve', (t, k) => { hussLift(t, ['h04']); const h = hd(huss); cam(h.clone().add(V(-0.9, -0.1, 3.6)), h.clone().add(V(0.2, -0.3, 0)), 40); focusOn(h); });
// 17 — some people never change
S(() => st('n17') - 0.05, () => END, 'eve', (t, k) => { hussLift(t, []); put(nar, Wd.BENCHX - 6, SW, 11.4, 0.5, 'half', 'flat'); idle(nar, t); nar.userData.armL.rotation.x = -0.6; nar.userData.armR.rotation.x = -0.6; nar.userData.armL.rotation.z = -0.5; nar.userData.armR.rotation.z = 0.5; cam(V(Wd.BENCHX - 2.6, 4.6, lerp(22, 20, ease(k))), V(Wd.BENCHX - 2.4, 3.4, 10), 42); focusOn(V(Wd.BENCHX - 2, 3, 10.4)); });
const END = en('n17') + 0.6;
S(() => END, 999, 'eve', (t, k) => { cam(V(0, -400, 0), V(0, -400, -10), 40); });
const val = v => typeof v === 'function' ? v() : v;

// ---------------- light ----------------
let NIGHT_NOW = false, RIM = 1;
function light(mode, c, t) { NIGHT_NOW = false; Wd.setTime(false); RIM = 1; scene.fog = new THREE.Fog(0xf0c8a0, 120, 420); hemi.color.set(0xfff0dc); hemi.groundColor.set(0x6a5a40); hemi.intensity = mode === 'field' ? 1.15 : 1.0;
  sun.color.set(mode === 'eve' ? 0xffb880 : 0xffd8a8); sun.intensity = mode === 'field' ? 2.8 : 2.6; sunAt(c.x, 0, c.z, mode === 'eve' ? [0.8, 0.6, 0.7] : [0.55, 0.9, 0.7], 34); renderer.toneMappingExposure = 1.05; scene.environmentIntensity = 0.4; sun.castShadow = true; }
// ---------------- subtitles: short phrases in a dark pill ----------------
let caps = [];
export function buildCaptions(words) { caps = []; let cur = [];
  const flush = (nx) => { if (!cur.length) return; const a = cur[0][1], b = cur[cur.length - 1][2]; caps.push([a - 0.04, nx !== undefined && nx - b < 0.5 ? nx - 0.02 : b + 0.35, cur.map(w => w[0]).join(' ')]); cur = []; };
  words.forEach((w, i) => { cur.push(w); const nx = words[i + 1]; const txt = cur.map(q => q[0]).join(' '); if (/[,.!?:]$/.test(w[0]) || cur.length >= 3 || txt.length > 17 || !nx || nx[1] - w[2] > 0.35 || nx[3] !== w[3]) flush(nx ? nx[1] : undefined); }); }
export let showCaps = true; export function setCaps(v) { showCaps = v; }
function pill(s, x, y, size, a = 1, icon = false, col = '#fff') { octx.save(); octx.globalAlpha = a; octx.font = `600 ${size}px MS`; const tw = octx.measureText(s).width, pw = tw + size * 1.0 + (icon ? size * 1.1 : 0), ph = size * 1.75;
  octx.fillStyle = 'rgba(18,18,22,.55)'; octx.strokeStyle = 'rgba(255,255,255,.38)'; octx.lineWidth = 1.6; octx.beginPath(); octx.roundRect(x - pw / 2, y - ph / 2, pw, ph, ph * 0.32); octx.fill(); octx.stroke();
  if (icon) { const ix = x - pw / 2 + size * 0.55, s2 = size * 0.85; const gr = octx.createLinearGradient(ix, y + s2 / 2, ix + s2, y - s2 / 2); gr.addColorStop(0, '#feda75'); gr.addColorStop(0.4, '#d62976'); gr.addColorStop(1, '#4f5bd5'); octx.fillStyle = gr; octx.beginPath(); octx.roundRect(ix, y - s2 / 2, s2, s2, s2 * 0.28); octx.fill(); octx.strokeStyle = '#fff'; octx.lineWidth = 2; octx.beginPath(); octx.arc(ix + s2 / 2, y, s2 * 0.22, 0, PI * 2); octx.stroke(); }
  octx.fillStyle = col; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(s, x + (icon ? size * 0.55 : 0), y + 1); octx.restore(); }
function text(s, x, y, size, col = '#fff', a = 1, glowC = 'rgba(0,0,0,.7)') { octx.save(); octx.globalAlpha = a; octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = glowC; octx.shadowBlur = 24; octx.fillStyle = col; octx.fillText(s, x, y); octx.restore(); }
function drawCaption(t) { if (!showCaps || t >= END) return; const c = caps.find(k => t >= k[0] && t < k[1]); if (c) pill(c[2], W / 2, 976, 31, clamp((t - c[0]) / 0.08)); pill('husshuss', W / 2, 1060, 24, 0.95, true); }

// ---- cinematic extras: rim light behind whatever the camera looks at, drifting dust
const rim = new THREE.DirectionalLight(0xffc48a, 0); scene.add(rim); scene.add(rim.target);
const NDUST = 160, dustBase = new Float32Array(NDUST * 3), dustPos = new Float32Array(NDUST * 3);
{ const r = mulberry32(31); for (let i = 0; i < NDUST * 3; i++) dustBase[i] = r(); }
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: dustTex, size: 0.09, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xcfe6ff, toneMapped: false }));
dust.frustumCulled = false; scene.add(dust);
function cinema(t, mode) { const fw = new THREE.Vector3(); camera.getWorldDirection(fw); const tgt = camera.position.clone().addScaledVector(fw, 7);
  const green = false;
  rim.target.position.copy(tgt); rim.position.copy(tgt).addScaledVector(fw, 9).add(new THREE.Vector3(fw.z * 4, 5, -fw.x * 4)); rim.intensity = (green ? 0.15 : NIGHT_NOW ? 2.6 : 1.6) * RIM; rim.color.set(green ? 0xc48aff : NIGHT_NOW ? 0xffbf80 : 0xffd2a0);
  const B = [9, 6, 9], c = camera.position.clone().addScaledVector(fw, 4.5);
  for (let i = 0; i < NDUST; i++) for (let k = 0; k < 3; k++) { const drift = [0.05, 0.035, 0.04][k] * t * (0.4 + dustBase[(i * 3 + (k + 1) % 3)]); const v = (dustBase[i * 3 + k] + drift) % 1; dustPos[i * 3 + k] = c.getComponent(k) + (v - 0.5) * B[k]; }
  dustGeo.attributes.position.needsUpdate = true; dust.material.color.set(green ? 0xd8b8ff : NIGHT_NOW ? 0xbcd8ff : 0xffe2b8); dust.material.opacity = mode === 'class' ? 0.75 : 0.55; }

// ---------------- frame ----------------
export function renderFrame(t, frame = Math.round(t * 30)) {
  for (const a of E.actors) { rest(a); a.rotation.set(0, 0, 0); a.scale.setScalar(a.userData.baseScale); a.userData.torso.scale.set(1, 1, 1); a.userData.talk = false; a.userData.extra = a.userData.baseExtra; }
  partsBegin(); hideAll(); DOF.focus = -1; DOF.amt = 1; Wd.scoreM.map = Wd.SCORE0; Wd.rope.position.set(Wd.TX, 3.05, 0);
  let shot = SHOTS[SHOTS.length - 1]; for (const s of SHOTS) if (t >= val(s.t0) && t < val(s.t1)) { shot = s; break; }
  const k = clamp((t - val(shot.t0)) / Math.max(0.01, val(shot.t1) - val(shot.t0)));
  shot.fn(t, k);
  light(shot.mode, E.camTarget, t);
  for (const a of E.actors) applyFace(a, t);
  partsEnd();
  cinema(t, shot.mode); renderDOF();
  octx.setTransform(PR, 0, 0, PR, 0, 0); octx.globalAlpha = 1; octx.filter = 'contrast(1.16) saturate(1.1) brightness(0.98)'; octx.drawImage(glc, 0, 0, W, H); octx.filter = 'none';
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.4)'); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  // a punch flash on every big "GO!"
  for (const id of ['g03', 'g04', 'g05']) for (const o of ON.g) { const t0 = st(id) + o; if (t >= t0 && t < t0 + 0.1) { octx.fillStyle = `rgba(255,220,150,${0.16 * (1 - (t - t0) / 0.1)})`; octx.fillRect(0, 0, W, H); } }
  if (t < 0.3) { octx.fillStyle = `rgba(0,0,0,${1 - t / 0.3})`; octx.fillRect(0, 0, W, H); }
  drawCaption(t);
  if (t >= END) { octx.fillStyle = '#0a0806'; octx.fillRect(0, 0, W, H); const a = clamp((t - END) / 0.4); text('THE END', W / 2, 600, 92, '#ffd23a', a, 'rgba(255,150,40,.8)'); pill('husshuss', W / 2, 1060, 24, a, true); }
}
window.DBG = () => { const c = camera.position; const o = [[c.x, c.y, c.z].map(v => v.toFixed(1))]; for (const a of E.actors) if (a.position.y > -100) o.push([a.userData.o.shirt.toString(16), a.position.x.toFixed(1), a.position.y.toFixed(1), a.position.z.toFixed(1)]); return o; };
