// World for "Everyone Is Fat Except Me": the street (morning and night), extra-wide doors, an XL chair, a one-seat bus, a hill, Rosa's bakery and the secret room.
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
function house(x, z, c, rc, o = {}) {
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
export const HOUSE_X = [-108, -90, -72, -54, -36, -18, 0, 18, 36, 72, 90, 108];
HOUSE_X.forEach((x, i) => house(x, -6, HC[i % HC.length], RC[i % RC.length], { h: i % 3 === 1 ? 7.8 : 7.2, door: [0x7a4a2a, 0x2a5aa8, 0xc83a3a, 0x3a8a5a][i % 4], wide: x === -18, w: x === -18 ? 13 : 11 }));
export const GX = 54; // Rosa's bakery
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


// ---------------- the XL chair on the porch of the house at x = 0 ----------------
export const chair = new THREE.Group(); chair.position.set(0, 0.5, 1.2); scene.add(chair);
{ const cm = lam(0xc8503a), cd = lam(0x9a3a2a); box(7.4, 1.6, 4.2, cm, 0, 1.4, 0, chair); box(7.4, 4.6, 1.2, cm, 0, 3.6, -1.9, chair); for (const sx of [-1, 1]) box(1.3, 2.9, 4.2, cd, sx * 3.7, 2.3, 0, chair); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.5, 0.6, 0.5, lam(0x4a2a1a), sx * 3.3, 0.3, sz * 1.7, chair);
  const tg = tx(256, 128, g => { g.fillStyle = '#fff8e8'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#c8302a'; g.font = '900 64px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('XXXL', 128, 66); }); plane(tg, 1.4, 0.7, 2.6, 2.6, 2.12, -0.15, chair); }

// ---------------- the bus: one giant seat ----------------
export const bus = new THREE.Group(); scene.add(bus); bus.position.set(40, 0, 17);
{ const y = lam(0xffc61a), dk = lam(0x2a2d36), wh = lam(0xf4f4f0);
  box(18, 0.6, 6, dk, 0, 1.1, 0, bus); box(18, 0.5, 6, y, 0, 7.4, 0, bus); box(18, 5.8, 0.3, y, 0, 4.2, -2.85, bus); // floor, roof, far wall
  for (const x of [-8.8, 8.8]) box(0.4, 6.8, 6, y, x, 4.2, 0, bus); // ends
  box(18, 1.6, 0.3, y, 0, 1.9, 2.85, bus); box(18, 0.9, 0.3, y, 0, 6.7, 2.85, bus); for (const x of [-8.2, -2.6, 3, 8.2]) box(0.5, 4, 0.32, y, x, 4.6, 2.85, bus); // near side: big open windows
  box(18.2, 0.3, 6.2, lam(0x1a1a1a), 0, 2.6, 0, bus, false); box(18.1, 0.25, 0.34, dk, 0, 2.75, 2.9, bus, false);
  for (const x of [-6, 6]) for (const z of [-3.05, 3.05]) { const w = cyl(1.1, 1.1, 0.7, lam(0x1a1a1a), x, 1.1, z, bus, 18); w.rotation.x = PI / 2; const h = cyl(0.5, 0.5, 0.74, lam(0xb8b8b8), x, 1.1, z, bus, 12); h.rotation.x = PI / 2; }
  box(0.3, 1.0, 1.2, glowM(0xfff4c8), 8.95, 2.2, -1.8, bus, false); box(0.3, 1.0, 1.2, glowM(0xfff4c8), 8.95, 2.2, 1.8, bus, false);
  const tg = tx(512, 96, g => { g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#ffb21a'; g.font = '900 56px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SEATS: 1', 256, 50); }); plane(tg, 4.2, 0.8, -4.6, 6.68, 3.02, 0, bus, true);
  // the one seat, as wide as the bus
  const sm = lam(0x3a6ad8); box(11, 1.4, 3.6, sm, 0.5, 2.2, -0.6, bus); box(11, 3.6, 0.9, sm, 0.5, 3.8, -2.2, bus); for (const sx of [-1, 1]) box(0.9, 2.2, 3.6, lam(0x2a4aa8), 0.5 + sx * 5.7, 2.8, -0.6, bus); }

// ---------------- the hill (for rolling) ----------------
export const HILL = V(-210, -24, 0), HILL_R = 32;
{ const m = new THREE.Mesh(new THREE.SphereGeometry(HILL_R, 48, 32), lam(0x5f9a44)); m.position.copy(HILL); m.receiveShadow = true; scene.add(m); for (let i = 0; i < 10; i++) { const a = -0.9 + i * 0.2; bush(HILL.x + Math.sin(a) * (HILL_R - 0.6), -6 - (i % 3) * 2, 0.6 + (i % 2) * 0.3); } tree(-238, -4, 1.1); tree(-182, -6, 1.0); }

// ---------------- Rosa's bakery (street front) ----------------
export const bakery = new THREE.Group(); bakery.position.set(GX, 0, -6); scene.add(bakery);
export const shopGlow = glowM(0xffcf86);
{ const w = 16, h = 8.4, d = 8; box(w, h, d, lam(0xf6e2c0), 0, h / 2, 0, bakery); box(w + 0.4, 0.5, d + 0.4, lam(0xffffff), 0, 0.25, 0, bakery);
  box(w + 0.6, 0.8, d + 0.6, lam(0x8a3a2a), 0, h + 0.4, 0, bakery); box(w + 0.6, 0.4, d + 0.6, lam(0x6a2a1a), 0, h + 1.0, 0, bakery);
  box(9, 4.2, 0.2, shopGlow, -2.4, 3.2, d / 2 + 0.05, bakery, false); box(9.4, 0.3, 0.4, lam(0xffffff), -2.4, 1.0, d / 2 + 0.15, bakery); for (const x of [-6.9, -2.4, 2.1]) box(0.25, 4.4, 0.3, lam(0xffffff), x, 3.2, d / 2 + 0.12, bakery, false);
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.3, 6, 12), lam(0xc87a32)); l.rotation.z = PI / 2; l.position.set(-6 + i * 1.45, 1.75, d / 2 + 0.5); bakery.add(l); }
  box(2.6, 4.4, 0.3, lam(0x6a3a2a), 5.2, 2.5, d / 2 + 0.08, bakery); box(1.8, 2.6, 0.12, shopGlow, 5.2, 3.0, d / 2 + 0.25, bakery, false);
  // striped awning
  const at = tx(256, 64, g => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#fff8f0' : '#d8342a'; g.fillRect(i * 16, 0, 16, 64); } g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 54, 256, 10); });
  const aw = plane(at, w + 0.4, 2.6, 0, 6.6, d / 2 + 1.1, 0, bakery); aw.rotation.x = -0.55;
  const st = signTex([["ROSA'S", 70, 70], ['BAKERY', 92, 150]], '#3a1a10', '#ffcf6a', 512, 200); const sg = plane(st, 7.6, 3.0, 0, h + 2.6, d / 2 + 0.3, 0, bakery, true);
  glows.push(glow(warmGlowT, 6, 0, h + 2.6, d / 2 + 0.8, bakery, 0.6)); glows.push(glow(warmGlowT, 10, -2.4, 3.2, d / 2 + 1.2, bakery, 0.7)); }

// ---------------- the bakery inside (far away, its own set) ----------------
export const IX = 400; // shop room spans x IX-10..IX+10, z -8..8; the secret room is to the right, x IX+10..IX+32
const wallM = lam(0xe8d2b0), floorM = lam(0x8a5a3a), darkWall = lam(0x5a5a62);
{ box(20, 0.3, 16, floorM, IX, 0.15, 0); box(20, 12, 0.4, wallM, IX, 6, -8); box(0.4, 12, 16, wallM, IX - 10, 6, 0); box(20, 0.4, 16, lam(0xd8c0a0), IX, 12, 0);
  box(0.4, 12, 7, wallM, IX + 10, 6, -4.5); box(0.4, 12, 7, wallM, IX + 10, 6, 4.5); box(0.4, 10.6, 2, wallM, IX + 10, 6.7, 0); // right wall with the tiny door hole at z 0
  for (let x = IX - 9.5; x < IX + 10; x += 2) box(1.9, 0.02, 15.8, lam(x % 4 < 2 ? 0x7a4a2a : 0x8a5a3a), x + 0.5, 0.31, 0, scene, false);
  // counter + bread shelves
  box(12, 3.2, 2.4, lam(0x8a4a2a), IX - 2, 1.6, -1.5); box(12.4, 0.3, 2.8, lam(0xf2e2c8), IX - 2, 3.35, -1.5); box(11.6, 2.2, 0.1, glassM, IX - 2, 4.6, -0.4);
  for (const y of [3.6, 6.0, 8.4]) { box(14, 0.3, 1.6, lam(0x6a3a1a), IX - 2, y, -7.0); for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 1.0, 6, 10), lam([0xc87a32, 0xb8682a, 0xd8904a][i % 3])); l.rotation.z = PI / 2; l.position.set(IX - 8 + i * 1.7, y + 0.55, -7.0); scene.add(l); } }
  for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.0, 6, 10), lam(0xc87a32)); l.rotation.z = PI / 2; l.position.set(IX - 6 + i * 2, 3.95, -1.6); scene.add(l); }
  const hl = signTex([['MADE WITH', 46, 70], ['LOVE', 80, 145]], '#fff4e0', '#c8342a', 512, 192); plane(hl, 4.4, 1.65, IX - 2, 10.2, -7.75, 0);
  for (const x of [IX - 6, IX + 2]) { cyl(0.05, 0.05, 1.4, lam(0x2a2a2a), x, 11.3, 0); const b = box(0.7, 0.5, 0.7, glowM(0xffe0a0), x, 10.4, 0, scene, false); } }
export const sacks = new THREE.Group(); scene.add(sacks); // flour sacks in front of the tiny door
{ const sm = lam(0xf4ecdc); for (const [dx, dy, dz, r] of [[0, 1.0, -1.2, 0], [0, 1.0, 1.2, 0.2], [0, 2.8, 0, -0.1], [0.2, 1.0, 0, 0.1]]) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(1.0, 0.8, 6, 12), sm); m.position.set(dx, dy, dz); m.rotation.set(0, r, PI / 2 * 0); m.scale.set(0.9, 0.95, 1.1); m.castShadow = true; sacks.add(m);
    const lt = tx(128, 64, g => { g.fillStyle = '#c8342a'; g.font = '900 34px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FLOUR', 64, 34); }); const p2 = plane(lt, 1.2, 0.6, dx - 0.95, dy, dz, -PI / 2, sacks); } }
export const tinyDoor = new THREE.Group(); scene.add(tinyDoor); tinyDoor.position.set(IX + 9.75, 0.3, -1.0);
{ const dm = lam(0x5a3a20); const d = box(0.15, 2.2, 1.8, dm, 0, 1.1, 0.9, tinyDoor); box(0.2, 0.18, 0.18, std(0xffd24a, 0.3, 0.8), -0.12, 1.1, 1.55, tinyDoor, false); }
export const doorSlit = box(0.1, 2.2, 0.12, glowM(0x8aff4a), IX + 9.72, 1.4, 0.95, scene, false);
// the secret room
export const greenM = new THREE.MeshBasicMaterial({ color: 0x5ad82a, toneMapped: false });
export const greenGlowT = glowTex('rgba(200,255,150,1)', 'rgba(110,255,60,.45)', 'rgba(60,200,20,0)');
export const SX0 = IX + 21; // machine centre x
{ box(22, 0.3, 16, lam(0x3a3a40), IX + 21, 0.15, 0); box(22, 14, 0.4, darkWall, IX + 21, 7, -8); box(0.4, 14, 16, darkWall, IX + 32, 7, 0); box(22, 0.4, 16, lam(0x2a2a30), IX + 21, 14, 0);
  for (let x = IX + 11; x < IX + 32; x += 3) box(0.2, 14, 0.2, lam(0x2a2a30), x, 7, -7.7, scene, false); }
export const machine = new THREE.Group(); scene.add(machine); machine.position.set(SX0 + 2, 0.3, -3.5);
export const tanks = [];
{ const mm = std(0x5a6068, 0.45, 0.7), dm = std(0x2a2e34, 0.5, 0.6); box(12, 10, 5, mm, 0, 5, 0, machine); box(12.4, 0.6, 5.4, dm, 0, 10.2, 0, machine); box(12.4, 0.6, 5.4, dm, 0, 0.3, 0, machine);
  for (const x of [-4.2, 4.2]) { const t = cyl(1.3, 1.3, 7, new THREE.MeshPhysicalMaterial({ color: 0xbfffa0, transparent: true, opacity: 0.35, roughness: 0.1 }), x, 6.3, 3.0, machine, 20); const g2 = cyl(1.15, 1.15, 5.6, greenM, x, 5.6, 3.0, machine, 20); tanks.push(g2); for (const y of [2.6, 9.9]) cyl(1.45, 1.45, 0.4, dm, x, y, 3.0, machine, 20); glow(greenGlowT, 7, x, 6, 4.4, machine, 0.3); }
  for (let i = 0; i < 5; i++) { const p = cyl(0.25, 0.25, 6, dm, -3 + i * 1.5, 12.8, -1, machine, 8); }
  const ft = tx(512, 200, g => { g.fillStyle = '#120a0a'; g.fillRect(0, 0, 512, 200); g.strokeStyle = '#ff3a2a'; g.lineWidth = 8; g.strokeRect(12, 12, 488, 176); g.font = '900 150px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff3a2a'; g.fillText('FEED', 256, 108); });
  plane(ft, 4.6, 1.8, 0, 7.6, 2.52, 0, machine, true); glow(glowTex('rgba(255,120,100,.9)', 'rgba(255,40,30,.35)', 'rgba(255,0,0,0)'), 7, 0, 7.6, 2.8, machine, 0.6);
  for (let i = 0; i < 6; i++) box(0.4, 0.4, 0.1, glowM([0xff3a2a, 0x8aff3a, 0xffd24a][i % 3]), -2 + i * 0.8, 5.0, 2.55, machine, false);
  // nozzle over the belt
  box(0.8, 3.6, 0.8, dm, 0, 2.9 + 1.2, 4.2, machine); const nz = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 12), dm); nz.rotation.x = PI; nz.position.set(0, 2.25 + 0.95, 4.2); machine.add(nz); }
export const belt = new THREE.Group(); scene.add(belt); belt.position.set(SX0 + 2, 0.3, 0.7);
{ box(20, 1.6, 2.4, std(0x2a2e34, 0.5, 0.6), 0, 0.8, 0, belt); box(20, 0.12, 2.2, lam(0x141414), 0, 1.66, 0, belt, false); }
export const loafM = lam(0xc87a32);
export const loafGreenM = new THREE.MeshStandardMaterial({ color: 0x9a7a32, emissive: 0x5aff1a, emissiveIntensity: 0.6 });
export const loaves = []; for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.1, 6, 12), loafM); l.rotation.z = PI / 2; l.castShadow = true; scene.add(l); loaves.push(l); }
export const stream = cyl(0.12, 0.12, 1.1, greenM, 0, 0, 0, scene, 8);
export const roomGreen = [];
// the shadow on the wall: Rosa's silhouette that is not Rosa
export const shadowTex = tx(512, 768, g => { g.fillStyle = '#000'; const P = (f) => { g.beginPath(); f(); g.fill(); };
  P(() => g.ellipse(256, 300, 150, 190, 0, 0, PI * 2)); P(() => g.ellipse(256, 110, 86, 92, 0, 0, PI * 2)); // body + head
  for (const s of [-1, 1]) { P(() => { g.moveTo(256 + s * 50, 60); g.quadraticCurveTo(256 + s * 120, -20, 256 + s * 190, 10); g.quadraticCurveTo(256 + s * 120, 20, 256 + s * 80, 110); }); // horns
    P(() => { g.moveTo(256 + s * 120, 230); g.quadraticCurveTo(256 + s * 300, 260, 256 + s * 250, 470); g.lineTo(256 + s * 210, 470); g.quadraticCurveTo(256 + s * 230, 330, 256 + s * 110, 330); }); // long arms
    for (let k = 0; k < 4; k++) P(() => { const x = 256 + s * (205 + k * 16); g.moveTo(x, 460); g.lineTo(x + s * 10, 560 + k * 6); g.lineTo(x + s * 18, 460); }); } // claws
  for (let k = 0; k < 7; k++) P(() => { const x = 140 + k * 38; g.moveTo(x, 440); g.quadraticCurveTo(x + (k % 2 ? 30 : -30), 620, x + 10, 768); g.lineTo(x + 26, 768); g.quadraticCurveTo(x + 24, 600, x + 30, 440); }); // tentacle skirt
  g.globalCompositeOperation = 'destination-out'; for (const s of [-1, 1]) P(() => g.ellipse(256 + s * 34, 112, 16, 9, s * 0.3, 0, PI * 2)); // eye holes
});
export const shadowM = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, color: 0x000000 });
export const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.5), shadowM); scene.add(shadow);
export const shadowEyes = new THREE.Group(); scene.add(shadowEyes); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), greenM); m.scale.y = 0.55; m.position.x = s * 0.66; shadowEyes.add(m); }
// flashlight
export const torch = new THREE.SpotLight(0xfff2d8, 0, 40, 0.38, 0.5, 1.2); scene.add(torch); scene.add(torch.target);
export const torchM = new THREE.Group(); scene.add(torchM); { cyl(0.16, 0.2, 0.9, lam(0x2a2a2a), 0, 0, 0, torchM, 10).rotation.x = PI / 2; box(0.34, 0.34, 0.08, glowM(0xfff6d8), 0, 0, 0.48, torchM, false); }
// a green loaf for Rosa's hand
export const evilLoaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.1, 6, 12), loafGreenM); evilLoaf.rotation.z = PI / 2; scene.add(evilLoaf);
// donut + ice cream props
export const donut = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.2, 10, 20), lam(0xff8ac8)); scene.add(donut);
