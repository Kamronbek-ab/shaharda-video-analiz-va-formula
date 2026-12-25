// Story: cast, 8 scenes / ~45 shots on a deterministic timeline, captions and 2D overlays.
import * as E from './engine.js';
import * as Wd from './world.js';
const { THREE, scene, camera, renderer, octx, glc, W, H, PR, PI, V, R, lerp, clamp, ease, easeOut, easeIn, HIDE, cam, setFace, applyFace, rest, idle, walk, run, sneakPose, crouch, point, headOf, handOf, burst, sparkle, particle, partsBegin, partsEnd, updateHearts, hemi, sun, sunAt, mulberry32, proj } = E;
const { NX, SX, LX, AB, TRAMP, TOWER } = Wd;
export const T = 64.5;

// ---------------- cast ----------------
const SK = ['#f2c79a', '#e0ac7e', '#f5d2b0', '#c98d5f', '#8d5a3a'];
export const alex = E.avatar({ shirt: 0x2f6fe0, torsoMap: E.hoodieTex('#2f6fe0', '#2457b8', '#ffffff'), hood: 0x2457b8, pants: 0x18181d, shoes: 0xf6f6f6, hair: 'spiky', hairColor: 0x101014, skin: '#f2c79a', hearts: 3, scale: 0.9, ph: 1 });
export const jake = E.avatar({ shirt: 0xffc81a, torsoMap: E.hoodieTex('#ffc81a', '#e0a400', '#ffffff'), hood: 0xe0a400, pants: 0x18181d, shoes: 0xf6f6f6, hair: 'messy', hairColor: 0x6b3e1e, brow: 0x4a2a12, skin: '#f5d2b0', hearts: 3, scale: 0.9, ph: 2.5 });
export const max = E.avatar({ shirt: 0x17171b, torsoMap: E.hoodieTex('#17171b', '#0b0b0e', '#a3121f', '#8a0f1e'), hood: 0x0b0b0e, sleeve: 0x17171b, pants: 0x101012, shoes: 0xd01e2a, sole: 0x7a0f16, hair: 'layered', hairColor: 0x08080a, skin: '#efc39a', hearts: 1, counter: '99', scale: 0.9, ph: 4 });
export const officer = E.avatar({ shirt: 0x1f2f5e, torsoMap: E.uniformTex(), pants: 0x1a2448, shoes: 0x111111, sole: 0x050505, hair: 'police', hairColor: 0x111111, skin: '#e0ac7e', extra: 'mustache', hearts: 3, scale: 1.25, ph: 3, brow: 0x0a0a0a });
export const bro = E.avatar({ shirt: 0xd8262e, torsoMap: E.hoodieTex('#d8262e', '#a81a22', '#ffffff'), hood: 0xa81a22, pants: 0x2a3a67, shoes: 0xf6f6f6, hair: 'small', hairColor: 0x6b3e1e, skin: '#f5d2b0', extra: 'blush', hearts: 1, counter: '9999', scale: 0.5, ph: 5 });
export const green = E.avatar({ shirt: 0x2fae4a, pants: 0x3a3a46, hair: 'short', hairColor: 0x4a2a12, skin: '#e0ac7e', hearts: 3, scale: 1.05, ph: 0.3, extra: 'mustache' });
export const jumper = E.avatar({ shirt: 0xff7f2a, pants: 0x2b3a67, hair: 'cap', hairColor: 0xe8282b, skin: '#c98d5f', hearts: 3, scale: 1.0, ph: 6 });
export const driver = E.avatar({ shirt: 0xffffff, pants: 0x222222, hair: 'short', hairColor: 0x2a2a2a, skin: '#f2c79a', hearts: 3, scale: 0.85, extra: 'mustache' });
const shirtCols = [0xd23b3b, 0x2f7de1, 0x2fb36a, 0xf2c230, 0xffffff, 0x8a4fd6, 0xff7f2a, 0x3fc6d0, 0xe46fb0, 0x5a5f6c];
const pantCols = [0x2b3a67, 0x222222, 0x5a4632, 0x3b5d3b, 0x444c5a];
const styles = ['short', 'cap', 'long', 'bun', 'messy', 'short'];
const person = (scale) => E.avatar({ shirt: shirtCols[Math.floor(R() * 10)], pants: pantCols[Math.floor(R() * 5)], hair: styles[Math.floor(R() * 6)], hairColor: [0x1a1a1a, 0x3b2416, 0x6b4423, 0xd8b040, 0x2f7de1, 0xe8282b][Math.floor(R() * 6)], skin: SK[Math.floor(R() * 5)], hearts: 3, scale });
const citizens = []; for (let i = 0; i < 22; i++) citizens.push(person(0.95 + R() * 0.12));
const students = []; for (let i = 0; i < 12; i++) students.push(person(0.82 + R() * 0.06));
const brother = bro;
E.addHearts; // (hearts were attached in avatar())
bro.userData.hg.scale.setScalar(2.6); bro.userData.hg.position.y = 9.8; // enormous heart relative to the tiny body
max.userData.hg.scale.setScalar(1.25);
for (const s of students) s.userData.hg.scale.setScalar(0.85);

// ---------------- helpers ----------------
const SW = 0.32; // sidewalk height
function put(a, x, y, z, ry = 0, eyes, mouth) { a.position.set(x, y, z); a.rotation.set(0, ry, 0); if (eyes || mouth) setFace(a, eyes, mouth); }
function lookAtY(a, x, z) { return Math.atan2(x - a.position.x, z - a.position.z); }
function faceShot(a, d, ang = 0, fov = 40, up = 0.25, lookUp = 0) { const h = headOf(a); const f = a.rotation.y + ang; const s = a.userData.baseScale; cam(h.clone().add(V(Math.sin(f) * d * s, (up + 0.15) * s, Math.cos(f) * d * s)), h.clone().add(V(0, lookUp * s, 0)), fov); }
function heartsOf(a, n) { a.userData.nHearts = n; }
let FILL = 0, SHAKE = 0, FLASH = 0, FLASHC = '255,255,255', DIM = 0, WHIP = 0, ZOOM = 1;
const popK = (t, t0) => t < t0 ? 0 : 1 + 0.45 * Math.exp(-(t - t0) * 10) * Math.cos((t - t0) * 22);

// lighting presets -----------------------------------------------------------
function envOn(name) { for (const k in Wd.envLights) for (const l of Wd.envLights[k]) l.visible = k === name; }
function day(x = 0, z = 0) {
  envOn('none'); scene.fog = new THREE.Fog(0xcfe6f5, 140, 560); hemi.color.set(0xd8ecff); hemi.groundColor.set(0x6a7a50); hemi.intensity = 1.35;
  sun.color.set(0xfff1d6); sun.intensity = 2.7; sunAt(x, 0, z, [-0.45, 1, 0.55], 34); scene.environmentIntensity = 0.4; renderer.toneMappingExposure = 1.05;
}
function school(z = 0) {
  envOn('school'); scene.fog = new THREE.Fog(0xe8e4da, 60, 140); hemi.color.set(0xfff6ea); hemi.groundColor.set(0x8a8070); hemi.intensity = 1.25;
  sun.color.set(0xfff8ee); sun.intensity = 1.4; sunAt(SX, 0, z, [-0.6, 1, 0.15], 20); scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.0;
}
const fill = new THREE.PointLight(0xb8c8ff, 0, 30, 1.2); scene.add(fill);
function night(x = NX, z = 0) {
  FILL = 1;
  envOn('night'); scene.fog = new THREE.Fog(0x101a3e, 26, 150); hemi.color.set(0x5a6ab8); hemi.groundColor.set(0x141a2a); hemi.intensity = 0.8;
  sun.color.set(0x9ab4ff); sun.intensity = 1.2; Wd.trapLight.intensity = 0; sunAt(x, 0, z, [-0.5, 1, -0.6], 26); scene.environmentIntensity = 0.12; renderer.toneMappingExposure = 1.15;
}
function lab(t, z = 0) {
  envOn('lab'); scene.fog = new THREE.Fog(0x220608, 34, 110); hemi.color.set(0xff8a90); hemi.groundColor.set(0x200608); hemi.intensity = 0.45;
  sun.color.set(0xff6a70); sun.intensity = 0.7; sunAt(LX, 0, z, [0.1, 1, 0.3], 26); scene.environmentIntensity = 0.3; renderer.toneMappingExposure = 1.1;
  Wd.envLights.lab.forEach((l, i) => l.intensity = 110 + 30 * Math.sin(t * 3 + i * 1.7));
  Wd.labButtons.forEach(b => b.visible = Math.sin(t * 7 + b.userData.blink * 1.9) > -0.3);
}

// crowds -------------------------------------------------------------------------
function townCrowd(t, skip = []) {
  citizens.forEach((p, i) => {
    if (skip.includes(i)) return; const U = p.userData;
    if (i < 14) { const side = i % 2 ? 1 : -1, dir = i % 4 < 2 ? 1 : -1, lane = side * (8.2 + (i % 3) * 0.7); const sp = 2.6 + (i % 3) * 0.35; const z = ((i * 17.3 + dir * t * sp) % 120 + 120) % 120 - 60; put(p, lane, SW, z, dir > 0 ? 0 : PI); walk(p, t * sp * 1.7 + U.ph); }
    else { const dir = i % 2 ? 1 : -1, sp = 2.8; const x = ((i * 23 + dir * t * sp) % 120 + 120) % 120 - 60; if (Math.abs(x) < 9) { p.position.y = HIDE; return; } put(p, x, SW, (i % 2 ? 1 : -1) * 8.6, dir > 0 ? PI / 2 : -PI / 2); walk(p, t * sp * 1.7 + U.ph); }
  });
}
function hallCrowd(t, frozen = -1, turn = 0) {
  students.forEach((p, i) => {
    const U = p.userData; const side = i % 2 ? 1 : -1; const lane = SX + side * (3.6 + (i % 3) * 0.9);
    if (i < 8) {
      const dir = i % 4 < 2 ? 1 : -1, sp = 2.2 + (i % 3) * 0.3; const tt = frozen >= 0 ? Math.min(t, frozen) : t; let z = ((i * 13.1 + dir * tt * sp) % 80 + 80) % 80 - 36;
      put(p, lane, 0, z, dir > 0 ? 0 : PI, 'open', 'smile');
      if (frozen >= 0 && t > frozen) { rest(p); idle(p, t); const k = ease((t - frozen) / 0.5); p.rotation.y = lerp(p.rotation.y, PI + (side * 0.25), k * turn); setFace(p, 'wide', 'o'); }
      else walk(p, tt * sp * 1.7 + U.ph);
    } else { const z = 6 + (i - 8) * 7; put(p, SX + side * 5.8, 0, z, side > 0 ? -PI / 2 : PI / 2, 'open', 'smile'); rest(p); idle(p, t); if (frozen >= 0 && t > frozen) { p.rotation.y = PI; setFace(p, 'wide', 'o'); } }
  });
}

// ---------------- shot list ----------------
// each shot: [start, end, fn(t, k) ] where k = local 0..1
const MAXZ = (t) => -45 + Math.max(0, t - 21.0) * 1.15; // Max's slow hallway walk
const shots = [
  // ===== SCENE 1 — THE STRANGE TOWN =====
  [0.0, 1.7, (t, k) => { day(0, 0); townCrowd(t); Wd.trafficAt(t); alexJake(t); const e = easeIn(k); cam(V(lerp(70, 16, e), lerp(95, 22, e), lerp(110, 34, e)), V(lerp(0, -8, e), lerp(0, 4, e), lerp(-10, 12, e)), lerp(52, 46, k)); }],
  [1.7, 2.9, (t, k) => { day(-8, 12); townCrowd(t); Wd.trafficAt(t); alexJake(t); cam(V(lerp(-2, -4, k), 4.6, lerp(30, 26, k)), V(-8.5, 3.8, 10), 46); }],
  [2.9, 4.1, (t, k) => { day(-8, 12); townCrowd(t); Wd.trafficAt(t); alexJake(t, 'look'); faceShot(alex, 9.5, -0.45, 42, -0.9, 1.6); }],
  [4.1, 5.2, (t, k) => { day(-8, 12); townCrowd(t); Wd.trafficAt(t); alexJake(t, 'look'); const h = headOf(alex); cam(h.clone().add(V(2.2 - k * 0.6, -1.6, 3.4)), h.clone().add(V(0, 2.0, 0)), 52); }],
  // ===== SCENE 2 — LOSING A LIFE =====
  [5.2, 6.35, (t, k) => { day(8, -4); townCrowd(t, [1, 3, 5]); Wd.trafficAt(t); greenMan(t); cam(V(3.4, 2.2, -16), V(8.4, 2.4, -5), 46); }],
  [6.35, 7.25, (t, k) => { day(8, -6); townCrowd(t, [1, 3, 5]); Wd.trafficAt(t); greenMan(t); cam(V(2.5, 5.0, 4 - k * 1.5), V(8.4, 2.6, -6), 48); SHAKE = t > 6.4 && t < 6.7 ? 0.1 : 0; }],
  [7.25, 8.15, (t, k) => { day(8, -6); townCrowd(t, [1, 3, 5]); Wd.trafficAt(t); greenMan(t); cam(V(3.0 - k * 0.6, 6.2, 2.4 - k), V(8.4, 4.8, -6.4), 44); }],
  [8.15, 9.3, (t, k) => { day(8, -8); townCrowd(t, [1, 3, 5]); Wd.trafficAt(t); greenMan(t); cam(V(2.6, 4.2, 2.0), V(8.6, 3.6, -8.5), 42); }],
  [9.3, 10.25, (t, k) => { day(8, -8); townCrowd(t, [1, 3, 5]); Wd.trafficAt(t); greenMan(t); cam(V(11.0, 3.6, -31 + k * 1.2), V(8.6, 3.0, -12), 38); }],
  [10.25, 11.25, (t, k) => { day(-8, 12); townCrowd(t); Wd.trafficAt(t); alexJake(t, 'react'); faceShot(alex, 6.5 - k, 0.15, 42, 0.0, -0.4); }],
  // ===== SCENE 3 — THE CRAZY CITY =====
  [11.25, 12.35, (t, k) => { day(TOWER.x, TOWER.z); townCrowd(t); jumperAt(t); cam(V(-6, 49 + k, -24), V(-20, 45.5, -36), 50); }],
  [12.35, 13.45, (t, k) => { day(TOWER.x, TOWER.z); townCrowd(t); jumperAt(t); const p = jumper.position; cam(V(p.x + 9, p.y + 2.5, p.z + 12), V(p.x, p.y + 1.5, p.z), 52); SHAKE = t > 13.3 ? 0.25 : 0; }],
  [13.45, 14.8, (t, k) => { day(TOWER.x, TOWER.z); townCrowd(t); jumperAt(t); cam(V(-4 - k * 2, 1.6, -22), V(-15, 9 + k * 2, -38), 58); }],
  [14.8, 16.0, (t, k) => { day(0, 22); townCrowd(t); Wd.trafficAt(t, 12); jakeCross(t); cam(V(-10.4, 3.4, 31 - k * 0.8), V(jake.position.x, 3.0, 22), 42); }],
  [16.0, 17.1, (t, k) => { day(0, 22); townCrowd(t); Wd.trafficAt(t, 12); jakeCross(t); cam(V(-9, 2.4, 25.5), V(-2.6, 2.2, 15.5), 44); SHAKE = t > 16.25 && t < 16.9 ? 0.12 : 0; }],
  [17.1, 18.1, (t, k) => { day(0, 22); townCrowd(t); Wd.trafficAt(t, 12); jakeCross(t); const h = headOf(jake); cam(V(h.x + 2.6, 4.4, 17.2), h.clone().add(V(0, -0.5, 0)), 44); }],
  [18.1, 19.1, (t, k) => { day(-8, 22); townCrowd(t); Wd.trafficAt(t, 12); jakeCross(t); put(alex, -8.6, SW, 24.5, PI / 2 + 0.2, 'huge', 'big'); rest(alex); alex.userData.armL.rotation.z = -2.6; alex.userData.armR.rotation.z = 2.6; alex.userData.armL.rotation.x = -0.4; alex.userData.armR.rotation.x = -0.4; ZOOM = 1 + k * 0.08; faceShot(alex, 5.4, 0.1, 42, 0.2); }],
  // ===== SCENE 4 — THE MYSTERIOUS STUDENT =====
  [19.1, 20.45, (t, k) => { school(10); hallCrowd(t); duo(t, 'open'); maxHall(t); cam(V(SX + 2.5, 6.8, 40 - k * 3), V(SX, 4, 0), 50); }],
  [20.45, 21.6, (t, k) => { school(-30); hallCrowd(t, 20.5, 1); duo(t, 'wide'); maxHall(t); cam(V(SX + 3, 5.5, -18 + k * 1.5), V(SX, 4.5, -46), 46); }],
  [21.6, 23.0, (t, k) => { school(-40); hallCrowd(t, 20.5, 1); duo(t, 'wide'); maxHall(t); const z = max.position.z; cam(V(SX - 0.6, 0.6 + k * 1.4, z + 7.5 - k * 1.2), V(SX, 2.4 + k * 3.2, z), 54); }],
  [23.0, 24.45, (t, k) => { school(-38); hallCrowd(t, 20.5, 1); duo(t, 'wide'); maxHall(t); const hp = max.userData.hg.getWorldPosition(V(0, 0, 0)); const e = easeOut(k * 1.4); cam(V(SX + 1.2 - e * 0.8, hp.y - 1.0 + e * 0.6, hp.z + lerp(14, 7.5, e)), hp.clone().add(V(0, -0.5, 0)), lerp(50, 42, e)); SHAKE = t < 23.3 ? 0.12 : 0; }],
  [24.45, 25.35, (t, k) => { school(18); hallCrowd(t, 20.5, 1); duo(t, 'huge'); maxHall(t); cam(V(SX + 0.4, 4.4, 11.5 + k * 0.8), V(SX + 3.7, 3.9, 19.4), 40); }],
  [25.35, 26.45, (t, k) => { school(-36); hallCrowd(t, 20.5, 1); duo(t, 'huge'); maxHall(t, true); faceShot(max, 6.2, -0.15, 40, 0.1, 0.2); }],
  [26.45, 27.45, (t, k) => { school(-10); hallCrowd(t, 20.5, 1); duo(t, 'wide'); maxHall(t, true); whisper(t); cam(V(SX + 2.2, 4.3, 9.0 - k * 0.6), V(SX - 4.7, 3.8, 7.0), 42); }],
  // ===== SCENE 5 — FOLLOWING MAX =====
  [27.45, 28.9, (t, k) => { night(NX, 10); nightWalk(t); const e = ease(k); cam(V(NX + 30 - e * 14, 46 - e * 34, 70 - e * 30), V(NX - 4, lerp(40, 3, e), lerp(-40, 0, e)), 50); }],
  [28.9, 30.45, (t, k) => { night(NX, 16); nightWalk(t); cam(V(NX - 8.6, 3.0, BZ(t) + 7), V(NX - 8.5, 2.4, MN(t)), 44); }],
  [30.45, 31.45, (t, k) => { night(NX, 20); nightWalk(t); cam(V(NX - 3.2, 2.6, BZ(t) - 6.5), V(NX - 11.2, 1.8, BZ(t) + 0.5), 46); }],
  [31.45, 32.1, (t, k) => { night(NX, 20); nightWalk(t); cam(V(STICK.x + 5.8, 1.5, STICK.z - 3.6), V(STICK.x + 0.4, 0.9, STICK.z + 0.2), 32); SHAKE = t > 31.6 && t < 31.8 ? 0.06 : 0; }],
  [32.1, 32.95, (t, k) => { night(NX, 10); nightWalk(t); faceShot(max, 7.0 - k * 1.2, 0, 40, 0.1, 0.4); }],
  [32.95, 33.85, (t, k) => { night(NX, 16); nightWalk(t); cam(V(NX - 8.4, 2.2, 12.0), V(NX - 12.2, 1.4, 19.5), 44); }],
  [33.85, 35.0, (t, k) => { night(AB.x, AB.z); nightWalk(t); cam(V(AB.x + 11.5, 4.2, AB.z + 10.6 - k * 0.8), V(AB.x + 4.5, 1.6, AB.z + 12.2), 48); }],
  // ===== SCENE 6 — THE SECRET LABORATORY =====
  [35.0, 36.45, (t, k) => { lab(t, -12); labScene(t); const p = max.position; cam(V(LX - 12.5, 2.2, -1.5), V(p.x, p.y + 3.5, p.z), 52); }],
  [36.45, 38.25, (t, k) => { lab(t, -6); labScene(t); const e = ease(k); const a = lerp(-0.9, 0.4, e); cam(V(LX + Math.sin(a) * 18, 7 + e * 3, 10 + Math.cos(a) * 6), V(LX, 6, -10), 56); FLASH = t < 36.6 ? (36.6 - t) * 4 : 0; FLASHC = '255,80,100'; }],
  [38.25, 39.65, (t, k) => { lab(t, -14); labScene(t); cam(V(LX - 9 + k * 6, 7.5, -8.5), V(LX - 4 + k * 6, 6.5, -16), 44); }],
  [39.65, 40.85, (t, k) => { lab(t, 8); labScene(t); peek(t, 'open'); cam(V(LX + 13.5, 5.2, 9.4 + k * 0.4), V(LX + 21.8, 4.8, 8), 42); }],
  [40.85, 42.05, (t, k) => { lab(t, 8); labScene(t); peek(t, 'wide'); const e = easeOut(k); cam(V(LX + 16.5 - e * 2.6, 4.8, 8.6), V(LX + 21.8, 4.6, 8), 40 - e * 6); }],
  [42.05, 43.25, (t, k) => { lab(t, -16); labScene(t); const tk = Wd.tanks[1].position; cam(V(tk.x + 4.5, 6 + k * 1.5, tk.z + 5.5 - k), V(tk.x, 6, tk.z), 44); }],
  // ===== SCENE 7 — THE TERRIFYING DISCOVERY =====
  [43.25, 44.75, (t, k) => { lab(t, -11); labScene(t); Wd.drawMonitor(t, t > 44.3 ? (t - 44.3) : null); cam(V(LX + 8.5 + k * 1.5, 7.6, -11), V(LX + 21.4, 7.6, -11), 46); }],
  [44.75, 45.65, (t, k) => { day(-8, 12); townCrowd(t, [6]); Wd.trafficAt(t); tripper(t); const p = citizens[6].position; cam(V(p.x + 7.5, 5.2, p.z - 9), V(p.x, 4.2, p.z), 44); }],
  [45.65, 46.65, (t, k) => { lab(t, -4); labScene(t); tubeOrb(t, k); cam(V(LX + 9, 10.5, 4), V(LX + 2, 10.5, -4), 48); }],
  [46.65, 47.45, (t, k) => { lab(t, -4); labScene(t, 'grin'); faceShot(max, 4.2, 0.25, 40, 0.0, 0.1); }],
  [47.45, 48.45, (t, k) => { lab(t, 8); labScene(t); peek(t, 'scared', 'phone', t - 47.45); const h = handOf(alex, 'armR'); cam(h.clone().add(V(-1.2, 0.6, 2.0)), h.clone().add(V(0, 0.3, 0)), 40); }],
  [48.45, 49.45, (t, k) => { lab(t, 8); labScene(t); peek(t, 'scared', 'phone', t - 47.45); faceShot(alex, 5.2 - k * 0.6, 0.1, 38, 0.1, 0.1); SHAKE = 0.03; }],
  // ===== SCENE 8 — DOUBLE PLOT TWIST =====
  [49.45, 50.85, (t, k) => { lab(t, -12); labScene(t); officerIn(t); peek(t, 'open'); cam(V(LX - 13, 0.9, -1), V(LX - 18.5, 6.5, -10), 56); }],
  [50.85, 52.5, (t, k) => { lab(t, -2); labScene(t); officerIn(t); duoLab(t, 'happy', 'grin'); cam(V(LX + 9.8, 4.6, 0.2), V(LX + 16.4, 4.0, 5.0), 44); }],
  [52.5, 55.35, (t, k) => { lab(t, -4); labScene(t); officerIn(t); duoLab(t, t < 53.6 ? 'happy' : 'huge', t < 53.6 ? 'grin' : 'big'); cam(V(LX - 3.5 + k * 0.8, 5.8, 11.5 - k * 1.2), V(LX + 1.0, 5.3, 0.7), 44); }],
  [55.35, 57.25, (t, k) => { lab(t, -10); labScene(t); officerIn(t); duoLab(t, 'huge', 'big'); cam(V(LX - 4.0, 10.5, 12), V(LX + 9.5, 3.5, -21), 40); }],
  [57.25, 58.65, (t, k) => { lab(t, -18); labScene(t); officerIn(t); broIn(t); const p = bro.position; cam(V(p.x + 0.15, 0.35 + k * 0.5, p.z + 2.4), V(p.x, 0.25 + k * 1.1, p.z), 50); }],
  [58.65, 60.05, (t, k) => { lab(t, -18); labScene(t); officerIn(t); broIn(t); const p = bro.position; const e = ease(k); cam(V(p.x + 0.4, 1.4 + e * 3.5, p.z + 5.2 + e * 2.5), V(p.x, 2.2 + e * 5.2, p.z), 50 + e * 4); }],
  [60.05, 61.45, (t, k) => { lab(t, -16); labScene(t); officerIn(t); broIn(t); const hp = bro.userData.hg.getWorldPosition(V(0, 0, 0)); const e = easeOut(k); cam(V(hp.x + 0.6, hp.y - 1.8 + e, hp.z + lerp(16, 7.5, e)), hp.clone().add(V(0, -0.6, 0)), lerp(58, 46, e)); SHAKE = t < 60.6 ? 0.18 : 0.02; FLASH = t < 60.35 ? (60.35 - t) * 3 : 0; FLASHC = '255,60,80'; }],
  [61.45, 62.55, (t, k) => { lab(t, 4); labScene(t); officerIn(t); broIn(t); duoLab(t, 'huge', 'big', 0); const e = easeOut(k * 1.5); cam(V(LX + 9.6 + e * 2.4, 4.5, 0.0 + e * 1.8), V(LX + 16.4, 4.2, 5.0), 42 - e * 8); }],
  [62.55, 63.55, (t, k) => { lab(t, 4); labScene(t); officerIn(t); broIn(t); duoLab(t, 'huge', 'big', ease((t - 62.6) / 0.45)); cam(V(LX + 10.5, 5.5, -1.5), V(LX + 16.8, 1.0, 5.6), 50); SHAKE = t > 63.0 && t < 63.3 ? 0.15 : 0; }],
  [63.55, 64.5, (t, k) => { lab(t, -12); labScene(t); officerIn(t); broIn(t, true); const h = headOf(bro); cam(V(h.x + 0.2, h.y + 1.4, h.z + 8.2), V(h.x, 3.3, h.z), 48); }],
];

// ---------------- scene pieces ----------------
function alexJake(t, mode) {
  put(alex, -8.5, SW, 10, 0.55, 'open', 'smile'); rest(alex); idle(alex, t);
  put(jake, -10.6, SW, 8.6, 0.85, 'open', 'grin'); rest(jake); idle(jake, t);
  if (mode === 'look') { setFace(alex, 'look', 'grin'); alex.userData.head.rotation.x = -0.55; point(alex, 'armR', 0.9); alex.userData.armR.rotation.z = 0.2; jake.userData.head.rotation.x = -0.4; setFace(jake, 'look', 'smile'); }
  if (mode === 'react') { const k = clamp((t - 10.25) / 0.4); setFace(alex, k < 1 ? 'wide' : 'happy', k < 1 ? 'o' : 'grin'); alex.userData.head.rotation.y = -0.25; jake.userData.head.rotation.y = -0.3; setFace(jake, 'happy', 'grin'); jake.userData.armL.rotation.z = -0.3; jake.userData.torso.rotation.x = 0.1 * Math.sin(t * 20); }
  // hearts glitter
  for (const a of [alex, jake]) { const hp = a.userData.hg.getWorldPosition(V(0, 0, 0)); sparkle(hp.clone().add(V(0, -0.4, 0)), t, 14, a.userData.ph * 100 | 0, '#ff6a80', 1.3, 2.2, 0.09); }
}
// green-shirt man: walk -> slip on banana -> poof -> respawn with 2 hearts -> shrug -> walk on
function greenMan(t) {
  const U = green.userData; Wd.banana.position.set(8.4, 0.33, -6); Wd.banana.rotation.y = 0;
  heartsOf(green, 3); U.heartPop = null;
  if (t < 6.4) { const z = -6 + (6.4 - t) * 3.4; put(green, 8.6, SW, z, PI, 'open', 'smile'); walk(green, t * 3.4 * 1.7); }
  else if (t < 7.3) { // slip & spin
    const k = (t - 6.4) / 0.9; put(green, 8.6, SW + Math.sin(k * PI) * 3.2, -6.3 - k * 0.8, PI + k * PI * 3, 'huge', 'big');
    green.rotation.x = -k * 1.3; U.legL.rotation.x = -1.6; U.legR.rotation.x = -1.1; U.armL.rotation.z = -2.4; U.armR.rotation.z = 2.4;
    Wd.banana.position.set(8.4, 0.33, -6 - k * 3.5); Wd.banana.rotation.y = k * 9;
    if (t > 7.15) { U.heartPop = [1 + (t - 7.15) * 6, 1, 1]; }
  } else if (t < 8.2) { // gone -> pixel particles
    green.position.y = HIDE; Wd.banana.position.set(8.4, 0.33, -9.5);
    const c = V(8.6, 3.5, -7.1); burst(c, t - 7.3, 120, 11, ['#2fae4a', '#2fae4a', '#3a3a46', '#e0ac7e', '#4a2a12', '#7dff8a'], { speed: 6, gravity: 6, size: 0.35, life: 0.9 });
    burst(c.clone().add(V(-1.05, 3.5, 0)), t - 7.3, 40, 12, ['#ff2440', '#ff8090', '#ffffff'], { speed: 4, gravity: 3, size: 0.18, life: 0.8 });
  } else { // respawn
    const k = clamp((t - 8.2) / 0.35); heartsOf(green, 2); Wd.banana.position.set(8.4, 0.33, -9.5);
    if (t < 9.3) {
      put(green, 8.6, SW, -8.5, -0.35, 'half', 'smirk'); green.scale.setScalar(U.baseScale * (0.2 + 0.8 * easeOut(k)));
      rest(green); idle(green, t); if (t > 8.6) { const s = ease((t - 8.6) / 0.25); U.armL.rotation.z = -1.4 * s; U.armR.rotation.z = 1.4 * s; U.armL.rotation.x = -0.6 * s; U.armR.rotation.x = -0.6 * s; U.head.rotation.z = 0.25 * s; setFace(green, 'half', 'smirk'); U.browLift = 0.08 * s; }
      sparkle(V(8.6, 0.4, -8.5), t, 40, 33, t < 8.7 ? '#7dff8a' : '#ffffff', 1.6, 6, 0.16);
      if (t < 8.6) { burst(V(8.6, 1, -8.5), t - 8.2, 50, 44, ['#7dff8a', '#ffffff', '#c8ffd0'], { speed: 5, gravity: -2, size: 0.18, life: 0.5, up: 4 }); }
    } else { const z = -8.5 - (t - 9.3) * 3.2; put(green, 8.6, SW, z, PI, 'open', 'smile'); walk(green, t * 3.2 * 1.7); }
  }
}
function jumperAt(t) {
  const U = jumper.userData; rest(jumper);
  const edgeX = TOWER.x + 9 - 0.6, roofY = TOWER.h + 0.8, z = TRAMP.z;
  if (t < 12.0) { const x = edgeX - 5 + Math.min(1, (t - 11.25) / 0.7) * 4.6; put(jumper, x, roofY, z, PI / 2, 'happy', 'grin'); run(jumper, t * 14); }
  else if (t < 13.3) { const k = (t - 12.0) / 1.3; const x = lerp(edgeX, TRAMP.x, k); const y = roofY + 4 * Math.sin(k * PI * 0.5) - (roofY - 2.3) * k * k; put(jumper, x, y, z, PI / 2, 'happy', 'big'); U.armL.rotation.z = -2.8; U.armR.rotation.z = 2.8; U.legL.rotation.x = -0.5; U.legR.rotation.x = 0.4; jumper.rotation.x = Math.sin(t * 6) * 0.2; }
  else { const k = t - 13.3; const hb = 12, dur = 1.6; const p = (k % dur) / dur; const y = 2.4 + hb * 4 * p * (1 - p); put(jumper, TRAMP.x, y, z, PI / 2 + k * 2.5, 'happy', 'grin'); U.armL.rotation.z = -2.6; U.armR.rotation.z = 2.6; Wd.trampMat.position.y = 2.2 - (p < 0.08 || p > 0.92 ? 0.6 : 0); }
  if (t > 13.3) Wd.trampMat.scale.set(1, 1, 1);
}
function jakeCross(t) {
  const U = jake.userData; const x = lerp(-8.8, 8.8, clamp((t - 14.8) / 4.2)); let ry = PI / 2;
  // stops to wave at the driver
  let xx = x; if (t > 16.4 && t < 18.0) xx = lerp(-8.8, 8.8, (16.4 - 14.8) / 4.2); if (t >= 18.0) xx = lerp(-8.8, 8.8, (t - 1.6 - 14.8) / 4.2);
  put(jake, xx, xx < -6 || xx > 6 ? SW : 0.12, 22, ry, 'half', 'smile'); rest(jake);
  if (t < 16.4 || t >= 18.0) walk(jake, t * 2.9 * 1.7); else idle(jake, t);
  // phone in hand: not looking at the road
  Wd.phone.position.copy(handOf(jake, 'armR')).add(V(0, 0.4, 0.3)); Wd.phone.rotation.set(-0.9, PI / 2, 0); Wd.phone.scale.setScalar(0.9); U.armR.rotation.x = -1.2; U.head.rotation.x = 0.35; U.head.rotation.y = 0.2;
  if (t > 16.45 && t < 18.0) { // smiles and waves at the driver
    U.head.rotation.x = 0; U.head.rotation.y = 0; jake.rotation.y = PI + 0.35; setFace(jake, 'happy', 'grin'); U.armL.rotation.z = -2.6 + 0.35 * Math.sin(t * 16);
  }
  // the car brakes just before the crosswalk
  const c = Wd.hcar; const zStop = 15.6; const zc = t < 16.25 ? zStop - Math.pow(Math.max(0, 16.25 - t), 1.0) * 14 : zStop; c.position.set(-2.8, 0.1, zc); c.rotation.set(t > 16.1 && t < 16.5 ? -0.05 : 0, 0, 0);
  c.userData.wheels.forEach(w => w.rotation.x = zc * 1.6);
  put(driver, -3.3, -0.2, zc - 0.2, 0, t > 16.3 ? 'wide' : 'open', t > 16.3 && t < 17 ? 'o' : 'smile'); rest(driver); driver.userData.legL.rotation.x = -1.5; driver.userData.legR.rotation.x = -1.5; driver.userData.armL.rotation.x = -1.3; driver.userData.armR.rotation.x = -1.3; driver.userData.heartsOff = false;
  if (t > 17.2) { setFace(driver, 'happy', 'smile'); driver.userData.armL.rotation.z = -2.4; driver.userData.armL.rotation.x = 0; }
}
function duo(t, eyes) {
  put(alex, SX + 4.2, 0, 18.4, -PI + 0.6, eyes, eyes === 'open' ? 'smile' : (eyes === 'huge' ? 'big' : 'o')); rest(alex); idle(alex, t);
  put(jake, SX + 3.0, 0, 20.6, -PI + 0.75, eyes, eyes === 'open' ? 'grin' : (eyes === 'huge' ? 'big' : 'o')); rest(jake); idle(jake, t);
  if (eyes === 'huge') { alex.userData.armL.rotation.z = -0.5; jake.userData.armR.rotation.x = -1.6; jake.userData.armR.rotation.z = 0.5; }
}
function maxHall(t, smile = false) {
  Wd.openSchoolDoors(clamp((t - 20.55) / 0.5));
  const z = MAXZ(t); put(max, SX - 0.2, 0, z, 0, 'glow', smile ? 'smirk' : 'flat'); rest(max);
  if (t > 21.0) walk(max, (t - 21) * 1.15 * 1.7, 0.6); else max.position.y = HIDE;
  max.userData.armL.rotation.x *= 0.6; max.userData.armR.rotation.x *= 0.6; // hands loose, cool walk
  const hp = max.userData.hg.getWorldPosition(V(0, 0, 0)); if (max.position.y > HIDE / 2) sparkle(hp.clone().add(V(0, -1.2, 0)), t, 26, 99, '#ff2a4a', 1.8, 3, 0.13);
}
function whisper(t) { const a = students[8], b = students[10]; put(a, SX - 5.3, 0, 6.0, 1.25, 'side', 'talk'); put(b, SX - 4.2, 0, 8.0, 2.1, 'wide', 'o'); for (const s of [a, b]) { rest(s); idle(s, t); } a.userData.talk = true; a.userData.armR.rotation.x = -1.8; a.userData.armR.rotation.z = -0.6; a.userData.head.rotation.z = 0.2; }
// night following
const MN = (t) => t < 32.1 ? 22 - (t - 28.3) * 3.0 : t < 32.95 ? 22 - 3.8 * 3.0 : 22 - 3.8 * 3.0 - (t - 32.95) * 3.0; // Max z on the left sidewalk
const BZ = (t) => t < 29.2 ? 27.8 : t < 31.9 ? 27.8 - (t - 29.2) * 2.6 : 20.6; // boys follow
const STICK = { x: NX - 11.4, z: 27.8 - (31.6 - 29.2) * 2.6 + 1.6 };
function nightWalk(t) {
  for (const s of Wd.nightFogCards) s.material.opacity = 0.14 + 0.05 * Math.sin(t + s.position.x);
  const mz = MN(t); const turned = t > 32.1 && t < 32.95;
  if (t < 33.85) { put(max, NX - 7.8, SW, mz, turned ? 0.2 : PI, 'glow', turned ? 'smirk' : 'flat'); rest(max); if (turned) idle(max, t); else walk(max, t * 3.0 * 1.7); }
  else { // at the trapdoor
    const k = clamp((t - 33.85) / 1.0); put(max, AB.x + 4.5, 0.12, AB.z + 13.8 - k * 0.6, PI, 'glow', 'smirk'); rest(max); max.userData.armR.rotation.x = -0.9 * k - 0.3; max.userData.armL.rotation.x = -0.3;
    const o = ease((t - 34.2) / 0.7); Wd.trapLid.rotation.x = -o * 1.9; Wd.trapGlow.material.opacity = o * 0.9; Wd.trapLight.intensity = o * 160;
  }
  // boys: hide behind a bush, sneak, snap the stick, dive behind the next bush
  const bz = BZ(t); const hiding = t < 29.2 || t >= 31.9;
  if (t < 33.85) {
    if (hiding) { put(alex, NX - 12.4, 0.02, bz, PI, 'scared', 'scared'); put(jake, NX - 11.0, 0.02, bz + 0.6, PI, 'scared', 'scared'); for (const a of [alex, jake]) { rest(a); crouch(a); a.position.y = -1.7; } if (t > 32.95) { jake.userData.head.rotation.x = -0.2; } }
    else { put(alex, NX - 10.6, 0.02, bz, PI, 'side', 'flat'); put(jake, NX - 11.6, 0.02, bz + 2.0, PI, 'side', 'o'); for (const a of [alex, jake]) { rest(a); sneakPose(a, t * 2.6 * 1.7 + a.userData.ph); } }
    if (t > 31.45 && t < 31.9) { setFace(jake, 'huge', 'scared'); setFace(alex, 'wide', 'o'); jake.position.x = STICK.x + 0.5; jake.position.z = STICK.z + 0.2; jake.userData.legR.rotation.x = 0; jake.userData.legL.rotation.x = -0.5; }
  }
  if (t < 31.6) { Wd.stick.position.set(STICK.x, 0.42, STICK.z); Wd.stick.visible = true; Wd.stickHalves.forEach(h => h.position.y = HIDE); }
  else { Wd.stick.visible = false; const k = clamp((t - 31.6) / 0.3); const c = V(STICK.x, 0.42, STICK.z); Wd.stickHalves[0].position.set(c.x - 0.5 - k * 0.3, 0.42 + Math.sin(k * PI) * 0.4, c.z); Wd.stickHalves[0].rotation.z = k * 0.6; Wd.stickHalves[1].position.set(c.x + 0.5 + k * 0.3, 0.42 + Math.sin(k * PI) * 0.3, c.z + 0.1); Wd.stickHalves[1].rotation.z = -k * 0.5; burst(c, t - 31.6, 16, 5, ['#6a4422', '#8a6a3a'], { speed: 3, size: 0.12, life: 0.5 }); }
  if (t >= 32.95 && t < 33.85) { const s = Math.sin(t * 40) * 0.08 * Math.exp(-(t - 32.95) * 3); for (const b of Wd.nightBushes) b.rotation.z = s; } else for (const b of Wd.nightBushes) b.rotation.z = 0;
}
// lab
let tankSeed = 0;
function labScene(t, maxFace) {
  Wd.drawCounter('LIVES: ' + (1280 + Math.floor((t - 35) * 3)));
  for (const th of Wd.tankHearts) { const a = t * th.sp + th.ph; th.h.position.set(Math.cos(a) * th.r, th.y + Math.sin(t * 1.3 + th.ph) * 0.6, Math.sin(a) * th.r); th.h.rotation.y = a; }
  // Max in the lab
  if (t < 36.45) { const k = clamp((t - 35.0) / 1.45); put(max, LX - 18.5, 15.6 - k * 7.5, -20 + k * 7.8, 0, 'glow', 'smirk'); rest(max); walk(max, t * 9, 0.5); }
  else if (t < 49.45) { const k = clamp((t - 36.45) / 2.0); put(max, lerp(LX - 18.5, LX - 3.5, ease(k)), lerp(8.1, 0, ease(clamp(k * 1.6))), lerp(-12.2, -0.5, ease(k)), lerp(0.4, -0.4, k), 'glow', maxFace || 'smirk'); rest(max); if (k < 1) walk(max, t * 5.5); else { idle(max, t); if (t > 46.6) { max.userData.armL.rotation.x = -1.2; max.userData.armR.rotation.x = -1.2; max.userData.armL.rotation.z = 0.5 + 0.2 * Math.sin(t * 18); max.userData.armR.rotation.z = -0.5 - 0.2 * Math.sin(t * 18); } } }
  else { put(max, LX - 0.5, 0, 0.5, 0.6, 'glow', 'flat'); rest(max); idle(max, t); }
  const hp = max.userData.hg.getWorldPosition(V(0, 0, 0)); if (max.position.y > HIDE / 2) sparkle(hp.clone().add(V(0, -1.2, 0)), t, 20, 98, '#ff2a4a', 1.8, 3, 0.13);
  // ambient rising heart particles
  sparkle(V(LX, 0.5, -4), t, 60, 7, '#ff3a5a', 12, 12, 0.14);
}
function peek(t, eyes, mode, dt = 0) {
  put(alex, LX + 22.4, 0, 7.0, -PI / 2 - 0.25, eyes, eyes === 'open' ? 'smile' : eyes === 'wide' ? 'o' : 'scared'); rest(alex); idle(alex, t);
  put(jake, LX + 22.6, 0, 9.3, -PI / 2 + 0.2, eyes, eyes === 'open' ? 'o' : eyes === 'wide' ? 'big' : 'scared'); rest(jake); idle(jake, t);
  alex.rotation.z = 0.12; jake.rotation.z = 0.06; alex.userData.armL.rotation.x = -1.4;
  if (eyes === 'scared') { alex.userData.extra = ''; jake.userData.armL.rotation.x = -2.6; jake.userData.armR.rotation.x = -2.6; }
  if (mode === 'phone') { const U = alex.userData; U.armR.rotation.x = -1.7; U.armR.rotation.z = -0.25; U.head.rotation.x = 0.25; Wd.phone.position.copy(handOf(alex, 'armR')).add(V(-0.35, 0.45, 0)); Wd.phone.rotation.set(0, -PI / 2 - 0.25 + 0.5, 0); Wd.phone.scale.setScalar(1); Wd.drawPhone(dt); }
}
function tripper(t) { const p = citizens[6], U = p.userData; heartsOf(p, 3); U.heartPop = null; const k = clamp((t - 44.75) / 0.5); put(p, -8.4, SW + Math.sin(k * PI) * 0.6, 6 - k * 1.4, PI, k < 1 ? 'wide' : 'scared', 'o'); rest(p); p.rotation.x = -0.6 * k; U.armL.rotation.z = -2; U.armR.rotation.z = 2;
  if (t > 45.0) { heartsOf(p, 2); const hp = p.userData.hg.getWorldPosition(V(0, 0, 0)); burst(hp.clone().add(V(1.05, 0, 0)), t - 45.0, 50, 21, ['#ff2440', '#ff8090', '#ffffff'], { speed: 3, gravity: -4, size: 0.2, life: 0.65, up: 3 }); } }
function tubeOrb(t, k) { const a = V(LX + 14, 11, -14), m = V(LX + 7, 13.2, -9), c = V(LX, 9.5, -4); const e = ease(k * 1.2); const q = new THREE.QuadraticBezierCurve3(a, m, c).getPoint(clamp(e)); for (let i = 0; i < 18; i++) { const j = clamp(e - i * 0.012); const p = new THREE.QuadraticBezierCurve3(a, m, c).getPoint(j); particle(p.x, p.y, p.z, 0.42 - i * 0.02, i % 3 ? '#ff3a5a' : '#ffffff', t * 8 + i); } if (k > 0.85) burst(c, (k - 0.85) * 1.0, 30, 3, ['#ff3a5a', '#ffffff'], { speed: 4, size: 0.18, life: 0.5 }); }
function officerIn(t) {
  const U = officer.userData;
  if (t < 50.85) { const k = clamp((t - 49.45) / 1.4); put(officer, LX - 18.5, 15.6 - k * 13 + 0, -20 + k * 13.6, 0, 'half', 'flat'); if (officer.position.y < 0) officer.position.y = 0; rest(officer); walk(officer, t * 8, 0.6); }
  else { const k = clamp((t - 50.85) / 1.2); put(officer, lerp(LX - 6.0, LX + 2.3, ease(k)), 0, lerp(-6, 0.9, ease(k)), lerp(0.8, -1.0, ease(k)), 'half', 'flat'); rest(officer); if (k < 1) walk(officer, t * 6); else idle(officer, t);
    if (t > 52.6 && t < 55.4) { // pats Max on the head
      officer.rotation.y = -1.45; U.armR.rotation.x = -2.3 + 0.18 * Math.sin(t * 9); U.armR.rotation.z = 0.25; setFace(officer, 'happy', 'smile'); U.talk = t > 52.8 && t < 55.3; max.rotation.y = 0.15; setFace(max, 'closed', 'smirk'); max.userData.head.rotation.x = 0.08 * Math.sin(t * 9);
    }
    if (t >= 55.4 && t < 57.3) { officer.rotation.y = 2.4; point(officer, 'armR', 0.1); U.talk = t < 57.15; setFace(officer, 'open', 'smile'); }
    if (t >= 57.3) { officer.rotation.y = 2.6; setFace(officer, 'happy', 'smile'); }
  }
}
function duoLab(t, eyes, mouth, fall = 0) {
  put(alex, LX + 15.5, 0, 4.2, -2.2, eyes, mouth); put(jake, LX + 17.6, 0, 6.0, -2.4, eyes, mouth);
  for (const a of [alex, jake]) { rest(a); idle(a, t); if (fall > 0) { a.rotation.x = -fall * 1.45; a.position.y = Math.sin(fall * PI) * 0.6; a.userData.armL.rotation.z = -2.6 * fall; a.userData.armR.rotation.z = 2.6 * fall; a.userData.legL.rotation.x = -0.8 * fall; } }
  if (eyes === 'happy' && t < 52.5) { alex.userData.armL.rotation.z = -0.9; jake.userData.armR.rotation.z = 0.9; }
  if (eyes === 'huge' && fall === 0) { alex.userData.browLift = 0.06; jake.userData.armL.rotation.x = -2.0; }
}
function broIn(t, wave = false) {
  const k = clamp((t - 57.25) / 2.6); put(bro, LX + 10, 0, lerp(-23.5, -15.5, k), 0, 'happy', 'smile'); rest(bro); if (k < 1) walk(bro, t * 7, 0.6); else idle(bro, t);
  const U = bro.userData; U.armL.rotation.x = -0.6; Wd.teddy.position.copy(handOf(bro, 'armL')).add(V(0, -0.1, 0.2)); Wd.teddy.rotation.set(0, 0.3, -0.2); Wd.teddy.scale.setScalar(0.55);
  if (t > 59.3) setFace(bro, 'open', 'smile');
  if (wave) { setFace(bro, 'happy', 'grin'); U.armR.rotation.z = 2.5 + 0.4 * Math.sin(t * 14); U.armR.rotation.x = -0.2; }
  const hp = U.hg.getWorldPosition(V(0, 0, 0)); sparkle(hp.clone().add(V(0, -2.4, 0)), t, 40, 9999, '#ff2a4a', 3.2, 5, 0.18);
}

// ---------------- captions ----------------
const HLY = /three|lives|life|heart|hearts|jake|max|99|9999|secret|police|officer|son|brother|elevators|buildings|road|looking|glowing|everyone|nobody/i;
const HLR = /disappeared|afraid|mysterious|underground|terrifying|collected|strange|night|lost|secretly/i;
let chunks = [];
export function buildCaptions(words) {
  chunks = []; const ws = []; for (let i = 0; i < words.length; i++) { const w = words[i];
    if (w[0] === 'NINE' && words[i + 1] && words[i + 1][0] === 'THOUSAND') { let j = i; while (j < words.length && !/LIVES/.test(words[j][0])) j++; ws.push(['9999', w[1], words[j - 1][2], w[3], true]); i = j - 1; continue; }
    ws.push([w[0].replace(/NINETY-NINE/i, '99'), w[1], w[2], w[3]]); }
  let cur = []; const flush = (next) => { if (!cur.length) return; const a = cur[0][1], b = cur[cur.length - 1][2]; chunks.push([a - 0.06, next ? Math.min(next, b + 0.5) : b + 0.8, cur.map(w => w[0]), cur[0][3]]); cur = []; };
  ws.forEach((w, i) => { if (cur.length && (cur[0][3] !== w[3] || w[1] - cur[cur.length - 1][2] > 0.4 || w[4] || (cur.map(x => x[0]).join(' ') + ' ' + w[0]).length > 14)) flush(w[1] - 0.06); cur.push(w); const len = cur.map(x => x[0]).join(' ').length;
    if (w[4] || cur.length >= 3 || len > 11 || /[,.!?]$/.test(w[0])) { const nx = ws[i + 1]; flush(nx ? nx[1] - 0.06 : null); } }); flush(null);
}
export let showCaps = true; export function setCaps(v) { showCaps = v; }
function stroked(text, x, y, size, col, rot = 0, sc = 1, lw = 0.24) { octx.save(); octx.translate(x, y); octx.rotate(rot); octx.scale(sc, sc); octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = size * lw; octx.strokeStyle = '#000'; octx.strokeText(text, 0, 0); octx.fillStyle = col; octx.fillText(text, 0, 0); octx.restore(); }
function wordCol(w, spk) { const c = w.replace(/[^A-Za-z0-9-]/g, ''); if (HLR.test(c)) return '#ff3b4a'; if (HLY.test(c)) return '#ffd400'; return spk === 'o' ? '#bfe3ff' : '#ffffff'; }
function drawCaption(t) {
  if (!showCaps) return; let c = null; for (const k of chunks) if (t >= k[0] && t < k[1]) { c = k; break; } if (!c) return;
  const words = c[2].map(w => w.toUpperCase()); const dt = t - c[0]; const sc = 1 + 0.28 * Math.exp(-dt * 14) * Math.cos(dt * 24);
  let size = words.join(' ') === '9999' ? 150 : 74; octx.font = `900 ${size}px MB`; const sp = size * 0.28; let tw = words.reduce((s, w) => s + octx.measureText(w).width, 0) + sp * (words.length - 1);
  if (tw > 640) { size *= 640 / tw; octx.font = `900 ${size}px MB`; tw = 640; }
  octx.save(); octx.translate(W / 2, 318); octx.scale(sc, sc); let x = -tw / 2;
  for (const w of words) { const ww = octx.measureText(w).width; octx.save(); octx.translate(x + ww / 2, 0); octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = size * 0.26; octx.strokeStyle = '#000'; octx.strokeText(w, 0, 0); octx.fillStyle = wordCol(w, c[3]); octx.fillText(w, 0, 0); octx.restore(); x += ww + sp; }
  octx.restore();
}
// comic sound words
const FX = [[6.45, 0.7, 'SLIP!', '#ffd400', 520, 760, -0.15], [7.3, 0.7, 'POOF!', '#ffffff', 470, 620, 0.1], [8.2, 0.8, 'RESPAWN!', '#7dff8a', 360, 860, -0.06], [13.3, 0.6, 'BOING!', '#5ec8ff', 250, 980, -0.12], [14.9 - 0.02, 0.6, 'BOING!', '#5ec8ff', 470, 900, 0.1], [16.3, 0.8, 'HONK!', '#ff9a3c', 420, 760, 0.1], [31.6, 0.6, 'SNAP!', '#ffd400', 360, 860, -0.12], [52.8, 0.7, 'SCRATCH!', '#ff6aa0', 360, 980, -0.08], [63.0, 0.5, 'THUD!', '#ffd400', 360, 980, 0.08]];
function drawFX(t) { for (const [a, d, s, c, x, y, r] of FX) if (t >= a && t < a + d) stroked(s, x, y, 92, c, r, popK(t, a)); }
function heartIcon(x, y, s, col) { const P = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...']; octx.fillStyle = '#000'; P.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'X') octx.fillRect(x + (i - 3.5) * s - 3, y + (j - 3) * s - 3, s + 6, s + 6); })); octx.fillStyle = col; P.forEach((r, j) => [...r].forEach((c, i) => { if (c === 'X') octx.fillRect(x + (i - 3.5) * s, y + (j - 3) * s, s, s); })); }
function drawHUD(t) { // "-1 LIFE" stamp when the heart pops
  if (t > 7.3 && t < 8.6) { const k = popK(t, 7.3); octx.save(); octx.translate(W / 2, 470); octx.scale(k, k); heartIcon(-120, 0, 16, '#ff2440'); stroked('-1 LIFE', 60, 4, 76, '#ff3b4a'); octx.restore(); }
  if (t > 45.0 && t < 45.65) { const k = popK(t, 45.0); octx.save(); octx.translate(W / 2, 470); octx.scale(k, k); heartIcon(-120, 0, 16, '#ff2440'); stroked('-1 LIFE', 60, 4, 76, '#ff3b4a'); octx.restore(); }
}

// crowd members never block the camera: hide any that stand between camera and subject or too close to the lens
const crowd = [...citizens, ...students]; const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
function hideOccluders() {
  const c = camera.position, f = E.camTarget; _b.subVectors(f, c); const L = _b.length(); _b.normalize();
  for (const p of crowd) { if (p.position.y < HIDE / 2) continue; const s = p.userData.baseScale;
    let subj = false; for (const hy of [1.2, 3.0, 4.8]) { _a.copy(p.position); _a.y += hy * s; if (_a.distanceTo(f) < 2.2) subj = true; } if (subj) continue;
    for (const hy of [1.2, 3.0, 4.8]) { _a.copy(p.position); _a.y += hy * s; _c.subVectors(_a, c); const along = _c.dot(_b); const perp = Math.sqrt(Math.max(0, _c.lengthSq() - along * along));
      if (_c.length() < 3.5 || (along > 0 && along < L + 0.5 && perp < 3.0 * s && _a.distanceTo(f) > 2.0)) { p.position.y = HIDE; break; } } }
}
// ---------------- frame ----------------
const frozenT = 64.05;
export function renderFrame(t, frame = Math.round(t * 30)) {
  const tt = Math.min(t, frozenT); const rnd = mulberry32(frame * 131 + 7);
  SHAKE = 0; FLASH = 0; DIM = 0; ZOOM = 1; FILL = 0;
  for (const a of E.actors) { a.position.y = HIDE; rest(a); a.rotation.set(0, 0, 0); a.scale.setScalar(a.userData.baseScale); a.userData.heartPop = null; a.userData.heartsOff = false; if (a.userData.hearts && !a.userData.counter) a.userData.nHearts = 3; }
  Wd.phone.position.y = HIDE; Wd.teddy.position.y = HIDE; Wd.hcar.position.y = HIDE; Wd.trapLid.rotation.x = 0; Wd.trapGlow.material.opacity = 0; Wd.openSchoolDoors(0); Wd.trampMat.position.y = 2.2;
  for (const c of Wd.cars) c.position.y = HIDE;
  partsBegin();
  let shot = shots[shots.length - 1]; for (const s of shots) if (tt >= s[0] && tt < s[1]) { shot = s; break; }
  shot[2](tt, clamp((tt - shot[0]) / (shot[1] - shot[0])));
  hideOccluders();
  fill.intensity = FILL ? 45 : (tt >= 35 && !(tt >= 44.75 && tt < 45.65) ? 40 : 0); fill.position.copy(camera.position).add(V(0, 1.5, 0)); fill.color.set(FILL ? 0xb8c8ff : 0xffc0c8);
  const isNight = tt >= 27.45 && tt < 35.0, isIn = (tt >= 19.1 && tt < 27.45) || (tt >= 35 && !(tt >= 44.75 && tt < 45.65));
  Wd.setSky(isNight ? 'night' : (tt >= 35 && !(tt >= 44.75 && tt < 45.65)) ? 'lab' : 'day', camera.position);
  for (const a of E.actors) applyFace(a, tt);
  if (SHAKE > 0) { camera.position.x += (rnd() - 0.5) * SHAKE; camera.position.y += (rnd() - 0.5) * SHAKE; camera.updateMatrixWorld(); }
  updateHearts(tt); partsEnd();
  renderer.render(scene, camera);
  octx.setTransform(PR, 0, 0, PR, 0, 0); octx.globalAlpha = 1;
  if (ZOOM !== 1 || t > frozenT) { const z = ZOOM * (t > frozenT ? 1 + (t - frozenT) * 0.06 : 1); octx.drawImage(glc, (W - W * z) / 2, (H - H * z) / 2, W * z, H * z); } else octx.drawImage(glc, 0, 0, W, H);
  if (FLASH > 0) { octx.fillStyle = `rgba(${FLASHC},${clamp(FLASH)})`; octx.fillRect(0, 0, W, H); }
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, isNight ? 'rgba(0,0,20,.55)' : 'rgba(0,0,0,.32)'); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  // shot-cut whip flashes on the scene changes
  for (const c of [19.1, 27.45, 35.0, 43.25, 49.45]) if (t >= c && t < c + 0.12) { octx.fillStyle = `rgba(255,255,255,${0.5 * (1 - (t - c) / 0.12)})`; octx.fillRect(0, 0, W, H); }
  drawHUD(tt); drawFX(t); drawCaption(t);
  if (t > frozenT) { // comedic freeze frame
    const k = clamp((t - frozenT) / 0.15); octx.fillStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; octx.fillRect(0, 0, W, H);
    octx.save(); octx.globalAlpha = k; stroked('9999?!', W / 2, 1140, 110, '#ffd400', -0.06, popK(t, frozenT)); octx.restore();
  }
}
