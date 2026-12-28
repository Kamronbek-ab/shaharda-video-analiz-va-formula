// World for Episode 1: one street with houses 10–16, the black house 13, fog, rusty cars, the morning lot and its message.
import { THREE, scene, box, cyl, lam, std, basic, canvasTex, texM, glow, warmGlowT, redGlowT, R, PI, V, winGlassM, glassM, mulberry32, HIDE } from './engine.js';
export const envLights = { street: [], inside: [] };
function label(txt, w, h, bg, fg, font = 900, size = 0.62) {
  return canvasTex(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `${font} ${Math.round(h * size)}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + h * 0.04); });
}
function plane(w, h, mat, x, y, z, ry = 0, parent = scene) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; }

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


// ---------- skies ----------
const grad = (stops) => canvasTex(8, 256, g => { const gr = g.createLinearGradient(0, 0, 0, 256); for (const [k, c] of stops) gr.addColorStop(k, c); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); });
const SKIES = {
  day: grad([[0, '#3d8fe8'], [0.45, '#7cc0f5'], [0.62, '#d8eefc'], [1, '#f4f0e0']]),
  morning: grad([[0, '#5aa2ec'], [0.45, '#a6d4f7'], [0.6, '#fbe3c0'], [1, '#fff2dc']]),
  dusk: grad([[0, '#1b1640'], [0.35, '#4a2a6a'], [0.52, '#c2506a'], [0.6, '#f59a50'], [1, '#ffd28a']]),
  fog: grad([[0, '#2c3430'], [0.5, '#56625a'], [0.62, '#7a857c'], [1, '#8a948a']]),
};
export const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.MeshBasicMaterial({ map: SKIES.day, side: THREE.BackSide, fog: false, toneMapped: false })); scene.add(sky);
export const clouds = new THREE.Group(); scene.add(clouds);
for (let i = 0; i < 22; i++) { const c = new THREE.Group(); const n = 3 + Math.floor(R() * 3); for (let j = 0; j < n; j++) box(8 + R() * 10, 3 + R() * 3, 6 + R() * 6, lam(0xffffff, { emissive: 0x777777 }), j * 7 - n * 3, R() * 2, R() * 4, c, false); c.position.set(-300 + R() * 600, 70 + R() * 40, -320 + R() * 640); clouds.add(c); }
export function setSky(mode, camPos) { sky.position.copy(camPos); sky.material.map = SKIES[mode]; sky.material.needsUpdate = true; clouds.visible = mode === 'day' || mode === 'morning'; }

// ================= THE STREET =================
// Road along z at x=0; the numbered houses stand on the right side (x=22), fronts facing the road (-x).
ground(0, 0, 600, 600);
road(0, 0, 12, 300, true);
for (const s of [-1, 1]) walkway(s * 9, 0, 6, 300);
const houseCols = [0xf2a68a, 0x8ec5e8, 0xf2d27a, 0xa6d68e, 0xf0a0c0, 0xb9a6e8, 0xf6c08a, 0xffffff];
const roofCols = [0xc2452f, 0x3a5a8a, 0x5a3a2a, 0x2f6a4a, 0x8a2f4a];
function plateTex(n, bg = '#f4ecd8', fg = '#1a1a1a') { return canvasTex(256, 160, g => { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, 248, 152, 30); g.fill(); g.lineWidth = 8; g.strokeStyle = fg; g.stroke(); g.fillStyle = fg; g.font = '900 112px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 128, 86); }); }
export const plates = {};
// numbered houses: [number, day z, evening z, colour]
const STREET = [[10, 36, 40, 0x8ec5e8], [11, 24, 28, 0xf2d27a], [12, 12, 16, 0xf2a68a], [14, -6, -12, 0xa6d68e], [15, -18, -24, 0xf0a0c0], [16, -30, -36, 0xb9a6e8]];
export const homes = {};
for (const [n, zd, ze, col] of STREET) {
  const g = house(22, zd, -PI / 2, 10, 9, n === 14 ? 7 : 8.5, col, roofCols[n % 5]); g.userData = { zd, ze };
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.94), new THREE.MeshLambertMaterial({ map: plateTex(n) })); p.position.set(2.2, 3.4, 4.82); g.add(p); plates[n] = p; homes[n] = g;
  box(1.2, 1.0, 0.25, lam(0x3a3a3a), 0, 0.5, 7.2, g); // little mailbox base by the sidewalk
}
// opposite side (no numbers visible)
for (let z = -60; z <= 80; z += 13) house(-22, z, PI / 2, 10, 9, [6.5, 7.5, 8.5][Math.floor(R() * 3)], houseCols[Math.floor(R() * 8)], roofCols[Math.floor(R() * 5)]);
for (let z = -60; z <= 80; z += 14) tree(-13.6, z + 4, 0.8);
export const streetTrees = []; for (const z of [52, 64, -48, -60]) streetTrees.push(tree(13.4, z, 0.8));
// street lamps (light toggled per mode)
export const lampLights = [], lampHeads = [];
for (const [x, z, s] of [[11.4, 46, 1], [11.4, 7.5, 1], [-11.4, 22, -1], [-11.4, -26, -1]]) {
  const pm = lam(0x2d323c); box(0.4, 8, 0.4, pm, x, 4, z); box(2.0, 0.3, 0.3, pm, x - s, 8, z);
  const head = box(1.0, 0.5, 0.8, new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), x - s * 1.8, 7.7, z, scene, false); lampHeads.push(head);
  const gl = glow(warmGlowT, 7, x - s * 1.8, 7.5, z, scene, 0.9); head.userData.glow = gl;
  const pl = new THREE.PointLight(0xffd99a, 40, 24, 1.6); pl.position.set(x - s * 1.8, 7.2, z); scene.add(pl); lampLights.push(pl);
}
// the warning sign by the sidewalk
const signT = canvasTex(512, 640, g => {
  g.fillStyle = '#f2e6c8'; g.beginPath(); g.roundRect(8, 8, 496, 624, 40); g.fill(); g.lineWidth = 16; g.strokeStyle = '#b3121f'; g.stroke();
  g.fillStyle = '#b3121f'; g.font = '900 72px MB'; g.textAlign = 'center'; g.fillText('WARNING!', 256, 110);
  g.fillStyle = '#1a1a1a'; g.font = '900 44px MB'; ['IF YOU EVER SEE', 'HOUSE'].forEach((s, i) => g.fillText(s, 256, 200 + i * 56));
  g.fillStyle = '#b3121f'; g.font = '900 150px MB'; g.fillText('№13', 256, 420);
  g.fillStyle = '#1a1a1a'; g.font = '900 52px MB'; g.fillText('NEVER KNOCK', 256, 520); g.fillText('ON ITS DOOR', 256, 580);
});
export const sign = new THREE.Group(); scene.add(sign); sign.position.set(11.2, 0.32, 54); sign.rotation.y = -PI / 2;
cyl(0.18, 0.18, 6, lam(0x5a4a3a), 0, 3, 0, sign); box(3.6, 4.5, 0.3, lam(0x6a4a2a), 0, 5.2, 0.1, sign);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 4.2), new THREE.MeshLambertMaterial({ map: signT })); p.position.set(0, 5.2, 0.28); sign.add(p); }

// ================= HOUSE 13 =================
export const H13 = new THREE.Group(); scene.add(H13); H13.position.set(22, 0, 2); H13.rotation.y = -PI / 2;
const blackM = lam(0x3a3644), trimM = lam(0x4a4652), rotWood = lam(0x2a1d16), deadM = lam(0x2e2622);
{
  const w = 12, d = 10, h = 10, f = 0.6, T = 0.5; // hollow walls so the doorway opens onto a lit hall
  box(w + 0.8, f, d + 0.8, trimM, 0, f / 2, 0, H13);
  box(w, h, T, blackM, 0, f + h / 2, -d / 2 + T / 2, H13); for (const s of [-1, 1]) box(T, h, d, blackM, s * (w / 2 - T / 2), f + h / 2, 0, H13);
  const dw = 3.2, dh = 5.6; // front wall around the door opening
  box((w - dw) / 2, h, T, blackM, -(w + dw) / 4, f + h / 2, d / 2 - T / 2, H13); box((w - dw) / 2, h, T, blackM, (w + dw) / 4, f + h / 2, d / 2 - T / 2, H13);
  box(dw, h - dh, T, blackM, 0, f + dh + (h - dh) / 2, d / 2 - T / 2, H13);
  box(w, 0.4, d, blackM, 0, f + h, 0, H13, false); // ceiling
  const half = w / 2 + 0.9, ang = 0.85, len = half / Math.cos(ang); const rm = lam(0x121116);
  for (const s of [-1, 1]) { const r = box(len, 0.5, d + 1.6, rm, s * half / 2, f + h + Math.tan(ang) * half / 2, 0, H13); r.rotation.z = -s * ang; }
  const gab = new THREE.Shape(); gab.moveTo(-w / 2, 0); gab.lineTo(w / 2, 0); gab.lineTo(0, Math.tan(ang) * w / 2); gab.closePath();
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(gab), lam(0x1d1b22, { side: THREE.DoubleSide })); m.position.set(0, f + h, s * (d / 2 + 0.01)); H13.add(m); }
  // boarded windows; one attic window glows faint red
  for (const [wx, wy] of [[-3.8, 3.2], [3.8, 3.2], [-3.8, 8.0], [3.8, 8.0]]) {
    box(2.4, 2.6, 0.2, lam(0x0b0a0d), wx, f + wy, d / 2 + 0.05, H13, false);
    for (const [k, r] of [[-0.5, 0.25], [0.4, -0.3]]) { const b = box(2.9, 0.4, 0.2, rotWood, wx, f + wy + k, d / 2 + 0.2, H13, false); b.rotation.z = r; }
  }
  const att = box(1.6, 1.6, 0.2, new THREE.MeshBasicMaterial({ color: 0x8a1018 }), 0, f + h + 2.2, d / 2 + 0.05, H13, false); H13.userData.attic = att;
  H13.userData.atticGlow = glow(redGlowT, 5, 0, f + h + 2.2, d / 2 + 0.4, H13, 0.55);
  // porch: steps, slab, roof on two posts
  box(w * 0.6, f, 2.6, trimM, 0, f / 2, d / 2 + 1.3, H13); box(4.4, 0.3, 1.2, trimM, 0, 0.15, d / 2 + 3.2, H13);
  for (const s of [-1, 1]) cyl(0.22, 0.22, 6.4, trimM, s * 3.3, f + 3.2, d / 2 + 2.3, H13);
  const pr = box(w * 0.7, 0.4, 3.2, rm, 0, f + 6.6, d / 2 + 1.6, H13); pr.rotation.x = 0.12;
  // the door on its hinge
  const door = new THREE.Group(); door.position.set(-dw / 2, f, d / 2 - 0.1); H13.add(door); H13.userData.door = door;
  const dm = lam(0x2a1a12); box(dw - 0.1, dh - 0.05, 0.3, dm, dw / 2, dh / 2, 0, door);
  for (const [px, py] of [[0.85, 1.6], [2.35, 1.6], [0.85, 3.9], [2.35, 3.9]]) box(1.1, 1.7, 0.1, lam(0x22140d), px, py, 0.17, door, false);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 10, 22), std(0x8a7a50, 0.4, 0.8)); ring.position.set(dw / 2, 3.0, 0.3); door.add(ring);
  cyl(0.12, 0.12, 0.18, std(0x8a7a50, 0.4, 0.8), dw - 0.45, 2.8, 0.22, door).rotation.x = PI / 2;
  const p13 = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.82), new THREE.MeshStandardMaterial({ map: plateTex(13, '#b89a5a', '#1a0d08'), roughness: 0.5, metalness: 0.6, emissive: 0x220000 })); p13.position.set(dw / 2, 4.95, 0.25); door.add(p13); plates[13] = p13;
  // the lit hall behind the door
  const hall = lam(0x6a2a1a); box(w - 1.2, 0.2, d - 1, lam(0x3a1a10), 0, f + 0.1, 0, H13, false);
  box(dw + 2, 6.4, 0.2, hall, 0, f + 3.2, -1.2, H13, false); for (const s of [-1, 1]) box(0.2, 6.4, 5.4, hall, s * (dw / 2 + 1), f + 3.2, 1.6, H13, false);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshLambertMaterial({ map: canvasTex(128, 160, g => { g.fillStyle = '#3a2416'; g.fillRect(0, 0, 128, 160); g.fillStyle = '#d9c9a0'; g.fillRect(14, 14, 100, 132); g.fillStyle = '#5a4a3a'; for (const [x, s] of [[40, 22], [64, 26], [88, 20]]) { g.beginPath(); g.arc(x, 70, s / 2, 0, PI * 2); g.fill(); g.fillRect(x - s / 2, 84, s, 50); } }) }));
  pic.position.set(1.4, f + 4.0, -1.08); H13.add(pic);
  const il = new THREE.PointLight(0xff9a50, 0, 14, 1.4); il.position.set(0, f + 4.6, 1.0); H13.add(il); envLights.inside.push(il);
  H13.userData.hallGlow = glow(warmGlowT, 7, 0, f + 2.8, d / 2 - 0.8, H13, 0);
  // iron fence with a gate gap, and a dead tree
  const fm = lam(0x16151a); const FX = 9.2; // local z of the fence (toward the sidewalk)
  for (let x = -7; x <= 7; x += 0.8) { if (Math.abs(x) < 1.6) continue; cyl(0.07, 0.07, 2.4, fm, x, 1.2, d / 2 + FX - 5, H13, 8); const tp = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 8), fm); tp.position.set(x, 2.55, d / 2 + FX - 5); H13.add(tp); }
  for (const y of [0.6, 2.0]) for (const s of [-1, 1]) box(5.6, 0.12, 0.12, fm, s * 4.3, y, d / 2 + FX - 5, H13, false);
  const dt = new THREE.Group(); dt.position.set(5.6, 0, d / 2 + 2.6); H13.add(dt); box(0.8, 6, 0.8, deadM, 0, 3, 0, dt);
  for (const [y, r, l] of [[4.5, 0.9, 3], [5.4, -0.8, 2.6], [3.6, -1.1, 2.2], [6.0, 0.4, 2.0]]) { const b = box(0.35, l, 0.35, deadM, Math.sin(r) * l / 2, y + Math.cos(r) * l / 2 - 0.4, 0, dt); b.rotation.z = -r; }
  box(2.2, 0.08, 6, lam(0x4a4440), 0, 0.04, d / 2 + 4.6, H13, false); // stone path
}
// ---------- fog sprites ----------
const fogT = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.5, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
export const fogs = []; { const r = mulberry32(77); for (let i = 0; i < 70; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogT, color: 0xc8d0cc, transparent: true, opacity: 0.3, depthWrite: false })); const s = 10 + r() * 16; m.scale.set(s, s * 0.45, 1); m.userData = { x: -16 + r() * 40, z: -40 + r() * 80, y: 0.8 + r() * 3, ph: r() * 6 }; scene.add(m); fogs.push(m); } }
export function fogAt(t, amount, col = 0xc8d0cc) { for (const f of fogs) { const u = f.userData; f.visible = amount > 0; f.position.set(u.x + Math.sin(t * 0.15 + u.ph) * 3, u.y, u.z + t * 0.4 % 6); f.material.opacity = 0.35 * amount; f.material.color.setHex(col); } }
// ---------- parked cars: tidy for the evening, rusty in the changed world ----------
const rustT = canvasTex(256, 256, g => { const r = mulberry32(9); g.fillStyle = '#7a4a2a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 420; i++) { g.fillStyle = ['#5a3018', '#9a5a2a', '#3a2a20', '#8a6a4a', '#b06a30'][Math.floor(r() * 5)]; g.beginPath(); g.arc(r() * 256, r() * 256, 3 + r() * 14, 0, PI * 2); g.fill(); } });
export const parked = [], rusty = [];
for (const [x, z, ry, col] of [[4.3, 30, 0, 0x2f7de1], [4.3, -20, 0, 0xe8402a], [-4.3, 12, PI, 0xf2f2f2], [-4.3, -32, PI, 0xffc61a]]) {
  const c = car(col); c.position.set(x, 0.1, z); c.rotation.y = ry; parked.push(c);
  const rc = car(0x7a4a2a); rc.position.set(x, -0.15, z); rc.rotation.set(0.04, ry + 0.06, x > 0 ? -0.05 : 0.05); rc.traverse(o => { if (o.isMesh && o.material.color && !o.material.map) { const h = o.material.color.getHex(); if (h === 0x7a4a2a) o.material = new THREE.MeshLambertMaterial({ map: rustT }); else if (h !== 0x15171c) o.material = lam(0x3a302a); } }); rusty.push(rc);
}
// ---------- the morning message on house 14's side wall (facing the empty lot) ----------
const msgT = canvasTex(768, 768, g => {
  g.clearRect(0, 0, 768, 768); const r = mulberry32(5); g.strokeStyle = 'rgba(40,20,20,.92)'; g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = ['HOUSE', 'NUMBER 14', 'NEEDS A NEW', 'FAMILY...'];
  lines.forEach((s, i) => { for (let p = 0; p < 3; p++) { g.save(); g.translate(384 + (r() - 0.5) * 6, 120 + i * 170 + (r() - 0.5) * 6); g.rotate((r() - 0.5) * 0.06); g.font = '900 100px MB'; if (p === 0) { g.fillStyle = 'rgba(70,20,18,.85)'; g.fillText(s, 0, 0); } g.lineWidth = 3; g.strokeText(s, 0, 0); g.restore(); } });
  for (let i = 0; i < 60; i++) { g.lineWidth = 1.5; g.beginPath(); const x = r() * 768, y = r() * 768; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30); g.stroke(); }
});
export const message = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshLambertMaterial({ map: msgT, transparent: true }));
message.position.set(5.14, 4.2, -1.6); message.rotation.y = PI / 2; homes[14].add(message);
export const backpack = new THREE.Group(); scene.add(backpack); box(1.4, 1.6, 0.7, lam(0x2a3a6a), 0, 0.8, 0, backpack); box(1.1, 0.7, 0.3, lam(0x22305a), 0, 0.6, 0.45, backpack); box(0.2, 1.2, 0.2, lam(0x1a1a1a), -0.4, 1.0, -0.42, backpack);
backpack.position.set(18.5, 0, 2.2); backpack.rotation.set(0, 0.7, PI / 2.3);
// ---------- phone ----------
export const phone = new THREE.Group(); scene.add(phone); export let phoneTex;
{ box(1.5, 3.0, 0.2, std(0x15161c, 0.3, 0.6), 0, 0, 0, phone); phoneTex = canvasTex(320, 640, () => {}); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.8), new THREE.MeshBasicMaterial({ map: phoneTex, toneMapped: false })); s.position.z = 0.11; phone.add(s); }
export const phoneLight = new THREE.PointLight(0x9ad8ff, 0, 6, 1.5); scene.add(phoneLight);
export function drawPhone(mode, t) { // mode 'ring' | 'call'
  const g = phoneTex.image.getContext('2d'), w = 320, h = 640;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a4a'); gr.addColorStop(1, '#0a0f1e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  const pulse = mode === 'ring' ? 1 + 0.1 * Math.abs(Math.sin(t * 6)) : 1;
  g.save(); g.translate(w / 2, 200); g.scale(pulse, pulse); g.fillStyle = '#e46fb0'; g.beginPath(); g.arc(0, 0, 70, 0, PI * 2); g.fill(); g.fillStyle = '#fff'; g.font = '900 64px MB'; g.fillText('M', 0, 4); g.restore();
  if (mode === 'ring') for (let k = 0; k < 3; k++) { const p = ((t * 1.2 + k / 3) % 1); g.strokeStyle = `rgba(228,111,176,${1 - p})`; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, 200, 74 + p * 70, 0, PI * 2); g.stroke(); }
  g.fillStyle = '#fff'; g.font = '900 72px MB'; g.fillText('MOM', w / 2, 360);
  g.fillStyle = '#9ab0d0'; g.font = '700 26px MB'; g.fillText(mode === 'ring' ? 'incoming call…' : '00:0' + Math.min(9, Math.floor(t % 10)), w / 2, 412);
  if (mode === 'ring') { g.fillStyle = '#e8402a'; g.beginPath(); g.arc(90, 540, 40, 0, PI * 2); g.fill(); g.fillStyle = '#2fbf5a'; g.beginPath(); g.arc(230, 540, 40, 0, PI * 2); g.fill(); g.fillStyle = '#fff'; g.font = '900 30px MB'; g.fillText('✕', 90, 542); g.fillText('✓', 230, 542); }
  else { g.fillStyle = '#e8402a'; g.beginPath(); g.arc(w / 2, 540, 40, 0, PI * 2); g.fill(); }
  phoneTex.needsUpdate = true;
}
// ---------- layout per time of day ----------
export function layout(mode) { // 'day' (houses 12 and 14 side by side) or 'evening' (house 13 squeezed between them)
  const ev = mode === 'evening';
  for (const n in homes) { const g = homes[n]; g.position.z = ev ? g.userData.ze : g.userData.zd; }
  H13.visible = ev; message.visible = mode === 'morning'; backpack.visible = mode === 'morning';
}
