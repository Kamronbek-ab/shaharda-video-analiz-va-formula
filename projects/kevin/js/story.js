// HUSS HUSS — The Smartest Kid in School. Cast, shots, captions and overlays on one timeline.
import * as E from './engine.js';
import * as Wd from './world.js';
import { T as TT, L } from './lines.js';
const { THREE, scene, camera, renderer, octx, glc, W, H, PR, PI, V, lerp, clamp, ease, easeOut, HIDE, cam, setFace, applyFace, rest, idle, walk, headOf, handOf, partsBegin, partsEnd, burst, hemi, sun, sunAt, mulberry32 } = E;
export const T = TT;
const st = k => L[k][0], en = k => L[k][1];

// ---------------- cast ----------------
const KS = 0.85;
export const kevin = E.avatar({ shirt: 0xff8a1f, torsoMap: E.hoodieTex('#ff8a1f', '#e06a00', '#ffffff'), hood: 0xe06a00, pants: 0x1f2a4a, shoes: 0xffffff, hair: 'messy', hairColor: 0x3a2412, skin: '#f2c79a', scale: KS, ph: 1, button: false });
export const friend = E.avatar({ shirt: 0x2fb36a, pants: 0x3a3a46, shoes: 0x222222, hair: 'short', hairColor: 0x121212, skin: '#c98a5a', glasses: true, scale: KS, ph: 2, button: false });
export const teacher = E.avatar({ shirt: 0x4a6fb0, torsoMap: E.sweaterTex('#4a6fb0', '#3a5a90'), pants: 0x2a2a3a, shoes: 0x5a2a1a, hair: 'bun', hairColor: 0x5a3a1e, brow: 0x3a2010, skin: '#f2c8a4', glasses: true, scale: 1.0, ph: 3, button: false });
export const principal = E.avatar({ shirt: 0x3a3f4a, pants: 0x2a2e36, shoes: 0x111111, sole: 0x111111, hair: 'grandpa', hairColor: 0xb8b8b8, brow: 0x9a9a9a, skin: '#e8b890', extra: 'gmustache wrinkle', scale: 1.05, ph: 4, button: false });
const kids = []; { const r = mulberry32(11); const cols = [0xe8402a, 0x8a4ad8, 0xffc61a, 0x2ab0c8, 0xf26aa0, 0x5a8a3a, 0xffffff, 0x3a5ad8, 0xd85a2a, 0x2a2a2a];
  const hairs = ['long', 'short', 'bun', 'small', 'messy', 'cap', 'long', 'short', 'layered', 'spiky'], skins = ['#f2c79a', '#c98a5a', '#8a5a3a', '#f6d2b0', '#e0a878'];
  for (let i = 0; i < 10; i++) kids.push(E.avatar({ shirt: cols[i], pants: [0x2a2a3a, 0x3a4a6a, 0x5a4a3a][i % 3], shoes: 0xf4f4f4, hair: hairs[i], hairColor: [0x1a1208, 0x5a3a1e, 0xc89a4a, 0x2a1a10][i % 4], skin: skins[Math.floor(r() * 5)], scale: KS, ph: 5 + i, button: false })); }
for (const a of E.actors) a.rotation.order = 'YXZ';
// seats: kevin front row col 3, friend front row col 4; the rest fill the room
const KSEAT = [Wd.COLS[2], Wd.ROWS[0]], FSEAT = [Wd.COLS[3], Wd.ROWS[0]];
const OTHER = []; for (const z of Wd.ROWS) for (const x of Wd.COLS) { if ((x === KSEAT[0] || x === FSEAT[0]) && z === Wd.ROWS[0]) continue; OTHER.push([x, z]); }
OTHER.splice(4, 0); // 10 seats for 10 kids
const TEACH = V(0, 0, -10.5), FRONT = V(4.0, 0, -9.6), KRY = -PI / 2 + 0.4, TRY = PI / 2 - 0.4; // teacher's spot, the spot Kevin walks to

// ---------------- helpers ----------------
function put(a, x, y, z, ry = 0, eyes, mouth) { a.position.set(x, y, z); a.rotation.set(0, ry, 0); if (eyes || mouth) setFace(a, eyes, mouth); }
function sit(a, x, z, ry = PI) { const U = a.userData; put(a, x, Wd.SEAT_Y - 2 * U.baseScale + 0.05, z + 0.2, ry); U.legL.rotation.x = -PI / 2; U.legR.rotation.x = -PI / 2; }
function faceShot(a, d, ang = 0, fov = 40, up = 0.25, lookUp = 0) { const h = headOf(a); const f = a.rotation.y + ang; const s = a.userData.baseScale * 1.5; cam(h.clone().add(V(Math.sin(f) * d * s, (up + 0.15) * s, Math.cos(f) * d * s)), h.clone().add(V(0, lookUp * s, 0)), fov); }
function talk(a, id, t) { a.userData.talk = t > st(id) && t < en(id); }
let SHAKE = 0, FLASH = 0, VIG = 0.18, CONF = -1, STAMP = -1;
const popK = (t, t0) => t < t0 ? 0 : 1 + 0.45 * Math.exp(-(t - t0) * 10) * Math.cos((t - t0) * 22);
function holdPaper(a, mesh, arm = 'armR', up = 0.3, fwd = 0.5) { const h = handOf(a, arm); const f = a.rotation.y; mesh.position.copy(h).add(V(Math.sin(f) * fwd, up, Math.cos(f) * fwd)); mesh.rotation.set(0, f, 0); }

// ---------------- the room each frame ----------------
const KOUT = 23.0;   // Kevin stands up
const KHAND = 25.0;  // hands the test in
function classroom(t) {
  Wd.setBoard(t > st('t01') ? 'test' : 'hello');
  // the class
  kids.forEach((a, i) => { const [x, z] = OTHER[i]; sit(a, x, z); idle(a, t + i); const U = a.userData;
    if (t > 6.2 && t < 21.4) { // panic
      setFace(a, i % 3 ? 'scared' : 'huge', i % 2 ? 'scared' : 'o'); U.extraSweat = true;
      if (t < 13) { U.armL.rotation.x = -2.7 + Math.sin(t * 14 + i) * 0.15; U.armR.rotation.x = -2.7 + Math.cos(t * 13 + i) * 0.15; U.armL.rotation.z = -0.45; U.armR.rotation.z = 0.45; a.position.x += Math.sin(t * 40 + i) * 0.04; }
      else { U.armL.rotation.x = -1.2; U.armR.rotation.x = -1.2; U.head.rotation.x = 0.4; }
    } else if (t > KOUT && t < 49.7) { setFace(a, 'wide', 'o'); U.head.rotation.y = clamp(Math.atan2(-(a.position.x - kevin.position.x), 6) * 0.6, -0.9, 0.9); }
    else if (t >= 49.7) { setFace(a, i % 2 ? 'wide' : 'half', i % 3 ? 'o' : 'flat'); U.head.rotation.y = clamp(Math.atan2(-(a.position.x - kevin.position.x), 6) * 0.6, -0.9, 0.9); }
    else setFace(a, 'open', 'smile');
  });
  // papers on the desks after they are handed out
  Wd.deskPapers.forEach((p, i) => { const d = Wd.desks[i]; const isK = d.position.x === KSEAT[0] && d.position.z === KSEAT[1]; const handed = t > 19.6 + (d.position.x + 12) / 24 * 1.6; p.visible = handed && !isK; });
  // friend
  sit(friend, FSEAT[0], FSEAT[1]); idle(friend, t); setFace(friend, 'open', 'smile'); const FU = friend.userData;
  if (t > 6.2 && t < 13.4) setFace(friend, 'scared', 'scared');
  if (t > 11.8 && t < 19.4) { friend.rotation.y = PI + 0.7; setFace(friend, t > 15.9 ? 'wide' : 'scared', 'o'); talk(friend, 'f01', t); if (t > st('f02')) talk(friend, 'f02', t); }
  if (t > KOUT && t < 54.3) { FU.head.rotation.y = 0.6; setFace(friend, 'wide', 'o'); }
  if (t > 54.3 && t < 58.6) { friend.rotation.y = PI + 1.0; setFace(friend, 'half', 'flat'); talk(friend, 'f03', t); FU.armR.rotation.x = -1.9; FU.armR.rotation.z = 0.6; }
  if (t > 58.6) { setFace(friend, 'half', 'flat'); FU.head.rotation.y = 0.7; }
  // teacher
  teacherAt(t);
  kevinAt(t);
  principalAt(t);
  if (t > 63.4) { const k = clamp((t - 63.4) / 1.2); Wd.door.rotation.y = -1.4 * Math.sin(k * PI * 0.5) * (t < 70.5 ? 1 : 1); } else Wd.door.rotation.y = 0;
}
function teacherAt(t) {
  const U = teacher.userData; let p, ry = 0;
  if (t < 3.4) { const k = clamp((t - 0.2) / 3.0); p = V(18, 0, -11.3).lerp(TEACH, ease(k)); ry = -PI / 2 * (1 - clamp((k - 0.8) / 0.2)); put(teacher, p.x, 0, p.z, ry, 'open', 'smile'); if (k < 1) walk(teacher, t * 6.5, 0.6); else idle(teacher, t); }
  else if (t > 19.3 && t < 21.7) { // hands out papers along the front row and back
    const k = clamp((t - 19.3) / 2.2); p = V(-12, 0, -5.2).lerp(V(12, 0, -5.2), k); put(teacher, p.x, 0, p.z, PI / 2, 'open', 'smile'); walk(teacher, t * 7, 0.5);
  } else { put(teacher, TEACH.x, 0, TEACH.z, 0, 'open', 'smile'); idle(teacher, t); }
  if (t > KHAND - 0.6) { teacher.rotation.y = TRY; }
  // expressions
  if (t > st('t01') - 0.2 && t < 6.4) { setFace(teacher, 'happy', 'grin'); U.armR.rotation.x = -2.6; U.armR.rotation.z = -0.15; }
  talk(teacher, 't01', t);
  if (t > 3.4 && t < 21.7) { Wd.stack.visible = true; holdPaper(teacher, Wd.stack, 'armL', 0.15, 0.4); U.armL.rotation.x = Math.min(U.armL.rotation.x, -1.0); Wd.stack.position.copy(handOf(teacher, 'armL')).add(V(Math.sin(teacher.rotation.y) * 0.5, 0.2, Math.cos(teacher.rotation.y) * 0.5)); Wd.stack.rotation.set(0, teacher.rotation.y, 0); } else Wd.stack.visible = false;
  if (t > st('n07') && t < st('n08')) { setFace(teacher, 'wide', 'flat'); U.head.rotation.z = 0.2; talk(teacher, 't02', t); U.armR.rotation.x = -1.5; }
  if (t > st('n08') && t < st('n09')) setFace(teacher, 'half', 'flat');
  if (t > st('n09') && t < st('t03')) { setFace(teacher, 'half', 'flat'); }
  if (t > st('t03') && t < st('n11')) { setFace(teacher, 'half', 'smirk'); talk(teacher, 't03', t); }
  if (t > st('n11') && t < 49.7) { setFace(teacher, 'closed', 'frown'); talk(teacher, 't04', t); if (t > st('t04')) setFace(teacher, 'half', 'flat'); U.head.rotation.x = 0.15; }
  if (t > 49.7) { setFace(teacher, 'half', 'flat'); U.armL.rotation.x = -0.4; }
  if (t > 63.3) { setFace(teacher, 'wide', 'o'); teacher.rotation.y = -0.8; }
  // teacher holds Kevin's test from the hand-in until she gives it back
  if (t > KHAND && t < 49.7) { holdPaper(teacher, Wd.kPaper, 'armR', 0.35, 0.45); U.armR.rotation.x = -1.35; holdPaper(teacher, Wd.kPaper, 'armR', 0.35, 0.45); }
  // red pen marks the zero and the one point
  const mark = (t > 40.6 && t < 41.6) || (t > 48.4 && t < 49.3); Wd.redPen.visible = mark;
  if (mark) { U.armL.rotation.x = -1.4; U.armL.rotation.z = -0.35; const h = handOf(teacher, 'armL'); Wd.redPen.position.copy(h).add(V(0, 0.4, 0.3)); Wd.redPen.rotation.set(0.5 + Math.sin(t * 30) * 0.2, 0, 0.4); }
}
function kevinAt(t) {
  const U = kevin.userData; Wd.kPaper.visible = true; Wd.pencil.visible = false; Wd.trophy.visible = false;
  // paper state
  if (t < 21.8) Wd.kevinPaper('blank'); else if (t < 23.0) Wd.kevinPaper('name', (t - 21.8) / 1.0); else if (t < 41.0) Wd.kevinPaper('name'); else if (t < 48.8) Wd.kevinPaper('zero'); else Wd.kevinPaper('one');
  if (t < KOUT) {
    sit(kevin, KSEAT[0], KSEAT[1]); idle(kevin, t); setFace(kevin, 'happy', 'smile');
    if (t > 11.8 && t < 19.4) { kevin.rotation.y = PI - 0.45; setFace(kevin, 'smug', 'smirk'); talk(kevin, 'k01', t); if (t > st('k02')) { talk(kevin, 'k02', t); U.armR.rotation.x = -2.2; U.armR.rotation.z = 0.1; } }
    if (t > 17.5 && t < 19.4) setFace(kevin, 'smug', 'grin');
    // the paper on his desk, then writing his name
    const dk = Wd.desks.find(d => d.position.x === KSEAT[0] && d.position.z === KSEAT[1]);
    Wd.kPaper.position.set(dk.position.x - 0.3, 3.23, dk.position.z - 1.5); Wd.kPaper.rotation.set(-PI / 2, 0, 0.1); Wd.kPaper.visible = t > 20.6;
    if (t > 21.7) { U.armR.rotation.x = -1.2 + Math.sin(t * 25) * 0.08; U.armR.rotation.z = 0.25; U.head.rotation.x = 0.45; setFace(kevin, 'smug', 'grin'); Wd.pencil.visible = true; const h = handOf(kevin, 'armR'); Wd.pencil.position.copy(h).add(V(0, 0.3, -0.25)); Wd.pencil.rotation.set(0.6, 0, 0.3); }
    return;
  }
  // stands up and walks to the teacher, hands the test in
  if (t < KHAND) { const k = clamp((t - KOUT) / 2.0); const P = [V(KSEAT[0], 0, KSEAT[1] + 0.4), V(0, 0, KSEAT[1] + 0.4), V(0, 0, -7.4), FRONT]; const u = ease(k) * 3, j = Math.min(2, Math.floor(u)); const p = P[j].clone().lerp(P[j + 1], u - j); const dir = P[j + 1].clone().sub(P[j]); put(kevin, p.x, 0, p.z, k >= 1 ? KRY : Math.atan2(dir.x, dir.z), 'smug', 'grin'); if (k > 0.05 && k < 1) walk(kevin, t * 7, 0.6); holdPaper(kevin, Wd.kPaper, 'armR', 0.2, 0.5); U.armR.rotation.x = -1.3; holdPaper(kevin, Wd.kPaper, 'armR', 0.2, 0.5); return; }
  put(kevin, FRONT.x, 0, FRONT.z, KRY, 'happy', 'smile'); idle(kevin, t);
  if (t < 25.6) { U.armR.rotation.x = -1.3; }
  if (t > st('n08') && t < 38) { setFace(kevin, 'smug', 'grin'); talk(kevin, 'k03', t); if (t > st('k03')) { U.armL.rotation.x = -1.5 + Math.sin(t * 4) * 0.25; U.armL.rotation.z = -0.2; U.armR.rotation.x = -0.4; } }
  if (t > 38 && t < st('n10')) setFace(kevin, 'smug', 'smile');
  if (t > st('n10') && t < 46.3) { setFace(kevin, 'huge', 'o'); if (t > st('k04')) { setFace(kevin, 'huge', 'big'); talk(kevin, 'k04', t); U.armL.rotation.x = -2.9; U.armR.rotation.x = -2.9; U.armL.rotation.z = -0.3; U.armR.rotation.z = 0.3; } }
  if (t > 46.3 && t < 49.7) { setFace(kevin, 'wide', 'flat'); U.armL.rotation.x = -0.5; U.armR.rotation.x = -0.5; }
  // the celebration
  if (t >= 49.7 && t < 63.3) {
    const c = t - 49.7; setFace(kevin, 'happy', 'big'); const jump = Math.abs(Math.sin(c * 6.0)) * 1.4 * (c < 4.5 ? 1 : 0.4);
    kevin.position.x = FRONT.x + Math.sin(c * 1.3) * 3.0; kevin.position.y = jump; kevin.rotation.y = 0.4 + Math.sin(c * 1.3 + 0.5) * 0.8;
    U.armL.rotation.x = -2.9 + Math.sin(c * 12) * 0.25; U.armR.rotation.x = -2.9 + Math.cos(c * 12) * 0.25; U.armL.rotation.z = -0.45; U.armR.rotation.z = 0.45; U.legL.rotation.x = Math.sin(c * 12) * 0.5; U.legR.rotation.x = -Math.sin(c * 12) * 0.5;
    if (c > 0.3 && c < 4.6) { Wd.trophy.visible = true; Wd.trophy.position.copy(headOf(kevin)).add(V(0, 1.5 * KS + 0.3, 0)); Wd.trophy.scale.setScalar(1.1); Wd.trophy.rotation.y = c * 2; }
    if (t > st('n14') - 0.2) { kevin.position.x = FRONT.x + 1.2; kevin.position.y = 0; kevin.rotation.y = KRY + 0.3; U.legL.rotation.x = 0; U.legR.rotation.x = 0; setFace(kevin, 'smug', 'grin'); talk(kevin, 'k05', t); U.armL.rotation.x = -0.4; U.armR.rotation.x = t < 60.0 ? -2.0 : -0.9; U.armR.rotation.z = 0.15; holdPaper(kevin, Wd.kPaper, 'armR', t < 60.0 ? 0.45 : 0.1, 0.35); }
    else { Wd.kPaper.position.set(TEACH.x + 1.0, 4.0, TEACH.z + 0.6); Wd.kPaper.rotation.set(-0.3, 0, 0); }
    CONF = 49.75;
    return;
  }
  if (t >= 63.3) { // the principal walks in; Kevin jumps on the chair-free front and shouts
    const up = t > st('k06') - 0.3; put(kevin, FRONT.x + 1.2, up ? 0.6 + Math.abs(Math.sin((t - 68) * 7)) * 0.6 : 0, FRONT.z, up ? 0.9 : KRY + 0.8, up ? 'happy' : 'wide', up ? 'big' : 'o');
    if (up) { talk(kevin, 'k06', t); U.armR.rotation.x = -3.0; U.armL.rotation.x = -2.8; U.armL.rotation.z = -0.4; holdPaper(kevin, Wd.kPaper, 'armR', 0.4, 0.1); CONF = st('k06'); }
    else { U.armR.rotation.x = -1.6; holdPaper(kevin, Wd.kPaper, 'armR', 0.35, 0.35); }
    if (t > 70.5) { kevin.position.y = 1.0; U.armR.rotation.x = -3.0; }
  }
}
function principalAt(t) {
  const U = principal.userData; if (t < 63.4) { principal.position.y = HIDE; return; }
  const k = clamp((t - 64.0) / 1.6); const p = V(21.5, 0, -11.3).lerp(V(12.5, 0, -9.0), ease(k)); put(principal, p.x, 0, p.z, -PI / 2 + 0.3 * k, 'half', 'frown'); if (k > 0 && k < 1) walk(principal, t * 6, 0.55); else idle(principal, t);
  talk(principal, 'p01', t); if (t > st('p01')) { U.armR.rotation.x = -1.4; U.armR.rotation.z = -0.2; }
  if (t > st('k06')) { setFace(principal, 'wide', 'o'); U.armR.rotation.x = 0; }
  if (t > 70.6) { setFace(principal, 'closed', 'frown'); U.armL.rotation.x = -2.6; U.armL.rotation.z = 0.6; } // facepalm
}

// ---------------- light ----------------
function roomLight() {
  scene.background = new THREE.Color(0xbfe6ff); scene.fog = null;
  hemi.color.set(0xfff6e8); hemi.groundColor.set(0x8a6a4a); hemi.intensity = 1.55; sun.castShadow = true; sun.color.set(0xfff0d0); sun.intensity = 2.0; sunAt(0, 0, 0, [-1, 0.9, 0.2], 26);
  scene.environmentIntensity = 0.5; renderer.toneMappingExposure = 1.08;
}

// ---------------- shots ----------------
const kH = () => headOf(kevin), tH = () => headOf(teacher);
const tShot = (d, fov = 42) => faceShot(teacher, d, -0.75, fov, 0.1, 0), kShot = (d, fov = 42) => faceShot(kevin, d, 0.75, fov, 0.1, 0);
const paperShot = (a) => { if (a === teacher) kevin.position.y = HIDE; const p = Wd.kPaper.position, f = a.rotation.y; cam(p.clone().add(V(Math.sin(f) * 2.0, 0.15, Math.cos(f) * 2.0)), p, 56); };
const shots = [
  [0.0, 3.5, (t, k) => cam(V(lerp(-14, -10, k), 9, 16), V(lerp(10, 4, k), 4, -10), 52)],
  [3.5, 6.4, (t, k) => { faceShot(teacher, 5.0 - k * 1.2, 0.1, 42, 0.1, 0); if (t > 3.7 && t < 4.0) SHAKE = 0.05; }],
  [6.4, 8.5, (t, k) => { cam(V(6, 8, -14.5), V(-2, 3, 4), 56); SHAKE = 0.04; }],
  [8.5, 11.7, (t, k) => faceShot(kevin, 5.2 - k * 2.0, 0.0, 40, 0.1, 0)],
  [11.7, 13.5, (t, k) => cam(V(0.2, 5.2, -6.0), V(8, 3.9, -2.4), 46)],
  [13.5, 15.0, (t, k) => faceShot(friend, 4.2, -0.2, 40, 0.1, 0)],
  [15.0, 15.9, (t, k) => faceShot(kevin, 3.6, 0.15, 40, 0.1, 0)],
  [15.9, 17.4, (t, k) => faceShot(friend, 3.8, -0.2, 40, 0.1, 0)],
  [17.4, 19.3, (t, k) => faceShot(kevin, 3.8 - k * 0.8, 0.15, 40, 0.1, 0)],
  [19.3, 21.6, (t, k) => cam(V(17, 9, -14.5), V(lerp(-6, 6, k), 3, -2), 52)],
  [21.6, 23.1, (t, k) => { const p = Wd.kPaper.position; cam(p.clone().add(V(0.2, 2.6, 1.1)), p, 40); }],
  [23.1, 26.2, (t, k) => cam(V(-5, 6.5, -14.5), V(kevin.position.x, 3.6, kevin.position.z), 50)],
  [26.2, 28.2, (t, k) => tShot(4.6 - k * 0.8)],
  [28.2, 31.2, (t, k) => { if (t < 29.6) tShot(4.0); else paperShot(teacher); }],
  [31.2, 32.5, (t, k) => kShot(4.0)],
  [32.5, 37.7, (t, k) => { if (t < 35.4) kShot(4.4 - k * 0.6); else cam(V(2.0, 5.6, -2.8), tH().lerp(kH(), 0.5), 48); }],
  [37.7, 39.7, (t, k) => tShot(4.2 - k * 1.4)],
  [39.7, 42.7, (t, k) => { if (t < 40.6) tShot(3.8); else paperShot(teacher); }],
  [42.7, 44.2, (t, k) => kShot(4.8 - k * 2.4)],
  [44.2, 46.3, (t, k) => { kShot(4.2, 46); SHAKE = 0.06; }],
  [46.3, 48.0, (t, k) => tShot(4.2)],
  [48.0, 49.7, (t, k) => paperShot(teacher)],
  [49.7, 52.0, (t, k) => { cam(V(2.0, 6.5, 2.5), V(kevin.position.x, 4.5, kevin.position.z), 56); }],
  [52.0, 54.3, (t, k) => cam(V(-14, 9, -14), V(2, 3, -6), 52)],
  [54.3, 58.6, (t, k) => { const h = headOf(friend); cam(h.clone().add(V(-3.2, 0.6, -3.8)), h, 40); }],
  [58.6, 63.3, (t, k) => { if (t < 60.0) paperShot(kevin); else kShot(4.4); }],
  [63.3, 65.6, (t, k) => cam(V(6, 5, -4), V(19, 3.8, -11), 46)],
  [65.6, 68.0, (t, k) => faceShot(principal, 4.4, -0.8, 42, 0.1, 0)],
  [68.0, 70.6, (t, k) => { cam(V(10.0, 4.8, -3.0), V(kevin.position.x, 5.2, kevin.position.z), 50); SHAKE = 0.04; }],
  [70.6, 73.2, (t, k) => cam(V(8.8, 7.2, 4.5), V(8.8, 4.4, -9.4), 56)],
  [73.2, 90, () => cam(V(8.8, 7.2, 4.5), V(8.8, 4.4, -9.4), 56)],
];

// ---------------- captions ----------------
const HLY = /^(kevin|plan|test|math|name|world|cup|progress|principal|smiling|celebrating|papers)$/i;
const HLR = /^(zero|panicking|blank|wait|record|single|hundred|surprise|shocked|one|no)$/i;
let chunks = [];
export function buildCaptions(words) {
  chunks = []; const ws = words.filter(w => !/^huss/i.test(w[0]));
  let cur = []; const flush = (next) => { if (!cur.length) return; const a = cur[0][1], b = cur[cur.length - 1][2]; chunks.push([a - 0.06, next ? Math.min(next, b + 0.5) : b + 0.8, cur.map(w => w[0]), cur[0][3]]); cur = []; };
  ws.forEach((w, i) => { if (cur.length && (cur[0][3] !== w[3] || w[1] - cur[cur.length - 1][2] > 0.4 || (cur.map(x => x[0]).join(' ') + ' ' + w[0]).length > 15)) flush(w[1] - 0.06); cur.push(w); const len = cur.map(x => x[0]).join(' ').length;
    if (cur.length >= 3 || len > 12 || /[,.!?:]$/.test(w[0])) { const nx = ws[i + 1]; flush(nx ? nx[1] - 0.06 : null); } }); flush(null);
}
export let showCaps = true; export function setCaps(v) { showCaps = v; }
function stroked(text, x, y, size, col, rot = 0, sc = 1, lw = 0.24, alpha = 1) { octx.save(); octx.globalAlpha = alpha; octx.translate(x, y); octx.rotate(rot); octx.scale(sc, sc); octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = size * lw; octx.strokeStyle = '#000'; octx.strokeText(text, 0, 0); octx.fillStyle = col; octx.fillText(text, 0, 0); octx.restore(); }
function wordCol(w, spk) { const c = w.replace(/[^A-Za-z0-9'-]/g, ''); if (HLR.test(c)) return '#ff3b4a'; if (HLY.test(c)) return '#ffd400'; return { k: '#ffc27a', f: '#a8f0b8', t: '#ffc2e0', p: '#c8d8ff' }[spk] || '#ffffff'; }
function drawCaption(t) {
  if (!showCaps || t >= 73.2) return; let c = null; for (const k of chunks) if (t >= k[0] && t < k[1]) { c = k; break; } if (!c) return;
  const words = c[2].map(w => w.toUpperCase()); const dt = t - c[0]; const sc = 1 + 0.28 * Math.exp(-dt * 14) * Math.cos(dt * 24);
  let size = 72; octx.font = `900 ${size}px MB`; const sp = size * 0.28; let tw = words.reduce((s, w) => s + octx.measureText(w).width, 0) + sp * (words.length - 1);
  if (tw > 640) { size *= 640 / tw; octx.font = `900 ${size}px MB`; tw = 640; }
  octx.save(); octx.translate(W / 2, 960); octx.scale(sc, sc); let x = -tw / 2;
  for (const w of words) { const ww = octx.measureText(w).width; octx.save(); octx.translate(x + ww / 2, 0); octx.font = `900 ${size}px MB`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.lineJoin = 'round'; octx.lineWidth = size * 0.26; octx.strokeStyle = '#000'; octx.strokeText(w, 0, 0); octx.fillStyle = wordCol(w, c[3]); octx.fillText(w, 0, 0); octx.restore(); x += ww + sp; }
  octx.restore();
}
const FX = [[3.7, 0.9, 'SURPRISE!', '#ffd400', 360, 300, -0.08], [6.5, 1.4, 'AAAAH!', '#ff3b4a', 360, 360, 0.06], [17.6, 1.2, '💡 PLAN', '#ffd400', 360, 320, -0.05], [24.9, 0.8, 'DONE!', '#7aff9a', 360, 330, 0.05],
  [40.7, 0.9, 'SCRIBBLE', '#ff3b4a', 360, 300, -0.06], [44.3, 1.4, 'WAIT!!', '#ff3b4a', 360, 300, 0.05], [48.5, 0.8, '+1', '#7aff9a', 360, 300, -0.05], [49.8, 1.6, 'GOOOAL!!', '#ffd400', 360, 300, -0.07],
  [60.4, 1.6, 'PROGRESS!', '#7aff9a', 360, 300, 0.05], [68.1, 1.5, 'NEW RECORD!', '#ffd400', 360, 300, -0.06]];
function drawFX(t) { for (const [a, d, s, c, x, y, r] of FX) if (t >= a && t < a + d) stroked(s, x, y, 96, c, r, popK(t, a)); }

// ---------------- frame ----------------
export function renderFrame(t, frame = Math.round(t * 30)) {
  const rnd = mulberry32(frame * 131 + 7);
  SHAKE = 0; FLASH = 0; CONF = -1;
  for (const a of E.actors) { rest(a); a.rotation.set(0, 0, 0); a.scale.setScalar(a.userData.baseScale); a.userData.talk = false; a.userData.extraSweat = false; }
  partsBegin(); roomLight();
  classroom(t);
  let shot = shots[shots.length - 1]; for (const s of shots) if (t >= s[0] && t < s[1]) { shot = s; break; }
  shot[2](t, clamp((t - shot[0]) / (shot[1] - shot[0])));
  if (CONF > 0) { const cols = [0xff3b4a, 0xffd400, 0x3a8ae8, 0x2fb36a, 0xf26aa0, 0xffffff]; for (let j = 0; j < 4; j++) burst(V(kevin.position.x + (j - 1.5) * 2, 9, kevin.position.z), ((t - CONF - j * 0.5) % 2.0 + 2.0) % 2.0, 40, 70 + j, cols, { life: 2.0, speed: 4, gravity: 3, up: 1, size: 0.28 }); }
  for (const a of E.actors) applyFace(a, t);
  if (SHAKE > 0) { camera.position.x += (rnd() - 0.5) * SHAKE * 2; camera.position.y += (rnd() - 0.5) * SHAKE * 2; camera.updateMatrixWorld(); }
  partsEnd();
  renderer.render(scene, camera);
  octx.setTransform(PR, 0, 0, PR, 0, 0); octx.globalAlpha = 1; octx.drawImage(glc, 0, 0, W, H);
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${VIG})`); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  // gold flash at the celebration, and the freeze frame
  if (t > 49.7 && t < 50.1) { octx.fillStyle = `rgba(255,230,120,${0.6 * (1 - (t - 49.7) / 0.4)})`; octx.fillRect(0, 0, W, H); }
  if (t < 3.5) { const a = clamp(t / 0.3) * clamp((3.5 - t) / 0.4); stroked('HUSS HUSS 😂', W / 2, 150, 70, '#ffd400', -0.03, 1, 0.22, a); stroked('THE SMARTEST KID', W / 2, 228, 44, '#ffffff', -0.03, 1, 0.24, a); stroked('IN SCHOOL', W / 2, 280, 44, '#7ad8ff', -0.03, 1, 0.24, a); }
  drawFX(t);
  if (t >= 70.6 && t < 73.2) { // freeze-frame stamp
    octx.fillStyle = 'rgba(0,0,0,.25)'; octx.fillRect(0, 0, W, H); const s = popK(t, 71.3);
    octx.save(); octx.translate(W / 2, 380); octx.rotate(-0.12); octx.scale(s, s); octx.strokeStyle = '#ff3b4a'; octx.lineWidth = 10; octx.beginPath(); octx.roundRect(-300, -90, 600, 180, 24); octx.stroke(); octx.restore();
    stroked('MISSION', W / 2, 340, 78, '#ff3b4a', -0.12, s); stroked('ACCOMPLISHED 💀', W / 2, 420, 62, '#ff3b4a', -0.12, s);
  }
  drawCaption(t);
  if (t >= 73.2) { const a = clamp((t - 73.2) / 0.5); octx.fillStyle = `rgba(0,0,0,${0.85 * a})`; octx.fillRect(0, 0, W, H);
    stroked('😂', W / 2, 460, 160, '#ffd400', 0, popK(t, 73.3), 0.05, a); stroked('HUSS... HUSS...', W / 2, 640, 80, '#ffd400', -0.03, 1, 0.22, a);
    stroked('FOLLOW FOR MORE', W / 2, 760, 44, '#ffffff', 0, 1, 0.24, clamp((t - 74.2) / 0.5) * (0.8 + 0.2 * Math.sin(t * 5))); }
}
