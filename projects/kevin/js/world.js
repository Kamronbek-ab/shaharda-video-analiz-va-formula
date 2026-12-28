// World for "The Smartest Kid in School": one bright classroom, rounded desks and chairs, the board, the door, papers and a trophy.
import { THREE, scene, box, cyl, lam, std, basic, canvasTex, texM, glow, warmGlowT, R, PI, V, mulberry32 } from './engine.js';
export const envLights = [];
const wood = lam(0xc89a62), woodD = lam(0x9a6a3a), metal = lam(0x5a6270), wall = lam(0xf3ead8), trim = lam(0x7aa0c8);
// room: floor, walls, ceiling
const floorT = canvasTex(512, 512, g => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#c99a66' : '#bf8f5a'; g.fillRect(0, i * 32, 512, 32); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, i * 32, 512, 2); for (let k = 0; k < 3; k++) g.fillRect(((i * 97 + k * 173) % 512), i * 32, 2, 32); } });
floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(4, 4);
const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 34), new THREE.MeshLambertMaterial({ map: floorT })); fl.rotation.x = -PI / 2; fl.position.set(0, 0, 1); fl.receiveShadow = true; scene.add(fl);
box(40, 0.4, 34, lam(0xfbf7ee), 0, 14.2, 1, scene, false);
box(40, 14, 0.4, wall, 0, 7, -16.2); box(40, 14, 0.4, wall, 0, 7, 18.2);
box(0.4, 14, 2.8, wall, 20.2, 7, -14.6); box(0.4, 14, 27.6, wall, 20.2, 7, 4.4); box(0.4, 6.4, 3.8, wall, 20.2, 10.8, -11.3); // right wall with the door gap
box(0.4, 3.2, 34, wall, -20.2, 1.6, 1); box(0.4, 3.2, 34, wall, -20.2, 12.4, 1);
for (let z = -16; z <= 18; z += 8.5) box(0.4, 7.6, 1.6, wall, -20.2, 7, z);
const glassM = new THREE.MeshBasicMaterial({ color: 0xbfe6ff }); for (let z = -11.75; z < 18; z += 8.5) { box(0.1, 7.6, 6.9, glassM, -20.35, 7, z, scene, false); box(0.3, 0.3, 6.9, trim, -20.0, 7, z, scene, false); }
box(40.2, 1.2, 0.5, trim, 0, 0.6, -15.9, scene, false); box(40.2, 1.2, 0.5, trim, 0, 0.6, 17.9, scene, false); box(0.5, 1.2, 34, trim, 19.9, 0.6, 1, scene, false); box(0.5, 1.2, 34, trim, -19.9, 0.6, 1, scene, false);
// ceiling lights
for (const x of [-10, 0, 10]) for (const z of [-8, 2, 12]) { box(5, 0.3, 1.6, new THREE.MeshBasicMaterial({ color: 0xfffbea }), x, 13.9, z, scene, false); }
// ---------- board ----------
function boardDraw(mode) { return canvasTex(1024, 448, g => {
  g.fillStyle = '#2f5a44'; g.fillRect(0, 0, 1024, 448); const r = mulberry32(3); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 60; i++) g.fillRect(r() * 1024, r() * 448, 60 + r() * 120, 6);
  g.fillStyle = '#f4f4ec'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (mode === 'test') { g.font = '900 96px MB'; g.fillStyle = '#ffe27a'; g.fillText('SURPRISE', 512, 110); g.fillStyle = '#ffffff'; g.fillText('MATH TEST!', 512, 220); g.font = '700 46px MB'; g.fillStyle = '#dfe9df'; g.fillText('2x + 5 = 17      √144 = ?      7 × 8 = ?', 512, 340); }
  else { g.font = '700 70px MB'; g.fillText('Good morning, class!', 512, 130); g.font = '700 50px MB'; g.fillStyle = '#dfe9df'; g.fillText('Today: Chapter 7 — Fractions', 512, 250); g.fillText('½ + ¼ = ¾', 512, 340); }
}); }
const boardT = { hello: boardDraw('hello'), test: boardDraw('test') };
box(23.4, 10.4, 0.4, lam(0x8a6a4a), 0, 7.8, -15.85);
export const board = new THREE.Mesh(new THREE.PlaneGeometry(22.4, 9.8), new THREE.MeshLambertMaterial({ map: boardT.hello })); board.position.set(0, 7.8, -15.6); scene.add(board);
box(22.4, 0.3, 0.8, lam(0x8a6a4a), 0, 2.6, -15.4); for (const x of [-6, -5.3, 4]) box(0.6, 0.18, 0.18, lam(0xffffff), x, 2.85, -15.3, scene, false);
export function setBoard(m) { if (board.material.map !== boardT[m]) { board.material.map = boardT[m]; board.material.needsUpdate = true; } }
// clock, posters
{ const ct = canvasTex(256, 256, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 120, 0, PI * 2); g.fill(); g.lineWidth = 14; g.strokeStyle = '#d23a3a'; g.stroke(); g.fillStyle = '#222'; g.font = '900 34px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * PI * 2; g.fillText(i, 128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); } g.lineWidth = 10; g.strokeStyle = '#222'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.moveTo(128, 128); g.lineTo(178, 140); g.stroke(); });
  const c = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), new THREE.MeshLambertMaterial({ map: ct })); c.position.set(14.5, 11, -15.6); scene.add(c); }
function poster(text, sub, bg, x, y, z, ry) { const t = canvasTex(256, 340, g => { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, 256, 340, 24); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 64px MB'; g.fillText(text, 128, 130); g.font = '800 30px MB'; g.fillText(sub, 128, 240); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(3, 4), new THREE.MeshLambertMaterial({ map: t })); p.position.set(x, y, z); p.rotation.y = ry; scene.add(p); }
poster('π', '3.14159…', '#e8643a', -15, 8, -15.9, 0); poster('MATH', 'IS FUN!', '#3a8ae8', 15, 6.4, -15.9, 0);
poster('A+', 'STUDY!', '#3ab46a', 19.95, 8, 6, -PI / 2); poster('2+2', '= 4', '#b46ae8', 19.95, 8, 12, -PI / 2);
// ---------- teacher desk ----------
export const tdesk = new THREE.Group(); tdesk.position.set(-8.5, 0, -11); scene.add(tdesk);
box(8, 0.5, 3.6, woodD, 0, 3.4, 0, tdesk); box(7.6, 3.1, 0.3, wood, 0, 1.7, 1.6, tdesk); for (const s of [-1, 1]) box(0.4, 3.1, 3.4, wood, s * 3.7, 1.7, 0, tdesk);
{ const a = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), lam(0xe8302a)); a.position.set(2.6, 4.05, 0.6); tdesk.add(a); box(0.06, 0.3, 0.06, lam(0x5a3a1a), 2.6, 4.5, 0.6, tdesk, false); }
{ const gl = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14), lam(0x3a8ae8)); gl.position.set(-2.6, 5.0, 0); tdesk.add(gl); cyl(0.1, 0.4, 0.8, lam(0x8a6a3a), -2.6, 3.95, 0, tdesk); }
for (let i = 0; i < 5; i++) box(2.0, 0.06, 2.6, lam(0xffffff), 0.2 + i * 0.03, 3.7 + i * 0.07, 0.1, tdesk, false);
// ---------- student desks ----------
export const COLS = [-11, -3.7, 3.7, 11], ROWS = [-2.6, 4.2, 11];
function desk(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(4.6, 0.32, 2.6, wood, 0, 3.05, -1.7, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.28, 2.9, 0.28, metal, sx * 2.0, 1.45, -1.7 + sz * 1.0, g);
  box(4.2, 0.12, 2.2, metal, 0, 1.6, -1.7, g, false);
  // chair
  box(2.2, 0.3, 2.0, lam(0x3a7ad8), 0, 1.75, 0.2, g); box(2.2, 2.2, 0.28, lam(0x3a7ad8), 0, 3.1, 1.25, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.2, 1.7, 0.2, metal, sx * 0.9, 0.85, 0.2 + sz * 0.8, g);
  return g; }
export const desks = []; for (const z of ROWS) for (const x of COLS) desks.push(desk(x, z));
export const SEAT_Y = 1.9;
// ---------- papers ----------
function paperTex() { return canvasTex(256, 340, () => {}); }
function drawPaper(t, mode, k = 1) {
  const g = t.image.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#1a1a1a'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.font = '900 28px MB'; g.fillText('MATH TEST', 22, 32); g.font = '700 18px MB'; g.fillText('Name:', 22, 72); g.fillStyle = '#9ab'; g.fillRect(84, 82, 140, 2);
  g.fillStyle = '#333'; g.font = '700 15px MB'; ['1) 2x + 5 = 17', '2) √144 = ?', '3) 7 × 8 = ?', '4) 15% of 80 = ?', '5) 3² + 4² = ?'].forEach((q, i) => { g.fillText(q, 22, 120 + i * 40); g.fillStyle = '#cdd'; g.fillRect(150, 128 + i * 40, 84, 2); g.fillStyle = '#333'; });
  if (mode !== 'blank') { const n = mode === 'name' ? Math.ceil(5 * k) : 5; g.fillStyle = '#1a3ab0'; g.font = 'italic 900 30px MB'; g.fillText('KEVIN'.slice(0, n), 92, 70); }
  if (mode === 'zero' || mode === 'one') { g.save(); g.translate(176, 296); g.rotate(-0.15); g.strokeStyle = '#e0201a'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 66, 34, 0, 0, PI * 2); g.stroke(); g.fillStyle = '#e0201a'; g.font = '900 44px MB'; g.textAlign = 'center'; g.fillText(mode === 'zero' ? '0' : '1/100', 0, 2); g.restore(); }
  t.needsUpdate = true;
}
export const kPaperT = paperTex(); let kPaperKey = '';
export function kevinPaper(mode, k = 1) { const key = mode + Math.ceil(5 * k); if (key !== kPaperKey) { drawPaper(kPaperT, mode, k); kPaperKey = key; } }
kevinPaper('blank');
export const kPaper = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.12), new THREE.MeshLambertMaterial({ map: kPaperT, side: THREE.DoubleSide })); scene.add(kPaper);
const blankT = paperTex(); drawPaper(blankT, 'blank');
export const deskPapers = desks.map(d => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.12), new THREE.MeshLambertMaterial({ map: blankT })); p.rotation.x = -PI / 2; p.position.set(d.position.x - 0.6, 3.23, d.position.z - 1.5); p.rotation.z = (R() - 0.5) * 0.3; scene.add(p); return p; });
export const stack = new THREE.Group(); scene.add(stack); for (let i = 0; i < 6; i++) box(1.6, 0.05, 2.1, lam(0xffffff), 0, i * 0.06, 0, stack, false);
export const pencil = new THREE.Group(); scene.add(pencil); { const c = cyl(0.07, 0.07, 1.3, lam(0xffc61a), 0, 0, 0, pencil, 8); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.25, 8), lam(0xf2d2a0)); tip.position.y = -0.77; pencil.add(tip); }
export const redPen = new THREE.Group(); scene.add(redPen); { cyl(0.08, 0.08, 1.3, lam(0xe0201a), 0, 0, 0, redPen, 8); }
// ---------- trophy ----------
export const trophy = new THREE.Group(); scene.add(trophy);
{ const gm = std(0xffc83a, 0.25, 1, { emissive: 0x4a3000 }); const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.35, 1.2, 24, 1, true), gm); cup.material.side = THREE.DoubleSide; cup.position.y = 1.3; trophy.add(cup);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 10, 20, PI * 1.2), gm); h.position.set(s * 0.72, 1.35, 0); h.rotation.z = s > 0 ? -PI * 0.6 : PI * 0.4 + PI; trophy.add(h); }
  cyl(0.12, 0.12, 0.6, gm, 0, 0.45, 0, trophy); cyl(0.55, 0.6, 0.3, std(0x3a2a1a, 0.4, 0.3), 0, 0.05, 0, trophy); }
// ---------- door on the right wall ----------
export const door = new THREE.Group(); door.position.set(19.95, 0, -13); scene.add(door); // hinge at z=-13, door spans to z=-9.6
box(0.3, 7.2, 3.4, lam(0xa0663a), 0, 3.6, 1.7, door); { const w = box(0.34, 1.6, 1.2, new THREE.MeshBasicMaterial({ color: 0xcfe8ff }), 0, 5.2, 1.7, door, false); }
cyl(0.12, 0.12, 0.5, std(0xd8c070, 0.3, 0.8), -0.3, 3.4, 3.0, door).rotation.z = PI / 2;
box(0.5, 7.8, 0.4, trim, 19.9, 3.9, -13.2, scene, false); box(0.5, 7.8, 0.4, trim, 19.9, 3.9, -9.4, scene, false); box(0.5, 0.4, 4.2, trim, 19.9, 7.6, -11.3, scene, false);
box(0.2, 7.2, 3.4, lam(0x3a3a40), 20.4, 3.6, -11.3, scene, false); // dark corridor behind
