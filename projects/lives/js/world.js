// World: day town, school hallway, night neighbourhood + abandoned house, underground heart lab.
import { THREE, scene, box, cyl, lam, std, basic, canvasTex, texM, glow, warmGlowT, redGlowT, R, PI, V, winGlassM, glassM, pixelHeart, mulberry32, HIDE } from './engine.js';

function label(txt, w, h, bg, fg, font = 900, size = 0.62) {
  return canvasTex(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `${font} ${Math.round(h * size)}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + h * 0.04); });
}
function plane(w, h, mat, x, y, z, ry = 0, parent = scene) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; }

// ---------- sky ----------
const daySky = canvasTex(8, 256, g => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3d8fe8'); gr.addColorStop(0.45, '#7cc0f5'); gr.addColorStop(0.62, '#d8eefc'); gr.addColorStop(1, '#f4f0e0'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); });
const nightSky = canvasTex(8, 256, g => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#02040f'); gr.addColorStop(0.5, '#0a1238'); gr.addColorStop(0.65, '#1b2558'); gr.addColorStop(1, '#2a3066'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); });
export const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: daySky, side: THREE.BackSide, fog: false, toneMapped: false })); scene.add(sky);
const sg = new THREE.BufferGeometry(), sp = new Float32Array(1500 * 3); for (let i = 0; i < 1500; i++) { const u = 0.1 + R() * 0.9, a = R() * PI * 2, r = 850, s = Math.sqrt(1 - u * u); sp[i * 3] = r * s * Math.cos(a); sp[i * 3 + 1] = r * u; sp[i * 3 + 2] = r * s * Math.sin(a); }
sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
export const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, fog: false })); scene.add(stars);
export const moon = new THREE.Group(); scene.add(moon);
{ const mm = new THREE.Mesh(new THREE.SphereGeometry(28, 32, 16), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false, toneMapped: false })); moon.add(mm); const mg = glow(warmGlowT, 190, 0, 0, -10, moon, 0.55); mg.material.fog = false; }
export const clouds = new THREE.Group(); scene.add(clouds);
for (let i = 0; i < 26; i++) { const c = new THREE.Group(); const n = 3 + Math.floor(R() * 3); for (let j = 0; j < n; j++) box(8 + R() * 10, 3 + R() * 3, 6 + R() * 6, lam(0xffffff, { emissive: 0x777777 }), j * 7 - n * 3, R() * 2, R() * 4, c, false); c.position.set(-300 + R() * 600, 70 + R() * 40, -320 + R() * 380); clouds.add(c); }
export function setSky(mode, camPos) {
  sky.visible = mode !== 'lab'; sky.position.copy(camPos); stars.position.copy(camPos);
  sky.material.map = mode === 'night' ? nightSky : daySky; sky.material.needsUpdate = true;
  stars.visible = mode === 'night'; moon.visible = mode === 'night'; clouds.visible = mode === 'day';
  scene.background = mode === 'lab' ? new THREE.Color(0x050102) : null;
  moon.position.set(camPos.x - 220, camPos.y + 260, camPos.z - 520);
}

export const envLights={school:[],night:[],lab:[]};
// ---------- shared props ----------
const grassT = canvasTex(256, 256, g => { g.fillStyle = '#5cb648'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = R() < 0.5 ? '#54a842' : '#68c254'; g.fillRect(R() * 256, R() * 256, 6, 6); } }); grassT.wrapS = grassT.wrapT = THREE.RepeatWrapping; grassT.repeat.set(120, 120);
const roadT = canvasTex(256, 256, g => { g.fillStyle = '#3a3d45'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 600; i++) { g.fillStyle = R() < 0.5 ? '#363940' : '#41444d'; g.fillRect(R() * 256, R() * 256, 4, 4); } }); roadT.wrapS = roadT.wrapT = THREE.RepeatWrapping;
const walkT = canvasTex(128, 128, g => { g.fillStyle = '#b9b4aa'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#9d988f'; g.lineWidth = 3; g.strokeRect(0, 0, 64, 64); g.strokeRect(64, 64, 64, 64); g.strokeRect(64, 0, 64, 64); g.strokeRect(0, 64, 64, 64); }); walkT.wrapS = walkT.wrapT = THREE.RepeatWrapping;
function ground(x, z, w, d, night) { const t = grassT.clone(); t.needsUpdate = true; t.repeat.set(w / 8, d / 8); const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), new THREE.MeshLambertMaterial({ map: t, color: night ? 0x6a7aa0 : 0xffffff })); m.position.set(x, -0.5, z); m.receiveShadow = true; scene.add(m); }
function road(x, z, w, d, alongZ = true) {
  const t = roadT.clone(); t.needsUpdate = true; t.repeat.set(w / 6, d / 6); const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), new THREE.MeshLambertMaterial({ map: t })); m.position.set(x, 0.05, z); m.receiveShadow = true; scene.add(m);
  const len = alongZ ? d : w; for (let s = -len / 2 + 2; s < len / 2; s += 7) { if (alongZ) box(0.35, 0.04, 3.2, basic(0xf2f2e6), x, 0.12, z + s, scene, false); else box(3.2, 0.04, 0.35, basic(0xf2f2e6), x + s, 0.12, z, scene, false); }
}
function walkway(x, z, w, d) { const t = walkT.clone(); t.needsUpdate = true; t.repeat.set(w / 3, d / 3); const m = box(w, 0.32, d, new THREE.MeshLambertMaterial({ map: t }), x, 0.16, z); m.castShadow = false; return m; }
const winNightM = new THREE.MeshStandardMaterial({ color: 0xffd889, emissive: 0xffb84a, emissiveIntensity: 1.6, roughness: 0.3 });
const frameM = lam(0xffffff), doorCols = [0x8a4b2a, 0x2f5d8a, 0xb8322a, 0x2f7a4a];
export function house(x, z, ry, w, d, h, col, roof, night = false, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(w, h, d, lam(col), 0, h / 2, 0, g); box(w + 0.4, 0.4, d + 0.4, lam(0xf2efe6), 0, 0.2, 0, g);
  const rm = lam(roof); const half = w / 2 + 0.8, ang = 0.6, len = half / Math.cos(ang);
  for (const s of [-1, 1]) { const r = box(len, 0.45, d + 1.4, rm, s * half / 2, h + Math.tan(ang) * half / 2, 0, g); r.rotation.z = -s * ang; }
  const gab = new THREE.Shape(); gab.moveTo(-w / 2, 0); gab.lineTo(w / 2, 0); gab.lineTo(0, Math.tan(ang) * w / 2); gab.closePath();
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(gab), lam(col, { side: THREE.DoubleSide })); m.position.set(0, h, s * (d / 2 + 0.01)); g.add(m); }
  box(1.4, 3, 1.4, lam(0x8a5a4a), w / 4, h + 2.6, -d / 6, g);
  // front face (+z): door + windows
  box(2.2, 3.6, 0.3, lam(doorCols[Math.floor(R() * 4)]), 0, 1.9, d / 2 + 0.1, g); box(0.25, 0.25, 0.2, std(0xffd34a, 0.3, 0.9), 0.7, 1.9, d / 2 + 0.3, g);
  box(3.2, 0.3, 1.6, lam(0xf2efe6), 0, 4.0, d / 2 + 0.7, g);
  const wm = night ? (R() < 0.72 ? winNightM : lam(0x1a2238)) : winGlassM;
  const floors = Math.max(1, Math.floor(h / 4));
  for (let f = 0; f < floors; f++) for (const sx of [-1, 1]) {
    const wy = 2.2 + f * 3.8; if (f === 0 && Math.abs(sx) < 0.1) continue; const wx = sx * w / 3.2;
    box(2.2, 2.2, 0.1, frameM, wx, wy, d / 2 + 0.06, g, false); box(1.8, 1.8, 0.12, night && f === 0 && R() < 0.3 ? lam(0x1a2238) : wm, wx, wy, d / 2 + 0.1, g, false); box(0.12, 1.8, 0.16, frameM, wx, wy, d / 2 + 0.14, g, false);
    if (night && wm === winNightM) { const gl = glow(warmGlowT, 5, wx, wy, d / 2 + 0.6, g, 0.5); }
  }
  for (const s of [-1, 1]) for (let f = 0; f < floors; f++) { box(0.1, 1.8, 1.8, wm, s * (w / 2 + 0.05), 2.2 + f * 3.8, 0, g, false); }
  return g;
}
export function tree(x, z, s = 1, night = false, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  box(0.9, 4.2, 0.9, lam(0x7a4a26), 0, 2.1, 0, g);
  const cs = night ? [0x23502e, 0x2b5f36, 0x1d4428] : [0x3e9a3a, 0x4fb046, 0x358a32];
  box(4.6, 2.4, 4.6, lam(cs[0]), 0, 4.8, 0, g); box(3.6, 2.0, 3.6, lam(cs[1]), 0.3, 6.6, -0.2, g); box(2.2, 1.6, 2.2, lam(cs[2]), -0.2, 8.0, 0.2, g);
  return g;
}
export function bush(x, z, s = 1, night = false, parent = scene) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const c = night ? 0x24532f : 0x45a140; box(3.2, 1.8, 2.4, lam(c), 0, 0.9, 0, g); box(2.2, 1.0, 1.8, lam(night ? 0x2d6238 : 0x56b64c), 0.3, 2.0, 0, g); return g; }
const lampGlows = [];
export function lamp(x, z, side, night, parent = scene) {
  const pm = lam(0x2d323c); box(0.4, 8, 0.4, pm, x, 4, z, parent); box(2.0, 0.3, 0.3, pm, x - side, 8, z, parent);
  box(1.0, 0.5, 0.8, night ? basic(0xfff0c0) : lam(0xe8e2c8), x - side * 1.8, 7.7, z, parent, false);
  if (night) { lampGlows.push(glow(warmGlowT, 7, x - side * 1.8, 7.5, z, parent, 0.9)); const pl = new THREE.PointLight(0xffd99a, 40, 22, 1.6); pl.position.set(x - side * 1.8, 7.2, z); parent.add(pl); envLights.night.push(pl); }
}
// ---------- cars ----------
export function car(col) {
  const g = new THREE.Group(); scene.add(g); const body = lam(col);
  box(3.2, 1.2, 6, body, 0, 1.15, 0, g); box(2.8, 1.2, 3.2, body, 0, 2.3, -0.3, g);
  const gl = std(0x223344, 0.05, 0.9); box(2.82, 0.9, 0.1, gl, 0, 2.3, 1.32, g, false); box(2.82, 0.9, 0.1, gl, 0, 2.3, -1.92, g, false); for (const s of [-1, 1]) box(0.1, 0.9, 2.8, gl, s * 1.42, 2.3, -0.3, g, false);
  const wm = lam(0x15171c); const wg = new THREE.CylinderGeometry(0.62, 0.62, 0.5, 14); g.userData.wheels = [];
  for (const [x, z] of [[-1.5, -1.9], [1.5, -1.9], [-1.5, 1.9], [1.5, 1.9]]) { const w = new THREE.Mesh(wg, wm); w.rotation.z = PI / 2; w.position.set(x, 0.62, z); w.castShadow = true; g.add(w); g.userData.wheels.push(w); box(0.52, 0.3, 0.3, lam(0xcccccc), x * 1.01, 0.62, z, g, false); }
  for (const x of [-1, 1]) { box(0.7, 0.35, 0.1, basic(0xfff8d0), x, 1.3, 3.02, g, false); box(0.6, 0.3, 0.1, basic(0xff3030), x, 1.3, -3.02, g, false); }
  box(3.3, 0.35, 0.3, lam(0xbfbfbf), 0, 0.7, 3.05, g); box(3.3, 0.35, 0.3, lam(0xbfbfbf), 0, 0.7, -3.05, g);
  return g;
}

// ================= DAY TOWN (origin) =================
ground(0, 0, 600, 600);
road(0, 0, 12, 300, true); road(0, 0, 300, 12, false);
// crosswalk on main road at z=22
for (let i = -5; i < 6; i++) box(0.9, 0.04, 4, basic(0xffffff), i * 1.1, 0.12, 22, scene, false);
for (const s of [-1, 1]) { walkway(s * 9, -80, 6, 148); walkway(s * 9, 80, 6, 148); walkway(-80, s * 9, 148, 6); walkway(80, s * 9, 148, 6); }
const houseCols = [0xf2a68a, 0x8ec5e8, 0xf2d27a, 0xa6d68e, 0xf0a0c0, 0xb9a6e8, 0xf6c08a, 0xffffff];
const roofCols = [0xc2452f, 0x3a5a8a, 0x5a3a2a, 0x2f6a4a, 0x8a2f4a];
for (const sx of [-1, 1]) for (let z = -130; z <= 130; z += 16) {
  if (Math.abs(z) < 14) continue; if (sx < 0 && z > -60 && z < -20) continue; // tall building site
  if (sx > 0 && z > -40 && z < 0) continue; // shops
  house(sx * 22, z, sx > 0 ? -PI / 2 : PI / 2, 10, 9, [6, 7, 8.5][Math.floor(R() * 3)], houseCols[Math.floor(R() * 8)], roofCols[Math.floor(R() * 5)]);
}
for (const sz of [-1, 1]) for (let x = -130; x <= 130; x += 16) { if (Math.abs(x) < 30) continue; house(x, sz * 22, sz > 0 ? PI : 0, 10, 9, [6, 7, 8.5][Math.floor(R() * 3)], houseCols[Math.floor(R() * 8)], roofCols[Math.floor(R() * 5)]); }
for (let i = 0; i < 70; i++) { const x = (R() < 0.5 ? -1 : 1) * (40 + R() * 120), z = (R() < 0.5 ? -1 : 1) * (40 + R() * 120); house(x, z, Math.floor(R() * 4) * PI / 2, 10, 9, 7, houseCols[Math.floor(R() * 8)], roofCols[Math.floor(R() * 5)]); }
for (let z = -130; z <= 130; z += 11) for (const s of [-1, 1]) { if (Math.abs(z) < 14) continue; if ((z + 400) % 22 < 11) tree(s * 13.2, z + 3, 0.8); }
for (let z = -120; z <= 120; z += 24) for (const s of [-1, 1]) { if (Math.abs(z) < 14) continue; lamp(s * 11.4, z, s, false); }
// shops (right side, x=20, z -38..-2)
const shopSigns = [['PIZZA', '#e8402a', '#fff6d0'], ['TOYS', '#2f7de1', '#fff'], ['CAFE', '#2fae6a', '#fff']];
shopSigns.forEach(([n, bg, fg], i) => {
  const z = -32 + i * 12, g = new THREE.Group(); g.position.set(20, 0, z); scene.add(g);
  box(9, 7, 11, lam(0xf6f1e4), 0, 3.5, 0, g); box(9.6, 0.6, 11.6, lam(0x6a6a6a), 0, 7.2, 0, g);
  box(0.2, 3.6, 8, winGlassM, -4.55, 2.6, 0, g, false); box(0.3, 0.3, 8.6, lam(0xffffff), -4.6, 4.5, 0, g, false);
  const aw = canvasTex(128, 64, q => { for (let k = 0; k < 8; k++) { q.fillStyle = k % 2 ? '#ffffff' : bg; q.fillRect(k * 16, 0, 16, 64); } });
  const a = box(2.4, 0.2, 9, texM(aw), -5.6, 5.0, 0, g); a.rotation.z = -0.35;
  const s = plane(7.5, 1.6, texM(label(n, 512, 110, bg, fg)), -4.62, 6.0, 0, -PI / 2, g);
});
// tall building + giant trampoline + elevator
export const TOWER = { x: -28, z: -40, h: 44 };
{
  const g = new THREE.Group(); g.position.set(TOWER.x, 0, TOWER.z); scene.add(g);
  box(18, TOWER.h, 16, lam(0xdfe3ea), 0, TOWER.h / 2, 0, g); box(18.6, 0.8, 16.6, lam(0x8a93a3), 0, TOWER.h + 0.4, 0, g);
  for (let f = 0; f < 10; f++) for (let c = -2; c <= 2; c++) { box(0.2, 2.6, 2.6, winGlassM, 9.05, 4 + f * 4, c * 3, g, false); }
  box(0.3, 5, 4, std(0xb0b8c4, 0.2, 0.9), 9.1, 2.5, -4, g); // elevator doors
  plane(4, 1.0, texM(label('ELEVATOR', 512, 128, '#2a2f3a', '#9df0ff')), 9.3, 5.6, -4, PI / 2, g);
  plane(4.2, 1.6, texM(label('NO ONE USES IT', 512, 150, '#ffe14a', '#222', 900, 0.36)), 9.3, 7.2, -4, PI / 2, g);
  box(3, 0.5, 3, lam(0xc8202f), 4, TOWER.h + 1.0, 4, g); // jump pad on roof edge
}
export const TRAMP = { x: -13.2, z: -36 };
export const trampMat = cyl(4.2, 4.2, 0.3, lam(0x2a2a2a), TRAMP.x, 2.2, TRAMP.z, scene, 28);
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.45, 10, 32), lam(0x2f7de1)); ring.rotation.x = PI / 2; ring.position.set(TRAMP.x, 2.3, TRAMP.z); ring.castShadow = true; scene.add(ring);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; box(0.4, 2.3, 0.4, lam(0xc0c0c0), TRAMP.x + Math.cos(a) * 4.3, 1.15, TRAMP.z + Math.sin(a) * 4.3); } }
// banana peel on right sidewalk
export const banana = new THREE.Group(); scene.add(banana);
{ const y = lam(0xffd83a), b = lam(0x8a6a1a); box(0.9, 0.18, 0.9, y, 0, 0.1, 0, banana); for (let i = 0; i < 4; i++) { const p = box(0.36, 0.12, 1.1, y, 0, 0.1, 0, banana); p.rotation.y = i * PI / 2 + 0.4; p.position.set(Math.sin(i * PI / 2 + 0.4) * 0.6, 0.08, Math.cos(i * PI / 2 + 0.4) * 0.6); } box(0.2, 0.3, 0.2, b, 0, 0.3, 0, banana); banana.position.set(8.4, 0.33, -6); banana.scale.setScalar(0.9); }
// moving traffic
export const cars = [car(0xe8402a), car(0x2f7de1), car(0xffc61a), car(0x2fae6a), car(0xf08ac0), car(0xffffff)];
export const hcar = car(0xff6a1a); // the car that stops for Jake
export function trafficAt(t, skipZ = null) {
  cars.forEach((c, i) => {
    const lane = i % 2 ? 2.8 : -2.8, dir = i % 2 ? -1 : 1, sp = 9 + i * 1.3;
    if (i < 4) { let z = ((i * 61 + dir * t * sp) % 260 + 260) % 260 - 130; if (skipZ !== null && Math.abs(z - skipZ) < 14) z += 28 * dir; c.position.set(lane, 0.1, z); c.rotation.y = dir > 0 ? 0 : PI; }
    else { const x = ((i * 47 + dir * t * sp) % 260 + 260) % 260 - 130; c.position.set(x, 0.1, i % 2 ? -2.8 : 2.8); c.rotation.y = dir > 0 ? PI / 2 : -PI / 2; }
    c.userData.wheels.forEach(w => w.rotation.x = t * sp * 1.5);
  });
}

// ================= SCHOOL HALLWAY (x = -400) =================
export const SX = -400;
{
  const tile = canvasTex(256, 256, g => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e9e4d8' : '#cfd8de'; g.fillRect(i * 64, j * 64, 64, 64); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(4, 22);
  const fl = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 96), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.25, metalness: 0.05 })); fl.position.set(SX, -0.2, 0); fl.receiveShadow = true; scene.add(fl);
  const wallM = lam(0xf3ead2), stripe = lam(0x2f6aa8);
  for (const s of [-1, 1]) { box(0.6, 12, 96, wallM, SX + s * 8, 6, 0); box(0.7, 1.2, 96, stripe, SX + s * 7.95, 1.0, 0); }
  box(16, 0.6, 96, lam(0xf8f8f6), SX, 12.2, 0); box(16, 12, 0.6, wallM, SX, 6, 48);
  // ceiling lights
  for (let z = -40; z <= 40; z += 10) { box(3, 0.2, 1.2, basic(0xffffff), SX, 11.85, z, scene, false); const pl = new THREE.PointLight(0xfff6e8, 30, 26, 1.4); pl.position.set(SX, 11, z); scene.add(pl); envLights.school.push(pl); }
  // lockers
  const lc = [0xe84a4a, 0x2f7de1, 0xffc61a, 0x2fae6a, 0x8a4fd6, 0xff7f2a];
  const lockT = canvasTex(64, 256, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 256); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 5; i++) g.fillRect(14, 20 + i * 12, 36, 5); g.fillRect(48, 120, 6, 26); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 4; g.strokeRect(2, 2, 60, 252); });
  for (const s of [-1, 1]) for (let z = -44; z <= 44; z += 1.6) {
    if (Math.abs(((z + 44) % 16) - 8) < 2.4) continue; // classroom doors gaps
    const m = new THREE.MeshLambertMaterial({ map: lockT, color: lc[Math.floor(((z + 44) / 1.6) / 3) % 6] }); box(0.9, 6.2, 1.5, [m, m, m, m, m, m], SX + s * 7.25, 3.6, z, scene, false);
  }
  // classroom doors with windows + signs
  const rooms = ['MATH', 'ART', 'SCIENCE', 'MUSIC', 'HISTORY', 'GYM'];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const z = -44 + 8 + i * 16 - 0.0; box(0.3, 7, 3.4, lam(0x8a5a32), SX + s * 7.65, 3.5, z); box(0.35, 2, 1.6, winGlassM, SX + s * 7.6, 5, z - 0.5, scene, false);
    plane(3.2, 0.8, texM(label(rooms[(i + (s > 0 ? 3 : 0)) % 6], 256, 64, '#203a5a', '#fff')), SX + s * 7.45, 7.8, z, s > 0 ? -PI / 2 : PI / 2);
  }
  // windows above lockers (left wall) with daylight
  for (let z = -40; z <= 40; z += 8) { box(0.2, 2.2, 5, std(0xdff3ff, 0.05, 0.6, { emissive: 0x9fd0ff, emissiveIntensity: 0.4 }), SX - 7.68, 9.6, z, scene, false); }
  // benches
  for (const z of [-20, 4, 28]) { box(1.4, 0.3, 5, lam(0x9a6a3a), SX + 5.8, 1.6, z); for (const dz of [-2, 2]) box(1.2, 1.5, 0.3, lam(0x333333), SX + 5.8, 0.75, z + dz); }
  // trophy case + posters
  plane(3, 4, texM(label('SCIENCE FAIR', 256, 340, '#ff6aa0', '#fff', 900, 0.11)), SX + 7.6, 8.8, 20, -PI / 2);
  // end wall with a doorway (x -3.4..3.4, h 8) and a bright corridor behind
  box(4.6, 12, 0.6, wallM, SX - 5.7, 6, -48); box(4.6, 12, 0.6, wallM, SX + 5.7, 6, -48); box(6.8, 4, 0.6, wallM, SX, 10, -48);
  box(7, 8, 0.4, basic(0xfff6e0), SX, 4, -56, scene, false); box(7, 0.4, 8, lam(0xe9e4d8), SX, 0, -52); for (const s of [-1, 1]) box(0.4, 8, 8, basic(0xfff1d8), SX + s * 3.5, 4, -52, scene, false);
}
export const schoolDoors = [];
for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(SX + s * 3.4, 0, -47.6); scene.add(p); box(3.3, 8, 0.3, lam(0x5a6f86), -s * 1.65, 4, 0, p); box(1.4, 3, 0.35, winGlassM, -s * 1.65, 5.4, 0, p, false); schoolDoors.push(p); }
box(7.4, 0.06, 0.06, basic(0xffffff), SX, 8.2, -47.3, scene, false);
const schoolExitLight = glow(warmGlowT, 18, SX, 4, -50, scene, 0.0);
export function openSchoolDoors(k) { schoolDoors[0].rotation.y = k * 1.4; schoolDoors[1].rotation.y = -k * 1.4; schoolExitLight.material.opacity = k * 0.9; }

// ================= NIGHT NEIGHBOURHOOD (x = 400) =================
export const NX = 400;
ground(NX, -10, 200, 260, true);
road(NX, 30, 10, 130, true);
for (const s of [-1, 1]) walkway(NX + s * 8, 30, 6, 130);
for (const s of [-1, 1]) for (let z = -15; z <= 90; z += 15) house(NX + s * 22, z, s > 0 ? -PI / 2 : PI / 2, 10, 9, [6, 8][Math.floor(R() * 2)], [0x8a7fb0, 0x6f8fb0, 0xb08a7f, 0x7fa08a][Math.floor(R() * 4)], [0x40304a, 0x2a3a5a, 0x4a2a2a][Math.floor(R() * 3)], true);
for (let z = -25; z <= 90; z += 9) for (const s of [-1, 1]) { if (s < 0 && z > -30 && z < 40 && ((z / 9) | 0) % 2 === 0) tree(NX + s * 12.5, z, 0.85, true); if (s > 0) tree(NX + s * 12.5, z + 4, 0.8, true); }
export const nightBushes = [];
for (const z of [27, 19, 9, -1]) nightBushes.push(bush(NX - 12.2, z, 1.0, true));
for (let z = -20; z <= 80; z += 25) for (const s of [-1, 1]) lamp(NX + s * 10.6, z, s, true);
export const stick = new THREE.Group(); scene.add(stick); { const m = box(1.8, 0.16, 0.16, lam(0x6a4422), 0, 0, 0, stick); m.rotation.y = 0.4; } stick.position.set(NX - 9.5, 0.42, 6);
export const stickHalves = [box(0.9, 0.16, 0.16, lam(0x6a4422), 0, HIDE, 0), box(0.9, 0.16, 0.16, lam(0x6a4422), 0, HIDE, 0)];
// abandoned house at end of street (z=-75)
export const AB = { x: NX + 2, z: -54 };
{
  const g = new THREE.Group(); g.position.set(AB.x, 0, AB.z); g.rotation.z = 0.02; scene.add(g);
  box(16, 11, 12, lam(0x4a4440), 0, 5.5, 0, g); for (const s of [-1, 1]) { const r = box(10.5, 0.5, 13.4, lam(0x2a2422), s * 4.4, 13.6, 0, g); r.rotation.z = -s * 0.68; }
  const board = lam(0x6a5038); for (const [x, y] of [[-4, 4], [4, 4], [-4, 8.5], [4, 8.5]]) { box(2.6, 2.6, 0.2, lam(0x0a0a10), x, y, 6.05, g, false); const b1 = box(3.2, 0.4, 0.3, board, x, y, 6.2, g); b1.rotation.z = 0.5; const b2 = box(3.2, 0.4, 0.3, board, x, y, 6.25, g); b2.rotation.z = -0.4; }
  box(2.4, 4, 0.3, lam(0x2a1e16), 0, 2, 6.1, g); const p = plane(3.4, 0.9, texM(label('KEEP OUT', 256, 64, '#c8b48a', '#5a0f0f')), 0, 4.8, 6.3, 0, g); p.rotation.z = 0.12;
  glow(redGlowT, 3, 4, 8.5, 6.4, g, 0.35);
  // broken fence
  for (let i = -9; i <= 9; i++) { if (i === 0 || i === 1 || i === -4) continue; const f = box(0.4, 2.4 + (i % 3) * 0.3, 0.2, lam(0x5a4a3a), i * 1.1, 1.2, 15, g); f.rotation.z = (i % 4) * 0.07; }
  for (const x of [-12, 12]) { const t = tree(x, 4, 0.9, true, g); t.children.forEach((c, k) => { if (k > 0) c.visible = false; }); } // dead trees
}
export const trap = new THREE.Group(); scene.add(trap); trap.position.set(AB.x + 4.5, 0.12, AB.z + 11);
{ box(4.2, 0.1, 4.2, basic(0x050203), 0, -0.02, 0, trap, false); }
export const trapLight = new THREE.PointLight(0xff3040, 0, 26, 1.4); trapLight.position.set(AB.x + 4.5, 1.2, AB.z + 11); scene.add(trapLight);
export const trapLid = new THREE.Group(); trap.add(trapLid); trapLid.position.set(0, 0.1, -2.0);
{ const m = lam(0x5a3e24); box(4.0, 0.26, 4.0, m, 0, 0.13, 2.0, trapLid); for (const x of [-1.3, 0, 1.3]) box(0.12, 0.3, 3.9, lam(0x3a2814), x, 0.2, 2.0, trapLid, false); box(0.6, 0.3, 0.3, std(0x999999, 0.4, 0.8), 0, 0.35, 3.4, trapLid); }
export const trapGlow = glow(redGlowT, 10, AB.x + 4.5, 1.5, AB.z + 11, scene, 0);
export const nightFogCards = [];
for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: warmGlowT, color: 0x8090c0, transparent: true, opacity: 0.14, depthWrite: false })); s.position.set(NX - 20 + R() * 40, 1.5 + R() * 2, -60 + R() * 140); s.scale.set(30, 8, 1); scene.add(s); nightFogCards.push(s); }

// ================= UNDERGROUND HEART LAB (x = 800) =================
export const LX = 800;
export const labButtons = [];
export const tankHearts = []; // { mesh, tank, ph }
export const tanks = [];
export let monitorTex, bigCounterTex;
{
  const panel = canvasTex(256, 256, g => { g.fillStyle = '#2a2d36'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#1a1c22'; g.lineWidth = 6; g.strokeRect(4, 4, 248, 248); g.strokeRect(4, 4, 124, 124); g.fillStyle = '#3a3e4a'; for (const [x, y] of [[16, 16], [236, 16], [16, 236], [236, 236]]) { g.beginPath(); g.arc(x, y, 5, 0, PI * 2); g.fill(); } }); panel.wrapS = panel.wrapT = THREE.RepeatWrapping; panel.repeat.set(8, 3);
  const floorT = canvasTex(256, 256, g => { g.fillStyle = '#2b2e35'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#3d414b'; g.lineWidth = 3; for (let i = 0; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(10, 10);
  const wallM = new THREE.MeshStandardMaterial({ map: panel, roughness: 0.55, metalness: 0.5 });
  const fl = new THREE.Mesh(new THREE.BoxGeometry(44, 0.4, 44), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.3, metalness: 0.6 })); fl.position.set(LX, -0.2, 0); fl.receiveShadow = true; scene.add(fl);
  // walls with gaps for: right doorway (z=6..10 on x=+22), back door (x=+8 on z=-22), ceiling hole for stairs (left back)
  box(0.6, 16, 44, wallM, LX - 22, 8, 0);
  box(0.6, 16, 26, wallM, LX + 22, 8, -9); box(0.6, 16, 12, wallM, LX + 22, 8, 16); box(0.6, 8, 4.2, wallM, LX + 22, 12, 8);
  box(26, 16, 0.6, wallM, LX - 9, 8, -22); box(10, 16, 0.6, wallM, LX + 17, 8, -22); box(4.4, 8.4, 0.6, wallM, LX + 10, 11.8, -22);
  box(44, 16, 0.6, wallM, LX, 8, 22);
  box(30, 0.6, 44, wallM, LX + 7, 16, 0); box(14, 0.6, 30, wallM, LX - 15, 16, 7);
  // dark corridors behind the right doorway and the back door, and a shaft above the stairs
  const cm = std(0x2a2d36, 0.6, 0.4), cl = basic(0x8a1020);
  box(14, 0.4, 6, cm, LX + 29, -0.2, 8); box(14, 0.4, 6, cm, LX + 29, 8.2, 8); for (const z of [4.8, 11.2]) box(14, 8.4, 0.4, cm, LX + 29, 4, z); box(0.4, 8.4, 6, cm, LX + 36, 4, 8); box(12, 0.15, 0.15, cl, LX + 29, 7.8, 5.1, scene, false);
  box(6, 0.4, 14, cm, LX + 10, -0.2, -29); box(6, 0.4, 14, cm, LX + 10, 8.2, -29); for (const x of [6.8, 13.2]) box(0.4, 8.4, 14, cm, LX + x, 4, -29); box(6, 8.4, 0.4, lam(0xffd8a0, { emissive: 0x553a20 }), LX + 10, 4, -36);
  for (let i = 0; i < 5; i++) { const b = box(0.6, 0.6, 0.6, lam([0xff6a9a, 0x3fa8ff, 0xffd23a, 0x37ff8a, 0xff7f2a][i]), LX + 7.6 + (i % 2) * 4.6, 0.3 + Math.floor(i / 2) * 0.6, -33 + i); } // toy blocks in the little brother's room
  box(14, 0.4, 14, cm, LX - 15, 24, -15); for (const x of [-22, -8]) box(0.4, 8, 14, cm, LX + x, 20, -15); for (const z of [-22, -8]) box(14, 8, 0.4, cm, LX - 15, 20, z);
  // door frames
  const fr = std(0x888c96, 0.3, 0.9);
  box(0.8, 8, 0.4, fr, LX + 22, 4, 5.9); box(0.8, 8, 0.4, fr, LX + 22, 4, 10.1); box(0.8, 0.4, 4.6, fr, LX + 22, 8, 8);
  box(0.4, 8, 0.8, fr, LX + 7.8, 4, -22); box(0.4, 8, 0.8, fr, LX + 12.2, 4, -22); box(4.8, 0.4, 0.8, fr, LX + 10, 7.8, -22);
  plane(4, 1, texM(label('LITTLE BRO', 256, 64, '#ffcf3a', '#3a1010')), LX + 10, 9, -21.6);
  // red light strips
  for (const z of [-20, 20]) box(40, 0.3, 0.2, basic(0xff2a3a), LX, 13.5, z * 0.99, scene, false);
  for (const x of [-21.6, 21.6]) box(0.2, 0.3, 40, basic(0xff2a3a), LX + x, 13.5, 0, scene, false);
  for (const [x, z] of [[-14, -14], [14, -14], [0, 0], [-14, 12], [14, 12]]) { const pl = new THREE.PointLight(0xff3040, 120, 34, 1.5); pl.position.set(LX + x, 11, z); scene.add(pl); envLights.lab.push(pl); }
  // stairs from ceiling hole (x = LX-18, z -20 -> -4)
  for (let i = 0; i < 16; i++) { box(5, 0.5, 1.1, std(0x5a5e68, 0.5, 0.6), LX - 18.5, 15.5 - i * 1.0, -20 + i * 1.05); }
  box(0.2, 1.2, 17, std(0x9a9ea8, 0.3, 0.9), LX - 15.9, 0, -12).rotation.x = -0.76;
  // glass tanks with floating hearts
  const tankPos = [[-12, -15], [-4, -16], [4, -16], [14, -14], [-16, 2], [16, -2], [-14, 14], [10, 16]];
  const hr = mulberry32(77);
  tankPos.forEach(([x, z], ti) => {
    const g = new THREE.Group(); g.position.set(LX + x, 0, z); scene.add(g); tanks.push(g);
    cyl(2.6, 2.9, 1.2, std(0x40444e, 0.4, 0.8), 0, 0.6, 0, g, 24); cyl(2.6, 2.6, 0.8, std(0x40444e, 0.4, 0.8), 0, 10.4, 0, g, 24);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 9, 28, 1, true), glassM); gl.position.y = 5.6; g.add(gl);
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 8.8, 24), new THREE.MeshBasicMaterial({ color: 0xff2a50, transparent: true, opacity: 0.12, depthWrite: false })); liquid.position.y = 5.6; g.add(liquid);
    box(1.2, 0.6, 0.2, basic(ti % 2 ? 0x37ff8a : 0xffd23a), 0, 1.0, 2.75, g, false);
    glow(redGlowT, 9, 0, 5.6, 0, g, 0.5);
    for (let k = 0; k < 18; k++) { const h = pixelHeart(1.3, 1.6); g.add(h); tankHearts.push({ h, ph: hr() * 10, r: 0.4 + hr() * 1.5, y: 1.6 + hr() * 7.5, sp: 0.4 + hr() * 0.8 }); }
  });
  // tubes from tanks to central collector
  const tubeM = new THREE.MeshPhysicalMaterial({ color: 0xffd0d8, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1, envMapIntensity: 1.5 });
  const C = V(LX, 9.5, -4);
  tankPos.forEach(([x, z]) => { const a = V(LX + x, 11, z), mid = V((a.x + C.x) / 2, 13.2, (a.z + C.z) / 2); const curve = new THREE.QuadraticBezierCurve3(a, mid, C); const tb = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.45, 10, false), tubeM); scene.add(tb); });
  // central collector machine
  const mg = new THREE.Group(); mg.position.set(LX, 0, -4); scene.add(mg);
  box(7, 4, 7, std(0x5a5f6c, 0.35, 0.8), 0, 2, 0, mg); cyl(3.0, 1.2, 3.5, std(0x8a8f9c, 0.25, 0.9), 0, 6.0, 0, mg, 24); cyl(1.2, 1.2, 2.5, glassM, 0, 8.8, 0, mg, 16);
  for (let i = 0; i < 8; i++) { const b = box(0.5, 0.5, 0.2, basic([0xff3040, 0x37ff8a, 0xffd23a][i % 3]), -2.6 + (i % 4) * 1.7, 1.2 + Math.floor(i / 4) * 0.9, 3.55, mg, false); b.userData.blink = i; labButtons.push(b); }
  bigCounterTex = canvasTex(512, 160, g => { });
  plane(5, 1.6, new THREE.MeshBasicMaterial({ map: bigCounterTex, toneMapped: false }), 0, 3.0, 3.56, 0, mg);
  plane(6, 1.1, texM(label('HEART COLLECTOR', 512, 96, '#1a1c22', '#ff4060', 900, 0.5)), 0, 4.6, 3.56, 0, mg);
  glow(redGlowT, 12, 0, 8, 0, mg, 0.6);
  // monitor wall (right side x=+21.6, z -18..-4)
  monitorTex = canvasTex(640, 400, g => { });
  const mon = new THREE.Group(); mon.position.set(LX + 21.4, 0, -11); mon.rotation.y = -PI / 2; scene.add(mon);
  box(12.4, 7.6, 0.6, std(0x15171c, 0.4, 0.6), 0, 7.6, -0.2, mon); plane(11.6, 7, new THREE.MeshBasicMaterial({ map: monitorTex, toneMapped: false }), 0, 7.6, 0.12, 0, mon);
  box(14, 2.2, 3, std(0x3a3e48, 0.4, 0.7), 0, 1.1, 1.6, mon); for (let i = 0; i < 10; i++) box(0.6, 0.2, 0.6, basic([0xff3040, 0x37ff8a, 0x3fa8ff, 0xffd23a][i % 4]), -5.4 + i * 1.2, 2.3, 1.6, mon, false);
  // cables on floor
  for (let i = 0; i < 9; i++) { const c = box(0.35, 0.3, 14 + i, lam([0x111111, 0x2a2a2a, 0x7a1018][i % 3]), LX - 6 + i * 1.6, 0.15, 6 + (i % 3)); c.rotation.y = (i - 4) * 0.12; }
  // small side machines with screens + gauges
  for (const [x, z, ry] of [[-21, 6, PI / 2], [-21, -4, PI / 2], [6, 21, PI]]) { const g = new THREE.Group(); g.position.set(LX + x, 0, z); g.rotation.y = ry; scene.add(g); box(4, 6, 2, std(0x4a4e5a, 0.4, 0.7), 0, 3, 0, g); box(2.8, 1.8, 0.1, basic(0x14f08a), 0, 4.2, 1.02, g, false); for (let k = 0; k < 3; k++) { const d = cyl(0.35, 0.35, 0.2, basic(0xffd23a), -1 + k, 2.2, 1.05, g, 12); d.rotation.x = PI / 2; } }
}
export function drawMonitor(t, pulseT) {
  const g = monitorTex.userData.g, w = 640, h = 400; g.fillStyle = '#041018'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(40,255,160,.16)'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.fillStyle = '#123a2c'; g.fillRect(300, 40, 40, 330); g.fillRect(40, 190, 560, 40); // roads
  g.fillStyle = '#1e5a44'; for (let i = 0; i < 18; i++) { const x = 60 + (i % 6) * 90 + (i % 6 > 2 ? 40 : 0), y = 70 + Math.floor(i / 6) * 110 + (Math.floor(i / 6) > 0 ? 30 : 0); if (y > 170 && y < 240) continue; g.fillRect(x, y, 60, 50); }
  g.font = '900 30px MB'; g.fillStyle = '#37ff8a'; g.textAlign = 'center'; g.fillText('TOWN LIFE MONITOR', 320, 34);
  const dots = [[200, 130], [330, 150], [210, 300], [520, 320], [380, 90], [90, 330], [560, 160]];
  dots.forEach(([x, y], i) => { const on = Math.sin(t * 6 + i) > -0.2; g.fillStyle = on ? '#ff3a5a' : '#802030'; g.beginPath(); g.arc(x, y, 9, 0, PI * 2); g.fill(); });
  if (pulseT !== null && pulseT >= 0) { const k = pulseT; const [x, y] = [330, 150]; g.strokeStyle = `rgba(255,60,90,${Math.max(0, 1 - k)})`; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 10 + k * 70, 0, PI * 2); g.stroke(); g.fillStyle = '#fff'; g.font = '900 34px MB'; g.textAlign = 'center'; g.fillText('-1 LIFE', x, y + 80); }
  g.fillStyle = '#ffcf3a'; g.font = '900 28px MB'; g.textAlign = 'center'; g.fillText('COLLECTED: ' + (1280 + Math.floor(t * 3)), 320, h - 22);
  monitorTex.needsUpdate = true;
}
export function drawCounter(txt) { const g = bigCounterTex.userData.g; g.fillStyle = '#100608'; g.fillRect(0, 0, 512, 160); g.font = '900 104px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff3050'; g.fillText(txt, 256, 86); bigCounterTex.needsUpdate = true; }
export const phone = new THREE.Group(); scene.add(phone);
export let phoneTex;
{ box(0.62, 1.15, 0.1, std(0x111318, 0.3, 0.6), 0, 0, 0, phone, false); phoneTex = canvasTex(160, 300, g => { }); const s = plane(0.54, 1.02, new THREE.MeshBasicMaterial({ map: phoneTex, toneMapped: false }), 0, 0, 0.056, 0, phone); }
export function drawPhone(k) {
  const g = phoneTex.userData.g; g.fillStyle = '#0d1a2e'; g.fillRect(0, 0, 160, 300); g.fillStyle = '#2f7de1'; g.fillRect(0, 0, 160, 70);
  g.fillStyle = '#fff'; g.font = '900 30px MB'; g.textAlign = 'center'; g.fillText('POLICE', 80, 46);
  const n = '911'.slice(0, Math.min(3, Math.floor(k * 6))); g.font = '900 54px MB'; g.fillText(n, 80, 140);
  g.font = '900 22px MB'; g.fillStyle = '#9df0ff'; g.fillText('CALLING' + '...'.slice(0, Math.floor(k * 8) % 4), 80, 190);
  g.fillStyle = '#e8402a'; g.beginPath(); g.arc(80, 250, 26, 0, PI * 2); g.fill(); phoneTex.needsUpdate = true;
}
export const teddy = new THREE.Group(); scene.add(teddy);
{ const f = lam(0xb07a44), l = lam(0xe0b886); box(0.9, 1.0, 0.6, f, 0, 0, 0, teddy); box(0.8, 0.7, 0.6, f, 0, 0.8, 0, teddy); for (const s of [-1, 1]) { box(0.28, 0.28, 0.2, f, s * 0.32, 1.22, 0, teddy); box(0.3, 0.6, 0.3, f, s * 0.55, 0.1, 0, teddy); box(0.3, 0.3, 0.4, f, s * 0.25, -0.55, 0.05, teddy); } box(0.36, 0.24, 0.1, l, 0, 0.72, 0.32, teddy); box(0.1, 0.1, 0.06, basic(0x111111), -0.18, 0.92, 0.32, teddy); box(0.1, 0.1, 0.06, basic(0x111111), 0.18, 0.92, 0.32, teddy); box(0.4, 0.14, 0.1, lam(0xe8402a), 0, 0.42, 0.32, teddy); }
