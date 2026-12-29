// HUSS HUSS — The Town Where Everyone Can Read Minds. Cast, shots, captions and overlays on one timeline.
import * as E from './engine.js';
import * as Wd from './world.js';
import { T as TT, L } from './lines.js';
const { THREE, scene, camera, renderer, octx, glc, W, H, PR, PI, V, lerp, clamp, ease, HIDE, cam, setFace, applyFace, rest, idle, walk, run, headOf, handOf, partsBegin, partsEnd, burst, hemi, sun, sunAt, mulberry32, proj } = E;
export const T = TT;
const st = k => L[k][0], en = k => L[k][1];
const SX = Wd.SX, CX = Wd.CX;

// ---------------- cast ----------------
// Huss Huss: blue star beanie, starry blue hoodie with yellow strings
const hussHoodie = E.canvasTex(256, 256, g => { g.fillStyle = '#2a4fd0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1f3ea8'; g.fillRect(0, 0, 256, 16);
  const r = mulberry32(5); for (let i = 0; i < 26; i++) { g.fillStyle = ['#ffffff', '#ffd23a', '#ff8ac8'][i % 3]; g.globalAlpha = 0.7; const x = r() * 256, y = 20 + r() * 230, s = 2 + r() * 3; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? s * 0.45 : s, a = -PI / 2 + k * PI / 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } g.globalAlpha = 1;
  g.fillStyle = '#ffd23a'; g.fillRect(92, 14, 9, 84); g.fillRect(155, 14, 9, 84); g.beginPath(); g.ellipse(96, 104, 7, 10, 0, 0, PI * 2); g.ellipse(160, 104, 7, 10, 0, 0, PI * 2); g.fill();
  g.font = '900 34px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23a'; g.fillText('HUSS HUSS', 128, 186); g.font = '700 14px MB'; g.fillStyle = '#c8d4ff'; g.fillText('★ ★ ★', 128, 214); });
export const huss = E.avatar({ shirt: 0x2a4fd0, torsoMap: hussHoodie, pants: 0x2a44b8, shoes: 0xf4f4f4, hair: 'beanie', hairColor: 0x2a4fd0, skin: '#f4d6b0', scale: 1.0, ph: 1, button: false });
export const girl = E.avatar({ shirt: 0xf26aa0, pants: 0xf26aa0, shoes: 0xffffff, hair: 'long', hairColor: 0x5a2a12, skin: '#f6d2b0', extra: 'blush', scale: 0.95, ph: 2, button: false });
export const sister = E.avatar({ shirt: 0xffc61a, pants: 0x3a5ad8, shoes: 0xffffff, hair: 'layered', hairColor: 0xc89a4a, skin: '#f6d2b0', extra: 'blush', scale: 0.95, ph: 3, button: false });
const cashier = E.avatar({ shirt: 0x2fb36a, pants: 0x2a2a3a, shoes: 0x222222, hair: 'cap', hairColor: 0x2a1a10, skin: '#c98a5a', scale: 1.0, ph: 4, button: false });
const customer = E.avatar({ shirt: 0xff8a1f, pants: 0x3a4a6a, shoes: 0xffffff, hair: 'short', hairColor: 0x5a3a1e, skin: '#f2c79a', scale: 1.0, ph: 5, button: false });
const teacher = E.avatar({ shirt: 0x8a4ad8, torsoMap: E.sweaterTex('#8a4ad8', '#6a3ab8'), pants: 0x2a2a3a, shoes: 0x5a2a1a, hair: 'bun', hairColor: 0x3a2412, skin: '#e0a878', glasses: true, scale: 1.0, ph: 6, button: false });
const student = E.avatar({ shirt: 0xe8402a, pants: 0x2a2a3a, shoes: 0xffffff, hair: 'messy', hairColor: 0x2a1a10, skin: '#f2c79a', scale: 0.85, ph: 7, button: false });
const cop = E.avatar({ shirt: 0x1f3a7a, torsoMap: E.uniformTex(), pants: 0x1a2a5a, shoes: 0x111111, hair: 'police', hairColor: 0x2a1a10, skin: '#c98a5a', extra: 'mustache', scale: 1.05, ph: 8, button: false });
const thief = E.avatar({ shirt: 0x2a2a2a, pants: 0x1a1a1a, shoes: 0x111111, hair: 'cap', hairColor: 0x111111, skin: '#f2c79a', shades: true, scale: 1.0, ph: 9, button: false });
const folk = []; { const cols = [0xe8402a, 0x8a4ad8, 0xffc61a, 0x2ab0c8, 0xf26aa0, 0x5a8a3a, 0xffffff, 0xd85a2a], hairs = ['long', 'short', 'bun', 'grandpa', 'messy', 'cap', 'layered', 'small'], skins = ['#f2c79a', '#c98a5a', '#8a5a3a', '#f6d2b0', '#e0a878'];
  for (let i = 0; i < 8; i++) folk.push(E.avatar({ shirt: cols[i], pants: [0x2a2a3a, 0x3a4a6a, 0x5a4a3a][i % 3], shoes: 0xf4f4f4, hair: hairs[i], hairColor: [0x1a1208, 0x5a3a1e, 0xb8b8b8, 0x2a1a10][i % 4], skin: skins[i % 5], scale: 1.0, ph: 10 + i, button: false })); }
const FOLK_POS = [[-9, 3.2], [-6, 6], [-3.5, 2.4], [3.5, 2.6], [6, 6.2], [9, 3.0], [-12, 6.6], [12, 6.4]];
for (const a of E.actors) a.rotation.order = 'YXZ';

// ---------------- helpers ----------------
function put(a, x, y, z, ry = 0, eyes, mouth) { a.position.set(x, y, z); a.rotation.set(0, ry, 0); if (eyes || mouth) setFace(a, eyes, mouth); }
function sit(a, x, z, ry = PI) { const U = a.userData; put(a, x, 1.95 + 0.2 - 2 * U.baseScale + 0.05, z + 0.2, ry); U.legL.rotation.x = -PI / 2; U.legR.rotation.x = -PI / 2; }
function faceShot(a, d, ang = 0, fov = 40, up = 0.25, lookUp = 0) { const h = headOf(a); const f = a.rotation.y + ang; const s = a.userData.baseScale * 1.5; cam(h.clone().add(V(Math.sin(f) * d * s, (up + 0.15) * s, Math.cos(f) * d * s)), h.clone().add(V(0, lookUp * s, 0)), fov); }
function talk(a, id, t) { if (t > st(id) && t < en(id)) a.userData.talk = true; }
const popK = (t, t0) => t < t0 ? 0 : 1 + 0.45 * Math.exp(-(t - t0) * 10) * Math.cos((t - t0) * 22);
const inn = (t, a, b) => t >= a && t < b;
const face = (a, b) => Math.atan2(b.position.x - a.position.x, b.position.z - a.position.z);
let SHAKE = 0, VIG = 0.16;
const BUB = []; // [actor, text, t0, kind] collected each frame: kind 'think' (cloud) or 'icon' (small glowing)
const hideAll = () => { for (const a of E.actors) a.position.y = HIDE; for (const o of [Wd.banana, Wd.flowers, Wd.cuffs, Wd.homework, Wd.dog]) o.visible = false; };

// ---------------- scenes ----------------
const SHOP = [7.4, 11.2], CLASS = [11.2, 14.3], COPS = [14.3, 18.1];
function street(t) {
  // the town around Huss Huss at the start and the end
  const crowd = t < 7.4 || t > 51.6;
  if (crowd) {
    put(huss, 0, 0, 4.2, 0, 'sad', 'flat'); idle(huss, t); const HU = huss.userData;
    if (t < 7.4) { if (inn(t, st('h02'), st('c01'))) { setFace(huss, 'sad', 'frown'); HU.head.rotation.x = 0.25; } if (t > st('c01')) setFace(huss, 'wide', 'o'); }
    else { setFace(huss, 'sad', 'frown'); HU.armR.rotation.x = -2.7; HU.armR.rotation.z = 0.5; HU.head.rotation.z = 0.15; } // scratches his head, still clueless
    folk.forEach((a, i) => { const [x, z] = FOLK_POS[i]; put(a, x, 0, z, 0, 'happy', 'smile'); a.rotation.y = face(a, huss) * 0.6; idle(a, t + i); BUB.push([a, '🧠', 0, 'icon']);
      const U = a.userData; const chant = inn(t, st('c01'), st('h03')) || t > st('c02');
      if (chant) { const k = Math.sin((t - 4.9) * PI * 3.6 + i * 0.3); U.armR.rotation.x = -2.6 - k * 0.3; U.armR.rotation.z = 0.2; a.position.y = Math.max(0, k) * 0.4; setFace(a, 'happy', 'big'); U.talk = true; }
      if (t > 51.6 && !chant) { setFace(a, 'closed', 'big'); U.armL.rotation.x = -1.2; U.armL.rotation.z = -0.3; a.position.y = Math.abs(Math.sin(t * 9 + i)) * 0.15; BUB.push([a, '😂', 51.9, 'icon']); } });
    BUB.push([huss, '❓', 0.6, 'icon']);
    Wd.truck.position.set(19, 0, 12); Wd.truck.rotation.y = 0;
    if (t > 51.6) { put(girl, 13, 0, 5.2, -0.9, 'half', 'smirk'); idle(girl, t); BUB.push([girl, '🧠', 0, 'icon']); put(sister, 15.5, 0, 6.6, -1.0, 'happy', 'grin'); idle(sister, t); BUB.push([sister, '🧠', 0, 'icon']); }
    return;
  }
  // the yard: Huss Huss, the dog and the bath
  Wd.truck.position.set(19 + (t < 28.7 ? 60 : Math.max(0, 1 - (t - 28.7) / 2.2) ** 2 * 60), 0, 12);
  if (t < 28.7) {
    put(huss, -1.2, 0, -0.4, 0.9, 'smug', 'grin'); idle(huss, t); const HU = huss.userData;
    Wd.dog.visible = true; Wd.dog.scale.setScalar(1);
    if (t < 22.0) { Wd.dog.position.set(4.2, 0, -0.6); Wd.dog.rotation.y = -1.9; Wd.dogPose(t, 'sit'); BUB.push([huss, '🛁🧽🐶', st('h06') + 0.4, 'think']); BUB.push([Wd.dog, '😱', st('h06') + 1.4, 'icon']); if (t > st('h06') + 1.4) { Wd.dog.userData.earL.rotation.x = -1.4; Wd.dog.userData.earR.rotation.x = -1.4; } HU.armR.rotation.x = -1.0; HU.armR.rotation.z = -0.3; }
    else { const k = clamp((t - 22.0) / 1.6); Wd.dog.position.set(lerp(4.2, 34, k * k), 0, lerp(-0.6, 3.8, Math.min(1, k * 3))); Wd.dog.rotation.y = PI / 2; Wd.dogPose(t, 'run'); Wd.dog.position.y = Math.abs(Math.sin(t * 26)) * 0.3; setFace(huss, 'wide', 'o'); }
    if (t > 24.7) { put(huss, 0, 0, 2.4, 0, 'sad', 'frown'); HU.armR.rotation.x = -2.7; HU.armR.rotation.z = 0.5; HU.head.rotation.z = 0.12 * Math.sin(t * 2); BUB.push([huss, '❓🤯❓', 25.4, 'think']); Wd.dog.visible = false; }
    return;
  }
  // the girl moves in
  const MEET = V(9.6, 0, 5.0), GPOS = V(13.0, 0, 5.0);
  const HU = huss.userData, GU = girl.userData;
  put(sister, 15.8, 0, 6.4, -0.6, 'happy', 'smile'); idle(sister, t); const SU = sister.userData; SU.armL.rotation.x = -1.3; SU.armR.rotation.x = -1.3;
  if (t < 30.9) girl.position.y = HIDE; else { const k = clamp((t - 30.9) / 1.0); put(girl, lerp(15, GPOS.x, ease(k)), 0, lerp(8.5, GPOS.z, ease(k)), -PI / 2, 'happy', 'smile'); if (k < 1) walk(girl, t * 6, 0.5); else idle(girl, t); }
  sister.position.y = t < 31.3 ? HIDE : 0;
  if (t < 35.8) { put(huss, 0, 0, 2.2, 1.1, 'sweet', 'smile'); idle(huss, t); if (t > st('h10')) { setFace(huss, 'sweet', 'big'); } BUB.push([huss, '😍', st('h10'), 'icon']);
    if (inn(t, st('h11'), st('h11') + 1.2)) { HU.armR.rotation.x = -2.8; HU.armR.rotation.z = 0.5 + Math.sin(t * 16) * 0.2; HU.armL.rotation.x = -2.8; HU.armL.rotation.z = -0.5 - Math.sin(t * 16) * 0.2; setFace(huss, 'smug', 'grin'); }
    if (t > st('h11') + 1.2) { Wd.flowers.visible = true; HU.armR.rotation.x = -1.3; Wd.flowers.position.copy(handOf(huss, 'armR')).add(V(0, 0.2, 0)); Wd.flowers.rotation.set(0, huss.rotation.y, 0); setFace(huss, 'smug', 'grin'); } }
  else { const k = clamp((t - 35.8) / 1.6); const p = V(0, 0, 2.2).lerp(MEET, ease(k)); put(huss, p.x, 0, p.z, PI / 2 - 0.3 * (1 - k), 'smug', 'grin'); if (k < 1) walk(huss, t * 7, 0.6); else idle(huss, t); HU.armR.rotation.x = -1.3; Wd.flowers.visible = true; Wd.flowers.position.copy(handOf(huss, 'armR')).add(V(0, 0.2, 0)); Wd.flowers.rotation.set(0, huss.rotation.y, 0); }
  if (t > 37.4) { huss.rotation.y = PI / 2; girl.rotation.y = -PI / 2; }
  if (inn(t, st('h12'), st('g01'))) { setFace(huss, 'smug', 'o'); HU.armR.rotation.x = -1.6; setFace(girl, 'happy', 'smile'); BUB.push([girl, '🧠', st('h12') + 0.6, 'icon']); }
  if (inn(t, st('g01'), st('h13'))) { setFace(girl, 'sweet', 'grin'); talk(girl, 'g01', t); setFace(huss, 'wide', 'o'); HU.armR.rotation.x = -1.6; }
  if (inn(t, st('h13'), st('h14') + 0.6)) { setFace(huss, 'happy', 'big'); huss.position.y = Math.abs(Math.sin((t - st('h13')) * 7)) * 1.0; HU.armL.rotation.x = -2.9; HU.armR.rotation.x = -2.9; HU.armL.rotation.z = -0.4; HU.armR.rotation.z = 0.4; Wd.flowers.visible = true; Wd.flowers.position.copy(handOf(huss, 'armR')).add(V(0, 0.4, 0)); setFace(girl, 'happy', 'smile'); }
  const SLAP = st('h14') + 0.75;
  if (inn(t, st('h14'), SLAP + 0.4)) { setFace(girl, 'half', 'frown'); const k = clamp((t - SLAP + 0.35) / 0.35); GU.armR.rotation.x = -1.6; GU.armR.rotation.z = lerp(1.4, -0.9, ease(k)); }
  if (t > SLAP) { huss.position.y = 0; huss.rotation.y = PI / 2 + 0.9 * Math.exp(-(t - SLAP) * 3); setFace(huss, 'huge', 'o'); HU.armL.rotation.x = -2.2; HU.armL.rotation.z = -0.6; Wd.flowers.visible = t < SLAP + 0.3; }
  if (t > st('h15')) { setFace(huss, 'huge', 'big'); talk(huss, 'h15', t); huss.rotation.y = PI / 2; HU.armL.rotation.x = -2.8; HU.armR.rotation.x = -2.8; HU.armL.rotation.z = -0.5; HU.armR.rotation.z = 0.5; }
  if (t > st('g02')) { setFace(girl, 'half', 'frown'); talk(girl, 'g02', t); GU.armL.rotation.x = -1.6; GU.armL.rotation.z = 0.5; setFace(huss, 'scared', 'scared'); BUB.push([huss, '😍 👱‍♀️', st('g02') + 0.9, 'think']); SU.armR.rotation.x = -2.8 + Math.sin(t * 10) * 0.3; setFace(sister, 'happy', 'grin'); }
  if (t > st('h16')) { const k = clamp((t - st('h16')) / 1.3); put(huss, lerp(MEET.x, MEET.x - 9, k), 0, lerp(MEET.z, MEET.z + 3, k), -PI / 2 - 0.5, 'huge', 'big'); run(huss, t * 9); HU.talk = true; }
}
function shop(t) {
  put(cashier, SX, 0, -5.4, 0, 'smug', 'grin'); idle(cashier, t); const U = cashier.userData; BUB.push([cashier, '🧠', 0, 'icon']);
  U.armR.rotation.x = -1.5; Wd.banana.visible = true; Wd.banana.position.copy(handOf(cashier, 'armR')).add(V(0, 0.3, 0.3));
  const k = clamp((t - 8.0) / 2.0); put(customer, SX + 0.5, 0, lerp(12, 1.2, ease(k)), PI, k < 1 ? 'open' : 'huge', k < 1 ? 'smile' : 'o'); if (k > 0 && k < 1) walk(customer, t * 6.5, 0.55); else idle(customer, t);
  BUB.push([customer, '🍌', 7.7, 'think']);
}
function classroom(t) {
  sit(student, CX + 4, 0.6); idle(student, t); setFace(student, 'scared', 'scared'); student.userData.extraSweat = true; BUB.push([student, '📄❌', 11.6, 'think']);
  Wd.homework.visible = true; Wd.homework.position.set(CX + 4, 3.2, -1.5);
  const k = clamp((t - 11.3) / 1.3); put(teacher, lerp(CX - 4, CX + 1.6, ease(k)), 0, lerp(-6, -2.8, ease(k)), 0.9, 'smug', 'smirk'); if (k < 1) walk(teacher, t * 6, 0.5); else idle(teacher, t);
  BUB.push([teacher, '🧠', 0, 'icon']); if (k >= 1) { const U = teacher.userData; U.armR.rotation.x = -1.6; U.armR.rotation.z = -0.3; }
}
function police(t) {
  const k = clamp((t - 14.4) / 1.6); put(thief, lerp(-40, -48, k), 0, 4.6, -PI / 2, 'smug', 'smirk'); if (k < 1) E.sneakPose(thief, t * 6); else idle(thief, t); BUB.push([thief, '💰🏦😈', 14.6, 'think']);
  const ck = clamp((t - 15.6) / 0.6); put(cop, lerp(-60, -50, ease(ck)), 0, 4.6, PI / 2, 'half', 'frown'); if (ck > 0 && ck < 1) run(cop, t * 9); else idle(cop, t); BUB.push([cop, '🧠', 0, 'icon']);
  if (t > 16.2) { const U = thief.userData; U.armL.rotation.x = -2.8; U.armR.rotation.x = -2.8; setFace(thief, 'huge', 'o'); thief.rotation.y = PI / 2; Wd.cuffs.visible = true; Wd.cuffs.position.copy(handOf(thief, 'armR')).lerp(handOf(thief, 'armL'), 0.5); Wd.cuffs.rotation.set(0, PI / 2, 0); const C = cop.userData; C.armR.rotation.x = -1.6; setFace(cop, 'smug', 'grin'); }
}

// ---------------- light ----------------
function light(indoor) {
  scene.background = new THREE.Color(indoor ? 0xd8f0ff : 0x9ad4ff); scene.fog = indoor ? null : new THREE.Fog(0x9ad4ff, 90, 220);
  hemi.color.set(0xfff6e8); hemi.groundColor.set(0x8a7a5a); hemi.intensity = indoor ? 1.6 : 1.4; sun.castShadow = true; sun.color.set(0xfff0d0); sun.intensity = indoor ? 1.8 : 2.6;
  const c = indoor ? (indoor === 'shop' ? SX : CX) : camera.position.x; sunAt(c, 0, 0, [-0.6, 1, 0.8], 36);
  scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.06;
}

// ---------------- shots ----------------
const hShot = (d, ang = 0.35, fov = 42) => faceShot(huss, d, ang, fov, 0.1, 0), gShot = (d, ang = -0.35, fov = 42) => faceShot(girl, d, ang, fov, 0.1, 0);
const two = (fov = 50) => cam(V(11.3, 5.0, 15.0), V(11.3, 4.3, 5.0), fov);
const shots = [
  [0.0, 3.5, (t, k) => cam(V(lerp(-5, 5, k), 9, 28), V(0, 3.8, 3), 50)],
  [3.5, 4.9, (t, k) => hShot(5.2 - k * 0.6, 0.2)],
  [4.9, 7.4, (t, k) => cam(V(0, 2.4, 16), V(0, 6.0, 3), 62)],
  [7.4, 9.3, (t, k) => cam(V(SX + 1.5, 5.5, -2.0), V(SX + 0.5, 4.0, 9), 52)],
  [9.3, 11.2, (t, k) => cam(V(SX - 9, 8.5, 9.5), V(SX + 0.5, 3.6, -1.5), 56)],
  [11.2, 14.3, (t, k) => cam(V(CX + 10, 7.5, -6.5), V(CX + 2.6, 3.8, -1.2), 54)],
  [14.3, 18.1, (t, k) => { const q = clamp((t - 14.3) / 1.8); cam(V(lerp(-41, -47, q), 5.5, 18), V(lerp(-42, -49, q), 4, 4.5), 48); }],
  [18.1, 22.0, (t, k) => cam(V(0.6, 6.0, 11.5), V(1.4, 3.4, -1.0), 50)],
  [22.0, 24.7, (t, k) => cam(V(lerp(0.8, 9, k), 5.8, 11), V(lerp(2, 14, k), 3.0, 1.0), 50)],
  [24.7, 28.6, (t, k) => hShot(4.6 - k * 1.0, 0.1)],
  [28.6, 32.0, (t, k) => cam(V(-3.5, 7.0, 7.5), V(14, 4.0, 8.5), 50)],
  [32.0, 33.3, (t, k) => hShot(3.6, 0.3)],
  [33.3, 35.8, (t, k) => hShot(4.2, 0.3)],
  [35.8, 37.4, (t, k) => cam(V(4.0, 5.5, 13.5), V(huss.position.x + 1.5, 4.0, 4.5), 50)],
  [37.4, 40.3, (t, k) => two()],
  [40.3, 42.4, (t, k) => (huss.position.y = HIDE, Wd.flowers.visible = false, cam(V(lerp(8.8, 9.3, k), 5.0, 7.4), headOf(girl), 46))],
  [42.4, 46.0, (t, k) => { two(); if (t > st('h14') + 0.75 && t < st('h14') + 1.15) SHAKE = 0.12; }],
  [46.0, 47.7, (t, k) => { (girl.position.y = HIDE, Wd.flowers.visible = false, cam(V(13.6, 5.3, 7.6), headOf(huss), 46)); SHAKE = 0.04; }],
  [47.7, 49.2, (t, k) => (huss.position.y = HIDE, cam(V(9.2, 5.0, 7.4), headOf(girl), 46))],
  [49.2, 50.3, (t, k) => cam(V(11.5, 5.6, 16.5), V(12, 4.6, 5.0), 52)],
  [50.3, 51.6, (t, k) => { cam(V(-2, 4.5, 14), V(huss.position.x, 4.2, huss.position.z), 52); SHAKE = 0.06; }],
  [51.6, 90, (t, k) => cam(V(lerp(3, -2, k), lerp(8, 10, k), lerp(24, 28, k)), V(1.5, 4.0, 4), 54)],
];

// ---------------- overlays ----------------
const HLY = /^(minds|mind|cashier|teacher|police|dog|girl|flowers|yes|finally|sister|bath)$/i;
const HLR = /^(except|me|me\.|slapped|thinking|aaaaaaaaahhhh|what|homework|thieves|steal|disappears)$/i;
let chunks = [];
export function buildCaptions(words) {
  chunks = []; const ws = words.filter(w => !/^huss/i.test(w[0]));
  let cur = []; const flush = (next) => { if (!cur.length) return; const a = cur[0][1], b = cur[cur.length - 1][2]; chunks.push([a - 0.06, next ? Math.min(next, b + 0.5) : b + 0.8, cur.map(w => w[0]), cur[0][3]]); cur = []; };
  ws.forEach((w, i) => { if (cur.length && (cur[0][3] !== w[3] || w[1] - cur[cur.length - 1][2] > 0.4 || (cur.map(x => x[0]).join(' ') + ' ' + w[0]).length > 15)) flush(w[1] - 0.06); cur.push(w); const len = cur.map(x => x[0]).join(' ').length;
    if (cur.length >= 3 || len > 12 || /[,.!?:]$/.test(w[0])) { const nx = ws[i + 1]; flush(nx ? nx[1] - 0.06 : null); } }); flush(null);
}
export let showCaps = true; export function setCaps(v) { showCaps = v; }
function stroked(text, x, y, size, col, rot = 0, sc = 1, lw = 0.24, alpha = 1) { octx.save(); octx.globalAlpha = alpha; octx.translate(x, y); octx.rotate(rot); octx.scale(sc, sc); octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = size * lw; octx.strokeStyle = '#000'; octx.strokeText(text, 0, 0); octx.fillStyle = col; octx.fillText(text, 0, 0); octx.restore(); }
function wordCol(w, spk) { const c = w.replace(/[^A-Za-z0-9'-]/g, ''); if (HLR.test(c)) return '#ff3b4a'; if (HLY.test(c)) return '#ffd400'; return { g: '#ffc2e0', c: '#ffd400' }[spk] || '#ffffff'; }
const END = 57.6;
function drawCaption(t) {
  if (!showCaps || t >= END) return; let c = null; for (const k of chunks) if (t >= k[0] && t < k[1]) { c = k; break; } if (!c) return;
  const words = c[2].map(w => w.toUpperCase()); const dt = t - c[0]; const sc = 1 + 0.28 * Math.exp(-dt * 14) * Math.cos(dt * 24);
  let size = 72; octx.font = `900 ${size}px MB`; const sp = size * 0.28; let tw = words.reduce((s, w) => s + octx.measureText(w).width, 0) + sp * (words.length - 1);
  if (tw > 640) { size *= 640 / tw; octx.font = `900 ${size}px MB`; tw = 640; }
  octx.save(); octx.translate(W / 2, 960); octx.scale(sc, sc); let x = -tw / 2;
  for (const w of words) { const ww = octx.measureText(w).width; octx.save(); octx.translate(x + ww / 2, 0); octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = size * 0.26; octx.strokeStyle = '#000'; octx.strokeText(w, 0, 0); octx.fillStyle = wordCol(w, c[3]); octx.fillText(w, 0, 0); octx.restore(); x += ww + sp; }
  octx.restore();
}
function drawBubbles(t) {
  for (const [a, txt, t0, kind] of BUB) { if (t < t0) continue; const top = a.isGroup && a.userData.head && a.userData.baseScale ? headOf(a).add(V(0, 1.6 * a.userData.baseScale, 0)) : a.position.clone().add(V(0, 3.6, 0));
    const [x, y, z] = proj(top); if (z > 1 || x < -100 || x > W + 100) continue; const s = popK(t, t0);
    if (kind === 'icon') { octx.save(); octx.translate(x, y - 20); octx.scale(s, s); const g = octx.createRadialGradient(0, 0, 4, 0, 0, 46); g.addColorStop(0, 'rgba(200,140,255,.85)'); g.addColorStop(1, 'rgba(200,140,255,0)'); octx.fillStyle = g; octx.beginPath(); octx.arc(0, 0, 46, 0, PI * 2); octx.fill(); octx.font = '900 44px MB'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(txt, 0, 2); octx.restore(); }
    else { const bx = clamp(x + 90, 170, W - 170), by = Math.max(170, y - 120); octx.save(); octx.translate(bx, by); octx.scale(s, s); octx.fillStyle = '#ffffff'; octx.strokeStyle = '#1a1a1a'; octx.lineWidth = 6;
      octx.font = '900 64px MB'; const tw = Math.max(150, octx.measureText(txt).width + 70);
      octx.beginPath(); octx.ellipse(0, 0, tw / 2, 70, 0, 0, PI * 2); octx.fill(); octx.stroke();
      const dx = (x - bx), dy = (y - by); for (const [f, r] of [[0.45, 16], [0.72, 10]]) { octx.beginPath(); octx.arc(dx * f, dy * f + 20, r, 0, PI * 2); octx.fill(); octx.stroke(); }
      octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#000'; octx.fillText(txt, 0, 4); octx.restore(); } }
}
const FX = [[4.95, 2.1, 'HUSS! HUSS!', '#ffd400', 360, 300, -0.06], [9.9, 1.2, 'READY! 🍌', '#7aff9a', 360, 300, 0.05], [12.6, 1.4, '🧠 BUSTED!', '#ff3b4a', 360, 300, -0.05], [16.2, 1.5, 'ARRESTED! 🚔', '#3a8aff', 360, 300, 0.05],
  [22.1, 1.1, 'ZOOM! 💨', '#ffffff', 360, 300, -0.05], [32.05, 1.0, 'FINALLY! 😍', '#ff6ab0', 360, 300, 0.05], [42.5, 1.4, 'YES!!! ❤️', '#ff6ab0', 360, 300, -0.06], [44.9, 1.0, 'SLAP!', '#ff3b4a', 360, 300, 0.08],
  [50.35, 1.3, 'AAAAAH!', '#ff3b4a', 360, 300, -0.06], [st('c02'), 1.8, 'HUSS! HUSS!', '#ffd400', 360, 300, 0.05]];
function drawFX(t) { for (const [a, d, s, c, x, y, r] of FX) if (t >= a && t < a + d) stroked(s, x, y, 90, c, r, popK(t, a)); }

// ---------------- frame ----------------
export function renderFrame(t, frame = Math.round(t * 30)) {
  const rnd = mulberry32(frame * 131 + 7);
  SHAKE = 0; BUB.length = 0;
  for (const a of E.actors) { rest(a); a.rotation.set(0, 0, 0); a.scale.setScalar(a.userData.baseScale); a.userData.talk = false; a.userData.extraSweat = false; }
  partsBegin(); hideAll(); thief.userData.shades.visible = true;
  let shot = shots[shots.length - 1]; for (const s of shots) if (t >= s[0] && t < s[1]) { shot = s; break; }
  const where = inn(t, ...SHOP) ? 'shop' : inn(t, ...CLASS) ? 'class' : null;
  if (where === 'shop') shop(t); else if (where === 'class') classroom(t); else if (inn(t, ...COPS)) police(t); else street(t);
  shot[2](t, clamp((t - shot[0]) / (shot[1] - shot[0])));
  light(where);
  if (t > st('g01') && t < st('h13') + 0.8) burst(headOf(girl).add(V(0, 1.5, 0)), (t - st('g01')) % 1.5, 14, 51, [0xff3a6a, 0xff8ac8], { life: 1.5, speed: 1.6, gravity: -1, up: 1, size: 0.22 });
  if (t > 22.0 && t < 23.8) burst(Wd.dog.position.clone().add(V(-1.5, 0.6, 0)), (t - 22.0) % 0.6, 16, 61, [0xd8c8a8, 0xc8b898], { life: 0.6, speed: 2, gravity: -0.5, up: 0.5, size: 0.35 });
  for (const a of E.actors) applyFace(a, t);
  if (SHAKE > 0) { camera.position.x += (rnd() - 0.5) * SHAKE * 2; camera.position.y += (rnd() - 0.5) * SHAKE * 2; camera.updateMatrixWorld(); }
  partsEnd();
  renderer.render(scene, camera);
  octx.setTransform(PR, 0, 0, PR, 0, 0); octx.globalAlpha = 1; octx.drawImage(glc, 0, 0, W, H);
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${VIG})`); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  if (t > st('h14') + 0.75 && t < st('h14') + 1.0) { octx.fillStyle = `rgba(255,255,255,${0.6 * (1 - (t - st('h14') - 0.75) / 0.25)})`; octx.fillRect(0, 0, W, H); }
  drawBubbles(t);
  if (t < 3.4) { const a = clamp(t / 0.3) * clamp((3.4 - t) / 0.4); stroked('HUSS HUSS 😂', W / 2, 140, 66, '#ffd400', -0.03, 1, 0.22, a); stroked('THE TOWN WHERE', W / 2, 214, 44, '#ffffff', -0.03, 1, 0.24, a); stroked('EVERYONE READS MINDS 🧠', W / 2, 268, 42, '#d0a8ff', -0.03, 1, 0.24, a); }
  if (inn(t, 22.6, 24.7)) { const a = clamp((t - 22.6) / 0.2) * clamp((24.7 - t) / 0.3); octx.fillStyle = `rgba(0,0,0,${0.35 * a})`; octx.fillRect(0, 470, W, 110); stroked('...3 DAYS EARLIER 🐶💨', W / 2, 525, 50, '#ffffff', 0, 1, 0.22, a); }
  drawFX(t);
  drawCaption(t);
  if (t >= END) { const a = clamp((t - END) / 0.5); octx.fillStyle = `rgba(0,0,0,${0.85 * a})`; octx.fillRect(0, 0, W, H);
    stroked('😂', W / 2, 460, 160, '#ffd400', 0, popK(t, END + 0.1), 0.05, a); stroked('HUSS... HUSS...', W / 2, 640, 80, '#ffd400', -0.03, 1, 0.22, a);
    stroked('FOLLOW FOR MORE', W / 2, 760, 44, '#ffffff', 0, 1, 0.24, clamp((t - END - 0.8) / 0.5) * (0.8 + 0.2 * Math.sin(t * 5))); }
}
