// HUSS HUSS — Nobody Locks In Except Me. Cast, sets, ~1.5 s shots, light and subtitles on one timeline.
import * as E from './engine.js';
import * as Wd from './world.js';
import { T as TT, L } from './lines.js';
const { renderDOF, DOF, THREE, scene, camera, renderer, octx, glc, W, H, PR, PI, V, lerp, clamp, ease, HIDE, cam, setFace, applyFace, rest, idle, walk, crouch, headOf, handOf, partsBegin, partsEnd, burst, hemi, sun, sunAt, mulberry32 } = E;
export const T = TT;
const st = k => L[k][0], en = k => L[k][1];
const WS = window.WORDS;
const wAt = (w, after = 0) => { const x = WS.find(q => q[1] >= after && q[0].toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return x ? x[1] : after; };
const GX = Wd.GX, TH = Wd.TH, CX = Wd.CX, PX = Wd.PX, PZ = Wd.PZ, FX = Wd.FX, FZ = Wd.FZ, KX = Wd.KX, OX = Wd.OX, SW = 0.36, FL = 0.3;

// ---------------- cast ----------------
const hussHoodie = E.canvasTex(256, 256, g => { g.fillStyle = '#2a4fd0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1f3ea8'; g.fillRect(0, 0, 256, 16);
  const r = mulberry32(5); for (let i = 0; i < 26; i++) { g.fillStyle = ['#ffffff', '#ffd23a', '#ff8ac8'][i % 3]; g.globalAlpha = 0.7; const x = r() * 256, y = 20 + r() * 230, s = 2 + r() * 3; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? s * 0.45 : s, a = -PI / 2 + k * PI / 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } g.globalAlpha = 1;
  g.fillStyle = '#ffd23a'; g.fillRect(92, 14, 9, 84); g.fillRect(155, 14, 9, 84); g.beginPath(); g.ellipse(96, 104, 7, 10, 0, 0, PI * 2); g.ellipse(160, 104, 7, 10, 0, 0, PI * 2); g.fill();
  g.font = '900 34px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23a'; g.fillText('HUSS HUSS', 128, 186); });
const suitTex = E.canvasTex(256, 256, g => { g.fillStyle = '#2a2236'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f4f0e8'; g.beginPath(); g.moveTo(98, 0); g.lineTo(158, 0); g.lineTo(128, 120); g.fill(); g.fillStyle = '#8a1a3a'; g.beginPath(); g.moveTo(120, 8); g.lineTo(136, 8); g.lineTo(140, 100); g.lineTo(128, 118); g.lineTo(116, 100); g.fill(); g.fillStyle = '#d8b040'; g.beginPath(); g.arc(128, 160, 7, 0, PI * 2); g.arc(128, 200, 7, 0, PI * 2); g.fill(); });
const fireTex = E.canvasTex(256, 256, g => { g.fillStyle = '#2a2a3a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffd23a'; g.fillRect(0, 150, 256, 22); g.fillStyle = '#c8c8c8'; g.fillRect(0, 156, 256, 10); });
const A = o => E.avatar({ shoes: 0xf4f4f4, button: false, ...o });
export const huss = A({ shirt: 0x2a4fd0, torsoMap: hussHoodie, pants: 0x2a44b8, hair: 'none', hairColor: 0x2a4fd0, skin: '#f5d9b5', extra: 'iris:#2aa8c8', ph: 1 });
const mayor = A({ shirt: 0x2a2236, torsoMap: suitTex, pants: 0x1a1622, shoes: 0x1a1a1a, hair: 'grandpa', hairColor: 0xe8e8e8, skin: '#f0d0b0', extra: 'iris:#6a3a9a mustache', fat: 0.35, ph: 2 });
const teacher = A({ shirt: 0x8a6a4a, pants: 0x4a3a2a, shoes: 0x3a2a1a, hair: 'grandpa', hairColor: 0xc8c8c8, glasses: true, skin: '#f2d2b4', extra: 'iris:#5a8a3a mustache', ph: 3 });
const driver = A({ shirt: 0x3a5ad8, pants: 0x2a2a3a, hair: 'cap', hairColor: 0x1a3a8a, skin: '#c98a5a', extra: 'iris:#7a5a3a', ph: 4 });
const ff = [A({ shirt: 0x2a2a3a, torsoMap: fireTex, pants: 0x2a2a3a, shoes: 0x1a1a1a, hair: 'cap', hairColor: 0xc8302a, skin: '#e0a878', extra: 'iris:#3a6ad0 mustache', ph: 5 }), A({ shirt: 0x2a2a3a, torsoMap: fireTex, pants: 0x2a2a3a, shoes: 0x1a1a1a, hair: 'cap', hairColor: 0xc8302a, skin: '#8a5a3a', extra: 'iris:#7a5a3a', ph: 6 })];
const SHIRTS = [0xe8402a, 0x3aa86a, 0xffc61a, 0x9a6aff, 0x2ab0c8, 0xf26aa0, 0xff8a1f, 0x5a6a8a, 0x3a5ad8, 0xc8503a, 0x6ac83a, 0xd8a03a];
const HAIRS = ['short', 'long', 'cap', 'messy', 'bun', 'layered', 'spiky', 'small', 'long', 'short', 'cap', 'messy'];
const SKINS = ['#f5d9b5', '#c98a5a', '#8a5a3a', '#f2d2b4', '#e0a878', '#f5d9b5', '#c98a5a'];
const IRIS = ['#5a8a3a', '#7a5a3a', '#3a6ad0', '#8a5a2a', '#2a8a8a', '#6a4a9a', '#3a3a3a'];
const F = []; for (let i = 0; i < 12; i++) F.push(A({ shirt: SHIRTS[i], pants: [0x2a2a3a, 0x3a4a6a, 0x5a4a3a][i % 3], hair: HAIRS[i], hairColor: [0x1a1208, 0x5a3a1e, 0xc8c8c8, 0x2a1a10, 0x8a5a2a, 0x3a2412, 0xd8a040][i % 7], skin: SKINS[i % 7], extra: `iris:${IRIS[i % 7]} cheeks`, ph: 20 + i }));
for (const a of E.actors) { a.rotation.order = 'YXZ'; a.userData.baseExtra = a.userData.extra; }
// Huss's hood (he never takes it off)
{ const hm = E.lam(0x2a4fd0), hd2 = E.lam(0x1f3ea8), h = huss.userData.head; E.box(1.66, 0.26, 1.62, hm, 0, 0.8, -0.04, h); E.box(1.66, 1.62, 0.24, hm, 0, 0.06, -0.84, h); for (const s of [-1, 1]) E.box(0.24, 1.5, 1.62, hm, s * 0.83, 0.1, -0.04, h); E.box(1.7, 0.2, 0.2, hd2, 0, 0.66, 0.8, h); for (const s of [-1, 1]) E.box(0.2, 1.3, 0.2, hd2, s * 0.83, 0.05, 0.8, h);
  const stT = E.canvasTex(128, 128, g => { g.fillStyle = '#ffd23a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 58, a = -PI / 2 + i * PI / 5; g.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } g.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), new THREE.MeshBasicMaterial({ map: stT, transparent: true })); m.position.set(0.55, 0.62, 0.92); h.add(m); }
// the mayor's eyes glow purple when the act drops
const evilGlow = new THREE.Group(); mayor.userData.head.add(evilGlow);
for (const x of [-0.25, 0.25]) { E.glow(Wd.purpleGlowT, 0.75, x, 0.0, 0.72, evilGlow, 0.95); const d = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), new THREE.MeshBasicMaterial({ color: 0xf6e6ff, toneMapped: false })); d.position.set(x, 0, 0.675); d.scale.y = 0.8; evilGlow.add(d); }

// ---------------- helpers ----------------
function put(a, x, y, z, ry = 0, eyes, mouth) { a.position.set(x, y, z); a.rotation.set(0, ry, 0); if (eyes || mouth) setFace(a, eyes, mouth); }
const sit = (a, y) => { const U = a.userData; a.position.y = y; U.legL.rotation.x = -1.45; U.legR.rotation.x = -1.45; U.armL.rotation.x = -0.6; U.armR.rotation.x = -0.6; };
const talk = (a, on = true) => { a.userData.talk = on; };
const hd = (a, up = 0) => headOf(a, up);
const hideAll = () => { for (const a of E.actors) a.position.y = HIDE; for (const o of [Wd.torchM, ...Wd.notes, ...Wd.zzz, ...Wd.phones]) o.visible = false; Wd.torch.intensity = 0; Wd.chalk.position.y = -100; };
const focusOn = p => { DOF.focus = camera.position.distanceTo(p); };
const daze = (a, t, k = 1) => { const U = a.userData; U.head.rotation.z = Math.sin(t * 1.3 + U.ph) * 0.12 * k + 0.12 * k; U.head.rotation.x = 0.12 * k; U.armL.rotation.x = -0.25 * k; U.armR.rotation.x = -0.25 * k; a.rotation.z = Math.sin(t * 1.1 + U.ph) * 0.04 * k; };
function phoneIn(a, i, side = 'armR', ax = -1.35) { const p = Wd.phones[i]; p.visible = true; const U = a.userData; U[side].rotation.x = ax; U[side].rotation.z = side === 'armR' ? 0.35 : -0.35; p.position.copy(handOf(a, side)).add(V(0, 0.45, 0).applyEuler(a.rotation)); p.rotation.set(-0.35, a.rotation.y, 0); }
// notes drifting out of the tower toward the street
function notesOut(t, t0, n = 40, spread = 1) { const r = mulberry32(12); Wd.notes.forEach((m, i) => { const ph = r(), sp = 0.55 + r() * 0.5, life = ((t - t0) * sp * 0.22 + ph) % 1; if (t < t0 + ph * 2 || i >= n) return; m.visible = true;
  const p = Wd.SPK.clone().lerp(V(GX - 40 + r() * 80, 4 + r() * 10, 12 + r() * 10), life); p.y += Math.sin(t * 2 + i) * 0.8; m.position.copy(p); const s = (0.9 + r() * 0.8) * spread * (1 - Math.abs(life - 0.5)); m.scale.setScalar(s * 3.8); m.material.opacity = Math.min(1, life * 6) * (1 - life * 0.4); }); }
const songOn = () => wAt('plays', 26);
const SONG_OFF = () => st('n16') + 0.6;

// ---------------- scenes ----------------
const LP = -12; // the lamp the phone guy walks into
function street(t, dazed = 0) {
  const P = [[F[0], -26, 1, 9.0, 'half'], [F[1], -6, -1, 9.6, 'half'], [F[2], -30, 1, 10.6, 'side'], [F[3], -2, -1, 8.4, 'half'], [F[4], -36, 1, 9.4, 'closed']];
  const D = [[-21, 8.6], [-13.5, 8.6], [-18, 11.6], [-10, 8.8], [-24, 11.6]];
  P.forEach(([a, x0, d, z, e], i) => { const ry = d > 0 ? PI / 2 : -PI / 2;
    if (!dazed) { put(a, x0 + d * (t % 30) * 1.4, SW, z, ry, e, 'flat'); walk(a, t * 5 + a.userData.ph, 0.4); if (i < 2) phoneIn(a, i); return; }
    const sT = wAt('stops', 32), tt = Math.min(t, sT) - st('n09'), z2 = t > sT - 0.3;
    put(a, D[i][0] + d * tt * 1.4, SW, D[i][1], lerp(ry, 0.15 * (i - 2), ease(clamp((t - sT) / 0.6))), z2 ? 'spiral' : e, z2 ? 'o' : 'flat');
    if (t < sT) walk(a, t * 5 + a.userData.ph, 0.4); else daze(a, t, clamp((t - sT) / 0.5)); });
}
const bonk = () => wAt('except', 2) - 0.7;
function phoneGuy(t) { const a = F[5]; const q = t - 0.3; const hit = bonk(); let x = lerp(LP - 9, LP - 0.9, clamp(q / (hit - 0.3))); put(a, x, SW, 12.0, PI / 2, 'half', 'flat'); if (t < hit) { walk(a, t * 5, 0.4); phoneIn(a, 2); } else { const b = clamp((t - hit) / 0.5); a.position.x = LP - 0.9 - Math.sin(b * PI) * 0.6 - b * 0.4; a.rotation.z = Math.sin(b * PI) * 0.25; setFace(a, 'dead', 'o'); phoneIn(a, 2); Wd.phones[2].position.y -= b * 2.5; } }
const SHOTS = [];
const S = (t0, t1, mode, fn) => SHOTS.push({ t0, t1, mode, fn });
const ex = () => wAt('except', 2);
// 1 — the hook: nobody locks in
S(0, () => bonk() + 0.55, 'day', (t, k) => { street(t); phoneGuy(t); cam(V(lerp(LP - 10, LP - 8, ease(k)), 5.0, 22), V(LP - 3, 3.8, 12), 46); focusOn(V(LP - 1, 3.5, 12)); });
S(() => bonk() + 0.55, () => st('n02'), 'day', (t, k) => { street(t); put(huss, -6.4, SW, 11.9, 0.15, 'smug', 'smirk'); idle(huss, t); const U = huss.userData; U.armL.rotation.x = -0.25; U.armR.rotation.z = 0.2;
  cam(V(-6.4, lerp(5.6, 5.4, k), lerp(21.5, 19.8, ease(k))), V(-6.2, 4.9, 11), 38); focusOn(hd(huss)); });
// 2 — "Huss huss huss."
S(() => st('n02'), () => st('n03') - 0.05, 'day', (t, k) => { put(huss, -6.4, SW, 11.9, 0.1, 'happy', 'big'); const U = huss.userData; const b = Math.abs(Math.sin(t * 9)); U.head.rotation.x = -0.12 - b * 0.12; U.head.position.y += b * 0.08; huss.position.y = SW + b * 0.05; U.armL.rotation.x = -0.5; U.armR.rotation.x = -0.5; U.armL.rotation.z = 0.35; U.armR.rotation.z = -0.35; U.torso.rotation.x = -b * 0.05;
  if (t < st('n02') + 0.35) setFace(huss, 'smug', 'grin');
  cam(hd(huss).add(V(lerp(0.5, 0.2, k), 0.0, lerp(5.6, 4.8, ease(k)))), hd(huss).add(V(0, -0.45, 0)), 40); });
// 3 — the teacher falls asleep mid-sentence
const sleepAt = () => wAt('asleep', 7) - 0.1;
function classroom(t) { Wd.desks.forEach((p, i) => { const a = F[6 + i]; put(a, p.x, 0, p.z, PI, i % 3 === 1 ? 'happy' : 'half', i % 2 ? 'smile' : 'flat'); sit(a, 1.55 - 0.3); a.position.y = 0.95; idle(a, t + i); if (i === 2) { a.userData.head.rotation.z = 0.5; setFace(a, 'closed', 'o'); } if (i === 4) phoneIn(a, 3); });
  const s = clamp((t - sleepAt()) / 0.6); put(teacher, CX - 3.6, FL, -7.0, 0.3, s > 0.3 ? 'closed' : 'open', s > 0.3 ? 'o' : 'talk'); talk(teacher, s < 0.3); idle(teacher, t); const U = teacher.userData; U.armL.rotation.x = -2.0 + s * 1.4; U.armL.rotation.z = -0.5; U.head.rotation.x = s * 0.45; U.head.rotation.z = s * 0.15; teacher.rotation.x = s * 0.05;
  Wd.chalk.position.copy(handOf(teacher, 'armL')); Wd.boardM.map = Wd.boardTex(s); Wd.boardM.needsUpdate = true;
  if (s > 0.5) Wd.zzz.forEach((z, i) => { const q = ((t * 0.6 + i / 3) % 1); z.visible = true; z.position.copy(hd(teacher)).add(V(0.8 + q * 1.2, 0.6 + q * 2.0, 0.6)); z.scale.setScalar(0.5 + q * 0.6); z.material.opacity = 1 - q; }); }
S(() => st('n03') - 0.05, () => sleepAt() + 0.1, 'class', (t, k) => { classroom(t); cam(V(lerp(CX + 6.5, CX + 5.5, k), 8.8, lerp(8.5, 7.5, ease(k))), V(CX - 2.5, 4.6, -6), 48); focusOn(hd(teacher)); });
S(() => sleepAt() + 0.1, () => st('n04') - 0.05, 'class', (t, k) => { classroom(t); cam(hd(teacher).add(V(lerp(1.6, 1.2, ease(k)), -0.2, lerp(4.8, 4.2, ease(k)))), hd(teacher).add(V(0.3, 0.1, 0)), 42); });
// 4 — the bus driving in circles
const BR = 11; const busAng = t => (t - st('n04')) * 1.15;
function busRun(t) { const a = busAng(t); Wd.bus.position.set(PX + Math.cos(a) * BR, 0, PZ + Math.sin(a) * BR); Wd.bus.rotation.set(0, -a - PI / 2, 0); 
  const dp = V(6.6, 0, -1.4).applyEuler(Wd.bus.rotation).add(Wd.bus.position); put(driver, dp.x, 0, dp.z, Wd.bus.rotation.y + PI / 2, 'side', 'o'); sit(driver, 1.65); driver.userData.armL.rotation.x = -1.3; driver.userData.armR.rotation.x = -1.3; }
const againAt = () => wAt('again', 12) - 0.1;
S(() => st('n04') - 0.05, againAt, 'day2', (t, k) => { busRun(t); cam(V(PX + 6, lerp(22, 20, ease(k)), PZ + 30), V(PX, 2, PZ), 44); DOF.amt = 0.35; });
S(againAt, () => st('n05') - 0.05, 'day2', (t, k) => { busRun(t); setFace(driver, 'wide', 'o'); const U = driver.userData; U.armR.rotation.x = -2.9; U.armR.rotation.z = -0.4; U.head.rotation.z = Math.sin(t * 8) * 0.06;
  const f = V(9.4, 4.6, -1.6).applyEuler(Wd.bus.rotation).add(Wd.bus.position); cam(f, hd(driver), 44); focusOn(hd(driver)); });
// 5 — firefighters, cat videos, station on fire
function fireCrew(t) { const b = V(FX + 3.4, 0, FZ + 7.8); [[ff[0], -1.3], [ff[1], 1.3]].forEach(([a, dx], i) => { put(a, b.x + dx, 0, b.z + 0.3, 0, 'happy', 'big'); sit(a, 1.72); const q = Math.abs(Math.sin(t * 8 + i)); a.userData.head.rotation.x = -0.15 - q * 0.08; a.userData.torso.rotation.x = -q * 0.04; a.userData.head.rotation.x = 0.25; phoneIn(a, 4 + i, i ? 'armL' : 'armR', -0.95); Wd.phones[4 + i].rotation.x = -0.9; }); }
function fire(t, on) { Wd.flames.forEach((f, i) => { f.visible = on; f.scale.setScalar(on ? 0.85 + Math.sin(t * 9 + i * 1.7) * 0.2 : 0); }); Wd.smoke.forEach((m, i) => { m.visible = on; const q = ((t * 0.25 + i / 12) % 1); m.position.set(-6 + (i % 5) * 3 + Math.sin(t + i) * 0.8, 13 + q * 14, -1 + q * 3); m.scale.setScalar(1.5 + q * 3.5); m.material.opacity = 0.42 * (1 - q); }); }
const whileAt = () => wAt('while', 16) - 0.1;
S(() => st('n05') - 0.05, () => wAt('cat', 15) + 0.5, 'day2', (t, k) => { fireCrew(t); fire(t, true); const p = Wd.phones[4]; cam(p.position.clone().add(V(0.1, 0.25, 1.15)), p.position.clone(), 40); focusOn(p.position); });
S(() => wAt('cat', 15) + 0.5, whileAt, 'day2', (t, k) => { fireCrew(t); fire(t, true); cam(V(FX + 3.4 + lerp(0.6, 0.2, k), 5.0, lerp(FZ + 13.2, FZ + 12.4, ease(k))), V(FX + 3.4, 5.4, FZ + 8), 38); focusOn(V(FX + 3.4, 3, FZ + 8)); });
S(whileAt, () => st('n06') - 0.05, 'day2', (t, k) => { fireCrew(t); fire(t, true); cam(V(FX + lerp(10, 8, ease(k)), lerp(3.0, 4.0, k), FZ + 30), V(FX + 1, 8, FZ), 50); DOF.amt = 0.4; });
// 6 — the chess club plays rock, paper, scissors
function chess(t) { [[F[0], -2.9, PI / 2], [F[3], 2.9, -PI / 2]].forEach(([a, dx, ry], i) => { put(a, KX + dx, 0, 0, ry, 'angry', 'flat'); sit(a, 1.62); const U = a.userData; const pump = Math.abs(Math.sin((t - st('n06')) * 7)); const shown = t > wAt('scissors', 20) + 0.2; U.armR.rotation.x = shown ? -1.55 : -1.2 - pump * 0.6; U.armL.rotation.x = -0.5;
  if (shown) setFace(a, i ? 'happy' : 'sad', i ? 'big' : 'frown'); }); }
S(() => st('n06') - 0.05, () => wAt('rock', 20) - 0.05, 'class2', (t, k) => { chess(t); cam(V(KX + lerp(-1.0, 1.0, k), 8.6, 13), V(KX, 4.6, 0), 50); focusOn(V(KX, 3.4, 0)); });
S(() => wAt('rock', 20) - 0.05, () => st('n07') - 0.05, 'class2', (t, k) => { chess(t); cam(V(KX + lerp(7.4, 6.8, ease(k)), 6.4, 2.6), V(KX - 1.5, 5.4, -0.2), 44); focusOn(V(KX, 3.4, 0)); });
// 7 — "But it's not their fault." / the clock tower at eight
S(() => st('n07') - 0.05, () => wAt('every', 24) - 0.05, 'day', (t, k) => { put(huss, -6.4, SW, 11.9, 0.1, 'side', 'flat'); idle(huss, t); huss.userData.head.rotation.y = 0.35; cam(hd(huss).add(V(lerp(1.2, 0.9, k), 0.0, lerp(4.8, 4.2, ease(k)))), hd(huss).add(V(0, -0.2, 0)), 40); });
function clockAt(t) { const m = clamp((t - wAt('every', 24)) / (wAt('eight', 25) - wAt('every', 24) + 0.01)); Wd.clockHands[0].rotation.z = -lerp(7.6, 8, m) * PI / 6 + 0; Wd.clockHands[1].rotation.z = -lerp(-2.4, 0, m) * PI / 6 * 0 + lerp(-0.6, 0, m) * 1.0; }
S(() => wAt('every', 24) - 0.05, songOn, 'day', (t, k) => { clockAt(t); cam(V(GX - 6, 6, lerp(28, 24, ease(k))), V(GX, lerp(18, 24, ease(k)), -6), 50); focusOn(V(GX, 22, -1.4)); });
S(songOn, () => st('n08') - 0.05, 'day', (t, k) => { clockAt(t); notesOut(t, songOn()); cam(V(GX + 5, 8, 40), V(GX, 25, -6), 52); DOF.amt = 0.4; });
// 8 — a soft little melody
S(() => st('n08') - 0.05, () => st('n09') - 0.05, 'day', (t, k) => { notesOut(t, songOn()); street(t); cam(V(lerp(-2, 2, k), 7.5, 26), V(GX - 30, 12, 6), 46); DOF.focus = 14; DOF.amt = 0.8; });
// 9 — the whole town stops thinking
S(() => st('n09') - 0.05, () => wAt('stops', 32) + 0.6, 'day', (t, k) => { notesOut(t, songOn()); street(t, 1); cam(V(-18, 5.2, lerp(24, 22, ease(k))), V(-16, 3.6, 9.5), 48); focusOn(V(-16, 3.6, 9.5)); });
S(() => wAt('stops', 32) + 0.6, () => st('n10') - 0.05, 'day', (t, k) => { notesOut(t, songOn()); street(t, 1); const a = F[1]; cam(hd(a).add(V(lerp(-1.2, -0.9, k), 0, lerp(4.4, 3.8, ease(k)))), hd(a).add(V(0, -0.1, 0)), 40); });
// 10 — everyone except me / the hood
S(() => st('n10') - 0.05, () => wAt('because', 35) - 0.05, 'day', (t, k) => { notesOut(t, songOn()); street(t, 1); const q = clamp((t - st('n10')) / 2.5); put(huss, lerp(-22, -14, q), SW, 10.2, PI / 2, 'smug', 'smirk'); walk(huss, t * 5, 0.4);
  cam(V(huss.position.x + 6, 4.8, 18.5), V(huss.position.x + 1, 4.2, 10), 44); focusOn(hd(huss)); });
S(() => wAt('because', 35) - 0.05, () => st('n11') - 0.05, 'day', (t, k) => { notesOut(t, songOn(), 16); put(huss, -14, SW, 10.0, 0.2, 'smug', 'grin'); idle(huss, t); const U = huss.userData; const g = clamp((t - wAt('hood', 37)) / 0.4); U.armL.rotation.x = -2.9 * g; U.armR.rotation.x = -2.9 * g; U.armL.rotation.z = -0.3 * g; U.armR.rotation.z = 0.3 * g;
  cam(hd(huss).add(V(lerp(0.8, 0.4, k), 0.1, lerp(5.2, 4.4, ease(k)))), hd(huss).add(V(0, 0.05, 0)), 40); });
// 11 — that night: climbing the clock tower
const LAD = V(GX + 4.7 + 0.7, 0, -6 + 2.6);
S(() => st('n11') - 0.05, () => st('n12') - 0.05, 'night', (t, k) => { const q = clamp((t - st('n11')) / 3.2); put(huss, LAD.x, lerp(4, 17, q), LAD.z, -PI / 2, 'angry', 'flat'); const U = huss.userData; const c = Math.sin(t * 9); U.armL.rotation.x = -2.8 + c * 0.35; U.armR.rotation.x = -2.8 - c * 0.35; U.legL.rotation.x = -0.6 - c * 0.4; U.legR.rotation.x = -0.6 + c * 0.4;
  cam(V(GX + 9.5, huss.position.y + 1.5, 5), hd(huss).add(V(0, 3, 0)), 50); focusOn(hd(huss)); });
// 12 — at the top: the speaker
const TOPY = 26.85;
S(() => st('n12') - 0.05, () => wAt('huge', 43.5) - 0.1, 'night', (t, k) => { const q = clamp((t - st('n12')) / 0.9); put(huss, GX + 5.2, TOPY - 3.4 + q * 1.4, -6 + 2.6, -PI / 2, 'wide', 'o'); huss.userData.armL.rotation.x = -2.9; huss.userData.armR.rotation.x = -2.9;
  cam(V(GX + 2.0, TOPY + 2.2, -2.6), hd(huss), 44); focusOn(hd(huss)); });
S(() => wAt('huge', 43.5) - 0.1, () => wAt('pointed', 45) - 0.05, 'nightTop', (t, k) => { cam(V(GX + lerp(2.4, 1.6, k), TOPY + 3.0, lerp(7.5, 6.0, ease(k))), V(GX, 29.0, -4.5), 44); DOF.focus = 10; focusOn(V(GX, 29.2, -4)); DOF.amt = 0.6; });
S(() => wAt('pointed', 45) - 0.05, () => st('n13') - 0.05, 'nightTop', (t, k) => { cam(V(GX - 7, 35, -20), V(GX + 2, 24, 14), 52); DOF.focus = 16; DOF.amt = 0.5; DOF.amt = 0.7; });
// 13 — a cable going down, into the mayor's office
S(() => st('n13') - 0.05, () => wAt('into', 48.5) - 0.05, 'night', (t, k) => { const c = new THREE.CatmullRomCurve3(Wd.cablePts); const p = c.getPoint(ease(k) * 0.85); cam(p.clone().add(V(3.5, 2.5, 7)), p, 48); focusOn(p); });
S(() => wAt('into', 48.5) - 0.05, () => st('n14') - 0.05, 'night', (t, k) => { cam(V(lerp(TH - 2, TH + 1, k), 6.0, lerp(16, 14, ease(k))), V(TH - 3, 7.5, -2), 48); focusOn(V(TH - 5, 6, -1.6)); });
// 14 — the desk and the map
function torchOn(a, dir) { Wd.torchM.visible = true; const p = handOf(a, 'armR'); Wd.torchM.position.copy(p).add(V(0, 0.2, 0)); Wd.torchM.lookAt(p.clone().add(dir)); Wd.torch.position.copy(Wd.torchM.position); Wd.torch.target.position.copy(p.clone().addScaledVector(dir, 10)); Wd.torch.intensity = 120; }
S(() => st('n14') - 0.05, () => wAt('a', 52) + 0.45, 'office', (t, k) => { const q = clamp((t - st('n14')) / 1.6); put(huss, lerp(OX - 4, OX - 1, q), FL, 1.6, PI, 'half', 'flat'); E.sneakPose(huss, t * 6); huss.userData.armR.rotation.x = -1.4; torchOn(huss, V(0.1, -0.5, -1).normalize());
  cam(V(OX - 6.5, 5.4, 6.5), hd(huss).add(V(0.8, -0.8, -0.8)), 46); focusOn(hd(huss)); });
const mapP = (u, v) => V(OX - 0.6 - 2.6 + u * 5.2, 3.02, -2.5 - 1.95 + v * 3.9);
S(() => wAt('a', 52) + 0.45, () => st('n15') - 0.05, 'office', (t, k) => { Wd.torch.position.set(OX - 1, 7, 1.5); Wd.torch.target.position.copy(mapP(0.5, 0.5)); Wd.torch.intensity = 60; const c = mapP(lerp(0.25, 0.6, ease(k)), 0.45); cam(c.clone().add(V(0, 4.6, 1.2)), c, 46); focusOn(c); });
// 15 — "Except one. Mine."
S(() => st('n15') - 0.05, () => wAt('mine', 57) - 0.05, 'office', (t, k) => { Wd.torch.position.set(OX - 1, 7, 1.5); Wd.torch.target.position.copy(mapP(0.5, 0.5)); Wd.torch.intensity = 60; const c = mapP(Wd.MAP_MINE[0], Wd.MAP_MINE[1] - 0.02); cam(c.clone().add(V(0, lerp(2.6, 1.8, ease(k)), 0.5)), c, 44); focusOn(c); });
S(() => wAt('mine', 57) - 0.05, () => st('n16') - 0.05, 'office', (t, k) => { put(huss, OX - 0.6, FL, 0.4, PI, 'huge', 'o'); huss.userData.armR.rotation.x = -1.4; torchOn(huss, V(0, -0.6, -1).normalize()); huss.userData.head.rotation.x = 0.25;
  cam(hd(huss).add(V(0.3, -0.2, -3.6)), hd(huss).add(V(0, -0.1, 0)), 40); focusOn(hd(huss)); });
// 16 — then the music stopped (the chair turns)
const chairTurn = t => ease(clamp((t - (st('m01') - 0.9)) / 1.1));
S(() => st('n16') - 0.05, () => st('m01') - 0.9, 'office', (t, k) => { put(huss, OX - 0.6, FL, 0.4, PI, 'scared', 'scared'); huss.userData.extra = huss.userData.baseExtra + ' sweat'; torchOn(huss, V(0, -0.6, -1).normalize()); huss.userData.head.rotation.y = lerp(0, -0.5, ease(clamp((t - st('n16') - 0.6) / 0.5)));
  cam(hd(huss).add(V(lerp(-1.4, -1.1, k), 0.15, -3.0)), hd(huss), 40); });
function mayorChair(t) { const r = chairTurn(t); Wd.chair.rotation.y = lerp(0, PI, r); put(mayor, Wd.chair.position.x, 0, Wd.chair.position.z, Wd.chair.rotation.y + 0, 'half', 'smirk'); sit(mayor, 1.9); const v = V(0, 0, 0.3).applyEuler(Wd.chair.rotation); mayor.position.add(v); const U = mayor.userData; U.armL.rotation.x = -1.0; U.armR.rotation.x = -1.0; U.armL.rotation.z = 0.5; U.armR.rotation.z = -0.5; }
S(() => st('m01') - 0.9, () => wAt('who', 62) - 0.05, 'office', (t, k) => { mayorChair(t); put(huss, OX - 0.6, FL, 0.4, PI, 'scared', 'scared'); huss.userData.extra = huss.userData.baseExtra + ' sweat'; torchOn(huss, V(0, -0.6, -1).normalize()); talk(mayor, t > st('m01'));
  cam(V(OX - 3.4, 4.2, -0.6), V(OX - 1, 3.8, 4.5), 46); focusOn(V(OX - 1, 4.4, 4.6)); });
S(() => wAt('who', 62) - 0.05, () => st('m02') - 0.05, 'office', (t, k) => { mayorChair(t); talk(mayor, t < en('m01')); cam(hd(mayor).add(V(lerp(0.4, 0.2, k), 0.1, -lerp(4.6, 4.0, ease(k)))), hd(mayor).add(V(0, -0.1, 0)), 40); });
// 17 — "Don't worry. Tomorrow, the song gets louder."
const loudAt = () => wAt('louder', 65.5) - 0.1;
S(() => st('m02') - 0.05, () => wAt('the', 65.2) - 0.05, 'office', (t, k) => { mayorChair(t); talk(mayor, true); setFace(mayor, 'half', 'smirk'); cam(hd(mayor).add(V(lerp(-0.8, -0.5, k), -0.1, -lerp(3.6, 3.2, ease(k)))), hd(mayor).add(V(0, -0.1, 0)), 40); });
const dialT = t => ease(clamp((t - wAt('the', 65.2) + 0.05) / 0.9));
S(() => wAt('the', 65.2) - 0.05, loudAt, 'evil', (t, k) => { Wd.dial.rotation.z = lerp(0.9, -2.3, dialT(t)); const h = V(OX + 3.4, 3.6, -2.3); cam(h.clone().add(V(0.3, 0.6, 2.2)), h, 40); focusOn(h); });
S(loudAt, () => st('n17') - 0.1, 'evil', (t, k) => { mayorChair(t); setFace(mayor, 'hypno', 'grin'); talk(mayor, t < en('m02')); cam(hd(mayor).add(V(0.1, 0.05, -lerp(3.4, 2.6, ease(k)))), hd(mayor).add(V(0, -0.02, 0)), 40); });
// 18 — "Huss... huss... huss?"
S(() => st('n17') - 0.1, () => END, 'evil', (t, k) => { put(huss, OX - 0.6, FL, 0.4, 0, 'scared', 'grin'); huss.userData.extra = huss.userData.baseExtra + ' sweat'; const U = huss.userData; const b = Math.sin(t * 7) * 0.5 + 0.5; U.head.rotation.x = -b * 0.05; U.armR.rotation.x = -2.4; U.armR.rotation.z = 0.5; U.head.rotation.z = 0.08;
  cam(hd(huss).add(V(lerp(-1.4, -1.1, ease(k)), 0.1, lerp(2.3, 2.1, ease(k)))), hd(huss).add(V(0, -0.08, 0)), 52); });
const END = st('n18') - 0.35;
S(() => END, 999, 'evil', (t, k) => { cam(V(0, -400, 0), V(0, -400, -10), 40); });
const val = v => typeof v === 'function' ? v() : v;

// ---------------- light ----------------
const PL = []; for (let i = 0; i < 4; i++) { const p = new THREE.PointLight(0xffc070, 0, 30, 1.4); scene.add(p); PL.push(p); }
function pls(list) { PL.forEach((p, i) => { const q = list[i]; if (!q) { p.intensity = 0; return; } p.position.set(q[0], q[1], q[2]); p.color.set(q[3] ?? 0xffc070); p.intensity = q[4] ?? 60; }); }
let NIGHT_NOW = true, RIM = 1;
function light(mode, c, t) {
  const night = !['day', 'day2', 'class', 'class2'].includes(mode); NIGHT_NOW = night; Wd.setTime(night); RIM = 1;
  if (mode === 'day' || mode === 'day2') { scene.fog = new THREE.Fog(0xf0c8a0, 120, 420); hemi.color.set(0xfff0dc); hemi.groundColor.set(0x6a5a40); hemi.intensity = 1.0; sun.color.set(0xffd0a0); sun.intensity = 2.6; sunAt(c.x, 0, c.z, [0.6, 0.85, 0.7], 34); renderer.toneMappingExposure = 1.05; scene.environmentIntensity = 0.4; pls([]);
    if (mode === 'day2') pls([[FX + 1, 13, FZ + 4, 0xff8a2a, Math.sin(t * 17) * 15 + 70]]); }
  if (mode === 'class' || mode === 'class2') { const x0 = mode === 'class' ? CX : KX; scene.fog = null; hemi.color.set(0xfff4e8); hemi.groundColor.set(0x8a6a4a); hemi.intensity = 0.55; sun.color.set(0xfff0d8); sun.intensity = 1.1; sunAt(x0, 0, 0, [-0.8, 0.9, 0.5], 20); renderer.toneMappingExposure = 1.0; scene.environmentIntensity = 0.25; pls([[x0 - 4, 10, 2, 0xffe8c8, 30], [x0 + 4, 10, 2, 0xffe8c8, 30]]); }
  if (mode === 'night' || mode === 'nightTop') { scene.fog = new THREE.Fog(0x141c3a, 60, 300); hemi.color.set(0x6a80c8); hemi.groundColor.set(0x2a3022); hemi.intensity = 0.3; sun.color.set(0x8fa8ff); sun.intensity = 1.0; sunAt(c.x, 0, c.z, [0.6, 1, 0.55], 26); renderer.toneMappingExposure = 1.0; scene.environmentIntensity = 0.08;
    pls([[GX, 29.2, -2, 0xb46aff, mode === 'nightTop' ? 10 : 12], [GX + 8, 8, 6, 0xffc880, 20]]); }
  if (mode === 'office' || mode === 'evil') { scene.fog = null; hemi.color.set(0x5a5aa8); hemi.groundColor.set(0x1a1422); hemi.intensity = mode === 'evil' ? 0.2 : 0.45; sun.intensity = 0.5; sun.color.set(0x7a8ad8); sunAt(OX, 0, 0, [-0.8, 0.8, 0.4], 20); renderer.toneMappingExposure = 1.15; scene.environmentIntensity = 0.04;
    const fl = mode === 'evil' && t > st('n17') ? (Math.sin(t * 41) > 0.6 ? 0.2 : 1) : 1;
    pls([[OX - 3.6, 4.4, -3.4, 0xffd8a0, 22 * fl], [OX + 3.4, 4.6, -1.6, 0xb46aff, (mode === 'evil' ? 30 : 10) * fl], [OX - 1, 7, 1.0, 0xb0b8ff, (mode === 'evil' ? 4 : 6) * fl], mode === 'evil' ? [OX + 1.8, 6, 3.2, 0xb46aff, 16 * fl] : [OX - 9, 7, 2, 0x6a7ad8, 12]]); RIM = 0.7; }
  sun.castShadow = true;
}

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
  const green = mode === 'evil' || mode === 'office' || mode === 'nightTop';
  rim.target.position.copy(tgt); rim.position.copy(tgt).addScaledVector(fw, 9).add(new THREE.Vector3(fw.z * 4, 5, -fw.x * 4)); rim.intensity = (green ? 0.15 : NIGHT_NOW ? 2.6 : 1.6) * RIM; rim.color.set(green ? 0xc48aff : NIGHT_NOW ? 0xffbf80 : 0xffd2a0);
  const B = [9, 6, 9], c = camera.position.clone().addScaledVector(fw, 4.5);
  for (let i = 0; i < NDUST; i++) for (let k = 0; k < 3; k++) { const drift = [0.05, 0.035, 0.04][k] * t * (0.4 + dustBase[(i * 3 + (k + 1) % 3)]); const v = (dustBase[i * 3 + k] + drift) % 1; dustPos[i * 3 + k] = c.getComponent(k) + (v - 0.5) * B[k]; }
  dustGeo.attributes.position.needsUpdate = true; dust.material.color.set(green ? 0xd8b8ff : NIGHT_NOW ? 0xbcd8ff : 0xffe2b8); dust.material.opacity = mode === 'class' ? 0.75 : 0.55; }

// ---------------- frame ----------------
export function renderFrame(t, frame = Math.round(t * 30)) {
  for (const a of E.actors) { rest(a); a.rotation.set(0, 0, 0); a.scale.setScalar(a.userData.baseScale); a.userData.torso.scale.set(1, 1, 1); a.userData.talk = false; a.userData.extra = a.userData.baseExtra; }
  partsBegin(); hideAll(); DOF.focus = -1; DOF.amt = 1;
  Wd.bus.position.set(PX + BR, 0, PZ); Wd.chair.rotation.y = 0; Wd.dial.rotation.z = 0.9; for (const f of Wd.flames) f.visible = false; for (const m of Wd.smoke) m.visible = false;
  for (const h of Wd.clockHands) h.rotation.z = 0; Wd.clockHands[0].rotation.z = -8 * PI / 6;
  const song = t >= songOn() && t < st('n11'), songNight = t >= st('n11') && t < SONG_OFF();
  Wd.belfryGlow[0].visible = song || songNight; Wd.belfryGlow[1].material.opacity = song || songNight ? 0.32 + Math.sin(t * 6) * 0.1 : 0;
  let shot = SHOTS[SHOTS.length - 1]; for (const s of SHOTS) if (t >= val(s.t0) && t < val(s.t1)) { shot = s; break; }
  const k = clamp((t - val(shot.t0)) / Math.max(0.01, val(shot.t1) - val(shot.t0)));
  shot.fn(t, k);
  light(shot.mode, E.camTarget, t);
  if (mayor.userData.glasses) mayor.userData.glasses.visible = mayor.userData.eyes !== 'hypno'; evilGlow.visible = mayor.userData.eyes === 'hypno';
  for (const a of E.actors) applyFace(a, t);
  partsEnd();
  cinema(t, shot.mode); renderDOF();
  octx.setTransform(PR, 0, 0, PR, 0, 0); octx.globalAlpha = 1; octx.filter = 'contrast(1.16) saturate(1.08) brightness(0.97)'; octx.drawImage(glc, 0, 0, W, H); octx.filter = 'none';
  const dayish = ['day', 'day2', 'class', 'class2'].includes(shot.mode);
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${dayish ? 0.42 : 0.6})`); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  // a soft purple haze while the song plays
  if (song && dayish) { octx.fillStyle = `rgba(150,80,255,${0.07 + Math.sin(t * 2) * 0.03})`; octx.fillRect(0, 0, W, H); }
  for (const [t0, a0] of [[wAt('huge', 43.5) - 0.1, 0.3], [loudAt(), 0.4]]) if (t >= t0 && t < t0 + 0.15) { octx.fillStyle = `rgba(220,180,255,${a0 * (1 - (t - t0) / 0.15)})`; octx.fillRect(0, 0, W, H); }
  if (t < 0.3) { octx.fillStyle = `rgba(0,0,0,${1 - t / 0.3})`; octx.fillRect(0, 0, W, H); }
  drawCaption(t);
  if (t >= END) { octx.fillStyle = '#07050a'; octx.fillRect(0, 0, W, H); const a = clamp((t - END) / 0.4); const p = 1 + Math.sin(t * 5) * 0.03;
    text('PART 2?', W / 2, 560, Math.round(96 * p), '#d8a8ff', a, 'rgba(170,80,255,.9)'); if (t > wAt('comment', 72) - 0.1) { const b = clamp((t - wAt('comment', 72) + 0.1) / 0.3); pill('Comment "LOCK IN"', W / 2, 690, 40, b); } pill('husshuss', W / 2, 1060, 24, a, true); }
}
window.DBG = () => { const c = camera.position; const o = [[c.x, c.y, c.z].map(v => v.toFixed(1))]; for (const a of E.actors) if (a.position.y > -100) o.push([a.userData.o.shirt.toString(16), a.position.x.toFixed(1), a.position.y.toFixed(1), a.position.z.toFixed(1)]); return o; };
