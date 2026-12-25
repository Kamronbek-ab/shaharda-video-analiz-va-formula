// Story: cast, 9 scenes / ~55 shots on a deterministic timeline, captions and 2D overlays.
import * as E from './engine.js';
import * as Wd from './world.js';
const { THREE, scene, camera, renderer, octx, glc, W, H, PR, PI, V, lerp, clamp, ease, easeOut, easeIn, HIDE, cam, setFace, applyFace, rest, idle, walk, run, point, headOf, handOf, burst, sparkle, particle, partsBegin, partsEnd, hemi, sun, sunAt, mulberry32 } = E;
const { SCX, LRX, PX, BX, WX } = Wd;
export const T = 70.5;
const R = mulberry32(4242);

// ---------------- cast ----------------
const SK = ['#f2c79a', '#e0ac7e', '#f5d2b0', '#c98d5f', '#8d5a3a'];
const alexO = { shirt: 0x2f6fe0, torsoMap: E.hoodieTex('#2f6fe0', '#2457b8', '#ffffff'), hood: 0x2457b8, pants: 0x18181d, shoes: 0xf6f6f6, hair: 'spiky', hairColor: 0x101014, skin: '#f2c79a' };
export const alex = E.avatar({ ...alexO, scale: 0.9, ph: 1 }); alex.rotation.order = 'YXZ';
export const kid = E.avatar({ ...alexO, scale: 0.55, ph: 2, extra: 'blush' });
export const jake = E.avatar({ shirt: 0x8a4fd6, torsoMap: E.hoodieTex('#8a4fd6', '#6a35b0', '#ffffff'), hood: 0x6a35b0, pants: 0x18181d, shoes: 0xf6f6f6, hair: 'messy', hairColor: 0x6b3e1e, brow: 0x4a2a12, skin: '#f5d2b0', shades: true, chain: true, scale: 0.9, ph: 2.5 });
export const gpa = E.avatar({ shirt: 0x3e8a4a, torsoMap: E.sweaterTex('#3e8a4a', '#2f6e3a'), pants: 0x6a4a2e, shoes: 0x3a2618, sole: 0x22160c, hair: 'grandpa', hairColor: 0xeeeeee, brow: 0xdddddd, skin: '#f0c49a', extra: 'gmustache wrinkle', glasses: true, scale: 0.95, ph: 3 });
const cop1 = E.avatar({ shirt: 0x1f2f5e, torsoMap: E.uniformTex(), pants: 0x1a2448, shoes: 0x111111, sole: 0x050505, hair: 'police', hairColor: 0x111111, skin: '#e0ac7e', extra: 'mustache', scale: 1.1, ph: 3, brow: 0x0a0a0a });
const cop2 = E.avatar({ shirt: 0x1f2f5e, torsoMap: E.uniformTex(), pants: 0x1a2448, shoes: 0x111111, sole: 0x050505, hair: 'police', hairColor: 0x111111, skin: '#c98d5f', scale: 1.05, ph: 5, brow: 0x0a0a0a });
const shirtCols = [0xd23b3b, 0x2f7de1, 0x2fb36a, 0xf2c230, 0xffffff, 0xe46fb0, 0xff7f2a, 0x3fc6d0, 0x5a5f6c, 0xb8e04a];
const pantCols = [0x2b3a67, 0x222222, 0x5a4632, 0x3b5d3b, 0x444c5a];
const styles = ['short', 'cap', 'long', 'bun', 'messy', 'short', 'small'];
const person = (scale) => E.avatar({ shirt: shirtCols[Math.floor(R() * 10)], pants: pantCols[Math.floor(R() * 5)], hair: styles[Math.floor(R() * 7)], hairColor: [0x1a1a1a, 0x3b2416, 0x6b4423, 0xd8b040, 0x2f7de1, 0xe8282b][Math.floor(R() * 6)], skin: SK[Math.floor(R() * 5)], scale });
const citizens = []; for (let i = 0; i < 26; i++) citizens.push(person(0.92 + R() * 0.14));
const students = []; for (let i = 0; i < 14; i++) students.push(person(0.82 + R() * 0.08));
const waiters = []; for (let i = 0; i < 14; i++) waiters.push(person(0.9 + R() * 0.1));
const crowd = [...citizens, ...students, ...waiters];
const slices = []; for (let i = 0; i < 6; i++) slices.push(Wd.pizzaSlice());
const pads = []; for (let i = 0; i < 6; i++) pads.push(Wd.controller());
const donut = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.15, 8, 14), E.lam(0xf26aa0)); scene.add(donut);
const stampProp = new THREE.Group(); scene.add(stampProp); E.box(0.5, 0.9, 0.5, E.lam(0x6a4426), 0, 0.45, 0, stampProp); E.box(0.9, 0.25, 0.7, E.lam(0x222222), 0, 0, 0, stampProp);

// ---------------- helpers ----------------
const SW = 0.32, PL = 0.3; // town sidewalk, school plaza
function put(a, x, y, z, ry = 0, eyes, mouth) { a.position.set(x, y, z); a.rotation.set(0, ry, 0); if (eyes || mouth) setFace(a, eyes, mouth); }
const face = (a, x, z) => Math.atan2(x - a.position.x, z - a.position.z);
function faceShot(a, d, ang = 0, fov = 40, up = 0.25, lookUp = 0) { const h = headOf(a); const f = a.rotation.y + ang; const s = a.userData.baseScale; cam(h.clone().add(V(Math.sin(f) * d * s, (up + 0.15) * s, Math.cos(f) * d * s)), h.clone().add(V(0, lookUp * s, 0)), fov); }
function rel(a, p, x, y, z) { const r = a.rotation.y, c = Math.cos(r), sn = Math.sin(r); return p.clone().add(V(x * c + z * sn, y, -x * sn + z * c)); }
function btnPos(a) { a.updateMatrixWorld(true); return a.userData.btn.getWorldPosition(V(0, 0, 0)); }
function sit(a, y) { const U = a.userData; U.legL.rotation.x = -PI / 2; U.legR.rotation.x = -PI / 2; a.position.y = y - 2 * U.baseScale + 0.05; }
function lookWrist(a) { const U = a.userData; U.armL.rotation.x = -1.45; U.armL.rotation.z = 0.55; U.head.rotation.x = 0.35; U.head.rotation.y = 0.25; }
function pressPose(a, k) { const U = a.userData; lookWrist(a); U.armR.rotation.x = -1.3 - 0.1 * k; U.armR.rotation.z = -0.55 - 0.25 * k; }
function gamePose(a, t, pad) { const U = a.userData; U.armL.rotation.x = -1.05; U.armR.rotation.x = -1.05; U.armL.rotation.z = 0.35; U.armR.rotation.z = -0.35; U.armL.rotation.x += Math.sin(t * 17 + U.ph) * 0.05; U.armR.rotation.x += Math.sin(t * 19 + U.ph) * 0.05; if (pad) { const p = handOf(a, 'armL').add(handOf(a, 'armR')).multiplyScalar(0.5); pad.position.copy(p).add(V(0, 0.1 * U.baseScale, 0)); pad.rotation.set(0, a.rotation.y, 0); pad.rotation.x = 0.4; pad.scale.setScalar(U.baseScale); } }
function holdSlice(a, sl, t) { const U = a.userData; const k = 0.5 + 0.5 * Math.sin(t * 4 + U.ph); U.armR.rotation.x = -1.8 - k * 0.9; U.armR.rotation.z = -0.25; const h = handOf(a, 'armR'); sl.position.copy(h).add(V(0, 0.2, 0)); sl.rotation.set(-0.8, a.rotation.y, 0); sl.scale.setScalar(U.baseScale * 0.9); if (k > 0.85) setFace(a, 'closed', 'big'); else setFace(a, 'happy', 'smile'); }
let TV_ON = false, SHAKE = 0, FLASH = 0, FLASHC = '255,255,255', DIM = 0, ZOOM = 1, BLACK = 0, TINT = 0, LIDS = 0, REDPULSE = 0;
const popK = (t, t0) => t < t0 ? 0 : 1 + 0.45 * Math.exp(-(t - t0) * 10) * Math.cos((t - t0) * 22);
function envOn(name) { for (const k in Wd.envLights) for (const l of Wd.envLights[k]) l.visible = k === name; }

// lighting presets -----------------------------------------------------------
function day(x = 0, z = 0, span = 34) {
  envOn('none'); scene.fog = new THREE.Fog(0xcfe6f5, 140, 560); hemi.color.set(0xd8ecff); hemi.groundColor.set(0x6a7a50); hemi.intensity = 1.35; sun.castShadow = true;
  sun.color.set(0xfff1d6); sun.intensity = 2.7; sunAt(x, 0, z, [-0.45, 1, 0.55], span); scene.environmentIntensity = 0.45; renderer.toneMappingExposure = 1.05;
}
function living() {
  envOn('living'); scene.fog = null; hemi.color.set(0xffe8cc); hemi.groundColor.set(0x8a6a4a); hemi.intensity = 1.15; sun.castShadow = false;
  sun.color.set(0xfff0d8); sun.intensity = 1.2; sunAt(LRX, 0, 0, [0.4, 1, 0.8], 18); scene.environmentIntensity = 0.35; renderer.toneMappingExposure = 1.05;
}
function police() {
  envOn('police'); scene.fog = null; hemi.color.set(0xe8f0ff); hemi.groundColor.set(0x6a7080); hemi.intensity = 1.2; sun.castShadow = false;
  sun.color.set(0xffffff); sun.intensity = 1.1; sunAt(PX, 0, 0, [0.3, 1, 0.8], 18); scene.environmentIntensity = 0.35; renderer.toneMappingExposure = 1.0;
}
function bedroom(curt = 0) {
  envOn('bedroom'); scene.fog = null; hemi.color.set(0x5a6ab8); hemi.groundColor.set(0x1a1e30); hemi.intensity = 0.75; sun.castShadow = true;
  sun.color.set(0x9ab8ff); sun.intensity = 2.6 * (1 - curt * 0.75); sunAt(BX, 0, -3, [0.15, 0.75, -1], 14); scene.environmentIntensity = 0.12; renderer.toneMappingExposure = 1.15;
}
const waitFill = new THREE.PointLight(0xff5060, 0, 30, 1.2); scene.add(waitFill);
function waitRoom(dim = 0) {
  waitFill.intensity = dim * 60; Wd.bigScreen.visible = dim > 0 || TV_ON;
  envOn('wait'); scene.fog = new THREE.Fog(new THREE.Color(0xf2f4f8).lerp(new THREE.Color(0x1a1420), dim), 70, 430); hemi.color.set(0xffffff); hemi.groundColor.set(0xdfe4ec); hemi.intensity = 1.55 * (1 - dim * 0.75); sun.castShadow = true;
  sun.color.set(0xffffff); sun.intensity = 1.5 * (1 - dim * 0.7); scene.environmentIntensity = 0.5 * (1 - dim * 0.6); renderer.toneMappingExposure = 1.0;
  Wd.ceilPanelM.color.setScalar(1 - dim * 0.82);
}

// crowd placement ---------------------------------------------------------------
function townCrowd(t) {
  citizens.forEach((p, i) => {
    const side = i % 3 === 0 ? -1 : 1, lane = side * (i % 2 ? 7.4 : 10.4), dir = i % 2 ? 1 : -1, sp = 2.3 + (i % 5) * 0.25;
    const z = ((i * 13.7 + dir * t * sp) % 90 + 90) % 90 - 50; put(p, lane, SW, z, dir > 0 ? 0 : PI, 'open', i % 3 ? 'smile' : 'flat'); walk(p, t * 6 + i, 0.6);
    if (i % 4 === 1) { p.userData.armL.rotation.x = -1.2; p.userData.head.rotation.x = 0.3; } // checking their button
  });
}
function schoolCrowd(t, gather = 0) {
  students.forEach((p, i) => {
    const a0 = (i / students.length) * PI * 2, home = V(SCX - 14 + (i % 7) * 4.6, PL, -6 - Math.floor(i / 7) * 4.2);
    const ring = V(SCX + 2 + Math.cos(i / students.length * PI * 1.6 + PI * 1.2) * 5.2, PL, -1.8 + Math.sin(i / students.length * PI * 1.6 + PI * 1.2) * 3.6);
    const k = ease(gather); const pos = home.clone().lerp(ring, k);
    put(p, pos.x, PL, pos.z, 0, gather > 0.5 ? 'huge' : 'open', gather > 0.5 ? 'big' : (i % 2 ? 'smile' : 'talk'));
    p.rotation.y = gather > 0 ? face(p, SCX + 2, -1.8) : Math.sin(i * 2.3) * 1.2; if (gather > 0 && gather < 1) walk(p, t * 8 + i, 0.7); else idle(p, t);
    if (gather >= 1 && i % 3 === 0) { p.userData.armR.rotation.x = -2.6; p.userData.armR.rotation.z = -0.2; } // pointing / phones up
  });
}

// ---------------- scene functions ----------------
// S1 town --------------------------------------------------------------------
const AZ = t => 30 - Math.min(t, 4.4) * 4.0; // Alex walking along the sidewalk until he stops at 4.4 s
function townAlex(t) {
  townCrowd(t); Wd.trafficAt(t);
  put(alex, 9, SW, AZ(t), PI, 'open', 'smile'); if (t < 4.4) walk(alex, t * 6.5, 0.7); else { idle(alex, t); }
  if (t > 4.4) { lookWrist(alex); setFace(alex, 'wide', 'o'); }
  if (t > 5.6) { setFace(alex, 'huge', 'scared'); alex.userData.browLift = 0.05; }
}
// S2 living room flashback ---------------------------------------------------------
function livingScene(t) {
  living(); TINT = 1; Wd.drawLivingTV(t);
  const k = gpaGone(t);
  if (!k.gone) { put(gpa, LRX - 3, 0, -3.3, 0, 'half', 'smile'); sit(gpa, 2.1); idle(gpa, t); }
  Wd.remote.position.set(LRX - 1.2, 2.7, -3.0); Wd.remote.rotation.set(0, 0.3, 0);
  put(kid, LRX + 3.2, 0, 1.2, face(kid, LRX - 3, -3.3), 'happy', 'smile'); sit(kid, 0.0); kid.userData.armR.rotation.x = -1.3 + Math.sin(t * 5) * 0.2; kid.userData.armL.rotation.x = -1.0;
  if (t >= 11.0 && !k.gone) { pressPose(gpa, clamp((t - 11.4) / 0.5)); gpa.userData.head.rotation.x = 0.0; setFace(gpa, 'open', 'smile'); }
  if (t >= 11.95 && !k.gone) { setFace(gpa, 'huge', 'o'); gpa.userData.btnMat.emissiveIntensity = 4; }
  if (t >= 12.3 && !k.gone) { const j = Math.sin(t * 90) * 0.06; gpa.position.x += j; gpa.scale.setScalar(gpa.userData.baseScale * (1 + (t - 12.3) * 0.15)); FLASH = Math.max(FLASH, 0.35 * Math.abs(Math.sin(t * 14))); FLASHC = '255,40,50'; }
  if (k.gone) { // vanished: particles, spinning remote, empty chair
    const c = V(LRX - 3, 3.6, -3.0); burst(c, t - 13.0, 140, 77, ['#ff2a3a', '#3e8a4a', '#ffffff', '#f0c49a', '#6a4a2e', '#ff8a8a'], { life: 1.4, speed: 7, up: 3, gravity: 3, size: 0.32 });
    sparkle(c, t, 40, 9, '#ff3a4a', 2.2, 5, 0.14);
    const rk = t - 13.05; Wd.remote.position.set(LRX - 3, 2.4 + Math.max(0, Math.sin(Math.min(rk, 1.2) * 2.6)) * 1.6, -3.1); Wd.remote.rotation.set(0.2, rk * 16, 0.4 * Math.sin(rk * 9));
  }
  if (t > 12.3) { setFace(kid, 'huge', 'scared'); kid.userData.armR.rotation.x = 0; kid.userData.armL.rotation.x = 0; kid.userData.browLift = 0.06; }
}
function gpaGone(t) { return { gone: t >= 13.05 }; }
// S3 police + school -----------------------------------------------------------
let posterStamped = null;
function policeScene(t) {
  police(); const stamp = t > 15.1; if (posterStamped !== stamp) { Wd.drawPoster(stamp); posterStamped = stamp; }
  put(cop1, PX - 1.2, 0, -3.6, 0.15, 'half', 'flat'); idle(cop1, t); cop1.userData.head.rotation.y = Math.sin(t * 9) * 0.45; cop1.userData.armL.rotation.z = -0.9; cop1.userData.armR.rotation.z = 0.9; cop1.userData.armL.rotation.x = -0.4; cop1.userData.armR.rotation.x = -0.4; // shrug + head shake
  put(cop2, PX + 3.4, 0, -3.4, -0.35, 'closed', 'big'); idle(cop2, t); cop2.userData.armR.rotation.x = -2.5; donut.position.copy(handOf(cop2, 'armR')).add(V(0, 0.3, 0.2)); donut.rotation.set(1.2, 0, 0);
  if (t > 15.1) setFace(cop2, 'happy', 'smile');
  const sk = clamp((t - 14.85) / 0.25); stampProp.position.set(PX + 6, 5.8 + (1 - sk) * 0.6, -8.0 + (1 - sk) * 0.9); stampProp.rotation.set(PI / 2, 0, 0); if (t > 15.5) stampProp.position.y = HIDE;
}
const CAR_STOP = 18.6;
function carX(t) { const k = clamp((t - 17.1) / (CAR_STOP - 17.1)); return SCX + 2 + (1 - easeOut(k)) * 70; }
function schoolScene(t) {
  day(SCX, -2, 26); const g = Wd.goldCar; const x = carX(t); g.position.set(x, 0.1, 7.6); g.rotation.y = -PI / 2; g.userData.wheels.forEach(w => w.rotation.x = -(x - SCX) * 1.5);
  g.userData.door.rotation.x = clamp((t - 18.9) / 0.7) * 1.25;
  if (t < 17.1) g.position.y = HIDE;
  schoolCrowd(t, clamp((t - 20.6) / 1.2));
  if (t >= 19.35) { // Jake steps out and walks to the plaza
    const k = clamp((t - 19.35) / 1.4); put(jake, lerp(SCX + 3.0, SCX + 2, k), PL * k, lerp(5.2, -1.8, ease(k)), PI - 0.15 * (1 - k), 'smug', 'smirk'); if (k < 1) walk(jake, t * 7, 0.55); else idle(jake, t);
    jake.rotation.y = k < 1 ? PI : 0.1; if (k >= 1 && t < 22.4) { jake.userData.armR.rotation.x = -2.9; jake.userData.armL.rotation.x = -2.9; jake.userData.armL.rotation.z = -0.3; jake.userData.armR.rotation.z = 0.3; }
  }
  if (t > 20.8 && t < 22.6) { const p = V(SCX + 2, 6, -1.8); const r = mulberry32(31); for (let i = 0; i < 70; i++) { const ph = r(), k = ((t - 20.8) * 0.8 + ph) % 1, a = r() * PI * 2, rr = 1 + r() * 6; particle(p.x + Math.cos(a) * rr * (0.3 + k), p.y + 3 - k * 7, p.z + Math.sin(a) * rr * (0.3 + k), 0.38, ['#3fbf5a', '#2fa04a', '#8ae09a'][i % 3], t * 4 + i); } }
}
// S4 whisper ----------------------------------------------------------------
function whisperScene(t) {
  day(SCX, -2, 26); const g = Wd.goldCar; g.position.set(SCX + 2, 0.1, 7.6); g.rotation.y = -PI / 2; g.userData.door.rotation.x = 1.25;
  schoolCrowd(t, 0); students.forEach((p, i) => { if (i < 7) p.position.z -= 6; });
  const k = clamp((t - 22.3) / 1.3); put(alex, lerp(SCX - 7, SCX - 0.4, ease(k)), PL, lerp(-5, -2.2, ease(k)), 0, 'open', 'talk'); alex.rotation.y = face(alex, SCX + 2, -1.8); if (k < 1) walk(alex, t * 7, 0.65); else idle(alex, t);
  alex.userData.talk = t > 22.4 && t < 23.6;
  put(jake, SCX + 2, PL, -1.8, -PI / 2 - 0.25, 'smug', 'smirk'); idle(jake, t);
  if (t > 23.6 && t < 24.9) { jake.userData.head.rotation.y = Math.sin((t - 23.6) * 7) * 0.9; setFace(jake, 'side', 'flat'); }
  if (t >= 24.9) { jake.rotation.z = 0.18; jake.rotation.y = -PI / 2 + 0.2; jake.position.x -= 0.4; jake.userData.armR.rotation.x = -2.2; jake.userData.armR.rotation.z = 0.55; setFace(jake, 'half', 'talk'); jake.userData.talk = t < 26.4; setFace(alex, 'wide', 'o'); }
}
// S5 bedroom -----------------------------------------------------------------
function curtK(t) { return ease((t - 29.0) / 0.7); }
const btnLight = new THREE.PointLight(0xff2a3a, 0, 9, 1.6); scene.add(btnLight);
function bedroomScene(t) {
  const ck = curtK(t); bedroom(ck); Wd.curtains.forEach(c => { c.position.x = BX + c.userData.s * lerp(3.6, 1.85, ck); });
  Wd.doorLock.position.z = t > 28.35 ? -3.25 : -2.9;
  if (t < 28.85) { put(alex, BX + 7.9, 0, 1.4, PI / 2, 'side', 'flat'); idle(alex, t); alex.userData.armR.rotation.x = -1.5; alex.userData.armR.rotation.z = -0.15; if (t > 28.35) setFace(alex, 'half', 'smirk'); }
  else if (t < 29.75) { const k = clamp((t - 28.85) / 0.3); put(alex, BX, 0, -6.6, PI, 'open', 'flat'); alex.userData.armL.rotation.x = -2.4; alex.userData.armR.rotation.x = -2.4; alex.userData.armL.rotation.z = -0.5 + ck * 0.5; alex.userData.armR.rotation.z = 0.5 - ck * 0.5; }
  else { put(alex, BX - 3.2, 0, -2.8, PI / 2, 'wide', 'scared'); sit(alex, 2.35); idle(alex, t); alex.userData.extraSweat = true; lookWrist(alex); alex.userData.head.rotation.x = 0.45;
    if (t > 29.9 && t < 30.55) setFace(alex, 'closed', 'scared');
    const pk = clamp((t - 30.6) / 0.75); pressPose(alex, pk); alex.userData.btnMat.emissiveIntensity = 1.4 + pk * 2;
    btnLight.intensity = 10 + pk * 14; btnLight.position.copy(btnPos(alex)).add(V(0, 0.6, 0));
    if (t > 31.4) { alex.userData.btn.position.z = 0.5; FLASH = Math.max(FLASH, clamp(1 - (t - 31.4) / 0.25)); FLASHC = '255,30,40'; } }
}
// S6 waiting room --------------------------------------------------------------
const AW = t => t < 38.6 ? -22 : lerp(-22, -42.5, ease((t - 38.6) / 2.3));
function waitCrowd(t) {
  const spots = [[-4.4, -8, 'pizza'], [4.6, -12, 'game'], [-4.6, -17, 'sleep'], [4.4, -21, 'pizza'], [-4.2, -26, 'game'], [4.5, -30, 'game'], [-4.5, -34, 'pizza'], [4.3, -37, 'sleep'], [-4.4, -40, 'game'], [-4.2, -46, 'pizza'], [-4.6, -52, 'sleep'], [-4.4, -58, 'game'], [1.0, -64, 'pizza'], [-2.5, -2, 'game']];
  let si = 0, pi = 0;
  waiters.forEach((p, i) => {
    const [x, z, act] = spots[i]; const ry = x < 0 ? PI / 2 : -PI / 2; put(p, WX + x, 0, z, ry + Math.sin(i) * 0.4);
    if (act === 'sleep') { sit(p, 0.0); p.rotation.x = -0.2; setFace(p, 'closed', 'o'); p.userData.head.rotation.z = 0.4; p.userData.noBlink = true; const h = headOf(p); for (let k = 0; k < 3; k++) { const ph = ((t * 0.6 + k / 3) % 1); particle(h.x + 0.6 + ph * 0.8, h.y + 0.8 + ph * 1.6, h.z, 0.18 * (1 - ph) + 0.05, '#7aa8ff', ph * 3); } }
    else if (act === 'game') { sit(p, 0.0); idle(p, t); gamePose(p, t, pads[pi++ % pads.length]); setFace(p, 'wide', i % 2 ? 'grin' : 'o'); }
    else { idle(p, t); holdSlice(p, slices[si++ % slices.length], t); }
  });
}
function gpaSofaSit(t, play = true) { put(gpa, WX + 9.7, 0, -53.8, -PI / 2, 'half', 'smile'); sit(gpa, 2.1); idle(gpa, t); if (play) { gamePose(gpa, t, Wd.gpaController); gpa.userData.head.rotation.y = -0.45; } }
function waitScene(t) {
  waitRoom(0); waitCrowd(t);
  put(alex, WX - 0.4, 0, AW(t), PI, 'wide', 'o'); alex.userData.head.rotation.y = Math.sin(t * 2.2) * 0.7;
  if (t >= 38.6 && t < 40.9) walk(alex, t * 6.5, 0.6); else idle(alex, t);
  if (t > 40.0) { alex.userData.head.rotation.y = 0.7; alex.rotation.y = PI - 0.4; setFace(alex, 'huge', 'big'); }
  if (t > 41.0) { alex.userData.armR.rotation.x = -1.6; alex.userData.armR.rotation.z = 0.25; }
  gpaSofaSit(t);
}
// S7 grandpa ------------------------------------------------------------------
const GPA_MEET = V(WX + 2.2, 0, -44.2);
function meetScene(t) {
  waitRoom(0); waitCrowd(t);
  put(alex, WX + 0.1, 0, -43.0, 0, 'huge', 'big'); alex.rotation.y = face(alex, GPA_MEET.x, GPA_MEET.z); idle(alex, t);
  if (t < 43.05) { gpaSofaSit(t); if (t > 42.75) { setFace(gpa, 'huge', 'big'); Wd.gpaController.position.y = lerp(Wd.gpaController.position.y, 0.2, clamp((t - 42.75) / 0.25)); } }
  else if (t < 43.75) { const k = clamp((t - 43.05) / 0.7); const p = V(WX + 9.7, 0, -53.8).lerp(GPA_MEET, ease(k)); put(gpa, p.x, 0, p.z, 0, 'huge', 'big'); gpa.rotation.y = face(gpa, alex.position.x, alex.position.z); run(gpa, t * 11); Wd.gpaController.position.set(WX + 7.8, 0.2, -53.2); }
  else { put(gpa, GPA_MEET.x, 0, GPA_MEET.z, 0); gpa.rotation.y = face(gpa, alex.position.x, alex.position.z); idle(gpa, t); Wd.gpaController.position.set(WX + 7.8, 0.2, -53.2); Wd.gpaController.rotation.set(0, 1, PI);
    if (t < 45.5) { setFace(gpa, 'huge', 'big'); gpa.userData.talk = t > 43.7 && t < 45.2; gpa.userData.armL.rotation.x = -1.45; gpa.userData.armR.rotation.x = -1.45; gpa.userData.armL.rotation.z = -0.12; gpa.userData.armR.rotation.z = 0.12; const sh = Math.sin(t * 24) * 0.12; alex.position.x += sh * 0.6; gpa.userData.armL.rotation.x += sh; gpa.userData.armR.rotation.x -= sh; setFace(alex, 'huge', 'scared'); SHAKE = 0.05; }
    else if (t < 47.8) { setFace(gpa, 'wide', 'flat'); setFace(alex, 'open', 'talk'); alex.userData.talk = t < 47.5; alex.userData.armR.rotation.x = -1.2 + Math.sin(t * 6) * 0.3; alex.userData.armL.rotation.x = -0.8 + Math.sin(t * 5 + 1) * 0.3; if (t > 46.9) { setFace(alex, 'happy', 'grin'); } }
    else { const gk = clamp((t - 47.9) / 0.8); alex.position.x -= 1.4; alex.position.z += 0.9; setFace(gpa, gk < 1 ? 'half' : 'sad', 'frown'); setFace(alex, 'open', 'flat'); gpa.userData.armR.rotation.x = -2.6 + gk * 0.9; gpa.userData.armR.rotation.z = -0.3;
      const gl = gpa.userData.glasses; gl.position.set(0, 0.12 - gk * 0.25, 0.69 + gk * 0.9); gl.rotation.x = gk * 0.6; if (t > 49.1) gpa.userData.armR.rotation.x = -0.5; gpa.userData.talk = t > 50.2 && t < 52.6; }
  }
}
// S8 the screen ------------------------------------------------------------------
function screenScene(t) {
  const dim = clamp((t - 55.7) / 0.6); waitRoom(dim); waitCrowd(t); DIM = 0;
  const bk = t < 55.95 ? 0 : (t - 55.95) / 3.6; Wd.drawBigScreen(Math.min(1.2, bk), t); Wd.bigScreen.userData.glow.material.opacity = bk > 0 ? 0.25 + 0.05 * Math.sin(t * 6) : 0;
  put(alex, WX + 0.1, 0, -43.0, 0, 'side', 'o'); alex.rotation.y = face(alex, GPA_MEET.x, GPA_MEET.z); idle(alex, t);
  put(gpa, GPA_MEET.x, 0, GPA_MEET.z, 0, 'sad', 'frown'); gpa.rotation.y = face(gpa, alex.position.x, alex.position.z); idle(gpa, t); gpa.userData.glasses.position.set(0, 0.12, 0.69); gpa.userData.glasses.rotation.x = 0;
  if (t < 55.6) { alex.userData.armL.rotation.z = -0.9; alex.userData.armR.rotation.z = 0.9; alex.userData.talk = t > 53.8 && t < 55.0; }
  if (t >= 55.6) { alex.rotation.y = PI; gpa.rotation.y = PI; alex.userData.head.rotation.x = -0.3; gpa.userData.head.rotation.x = -0.3; setFace(alex, 'wide', 'o'); setFace(gpa, 'half', 'flat'); }
  if (t >= 60.9) { setFace(alex, 'huge', 'scared'); alex.userData.browLift = 0.07; alex.userData.armL.rotation.x = -2.6; alex.userData.armR.rotation.x = -2.6; alex.userData.armL.rotation.z = 0.4; alex.userData.armR.rotation.z = -0.4; SHAKE = 0.06; }
  if (t >= 62.85) { gpaSofaSit(t); setFace(gpa, 'half', 'smile'); }
  REDPULSE = bk > 0.75 ? 0.5 : 0;
}
// S9 the text -----------------------------------------------------------------------
function phoneScene(t) {
  TV_ON = true; waitRoom(0.15); waitCrowd(t); Wd.drawBigScreen(1.2, t);
  gpaSofaSit(t, t < 67.7);
  const ax = WX + 6.2, az = -50.4; put(alex, ax, 0, az, -PI / 2, 'huge', 'scared'); idle(alex, t);
  if (t < 67.75) { // phone in hand
    const pk = clamp((t - 63.6) / 0.4); alex.userData.armR.rotation.x = -0.2 - pk * 1.5; alex.userData.armR.rotation.z = -0.25 * pk;
    const h = handOf(alex, 'armR'); Wd.phone.position.copy(h).add(V(-0.25, 0.5, 0)); Wd.phone.rotation.set(-0.2, -PI / 2, 0); Wd.phone.scale.setScalar(0.62 * pk + 0.01);
    if (t > 63.9) { setFace(alex, 'look', 'o'); alex.userData.head.rotation.x = 0.4; }
    Wd.drawPhone(clamp((t - 64.25) / 0.5), t);
  }
  if (t >= 66.6) { setFace(alex, 'dead', 'flat'); alex.userData.noBlink = true; alex.userData.head.rotation.x = 0; alex.userData.head.rotation.y = 0; }
  if (t >= 67.7 && t < 68.9) { const k = clamp((t - 67.7) / 0.5); gpa.userData.armR.rotation.x = -0.6 - k * 1.0; gpa.userData.armR.rotation.z = 0; gpa.userData.head.rotation.y = 0.5; setFace(gpa, 'happy', 'smile'); const h = handOf(gpa, 'armR'); Wd.gpaController.position.copy(h).add(V(0, 0.15, 0)); Wd.gpaController.rotation.set(0.3, -PI / 2, 0); Wd.gpaController.scale.setScalar(0.95); }
  if (t >= 68.9) { // collapse backward onto the sofa
    const k = clamp((t - 68.9) / 0.4); alex.position.x = lerp(ax, WX + 9.4, easeIn(k)); alex.position.z = az + 0.2;
    if (k < 1) { alex.rotation.x = -0.9 * easeIn(k); alex.position.y = 0; }
    else { sit(alex, 2.1); const b = clamp((t - 69.3) / 0.35); alex.position.y += Math.sin(b * PI) * 0.35; alex.rotation.x = -0.3; alex.userData.head.rotation.x = -0.25; }
    alex.userData.armL.rotation.z = -1.3; alex.userData.armR.rotation.z = 1.3; alex.userData.armR.rotation.x = -0.4; const h = handOf(alex, 'armR'); Wd.gpaController.position.copy(h); Wd.gpaController.rotation.set(0, -PI / 2, 0.6);
    gamePose(gpa, t, null); setFace(gpa, 'half', 'smile');
  }
}

// ---------------- shots (t0, t1, fn(t, k)) ----------------
const shots = [
  // S1 — the town (0 – 7.8)
  [0.0, 2.2, (t, k) => { day(9, AZ(t)); townAlex(t); const e = easeIn(k * 0.9); cam(V(lerp(80, 26, e), lerp(110, 22, e), lerp(150, AZ(t) + 46, e)), V(9, lerp(0, 3, e), AZ(t) - 4), 46); }],
  [2.2, 3.6, (t, k) => { day(9, AZ(t)); townAlex(t); const z = AZ(t); cam(V(9.6 - k, 4.8 - k * 0.6, z - 13 + k * 5.5), V(9, 3.6, z), 40); }],
  [3.6, 4.4, (t, k) => { day(9, 0); townAlex(t); const p = citizens[1]; p.userData.armL.rotation.x = -1.3; p.userData.head.rotation.x = 0.35; const b = btnPos(p); cam(b.clone().add(V(-3.2 + k * 1.2, 1.4, 1.6)), b, 34); }],
  [4.4, 5.6, (t, k) => { day(9, AZ(t)); townAlex(t); faceShot(alex, 6.2 - k * 1.2, 0.35, 38, 0.2, -0.6); }],
  [5.6, 6.55, (t, k) => { day(9, AZ(t)); townAlex(t); const b = btnPos(alex); cam(rel(alex, b, 1.4, 2.4 - k * 0.4, 3.6 - k), b, 40); SHAKE = 0.03; }],
  [6.55, 7.3, (t, k) => { day(9, AZ(t)); townAlex(t); const b = btnPos(alex); cam(rel(alex, b, 0.6, 1.5, 2.1 - k * 0.5), b, 36); SHAKE = 0.04; }],
  [7.3, 7.85, (t, k) => { day(9, AZ(t)); townAlex(t); const b = btnPos(alex); cam(rel(alex, b, 0.3, 1.2, 1.9 - k * 0.5), b, 32); SHAKE = 0.06; FLASH = 0.25 * Math.abs(Math.sin(t * 20)); FLASHC = '255,30,40'; }],
  // S2 — flashback: grandpa presses his button (7.85 – 14.1)
  [7.85, 9.75, (t, k) => { livingScene(t); cam(V(LRX + 9 - k * 1.5, 7.5 - k, 9.6), V(LRX - 1, 2.5, -2.2), 50); }],
  [9.75, 11.2, (t, k) => { livingScene(t); faceShot(gpa, 5.6 - k, -0.25, 40, 0.3, -0.5); }],
  [11.2, 12.3, (t, k) => { livingScene(t); const b = btnPos(gpa); cam(rel(gpa, b, 1.4 - k * 0.4, 1.6, 2.8 - k * 0.6), b, 38); }],
  [12.3, 13.05, (t, k) => { livingScene(t); faceShot(gpa, 5.6 - k * 1.2, -0.35, 40, 0.75, -0.05); SHAKE = 0.05; }],
  [13.05, 13.6, (t, k) => { livingScene(t); cam(V(LRX + 2.5, 5.5, 6.5), V(LRX - 3, 3.0, -3.2), 46); }],
  [13.6, 14.1, (t, k) => { livingScene(t); cam(V(LRX + 0.5, 4.6, 3.2 - k * 0.4), V(LRX - 3, 2.8, -3.2), 44); }],
  [14.1, 14.65, (t, k) => { livingScene(t); faceShot(kid, 4.2 - k * 0.6, 0.1, 40, 0.1, 0); }],
  // S3 — police, school, the gold car (14.65 – 22.3)
  [14.65, 15.85, (t, k) => { policeScene(t); cam(V(PX - 1.5 + k, 6.4, 10.5 - k * 1.2), V(PX + 2.2, 4.8, -4.5), 50); }],
  [15.85, 17.25, (t, k) => { schoolScene(t); cam(V(SCX - 14 + k * 4, 16 - k * 8, 30 - k * 6), V(SCX, 5, -8), 48); }],
  [17.25, 18.45, (t, k) => { schoolScene(t); cam(V(SCX - 9, 1.3, 1.5), V(carX(t), 1.4, 7.6), 44); }],
  [18.45, 19.4, (t, k) => { schoolScene(t); cam(V(SCX - 7.5 + k, 2.4, 0.6), V(SCX + 2, 1.6, 7.6), 42); }],
  [19.4, 20.8, (t, k) => { schoolScene(t); cam(V(SCX + 6.8, 2.6, -5.2), V(jake.position.x, 3.9, jake.position.z), 46); }],
  [20.8, 22.3, (t, k) => { schoolScene(t); const a = -0.5 + k * 0.7; cam(V(SCX + 2 + Math.sin(a) * 13, 11 - k * 2, -1.8 + Math.cos(a) * 13), V(SCX + 2, 3.2, -1.8), 46); }],
  // S4 — the whisper (22.3 – 27.3)
  [22.3, 23.7, (t, k) => { whisperScene(t); cam(V(SCX - 6.5, 4.6, 3.2), V(SCX - 1, 3.4, -3), 46); }],
  [23.7, 24.9, (t, k) => { whisperScene(t); faceShot(jake, 4.2 - k * 0.6, -1.0, 40, 0.15, 0); }],
  [24.9, 26.35, (t, k) => { whisperScene(t); const h = headOf(alex).lerp(headOf(jake), 0.5); cam(h.clone().add(V(0.3, 0.7, 6.2 - k * 0.8)), h, 40); }],
  [26.35, 27.3, (t, k) => { whisperScene(t); jake.userData.armL.rotation.x = -1.3; jake.userData.armL.rotation.z = 0.3; alex.position.y = HIDE; const b = btnPos(jake); cam(b.clone().add(V(0.3, 2.3 - k * 0.5, 2.4 - k * 0.6)), b, 36); }],
  // S5 — the bedroom (27.3 – 31.65) then black (– 34.8)
  [27.3, 28.85, (t, k) => { bedroomScene(t); cam(V(BX + 7.6, 4.8, -2.6 + k * 0.4), V(BX + 9.4, 3.6, 0.8), 50); }],
  [28.85, 29.75, (t, k) => { bedroomScene(t); cam(V(BX + 2.5, 4.6, 3.5), V(BX, 4.6, -7.5), 50); }],
  [29.75, 30.6, (t, k) => { bedroomScene(t); faceShot(alex, 4.3 - k * 0.8, 0.0, 40, 0.1, -0.2); }],
  [30.6, 31.25, (t, k) => { bedroomScene(t); const b = btnPos(alex); cam(rel(alex, b, 1.2, 1.4, 2.4 - k * 0.4), b, 38); }],
  [31.25, 31.65, (t, k) => { bedroomScene(t); const b = btnPos(alex); cam(rel(alex, b, 0.9, 1.5, 2.1 - k * 0.3), b, 36); }],
  [31.65, 34.8, (t, k) => { bedroomScene(31.6); BLACK = 1; REDPULSE = 0.18; }],
  // S6 — the waiting room (34.8 – 42.6)
  [34.8, 36.0, (t, k) => { waitScene(t); LIDS = 1 - ease((t - 34.85) / 0.9); alex.position.y = HIDE; const h = V(WX - 0.4, 4.3, -22.6); cam(h, V(WX - 0.4 + Math.sin(k * 2) * 6, 4.6 + k * 2, -60), 56); }],
  [36.0, 37.4, (t, k) => { waitScene(t); cam(V(WX - 30 + k * 12, 26 - k * 3, 6), V(WX, 2, -60), 52); }],
  [37.4, 37.95, (t, k) => { waitScene(t); const p = waiters[3]; faceShot(p, 7.5, -0.5, 40, 0.2, -1.2); }],
  [37.95, 38.6, (t, k) => { waitScene(t); const p = waiters[1]; faceShot(p, 7.5, 0.5, 40, 0.6, -1.6); }],
  [38.6, 40.0, (t, k) => { waitScene(t); const z = AW(t); cam(V(WX - 0.6, 5.0, z - 8.5), V(WX - 0.4, 3.6, z), 46); }],
  [40.0, 40.95, (t, k) => { waitScene(t); faceShot(alex, 4.2 - k * 0.6, 0.0, 40, 0.15, 0); }],
  [40.95, 42.6, (t, k) => { waitScene(t); const e = easeOut(k * 2); const g = headOf(gpa); cam(V(WX + 1.0 + e * 2.0, 5.0, -46.0 - e * 2.0), g.clone().add(V(0, -1.0, 0)), 46 - e * 6); if (t > 41.2 && t < 41.5) SHAKE = 0.08; }],
  // S7 — grandpa (42.6 – 53.6)
  [42.6, 43.7, (t, k) => { meetScene(t); cam(V(WX - 1.0, 5.0, -38.5), V(WX + 6, 3.0, -50), 50); }],
  [43.7, 45.5, (t, k) => { meetScene(t); const h = headOf(alex).lerp(headOf(gpa), 0.5); cam(h.clone().add(V(-1.5, 0.8, -6.4 + k * 0.8)), h, 42); }],
  [45.5, 47.8, (t, k) => { meetScene(t); const h = headOf(alex).lerp(headOf(gpa), 0.5); cam(h.clone().add(V(3.0 - k * 0.4, 0.6, 5.4 - k * 0.6)), h, 40); }],
  [47.8, 49.15, (t, k) => { meetScene(t); alex.position.y = HIDE; faceShot(gpa, 4.8 - k * 0.5, -0.7, 40, 0.2, 0); }],
  [49.15, 51.0, (t, k) => { meetScene(t); alex.position.y = HIDE; faceShot(gpa, 4.4 - k * 0.6, -0.3, 38, 0.15, 0); }],
  [51.0, 53.6, (t, k) => { meetScene(t); const e = ease(k); cam(V(WX - 4 - e * 6, 14 + e * 16, -34 + e * 6), V(WX + 1.5, 2, -46 - e * 8), 46 + e * 6); }],
  // S8 — the screen (53.6 – 62.85)
  [53.6, 55.6, (t, k) => { screenScene(t); faceShot(alex, 4.4 - k * 0.4, -1.0, 40, 0.1, 0); }],
  [55.6, 57.4, (t, k) => { screenScene(t); cam(V(WX + 1.6, 4.4, -35.5 + k), V(WX - 1, 14, -112), 54); }],
  [57.4, 58.5, (t, k) => { screenScene(t); cam(V(WX - 2, 19.5, -55 - k * 2), V(WX - 2, 19.5, -112), 48); }],
  [58.5, 60.75, (t, k) => { screenScene(t); cam(V(WX - 2, 18 - k, -44 - k * 5), V(WX - 2, 17.5 - k, -112), 44); }],
  [60.75, 62.85, (t, k) => { screenScene(t); const e = easeOut(k * 1.6); faceShot(alex, 7.0 - e * 3.2, 0.15, 44 - e * 4, 0.1, 0); }],
  [62.85, 63.5, (t, k) => { screenScene(t); cam(V(WX + 2.0, 5.6, -52.5), headOf(gpa).add(V(0, -1.2, 0)), 48); }],
  // S9 — "I was joking" (63.5 – 70.5)
  [63.5, 64.3, (t, k) => { phoneScene(t); const h = headOf(alex); cam(h.clone().add(V(-5.8, -0.6, 1.2)), h.clone().add(V(0, -1.4, 0)), 44); }],
  [64.3, 66.6, (t, k) => { phoneScene(t); const p = Wd.phone.position; cam(p.clone().add(V(-2.3 + k * 0.3, 0.15, 0.08)), p, 42); }],
  [66.6, 67.75, (t, k) => { phoneScene(t); faceShot(alex, 4.2 - k * 1.0, 0, 38, 0.1, 0); }],
  [67.75, 68.9, (t, k) => { phoneScene(t); cam(V(WX + 0.6, 5.0, -48.8), V(WX + 8, 3.4, -52), 44); }],
  [68.9, 70.6, (t, k) => { phoneScene(t); cam(V(WX + 5.0, 5.2, -41.5), V(WX + 8.6, 3.0, -51.5), 46); }],
];

// ---------------- captions ----------------
const HLY = /town|everyone|jake|grandfather|grandpa|six|sports|car|million|dollars|pizza|video|games|rich|screen|thousands|kid|night|bro/i;
const HLR = /^(red|button|buttons|never|press|it|disappeared|black|mine|waiting|742|years|pressed|queue)$/i;
let chunks = [];
export function buildCaptions(words) {
  chunks = []; const ws = []; for (let i = 0; i < words.length; i++) { const w = words[i];
    if (w[0] === 'SEVEN' && words[i + 1] && words[i + 1][0] === 'HUNDRED') { ws.push(['742', w[1], words[i + 3][2], w[3], true]); ws.push(['YEARS!', words[i + 4][1], words[i + 4][2], w[3], true]); i += 4; continue; }
    ws.push([w[0].replace(/\.\.\.$/, '...'), w[1], w[2], w[3]]); }
  let cur = []; const flush = (next) => { if (!cur.length) return; const a = cur[0][1], b = cur[cur.length - 1][2]; chunks.push([a - 0.06, next ? Math.min(next, b + 0.5) : b + 0.8, cur.map(w => w[0]), cur[0][3]]); cur = []; };
  ws.forEach((w, i) => { if (cur.length && (cur[0][3] !== w[3] || w[1] - cur[cur.length - 1][2] > 0.4 || (cur.map(x => x[0]).join(' ') + ' ' + w[0]).length > 15)) flush(w[1] - 0.06); cur.push(w); const len = cur.map(x => x[0]).join(' ').length;
    if (cur.length >= 3 || len > 12 || /[,.!?]$/.test(w[0])) { const nx = ws[i + 1]; flush(nx ? nx[1] - 0.06 : null); } }); flush(null);
}
export let showCaps = true; export function setCaps(v) { showCaps = v; }
function stroked(text, x, y, size, col, rot = 0, sc = 1, lw = 0.24) { octx.save(); octx.translate(x, y); octx.rotate(rot); octx.scale(sc, sc); octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = size * lw; octx.strokeStyle = '#000'; octx.strokeText(text, 0, 0); octx.fillStyle = col; octx.fillText(text, 0, 0); octx.restore(); }
function wordCol(w, spk) { const c = w.replace(/[^A-Za-z0-9-]/g, ''); if (HLR.test(c)) return '#ff3b4a'; if (HLY.test(c)) return '#ffd400'; return spk === 'j' ? '#e2ccff' : spk === 'g' ? '#c8f5c0' : '#ffffff'; }
function drawCaption(t) {
  if (!showCaps) return; let c = null; for (const k of chunks) if (t >= k[0] && t < k[1]) { c = k; break; } if (!c) return;
  const words = c[2].map(w => w.toUpperCase()); const dt = t - c[0]; const sc = 1 + 0.28 * Math.exp(-dt * 14) * Math.cos(dt * 24);
  let size = words.join(' ') === '742' ? 150 : 74; octx.font = `900 ${size}px MB`; const sp = size * 0.28; let tw = words.reduce((s, w) => s + octx.measureText(w).width, 0) + sp * (words.length - 1);
  if (tw > 640) { size *= 640 / tw; octx.font = `900 ${size}px MB`; tw = 640; }
  const y = (t > 57.4 && t < 60.75) ? 1010 : 300; // keep clear of the giant screen text
  octx.save(); octx.translate(W / 2, y); octx.scale(sc, sc); let x = -tw / 2;
  for (const w of words) { const ww = octx.measureText(w).width; octx.save(); octx.translate(x + ww / 2, 0); octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = size * 0.26; octx.strokeStyle = '#000'; octx.strokeText(w, 0, 0); octx.fillStyle = wordCol(w, c[3]); octx.fillText(w, 0, 0); octx.restore(); x += ww + sp; }
  octx.restore();
}
// comic sound words
const FX = [[11.95, 0.6, 'CLICK!', '#ff3b4a', 470, 820, -0.12], [13.05, 0.7, 'POOF!', '#ffffff', 360, 760, 0.08], [17.6, 0.8, 'SCREECH!', '#ffd400', 360, 900, -0.08], [20.0, 0.6, 'BLING!', '#ffd400', 520, 640, 0.12], [28.35, 0.5, 'CLICK', '#ffffff', 470, 860, -0.1], [31.4, 0.3, 'CLICK!', '#ff3b4a', 360, 820, 0.06], [41.25, 0.6, '!!!', '#ffd400', 360, 700, 0], [42.95, 0.5, 'CLATTER!', '#ffffff', 360, 980, -0.1], [63.6, 0.6, 'BZZT!', '#7ad8ff', 520, 760, 0.12], [69.3, 0.4, 'FLOP!', '#ffd400', 360, 1000, -0.08]];
function drawFX(t) { for (const [a, d, s, c, x, y, r] of FX) if (t >= a && t < a + d) stroked(s, x, y, 92, c, r, popK(t, a)); }

// crowd members never block the camera: hide any that stand between camera and subject or too close to the lens
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
function hideOccluders() {
  const c = camera.position, f = E.camTarget; _b.subVectors(f, c); const L = _b.length(); _b.normalize();
  for (const p of crowd) { if (p.position.y < HIDE / 2) continue; const s = p.userData.baseScale;
    let subj = false; for (const hy of [1.2, 3.0, 4.8]) { _a.copy(p.position); _a.y += hy * s; if (_a.distanceTo(f) < 2.4) subj = true; } if (subj) continue;
    for (const hy of [1.2, 3.0, 4.8]) { _a.copy(p.position); _a.y += hy * s; _c.subVectors(_a, c); const along = _c.dot(_b); const perp = Math.sqrt(Math.max(0, _c.lengthSq() - along * along));
      if (_c.length() < 3.5 || (along > 0 && along < L + 0.5 && perp < 2.6 * s && _a.distanceTo(f) > 2.0)) { p.position.y = HIDE; break; } } }
}
// ---------------- frame ----------------
const frozenT = 69.75;
const cuts = [7.85, 14.65, 22.3, 27.3, 34.8, 42.6, 53.6, 63.5];
export function renderFrame(t, frame = Math.round(t * 30)) {
  const tt = Math.min(t, frozenT); const rnd = mulberry32(frame * 131 + 7);
  btnLight.intensity = 0; waitFill.intensity = 0; TV_ON = false; SHAKE = 0; FLASH = 0; DIM = 0; ZOOM = 1; BLACK = 0; TINT = 0; LIDS = 0; REDPULSE = 0;
  for (const a of E.actors) { a.position.y = HIDE; rest(a); a.rotation.set(0, 0, 0); a.scale.setScalar(a.userData.baseScale); const U = a.userData; U.noBlink = false; if (U.btnMat) U.btnMat.emissiveIntensity = 1.4 + 0.5 * Math.sin(tt * 4 + U.ph); if (U.btn) U.btn.position.z = 0.56; if (U.glasses) { U.glasses.position.set(0, 0.12, 0.69); U.glasses.rotation.set(0, 0, 0); } }
  for (const o of [Wd.phone, Wd.remote, Wd.goldCar, Wd.gpaController, donut, stampProp, ...slices, ...pads]) { o.position.y = HIDE; o.scale.setScalar(1); }
  Wd.gpaController.position.set(WX + 7.8, HIDE, -53.2);
  for (const c of Wd.cars) c.position.y = HIDE;
  partsBegin();
  let shot = shots[shots.length - 1]; for (const s of shots) if (tt >= s[0] && tt < s[1]) { shot = s; break; }
  shot[2](tt, clamp((tt - shot[0]) / (shot[1] - shot[0])));
  hideOccluders();
  waitFill.position.copy(camera.position).add(V(0, 1, 0));
  const inWait = tt >= 34.8, inNight = tt >= 27.3 && tt < 34.8, indoor = (tt >= 7.85 && tt < 15.85) || inNight || inWait;
  Wd.setSky(inNight ? 'night' : 'day', camera.position); Wd.sky.visible = !indoor; Wd.clouds.visible = !indoor; scene.background = inWait ? new THREE.Color(0xf2f4f8) : (indoor ? new THREE.Color(0x111111) : null);
  for (const a of E.actors) applyFace(a, tt);
  if (SHAKE > 0) { camera.position.x += (rnd() - 0.5) * SHAKE; camera.position.y += (rnd() - 0.5) * SHAKE; camera.updateMatrixWorld(); }
  partsEnd();
  if (!BLACK) renderer.render(scene, camera);
  octx.setTransform(PR, 0, 0, PR, 0, 0); octx.globalAlpha = 1;
  if (BLACK) { octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H); }
  else if (t > frozenT) { const z = 1 + (t - frozenT) * 0.05; octx.drawImage(glc, (W - W * z) / 2, (H - H * z) / 2, W * z, H * z); } else octx.drawImage(glc, 0, 0, W, H);
  if (TINT) { octx.fillStyle = 'rgba(255,190,110,0.13)'; octx.fillRect(0, 0, W, H); const r = mulberry32(frame); octx.fillStyle = 'rgba(80,50,20,0.08)'; for (let i = 0; i < 3; i++) octx.fillRect(r() * W, 0, 2, H); }
  if (FLASH > 0) { octx.fillStyle = `rgba(${FLASHC},${clamp(FLASH)})`; octx.fillRect(0, 0, W, H); }
  if (REDPULSE > 0) { const p = REDPULSE * (0.5 + 0.5 * Math.pow(Math.abs(Math.sin(tt * PI * 1.3)), 6)); const g = octx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(255,0,20,0)'); g.addColorStop(1, `rgba(255,0,20,${p})`); octx.fillStyle = g; octx.fillRect(0, 0, W, H); }
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, inNight ? 'rgba(0,0,20,.55)' : inWait ? 'rgba(0,0,0,.18)' : 'rgba(0,0,0,.32)'); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  if (LIDS > 0) { const h = H / 2 * LIDS; octx.fillStyle = '#000'; octx.fillRect(0, 0, W, h); octx.fillRect(0, H - h, W, h); octx.fillStyle = `rgba(255,255,255,${0.6 * LIDS})`; octx.fillRect(0, h, W, H - 2 * h); }
  for (const c of cuts) if (t >= c && t < c + 0.12 && c !== 34.8) { octx.fillStyle = `rgba(255,255,255,${0.5 * (1 - (t - c) / 0.12)})`; octx.fillRect(0, 0, W, H); }
  if (tt >= 7.85 && tt < 14.65) { octx.save(); octx.globalAlpha = 0.85; stroked('FLASHBACK', 120, 1210, 34, '#ffe0a0', 0, 1, 0.2); octx.restore(); }
  drawFX(t); drawCaption(t);
  if (t > frozenT) { // comedic freeze frame
    const k = clamp((t - frozenT) / 0.15); octx.fillStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; octx.fillRect(0, 0, W, H);
    octx.save(); octx.globalAlpha = k; stroked('PLAYER 2', W / 2, 980, 104, '#ffd400', -0.06, popK(t, frozenT)); stroked('HAS JOINED', W / 2, 1090, 84, '#ffffff', -0.06, popK(t, frozenT + 0.08)); octx.restore();
  }
}
