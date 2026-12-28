// World for "Huss Huss Became a Doctor": the clinic outside with its giant sign, the office inside, toothpaste number 22, cash.
import { THREE, scene, box, cyl, lam, std, canvasTex, glow, warmGlowT, R, PI, V, mulberry32 } from './engine.js';
const tx = (w, h, f) => canvasTex(w, h, f);
function plane(t, w, h, x, y, z, ry = 0, parent = scene, basicMat = false) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basicMat ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : new THREE.MeshLambertMaterial({ map: t, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; }
// ================= OUTSIDE (around x = 200) =================
export const OX = 200;
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), lam(0x7cc44a)); g.rotation.x = -PI / 2; g.position.set(OX, -0.01, 0); g.receiveShadow = true; scene.add(g);
  box(200, 0.2, 12, lam(0x3a3d44), OX, 0.05, 14); for (let x = -90; x < 90; x += 8) box(3.5, 0.06, 0.4, lam(0xffffff), OX + x, 0.18, 14, scene, false);
  box(200, 0.4, 8, lam(0xd8d2c4), OX, 0.2, 4); }
// clinic building
const facade = lam(0xf4f8fb), trimM = lam(0x3aa0d8);
box(34, 13, 10, facade, OX, 6.5, -6); box(34.6, 0.8, 10.6, trimM, OX, 13.2, -6); box(34.4, 1.0, 10.4, trimM, OX, 0.5, -6);
for (const x of [-11, 11]) { box(7, 5, 0.3, new THREE.MeshBasicMaterial({ color: 0xbfe6ff }), OX + x, 5.5, -0.9, scene, false); box(7.6, 0.4, 0.5, trimM, OX + x, 3.0, -0.8, scene, false); }
box(5, 7, 0.3, lam(0x2a7ab8), OX, 3.5, -0.85); box(4.2, 6.2, 0.2, new THREE.MeshBasicMaterial({ color: 0xcfefff }), OX, 3.6, -0.7, scene, false);
// red cross
{ const cm = new THREE.MeshBasicMaterial({ color: 0xff3040 }); box(1.0, 3.0, 0.4, cm, OX, 10.2, -0.7, scene, false); box(3.0, 1.0, 0.4, cm, OX, 10.2, -0.7, scene, false); }
// the giant sign on the roof
export const signT = tx(768, 680, g => {
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(8, 8, 752, 664, 40); g.fill(); g.lineWidth = 16; g.strokeStyle = '#1a6ab8'; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a6ab8'; g.font = '900 74px MB'; g.fillText('DR. HUSS HUSS', 384, 78); g.font = '900 44px MB'; g.fillText('🩺 CLINIC 🩺', 384, 140);
  g.fillStyle = '#d8e4ee'; g.fillRect(60, 180, 648, 6);
  g.fillStyle = '#1a1a1a'; g.font = '900 52px MB'; g.fillText('TREATMENT:', 384, 240); g.fillStyle = '#2a9a3a'; g.font = '900 120px MB'; g.fillText('$50', 384, 340);
  g.fillStyle = '#1a1a1a'; g.font = '800 44px MB'; g.fillText("IF I CAN'T CURE YOU,", 384, 450); g.fillText("I'LL GIVE YOU", 384, 510); g.fillStyle = '#e0201a'; g.font = '900 110px MB'; g.fillText('$100!', 384, 600);
});
box(19, 17, 0.6, lam(0x1a6ab8), OX, 22.5, -2.2); for (const s of [-1, 1]) box(0.6, 3, 0.6, lam(0x5a6270), OX + s * 6, 14.2, -2.6);
export const sign = plane(signT, 18, 15.9, OX, 22.5, -1.85, 0, scene, true);
// trees and bushes
for (const x of [-26, -18, 18, 26]) { cyl(0.5, 0.6, 5, lam(0x7a5230), OX + x, 2.5, 1.0); const c = new THREE.Mesh(new THREE.SphereGeometry(3.0, 16, 12), lam(0x3f9a3a)); c.position.set(OX + x, 6.8, 1.0); c.castShadow = true; scene.add(c); }
// ================= INSIDE (at the origin) =================
const wall = lam(0xe8f4f2), floorM = lam(0xdfe6ea);
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(30, 26), floorM); f.rotation.x = -PI / 2; f.position.set(0, 0, 1); f.receiveShadow = true; scene.add(f);
  const ft = tx(256, 256, g => { g.fillStyle = '#dfe6ea'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#c4ced4'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(7, 6); f.material = new THREE.MeshLambertMaterial({ map: ft }); }
box(30, 13, 0.4, wall, 0, 6.5, -12.2); box(0.4, 13, 26, wall, -15.2, 6.5, 1);
box(0.4, 13, 9, wall, 15.2, 6.5, -7.7); box(0.4, 13, 13, wall, 15.2, 6.5, 7.5); box(0.4, 5.8, 4, wall, 15.2, 10.1, -1.2); // right wall with the nurse's door
box(30, 0.4, 26, lam(0xffffff), 0, 13.2, 1, scene, false); for (const x of [-7, 7]) box(6, 0.2, 2, new THREE.MeshBasicMaterial({ color: 0xffffff }), x, 13.0, -2, scene, false);
box(30.2, 1.0, 0.5, lam(0x3aa0d8), 0, 0.5, -11.9, scene, false);
// door frame on the right
box(0.5, 7.6, 0.4, lam(0x3aa0d8), 15.0, 3.8, -3.3, scene, false); box(0.5, 7.6, 0.4, lam(0x3aa0d8), 15.0, 3.8, 0.9, scene, false); box(0.5, 0.4, 4.6, lam(0x3aa0d8), 15.0, 7.4, -1.2, scene, false); box(0.2, 7.2, 4, lam(0x9ab0c0), 15.6, 3.6, -1.2, scene, false);
// diploma, eye chart, shelf of 22s
const dipT = tx(320, 240, g => { g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, 320, 240); g.fillStyle = '#fffbea'; g.fillRect(16, 16, 288, 208); g.fillStyle = '#1a1a1a'; g.textAlign = 'center'; g.font = '900 30px MB'; g.fillText('DIPLOMA', 160, 64); g.font = '700 18px MB'; g.fillText('Huss Huss is a', 160, 110); g.fillText('REAL DOCTOR', 160, 140); g.font = '700 13px MB'; g.fillText('(trust me)', 160, 172); g.fillStyle = '#d03a2a'; g.beginPath(); g.arc(260, 190, 18, 0, PI * 2); g.fill(); });
plane(dipT, 4, 3, -5.5, 8.6, -11.95);
const eyeT = tx(256, 384, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; const rows = ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P']; rows.forEach((r, i) => { g.font = `900 ${80 - i * 12}px MB`; g.fillText(r, 128, 50 + i * 58); }); });
plane(eyeT, 3, 4.5, 5.5, 8.0, -11.95);
export const tubeLabel = tx(256, 96, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#1a6ab8'; g.fillRect(0, 0, 256, 18); g.fillRect(0, 78, 256, 18); g.fillStyle = '#e0201a'; g.font = '900 56px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Nº 22', 128, 50); });
function tube(parent = scene) { const t = new THREE.Group(); parent.add(t); box(0.62, 1.7, 0.36, [lam(0xffffff), lam(0xffffff), lam(0xffffff), lam(0xffffff), new THREE.MeshLambertMaterial({ map: tubeLabel }), lam(0xffffff)], 0, 0, 0, t, false); cyl(0.17, 0.17, 0.3, lam(0x1a6ab8), 0, 1.0, 0, t); box(0.64, 0.12, 0.2, lam(0xdddddd), 0, -0.9, 0, t, false); return t; }
box(10, 0.3, 1.6, lam(0x9a7a5a), -9.5, 5.5, -11.2); box(10, 0.3, 1.6, lam(0x9a7a5a), -9.5, 8.0, -11.2);
for (let i = 0; i < 8; i++) for (const y of [6.55, 9.05]) { const t = tube(); t.position.set(-13.4 + i * 1.1, y, -11.0); t.rotation.y = (R() - 0.5) * 0.3; }
{ const pl = new THREE.Group(); pl.position.set(12, 0, -10); scene.add(pl); cyl(1.0, 0.8, 1.6, lam(0xc86a3a), 0, 0.8, 0, pl); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 10), lam(0x3f9a3a)); l.position.set(Math.cos(i) * 0.7, 2.4 + (i % 3) * 0.7, Math.sin(i) * 0.7); pl.add(l); } }
// desk with cash register
export const desk = new THREE.Group(); desk.position.set(0, 0, -4.2); scene.add(desk);
box(10, 0.5, 3.8, lam(0xffffff), 0, 3.4, 0, desk); box(9.6, 3.1, 0.3, lam(0x3aa0d8), 0, 1.7, 1.7, desk); for (const s of [-1, 1]) box(0.4, 3.1, 3.6, lam(0xd8e2e8), s * 4.8, 1.7, 0, desk);
export const register = new THREE.Group(); register.position.set(3.4, 3.65, 0.2); desk.add(register);
box(2.2, 1.0, 1.8, lam(0x3a3a46), 0, 0.5, 0, register); box(1.8, 0.8, 0.3, lam(0x1a1a20), 0, 1.4, -0.6, register); export const regDrawer = box(2.0, 0.4, 1.6, lam(0x2a2a30), 0, 0.15, 0.2, register);
export const regScreenT = tx(256, 96, () => {}); plane(regScreenT, 1.6, 0.6, 0, 1.42, -0.44, 0, register, true);
export function setRegister(n) { const g = regScreenT.image.getContext('2d'); g.fillStyle = '#0a2a14'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#4aff7a'; g.font = '900 64px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$' + n, 128, 50); regScreenT.needsUpdate = true; }
setRegister(0);
box(1.6, 0.06, 2.1, lam(0xffffff), -2.5, 3.68, 0.1, desk, false); cyl(0.07, 0.07, 1.3, lam(0x1a1a1a), -1.4, 3.72, 0.3, desk, 8).rotation.z = PI / 2;
// patient chair
export const chair = new THREE.Group(); chair.position.set(0, 0, 1.8); scene.add(chair);
box(2.6, 0.4, 2.4, lam(0x2a8a6a), 0, 1.75, 0, chair); box(2.6, 2.6, 0.4, lam(0x2a8a6a), 0, 3.2, 1.2, chair); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.22, 1.6, 0.22, lam(0x5a6270), sx * 1.05, 0.8, sz * 0.95, chair);
export const SEAT_Y = 1.95;
// props the cast uses
export const tubeHand = tube(); export const capOff = false;
export const nurseTray = new THREE.Group(); scene.add(nurseTray); box(2.0, 0.1, 1.4, std(0xc8d0d8, 0.3, 0.7), 0, 0, 0, nurseTray); { const t = tube(nurseTray); t.rotation.z = PI / 2; t.position.set(0, 0.25, 0); nurseTray.userData.tube = t; }
function billTex(v, col) { return tx(256, 120, g => { g.fillStyle = col; g.beginPath(); g.roundRect(0, 0, 256, 120, 10); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 6; g.strokeRect(10, 10, 236, 100); g.fillStyle = '#0a3a1a'; g.beginPath(); g.ellipse(128, 60, 34, 40, 0, 0, PI * 2); g.fill(); g.fillStyle = col; g.font = '900 40px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 128, 62); g.fillStyle = '#0a3a1a'; g.font = '900 38px MB'; g.fillText(v, 48, 34); g.fillText(v, 208, 88); }); }
const BT = { 50: billTex('50', '#9ad89a'), 100: billTex('100', '#9ad89a'), 10: billTex('10', '#c8e8a8') };
export function bill(v) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.85), new THREE.MeshLambertMaterial({ map: BT[v], side: THREE.DoubleSide })); scene.add(m); return m; }
export const bill50 = bill(50), bill10 = bill(10);
export const cane = new THREE.Group(); scene.add(cane); cyl(0.07, 0.07, 4.2, lam(0xffffff), 0, 0, 0, cane, 8); cyl(0.075, 0.075, 0.6, lam(0xe0201a), 0, -1.8, 0, cane, 8);
export const briefcase = new THREE.Group(); scene.add(briefcase); box(1.8, 1.3, 0.5, lam(0x4a2a1a), 0, 0, 0, briefcase); box(0.7, 0.25, 0.15, lam(0x2a1a10), 0, 0.75, 0, briefcase, false);
