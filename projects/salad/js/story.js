// HUSS HUSS — Everyone Eats Salad Except Assi. Cast, sets, ~1.5 s shots, light and subtitles on one timeline.
import * as E from './engine.js';
import * as Wd from './world.js';
import { T as TT, L } from './lines.js';
const { renderDOF, DOF, THREE, scene, camera, renderer, octx, glc, W, H, PR, PI, V, lerp, clamp, ease, HIDE, cam, setFace, applyFace, rest, idle, walk, run, headOf, handOf, partsBegin, partsEnd, burst, hemi, sun, sunAt, mulberry32 } = E;
export const T = TT;
const st = k => L[k][0], en = k => L[k][1];
const WS = window.WORDS;
const wAt = (w, after = 0) => { const x = WS.find(q => q[1] >= after && q[0].toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return x ? x[1] : after; };
const PP = Wd.PP, SW = 0.36, ATX = Wd.ATX, ATZ = Wd.ATZ;

// ---------------- cast ----------------
const jersey = (c, s, fg = 'rgba(255,255,255,.92)') => E.canvasTex(256, 256, g => { g.fillStyle = c; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 0, 256, 18); g.fillStyle = fg; g.font = '900 104px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 138); });
const mailTex = E.canvasTex(256, 256, g => { g.fillStyle = '#3a6ad0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8a5a2a'; g.save(); g.translate(128, 128); g.rotate(-0.75); g.fillRect(-200, -12, 400, 24); g.restore(); g.fillStyle = '#ffd23a'; g.fillRect(40, 70, 46, 30); });
const mayorTex = E.canvasTex(256, 256, g => { g.fillStyle = '#2a2a3a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(100, 0); g.lineTo(128, 90); g.lineTo(156, 0); g.fill(); g.fillStyle = '#c83a2a'; g.save(); g.translate(128, 128); g.rotate(0.7); g.fillRect(-200, -16, 400, 32); g.restore(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(80, 150, 14, 0, PI * 2); g.fill(); });
const A = o => E.avatar({ shoes: 0xf4f4f4, button: false, ...o });
const assi = A({ shirt: 0xffb020, torsoMap: jersey('#ffb020', 'A', '#6a3a1e'), pants: 0x3a5a9a, hair: 'messy', hairColor: 0x3a2412, skin: '#e8b890', extra: 'iris:#6a4a2a cheeks', ph: 2 });
const gran = A({ shirt: 0xc86aa8, pants: 0x6a4a8a, shoes: 0xffffff, hair: 'bun', hairColor: 0xe0e0e0, glasses: true, skin: '#f2d2b4', extra: 'iris:#5a8a3a cheeks', ph: 3 });
const mail = A({ shirt: 0x3a6ad0, torsoMap: mailTex, pants: 0x2a3a6a, hair: 'cap', hairColor: 0x2a4a9a, skin: '#c98a5a', extra: 'iris:#3a2a1a mustache', fat: 0.25, ph: 4 });
const mayor = A({ shirt: 0x2a2a3a, torsoMap: mayorTex, pants: 0x2a2a3a, shoes: 0x1a1a1a, hair: 'short', hairColor: 0x9a9a9a, skin: '#f0c8a0', extra: 'iris:#3a3a3a mustache', fat: 0.5, ph: 5 });
const babies = [A({ shirt: 0xffd0e8, pants: 0xffd0e8, shoes: 0xffffff, hair: 'small', hairColor: 0xd8a040, skin: '#f5d9b5', extra: 'iris:#3a6ad0 cheeks', ph: 6, scale: 0.45 }), A({ shirt: 0xbfe8ff, pants: 0xbfe8ff, shoes: 0xffffff, hair: 'small', hairColor: 0x2a1a10, skin: '#8a5a3a', extra: 'iris:#3a3a3a cheeks', ph: 7, scale: 0.45 })];
const SHIRTS = [0x3aa86a, 0x9a6aff, 0x2ab0c8, 0xe8507a, 0x6a8a3a];
const F = []; for (let i = 0; i < 5; i++) F.push(A({ shirt: SHIRTS[i], pants: [0x2a2a3a, 0x3a4a6a, 0x5a4a3a][i % 3], hair: ['long', 'cap', 'spiky', 'layered', 'short'][i], hairColor: [0x5a3a1e, 0x2a1a10, 0x8a5a2a, 0x1a1208, 0xd8a040][i], skin: ['#f5d9b5', '#c98a5a', '#8a5a3a', '#f2d2b4', '#e0a878'][i], extra: `iris:${['#5a8a3a', '#7a5a3a', '#3a6ad0', '#8a5a2a', '#3a3a3a'][i]} cheeks`, ph: 20 + i }));
for (const a of E.actors) { a.rotation.order = 'YXZ'; a.userData.baseExtra = a.userData.extra; }
// the mayor's top hat
{ const m = E.lam(0x1a1a1a); E.box(1.9, 0.14, 1.9, m, 0, 0.82, 0, mayor.userData.head); E.box(1.3, 1.4, 1.3, m, 0, 1.55, 0, mayor.userData.head); E.box(1.32, 0.22, 1.32, E.lam(0xc83a2a), 0, 1.0, 0, mayor.userData.head); }
assi.userData.head.add(Wd.chefHat);

// ---------------- helpers ----------------
function put(a, x, y, z, ry = 0, eyes, mouth) { a.position.set(x, y, z); a.rotation.set(0, ry, 0); if (eyes || mouth) setFace(a, eyes, mouth); }
const hd = (a, up = 0) => headOf(a, up);
const POOL = [Wd.bowls, Wd.swirls, Wd.spoons, Wd.cups, Wd.flies, Wd.stinks, Wd.sparks];
let BI = 0, SI = 1, SPI = 0;
const hideAll = () => { for (const a of E.actors) a.position.y = HIDE; for (const p of [Wd.bowls, Wd.swirls, Wd.spoons, Wd.cups]) for (const m of p) m.position.y = -100; for (const p of [Wd.flies, Wd.stinks, Wd.sparks]) for (const m of p) m.visible = false; Wd.leaf.position.y = -100; Wd.chefHat.visible = false; for (const s of Wd.swirls) { s.userData.cherry.visible = true; s.userData.cherry.position.y = s.userData.cherryY; } };
const focusOn = p => { DOF.focus = camera.position.distanceTo(p); };
const ON = [0.0, 0.26, 0.54];
function beat(t, id) { const s = st(id); let d = 9; for (const x of ON) if (t >= s + x - 0.04) d = t - (s + x - 0.04); return d < 9 ? Math.exp(-d * 9) : 0; }
const yell = (a, t, id, base = 'angry') => { const p = beat(t, id); setFace(a, base, p > 0.3 ? 'big' : 'grin'); a.userData.head.rotation.x = -0.2 * p; };
// eat: bowl (or plate) held in the left hand, the right hand going to the mouth
function eat(a, t, food = 'salad', rate = 3, chew = true) { const U = a.userData; U.armL.rotation.x = -1.2; U.armL.rotation.z = 0.35; const q = 0.5 + 0.5 * Math.sin(t * rate * PI + U.ph); U.armR.rotation.x = lerp(-1.0, -2.35, q); U.armR.rotation.z = lerp(-0.1, 0.45, q);
  const m = food === 'salad' ? Wd.bowls[BI++ % Wd.bowls.length] : Wd.swirls[SI++ % Wd.swirls.length]; m.position.copy(handOf(a, 'armL')).add(V(0, 0.1, 0)); m.rotation.set(0, a.rotation.y, 0); if (food !== 'salad') m.scale.setScalar(0.7);
  if (chew) { a.userData.talk = q > 0.6; } return m; }
function flyAround(c, t, n = 6, r = 1.3, i0 = 0) { for (let i = 0; i < n; i++) { const f = Wd.flies[(i0 + i) % Wd.flies.length]; const a = t * (3 + i * 0.4) + i * 1.7; f.visible = true; f.position.set(c.x + Math.cos(a) * r * (0.7 + 0.3 * Math.sin(i)), c.y + 0.4 + Math.sin(t * 5 + i) * 0.4, c.z + Math.sin(a) * r); } }
function stink(c, t, n = 3, i0 = 0) { for (let i = 0; i < n; i++) { const m = Wd.stinks[(i0 + i) % Wd.stinks.length]; const q = (t * 0.7 + i / n) % 1; m.visible = true; m.position.set(c.x + (i - (n - 1) / 2) * 0.55, c.y + 0.6 + q * 1.8, c.z); m.material.opacity = Math.sin(q * PI); } }
function sparkle(c, t, t0, n = 14, R = 3) { const k = clamp((t - t0) / 1.2); if (k <= 0 || k >= 1) return; const r = mulberry32(4); for (let i = 0; i < n; i++) { const m = Wd.sparks[i]; const a = r() * PI * 2, e = r() * 1.4 - 0.2; m.visible = true; m.position.set(c.x + Math.cos(a) * R * ease(k), c.y + e * R * ease(k), c.z + Math.sin(a) * R * ease(k)); m.scale.setScalar(0.7 * Math.sin(k * PI) + 0.1); } }
function sitOn(a, y) { const U = a.userData; U.legL.rotation.x = -1.45; U.legR.rotation.x = -1.45; a.position.y = y; }
function assiTable(t, face = ['happy', 'grin'], spoon = true) { put(assi, ATX, SW, ATZ - 1.6, 0, ...face); idle(assi, t); const sw = Wd.swirls[0]; sw.position.set(ATX + 0.7, SW + 2.4, ATZ - 0.4); sw.scale.setScalar(0.85); sw.rotation.y = 0.3;
  if (spoon) { const U = assi.userData; const q = 0.5 + 0.5 * Math.sin(t * 5); U.armR.rotation.x = lerp(-1.1, -2.3, q); U.armR.rotation.z = lerp(0, 0.45, q); const s = Wd.spoons[0]; s.position.copy(handOf(assi, 'armR')).add(V(0, 0.2, 0.2)); s.rotation.set(-0.8, 0, 0); assi.userData.talk = q > 0.6; } return sw; }

// ---------------- shots ----------------
const SHOTS = [];
const S = (t0, t1, mode, fn) => SHOTS.push({ t0, t1, mode, fn });
// the street: everybody eating salad (or, at the end, chocolate swirls)
function eaters(t, food = 'salad') { F.forEach((a, i) => { const walker = i % 2 === 0; const x = walker ? -24 + ((t * 2.0 + i * 8) % 24) : [-15, -11, -7][i % 3]; put(a, x, SW, [9.2, 10.8, 9.6, 11.4, 10.2][i], walker ? PI / 2 - 0.35 : 0.15 * (i - 2), 'happy', 'smile'); if (walker) walk(a, t * 4 + i, 0.3); else idle(a, t + i); eat(a, t + i * 0.3, food); }); }
const ex1 = () => wAt('except', 2) - 0.1;
S(0, ex1, 'day', (t, k) => { eaters(t); cam(V(lerp(-22, -18, ease(k)), 5.0, 25), V(-13, 3.2, 10), 46); focusOn(V(-13, 3, 10)); });
S(ex1, () => st('g01') - 0.05, 'day', (t, k) => { eaters(t); put(assi, -9, SW, 12.6, 0.1, 'smug', 'smirk'); idle(assi, t); cam(hd(assi).add(V(lerp(0.6, 0.3, k), -0.5, lerp(6.6, 5.6, ease(k)))), hd(assi).add(V(0, -0.7, 0)), 40); focusOn(hd(assi)); });
S(() => st('g01') - 0.05, () => st('n02') - 0.05, 'day', (t, k) => { eaters(t); put(assi, -9, SW, 12.6, 0.1); yell(assi, t, 'g01'); const U = assi.userData; U.armL.rotation.x = -2.9; U.armR.rotation.x = -2.9; U.armL.rotation.z = -0.4; U.armR.rotation.z = 0.4; cam(hd(assi).add(V(0.4, -0.3, lerp(5.0, 4.2, ease(k)))), hd(assi).add(V(0, -0.4, 0)), 40); focusOn(hd(assi)); });
// Assi eats poop
S(() => st('n02') - 0.05, () => st('n03') - 0.05, 'day', (t, k) => { const sw = assiTable(t); flyAround(sw.position.clone().add(V(0, 1.2, 0)), t, 5); stink(sw.position.clone().add(V(0, 1.4, 0)), t, 3); cam(V(ATX + lerp(2.4, 1.6, k), 5.4, ATZ + lerp(10, 9, ease(k))), V(ATX + 0.3, 3.9, ATZ - 0.8), 42); focusOn(V(ATX, 3.9, ATZ - 0.8)); });
// grandma at the bus stop: crunch, crunch, crunch
const crAt = () => wAt('crunch', 10) - 0.1;
function granBench(t) { put(gran, Wd.BSX, SW, 8.7, 0, 'happy', 'smile'); sitOn(gran, SW - 0.35); eat(gran, t, 'salad', 2.6); }
S(() => st('n03') - 0.05, crAt, 'day', (t, k) => { granBench(t); cam(V(Wd.BSX + lerp(1.2, 0.4, k), 3.2, lerp(17, 16, k)), V(Wd.BSX, 2.9, 8.7), 42); focusOn(hd(gran)); });
S(crAt, () => st('n04') - 0.05, 'day', (t, k) => { granBench(t); const cw = ['crunch'].length; const h = hd(gran); const ph = ((t - crAt()) / 0.55) % 1; setFace(gran, ph < 0.3 ? 'closed' : 'happy', ph < 0.3 ? 'big' : 'smile'); if (ph < 0.08) burst(h.clone().add(V(0, -0.5, 0.6)), 0.016, 5, Math.floor(t * 9), [0x5ac83a, 0x8ae04a], { speed: 2.5, up: 2, size: 0.12, gravity: 7, life: 0.5 });
  cam(h.clone().add(V(lerp(0.8, 0.5, k), -0.1, lerp(5.0, 4.4, ease(k)))), h.clone().add(V(0, -0.35, 0)), 40); focusOn(h); });
// the mailman: lettuce in every envelope
const letAt = () => wAt('lettuce', 15) - 0.3;
function mailWalk(t) { const M = V(Wd.MBX, SW, 11.4); if (t < letAt()) { const q = clamp((t - st('n04')) / (letAt() - st('n04'))); put(mail, lerp(Wd.MBX - 9, Wd.MBX - 1.8, q), SW, 11.6, PI / 2, 'happy', 'smile'); walk(mail, t * 5, 0.4); eat(mail, t, 'salad', 2.4); }
  else { put(mail, Wd.MBX - 1.8, SW, 11.6, PI / 2, 'happy', 'grin'); idle(mail, t); const U = mail.userData; U.armR.rotation.x = -1.6; const q = clamp((t - letAt()) / 0.6); Wd.leaf.position.copy(handOf(mail, 'armR')).lerp(M.clone().add(V(0, 3.15, 0.4)), ease(q)); Wd.leaf.rotation.set(0.3, 0, q * 2); } }
S(() => st('n04') - 0.05, letAt, 'day', (t, k) => { mailWalk(t); cam(V(mail.position.x + 2.5, 4.4, 23), hd(mail).add(V(0.8, -1.0, 0)), 44); focusOn(hd(mail)); });
S(letAt, () => st('n05') - 0.05, 'day', (t, k) => { mailWalk(t); const M = V(Wd.MBX, SW + 3.0, 11.4); cam(M.clone().add(V(lerp(2.8, 2.3, k), 0.8, lerp(6.8, 6.0, ease(k)))), M.clone().add(V(-0.6, 0, 0)), 40); focusOn(M); });
// the babies drink salad smoothies
function babyCups(t) { babies.forEach((b, i) => { const s = Wd.STROLL_BAR(i); put(b, Wd.STX + i * 4.6, SW + 1.1, 10.4, 0.2, 'happy', 'o'); sitOn(b, SW + 1.1); const U = b.userData; U.armL.rotation.x = -1.5; U.armR.rotation.x = -1.5; U.armL.rotation.z = -0.3; U.armR.rotation.z = 0.3; const c = Wd.cups[i]; c.position.copy(hd(b)).add(V(0.15, -0.95, 0.6)); c.scale.setScalar(0.55); c.rotation.set(0, 0, 0.5); setFace(b, Math.sin(t * 3 + i) > 0 ? 'closed' : 'happy', 'o'); }); }
S(() => st('n05') - 0.05, () => st('n06') - 0.05, 'day', (t, k) => { babyCups(t); const h = hd(babies[0]); cam(h.clone().add(V(lerp(1.0, 0.7, k), 0.2, lerp(4.0, 3.4, ease(k)))), h.clone().add(V(0.4, -0.3, 0)), 42); focusOn(h); });
// every morning: a big brown swirl, with a cherry on top
const chAt = () => wAt('cherry', 23) - 0.3;
S(() => st('n06') - 0.05, () => wAt('every', 21) - 0.05, 'day', (t, k) => { assiTable(t, ['smug', 'smirk'], false); cam(V(ATX + 1.5, 4.6, ATZ + 8.5), hd(assi).add(V(0, -0.6, 0)), 40); focusOn(hd(assi)); });
S(() => wAt('every', 21) - 0.05, () => st('g02') - 0.05, 'day', (t, k) => { const sw = assiTable(t, ['happy', 'smile'], false); const c = sw.userData.cherry; const q = clamp((t - chAt()) / 0.35); c.position.y = sw.userData.cherryY + (1 - ease(q)) * 3; c.visible = t > chAt() - 0.05;
  const p = sw.position.clone().add(V(0, 1.0, 0)); const f = p.clone().lerp(hd(assi), 0.5); cam(f.clone().add(V(lerp(1.0, 0.6, k), 0.6, lerp(5.6, 4.8, ease(k)))), f, 40); focusOn(p); flyAround(p, t, 3); });
S(() => st('g02') - 0.05, () => st('n07') - 0.05, 'day', (t, k) => { const sw = assiTable(t, ['angry', 'grin'], false); yell(assi, t, 'g02'); const U = assi.userData; U.armR.rotation.x = -2.9; const s = Wd.spoons[0]; s.position.copy(handOf(assi, 'armR')).add(V(0, 0.4, 0)); s.rotation.set(0, 0, 0); cam(hd(assi).add(V(0.5, -0.2, lerp(5.2, 4.4, ease(k)))), hd(assi).add(V(0, -0.4, 0)), 40); focusOn(hd(assi)); });
// the whole town holds their nose and stares
const stAt = () => wAt('stares', 29) - 0.1;
function noses(t) { [gran, mail, F[0], F[1], F[3]].forEach((a, i) => { put(a, ATX - 7 + i * 2.6, SW, ATZ + 4.5 + (i % 2) * 1.2, PI - 0.45 + i * 0.2, 'closed', 'frown'); const U = a.userData; U.armR.rotation.x = -2.3; U.armR.rotation.z = 0.75; U.head.rotation.x = -0.1; if (t > stAt()) { setFace(a, 'wide', 'flat'); U.armR.rotation.x = 0; U.armR.rotation.z = 0; } }); }
S(() => st('n07') - 0.05, stAt, 'day', (t, k) => { noses(t); const sw = assiTable(t); stink(sw.position.clone().add(V(0, 1.4, 0)), t, 4); cam(V(ATX - 13, 6.0, ATZ - 3), V(ATX - 3.5, 3.2, ATZ + 4.8), 46); focusOn(hd(F[0])); });
S(stAt, () => st('n08') - 0.05, 'day', (t, k) => { noses(t); assiTable(t); const a = gran; cam(hd(a).add(V(lerp(0.4, 0.2, k), 0, lerp(-3.4, -3.0, ease(k)))), hd(a).add(V(0, -0.2, 0)), 40); focusOn(hd(a)); });
// the Great Town Picnic
const brAt = () => wAt('brought', 35) - 0.1;
function picnic(t, skip = []) { const who = [mayor, gran, mail, F[0], F[1], F[2], F[3], F[4]]; who.forEach((a, i) => { if (skip.includes(a)) return; const [x, z] = Wd.PT[i % 3]; put(a, x + ((i >> 1) % 2 ? 1.2 : -1.2), 0, z + (i % 2 ? 1.9 : -1.9), i % 2 ? PI : 0, 'happy', 'smile'); idle(a, t + i); eat(a, t + i * 0.4, 'salad', 2.2); }); }
function assiSpot(t, walkIn = false) { const [x, z] = Wd.PT[3]; const sw = Wd.swirls[0]; sw.scale.setScalar(1.0); if (walkIn) { const q = clamp((t - brAt()) / 2.2); put(assi, lerp(x + 12, x + 0.5, q), 0, z - 1.9, q < 1 ? -PI / 2 : 0, 'happy', 'grin'); if (q < 1) walk(assi, t * 5, 0.4); const U = assi.userData; U.armL.rotation.x = -1.5; U.armR.rotation.x = -1.5; sw.position.copy(handOf(assi, 'armL').add(handOf(assi, 'armR')).multiplyScalar(0.5)).add(V(0, 0.15, 0)); if (q >= 1) sw.position.set(x + 1.3, 2.4, z - 0.5); }
  else { put(assi, x, 0, z - 1.9, 0, 'happy', 'grin'); idle(assi, t); sw.position.set(x + 1.3, 2.4, z - 0.5); } return sw; }
S(() => st('n08') - 0.05, brAt, 'field', (t, k) => { picnic(t); cam(V(PP + lerp(-6, 0, ease(k)), 9, 24), V(PP + 1, 2.5, -4), 44); DOF.amt = 0.4; });
S(brAt, () => st('n09') - 0.05, 'field', (t, k) => { picnic(t); const sw = assiSpot(t, true); flyAround(sw.position.clone().add(V(0, 1, 0)), t, 6); stink(sw.position.clone().add(V(0, 1.2, 0)), t, 3); cam(V(PP + 16, 4.0, 14), hd(assi).add(V(0, -1.2, 0)), 42); focusOn(hd(assi)); });
// nobody sat near him — only the flies
const flAt = () => wAt('only', 39.5) - 0.1;
S(() => st('n09') - 0.05, flAt, 'field', (t, k) => { picnic(t); const sw = assiSpot(t); flyAround(sw.position.clone().add(V(0, 1, 0)), t, 6); [F[2], F[3], F[4]].forEach((a, i) => { a.rotation.y += PI; }); cam(V(PP + lerp(4, 6, ease(k)), 5.5, 16), V(PP + 8, 2.6, 0), 46); DOF.amt = 0.5; focusOn(hd(assi)); });
S(flAt, () => st('n10') - 0.05, 'field', (t, k) => { assiSpot(t); setFace(assi, 'happy', 'smile'); flyAround(hd(assi).add(V(0, -0.4, 0)), t, 9, 1.4); cam(hd(assi).add(V(lerp(0.6, 0.3, k), -0.1, lerp(4.8, 4.0, ease(k)))), hd(assi).add(V(0, -0.2, 0)), 40); focusOn(hd(assi)); });
// the mayor: boring!
const yelAt = () => wAt('yelled', 44) - 0.05;
S(() => st('n10') - 0.05, yelAt, 'field', (t, k) => { picnic(t, [F[0], F[3]]); setFace(mayor, 'half', 'flat'); cam(hd(mayor).add(V(lerp(1.4, 1.0, k), -0.4, lerp(6.4, 5.6, ease(k)))), hd(mayor).add(V(0, -0.8, 0)), 40); focusOn(hd(mayor)); });
S(yelAt, () => st('n11') - 0.05, 'field', (t, k) => { picnic(t, [F[0], F[3]]); const U = mayor.userData; U.armL.rotation.x = -2.8; U.armR.rotation.x = -2.8; U.armL.rotation.z = -0.5; U.armR.rotation.z = 0.5; setFace(mayor, 'angry', 'big'); U.head.rotation.x = -0.15 + Math.sin(t * 20) * 0.03; if (t < yelAt() + 0.3) burst(hd(mayor).add(V(0, -0.5, 0.7)), 0.02, 12, 3, [0x5ac83a, 0x8ae04a, 0xe8302a], { speed: 4, up: 2, size: 0.14, gravity: 8, life: 0.8 });
  cam(hd(mayor).add(V(0.3, -0.1, lerp(4.6, 3.8, ease(k)))), hd(mayor).add(V(0, -0.2, 0)), 40); focusOn(hd(mayor)); });
// grandma walks over, closes her eyes, takes a bite
const clAt = () => wAt('closed', 49) - 0.1;
function granBite(t) { const [x, z] = Wd.PT[3]; const q = clamp((t - st('n11')) / (clAt() - st('n11'))); put(gran, lerp(x - 12, x + 2.4, q), 0, z + 0.6, q < 1 ? PI / 2 : -0.35, 'side', 'flat'); if (q < 1) walk(gran, t * 5, 0.4); assiSpot(t); setFace(assi, 'happy', 'smile');
  if (t > clAt()) { setFace(gran, 'closed', 'flat'); const b = clamp((t - wAt('bite', 51) + 0.2) / 0.6); const U = gran.userData; U.armR.rotation.x = lerp(-1.2, -2.3, ease(b)); U.armR.rotation.z = lerp(0, 0.45, ease(b)); const s = Wd.spoons[1]; s.position.copy(handOf(gran, 'armR')).add(V(0, 0.2, -0.2)); s.rotation.set(0.8, 0, 0); if (b > 0.9) setFace(gran, 'closed', 'o'); } }
S(() => st('n11') - 0.05, clAt, 'field', (t, k) => { granBite(t); cam(V(PP + 8, 4.6, 18), V(PP + 8, 2.8, 1.5), 46); focusOn(hd(gran)); });
S(clAt, () => st('n12') - 0.05, 'field', (t, k) => { granBite(t); cam(hd(gran).add(V(lerp(-1.6, -1.2, k), -0.1, lerp(4.2, 3.6, ease(k)))), hd(gran).add(V(0, -0.3, 0)), 40); focusOn(hd(gran)); });
// her eyes went huge
S(() => st('n12') - 0.05, () => st('n13') - 0.05, 'field', (t, k) => { granBite(t); setFace(gran, t > wAt('huge', 54) - 0.15 ? 'huge' : 'closed', 'o'); cam(hd(gran).add(V(-0.8, 0, lerp(2.8, 2.2, ease(k)))), hd(gran).add(V(0, 0.1, 0)), 38); focusOn(hd(gran)); });
// CHOCOLATE!
const CH = () => st('n13');
S(() => st('n13') - 0.05, () => st('g03') - 0.05, 'field', (t, k) => { granBite(t); setFace(gran, 'happy', 'big'); const U = gran.userData; U.armL.rotation.x = -2.9; U.armR.rotation.x = -2.9; U.armL.rotation.z = -0.5; U.armR.rotation.z = 0.5; gran.position.y = Math.abs(Math.sin((t - CH()) * 8)) * 0.8; sparkle(hd(gran), t, CH(), 14, 3);
  cam(hd(gran).add(V(-1.6, -0.5, lerp(5.8, 5.0, ease(k)))), hd(gran).add(V(0, -0.5, 0)), 42); focusOn(hd(gran)); });
// the whole town: Go! Go! Go!
S(() => st('g03') - 0.05, () => st('n14') - 0.05, 'field', (t, k) => { const [x, z] = Wd.PT[3]; [gran, mayor, mail, F[0], F[1], F[2], F[3]].forEach((a, i) => { put(a, x - 4.5 + i * 1.5, 0, z + 3.2 + (i % 2) * 1.3, PI, 'angry', 'grin'); yell(a, t, 'g03'); a.position.y = beat(t, 'g03') * 0.9; a.userData.armL.rotation.x = -PI + 0.3; a.userData.armR.rotation.x = -PI + 0.3; }); assiSpot(t); setFace(assi, 'wide', 'o');
  burst(V(x, 6, z + 3), 0.02, 14, 9, [0xffd23a, 0xff6ab8, 0x3ac8ff, 0x7ad84a], { speed: 5, up: 4, size: 0.18, gravity: 5, life: 1.2 }); cam(V(x + 7, 5.0, z - 5), V(x - 1, 3.6, z + 3.6), 48); focusOn(hd(mail)); });
// the best chocolate cake in the world
S(() => st('n14') - 0.05, () => wAt('he', 60.5) - 0.1, 'field', (t, k) => { const [x, z] = Wd.PT[3]; assiSpot(t); Wd.chefHat.visible = true; setFace(assi, 'smug', 'grin'); const U = assi.userData; U.armL.rotation.x = -2.0; U.armL.rotation.z = -0.9;
  for (let i = 1; i < 6; i++) { const s = Wd.swirls[i]; s.scale.setScalar(0.8); s.position.set(x - 1.9 + (i - 1) * 0.55, 2.4, z + 0.4 * (i % 2)); } sparkle(Wd.swirls[0].position.clone().add(V(0, 1.2, 0)), t, st('n14') + 0.1, 10, 2.2);
  cam(hd(assi).add(V(lerp(1.6, 1.0, k), 0.4, lerp(7.5, 6.5, ease(k)))), hd(assi).add(V(0, -1.0, 0)), 42); focusOn(hd(assi)); });
S(() => wAt('he', 60.5) - 0.1, () => st('n15') - 0.05, 'field', (t, k) => { const [x, z] = Wd.PT[3]; assiSpot(t); Wd.chefHat.visible = true; setFace(assi, 'smug', 'smirk'); [gran, mail, F[0], F[1], mayor].forEach((a, i) => { put(a, x - 3 + i * 1.5, 0, z + 2.6 + (i % 2), 0, 'happy', 'smile'); eat(a, t + i * 0.3, 'poop', 3); });
  cam(V(x + lerp(1, 0, ease(k)), 4.8, z + 12), V(x, 3.2, z + 3), 46); focusOn(hd(mail)); });
// now everybody eats poop — except one guy
const ex2 = () => wAt('except', 65.5) - 0.1;
S(() => st('n15') - 0.05, ex2, 'day', (t, k) => { eaters(t, 'poop'); [gran, mail].forEach((a, i) => { put(a, -19 + i * 2.5, SW, 12.0, 0.2 - i * 0.4, 'happy', 'smile'); idle(a, t); eat(a, t + i, 'poop', 3); }); cam(V(lerp(-22, -18, ease(k)), 5.0, 25), V(-13, 3.2, 10), 46); focusOn(V(-13, 3, 10)); });
function assiSad(t) { put(assi, Wd.BENCHX, SW, 9.2, 0, 'sad', 'frown'); sitOn(assi, SW - 0.35); eat(assi, t, 'salad', 1.4); }
S(ex2, () => st('g04') - 0.05, 'day', (t, k) => { assiSad(t); cam(V(Wd.BENCHX + lerp(1.0, 0.5, k), 3.8, lerp(17, 15.5, ease(k))), V(Wd.BENCHX, 3.4, 9.2), 42); focusOn(hd(assi)); });
const lastShot = (t, k) => { assiSad(t); yell(assi, t, 'g04'); const U = assi.userData; U.armR.rotation.x = -2.9; U.armR.rotation.z = 0.3; const h = hd(assi); cam(h.clone().add(V(lerp(0.6, 0.3, k), -0.2, lerp(4.8, 4.0, ease(k)))), h.clone().add(V(0, -0.3, 0)), 40); focusOn(h); };
S(() => st('g04') - 0.05, () => en('g04') + 0.4, 'day', lastShot);
S(() => en('g04') + 0.4, 999, 'day', (t, k) => lastShot(t, 1));
const END = 999;
const val = v => typeof v === 'function' ? v() : v;

// ---------------- light ----------------
let NIGHT_NOW = false, RIM = 1;
function light(mode, c, t) { NIGHT_NOW = false; Wd.setTime(false); RIM = 1; sun.castShadow = true;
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
  partsBegin(); hideAll(); BI = 0; SI = 1; DOF.focus = -1; DOF.amt = 1;
  let shot = SHOTS[SHOTS.length - 1]; for (const s of SHOTS) if (t >= val(s.t0) && t < val(s.t1)) { shot = s; break; }
  const k = clamp((t - val(shot.t0)) / Math.max(0.01, val(shot.t1) - val(shot.t0)));
  shot.fn(t, k);
  light(shot.mode, E.camTarget, t);
  for (const a of E.actors) applyFace(a, t);
  partsEnd();
  cinema(t, shot.mode); renderDOF();
  octx.setTransform(PR, 0, 0, PR, 0, 0); octx.globalAlpha = 1; octx.filter = 'contrast(1.16) saturate(1.1) brightness(0.98)'; octx.drawImage(glc, 0, 0, W, H); octx.filter = 'none';
  const vg = octx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.4)'); octx.fillStyle = vg; octx.fillRect(0, 0, W, H);
  for (const t0 of [st("n13")]) if (t >= t0 && t < t0 + 0.15) { octx.fillStyle = `rgba(255,230,150,${0.3 * (1 - (t - t0) / 0.15)})`; octx.fillRect(0, 0, W, H); }
  if (t < 0.3) { octx.fillStyle = `rgba(0,0,0,${1 - t / 0.3})`; octx.fillRect(0, 0, W, H); }
  drawCaption(t);
}
window.DBG = () => { const c = camera.position; const o = [[c.x, c.y, c.z].map(v => v.toFixed(1))]; for (const a of E.actors) if (a.position.y > -100) o.push([a.userData.o.shirt.toString(16), a.position.x.toFixed(1), a.position.y.toFixed(1), a.position.z.toFixed(1)]); return o; };
