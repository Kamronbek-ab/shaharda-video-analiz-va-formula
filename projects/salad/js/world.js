// World for "Everyone Eats Salad Except Assi": the street (bus stop, mailbox, strollers, Assi's table) and the picnic park.
import { glassM, THREE, scene, box, cyl, lam, std, canvasTex, glow, warmGlowT, glowTex, PI, V, mulberry32 } from './engine.js';
const R = mulberry32(77);
const tx = (w, h, f) => canvasTex(w, h, f);
export function plane(t, w, h, x, y, z, ry = 0, parent = scene, basicMat = false) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basicMat ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true }) : new THREE.MeshLambertMaterial({ map: t, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; }
function signTex(lines, bg, fg, w = 512, h = 192) { return tx(w, h, g => { g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 26); g.fill(); g.strokeStyle = fg; g.lineWidth = 6; g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([t, s, y]) => { g.font = `900 ${s}px MB`; g.fillText(t, w / 2, y); }); }); }
const glowM = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o < 1, opacity: o });
export const winOn = glowM(0xffc871), winDim = glowM(0x6a5a48);
const lit = []; // window meshes, switched between night (lit) and sunset (dim reflections)
export const glows = []; // porch / lamp glow sprites (night only)
const poolT = glowTex('rgba(255,200,120,.55)', 'rgba(255,170,80,.22)', 'rgba(255,150,60,0)');
export const pools = []; // fake light pools on the ground under lamps
function pool(x, z, s = 9) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: poolT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x, 0.06, z); scene.add(m); pools.push(m); return m; }

// ---------------- sky dome (two looks) ----------------
function skyTex(stops, stars) { return tx(64, 1024, g => { const gr = g.createLinearGradient(0, 0, 0, 1024); for (const [k, c] of stops) gr.addColorStop(k, c); g.fillStyle = gr; g.fillRect(0, 0, 64, 1024); if (stars) { const r = mulberry32(9); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; g.fillRect(r() * 64, r() * 440, 1, 1); } } }); }
export const nightSky = skyTex([[0, '#070c22'], [0.38, '#12204a'], [0.5, '#2a3c72'], [0.53, '#34446e'], [1, '#101626']], true);
export const duskSky = skyTex([[0, '#2c4a9a'], [0.3, '#6a78c0'], [0.44, '#f0a27a'], [0.5, '#ffd29a'], [0.53, '#f4b888'], [1, '#3a2a2a']], false);
export const dome = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 24), new THREE.MeshBasicMaterial({ map: nightSky, side: THREE.BackSide, fog: false, toneMapped: false }));
scene.add(dome);
export const moon = new THREE.Group(); scene.add(moon); moon.position.set(-120, 210, -520);
{ const m = new THREE.Mesh(new THREE.CircleGeometry(20, 40), new THREE.MeshBasicMaterial({ color: 0xfff8e8, fog: false, toneMapped: false })); moon.add(m); const g = glow(glowTex('rgba(255,250,235,.9)', 'rgba(200,220,255,.25)', 'rgba(150,180,255,0)'), 150, 0, 0, -1, moon, 0.9); g.material.fog = false; moon.lookAt(0, 0, 0); }
export const sunDisk = new THREE.Group(); scene.add(sunDisk); sunDisk.position.set(420, 40, -420);
{ const m = new THREE.Mesh(new THREE.CircleGeometry(26, 40), new THREE.MeshBasicMaterial({ color: 0xffe2a0, fog: false, toneMapped: false })); sunDisk.add(m); const g = glow(glowTex('rgba(255,236,190,.9)', 'rgba(255,170,90,.35)', 'rgba(255,140,60,0)'), 240, 0, 0, -1, sunDisk, 0.9); g.material.fog = false; sunDisk.lookAt(0, 0, 0); }

// ---------------- ground, road, sidewalk ----------------
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), lam(0x5f9a44)); g.rotation.x = -PI / 2; g.receiveShadow = true; scene.add(g); }
box(400, 0.2, 10, lam(0x34373f), 0, 0.05, 17); for (let x = -190; x < 190; x += 8) box(3.4, 0.05, 0.35, lam(0xf2d24a), x, 0.17, 17, scene, false);
box(400, 0.36, 4.4, lam(0xcfc9bd), 0, 0.18, 10.2); box(400, 0.42, 0.4, lam(0xb8b2a6), 0, 0.21, 12.3);

// ---------------- houses ----------------
const HC = [0xf3c7a6, 0x9fc9e6, 0xf6e08e, 0xbfe0a8, 0xeeb2c4, 0xcdbdec, 0xffd2a0, 0xa8d8d0];
const RC = [0x8a3a32, 0x34508a, 0x4a3a6a, 0x3a6a4a, 0x7a4a2a];
export function house(x, z, c, rc, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const w = o.w || 11, h = o.h || 7.5, d = 8;
  box(w, h, d, lam(c), 0, h / 2, 0, g); box(w + 0.4, 0.5, d + 0.4, lam(0xffffff), 0, 0.25, 0, g);
  const rm = lam(rc); for (const s of [-1, 1]) { const r = box(w + 1.2, 0.5, d / 2 / Math.cos(0.6) + 0.8, rm, 0, h + 1.35, s * d / 4, g); r.rotation.x = s * 0.6; }
  { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, 2.7); sh.lineTo(-w / 2, 0); const gm = new THREE.ExtrudeGeometry(sh, { depth: d - 0.6, bevelEnabled: false }); const m = new THREE.Mesh(gm, lam(c)); m.position.set(0, h, -(d - 0.6) / 2); m.castShadow = true; g.add(m); }
  box(1.2, 2.4, 1.2, lam(0x9a5a4a), w * 0.28, h + 2.6, -1.2, g);
  const dw = o.wide ? 8.4 : 2.2, dh = o.wide ? 4.6 : 3.8; box(dw, dh, 0.3, lam(o.door || 0x7a4a2a), 0, dh / 2 + 0.3, d / 2 + 0.05, g); if (o.wide) for (let y = 1.2; y < dh; y += 0.9) box(dw, 0.08, 0.34, lam(0x5a3a20), 0, y, d / 2 + 0.06, g, false); box(0.25, 0.25, 0.2, std(0xffd24a, 0.3, 0.8), 0.7, 2.1, d / 2 + 0.25, g, false);
  for (const s of (o.wide ? [] : [-1, 1])) { box(2.6, 2.6, 0.24, lam(0xffffff), s * w * 0.3, 4.6, d / 2 + 0.02, g); const win = box(2.1, 2.1, 0.12, winOn, s * w * 0.3, 4.6, d / 2 + 0.14, g, false); lit.push(win); box(0.14, 2.1, 0.08, lam(0xffffff), s * w * 0.3, 4.6, d / 2 + 0.22, g, false); box(2.1, 0.14, 0.08, lam(0xffffff), s * w * 0.3, 4.6, d / 2 + 0.22, g, false); }
  if (h > 7) { const win = box(1.6, 1.6, 0.12, winOn, -w * 0.3, h + 1.0, d / 2 + 0.14 - 0.0, g, false); lit.push(win); }
  box(4, 0.5, 2, lam(0xd8d0c0), 0, 0.25, d / 2 + 1, g); // porch step
  const pl = box(0.4, 0.5, 0.3, glowM(0xffe2a0), 1.7, 4.4, d / 2 + 0.2, g, false); glows.push(glow(warmGlowT, 3.2, 1.7, 4.4, d / 2 + 0.6, g, 0.9));
  return g;
}
export const HOUSE_X = [-108, -90, -72, -54, -36, -18, 0, 18, 36, 90, 108];
HOUSE_X.forEach((x, i) => house(x, -6, HC[i % HC.length], RC[i % RC.length], { h: i % 3 === 1 ? 7.8 : 7.2, door: [0x7a4a2a, 0x2a5aa8, 0xc83a3a, 0x3a8a5a][i % 4] }));
export const GX = 54; // the clock tower; the town hall is at x 72
// fences, bushes, trees
const white = lam(0xf4f4f0);
function fence(x0, x1, z, gap) { for (let x = x0; x <= x1 + 0.01; x += 1.2) { if (gap && Math.abs(x - gap) < 1.7) continue; box(0.28, 1.5, 0.22, white, x, 0.75, z, scene, false); } for (const [a, b] of gap ? [[x0, gap - 1.7], [gap + 1.7, x1]] : [[x0, x1]]) { box(b - a, 0.2, 0.14, white, (a + b) / 2, 1.05, z, scene, false); box(b - a, 0.2, 0.14, white, (a + b) / 2, 0.5, z, scene, false); } }
for (const x of HOUSE_X) { fence(x - 8, x - 2.2, 6.0); fence(x + 2.2, x + 8, 6.0); box(2.6, 0.12, 8, lam(0xd8d0c0), x, 0.07, 3.0, scene, false); }
export function bush(x, z, s = 1, c = 0x3f8a3a) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); for (const [dx, dy, dz, r] of [[0, 0.9, 0, 1.15], [0.9, 0.75, 0.2, 0.9], [-0.9, 0.7, 0.1, 0.85], [0.2, 1.5, -0.2, 0.8]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r * s, 16, 12), lam(c)); m.position.set(dx * s, dy * s, dz * s); m.castShadow = true; m.receiveShadow = true; g.add(m); } return g; }
export function tree(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); cyl(0.4 * s, 0.55 * s, 4.6 * s, lam(0x7a5230), 0, 2.3 * s, 0, g); for (const [dx, dy, dz, r] of [[0, 6.2, 0, 2.6], [1.6, 5.2, 0.6, 1.9], [-1.5, 5.4, -0.4, 1.9], [0.2, 7.6, 0.2, 1.8]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r * s, 18, 14), lam([0x3f9a3a, 0x4aa844, 0x368a34][Math.floor(R() * 3)])); m.position.set(dx * s, dy * s, dz * s); m.castShadow = true; g.add(m); } return g; }
for (const x of HOUSE_X) { bush(x - 4.6, 4.4, 0.8); bush(x + 4.8, 4.2, 0.75, 0x4a9a40); }
for (const x of [-99, -63, -27, 9, 27, 81, 99]) tree(x, -1.5, 1.0);
for (const x of [-117, -45, 117]) tree(x, 0.5, 0.85);
// street lamps with light pools
export const LAMP_X = [-84, -60, -36, -12, 6, 30, 48, 66, 90];
for (const x of LAMP_X) { cyl(0.14, 0.2, 8.4, lam(0x2a2d36), x, 4.2, 12.0); box(1.6, 0.18, 0.18, lam(0x2a2d36), x - 0.7, 8.3, 12.0, scene, false); box(0.9, 0.5, 0.9, glowM(0xfff0c8), x - 1.4, 8.0, 12.0, scene, false); glows.push(glow(warmGlowT, 7, x - 1.4, 7.9, 12.0, scene, 0.95)); pool(x - 1.4, 11.5, 11); }
// background: hills and far houses with lit windows
const hillM = lam(0x2f5a34);
for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(70 + R() * 30, 24, 16), hillM); m.position.set(-280 + i * 72, -40 + R() * 12, -190 - R() * 40); m.scale.y = 0.55; scene.add(m); }
for (let i = 0; i < 26; i++) { const x = -160 + i * 13 + R() * 4, z = -60 - R() * 20, c = HC[i % HC.length]; box(8, 6, 6, lam(c), x, 3, z); const r = box(8.8, 0.5, 4.4, lam(RC[i % RC.length]), x, 6.8, z + 1.2); r.rotation.x = 0.55; const r2 = box(8.8, 0.5, 4.4, lam(RC[i % RC.length]), x, 6.8, z - 1.2); r2.rotation.x = -0.55; const w = box(1.4, 1.4, 0.1, winOn, x - 2, 3.6, z + 3.06, scene, false); lit.push(w); if (i % 2) { const w2 = box(1.4, 1.4, 0.1, winOn, x + 2, 3.6, z + 3.06, scene, false); lit.push(w2); } }
for (let i = 0; i < 12; i++) tree(-150 + i * 26 + R() * 6, -38 - R() * 8, 0.9 + R() * 0.3);
// across the road
for (let i = 0; i < 9; i++) { const x = -96 + i * 24; house(x, 34, HC[(i + 3) % HC.length], RC[(i + 2) % RC.length], { h: 7.2 }).rotation.y = PI; tree(x + 12, 27, 0.9); }
export function setTime(night) { _setTime(night); }
function _setTime(night) { for (const w of lit) w.material = night ? winOn : winDim; for (const g of glows) g.visible = night; for (const p of pools) p.visible = night; dome.material.map = night ? nightSky : duskSky; dome.material.needsUpdate = true; moon.visible = night; sunDisk.visible = !night; }



const purpleGlowT = glowTex('rgba(240,200,255,1)', 'rgba(170,80,255,.45)', 'rgba(120,40,220,0)');
export { purpleGlowT };
export const purpleM = new THREE.MeshBasicMaterial({ color: 0xb45aff, toneMapped: false });
const dk = lam(0x2a2d36);

// ---------------- street props ----------------
export const BSX = -30, MBX = 8, STX = 22, BENCHX = 40;
// bus stop shelter
{ const g = new THREE.Group(); g.position.set(BSX, 0.36, 8.6); scene.add(g); const m = lam(0x2a5aa8); for (const x of [-3, 3]) box(0.25, 4.6, 0.25, m, x, 2.3, 0, g); box(6.6, 0.3, 2.4, m, 0, 4.7, 0.6, g); const gl = box(6.0, 3.2, 0.1, glassM, 0, 2.6, -0.6, g, false); box(4.6, 0.25, 0.9, lam(0x8a5a3a), 0, 1.3, -0.1, g);
  const s = plane(signTex([['BUS STOP', 70, 96]], '#ffd23a', '#1a2a5a'), 2.6, 1.0, 3.8, 5.6, 0.9, 0, g); cyl(0.08, 0.08, 5.6, dk, 3.8, 2.8, 0.85, g); }
// mailbox
export const mailbox = new THREE.Group(); mailbox.position.set(MBX, 0.36, 11.4); scene.add(mailbox);
{ const m = lam(0x2a4fd0); box(1.6, 1.9, 1.4, m, 0, 1.6, 0, mailbox); const top = cyl(0.8, 0.8, 1.4, m, 0, 2.55, 0, mailbox, 20); top.rotation.x = PI / 2; box(0.9, 0.12, 0.05, lam(0x1a1a1a), 0, 2.1, 0.72, mailbox, false); box(0.3, 0.7, 0.3, dk, 0.4, 0.35, 0, mailbox); box(0.3, 0.7, 0.3, dk, -0.4, 0.35, 0, mailbox);
  plane(signTex([['MAIL', 90, 96]], '#2a4fd0', '#ffffff', 256, 192), 1.0, 0.75, 0, 1.4, 0.71, 0, mailbox); }
// strollers with a pull-up bar on top
export const strollers = [];
for (let i = 0; i < 2; i++) { const g = new THREE.Group(); g.position.set(STX + i * 4.6, 0.36, 10.4); scene.add(g); strollers.push(g); const c = [0xf26aa0, 0x2ab0c8][i];
  box(2.4, 1.2, 1.6, lam(c), 0, 1.6, 0, g); const hood = box(1.2, 1.3, 1.7, lam(c), -0.7, 2.6, 0, g); for (const [x, z] of [[-0.9, -0.7], [0.9, -0.7], [-0.9, 0.7], [0.9, 0.7]]) { const w = cyl(0.42, 0.42, 0.2, lam(0x2a2a2a), x, 0.42, z, g, 14); w.rotation.x = PI / 2; }
  for (const x of [1.3, 3.1]) box(0.16, 3.9, 0.16, lam(0xd8d8d8), x, 1.95, 0, g, false); const bar = cyl(0.09, 0.09, 2.0, std(0xe8e8e8, 0.3, 0.8), 2.2, 3.9, 0, g, 10); bar.rotation.z = PI / 2; }
export const STROLL_BAR = i => V(STX + i * 4.6 + 2.2, 0.36 + 3.9, 10.4);
// Huss's bench
{ const g = new THREE.Group(); g.position.set(BENCHX, 0.36, 9.2); scene.add(g); box(3.6, 0.35, 1.4, lam(0x2a2a2a), 0, 1.3, 0, g); for (const x of [-1.4, 1.4]) box(0.3, 1.2, 1.2, dk, x, 0.6, 0, g); }
// dumbbells (two for the narrator, one big one for Huss)
function dumbbell(s = 1) { const g = new THREE.Group(); scene.add(g); const r = cyl(0.1 * s, 0.1 * s, 1.3 * s, std(0xb8b8b8, 0.3, 0.9), 0, 0, 0, g, 10); r.rotation.z = PI / 2; for (const x of [-0.55, 0.55]) { const p = cyl(0.42 * s, 0.42 * s, 0.26 * s, lam(0x1a1a1a), x * s, 0, 0, g, 16); p.rotation.z = PI / 2; } return g; }
export const bells = [dumbbell(1.6), dumbbell(1.6), dumbbell(2.0)];
for (const b of bells) b.position.y = -100;

// ---------------- food props ----------------
const leafM = [lam(0x5ac83a), lam(0x3aa02a), lam(0x8ae04a)], tomM = lam(0xe8302a), bowlM = lam(0xffffff);
function saladBowl() { const g = new THREE.Group(); scene.add(g); g.position.y = -100; cyl(0.75, 0.45, 0.5, bowlM, 0, 0.25, 0, g, 16);
  const r = mulberry32(5); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.26 + r() * 0.1, 7, 5), leafM[i % 3]); m.scale.y = 0.5; m.position.set((r() - 0.5) * 0.9, 0.55 + r() * 0.12, (r() - 0.5) * 0.9); g.add(m); }
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), tomM); m.position.set((r() - 0.5) * 0.7, 0.7, (r() - 0.5) * 0.7); g.add(m); } return g; }
export const bowls = []; for (let i = 0; i < 12; i++) bowls.push(saladBowl());
const chocM = std(0x6a3a1e, 0.45, 0), chocM2 = std(0x7a4626, 0.45, 0);
function swirl(s = 1, cherry = true) { const g = new THREE.Group(); scene.add(g); g.position.y = -100; cyl(1.0, 1.0, 0.1, bowlM, 0, 0.05, 0, g, 20);
  const rs = [[0.8, 0.28], [0.62, 0.26], [0.44, 0.22], [0.26, 0.18]]; let y = 0.32; rs.forEach(([R2, r], i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R2 * 0.75, r, 10, 24), i % 2 ? chocM2 : chocM); m.rotation.x = PI / 2; m.position.y = y; m.castShadow = true; g.add(m); y += r * 1.35; });
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 12), chocM); tip.position.y = y + 0.05; g.add(tip);
  const ch = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), std(0xe8102a, 0.25, 0)); ch.position.y = y + 0.35; g.add(ch); ch.visible = cherry; g.userData.cherry = ch; g.userData.cherryY = ch.position.y; g.scale.setScalar(s); return g; }
export const swirls = []; for (let i = 0; i < 12; i++) swirls.push(swirl(i === 0 ? 1.4 : 0.8));
export const spoons = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); scene.add(g); g.position.y = -100; box(0.08, 0.9, 0.08, lam(0xd8d8e0), 0, 0, 0, g, false); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 6), lam(0xd8d8e0)); b.scale.set(1, 1.3, 0.4); b.position.y = 0.55; g.add(b); spoons.push(g); }
export const cups = []; for (let i = 0; i < 2; i++) { const g = new THREE.Group(); scene.add(g); g.position.y = -100; cyl(0.28, 0.22, 0.75, new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }), 0, 0.37, 0, g, 12); cyl(0.25, 0.2, 0.6, lam(0x7ad84a), 0, 0.32, 0, g, 12); const s2 = box(0.06, 0.8, 0.06, lam(0xff5a9a), 0.08, 0.9, 0, g, false); s2.rotation.z = -0.2; cups.push(g); }
export const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), leafM[0]); leaf.scale.set(1, 0.25, 0.7); scene.add(leaf); leaf.position.y = -100;
// flies
const flyT = tx(64, 64, g => { g.fillStyle = 'rgba(220,240,255,.85)'; g.beginPath(); g.ellipse(20, 20, 14, 9, -0.5, 0, PI * 2); g.ellipse(44, 20, 14, 9, 0.5, 0, PI * 2); g.fill(); g.fillStyle = '#1a1a1a'; g.beginPath(); g.ellipse(32, 36, 10, 13, 0, 0, PI * 2); g.fill(); });
export const flies = []; for (let i = 0; i < 9; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: flyT, transparent: true, depthWrite: false })); m.visible = false; m.scale.setScalar(0.45); scene.add(m); flies.push(m); }
// stink lines
const stinkT = tx(64, 128, g => { g.strokeStyle = 'rgba(140,200,60,.9)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); for (let y = 120; y > 8; y -= 4) g.lineTo(32 + Math.sin(y / 14) * 14, y); g.stroke(); });
export const stinks = []; for (let i = 0; i < 6; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: stinkT, transparent: true, depthWrite: false })); m.visible = false; m.scale.set(0.8, 1.6, 1); scene.add(m); stinks.push(m); }
// sparkles
const spT = tx(64, 64, g => { g.fillStyle = '#fff6b0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 9 : 30; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill(); });
export const sparks = []; for (let i = 0; i < 14; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: spT, transparent: true, depthWrite: false, toneMapped: false })); m.visible = false; scene.add(m); sparks.push(m); }
// chef hat for the reveal
export const chefHat = new THREE.Group(); { const m = lam(0xffffff); box(1.25, 0.35, 1.25, m, 0, 0.9, 0, chefHat); const p = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 10), m); p.scale.y = 0.8; p.position.y = 1.55; chefHat.add(p); }
// Assi's little table on the sidewalk
export const ATX = 52, ATZ = 8.6;
function table(x, z, w = 3, d = 2, cloth = null, par = scene) { const g = new THREE.Group(); g.position.set(x, 0, z); par.add(g); box(w, 0.2, d, cloth || lam(0x9a6a3a), 0, 2.3, 0, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.2, 2.3, 0.2, lam(0x7a5030), sx * (w / 2 - 0.2), 1.15, sz * (d / 2 - 0.2), g); return g; }
table(ATX, ATZ, 2.6, 1.8, lam(0xfff0c8)).position.y = 0.36;
// the picnic park
export const PP = 300;
const checkT = tx(128, 128, g => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#ffffff' : '#e8403a'; g.fillRect(i * 16, j * 16, 16, 16); } });
const clothM = new THREE.MeshLambertMaterial({ map: checkT });
export const PT = [[PP - 10, -4], [PP - 2, -8], [PP + 6, -4], [PP + 14, 2]];
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(160, 90), lam(0x62b252)); f.rotation.x = -PI / 2; f.position.set(PP, 0.03, 0); f.receiveShadow = true; scene.add(f);
  for (const [x, z] of PT) table(x, z, 4.4, 2.4, clothM);
  for (const [x, z, s] of [[-30, -22, 1.3], [-16, -26, 1.1], [2, -28, 1.4], [20, -24, 1.2], [36, -18, 1.3], [-36, -6, 1.1], [40, 4, 1.2], [-26, 16, 1], [30, 20, 1.1]]) tree(PP + x, z, s);
  for (const x of [-8, 8]) cyl(0.2, 0.2, 7, lam(0x8a5a3a), PP + x + 2, 3.5, -14, scene, 8);
  plane(signTex([['GREAT TOWN PICNIC', 62, 96]], '#ffd23a', '#c83a2a', 768, 192), 14, 3.5, PP + 2, 6.4, -13.9, 0); }
