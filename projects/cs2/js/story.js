// HUSS HUSS — Everybody Plays CS2. Cast, sets, ~1.5 s shots, light and subtitles on one timeline.
import * as E from './engine.js';
import * as Wd from './world.js';
import { T as TT, L } from './lines.js';
const { renderDOF, DOF, THREE, scene, camera, renderer, octx, glc, W, H, PR, PI, V, lerp, clamp, ease, HIDE, cam, setFace, applyFace, rest, idle, walk, run, headOf, handOf, partsBegin, partsEnd, burst, hemi, sun, sunAt, mulberry32 } = E;
export const T = TT;
const st = k => L[k][0], en = k => L[k][1];
const WS = window.WORDS;
const wAt = (w, after = 0) => { const x = WS.find(q => q[1] >= after && q[0].toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return x ? x[1] : after; };
const PX = Wd.PX2, LX = Wd.LX, SW = 0.36;

// ---------------- cast ----------------
const jersey = (c, s, fg = 'rgba(255,255,255,.92)') => E.canvasTex(256, 256, g => { g.fillStyle = c; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 0, 256, 18); g.fillStyle = fg; g.font = '900 104px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 138); });
const mailTex = E.canvasTex(256, 256, g => { g.fillStyle = '#3a6ad0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8a5a2a'; g.save(); g.translate(128, 128); g.rotate(-0.75); g.fillRect(-200, -12, 400, 24); g.restore(); g.fillStyle = '#ffd23a'; g.fillRect(40, 70, 46, 30); });
const chefTex = E.canvasTex(256, 256, g => { g.fillStyle = '#f6f6f6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#d8d8d8'; for (const y of [80, 140, 200]) for (const x of [96, 160]) { g.beginPath(); g.arc(x, y, 8, 0, PI * 2); g.fill(); } g.fillStyle = '#e8507a'; g.fillRect(0, 230, 256, 26); });
const A = o => E.avatar({ shoes: 0xf4f4f4, button: false, ...o });
const nar = A({ shirt: 0xff6a1f, torsoMap: jersey('#ff6a1f', '10'), pants: 0xffffff, hair: 'spiky', hairColor: 0x2a1a10, skin: '#e0a878', extra: 'iris:#7a5a3a cheeks', ph: 2 });
const gran = A({ shirt: 0xc86aa8, pants: 0x6a4a8a, shoes: 0xffffff, hair: 'bun', hairColor: 0xe0e0e0, glasses: true, skin: '#f2d2b4', extra: 'iris:#5a8a3a cheeks', ph: 3 });
const mail = A({ shirt: 0x3a6ad0, torsoMap: mailTex, pants: 0x2a3a6a, hair: 'cap', hairColor: 0x2a4a9a, skin: '#c98a5a', extra: 'iris:#3a2a1a mustache', fat: 0.25, ph: 4 });
const baker = A({ shirt: 0xf6f6f6, torsoMap: chefTex, pants: 0x3a3a3a, shoes: 0x2a2a2a, hair: 'short', hairColor: 0x3a2412, skin: '#f0c8a0', extra: 'iris:#3a6ad0 mustache cheeks', fat: 0.45, ph: 5 });
const SHIRTS = [0x3aa86a, 0xffc61a, 0x9a6aff, 0x2ab0c8];
const F = []; for (let i = 0; i < 4; i++) F.push(A({ shirt: SHIRTS[i], pants: [0x2a2a3a, 0x3a4a6a, 0x5a4a3a][i % 3], hair: ['long', 'cap', 'messy', 'layered'][i], hairColor: [0x5a3a1e, 0x2a1a10, 0x8a5a2a, 0x1a1208][i], skin: ['#f5d9b5', '#c98a5a', '#8a5a3a', '#f2d2b4'][i], extra: `iris:${['#5a8a3a', '#7a5a3a', '#3a6ad0', '#8a5a2a'][i]} cheeks`, ph: 20 + i }));
const RJ = jersey('#d8302a', 'N'); const RIV = []; for (let i = 0; i < 5; i++) RIV.push(A({ shirt: 0xd8302a, torsoMap: RJ, pants: 0x2a2a2a, hair: ['short', 'spiky', 'messy', 'cap', 'short'][i], hairColor: [0x1a1208, 0x2a1a10, 0x5a3a1e, 0xd8302a, 0x3a2412][i], skin: ['#c98a5a', '#f5d9b5', '#8a5a3a', '#e0a878', '#f2d2b4'][i], extra: `iris:#3a3a3a${i % 2 ? ' mustache' : ''}`, ph: 40 + i }));
for (const a of E.actors) { a.rotation.order = 'YXZ'; a.userData.baseExtra = a.userData.extra; }
// grandma's huge headphones, the baker's tall hat, the narrator's gaming headset (end)
function phones(a, col, sz = 1) { const g = new THREE.Group(); a.userData.head.add(g); const m = E.lam(col); E.box(1.7 * sz, 0.22, 0.36, m, 0, 0.82, 0, g); for (const s of [-1, 1]) { E.box(0.36, 1.0 * sz, 1.0 * sz, m, s * 0.86, 0.05, 0, g); E.box(0.12, 0.9 * sz, 0.9 * sz, E.lam(0x1a1a1a), s * 1.06, 0.05, 0, g); } return g; }
const granPhones = phones(gran, 0xff3a8a, 1.25); const narSet = phones(nar, 0x2a2a2a, 1.0);
{ const m = E.lam(0xffffff); E.box(1.2, 1.3, 1.2, m, 0, 1.25, 0, baker.userData.head); E.box(1.5, 0.5, 1.5, m, 0, 1.95, 0, baker.userData.head); }
const waves = []; { const rt = E.canvasTex(128, 128, g => { g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 52, 0, PI * 2); g.stroke(); }); for (let i = 0; i < 6; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, color: 0xff6ab8 })); m.visible = false; scene.add(m); waves.push(m); } }

// ---------------- helpers ----------------
function put(a, x, y, z, ry = 0, eyes, mouth) { a.position.set(x, y, z); a.rotation.set(0, ry, 0); if (eyes || mouth) setFace(a, eyes, mouth); }
const hd = (a, up = 0) => headOf(a, up);
const hideAll = () => { for (const a of E.actors) a.position.y = HIDE; for (const d of Wd.devs) d.position.y = -100; Wd.parcel.position.y = -100; Wd.ball.position.y = -100; Wd.can.position.y = -100; for (const m of [...Wd.puffs, ...Wd.qs, ...waves]) m.visible = false; granPhones.visible = false; narSet.visible = false; };
const focusOn = p => { DOF.focus = camera.position.distanceTo(p); };
const ON = [0.0, 0.26, 0.54];
function beat(t, id) { const s = st(id); let d = 9; for (const x of ON) if (t >= s + x - 0.04) d = t - (s + x - 0.04); return d < 9 ? Math.exp(-d * 9) : 0; }
const yell = (a, t, id, base = 'angry') => { const p = beat(t, id); setFace(a, base, p > 0.3 ? 'big' : 'grin'); a.userData.head.rotation.x = -0.2 * p; };
// hold a handheld console in front of the chest, screen toward the face
let DI = 0;
function hold(a, tex, look = true) { const d = Wd.devs[DI++ % Wd.devs.length]; const U = a.userData; U.armL.rotation.x = -0.95; U.armR.rotation.x = -0.95; U.armL.rotation.z = -0.5; U.armR.rotation.z = 0.5; if (look) U.head.rotation.x = 0.35;
  const p = handOf(a, 'armL').add(handOf(a, 'armR')).multiplyScalar(0.5); d.position.copy(p).add(V(0, 0.15, 0)); d.rotation.order = 'YXZ'; d.rotation.set(0.25, a.rotation.y, 0); d.scale.setScalar(0.8); d.userData.sc.material.map = tex; return d; }
function crouchWalk(a, ph) { const U = a.userData; walk(a, ph, 0.35); U.legL.rotation.x -= 1.0; U.legR.rotation.x -= 1.0; a.position.y -= 0.75; a.rotation.x = 0.3; U.armL.rotation.x = -0.9; U.armR.rotation.x = -0.9; U.head.rotation.x = -0.3; }

// ---------------- shots ----------------
const SHOTS = [];
const S = (t0, t1, mode, fn) => SHOTS.push({ t0, t1, mode, fn });
const SHT = Wd.SH[0];
// the street: everybody hunched over a console
function gamers(t, tex = SHT, cheer = 0) { F.forEach((a, i) => { const x = -26 + ((t * 2.2 + i * 7) % 22); put(a, i === 1 ? -14 : x, SW, [9.2, 10.6, 9.8, 11.2][i], i === 1 ? 0.2 : PI / 2 - 0.35, cheer ? 'happy' : 'half', cheer ? 'big' : 'flat'); if (i !== 1) walk(a, t * 4 + i, 0.3); hold(a, tex); if (cheer && i % 2) { a.userData.armR.rotation.x = -2.9; } }); }
const ex = () => wAt('except', 2) - 0.1;
S(0, ex, 'day', (t, k) => { gamers(t); cam(V(lerp(-24, -20, ease(k)), 5.2, 26), V(-16, 3.4, 10), 46); focusOn(V(-16, 3, 10)); });
S(ex, () => st('g01') - 0.05, 'day', (t, k) => { gamers(t); put(nar, -8, SW, 11.2, 0.2, 'smug', 'smirk'); idle(nar, t); Wd.ball.position.copy(handOf(nar, 'armR')).add(V(0.3, 0.6, 0.3)); nar.userData.armR.rotation.x = -0.4; cam(hd(nar).add(V(lerp(0.6, 0.3, k), -0.6, lerp(7, 6, ease(k)))), hd(nar).add(V(0, -0.9, 0)), 40); focusOn(hd(nar)); });
// "Go! Go! Go!" — the street shouts into their consoles
S(() => st('g01') - 0.05, () => st('n02') - 0.05, 'day', (t, k) => { gamers(t); const a = F[1]; yell(a, t, 'g01'); a.userData.head.rotation.x += 0.1; cam(hd(a).add(V(lerp(1.2, 0.8, k), -0.4, lerp(5.4, 4.6, ease(k)))), hd(a).add(V(0, -0.6, 0)), 40); focusOn(hd(a)); });
// the baker between the cakes
function bakerAt(t) { put(baker, Wd.BKX + 0.4, SW, 6.6, 0, 'half', 'flat'); idle(baker, t); hold(baker, SHT); }
S(() => st('n02') - 0.05, () => st('g02') - 0.05, 'day', (t, k) => { bakerAt(t); cam(V(Wd.BKX + lerp(-1.5, 0, ease(k)), 5.6, 19), V(Wd.BKX, 4.8, 7.5), 42); focusOn(V(Wd.BKX, 5, 7)); });
S(() => st('g02') - 0.05, () => st('n03') - 0.05, 'day', (t, k) => { bakerAt(t); yell(baker, t, 'g02'); const h = hd(baker); cam(h.clone().add(V(0.5, -0.2, lerp(4.8, 4.2, k))), h.clone().add(V(0, -0.3, 0)), 40); focusOn(h); });
// grandma at the bus stop with very loud headphones
const loudAt = () => wAt('very', 12) - 0.1;
function granBench(t) { put(gran, Wd.BSX, SW, 8.7, 0, 'happy', 'smile'); const U = gran.userData; U.legL.rotation.x = -1.45; U.legR.rotation.x = -1.45; gran.position.y = SW + 1.45 - 2 + 0.2; granPhones.visible = true; hold(gran, SHT); const b = Math.abs(Math.sin(t * 9)); U.head.rotation.z = (b - 0.5) * 0.12; if (t > loudAt()) { granPhones.scale.setScalar(1 + b * 0.06); waves.forEach((w, i) => { const q = ((t * 1.4 + i / 6) % 1); w.visible = true; w.position.copy(hd(gran)).add(V(0, 0.3, 0)); w.scale.setScalar(1.5 + q * 7); w.material.opacity = 0.75 * (1 - q); }); } }
S(() => st('n03') - 0.05, loudAt, 'day', (t, k) => { granBench(t); cam(V(Wd.BSX + lerp(1.2, 0.4, k), 3.0, lerp(17, 16, k)), V(Wd.BSX, 2.9, 8.7), 42); focusOn(hd(gran)); });
S(loudAt, () => st('n04') - 0.05, 'day', (t, k) => { granBench(t); 
  const h = hd(gran); cam(h.clone().add(V(lerp(1.0, 0.6, k), 0.0, lerp(5.4, 4.8, ease(k)))), h.clone().add(V(0, -0.3, 0)), 42); focusOn(h); });
// the mailman plants the parcel... and runs
const plantAt = () => wAt('plants', 17) - 0.1, runsAt = () => wAt('runs', 18.5) - 0.2;
function mailRun(t) { const P = V(0, SW, 0.8); Wd.parcel.position.copy(P); Wd.parcel.userData.led.visible = Math.sin(t * 14) > 0;
  if (t < plantAt()) { const q = clamp((t - st('n04')) / (plantAt() - st('n04'))); put(mail, lerp(-7, -0.2, q), SW, 2.4, PI / 2, 'half', 'flat'); walk(mail, t * 5, 0.4); Wd.parcel.position.copy(handOf(mail, 'armR')).add(V(0, -0.4, 0.3)); mail.userData.armR.rotation.x = -1.2; mail.userData.armL.rotation.x = -1.2; }
  else if (t < runsAt()) { put(mail, -0.2, SW, -0.6, 0, 'angry', 'flat'); E.crouch(mail); mail.position.y -= 0.5; }
  else { const q = t - runsAt(); put(mail, 1.5 + q * 9, SW, 4.0 + q * 2.5, PI / 2 + 0.3, 'huge', 'o'); run(mail, t * 12); } }
S(() => st('n04') - 0.05, plantAt, 'day', (t, k) => { mailRun(t); cam(V(lerp(-6, -3, ease(k)), 4.2, 15), V(-2, 2.8, 1.5), 44); focusOn(V(-2, 2.5, 2)); });
S(plantAt, runsAt, 'day', (t, k) => { mailRun(t); const p = Wd.parcel.position; cam(V(lerp(1.5, 0.8, ease(k)), 3.2, 13), V(0, 1.6, 1.6), 40); focusOn(p); });
S(runsAt, () => st('n05') - 0.05, 'day', (t, k) => { mailRun(t); cam(V(-2, 3.8, 18), V(3, 2.6, 6), 46); focusOn(hd(mail)); });
// the living room: FIFA, GOOOAL!
const goalAt = () => wAt('goooal', 23) - 0.1;
function couch(t, tex) { const jump = t > goalAt() && t < st('n06') - 0.1; Wd.tvM.map = jump ? Wd.FBG : tex; const U = nar.userData;
  if (!jump) { put(nar, LX, 0.3, 0.2, 0, 'angry', 'flat'); U.legL.rotation.x = -1.45; U.legR.rotation.x = -1.45; nar.position.y = 0.3 + 1.8 - 2 + 0.25; hold(nar, tex, false); Wd.devs[(DI - 1) % Wd.devs.length].userData.sc.visible = false; }
  else { const j = Math.abs(Math.sin((t - goalAt()) * 7)); put(nar, LX, 0.3 + j * 1.6, 1.4, 0, 'happy', 'big'); U.armL.rotation.x = -PI + 0.2; U.armR.rotation.x = -PI + 0.2; U.armL.rotation.z = -0.5; U.armR.rotation.z = 0.5; } }
S(() => st('n05') - 0.05, goalAt, 'room', (t, k) => { couch(t, Wd.FB); cam(V(LX + lerp(2.4, 1.6, k), 4.4, 6.2), hd(nar).add(V(0, -0.8, 0)), 46); focusOn(hd(nar)); });
S(goalAt, () => st('n06') - 0.05, 'room', (t, k) => { couch(t, Wd.FB); cam(V(LX - 1.0, 2.6, 6.6), V(LX, 4.6, 1.0), 58); focusOn(hd(nar)); });
// the whole town looks in through the window
function peekers(t) { [F[0], gran, mail, baker].forEach((a, i) => { put(a, LX + 0.9 + i * 1.3, 0.9 + (i % 2) * 0.3, -5.6, 0, 'wide', 'o'); a.userData.head.rotation.z = (i - 1.5) * 0.08; }); granPhones.visible = true; }
S(() => st('n06') - 0.05, () => wAt('like', 28) - 0.1, 'room', (t, k) => { couch(t, Wd.FB); peekers(t); cam(V(LX + 3.4, 4.4, lerp(5.6, 5.0, ease(k))), V(LX + 2.6, 4.6, -4.4), 46); focusOn(V(LX + 2.6, 4.8, -4.4)); DOF.amt = 0.5; });
S(() => wAt('like', 28) - 0.1, () => st('n07') - 0.05, 'room', (t, k) => { couch(t, Wd.FB); peekers(t); nar.userData.head.rotation.y = 0.5; setFace(nar, 'side', 'flat'); cam(hd(nar).add(V(0.4, 0.1, lerp(3.6, 3.2, k))), hd(nar), 40); focusOn(hd(nar)); });
// the match
const HOME = () => [gran, mail, baker, F[0], F[1], nar];
function lineUp(t) { HOME().forEach((a, i) => { put(a, PX - 6 - (i % 3) * 3.4, 0, (i - 2.5) * 3.4, PI / 2, 'half', 'flat'); idle(a, t + i); }); RIV.forEach((a, i) => { put(a, PX + 6 + (i % 2) * 3.4, 0, (i - 2) * 3.8, -PI / 2, 'angry', 'flat'); idle(a, t + i); }); Wd.ball.position.set(PX, 0.55, 0); granPhones.visible = true; }
S(() => st('n07') - 0.05, () => wAt('our', 31.5) - 0.1, 'field', (t, k) => { lineUp(t); cam(V(PX + lerp(-8, 2, ease(k)), 12, 40), V(PX, 2, 0), 44); DOF.amt = 0.4; });
S(() => wAt('our', 31.5) - 0.1, () => st('n08') - 0.05, 'field', (t, k) => { lineUp(t); RIV.forEach(a => { const U = a.userData; U.armL.rotation.x = -2.6; U.armR.rotation.x = -2.6; U.armL.rotation.z = -1.1; U.armR.rotation.z = 1.1; setFace(a, 'smug', 'grin'); }); cam(V(PX + 3, 4.6, lerp(23, 21, ease(k))), V(PX + 7, 3.8, 0), 46); focusOn(hd(RIV[2])); });
S(() => st('n08') - 0.05, () => st('n09') - 0.05, 'field', (t, k) => { lineUp(t); put(nar, PX - 2.4, 0, 5, 0.3, 'smug', 'grin'); const U = nar.userData; const s = Math.sin(t * 5); U.armL.rotation.x = -PI + 0.1; U.armR.rotation.x = -PI + 0.1; a2(nar, s); cam(hd(nar).add(V(lerp(0.8, 0.4, k), -0.8, lerp(7.6, 6.6, ease(k)))), hd(nar).add(V(0, -1.0, 0)), 40); focusOn(hd(nar)); });
function a2(a, s) { a.rotation.z = s * 0.12; }
// they never touched a real ball
function puzzled(t) { [gran, mail, baker, F[0]].forEach((a, i) => { const ang = i / 4 * PI * 2 + 0.4; put(a, PX + Math.cos(ang) * 2.6, 0, Math.sin(ang) * 2.6, -ang - PI / 2, i % 2 ? 'wide' : 'side', 'o'); a.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang)); a.userData.head.rotation.x = 0.4; E.crouch(a); a.position.y = -0.3; if (i === 1) { a.userData.armR.rotation.x = -0.8 + Math.sin(t * 6) * 0.3; } }); Wd.ball.position.set(PX, 0.55, 0); granPhones.visible = true;
  [mail, baker].forEach((a, i) => { const q = Wd.qs[i]; q.visible = true; q.position.copy(hd(a)).add(V(0, 1.9 + Math.sin(t * 4 + i) * 0.15, 0)); }); }
S(() => st('n09') - 0.05, () => st('n10') - 0.05, 'field', (t, k) => { puzzled(t); cam(V(PX + 1.5, lerp(10.5, 9.5, k), 12.5), V(PX, 1.0, 0), 46); focusOn(V(PX, 1, 0)); });
// grandma throws a smoke
const SMK = () => st('n10') + 0.7;
function smoke(t, n = 46) { const t0 = SMK(); if (t < t0) return; const r = mulberry32(8); Wd.puffs.forEach((m, i) => { if (i >= n) return; const d = r() * 6.5, a = r() * PI * 2, h = r(); const g = clamp((t - t0 - i * 0.02) / 1.2); if (g <= 0) return; m.visible = true; m.position.set(PX + 4 + Math.cos(a) * d * ease(g), 1 + h * 4 * ease(g), Math.sin(a) * d * ease(g)); m.scale.setScalar(2 + ease(g) * 5); m.material.opacity = 0.75; }); }
S(() => st('n10') - 0.05, () => st('n11') - 0.05, 'field', (t, k) => { put(gran, PX - 4, 0, 2, PI / 2 - 0.2, 'angry', 'grin'); granPhones.visible = true; const q = clamp((t - st('n10')) / 0.7); gran.userData.armR.rotation.x = lerp(-2.8, -1.0, ease(q)); const c = t < SMK() ? handOf(gran, 'armR') : V(PX + 4, 0.35, 0); if (t < SMK()) Wd.can.position.copy(c); else { const f = clamp((t - SMK() + 0.3) / 0.3); Wd.can.position.set(PX + 4, 0.35, 0); }
  RIV.forEach((a, i) => { put(a, PX + 6 + (i % 2) * 3.4, 0, (i - 2) * 3.8, -PI / 2, 'wide', 'o'); }); smoke(t); cam(V(PX + 3, 3.8, lerp(13, 12, k)), V(PX - 1.5, 3.0, 1), 50); focusOn(hd(gran)); });
// the mailman crouch-walks the whole game
S(() => st('n11') - 0.05, () => st('n12') - 0.05, 'field', (t, k) => { smoke(t); const q = t - st('n11'); put(mail, PX - 2 + q * 2.2, 0, 10.0, PI / 2 - 0.7, 'angry', 'flat'); crouchWalk(mail, t * 6); RIV.forEach((a, i) => { put(a, PX + 6 + (i % 2) * 3.4, 0, (i - 2) * 3.8, -PI / 2, 'wide', 'o'); }); cam(V(mail.position.x + 3.0, 3.0, 22.5), hd(mail).add(V(0.8, -0.8, 0)), 40); focusOn(hd(mail)); });
// the baker: "Rush B!"
S(() => st('n12') - 0.05, () => st('n13') - 0.05, 'field', (t, k) => { smoke(t, 20); const q = t - st('n12'); put(baker, PX - 6 + q * 3.5, 0, 9.5, 0.6, 'angry', t > wAt('rush', 47) - 0.1 ? 'big' : 'talk'); run(baker, t * 10); const U = baker.userData; U.armR.rotation.x = -PI / 2 - 0.2; cam(hd(baker).add(V(lerp(6.0, 5.4, k), 0.0, 7.0)), hd(baker).add(V(0, -0.9, 0)), 42); focusOn(hd(baker)); });
// the other team just stands there
S(() => st('n13') - 0.05, () => st('n14') - 0.05, 'field', (t, k) => { RIV.forEach((a, i) => { put(a, PX + 8 + (i % 2) * 3.4, 0, (i - 2) * 3.8, -PI / 2 + (i - 2) * 0.2, i % 2 ? 'wide' : 'dead', i % 2 ? 'o' : 'flat'); idle(a, t + i); if (i === 2) { a.userData.armR.rotation.x = -2.8; a.userData.armR.rotation.z = 0.6; } if (i < 5) { const m = Wd.qs[i]; m.visible = true; m.position.copy(hd(a)).add(V(0, 2.0 + Math.sin(t * 3 + i) * 0.15, 0)); } });
  cam(V(PX - 2, 4.6, lerp(15, 13.5, ease(k))), V(PX + 9, 4.2, 0), 46); focusOn(hd(RIV[2])); });
// eleven goals
const scoreAt = t => clamp(Math.floor((t - st('n14') + 0.1) / ((wAt('goals', 53.6) + 0.3 - st('n14')) / 11)) + 1, 0, 11);
S(() => st('n14') - 0.05, () => wAt('goals', 53.6) + 0.35, 'field', (t, k) => { const q = ((t - st('n14')) * 5.4) % 1; const r = mulberry32(Math.floor((t - st('n14')) * 5.4) + 3); Wd.ball.position.set(PX + 34 + q * 11, 0.6 + q * (1 + r() * 2.6), (r() - 0.5) * 8 * q); Wd.ball.rotation.set(t * 9, t * 7, 0);
  [baker, mail, F[0]].forEach((a, i) => { put(a, PX + 30 - i * 3, 0, (i - 1) * 3, PI / 2, 'happy', 'big'); run(a, t * 10 + i); }); cam(V(PX + 50, 4.2, 9), V(PX + 38, 2.4, 0), 50); focusOn(V(PX + 44, 2, 0)); });
S(() => wAt('goals', 53.6) + 0.35, () => st('g03') - 0.05, 'field', (t, k) => { cam(Wd.SB.clone().add(V(0, 0.2, lerp(25, 23, ease(k)))), Wd.SB, 46); focusOn(Wd.SB); });
S(() => st('g03') - 0.05, () => st('n15') - 0.05, 'field', (t, k) => { [gran, mail, baker, F[0], F[1]].forEach((a, i) => { put(a, PX + 26 - (i % 3) * 2.6, 0, (i - 2) * 2.2, PI / 2 - 0.4, 'angry', 'grin'); yell(a, t, 'g03'); const j = beat(t, 'g03'); a.position.y = j * 0.9; a.userData.armL.rotation.x = -PI + 0.3; a.userData.armR.rotation.x = -PI + 0.3; }); granPhones.visible = true; cam(V(PX + 33, 3.4, lerp(10, 9, k)), V(PX + 24, 3.6, 0), 46); focusOn(hd(baker)); });
// I didn't touch the ball once
S(() => st('n15') - 0.05, () => st('n16') - 0.05, 'field', (t, k) => { put(nar, PX - 20, 0, 6, 0.2, 'sad', 'frown'); idle(nar, t); const q = clamp((t - st('n15')) / 2.4); Wd.ball.position.set(PX - 30 + q * 20, 0.55, 3.2); Wd.ball.rotation.z = -q * 30; if (q > 0.6) nar.userData.head.rotation.y = -0.5;
  cam(V(PX - 20 + lerp(1.2, 0.6, k), 3.2, lerp(15, 13.5, ease(k))), V(PX - 20, 3.0, 5), 42); focusOn(hd(nar)); });
// now everybody plays FIFA
S(() => st('n16') - 0.05, () => wAt('except', 61.5) - 0.1, 'day', (t, k) => { gamers(t, Wd.FBG, 1); cam(V(lerp(-22, -18, ease(k)), 5.4, 25), V(-15, 3.6, 10), 46); focusOn(V(-15, 3, 10)); });
S(() => wAt('except', 61.5) - 0.1, () => st('n17') - 0.05, 'day', (t, k) => { gamers(t, Wd.FBG, 1); put(nar, -12, SW, 13.0, 0.0, 'smug', 'smirk'); idle(nar, t); cam(hd(nar).add(V(lerp(0.6, 0.3, k), -0.4, lerp(5.4, 4.6, ease(k)))), hd(nar).add(V(0, -0.5, 0)), 40); focusOn(hd(nar)); });
// I play CS2. Go! Go! Go!
function couchCS(t) { Wd.tvM.map = SHT; put(nar, LX, 0.3, 0.2, 0, 'angry', 'flat'); const U = nar.userData; U.legL.rotation.x = -1.45; U.legR.rotation.x = -1.45; nar.position.y = 0.3 + 1.8 - 2 + 0.25; narSet.visible = true; hold(nar, SHT, false); Wd.devs[(DI - 1) % Wd.devs.length].userData.sc.visible = false; }
S(() => st('n17') - 0.05, () => st('g04') - 0.05, 'room', (t, k) => { couchCS(t); setFace(nar, 'smug', 'smirk'); cam(V(LX - 1.0, 2.2, 6.4), V(LX, 5.0, 0.8), 52); focusOn(hd(nar)); });
const lastShot = (t, k) => { couchCS(t); yell(nar, t, 'g04'); const h = hd(nar); cam(h.clone().add(V(lerp(0.6, 0.3, k), -0.2, lerp(4.6, 4.0, ease(k)))), h.clone().add(V(0, -0.3, 0)), 40); focusOn(h); };
S(() => st('g04') - 0.05, () => en('g04') + 0.4, 'room', lastShot);
S(() => en('g04') + 0.4, 999, 'room', (t, k) => lastShot(t, 1));
const END = 999;
const val = v => typeof v === 'function' ? v() : v;

// ---------------- light ----------------
let NIGHT_NOW = false, RIM = 1;
const PL = []; for (let i = 0; i < 2; i++) { const p = new THREE.PointLight(0xffe0b0, 0, 30, 1.4); scene.add(p); PL.push(p); }
function light(mode, c, t) { NIGHT_NOW = false; Wd.setTime(false); RIM = 1; PL.forEach(p => p.intensity = 0); sun.castShadow = true;
  if (mode === 'room') { scene.fog = null; hemi.color.set(0xfff4e8); hemi.groundColor.set(0x8a6a4a); hemi.intensity = 0.7; sun.color.set(0xfff0d8); sun.intensity = 1.2; sunAt(LX, 0, 0, [0.3, 0.9, 0.6], 16); renderer.toneMappingExposure = 1.05; scene.environmentIntensity = 0.3;
    PL[0].position.set(LX - 3, 7.5, 3); PL[0].intensity = 30; PL[1].position.set(LX, 4.4, 6.2); PL[1].color.set(t > goalAt() && t < st('n06') ? 0xffe07a : 0x9ad8ff); PL[1].intensity = 22; return; }
  scene.fog = new THREE.Fog(0xf0c8a0, 120, 420); hemi.color.set(0xfff0dc); hemi.groundColor.set(0x6a5a40); hemi.intensity = mode === 'field' ? 1.15 : 1.0;
  sun.color.set(0xffd8a8); sun.intensity = mode === 'field' ? 2.8 : 2.6; sunAt(c.x, 0, c.z, [0.55, 0.9, 0.7], 34); renderer.toneMappingExposure = 1.05; scene.environmentIntensity = 0.4; }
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
  partsBegin(); hideAll(); DI = 0; for (const d of Wd.devs) d.userData.sc.visible = true; granPhones.scale.setScalar(1); DOF.focus = -1; DOF.amt = 1; Wd.tvM.map = Wd.FB;
  const sc = t < st('n14') ? 0 : scoreAt(t); Wd.scoreM.map = Wd.SCORES[t > wAt('goals', 53.6) ? 11 : sc];
  let shot = SHOTS[SHOTS.length - 1]; for (const s of SHOTS) if (t >= val(s.t0) && t < val(s.t1)) { shot = s; break; }
  const k = clamp((t - val(shot.t0)) / Math.max(0.01, val(shot.t1) - val(shot.t0)));
  shot.fn(t, k);
  light(shot.mode, E.camTarget, t);
  for (const a of E.actors) applyFace(a, t);
  partsEnd();
  cinema(t, shot.mode); renderDOF();
  octx.setTransform(PR, 0, 0, PR, 0, 0); octx.globalAlpha = 1; octx.filter = 'contrast(1.16) saturate(1.1) brightness(0.98)'; octx.drawImage(glc, 0, 0, W, H); octx.filter = 'none';
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.4)'); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  for (const t0 of [goalAt()]) if (t >= t0 && t < t0 + 0.15) { octx.fillStyle = `rgba(255,230,150,${0.3 * (1 - (t - t0) / 0.15)})`; octx.fillRect(0, 0, W, H); }
  if (t < 0.3) { octx.fillStyle = `rgba(0,0,0,${1 - t / 0.3})`; octx.fillRect(0, 0, W, H); }
  drawCaption(t);
}
window.DBG = () => { const c = camera.position; const o = [[c.x, c.y, c.z].map(v => v.toFixed(1))]; for (const a of E.actors) if (a.position.y > -100) o.push([a.userData.o.shirt.toString(16), a.position.x.toFixed(1), a.position.y.toFixed(1), a.position.z.toFixed(1)]); return o; };
