// HUSS HUSS — Everyone Is Fat Except Me. Cast, sets, ~1.5 s shots, light and subtitles on one timeline.
import * as E from './engine.js';
import * as Wd from './world.js';
import { T as TT, L } from './lines.js';
const { renderDOF, DOF, THREE, scene, camera, renderer, octx, glc, W, H, PR, PI, V, lerp, clamp, ease, HIDE, cam, setFace, applyFace, rest, idle, walk, crouch, headOf, handOf, partsBegin, partsEnd, burst, hemi, sun, sunAt, mulberry32 } = E;
export const T = TT;
const st = k => L[k][0], en = k => L[k][1];
const WS = window.WORDS;
const wAt = (w, after = 0) => { const x = WS.find(q => q[1] >= after && q[0].toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return x ? x[1] : after; };
const GX = Wd.GX, IX = Wd.IX, SX0 = Wd.SX0, SW = 0.36, FL = 0.3; // sidewalk and shop-floor heights

// ---------------- cast ----------------
const hussHoodie = E.canvasTex(256, 256, g => { g.fillStyle = '#2a4fd0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1f3ea8'; g.fillRect(0, 0, 256, 16);
  const r = mulberry32(5); for (let i = 0; i < 26; i++) { g.fillStyle = ['#ffffff', '#ffd23a', '#ff8ac8'][i % 3]; g.globalAlpha = 0.7; const x = r() * 256, y = 20 + r() * 230, s = 2 + r() * 3; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? s * 0.45 : s, a = -PI / 2 + k * PI / 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } g.globalAlpha = 1;
  g.fillStyle = '#ffd23a'; g.fillRect(92, 14, 9, 84); g.fillRect(155, 14, 9, 84); g.beginPath(); g.ellipse(96, 104, 7, 10, 0, 0, PI * 2); g.ellipse(160, 104, 7, 10, 0, 0, PI * 2); g.fill();
  g.font = '900 34px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23a'; g.fillText('HUSS HUSS', 128, 186); });
const apron = E.canvasTex(256, 256, g => { g.fillStyle = '#d86a9a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(48, 40, 160, 220, 30); g.fill(); g.fillStyle = '#ffd6e6'; g.beginPath(); g.roundRect(84, 150, 88, 60, 14); g.fill();
  g.strokeStyle = '#d86a9a'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 70); g.bezierCurveTo(96, 40, 70, 90, 128, 120); g.bezierCurveTo(186, 90, 160, 40, 128, 70); g.stroke(); });
const A = o => E.avatar({ shoes: 0xf4f4f4, button: false, ...o });
export const huss = A({ shirt: 0x2a4fd0, torsoMap: hussHoodie, pants: 0x2a44b8, hair: 'beanie', hairColor: 0x2a4fd0, skin: '#f5d9b5', extra: 'iris:#2aa8c8', ph: 1 });
const rosa = A({ shirt: 0xd86a9a, torsoMap: apron, pants: 0x7a3a5a, shoes: 0x5a3a2a, hair: 'bun', hairColor: 0xe8e8e8, glasses: true, skin: '#f2d2b4', extra: 'iris:#7a5a3a cheeks', fat: 0.55, ph: 2 });
const SHIRTS = [0xe8402a, 0x3aa86a, 0xffc61a, 0x9a6aff, 0x2ab0c8, 0xf26aa0, 0xff8a1f, 0x5a6a8a, 0x3a5ad8, 0xc8503a, 0x6ac83a, 0xd8a03a, 0x8a4ad8, 0x2a8a8a];
const HAIRS = ['short', 'long', 'cap', 'messy', 'bun', 'layered', 'spiky', 'grandpa', 'small', 'long', 'short', 'cap', 'messy', 'bun'];
const SKINS = ['#f5d9b5', '#c98a5a', '#8a5a3a', '#f2d2b4', '#e0a878', '#f5d9b5', '#c98a5a'];
const IRIS = ['#5a8a3a', '#7a5a3a', '#3a6ad0', '#8a5a2a', '#2a8a8a', '#6a4a9a', '#3a3a3a'];
const F = []; for (let i = 0; i < 14; i++) F.push(A({ shirt: SHIRTS[i], pants: [0x2a2a3a, 0x3a4a6a, 0x5a4a3a][i % 3], hair: HAIRS[i], hairColor: [0x1a1208, 0x5a3a1e, 0xc8c8c8, 0x2a1a10, 0x8a5a2a, 0x3a2412, 0xd8a040][i % 7], skin: SKINS[i % 7], extra: `iris:${IRIS[i % 7]} cheeks${i % 4 === 1 ? ' mustache' : ''}`, fat: 1 + (i % 3) * 0.12, ph: 20 + i }));
const giant = A({ shirt: 0xff8a1f, pants: 0x3a3a46, hair: 'cap', hairColor: 0xe8402a, skin: '#e0a878', extra: 'iris:#5a8a3a cheeks', fat: 2.3, ph: 40 });
for (const a of E.actors) { a.rotation.order = 'YXZ'; a.userData.baseExtra = a.userData.extra; }
// Rosa's eyes light up green when she drops the act
const evilGlow = new THREE.Group(); rosa.userData.head.add(evilGlow);
for (const x of [-0.25, 0.25]) { const g = E.glow(Wd.greenGlowT, 0.75, x, 0.0, 0.72, evilGlow, 0.95); const d = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), new THREE.MeshBasicMaterial({ color: 0xeaffd0, toneMapped: false })); d.position.set(x, 0, 0.675); d.scale.y = 0.8; evilGlow.add(d); }

// ---------------- helpers ----------------
function put(a, x, y, z, ry = 0, eyes, mouth) { a.position.set(x, y, z); a.rotation.set(0, ry, 0); if (eyes || mouth) setFace(a, eyes, mouth); }
const waddle = (a, t, sp = 5.5, amp = 0.45) => { walk(a, t * sp + a.userData.ph, amp); a.rotation.z = Math.sin(t * sp + a.userData.ph) * 0.07; };
const jiggle = (a, t, k = 1) => { const U = a.userData; U.torso.scale.set(1 + Math.sin(t * 16) * 0.025 * k, 1 - Math.sin(t * 16) * 0.03 * k, 1 + Math.sin(t * 16) * 0.025 * k); };
const sit = (a, y) => { const U = a.userData; a.position.y = y; U.legL.rotation.x = -1.45; U.legR.rotation.x = -1.45; U.armL.rotation.x = -0.6; U.armR.rotation.x = -0.6; };
const talk = (a, on = true) => { a.userData.talk = on; };
const hd = (a, up = 0) => headOf(a, up);
const hideAll = () => { for (const a of E.actors) a.position.y = HIDE; for (const o of [Wd.torchM, Wd.evilLoaf, Wd.donut, Wd.shadow, Wd.shadowEyes, Wd.stream]) o.visible = false; Wd.torch.intensity = 0; };
// focus pull: distance from the camera to a point
const focusOn = p => { DOF.focus = camera.position.distanceTo(p); };

// ---------------- scenes (each one also places the camera) ----------------
const ST = [[F[0], -31, 1], [F[1], -16, -1], [F[2], -26, 1], [F[3], -20, -1], [F[4], -37, 1]];
function street(t) { ST.forEach(([a, x0, d], i) => { put(a, x0 + d * t * 1.6, SW, [8.4, 9.6, 10.0, 8.6, 9.2][i], d > 0 ? PI / 2 : -PI / 2, 'open', i % 2 ? 'smile' : 'grin'); waddle(a, t); }); }
const SHOTS = [];
const S = (t0, t1, mode, fn) => SHOTS.push({ t0, t1, mode, fn });
const ex = () => wAt('except', 2);
// 1 — the hook
S(0, () => ex() - 0.05, 'day', (t, k) => { street(t); cam(V(lerp(-27, -24, ease(k)), lerp(7.0, 6.0, ease(k)), 25.6), V(lerp(-24, -22, k), 3.4, 9.8), 58); focusOn(V(-23, 3.5, 9.5)); });
S(() => ex() - 0.05, () => st('n02'), 'day', (t, k) => { street(t); put(huss, -6.4, SW, 11.9, 0.15, 'smug', 'smirk'); idle(huss, t); const U = huss.userData; U.armL.rotation.x = -0.25; U.armR.rotation.z = 0.2;
  put(F[2], -9.6, SW, 10.2, 0.5, 'open', 'smile'); idle(F[2], t); put(F[3], -2.8, SW, 10.0, -0.5, 'open', 'smile'); idle(F[3], t + 1); F[2].position.y = SW; F[3].position.y = SW;
  cam(V(-6.4, lerp(5.6, 5.4, k), lerp(21.5, 19.8, ease(k))), V(-6.2, 4.9, 11), 38); focusOn(hd(huss)); });
// 2 — "Huss huss huss."
S(() => st('n02'), 7.15, 'day', (t, k) => { put(huss, -6.4, SW, 11.9, 0.1, 'happy', 'big'); const U = huss.userData; const b = Math.abs(Math.sin(t * 9)); U.head.rotation.x = -0.12 - b * 0.12; U.head.position.y += b * 0.08; huss.position.y = SW + b * 0.05; U.armL.rotation.x = -0.5; U.armR.rotation.x = -0.5; U.armL.rotation.z = 0.35; U.armR.rotation.z = -0.35; U.torso.rotation.x = -b * 0.05;
  if (t < st('n02') + 0.35) setFace(huss, 'smug', 'grin');
  cam(hd(huss).add(V(lerp(0.5, 0.2, k), 0.0, lerp(5.6, 4.8, ease(k)))), hd(huss).add(V(0, -0.45, 0)), 40); });
// 3 — "Not a little fat. Round."
S(7.15, () => wAt('roll', 9) - 0.1, 'day', (t, k) => { const a = F[5]; put(a, -26, SW, 9.6, 0.25, 'happy', 'grin'); idle(a, t); jiggle(a, t, 1.4); const U = a.userData; U.armR.rotation.x = -1.9; U.armR.rotation.z = -0.25; Wd.donut.visible = true; Wd.donut.position.copy(handOf(a, 'armR')).add(V(-0.1, 0.45, 0.3)); Wd.donut.rotation.set(0.2, 0.5, 0);
  if (t > wAt('round', 8)) { setFace(a, 'closed', 'big'); U.head.rotation.x = -0.1; }
  put(F[6], -21.5, SW, 8.4, -0.6, 'open', 'smile'); idle(F[6], t);
  cam(V(lerp(-22.4, -23.4, k), lerp(4.2, 4.6, k), lerp(20.5, 18.2, ease(k))), V(-25.4, 3.6, 9.6), 44); focusOn(V(-26, 3.6, 9.6)); });
// 4 — rolling down the hill
S(() => wAt('roll', 9) - 0.1, () => st('n04') - 0.05, 'day', (t, k) => { const a = F[7]; const q = clamp((t - wAt('roll', 9) + 0.1) / 2.6); const ang = lerp(0.05, 0.92, q * q); const R = Wd.HILL_R + 2.3;
  const c = V(Wd.HILL.x + Math.sin(ang) * R, Wd.HILL.y + Math.cos(ang) * R, 3); const rz = -(ang * R) / 2.3; a.rotation.set(0, 0, rz); a.position.set(c.x + Math.sin(rz) * -3.1 * -1, c.y - Math.cos(rz) * 3.1, c.z); setFace(a, 'huge', 'big'); const U = a.userData; U.armL.rotation.z = -0.5; U.armR.rotation.z = 0.5; U.legL.rotation.x = -0.4; U.legR.rotation.x = 0.4;
  a.position.x = c.x - (-Math.sin(rz)) * 3.1; a.position.y = c.y - Math.cos(rz) * 3.1;
  cam(V(c.x - 4 + q * 2, c.y + 3.5, 26), V(c.x + 1.5, c.y - 0.5, 3), 46); focusOn(c); });
// 5 — doors as wide as garages
S(() => st('n04') - 0.05, () => wAt('garages', 13) - 0.05, 'day', (t, k) => { const a = F[8]; const q = clamp((t - st('n04')) / 2.6); put(a, -18, 0, lerp(7, 1.0, q), PI, 'open', 'smile'); waddle(a, t);
  cam(V(-18 + lerp(2.6, 1.8, k), 9.0, lerp(19.5, 18.5, k)), V(-18, 2.8, -1), 44); focusOn(hd(a)); });
S(() => wAt('garages', 13) - 0.05, () => st('n05') - 0.05, 'day', (t, k) => { const a = F[8]; const q = clamp((t - st('n04')) / 2.6); put(a, -18, 0, lerp(7, 1.0, q), PI, 'open', 'smile'); waddle(a, t);
  cam(V(lerp(-24, -25, k), 5.6, 21), V(-18, 3.2, -1), 42); focusOn(V(-18, 3, -1.5)); });
// 6 — triple XL chairs
S(() => st('n05') - 0.05, () => wAt('triple', 15.5) - 0.05, 'day', (t, k) => { const a = F[9]; const d = clamp((t - st('n05') - 0.1) / 0.35); put(a, 0, 0, 1.6, 0, 'open', 'o'); sit(a, lerp(3.4, 1.55, ease(d))); Wd.chair.scale.set(1, 1 - Math.sin(clamp((t - st('n05') - 0.45) / 0.4) * PI) * 0.06, 1); if (d >= 1) { setFace(a, 'happy', 'grin'); jiggle(a, t, 1); }
  cam(V(lerp(3.5, 3, k), 7.6, lerp(16, 15, k)), V(0, 3.4, 1.4), 44); focusOn(hd(a)); });
S(() => wAt('triple', 15.5) - 0.05, () => st('n06') - 0.05, 'day', (t, k) => { const a = F[9]; put(a, 0, 0, 1.6, 0, 'happy', 'grin'); sit(a, 1.55); idle(a, t); jiggle(a, t, 0.6);
  cam(V(lerp(5.4, 5.0, k), 3.0, lerp(6.6, 6.0, k)), V(2.6, 2.7, 3.2), 36); focusOn(V(2.6, 2.6, 3.3)); });
// 7 — the bus with one seat
const busX = t => lerp(-6, 40, ease(clamp((t - st('n06') + 0.1) / 1.7)));
S(() => st('n06') - 0.05, () => wAt('for', 18.6) - 0.05, 'day', (t, k) => { Wd.bus.position.x = busX(t); put(giant, 0, 0, 0, 0, 'happy', 'grin'); giant.position.set(Wd.bus.position.x + 0.5, 0, 16.4); sit(giant, 2.05); giant.userData.armL.rotation.z = -0.3; giant.userData.armR.rotation.z = 0.3;
  cam(V(lerp(28, 33, k), 5.0, 42), V(Wd.bus.position.x - 2, 4.2, 17), 50); focusOn(V(Wd.bus.position.x, 4, 17)); });
S(() => wAt('for', 18.6) - 0.05, () => st('n07') - 0.05, 'day', (t, k) => { Wd.bus.position.x = 40; giant.position.set(40.5, 0, 16.4); giant.rotation.set(0, 0, 0); sit(giant, 2.05); idle(giant, t); jiggle(giant, t, 0.5); setFace(giant, 'happy', 'grin'); const U = giant.userData; U.armR.rotation.x = -2.6 + Math.sin(t * 10) * 0.2; U.armR.rotation.z = 0.3;
  cam(V(lerp(41.2, 40.6, k), 6.0, lerp(33, 31.5, ease(k))), V(40.5, 4.4, 16.4), 48); focusOn(hd(giant)); });
// 8 — the whole town lines up
const QX = i => GX + 3 - i * 3.5;
function queue(t) { for (let i = 0; i < 14; i++) { const a = F[i]; put(a, QX(i), SW, 9.4 + (i % 2) * 0.5, -PI / 2 + (i % 3 - 1) * 0.15, i % 3 ? 'half' : 'open', i % 2 ? 'smile' : 'flat'); idle(a, t + i); if (i % 4 === 0) a.userData.head.rotation.y = 0.4; } }
S(() => st('n07') - 0.05, () => wAt('the', 22.5) + 1.2, 'day', (t, k) => { queue(t); cam(V(lerp(GX - 44, GX - 32, ease(k)), 6.4, 27), V(lerp(GX - 40, GX - 28, ease(k)), 3.4, 9.5), 44); });
S(() => wAt('the', 22.5) + 1.2, () => st('n08') - 0.05, 'day', (t, k) => { queue(t); cam(V(GX - 24, lerp(16, 19, ease(k)), lerp(30, 32, k)), V(GX - 2, 3, 3), 44); DOF.amt = 0.5; });
// 9 — Grandma Rosa's bakery
S(() => st('n08') - 0.05, () => st('n09') - 0.05, 'day', (t, k) => { queue(t); cam(V(GX + 0.5, lerp(4.2, 5.6, ease(k)), lerp(20, 17, ease(k))), V(GX, lerp(7, 10, ease(k)), -2), 44); focusOn(V(GX, 9.5, -1.7)); });
// 10 — inside: "what's in your bread?"
function shopDay(t) { put(rosa, IX - 2, FL, -4.0, 0, 'open', 'smile'); idle(rosa, t); put(huss, IX - 2.4, FL, 1.8, PI, 'open', 'smile'); idle(huss, t); }
S(() => st('n09') - 0.05, () => wAt('what', 28) - 0.05, 'shop', (t, k) => { shopDay(t); setFace(huss, 'open', 'smile'); cam(V(IX - 0.4, 6.4, lerp(7.6, 6.8, k)), hd(rosa).add(V(0, -0.6, 0)), 42); focusOn(hd(rosa)); });
S(() => wAt('what', 28) - 0.05, () => st('n10') - 0.05, 'shop', (t, k) => { shopDay(t); setFace(huss, 'side', 'o'); talk(huss); huss.userData.head.rotation.x = -0.08; cam(hd(huss).add(V(lerp(-0.9, -0.6, k), 0.1, -4.2)), hd(huss).add(V(0, -0.1, 0)), 40); });
// 11 — she just smiled: "Love, sweetie."
S(() => st('n10') - 0.05, () => st('g01'), 'shop', (t, k) => { shopDay(t); setFace(rosa, 'closed', 'smile'); rosa.userData.head.rotation.z = 0.12; cam(hd(rosa).add(V(lerp(0.5, 0.3, k), 0.1, lerp(5.6, 5.0, ease(k)))), hd(rosa).add(V(0, -0.1, 0)), 40); });
S(() => st('g01'), () => st('n11') - 0.05, 'shop', (t, k) => { shopDay(t); setFace(rosa, 'happy', 'smile'); talk(rosa, t < en('g01')); rosa.userData.head.rotation.z = 0.15;
  const z = en('g01') + 0.1; if (t > z && t < z + 0.14) { setFace(rosa, 'evil', 'smile'); talk(rosa, false); }
  cam(hd(rosa).add(V(0.15, 0.05, lerp(4.8, 4.0, ease(k)))), hd(rosa).add(V(0, -0.05, 0)), 40); });
// 12 — that night: sneaking in
function torchOn(a, dir) { Wd.torchM.visible = true; const p = handOf(a, 'armR'); Wd.torchM.position.copy(p).add(V(0, 0.2, 0)); Wd.torchM.lookAt(p.clone().add(dir)); Wd.torch.position.copy(Wd.torchM.position); Wd.torch.target.position.copy(p.clone().addScaledVector(dir, 10)); Wd.torch.intensity = 140; }
S(() => st('n11') - 0.05, () => wAt('into', 35) - 0.05, 'night', (t, k) => { const q = clamp((t - st('n11')) / 2.2); put(huss, lerp(GX - 6, GX + 3.6, q), q < 0.5 ? SW : 0, lerp(9.5, 0.4, q), 2.4, 'half', 'flat'); E.sneakPose(huss, t * 6); const U = huss.userData; U.armR.rotation.x = -1.4; torchOn(huss, V(0.5, -0.25, -1).normalize());
  cam(V(GX - 1, 3.0, 19), V(lerp(GX - 4, GX + 2, q), 3.2, lerp(8, 1, q)), 44); focusOn(hd(huss)); });
S(() => wAt('into', 35) - 0.05, () => st('n12') - 0.05, 'dark', (t, k) => { const q = clamp((t - wAt('into', 35)) / 2.4); put(huss, lerp(IX - 7, IX + 2, q), FL, 3.2, PI / 2 + 0.15, 'half', 'flat'); E.sneakPose(huss, t * 6); const U = huss.userData; U.armR.rotation.x = -1.45; const sw = Math.sin(t * 1.7) * 0.6; torchOn(huss, V(Math.cos(sw), -0.3, -Math.sin(sw) - 0.4).normalize());
  cam(V(IX - 3, 4.2, 10.5), V(huss.position.x + 1, 3.2, 1), 44); focusOn(hd(huss)); });
// 13 — the flour sacks and a tiny door
S(() => st('n12') - 0.05, () => wAt('there', 38.5) - 0.05, 'dark', (t, k) => { const q = clamp((t - st('n12') - 0.3) / 1.2); Wd.sacks.position.set(IX + 8.6, FL, lerp(-1, -4.6, ease(q))); Wd.torch.distance = 40; put(huss, IX + 6.0, FL, lerp(1.4, -1.0, ease(q)), PI - 0.5, 'angry', 'flat'); const U = huss.userData; U.armL.rotation.x = -1.6; U.armR.rotation.x = -1.6; huss.rotation.x = 0.18; walk(huss, t * 3, 0.25); U.armL.rotation.x = -1.6; U.armR.rotation.x = -1.6;
  Wd.torchM.visible = false; Wd.torch.position.set(IX + 3, 5, 3); Wd.torch.target.position.set(IX + 9, 1.5, 0); Wd.torch.intensity = 55;
  cam(V(IX + 2.4, 4.6, 8.6), V(IX + 8, 2.4, -1), 46); });
S(() => wAt('there', 38.5) - 0.05, () => st('n13') - 0.05, 'dark', (t, k) => { Wd.sacks.position.set(IX + 8.6, FL, -4.6); put(huss, IX + 6.4, FL, 1.6, PI / 2, 'wide', 'o'); torchOn(huss, V(1, -0.2, -0.45).normalize()); huss.userData.armR.rotation.x = -1.5;
  cam(V(lerp(IX + 6.6, IX + 7.2, ease(k)), 1.3, lerp(2.6, 1.8, ease(k))), V(IX + 9.7, 1.3, -0.1), 44); focusOn(V(IX + 9.7, 1.3, -0.1)); });
// 14 — behind the door, a huge machine
const doorOpen = t => ease(clamp((t - st('n13') + 0.05) / 0.6));
S(() => st('n13') - 0.05, () => wAt('huge', 41.5) - 0.1, 'dark', (t, k) => { Wd.sacks.position.set(IX + 8.6, FL, -4.6); const o = doorOpen(t); Wd.tinyDoor.rotation.y = -o * 1.6; put(huss, IX + 7.4, FL, 0.2, PI / 2, 'huge', 'o'); crouch(huss); huss.position.y = FL - 0.9; const U = huss.userData; U.armR.rotation.x = -1.6 + o * 0.3;
  PL[3].position.set(IX + 10.6, 1.4, 0); PL[3].color.set(0x8aff3a); PL[3].intensity = 0; GREEN_BURST = 60 * o;
  cam(V(IX + 6.2, 2.4, 5.6), V(IX + 9.6, 1.4, -0.2), 46); focusOn(V(IX + 9.8, 1.4, 0)); });
S(() => wAt('huge', 41.5) - 0.1, () => st('n14') - 0.05, 'secret', (t, k) => { Wd.tinyDoor.rotation.y = -1.6; put(huss, IX + 11.6, FL, 0.6, PI / 2 + 0.3, 'huge', 'o'); idle(huss, t);
  cam(V(lerp(IX + 9.6, IX + 10.6, ease(k)), lerp(1.4, 2.4, ease(k)), 5.2), V(SX0 + 2, lerp(5, 7, ease(k)), -3.5), 50); focusOn(V(SX0 + 2, 6, -1)); DOF.amt = 0.6; });
// 15 — "one word. FEED."
S(() => st('n14') - 0.05, () => wAt('feed', 45) - 0.15, 'secret', (t, k) => { cam(V(SX0 + lerp(-3, -1, k), lerp(3, 5, ease(k)), 11), V(SX0 + 2, lerp(4, 7.6, ease(k)), -1), 44); });
S(() => wAt('feed', 45) - 0.15, () => st('n15') - 0.05, 'secret', (t, k) => { cam(V(SX0 + 2 + Math.sin(t * 30) * 0.02 * (k < 0.2 ? 1 : 0), 7.6, lerp(5.6, 4.6, ease(k))), V(SX0 + 2, 7.6, -1), 40); focusOn(V(SX0 + 2, 7.6, -0.98)); });
// 16 — pumping something into the bread
function beltRun(t) { Wd.loaves.forEach((l, i) => { const x = ((t * 1.4 + i * 2.2) % 19.8) - 9.9; l.visible = true; l.position.set(SX0 + 2 + x, FL + 2.1, 0.7); l.material = x > 0 ? Wd.loafGreenM : Wd.loafM; }); Wd.stream.visible = true; Wd.stream.position.set(SX0 + 2, FL + 2.9, 0.7); Wd.stream.scale.set(1 + Math.sin(t * 30) * 0.2, 1, 1); }
S(() => st('n15') - 0.05, () => wAt('it', 49.8) - 0.05, 'secret', (t, k) => { beltRun(t); cam(V(SX0 + lerp(-3.2, -2.2, k), 3.8, 6.4), V(SX0 + 2, 2.4, 0.7), 44); focusOn(V(SX0 + 2, 2.6, 0.7)); });
S(() => wAt('it', 49.8) - 0.05, () => st('n16') + 1.1, 'secret', (t, k) => { beltRun(t); Wd.loafGreenM.emissiveIntensity = 0.6 + Math.sin(t * 6) * 0.3; cam(V(SX0 + 5.4, 3.0, lerp(3.6, 3.0, k)), V(SX0 + 4.4, 2.4, 0.7), 36); focusOn(V(SX0 + 4.4, 2.4, 0.7)); });
// 17 — Huss's face in the green light
S(() => st('n16') + 1.1, () => st('n17') - 0.05, 'secret', (t, k) => { beltRun(t); put(huss, IX + 13, FL, 0.6, PI / 2 + 0.3, 'huge', 'o'); idle(huss, t); cam(hd(huss).add(V(lerp(3.4, 2.8, ease(k)), 0.1, 1.2)), hd(huss).add(V(0, -0.1, 0)), 40); });
// 18 — footsteps
const RZ = 2.6;
S(() => st('n17') - 0.05, () => wAt('footsteps', 55.5) + 0.6, 'secret', (t, k) => { beltRun(t); const q = clamp((t - st('n17')) / 1.6); put(rosa, lerp(IX + 31, IX + 26.5, q), FL, RZ, -PI / 2, 'half', 'flat'); walk(rosa, t * 5, 0.35);
  cam(V(IX + 21.5, 0.9, RZ + 1.4), V(rosa.position.x, 0.9, RZ), 44); focusOn(V(rosa.position.x, 0.8, RZ)); });
S(() => wAt('footsteps', 55.5) + 0.6, () => st('n18') - 0.05, 'secret', (t, k) => { beltRun(t); put(huss, IX + 13, FL, 0.6, PI / 2 + 0.3, 'side', 'scared'); huss.userData.extra = huss.userData.baseExtra + ' sweat'; huss.userData.head.rotation.y = -0.25;
  cam(hd(huss).add(V(2.6, 0.2, -1.3)), hd(huss), 40); });
// 19 — Grandma Rosa... and her shadow
S(() => st('n18') - 0.05, () => wAt('but', 58.5) - 0.05, 'secret', (t, k) => { put(rosa, IX + 26.5, FL, RZ, -PI / 2, 'happy', 'smile'); idle(rosa, t); cam(V(lerp(IX + 19.5, IX + 20.5, k), 4.6, RZ + 1.2), hd(rosa).add(V(0, -0.6, 0)), 42); focusOn(hd(rosa)); });
const SHX = IX + 25.5;
S(() => wAt('but', 58.5) - 0.05, () => st('g02') - 0.05, 'secret', (t, k) => { put(rosa, IX + 26.5, FL, RZ, -PI / 2, 'happy', 'smile'); idle(rosa, t);
  const g = ease(clamp((t - wAt('wall', 59.5)) / 2.2)); const sz = lerp(5, 11, g); Wd.shadow.visible = true; Wd.shadow.rotation.set(0, -PI / 2, 0); Wd.shadow.position.set(IX + 31.7, FL + sz * 0.75, RZ - 0.6); Wd.shadow.scale.set(sz, sz, 1); Wd.shadowM.opacity = 0.9;
  if (t > wAt('wasn', 61)) { Wd.shadowEyes.visible = true; Wd.shadowEyes.rotation.set(0, -PI / 2, 0); Wd.shadowEyes.position.set(IX + 31.6, Wd.shadow.position.y + sz * 1.5 * (0.5 - 112 / 768), RZ - 0.6); Wd.shadowEyes.scale.setScalar(sz / 10 * 1.3 * clamp((t - wAt('wasn', 61)) / 0.3)); }
  cam(V(lerp(IX + 19.5, IX + 20.5, ease(k)), lerp(4.2, 5.8, ease(k)), RZ + 4.4), V(IX + 31.7, lerp(5, 8, ease(k)), RZ - 0.6), 54); focusOn(V(IX + 31.5, 6, RZ)); DOF.amt = 0.4; });
// 20 — "You never eat my bread"
const evilAt = () => wAt('skinny', 66);
S(() => st('g02') - 0.05, () => wAt('that', 66) - 0.05, 'evil', (t, k) => { put(rosa, IX + 26.5, FL, RZ, -PI / 2, t > wAt('never', 64) ? 'half' : 'happy', 'smile'); talk(rosa, t > st('g02') + 0.1); idle(rosa, t); rosa.userData.head.rotation.z = 0.14;
  cam(hd(rosa).add(V(lerp(-4.8, -4.1, ease(k)), -0.35, 0.5)), hd(rosa).add(V(0, -0.1, 0)), 40); });
S(() => wAt('that', 66) - 0.05, () => evilAt() + 0.55, 'evil', (t, k) => { put(huss, IX + 13, FL, 0.6, PI / 2 + 0.3, 'scared', 'scared'); huss.userData.extra = huss.userData.baseExtra + ' sweat'; huss.rotation.x = -0.06; cam(hd(huss).add(V(lerp(3.0, 2.5, ease(k)), 0.15, 0.8)), hd(huss).add(V(0, -0.1, 0)), 40); });
S(() => evilAt() + 0.55, () => st('g03') - 0.05, 'evil', (t, k) => { put(rosa, IX + 26.5, FL, RZ, -PI / 2, 'evil', 'grin'); idle(rosa, t); const U = rosa.userData; U.armR.rotation.x = -1.7; Wd.evilLoaf.visible = true; Wd.evilLoaf.position.copy(handOf(rosa, 'armR')).add(V(-0.3, 0.5, 0)); Wd.evilLoaf.rotation.set(0, PI / 2, PI / 2);
  cam(V(IX + 21.4, 4.6, RZ - 0.4), V(IX + 25.4, 4.2, RZ - 0.2), 42); focusOn(Wd.evilLoaf.position); });
// 21 — "Don't worry. We'll fix that."
S(() => st('g03') - 0.05, () => st('n19') - 0.1, 'evil', (t, k) => { put(rosa, IX + 26.5, FL, RZ, -PI / 2, 'evil', 'grin'); talk(rosa, t < en('g03')); idle(rosa, t); const U = rosa.userData; U.armR.rotation.x = -1.7; Wd.evilLoaf.visible = true; Wd.evilLoaf.position.copy(handOf(rosa, 'armR')).add(V(-0.3, 0.5, 0)); Wd.evilLoaf.rotation.set(0, PI / 2, PI / 2);
  if (t > en('g03')) { setFace(rosa, 'evil', 'big'); }
  cam(hd(rosa).add(V(lerp(-3.8, -3.1, ease(k)), 0.05, 0.12)), hd(rosa).add(V(0, -0.02, 0)), 40); });
// 22 — "Huss... huss... huss?"
S(() => st('n19') - 0.1, () => END, 'evil', (t, k) => { put(huss, IX + 13, FL, 0.6, PI / 2 + 0.3, 'scared', 'grin'); huss.userData.extra = huss.userData.baseExtra + ' sweat'; const U = huss.userData; const b = Math.sin(t * 7) * 0.5 + 0.5; U.head.rotation.x = -b * 0.05; U.armR.rotation.x = -2.4; U.armR.rotation.z = 0.5; U.head.rotation.z = 0.08;
  cam(hd(huss).add(V(lerp(2.9, 2.3, ease(k)), 0.1, 0.9)), hd(huss).add(V(0, -0.08, 0)), 40); });
const END = st('n20') - 0.35;
S(() => END, 999, 'evil', (t, k) => { cam(V(0, -400, 0), V(0, -400, -10), 40); });
const val = v => typeof v === 'function' ? v() : v;

// ---------------- light ----------------
const PL = []; for (let i = 0; i < 4; i++) { const p = new THREE.PointLight(0xffc070, 0, 30, 1.4); scene.add(p); PL.push(p); }
function pls(list) { PL.forEach((p, i) => { const q = list[i]; if (!q) { p.intensity = 0; return; } p.position.set(q[0], q[1], q[2]); p.color.set(q[3] ?? 0xffc070); p.intensity = q[4] ?? 60; }); }
let NIGHT_NOW = true, RIM = 1, GREEN_BURST = 0;
function light(mode, c, t) {
  const night = mode !== 'day' && mode !== 'shop'; NIGHT_NOW = night; Wd.setTime(night); RIM = 1;
  if (mode === 'day') { scene.fog = new THREE.Fog(0xf0b890, 120, 420); hemi.color.set(0xffe8d0); hemi.groundColor.set(0x6a5a40); hemi.intensity = 0.95; sun.color.set(0xffb878); sun.intensity = 2.6; sunAt(c.x, 0, c.z, [0.7, 0.75, 0.6], 34); renderer.toneMappingExposure = 1.05; scene.environmentIntensity = 0.4; pls([]); }
  if (mode === 'night') { scene.fog = new THREE.Fog(0x141c3a, 60, 300); hemi.color.set(0x6a80c8); hemi.groundColor.set(0x2a3022); hemi.intensity = 0.22; sun.color.set(0x7f9cff); sun.intensity = 0.9; sunAt(c.x, 0, c.z, [-0.45, 1, 0.5], 26); renderer.toneMappingExposure = 1.0; scene.environmentIntensity = 0.08; pls([[GX + 30 - 1.4, 7.4, 12, 0xffc880, 70], [GX - 2.4, 3.2, 1, 0xffcf86, 30]]); }
  if (mode === 'shop') { scene.fog = null; hemi.color.set(0xfff0dc); hemi.groundColor.set(0x8a5a3a); hemi.intensity = 0.42; sun.color.set(0xfff0d8); sun.intensity = 0.7; sunAt(IX, 0, 0, [0.4, 1, 0.8], 20); renderer.toneMappingExposure = 0.95; scene.environmentIntensity = 0.2; pls([[IX - 6, 10, 0, 0xffd0a0, 28], [IX + 2, 10, 0, 0xffd0a0, 28], [IX - 2, 6, 7, 0xffe0c0, 14]]); }
  if (mode === 'dark') { scene.fog = null; hemi.color.set(0x5a6aa8); hemi.groundColor.set(0x1a1a22); hemi.intensity = 0.32; sun.intensity = 0.4; sun.color.set(0x7a8ad8); sunAt(IX, 0, 0, [-0.4, 1, 0.8], 20); renderer.toneMappingExposure = 1.0; scene.environmentIntensity = 0.04; pls([[IX + 9.2, 1.6, 1.2, 0x8aff4a, 6 + Math.sin(t * 9) * 2], [IX - 4, 9, 6, 0x6a7ad8, 18], null, GREEN_BURST ? [IX + 10.8, 1.4, 0, 0x8aff3a, GREEN_BURST] : null]); RIM = 0.4; }
  if (mode === 'secret' || mode === 'evil') { scene.fog = new THREE.Fog(0x040804, 24, 90); hemi.color.set(0x4a6a4a); hemi.groundColor.set(0x0a140a); hemi.intensity = mode === 'evil' ? 0.05 : 0.12; sun.intensity = mode === 'evil' ? 0.06 : 0.15; sun.color.set(0x9aff6a); sunAt(SX0, 0, 0, [0.2, 1, 0.9], 22); renderer.toneMappingExposure = 1.0; scene.environmentIntensity = 0.05;
    const fl = (mode === 'evil' ? 0.55 : 1) * (1 + Math.sin(t * 13) * 0.08) + (mode === 'evil' && t > st('n19') ? (Math.sin(t * 41) > 0.6 ? -0.7 : 0) : 0);
    pls([[SX0 - 2.2, 6, 1.8, 0x7ad85a, 11 * fl], [SX0 + 6.2, 6, 1.8, 0x7ad85a, 11 * fl], [IX + 24.6, 1.0, RZ + 1.8, 0x9ae07a, mode === 'evil' ? 6 * fl : 2], [IX + 16.5, 3.0, 2.5, 0x9ae07a, 2.5 * fl]]); RIM = 0.5; }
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
  const green = mode === 'secret' || mode === 'evil';
  rim.target.position.copy(tgt); rim.position.copy(tgt).addScaledVector(fw, 9).add(new THREE.Vector3(fw.z * 4, 5, -fw.x * 4)); rim.intensity = (green ? 0.15 : NIGHT_NOW ? 2.6 : 1.6) * RIM; rim.color.set(green ? 0x9aff6a : NIGHT_NOW ? 0xffbf80 : 0xffd2a0);
  const B = [9, 6, 9], c = camera.position.clone().addScaledVector(fw, 4.5);
  for (let i = 0; i < NDUST; i++) for (let k = 0; k < 3; k++) { const drift = [0.05, 0.035, 0.04][k] * t * (0.4 + dustBase[(i * 3 + (k + 1) % 3)]); const v = (dustBase[i * 3 + k] + drift) % 1; dustPos[i * 3 + k] = c.getComponent(k) + (v - 0.5) * B[k]; }
  dustGeo.attributes.position.needsUpdate = true; dust.material.color.set(green ? 0xb8ff9a : NIGHT_NOW ? 0xbcd8ff : 0xffe2b8); dust.material.opacity = mode === 'shop' ? 0.75 : 0.55; }

// ---------------- frame ----------------
window.DBG = () => { const c = camera.position; const o = [[c.x, c.y, c.z].map(v => v.toFixed(1))]; for (const a of E.actors) if (a.position.y > -100) o.push([a.userData.o.shirt.toString(16), a.position.x.toFixed(1), a.position.y.toFixed(1), a.position.z.toFixed(1)]); return o; };
export function renderFrame(t, frame = Math.round(t * 30)) {
  for (const a of E.actors) { rest(a); a.rotation.set(0, 0, 0); a.scale.setScalar(a.userData.baseScale); a.userData.torso.scale.set(1, 1, 1); a.userData.talk = false; a.userData.extra = a.userData.baseExtra; }
  partsBegin(); hideAll(); DOF.focus = -1; DOF.amt = 1; GREEN_BURST = 0;
  Wd.bus.position.x = -400; Wd.chair.scale.set(1, 1, 1); Wd.tinyDoor.rotation.y = 0; Wd.sacks.position.set(IX + 8.6, FL, -1); for (const l of Wd.loaves) l.visible = false; Wd.loafGreenM.emissiveIntensity = 0.6;
  let shot = SHOTS[SHOTS.length - 1]; for (const s of SHOTS) if (t >= val(s.t0) && t < val(s.t1)) { shot = s; break; }
  const k = clamp((t - val(shot.t0)) / Math.max(0.01, val(shot.t1) - val(shot.t0)));
  shot.fn(t, k);
  light(shot.mode, E.camTarget, t);
  for (const tk of Wd.tanks) tk.scale.set(1, 0.96 + Math.sin(t * 2 + tk.position.x) * 0.04, 1);
  Wd.doorSlit.visible = t >= st('n11');
  if (rosa.userData.glasses) rosa.userData.glasses.visible = rosa.userData.eyes !== 'evil'; evilGlow.visible = rosa.userData.eyes === 'evil';
  for (const a of E.actors) applyFace(a, t);
  partsEnd();
  cinema(t, shot.mode); renderDOF();
  octx.setTransform(PR, 0, 0, PR, 0, 0); octx.globalAlpha = 1; octx.filter = 'contrast(1.16) saturate(1.08) brightness(0.97)'; octx.drawImage(glc, 0, 0, W, H); octx.filter = 'none';
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${shot.mode === 'day' || shot.mode === 'shop' ? 0.42 : 0.6})`); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  // flash cuts on the scary beats
  for (const [t0, a0] of [[wAt('feed', 45) - 0.15, 0.35], [evilAt() + 0.55, 0.4]]) if (t >= t0 && t < t0 + 0.15) { octx.fillStyle = `rgba(200,255,170,${a0 * (1 - (t - t0) / 0.15)})`; octx.fillRect(0, 0, W, H); }
  if (t < 0.3) { octx.fillStyle = `rgba(0,0,0,${1 - t / 0.3})`; octx.fillRect(0, 0, W, H); }
  drawCaption(t);
  if (t >= END) { octx.fillStyle = '#050805'; octx.fillRect(0, 0, W, H); const a = clamp((t - END) / 0.4); const p = 1 + Math.sin(t * 5) * 0.03;
    text('PART 2?', W / 2, 560, Math.round(96 * p), '#b8ff7a', a, 'rgba(120,255,60,.9)'); if (t > wAt('comment', 76) - 0.1) { const b = clamp((t - wAt('comment', 76) + 0.1) / 0.3); pill('Comment "BREAD"', W / 2, 690, 40, b); } pill('husshuss', W / 2, 1060, 24, a, true); }
}
window.LDBG = () => { const o = []; scene.traverse(x => { if (x.isLight && x.intensity > 0) o.push([x.type, x.intensity.toFixed(2), x.color.getHexString(), x.position.x.toFixed(1), x.position.y.toFixed(1), x.position.z.toFixed(1)]); }); return o; };
