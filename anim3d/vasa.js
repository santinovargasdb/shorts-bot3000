// Episodio: el Vasa (Estocolmo, 10 de agosto de 1628). Decorados lado a lado en x:
//   PUERTO (0)  CUBIERTA (40)  ASTILLERO (80)  FONDO DEL MAR (120)  MUSEO (160)  DIAGRAMA (200)
// Los mismos personajes pasan de un decorado a otro (la multitud del puerto es la del museo al final: el loop).
// Tiempos de out/vasa/timing.json. Partículas con tamaños ABSOLUTOS (nada de setScalar sobre geometría de tamaño 1).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, hills } from '/lib/decor.js';

const k = await setup('vasa', { sky: [[0, '#5fb0ea'], [0.55, '#bfe6f7'], [1, '#fdf3d6']] });
const { scene, c, at, END, sfx, tag, BIG, glyph, glyphAt, sign, camera, poly, stroke, plane } = k;
const PX = 0, DX = 40, AX = 80, SX = 120, MX = 160, GX = 200;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const mat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, ...o });
const mixc = (a, b, u) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(u, 0, 1));
function rngf(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function lineP(parent, pts, w, color, z = 0.02) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(dx, dy) + w, w), mat(color)); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); m.rotation.z = Math.atan2(dy, dx); parent.add(m);
  }
}

// ---------- tiempos (palabras) ----------
const T = {
  zarpa: at('zarpa', 0), aplaude: at('aplaude', 0),
  hunde1: at('hunde', c[1]), adentro: at('adentro', c[1]),
  rey: at('rey', c[2]), pisos: at('pisos', c[2]),
  mil: at('mil', c[3]), muelle: at('muelle', c[3]), rafaga: at('ráfaga', c[3]), inclina: at('inclina', c[3]), agua: at('agua', c[3]), canon4: at('cañones', c[3] + 2),
  mueren: at('mueren', c[4]), treinta5: at('treinta', c[4]), atrap: at('atrapadas', c[4]),
  raro: at('raro', c[5]), tresc: at('trescientos', c[5]), sacan: at('sacan', c[5]), entero: at('entero', c[5]),
  fria: at('fría', c[6]), salada: at('salada', c[6]), gusano: at('gusano', c[6]), madera: at('madera', c[6]),
  como: at('cómo', c[7]), hundio: at('hundió', c[7]), antes: at('antes', c[7]), treinta8: at('treinta', c[7]), corr: at('corrieron', c[7]), prob: at('probarlo', c[7]),
  tercer: at('tercer', c[8]), almi: at('almirante', c[8]), freno: at('frenó', c[8]), temia: at('temía', c[8]), volc: at('volcara', c[8]),
  aun: at('aun', c[9]), dejaron: at('dejaron', c[9]), zarpar: at('zarpar', c[9]),
  prob10: at('problema', c[10]), alto: at('alto', c[10]), pesado: at('pesado', c[10]), poco: at('poco', c[10]), casco: at('casco', c[10]),
  museo: at('museo', c[11]), millones: at('millones', c[11]),
  otra: at('otra', c[12]), mira: at('mira', c[12]), vez: at('vez', c[12]), hunde13: at('hunde', c[12]),
};
const D1 = T.agua - 0.35;                       // corte a la cubierta: el agua entra por los cañones
const A2 = T.volc - 0.35;                       // corte al astillero: la maqueta se inclina
const IMPACT = c[10];                            // frase del impacto (el silencio va adentro)

// =====================================================================================
// EL BARCO (un solo modelo, de costado, proa a la derecha). Origen = línea de flotación en el centro.
// =====================================================================================
function makeVasa({ tint = 0, sails = true, mastH = 1 } = {}) {
  const g = new THREE.Group(), flags = [];
  const col = h => tint ? mixc(h, 0x2a6a8a, tint).getHex() : h;
  const HULL = col(0x8e3a2c), DARK = col(0x5a231c), GOLD = col(0xe3b23c), SAIL = col(0xefe4c8), WOOD = col(0x5a3a22), PORT = 0x1e1428;
  poly(g, [[-3.6, -1.0], [-3.7, 0.3], [-3.95, 1.9], [-3.75, 3.2], [-2.85, 3.2], [-2.85, 2.05], [0, 1.55], [2.6, 1.75], [3.7, 2.25], [4.5, 2.6], [3.95, 1.55], [3.2, 0.1], [1.8, -1.0]], HULL, 0.06);
  const dk = poly(g, [[-3.6, -1.0], [-3.7, 0.5], [3.35, 0.5], [3.2, 0.1], [1.8, -1.0]], DARK, 0.03); dk.position.z = 0.02;
  lineP(g, [[-2.85, 1.95], [0, 1.45], [2.6, 1.65], [3.75, 2.15]], 0.07, GOLD, 0.03);
  lineP(g, [[-3.82, 3.12], [-2.85, 3.12]], 0.06, GOLD, 0.03);
  for (const [x, y] of [[-3.5, 2.55], [-3.15, 2.55], [-3.5, 2.95], [-3.15, 2.95]]) { plane(g, GOLD, 0.27, 0.27, x, y, 0.03); plane(g, PORT, 0.17, 0.17, x, y, 0.035); }
  { const o = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), mat(GOLD)); o.position.set(-3.3, 1.55, 0.03); g.add(o); const o2 = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), mat(GOLD)); o2.position.set(4.12, 2.18, 0.03); g.add(o2); }
  for (let i = 0; i < 9; i++) for (const [y, x0] of [[0.72, -2.6], [1.27, -2.2]]) {
    const x = x0 + i * 0.62; plane(g, GOLD, 0.38, 0.38, x, y, 0.03); plane(g, PORT, 0.3, 0.3, x, y, 0.035);
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), mat(0x8a8f99)); m.position.set(x, y, 0.04); g.add(m);
  }
  const mastX = [[0.3, 1.6, 7.4], [2.7, 1.8, 6.3], [-2.4, 2.1, 5.6]];
  for (const [x, y0, y1] of mastX) { const h = y0 + (y1 - y0) * mastH; block(g, WOOD, x - 0.08, x + 0.08, y0, h, 0.1, -0.1, 0.02);
    if (mastH > 0.9) { const f = new THREE.Group(); f.position.set(x + 0.08, h - 0.15, 0.02); g.add(f); plane(f, 0x2a6fd0, 0.62, 0.2, 0.31, 0, 0); plane(f, 0xffd23a, 0.62, 0.07, 0.31, 0, 0.01); flags.push(f); } }
  lineP(g, [[3.8, 2.2], [5.4, 3.3]], 0.1, WOOD, 0.02);
  if (sails && mastH > 0.9) {
    const sp = (pts) => { const s = poly(g, pts, SAIL, 0.04); s.position.z = -0.12; };
    sp([[-1.3, 2.4], [0.3, 2.25], [1.9, 2.4], [1.75, 4.3], [-1.15, 4.3]]); sp([[-0.9, 4.5], [1.5, 4.5], [1.3, 6.2], [-0.7, 6.2]]);
    sp([[1.4, 2.5], [2.7, 2.35], [4.0, 2.5], [3.9, 4.2], [1.5, 4.2]]); sp([[1.8, 4.4], [3.6, 4.4], [3.4, 5.6], [2.0, 5.6]]);
    sp([[-2.4, 2.4], [-2.4, 5.2], [-3.9, 2.6]]);
    lineP(g, [[0.38, 7.3], [4.0, 2.5]], 0.025, 0x1e1428, 0.04); lineP(g, [[0.22, 7.3], [-3.5, 3.1]], 0.025, 0x1e1428, 0.04);
  }
  g.userData.flags = flags; return g;
}

// =====================================================================================
// PUERTO (x = 0): agua, muelle con gente, ciudad, banderines
// =====================================================================================
const wcv = document.createElement('canvas'); wcv.width = wcv.height = 256;
{ const g = wcv.getContext('2d'), r = rngf(17); g.fillStyle = '#2f86c9'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#7cc4f0'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 7, x + 28, y); g.stroke(); } }
const wt = new THREE.CanvasTexture(wcv); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(16, 10); wt.colorSpace = THREE.SRGBColorSpace;
surface(scene, wt, 70, 44, PX, -0.02, -22, true);
surface(scene, tex.cobble({ base: '#b3a995', line: '#8f8674' }, 15, 6), 44, 16, PX, 0, 6.5, true);
block(scene, 0x8a8f99, PX - 22, PX + 22, -1.5, 0, -1.3, -1.6, 0.02);
for (const x of [-3.2, 3.4]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.5, 12), flat(0x3a3f4d)), 0.02); b.position.set(PX + x, 0.25, -1.0); scene.add(b); }
for (const [x, z] of [[-4.2, 0.2], [4.3, 0.4]]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.8, 14), flat(0x9a6638)), 0.02); b.position.set(PX + x, 0.4, z); scene.add(b); const band = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.03, 6, 20), INK); band.rotation.x = PI / 2; band.position.set(PX + x, 0.55, z); scene.add(band); }
block(scene, 0xb98a50, PX + 3.1, PX + 3.9, 0, 0.6, -0.1, -0.8, 0.02); block(scene, 0xc9a06a, PX - 4.9, PX - 3.9, 0, 0.7, 1.4, 0.6, 0.02);
hills(scene, PX, -34, [[-14, 8, 0x9bc0a5], [-2, 9, 0x8fb7a0], [12, 8, 0x9bc0a5]]);
const fc = [[-13, -9, 4.4, '#e9c3a8', 1], [-9, -5.4, 5.6, '#f3e2bd', 2], [-5.4, -2.2, 6.6, '#e3cfe6', 3], [-2.2, 1.2, 5.2, '#f1dcb4', 4], [1.2, 4.8, 6.2, '#e9c3a8', 5], [4.8, 8.4, 5.0, '#f3e2bd', 6], [8.4, 13, 5.8, '#e3cfe6', 7]];
for (const [x0, x1, h, wall, seed] of fc) facade(scene, PX + x0, PX + x1, h, -24, { wall, seed, roof: '#7a4b3a' });
{ block(scene, 0xc9824a, PX - 2.0, PX - 1.0, 0, 9, -23.5, -24.5, 0.03); const sp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.2, 4), flat(0x3f8f6b)), 0.03); sp.position.set(PX - 1.5, 10.1, -24); sp.rotation.y = PI / 4; scene.add(sp); }
for (const [x, y, s] of [[-6, 9, 1.8], [4, 11, 1.5], [-1, 8.2, 1.3], [9, 8.8, 1.7], [-11, 7.8, 1.4]]) k.cloud(PX + x, y + 2, -30, s * 2.4);
k.birds([[PX, 8, 0], [PX, 6.5, 6], [PX, 9, 10]], -12);
{ const bun = new THREE.Group(); scene.add(bun); const cols = [0x2a6fd0, 0xffd23a]; let i = 0;
  for (let x = -8; x <= 8; x += 0.5) { const sag = 0.45 * (1 - ((x) / 8) ** 2); const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.12, 0), new THREE.Vector2(0.12, 0), new THREE.Vector2(0, -0.3)])), mat(cols[i++ % 2], { side: THREE.DoubleSide })); m.position.set(PX + x, 3.4 - sag, -1.1); bun.add(m); }
  lineP(bun, Array.from({ length: 17 }, (_, j) => { const x = -8 + j; return [PX + x, 3.4 - 0.45 * (1 - (x / 8) ** 2)]; }), 0.03, 0x1e1428, -1.12); }

const vp = makeVasa(); vp.scale.setScalar(0.5); scene.add(vp);
const gustP = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.03), mat(0xffffff, { transparent: true })); m.visible = false; scene.add(m); return m; });
const sprayP = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(0xeaf3fb, { transparent: true })); m.visible = false; scene.add(m); return m; });
const ringP = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), mat(0xffffff, { transparent: true, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.visible = false; scene.add(m); return m; });

function shipP(t) {
  let x = 0, y = 0, z = -3, rot = 0;
  if (t >= c[9] && t < c[10]) return { x: lerp(-1.0, 0.8, lin(t, c[9], c[10])), y: 0.03 * Math.sin(t * 2), z: -3.4, rot: -0.02 + 0.012 * Math.sin(t * 1.3) };
  if (t < c[2]) {
    rot = -(0.03 + 0.27 * prog(t, 0, 6.4) + 0.25 * prog(t, 6.4, 8.2)); y = -3.3 * prog(t, T.hunde1 - 0.1, c[2] - 0.05) ** 1.5;
  } else {
    z = lerp(-3, -6.2, sm(lin(t, c[3], T.muelle + 0.2))); x = lerp(-0.5, 0.3, lin(t, c[3], T.rafaga));
    z = lerp(z, -4.2, sm(lin(t, T.agua, c[4] + 1.9)));
    rot = -0.015 + 0.012 * Math.sin(t * 1.3) - 0.42 * sm(lin(t, T.rafaga, T.rafaga + 1.5)) + 0.34 * sm(lin(t, T.agua + 0.6, c[4] + 1.9));
    y = -2.7 * prog(t, T.agua, c[4] + 1.9) ** 1.2; x += 1.3 * sm(lin(t, T.agua, c[4] + 1.9));
  }
  return { x, y, z, rot };
}

// =====================================================================================
// CUBIERTA (x = 40): piso de tablas, borda con troneras y cañones, mástil. Todo en deckG (se inclina).
// =====================================================================================
const deckG = new THREE.Group(); deckG.position.set(DX, 0, 0); scene.add(deckG);
surface(deckG, tex.planks({ base: '#b08a58', line: '#6a4a2a', n: 9, seed: 4 }, 12, 4), 22, 10, 0, 0.001, 3.6, true);
surface(deckG, tex.planks({ base: '#8f5c33', line: '#5f3b1f', n: 8, seed: 7 }, 10, 1), 22, 3.2, 0, 1.6, -1.6);
plane(deckG, INK, 22, 0.1, 0, 3.22, -1.58); plane(deckG, INK, 22, 0.08, 0, 0.04, -1.58);
const PORTS_D = [-3.6, -1.2, 1.2, 3.6];
for (const x of PORTS_D) {
  plane(deckG, 0xe3b23c, 1.0, 1.0, x, 1.55, -1.56); plane(deckG, 0x1e1428, 0.82, 0.82, x, 1.55, -1.55);
  const cn = new THREE.Group(); cn.position.set(x, 0, -0.55); deckG.add(cn);
  block(cn, 0x6b4a2a, -0.42, 0.42, 0.0, 0.34, 0.3, -0.3, 0.02);
  const barrel = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 1.0, 14), flat(0x2f333c)), 0.02); barrel.rotation.x = PI / 2; barrel.position.set(0, 0.52, -0.2); cn.add(barrel);
  for (const wx of [-0.38, 0.38]) { const w = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 14), flat(0x4a3222)), 0.016); w.rotation.z = PI / 2; w.position.set(wx, 0.2, 0); cn.add(w); }
}
const mast = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 9, 14), flat(0x6b4a2a)), 0.03); mast.position.set(5.5, 4.5, -0.8); deckG.add(mast);
const mast2 = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 9, 14), flat(0x6b4a2a)), 0.03); mast2.position.set(-5.8, 4.5, -0.8); deckG.add(mast2);
for (const [x, y] of [[-2.4, 3.8], [0.4, 4.9], [2.6, 3.8]]) { const s = poly(deckG, [[x - 1.2, y - 1.0], [x + 1.2, y - 1.0], [x + 1.1, y + 1.0], [x - 1.1, y + 1.0]], 0xefe4c8, 0.04); s.position.z = -2.2; }
for (const x of [-2.2, 2.0]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.5, 12), flat(0x9a6638)), 0.02); b.position.set(x, 0.25, 0.1); deckG.add(b); }
block(deckG, 0xb98a50, 0.9, 1.7, 0, 0.55, -0.2, -0.9, 0.02);
const floodFloor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.6), mat(0x4aa0e0, { transparent: true, opacity: 0.6 })); floodFloor.rotation.x = -PI / 2; floodFloor.position.set(0, 0.02, -0.4); deckG.add(floodFloor);
const portWater = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), mat(0x4aa0e0, { transparent: true, opacity: 0.85 })); portWater.position.set(3.6, 1.55, -1.45); deckG.add(portWater);
const dropsD = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(0xdff3ff, { transparent: true })); m.visible = false; scene.add(m); return m; });
function deckTilt(t) {
  if (t >= D1 && t < c[4]) return -0.2 * sm(lin(t, D1, D1 + 0.5)) + 0.008 * Math.sin(t * 9);
  return 0.085 * Math.sin((t - c[7]) * 2.6) * win(t, c[7], T.freno, 0.4) + 0.012 * Math.sin(t * 1.7);
}

// =====================================================================================
// ASTILLERO (x = 80): tablas, andamios, mesa con la maqueta
// =====================================================================================
surface(scene, tex.planks({ base: '#c9a46c', line: '#8a6a3a', n: 8, seed: 9 }, 12, 5), 44, 16, AX, 0.001, 3.4, true);
surface(scene, tex.planks({ base: '#9a6a3c', line: '#5f3b1f', n: 7, seed: 3 }, 14, 2.4), 44, 12, AX, 6, -3.2);
picture(scene, 3.0, 2.2, AX - 1.2, 3.4, -3.15, (g, W, H) => { g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#2f86c9'; g.fillRect(0, H * 0.62, W, H * 0.38); g.fillStyle = '#efe4c8'; g.beginPath(); g.moveTo(W * 0.5, H * 0.25); g.lineTo(W * 0.5, H * 0.62); g.lineTo(W * 0.72, H * 0.58); g.closePath(); g.fill(); g.strokeStyle = '#3a2412'; g.lineWidth = 16; g.strokeRect(0, 0, W, H); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); }, 512);
for (const x of [-4.2, -2.6, 3.0, 4.6]) { block(scene, 0x7a4b2a, AX + x - 0.09, AX + x + 0.09, 0, 5.4, -2.6, -2.8, 0.02); }
for (const y of [1.6, 3.4, 5.2]) block(scene, 0x8f5c33, AX - 4.6, AX + 4.8, y, y + 0.14, -2.55, -2.85, 0.02);
for (const [x0, x1] of [[-4.2, -2.6], [3.0, 4.6]]) lineP(scene, [[AX + x0, 1.7], [AX + x1, 3.4]], 0.09, 0x7a4b2a, -2.5);
{ const ribs = new THREE.Group(); ribs.position.set(AX + 0.2, 0, -2.2); scene.add(ribs);
  for (let i = 0; i < 9; i++) { const x = -3.0 + i * 0.75; lineP(ribs, [[x, 0.1], [x - 0.05, 1.6], [x - 0.25 * (i % 2 ? 1 : 0.8), 3.2]], 0.13, 0xb98a50, 0); }
  lineP(ribs, [[-3.2, 0.1], [3.3, 0.1]], 0.16, 0x7a4b2a, 0.01); }
const AT = new THREE.Group(); scene.add(AT);
block(AT, 0x7a4b2a, AX + 0.2, AX + 2.7, 0, 0.8, 1.3, 0.5, 0.02); block(AT, 0x9a6638, AX + 0.12, AX + 2.78, 0.8, 0.88, 1.38, 0.42, 0.02);
for (const [x, z] of [[1.5, -0.2], [4.3, 0.9]]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.7, 12), flat(0x9a6638)), 0.02); b.position.set(AX + x - 3.6, 0.35, z); scene.add(b); }
const model = makeVasa({ sails: false }); model.scale.setScalar(0.17); model.position.set(AX + 0.95, 1.06, 0.9); scene.add(model);
const planS = sign('PLANO', 0.6, 0.4, { bg: '#bcd6f2' }); planS.position.set(AX + 0.62, 0.89, 0.95); planS.rotation.x = -PI / 2; planS.rotation.z = 0.25; scene.add(planS);

// =====================================================================================
// FONDO DEL MAR (x = 120)
// =====================================================================================
const SB = new THREE.Group(); scene.add(SB);
picture(SB, 60, 34, SX, 8, -16, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2f9bd0'); gr.addColorStop(0.55, '#1d6f9f'); gr.addColorStop(1, '#14507a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, 128);
{ const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'), r = rngf(5); g.fillStyle = '#6fa3ad'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) { g.fillStyle = r() < 0.5 ? '#8bbcc0' : '#5a8e9c'; g.beginPath(); g.arc(r() * 256, r() * 256, 3 + r() * 5, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 6); t.colorSpace = THREE.SRGBColorSpace; surface(SB, t, 60, 24, SX, 0, -3, true); }
const hazes = [-9, -5.5].map((z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), mat(0x2f9bd0, { transparent: true, opacity: 0.22 })); m.position.set(SX, 5, z); SB.add(m); return m; });
const rays = [-5, -2.5, 0, 2.6, 5.2].map((x, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1 + 0.3 * (i % 2), 16), mat(0xc9f1ff, { transparent: true, opacity: 0.12 })); m.position.set(SX + x, 6, -6); m.rotation.z = 0.22; SB.add(m); return m; });
{ const r = rngf(9); for (let i = 0; i < 9; i++) { const rk = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5 + r() * 0.5, 10, 8), flat(0x6a7f8f)), 0.03); rk.scale.y = 0.55; rk.position.set(SX - 7 + i * 1.8 + r(), 0.15, -5 + r() * 2); SB.add(rk); } }
const weeds = Array.from({ length: 16 }, (_, i) => { const r = rngf(30 + i); const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.1, 1.1 + r() * 0.9, 6), flat(i % 2 ? 0x3f9a5a : 0x5fb36a)), 0.016); m.geometry.translate(0, 0.6, 0); m.position.set(SX - 7 + i * 0.95 + r() * 0.6, 0, -2.2 - r() * 3); SB.add(m); return m; });
const vs = makeVasa({ tint: 0.3, sails: false, mastH: 0.55 }); vs.scale.setScalar(0.5); SB.add(vs);
const fish = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(); const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), flat(i % 2 ? 0xf2a03a : 0xd9e07a)), 0.014); b.scale.set(1.7, 0.95, 0.5); g.add(b);
  const tl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 3), flat(i % 2 ? 0xf2a03a : 0xd9e07a)), 0.01); tl.rotation.z = -PI / 2; tl.position.x = -0.32; g.add(tl);
  const e = new THREE.Mesh(new THREE.CircleGeometry(0.035, 8), INK); e.position.set(0.2, 0.04, 0.09); g.add(e); g.userData = { y: 1.2 + (i % 4) * 0.9, z: -1.2 - (i % 3) * 0.9, sp: 0.35 + 0.1 * (i % 3), off: i * 2.3, dir: i % 2 ? 1 : -1 }; SB.add(g); return g; });
const bubbles = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0xd6f4ff, { transparent: true, opacity: 0.8 })); SB.add(m); return m; });
const cables = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 1), INK); m.visible = false; SB.add(m); return m; });
// la tabla con agujeros y el gusano
const WB = SX - 2.4;
const plank = new THREE.Group(); plank.position.set(WB, 0, 0.1); SB.add(plank);
block(plank, 0x8a5a33, -0.9, 0.9, 0.35, 1.45, 0.0, -0.3, 0.025);
for (const [x, y] of [[-0.5, 1.2], [0.45, 1.25], [0.6, 0.6], [-0.45, 0.6]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14), INK); h.position.set(x, y, 0.005); plank.add(h); }
{ const hl = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), INK); hl.position.set(0, 0.9, 0.006); plank.add(hl); }
for (let i = 0; i < 4; i++) lineP(plank, [[-1.1, 0.5 + i * 0.25], [1.1, 0.5 + i * 0.25]], 0.02, 0x5f3b1f, 0.004);
const worm = new THREE.Group(); plank.add(worm);
const wormSeg = Array.from({ length: 6 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1 - i * 0.004, 12, 8), flat(i === 0 ? 0xc9b07a : 0xb59a6a)), 0.012); worm.add(m); return m; });
{ for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), mat(0xffffff)); w.position.set(sx * 0.045, 0.03, 0.105); wormSeg[0].add(w); const p = new THREE.Mesh(new THREE.CircleGeometry(0.016, 8), INK); p.position.set(sx * 0.045, 0.028, 0.108); wormSeg[0].add(p); }
  const mo = new THREE.Mesh(new THREE.CircleGeometry(0.02, 8), INK); mo.position.set(0, -0.04, 0.107); wormSeg[0].add(mo); }
const xMark = glyph('✗', '#ff4a4a', 0.6), sparksC = [0, 1, 2].map(() => glyph('✦', '#bfe9ff', 0.3));

// =====================================================================================
// MUSEO (x = 160)
// =====================================================================================
const MU = new THREE.Group(); scene.add(MU);
surface(MU, tex.tiles({ base: '#d8d2c4', line: '#a9a290', n: 5 }, 14, 6), 44, 16, MX, 0, 6.5, true);
picture(MU, 44, 16, MX, 7.5, -6.5, (g, W, H) => { g.fillStyle = '#6a4a38'; g.fillRect(0, 0, W, H); const r = rngf(3);
  for (let i = 0; i < 44; i++) { g.fillStyle = i % 2 ? '#7a5642' : '#5f402f'; g.fillRect(i * W / 44, 0, W / 44 - 3, H); }
  g.fillStyle = 'rgba(255,230,170,.16)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(W * (0.1 + 0.16 * i), 0); g.lineTo(W * (0.04 + 0.16 * i), H); g.lineTo(W * (0.18 + 0.16 * i), H); g.closePath(); g.fill(); } }, 1400);
const vm = makeVasa({ sails: false }); vm.scale.setScalar(0.5); vm.position.set(MX, 0.72, -3.4); MU.add(vm);
block(MU, 0x5a3a22, MX - 2.8, MX + 2.8, 0, 0.2, -2.6, -4.2, 0.02); for (const x of [-2.0, -0.7, 0.7, 2.0]) block(MU, 0x7a4b2a, MX + x - 0.15, MX + x + 0.15, 0.2, 0.55, -3.0, -3.8, 0.02);
for (let x = -5; x <= 5; x += 1) block(MU, 0x2b2f3a, MX + x - 0.04, MX + x + 0.04, 0, 0.8, -1.2, -1.28, 0.014);
lineP(MU, [[MX - 5, 0.78], [MX + 5, 0.78]], 0.06, 0xb83a3a, -1.22);
{ const sg = sign('MUSEO VASA', 3.0, 0.62, { bg: '#1e1428', fg: '#e3b23c' }); sg.position.set(MX, 9.6, -6.4); MU.add(sg); }
for (const x of [-4, 0, 4]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 9), mat(0xffe9a8, { transparent: true, opacity: 0.1 })); m.position.set(MX + x, 5, -5.6); m.rotation.z = x * 0.04; MU.add(m); }
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0x23262d, detail: ['collar'] }, cx: MX, z: -1.7, speed: 0.55, off: 2, dir: 1 });

// =====================================================================================
// DIAGRAMA (x = 200): el barco en el agua, alto y pesado arriba, poco casco abajo
// =====================================================================================
const DG = new THREE.Group(); scene.add(DG);
picture(DG, 44, 30, GX, 6, -6, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#dff0fb'); gr.addColorStop(1, '#a9d3ee'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(30,60,110,.16)'; g.lineWidth = 3;
  for (let i = 0; i <= 22; i++) { g.beginPath(); g.moveTo(i * W / 22, 0); g.lineTo(i * W / 22, H); g.stroke(); } for (let i = 0; i <= 15; i++) { g.beginPath(); g.moveTo(0, i * H / 15); g.lineTo(W, i * H / 15); g.stroke(); } }, 1100);
const vg = makeVasa(); vg.scale.setScalar(0.5); vg.position.set(GX, 0, -1); DG.add(vg);
const dWater = new THREE.Mesh(new THREE.PlaneGeometry(16, 5), mat(0x2f86c9, { transparent: true, opacity: 0.5 })); dWater.position.set(GX, -2.5, -0.2); DG.add(dWater);
plane(DG, 0x1e4f8a, 16, 0.07, GX, 0.0, -0.1);
const weights = [0, 1, 2].map(i => { const g = new THREE.Group(); block(g, 0x4a505c, -0.28, 0.28, 0, 0.3, 0.1, -0.1, 0.02); g.add(new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), INK)); g.visible = false; DG.add(g); return g; });
const arrUp = new THREE.Group(); DG.add(arrUp); { const sh = new THREE.Shape([new THREE.Vector2(-0.35, 0), new THREE.Vector2(-0.35, 1.6), new THREE.Vector2(-0.7, 1.6), new THREE.Vector2(0, 2.3), new THREE.Vector2(0.7, 1.6), new THREE.Vector2(0.35, 1.6), new THREE.Vector2(0.35, 0)]); arrUp.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), mat(0xd8352a))); arrUp.visible = false; arrUp.rotation.z = PI; arrUp.scale.setScalar(0.55); }
const bracketTop = new THREE.Group(); DG.add(bracketTop); lineP(bracketTop, [[0, 0], [0, 3.7]], 0.07, 0xd8352a, 0); lineP(bracketTop, [[-0.2, 0], [0.2, 0]], 0.07, 0xd8352a, 0); lineP(bracketTop, [[-0.2, 3.7], [0.2, 3.7]], 0.07, 0xd8352a, 0); bracketTop.position.set(GX + 2.55, 0, 0); bracketTop.visible = false;
const bracketLow = new THREE.Group(); DG.add(bracketLow); lineP(bracketLow, [[0, 0], [0, -0.5]], 0.07, 0x1e4f8a, 0); lineP(bracketLow, [[-0.2, 0], [0.2, 0]], 0.07, 0x1e4f8a, 0); lineP(bracketLow, [[-0.2, -0.5], [0.2, -0.5]], 0.07, 0x1e4f8a, 0); bracketLow.position.set(GX + 2.55, 0, 0); bracketLow.visible = false;

// =====================================================================================
// PERSONAJES
// =====================================================================================
const mk = o => { const t = makeToon(o); scene.add(t.root); return t; };
const cr = [
  mk({ shirt: 0xd9a441, hair: 0x6b4a2a, detail: ['buttons'] }),
  mk({ shirt: 0x3b82c4, hair: 0xc98a3a, detail: ['collar'] }),
  mk({ shirt: 0xb5404f, hair: 0x23262d, hat: { type: 'bowler', color: 0x3a2f2a, band: 0x15171c }, mustache: true, detail: ['buttons'] }),
  mk({ shirt: 0x4f9a5a, hair: 0x9a5a2a, detail: ['apron'], trim: 0xf4f1e8 }),
  mk({ shirt: 0x8a6bbf, hair: 0x2b2118, detail: ['collar', 'belt'] }),
];
const king = mk({ shirt: 0x2a5fb0, hair: 0xc98a3a, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xffd23a });
const builder = mk({ shirt: 0xa9714a, hair: 0x4a3222, detail: ['apron', 'belt'], trim: 0xd9c7a0 });
const admiral = mk({ shirt: 0x23366b, hair: 0xb8bcc4, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['buttons', 'badge', 'belt'] });
const runners = [
  mk({ shirt: 0xf1f2f4, hair: 0x3a2a1c, detail: ['stripes'] }), mk({ shirt: 0xe3dccb, hair: 0x15151a, detail: ['belt'] }), mk({ shirt: 0xd9a441, hair: 0x8a5a2c, detail: ['stripes'] }),
  mk({ shirt: 0x7fb2e0, hair: 0x23262d, mustache: true, detail: ['belt'] }), mk({ shirt: 0xc8553d, hair: 0xc98a3a, detail: ['stripes'] }), mk({ shirt: 0x9aa0a8, hair: 0x4a3222, detail: ['belt'] }),
];
runners.forEach(r => deckG.add(r.root));
const divers = [mk({ shirt: 0xd9a441, hair: 0x4a3222, detail: ['belt'] }), mk({ shirt: 0x6a7f8f, hair: 0x23262d, detail: ['belt', 'badge'] })];
const helmets = divers.map(() => { const g = new THREE.Group(); scene.add(g);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 14), mat(0xbfe8ff, { transparent: true, opacity: 0.24, depthWrite: false })); g.add(gl);
  const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 8, 24), flat(0xb98a50)), 0.014); ring.rotation.x = PI / 2; ring.position.y = -0.37; g.add(ring);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), INK); g.add(tube); g.userData.tube = tube; return g; });
const helmetOf = new Map(divers.map((d, i) => [d, helmets[i]]));
const crown = new THREE.Group(); scene.add(crown);
poly(crown, [[-0.2, 0], [0.2, 0], [0.24, 0.26], [0.1, 0.13], [0, 0.31], [-0.1, 0.13], [-0.24, 0.26]], 0xffd23a, 0.03);

const Hd = { admiral: V(0, 0, 0), king: V(0, 0, 0), c0: V(0, 0, 0), c1: V(0, 0, 0), worm: V(0, 0, 0), runner0: V(0, 0, 0), builder: V(0, 0, 0) };
const Pz = (toon, o, t, kk) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, 0.4 + kk * 0.7), ...o }, t, kk)); };
const hide = (...ts) => ts.forEach(a => (Array.isArray(a) ? a : [a]).forEach(x => { x.root.visible = false; }));

const CAM = V(0, 1.4, 9);
// multitud: puerto (0) → pie del barco; museo (160) → mismo gesto
function poseCrowd(t) {
  const museum = t >= c[11], P = t < c[5] || (t >= c[9] && t < c[10]);
  if (!P && !museum) { hide(cr); return; }
  const base = museum ? MX : PX, xs = museum ? [-0.95, -0.32, 0.32, 0.95, 0.0] : (t >= c[9] ? [-1.5, -0.8, 0.9, 1.6, 2.3] : [-0.95, -0.32, 0.32, 0.95, 0.0]);
  const zs = museum ? [1.0, 1.0, 1.0, 1.0, -0.1] : (t >= c[9] ? [0.3, 0.3, 0.3, 0.3, 0.3] : [1.0, 1.0, 1.0, 1.0, -0.1]);
  cr.forEach((a, i) => {
    const x = base + xs[i], z = zs[i], ph = t * 5 + i * 1.7;
    let p = { x, z, face: [0.25, 0.1, -0.1, -0.25, 0][i], look: V(x, 1.5, 7), squash: breathe(t, i) };
    const cheer = museum ? (t >= T.otra - 0.2 ? 1 : 0.45) : (t < c[1] || (t >= c[3] && t < T.rafaga) || t >= c[9] ? 1 : 0);
    const worry = museum ? 0 : (t >= c[1] && t < c[3]) || (t >= T.rafaga && t < c[4]) ? 1 : 0, mourn = !museum && t >= c[4] && t < c[5];
    if (cheer > 0 && !worry && !mourn) {
      p.handL = V(x - 0.34, 1.9 + 0.1 * Math.sin(ph), z + 0.2); p.handR = V(x + 0.34, 1.9 + 0.1 * Math.cos(ph), z + 0.2); p.wL = p.wR = 1;
      p.y = hop(t, (i * 0.37) % 1.1, 0.13, 0.35) + hop(t, 1.3 + (i * 0.37) % 1.1, 0.13, 0.35) + hop(t, 2.6 + (i * 0.37) % 1.1, 0.13, 0.35);
      if (museum) { p.y = (t >= T.otra - 0.2 ? p.y : 0); p.handL = t >= T.otra - 0.2 ? p.handL : V(x - 0.3, 1.0, z + 0.3); p.handR = t >= T.otra - 0.2 ? p.handR : V(x + 0.3, 1.0, z + 0.3); p.wL = p.wR = t >= T.otra - 0.2 ? 1 : 0.5; }
      Object.assign(p, { mood: 'happy' });
    } else if (worry) {
      const hands = prog(t, t < c[2] ? c[1] + 0.3 + 0.1 * i : T.rafaga + 0.2 + 0.1 * i, (t < c[2] ? c[1] + 0.3 + 0.1 * i : T.rafaga + 0.2 + 0.1 * i) + 0.35);
      p.handL = V(x - 0.19, lerp(1.1, 1.4, hands), z + 0.34); p.handR = V(x + 0.19, lerp(1.1, 1.4, hands), z + 0.34); p.wL = p.wR = hands; p.tilt = 0.1 * Math.sin(ph * 0.5);
      Object.assign(p, moodAt(t, [[0, 'happy'], [t < c[2] ? c[1] : T.rafaga, 'surprised'], [(t < c[2] ? c[1] : T.rafaga) + 0.9, 'worried']]));
    } else if (mourn) {
      p.handL = V(x - 0.17, 1.12, z + 0.35); p.handR = V(x + 0.17, 1.12, z + 0.35); p.wL = p.wR = 1; p.tilt = 0.08 * Math.sin(ph * 0.4); p.lean = 0.05; p.mood = 'worried'; p.look = V(x, 1.2, 6);
    } else p.mood = 'neutral';
    if (museum && i === 1) { p.handR = V(x + 0.3, 2.0 + 0.05 * Math.sin(t * 4), z + 0.2); p.wR = 1; }
    Pz(a, p, t, i);
    if (museum && i === 1) a.root.scale.multiplyScalar(0.75);
  });
  cr[0].head.getWorldPosition(Hd.c0); cr[1].head.getWorldPosition(Hd.c1);
}

function poseKing(t) {
  const on = t >= c[2] && t < c[3]; king.root.visible = crown.visible = on; if (!on) return;
  const x = AX - 0.6, pt = back(lin(t, T.pisos - 0.2, T.pisos + 0.3));
  Pz(king, { x, z: 0.2, face: 0.55, look: V(x + 1.2, 1.3, 3.0), squash: breathe(t) * settle(t, T.pisos), y: hop(t, T.pisos, 0.1),
    handR: V(AX + 0.6, 1.25, 0.9), wR: pt, handL: talk(t, x, 0.2, -1), wL: 0.85, ...moodAt(t, [[0, 'neutral'], [T.rey, 'happy']]) }, t, 20);
  king.headTop(tmp); crown.position.set(tmp.x, tmp.y - 0.12, tmp.z + 0.12); king.head.getWorldPosition(Hd.king);
}
function poseBuilder(t) {
  const on = (t >= c[2] && t < c[3]) || (t >= A2 && t < c[9]); builder.root.visible = on; if (!on) return;
  const x = AX + 2.3, nod = 0.1 * Math.sin(t * 5) * win(t, c[2] + 1.0, c[3], 0.3);
  const worried = t >= A2;
  Pz(builder, { x, z: 0.3, face: -0.55, look: V(x - 1.0, 1.3, 3.0), squash: breathe(t, 3), tilt: nod + (worried ? 0.12 * Math.sin(t * 6) : 0),
    handL: V(AX + 1.9, 1.15, 0.8), wL: worried ? 1 : win(t, T.pisos, c[3], 0.25), handR: talk(t, x, 0.3, 1, 2), wR: 0.8,
    ...(worried ? moodAt(t, [[0, 'neutral'], [A2 + 0.2, 'worried']]) : moodAt(t, [[0, 'neutral'], [T.pisos, 'surprised'], [T.pisos + 0.7, 'happy']])) }, t, 21);
  builder.head.getWorldPosition(Hd.builder);
}

// los marineros: cubierta (corriendo en la prueba, resbalando cuando entra el agua)
const RUNP = 2.2;
function poseRunners(t) {
  const crew = (t >= D1 && t < c[4]), test = t >= c[7] && t < A2;
  runners.forEach((r, i) => { r.root.visible = (crew || test) && (crew || i < 5); });
  if (!crew && !test) return;
  runners.forEach((r, i) => {
    if (!r.root.visible) return;
    let p;
    if (crew) {
      const fx = [1.4, 2.1, 2.8, 3.5, 1.75, 3.15][i], slide = sm(lin(t, D1, D1 + 0.7)), x = lerp(fx - 1.0, fx, slide) + 0.03 * Math.sin(t * 20 + i);
      p = { x, z: i > 3 ? 1.2 : 0.4, face: 0.25 * (i % 2 ? 1 : -1), lean: -0.2 * slide, look: V(DX + x, 1.5, 6), squash: breathe(t, i), y: 0.03 * Math.sin(t * 17 + i),
        handL: V(DX + x - 0.34, 1.95, 0.5), handR: V(DX + x + 0.34, 1.9 + 0.1 * Math.sin(t * 12 + i), 0.5), wL: 1, wR: 1, ...moodAt(t, [[0, 'neutral'], [D1, 'surprised'], [D1 + 0.8, 'worried']]) };
    } else {
      const stopT = T.freno + 0.05, tt = Math.min(t, stopT) + [0, 0.35, 0.8, 1.25, 1.7, 0.55][i], m = ((tt % RUNP) + RUNP) % RUNP, half = RUNP / 2, u = m < half ? m / half : 1 - (m - half) / half, dir = m < half ? 1 : -1, x = -1.5 + 3.0 * u;
      const run = 1 - prog(t, stopT, stopT + 0.25), still = t >= stopT;
      p = { x, z: [0.2, 1.0, 1.8, 0.6, 1.4, 2.2][i], face: still ? 0.2 : dir * PI / 2, walk: run, stride: 0.62, phase: (tt * 3.0 / half) / (2 * 0.62), lean: 0.3 * run, look: still ? V(DX + x, 1.3, 6) : V(DX + x + dir * 1.5, 1.25, 3.2),
        squash: still ? settle(t, stopT) : 1, handL: still ? V(DX + x - 0.22, 1.15, 0.4) : undefined, wL: still ? 1 : 0, handR: still ? V(DX + x + 0.22, 1.15, 0.4) : undefined, wR: still ? 1 : 0,
        mood: still ? 'worried' : 'effort' };
    }
    Pz(r, p, t, 30 + i); if (i === 0) r.head.getWorldPosition(Hd.runner0);
  });
}
function poseAdmiral(t) {
  const deck = t >= c[7] + 2.4 && t < A2, port = t >= c[9] && t < c[10];
  admiral.root.visible = deck || port; if (!deck && !port) return;
  let p;
  if (deck) {
    const x = DX + 1.9, raise = back(lin(t, T.freno - 0.15, T.freno + 0.2)), appear = prog(t, c[7] + 2.4, c[7] + 3.1);
    p = { x: lerp(x + 3.2, x, appear), z: 1.0, face: lerp(-PI / 2, -0.35, appear), walk: 1 - appear, stride: 0.46, phase: (1 - appear) * 3.2 / 0.92, look: V(x - 1.0, 1.35, 3.2), squash: breathe(t, 9),
      handR: V(x - 0.55, 1.75, 0.9), wR: raise, handL: V(x + 0.15, 1.1, 1.1), wL: t < T.freno ? 0.9 : 0,
      tilt: 0.08 * Math.sin(t * 3), ...moodAt(t, [[0, 'neutral'], [T.tercer, 'worried'], [T.freno, 'surprised'], [T.temia, 'worried']]) };
    p.y = (p.x - DX) * Math.sin(deckTilt(t));
  } else {
    p = { x: PX + 0.2, z: 2.0, face: 0.2, look: V(0.2, 1.4, 6), squash: breathe(t, 9), handL: V(0.1, 1.28, 2.35), wL: 1, handR: V(0.55, 1.0, 2.3), wR: 0.7, tilt: 0.1 * Math.sin(t * 2.4), ...moodAt(t, [[0, 'neutral'], [T.aun, 'worried']]) };
  }
  Pz(admiral, p, t, 11); admiral.head.getWorldPosition(Hd.admiral);
}
function poseDivers(t) {
  const on = t >= c[5] && t < c[7]; divers.forEach(d => { d.root.visible = on; }); helmets.forEach(h => { h.visible = on; });
  if (!on) return;
  divers.forEach((d, i) => {
    const arrive = sm(lin(t, c[5] + 0.7 + 0.3 * i, c[5] + 2.2 + 0.3 * i)), tx = [SX - 0.1, SX + 1.2][i], x = lerp(tx - 3.2 * (i ? -1 : 1), tx, arrive), swim = 1 - arrive;
    const attach = win(t, c[5] + 2.2, T.sacan + 0.6, 0.3), y = 0.1 + 0.35 * Math.sin(t * 1.6 + i) + 0.4 * swim;
    const p = { x, z: 0.9, y, face: i ? -0.35 : 0.35, walk: swim * 0.6, stride: 0.3, phase: x / 0.7, lean: 0.14, look: V(x, 1.4, 6), squash: breathe(t, i),
      handL: V(x - 0.4, 1.35 + 0.2 * Math.sin(t * 3 + i), 1.1), wL: 1, handR: V(x + 0.4, 1.0 + 0.4 * attach * Math.sin(t * 5), 1.1), wR: 1, mood: arrive < 1 ? 'neutral' : 'happy' };
    Pz(d, p, t, 40 + i);
    d.head.getWorldPosition(tmp); helmets[i].position.copy(tmp);
    const tb = helmets[i].userData.tube; tb.position.set(0.1, 0.6, -0.12); tb.scale.set(1, 1.2, 1);
  });
}

// ---------- gusano ----------
function poseWorm(t) {
  const on = t >= c[6] - 0.1 && t < c[7]; plank.visible = on || (t >= c[5] && t < c[7]); if (!plank.visible) return;
  const out = back(lin(t, c[6] + 0.1, c[6] + 0.7)) * (1 - prog(t, T.gusano + 0.55, T.gusano + 1.0));
  const sh = 0.02 * Math.sin(t * 38);
  wormSeg.forEach((m, i) => { m.position.set(sh + 0.045 * Math.sin(t * 5 - i * 1.1), 0.55 + i * 0.075 * out, 0.02 + i * 0.01); m.scale.setScalar(Math.max(out, 0.001)); m.visible = out > 0.02; });
  worm.position.set(0, 0, 0.12); worm.scale.setScalar(1.5);
  plank.getWorldPosition(tmp); Hd.worm.set(tmp.x, 0.95, 0.5);
  glyphAt(xMark, Hd.worm, 0.0, 0.55, popIn(t, T.gusano + 0.35, c[7] - 0.2), 0.1 * Math.sin(t * 6));
  sparksC.forEach((m, i) => glyphAt(m, Hd.worm, [-0.3, 0.32, 0.0][i], [0.25, 0.3, 0.45][i], popIn(t, c[6] + 0.3 + 0.1 * i, T.gusano + 0.4) * (0.6 + 0.4 * Math.sin(t * 8 + i * 2)), t * 2 + i));
}

// ---------- tomas ----------
const cam = k.shots([
  // PUERTO 0-8.24: cuadro 0 = la multitud festeja y el barco enorme empieza a inclinarse
  { t: 0, pos: [0.1, 1.5, 8.0], look: [0.1, 2.15, -1] },
  { t: 0.95, pos: [-0.5, 1.5, 3.9], look: [-0.5, 1.45, 0] },
  { t: 1.9, pos: [1.2, 0.55, 5.6], look: [1.2, 2.7, -3] },
  { t: 2.95, pos: [0.0, 1.9, 10.8], look: [0.0, 2.2, -2] },
  { t: c[1], pos: [0.45, 1.5, 4.0], look: [0.45, 1.45, 0] },
  { t: 5.2, pos: [0.0, 2.0, 10.8], look: [0.0, 1.8, -3] },
  { t: 6.45, pos: [0.0, 0.5, 6.0], look: [0.0, 2.8, -3] },
  { t: 7.2, pos: [-0.35, 1.5, 3.7], look: [-0.35, 1.45, 0] },
  // ASTILLERO 8.24-12.62
  { t: c[2], pos: [AX - 0.6, 1.45, 5.2], look: [AX - 0.6, 1.35, 0], cut: true },
  { t: T.pisos - 0.2, pos: [AX + 0.95, 1.45, 5.0], look: [AX + 0.95, 1.3, 0.9] },
  { t: 10.75, pos: [AX + 2.3, 1.5, 4.3], look: [AX + 2.3, 1.4, 0] },
  { t: 11.5, pos: [AX + 0.85, 1.5, 10.0], look: [AX + 0.85, 1.5, 0] },
  // PUERTO 12.62: el barco sale
  { t: c[3], pos: [0.0, 1.8, 11.0], look: [0.0, 2.2, -3], cut: true },
  { t: T.muelle - 0.15, pos: [0.4, 0.5, 6.8], look: [0.4, 2.8, -5] },
  { t: T.rafaga - 0.35, pos: [0.3, 1.5, 4.1], look: [0.3, 1.45, 0] },
  { t: T.rafaga + 0.15, pos: [0.5, 1.7, 8.6], look: [0.5, 2.0, -3] },
  // CUBIERTA: el agua entra
  { t: D1, pos: [DX + 2.4, 1.4, 7.6], look: [DX + 2.4, 1.4, -1], cut: true },
  { t: T.canon4 - 0.4, pos: [DX + 3.1, 1.4, 4.6], look: [DX + 3.1, 1.4, 0] },
  // PUERTO: murieron treinta
  { t: c[4], pos: [0.5, 1.7, 10.5], look: [0.5, 1.8, -3], cut: true },
  { t: c[4] + 1.0, pos: [-0.35, 1.45, 3.5], look: [-0.35, 1.3, 0] },
  { t: c[4] + 2.0, pos: [0.3, 0.9, 7.2], look: [0.3, 1.5, -5] },
  // FONDO DEL MAR 20.58-31.34
  { t: c[5], pos: [SX + 0.4, 2.4, 10.2], look: [SX + 0.4, 2.2, -1], cut: true },
  { t: c[5] + 1.3, pos: [SX + 0.6, 1.3, 5.6], look: [SX + 0.6, 1.4, -1] },
  { t: c[5] + 2.4, pos: [SX + 0.55, 1.4, 4.7], look: [SX + 0.55, 1.3, 0.9] },
  { t: T.sacan - 0.5, pos: [SX + 0.4, 3.4, 11.4], look: [SX + 0.4, 3.8, -1] },
  { t: c[6], pos: [WB, 1.0, 6.2], look: [WB, 0.95, 0] },
  { t: c[6] + 1.5, pos: [WB, 1.05, 4.9], look: [WB, 1.0, 0] },
  { t: T.gusano - 0.1, pos: [WB - 0.4, 1.3, 5.0], look: [WB - 0.1, 1.2, 0] },
  { t: T.madera + 0.05, pos: [SX + 0.4, 2.0, 10.5], look: [SX + 0.4, 2.4, -1] },
  // CUBIERTA: la prueba de estabilidad 31.34-
  { t: c[7], pos: [DX + 0.4, 1.6, 10.4], look: [DX + 0.4, 1.4, 0], cut: true },
  { t: T.antes - 0.1, pos: [DX, 1.5, 7.8], look: [DX, 1.3, 0] },
  { t: T.treinta8 - 0.1, pos: [DX, 0.4, 7.6], look: [DX, 1.5, 0] },
  { t: T.corr + 0.1, pos: [DX - 0.2, 2.4, 9.4], look: [DX, 1.2, 0] },
  { t: T.prob - 0.2, pos: [DX + 1.9, 1.45, 4.0], look: [DX + 1.9, 1.4, 0] },
  { t: c[8], pos: [DX + 0.5, 1.6, 10.0], look: [DX + 0.5, 1.4, 0] },
  { t: T.freno - 0.3, pos: [DX + 1.9, 1.5, 3.5], look: [DX + 1.9, 1.45, 0] },
  // ASTILLERO: la maqueta se inclina
  { t: A2, pos: [AX + 1.6, 1.4, 8.2], look: [AX + 1.6, 1.3, 0.5], cut: true },
  { t: T.volc + 0.45, pos: [AX + 2.3, 1.45, 3.6], look: [AX + 2.3, 1.35, 0.3] },
  // PUERTO: y aun así lo dejaron zarpar
  { t: c[9], pos: [0.0, 1.6, 6.8], look: [0.0, 1.9, -1.5], cut: true },
  { t: T.dejaron - 0.2, pos: [0.1, 1.5, 4.0], look: [0.1, 1.45, 1.2] },
  // DIAGRAMA 44.13-49.61
  { t: c[10], pos: [GX + 0.4, 1.8, 10.4], look: [GX + 0.4, 1.7, -1], cut: true },
  { t: T.pesado - 0.2, pos: [GX + 1.3, 2.8, 8.6], look: [GX + 1.3, 2.6, -1] },
  { t: T.poco - 0.3, pos: [GX + 1.3, -0.2, 8.6], look: [GX + 1.3, -0.2, -1] },
  { t: T.casco + 0.8, pos: [GX + 0.4, 1.6, 10.8], look: [GX + 0.4, 1.4, -1] },
  // MUSEO 49.61-
  { t: c[11], pos: [MX - 0.1, 1.9, 10.4], look: [MX - 0.1, 2.3, -2], cut: true },
  { t: T.millones - 0.1, pos: [MX - 0.32, 1.0, 4.6], look: [MX - 0.32, 1.0, 0] },
  { t: c[12], pos: [MX + 0.1, 1.55, 9.6], look: [MX + 0.1, 1.95, 0] },
  { t: T.mira + 0.2, pos: [MX + 0.1, 1.55, 3.8], look: [MX + 0.1, 1.3, 0] },
  { t: T.vez - 0.1, pos: [MX + 0.0, 2.0, 11.0], look: [MX + 0.0, 2.4, -2] },
]);

// ---------- carteles ----------
const bigStyle = (o, px, extra = {}) => { Object.assign(o.el.style, { fontSize: px + 'px', ...extra }); return o; };
bigStyle(tag({ text: 'Estocolmo · 1628', big: true, off: [540, 280], from: -0.6, to: T.hunde1 - 0.3 }), 78, { background: '#1e1428', padding: '8px 30px 10px', borderRadius: '16px' });
tag({ text: '¡Se hunde!', big: true, off: [540, 330], from: T.hunde1 - 0.25, to: c[2] });
bigStyle(tag({ text: 'Dos pisos de cañones', big: true, off: [540, 330], from: T.pisos - 0.2, to: c[3] }), 62);
tag({ text: 'A 1.300 metros', big: true, off: [540, 330], from: T.mil - 0.1, to: T.rafaga - 0.2 });
tag({ text: '¡Una ráfaga!', big: true, off: [540, 330], from: T.rafaga - 0.15, to: D1 });
tag({ text: '¡Entra agua!', big: true, off: [540, 330], from: D1 + 0.05, to: c[4] });
tag({ text: '30 muertos', big: true, off: [540, 330], from: T.treinta5 - 0.15, to: c[5] });
bigStyle(tag({ text: 'Más de 300 años después', big: true, off: [540, 330], from: c[5] + 0.1, to: T.sacan - 0.4 }), 62);
tag({ text: '1961', big: true, off: [540, 330], from: T.sacan - 0.35, to: c[6] });
bigStyle(tag({ text: 'Agua fría y poco salada', big: true, off: [540, 330], from: T.fria - 0.2, to: T.gusano - 0.1 }), 54);
tag({ text: 'Gusano', at: () => Hd.worm, off: [190, -170], from: T.gusano - 0.05, to: c[7] - 0.2 });
tag({ text: '30 hombres', big: true, off: [540, 330], from: T.treinta8 - 0.15, to: T.prob + 0.6 });
tag({ text: 'Tres viajes', big: true, off: [540, 330], from: T.tercer - 0.1, to: T.freno - 0.2 });
tag({ text: 'Almirante', at: () => Hd.admiral, off: [-190, -230], from: T.almi - 0.05, to: T.freno - 0.45 });
tag({ text: '¡Alto!', big: true, off: [540, 330], from: T.freno - 0.15, to: A2 - 0.05 });
tag({ text: '¡Lo dejaron zarpar!', big: true, off: [540, 330], from: c[9] + 0.05, to: c[10] });
tag({ text: 'Alto y pesado arriba', big: true, off: [540, 300], from: T.alto - 0.15, to: T.poco - 0.3 });
tag({ text: 'Poco casco abajo', big: true, off: [540, 300], from: T.poco - 0.2, to: c[11] });
tag({ text: 'Museo Vasa', big: true, off: [540, 330], from: T.museo - 0.1, to: c[12] });
tag({ text: '¡No se hunde!', big: true, off: [540, 330], from: T.hunde13 - 0.3, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(T.hunde1, 'splash', 0.8); sfx(T.rafaga, 'whoosh', 0.8); sfx(D1, 'splash', 0.8);
sfx(T.agua + 0.7, 'hiss', 0.6); sfx(c[4] + 0.3, 'thud', 0.6); sfx(c[5], 'hiss', 0.5); sfx(T.gusano + 0.35, 'pop', 0.6);
for (const x of [c[7] + 0.4, c[7] + 1.2, c[7] + 2.0]) sfx(x, 'thud', 0.4);
sfx(T.freno, 'clang', 0.7);
sfx(IMPACT + 0.45, 'boom', 0.55); sfx(IMPACT + 0.45, 'riser_to', 1); sfx(T.pesado, 'thud', 0.6);
sfx(T.otra, 'pop', 0.5);

// ---------- cuadro ----------
k.follow(t => t < c[2] ? tmp2.set(PX, 1.8, 0) : t < c[3] ? Hd.king : t < c[5] ? tmp2.set(PX, 1.8, 0) : t < c[7] ? tmp2.set(SX + 0.4, 1.5, 0) : t < c[9] ? tmp2.set(DX + 1, 1.4, 0) : t < c[10] ? tmp2.set(PX, 1.8, 0) : t < c[11] ? tmp2.set(GX, 1.8, 0) : tmp2.set(MX, 1.8, 0));
k.run(t => {
  // barco del puerto
  const s = shipP(t); vp.position.set(s.x, s.y, s.z); vp.rotation.z = s.rot;
  vp.userData.flags.forEach((f, i) => { f.rotation.z = 0.25 * Math.sin(t * 7 + i * 1.5); f.scale.x = 0.85 + 0.15 * Math.sin(t * 9 + i); });
  const sunk = t >= c[4] + 1.9 ? 1 : 0;
  // ráfaga: rayitas de viento
  const gu = win(t, T.rafaga - 0.4, T.rafaga + 1.4, 0.2);
  gustP.forEach((m, i) => { const u = ((t * 2.2 + i * 0.37) % 1); m.visible = gu > 0.01 && t >= c[3] && t < c[4]; m.position.set(PX - 4 + 8 * u, 2.2 + 0.45 * i, -1.5); m.material.opacity = 0.7 * gu; });
  // chapoteo + anillos cuando se va el barco
  [[T.hunde1 + 0.3, 0, -3], [T.agua + 1.3, 0.4, s.z]].forEach(([t0, dx, z], n) => sprayP.forEach((m, i) => { if (n === 1 && i < 8) { m.visible = false; return; } const u = (t - t0 - 0.03 * i) / 1.0; if (n === 0 && i >= 8) { m.visible = false; return; } m.visible = u > 0 && u < 1; if (!m.visible) return; const a = i * 2.4; m.position.set(PX + dx + 0.9 * Math.cos(a) * u * 1.3, 0.1 + 1.5 * u - 2.4 * u * u + 0.2, z + 0.1 * Math.sin(a)); m.material.opacity = 1 - prog(u, 0.6, 1); }));
  ringP.forEach((m, i) => { const t0 = T.agua + 1.3 + 0.3 * i, u = (t - t0) / 1.4; m.visible = u > 0 && u < 1 && t < c[5]; if (!m.visible) return; m.position.set(PX + 0.5, 0.01, s.z + 0.2); m.scale.set(0.5 + 2.4 * u, 0.5 + 2.4 * u, 1); m.material.opacity = 0.8 * (1 - u); });
  wt.offset.set(t * 0.03, t * 0.012);

  // cubierta: se inclina, entra agua por la tronera de abajo
  deckG.rotation.z = deckTilt(t); deckG.updateMatrixWorld(true);
  const flood = t >= D1 && t < c[4] ? sm(lin(t, D1 + 0.2, c[4])) : 0;
  portWater.visible = t >= D1 && t < c[4]; portWater.scale.set(1, 1, 1); portWater.position.y = 1.55 - 0.35 * (1 - sm(lin(t, D1, D1 + 0.3)));
  floodFloor.visible = flood > 0.01; floodFloor.scale.x = 0.1 + 5.5 * flood; floodFloor.position.x = 3.6 - 0.5 * floodFloor.scale.x;
  dropsD.forEach((m, i) => { const u = (t - D1 - 0.02 * i - ((t - D1) > 0.8 ? ((Math.floor((t - D1) / 0.8)) * 0.8) : 0)) / 0.8; m.visible = t >= D1 && t < c[4] && u > 0 && u < 1; if (!m.visible) return; const a = (i / 12) * 1.6 - 0.2; m.position.set(DX + 3.1 + 1.0 * Math.cos(a) * u * 0.8 - 0.6 * u, 1.3 + 0.9 * u - 1.6 * u * u + 0.1, -0.9 + 0.5 * Math.sin(i)); m.material.opacity = 1 - prog(u, 0.6, 1); });
  poseCrowd(t); poseRunners(t); poseAdmiral(t);

  // astillero
  AT.visible = true; poseKing(t); poseBuilder(t);
  model.rotation.z = -0.5 * sm(lin(t, T.volc - 0.1, T.volc + 0.5)) * (t >= A2 ? 1 : 0) + 0.02 * Math.sin(t * 2); model.position.y = 1.06 + 0.02 * Math.sin(t * 3);

  // fondo del mar
  const rise = sm(lin(t, T.sacan - 0.3, c[6] - 0.2));
  vs.position.set(SX + 0.4, 0.2 + 9.5 * rise, -1.6); vs.rotation.z = 0.02 * Math.sin(t * 1.3) + 0.05 * rise;
  cables.forEach((m, i) => { m.visible = rise > 0.01 && t < c[6]; const top = 15, ax = SX + 0.4 + (i ? 1.6 : -1.6), y0 = vs.position.y + 2.2; m.position.set(ax, (y0 + top) / 2, -1.55); m.scale.set(1, top - y0, 1); });
  fish.forEach(g => { const d = g.userData, u = ((t * d.sp + d.off) % 16 + 16) % 16; g.position.set(SX + d.dir * (-8 + u), d.y + 0.15 * Math.sin(t * 2 + d.off), d.z); g.rotation.y = d.dir > 0 ? 0 : PI; g.children[1].rotation.z = -PI / 2 + 0.3 * Math.sin(t * 9); });
  bubbles.forEach((m, i) => { const u = ((t * 0.35 + i * 0.137) % 1), bx = i % 3 === 0 ? vs.position.x + 0.2 * (i % 5) - 0.4 : SX - 3.2 + (i * 0.9) % 6.5; m.visible = t >= c[5] - 0.2 && t < c[7]; m.position.set(bx + 0.1 * Math.sin(t * 3 + i), (i % 3 === 0 ? vs.position.y + 0.5 : 0.3) + u * 4.0, -1.0 + 0.2 * (i % 4)); });
  rays.forEach((m, i) => { m.material.opacity = 0.09 + 0.05 * Math.sin(t * 0.8 + i * 1.3); });
  weeds.forEach((m, i) => { m.rotation.z = 0.12 * Math.sin(t * 1.4 + i * 0.9); });
  poseDivers(t); poseWorm(t);
  cam(t); { const cull = toon => { if (!toon.root.visible) return; toon.root.getWorldPosition(tmp2); const hw = 0.4 * toon.root.scale.y; for (const sd of [-1, 1]) { tmp.set(tmp2.x + sd * hw, 1.3 * toon.root.scale.y, tmp2.z).project(camera); if (Math.abs(tmp.x) > 0.985) { toon.root.visible = false; if (helmetOf.has(toon)) helmetOf.get(toon).visible = false; return; } } };
    cr.forEach(cull); runners.forEach(cull); divers.forEach(cull); cull(admiral); cull(king); cull(builder); }

  // diagrama
  const rock = 0.04 + 0.3 * sm(lin(t, c[10] + 0.4, T.poco)) ; vg.rotation.z = -rock * Math.sin(t * 2.2 + 0.5) * 1.0 - 0.02;
  vg.position.y = 0.04 * Math.sin(t * 1.6) - 0.1; vg.userData.flags.forEach((f, i) => { f.rotation.z = 0.25 * Math.sin(t * 7 + i); });
  weights.forEach((w, i) => { const t0 = T.pesado - 0.1 + 0.14 * i, u = lin(t, t0, t0 + 0.4); w.visible = t >= t0 && t < c[11]; const dropY = 5.2 - 4.0 * u * u; w.position.set(GX - 0.2 + 0.72 * i - 0.4, (u < 1 ? dropY : 0.8 + 0.28 * Math.max(0, Math.exp(-6 * (t - t0 - 0.4)) * Math.abs(Math.cos(14 * (t - t0 - 0.4))))) + (i === 1 ? 0.12 : 0) + (u < 1 ? 0 : 0.0), 0.0); w.position.y = u < 1 ? dropY : 0.85 + 0.35 * i * 0 + 0.18 * Math.exp(-6 * (t - t0 - 0.4)) * Math.abs(Math.cos(14 * (t - t0 - 0.4))); });
  bracketTop.visible = t >= T.alto - 0.1 && t < c[11]; bracketTop.scale.y = back(lin(t, T.alto - 0.1, T.alto + 0.4)); bracketTop.position.y = 0;
  bracketLow.visible = t >= T.poco - 0.15 && t < c[11]; bracketLow.scale.y = Math.max(back(lin(t, T.poco - 0.15, T.poco + 0.35)), 0.001);
  void arrUp;

  // museo
  vm.userData.flags.forEach(() => {}); vm.rotation.z = 0;
});
