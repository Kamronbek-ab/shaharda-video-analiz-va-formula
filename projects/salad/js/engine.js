// Engine: renderer, helpers, materials, faces, character rigs, pixel hearts, particles.
import * as THREE from 'three';
import { mergeGeometries } from './../lib/BufferGeometryUtils.js';
import { RoomEnvironment } from './../lib/RoomEnvironment.js';
export { THREE };

export const W = 720, H = 1280, PR = 1.5, PI = Math.PI; // logical frame 720x1280, output 1080x1920
export const glc = document.createElement('canvas');
export const out = document.getElementById('out');
out.width = W * PR; out.height = H * PR;
export const octx = out.getContext('2d');

export const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(PR); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 1200);
const pm = new THREE.PMREMGenerator(renderer);
export const envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex; scene.environmentIntensity = 0.35;

export const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x5a6a48, 1.3); scene.add(hemi);
export const sun = new THREE.DirectionalLight(0xfff1d6, 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 220 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
export function sunAt(x, y, z, dir = [-0.45, 1, 0.55], span = 30) {
  sun.target.position.set(x, y, z); sun.position.set(x + dir[0] * 80, y + dir[1] * 80, z + dir[2] * 80);
  const c = sun.shadow.camera; c.left = -span; c.right = span; c.top = span; c.bottom = -span; c.updateProjectionMatrix();
}

export function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const R = mulberry32(2024);
export const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const easeOut = k => 1 - Math.pow(1 - clamp(k), 3), easeIn = k => Math.pow(clamp(k), 3);
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const HIDE = -500;

const matCache = {};
export function lam(c, o = {}) { const k = 'l' + c + JSON.stringify(o); return matCache[k] || (matCache[k] = new THREE.MeshLambertMaterial({ color: c, ...o })); }
export function std(c, r = 0.6, m = 0, o = {}) { const k = 's' + c + r + m + JSON.stringify(o); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o })); }
export function basic(c, o = {}) { const k = 'b' + c + JSON.stringify(o); return matCache[k] || (matCache[k] = new THREE.MeshBasicMaterial({ color: c, ...o })); }
export const glassM = new THREE.MeshPhysicalMaterial({ color: 0xbfe4ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.32, envMapIntensity: 1.6, clearcoat: 1 });
export const winGlassM = new THREE.MeshStandardMaterial({ color: 0x8fc6ef, roughness: 0.08, metalness: 0.85, envMapIntensity: 1.4 });

const boxGeos = {};
// Soft (rounded) boxes: every edge and corner is rounded, so nothing in the world looks sharp.
export let ROUND = 0.2;
function roundedBox(w, h, d, r, m = 3) {
  const S = 2 + 2 * m, g = new THREE.BoxGeometry(2, 2, 2, S, S, S), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  const half = [w / 2, h / 2, d / 2], map = (v, hh) => { const i = Math.round((v + 1) * S / 2); if (i <= m) return -hh + r * (1 - Math.cos(i / m * PI / 2)); if (i >= S - m) return hh - r * (1 - Math.cos((S - i) / m * PI / 2)); return (i - S / 2) / (S / 2 - m) * (hh - r); };
  const q = new THREE.Vector3(), c = new THREE.Vector3(), dd = new THREE.Vector3();
  for (let k = 0; k < p.count; k++) {
    const ox = p.getX(k), oy = p.getY(k), oz = p.getZ(k);
    q.set(map(p.getX(k), half[0]), map(p.getY(k), half[1]), map(p.getZ(k), half[2]));
    c.set(Math.max(-half[0] + r, Math.min(half[0] - r, q.x)), Math.max(-half[1] + r, Math.min(half[1] - r, q.y)), Math.max(-half[2] + r, Math.min(half[2] - r, q.z)));
    dd.subVectors(q, c); const L = dd.length(); if (L > 1e-6) { dd.multiplyScalar(1 / L); q.copy(c).addScaledVector(dd, r); n.setXYZ(k, dd.x, dd.y, dd.z); }
    p.setXYZ(k, q.x, q.y, q.z);
    const U = (a, A) => Math.max(0, Math.min(1, a / (2 * A) + 0.5)); // UVs follow the surface so decals keep their proportions
    if (Math.abs(oz) > 0.999) uv.setXY(k, oz > 0 ? U(q.x, half[0]) : 1 - U(q.x, half[0]), U(q.y, half[1]));
    else if (Math.abs(ox) > 0.999) uv.setXY(k, ox > 0 ? 1 - U(q.z, half[2]) : U(q.z, half[2]), U(q.y, half[1]));
    else if (Math.abs(oy) > 0.999) uv.setXY(k, U(q.x, half[0]), oy > 0 ? 1 - U(q.z, half[2]) : U(q.z, half[2]));
  }
  return g;
}
function bgeo(w, h, d) {
  const k = w + ',' + h + ',' + d + ',' + ROUND; if (boxGeos[k]) return boxGeos[k];
  const r = Math.min(Math.min(w, h, d) * ROUND, ROUND > 0.4 ? Math.min(w, h, d) * 0.49 : 0.45);
  return boxGeos[k] = r > 0.01 ? roundedBox(w, h, d, r) : new THREE.BoxGeometry(w, h, d);
}
export function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = scene, shadow = true) {
  const m = new THREE.Mesh(bgeo(w, h, d), mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
}
export function cyl(rt, rb, h, mat, x = 0, y = 0, z = 0, parent = scene, seg = 16, open = false) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, g, draw }; return t;
}
export function texM(t, o = {}) { return new THREE.MeshLambertMaterial({ map: t, ...o }); }
export function glowTex(inner, mid, outer) {
  return canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(0.3, mid); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
}
export const redGlowT = glowTex('rgba(255,210,210,1)', 'rgba(255,40,60,.55)', 'rgba(255,0,30,0)');
export const warmGlowT = glowTex('rgba(255,250,225,1)', 'rgba(255,210,120,.5)', 'rgba(255,190,80,0)');
export function glow(map, s, x, y, z, parent = scene, op = 1) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: op })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); parent.add(sp); return sp;
}

// ---------------- faces (eyes + mouth only; eyebrows are 3D and animated) ----------------
const faceCache = {};
export let SIMPLE = true, ANIME = true;
export function faceTex(eyes, mouth, skin, extra = '') {
  const key = eyes + '|' + mouth + '|' + skin + '|' + extra; if (faceCache[key]) return faceCache[key];
  const t = canvasTex(256, 256, g => {
    g.fillStyle = skin; g.fillRect(0, 0, 256, 256);
    // subtle cheek shading
    const cg = g.createRadialGradient(128, 150, 40, 128, 150, 170); cg.addColorStop(0, 'rgba(0,0,0,0)'); cg.addColorStop(1, 'rgba(0,0,0,.10)'); g.fillStyle = cg; g.fillRect(0, 0, 256, 256);
    g.lineCap = 'round'; g.lineJoin = 'round'; const ink = '#161616'; g.strokeStyle = ink; g.fillStyle = ink;
    const ell = (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, PI * 2); g.fill(); };
    const EX = [84, 172], EY = 112;
    if (ANIME) { // anime-style decal: almond eyes, coloured irises with highlights, thin brows, small nose and mouth
      const im = /iris:(#[0-9a-f]{6})/i.exec(extra), IR = im ? im[1] : '#3a8fd0';
      const SX = [80, 176], SY = 126, lash = '#1a1416';
      const brow = (tilt, y = SY - 44, w = 5.5) => { g.strokeStyle = lash; g.lineWidth = w; g.lineCap = 'round'; for (const x of SX) { const s = x < 128 ? 1 : -1; g.beginPath(); g.moveTo(x - 26 * s, y + 4); g.quadraticCurveTo(x - 2 * s, y - 7 - tilt * 2, x + 22 * s, y + tilt * 8); g.stroke(); } };
      const eye = (x, open = 1, look = 0, irisS = 1, lid = 0) => { const s = x < 128 ? 1 : -1, ew = 37, eh = 36 * open, top = SY - eh * 0.95, bot = SY + eh * 0.62;
        const path = () => { g.beginPath(); g.moveTo(x - ew, SY + 3); g.bezierCurveTo(x - ew * 0.55, SY - eh * 1.28, x + ew * 0.55, SY - eh * 1.28, x + ew, SY - 1); g.bezierCurveTo(x + ew * 0.6, SY + eh * 0.85, x - ew * 0.6, SY + eh * 0.85, x - ew, SY + 3); g.closePath(); };
        g.save(); path(); g.fillStyle = '#ffffff'; g.fill(); g.clip();
        const ix = x + look * 9, iy = SY + 2, r = 27 * irisS; const gr = g.createRadialGradient(ix, iy + r * 0.35, 1, ix, iy, r); gr.addColorStop(0, '#e8fbff'); gr.addColorStop(0.35, IR); gr.addColorStop(1, '#0d1a30');
        g.fillStyle = gr; g.beginPath(); g.ellipse(ix, iy, r * 0.86, r, 0, 0, PI * 2); g.fill(); g.strokeStyle = 'rgba(8,12,24,.85)'; g.lineWidth = 3; g.stroke();
        g.fillStyle = '#0a0c12'; g.beginPath(); g.ellipse(ix, iy, r * 0.36, r * 0.46, 0, 0, PI * 2); g.fill();
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x - ew, top - 4, ew * 2, eh * 0.4); // lash shadow on the eyeball
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - r * 0.36, iy - r * 0.38, r * 0.27, r * 0.23, 0, 0, PI * 2); g.fill(); g.beginPath(); g.arc(ix + r * 0.34, iy + r * 0.38, r * 0.12, 0, PI * 2); g.fill();
        if (lid) { g.fillStyle = skin; g.fillRect(x - ew - 4, top - 12, ew * 2 + 8, (bot - top + 12) * lid + 6); } g.restore();
        g.strokeStyle = lash; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 7.5; g.beginPath();
        if (lid) { const ly = top - 6 + (bot - top + 12) * lid; g.moveTo(x - ew - 2, SY + 3); g.quadraticCurveTo(x, ly - 4, x + ew + 2, SY - 1); } else { g.moveTo(x - ew - 2, SY + 3); g.bezierCurveTo(x - ew * 0.55, SY - eh * 1.3, x + ew * 0.55, SY - eh * 1.3, x + ew + 2, SY - 1); }
        g.stroke(); g.lineWidth = 5; g.beginPath(); const ox = s > 0 ? x - ew : x + ew; g.moveTo(ox - 0, SY + (s > 0 ? 3 : -1)); g.lineTo(ox - 9 * s, SY - 5); g.stroke(); // outer wing
        g.lineWidth = 2.5; g.strokeStyle = 'rgba(50,25,25,.5)'; g.beginPath(); g.moveTo(x - ew * 0.55, SY + eh * 0.66); g.quadraticCurveTo(x, SY + eh * 0.82, x + ew * 0.55, SY + eh * 0.66); g.stroke(); };
      const arcEye = (x, up) => { g.strokeStyle = lash; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); if (up) { g.moveTo(x - 26, SY + 6); g.quadraticCurveTo(x, SY - 16, x + 26, SY + 6); } else { g.moveTo(x - 26, SY - 2); g.quadraticCurveTo(x, SY + 14, x + 26, SY - 2); } g.stroke(); };
      const E2 = eyes;
      if (E2 === 'open' || E2 === 'look' || E2 === 'sweet' || E2 === 'glow') { for (const x of SX) eye(x); brow(0); }
      else if (E2 === 'side') { for (const x of SX) eye(x, 1, 1); brow(0); }
      else if (E2 === 'wide') { for (const x of SX) eye(x, 1.15, 0, 0.8); brow(-1.2, SY - 46); }
      else if (E2 === 'huge') { for (const x of SX) eye(x, 1.3, 0, 0.6); brow(-1.6, SY - 50); }
      else if (E2 === 'scared') { for (const x of SX) eye(x, 1.15, 0, 0.55); brow(-2, SY - 44); }
      else if (E2 === 'half') { for (const x of SX) eye(x, 1, 0, 1, 0.42); brow(0.6, SY - 34); }
      else if (E2 === 'smug') { for (const x of SX) eye(x, 1, 0.6, 1, 0.38); brow(0.4, SY - 36); }
      else if (E2 === 'angry') { for (const x of SX) eye(x, 0.9, 0, 0.9, 0.25); brow(2.2, SY - 32, 6); }
      else if (E2 === 'sad') { for (const x of SX) eye(x, 0.95, 0, 1, 0.2); brow(-2.4, SY - 38); }
      else if (E2 === 'happy') { for (const x of SX) arcEye(x, true); brow(-0.6, SY - 40); }
      else if (E2 === 'closed') { for (const x of SX) arcEye(x, false); brow(-0.3, SY - 36); }
      else if (E2 === 'evil') { for (const x of SX) { const s2 = x < 128 ? 1 : -1; g.save(); g.beginPath(); g.moveTo(x - 37, SY + 2); g.quadraticCurveTo(x, SY - 34 + s2 * 0, x + 37, SY - 8 * s2); g.quadraticCurveTo(x, SY + 22, x - 37, SY + 2); g.closePath(); g.fillStyle = '#d8ff9a'; g.fill(); g.clip();
          const gr = g.createRadialGradient(x, SY, 2, x, SY, 26); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, '#9aff3a'); gr.addColorStop(1, '#1a6a00'); g.fillStyle = gr; g.beginPath(); g.arc(x, SY, 24, 0, PI * 2); g.fill(); g.fillStyle = '#071000'; g.beginPath(); g.ellipse(x, SY, 4, 18, 0, 0, PI * 2); g.fill(); g.restore();
          g.strokeStyle = lash; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 38, SY + 2); g.quadraticCurveTo(x, SY - 36, x + 38, SY - 8 * s2); g.stroke(); }
        brow(2.6, SY - 34, 6.5); }
      else if (E2 === 'hypno') { for (const x of SX) { const s2 = x < 128 ? 1 : -1; g.save(); g.beginPath(); g.moveTo(x - 37, SY + 2); g.quadraticCurveTo(x, SY - 34 + s2 * 0, x + 37, SY - 8 * s2); g.quadraticCurveTo(x, SY + 22, x - 37, SY + 2); g.closePath(); g.fillStyle = '#f0d8ff'; g.fill(); g.clip();
          const gr = g.createRadialGradient(x, SY, 2, x, SY, 26); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, '#c46aff'); gr.addColorStop(1, '#3a0a6a'); g.fillStyle = gr; g.beginPath(); g.arc(x, SY, 24, 0, PI * 2); g.fill(); g.fillStyle = '#12001e'; g.beginPath(); g.ellipse(x, SY, 4, 18, 0, 0, PI * 2); g.fill(); g.restore();
          g.strokeStyle = lash; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 38, SY + 2); g.quadraticCurveTo(x, SY - 36, x + 38, SY - 8 * s2); g.stroke(); }
        brow(2.6, SY - 34, 6.5); }
      else if (E2 === 'spiral') { for (const x of SX) { g.save(); g.beginPath(); g.ellipse(x, SY, 33, 30, 0, 0, PI * 2); g.fillStyle = '#ffffff'; g.fill(); g.clip(); g.strokeStyle = '#8a3ad8'; g.lineWidth = 5; g.beginPath(); for (let a = 0; a < PI * 7; a += 0.15) { const r = 2 + a * 1.45; g.lineTo(x + Math.cos(a) * r, SY + Math.sin(a) * r * 0.92); } g.stroke(); g.restore(); g.strokeStyle = lash; g.lineWidth = 6; g.beginPath(); g.ellipse(x, SY, 33, 30, 0, PI * 1.05, PI * 1.95); g.stroke(); } brow(-0.8, SY - 46); }
      else if (E2 === 'dead') { for (const x of SX) eye(x, 0.8, 0, 0.5, 0.3); brow(-1, SY - 38); }
      // nose + mouth
      g.strokeStyle = 'rgba(120,60,50,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(130, 150); g.lineTo(126, 160); g.stroke();
      g.strokeStyle = '#2a1414'; g.fillStyle = '#2a1414'; g.lineCap = 'round'; const MY = 184; const P = fn => { g.beginPath(); fn(); };
      if (mouth === 'smile') { g.lineWidth = 4.5; P(() => g.arc(128, MY - 12, 16, 0.25 * PI, 0.75 * PI)); g.stroke(); }
      if (mouth === 'flat') { g.lineWidth = 4.5; P(() => { g.moveTo(116, MY); g.lineTo(140, MY); }); g.stroke(); }
      if (mouth === 'frown') { g.lineWidth = 4.5; P(() => g.arc(128, MY + 14, 14, 1.25 * PI, 1.75 * PI)); g.stroke(); }
      if (mouth === 'smirk') { g.lineWidth = 4.5; P(() => { g.moveTo(114, MY + 2); g.quadraticCurveTo(134, MY + 6, 146, MY - 6); }); g.stroke(); }
      if (mouth === 'o') { g.fillStyle = '#3a1418'; P(() => g.ellipse(128, MY + 2, 8, 10, 0, 0, PI * 2)); g.fill(); }
      if (mouth === 'talk') { g.fillStyle = '#3a1418'; P(() => g.ellipse(128, MY, 12, 7, 0, 0, PI * 2)); g.fill(); }
      if (mouth === 'grin' || mouth === 'big') { const w = mouth === 'big' ? 22 : 18, h = mouth === 'big' ? 22 : 14; g.fillStyle = '#3a1418'; P(() => { g.moveTo(128 - w, MY - 6); g.quadraticCurveTo(128, MY - 2, 128 + w, MY - 6); g.quadraticCurveTo(128, MY + h * 1.6, 128 - w, MY - 6); }); g.fill(); g.fillStyle = '#ffffff'; P(() => { g.moveTo(128 - w + 4, MY - 5); g.quadraticCurveTo(128, MY - 1, 128 + w - 4, MY - 5); g.lineTo(128 + w - 6, MY); g.quadraticCurveTo(128, MY + 3, 128 - w + 6, MY); }); g.fill(); g.fillStyle = '#d0505a'; P(() => g.ellipse(128, MY + h * 0.9, w * 0.45, h * 0.32, 0, 0, PI * 2)); g.fill(); }
      if (mouth === 'scared') { g.lineWidth = 4; P(() => { g.moveTo(112, MY + 2); for (let i = 1; i <= 6; i++) g.lineTo(112 + i * 5.5, MY + 2 + (i % 2 ? -4 : 4)); }); g.stroke(); }
      if (mouth === 'lips') { g.fillStyle = '#b8324a'; P(() => g.ellipse(128, MY, 11, 5, 0, 0, PI * 2)); g.fill(); }
      if (extra.includes('blush') || extra.includes('cheeks')) { g.fillStyle = 'rgba(255,110,120,.28)'; P(() => g.ellipse(56, 168, 20, 9, 0, 0, PI * 2)); g.fill(); P(() => g.ellipse(200, 168, 20, 9, 0, 0, PI * 2)); g.fill(); }
      if (extra.includes('mustache')) { g.fillStyle = '#2a1a10'; P(() => { g.moveTo(104, 172); g.quadraticCurveTo(116, 160, 128, 168); g.quadraticCurveTo(140, 160, 152, 172); g.quadraticCurveTo(140, 175, 128, 172); g.quadraticCurveTo(116, 175, 104, 172); }); g.fill(); }
      if (extra.includes('tears')) { g.fillStyle = 'rgba(120,200,255,.9)'; for (const x of SX) { P(() => { g.moveTo(x, 146); g.quadraticCurveTo(x - 7, 170, x, 176); g.quadraticCurveTo(x + 7, 170, x, 146); }); g.fill(); } }
      if (extra.includes('sweat')) { g.fillStyle = 'rgba(140,210,255,.95)'; g.strokeStyle = 'rgba(40,90,160,.8)'; g.lineWidth = 2; P(() => { g.moveTo(222, 54); g.quadraticCurveTo(206, 86, 222, 94); g.quadraticCurveTo(238, 86, 222, 54); }); g.fill(); g.stroke(); }
      if (extra.includes('scar')) { g.strokeStyle = 'rgba(150,60,60,.7)'; g.lineWidth = 3; P(() => { g.moveTo(186, 80); g.lineTo(166, 150); }); g.stroke(); }
      return;
    }
    if (SIMPLE) { // toy-style face: small glossy dot eyes, little mouth, no 3D brows
      const SX = [94, 162], SY = 116, dot = (x, y, rx, ry) => { ell(x, y, rx, ry, ink); ell(x - rx * 0.35, y - ry * 0.4, rx * 0.36, ry * 0.3, '#fff'); };
      const brows = (tilt, y = SY - 34) => { g.lineWidth = 7; for (const x of SX) { const s = x < 128 ? 1 : -1; g.beginPath(); g.moveTo(x - 16, y + tilt * s * 8); g.lineTo(x + 16, y - tilt * s * 8); g.stroke(); } };
      if (['open', 'look', 'sweet', 'glow'].includes(eyes)) for (const x of SX) dot(x, SY, 12, 18);
      else if (eyes === 'side') for (const x of SX) dot(x + 7, SY, 12, 18);
      else if (eyes === 'wide') for (const x of SX) dot(x, SY - 4, 15, 23);
      else if (eyes === 'huge') for (const x of SX) { ell(x, SY - 6, 27, 31, '#fff'); g.lineWidth = 6; g.beginPath(); g.ellipse(x, SY - 6, 27, 31, 0, 0, PI * 2); g.stroke(); dot(x, SY - 2, 9, 11); }
      else if (eyes === 'scared') { for (const x of SX) dot(x, SY, 9, 12); brows(-0.9, SY - 32); }
      else if (eyes === 'happy') { g.lineWidth = 9; for (const x of SX) { g.beginPath(); g.moveTo(x - 15, SY + 8); g.lineTo(x, SY - 8); g.lineTo(x + 15, SY + 8); g.stroke(); } }
      else if (eyes === 'closed') { g.lineWidth = 8; for (const x of SX) { g.beginPath(); g.moveTo(x - 15, SY); g.quadraticCurveTo(x, SY + 12, x + 15, SY); g.stroke(); } }
      else if (eyes === 'half' || eyes === 'smug') { for (const x of SX) { dot(x + (eyes === 'smug' ? 4 : 0), SY + 4, 12, 15); g.fillStyle = skin; g.fillRect(x - 18, SY - 22, 36, 22); g.lineWidth = 6; g.beginPath(); g.moveTo(x - 15, SY); g.lineTo(x + 15, SY); g.stroke(); } }
      else if (eyes === 'sad') { for (const x of SX) dot(x, SY + 4, 11, 15); brows(-0.8, SY - 26); }
      else if (eyes === 'angry') { for (const x of SX) dot(x, SY + 2, 11, 15); brows(0.9, SY - 24); }
      else if (eyes === 'dead') { g.lineWidth = 7; for (const x of SX) { g.beginPath(); g.moveTo(x - 12, SY - 12); g.lineTo(x + 12, SY + 12); g.moveTo(x + 12, SY - 12); g.lineTo(x - 12, SY + 12); g.stroke(); } }
      g.strokeStyle = ink; g.fillStyle = ink; const MY = 168; const P = fn => { g.beginPath(); fn(); };
      if (mouth === 'smile') { g.lineWidth = 7; P(() => g.arc(128, MY - 10, 20, 0.2 * PI, 0.8 * PI)); g.stroke(); }
      if (mouth === 'grin' || mouth === 'big') { const w = mouth === 'big' ? 30 : 24, h = mouth === 'big' ? 34 : 22; P(() => { g.moveTo(128 - w, MY - 6); g.lineTo(128 + w, MY - 6); g.quadraticCurveTo(128 + w, MY - 6 + h * 1.6, 128, MY - 6 + h * 1.6); g.quadraticCurveTo(128 - w, MY - 6 + h * 1.6, 128 - w, MY - 6); }); g.fill(); g.fillStyle = '#e0505a'; P(() => g.ellipse(128, MY - 6 + h * 1.15, w * 0.6, h * 0.42, 0, 0, PI * 2)); g.fill(); }
      if (mouth === 'smirk') { g.lineWidth = 7; P(() => { g.moveTo(108, MY + 4); g.quadraticCurveTo(138, MY + 12, 152, MY - 6); }); g.stroke(); }
      if (mouth === 'flat') { g.lineWidth = 7; P(() => { g.moveTo(114, MY + 4); g.lineTo(142, MY + 4); }); g.stroke(); }
      if (mouth === 'o') { P(() => g.ellipse(128, MY + 6, 11, 14, 0, 0, PI * 2)); g.fill(); }
      if (mouth === 'talk') { P(() => g.ellipse(128, MY + 4, 15, 10, 0, 0, PI * 2)); g.fill(); }
      if (mouth === 'frown') { g.lineWidth = 7; P(() => g.arc(128, MY + 22, 18, 1.2 * PI, 1.8 * PI)); g.stroke(); }
      if (mouth === 'scared') { g.lineWidth = 6; P(() => { g.moveTo(106, MY + 6); for (let i = 1; i <= 6; i++) g.lineTo(106 + i * 7.5, MY + 6 + (i % 2 ? -6 : 6)); }); g.stroke(); }
      if (mouth === 'lips') { g.fillStyle = '#c8324a'; P(() => g.ellipse(128, MY + 2, 16, 8, 0, 0, PI * 2)); g.fill(); }
      if (extra.includes('blush') || extra.includes('cheeks')) { g.fillStyle = 'rgba(255,120,130,.38)'; P(() => g.ellipse(60, 160, 18, 10, 0, 0, PI * 2)); g.fill(); P(() => g.ellipse(196, 160, 18, 10, 0, 0, PI * 2)); g.fill(); }
      if (extra.includes('mustache')) { g.fillStyle = '#2a1a10'; P(() => { g.moveTo(96, 156); g.quadraticCurveTo(112, 140, 128, 152); g.quadraticCurveTo(144, 140, 160, 156); g.quadraticCurveTo(144, 160, 128, 156); g.quadraticCurveTo(112, 160, 96, 156); }); g.fill(); }
      if (extra.includes('tears')) { g.fillStyle = '#7ad0ff'; for (const x of [70, 186]) { P(() => { g.moveTo(x, 132); g.quadraticCurveTo(x - 10, 160, x, 168); g.quadraticCurveTo(x + 10, 160, x, 132); }); g.fill(); } }
      return;
    }
    if (eyes === 'open' || eyes === 'look' || eyes === 'side') {
      const dx = eyes === 'side' ? 9 : 0;
      for (const x of EX) { ell(x, EY, 22, 28, '#fff'); g.lineWidth = 5; g.beginPath(); g.ellipse(x, EY, 22, 28, 0, 0, PI * 2); g.stroke(); ell(x + dx, EY + 4, 13, 17, '#3a2a1c'); ell(x + dx, EY + 4, 7, 9, ink); ell(x + dx - 5, EY - 4, 4, 5, '#fff'); }
    } else if (eyes === 'wide') {
      for (const x of EX) { ell(x, EY - 4, 33, 40, '#fff'); g.lineWidth = 6; g.beginPath(); g.ellipse(x, EY - 4, 33, 40, 0, 0, PI * 2); g.stroke(); ell(x, EY, 8, 10, ink); ell(x - 3, EY - 4, 3, 3, '#fff'); }
    } else if (eyes === 'huge') {
      for (const x of EX) { ell(x, EY - 10, 44, 54, '#fff'); g.lineWidth = 7; g.beginPath(); g.ellipse(x, EY - 10, 44, 54, 0, 0, PI * 2); g.stroke(); ell(x, EY - 6, 7, 8, ink); }
    } else if (eyes === 'half' || eyes === 'smug') {
      for (const x of EX) { ell(x, EY + 6, 21, 18, '#fff'); ell(x + (eyes === 'smug' ? 6 : 0), EY + 9, 11, 12, '#3a2a1c'); ell(x + (eyes === 'smug' ? 6 : 0), EY + 9, 6, 7, ink); g.fillStyle = skin; g.fillRect(x - 26, EY - 22, 52, 24); g.lineWidth = 7; g.beginPath(); g.moveTo(x - 23, EY + 2); g.lineTo(x + 23, EY + 2); g.stroke(); }
    } else if (eyes === 'closed') {
      for (const x of EX) { g.lineWidth = 8; g.beginPath(); g.moveTo(x - 20, EY + 6); g.quadraticCurveTo(x, EY + 16, x + 20, EY + 6); g.stroke(); }
    } else if (eyes === 'happy') {
      for (const x of EX) { g.lineWidth = 10; g.beginPath(); g.arc(x, EY + 14, 18, PI * 1.1, PI * 1.9); g.stroke(); }
    } else if (eyes === 'scared') {
      for (const x of EX) { ell(x, EY, 25, 31, '#fff'); g.lineWidth = 5; g.beginPath(); g.ellipse(x, EY, 25, 31, 0, 0, PI * 2); g.stroke(); ell(x, EY + 2, 6, 7, ink); }
    } else if (eyes === 'sad') {
      for (const x of EX) { ell(x, EY + 8, 20, 22, '#fff'); ell(x, EY + 14, 10, 12, '#3a2a1c'); ell(x, EY + 14, 5, 6, ink); g.fillStyle = skin; g.beginPath(); g.moveTo(x - 26, EY - 18); g.lineTo(x + 26, EY - 18); g.lineTo(x + (x < 128 ? 26 : -26), EY + 4); g.lineTo(x + (x < 128 ? -26 : 26), EY - 6); g.fill(); }
    } else if (eyes === 'dead') {
      for (const x of EX) { ell(x, EY + 6, 22, 20, '#fff'); ell(x, EY + 8, 5, 5, ink); g.fillStyle = skin; g.fillRect(x - 26, EY - 22, 52, 25); g.lineWidth = 7; g.beginPath(); g.moveTo(x - 23, EY + 3); g.lineTo(x + 23, EY + 3); g.stroke(); }
    } else if (eyes === 'void') { // creepy: solid black eyes with a tiny white glint
      for (const x of EX) { ell(x, EY, 27, 32, ink); ell(x + 6, EY - 8, 4, 5, '#fff'); }
    } else if (eyes === 'sweet') {
      for (const x of EX) { ell(x, EY + 2, 20, 24, '#fff'); g.lineWidth = 5; g.beginPath(); g.ellipse(x, EY + 2, 20, 24, 0, 0, PI * 2); g.stroke(); ell(x, EY + 6, 12, 15, '#5a3a22'); ell(x, EY + 6, 6, 8, ink); ell(x - 4, EY - 1, 4, 5, '#fff'); g.lineWidth = 5; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + k * 12, EY - 22); g.lineTo(x + k * 16, EY - 32); g.stroke(); } }
    } else if (eyes === 'glow') { // Max: mysterious red glint
      for (const x of EX) { ell(x, EY + 4, 21, 18, '#fff'); ell(x, EY + 7, 11, 12, '#c0122a'); ell(x, EY + 7, 5, 6, ink); g.fillStyle = skin; g.fillRect(x - 26, EY - 22, 52, 22); g.lineWidth = 7; g.beginPath(); g.moveTo(x - 23, EY + 0); g.lineTo(x + 23, EY + 0); g.stroke(); }
    }
    g.strokeStyle = ink; g.fillStyle = ink;
    const M = (fn) => { g.beginPath(); fn(); };
    if (mouth === 'smile') { g.lineWidth = 9; M(() => g.arc(128, 160, 40, 0.18 * PI, 0.82 * PI)); g.stroke(); }
    if (mouth === 'grin') { M(() => { g.moveTo(78, 170); g.quadraticCurveTo(128, 236, 178, 170); g.closePath(); }); g.fill(); g.fillStyle = '#fff'; g.fillRect(90, 170, 76, 11); g.fillStyle = '#e0605a'; M(() => g.ellipse(128, 204, 22, 10, 0, 0, PI * 2)); g.fill(); }
    if (mouth === 'smirk') { g.lineWidth = 9; M(() => { g.moveTo(96, 190); g.quadraticCurveTo(150, 204, 176, 172); }); g.stroke(); }
    if (mouth === 'flat') { g.lineWidth = 9; M(() => { g.moveTo(104, 192); g.lineTo(152, 192); }); g.stroke(); }
    if (mouth === 'o') { M(() => g.ellipse(128, 196, 18, 24, 0, 0, PI * 2)); g.fill(); }
    if (mouth === 'big') { M(() => g.ellipse(128, 198, 34, 42, 0, 0, PI * 2)); g.fill(); g.fillStyle = '#e0605a'; M(() => g.ellipse(128, 222, 20, 12, 0, 0, PI * 2)); g.fill(); }
    if (mouth === 'scared') { g.lineWidth = 8; M(() => { g.moveTo(92, 200); g.lineTo(108, 188); g.lineTo(124, 200); g.lineTo(140, 188); g.lineTo(156, 200); g.lineTo(166, 192); }); g.stroke(); }
    if (mouth === 'talk') { M(() => g.ellipse(128, 194, 24, 14, 0, 0, PI * 2)); g.fill(); }
    if (mouth === 'frown') { g.lineWidth = 9; M(() => g.arc(128, 222, 34, 1.2 * PI, 1.8 * PI)); g.stroke(); }
    if (mouth === 'lips') { g.fillStyle = '#c8324a'; M(() => { g.moveTo(98, 182); g.quadraticCurveTo(128, 206, 158, 182); g.quadraticCurveTo(128, 194, 98, 182); }); g.fill(); g.strokeStyle = '#8a1a2e'; g.lineWidth = 4; M(() => g.arc(128, 168, 30, 0.22 * PI, 0.78 * PI)); g.stroke(); g.strokeStyle = ink; }
    if (/^w[1-4]$/.test(mouth)) { // the smile that keeps growing
      const k = +mouth[1], hw = 30 + k * 24, dep = 18 + k * 12, y0 = 178 - k * 6;
      g.fillStyle = '#2a0508'; M(() => { g.moveTo(128 - hw, y0); g.quadraticCurveTo(128, y0 + dep * 2.2, 128 + hw, y0); g.quadraticCurveTo(128, y0 + dep * 0.7, 128 - hw, y0); }); g.fill();
      g.fillStyle = '#f4f0e2'; const nT = 6 + k * 2; for (let j = 0; j < nT; j++) { const u = (j + 0.5) / nT, x = 128 - hw + u * hw * 2, yy = y0 + Math.sin(u * PI) * dep * 0.72; g.fillRect(x - hw / nT + 1, yy - 2, hw * 2 / nT - 3, 10 + k * 1.5); }
      g.strokeStyle = '#8a1a2e'; g.lineWidth = 5; M(() => { g.moveTo(128 - hw, y0); g.quadraticCurveTo(128, y0 + dep * 2.2, 128 + hw, y0); }); g.stroke(); g.strokeStyle = ink;
    }
    if (extra.includes('wrinkle')) { g.strokeStyle = 'rgba(90,50,30,.45)'; g.lineWidth = 4; for (const y of [30, 44]) { M(() => { g.moveTo(80, y); g.quadraticCurveTo(128, y - 8, 176, y); }); g.stroke(); } g.strokeStyle = ink; }
    if (extra.includes('gmustache')) { g.fillStyle = '#bdbdbd'; g.strokeStyle = '#7a7a7a'; g.lineWidth = 4; M(() => { g.moveTo(62, 182); g.quadraticCurveTo(94, 140, 128, 164); g.quadraticCurveTo(162, 140, 194, 182); g.quadraticCurveTo(162, 192, 128, 176); g.quadraticCurveTo(94, 192, 62, 182); }); g.fill(); g.stroke(); g.strokeStyle = ink; }
    else if (extra.includes('mustache')) { g.fillStyle = '#121212'; M(() => { g.moveTo(66, 176); g.quadraticCurveTo(96, 140, 128, 162); g.quadraticCurveTo(160, 140, 190, 176); g.quadraticCurveTo(160, 186, 128, 172); g.quadraticCurveTo(96, 186, 66, 176); }); g.fill(); }
    if (extra.includes('blush')) { g.fillStyle = 'rgba(255,110,120,.45)'; M(() => g.ellipse(52, 168, 20, 11, 0, 0, PI * 2)); g.fill(); M(() => g.ellipse(204, 168, 20, 11, 0, 0, PI * 2)); g.fill(); }
    if (extra.includes('sweat')) { g.fillStyle = '#6cc8ff'; M(() => { g.moveTo(222, 40); g.quadraticCurveTo(206, 72, 222, 82); g.quadraticCurveTo(238, 72, 222, 40); }); g.fill(); }
  });
  faceCache[key] = t; return t;
}

// ---------------- character rigs ----------------
export function sweaterTex(base, dark) { // knitted sweater
  return canvasTex(256, 256, g => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.fillStyle = dark;
    for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 10); g.lineTo(x + 16, y); g.lineTo(x + 16, y + 4); g.lineTo(x + 8, y + 14); g.lineTo(x, y + 4); g.fill(); }
    g.fillStyle = '#f2e8c8'; for (let x = 8; x < 256; x += 32) { g.fillRect(x, 120, 14, 14); } g.fillStyle = dark; g.fillRect(0, 0, 256, 22); g.fillRect(0, 234, 256, 22);
    g.fillStyle = '#f6f0e6'; g.beginPath(); g.moveTo(96, 0); g.lineTo(160, 0); g.lineTo(128, 40); g.fill(); });
}
export function hoodieTex(base, dark, strings, detail) {
  return canvasTex(256, 256, g => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    g.fillStyle = dark; g.fillRect(0, 0, 256, 18); // collar shade
    g.fillRect(60, 160, 136, 70); // pocket
    g.fillStyle = base; g.fillRect(66, 166, 124, 58);
    g.strokeStyle = dark; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 166); g.lineTo(128, 224); g.stroke();
    if (detail) { g.fillStyle = detail; g.fillRect(0, 236, 256, 20); g.fillRect(118, 18, 20, 90); }
    if (strings) { g.fillStyle = strings; g.fillRect(96, 16, 9, 92); g.fillRect(151, 16, 9, 92); g.beginPath(); g.arc(100, 112, 8, 0, PI * 2); g.arc(155, 112, 8, 0, PI * 2); g.fill(); }
  });
}
export function uniformTex() {
  return canvasTex(256, 256, g => {
    g.fillStyle = '#1f2f5e'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#16234a'; g.fillRect(122, 0, 12, 256);
    g.fillStyle = '#e8edf6'; g.beginPath(); g.moveTo(96, 0); g.lineTo(160, 0); g.lineTo(128, 56); g.fill(); g.fillStyle = '#111'; g.fillRect(122, 18, 12, 60);
    for (const y of [92, 140, 188]) { g.fillStyle = '#d9b23a'; g.beginPath(); g.arc(128, y, 6, 0, PI * 2); g.fill(); }
    g.fillStyle = '#16234a'; g.fillRect(30, 110, 60, 40); g.fillRect(166, 110, 60, 40);
    // golden badge (star)
    g.fillStyle = '#ffcf3a'; g.strokeStyle = '#7a5a10'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 14 : 30, a = -PI / 2 + i * PI / 5; g.lineTo(196 + Math.cos(a) * r, 70 + Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#000'; g.fillRect(0, 226, 256, 30); g.fillStyle = '#d9b23a'; g.fillRect(112, 228, 32, 26);
  });
}
export const actors = [];
export function avatar(o) {
  const g = new THREE.Group(); scene.add(g); const U = g.userData; U.o = o;
  const skin = o.skin || '#f2c79a'; U.skin = skin; U.extra = o.extra || ''; U.eyes = 'open'; U.mouth = 'smile'; U.ph = o.ph ?? R() * 9;
  const skinM = lam(skin);
  const torsoMap = o.torsoMap ? texM(o.torsoMap) : null; const shirtM = lam(o.shirt);
  const torsoM = torsoMap ? [shirtM, shirtM, shirtM, shirtM, torsoMap, shirtM] : shirtM;
  const pantsM = lam(o.pants), shoeM = lam(o.shoes ?? 0xf4f4f4), soleM = lam(o.sole ?? 0xd8d8d8);
  const F = o.fat || 0; U.fat = F;
  const limb = (x, y, mat, leg) => {
    const p = new THREE.Group(); p.position.set(x, y, 0); g.add(p); box(0.96 + F * 0.5, 2, 0.96 + F * 0.5, mat, 0, -1, 0, p);
    if (leg) { box(1.02 + F * 0.5, 0.42, 1.18 + F * 0.5, shoeM, 0, -1.8, 0.1, p); box(1.04 + F * 0.5, 0.1, 1.22 + F * 0.5, soleM, 0, -1.98, 0.1, p); }
    else { box(0.86 + F * 0.4, 0.42, 0.86 + F * 0.4, o.gloves ? lam(o.gloves) : skinM, 0, -2.0, 0, p); }
    return p;
  };
  U.hips = new THREE.Group(); g.add(U.hips);
  U.legL = limb(-0.5 - F * 0.45, 2, pantsM, true); U.legR = limb(0.5 + F * 0.45, 2, pantsM, true);
  if (F) { const pr = ROUND; ROUND = 0.46; U.torso = box(2 + F * 1.9, 2.4 + F * 0.4, 1 + F * 2.2, torsoM, 0, 3.1, 0.15 * F, g); ROUND = pr; } // round belly
  else U.torso = box(2, 2, 1, torsoM, 0, 3, 0, g);
  const armM = o.sleeve ? lam(o.sleeve) : shirtM;
  U.armL = limb(-1.5 - F * 1.15, 4, armM); U.armR = limb(1.5 + F * 1.15, 4, armM);
  if (o.hood) { box(1.7, 0.7, 0.55, lam(o.hood), 0, 4.15, -0.62, g); }
  if (o.belt) box(2.04, 0.3, 1.04, lam(0x111111), 0, 2.15, 0, g);
  const head = new THREE.Group(); head.position.set(0, 4.65, 0); g.add(head); U.head = head;
  U.fm = new THREE.MeshLambertMaterial({ map: faceTex('open', 'smile', skin, U.extra) });
  { const pr = ROUND; ROUND = 0.06; box(1.32, 1.32, 1.32, [skinM, skinM, skinM, skinM, U.fm, skinM], 0, 0, 0, head); ROUND = pr; }
  if (F) { const pr = ROUND; ROUND = 0.4; box(1.32 + F * 0.4, 0.5, 1.2 + F * 0.3, skinM, 0, -0.62, 0.05, head); ROUND = pr; } // double chin
  U.hy = 4.65 + F * 0.25; U.ty = F ? 3.1 : 3; head.position.y = U.hy;
  // eyebrows (animated)
  const browM = lam(o.brow ?? 0x1a1208);
  U.browL = box(0.34, 0.08, 0.06, browM, -0.29, 0.29, 0.67, head, false); U.browR = box(0.34, 0.08, 0.06, browM, 0.29, 0.29, 0.67, head, false);
  hair(head, o.hair, o.hairColor);
  if (SIMPLE) { U.browL.visible = false; U.browR.visible = false; }
  if (o.glasses) { // round glasses (removable group)
    const gm = std(0x3a2a1a, 0.4, 0.5), lm = new THREE.MeshStandardMaterial({ color: 0xdff2ff, roughness: 0.05, transparent: true, opacity: 0.35 });
    U.glasses = new THREE.Group(); head.add(U.glasses); U.glasses.position.set(0, 0.12, 0.69);
    for (const x of [-0.29, 0.29]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 20), gm); r.position.x = x; U.glasses.add(r); const l = new THREE.Mesh(new THREE.CircleGeometry(0.19, 20), lm); l.position.set(x, 0, -0.01); U.glasses.add(l); }
    box(0.16, 0.04, 0.04, gm, 0, 0.02, 0, U.glasses, false); for (const s of [-1, 1]) box(0.04, 0.04, 0.7, gm, s * 0.5, 0, -0.35, U.glasses, false);
  }
  if (o.shades) { // expensive sunglasses with gold rims
    const sm = std(0x0a0a10, 0.08, 0.6), gr = std(0xffc83a, 0.25, 1);
    U.shades = new THREE.Group(); head.add(U.shades); U.shades.position.set(0, 0.12, 0.69);
    for (const x of [-0.3, 0.3]) { box(0.5, 0.32, 0.05, sm, x, 0, 0.01, U.shades, false); box(0.54, 0.05, 0.06, gr, x, 0.17, 0.01, U.shades, false); }
    box(0.14, 0.05, 0.05, gr, 0, 0.12, 0.01, U.shades, false); for (const s of [-1, 1]) box(0.05, 0.05, 0.72, gr, s * 0.6, 0.12, -0.35, U.shades, false);
  }
  if (o.chain) { // gold chain with a $ pendant
    const gm = std(0xffcc33, 0.2, 1, { emissive: 0x3a2800 });
    for (let i = 0; i <= 10; i++) { const k = i / 10, x = (k - 0.5) * 1.3, y = 3.95 - Math.sin(k * PI) * 0.75; const l = box(0.13, 0.13, 0.08, gm, x, y, 0.53, g, false); l.rotation.z = i * 0.7; }
    const pt = canvasTex(64, 64, q => { q.fillStyle = '#ffcc33'; q.fillRect(0, 0, 64, 64); q.fillStyle = '#7a5200'; q.font = '900 52px MB'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('$', 32, 36); });
    box(0.42, 0.5, 0.08, [gm, gm, gm, gm, new THREE.MeshStandardMaterial({ map: pt, roughness: 0.25, metalness: 0.8 }), gm], 0, 3.0, 0.56, g, false);
  }
  if (o.button !== false) { // the glowing red button strapped to the left wrist
    const wb = new THREE.Group(); U.armL.add(wb); wb.position.set(0, -1.55, 0); U.btnGroup = wb;
    box(1.02, 0.3, 1.02, lam(0x1b1b20), 0, 0, 0, wb, false);
    U.btnMat = new THREE.MeshStandardMaterial({ color: 0xff2030, emissive: 0xff0018, emissiveIntensity: 1.4, roughness: 0.3 });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.16, 20), U.btnMat); b.rotation.x = PI / 2; b.position.set(0, 0, 0.56); wb.add(b); U.btn = b;
    box(0.72, 0.36, 0.1, lam(0x2a2a30), 0, 0, 0.5, wb, false);
    U.btnGlow = glow(redGlowT, 1.5, 0, 0, 0.75, wb, 0.85);
  }
  g.scale.setScalar(o.scale || 1); U.baseScale = o.scale || 1;
  if (o.hearts !== undefined) addHearts(g, o.hearts, o.counter);
  actors.push(g);
  return g;
}
function hair(head, style, col) {
  const hm = lam(col ?? 0x111111);
  const top = (h = 0.32) => box(1.42, h, 1.42, hm, 0, 0.66 + h / 2 - 0.05, 0, head);
  const back = (h = 0.9) => box(1.42, h, 0.22, hm, 0, 0.62 - h / 2 + 0.1, -0.66, head);
  const sides = (h = 0.5) => { box(0.16, h, 1.42, hm, -0.68, 0.62 - h / 2 + 0.1, 0, head); box(0.16, h, 1.42, hm, 0.68, 0.62 - h / 2 + 0.1, 0, head); };
  if (style === 'spiky') { // Alex: messy black spikes
    top(0.3); back(0.85); sides(0.42);
    const sp = [[-0.45, -0.35, 0.5, -0.5], [0, -0.4, 0.62, 0.1], [0.45, -0.35, 0.5, 0.5], [-0.42, 0.2, 0.45, -0.4], [0.05, 0.15, 0.55, 0.15], [0.45, 0.2, 0.42, 0.45], [-0.25, 0.55, 0.36, -0.7], [0.3, 0.58, 0.34, 0.7]];
    for (const [x, z, h, r] of sp) { const m = box(0.36, h, 0.36, hm, x, 0.92 + h / 2 - 0.1, z, head); m.rotation.z = r * 0.6; m.rotation.x = -z * 0.5; }
    const f = box(0.5, 0.26, 0.2, hm, -0.25, 0.5, 0.68, head); f.rotation.z = 0.35; const f2 = box(0.4, 0.22, 0.2, hm, 0.32, 0.52, 0.68, head); f2.rotation.z = -0.3;
  }
  if (style === 'messy') { // Jake: brown messy blocks
    top(0.38); back(0.8); sides(0.45);
    const bl = [[-0.4, 0.2, 0.5, 0.2], [0.1, 0.3, 0.6, -0.15], [0.48, 0.1, 0.45, 0.3], [-0.1, -0.3, 0.4, 0.4], [0.35, -0.35, 0.36, -0.2]];
    for (const [x, z, s, r] of bl) { const m = box(s, 0.32, s, hm, x, 0.98, z, head); m.rotation.y = r; m.rotation.z = r * 0.4; }
    const f = box(1.0, 0.3, 0.24, hm, 0.12, 0.5, 0.68, head); f.rotation.z = -0.18;
  }
  if (style === 'layered') { // Max: black layered hair with a sweeping fringe
    top(0.36); back(1.05); sides(0.7);
    box(1.48, 0.2, 1.48, hm, 0, 0.98, -0.05, head);
    const f1 = box(0.95, 0.42, 0.2, hm, -0.2, 0.38, 0.7, head); f1.rotation.z = 0.32;
    const f2 = box(0.6, 0.3, 0.2, hm, 0.38, 0.5, 0.7, head); f2.rotation.z = 0.2;
    const tip = box(0.3, 0.5, 0.22, hm, 0.55, 0.15, 0.7, head); tip.rotation.z = 0.15;
    box(1.2, 0.08, 0.05, lam(0x7a0d1a), 0, 0.94, 0.75, head); // dark red streak
  }
  if (style === 'grandpa') { // white hair: thin top, fluffy sides and back
    box(1.0, 0.12, 1.0, hm, 0, 0.68, -0.1, head); back(0.9); sides(0.65);
    for (const s of [-1, 1]) { const t = box(0.3, 0.42, 0.7, hm, s * 0.78, 0.25, -0.05, head); t.rotation.z = s * 0.25; }
  }
  if (style === 'short') { top(0.28); back(0.6); sides(0.35); }
  if (style === 'small') { top(0.34); back(0.7); sides(0.4); const f = box(0.9, 0.24, 0.2, hm, -0.15, 0.52, 0.68, head); f.rotation.z = 0.2; }
  if (style === 'beanie') { // knitted beanie with a folded band and a star badge
    const c = lam(col), band = lam(col); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.86, 28, 16, 0, PI * 2, 0, PI / 2), lam(col)); dome.scale.set(1.0, 0.95, 1.0); dome.position.y = 0.7; dome.castShadow = true; head.add(dome);
    box(1.58, 0.36, 1.58, band, 0, 0.6, 0, head);
    const st = canvasTex(128, 128, g => { g.fillStyle = '#ffd23a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 58, a = -PI / 2 + i * PI / 5; g.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); } g.closePath(); g.fill(); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: st, transparent: true })); m.position.set(0, 0.62, 0.8); head.add(m);
  }
  if (style === 'cap') { const c = lam(col); box(1.44, 0.4, 1.44, c, 0, 0.82, 0, head); box(1.2, 0.1, 0.7, c, 0, 0.64, 0.98, head); }
  if (style === 'long') { top(0.32); box(1.42, 1.9, 0.24, hm, 0, -0.2, -0.66, head); sides(1.5); }
  if (style === 'bun') { top(0.32); back(0.7); sides(0.4); box(0.6, 0.5, 0.6, hm, 0, 1.15, -0.3, head); }
  if (style === 'police') { // hat with visor + badge
    top(0.18); back(0.5); sides(0.3);
    const hc = lam(0x1a2a55); box(1.5, 0.5, 1.5, hc, 0, 0.92, 0, head); box(1.62, 0.18, 1.62, hc, 0, 1.22, 0, head);
    box(1.45, 0.12, 0.6, lam(0x0d0d0d), 0, 0.68, 0.95, head); box(1.52, 0.12, 1.52, lam(0x0d0d0d), 0, 0.72, 0, head);
    const b = box(0.36, 0.36, 0.06, std(0xffcc33, 0.3, 0.9), 0, 0.98, 0.77, head); b.rotation.z = PI / 4;
  }
}
export function setFace(a, eyes, mouth) { const U = a.userData; if (eyes) U.eyes = eyes; if (mouth) U.mouth = mouth; }
export function applyFace(a, t) {
  const U = a.userData; let eyes = U.eyes;
  // deterministic blink every ~3.4 s for eyes that are open
  if (['open', 'look', 'side', 'wide', 'smug', 'half', 'glow', 'dead', 'sad', 'sweet'].includes(eyes) && !U.noBlink) { const p = (t + U.ph) % 3.4; if (p < 0.11) eyes = 'closed'; }
  let mouth = U.mouth; if (U.talk && Math.sin(t * 22 + U.ph) > 0.1) mouth = 'talk';
  const tx = faceTex(eyes, mouth, U.skin, U.extra); if (U.fm.map !== tx) { U.fm.map = tx; U.fm.needsUpdate = true; }
  // eyebrows follow expression
  const brow = { void: [-0.04, 0.25], sweet: [0.06, -0.08], open: [0, 0], look: [0, 0.1], side: [0.02, 0.05], wide: [0.14, -0.12], huge: [0.22, -0.2], half: [-0.05, 0.12], smug: [-0.02, 0.2], closed: [0, 0], happy: [0.06, -0.1], scared: [0.1, -0.35], glow: [-0.06, 0.32], sad: [0.04, -0.38], dead: [-0.06, 0] }[U.eyes] || [0, 0];
  const lift = brow[0] + (U.browLift || 0), tilt = brow[1];
  U.browL.position.y = 0.29 + lift; U.browR.position.y = 0.29 + lift;
  U.browL.rotation.z = -tilt; U.browR.rotation.z = tilt;
  if (U.eyes === 'smug' || U.eyes === 'glow') { U.browR.position.y += 0.05; }
}
export function rest(a) {
  const U = a.userData; for (const k of ['legL', 'legR', 'armL', 'armR']) U[k].rotation.set(0, 0, 0);
  U.head.rotation.set(0, 0, 0); U.head.position.y = U.hy; U.torso.position.y = U.ty; U.torso.rotation.set(0, 0, 0); U.talk = false; U.browLift = 0;
}
export function idle(a, t) { // breathing + subtle sway
  const U = a.userData, b = Math.sin(t * 2.2 + U.ph);
  U.torso.position.y = U.ty + b * 0.025 * (1 + U.fat * 2); U.head.position.y = U.hy + b * 0.035; U.armL.rotation.z = -0.05 - b * 0.03; U.armR.rotation.z = 0.05 + b * 0.03;
  U.head.rotation.y += Math.sin(t * 0.7 + U.ph) * 0.08;
}
export function walk(a, ph, amp = 0.75) {
  const U = a.userData, s = Math.sin(ph);
  U.legL.rotation.x = s * amp; U.legR.rotation.x = -s * amp; U.armL.rotation.x = -s * amp * 0.9; U.armR.rotation.x = s * amp * 0.9;
  const bob = Math.abs(Math.cos(ph)) * 0.12; U.torso.position.y = U.ty + bob * (1 + U.fat); U.head.position.y = U.hy + bob; U.head.rotation.z = s * 0.04;
  return bob;
}
export function run(a, ph) { const U = a.userData; walk(a, ph, 1.15); U.armL.rotation.x -= 0.3; U.armR.rotation.x -= 0.3; }
export function sneakPose(a, ph) { const U = a.userData; walk(a, ph, 0.4); U.torso.rotation.x = 0.0; a.rotation.x = 0.16; U.armL.rotation.x = -1.1; U.armR.rotation.x = -1.1; U.legL.rotation.x -= 0.35; U.legR.rotation.x -= 0.35; }
export function crouch(a) { const U = a.userData; a.rotation.x = 0.0; U.legL.rotation.x = -1.2; U.legR.rotation.x = -1.2; U.armL.rotation.x = -1.3; U.armR.rotation.x = -1.3; }
export function point(a, arm = 'armR', up = 0.3) { const U = a.userData; U[arm].rotation.x = -PI / 2 - up; }
export function handOf(a, arm = 'armR') { a.updateMatrixWorld(true); return a.userData[arm].localToWorld(V(0, -2.1, 0)); }
export function headOf(a, up = 0) { a.updateMatrixWorld(true); return a.userData.head.localToWorld(V(0, up, 0)); }

// ---------------- pixel hearts ----------------
const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
function heartGeo(s) {
  const geos = [], hl = [];
  HEART.forEach((row, j) => [...row].forEach((c, i) => {
    if (c !== 'X') return; const gb = new THREE.BoxGeometry(s, s, s * 1.4); gb.translate((i - 3) * s, (2.5 - j) * s, 0);
    ((i === 1 && j === 1) || (i === 1 && j === 2) || (i === 2 && j === 1)) ? hl.push(gb) : geos.push(gb);
  }));
  const main = mergeGeometries(geos), shine = mergeGeometries(hl); return [main, shine];
}
export const heartMat = new THREE.MeshStandardMaterial({ color: 0xff2440, emissive: 0xc0001a, emissiveIntensity: 0.9, roughness: 0.35, metalness: 0.1 });
export const heartShineM = new THREE.MeshStandardMaterial({ color: 0xffd0d6, emissive: 0xff8090, emissiveIntensity: 0.8, roughness: 0.3 });
const [hG, hS] = heartGeo(0.12);
export function pixelHeart(scale = 1, glowSize = 1.6) {
  const g = new THREE.Group(); const m = new THREE.Mesh(hG, heartMat); m.castShadow = false; g.add(m); g.add(new THREE.Mesh(hS, heartShineM));
  const sp = glow(redGlowT, glowSize, 0, 0, -0.1, g, 0.8); g.userData.glow = sp; g.scale.setScalar(scale); return g;
}
function counterTex(txt) {
  return canvasTex(512, 256, g => {
    g.font = '900 170px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 30; g.strokeStyle = '#000'; g.strokeText(txt, 256, 136); g.fillStyle = '#fff'; g.fillText(txt, 256, 136);
  });
}
export function addHearts(a, n, counter) {
  const hg = new THREE.Group(); a.add(hg); hg.position.y = 6.7; const U = a.userData; U.hg = hg; U.hearts = []; U.nHearts = n; U.counter = counter;
  if (counter) {
    const h = pixelHeart(2.6, 1.7); hg.add(h); U.hearts.push(h);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: counterTex(counter), transparent: true, depthWrite: false, toneMapped: false }));
    label.position.set(0, 0.05, 0.45); label.renderOrder = 5; h.add(label); label.scale.setScalar(1 / 2.6 * (counter.length > 2 ? 0.78 : 1.0)); U.label = label;
    hg.position.y = 7.2;
  } else {
    for (let i = 0; i < 3; i++) { const h = pixelHeart(1, 1.5); h.position.x = (i - 1) * 1.05; hg.add(h); U.hearts.push(h); }
  }
}
// update heart billboard + bounce; call before render
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
export function updateHearts(t) {
  for (const a of actors) {
    const U = a.userData; if (!U.hg) continue; if (a.position.y < HIDE / 2) continue;
    a.updateMatrixWorld(true); a.getWorldQuaternion(_q); _q.invert(); U.hg.quaternion.copy(_q).multiply(camera.quaternion);
    U.hearts.forEach((h, i) => {
      const vis = U.counter ? true : i < U.nHearts; h.visible = vis && !U.heartsOff;
      const b = Math.sin(t * 3.2 + i * 0.9 + U.ph); h.position.y = b * 0.12; h.rotation.z = Math.sin(t * 2 + i) * 0.06;
      const pulse = 1 + 0.06 * Math.sin(t * 5 + i); h.userData.glow.material.opacity = 0.55 + 0.25 * Math.sin(t * 4 + i);
      h.scale.setScalar((U.counter ? 2.6 : 1) * pulse * (U.heartPop && U.heartPop[i] ? U.heartPop[i] : 1));
    });
  }
}

// ---------------- particle pool (pixel cubes) ----------------
const PN = 900;
const pGeo = roundedBox(1, 1, 1, 0.3, 2);
const pMat = new THREE.MeshBasicMaterial({ toneMapped: false });
export const parts = new THREE.InstancedMesh(pGeo, pMat, PN); parts.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
parts.frustumCulled = false; scene.add(parts); for (let i = 0; i < PN; i++) parts.setColorAt(i, new THREE.Color(1, 0, 0));
let pIdx = 0; const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _e = new THREE.Euler(), _qq = new THREE.Quaternion();
export function partsBegin() { pIdx = 0; }
export function partsEnd() { for (let i = pIdx; i < PN; i++) { _m.makeScale(0, 0, 0); _m.setPosition(0, HIDE, 0); parts.setMatrixAt(i, _m); } parts.instanceMatrix.needsUpdate = true; if (parts.instanceColor) parts.instanceColor.needsUpdate = true; }
export function particle(x, y, z, s, col, rot = 0) {
  if (pIdx >= PN) return; _e.set(rot, rot * 1.3, rot * 0.7); _qq.setFromEuler(_e); _m.compose(_p.set(x, y, z), _qq, _s.set(s, s, s));
  parts.setMatrixAt(pIdx, _m); parts.setColorAt(pIdx, _c.set(col)); pIdx++;
}
// burst of pixel cubes from a point; dt = time since burst
export function burst(pos, dt, n, seed, cols, o = {}) {
  if (dt < 0 || dt > (o.life || 1.2)) return; const r = mulberry32(seed); const life = o.life || 1.2, sp = o.speed || 6, gr = o.gravity ?? 9, sz = o.size || 0.22;
  for (let i = 0; i < n; i++) {
    const a = r() * PI * 2, e = (r() - 0.3) * PI * 0.9, v = sp * (0.4 + r() * 0.8);
    const vx = Math.cos(a) * Math.cos(e) * v, vy = Math.sin(e) * v + (o.up || 2), vz = Math.sin(a) * Math.cos(e) * v;
    const k = dt / life; const s = sz * (1 - k) * (0.6 + r() * 0.8);
    particle(pos.x + vx * dt, pos.y + vy * dt - 0.5 * gr * dt * dt, pos.z + vz * dt, s, cols[i % cols.length], dt * 6 + i);
  }
}
// sparkles rising around a point (ambient heart glitter / respawn)
export function sparkle(pos, t, n, seed, col, rad = 0.8, h = 2, sz = 0.08) {
  const r = mulberry32(seed);
  for (let i = 0; i < n; i++) { const ph = r(), sp = 0.4 + r() * 0.6; const k = (t * sp + ph) % 1; const a = r() * PI * 2; particle(pos.x + Math.cos(a) * rad * r(), pos.y + k * h, pos.z + Math.sin(a) * rad * r(), sz * (1 - k), col, t * 3 + i); }
}

export const camTarget = new THREE.Vector3();
export function cam(p, l, fov = 50) { camTarget.copy(l); camera.position.copy(p); camera.lookAt(l); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
export function proj(v) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z]; }

// ---- depth of field: soft background like a real lens; focus locks on the nearest thing near frame centre
const dofRT = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
dofRT.depthTexture = new THREE.DepthTexture(1, 1); dofRT.depthTexture.type = THREE.FloatType;
const dofMat = new THREE.ShaderMaterial({ uniforms: { tCol: { value: null }, tDep: { value: null }, near: { value: 0.1 }, far: { value: 1200 }, res: { value: new THREE.Vector2() }, amt: { value: 1 }, focusOverride: { value: -1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tCol, tDep; uniform float near, far, amt, focusOverride; uniform vec2 res; varying vec2 vUv;
    float lin(vec2 p){ float d = texture2D(tDep, p).x; return near * far / (far - d * (far - near)); }
    float coc(float z, float f){ return clamp(abs(z - f) / z * 2.2, 0.0, 1.0) * (z > f ? 1.0 : 0.55); }
    void main(){ float f = focusOverride;
      if (f < 0.0) { f = 1e5; for (int i = 0; i < 9; i++) { vec2 o = vec2(float(i % 3) - 1.0, float(i / 3) - 1.0) * vec2(0.16, 0.09); f = min(f, lin(vec2(0.5, 0.56) + o)); } }
      float z = lin(vUv); float c = coc(z, f) * amt; float R = c * res.y * 0.011;
      vec4 acc = vec4(texture2D(tCol, vUv).rgb, 1.0); 
      for (int i = 1; i < 32; i++) { float fi = float(i); float r = sqrt(fi / 32.0) * R; float a = fi * 2.39996; vec2 p = vUv + vec2(cos(a), sin(a)) * r / res;
        float zs = lin(p); float w = clamp(coc(zs, f) * amt * res.y * 0.011 / max(r, 0.001), 0.0, 1.0); if (zs > z) w = 1.0; acc += vec4(texture2D(tCol, p).rgb * w, w); }
      gl_FragColor = vec4(acc.rgb / acc.a, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
const dofQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), dofMat); dofQuad.frustumCulled = false; const dofScene = new THREE.Scene(); dofScene.add(dofQuad); const dofCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
export const DOF = { amt: 1, focus: -1 };
export function renderDOF() { const w = glc.width, h = glc.height;
  if (dofRT.width !== w || dofRT.height !== h) { dofRT.setSize(w, h); }
  renderer.setRenderTarget(dofRT); renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  dofMat.uniforms.tCol.value = dofRT.texture; dofMat.uniforms.tDep.value = dofRT.depthTexture; dofMat.uniforms.near.value = camera.near; dofMat.uniforms.far.value = camera.far;
  dofMat.uniforms.res.value.set(w, h); dofMat.uniforms.amt.value = DOF.amt; dofMat.uniforms.focusOverride.value = DOF.focus;
  renderer.render(dofScene, dofCam); }
