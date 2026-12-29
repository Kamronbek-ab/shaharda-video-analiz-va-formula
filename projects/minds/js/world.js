// World for "The Town Where Everyone Can Read Minds": a little street, Huss Huss's yard, the shop, the classroom, the bank corner.
import { THREE, scene, box, cyl, lam, std, canvasTex, R, PI, V, mulberry32 } from './engine.js';
const tx = (w, h, f) => canvasTex(w, h, f);
function plane(t, w, h, x, y, z, ry = 0, parent = scene, basicMat = false) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basicMat ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : new THREE.MeshLambertMaterial({ map: t, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; }
function signTex(text, bg, fg, w = 512, h = 128) { return tx(w, h, g => { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 20); g.fill(); g.fillStyle = fg; g.font = `900 ${h * 0.55}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); }); }
// ================= STREET (origin) =================
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), lam(0x7cc44a)); g.rotation.x = -PI / 2; g.position.set(0, -0.01, 0); g.receiveShadow = true; scene.add(g); }
box(260, 0.2, 10, lam(0x3a3d44), 0, 0.05, 12); for (let x = -120; x < 120; x += 8) box(3.5, 0.06, 0.4, lam(0xffffff), x, 0.18, 12, scene, false);
box(260, 0.4, 5, lam(0xd8d2c4), 0, 0.2, 4.5);
const HC = [0xf6c0a0, 0xa8d8f0, 0xf8e08a, 0xc8e8b0, 0xf0b0c8, 0xd8c8f0, 0xffd8a8];
export const houses = [];
for (let i = -5; i <= 5; i++) { if (i === 0) continue; const x = i * 13, g = new THREE.Group(); g.position.set(x, 0, -9); scene.add(g); const c = HC[(i + 7) % HC.length];
  box(10, 8, 8, lam(c), 0, 4, 0, g); const roof = new THREE.Mesh(new THREE.ConeGeometry(7.6, 4.4, 4), lam([0xc84a3a, 0x3a6ab8, 0x5a4a8a][(i + 9) % 3])); roof.rotation.y = PI / 4; roof.position.y = 10.2; roof.scale.set(1, 1, 0.8); roof.castShadow = true; g.add(roof);
  box(2.4, 4, 0.3, lam(0x7a4a2a), 0, 2, 4.05, g); for (const s of [-1, 1]) { box(2.2, 2.2, 0.3, new THREE.MeshBasicMaterial({ color: 0xcfefff }), s * 3, 5, 4.05, g, false); } houses.push(g); }
// Huss Huss's house and yard at x = 0
{ const g = new THREE.Group(); g.position.set(0, 0, -11); scene.add(g); box(11, 8, 8, lam(0xffe9a8), 0, 4, 0, g); const roof = new THREE.Mesh(new THREE.ConeGeometry(8, 4.6, 4), lam(0x3a8a5a)); roof.rotation.y = PI / 4; roof.position.y = 10.3; roof.scale.set(1, 1, 0.8); g.add(roof);
  box(2.4, 4, 0.3, lam(0x2a6ab8), 0, 2, 4.05, g); for (const s of [-1, 1]) box(2.2, 2.2, 0.3, new THREE.MeshBasicMaterial({ color: 0xcfefff }), s * 3, 5, 4.05, g, false);}
for (let x = -6; x <= 6; x += 1.5) box(0.3, 1.6, 0.3, lam(0xffffff), x, 0.8, 1.6, scene, false); box(12.4, 0.25, 0.2, lam(0xffffff), 0, 1.3, 1.6, scene, false);
export const tub = new THREE.Group(); tub.position.set(-3.5, 0, -2.5); scene.add(tub); { const m = std(0xffffff, 0.3, 0.1); box(3.2, 1.3, 1.8, m, 0, 0.85, 0, tub); box(2.8, 0.1, 1.4, new THREE.MeshBasicMaterial({ color: 0x8ad8ff }), 0, 1.45, 0, tub, false); for (const sx of [-1.2, 1.2]) for (const sz of [-0.6, 0.6]) box(0.25, 0.3, 0.25, std(0xd8b04a, 0.3, 0.8), sx, 0.15, sz, tub, false); }
const bub = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }); for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.3 + (i % 2) * 0.15, 10, 8), bub); s.position.set(-1 + i * 0.5, 1.6 + (i % 3) * 0.15, (i % 2) * 0.3 - 0.15); tub.add(s); }
export const doghouse = new THREE.Group(); doghouse.position.set(4.2, 0, -3); scene.add(doghouse); box(2.6, 2.2, 2.6, lam(0xc86a3a), 0, 1.1, 0, doghouse); { const r = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.3, 4), lam(0x8a3a2a)); r.rotation.y = PI / 4; r.position.y = 2.85; doghouse.add(r); box(1.0, 1.2, 0.1, lam(0x2a1a10), 0, 0.7, 1.31, doghouse, false); }
// trees and lamps
for (const x of [-58, -32, -20, 20, 33, 58]) { cyl(0.45, 0.55, 4.5, lam(0x7a5230), x, 2.25, 2.2); const c = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 12), lam(0x3f9a3a)); c.position.set(x, 6.0, 2.2); c.castShadow = true; scene.add(c); }
for (const x of [-26, -6.5, 23, 39]) { cyl(0.15, 0.18, 7, lam(0x3a3d44), x, 3.5, 6.8); box(1.0, 0.5, 1.0, lam(0xfff2c0), x, 7.1, 6.8, scene, false); }
// moving truck
export const truck = new THREE.Group(); scene.add(truck);
{ box(10, 6.4, 4.6, lam(0xffffff), 0, 4.2, 0, truck); box(3.6, 4.4, 4.4, lam(0xe8402a), 6.9, 3.2, 0, truck); box(2.2, 1.8, 4.5, new THREE.MeshBasicMaterial({ color: 0xbfe6ff }), 7.8, 4.2, 0, truck, false);
  const st = signTex('MOVING DAY 📦', '#e8402a', '#ffffff', 512, 128); plane(st, 8, 2, 0, 5, 2.32, 0, truck); for (const x of [-3.2, 3.2, 7.2]) for (const z of [-2.2, 2.2]) { const w = cyl(1.0, 1.0, 0.7, lam(0x1a1a1a), x, 1.0, z, truck, 16); w.rotation.x = PI / 2; } }
for (let i = 0; i < 4; i++) box(1.6, 1.4, 1.6, lam(0xc8a06a), 12 + i * 1.9 - (i > 1 ? 3.8 : 0), 0.7 + (i > 1 ? 1.4 : 0), 4.4, scene, false); // boxes on the sidewalk
// bank on the corner (x = -46)
{ const g = new THREE.Group(); g.position.set(-52, 0, -9); scene.add(g); box(14, 10, 8, lam(0xe8e0d0), 0, 5, 0, g); for (const x of [-5, -1.7, 1.7, 5]) cyl(0.5, 0.5, 8, lam(0xffffff), x, 4, 4.3, g); box(15, 1.2, 9, lam(0xd0c8b8), 0, 10.6, 0, g); plane(signTex('BANK 🏦', '#2a5a3a', '#ffd400'), 8, 2, 0, 9, 4.6, 0, g, true); }
// ================= SHOP (x = 200) =================
export const SX = 200;
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(30, 24), lam(0xe8dcc8)); f.rotation.x = -PI / 2; f.position.set(SX, 0, 0); scene.add(f);
  box(30, 12, 0.4, lam(0xf0f8e8), SX, 6, -10); box(0.4, 12, 24, lam(0xf0f8e8), SX - 15, 6, 0); box(0.4, 12, 24, lam(0xf0f8e8), SX + 15, 6, 0);
  box(10, 12, 0.4, lam(0xf0f8e8), SX - 10, 6, 10); box(10, 12, 0.4, lam(0xf0f8e8), SX + 10, 6, 10); box(10, 4, 0.4, lam(0xf0f8e8), SX, 10, 10); box(9, 8, 0.2, new THREE.MeshLambertMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.35 }), SX, 4, 10.1, scene, false);
  box(30, 0.4, 24, lam(0xffffff), SX, 12.2, 0, scene, false);
  const fruit = [0xffd400, 0xe8402a, 0x3aa03a, 0xff8a1f, 0x8a3ad8];
  for (const sx of [-13.5, 13.5]) for (let y = 2; y <= 8; y += 3) { box(1.6, 0.3, 18, lam(0x9a7a5a), SX + sx, y, 0); for (let z = -8; z <= 8; z += 1.1) box(0.8, 0.9, 0.8, lam(fruit[Math.abs(Math.round(z * 3 + y)) % 5]), SX + sx, y + 0.6, z, scene, false); }
  box(12, 3.4, 2.6, lam(0x3aa0d8), SX, 1.7, -3, scene); box(12.4, 0.3, 3.0, lam(0xffffff), SX, 3.55, -3); box(1.6, 1.0, 1.4, lam(0x3a3a46), SX + 4, 4.2, -3); }
export const banana = new THREE.Group(); scene.add(banana); { const m = lam(0xffd83a); for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.16, 8, 16, PI * 0.7), m); c.rotation.z = 0.6 + i * 0.15; c.position.x = i * 0.12; banana.add(c); } }
// ================= CLASSROOM (x = 400) =================
export const CX = 400;
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(30, 24), lam(0xc8a070)); f.rotation.x = -PI / 2; f.position.set(CX, 0, 0); scene.add(f);
  box(30, 12, 0.4, lam(0xf2e6d0), CX, 6, -10); box(0.4, 12, 24, lam(0xf2e6d0), CX - 15, 6, 0); box(0.4, 12, 24, lam(0xf2e6d0), CX + 15, 6, 0);
  const bt = tx(1024, 400, g => { g.fillStyle = '#1f4a34'; g.fillRect(0, 0, 1024, 400); g.fillStyle = '#e8f0e8'; g.font = '900 64px MB'; g.textAlign = 'center'; g.fillText('HOMEWORK DUE TODAY', 512, 120); g.font = '700 48px MB'; g.fillText('p. 42 — ex. 1-10', 512, 220); g.fillStyle = '#ffd400'; g.fillText('🧠 I KNOW. 🧠', 512, 320); });
  box(16.6, 6.6, 0.3, lam(0x7a4a2a), CX, 6.5, -9.75); plane(bt, 16, 6.2, CX, 6.5, -9.55, 0, scene, true);
  for (const x of [-4, 4]) for (const z of [0, 5]) { box(4, 0.3, 2.6, lam(0xd8b080), CX + x, 3.0, z - 1.6); for (const sx of [-1.7, 1.7]) box(0.2, 3.0, 0.2, lam(0x5a5a64), CX + x + sx, 1.5, z - 1.6); box(2.4, 0.3, 2.2, lam(0x3a6ab8), CX + x, 1.9, z + 0.6); } }
export const homework = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), new THREE.MeshLambertMaterial({ map: tx(160, 200, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 160, 200); g.fillStyle = '#888'; for (let y = 40; y < 190; y += 22) g.fillRect(16, y, 128, 3); g.fillStyle = '#111'; g.font = '900 20px MB'; g.fillText('HOMEWORK', 16, 26); g.strokeStyle = '#e0201a'; g.lineWidth = 10; g.beginPath(); g.moveTo(30, 60); g.lineTo(130, 170); g.moveTo(130, 60); g.lineTo(30, 170); g.stroke(); }), side: THREE.DoubleSide }));
scene.add(homework); homework.rotation.x = -PI / 2;
// ================= props =================
export const flowers = new THREE.Group(); scene.add(flowers); { const st = lam(0x2a8a2a); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.22; const s = cyl(0.05, 0.05, 1.6, st, Math.sin(a) * 0.4, 0.8, 0, flowers, 6); s.rotation.z = -a; const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), lam([0xff3a6a, 0xffd400, 0xff8ac8, 0xff5a2a, 0xffffff][i])); b.position.set(Math.sin(a) * 0.9, 1.6, 0); flowers.add(b); } const w = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.0, 12, 1, true), lam(0xf8e8ff, { side: THREE.DoubleSide })); w.rotation.x = PI; w.position.y = 0.4; flowers.add(w); }
export const cuffs = new THREE.Group(); scene.add(cuffs); { const m = std(0xc8c8d0, 0.2, 0.9); for (const x of [-0.35, 0.35]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 16), m); r.position.x = x; cuffs.add(r); } }
// the dog: rounded boxes, faces +z
export const dog = new THREE.Group(); scene.add(dog);
{ const fur = lam(0xd89a4a), dark = lam(0x8a5a2a); const D = dog.userData; D.body = box(1.4, 1.2, 2.4, fur, 0, 1.5, 0, dog); D.head = new THREE.Group(); D.head.position.set(0, 2.4, 1.3); dog.add(D.head);
  box(1.2, 1.1, 1.1, fur, 0, 0, 0, D.head); box(0.7, 0.5, 0.6, lam(0xf0d0a0), 0, -0.2, 0.7, D.head); box(0.3, 0.22, 0.2, lam(0x1a1a1a), 0, 0.02, 1.02, D.head, false);
  for (const s of [-1, 1]) { const e = box(0.35, 0.7, 0.2, dark, s * 0.55, 0.55, -0.1, D.head); e.rotation.z = s * 0.3; D['ear' + (s > 0 ? 'R' : 'L')] = e; box(0.2, 0.22, 0.06, lam(0x1a1a1a), s * 0.28, 0.18, 0.56, D.head, false); box(0.07, 0.07, 0.03, lam(0xffffff), s * 0.28 + 0.04, 0.22, 0.6, D.head, false); }
  D.legs = []; for (const [x, z] of [[-0.45, 0.8], [0.45, 0.8], [-0.45, -0.8], [0.45, -0.8]]) { const l = new THREE.Group(); l.position.set(x, 1.1, z); dog.add(l); box(0.36, 1.1, 0.36, fur, 0, -0.55, 0, l); D.legs.push(l); }
  D.tail = new THREE.Group(); D.tail.position.set(0, 1.9, -1.2); dog.add(D.tail); box(0.2, 0.9, 0.2, fur, 0, 0.4, 0, D.tail); D.tail.rotation.x = -0.6; D.collar = box(1.0, 0.2, 0.9, lam(0xe0201a), 0, 2.0, 1.15, dog, false); }
export function dogPose(t, mode = 'sit') { const D = dog.userData; D.tail.rotation.z = Math.sin(t * 14) * 0.6; D.head.rotation.set(0, 0, 0); D.earL.rotation.x = 0; D.earR.rotation.x = 0;
  if (mode === 'run') { D.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 26 + (i % 2 ? PI : 0) + (i > 1 ? 0.6 : 0)) * 1.0); D.body.rotation.x = 0; D.earL.rotation.x = -1.2; D.earR.rotation.x = -1.2; D.tail.rotation.x = -1.3; }
  else { D.legs.forEach((l, i) => l.rotation.x = i > 1 ? -1.2 : 0); D.body.rotation.x = -0.35; D.head.position.y = 2.5; } }
