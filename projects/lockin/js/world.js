// World for "Nobody Locks In Except Me": the street, the clock tower with its speaker, the town hall, a classroom, a bus roundabout, the fire station, the chess club and the mayor's office.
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

// ---------------- the clock tower (street, x = GX) ----------------
export const tower = new THREE.Group(); tower.position.set(GX, 0, -6); scene.add(tower);
export const clockHands = []; export const belfryGlow = [];
export const SPK = V(GX, 29.2, -5.2); // speaker mouth (world)
{ const brick = lam(0xb8644a), trim = lam(0xf0e2c8), roofM = lam(0x3a2a4a);
  box(9, 26, 9, brick, 0, 13, 0, tower); box(9.8, 0.8, 9.8, trim, 0, 0.4, 0, tower); for (const y of [8.5, 17.5, 26]) box(9.6, 0.6, 9.6, trim, 0, y, 0, tower);
  for (const y of [4, 12]) for (const sx of [-1, 1]) { box(1.4, 2.4, 0.2, lam(0x2a2030), sx * 2.2, y, 4.55, tower, false); }
  box(3, 4.6, 0.3, lam(0x5a3a2a), 0, 2.3, 4.55, tower);
  // clock
  const ct = tx(512, 512, g => { g.fillStyle = '#f8f0dc'; g.beginPath(); g.arc(256, 256, 240, 0, PI * 2); g.fill(); g.lineWidth = 18; g.strokeStyle = '#3a2a1a'; g.stroke(); g.fillStyle = '#3a2a1a'; g.font = '900 64px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = -PI / 2 + i * PI / 6; g.fillText(String(i), 256 + Math.cos(a) * 180, 256 + Math.sin(a) * 180); } });
  const cf = new THREE.Mesh(new THREE.CircleGeometry(3.4, 48), new THREE.MeshLambertMaterial({ map: ct })); cf.position.set(0, 22, 4.62); tower.add(cf);
  for (const [l, w] of [[2.0, 0.28], [2.8, 0.18]]) { const h = new THREE.Group(); h.position.set(0, 22, 4.72); tower.add(h); box(w, l, 0.08, lam(0x1a1210), 0, l / 2 - 0.2, 0, h, false); clockHands.push(h); }
  // belfry: open sides, four pillars, the speaker inside
  box(9.4, 0.5, 9.4, trim, 0, 26.4, 0, tower); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(1.3, 6, 1.3, brick, sx * 3.9, 29.4, sz * 3.9, tower);
  box(9.6, 0.8, 9.6, trim, 0, 32.6, 0, tower); const rf = new THREE.Mesh(new THREE.ConeGeometry(7.2, 7, 4), roofM); rf.rotation.y = PI / 4; rf.position.y = 36.5; tower.add(rf); rf.castShadow = true;
  box(8, 0.3, 8, lam(0x4a3a30), 0, 26.7, 0, tower, false);
  const sp = new THREE.Group(); sp.position.set(0, 29.2, 0.6); tower.add(sp);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 1.0, 2.6, 32, 1, true), std(0x2a2a32, 0.4, 0.6, { side: THREE.DoubleSide })); cone.rotation.x = PI / 2; cone.position.z = 1.0; sp.add(cone);
  cyl(1.4, 1.4, 1.8, std(0x3a3a44, 0.4, 0.6), 0, 0, -0.9, sp, 24).rotation.x = PI / 2;
  const inner = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), lam(0x0a0a0e)); inner.position.z = -0.1; sp.add(inner);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.95, 0.16, 8, 40), purpleM); ring.position.z = 2.3; sp.add(ring); belfryGlow.push(ring);
  const gl = glow(purpleGlowT, 4.5, 0, 0, 2.4, sp, 0.0); belfryGlow.push(gl);
  box(1.6, 3.4, 1.6, dk, 0, -2.0, -0.6, sp);
  // ladder on the right side
  for (const dz of [-0.45, 0.45]) box(0.16, 26.6, 0.16, lam(0x6a6a72), 4.7, 13.3, 2.6 + dz, tower, false); for (let y = 0.8; y < 26.5; y += 0.8) box(0.12, 0.12, 0.9, lam(0x6a6a72), 4.7, y, 2.6, tower, false);
}
// cable: speaker → down the tower → the town hall window
export const TH = 72;
{ const pts = [V(GX + 0.5, 27.2, -6.8), V(GX + 3.5, 26.6, -6.8), V(GX + 4.6, 20, -6.5), V(GX + 4.7, 12, -5.5), V(GX + 8, 10.5, -3.4), V(TH - 6.6, 8.6, -2.5), V(TH - 5.2, 5.4, -1.5)];
  const c = new THREE.CatmullRomCurve3(pts); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 80, 0.16, 8), new THREE.MeshStandardMaterial({ color: 0x2a2232, emissive: 0x7a3ad8, emissiveIntensity: 0.55, roughness: 0.5 })); m.castShadow = true; scene.add(m); }
export const cablePts = [V(GX + 0.5, 27.2, -6.8), V(GX + 4.6, 20, -6.5), V(GX + 4.7, 12, -5.5), V(GX + 8, 10.5, -3.4), V(TH - 5.2, 5.4, -1.5)];

// ---------------- the town hall ----------------
{ const g = new THREE.Group(); g.position.set(TH, 0, -6); scene.add(g); const wm = lam(0xe8e0d0), cm = lam(0xf8f4ea);
  box(15, 10, 8, wm, 0, 5, 0, g); box(15.8, 0.6, 8.8, cm, 0, 0.3, 0, g); box(16, 0.9, 9, lam(0x5a4a6a), 0, 10.4, 0, g);
  const tri = new THREE.Shape(); tri.moveTo(-8, 0); tri.lineTo(8, 0); tri.lineTo(0, 3.2); tri.lineTo(-8, 0); const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.2, bevelEnabled: false }), cm); pm.position.set(0, 10.8, 3.6); g.add(pm);
  for (const x of [-5.6, -2.8, 2.8, 5.6]) cyl(0.45, 0.5, 9.4, cm, x, 5, 4.9, g, 14);
  box(2.8, 4.4, 0.3, lam(0x4a2a1a), 0, 2.5, 4.05, g);
  for (const x of [-5.6, -2.8, 2.8, 5.6]) for (const y of [3.2, 7.4]) { const w = box(1.5, 2.2, 0.12, winOn, x, y, 4.06, g, false); lit.push(w); }
  const st = signTex([['TOWN HALL', 62, 66], ['MAYOR', 46, 140]], '#2a1a3a', '#f0d8a0', 512, 192); plane(st, 6.4, 2.4, 0, 12.0, 4.85, 0, g, true);
  box(1.6, 2.2, 0.3, lam(0x1a1a22), -6.6, 5.4, 4.06, g, false); // the window the cable goes into (open, dark)
}

// ---------------- musical notes floating from the tower ----------------
const noteTex = ch => tx(128, 128, g => { g.shadowColor = 'rgba(190,110,255,1)'; g.shadowBlur = 18; g.fillStyle = '#f4e2ff'; g.font = '900 96px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 70); });
const NT = [noteTex('\u266A'), noteTex('\u266B'), noteTex('\u2669')];
export const notes = []; for (let i = 0; i < 40; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: NT[i % 3], transparent: true, depthWrite: false, toneMapped: false })); m.visible = false; scene.add(m); notes.push(m); }

// ---------------- classroom (CX) ----------------
export const CX = 400;
export const boardM = new THREE.MeshLambertMaterial();
export function boardTex(lineDown) { return tx(1024, 512, g => { g.fillStyle = '#23402e'; g.fillRect(0, 0, 1024, 512); g.strokeStyle = '#7a5a3a'; g.lineWidth = 24; g.strokeRect(0, 0, 1024, 512); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '700 110px MB'; g.textBaseline = 'middle'; g.fillText('2 + 2 =', 120, 170);
  g.font = '700 46px MB'; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText('Today: FOCUS', 120, 330); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(620, 160); g.lineTo(620 + 40 * lineDown, 160 + 300 * lineDown); g.stroke(); }); }
boardM.map = boardTex(0);
export const desks = [];
{ const wall = lam(0xe8dcc0), fl = lam(0xb88a5a);
  box(24, 0.3, 18, fl, CX, 0.15, 0); box(24, 12, 0.4, wall, CX, 6, -9); box(0.4, 12, 18, wall, CX - 12, 6, 0); box(0.4, 12, 18, wall, CX + 12, 6, 0); box(24, 0.4, 18, lam(0xf4ece0), CX, 12, 0);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), boardM); b.position.set(CX - 1, 6.2, -8.75); scene.add(b); box(12.6, 0.3, 0.5, lam(0x7a5a3a), CX - 1, 3.1, -8.6);
  for (const z of [-3, 3]) { box(0.2, 4.2, 3.6, lam(0x9ad0ff), CX - 11.75, 6.4, z, scene, false); }
  box(4.4, 2.8, 2.2, lam(0x8a5a3a), CX + 5.5, 1.4, -5.4); // teacher's desk
  const ck = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), lam(0xffffff)); ck.position.set(CX + 7.5, 9.6, -8.75); scene.add(ck);
  for (const row of [0, 1]) for (const col of [0, 1, 2]) { const x = CX - 6 + col * 5, z = 1 + row * 4.5; box(3.0, 0.25, 2.0, lam(0xd8a86a), x, 2.4, z - 0.9); for (const sx of [-1, 1]) box(0.2, 2.3, 0.2, dk, x + sx * 1.3, 1.2, z - 0.9, scene, false); box(1.6, 0.25, 1.6, lam(0x3a6ad8), x, 1.5, z + 0.7); desks.push(V(x, 0.3, z + 0.7)); }
}
export const zzz = []; { const zt = tx(128, 128, g => { g.fillStyle = '#ffffff'; g.strokeStyle = '#2a2a3a'; g.lineWidth = 8; g.font = '900 100px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('Z', 64, 68); g.fillText('Z', 64, 68); });
  for (let i = 0; i < 3; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: zt, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); zzz.push(m); } }
export const chalk = box(0.12, 0.12, 0.4, lam(0xffffff), 0, -100, 0, scene, false);

// ---------------- bus roundabout (PX) ----------------
export const PX = -400, PZ = 0;
{ const a = new THREE.Mesh(new THREE.CircleGeometry(19, 64), lam(0x34373f)); a.rotation.x = -PI / 2; a.position.set(PX, 0.04, PZ); a.receiveShadow = true; scene.add(a);
  cyl(5, 5, 0.6, lam(0xd8d0c0), PX, 0.3, PZ, scene, 40); const gr = cyl(4.6, 4.6, 0.7, lam(0x5f9a44), PX, 0.35, PZ, scene, 40); bush(PX - 1.5, PZ - 1.5, 0.8); bush(PX + 2, PZ + 1, 0.7, 0x4a9a40);
  cyl(0.15, 0.15, 6.5, lam(0x8a8a92), PX + 1.2, 3.3, PZ + 2.6, scene, 8);
  const sg = signTex([['SCHOOL  \u2192', 70, 96]], '#1a5a2a', '#ffffff', 512, 192); const p1 = plane(sg, 3.6, 1.35, PX + 1.2, 6.0, PZ + 2.75, 0); const p2 = plane(sg, 3.6, 1.35, PX + 1.2, 6.0, PZ + 2.45, PI);
  for (let i = 0; i < 6; i++) { const ang = i * PI / 3 + 0.4; house(PX + Math.cos(ang) * 34, PZ + Math.sin(ang) * 34, HC[i % HC.length], RC[i % RC.length], { h: 7.2 }).rotation.y = -ang - PI / 2; tree(PX + Math.cos(ang + 0.5) * 30, PZ + Math.sin(ang + 0.5) * 30, 1); }
}
export const bus = new THREE.Group(); scene.add(bus);
export const busInner = new THREE.Group(); bus.add(busInner);
{ const y = lam(0xffc61a), wh = lam(0xf4f4f0), bk = lam(0x1a1a1a); // long axis along x, front at +x
  box(16, 0.6, 6, dk, 0, 1.1, 0, bus); box(16.2, 0.5, 6.2, y, 0, 7.4, 0, bus);
  for (const sz of [-1, 1]) { box(16, 2.4, 0.3, y, 0, 2.6, sz * 2.9, bus); box(16, 0.9, 0.3, y, 0, 6.7, sz * 2.9, bus); for (let x = -7.8; x <= 8; x += 2.6) box(0.4, 3.4, 0.32, y, x, 4.9, sz * 2.9, bus); box(16.1, 0.22, 0.34, bk, 0, 3.0, sz * 2.92, bus, false); }
  box(0.3, 2.4, 6, y, 8, 2.6, 0, bus); box(0.3, 0.9, 6, y, 8, 6.7, 0, bus); for (const z of [-2.8, 0, 2.8]) box(0.32, 3.4, 0.35, y, 8, 4.9, z, bus); // open windscreen
  box(0.3, 6.8, 6, y, -8, 4.2, 0, bus); box(1.6, 1.4, 6.2, y, 8.6, 1.9, 0, bus); // back, bonnet
  for (const z of [-1.9, 1.9]) box(0.2, 0.7, 1.0, glowM(0xfff4c8), 9.45, 2.2, z, bus, false);
  for (const x of [-5.5, 5.5]) for (const z of [-3.05, 3.05]) { const w = cyl(1.1, 1.1, 0.7, bk, x, 1.1, z, bus, 18); w.rotation.x = PI / 2; const h = cyl(0.5, 0.5, 0.74, lam(0xb8b8b8), x, 1.1, z, bus, 12); h.rotation.x = PI / 2; }
  const tg = tx(512, 96, g => { g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#ffc61a'; g.font = '900 60px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SCHOOL BUS', 256, 50); });
  plane(tg, 5, 0.9, -1.5, 6.7, 3.08, 0, bus, true);
  for (let x = -6.5; x < 5; x += 2.4) for (const z of [-1.6, 1.6]) { box(1.2, 0.9, 1.9, lam(0x3a6ad8), x, 2.1, z, busInner); box(0.3, 1.6, 1.9, lam(0x2a4aa8), x - 0.6, 2.9, z, busInner); }
  const sw = cyl(0.6, 0.6, 0.12, bk, 6.6, 3.9, -1.4, bus, 18); sw.rotation.z = PI / 2 - 0.5; }

// ---------------- fire station (FX) ----------------
export const FX = -470, FZ = -6;
export const flames = [], smoke = [];
{ const g = new THREE.Group(); g.position.set(FX, 0, FZ); scene.add(g); const rd = lam(0xc8302a), wm = lam(0xf0e8e0);
  box(18, 10, 9, rd, 0, 5, 0, g); box(18.8, 0.8, 9.8, wm, 0, 10.2, 0, g); box(18.6, 0.6, 9.6, wm, 0, 0.3, 0, g);
  box(7, 6.4, 0.3, lam(0x2a2a30), -3.6, 3.5, 4.55, g, false); for (let y = 1.4; y < 6.4; y += 1) box(7, 0.08, 0.34, lam(0x4a4a52), -3.6, y, 4.56, g, false);
  for (const x of [3.4, 6.6]) { const w = box(2.2, 2.2, 0.12, winOn, x, 6.6, 4.56, g, false); lit.push(w); }
  const st = signTex([['FIRE STATION', 66, 96]], '#fff4e8', '#c8302a', 512, 192); plane(st, 8, 2.6, 0, 8.6, 4.66, 0, g, true);
  // bench in front
  box(6, 0.4, 1.6, lam(0x8a5a3a), 3.4, 1.5, 7.8, g); for (const sx of [-1, 1]) box(0.3, 1.3, 1.4, dk, 3.4 + sx * 2.6, 0.65, 7.8, g, false); box(6, 1.6, 0.3, lam(0x8a5a3a), 3.4, 2.5, 7.0, g);
  const fm = [new THREE.MeshBasicMaterial({ color: 0xff7a1a, toneMapped: false, transparent: true, opacity: 0.95 }), new THREE.MeshBasicMaterial({ color: 0xffd23a, toneMapped: false, transparent: true, opacity: 0.95 })];
  for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.9 + (i % 3) * 0.3, 3.2 + (i % 4) * 0.8, 8), fm[i % 2]); f.position.set(-7.5 + i * 1.15, 12.2, -1 + (i % 3) * 1.2); g.add(f); flames.push(f); }
  for (let i = 0; i < 4; i++) { const gl = glow(glowTex('rgba(255,220,140,.95)', 'rgba(255,120,30,.45)', 'rgba(255,60,0,0)'), 10, -6 + i * 4, 12.5, 1, g, 0.8); flames.push(gl); }
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshLambertMaterial({ color: 0x4a4a50, transparent: true, opacity: 0.6, depthWrite: false })); g.add(m); smoke.push(m); }
  house(FX - 20, FZ, HC[2], RC[1], { h: 7.2 }); house(FX + 21, FZ, HC[5], RC[3], { h: 7.8 }); tree(FX - 32, FZ + 3); tree(FX + 32, FZ + 2);
  box(80, 0.2, 10, lam(0x34373f), FX, 0.05, FZ + 22); }
export const phones = []; export const catTex = tx(256, 448, g => { g.fillStyle = '#ffe9d0'; g.fillRect(0, 0, 256, 448); g.fillStyle = '#f0a040'; g.beginPath(); g.ellipse(128, 250, 90, 80, 0, 0, PI * 2); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 80, 200); g.lineTo(128 + s * 70, 120); g.lineTo(128 + s * 25, 180); g.fill(); }
  g.fillStyle = '#1a1a1a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 34, 240, 12, 18, 0, 0, PI * 2); g.fill(); } g.beginPath(); g.moveTo(118, 272); g.lineTo(138, 272); g.lineTo(128, 284); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 4; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(128 + s * 30, 285); g.lineTo(128 + s * 100, 280 + k * 14); g.stroke(); }
  g.fillStyle = '#e8402a'; g.beginPath(); g.arc(128, 400, 26, 0, PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(120, 388); g.lineTo(120, 412); g.lineTo(140, 400); g.fill(); g.fillStyle = '#1a1a1a'; g.font = '900 30px MB'; g.textAlign = 'center'; g.fillText('LOL CAT #47', 128, 70); });
for (let i = 0; i < 6; i++) { const p = new THREE.Group(); scene.add(p); box(0.42, 0.74, 0.06, lam(0x1a1a1e), 0, 0, 0, p, false); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.64), new THREE.MeshBasicMaterial({ map: catTex, toneMapped: false })); sc.position.z = 0.035; p.add(sc); p.visible = false; phones.push(p); }

// ---------------- chess club (KX) ----------------
export const KX = 470;
{ const wall = lam(0xcfd8e8); box(20, 0.3, 16, lam(0x6a5a8a), KX, 0.15, 0); box(20, 11, 0.4, wall, KX, 5.5, -8); box(0.4, 11, 16, wall, KX - 10, 5.5, 0); box(0.4, 11, 16, wall, KX + 10, 5.5, 0); box(20, 0.4, 16, lam(0xeaeaf2), KX, 11, 0);
  const bn = signTex([['CHESS CLUB', 86, 96]], '#1a1a2a', '#ffffff', 768, 192); plane(bn, 9, 2.25, KX, 8.4, -7.75, 0);
  const ckT = tx(256, 256, g => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#3a2a1a' : '#f0dcb8'; g.fillRect(i * 32, j * 32, 32, 32); } });
  box(5, 0.3, 3.6, lam(0x8a5a3a), KX, 2.6, 0); for (const sx of [-1, 1]) box(0.3, 2.4, 0.3, dk, KX + sx * 2.1, 1.3, 0, scene, false);
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshLambertMaterial({ map: ckT })); bd.rotation.x = -PI / 2; bd.position.set(KX, 2.77, 0); scene.add(bd);
  const r = mulberry32(3); for (let i = 0; i < 14; i++) { const x = KX - 1.15 + Math.floor(r() * 8) * 0.325, z = -1.15 + Math.floor(r() * 8) * 0.325; const c = i % 2 ? lam(0xf4f0e8) : lam(0x1a1a1a); cyl(0.1, 0.13, 0.32, c, x, 2.93, z, scene, 10); const k = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), c); k.position.set(x, 3.14, z); scene.add(k); }
  for (const sx of [-1, 1]) box(1.4, 1.6, 1.6, lam(0x3a6ad8), KX + sx * 3.0, 0.8, 0);
  const tr = new THREE.Group(); tr.position.set(KX + 7, 0.3, -6.5); scene.add(tr); box(2.4, 2.2, 1.4, lam(0x8a5a3a), 0, 1.1, 0, tr); cyl(0.5, 0.35, 1, std(0xffc61a, 0.3, 0.9), 0, 2.7, 0, tr, 16); }

// ---------------- mayor's office (OX) ----------------
export const OX = 540;
export const mapTex = tx(1024, 768, g => { g.fillStyle = '#efe4c8'; g.fillRect(0, 0, 1024, 768); g.strokeStyle = '#c8b890'; g.lineWidth = 3; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 768); g.stroke(); } for (let y = 0; y < 768; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.fillStyle = '#9a9a9a'; g.fillRect(0, 360, 1024, 60); g.fillRect(480, 0, 60, 768);
  g.font = '900 34px MB'; g.fillStyle = '#5a3a2a'; g.textAlign = 'center'; g.fillText('OUR TOWN', 512, 40);
  const hs = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) hs.push([110 + c * 160 + (c > 2 ? 30 : 0), 140 + r * 160 + (r > 1 ? 50 : 0)]);
  hs.forEach(([x, y], i) => { g.fillStyle = ['#d8a07a', '#8ab8d8', '#e8d07a', '#a8d08a'][i % 4]; g.fillRect(x - 40, y - 30, 80, 60); g.fillStyle = '#7a3a2a'; g.beginPath(); g.moveTo(x - 48, y - 30); g.lineTo(x, y - 62); g.lineTo(x + 48, y - 30); g.fill();
    if (i === 15) { g.strokeStyle = '#2a4fd0'; g.lineWidth = 8; g.beginPath(); g.arc(x, y - 10, 70, 0, PI * 2); g.stroke(); g.fillStyle = '#2a4fd0'; g.font = '900 26px MB'; g.fillText('?', x + 60, y - 70); }
    else { g.strokeStyle = '#d81a1a'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 36, y - 46); g.lineTo(x + 36, y + 26); g.moveTo(x + 36, y - 46); g.lineTo(x - 36, y + 26); g.stroke(); } }); });
export const MAP_MINE = [(110 + 3 * 160 + 30) / 1024, (140 + 2 * 160 + 50) / 768]; // uv of Huss's house (index 15 = row 2, col 3)
export const dial = new THREE.Group(); export const chair = new THREE.Group(); export const officeWin = [];
export const DESK = V(OX, 3.0, -2.5);
{ const wall = lam(0x5a3a4a), fl = lam(0x4a2a1e); box(22, 0.3, 18, fl, OX, 0.15, 0); box(22, 12, 0.4, wall, OX, 6, -9); box(0.4, 12, 18, wall, OX - 11, 6, 0); box(0.4, 12, 18, wall, OX + 11, 6, 0); box(22, 0.4, 18, lam(0x3a2a30), OX, 12, 0);
  for (let x = OX - 10; x < OX + 11; x += 2.2) box(0.2, 12, 0.2, lam(0x4a2a3a), x, 6, -8.7, scene, false);
  // window (night) on the left wall, where the cable comes in
  box(0.2, 4, 5, new THREE.MeshBasicMaterial({ color: 0x141c3a }), OX - 10.75, 7, 2, scene, false); for (const z of [0.4, 3.6]) box(0.3, 4.2, 0.2, lam(0x2a1a1a), OX - 10.7, 7, z, scene, false);
  const cc = new THREE.CatmullRomCurve3([V(OX - 11.5, 7.4, 1.6), V(OX - 9, 7.0, 1.2), V(OX - 6, 2.5, 0.5), V(OX - 3.6, 0.4, -1.0), V(OX + 2.6, 0.4, -2.2), V(OX + 3.8, 2.5, -3.2)]); const cb = new THREE.Mesh(new THREE.TubeGeometry(cc, 60, 0.14, 8), lam(0x141418)); scene.add(cb);
  // desk + map
  box(9, 0.4, 4.4, lam(0x6a3a22), OX, 2.8, -2.5); box(8.6, 2.6, 4.0, lam(0x5a2e1a), OX, 1.4, -2.5);
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.9), new THREE.MeshLambertMaterial({ map: mapTex })); mp.rotation.x = -PI / 2; mp.position.set(OX - 0.6, 3.02, -2.5); scene.add(mp);
  // console with the volume dial
  box(1.8, 1.0, 1.6, std(0x2a2a32, 0.4, 0.6), OX + 3.4, 3.5, -3.2); const dt = tx(256, 256, g => { g.fillStyle = '#1a1a22'; g.fillRect(0, 0, 256, 256); g.lineWidth = 14; for (let i = 0; i < 11; i++) { const a = PI * 0.75 + i * PI * 0.15; g.strokeStyle = i > 7 ? '#ff3a3a' : '#c46aff'; g.beginPath(); g.arc(128, 140, 96, a, a + 0.1); g.stroke(); } g.fillStyle = '#ffffff'; g.font = '900 30px MB'; g.textAlign = 'center'; g.fillText('VOLUME', 128, 236); });
  const df = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: dt, toneMapped: false })); df.position.set(OX + 3.4, 3.6, -2.39); scene.add(df);
  dial.position.set(OX + 3.4, 3.6 + 0.08, -2.3); scene.add(dial); cyl(0.32, 0.32, 0.2, std(0xd8d8e0, 0.3, 0.9), 0, 0, 0, dial, 20).rotation.x = PI / 2; box(0.08, 0.5, 0.06, lam(0xff3a3a), 0, 0.22, 0.12, dial, false);
  // portrait + lamp
  const pt = tx(256, 320, g => { g.fillStyle = '#c8a050'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#3a2a2a'; g.fillRect(16, 16, 224, 288); g.fillStyle = '#e8c8a0'; g.fillRect(80, 70, 96, 96); g.fillStyle = '#1a1a1a'; g.fillRect(70, 40, 116, 34); g.fillRect(96, 10, 64, 34); g.fillStyle = '#1a1a2a'; g.fillRect(56, 170, 144, 134); g.fillStyle = '#ffffff'; g.fillRect(110, 172, 36, 40); });
  plane(pt, 2.6, 3.2, OX - 2, 8.2, -8.75, 0);
  cyl(0.1, 0.1, 1.5, dk, OX - 3.6, 3.7, -3.6, scene, 8); const lp = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.6, 16, 1, true), lam(0x2a6a3a, { side: THREE.DoubleSide })); lp.position.set(OX - 3.6, 4.6, -3.6); scene.add(lp);
  // the high-backed swivel chair, behind Huss (in front of the desk)
  chair.position.set(OX - 1, 0.3, 4.5); scene.add(chair); const cm = lam(0x5a1a2a); box(3.2, 0.7, 3.0, cm, 0, 2.0, 0, chair); box(3.2, 4.8, 0.6, cm, 0, 4.4, -1.4, chair); for (const sx of [-1, 1]) box(0.5, 1.0, 2.6, cm, sx * 1.6, 2.8, 0, chair); cyl(0.2, 0.2, 1.4, dk, 0, 1.0, 0, chair, 10); for (let i = 0; i < 5; i++) { const l = box(1.6, 0.2, 0.25, dk, Math.cos(i * 1.256) * 0.8, 0.25, Math.sin(i * 1.256) * 0.8, chair, false); l.rotation.y = -i * 1.256; } }

// flashlight
export const torch = new THREE.SpotLight(0xfff2d8, 0, 40, 0.38, 0.5, 1.2); scene.add(torch); scene.add(torch.target);
export const torchM = new THREE.Group(); scene.add(torchM); { cyl(0.16, 0.2, 0.9, lam(0x2a2a2a), 0, 0, 0, torchM, 10).rotation.x = PI / 2; box(0.34, 0.34, 0.08, glowM(0xfff6d8), 0, 0, 0.48, torchM, false); }
