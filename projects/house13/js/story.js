// HUSS HUSS — Episode 1: The House That Doesn't Exist. Cast, shots, captions and overlays on one timeline.
import * as E from './engine.js';
import * as Wd from './world.js';
import { T as TT, L } from './lines.js';
const { THREE, scene, camera, renderer, octx, glc, W, H, PR, PI, V, lerp, clamp, ease, easeOut, easeIn, HIDE, cam, setFace, applyFace, rest, idle, walk, headOf, handOf, partsBegin, partsEnd, particle, hemi, sun, sunAt, mulberry32 } = E;
export const T = TT;
const st = k => L[k][0], en = k => L[k][1];

// ---------------- cast ----------------
export const alex = E.avatar({ shirt: 0x2f6fe0, torsoMap: E.hoodieTex('#2f6fe0', '#2457b8', '#ffffff'), hood: 0x2457b8, pants: 0x18181d, shoes: 0xf6f6f6, hair: 'spiky', hairColor: 0x101014, skin: '#f2c79a', scale: 0.9, ph: 1, button: false });
{ const U = alex.userData, bp = lam => E.box; const m1 = E.lam(0x2a3a6a), m2 = E.lam(0x22305a); E.box(1.5, 1.7, 0.6, m1, 0, 0.1, -0.8, U.torso); E.box(1.1, 0.7, 0.3, m2, 0, -0.3, -1.15, U.torso); for (const s of [-1, 1]) E.box(0.22, 1.9, 0.12, E.lam(0x1a1a1a), s * 0.6, 0.1, 0.52, U.torso, false); }
export const mom = E.avatar({ shirt: 0x9a3a52, torsoMap: E.sweaterTex('#9a3a52', '#7a2a40'), pants: 0x3a2a3a, shoes: 0x2a1a1a, sole: 0x111111, hair: 'long', hairColor: 0x4a2a16, brow: 0x3a2010, skin: '#f2c8a4', scale: 0.92, ph: 2, button: false });
alex.rotation.order = 'YXZ'; mom.rotation.order = 'YXZ';
const AX = 9, SW = 0.32, PORCH = 0.6, DOORZ = 2;
const ALEX_DOOR = V(14.8, PORCH, DOORZ + 0.9), MOM_DOOR = V(18.2, PORCH, DOORZ);
// reverse shot from the doorway (her point of view); she is kept out of frame
const overMom = (fov = 46, dz = 0) => { mom.position.y = HIDE; cam(V(18.7, 5.1, 1.7 + dz), headOf(alex).add(V(0, -0.1, 0)), fov + 6); };

// ---------------- helpers ----------------
function put(a, x, y, z, ry = 0, eyes, mouth) { a.position.set(x, y, z); a.rotation.set(0, ry, 0); if (eyes || mouth) setFace(a, eyes, mouth); }
function faceShot(a, d, ang = 0, fov = 40, up = 0.25, lookUp = 0) { const h = headOf(a); const f = a.rotation.y + ang; const s = a.userData.baseScale * 1.5; cam(h.clone().add(V(Math.sin(f) * d * s, (up + 0.15) * s, Math.cos(f) * d * s)), h.clone().add(V(0, lookUp * s, 0)), fov); }
let KEEP_PHONE = false, SHAKE = 0, FLASH = 0, FLASHC = '255,255,255', BLACK = 0, VIG = 0.32, VIGC = '0,0,0', REDV = 0, GRAIN = 0, FADE = 0, TITLE = null;
const popK = (t, t0) => t < t0 ? 0 : 1 + 0.45 * Math.exp(-(t - t0) * 10) * Math.cos((t - t0) * 22);
function lights(on, inside = 0) { for (const l of Wd.lampLights) l.intensity = on ? 40 : 0; for (const h of Wd.lampHeads) { h.material.color.setHex(on ? 0xfff0c0 : 0x9a9a8a); h.userData.glow.material.opacity = on ? 0.9 : 0; } for (const l of Wd.envLights.inside) l.intensity = inside * 50; Wd.H13.userData.hallGlow.material.opacity = inside * 0.7; }

// lighting presets -------------------------------------------------------------
let SKY = 'day';
function dayLight(morning = false) {
  SKY = morning ? 'morning' : 'day'; Wd.layout(morning ? 'morning' : 'day'); lights(false); Wd.fogAt(0, 0); vis(Wd.parked, true); vis(Wd.rusty, false);
  scene.fog = new THREE.Fog(morning ? 0xfbe9d0 : 0xcfe6f5, 140, 560); hemi.color.set(morning ? 0xfff0dc : 0xd8ecff); hemi.groundColor.set(0x6a7a50); hemi.intensity = 1.35; sun.castShadow = true;
  sun.color.set(morning ? 0xffe2b0 : 0xfff1d6); sun.intensity = morning ? 2.4 : 2.7; sunAt(12, 0, 4, morning ? [-0.9, 0.6, 0.6] : [-0.45, 1, 0.55], 34); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05;
}
function duskLight(inside = 0) {
  SKY = 'dusk'; Wd.layout('evening'); lights(true, inside); vis(Wd.parked, true); vis(Wd.rusty, false);
  scene.fog = new THREE.Fog(0x8a5a7a, 60, 380); hemi.color.set(0xc8a8e8); hemi.groundColor.set(0x5a4a60); hemi.intensity = 1.5; sun.castShadow = true;
  sun.color.set(0xffa868); sun.intensity = 2.6; sunAt(14, 0, 2, [-0.9, 0.45, 0.35], 30); scene.environmentIntensity = 0.4; renderer.toneMappingExposure = 1.3;
}
function fogLight(t, inside = 1) {
  SKY = 'fog'; Wd.layout('evening'); lights(false, inside); vis(Wd.parked, false); vis(Wd.rusty, true); Wd.fogAt(t, 1, 0xb0bab4);
  scene.fog = new THREE.Fog(0x7a857c, 8, 75); hemi.color.set(0xb0c0b4); hemi.groundColor.set(0x3a423c); hemi.intensity = 1.5; sun.castShadow = false;
  sun.color.set(0xc8d8d0); sun.intensity = 1.1; sunAt(14, 0, 2, [-0.5, 1, 0.3], 30); scene.environmentIntensity = 0.2; renderer.toneMappingExposure = 1.05;
}
function vis(arr, v) { for (const o of arr) o.visible = v; }

// ---------------- scenes ----------------
const AZ = t => t < 21.4 ? 24 - (t - 16.0) * 3.2 : 24 - 5.4 * 3.2; // Alex walks south along the sidewalk, stops at z≈6.7
function walkHome(t) {
  duskLight(); Wd.fogAt(t, 0.35, 0xd8a8b8);
  const z = AZ(t); put(alex, AX, SW, z, PI, 'open', 'smile'); if (t < 21.4) walk(alex, t * 6.5, 0.65); else { idle(alex, t); alex.userData.head.rotation.y = clamp((t - 21.5) / 0.5) * -1.1; setFace(alex, 'wide', 'o'); }
  if (t > 23.3) { alex.rotation.y = PI - 1.25; alex.userData.head.rotation.y = -0.2; }
}
function laughScene(t) { duskLight(); Wd.fogAt(t, 0.35, 0xd8a8b8); put(alex, 11.2, SW, 4.0, -PI / 2 + 0.35, 'happy', 'grin'); idle(alex, t); alex.userData.talk = t > st('a01') && t < en('a01'); if (alex.userData.talk) setFace(alex, 'smug', 'smirk'); alex.userData.armR.rotation.x = -1.1 + Math.sin(t * 5) * 0.25; alex.userData.armR.rotation.z = 0.3; if (t < 31.1) { alex.userData.head.rotation.x = -0.2 + Math.abs(Math.sin(t * 12)) * 0.12; } }
function approach(t) { // walks the path, climbs the porch, knocks three times
  duskLight(); Wd.fogAt(t, 0.4, 0xd8a8b8); const k = clamp((t - 34.9) / 2.9);
  const p = V(11.2, SW, 4.0).lerp(V(15.2, PORCH, DOORZ + 0.9), ease(k)); put(alex, p.x, p.y, p.z, PI / 2 - 0.25 * (1 - k), 'half', 'smirk'); if (t < 35.4) alex.rotation.y = lerp(-PI / 2 + 0.35, PI / 2 - 0.25, ease((t - 34.9) / 0.5)); if (k < 1) walk(alex, t * 6.2, 0.55); else idle(alex, t);
  const U = alex.userData; for (const kt of KNOCKS) { const d = t - kt; if (d > -0.25 && d < 0.25) { U.armR.rotation.x = -1.65 + Math.max(0, -Math.cos((d + 0.25) / 0.5 * PI * 2)) * 0.0 - (d < 0 ? (d + 0.25) / 0.25 * 0.35 : (0.25 - d) / 0.25 * 0.35); U.armR.rotation.z = 0.25; } else if (t > KNOCKS[0] - 0.3 && t < KNOCKS[2] + 0.4) { U.armR.rotation.x = -1.3; U.armR.rotation.z = 0.25; } }
  if (t > 37.9) setFace(alex, 'open', 'flat');
}
const KNOCKS = [38.05, 38.75, 39.45];
function doorScene(t) { // the door opens on mom
  const dk = clamp((t - 40.4) / 2.0); const inside = clamp((t - 40.6) / 1.2);
  duskLight(inside); Wd.fogAt(t, 0.4, 0xd8a8b8); Wd.H13.userData.door.rotation.y = easeOut(dk) * 1.75;
  put(alex, ALEX_DOOR.x + 0.4, PORCH, ALEX_DOOR.z, PI / 2, 'wide', 'o'); idle(alex, t);
  put(mom, MOM_DOOR.x, PORCH, MOM_DOOR.z, -PI / 2, 'sweet', 'lips'); idle(mom, t);
  if (t > st('m01')) { mom.userData.talk = t < en('m01'); mom.userData.armL.rotation.x = -1.0 + Math.sin(t * 3) * 0.1; mom.userData.armR.rotation.x = -1.0 + Math.sin(t * 3 + 1) * 0.1; mom.userData.armL.rotation.z = -0.35; mom.userData.armR.rotation.z = 0.35; }
  if (t > st('n12')) { setFace(alex, 'huge', 'o'); alex.userData.browLift = 0.05; }
  if (t > st('a02')) { setFace(alex, 'huge', 'scared'); alex.userData.talk = t < en('a02'); alex.userData.armL.rotation.x = -0.8; alex.userData.armR.rotation.x = -0.8; }
}
// after he turns around, the world has changed
const TURN = 54.4;
function changedScene(t, facing = 'street') {
  fogLight(t, 1); Wd.H13.userData.door.rotation.y = 1.75;
  const fk = facing === 'turn' ? clamp((t - TURN) / 1.2) : facing === 'street' ? 1 : 0;
  put(alex, ALEX_DOOR.x + 0.4, PORCH, ALEX_DOOR.z, PI / 2 + PI * ease(fk), 'huge', 'scared'); idle(alex, t);
  put(mom, MOM_DOOR.x, PORCH, MOM_DOOR.z, -PI / 2, 'sweet', 'smile'); idle(mom, t); mom.userData.noBlink = true;
}
function phoneScene(t) { // phone rings: Alex faces the street, mom behind him
  changedScene(t, 'street'); const U = alex.userData;
  const pk = clamp((t - 62.4) / 0.6); U.armR.rotation.x = -0.2 - pk * 1.0; U.armR.rotation.z = -0.25 * pk; U.head.rotation.x = 0.45 * pk;
  const call = t > st('r01') - 0.2; const ear = call ? clamp((t - (st('r01') - 0.2)) / 0.4) : 0;
  if (ear > 0) { U.armR.rotation.x = lerp(U.armR.rotation.x, -2.55, ear); U.armR.rotation.z = lerp(U.armR.rotation.z, -0.75, ear); U.head.rotation.x = lerp(0.35, 0.1, ear); }
  const h = handOf(alex, 'armR'); const fwd = V(Math.sin(alex.rotation.y), 0, Math.cos(alex.rotation.y));
  Wd.phone.position.copy(h).addScaledVector(fwd, 0.25).add(V(0, ear > 0 ? 0.45 : 0.15, 0)); Wd.phone.rotation.set(0, alex.rotation.y + PI, 0); Wd.phone.rotateX(ear > 0 ? -0.2 : -0.9); Wd.phone.scale.setScalar(ear > 0 ? 0.42 : 0.55);
  const ring = !call; if (ring && t > 62.2) { Wd.phone.position.x += Math.sin(t * 80) * 0.03; }
  Wd.drawPhone(ring ? 'ring' : 'call', t); Wd.phoneLight.intensity = 6; Wd.phoneLight.position.copy(Wd.phone.position).addScaledVector(fwd, 0.6);
  if (t > st('n15')) { const s = 0.06 * Math.sin(t * 60); U.armR.rotation.z += s; U.armL.rotation.x = -0.9 + s; Wd.phone.position.y += s * 0.4; }
  if (t > st('a03') - 0.6) { // turns back to face the doorway, eyes on the floor
    const k = clamp((t - (st('a03') - 0.6)) / 1.0); alex.rotation.y = PI / 2 + PI * (1 - ease(k)); U.armR.rotation.x = lerp(U.armR.rotation.x, -1.1, k); U.armR.rotation.z = lerp(U.armR.rotation.z, -0.25, k); Wd.phone.position.copy(handOf(alex, 'armR')).add(V(0.15, 0.2, 0)).lerp(Wd.phone.position, 1 - k); U.head.rotation.x = lerp(0.1, 0.55, k); setFace(alex, 'scared', 'scared'); U.talk = t > st('a03') && t < en('a03');
  }
  if (t > st('a03')) { setFace(mom, 'void', 'w1'); }
}
function lookUpScene(t) { // whisper, then he looks up at the smile
  fogLight(t, 1); Wd.H13.userData.door.rotation.y = 1.75;
  put(alex, ALEX_DOOR.x + 0.4, PORCH, ALEX_DOOR.z, PI / 2, 'scared', 'scared'); idle(alex, t); alex.userData.extraSweat = true; const U = alex.userData;
  U.armR.rotation.x = -1.1; U.armR.rotation.z = -0.25; const h = handOf(alex, 'armR'); Wd.phone.position.copy(h).add(V(0.15, 0.2, 0)); Wd.phone.rotation.set(0, -PI / 2, 0); Wd.phone.scale.setScalar(0.42); Wd.drawPhone('call', t); Wd.phoneLight.intensity = 5; Wd.phoneLight.position.copy(Wd.phone.position).add(V(-0.6, 0, 0));
  const up = clamp((t - 84.2) / 1.6); U.head.rotation.x = lerp(0.55, -0.12, ease(up));
  put(mom, MOM_DOOR.x, PORCH, MOM_DOOR.z, -PI / 2); idle(mom, t); mom.userData.noBlink = true;
  const grow = t < 86.0 ? 1 : t < 87.6 ? 1 : t < 88.5 ? 2 : t < 89.4 ? 3 : 4; setFace(mom, 'void', 'w' + grow);
  if (t > st('m02') - 0.2) { setFace(mom, 'void', 'w4'); mom.userData.head.rotation.z = Math.sin(t * 2) * 0.12; mom.userData.armL.rotation.x = -1.6; mom.userData.armR.rotation.x = -1.6; mom.userData.armL.rotation.z = 0.2; mom.userData.armR.rotation.z = -0.2; }
  if (t > 84.2) setFace(alex, 'huge', 'scared');
}
function slamScene(t) {
  fogLight(t, t < 94.55 ? 1 : 0); const k = clamp((t - 94.3) / 0.25); Wd.H13.userData.door.rotation.y = 1.75 * (1 - easeIn(k));
  if (t < 94.3) { put(alex, MOM_DOOR.x - 0.6, PORCH, DOORZ, PI / 2, 'huge', 'scared'); put(mom, MOM_DOOR.x + 0.8, PORCH, DOORZ + 0.6, -PI / 2, 'void', 'w4'); } // he is pulled inside
}
function morningScene(t) { dayLight(true); Wd.lampLights.forEach(l => l.intensity = 0); }

// ---------------- shots ----------------
const shots = [
  // the town and its rule (day)
  [0.0, 3.6, (t, k) => { dayLight(); const e = ease(k); cam(V(lerp(-70, -26, e), lerp(70, 18, e), lerp(110, 46, e)), V(12, lerp(0, 4, e), lerp(10, 30, e)), 46); }],
  [3.6, 5.6, (t, k) => { dayLight(); cam(V(2.5 - k, 5.6, 54 + k * 0.5), V(11.2, 5.3, 54), 44); }],
  [5.6, 8.0, (t, k) => { dayLight(); cam(V(4.6 - k * 0.8, 5.3, 54.2), V(11.2, 5.1, 54), 42 - k * 5); if (t > 5.7 && t < 6.2) SHAKE = 0.05; }],
  [8.0, 12.2, (t, k) => { dayLight(); cam(V(-9 + k * 1.5, 6.5, 2 + k * 2), V(20, 4.0, 2), 54); }],
  [12.2, 13.4, (t, k) => { dayLight(); const p = Wd.homes[12]; cam(V(13.0, 3.6, 14.0 + k * 0.4), V(17.2, 3.4, 14.2), 30); }],
  [13.4, 14.5, (t, k) => { dayLight(); cam(V(13.0, 3.6, -3.6 - k * 0.4), V(17.2, 3.4, -3.8), 30); }],
  [14.5, 16.0, (t, k) => { dayLight(); cam(V(-7 - k * 2, 5.5, 2), V(20, 4.0, 2), 54); }],
  // evening: Alex walks home
  [16.0, 18.2, (t, k) => { walkHome(t); cam(V(-1.5, 3.5, AZ(t) - 15 + k * 2), V(AX, 3.6, AZ(t)), 44); }],
  [18.2, 20.0, (t, k) => { walkHome(t); cam(V(AX - 7.5, 4.0, AZ(t) - 4.5), V(AX, 3.6, AZ(t) - 0.5), 42); }],
  [20.0, 21.5, (t, k) => { walkHome(t); faceShot(alex, 6.0 - k * 0.6, 0.0, 40, 0.1, 0); }],
  [21.5, 23.3, (t, k) => { walkHome(t); faceShot(alex, 5.4, -0.5, 40, 0.1, 0); }],
  // reveal: the black house
  [23.3, 26.3, (t, k) => { walkHome(t); const e = ease(k); cam(V(lerp(-4, 1, e), lerp(4, 3.2, e), 2), V(20, lerp(7, 5.5, e), 2), 50); if (t > 23.4 && t < 23.9) SHAKE = 0.03; }],
  [26.3, 27.6, (t, k) => { walkHome(t); cam(V(AX + 0.8, 4.2, 9.2), V(17, 3.4, 2.2), 38); }],
  [27.6, 29.6, (t, k) => { walkHome(t); Wd.plates[13].updateMatrixWorld(); const p = Wd.plates[13].getWorldPosition(V(0, 0, 0)); cam(p.clone().add(V(-4.8 + k * 1.6, 0.2, 0.2)), p, 36); }],
  // Alex laughs it off
  [29.6, 32.4, (t, k) => { laughScene(t); faceShot(alex, 6.0 - k * 0.6, -0.15, 40, 0.15, 0); }],
  [32.4, 34.9, (t, k) => { laughScene(t); cam(V(4.0, 4.0, -2.5), V(15, 5, 3), 46); }],
  // the knocks
  [34.9, 37.9, (t, k) => { approach(t); cam(V(3.0, 5.2, 0.0), V(15.5, 4.6, 2.6), 40); }],
  [37.9, 40.3, (t, k) => { approach(t); cam(V(11.5, 4.4, -1.0), V(16.6, 3.8, 2.4), 40); }],
  // the door opens: mom
  [40.3, 42.6, (t, k) => { doorScene(t); cam(V(11.5, 5.0, -0.2), V(17.8, 3.8, 2.2), 46); }],
  [42.6, 44.2, (t, k) => { doorScene(t); alex.position.y = HIDE; faceShot(mom, 5.6 - k * 0.8, 0.12, 40, 0.1, 0); }],
  [44.2, 47.2, (t, k) => { doorScene(t); alex.position.y = HIDE; faceShot(mom, 4.6 - k * 0.4, -0.25, 40, 0.1, 0); }],
  [47.2, 49.6, (t, k) => { doorScene(t); alex.position.y = HIDE; faceShot(mom, 5.2, 0.45, 42, 0.1, 0); }],
  [49.6, 51.0, (t, k) => { doorScene(t); overMom(46 - k * 8); SHAKE = 0.02; }],
  [51.0, 54.4, (t, k) => { doorScene(t); overMom(40, 0.6); }],
  // he turns around: the street has changed
  [54.4, 55.6, (t, k) => { changedScene(t, 'turn'); cam(V(10.0, 4.8, 3.4), headOf(alex), 44); }],
  [55.6, 57.6, (t, k) => { changedScene(t); const h = headOf(alex); cam(h.clone().add(V(1.4, 0.9, 1.5)), V(-10, 3, 2 - k * 8), 54); }],
  [57.6, 59.4, (t, k) => { changedScene(t); cam(V(9.5, 3.4, 21.5 - k), V(4.3, 1.4, 30), 42); }],
  [59.4, 62.0, (t, k) => { changedScene(t); cam(V(-6 + k * 2, 6, 16), V(12, 3, 2), 50); }],
  // the phone call
  [62.0, 63.9, (t, k) => { phoneScene(t); cam(V(9.0 + k, 4.8, 1.5), V(15.2, 4.2, 2.9), 40); }],
  [63.9, 66.0, (t, k) => { phoneScene(t); alex.position.y = HIDE; KEEP_PHONE = true; const p = Wd.phone.position; cam(p.clone().add(V(1.9, 0.9, 0.15)), p, 36); }],
  [66.0, 69.1, (t, k) => { phoneScene(t); faceShot(alex, 4.0 - k * 0.5, -0.6, 40, 0.1, 0); }],
  [69.1, 70.9, (t, k) => { phoneScene(t); faceShot(alex, 3.4, -0.75, 40, 0.1, 0); SHAKE = 0.02; }],
  [70.9, 75.0, (t, k) => { phoneScene(t); if (t < 72.0) cam(V(9.5, 5.0, 4.5), headOf(alex), 40); else overMom(44); }],
  // silence, the whisper
  [75.0, 78.4, (t, k) => { lookUpScene(t); cam(V(9.5 - k, 5.0, -2.5), V(17, 4.2, 2.4), 40); }],
  [78.4, 84.1, (t, k) => { lookUpScene(t); overMom(46 - k * 10); }],
  // he looks up: the smile grows
  [84.1, 86.0, (t, k) => { lookUpScene(t); const h = headOf(mom); cam(V(14.0, 1.8 + k * 1.6, 0.8), V(h.x, lerp(1.4, h.y, ease(k)), h.z), 46); }],
  [86.0, 87.6, (t, k) => { lookUpScene(t); alex.position.y = HIDE; faceShot(mom, 4.2 - k * 0.4, 0.0, 40, 0.0, 0); }],
  [87.6, 88.5, (t, k) => { lookUpScene(t); alex.position.y = HIDE; faceShot(mom, 3.5, 0.0, 40, 0.0, 0); SHAKE = 0.02; }],
  [88.5, 89.4, (t, k) => { lookUpScene(t); alex.position.y = HIDE; faceShot(mom, 2.9, 0.0, 40, 0.0, 0); SHAKE = 0.03; }],
  [89.4, 90.6, (t, k) => { lookUpScene(t); overMom(38); }],
  [90.6, 93.9, (t, k) => { lookUpScene(t); alex.position.y = HIDE; faceShot(mom, 3.2 - k * 1.0, 0.0, 40, 0.0, 0); SHAKE = 0.015; }],
  // the door slams
  [93.9, 95.0, (t, k) => { slamScene(t); cam(V(10.5, 4.0, 6.5), V(17.2, 3.6, 2.0), 44); if (t > 94.55) SHAKE = 0.12 * Math.exp(-(t - 94.55) * 5); }],
  [95.0, 97.2, (t, k) => { slamScene(t); BLACK = 1; }],
  // next morning
  [97.2, 100.3, (t, k) => { morningScene(t); cam(V(-2 + k * 2, 6.5, 3), V(20, 3.5, 2), 48); }],
  [100.3, 104.3, (t, k) => { morningScene(t); const e = ease(k); cam(V(lerp(13, 23.6, e), lerp(3.8, 4.2, e), lerp(5, 6.6, e)), V(lerp(20, 23.6, e), lerp(2, 4.2, e), lerp(2, -1, e)), 50); }],
  [104.3, 108.3, (t, k) => { morningScene(t); cam(V(23.6, 3.9, 6.6 - k * 1.2), V(23.6, 3.6, -1), 50); }],
  // ending card
  [108.3, 120, (t, k) => { morningScene(t); BLACK = 1; }],
];

// ---------------- captions ----------------
const NUM = { thirteen: '13', twelve: '12', fourteen: '14', five: '5', three: '3', 'sixteen-year-old': '16-YEAR-OLD' };
const HLY = /^(town|rule|alex|house|houses|fog|rust|phone|morning|message|evening|school|mother|sweetheart|smiling)$/i;
const HLR = /^(never|knock|knocked|13|black|mom|face|smile|wider|slammed|family|silence|whispered|didn't|exist|shaking)$/i;
let chunks = [];
export function buildCaptions(words) {
  chunks = []; const ws = words.map(w => { const m = w[0].match(/^([^A-Za-z0-9-]*)([A-Za-z0-9'-]+)([^A-Za-z0-9]*)$/); let txt = w[0]; if (m && NUM[m[2].toLowerCase()]) txt = m[1] + NUM[m[2].toLowerCase()] + m[3]; return [txt, w[1], w[2], w[3]]; }).filter(w => !/^huss/i.test(w[0]) || w[1] < 108);
  let cur = []; const flush = (next) => { if (!cur.length) return; const a = cur[0][1], b = cur[cur.length - 1][2]; chunks.push([a - 0.06, next ? Math.min(next, b + 0.5) : b + 0.8, cur.map(w => w[0]), cur[0][3]]); cur = []; };
  ws.forEach((w, i) => { if (cur.length && (cur[0][3] !== w[3] || w[1] - cur[cur.length - 1][2] > 0.4 || (cur.map(x => x[0]).join(' ') + ' ' + w[0]).length > 15)) flush(w[1] - 0.06); cur.push(w); const len = cur.map(x => x[0]).join(' ').length;
    if (cur.length >= 3 || len > 12 || /[,.!?]$/.test(w[0])) { const nx = ws[i + 1]; flush(nx ? nx[1] - 0.06 : null); } }); flush(null);
}
export let showCaps = true; export function setCaps(v) { showCaps = v; }
function stroked(text, x, y, size, col, rot = 0, sc = 1, lw = 0.24, alpha = 1) { octx.save(); octx.globalAlpha = alpha; octx.translate(x, y); octx.rotate(rot); octx.scale(sc, sc); octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = size * lw; octx.strokeStyle = '#000'; octx.strokeText(text, 0, 0); octx.fillStyle = col; octx.fillText(text, 0, 0); octx.restore(); }
function wordCol(w, spk) { const c = w.replace(/[^A-Za-z0-9'-]/g, ''); if (HLR.test(c)) return '#ff3b4a'; if (HLY.test(c)) return '#ffd400'; return spk === 'a' ? '#cfe6ff' : spk === 'm' ? '#ffc2cf' : spk === 'r' ? '#c8f5c0' : '#ffffff'; }
function drawCaption(t) {
  if (!showCaps || t >= 108.3) return; let c = null; for (const k of chunks) if (t >= k[0] && t < k[1]) { c = k; break; } if (!c) return;
  const words = c[2].map(w => w.toUpperCase()); const dt = t - c[0]; const sc = 1 + 0.28 * Math.exp(-dt * 14) * Math.cos(dt * 24);
  let size = 72; octx.font = `900 ${size}px MB`; const sp = size * 0.28; let tw = words.reduce((s, w) => s + octx.measureText(w).width, 0) + sp * (words.length - 1);
  if (tw > 640) { size *= 640 / tw; octx.font = `900 ${size}px MB`; tw = 640; }
  const y = 960; octx.save(); octx.translate(W / 2, y); octx.scale(sc, sc); let x = -tw / 2;
  for (const w of words) { const ww = octx.measureText(w).width; octx.save(); octx.translate(x + ww / 2, 0); octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = size * 0.26; octx.strokeStyle = '#000'; octx.strokeText(w, 0, 0); octx.fillStyle = wordCol(w, c[3]); octx.fillText(w, 0, 0); octx.restore(); x += ww + sp; }
  octx.restore();
}
const FX = [[KNOCKS[0], 0.5, 'KNOCK', '#ffffff', 220, 520, -0.12], [KNOCKS[1], 0.5, 'KNOCK', '#ffffff', 500, 470, 0.1], [KNOCKS[2], 0.6, 'KNOCK!', '#ffd400', 360, 600, -0.05], [40.5, 1.2, 'CREEEAK...', '#d8c8a8', 360, 560, 0.06], [62.2, 0.9, 'BZZT! BZZT!', '#7ad8ff', 360, 420, -0.08], [94.55, 0.7, 'SLAM!', '#ff3b4a', 360, 600, 0.05]];
function drawFX(t) { for (const [a, d, s, c, x, y, r] of FX) if (t >= a && t < a + d) stroked(s, x, y, 92, c, r, popK(t, a)); }

// ---------------- frame ----------------
export function renderFrame(t, frame = Math.round(t * 30)) {
  const rnd = mulberry32(frame * 131 + 7);
  SHAKE = 0; FLASH = 0; BLACK = 0; KEEP_PHONE = false; VIG = 0.32; REDV = 0; GRAIN = 0;
  for (const a of E.actors) { a.position.y = HIDE; rest(a); a.rotation.set(0, 0, 0); a.scale.setScalar(a.userData.baseScale); a.userData.noBlink = false; }
  for (const o of [Wd.phone]) { o.position.y = HIDE; o.scale.setScalar(1); } Wd.phoneLight.intensity = 0; Wd.H13.userData.door.rotation.y = 0;
  partsBegin();
  let shot = shots[shots.length - 1]; for (const s of shots) if (t >= s[0] && t < s[1]) { shot = s; break; }
  shot[2](t, clamp((t - shot[0]) / (shot[1] - shot[0])));
  if (SKY === 'fog') { VIG = 0.5; GRAIN = 0.06; } if (SKY === 'dusk') VIG = 0.42;
  if (t > 84 && t < 94.6) REDV = 0.25 + 0.15 * Math.sin(t * 3);
  Wd.H13.userData.atticGlow.material.opacity = SKY === 'fog' ? 0.8 : 0.45 + 0.1 * Math.sin(t * 5);
  if (alex.position.y < -100 && !KEEP_PHONE) { Wd.phone.position.y = HIDE; Wd.phoneLight.intensity = 0; }
  Wd.setSky(SKY, camera.position);
  for (const a of E.actors) applyFace(a, t);
  if (SHAKE > 0) { camera.position.x += (rnd() - 0.5) * SHAKE * 2; camera.position.y += (rnd() - 0.5) * SHAKE * 2; camera.updateMatrixWorld(); }
  partsEnd();
  if (!BLACK) renderer.render(scene, camera);
  octx.setTransform(PR, 0, 0, PR, 0, 0); octx.globalAlpha = 1;
  if (BLACK) { octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); } else octx.drawImage(glc, 0, 0, W, H);
  // thunder flash when the number 13 is revealed
  if (t > 28.15 && t < 28.6) { octx.fillStyle = `rgba(230,230,255,${0.7 * (1 - (t - 28.15) / 0.45) * (Math.sin(t * 60) > -0.3 ? 1 : 0.3)})`; octx.fillRect(0, 0, W, H); }
  if (GRAIN) { const r = mulberry32(frame); octx.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 260; i++) octx.fillRect(r() * W, r() * H, 2, 2); octx.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 260; i++) octx.fillRect(r() * W, r() * H, 2, 2); }
  if (REDV > 0) { const g = octx.createRadialGradient(W / 2, H / 2, H * 0.22, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(160,0,10,0)'); g.addColorStop(1, `rgba(160,0,10,${REDV})`); octx.fillStyle = g; octx.fillRect(0, 0, W, H); }
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${VIG})`); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  // fades: into the morning, and the slam
  if (t > 94.55 && t < 94.75) { octx.fillStyle = `rgba(255,255,255,${0.8 * (1 - (t - 94.55) / 0.2)})`; octx.fillRect(0, 0, W, H); }
  if (t > 97.2 && t < 98.4) { octx.fillStyle = `rgba(0,0,0,${1 - (t - 97.2) / 1.2})`; octx.fillRect(0, 0, W, H); }
  if (t > 107.3 && t < 108.3) { octx.fillStyle = `rgba(0,0,0,${(t - 107.3)})`; octx.fillRect(0, 0, W, H); }
  // title at the start
  if (t < 3.6) { const a = clamp(t / 0.3) * clamp((3.6 - t) / 0.4); stroked('HUSS HUSS', W / 2, 150, 70, '#ffd400', -0.03, 1, 0.22, a); stroked('EPISODE 1', W / 2, 222, 38, '#ffffff', -0.03, 1, 0.24, a); stroked("THE HOUSE THAT DOESN'T EXIST", W / 2, 272, 34, '#ff3b4a', -0.03, 1, 0.24, a); }
  drawFX(t); drawCaption(t);
  // ending card
  if (t >= 108.3) {
    const a1 = clamp((t - 108.4) / 0.6), a2 = clamp((t - 110.6) / 0.6), a3 = clamp((t - 112.9) / 0.5);
    // a watching eye
    octx.save(); octx.globalAlpha = a1; octx.translate(W / 2, 470); const blink = (t % 3.1) < 0.12 ? 0.1 : 1; octx.scale(1, blink);
    octx.fillStyle = '#f2f2f2'; octx.beginPath(); octx.moveTo(-140, 0); octx.quadraticCurveTo(0, -110, 140, 0); octx.quadraticCurveTo(0, 110, -140, 0); octx.fill();
    octx.fillStyle = '#b3121f'; octx.beginPath(); octx.arc(Math.sin(t * 0.8) * 20, 0, 56, 0, PI * 2); octx.fill(); octx.fillStyle = '#000'; octx.beginPath(); octx.arc(Math.sin(t * 0.8) * 20, 0, 26, 0, PI * 2); octx.fill(); octx.restore();
    stroked('HUSS... HUSS...', W / 2, 680, 76, '#ffd400', -0.02, 1, 0.22, a1);
    stroked('SOME SECRETS ARE BETTER', W / 2, 800, 42, '#ffffff', -0.02, 1, 0.24, a2); stroked('LEFT UNKNOWN.', W / 2, 856, 42, '#ff3b4a', -0.02, 1, 0.24, a2);
    stroked('FOLLOW HUSS HUSS', W / 2, 1060, 40, '#ffffff', 0, 1, 0.24, a3 * (0.75 + 0.25 * Math.sin(t * 5)));
  }
}
