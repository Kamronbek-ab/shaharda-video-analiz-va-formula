// World for "The Only Secret in Town": one little street at sunset and at night, Grandma's party yard, props and mind-reading holograms.
import { THREE, scene, box, cyl, lam, std, canvasTex, glow, warmGlowT, glowTex, PI, V, mulberry32 } from './engine.js';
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
function house(x, z, c, rc, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const w = o.w || 11, h = o.h || 7.5, d = 8;
  box(w, h, d, lam(c), 0, h / 2, 0, g); box(w + 0.4, 0.5, d + 0.4, lam(0xffffff), 0, 0.25, 0, g);
  const rm = lam(rc); for (const s of [-1, 1]) { const r = box(w + 1.2, 0.5, d / 2 / Math.cos(0.6) + 0.8, rm, 0, h + 1.35, s * d / 4, g); r.rotation.x = s * 0.6; }
  { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, 2.7); sh.lineTo(-w / 2, 0); const gm = new THREE.ExtrudeGeometry(sh, { depth: d - 0.6, bevelEnabled: false }); const m = new THREE.Mesh(gm, lam(c)); m.position.set(0, h, -(d - 0.6) / 2); m.castShadow = true; g.add(m); }
  box(1.2, 2.4, 1.2, lam(0x9a5a4a), w * 0.28, h + 2.6, -1.2, g);
  box(2.2, 3.8, 0.3, lam(o.door || 0x7a4a2a), 0, 1.9 + 0.3, d / 2 + 0.05, g); box(0.25, 0.25, 0.2, std(0xffd24a, 0.3, 0.8), 0.7, 2.1, d / 2 + 0.25, g, false);
  for (const s of [-1, 1]) { box(2.6, 2.6, 0.24, lam(0xffffff), s * w * 0.3, 4.6, d / 2 + 0.02, g); const win = box(2.1, 2.1, 0.12, winOn, s * w * 0.3, 4.6, d / 2 + 0.14, g, false); lit.push(win); box(0.14, 2.1, 0.08, lam(0xffffff), s * w * 0.3, 4.6, d / 2 + 0.22, g, false); box(2.1, 0.14, 0.08, lam(0xffffff), s * w * 0.3, 4.6, d / 2 + 0.22, g, false); }
  if (h > 7) { const win = box(1.6, 1.6, 0.12, winOn, -w * 0.3, h + 1.0, d / 2 + 0.14 - 0.0, g, false); lit.push(win); }
  box(4, 0.5, 2, lam(0xd8d0c0), 0, 0.25, d / 2 + 1, g); // porch step
  const pl = box(0.4, 0.5, 0.3, glowM(0xffe2a0), 1.7, 4.4, d / 2 + 0.2, g, false); glows.push(glow(warmGlowT, 3.2, 1.7, 4.4, d / 2 + 0.6, g, 0.9));
  return g;
}
export const HOUSE_X = [-108, -90, -72, -54, -36, -18, 0, 18, 36, 72, 90, 108];
HOUSE_X.forEach((x, i) => house(x, -6, HC[i % HC.length], RC[i % RC.length], { h: i % 3 === 1 ? 7.8 : 7.2, door: [0x7a4a2a, 0x2a5aa8, 0xc83a3a, 0x3a8a5a][i % 4] }));
export const GX = 54; // Grandma's house
house(GX, -6, 0xd8b8f0, 0x6a3a7a, { w: 13, h: 7.6, door: 0xff8ab0 });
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
export function setTime(night) { for (const w of lit) w.material = night ? winOn : winDim; for (const g of glows) g.visible = night; for (const p of pools) p.visible = night; dome.material.map = night ? nightSky : duskSky; dome.material.needsUpdate = true; moon.visible = night; sunDisk.visible = !night; }

// ---------------- Grandma's party yard ----------------
fence(GX - 9, GX + 9, 8.2, GX); fence(GX - 9, GX - 9, 8.2); // front fence with a gate gap
for (const sx of [-1, 1]) { for (let z = -1.8; z < 8.2; z += 1.2) box(0.22, 1.5, 0.28, white, GX + sx * 9, 0.75, z, scene, false); }
export const gate = new THREE.Group(); gate.position.set(GX - 1.6, 0, 8.2); scene.add(gate); for (let x = 0.3; x < 3.2; x += 0.6) box(0.26, 1.6, 0.2, white, x, 0.8, 0, gate, false); box(3.2, 0.2, 0.14, white, 1.6, 1.1, 0, gate, false); box(3.2, 0.2, 0.14, white, 1.6, 0.5, 0, gate, false);
box(2.6, 0.12, 9, lam(0xd8d0c0), GX, 0.07, 3.6, scene, false);
bush(GX - 6.5, 6.4, 0.9); bush(GX + 6.6, 6.2, 0.95, 0x4a9a40); bush(GX + 6.4, -0.4, 0.85);
// party: string lights, table, cake, balloons, banner
export const bulbs = []; const bulbCols = [0xffd27a, 0xff8aa8, 0x8ad8ff, 0xb8ff8a, 0xffb86a];
export const bulbOff = lam(0x6a6458);
const poles = [[GX - 8.6, 7.6], [GX + 8.6, 7.6]];
for (const [px, pz] of poles) cyl(0.12, 0.14, 7, lam(0x5a4a3a), px, 3.5, pz);
function strand(a, b, sag, n) { const pts = []; for (let i = 0; i <= n; i++) { const k = i / n; const p = a.clone().lerp(b, k); p.y -= Math.sin(k * PI) * sag; pts.push(p); } const cv = new THREE.CatmullRomCurve3(pts); const tb = new THREE.Mesh(new THREE.TubeGeometry(cv, 40, 0.035, 5), lam(0x222222)); scene.add(tb);
  for (let i = 1; i < n; i++) { const p = pts[i]; const m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), glowM(bulbCols[(i + bulbs.length) % 5])); m.position.copy(p).add(V(0, -0.18, 0)); scene.add(m); const gl = glow(warmGlowT, 1.3, p.x, p.y - 0.18, p.z, scene, 0.8); bulbs.push([m, gl, m.material]); } }
strand(V(GX - 8.6, 7, 7.6), V(GX - 4, 7.2, -1.9), 1.0, 12); strand(V(GX + 8.6, 7, 7.6), V(GX + 4, 7.2, -1.9), 1.0, 12); strand(V(GX - 8.6, 7, 7.6), V(GX + 8.6, 7, 7.6), 1.4, 18); strand(V(GX - 6.3, 7.3, -1.9), V(GX + 6.3, 7.3, -1.9), 0.6, 14);
export function partyLights(on, t = 0) { bulbs.forEach(([m, gl, mat], i) => { m.material = on ? mat : bulbOff; gl.visible = on; if (on) gl.material.opacity = 0.65 + 0.25 * Math.sin(t * 3 + i); }); }
export const table = new THREE.Group(); table.position.set(GX - 3.2, 0, 1.4); scene.add(table);
box(6, 0.3, 2.6, lam(0xffffff), 0, 2.6, 0, table); box(6.2, 1.1, 2.8, lam(0xffb8d0), 0, 2.15, 0, table); for (const sx of [-2.6, 2.6]) for (const sz of [-1, 1]) cyl(0.12, 0.12, 2.5, lam(0x8a6a4a), sx, 1.25, sz, table, 8);
for (const [x, c] of [[-2, 0x8ad8ff], [-1.2, 0xffd27a], [2.2, 0xb8ff8a]]) { cyl(0.28, 0.22, 0.6, lam(c), x, 3.05, 0.5, table, 12); }
export const cake = new THREE.Group(); scene.add(cake);
{ cyl(1.2, 1.2, 0.9, lam(0xfff2f6), 0, 0.45, 0, cake, 28); cyl(1.24, 1.24, 0.18, lam(0xff7aa8), 0, 0.85, 0, cake, 28); cyl(0.85, 0.85, 0.7, lam(0xfff2f6), 0, 1.25, 0, cake, 28); cyl(0.88, 0.88, 0.14, lam(0xff7aa8), 0, 1.58, 0, cake, 28); cyl(1.5, 1.5, 0.08, lam(0xe8e8ee), 0, 0.02, 0, cake, 28);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; cyl(0.05, 0.05, 0.5, lam([0x8ad8ff, 0xffd27a, 0xb8ff8a][i % 3]), Math.cos(a) * 0.55, 1.85, Math.sin(a) * 0.55, cake, 6); const f = glow(warmGlowT, 0.55, Math.cos(a) * 0.55, 2.2, Math.sin(a) * 0.55, cake, 0.95); f.userData.flame = true; } }
export function balloon(c, x, y, z, s = 1, parent = scene) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const m = new THREE.Mesh(new THREE.SphereGeometry(0.7 * s, 18, 14), std(c, 0.25, 0.05)); m.scale.y = 1.2; m.castShadow = true; g.add(m); cyl(0.02, 0.02, 3.4 * s, lam(0xeeeeee), 0, -2.4 * s, 0, g, 4); return g; }
export const balloons = []; for (const [c, dx, dy, dz] of [[0xff5a8a, 0, 5.4, 0], [0x5ab8ff, 1.1, 5.0, 0.4], [0xffd24a, -1.0, 5.1, 0.3], [0x9a6aff, 0.4, 6.1, -0.4], [0x5ae0a0, -0.5, 6.0, 0.6]]) balloons.push(balloon(c, GX + 6.4 + dx, dy, 1.6 + dz));
{ const bt = signTex([['HAPPY BIRTHDAY!', 66, 96]], '#ff7aa8', '#ffffff', 1024, 192); plane(bt, 9, 1.7, GX, 8.6, -1.85, 0); }
// the "80" balloons Huss carries
export const b80 = new THREE.Group(); scene.add(b80);
{ const gold = std(0xffc83a, 0.22, 0.75, { emissive: 0x3a2400 }); const digit = (ch, x) => { const t = tx(256, 320, g => { g.font = '900 300px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(ch, 128, 176); }); const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), new THREE.MeshStandardMaterial({ color: 0xffc83a, roughness: 0.22, metalness: 0.75, alphaMap: t, transparent: true, side: THREE.DoubleSide, emissive: 0x3a2400 })); sh.position.set(x, 0, 0); b80.add(sh); const back = sh.clone(); back.position.z = -0.08; b80.add(back); cyl(0.015, 0.015, 3.0, lam(0xeeeeee), x * 0.6, -2.3, 0, b80, 4); };
  digit('8', -0.75); digit('0', 0.75); }
// props
export const gift = new THREE.Group(); scene.add(gift); { box(1.3, 1.1, 1.3, lam(0x4a7aff), 0, 0, 0, gift); box(0.3, 1.14, 1.34, lam(0xffd24a), 0, 0, 0, gift, false); box(1.34, 1.14, 0.3, lam(0xffd24a), 0, 0, 0, gift, false); for (const s of [-1, 1]) { const b = box(0.5, 0.3, 0.2, lam(0xffd24a), s * 0.25, 0.68, 0, gift, false); b.rotation.z = s * 0.5; } }
export const cookie = new THREE.Group(); scene.add(cookie); { cyl(0.38, 0.38, 0.1, lam(0xd8a058), 0, 0, 0, cookie, 18).rotation.x = PI / 2; for (const [x, y] of [[0.1, 0.1], [-0.15, 0.05], [0.05, -0.15], [-0.05, 0.2]]) box(0.08, 0.08, 0.06, lam(0x4a2a1a), x, y, 0.06, cookie, false); }
export const horn = new THREE.Group(); scene.add(horn); { const c = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.2, 14, 1, true), lam(0xff5a8a, { side: THREE.DoubleSide })); c.rotation.x = -PI / 2; c.position.z = 0.6; horn.add(c); }
export const diary = new THREE.Group(); scene.add(diary); { box(1.0, 1.3, 0.25, lam(0xd83a6a), 0, 0, 0, diary); box(0.9, 1.2, 0.2, lam(0xfff6e8), 0.06, 0, 0, diary, false); box(0.24, 0.24, 0.28, std(0xffd24a, 0.3, 0.8), 0.45, 0, 0, diary, false); }
export const briefcase = new THREE.Group(); scene.add(briefcase); { box(1.3, 0.95, 0.35, lam(0x4a2a1a), 0, 0, 0, briefcase); box(0.5, 0.12, 0.12, lam(0x2a1a10), 0, 0.55, 0, briefcase, false); }
export const ladder = new THREE.Group(); scene.add(ladder); { for (const s of [-0.6, 0.6]) box(0.16, 5.4, 0.16, lam(0xc8a070), s, 2.7, 0, ladder); for (let y = 0.6; y < 5.2; y += 0.8) box(1.3, 0.12, 0.12, lam(0xc8a070), 0, y, 0, ladder, false); ladder.rotation.x = -0.18; }
// the secret stand on the sidewalk at x = 0
export const stand = new THREE.Group(); stand.position.set(0, 0.36, 9.3); scene.add(stand);
{ box(4.4, 2.4, 1.6, lam(0x3a5ad8), 0, 1.2, 0, stand); box(4.8, 0.22, 2.0, lam(0xffffff), 0, 2.5, 0, stand); 
  const t = signTex([['SECRETS', 78, 70], ['KEPT HERE', 40, 140]], '#141a34', '#ffd24a', 512, 192); plane(t, 3.9, 1.46, 0, 1.3, 0.82, 0, stand, false); }
export const stool = new THREE.Group(); scene.add(stool); { cyl(0.6, 0.6, 0.2, lam(0xc83a3a), 0, 2.0, 0, stool, 16); for (const a of [0, 2.1, 4.2]) { const l = cyl(0.06, 0.06, 2.0, lam(0x2a2a2a), Math.cos(a) * 0.4, 1.0, Math.sin(a) * 0.4, stool, 6); } }

// ---------------- mind-reading holograms ----------------
const holoM = new THREE.MeshBasicMaterial({ color: 0x7ae8ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
const holoT = glowTex('rgba(150,240,255,.55)', 'rgba(80,200,255,.18)', 'rgba(60,160,255,0)');
function holo(build, s = 1) { const g = new THREE.Group(); scene.add(g); const inner = new THREE.Group(); g.add(inner); build(inner); inner.traverse(o => { if (o.isMesh) { o.material = holoM; o.castShadow = false; } }); glow(holoT, 3.2 * s, 0, 0, -0.2, g, 0.9); for (const [y, r] of [[-1.2, 0.09], [-1.65, 0.06]]) { const d = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), holoM); d.position.y = y * s; g.add(d); } g.userData.inner = inner; return g; }
export const holoCookie = holo(g => { cyl(0.6, 0.6, 0.14, lam(0), 0, 0, 0, g, 20).rotation.x = PI / 2; for (const [x, y] of [[0.18, 0.15], [-0.22, 0.05], [0.05, -0.25], [-0.1, 0.3]]) box(0.13, 0.13, 0.1, lam(0), x, y, 0.1, g, false); });
export const holoRobot = holo(g => { box(0.9, 0.8, 0.6, lam(0), 0, 0, 0, g); box(0.7, 0.6, 0.6, lam(0), 0, 0.75, 0, g); box(0.08, 0.4, 0.08, lam(0), 0, 1.25, 0, g, false); for (const s of [-1, 1]) { box(0.2, 0.6, 0.2, lam(0), s * 0.6, 0, 0, g, false); box(0.22, 0.5, 0.22, lam(0), s * 0.22, -0.6, 0, g, false); } });
export const holoHeart = holo(g => { for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), lam(0)); m.position.set(s * 0.25, 0.1, 0); g.add(m); } const c = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.7, 4), lam(0)); c.rotation.z = PI; c.rotation.y = PI / 4; c.position.y = -0.3; c.scale.z = 0.6; g.add(c); });
export const holoBall = holo(g => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), lam(0)); g.add(m); });
export const holoPizza = holo(g => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.1, 3), lam(0)); c.rotation.z = PI; c.scale.z = 0.25; g.add(c); });
export const holoHider = holo(g => { box(0.7, 0.7, 0.7, lam(0), 0, 0.5, 0, g); box(0.9, 0.9, 0.5, lam(0), 0, -0.4, 0, g); });
const qT = tx(128, 160, g => { g.font = '900 150px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#9af0ff'; g.fillText('?', 64, 88); });
export const holoQs = []; for (let i = 0; i < 6; i++) holoQs.push(holo(g => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshBasicMaterial({ map: qT, transparent: true })); g.add(m); }, 0.8));
for (const q of holoQs) q.userData.inner.children[0].material = new THREE.MeshBasicMaterial({ map: qT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
export const HOLOS = [holoCookie, holoRobot, holoHeart, holoBall, holoPizza, holoHider, ...holoQs];
// TV static: the inside of Huss Huss's head, as everyone else "hears" it
export const staticTex = tx(120, 76, () => { });
export const staticCloud = new THREE.Group(); scene.add(staticCloud);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.7), new THREE.MeshBasicMaterial({ map: staticTex, transparent: true, toneMapped: false, depthWrite: false })); staticCloud.add(m); for (const [x, y, r] of [[-0.1, -1.1, 0.13], [-0.25, -1.45, 0.08]]) { const d = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd8d8d8, toneMapped: false })); d.position.set(x, y, 0); staticCloud.add(d); } }
export function drawStatic(frame) {
  const { g, c } = staticTex.userData; const w = c.width, h = c.height; const img = g.createImageData(w, h); const r = mulberry32(frame * 977 + 3);
  const inside = (x, y) => { const cx = [0.3, 0.5, 0.7, 0.42, 0.6], cy = [0.55, 0.38, 0.55, 0.62, 0.64], rr = [0.22, 0.26, 0.22, 0.24, 0.24]; for (let i = 0; i < 5; i++) { const dx = (x / w - cx[i]) * 1.6, dy = (y / h - cy[i]); if (dx * dx + dy * dy < rr[i] * rr[i]) return true; } return false; };
  for (let y = 0; y < h; y++) { const band = r() < 0.06 ? 60 : 0; for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (!inside(x, y)) { img.data[k + 3] = 0; continue; } const v = Math.min(255, r() * 230 + 25 + band); img.data[k] = v; img.data[k + 1] = v; img.data[k + 2] = v; img.data[k + 3] = 255; } }
  // a thin dark outline so the cloud reads against the sky
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = (y * w + x) * 4; if (img.data[k + 3] && (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1))) { img.data[k] = 30; img.data[k + 1] = 30; img.data[k + 2] = 40; } }
  g.putImageData(img, 0, 0); staticTex.needsUpdate = true;
}
