// World: day town, school entrance, grandpa's living room, police office, Alex's bedroom, the infinite white waiting room.
import { THREE, scene, box, cyl, lam, std, basic, canvasTex, texM, glow, warmGlowT, redGlowT, R, PI, V, winGlassM, glassM, mulberry32, HIDE } from './engine.js';
import { mergeGeometries } from '../lib/BufferGeometryUtils.js';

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

export const envLights = { living: [], police: [], bedroom: [], wait: [], school: [], night: [] };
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
for (let z = -130; z <= 130; z += 11) for (const s of [-1, 1]) { if (Math.abs(z) < 14) continue; if ((z + 400) % 22 < 11) tree(s * 13.6, z + 3, 0.8); }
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
// moving traffic
export const cars = [car(0xe8402a), car(0x2f7de1), car(0xffc61a), car(0x2fae6a), car(0xf08ac0), car(0xffffff)];
export function trafficAt(t, skipZ = null) {
  cars.forEach((c, i) => {
    const lane = i % 2 ? 2.8 : -2.8, dir = i % 2 ? -1 : 1, sp = 9 + i * 1.3;
    if (i < 4) { let z = ((i * 61 + dir * t * sp) % 260 + 260) % 260 - 130; if (skipZ !== null && Math.abs(z - skipZ) < 14) z += 28 * dir; c.position.set(lane, 0.1, z); c.rotation.y = dir > 0 ? 0 : PI; }
    else { const x = ((i * 47 + dir * t * sp) % 260 + 260) % 260 - 130; c.position.set(x, 0.1, i % 2 ? -2.8 : 2.8); c.rotation.y = dir > 0 ? PI / 2 : -PI / 2; }
    c.userData.wheels.forEach(w => w.rotation.x = t * sp * 1.5);
  });
}


// ---------- textures ----------
function woodTex(base = '#b07a48', line = '#8c5a30') { const t = canvasTex(256, 256, g => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) { g.fillStyle = line; g.fillRect(0, y, 256, 3); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(80,40,10,.12)'; g.fillRect(R() * 256, y + 6 + R() * 20, 40 + R() * 60, 2); } g.fillStyle = line; g.fillRect(((y * 7) % 256), y, 3, 32); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function tileTex(a, b, n = 4) { const t = canvasTex(256, 256, g => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.strokeStyle = b; g.lineWidth = 4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * 256 / n, 0); g.lineTo(i * 256 / n, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 256 / n); g.lineTo(256, i * 256 / n); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function stripeTex(a, b, w = 32) { const t = canvasTex(256, 256, g => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; for (let x = 0; x < 256; x += w * 2) g.fillRect(x, 0, w, 256); g.fillStyle = 'rgba(255,255,255,.25)'; for (let x = w / 2; x < 256; x += w) for (let y = 16; y < 256; y += 48) { g.beginPath(); g.arc(x, y, 4, 0, PI * 2); g.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function rep(t, x, y) { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; }
function room(x, z, w, d, h, floorM, wallM, o = {}) { // floor + 3 or 4 walls; ceiling never casts shadows
  box(w, 0.4, d, floorM, x, -0.2, z); if (o.ceil !== false) box(w, 0.4, d, o.ceilM || lam(0xf4f1ea), x, h + 0.2, z, scene, false);
  if (!o.noBack) box(w, h, 0.4, wallM, x, h / 2, z - d / 2);
  box(0.4, h, d, wallM, x - w / 2, h / 2, z); if (!o.noRight) box(0.4, h, d, wallM, x + w / 2, h / 2, z);
  if (o.front) box(w, h, 0.4, wallM, x, h / 2, z + d / 2);
}
function frame(x, y, z, w, h, draw, ry = 0, parent = scene) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); box(w + 0.3, h + 0.3, 0.14, lam(0x6a4426), 0, 0, 0, g, false); plane(w, h, texM(canvasTex(256, Math.round(256 * h / w), draw)), 0, 0, 0.08, 0, g); return g; }
export function blockFace(g, x, y, s, o = {}) { // little portrait of a blocky face (posters, photos)
  g.fillStyle = o.skin || '#f2c79a'; g.fillRect(x - s / 2, y - s / 2, s, s); g.fillStyle = o.hair || '#eee'; g.fillRect(x - s / 2, y - s / 2 - s * 0.12, s, s * 0.2); g.fillRect(x - s / 2 - s * 0.08, y - s / 2, s * 0.14, s * 0.5); g.fillRect(x + s / 2 - s * 0.06, y - s / 2, s * 0.14, s * 0.5);
  g.fillStyle = '#161616'; g.fillRect(x - s * 0.28, y - s * 0.08, s * 0.12, s * 0.16); g.fillRect(x + s * 0.16, y - s * 0.08, s * 0.12, s * 0.16);
  if (o.glasses) { g.strokeStyle = '#3a2a1a'; g.lineWidth = s * 0.04; g.beginPath(); g.arc(x - s * 0.22, y, s * 0.15, 0, PI * 2); g.stroke(); g.beginPath(); g.arc(x + s * 0.22, y, s * 0.15, 0, PI * 2); g.stroke(); }
  if (o.must) { g.fillStyle = '#bbb'; g.fillRect(x - s * 0.3, y + s * 0.16, s * 0.6, s * 0.1); }
  g.fillStyle = '#161616'; g.fillRect(x - s * 0.15, y + s * 0.3, s * 0.3, s * 0.05);
}
export function emojiLaugh(g, x, y, r) { // "face with tears of joy", drawn programmatically so it renders everywhere
  g.save(); g.translate(x, y);
  const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); gr.addColorStop(0, '#ffe680'); gr.addColorStop(1, '#f5b400'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, PI * 2); g.fill();
  g.strokeStyle = '#5a3a00'; g.lineWidth = r * 0.12; g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.55, -r * 0.3); g.lineTo(s * r * 0.25, -r * 0.18); g.lineTo(s * r * 0.55, -r * 0.05); g.stroke(); }
  g.fillStyle = '#5a2a00'; g.beginPath(); g.moveTo(-r * 0.6, r * 0.12); g.quadraticCurveTo(0, r * 0.95, r * 0.6, r * 0.12); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.fillRect(-r * 0.45, r * 0.12, r * 0.9, r * 0.14);
  g.fillStyle = '#4fb4ff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.62, -r * 0.02); g.quadraticCurveTo(s * r * 1.15, r * 0.25, s * r * 0.95, r * 0.55); g.quadraticCurveTo(s * r * 0.7, r * 0.55, s * r * 0.62, -r * 0.02); g.fill(); }
  g.restore();
}

// ================= SCHOOL ENTRANCE (x = -400) =================
export const SCX = -400;
{
  ground(SCX, 0, 260, 200); const pave = rep(tileTex('#d9d3c6', '#bfb8a9', 2), 20, 6); box(80, 0.3, 26, lam(0xffffff, { map: pave }), SCX, 0.15, -9);
  road(SCX, 9, 200, 10, false); box(200, 0.4, 0.5, lam(0xbdbdbd), SCX, 0.2, 3.8);
  const g = new THREE.Group(); g.position.set(SCX, 0, -24); scene.add(g);
  const brick = canvasTex(256, 256, q => { q.fillStyle = '#c8644a'; q.fillRect(0, 0, 256, 256); q.fillStyle = '#e6d8c8'; for (let y = 0; y < 256; y += 16) { q.fillRect(0, y, 256, 2); for (let x = (y / 16) % 2 ? 0 : 16; x < 256; x += 32) q.fillRect(x, y, 2, 16); } }); brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(8, 4);
  const bm = lam(0xffffff, { map: brick });
  box(64, 16, 12, bm, 0, 8, 0, g); box(66, 1, 13, lam(0xf2efe6), 0, 16.5, 0, g); box(22, 20, 13, bm, 0, 10, 1, g); box(23, 1, 14, lam(0xf2efe6), 0, 20.5, 1, g);
  for (let f = 0; f < 2; f++) for (let c = -6; c <= 6; c++) { if (Math.abs(c) < 3 && f === 0) continue; box(2.6, 3, 0.2, winGlassM, c * 4.6, 5 + f * 6, 6.1 + (Math.abs(c) < 3 ? 1 : 0), g, false); box(3, 0.3, 0.6, lam(0xffffff), c * 4.6, 3.4 + f * 6, 6.2 + (Math.abs(c) < 3 ? 1 : 0), g, false); }
  box(9, 6, 0.3, std(0x9fd0ef, 0.1, 0.8), 0, 3, 7.6, g, false); box(0.3, 6, 0.4, lam(0xffffff), 0, 3, 7.7, g, false); // glass doors
  for (const s of [-1, 1]) cyl(0.7, 0.7, 12, lam(0xf6f2ea), s * 7, 6, 9.2, g); box(18, 1.2, 4, lam(0xf6f2ea), 0, 12.4, 8.6, g);
  for (let i = 0; i < 3; i++) box(16 - i * 1.5, 0.35, 2 - i * 0.4, lam(0xe0dbd0), 0, 0.3 + i * 0.35 + 0.17, 10.4 - i * 0.6, g);
  plane(14, 2.6, texM(label('SCHOOL', 512, 96, '#1f4fa8', '#ffffff')), 0, 14.6, 7.62, 0, g);
  const clock = canvasTex(128, 128, q => { q.fillStyle = '#fff'; q.beginPath(); q.arc(64, 64, 62, 0, PI * 2); q.fill(); q.strokeStyle = '#222'; q.lineWidth = 6; q.stroke(); q.beginPath(); q.moveTo(64, 64); q.lineTo(64, 24); q.moveTo(64, 64); q.lineTo(92, 70); q.stroke(); });
  const cm = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), texM(clock)); cm.position.set(0, 18.2, 7.62); g.add(cm);
  box(0.3, 18, 0.3, lam(0xd8d8d8), -16, 9, 12, g); const fl = canvasTex(96, 64, q => { q.fillStyle = '#2f7de1'; q.fillRect(0, 0, 96, 64); q.fillStyle = '#fff'; q.fillRect(0, 22, 96, 20); q.fillStyle = '#e8402a'; q.fillRect(0, 26, 96, 12); }); box(4, 2.6, 0.08, texM(fl), -14, 16.4, 12, g, false);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { bush(SCX + s * (14 + i * 6), -15, 0.8); tree(SCX + s * (40 + i * 9), -12 + (i % 2) * 5, 1.1); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) house(SCX + s * (60 + i * 15), 26, PI, 10, 9, 7, houseCols[(i + 3) % 8], roofCols[i % 5]);
}
// gold sports car (scissor doors)
export const goldCar = new THREE.Group(); scene.add(goldCar);
{
  const gm = new THREE.MeshStandardMaterial({ color: 0xffd24a, metalness: 0.72, roughness: 0.28, envMapIntensity: 2.2, emissive: 0x4a3000 }), dm = std(0x15151a, 0.3, 0.6), gl = std(0x10161e, 0.05, 0.9);
  box(3.6, 0.9, 7.2, gm, 0, 0.85, 0, goldCar); box(3.4, 0.5, 2.2, gm, 0, 1.4, 2.4, goldCar); box(3.0, 0.8, 2.8, gl, 0, 1.6, -0.3, goldCar, false);
  const hood = box(3.4, 0.25, 2.6, gm, 0, 1.25, 2.2, goldCar); hood.rotation.x = 0.12;
  box(3.8, 0.12, 0.8, dm, 0, 1.9, -3.4, goldCar); for (const s of [-1, 1]) box(0.15, 0.6, 0.15, dm, s * 1.3, 1.55, -3.3, goldCar);
  for (const s of [-1, 1]) { box(0.9, 0.18, 0.1, basic(0xfffbe0), s * 1.2, 1.05, 3.62, goldCar, false); box(1.0, 0.16, 0.1, basic(0xff2030), s * 1.2, 1.1, -3.62, goldCar, false); }
  const wg = new THREE.CylinderGeometry(0.66, 0.66, 0.55, 18), rimM = std(0xfff0b0, 0.2, 1); goldCar.userData.wheels = [];
  for (const [x, z] of [[-1.7, -2.3], [1.7, -2.3], [-1.7, 2.3], [1.7, 2.3]]) { const w = new THREE.Mesh(wg, dm); w.rotation.z = PI / 2; w.position.set(x, 0.66, z); w.castShadow = true; goldCar.add(w); goldCar.userData.wheels.push(w); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.58, 10), rimM); r.rotation.z = PI / 2; r.position.set(x, 0.66, z); goldCar.add(r); }
  const door = new THREE.Group(); door.position.set(-1.8, 1.1, 1.2); goldCar.add(door); box(0.14, 1.0, 2.6, gm, 0, 0.2, -1.3, door); box(0.1, 0.6, 2.0, gl, 0.02, 0.9, -1.4, door, false); goldCar.userData.door = door;
  goldCar.position.y = HIDE;
}

// ================= GRANDPA'S LIVING ROOM (x = 2000) =================
export const LRX = 2000;
export const livingTV = { scr: null }; export let remote, armchair;
{
  const wall = lam(0xffffff, { map: rep(stripeTex('#e9c89a', '#e2bd8a', 20), 4, 1) }), floor = lam(0xffffff, { map: rep(woodTex(), 4, 4) });
  room(LRX, 0, 26, 22, 11, floor, wall, { front: true });
  box(26, 1.2, 0.5, lam(0x8c5a30), LRX, 0.6, -10.7); // skirting
  // window with daylight
  box(7, 5, 0.3, lam(0xffffff), LRX + 6, 5.5, -10.75, scene, false); plane(6.4, 4.4, basic(0xbfe6ff), LRX + 6, 5.5, -10.55);
  box(0.25, 4.4, 0.2, lam(0xffffff), LRX + 6, 5.5, -10.45, scene, false); box(6.4, 0.25, 0.2, lam(0xffffff), LRX + 6, 5.5, -10.45, scene, false);
  for (const s of [-1, 1]) box(1.4, 6.4, 0.3, lam(0xb8433a), LRX + 6 + s * 4, 5.6, -10.3, scene, false);
  glow(warmGlowT, 12, LRX + 6, 5.5, -9.8, scene, 0.35);
  // bookshelf
  box(6, 8, 1.6, lam(0x7a4a26), LRX - 8.5, 4, -9.8); for (let s = 0; s < 4; s++) { box(5.6, 0.2, 1.4, lam(0x5e3a1c), LRX - 8.5, 1 + s * 2, -9.6); for (let b = 0; b < 9; b++) box(0.45, 1.4 + R() * 0.3, 1.0, lam([0xc0392b, 0x2f7de1, 0x2fae6a, 0xf2c230, 0x8a4fd6, 0xe46fb0][b % 6]), LRX - 10.8 + b * 0.55, 1.85 + s * 2, -9.5); }
  frame(LRX - 1.5, 6.5, -10.45, 3.2, 2.4, q => { q.fillStyle = '#9fd8ff'; q.fillRect(0, 0, 256, 192); q.fillStyle = '#6fc45a'; q.fillRect(0, 130, 256, 62); blockFace(q, 90, 100, 60, { hair: '#eee', glasses: true, must: true }); blockFace(q, 170, 118, 40, { hair: '#141414' }); });
  frame(LRX + 1.4, 7.2, -10.45, 1.8, 2.2, q => { q.fillStyle = '#f4e1b8'; q.fillRect(0, 0, 256, 312); q.fillStyle = '#e8402a'; q.beginPath(); q.arc(128, 150, 70, 0, PI * 2); q.fill(); });
  // rug
  const rug = canvasTex(256, 192, q => { q.fillStyle = '#a8322a'; q.fillRect(0, 0, 256, 192); q.strokeStyle = '#f2c86a'; q.lineWidth = 10; q.strokeRect(14, 14, 228, 164); q.fillStyle = '#f2c86a'; for (let i = 0; i < 5; i++) { q.beginPath(); q.arc(48 + i * 40, 96, 12, 0, PI * 2); q.fill(); } });
  box(12, 0.08, 8, texM(rug), LRX + 1, 0.04, 0, scene, false);
  // grandpa's armchair (faces +z)
  armchair = new THREE.Group(); armchair.position.set(LRX - 3, 0, -3.5); scene.add(armchair); const cm = lam(0x3f6a4a), cm2 = lam(0x2f5238);
  box(4.4, 1.6, 3.6, cm, 0, 0.8, 0, armchair); box(4.4, 3.6, 1.0, cm, 0, 3.0, -1.4, armchair); for (const s of [-1, 1]) box(0.9, 2.6, 3.6, cm2, s * 2.2, 1.6, 0, armchair); box(3.4, 0.5, 2.6, lam(0x4f7a58), 0, 1.85, 0.3, armchair);
  for (const [x, z] of [[-1.9, 1.5], [1.9, 1.5], [-1.9, -1.5], [1.9, -1.5]]) box(0.3, 0.5, 0.3, lam(0x5e3a1c), x, -0.05, z, armchair);
  // side table, tea, lamp
  box(1.8, 2.4, 1.8, lam(0x7a4a26), LRX - 6.4, 1.2, -3.5); cyl(0.3, 0.25, 0.5, lam(0xffffff), LRX - 6.2, 2.65, -3.3); cyl(0.5, 0.7, 2.0, lam(0xf2e2b8), LRX - 6.6, 3.9, -3.8);
  const lampL = new THREE.PointLight(0xffc880, 40, 18, 1.5); lampL.position.set(LRX - 6.6, 4.2, -3.2); scene.add(lampL); envLights.living.push(lampL); glow(warmGlowT, 3, LRX - 6.6, 3.9, -3.6, scene, 0.6);
  // TV on a cabinet in front of the armchair (faces -z)
  box(7, 2.2, 2, lam(0x5e3a1c), LRX - 3, 1.1, 8.5); box(6, 3.6, 0.4, lam(0x141418), LRX - 3, 4.2, 8.6);
  livingTV.tex = canvasTex(256, 160, q => { q.fillStyle = '#2a6fd0'; q.fillRect(0, 0, 256, 160); }); livingTV.scr = plane(5.5, 3.1, new THREE.MeshBasicMaterial({ map: livingTV.tex }), LRX - 3, 4.2, 8.38, PI);
  // TV remote (spins after grandpa vanishes)
  remote = new THREE.Group(); scene.add(remote); box(0.45, 0.16, 1.2, lam(0x1c1c22), 0, 0, 0, remote); for (let i = 0; i < 6; i++) box(0.12, 0.06, 0.12, basic(i ? 0x9a9aa8 : 0xff3030), (i % 2 - 0.5) * 0.18, 0.1, 0.4 - Math.floor(i / 2) * 0.25, remote, false);
  // toys for little Alex
  for (let i = 0; i < 6; i++) box(0.6, 0.6, 0.6, lam([0xff6a9a, 0x3fa8ff, 0xffd23a, 0x37c86a, 0xff7f2a, 0x8a4fd6][i]), LRX + 3.5 + (i % 3) * 0.8, 0.3 + Math.floor(i / 3) * 0.6, 1.8 + (i % 2) * 0.4);
  const hl = new THREE.PointLight(0xfff0dc, 60, 30, 1.2); hl.position.set(LRX, 9.5, 0); scene.add(hl); envLights.living.push(hl);
}
export function drawLivingTV(t) { const q = livingTV.tex.userData.g || livingTV.tex.image.getContext('2d'); q.fillStyle = '#2a6fd0'; q.fillRect(0, 0, 256, 160); q.fillStyle = '#6fc45a'; q.fillRect(0, 110, 256, 50); q.fillStyle = '#fff'; q.beginPath(); q.arc(40 + (t * 60) % 200, 90 - Math.abs(Math.sin(t * 5)) * 40, 12, 0, PI * 2); q.fill(); q.fillStyle = '#ffd23a'; q.fillRect(20, 14, 70, 12); livingTV.tex.needsUpdate = true; }

// ================= POLICE OFFICE (x = 2400) =================
export const PX = 2400;
export let posterTex;
{
  room(PX, 0, 24, 18, 10, lam(0xffffff, { map: rep(tileTex('#c9ccd4', '#a9adb8'), 6, 5) }), lam(0x9fb4cc), { front: false });
  box(24, 3, 0.5, lam(0x2a4a7a), PX, 1.5, -8.8);
  plane(9, 1.8, texM(label('POLICE', 512, 100, '#1f3a6e', '#ffffff')), PX - 4, 8.2, -8.75);
  const desk = new THREE.Group(); desk.position.set(PX, 0, -1); scene.add(desk);
  box(10, 0.4, 4, lam(0x6a4a2a), 0, 3.2, 0, desk); box(9.6, 3, 0.3, lam(0x5a3a1c), 0, 1.6, 1.8, desk); for (const s of [-1, 1]) box(0.4, 3, 3.6, lam(0x5a3a1c), s * 4.7, 1.6, 0, desk);
  box(2.4, 1.6, 0.2, lam(0x141418), -2.5, 4.4, -1, desk); box(2.1, 1.3, 0.05, basic(0x3fa8ff), -2.5, 4.4, -0.88, desk, false); box(0.3, 0.6, 0.3, lam(0x141418), -2.5, 3.6, -1, desk);
  for (let i = 0; i < 4; i++) box(1.6, 0.06, 2.1, lam(0xffffff), 1.2 + i * 0.05, 3.45 + i * 0.07, 0.2 + i * 0.03, desk, false);
  cyl(0.32, 0.3, 0.7, lam(0xffffff), 3.6, 3.75, 0.4, desk); box(2, 0.5, 1.4, lam(0xf2a0c8), -0.4, 3.65, 0.6, desk);
  for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.14, 8, 14), lam([0xf26aa0, 0x7a4a2a, 0xffd23a][i])); d.rotation.x = PI / 2; d.position.set(-0.9 + i * 0.5, 4.0, 0.6); desk.add(d); }
  posterTex = canvasTex(256, 340, () => {}); drawPoster(false);
  box(4.6, 6, 0.2, lam(0x8a6a4a), PX + 6, 5.8, -8.7); plane(3.4, 4.5, texM(posterTex), PX + 6, 5.8, -8.55);
  box(0.6, 0.6, 0.06, basic(0xff3030), PX + 6, 8.2, -8.5, scene, false);
  for (let i = 0; i < 3; i++) box(2.6, 7, 1.6, lam(0x7a8494), PX - 9 + i * 0.1, 3.5, -7.6 + i * 2.4);
  const pl = new THREE.PointLight(0xe8f0ff, 70, 30, 1.2); pl.position.set(PX, 9, 0); scene.add(pl); envLights.police.push(pl);
}
export function drawPoster(stamp) {
  const q = posterTex.image.getContext('2d'); q.fillStyle = '#fffbe8'; q.fillRect(0, 0, 256, 340); q.fillStyle = '#c0392b'; q.font = '900 50px MB'; q.textAlign = 'center'; q.fillText('MISSING', 128, 56);
  q.fillStyle = '#9fd8ff'; q.fillRect(38, 76, 180, 160); blockFace(q, 128, 166, 100, { hair: '#eee', glasses: true, must: true });
  q.fillStyle = '#222'; q.font = '900 22px MB'; q.fillText('GRANDPA', 128, 270); q.font = '700 17px MB'; q.fillText('PRESSED HIS BUTTON', 128, 300);
  if (stamp) { q.save(); q.translate(128, 170); q.rotate(-0.35); q.strokeStyle = '#e01f2a'; q.lineWidth = 9; q.strokeRect(-118, -34, 236, 68); q.fillStyle = '#e01f2a'; q.font = '900 40px MB'; q.textBaseline = 'middle'; q.fillText('CASE CLOSED', 0, 3); q.restore(); }
  posterTex.needsUpdate = true;
}

// ================= ALEX'S BEDROOM (x = 1600) =================
export const BX = 1600;
export let bedDoor, doorLock, curtains = [];
{
  const wp = canvasTex(256, 256, q => { q.fillStyle = '#3a4f86'; q.fillRect(0, 0, 256, 256); q.fillStyle = '#ffe9a0'; for (let i = 0; i < 26; i++) { const x = R() * 256, y = R() * 256; q.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3 : 8, a = -PI / 2 + k * PI / 5; q.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } q.fill(); } }); wp.wrapS = wp.wrapT = THREE.RepeatWrapping; wp.repeat.set(3, 1);
  const wall = lam(0xffffff, { map: wp }), floor = lam(0xffffff, { map: rep(woodTex('#8a6a50', '#6a4a30'), 3, 3) });
  // floor, side walls, ceiling; back wall built around a window opening so moonlight falls in
  room(BX, 0, 20, 18, 10, floor, wall, { noBack: true, front: true });
  const Z = -9; box(6.5, 10, 0.4, wall, BX - 6.75, 5, Z); box(6.5, 10, 0.4, wall, BX + 6.75, 5, Z); box(7, 3, 0.4, wall, BX, 1.5, Z); box(7, 2.4, 0.4, wall, BX, 8.8, Z);
  box(7.2, 0.3, 0.6, lam(0xffffff), BX, 3.1, Z + 0.1, scene, false); box(0.25, 4.6, 0.3, lam(0xffffff), BX, 5.3, Z, scene, false); box(7, 0.25, 0.3, lam(0xffffff), BX, 5.3, Z, scene, false);
  plane(30, 20, new THREE.MeshBasicMaterial({ color: 0x0a1440, fog: false }), BX, 6, Z - 14); glow(warmGlowT, 8, BX + 1.8, 7, Z - 10, scene, 0.9).material.fog = false;
  { const mm = new THREE.Mesh(new THREE.CircleGeometry(1.2, 24), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false })); mm.position.set(BX + 1.8, 7, Z - 9.9); scene.add(mm); }
  for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.08), basic(0xffffff, { fog: false })); s.position.set(BX - 12 + R() * 24, 2 + R() * 14, Z - 13.9); scene.add(s); }
  for (const s of [-1, 1]) { const c = box(3.8, 6.4, 0.3, lam(0x2a6a8a), BX + s * 3.6, 5.6, Z + 0.45, scene, true); c.userData.s = s; curtains.push(c); }
  box(8.4, 0.2, 0.2, lam(0xdadada), BX, 8.9, Z + 0.45, scene, false);
  // bed
  box(6, 1.6, 9, lam(0x6a4a30), BX - 6.5, 0.8, -3.5); box(5.6, 0.8, 8.6, lam(0xf2f2f2), BX - 6.5, 1.9, -3.5); box(5.7, 0.5, 5.6, lam(0x2f7de1), BX - 6.5, 2.45, -2); box(3, 0.6, 1.8, lam(0xffffff), BX - 6.5, 2.6, -6.8); box(6, 3.6, 0.5, lam(0x6a4a30), BX - 6.5, 1.8, -8.2);
  // desk + gaming stuff
  box(5, 0.3, 2.4, lam(0xf2f2f2), BX + 6.5, 3.2, -7.4); for (const s of [-1, 1]) box(0.3, 3.2, 2.2, lam(0xdadada), BX + 6.5 + s * 2.3, 1.6, -7.4); box(2.6, 1.6, 0.2, lam(0x141418), BX + 6.5, 4.4, -8.1); box(2.4, 1.4, 0.05, basic(0x1a2a6a), BX + 6.5, 4.4, -7.98, scene, false);
  frame(BX - 3.2, 6.4, -8.75, 2.2, 3, q => { q.fillStyle = '#e8402a'; q.fillRect(0, 0, 256, 350); q.fillStyle = '#ffd23a'; q.font = '900 64px MB'; q.textAlign = 'center'; q.fillText('GAME', 128, 120); q.fillText('ON', 128, 200); });
  // door on the right wall (+x), with a lock latch
  bedDoor = new THREE.Group(); bedDoor.position.set(BX + 9.75, 0, 3.2); scene.add(bedDoor); box(0.3, 7.6, 3.6, lam(0xf2efe6), 0, 3.8, -1.8, bedDoor); box(0.4, 7.9, 0.3, lam(0xffffff), 0, 3.9, 0.05, bedDoor, false); box(0.4, 7.9, 0.3, lam(0xffffff), 0, 3.9, -3.65, bedDoor, false);
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), std(0xffd34a, 0.3, 0.9)); kn.position.set(-0.3, 3.6, -3.1); bedDoor.add(kn);
  doorLock = box(0.12, 0.18, 0.5, std(0xcfcfcf, 0.3, 0.9), -0.25, 4.4, -2.9, bedDoor, false); box(0.12, 0.3, 0.3, std(0xcfcfcf, 0.3, 0.9), -0.25, 4.4, -3.35, bedDoor, false);
  box(8, 0.06, 5, lam(0x8a4fd6), BX + 1, 0.03, 0, scene, false);
  const nl = new THREE.PointLight(0x7a9aff, 45, 26, 1.3); nl.position.set(BX, 6, 2); scene.add(nl); envLights.bedroom.push(nl);
}

// ================= THE INFINITE WHITE WAITING ROOM (x = 3000) =================
export const WX = 3000;
export let bigScreenTex, bigScreen, gpaSofa, gpaTV, gpaController, ceilPanelM;
const screenTexes = [];
{
  const ft = rep(tileTex('#f7f8fa', '#e6e9ef', 2), 400, 400); const fm = new THREE.Mesh(new THREE.BoxGeometry(1600, 1, 1600), new THREE.MeshLambertMaterial({ map: ft })); fm.position.set(WX, -0.5, -300); fm.receiveShadow = true; scene.add(fm);
  box(1600, 1, 1600, lam(0xffffff, { emissive: 0x9a9a9a }), WX, 34.5, -300, scene, false);
  { // ceiling light panels
    const pg = new THREE.BoxGeometry(6, 0.2, 2.4), pm = new THREE.MeshBasicMaterial({ color: 0xffffff }); ceilPanelM = pm; const n = 26 * 40; const im = new THREE.InstancedMesh(pg, pm, n); let i = 0; const m = new THREE.Matrix4();
    for (let a = 0; a < 26; a++) for (let b = 0; b < 40; b++) { m.makeTranslation(WX - 260 + a * 20, 33.9, 30 - b * 16); im.setMatrixAt(i++, m); } scene.add(im);
  }
  // rows of chairs with seated blocky people (instanced: "thousands")
  const rnd = mulberry32(77); const seats = [];
  for (let x = -96; x <= 96; x += 3.4) { if (Math.abs(x) < 6.5) continue; for (let z = 14; z > -260; z -= 5.2) { if (x > 2 && x < 19 && z > -64 && z < -38) continue; seats.push([x, z]); } }
  const N = seats.length; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1), e = new THREE.Euler(), col = new THREE.Color();
  const chairG = (() => { const a = new THREE.BoxGeometry(2.4, 0.3, 2.2); a.translate(0, 1.7, 0); const b = new THREE.BoxGeometry(2.4, 2.4, 0.3); b.translate(0, 3.0, -1.0); const l = new THREE.BoxGeometry(2.2, 1.6, 2.0); l.translate(0, 0.8, 0); return mergeG([a, b, l]); })();
  const chairs = new THREE.InstancedMesh(chairG, lam(0x8fb8e8), N);
  const parts = { torso: [new THREE.BoxGeometry(2, 2, 1), 3.75, 0], legs: [mergeG([tr(new THREE.BoxGeometry(0.96, 0.96, 2.0), -0.5, 2.3, 0.6), tr(new THREE.BoxGeometry(0.96, 0.96, 2.0), 0.5, 2.3, 0.6), tr(new THREE.BoxGeometry(0.96, 1.9, 0.96), -0.5, 0.95, 1.6), tr(new THREE.BoxGeometry(0.96, 1.9, 0.96), 0.5, 0.95, 1.6)])],
    arms: [mergeG([tr(new THREE.BoxGeometry(0.96, 2, 0.96), -1.5, 3.7, 0.25), tr(new THREE.BoxGeometry(0.96, 2, 0.96), 1.5, 3.7, 0.25)])], head: [new THREE.BoxGeometry(1.3, 1.3, 1.3)], hair: [new THREE.BoxGeometry(1.42, 0.38, 1.42)] };
  const faceW = faceTexW(); const skinW = lam(0xffffff);
  const mk = (geo, mat) => { const im = new THREE.InstancedMesh(geo, mat, N); scene.add(im); return im; };
  const T = mk(parts.torso[0], lam(0xffffff)), Lg = mk(parts.legs[0], lam(0xffffff)), A = mk(parts.arms[0], lam(0xffffff)), Hd = mk(parts.head[0], [skinW, skinW, skinW, skinW, new THREE.MeshLambertMaterial({ map: faceW }), skinW]), Hr = mk(parts.hair[0], lam(0xffffff));
  const pz = new THREE.InstancedMesh(pizzaGeo(), [lam(0xffd36a), lam(0xd8402a), lam(0xc8823a)], N); scene.add(pz);
  const shirt = [0xd23b3b, 0x2f7de1, 0x2fb36a, 0xf2c230, 0xffffff, 0x8a4fd6, 0xff7f2a, 0x3fc6d0, 0xe46fb0, 0x5a5f6c], pant = [0x2b3a67, 0x222222, 0x5a4632, 0x3b5d3b, 0x444c5a], skin = [0xf2c79a, 0xe0ac7e, 0xf5d2b0, 0xc98d5f, 0x8d5a3a], hairC = [0x1a1a1a, 0x3b2416, 0x6b4423, 0xd8b040, 0xeeeeee, 0xe8282b];
  let k = 0;
  seats.forEach(([x, z], i) => {
    const ry = (rnd() < 0.5 ? 0 : PI) + (rnd() - 0.5) * 0.1, sx = WX + x + (rnd() - 0.5) * 0.3; q.setFromEuler(e.set(0, ry, 0)); m.compose(p.set(sx, 0, z), q, s); chairs.setMatrixAt(i, m);
    if (rnd() < 0.2) { m.makeScale(0, 0, 0); for (const im of [T, Lg, A, Hd, Hr, pz]) im.setMatrixAt(i, m); return; }
    m.compose(p.set(sx, 0, z), q, s); for (const im of [T, Lg, A]) im.setMatrixAt(i, m);
    T.setColorAt(i, col.set(shirt[Math.floor(rnd() * 10)])); A.setColorAt(i, col); Lg.setColorAt(i, col.set(pant[Math.floor(rnd() * 5)]));
    const sleep = rnd() < 0.2; const hq = new THREE.Quaternion().setFromEuler(e.set(sleep ? 0.5 : 0, ry + (rnd() - 0.5) * 0.8, sleep ? 0.3 : 0)); const hp = new THREE.Vector3(0, 5.4, 0).applyQuaternion(q).add(p.set(sx, 0, z));
    m.compose(hp, hq, s); Hd.setMatrixAt(i, m); Hd.setColorAt(i, col.set(skin[Math.floor(rnd() * 5)]));
    const hrp = new THREE.Vector3(0, 0.78, 0).applyQuaternion(hq).add(hp); m.compose(hrp, hq, s); Hr.setMatrixAt(i, m); Hr.setColorAt(i, col.set(hairC[Math.floor(rnd() * 6)]));
    if (rnd() < 0.3) { const pp = new THREE.Vector3(0.4, 4.6, 1.3).applyQuaternion(q).add(p.set(sx, 0, z)); m.compose(pp, new THREE.Quaternion().setFromEuler(e.set(-1.0, ry, 0)), s); pz.setMatrixAt(i, m); } else { m.makeScale(0, 0, 0); pz.setMatrixAt(i, m); }
  });
  scene.add(chairs); for (const im of [chairs, T, Lg, A, Hd, Hr, pz]) { im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; }
  // gaming corners: TVs with glowing screens spread across the room
  for (let i = 0; i < 60; i++) {
    let x = WX + (rnd() < 0.5 ? -1 : 1) * (9 + rnd() * 90), z = -10 - rnd() * 240; if (x > WX && x < WX + 22 && z > -70 && z < -30) x += 30; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rnd() * PI * 2; scene.add(g);
    box(3.6, 2.4, 0.3, lam(0x141418), 0, 6.6, 0, g, false); box(0.3, 5.4, 0.3, lam(0x9aa0aa), 0, 2.7, -0.1, g, false); const st = gameTex(i % 4); plane(3.3, 2.1, new THREE.MeshBasicMaterial({ map: st }), 0, 6.6, 0.17, 0, g);
  }
  // grandpa's sofa, TV, console
  gpaSofa = new THREE.Group(); gpaSofa.position.set(WX + 10, 0, -52); gpaSofa.rotation.y = -PI / 2; scene.add(gpaSofa); const sm = lam(0xd8452f), sm2 = lam(0xb8352a);
  box(8, 1.6, 3.6, sm, 0, 0.8, 0, gpaSofa); box(8, 3.4, 1.0, sm, 0, 2.6, -1.4, gpaSofa); for (const s2 of [-1, 1]) box(0.9, 2.4, 3.6, sm2, s2 * 4.0, 1.4, 0, gpaSofa); for (const s2 of [-1, 1]) box(3.4, 0.5, 2.8, lam(0xe85a40), s2 * 1.8, 1.85, 0.3, gpaSofa);
  gpaTV = new THREE.Group(); gpaTV.position.set(WX + 6, 0, -57); gpaTV.rotation.y = PI / 4; scene.add(gpaTV); box(5, 1.6, 1.4, lam(0xf2f2f2), 0, 0.8, 0, gpaTV); box(4.6, 2.8, 0.3, lam(0x141418), 0, 3.2, 0, gpaTV); const gt = gameTex(1); plane(4.3, 2.5, new THREE.MeshBasicMaterial({ map: gt }), 0, 3.2, 0.17, 0, gpaTV);
  box(1.0, 0.3, 0.8, lam(0x222228), 1.6, 1.75, 0, gpaTV);
  box(3, 0.6, 2, lam(0xf2e2b8), WX + 12.5, 0.3, -46.5, scene, true); // pizza box on the floor
  gpaController = controller(); 
  // the GIANT screen hanging over the room
  bigScreen = new THREE.Group(); bigScreen.position.set(WX - 2, 19.5, -112); scene.add(bigScreen);
  box(28, 28, 1.2, lam(0x1a1c22), 0, 0, 0, bigScreen, false); for (const s2 of [-1, 1]) box(0.5, 8, 0.5, lam(0x8a8f99), s2 * 10, 17, 0, bigScreen, false);
  bigScreenTex = canvasTex(640, 640, () => {}); bigScreen.userData.scr = plane(26.4, 26.4, new THREE.MeshBasicMaterial({ map: bigScreenTex, toneMapped: false, fog: false }), 0, 0, 0.62, 0, bigScreen);
  bigScreen.userData.glow = glow(warmGlowT, 60, 0, 0, 2, bigScreen, 0); bigScreen.userData.glow.material.color.set(0xff4050);
}
function tr(g, x, y, z) { g.translate(x, y, z); return g; }
function mergeG(list) { const n = list.map(g => g.toNonIndexed()); for (const g of n) { g.clearGroups(); } return mergeGeometries(n); }
function faceTexW() { return canvasTex(128, 128, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#161616'; g.beginPath(); g.ellipse(42, 56, 9, 12, 0, 0, PI * 2); g.ellipse(86, 56, 9, 12, 0, 0, PI * 2); g.fill(); g.lineWidth = 6; g.strokeStyle = '#161616'; g.beginPath(); g.arc(64, 78, 18, 0.2 * PI, 0.8 * PI); g.stroke(); }); }
function pizzaGeo() { const sh = new THREE.Shape(); sh.moveTo(-0.6, 0.7); sh.lineTo(0.6, 0.7); sh.lineTo(0, -0.7); sh.closePath(); const base = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }); base.clearGroups(); base.addGroup(0, Infinity, 0);
  const pep = []; for (const [x, y] of [[-0.2, 0.35], [0.22, 0.4], [0, 0]]) pep.push(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10).rotateX(PI / 2).translate(x, y, 0.15)); const pg = mergeGeometries(pep.map(g => g.toNonIndexed()));
  const crust = new THREE.BoxGeometry(1.3, 0.2, 0.18).translate(0, 0.72, 0.06); const all = [base.toNonIndexed(), pg, crust.toNonIndexed()]; const merged = mergeGeometries(all, true); return merged; }
export function pizzaSlice() { const m = new THREE.Mesh(pizzaGeo(), [lam(0xffd36a), lam(0xd8402a), lam(0xc8823a)]); m.castShadow = true; scene.add(m); m.position.y = HIDE; return m; }
export function controller() { const g = new THREE.Group(); scene.add(g); const cm = lam(0x2a2a32); box(1.1, 0.25, 0.6, cm, 0, 0, 0, g); for (const s of [-1, 1]) box(0.38, 0.3, 0.6, cm, s * 0.55, -0.05, -0.15, g); box(0.14, 0.06, 0.14, basic(0x3fa8ff), 0.3, 0.14, 0.05, g, false); box(0.14, 0.06, 0.14, basic(0xff3a4a), 0.42, 0.14, -0.06, g, false); box(0.2, 0.06, 0.06, basic(0xdddddd), -0.32, 0.14, 0, g, false); g.position.y = HIDE; return g; }
function gameTex(kind) { const t = canvasTex(256, 160, g => { g.fillStyle = ['#1a2a6a', '#2a7a3a', '#6a1a5a', '#1a5a7a'][kind]; g.fillRect(0, 0, 256, 160); g.fillStyle = '#ffd23a'; g.fillRect(20, 120, 216, 10); g.fillStyle = '#ff5a5a'; g.fillRect(60 + kind * 30, 80, 24, 40); g.fillStyle = '#5affc0'; g.fillRect(170, 70 - kind * 8, 30, 30); g.fillStyle = '#fff'; g.font = '900 20px MB'; g.fillText(['LEVEL 999', 'KART RACE', 'BLOCK WAR', 'FISHING'][kind], 14, 28); }); screenTexes.push(t); return t; }
// screen content: queue position + waiting time (drawn programmatically so spelling and numbers are exact)
export function drawBigScreen(k, t) { // k: 0 off, 0..1 boot, then lines appear
  const g = bigScreenTex.image.getContext('2d'); const w = 640, h = 640; g.fillStyle = '#05060a'; g.fillRect(0, 0, w, h); if (k <= 0) { bigScreenTex.needsUpdate = true; return; }
  const boot = Math.min(1, k * 3); g.fillStyle = `rgba(30,60,140,${0.35 * boot})`; g.fillRect(0, 0, w, h);
  g.strokeStyle = `rgba(90,200,255,${0.2 * boot})`; g.lineWidth = 2; for (let y = 0; y < h; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#ff3b4a'; g.lineWidth = 10; g.strokeRect(18, 18, w - 36, h - 36);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (k > 0.25) { g.fillStyle = '#ffffff'; g.font = '900 46px MB'; g.fillText('YOUR POSITION', w / 2, 82); g.fillText('IN QUEUE:', w / 2, 134); }
  if (k > 0.35) { g.fillStyle = '#ffd400'; g.font = '900 96px MB'; g.fillText('8,432,917', w / 2, 226); }
  if (k > 0.6) { g.fillStyle = '#ffffff'; g.font = '900 46px MB'; g.fillText('ESTIMATED', w / 2, 352); g.fillText('WAITING TIME:', w / 2, 404); }
  if (k > 0.75) { const f = 1 + 0.06 * Math.sin(t * 9); g.save(); g.translate(w / 2, 512); g.scale(f, f); g.fillStyle = '#ff3b4a'; g.font = '900 100px MB'; g.fillText('742 YEARS', 0, 0); g.restore(); }
  bigScreenTex.needsUpdate = true;
}

// ---------- Alex's phone ----------
export const phone = new THREE.Group(); scene.add(phone); export let phoneTex;
{ box(1.6, 3.2, 0.18, std(0x15161c, 0.3, 0.6), 0, 0, 0, phone); phoneTex = canvasTex(320, 640, () => {}); const s = plane(1.46, 2.92, new THREE.MeshBasicMaterial({ map: phoneTex, toneMapped: false }), 0, 0, 0.1, 0, phone); box(0.5, 0.08, 0.05, lam(0x05050a), 0, 1.45, 0.1, phone, false); phone.position.y = HIDE; }
export function drawPhone(k, t) { // k: notification slide 0..1, then message expands
  const g = phoneTex.image.getContext('2d'); const w = 320, h = 640;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3f8a'); gr.addColorStop(1, '#7a3a9a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 86px MB'; g.fillText('22:41', w / 2, 150);
  const y = -150 + easeOutQ(k) * 360; g.save(); g.translate(0, y);
  g.fillStyle = 'rgba(255,255,255,.96)'; roundRect(g, 16, 0, w - 32, 250, 28); g.fill();
  g.fillStyle = '#2fae4a'; roundRect(g, 32, 18, 54, 54, 14); g.fill(); g.fillStyle = '#fff'; g.font = '900 30px MB'; g.fillText('J', 59, 56);
  g.textAlign = 'left'; g.fillStyle = '#111'; g.font = '900 34px MB'; g.fillText('JAKE:', 100, 58); g.fillStyle = '#888'; g.font = '700 18px MB'; g.fillText('now', 250, 56);
  g.fillStyle = '#111'; g.font = '800 30px MB'; g.fillText('Bro, I was joking.', 32, 120); g.fillText('My dad won the', 32, 162); g.fillText('lottery.', 32, 204);
  emojiLaugh(g, 172, 194, 22); g.restore();
  phoneTex.needsUpdate = true;
}
function easeOutQ(k) { k = Math.max(0, Math.min(1, k)); return 1 - Math.pow(1 - k, 3); }
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
