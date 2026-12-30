// HUSS HUSS — The Only Secret in Town. Cast, scenes, light, camera and subtitles on one timeline.
import * as E from './engine.js';
import * as Wd from './world.js';
import { T as TT, L } from './lines.js';
const { renderDOF, DOF, THREE, scene, camera, renderer, octx, glc, W, H, PR, PI, V, lerp, clamp, ease, HIDE, cam, setFace, applyFace, rest, idle, walk, run, headOf, handOf, partsBegin, partsEnd, burst, hemi, sun, sunAt, mulberry32 } = E;
export const T = TT;
const st = k => L[k][0], en = k => L[k][1];
const WS = window.WORDS;
const wAt = (w, after = 0) => { const x = WS.find(q => q[1] >= after && q[0].toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return x ? x[1] : after; };
const GX = Wd.GX, SW = 0.36; // sidewalk height

// ---------------- cast ----------------
const hussHoodie = E.canvasTex(256, 256, g => { g.fillStyle = '#2a4fd0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1f3ea8'; g.fillRect(0, 0, 256, 16);
  const r = mulberry32(5); for (let i = 0; i < 26; i++) { g.fillStyle = ['#ffffff', '#ffd23a', '#ff8ac8'][i % 3]; g.globalAlpha = 0.7; const x = r() * 256, y = 20 + r() * 230, s = 2 + r() * 3; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? s * 0.45 : s, a = -PI / 2 + k * PI / 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } g.globalAlpha = 1;
  g.fillStyle = '#ffd23a'; g.fillRect(92, 14, 9, 84); g.fillRect(155, 14, 9, 84); g.beginPath(); g.ellipse(96, 104, 7, 10, 0, 0, PI * 2); g.ellipse(160, 104, 7, 10, 0, 0, PI * 2); g.fill();
  g.font = '900 34px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23a'; g.fillText('HUSS HUSS', 128, 186); });
const A = o => E.avatar({ shoes: 0xf4f4f4, button: false, ...o });
export const huss = A({ extra: 'iris:#2aa8c8', shirt: 0x2a4fd0, torsoMap: hussHoodie, pants: 0x2a44b8, hair: 'beanie', hairColor: 0x2a4fd0, skin: '#f5d9b5', shades: true, ph: 1 });
const grandma = A({ extra: 'iris:#7a5a3a', shirt: 0xb88ad8, torsoMap: E.sweaterTex('#b88ad8', '#9a6ac0'), pants: 0x7a5aa8, shoes: 0x8a5a3a, hair: 'bun', hairColor: 0xdcdcdc, glasses: true, skin: '#f2d2b4', extra: 'iris:#7a5a3a cheeks', scale: 0.9, ph: 2 });
const mom = A({ shirt: 0x3aa86a, pants: 0x2a3a5a, hair: 'long', hairColor: 0x5a3a1e, skin: '#e0a878', ph: 3 });
const kid1 = A({ shirt: 0xff8a1f, pants: 0x3a4a8a, hair: 'messy', hairColor: 0x3a2412, skin: '#f5d9b5', scale: 0.72, ph: 4 });
const kidA = A({ shirt: 0xffd24a, pants: 0x3a5ad8, hair: 'cap', hairColor: 0xe8402a, skin: '#c98a5a', scale: 0.72, ph: 5 });
const kidB = A({ shirt: 0x9a6aff, pants: 0x2a2a3a, hair: 'small', hairColor: 0x1a1208, skin: '#f5d9b5', extra: 'cheeks', scale: 0.7, ph: 6 });
const kidC = A({ shirt: 0x3ac8b0, pants: 0x2a3a5a, hair: 'layered', hairColor: 0x8a5a2a, skin: '#e0a878', scale: 0.72, ph: 7 });
const jumper = A({ shirt: 0xe8402a, pants: 0x2a2a3a, hair: 'spiky', hairColor: 0x1a1208, skin: '#f5d9b5', ph: 8 });
const walker = A({ shirt: 0x5a6a8a, pants: 0x3a3a46, shoes: 0x2a1a10, hair: 'short', hairColor: 0x2a1a10, skin: '#c98a5a', extra: 'mustache', ph: 9 });
const kevin = A({ extra: 'iris:#5a8a3a', shirt: 0xe8402a, torsoMap: E.hoodieTex('#e8402a', '#b8301f', '#ffffff'), pants: 0x2a2a3a, hair: 'messy', hairColor: 0x2a1a10, skin: '#f5d9b5', extra: 'iris:#5a8a3a cheeks', ph: 10 });
const teacher = A({ shirt: 0x8a4ad8, torsoMap: E.sweaterTex('#8a4ad8', '#6a3ab8'), pants: 0x2a2a3a, shoes: 0x5a2a1a, hair: 'bun', hairColor: 0x3a2412, skin: '#e0a878', glasses: true, ph: 11 });
const banker = A({ shirt: 0x34384a, sleeve: 0x34384a, pants: 0x2a2d3a, shoes: 0x111111, hair: 'short', hairColor: 0x111111, skin: '#f2d2b4', extra: 'mustache', ph: 12 });
const folk = []; { const cols = [0xf26aa0, 0x5a8a3a, 0xffc61a, 0x2ab0c8, 0xd85a2a, 0xffffff], hairs = ['long', 'short', 'grandpa', 'cap', 'layered', 'bun'], skins = ['#f5d9b5', '#c98a5a', '#8a5a3a', '#f2d2b4', '#e0a878', '#f5d9b5'];
  for (let i = 0; i < 6; i++) folk.push(A({ shirt: cols[i], pants: [0x2a2a3a, 0x3a4a6a, 0x5a4a3a][i % 3], hair: hairs[i], hairColor: [0x1a1208, 0x5a3a1e, 0xc8c8c8, 0x2a1a10, 0x8a5a2a, 0x3a2412][i], skin: skins[i], ph: 20 + i })); }
for (const a of E.actors) { a.rotation.order = 'YXZ'; a.userData.baseExtra = a.userData.extra; }

// ---------------- helpers ----------------
function put(a, x, y, z, ry = 0, eyes, mouth) { a.position.set(x, y, z); a.rotation.set(0, ry, 0); if (eyes || mouth) setFace(a, eyes, mouth); }
const inn = (t, a, b) => t >= a && t < b;
const face = (a, b) => Math.atan2(b.position.x - a.position.x, b.position.z - a.position.z);
const pop = (t, t0, d = 0.35) => t < t0 ? 0 : t > t0 + d ? 1 : 1 - Math.pow(1 - (t - t0) / d, 3) * Math.cos((t - t0) / d * 2.2);
const BB = []; // planes that must face the camera
function holo(h, base, t, t0, s = 1, t1 = 1e9) { if (t < t0 || t > t1) return; h.visible = true; const k = pop(t, t0, 0.45) * (t > t1 - 0.25 ? clamp((t1 - t) / 0.25) : 1); h.position.copy(base).add(V(0, 0.12 * Math.sin(t * 2.4 + base.x), 0)); h.scale.setScalar(Math.max(0.001, k * s)); h.userData.inner.rotation.y = t * 1.4; BB.push(h); }
const above = (a, up = 2.4) => headOf(a).add(V(0, up * a.userData.baseScale, 0));
function showStatic(t, t0) { if (t < t0) return; const k = pop(t, t0, 0.4); Wd.staticCloud.visible = true; Wd.staticCloud.position.copy(above(huss, 2.25)); Wd.staticCloud.scale.setScalar(Math.max(0.001, k)); BB.push(Wd.staticCloud); }
const armsUp = (a, w = 0) => { const U = a.userData; U.armL.rotation.x = -2.9 + w; U.armR.rotation.x = -2.9 - w; U.armL.rotation.z = -0.45; U.armR.rotation.z = 0.45; };
const cross = a => { const U = a.userData; U.armL.rotation.x = -1.3; U.armL.rotation.z = 0.95; U.armR.rotation.x = -1.2; U.armR.rotation.z = -0.95; };
const behind = a => { const U = a.userData; U.armL.rotation.x = 0.45; U.armR.rotation.x = 0.45; U.armL.rotation.z = 0.25; U.armR.rotation.z = -0.25; };
const forward = (a, z = 0.25) => { const U = a.userData; U.armL.rotation.x = -1.35; U.armR.rotation.x = -1.35; U.armL.rotation.z = z; U.armR.rotation.z = -z; };
const scratch = (a, t) => { const U = a.userData; U.armR.rotation.x = -2.7; U.armR.rotation.z = 0.55 + Math.sin(t * 14) * 0.12; U.head.rotation.z = 0.12; };
const hideAll = () => { for (const a of E.actors) { a.position.y = HIDE; if (a.userData.shades) a.userData.shades.visible = false; } for (const h of Wd.HOLOS) h.visible = false; for (const o of [Wd.staticCloud, Wd.b80, Wd.gift, Wd.cookie, Wd.horn, Wd.diary, Wd.briefcase, Wd.ladder, Wd.stool]) o.visible = false; if (huss.userData.shades) huss.userData.shades.visible = false; };

// ---------------- scenes ----------------
// A: the town at night, everybody's thoughts floating over their heads
const WALK = [[folk[0], -14, 1, Wd.holoHeart], [folk[1], 14, -1, Wd.holoBall], [folk[3], -3, 1, Wd.holoPizza], [folk[4], 22, -1, Wd.holoHider]];
function townNight(t) {
  WALK.forEach(([a, x0, d, h], i) => { const x = x0 + d * t * 2.4; put(a, x, SW, 8.5 + (i % 2) * 0.9, d > 0 ? PI / 2 : -PI / 2, 'open', 'smile'); walk(a, t * 6.5 + i, 0.55); holo(h, above(a), t, 0.4 + i * 0.25, 0.75); });
  put(huss, 4.0, SW, 10.9, 0, 'open', 'flat'); idle(huss, t); const HU = huss.userData;
  if (t > st('h02')) { HU.head.rotation.y = Math.sin((t - st('h02')) * 2.2) * 0.45; setFace(huss, 'side', 'scared'); }
}
// B: no secrets, no lies — the cookie
function cookieScene(t) {
  const lie = wAt('nobody', 6.5);
  put(mom, -34.6, 0, 2.2, -1.3, 'half', 'flat'); idle(mom, t); cross(mom);
  put(kid1, -37.6, 0, 2.6, 1.6, 'open', 'smile'); idle(kid1, t); behind(kid1); Wd.cookie.visible = true; Wd.cookie.position.copy(handOf(kid1, 'armR')).add(V(0, 0.1, 0)); Wd.cookie.rotation.set(0, kid1.rotation.y, 0);
  holo(Wd.holoCookie, above(kid1, 2.2), t, 5.6, 0.85);
  if (t > lie) { kid1.userData.head.rotation.y = Math.sin((t - lie) * 13) * 0.45 * clamp((8.6 - t) / 0.5); setFace(kid1, 'open', 'scared'); }
  if (t > lie + 0.7) { const U = mom.userData; U.armR.rotation.x = -2.5; U.armR.rotation.z = -0.15; setFace(mom, 'half', 'smirk'); }
  if (t > 8.2) setFace(kid1, 'sad', 'frown');
}
// C: nobody has ever been surprised
function surpriseFail(t) {
  const x = lerp(-29, -15.5, clamp((t - 9.0) / 3.2)); put(walker, x, SW, 9.9, PI / 2, 'half', 'flat'); walk(walker, t * 6, 0.5);
  holo(Wd.holoHider, above(walker), t, 9.25, 0.8);
  const J = 10.15; const U = jumper.userData;
  if (t < J) { put(jumper, -22.4, -2.2, 3.4, 0.6, 'smug', 'grin'); }
  else { const k = clamp((t - J) / 0.25); put(jumper, -22.4, lerp(-2.2, 0, k) + Math.max(0, Math.sin((t - J) * 9)) * 0.5 * (t < J + 0.7 ? 1 : 0), 3.4 + k * 1.4, 0.9, 'wide', 'big'); armsUp(jumper);
    Wd.horn.visible = true; Wd.horn.position.copy(headOf(jumper)).add(V(0.25, -0.2, 0.6)); Wd.horn.rotation.set(0, jumper.rotation.y, 0);
    if (t > J + 1.1) { setFace(jumper, 'sad', 'frown'); const d = clamp((t - J - 1.1) / 0.4); U.armL.rotation.x = lerp(-2.9, 0, d); U.armR.rotation.x = lerp(-2.9, 0, d); U.head.rotation.x = 0.3 * d; Wd.horn.visible = false; jumper.rotation.y = face(jumper, walker); } }
}
// D: birthday gifts
function giftScene(t) {
  put(kidA, -55.6, 0, 2.2, 1.45, 'happy', 'grin'); idle(kidA, t); forward(kidA, 0.3); Wd.gift.visible = true; Wd.gift.position.copy(handOf(kidA, 'armR')).lerp(handOf(kidA, 'armL'), 0.5).add(V(0.5, 0.35, 0)); Wd.gift.rotation.y = 0.2;
  put(kidB, -52.6, 0, 2.3, -1.6, 'open', 'smile'); idle(kidB, t);
  holo(Wd.holoRobot, Wd.gift.position.clone().add(V(0, 1.9, 0)), t, 12.7, 0.7);
  if (t > wAt('everyone', 13)) setFace(kidB, 'half', 'flat');
  if (t > 14.7) { setFace(kidA, 'sad', 'frown'); kidA.userData.head.rotation.x = 0.25; }
}
// E: hide and seek
function hideSeek(t) {
  const over = wAt('over', 17); const U = kidC.userData;
  if (t < over) { put(kidC, -71.2, 0, 1.6, PI, 'closed', 'smile'); idle(kidC, t); U.armL.rotation.x = -2.5; U.armR.rotation.x = -2.5; U.armL.rotation.z = 0.5; U.armR.rotation.z = -0.5; }
  else { const k = clamp((t - over) / 0.3); put(kidC, -71.2, 0, 1.6, lerp(PI, 2.2 * PI + 0.55, ease(k)), 'half', 'smirk'); U.armR.rotation.x = -PI / 2; }
  put(kid1, -66.9, -1.6, 3.2, -0.6, 'smug', 'grin'); if (t > over + 0.6) { const k = clamp((t - over - 0.6) / 0.5); kid1.position.y = lerp(-1.6, 0, ease(k)); setFace(kid1, 'sad', 'frown'); kid1.userData.head.rotation.x = 0.25; }
}
// F: Huss Huss's mind is just static
function staticScene(t) {
  put(huss, -6, SW, 9.4, 0, 'open', 'smile'); idle(huss, t); showStatic(t, st('h07') + 0.3);
  put(mom, -8.6, SW, 10.6, 0.9, 'open', 'smile'); idle(mom, t + 1); put(jumper, -3.3, SW, 10.6, -0.9, 'open', 'smile'); idle(jumper, t + 2);
  if (t > st('h07') + 0.6) { mom.rotation.x = 0.12; jumper.rotation.x = 0.12; setFace(mom, 'half', 'o'); setFace(jumper, 'half', 'flat'); mom.userData.head.rotation.z = -0.25; jumper.userData.head.rotation.z = 0.25; }
  if (t > wAt('static', 21)) { scratch(jumper, t); setFace(jumper, 'wide', 'scared'); setFace(mom, 'wide', 'o'); setFace(huss, 'smug', 'grin'); }
}
// G: the plan
function walkScene(t) { const x = lerp(8, 20.5, clamp((t - 23.2) / 3.1)); put(huss, x, SW, 9.6, PI / 2, 'smug', 'smirk'); walk(huss, t * 6.5, 0.6); }
// H: a surprise party for Grandma's 80th
function plan(t) {
  put(huss, GX + 1.6, SW, 10.4, -0.15, 'happy', 'grin'); idle(huss, t); const U = huss.userData; const up = clamp((t - wAt('grandma', 27.5)) / 0.5);
  U.armR.rotation.x = -2.75 - 0.15 * Math.sin(up * PI); U.armR.rotation.z = 0.2; huss.position.y = SW + Math.sin(up * PI) * 0.4; Wd.b80.visible = true; Wd.b80.position.copy(handOf(huss, 'armR')).add(V(0.2, 2.5, 0)); Wd.b80.rotation.set(0, Math.sin(t * 1.3) * 0.12 - 0.1, Math.sin(t * 1.7) * 0.05);
  if (t > wAt('eightieth', 28)) setFace(huss, 'happy', 'big');
}
// I: everyone helps, nobody knows who it's for
function decorate(t) {
  const q = wAt('nobody', 32);
  put(folk[0], GX + 4.4, 1.95, -0.6, PI, 'open', 'smile'); armsUp(folk[0], Math.sin(t * 3) * 0.15); Wd.ladder.visible = true; Wd.ladder.position.set(GX + 4.4, 0, 0.1); Wd.ladder.rotation.set(-0.12, 0, 0);
  const ck = clamp((t - 30.5) / 2.6); const cx = lerp(GX + 1.5, GX - 3.2, ease(ck)), cz = lerp(6.8, 2.9, ease(ck));
  put(folk[1], cx - 1.3, 0, cz, -PI / 2 + 0.2, 'open', 'smile'); put(folk[2], cx + 1.3, 0, cz, PI / 2 - 0.2, 'open', 'smile');
  for (const a of [folk[1], folk[2]]) { forward(a, 0.1); if (ck < 1) walk(a, t * 5.5, 0.35); forward(a, 0.1); }
  Wd.cake.position.set(cx, 2.55, cz - 0.1); if (ck >= 1) Wd.cake.position.set(GX - 3.2, 2.75, 1.4);
  put(folk[5], GX + 6.2, 0, 3.0, -0.4, 'open', 'smile'); idle(folk[5], t); folk[5].userData.armR.rotation.x = -2.6;
  put(folk[3], GX - 6.6, 0, 4.4, 0.5, 'open', 'smile'); idle(folk[3], t); forward(folk[3]);
  put(huss, GX - 0.5, 0, 5.2, 0.3, 'happy', 'grin'); idle(huss, t); const U = huss.userData; U.armR.rotation.x = -PI / 2 - 0.3; U.armR.rotation.z = -0.3 + Math.sin(t * 2) * 0.3;
  [folk[0], folk[1], folk[2], folk[3], folk[5]].forEach((a, i) => { holo(Wd.holoQs[i], above(a, 2.0), t, q + i * 0.12, 0.8); if (t > q) { setFace(a, 'open', 'o'); a.userData.head.rotation.z = (i % 2 ? 1 : -1) * 0.2; } });
}
// J–M: Grandma's party
const HIDERS = () => [[folk[0], GX - 5.0, -0.4], [folk[1], GX - 3.2, -0.6], [folk[2], GX - 1.4, -0.4], [folk[3], GX - 6.8, 5.2], [folk[5], GX + 5.6, -0.8], [kevin, GX + 6.2, -1.6], [mom, GX - 4.2, -1.2], [jumper, GX - 2.2, -1.3]];
const SUR = st('s01');
function party(t) {
  Wd.cake.position.set(GX - 3.2, 2.75, 1.4);
  // Grandma walks in through the gate
  const gk = clamp((t - 35.0) / 0.6); Wd.gate.rotation.y = -ease(gk) * 1.7;
  const wk = clamp((t - 35.2) / 2.0); const gz = lerp(11.2, 4.6, ease(wk)); put(grandma, GX + 0.2, gz > 8.2 ? SW : 0, gz, PI, 'open', 'smile'); if (wk > 0 && wk < 1) walk(grandma, t * 5.5, 0.45); else idle(grandma, t);
  const on = t >= SUR;
  HIDERS().forEach(([a, x, z], i) => { const ry = face({ position: V(x, 0, z) }, { position: V(GX, 0, 4.6) });
    if (!on) { put(a, x, -2.6, z, ry); return; }
    const k = clamp((t - SUR - i * 0.03) / 0.22); put(a, x, lerp(-2.6, 0, k), z, ry, 'happy', 'big'); if (k >= 1) a.position.y = Math.max(0, Math.sin((t - SUR) * 8 + i)) * 0.45 * clamp((SUR + 2.4 - t) / 0.6); armsUp(a, Math.sin(t * 8 + i) * 0.2); if (t > SUR + 2.6) { idle(a, t + i); a.userData.armL.rotation.x = -1.0; a.userData.armR.rotation.x = -2.4 + Math.sin(t * 6 + i) * 0.3; } });
  // Huss Huss pops up right in front
  if (!on) put(huss, GX - 1.0, -2.6, 0.6, 0); else { const k = clamp((t - SUR) / 0.2); put(huss, GX - 0.9, lerp(-2.6, 0, k), 0.9, 0.15, 'happy', 'big'); if (t < SUR + 2.4) armsUp(huss, Math.sin(t * 8) * 0.2); else idle(huss, t); }
  const G = grandma.userData;
  if (t > 42.6) grandma.rotation.y = lerp(PI, 2.16, ease(clamp((t - 42.6) / 0.5)));
  if (on) { setFace(grandma, 'huge', 'o'); G.armL.rotation.x = -1.0; G.armR.rotation.x = -1.0; G.armL.rotation.z = 0.5; G.armR.rotation.z = -0.5; grandma.position.y = 0; }
  const scr = wAt('screamed', 42.5), lau = wAt('laughed', 43.5), cri = wAt('cried', 44.3);
  if (t > 42.6) { const k = clamp((t - 42.6) / 0.8); put(huss, lerp(GX - 0.9, GX - 0.86, ease(k)), 0, lerp(0.9, 3.0, ease(k)), lerp(0.15, 2.16, ease(k)), 'happy', 'smile'); if (k < 1) walk(huss, t * 6, 0.5); else idle(huss, t); }
  if (t > scr) { setFace(grandma, 'huge', 'big'); armsUp(grandma, Math.sin(t * 20) * 0.15); grandma.position.y = Math.abs(Math.sin((t - scr) * 9)) * 0.5; }
  if (t > lau) { setFace(grandma, 'happy', 'grin'); grandma.position.y = Math.abs(Math.sin((t - lau) * 12)) * 0.12; G.armL.rotation.x = -1.4; G.armR.rotation.x = -1.4; G.armL.rotation.z = 0.6; G.armR.rotation.z = -0.6; grandma.rotation.x = 0.1 * Math.sin(t * 14); G.head.rotation.x = -0.2; }
  if (t > cri) { G.extra = 'cheeks tears'; setFace(grandma, 'closed', 'grin'); grandma.position.y = 0; grandma.rotation.x = 0; grandma.rotation.y = -2.55; huss.rotation.y = 0.59; G.armL.rotation.x = -1.5; G.armR.rotation.x = -1.5; G.armL.rotation.z = -0.4; G.armR.rotation.z = 0.4; G.head.rotation.x = 0;
    const H2 = huss.userData; setFace(huss, 'closed', 'smile'); H2.armL.rotation.x = -1.4; H2.armR.rotation.x = -1.4; H2.armL.rotation.z = 0.5; H2.armR.rotation.z = -0.5; }
}
// N–R: the secret stand
const VIS = () => [[kevin, wAt('kevin', 49)], [teacher, wAt('teacher', 50.5)], [banker, wAt('even', 52)]];
function stand(t) {
  Wd.stool.visible = true; Wd.stool.position.set(0, SW, 7.9);
  put(huss, 0, SW, 7.9, 0, 'open', 'smile'); idle(huss, t); const U = huss.userData;
  const queue = [folk[0], folk[3], walker, mom, folk[4]];
  queue.forEach((a, i) => { put(a, 4.4 + i * 2.2, SW, 10.9 + (i % 2) * 0.4, -PI / 2 + 0.3, 'open', 'smile'); idle(a, t + i); });
  if (t < 49.4) { [kevin, teacher, banker].forEach((a, i) => { put(a, 4.4 + (i + 5) * 2.2, SW, 10.9 + ((i + 5) % 2) * 0.4, -PI / 2 + 0.3, 'open', 'smile'); idle(a, t + i + 5); }); return; }
  const v = VIS(); let cur = null; v.forEach(([a, t0], i) => { const t1 = i < 2 ? v[i + 1][1] : 54.7; if (t >= t0 - 0.1 && t < t1 - 0.1) cur = [a, t0, i]; });
  // the visitors who are done step back into the queue; the current one whispers
  v.forEach(([a], i) => { if (!cur || a !== cur[0]) put(a, 4.4 + (i + 5) * 2.2, SW, 10.9 + ((i + 5) % 2) * 0.4, -PI / 2 + 0.3, 'open', 'smile'); });
  if (cur && t < 54.7) { const [a, t0, i] = cur; put(a, 1.95, SW, 7.35, -PI / 2 + 0.3, 'open', 'smile'); a.rotation.x = 0.2; const AU = a.userData; AU.armL.rotation.x = -2.3; AU.armL.rotation.z = -0.35; AU.talk = Math.sin(t * 9) > 0;
    U.head.rotation.y = 0.55; U.head.rotation.x = Math.sin(t * 6) * 0.08; setFace(huss, 'side', 'o');
    if (a === kevin) { setFace(kevin, 'closed', 'smile'); }
    if (a === teacher) { setFace(teacher, 'half', 'smirk'); Wd.diary.visible = true; const k = clamp((t - t0 - 0.6) / 0.5); teacher.userData.armR.rotation.x = -1.4; teacher.userData.armL.rotation.x = 0; Wd.diary.position.copy(handOf(teacher, 'armR')).lerp(handOf(huss, 'armR'), ease(k)).add(V(0, 0.2, 0.4)); U.armR.rotation.x = -1.2 * ease(k); }
    if (a === banker) { setFace(banker, 'half', 'smirk'); Wd.briefcase.visible = true; Wd.briefcase.position.copy(handOf(banker, 'armR')).add(V(0, -0.4, 0)); Wd.briefcase.rotation.y = banker.rotation.y; if (t > t0 + 1.0) { U.armL.rotation.x = -2.3; U.armL.rotation.z = -0.3; setFace(huss, 'happy', 'grin'); } } }
  // after: everyone stares at the static in his head
  if (t > 54.7) { setFace(huss, 'open', 'smile'); showStatic(t, 55.05); [kevin, teacher, banker, folk[0], folk[3]].forEach((a, i) => { const p = [[-3.2, 11.4], [3.4, 11.2], [-1.6, 12.6], [1.8, 12.8], [5.2, 12.4]][i]; put(a, p[0], SW, p[1], 0, 'half', 'o'); a.rotation.y = face(a, huss) + PI * 0; a.userData.head.rotation.x = -0.35; a.userData.head.rotation.z = (i % 2 ? 0.2 : -0.2); }); }
  if (t > 57.1) setFace(huss, 'smug', 'smirk');
  const SH = 59.15; if (t > SH - 0.5) { const k = clamp((t - SH + 0.5) / 0.5), k2 = clamp((t - SH - 0.15) / 0.4); U.armR.rotation.x = lerp(0, -2.75, ease(k)) * (1 - ease(k2)); U.armR.rotation.z = -0.35 * (1 - k2); }
  if (t > SH) { U.shades.visible = true; setFace(huss, 'smug', 'smirk'); }
  if (t > wAt('dangerous', 60)) setFace(huss, 'smug', 'grin');
}

// ---------------- light ----------------
const PL = []; for (let i = 0; i < 4; i++) { const p = new THREE.PointLight(0xffc070, 0, 22, 1.4); scene.add(p); PL.push(p); }
function pls(list) { PL.forEach((p, i) => { const q = list[i]; if (!q) { p.intensity = 0; return; } p.position.set(q[0], q[1], q[2]); p.color.set(q[3] ?? 0xffc070); p.intensity = q[4] ?? 60; }); }
let NIGHT_NOW = true;
function light(mode, c) {
  const night = mode !== 'dusk'; NIGHT_NOW = night; Wd.setTime(night);
  if (night) { scene.fog = new THREE.Fog(0x141c3a, 60, 300); hemi.color.set(0x6a80c8); hemi.groundColor.set(0x2a3022); hemi.intensity = 0.2; sun.color.set(0x7f9cff); sun.intensity = 0.95; sunAt(c.x, 0, c.z, [-0.45, 1, 0.5], 26); renderer.toneMappingExposure = 1.0; scene.environmentIntensity = 0.08; }
  else { scene.fog = new THREE.Fog(0xf0b890, 120, 420); hemi.color.set(0xffe2c8); hemi.groundColor.set(0x6a5a40); hemi.intensity = 0.85; sun.color.set(0xffa860); sun.intensity = 2.6; sunAt(c.x, 0, c.z, [0.75, 0.6, 0.6], 26); renderer.toneMappingExposure = 1.05; scene.environmentIntensity = 0.4; }
  sun.castShadow = true;
}

// ---------------- shots: long, smooth moves ----------------
const hd = a => headOf(a);
const shots = [
  [0.0, 3.25, (t, k) => cam(V(lerp(-26, -6, ease(k)), lerp(24, 8.5, ease(k)), lerp(44, 27, ease(k))), V(lerp(0, 3, k), lerp(2, 4.2, k), lerp(4, 9, k)), 50), 'night'],
  [3.25, 5.0, (t, k) => cam(V(4.0, 5.6, lerp(20.5, 18.6, ease(k))), V(4.0, 4.4, 10.9), 46), 'night'],
  [5.0, 9.0, (t, k) => cam(V(lerp(-38.4, -39.0, k), 4.8, lerp(17.5, 15.5, ease(k))), V(-36.1, 3.6, 2.4), 46), 'dusk'],
  [9.0, 12.2, (t, k) => cam(V(lerp(-23.5, -19.5, k), 5.6, 26.5), V(lerp(-23, -19.5, k), 3.2, 6.5), 48), 'dusk'],
  [12.2, 15.7, (t, k) => cam(V(-54.1, 3.8, lerp(13.5, 11.2, ease(k))), V(-54.1, 2.9, 2.2), 46), 'dusk'],
  [15.7, 19.3, (t, k) => cam(V(lerp(-70.5, -69.6, k), 4.2, lerp(16.5, 15.0, k)), V(-69.1, 2.1, 2.4), 46), 'dusk'],
  [19.3, 23.2, (t, k) => cam(V(-6, 5.4, lerp(21.0, 18.5, ease(k))), V(-6, 5.0, 9.6), 48), 'dusk'],
  [23.2, 26.3, (t, k) => { const x = huss.position.x; cam(V(x + 0.6, 4.8, 22.5), V(x + 1.2, 4.0, 9.6), 46); }, 'night'],
  [26.3, 30.5, (t, k) => cam(V(GX + lerp(3.5, 2.2, k), lerp(5.6, 6.4, ease(k)), lerp(26, 23.5, ease(k))), V(GX + 1.8, lerp(6.4, 7.2, ease(k)), 9), 48), 'night'],
  [30.5, 34.7, (t, k) => cam(V(GX + lerp(-6, 3, ease(k)), 7.6, 22.5), V(GX + lerp(-1.5, 0.8, k), 3.4, 2.2), 50), 'party'],
  [SUR, 38.85, (t, k) => cam(V(GX + lerp(9.6, 9.0, k), 7.2, lerp(13.5, 12.8, k)), V(GX - 2.0, 3.4, 0.6), 50), 'party'],
  [34.7, SUR, (t, k) => { const q = clamp((t - 34.7) / 2.6); cam(V(GX + lerp(3.5, 2.6, ease(q)), lerp(3.6, 4.4, ease(q)), lerp(19, 14.5, ease(q))), V(GX - 0.6, 3.4, lerp(6, 1.8, ease(q))), 50); }, 'party'],
  [38.85, 42.6, (t, k) => { huss.position.y = HIDE; const h = hd(grandma); cam(h.clone().add(V(lerp(0.9, 0.5, k), 0.25, lerp(-4.6, -3.4, ease(k)))), h.clone().add(V(0, -0.15, 0)), 44); }, 'party'],
  [42.6, 46.1, (t, k) => cam(V(GX + lerp(5.9, 5.2, k), 4.4, lerp(0.6, 1.3, k)), V(GX - 0.4, 3.4, 4.0), 50), 'party'],
  [46.1, 49.5, (t, k) => cam(V(lerp(-5, -2, ease(k)), lerp(9, 6.0, ease(k)), lerp(26, 20.5, ease(k))), V(lerp(4, 3, k), 3.8, 9.4), 50), 'night'],
  [49.5, 54.7, (t, k) => cam(V(lerp(1.4, 1.8, k), 5.3, lerp(17.8, 17.0, k)), V(1.0, 4.7, 7.6), 40), 'night'],
  [54.7, 58.2, (t, k) => cam(V(0.2, 5.6, lerp(14.8, 13.6, ease(k))), V(0, 6.0, 8.0), 46), 'night'],
  [58.2, 61.6, (t, k) => { const q = ease(clamp((t - 58.2) / 3.0)); cam(V(0, lerp(5.4, 5.2, q), lerp(13.4, 11.6, q)), V(0, 5.0, 7.9), 44); }, 'night'],
  [61.6, 99, (t, k) => { const q = ease(clamp((t - 61.6) / 3.2)); cam(V(lerp(0, -4, q), lerp(5.2, 30, q), lerp(11.6, 52, q)), V(0, lerp(5.0, 6, q), lerp(7.9, -4, q)), 50); }, 'night'],
];

// ---------------- subtitles: one word at a time, plain white ----------------
let caps = [];
export function buildCaptions(words) { caps = []; let cur = [];
  const flush = (nx) => { if (!cur.length) return; const a = cur[0][1], b = cur[cur.length - 1][2]; caps.push([a - 0.04, nx !== undefined && nx - b < 0.5 ? nx - 0.02 : b + 0.35, cur.map(w => w[0]).join(' ')]); cur = []; };
  words.forEach((w, i) => { cur.push(w); const nx = words[i + 1]; const txt = cur.map(q => q[0]).join(' '); if (/[,.!?:]$/.test(w[0]) || cur.length >= 3 || txt.length > 17 || !nx || nx[1] - w[2] > 0.35) flush(nx ? nx[1] : undefined); }); }
export let showCaps = true; export function setCaps(v) { showCaps = v; }
function pill(s, x, y, size, a = 1, icon = false) { octx.save(); octx.globalAlpha = a; octx.font = `600 ${size}px MS`; const tw = octx.measureText(s).width, pw = tw + size * 1.0 + (icon ? size * 1.1 : 0), ph = size * 1.75;
  octx.fillStyle = 'rgba(18,18,22,.55)'; octx.strokeStyle = 'rgba(255,255,255,.38)'; octx.lineWidth = 1.6; octx.beginPath(); octx.roundRect(x - pw / 2, y - ph / 2, pw, ph, ph * 0.32); octx.fill(); octx.stroke();
  if (icon) { const ix = x - pw / 2 + size * 0.55, s2 = size * 0.85; const gr = octx.createLinearGradient(ix, y + s2 / 2, ix + s2, y - s2 / 2); gr.addColorStop(0, '#feda75'); gr.addColorStop(0.4, '#d62976'); gr.addColorStop(1, '#4f5bd5'); octx.fillStyle = gr; octx.beginPath(); octx.roundRect(ix, y - s2 / 2, s2, s2, s2 * 0.28); octx.fill(); octx.strokeStyle = '#fff'; octx.lineWidth = 2; octx.beginPath(); octx.arc(ix + s2 / 2, y, s2 * 0.22, 0, PI * 2); octx.stroke(); }
  octx.fillStyle = '#fff'; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillText(s, x + (icon ? size * 0.55 : 0), y + 1); octx.restore(); }
function text(s, x, y, size, col = '#fff', a = 1) { octx.save(); octx.globalAlpha = a; octx.font = `600 ${size}px MS`; octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.shadowColor = 'rgba(0,0,0,.7)'; octx.shadowBlur = 12; octx.fillStyle = col; octx.fillText(s, x, y); octx.restore(); }
const END = 62.9;
function drawCaption(t) { if (!showCaps || t >= END) return; const c = caps.find(k => t >= k[0] && t < k[1]); if (c) pill(c[2], W / 2, 976, 30, clamp((t - c[0]) / 0.08)); pill('husshuss', W / 2, 1060, 24, 0.95, true); }


// ---- cinematic extras: a rim light behind whatever the camera looks at, and drifting dust in the air
const rim = new THREE.DirectionalLight(0xffc48a, 0); scene.add(rim); scene.add(rim.target);
const NDUST = 160, dustBase = new Float32Array(NDUST * 3), dustPos = new Float32Array(NDUST * 3);
for (let i = 0; i < NDUST * 3; i++) dustBase[i] = Math.random();
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: dustTex, size: 0.09, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xcfe6ff, toneMapped: false }));
dust.frustumCulled = false; scene.add(dust);
function cinema(t, night) { const fw = new THREE.Vector3(); camera.getWorldDirection(fw); const tgt = camera.position.clone().addScaledVector(fw, 7);
  rim.target.position.copy(tgt); rim.position.copy(tgt).addScaledVector(fw, 9).add(new THREE.Vector3(fw.z * 4, 5, -fw.x * 4)); rim.intensity = night ? 2.6 : 1.6; rim.color.set(night ? 0xffbf80 : 0xffd2a0);
  const B = [9, 6, 9], c = camera.position.clone().addScaledVector(fw, 4.5);
  for (let i = 0; i < NDUST; i++) { for (let k = 0; k < 3; k++) { const drift = [0.05, 0.035, 0.04][k] * t * (0.4 + dustBase[(i * 3 + (k + 1) % 3)]); let v = (dustBase[i * 3 + k] + drift) % 1; dustPos[i * 3 + k] = c.getComponent(k) + (v - 0.5) * B[k]; } }
  dustGeo.attributes.position.needsUpdate = true; dust.material.color.set(night ? 0xbcd8ff : 0xffe2b8); }
// ---------------- frame ----------------
export function renderFrame(t, frame = Math.round(t * 30)) {
  BB.length = 0;
  for (const a of E.actors) { rest(a); a.rotation.set(0, 0, 0); a.scale.setScalar(a.userData.baseScale); a.userData.talk = false; a.userData.extra = a.userData.baseExtra; }
  partsBegin(); hideAll(); Wd.gate.rotation.y = 0; Wd.cake.position.set(GX - 3.2, 2.75, 1.4);
  let shot = shots[shots.length - 1]; for (const s of shots) if (t >= s[0] && t < s[1]) { shot = s; break; }
  if (t < 5.0) townNight(t); else if (t < 9.0) cookieScene(t); else if (t < 12.2) surpriseFail(t); else if (t < 15.7) giftScene(t); else if (t < 19.3) hideSeek(t); else if (t < 23.2) staticScene(t); else if (t < 26.3) walkScene(t); else if (t < 30.5) plan(t); else if (t < 34.7) decorate(t); else if (t < 46.1) party(t); else stand(t);
  shot[2](t, clamp((t - shot[0]) / (shot[1] - shot[0])));
  const mode = shot[3]; light(mode, E.camTarget);
  // party lights: on while decorating, off while Grandma walks in, on again at SURPRISE
  if (t < 30.5) Wd.cake.position.y = HIDE; const yard = t >= 30.5 && t < 46.1; const pOn = yard && (t < 34.7 || t >= SUR); Wd.partyLights(pOn, t);
  if (mode === 'night' || mode === 'party') { const cx = E.camTarget.x; const near = Wd.LAMP_X.filter(x => Math.abs(x - cx) < 30).sort((a, b) => Math.abs(a - cx) - Math.abs(b - cx)).slice(0, 2).map(x => [x - 1.4, 7.4, 12.0, 0xffc880, 70]);
    if (pOn) pls([[GX - 4, 6.5, 3, 0xffb868, 45], [GX + 4, 6.5, 3, 0xff9ac0, 35], [GX, 5, 9, 0xffc880, 28], ...near.slice(0, 1)]); else pls(near); }
  else pls([]);
  for (const f of Wd.cake.children) if (f.isSprite) f.scale.setScalar(0.55 + 0.08 * Math.sin(t * 20 + f.position.x * 9));
  if (t >= SUR && t < SUR + 3.2) for (let i = 0; i < 6; i++) burst(V(GX - 6 + i * 2.4, 6.5, 0.5 + (i % 2) * 2), (t - SUR - i * 0.05) % 3.2, 22, 70 + i, [0xff5a8a, 0x5ab8ff, 0xffd24a, 0x9a6aff, 0x5ae0a0, 0xffffff], { life: 3.2, speed: 4.5, gravity: 2.2, up: 5, size: 0.22 });
  if (t >= SUR + 0.4 && t < 46.1) for (let i = 0; i < 4; i++) burst(V(GX - 3 + i * 2, 9, 1 + i), (t - SUR - 0.4 - i * 0.7) % 2.8, 10, 90 + i, [0xff5a8a, 0x5ab8ff, 0xffd24a, 0x9a6aff], { life: 2.8, speed: 1.6, gravity: 1.2, up: 0.5, size: 0.18 });
  if (t > 10.15 && t < 11.3) burst(Wd.horn.position.clone().add(V(0.4, 0.3, 0.8)), t - 10.15, 26, 33, [0xff5a8a, 0x5ab8ff, 0xffd24a, 0x5ae0a0], { life: 1.2, speed: 4, gravity: 4, up: 3, size: 0.16 });
  if (Wd.staticCloud.visible) Wd.drawStatic(frame);
  for (const a of E.actors) applyFace(a, t);
  for (const b of BB) b.quaternion.copy(camera.quaternion);
  partsEnd();
  cinema(t, NIGHT_NOW); renderDOF();
  octx.setTransform(PR, 0, 0, PR, 0, 0); octx.globalAlpha = 1; octx.filter = 'contrast(1.16) saturate(1.08) brightness(0.97)'; octx.drawImage(glc, 0, 0, W, H); octx.filter = 'none';
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  if (t >= SUR && t < SUR + 0.18) { octx.fillStyle = `rgba(255,250,235,${0.5 * (1 - (t - SUR) / 0.18)})`; octx.fillRect(0, 0, W, H); }
  if (t < 0.4) { octx.fillStyle = `rgba(0,0,0,${1 - t / 0.4})`; octx.fillRect(0, 0, W, H); }
  drawCaption(t);
  if (t >= END) { const a = clamp((t - END) / 0.6); octx.fillStyle = `rgba(6,10,24,${0.72 * a})`; octx.fillRect(0, 0, W, H); text('HUSS HUSS', W / 2, 600, 76, '#ffd23a', a); text('follow for more', W / 2, 690, 38, '#ffffff', clamp((t - END - 0.5) / 0.5)); }
}
