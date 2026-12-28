// HUSS HUSS Became a Doctor. Cast, shots, captions and overlays on one timeline.
import * as E from './engine.js';
import * as Wd from './world.js';
import { T as TT, L } from './lines.js';
const { THREE, scene, camera, renderer, octx, glc, W, H, PR, PI, V, lerp, clamp, ease, HIDE, cam, setFace, applyFace, rest, idle, walk, headOf, handOf, partsBegin, partsEnd, burst, hemi, sun, sunAt, mulberry32 } = E;
export const T = TT;
const st = k => L[k][0], en = k => L[k][1];
const OX = Wd.OX;

// ---------------- cast ----------------
export const doc = E.avatar({ shirt: 0xffffff, pants: 0x2a4a7a, shoes: 0x222222, hair: 'spiky', hairColor: 0x1a1208, skin: '#e8b48a', extra: 'mustache', scale: 1.0, ph: 1, button: false });
export const biz = E.avatar({ shirt: 0x2a2e3a, pants: 0x22252e, shoes: 0x5a2a12, sole: 0x111111, hair: 'short', hairColor: 0x2a1a10, skin: '#f2c8a4', chain: true, shades: true, scale: 1.0, ph: 2, button: false });
export const nurse = E.avatar({ shirt: 0xf58ab8, pants: 0xf58ab8, shoes: 0xffffff, hair: 'bun', hairColor: 0x7a4a22, skin: '#f6d2b0', extra: 'blush', scale: 0.92, ph: 3, button: false });
for (const a of E.actors) a.rotation.order = 'YXZ';
// stethoscope and coat lapels for the doctor
const steth = new THREE.Group(); scene.add(steth);
{ const m = E.std(0x2a2a30, 0.4, 0.3); const tor = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 24, PI), m); tor.rotation.z = PI; steth.add(tor); const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 16), E.std(0xd8d8e0, 0.2, 0.9)); disc.rotation.x = PI / 2; disc.position.set(0.15, -0.95, 0.05); steth.add(disc); const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6), m); tube.position.set(0.25, -0.65, 0.05); tube.rotation.z = 0.4; steth.add(tube); }
const badge = E.box(0.5, 0.5, 0.06, new THREE.MeshBasicMaterial({ color: 0xff3040 }), 0, 0, 0, scene, false);

// ---------------- helpers ----------------
function put(a, x, y, z, ry = 0, eyes, mouth) { a.position.set(x, y, z); a.rotation.set(0, ry, 0); if (eyes || mouth) setFace(a, eyes, mouth); }
function sit(a, x, z, ry = PI) { const U = a.userData; put(a, x, Wd.SEAT_Y - 2 * U.baseScale + 0.05, z + 0.2, ry); U.legL.rotation.x = -PI / 2; U.legR.rotation.x = -PI / 2; }
function faceShot(a, d, ang = 0, fov = 40, up = 0.25, lookUp = 0) { const h = headOf(a); const f = a.rotation.y + ang; const s = a.userData.baseScale * 1.5; cam(h.clone().add(V(Math.sin(f) * d * s, (up + 0.15) * s, Math.cos(f) * d * s)), h.clone().add(V(0, lookUp * s, 0)), fov); }
function talk(a, id, t) { if (t > st(id) && t < en(id)) a.userData.talk = true; }
const popK = (t, t0) => t < t0 ? 0 : 1 + 0.45 * Math.exp(-(t - t0) * 10) * Math.cos((t - t0) * 22);
const inn = (t, a, b) => t >= a && t < b;
let SHAKE = 0, VIG = 0.18, FOAM = -1, DAY = null;

// ---------------- timeline marks ----------------
const IN1 = 14.0, OUT2 = 30.3, IN2 = 32.2, OUT3 = 43.9, IN3 = 46.2;
const PAY1 = st('d02') + 2.6, PAY2 = st('d04') + 2.6, PAY3 = st('d06') + 2.8; // "that'll be fifty dollars"
const GIVE = st('d05') + 2.0; // the doctor hands over the "hundred"
const DOCP = V(0, 0, -7.0), CHAIR_Z = 0.4; const NURSE_SPOT = V(3.4, 0, -1.6);

// ---------------- outside ----------------
function outside(t) {
  nurse.position.y = HIDE; Wd.tubeHand.visible = false; Wd.nurseTray.visible = false; Wd.bill50.visible = false; Wd.bill10.visible = false;
  put(doc, OX + 4.5, 0, 1.6, -0.25, 'happy', 'grin'); idle(doc, t); doc.userData.armR.rotation.x = -2.5; doc.userData.armR.rotation.z = -0.3; // waving at the street
  doc.userData.armR.rotation.z = 0.4 + Math.sin(t * 6) * 0.25;
  const blind = t > OUT3; biz.userData.shades.visible = blind; Wd.cane.visible = blind; Wd.briefcase.visible = !blind;
  let k, x0, dur;
  if (t < OUT2) { if (t < 10.6) { biz.position.y = HIDE; return; } x0 = OX - 26; dur = 3.4; k = clamp((t - 10.6) / dur); }
  else if (t < OUT3) { x0 = OX - 22; dur = 1.9; k = clamp((t - OUT2) / dur); }
  else { x0 = OX - 18; dur = 2.3; k = clamp((t - OUT3) / dur); }
  const p = V(lerp(x0, OX - 1.5, ease(k)), 0, 4.2); put(biz, p.x, 0, p.z, PI / 2, blind ? 'open' : (t < OUT2 ? 'glow' : 'smug'), t < OUT2 ? 'grin' : 'smirk'); walk(biz, t * (blind ? 5 : 7), blind ? 0.4 : 0.6);
  const U = biz.userData;
  if (!blind) { U.armL.rotation.x = -0.15; Wd.briefcase.position.copy(handOf(biz, 'armL')).add(V(0, -0.8, 0)); Wd.briefcase.rotation.set(0, PI / 2, 0); if (t < OUT2) { U.armR.rotation.x = -1.3; U.armR.rotation.z = 0.5 + Math.sin(t * 18) * 0.15; } }
  else { U.armR.rotation.x = -0.9; const h = handOf(biz, 'armR'); const sw = Math.sin(t * 5) * 0.4; Wd.cane.position.copy(h).add(V(1.0 + sw * 0.5, -1.8, 0)); Wd.cane.rotation.set(0, 0, -0.45 + sw * 0.3); }
}

// ---------------- the office ----------------
function office(t) {
  Wd.chair.position.z = CHAIR_Z;
  const day = t < OUT2 ? 1 : t < OUT3 ? 2 : 3; const DU = doc.userData, BU = biz.userData, NU = nurse.userData;
  // register: $0 → 50 → 100 → 150
  Wd.setRegister(t > PAY3 ? 150 : t > PAY2 ? 100 : t > PAY1 ? 50 : 0);
  // doctor behind the desk
  put(doc, DOCP.x, 0, DOCP.z, 0, 'happy', 'smile'); idle(doc, t);
  // businessman in the chair
  sit(biz, 0, CHAIR_Z); idle(biz, t); BU.shades.visible = day === 3 && t < st('b06') - 0.25; Wd.cane.visible = day === 3; Wd.briefcase.visible = false;
  if (day === 3) { Wd.cane.position.copy(biz.position).add(V(1.4, 3.2, -0.6)); Wd.cane.rotation.set(0.2, 0, -0.1); }
  Wd.tubeHand.visible = false; Wd.bill50.visible = false; Wd.bill10.visible = false;
  // nurse comes in from the right door with medicine 22
  const nIn = day === 1 ? st('d01') + 0.5 : day === 2 ? st('d03') + 0.5 : 1e9, nOut = day === 1 ? 24.8 : 39.0;
  if (t > nIn && t < nOut + 2.5) {
    let p; const kin = clamp((t - nIn) / 1.4), kout = clamp((t - nOut) / 1.6);
    if (t < nOut) p = V(15.5, 0, -1.2).lerp(NURSE_SPOT, ease(kin)); else p = NURSE_SPOT.clone().lerp(V(15.5, 0, -1.2), ease(kout));
    put(nurse, p.x, 0, p.z, t < nOut ? -PI / 2 : PI / 2, 'happy', 'smile'); if ((kin > 0 && kin < 1) || (kout > 0 && kout < 1)) walk(nurse, t * 7, 0.55); else idle(nurse, t);
    if (kin >= 1 && t < nOut) nurse.rotation.y = -PI / 2 - 0.5;
    const hasTray = t < (day === 1 ? st('n05') : nOut);
    Wd.nurseTray.visible = true; NU.armL.rotation.x = -1.4; NU.armR.rotation.x = -1.4; const hl = handOf(nurse, 'armL'), hr = handOf(nurse, 'armR'); Wd.nurseTray.position.copy(hl).lerp(hr, 0.5).add(V(Math.sin(nurse.rotation.y) * 0.5, 0.15, Math.cos(nurse.rotation.y) * 0.5)); Wd.nurseTray.rotation.set(0, nurse.rotation.y, 0);
    Wd.nurseTray.userData.tube.visible = hasTray;
  } else { nurse.position.y = HIDE; Wd.nurseTray.visible = false; }
  // ---- day 1: taste ----
  if (day === 1) {
    setFace(biz, 'smug', 'smirk'); talk(biz, 'b01', t); if (inn(t, st('b01'), en('b01'))) { BU.armR.rotation.x = -1.9; BU.armR.rotation.z = 0.25; }
    talk(doc, 'd01', t); if (inn(t, st('d01'), en('d01'))) { setFace(doc, 'smug', 'grin'); DU.armR.rotation.x = -1.6; DU.armR.rotation.z = -0.6; }
    if (inn(t, st('n05'), st('b02'))) { setFace(biz, 'half', 'o'); BU.armR.rotation.x = -2.4; BU.armR.rotation.z = 0.45; Wd.tubeHand.visible = true; Wd.tubeHand.position.copy(headOf(biz)).add(V(0.35, -0.5, -0.85)); Wd.tubeHand.rotation.set(-1.1, 0, 0.2); }
    if (inn(t, st('b02'), st('d02'))) { setFace(biz, 'huge', 'big'); talk(biz, 'b02', t); BU.armL.rotation.x = -2.8; BU.armR.rotation.x = -2.8; BU.armL.rotation.z = -0.4; BU.armR.rotation.z = 0.4; FOAM = st('b02'); biz.position.y += Math.abs(Math.sin(t * 30)) * 0.08; }
    if (t > st('d02')) { setFace(doc, 'happy', 'grin'); talk(doc, 'd02', t); DU.armL.rotation.x = -2.7; DU.armR.rotation.x = -2.7; DU.armL.rotation.z = -0.4; DU.armR.rotation.z = 0.4; setFace(biz, 'wide', 'o'); BU.armR.rotation.x = 0; }
    if (t > PAY1 - 1.0) { DU.armL.rotation.x = -0.3; DU.armR.rotation.x = -1.5; DU.armR.rotation.z = 0; setFace(doc, 'smug', 'grin'); }
    if (inn(t, PAY1 - 0.6, OUT2)) { setFace(biz, 'half', 'frown'); BU.armR.rotation.x = -1.5; const h = handOf(biz, 'armR'); const k = clamp((t - PAY1 + 0.6) / 0.9); Wd.bill50.visible = k < 1; Wd.bill50.position.copy(h).add(V(0, 0.2, -0.5 - k * 2.5)); Wd.bill50.rotation.set(-PI / 2 + 0.3, 0, 0); }
  }
  // ---- day 2: memory ----
  if (day === 2) {
    setFace(biz, 'smug', 'smirk'); talk(biz, 'b03', t); if (inn(t, st('b03'), en('b03'))) { BU.armR.rotation.x = -2.9; BU.armR.rotation.z = 0.6; BU.head.rotation.z = 0.15; } // scratches his head
    talk(doc, 'd03', t); if (inn(t, st('d03'), en('d03'))) { setFace(doc, 'smug', 'grin'); DU.armR.rotation.x = -1.6; DU.armR.rotation.z = -0.6; }
    if (inn(t, st('b04'), st('d04'))) { setFace(biz, 'huge', 'big'); talk(biz, 'b04', t); BU.armL.rotation.x = -1.6; BU.armR.rotation.x = -1.6; BU.armL.rotation.z = 0.55; BU.armR.rotation.z = -0.55; biz.rotation.y = PI + 0.25; }
    if (t > st('d04')) { setFace(doc, 'happy', 'grin'); talk(doc, 'd04', t); DU.armL.rotation.x = -2.7; DU.armR.rotation.x = -2.7; DU.armL.rotation.z = -0.4; DU.armR.rotation.z = 0.4; setFace(biz, 'wide', 'o'); }
    if (t > PAY2 - 1.0) { DU.armL.rotation.x = -0.3; DU.armR.rotation.x = -1.5; DU.armR.rotation.z = 0; setFace(doc, 'smug', 'grin'); }
    if (t > en('d04') - 0.2) { setFace(biz, 'closed', 'frown'); BU.armL.rotation.x = -2.6; BU.armL.rotation.z = 0.7; } // facepalm
  }
  // ---- day 3: eyesight ----
  if (day === 3) {
    setFace(biz, 'open', 'smirk'); talk(biz, 'b05', t); BU.head.rotation.y = 0.35; // blind, looking slightly the wrong way
    if (inn(t, st('n08'), st('d05'))) { setFace(doc, 'closed', 'frown'); DU.head.rotation.x = 0.3; }
    if (inn(t, st('d05'), st('n09'))) { setFace(doc, 'sad', 'frown'); talk(doc, 'd05', t); }
    if (t > GIVE - 0.8 && t < st('b06') + 2.5) { // the bill crosses the desk into his hand
      const k = clamp((t - GIVE + 0.8) / 1.2); DU.armR.rotation.x = -1.5 * (k < 1 ? 1 : 0.2); BU.armR.rotation.x = -1.5; BU.armR.rotation.z = 0.1;
      Wd.bill10.visible = true; const a = handOf(doc, 'armR').add(V(0, 0.2, 0.6)), b = handOf(biz, 'armR').add(V(0, 0.2, -0.4)); Wd.bill10.position.copy(a.lerp(b, ease(k)));
      Wd.bill10.rotation.set(-PI / 2 + 0.3, 0, 0);
      if (t > st('n09')) { BU.armR.rotation.x = -2.0; BU.head.rotation.y = 0; BU.head.rotation.x = 0.25; Wd.bill10.position.copy(headOf(biz)).add(V(0.0, -0.7, -1.4)); Wd.bill10.rotation.set(-0.25, PI, 0); }
    }
    if (t > st('b06') - 0.25) { setFace(biz, 'huge', 'big'); talk(biz, 'b06', t); biz.position.y += 0.6; BU.legL.rotation.x = -0.4; BU.legR.rotation.x = -0.4; if (t > st('b06')) { BU.armL.rotation.x = -2.8; BU.armL.rotation.z = -0.4; } }
    if (t > st('n10')) { setFace(doc, 'smug', 'grin'); talk(doc, 'd06', t); if (inn(t, st('d06'), PAY3 - 1.0)) { DU.armL.rotation.x = -2.7; DU.armR.rotation.x = -2.7; DU.armL.rotation.z = -0.4; DU.armR.rotation.z = 0.4; setFace(doc, 'happy', 'grin'); } }
    if (t > en('b06') + 0.3) { setFace(biz, 'wide', 'o'); biz.position.y = Wd.SEAT_Y - 2 + 0.05; BU.legL.rotation.x = -PI / 2; BU.legR.rotation.x = -PI / 2; BU.armL.rotation.x = 0; }
    if (t > PAY3 - 0.4) { setFace(biz, 'dead', 'frown'); BU.head.rotation.z = 0.3; }
  }
}

// ---------------- light ----------------
function dayLight(outdoor) {
  scene.background = new THREE.Color(outdoor ? 0x9ad4ff : 0xd8f0ff); scene.fog = null;
  hemi.color.set(0xfff6e8); hemi.groundColor.set(0x8a7a5a); hemi.intensity = outdoor ? 1.4 : 1.6; sun.castShadow = true; sun.color.set(0xfff0d0); sun.intensity = outdoor ? 2.6 : 1.8;
  if (outdoor) sunAt(OX, 0, 0, [-0.6, 1, 0.8], 40); else sunAt(0, 0, 0, [-0.5, 1, 0.6], 22);
  scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.06;
}

// ---------------- shots ----------------
const bizShot = (d, ang = 0.45, fov = 42) => faceShot(biz, d, ang, fov, 0.1, 0), docShot = (d, ang = -0.4, fov = 42) => faceShot(doc, d, ang, fov, 0.1, 0);
const wide = () => cam(V(-12.8, 8.5, 0.6), V(0.8, 3.8, -3.2), 56);
const regShot = () => { const r = new THREE.Vector3(); Wd.register.getWorldPosition(r); cam(r.clone().add(V(-0.4, 1.9, 3.2)), r.clone().add(V(0, 1.2, 0)), 40); };
const shots = [
  [0.0, 4.9, (t, k) => cam(V(OX + lerp(9, 5, k), 5.5, lerp(20, 17, k)), V(OX + 3, 6.0, -1), 44)],
  [4.9, 10.6, (t, k) => cam(V(OX, 22.5, 31 - k * 3), V(OX, 22.5, -1.85), 56)],
  [10.6, 14.0, (t, k) => { const p = biz.position; cam(V(p.x + 6.5, 6.0, p.z + 11), V(p.x + 1.0, 4.0, p.z), 48); }],
  [14.0, st('n04'), (t, k) => bizShot(4.6 - k * 0.8)],
  [st('n04'), st('d01') + 1.2, (t, k) => docShot(4.8 - k * 0.8)],
  [st('d01') + 1.2, st('n05'), (t, k) => wide()],
  [st('n05'), st('b02'), (t, k) => bizShot(4.4, 0.15)],
  [st('b02'), st('d02'), (t, k) => { bizShot(3.2 - k * 0.6, 0.3, 46); SHAKE = 0.07; }],
  [st('d02'), PAY1 - 0.4, (t, k) => docShot(4.6 - k * 0.6)],
  [PAY1 - 0.4, OUT2, (t, k) => { if (t < PAY1 + 1.2) regShot(); else bizShot(4.0); }],
  [OUT2, IN2, (t, k) => { const p = biz.position; cam(V(p.x + 6.5, 6.0, p.z + 11), V(p.x + 1.0, 4.0, p.z), 48); }],
  [IN2, st('d03'), (t, k) => bizShot(4.4 - k * 0.6)],
  [st('d03'), st('b04') - 0.4, (t, k) => { if (t < st('d03') + 1.4) docShot(4.4); else wide(); }],
  [st('b04') - 0.4, st('d04'), (t, k) => { bizShot(3.4, 0.4, 46); SHAKE = 0.05; }],
  [st('d04'), PAY2 - 0.4, (t, k) => docShot(4.4 - k * 0.6)],
  [PAY2 - 0.4, OUT3, (t, k) => { if (t < PAY2 + 1.1) regShot(); else bizShot(4.2); }],
  [OUT3, IN3, (t, k) => { const p = biz.position; cam(V(p.x + 5.5, 5.0, p.z + 10), V(p.x + 1.0, 3.6, p.z), 48); }],
  [IN3, st('n08'), (t, k) => bizShot(4.4 - k * 0.6)],
  [st('n08'), GIVE - 0.8, (t, k) => docShot(4.6 - k * 1.0)],
  [GIVE - 0.8, st('n09'), (t, k) => wide()],
  [st('n09'), st('b06') - 0.25, (t, k) => { const p = Wd.bill10.position; cam(p.clone().add(V(0.5, 0.6, -3.2)), p.clone().add(V(0, 0.9, 0)), 46); }],
  [st('b06') - 0.25, st('n10'), (t, k) => { bizShot(3.4, 0.35, 46); SHAKE = 0.06; }],
  [st('n10'), PAY3 - 0.4, (t, k) => docShot(4.6 - k * 0.8)],
  [PAY3 - 0.4, PAY3 + 1.2, (t, k) => regShot()],
  [PAY3 + 1.2, 90, (t, k) => wide()],
];

// ---------------- captions ----------------
const HLY = /^(doctor|clinic|fifty|hundred|congratulations|money|twenty-two|medicine|ten|nurse)$/i;
const HLR = /^(toothpaste|what|no|hey|lost|memory|eyesight|taste|only|unfortunately)$/i;
let chunks = [];
export function buildCaptions(words) {
  chunks = []; const ws = words.filter(w => !/^huss/i.test(w[0]) || w[1] < 60);
  let cur = []; const flush = (next) => { if (!cur.length) return; const a = cur[0][1], b = cur[cur.length - 1][2]; chunks.push([a - 0.06, next ? Math.min(next, b + 0.5) : b + 0.8, cur.map(w => w[0]), cur[0][3]]); cur = []; };
  ws.forEach((w, i) => { if (cur.length && (cur[0][3] !== w[3] || w[1] - cur[cur.length - 1][2] > 0.4 || (cur.map(x => x[0]).join(' ') + ' ' + w[0]).length > 15)) flush(w[1] - 0.06); cur.push(w); const len = cur.map(x => x[0]).join(' ').length;
    if (cur.length >= 3 || len > 12 || /[,.!?:]$/.test(w[0])) { const nx = ws[i + 1]; flush(nx ? nx[1] - 0.06 : null); } }); flush(null);
}
export let showCaps = true; export function setCaps(v) { showCaps = v; }
function stroked(text, x, y, size, col, rot = 0, sc = 1, lw = 0.24, alpha = 1) { octx.save(); octx.globalAlpha = alpha; octx.translate(x, y); octx.rotate(rot); octx.scale(sc, sc); octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = size * lw; octx.strokeStyle = '#000'; octx.strokeText(text, 0, 0); octx.fillStyle = col; octx.fillText(text, 0, 0); octx.restore(); }
function wordCol(w, spk) { const c = w.replace(/[^A-Za-z0-9'-]/g, ''); if (HLR.test(c)) return '#ff3b4a'; if (HLY.test(c)) return '#ffd400'; return { d: '#a8e8ff', b: '#ffc27a' }[spk] || '#ffffff'; }
const END = 67.2;
function drawCaption(t) {
  if (!showCaps || t >= END) return; let c = null; for (const k of chunks) if (t >= k[0] && t < k[1]) { c = k; break; } if (!c) return;
  const words = c[2].map(w => w.toUpperCase()); const dt = t - c[0]; const sc = 1 + 0.28 * Math.exp(-dt * 14) * Math.cos(dt * 24);
  let size = 72; octx.font = `900 ${size}px MB`; const sp = size * 0.28; let tw = words.reduce((s, w) => s + octx.measureText(w).width, 0) + sp * (words.length - 1);
  if (tw > 640) { size *= 640 / tw; octx.font = `900 ${size}px MB`; tw = 640; }
  octx.save(); octx.translate(W / 2, 960); octx.scale(sc, sc); let x = -tw / 2;
  for (const w of words) { const ww = octx.measureText(w).width; octx.save(); octx.translate(x + ww / 2, 0); octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = size * 0.26; octx.strokeStyle = '#000'; octx.strokeText(w, 0, 0); octx.fillStyle = wordCol(w, c[3]); octx.fillText(w, 0, 0); octx.restore(); x += ww + sp; }
  octx.restore();
}
const FX = [[11.2, 1.6, '💰 EASY MONEY 💰', '#7aff9a', 360, 300, -0.06], [st('b02'), 1.4, 'TOOTHPASTE?!', '#ff3b4a', 360, 300, 0.06], [PAY1, 1.2, '+$50 💵', '#7aff9a', 360, 300, -0.05],
  [st('b04'), 1.3, 'NOPE!', '#ff3b4a', 360, 300, 0.06], [PAY2, 1.1, '+$50 💵', '#7aff9a', 360, 300, -0.05], [st('b06'), 1.6, '$10?!', '#ff3b4a', 360, 300, 0.05], [PAY3, 1.2, '+$50 💵', '#7aff9a', 360, 300, -0.05]];
function drawFX(t) { for (const [a, d, s, c, x, y, r] of FX) if (t >= a && t < a + d) stroked(s, x, y, 92, c, r, popK(t, a)); }
const CARDS = [[OUT2, 'THE NEXT DAY...'], [OUT3, 'THE DAY AFTER...']];

// ---------------- frame ----------------
export function renderFrame(t, frame = Math.round(t * 30)) {
  const rnd = mulberry32(frame * 131 + 7);
  SHAKE = 0; FOAM = -1;
  for (const a of E.actors) { rest(a); a.rotation.set(0, 0, 0); a.scale.setScalar(a.userData.baseScale); a.userData.talk = false; a.userData.extraSweat = false; }
  partsBegin();
  const out = t < IN1 || inn(t, OUT2, IN2) || inn(t, OUT3, IN3);
  dayLight(out);
  if (out) outside(t); else office(t);
  // stethoscope and badge ride on the doctor's chest
  { const h = headOf(doc), f = doc.rotation.y, fw = V(Math.sin(f), 0, Math.cos(f)); steth.position.copy(h).add(V(0, -1.05, 0)).add(fw.clone().multiplyScalar(0.62)); steth.rotation.set(0, f, 0); badge.position.copy(h).add(V(0, -2.0, 0)).add(fw.clone().multiplyScalar(0.62)).add(V(Math.cos(f) * -0.5, 0, -Math.sin(f) * -0.5)); badge.rotation.set(0, f, 0); }
  let shot = shots[shots.length - 1]; for (const s of shots) if (t >= s[0] && t < s[1]) { shot = s; break; }
  shot[2](t, clamp((t - shot[0]) / (shot[1] - shot[0])));
  if (FOAM > 0) { const m = headOf(biz).add(V(0, -0.35, -0.75)); burst(m, (t - FOAM) % 1.2, 26, 31, [0xffffff, 0xe8f6ff, 0x9ad8ff], { life: 1.2, speed: 2.6, gravity: 4, up: 0.6, size: 0.2 }); }
  if (t > PAY1 && t < PAY1 + 1.2 || t > PAY2 && t < PAY2 + 1.1 || t > PAY3 && t < PAY3 + 1.2) { const r = new THREE.Vector3(); Wd.register.getWorldPosition(r); const t0 = t > PAY3 ? PAY3 : t > PAY2 ? PAY2 : PAY1; burst(r.add(V(0, 1.8, 0)), t - t0, 22, 41, [0x7aff9a, 0xffd400, 0x2a9a3a], { life: 1.2, speed: 2.4, gravity: 2.5, up: 1.4, size: 0.16 }); }
  for (const a of E.actors) applyFace(a, t);
  if (SHAKE > 0) { camera.position.x += (rnd() - 0.5) * SHAKE * 2; camera.position.y += (rnd() - 0.5) * SHAKE * 2; camera.updateMatrixWorld(); }
  partsEnd();
  renderer.render(scene, camera);
  octx.setTransform(PR, 0, 0, PR, 0, 0); octx.globalAlpha = 1; octx.drawImage(glc, 0, 0, W, H);
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${VIG})`); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  if (t < 4.6) { const a = clamp(t / 0.3) * clamp((4.6 - t) / 0.4); stroked('HUSS HUSS 😂', W / 2, 150, 70, '#ffd400', -0.03, 1, 0.22, a); stroked('BECAME A DOCTOR 🩺', W / 2, 232, 48, '#ffffff', -0.03, 1, 0.24, a); }
  for (const [c0, s] of CARDS) if (inn(t, c0, c0 + 1.6)) { const a = clamp((t - c0) / 0.2) * clamp((c0 + 1.6 - t) / 0.3); octx.fillStyle = `rgba(0,0,0,${0.35 * a})`; octx.fillRect(0, 230, W, 140); stroked(s, W / 2, 300, 64, '#ffffff', 0, 1, 0.22, a); }
  drawFX(t);
  if (t >= PAY3 + 1.2 && t < END) { octx.fillStyle = 'rgba(0,0,0,.25)'; octx.fillRect(0, 0, W, H); const s = popK(t, PAY3 + 1.4);
    octx.save(); octx.translate(W / 2, 380); octx.rotate(-0.12); octx.scale(s, s); octx.strokeStyle = '#2fd36a'; octx.lineWidth = 10; octx.beginPath(); octx.roundRect(-250, -80, 500, 160, 24); octx.stroke(); octx.restore();
    stroked('100% CURED ✅', W / 2, 350, 56, '#2fd36a', -0.12, s); stroked('$150 PROFIT 💀', W / 2, 418, 48, '#ffd400', -0.12, s); }
  drawCaption(t);
  if (t >= END) { const a = clamp((t - END) / 0.5); octx.fillStyle = `rgba(0,0,0,${0.85 * a})`; octx.fillRect(0, 0, W, H);
    stroked('😂', W / 2, 460, 160, '#ffd400', 0, popK(t, END + 0.1), 0.05, a); stroked('HUSS... HUSS...', W / 2, 640, 80, '#ffd400', -0.03, 1, 0.22, a);
    stroked('FOLLOW FOR MORE', W / 2, 760, 44, '#ffffff', 0, 1, 0.24, clamp((t - END - 1.0) / 0.5) * (0.8 + 0.2 * Math.sin(t * 5))); }
}
