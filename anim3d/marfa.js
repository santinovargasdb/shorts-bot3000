// Episodio (misterios): las luces de Marfa (desierto de Texas).
// Lista de tomas (una cada 1,5-2 s; cut solo al cambiar de decorado). Todo al atardecer (cielo violeta/naranja).
//  MIRADOR  0.0 dos turistas grandes senalando las bolas de luz | 1.35 zoom a las caras | 2.5 contrapicado
//           3.46 una bola se divide en dos | 4.35 desaparecen, caras de asombro
//  VAQUERO  5.3 cowboy junto a la fogata | 6.7 cara | 7.9 contrapicado senalando | 9.2 se tapa el sol con la mano
//           10.4 cara entrecerrada | 11.24 viaje a los pobladores | 11.9 bajo: tierra sin cenizas | 12.55 se encogen de hombros
//           13.86 viaje de vuelta | 14.9 el vaquero duda
//  MIRADOR  15.95 general con el cartel | 16.9 detalle del cartel | 18.2 llegan mas turistas | 19.2 miran arriba
//  ESTUD.   20.13 dos estudiantes | 21.26 cara | 22.06 contrapicado | 23.0 camara en tripode | 23.8 contador | 24.8 llega el auto
//  RUTA     25.93 estudiantes y ruta | 26.9 cara asombrada | 27.95 pasan autos | 29.0 contador | 29.74 plano abierto
//           30.43 contrapicado: luces nuevas | 31.2 senalando | 31.94 cara | 32.43 las luces bajan a los faros | 33.2 auto cerca
//  ESQUEMA  34.0 pizarra: luz que se dobla | 35.05 el punto viaja | 35.9 la luz aparente | 36.6 estudiante explica
//  MIRADOR  37.2 turista de brazos cruzados + fisico | 38.2 cara | 39.2 luces | 40.3 una vuelve hacia atras | 41.1 se apaga | 41.6 caras
//  ESTUD.   42.3 fisico y estudiante | 43.4 cara | 44.1 manos arriba
//  MIRADOR  45.16 (= cuadro 0) | 46.3 | 47.1 | 47.9 | 48.6 | 49.5 | 50.5
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture } from '/lib/decor.js';

const k = await setup('marfa', { sky: [[0, '#5d3fa0'], [0.45, '#b266b0'], [1, '#ffb677']], light: { ambient: 1.55, sun: 1.2 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const MX = 0, CV = 40, CE = 80, CR = 120, BX = 160;       // centros de los decorados

// ---------------- tiempos ----------------
const T = {
  flotan: at('flotan', 0), dividen: at('dividen', 0), desap: at('desaparecen', 0),
  vaquero: at('vaquero', c[1]), cien: at('cien', c[1]),
  fogata: at('fogata', c[2]), apache: at('apache', c[2]), fueron: at('fueron', c[2]), cenizas: at('cenizas', c[2]), relato: at('relato', c[2]),
  mirador: at('mirador', c[3]), gente: at('gente', c[3]), junta: at('junta', c[3]),
  deciden: at('deciden', c[4]), estud: at('estudiantes', c[4]), fisica: at('fisica', c[4]), camaras: at('camaras', c[4]), contador: at('contador', c[4]), auto: at('auto', c[4] + 0.6),
  raro: at('raro', c[5]), pasaban: at('pasaban', c[5]), autos5: at('autos', c[5]), lejana: at('lejana', c[5]), aparecian: at('aparecian', c[5]), luces5: at('luces', c[5] + 3),
  eran: at('eran', c[6]), faros: at('faros', c[6]), aire: at('aire', c[6]), deforma: at('deforma', c[6]), espejismo: at('espejismo', c[6]),
  conformes: at('conformes', c[7]), reportes: at('reportes', c[7]), atras: at('atras', c[7]), apagan: at('apagan', c[7]), golpe: at('golpe', c[7]),
  cientificos: at('cientificos', c[8]), admiten: at('admiten', c[8]), explica: at('explica', c[8]),
  noche: at('noche', c[9]), luces9: at('luces', c[9]), flotar: at('flotar', c[9]), faros9: at('faros', c[9]), algo: at('algo', c[9]),
};
const RCUT = T.aire - 0.25;                                        // acá termina la ruta y empieza el esquema
const inR = (t, a, b) => t >= a && t < b;

// ---------------- piezas comunes ----------------
const G = k.glyphAt;
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
const tmp = V(0, 0, 0);
const qM = Array.from({ length: 4 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 3 }, () => k.glyph('!', '#ffd23a', 0.5));
const lk = (o) => V(o.x, o.y, 2.2);
const up = (x, side = 1, y = 1.95) => V(x + 0.36 * side, y + 0.05 * Math.sin(frameT * 5 + side), 0.45);
let frameT = 0;
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);

// ---------------- decorado de desierto ----------------
const SAND = { base: '#dcb078', blade: '#c99a5e', light: '#ebcb92' };
function desert(cx, { cactus = [], mesas = true } = {}) {
  surface(scene, tex.grass(SAND, 14, 10), 44, 30, cx, 0.001, 0, true);
  if (mesas) {
    const M = [[-16, 7, 3.4, 0xb8643e], [-7, 5, 2.4, 0xa85a44], [3, 9, 3.0, 0xb8643e], [13, 6, 2.2, 0xa85a44], [20, 5, 2.8, 0xb8643e]];
    for (const [dx, w, h, col] of M) {
      const m = k.poly(scene, [[-w / 2, 0], [-w / 2 + 0.7, h], [w / 2 - 0.9, h], [w / 2, 0]], col, 0.06); m.position.set(cx + dx, 0, -12);
      k.poly(scene, [[-w / 2 + 0.2, 0.2], [-w / 2 + 0.8, h * 0.35], [-w / 2 + 2.4, h * 0.35], [-w / 2 + 3.0, 0.2]], 0x8f4a38, 0.03).position.set(cx + dx, 0, -11.97);
    }
  }
  for (const [dx, z, h] of cactus) cactusAt(cx + dx, z, h);
  for (let i = 0; i < 9; i++) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8), flat(i % 2 ? 0x8d9a4e : 0x7a8a46)), 0.02); b.scale.set(1.3, 0.7, 1); b.position.set(cx - 7 + i * 1.7 + rnd(), 0.12, -3.2 - rnd() * 4); scene.add(b); }
}
function cactusAt(x, z, h = 1.3) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const col = 0x4f9a5a, part = (r, hh, px, py) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r, hh, 12), flat(col)), 0.02); m.position.set(px, py, 0); g.add(m); return m; };
  part(0.14, h, 0, h / 2);
  part(0.09, 0.5, -0.28, h * 0.55 + 0.1); part(0.09, 0.35, 0.28, h * 0.45 + 0.1);
  block(g, col, -0.28, -0.12, h * 0.4, h * 0.52, 0.06, -0.06, 0.015); block(g, col, 0.12, 0.28, h * 0.32, h * 0.44, 0.06, -0.06, 0.015);
  return g;
}
// luces: chicas, nítidas, con contorno para que se lean contra el cielo claro
const orbMesh = (r = 0.07) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r * 0.8, 18, 12), basic(0xfff0a0)), 0.012); m.visible = false; scene.add(m); return m; };
const ORB = Array.from({ length: 5 }, () => orbMesh());
const setOrb = (m, x, y, z, kk) => { m.visible = kk > 0.02; if (!m.visible) return; m.position.set(x, y, z); m.scale.setScalar(Math.max(kk, 0.001)); };

// ---------- MIRADOR (x = 0) ----------
desert(MX, { cactus: [[-3.6, -2.2, 1.5], [3.8, -2.6, 1.2], [-6, -4, 1.1], [6.4, -3.8, 1.6]] });
surface(scene, tex.planks({ base: '#a8703c', line: '#6f4423' }, 4, 2), 6.6, 2.6, MX, 0.018, 0.25, true);
for (let i = 0; i < 9; i++) block(scene, 0x7a4b2a, MX - 3.2 + i * 0.8 - 0.05, MX - 3.2 + i * 0.8 + 0.05, 0, 1.0, -0.9, -1.0, 0.014);
for (const y of [0.62, 0.92]) block(scene, 0x8f5c33, MX - 3.3, MX + 3.3, y, y + 0.07, -0.92, -0.98, 0.012);
const signG = new THREE.Group(); scene.add(signG);
{ block(signG, 0x5a3a22, MX + 0.56, MX + 0.64, 0, 1.45, -0.5, -0.58, 0.012); block(signG, 0x5a3a22, MX + 1.56, MX + 1.64, 0, 1.45, -0.5, -0.58, 0.012);
  const s = k.sign('MIRADOR', 1.2, 0.36, { bg: '#7a4b2a', fg: '#ffe9a8' }); s.position.set(MX + 1.1, 1.55, -0.5); signG.add(s); }

// ---------- VAQUERO (x = 40) ----------
desert(CV, { cactus: [[-3.2, -2.4, 1.4], [5.9, -2.8, 1.1], [-6.5, -4, 1.0], [8.8, -2.6, 1.5], [10.5, -3.6, 1.2]] });
const fire = new THREE.Group(); fire.position.set(CV + 0.75, 0, 0.55); scene.add(fire);
{ block(fire, 0x5a3410, -0.32, 0.32, 0, 0.1, 0.1, -0.1, 0.012); block(fire, 0x4a2a0c, -0.12, 0.12, 0, 0.1, 0.32, -0.32, 0.012);
  fire.userData.fl = [[0, 0.3, 0xe8502a], [-0.12, 0.22, 0xf08a2a], [0.12, 0.22, 0xffd23a]].map(([dx, h, col]) => { const f = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.11, h * 1.4, 8), flat(col)), 0.01); f.position.set(dx, 0.1 + h * 0.7, 0); fire.add(f); return f; }); }
// zona del campo sin cenizas: anillo de piedras con el centro vacío
const PX = CV + 3.0;
for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, s = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), flat(0x8c8f99)), 0.012); s.scale.set(1.2, 0.7, 1); s.position.set(PX + Math.cos(a) * 0.45, 0.06, 0.15 + Math.sin(a) * 0.22); scene.add(s); }

// ---------- ESTUDIANTES (x = 80) ----------
desert(CE, { cactus: [[-4.2, -2.6, 1.3], [4.6, -2.4, 1.1], [-7.5, -4, 1.0], [7.8, -3.8, 1.5]] });
function tripod(x, z, scale = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); scene.add(g);
  for (const [dx, dz] of [[-0.35, 0.2], [0.35, 0.2], [0, -0.35]]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.25, 8), flat(0x2b2f3a)), 0.008); l.position.set(dx * 0.5, 0.62, dz * 0.5); l.rotation.set(dz * 0.45, 0, -dx * 0.45); g.add(l); }
  const cam = new THREE.Group(); cam.position.y = 1.28; cam.rotation.x = -0.15; g.add(cam);
  block(cam, 0x23262d, -0.16, 0.16, -0.11, 0.11, 0.2, -0.2, 0.012);
  const lens = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.24, 12), flat(0x15171c)), 0.01); lens.rotation.x = PI / 2; lens.position.z = 0.3; cam.add(lens);
  const rec = new THREE.Mesh(new THREE.CircleGeometry(0.025, 10), basic(0xff3a3a)); rec.position.set(0.1, 0.07, 0.205); cam.add(rec); g.userData.rec = rec;
  return g;
}
const TRIP = [tripod(CE + 1.95, 0.3), tripod(CR - 4.6, -0.4, 0.9)];
function makeCar(color) {
  const car = new THREE.Group(); scene.add(car);
  block(car, color, -0.95, 0.95, 0.25, 0.68, 0.3, -0.3); block(car, color, -0.5, 0.5, 0.68, 1.02, 0.28, -0.28);
  k.plane(car, 0xcfeaf7, 0.34, 0.26, -0.25, 0.85, 0.285); k.plane(car, 0xcfeaf7, 0.34, 0.26, 0.2, 0.85, 0.285);
  k.wheel(car, -0.55, 0.25, 0.31, 0.22); k.wheel(car, 0.55, 0.25, 0.31, 0.22);
  const hl = new THREE.Mesh(new THREE.CircleGeometry(0.09, 14), basic(0xfff2a8)); hl.position.set(0.94, 0.5, 0.31); car.add(hl);
  const tl = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), basic(0xff3a3a)); tl.position.set(-0.94, 0.5, 0.31); car.add(tl);
  const beam = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0.95, 0.5), new THREE.Vector2(2.3, 0.8), new THREE.Vector2(2.3, 0.2)])), new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.32, depthWrite: false }));
  beam.position.z = 0.3; car.add(beam);
  return car;
}
const testCar = makeCar(0x3b82c4);
// contador de autos (caja con pantalla que cambia)
const CNT = { cv: document.createElement('canvas'), n: -1 };
CNT.cv.width = 128; CNT.cv.height = 64; CNT.tex = new THREE.CanvasTexture(CNT.cv); CNT.tex.colorSpace = THREE.SRGBColorSpace;
function setCount(n) { if (n === CNT.n) return; CNT.n = n; const g = CNT.cv.getContext('2d'); g.fillStyle = '#0c2a1c'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#4af0a0'; g.font = '800 44px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n).padStart(2, '0'), 64, 34); CNT.tex.needsUpdate = true; }
function counterAt(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  block(g, 0x8a5a30, -0.45, 0.45, 0.62, 0.7, 0.3, -0.3, 0.012); for (const dx of [-0.38, 0.38]) block(g, 0x5a3a22, dx - 0.04, dx + 0.04, 0, 0.62, 0.22, -0.22, 0.01);
  block(g, 0x23262d, -0.25, 0.25, 0.7, 1.0, 0.18, -0.18, 0.014);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ map: CNT.tex })); sc.position.set(0, 0.86, 0.185); g.add(sc);
  const btn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), flat(0xd63c3c)), 0.01); btn.rotation.x = PI / 2; btn.position.set(0, 0.74, 0.2); g.add(btn);
  return g;
}
const CNT_E = counterAt(CE - 2.1, 0.6), CNT_R = counterAt(CR - 2.0, 0.7);
setCount(0);

// ---------- RUTA (x = 120) ----------
desert(CR, { cactus: [[-5.2, -2.0, 1.3], [5.0, -2.2, 1.1], [-9, -4, 1.0], [8.6, -2.0, 1.5]] });
k.plane(scene, 0x3a3d48, 44, 1.9, CR, 0.006, -4.2, true);
for (let x = -21; x < 22; x += 1.6) k.plane(scene, 0xf2d86a, 0.7, 0.07, CR + x, 0.012, -4.2, true);
for (const x of [-6.5, 6.0, 11.5]) { block(scene, 0x5a3a22, CR + x - 0.05, CR + x + 0.05, 0, 2.6, -5.6, -5.7, 0.012); block(scene, 0x5a3a22, CR + x - 0.4, CR + x + 0.4, 2.3, 2.37, -5.55, -5.75, 0.01); }
const NCAR = 12;
const CAR_T = [26.2, 27.5, 28.2, 28.8, 29.3, 29.75, 30.15, 30.55, 30.95, 31.4, 32.0, 32.7];
const CAR_COL = [0xc0392b, 0x3f8f6b, 0xe0a030, 0x8a6bbf, 0x2f6b9a, 0xd9534f, 0xf4f1e8, 0x3f8a7a, 0xc0392b, 0xe0802a, 0x2f6b9a, 0x3f8f6b];
const cars = CAR_T.map((_, i) => { const g = makeCar(CAR_COL[i]); g.scale.setScalar(0.78); return g; });
const ROAD = Array.from({ length: NCAR }, () => orbMesh(0.14));
const carX = (i, t) => CR - 8 + 16 * clamp01((t - CAR_T[i]) / 3.4);

// ---------- ESQUEMA (x = 160) ----------
const BW = 2.7, BH = 2.025, BY = 2.0, BZ = -1.5;
for (const dx of [-0.9, 0.9]) block(scene, 0x5a3a22, BX + dx - 0.05, BX + dx + 0.05, 0, BY - BH / 2, -1.2, -1.55, 0.012);
block(scene, 0x2b2f3a, BX - BW / 2 - 0.08, BX + BW / 2 + 0.08, BY - BH / 2 - 0.08, BY + BH / 2 + 0.08, BZ - 0.04, BZ - 0.14, 0.02);
const CVW = 1024, CVH = 768;
const cpt = (px, py) => V(BX + (px / CVW - 0.5) * BW, BY + (0.5 - py / CVH) * BH, BZ + 0.03);
const RAY = [[170, 610], [290, 560], [420, 515], [560, 495], [690, 515], [800, 555], [895, 600]];
picture(scene, BW, BH, BX, BY, BZ, (g, W, H) => {
  const sx = W / CVW, sy = H / CVH; g.save(); g.scale(sx, sy);
  g.fillStyle = '#cfe6ff'; g.fillRect(0, 0, CVW, 330);
  g.fillStyle = '#ffe2b0'; g.fillRect(0, 330, CVW, 300);
  g.fillStyle = '#d9b074'; g.fillRect(0, 630, CVW, 138);
  g.lineWidth = 3; g.strokeStyle = '#5b7fb0'; g.fillStyle = '#2a4f86'; g.font = '800 40px Montserrat'; g.textAlign = 'left';
  g.fillText('AIRE FRÍO', 28, 52);
  g.strokeStyle = '#c8803a'; g.fillStyle = '#9a521c'; g.fillText('AIRE CALIENTE', 28, 400);
  for (let r = 0; r < 3; r++) { g.beginPath(); for (let x = 0; x <= CVW; x += 12) { const y = 450 + r * 55 + 9 * Math.sin(x / 28 + r); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  // auto lejano con su faro
  g.fillStyle = '#c0392b'; g.fillRect(60, 560, 120, 50); g.fillRect(85, 530, 62, 32); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(90, 612, 15, 0, 7); g.arc(150, 612, 15, 0, 7); g.fill();
  g.fillStyle = '#fff3a0'; g.beginPath(); g.arc(178, 585, 11, 0, 7); g.fill();
  // el ojo (observador)
  g.fillStyle = '#ffffff'; g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.ellipse(930, 600, 44, 28, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(918, 600, 14, 0, 7); g.fill();
  // línea recta aparente (punteada) y la luz aparente arriba
  g.setLineDash([16, 14]); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.beginPath(); g.moveTo(890, 596); g.lineTo(560, 250); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#fff0a0'; g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.beginPath(); g.arc(540, 228, 30, 0, 7); g.fill(); g.stroke();
  // rayo real, curvo
  g.strokeStyle = '#e0a020'; g.lineWidth = 10; g.lineJoin = 'round'; g.beginPath(); RAY.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, CVW - 6, CVH - 6);
  g.restore();
}, 1024);
const dot = (() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), basic(0xfff0a0)), 0.012); scene.add(m); return m; })();
const rayAt = u => { const f = clamp01(u) * (RAY.length - 1), i = Math.min(Math.floor(f), RAY.length - 2), a = RAY[i], b = RAY[i + 1], e = f - i; return cpt(lerp(a[0], b[0], e), lerp(a[1], b[1], e)); };

// ---------------- personajes ----------------
const M1 = mk({ shirt: 0xd9534f, hair: 0x3a2a1a, mustache: true, detail: ['collar', 'buttons'] });
const M2 = mk({ shirt: 0x3f8f6b, hair: 0xe0b050, hat: { type: 'fedora', color: 0xb08a5a, band: 0x5a3a22 }, detail: ['collar', 'stripes'] });
const T3 = mk({ shirt: 0x3b82c4, hair: 0x23262d, detail: ['collar', 'buttons'] });
const T4 = mk({ shirt: 0xe0a030, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['collar'] });
const COW = mk({ shirt: 0x2f6fa8, hair: 0x6b4a2a, hat: { type: 'fedora', color: 0x7a5230, band: 0x3a2a1a }, mustache: true, detail: ['belt', 'buttons', 'collar'] });
const SET1 = mk({ shirt: 0x8a6bbf, hair: 0x23262d, hat: { type: 'bowler', color: 0x4a3a2a, band: 0x15171c }, detail: ['buttons', 'collar'] });
const SET2 = mk({ shirt: 0xc8553d, hair: 0x9aa0a8, mustache: true, detail: ['buttons', 'belt'] });
const ST1 = mk({ shirt: 0x6a8fd0, hair: 0x23262d, detail: ['collar', 'stripes'] });
const ST2 = mk({ shirt: 0xb36ad0, hair: 0xc98a3a, detail: ['collar', 'badge'] });
const SC = mk({ shirt: 0xf4f1e8, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'badge', 'belt'], trim: 0xffffff });
const ALL = [M1, M2, T3, T4, COW, SET1, SET2, ST1, ST2, SC];
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const H = Array.from({ length: 4 }, () => V(0, 0, 0));
const head = (toon, i) => { toon.head.getWorldPosition(H[i]); return H[i]; };

// escenas por tiempo
const S = {
  A1: [0, c[1]], V: [c[1], c[3]], A2: [c[3], c[4]], E: [c[4], c[5]], R: [c[5], RCUT], D: [RCUT, c[7]], A3: [c[7], c[8]], E2: [c[8], c[9]], A4: [c[9], END + 9],
};
const inS = (t, n) => t >= S[n][0] && t < S[n][1];

// ---------------- cuadro ----------------
function frame(t) {
  frameT = t;
  ALL.forEach(x => { x.root.visible = false; });
  qM.concat(bang).forEach(m => { m.visible = false; });
  ORB.forEach(m => { m.visible = false; });
  ROAD.forEach(m => { m.visible = false; });
  dot.visible = false; testCar.visible = false; cars.forEach(g => { g.visible = false; });
  fire.userData.fl.forEach((f, i) => { f.scale.set(1 + 0.15 * Math.sin(t * 13 + i * 2), 0.8 + 0.3 * Math.sin(t * 11 + i), 1); });
  TRIP.forEach(g => { g.userData.rec.visible = Math.sin(t * 4) > 0; });

  // ======== MIRADOR (inicio, mitad y final) ========
  signG.visible = inS(t, "A2");
  const mir = inS(t, 'A1') || inS(t, 'A2') || inS(t, 'A3') || inS(t, 'A4');
  if (mir) {
    const ph = inS(t, 'A1') ? 1 : inS(t, 'A2') ? 2 : inS(t, 'A3') ? 3 : 4;
    const fl = (i, a = 1, o = 0) => 0.7 * Math.sin(0.8 * t + i * 1.9 + o) * a;
    let kk = 1, n = 3;
    // posiciones base de las luces (arriba de los turistas, chicas)
    const O = ph === 2 ? [[-0.45, 2.3, 0.5], [-1.4, 2.3, 0.35], [0.85, 2.3, 0.4]] : ph === 3 ? [[-0.25, 2.2, 0.5], [-1.6, 2.1, 0.35], [0.8, 2.2, 0.4]] : [[0.0, 2.3, 0.5], [-0.8, 2.3, 0.4], [0.8, 2.35, 0.4], [0.0, 2.3, 0.5]];
    if (ph === 1) {
      const split = prog(t, T.dividen, T.dividen + 0.9), gone = prog(t, T.desap + 0.05, T.desap + 0.5);
      kk = 1 - gone; n = 4;
      ORB.slice(0, 4).forEach((m, i) => { const o = O[i]; setOrb(m, o[0] + 0.12 * fl(i, 0.6) + (i === 3 ? 0.5 * split : 0), o[1] + 0.08 * Math.sin(t * 1.3 + i) + (i === 3 ? 0.3 * split : 0), o[2], (i === 3 && split <= 0.01) ? 0 : kk); });
    } else if (ph === 2) {
      ORB.slice(0, 3).forEach((m, i) => { const o = O[i]; setOrb(m, o[0] + 0.1 * fl(i, 0.6), o[1] + 0.06 * Math.sin(t * 1.3 + i), o[2], 1); });
    } else if (ph === 3) {
      const fwd = prog(t, T.reportes - 0.1, T.atras - 0.05), bk = prog(t, T.atras, T.atras + 0.75), off = clamp01(prog(t, T.apagan + 0.3, T.apagan + 0.4));
      ORB.slice(0, 3).forEach((m, i) => { const o = O[i]; let x = o[0] + 0.1 * fl(i, 0.6), kkk = 1; if (i === 0) { x = -0.5 + 1.2 * fwd - 1.0 * bk; kkk = 1 - off; } setOrb(m, x, o[1] + 0.08 * Math.sin(t * 1.3 + i), o[2], kkk); });
    } else {
      const on = popIn(t, T.noche - 0.1, END + 9);
      ORB.slice(0, 3).forEach((m, i) => { const o = O[i]; setOrb(m, o[0] + 0.12 * fl(i, 0.6), o[1] + 0.06 * Math.sin(t * 1.3 + i), o[2], on); });
    }
    const op = [ORB[0].position, ORB[1].position, ORB[2].position];
    if (ph === 1 || ph === 4) {
      const mood = ph === 1 ? moodAt(t, [[0, 'surprised'], [T.dividen, 'worried'], [T.desap, 'surprised']]) : moodAt(t, [[c[9], 'neutral'], [T.noche, 'worried'], [T.algo - 0.3, 'surprised']]);
      show(M1, { x: -0.52, z: 0.3, face: 0.35, look: lk(op[1]), handR: up(-0.52, 1), wR: 1, ...mood, y: hop(t, ph === 1 ? T.flotan : T.flotar, 0.1) }, t, 1);
      show(M2, { x: 0.52, z: 0.3, face: -0.35, look: lk(op[0]), handL: up(0.52, -1), wL: 1, ...mood }, t, 2);
      head(M1, 0); head(M2, 1);
      if (ph === 1) { G(bang[0], H[1], -0.4, 0.28, popIn(t, 0.3, T.dividen) * 0.7, 0.1 * Math.sin(t * 7)); G(qM[0], H[0], 0.4, 0.28, popIn(t, T.desap + 0.2, c[1] - 0.05) * 0.7, 0.1 * Math.sin(t * 6)); }
      else { G(qM[0], H[0], 0.4, 0.28, popIn(t, T.faros9 - 0.1, END + 9) * 0.7, 0.1 * Math.sin(t * 6)); G(qM[1], H[1], -0.4, 0.28, popIn(t, T.faros9 + 0.2, END + 9) * 0.7, 0.1 * Math.sin(t * 6 + 1)); }
    } else if (ph === 2) {
      const a3 = go(t, T.gente - 0.25, T.gente + 0.6, 2.5, 1.45);
      const wait = win(t, T.junta, END, 0.3);
      show(M1, { x: -1.05, z: 0.3, face: 0.4, look: lk(op[1]), handR: up(-1.05, 1), wR: 1, ...moodAt(t, [[c[3], 'happy'], [T.junta, 'surprised']]) }, t, 1);
      show(M2, { x: 0.15, z: 0.25, face: -0.1, look: lk(op[0]), handL: talk(t, 0.15, 0.25, -1, 2), wL: 0.8, handR: up(0.15, 1), wR: wait, ...moodAt(t, [[c[3], 'neutral'], [T.mirador + 0.3, 'happy']]), y: hop(t, T.mirador, 0.1) }, t, 2);
      show(T3, { ...a3, z: 0.3, face: t > T.gente + 0.75 ? lerp(-PI / 2, -0.25, prog(t, T.gente + 0.75, T.gente + 1.1)) : -PI / 2, look: t > T.gente + 0.75 ? lk(op[2]) : a3.look, handR: up(1.45, 1), wR: wait, mood: 'happy' }, t, 3);
    } else {
      const shake = win(t, T.conformes, T.reportes, 0.2);
      show(M1, { x: -0.8, z: 0.3, face: 0.3, look: lk(op[1]), handR: V(-0.4, 1.0, 0.5), wR: shake, handL: V(-1.15, 1.05, 0.45), wL: shake, ...moodAt(t, [[c[7], 'angry'], [T.atras, 'surprised'], [T.apagan, 'worried']]) }, t, 1);
      show(SC, { x: 0.3, z: 0.35, face: -0.15, look: lk(op[0]), handL: up(0.3, -1), wL: 1, handR: talk(t, 0.3, 0.35, 1, 1), wR: 0.4, ...moodAt(t, [[c[7], 'effort'], [T.atras - 0.3, 'surprised'], [T.apagan, 'worried']]), y: hop(t, T.apagan, 0.1) }, t, 5);
      show(M2, { x: 1.3, z: 0.3, face: -0.45, look: lk(op[0]), handL: up(1.3, -1), wL: 1, ...moodAt(t, [[c[7], 'neutral'], [T.atras - 0.3, 'surprised']]) }, t, 2);
      head(M1, 0); head(SC, 1); head(M2, 2);
      G(qM[0], H[0], -0.42, 0.28, popIn(t, T.conformes + 0.3, T.reportes) * 0.7, 0.1 * Math.sin(t * 6));
      G(bang[0], H[1], 0.42, 0.28, popIn(t, T.atras, T.apagan + 0.1) * 0.7, 0.1 * Math.sin(t * 7));
      G(qM[1], H[2], 0.42, 0.28, popIn(t, T.apagan + 0.1, c[8] - 0.1) * 0.7, 0.1 * Math.sin(t * 6 + 1));
    }
  }

  // ======== VAQUERO ========
  if (inS(t, 'V')) {
    const spot = V(CV + 0.6, 2.25, 0.4), pt = win(t, T.cien - 0.6, T.cien + 0.6, 0.2);
    const flick = 1 - 0.5 * (Math.sin(t * 9) > 0.7 ? 1 : 0);
    setOrb(ORB[0], spot.x + 0.1 * Math.sin(t * 1.1), spot.y + 0.1 * Math.sin(t * 1.7), spot.z, popIn(t, c[1] + 0.2, T.relato - 0.2) * flick);
    const shade = win(t, T.fogata - 0.1, T.fueron, 0.25), shrug = win(t, T.relato, c[3], 0.25);
    show(COW, { x: CV - 0.5, z: 0.2, face: 0.4, look: lk(spot), handR: pt > 0.05 || shade > 0.05 ? V(CV - 0.1, shade > 0.05 ? 1.78 : 2.0, 0.45) : V(CV - 0.2, 1.1, 0.45), wR: Math.max(pt, shade),
      handL: shrug > 0.05 ? V(CV - 0.95, 1.2, 0.45) : talk(t, CV - 0.5, 0.2, -1, 3), wL: shrug > 0.05 ? shrug : 0.5,
      ...moodAt(t, [[c[1], 'neutral'], [T.vaquero, 'surprised'], [T.fogata, 'effort'], [T.fueron, 'neutral'], [T.relato, 'worried']]), y: hop(t, T.vaquero, 0.1) }, t, 6);
    // pobladores en el campo sin cenizas
    const kneel = win(t, T.fueron + 0.4, T.cenizas - 0.1, 0.25), sh = win(t, T.cenizas - 0.1, c[3], 0.25);
    const s1 = { x: PX - 0.9 }, s2 = { x: PX + 0.9 };
    show(SET1, { ...s1, z: 0.45, crouch: kneel * 0.7, face: 0.35, look: V(PX, 0.15 + 1.9 * (1 - kneel), 2.4),
      handR: V(PX - 0.45, lerp(1.1, 0.25, kneel), 0.5), wR: kneel * (1 - sh), handL: V(PX - 1.35, 1.1, 0.4), wL: sh, ...moodAt(t, [[0, 'neutral'], [T.cenizas - 0.2, 'surprised']]) }, t, 7);
    show(SET2, { ...s2, z: 0.4, face: -0.3, look: V(PX + 0.6, 1.2, 2.4),
      handL: V(PX + 0.45, 1.05, 0.45), wL: sh, handR: V(PX + 1.4, 1.1, 0.4), wR: sh, ...moodAt(t, [[0, 'neutral'], [T.cenizas - 0.2, 'surprised']]) }, t, 8);
    head(COW, 0); head(SET1, 1); head(SET2, 2);
    G(qM[0], H[0], 0.42, 0.3, popIn(t, T.vaquero + 0.5, T.fogata - 0.1) * 0.7, 0.1 * Math.sin(t * 6));
    G(qM[1], H[2], 0.42, 0.3, popIn(t, T.cenizas, c[3] - 0.4) * 0.7, 0.1 * Math.sin(t * 6 + 1));
    G(qM[2], H[0], -0.42, 0.3, popIn(t, T.relato + 0.5, c[3] - 0.1) * 0.7, 0.1 * Math.sin(t * 6 + 2));
  }

  // ======== ESTUDIANTES (primera y segunda vez) ========
  if (inS(t, 'E') || inS(t, 'E2')) {
    const e2 = inS(t, 'E2');
    testCar.visible = true;
    const car = go(t, T.auto - 1.0, T.auto + 0.6, CE + 6.8, CE + 3.0);
    testCar.position.set(e2 ? CE + 3.0 : car.x, 0, -0.9); testCar.scale.setScalar(0.85);
    TRIP[0].visible = true;
    const presses = Math.floor(clamp01((t - T.contador) / 0.9) * 4) * (e2 ? 0 : 1);
    setCount(e2 ? 0 : presses);
    if (!e2) {
      const toTable = go(t, T.contador - 0.55, T.contador + 0.05, CE - 0.5, CE - 1.45);
      const wk = win(t, T.contador - 0.5, T.contador + 0.1, 0.1), walkE = t < T.contador + 0.05 ? { x: toTable.x, phase: toTable.phase, walk: toTable.walk, stride: 0.46, squash: 1, face: lerp(0.4, -PI / 2, wk), look: wk > 0.3 ? toTable.look : V(CE - 0.4, 1.4, 2.6) } : { x: CE - 1.45, face: 0.45, look: lk(V(CE - 1.9, 1.0, 0)) };
      const hand = win(t, T.camaras - 0.1, T.contador - 0.2, 0.2);
      show(ST1, { ...walkE, z: 0.35, handR: t > T.contador ? V(CE - 1.9, 0.82 - 0.04 * Math.sin(t * 14), 0.5) : up(CE - 0.5, 1, 1.5), wR: t > T.contador ? 1 : 0.5 * win(t, T.fisica, T.deciden || T.fisica + 1, 0.3),
        handL: talk(t, CE - 0.5, 0.35, -1, 1), wL: t > T.contador ? 0 : 0.8, ...moodAt(t, [[c[4], 'happy'], [T.fisica, 'neutral'], [T.contador, 'happy']]), y: hop(t, T.estud, 0.1) }, t, 1);
      show(ST2, { x: CE + 1.2, z: 0.35, face: -0.35, look: t < T.camaras ? V(CE + 0.6, 1.4, 2.6) : lk(V(CE + 1.95, 1.4, 0)), handL: t < T.camaras - 0.1 ? talk(t, CE + 1.2, 0.35, -1, 2) : V(CE + 1.7, 1.38, 0.5), wL: t < T.camaras - 0.1 ? 0.8 : 1,
        handR: V(CE + 1.65, 1.15, 0.4), wR: 0.4, ...moodAt(t, [[c[4], 'neutral'], [T.camaras, 'surprised'], [T.auto, 'happy']]), y: hop(t, T.camaras, 0.12) }, t, 2);
      head(ST1, 0); head(ST2, 1);
    } else {
      const shrug = win(t, T.explica - 0.5, c[9], 0.25);
      show(SC, { x: CE - 0.55, z: 0.3, face: 0.3, look: V(CE, 1.4, 2.6), handR: V(CE - 0.2, 1.55, 0.5), wR: win(t, T.admiten, T.explica - 0.4, 0.2), handL: shrug > 0.05 ? V(CE - 1.05, 1.15, 0.45) : talk(t, CE - 0.55, 0.3, -1, 1), wL: shrug > 0.05 ? shrug : 0.6,
        ...moodAt(t, [[c[8], 'neutral'], [T.admiten, 'worried'], [T.explica, 'sly']]) }, t, 5);
      show(ST1, { x: CE + 0.55, z: 0.3, face: -0.3, look: V(CE, 1.4, 2.6), handR: shrug > 0.05 ? V(CE + 1.05, 1.15, 0.45) : V(CE + 0.9, 1.1, 0.4), wR: shrug > 0.05 ? shrug : 0.5, handL: V(CE + 0.2, 1.1, 0.45), wL: 0.5, ...moodAt(t, [[c[8], 'neutral'], [T.admiten, 'worried'], [T.explica - 0.2, 'surprised']]) }, t, 1);
      head(SC, 0); head(ST1, 1);
      G(qM[0], H[0], -0.42, 0.3, popIn(t, T.explica - 0.3, c[9] - 0.1) * 0.7, 0.1 * Math.sin(t * 6)); G(qM[1], H[1], 0.42, 0.3, popIn(t, T.explica - 0.1, c[9] - 0.1) * 0.7, 0.1 * Math.sin(t * 6 + 1));
    }
  }

  // ======== RUTA ========
  if (inS(t, 'R')) {
    let n = 0;
    cars.forEach((g, i) => {
      const u = (t - CAR_T[i]) / 3.4; g.visible = u > 0 && u < 1; if (!g.visible) return;
      const x = carX(i, t); g.position.set(x, 0, -3.8 - 0.3 * (i % 2)); if (x > CR) n++;
      // la luz de arriba: aparece con el auto y, cuando se dice "faros", baja y se mete en el faro
      const orb = ROAD[i], fall = prog(t, T.faros - 0.05, T.faros + 0.75), tgt = V(x + 0.7, 0.4, -3.4 - 0.3 * (i % 2));
      const base = V(x + 0.7, 1.55 + 0.17 * (i % 4), -3.6); const s = popIn(t, CAR_T[i] + 0.9, CAR_T[i] + 3.4);
      setOrb(orb, lerp(base.x, tgt.x, fall), lerp(base.y, tgt.y, fall) + 0.05 * Math.sin(t * 3 + i), lerp(base.z, tgt.z, fall), s * 0.9);
    });
    setCount(Math.min(n, 99));
    const spot = (i) => ROAD[i].position;
    const exc = win(t, T.raro, T.pasaban, 0.2);
    show(ST1, { x: CR - 1.2, z: 0.35, face: 0.4, look: lk(V(CR + 1, 2.2, 0)), handR: up(CR - 1.2, 1), wR: win(t, T.aparecian - 0.2, END, 0.2), handL: V(CR - 1.9, 0.95 - 0.04 * Math.sin(t * 12) * (n > 0 ? 1 : 0), 0.5), wL: t > T.pasaban ? 1 : 0.4,
      ...moodAt(t, [[c[5], 'neutral'], [T.raro, 'surprised'], [T.aparecian, 'happy'], [c[6], 'worried']]), y: hop(t, T.raro + 0.2, 0.12) }, t, 1);
    show(ST2, { x: CR + 0.35, z: 0.3, face: -0.35, look: lk(V(CR + 1.2, 2.3, 0)), handL: up(CR + 0.35, -1), wL: 1, ...moodAt(t, [[c[5], 'neutral'], [T.raro, 'surprised'], [T.aparecian, 'happy'], [c[6], 'worried']]), y: hop(t, T.aparecian, 0.1) }, t, 2);
    head(ST1, 0); head(ST2, 1);
    G(bang[0], H[0], 0.42, 0.3, popIn(t, T.raro, T.pasaban) * 0.7, 0.1 * Math.sin(t * 7)); G(bang[1], H[1], -0.42, 0.3, popIn(t, T.raro + 0.15, T.pasaban) * 0.7, 0.1 * Math.sin(t * 7 + 1));
    G(qM[0], H[0], 0.42, 0.3, popIn(t, c[6] + 0.05, T.eran) * 0.7, 0.1 * Math.sin(t * 6));
  }

  // ======== ESQUEMA ========
  if (inS(t, 'D')) {
    const u = ((t - (T.aire + 0.1)) / 1.6) % 1, on = t > T.aire + 0.1;
    dot.visible = true; dot.position.copy(on ? rayAt(u) : rayAt(0)); dot.position.z += 0.06; dot.scale.setScalar(on ? 1 : 0.8);
    const point = win(t, T.deforma - 0.3, T.espejismo, 0.2), explain = win(t, T.espejismo, c[7], 0.25);
    show(ST1, { x: BX - 1.7, z: 0.3, face: 0.55, look: t < T.deforma ? V(BX - 1.5, 1.4, 2.6) : lk(V(BX - 0.3, 2.0, 0)), handR: V(BX - 1.25, 1.55 + 0.1 * Math.sin(t * 3), 0.2), wR: Math.max(point, explain * 0.8), handL: talk(t, BX - 1.85, 0.3, -1, 1), wL: 0.6, ...moodAt(t, [[RCUT, 'surprised'], [T.deforma, 'effort'], [T.espejismo, 'happy']]), y: hop(t, T.aire, 0.1) }, t, 1);
    show(ST2, { x: BX + 1.7, z: 0.3, face: -0.55, look: lk(V(BX + 0.6, 2.0, 0)), handL: V(BX + 1.3, 1.5, 0.2), wL: point * 0.8, handR: V(BX + 2.0, 1.1, 0.45), wR: 0.4, ...moodAt(t, [[RCUT, 'surprised'], [T.aire, 'neutral'], [T.espejismo, 'surprised']]) }, t, 2);
  }
}

// ---------------- cámara ----------------
k.shots([
  // MIRADOR (apertura): dos turistas grandes y las luces arriba
  { t: 0, pos: [0.0, 1.4, 5.8], look: [0.0, 1.6, 0] },
  { t: 1.35, pos: [-0.52, 1.7, 3.4], look: [-0.52, 1.9, 0] },
  { t: 2.5, pos: [0.0, 0.55, 5.8], look: [0.0, 1.9, 0] },
  { t: T.dividen - 0.15, pos: [0.52, 1.65, 3.6], look: [0.52, 2.0, 0.3] },
  { t: T.desap + 0.1, pos: [0.0, 1.6, 7.4], look: [0.0, 1.8, 0] },
  // VAQUERO
  { t: c[1], pos: [CV - 0.05, 1.45, 5.3], look: [CV - 0.05, 1.5, 0], cut: true },
  { t: T.vaquero - 0.05, pos: [CV - 0.5, 1.6, 3.4], look: [CV - 0.5, 1.65, 0] },
  { t: T.cien - 0.7, pos: [CV - 0.1, 0.5, 4.4], look: [CV - 0.1, 1.9, 0] },
  { t: T.fogata - 0.1, pos: [CV + 0.05, 1.5, 5.0], look: [CV + 0.05, 1.6, 0] },
  { t: T.apache - 0.05, pos: [CV - 0.55, 1.65, 3.0], look: [CV - 0.55, 1.7, 0] },
  { t: T.fueron - 0.35, pos: [PX, 1.45, 7.8], look: [PX, 1.1, 0] },
  { t: T.fueron + 0.5, pos: [PX - 0.9, 0.8, 3.6], look: [PX - 0.9, 0.7, 0] },
  { t: T.cenizas - 0.45, pos: [PX, 0.9, 7.8], look: [PX, 0.6, 0] },
  { t: T.cenizas + 0.3, pos: [PX + 0.9, 1.45, 3.6], look: [PX + 0.9, 1.4, 0] },
  { t: T.relato - 0.05, pos: [CV - 0.4, 1.5, 4.3], look: [CV - 0.4, 1.5, 0] },
  { t: T.relato + 0.9, pos: [CV - 0.5, 1.6, 3.1], look: [CV - 0.5, 1.65, 0] },
  // MIRADOR
  { t: c[3], pos: [-0.65, 1.45, 5.8], look: [-0.65, 1.6, 0], cut: true },
  { t: T.mirador + 0.45, pos: [0.35, 1.6, 4.5], look: [0.35, 1.8, 0] },
  { t: T.gente - 0.2, pos: [0.2, 1.6, 10.2], look: [0.2, 1.7, 0] },
  { t: T.junta + 0.3, pos: [1.45, 1.7, 3.5], look: [1.45, 1.9, 0] },
  // ESTUDIANTES
  { t: c[4], pos: [CE + 0.35, 1.45, 8.4], look: [CE + 0.35, 1.55, 0], cut: true },
  { t: T.fisica - 0.1, pos: [CE - 0.5, 1.6, 3.2], look: [CE - 0.5, 1.65, 0] },
  { t: T.deciden + 0.5, pos: [CE + 0.35, 0.55, 8.4], look: [CE + 0.35, 1.8, 0] },
  { t: T.camaras - 0.1, pos: [CE + 1.45, 1.6, 4.3], look: [CE + 1.45, 1.45, 0] },
  { t: T.contador - 0.1, pos: [CE - 1.85, 1.3, 4.2], look: [CE - 1.85, 1.1, 0] },
  { t: T.auto - 0.3, pos: [CE + 1.4, 1.6, 9.0], look: [CE + 1.4, 1.4, 0] },
  // RUTA
  { t: c[5], pos: [CR - 0.4, 1.4, 7.6], look: [CR - 0.4, 1.45, 0], cut: true },
  { t: T.raro - 0.1, pos: [CR - 1.2, 1.55, 3.9], look: [CR - 1.2, 1.65, 0] },
  { t: T.pasaban - 0.1, pos: [CR - 0.4, 1.4, 7.6], look: [CR - 0.4, 1.5, -0.5] },
  { t: T.autos5 + 0.2, pos: [CR - 1.55, 1.25, 4.6], look: [CR - 1.55, 1.1, 0] },
  { t: T.lejana - 0.1, pos: [CR + 0.5, 1.8, 9.8], look: [CR + 0.5, 1.9, -1] },
  { t: T.aparecian - 0.1, pos: [CR - 0.4, 0.6, 7.6], look: [CR - 0.4, 2.3, -1] },
  { t: T.aparecian + 0.9, pos: [CR + 0.35, 1.6, 3.4], look: [CR + 0.35, 1.75, 0] },
  { t: c[6], pos: [CR - 1.2, 1.5, 3.4], look: [CR - 1.2, 1.6, 0] },
  { t: T.eran - 0.05, pos: [CR - 0.3, 1.7, 8.6], look: [CR - 0.3, 1.6, -2] },
  { t: T.faros + 0.7, pos: [CR + 3.1, 0.75, 3.0], look: [CR + 3.1, 0.8, -3.6] },
  // ESQUEMA
  { t: RCUT, pos: [BX, 1.8, 12.2], look: [BX, 1.85, 0], cut: true },
  { t: T.deforma - 0.15, pos: [BX + 0.35, 1.9, 4.9], look: [BX + 0.35, 1.9, -1.5] },
  { t: T.espejismo - 0.2, pos: [BX - 0.3, 2.2, 4.1], look: [BX - 0.3, 2.3, -1.5] },
  { t: T.espejismo + 0.8, pos: [BX - 1.7, 1.7, 3.3], look: [BX - 1.7, 1.9, 0] },
  // MIRADOR: no todos se convencen
  { t: c[7], pos: [0.2, 1.5, 8.6], look: [0.2, 1.7, 0], cut: true },
  { t: T.conformes - 0.1, pos: [-0.8, 1.7, 3.4], look: [-0.8, 1.9, 0] },
  { t: T.reportes - 0.1, pos: [0.25, 0.6, 9.0], look: [0.25, 2.0, 0] },
  { t: T.atras - 0.35, pos: [0.3, 1.7, 3.4], look: [0.3, 1.9, 0] },
  { t: T.apagan - 0.05, pos: [1.3, 1.7, 3.4], look: [1.3, 1.9, 0] },
  // ESTUDIANTES: admiten
  { t: c[8], pos: [CE + 0.0, 1.45, 5.6], look: [CE + 0.0, 1.55, 0], cut: true },
  { t: T.admiten - 0.1, pos: [CE - 0.55, 1.6, 3.2], look: [CE - 0.55, 1.65, 0] },
  { t: T.explica - 0.5, pos: [CE + 0.0, 0.6, 5.6], look: [CE + 0.0, 1.8, 0] },
  // MIRADOR: cierre (= cuadro 0)
  { t: c[9], pos: [0.0, 1.4, 5.8], look: [0.0, 1.6, 0], cut: true },
  { t: T.noche - 0.1, pos: [-0.52, 1.7, 3.4], look: [-0.52, 1.9, 0] },
  { t: T.luces9 - 0.1, pos: [0.0, 0.55, 5.8], look: [0.0, 1.9, 0] },
  { t: T.flotar - 0.1, pos: [0.52, 1.65, 3.6], look: [0.52, 2.0, 0.3] },
  { t: T.flotar + 0.8, pos: [0.0, 1.6, 7.4], look: [0.0, 1.8, 0] },
  { t: T.faros9 - 0.1, pos: [-0.52, 1.7, 3.4], look: [-0.52, 1.9, 0] },
  { t: T.algo + 0.3, pos: [0.52, 1.75, 3.6], look: [0.52, 2.0, 0.2] },
], { sway: 0.02, push: 0.11, move: 0.28 });

// ---------------- carteles ----------------
const Tg = (text, from, to) => tag({ text, big: true, off: BIG, from, to });
Tg('Marfa, Texas', -0.4, T.dividen - 0.05);
Tg('Se dividen', T.dividen - 0.0, T.desap - 0.05);
Tg('Desaparecen', T.desap - 0.0, c[1] - 0.05);
Tg('Leyenda: 1883', c[1] + 0.05, c[2] - 0.05);
Tg('¿Una fogata?', c[2] + 0.05, T.fueron - 0.1);
Tg('Sin cenizas', T.cenizas - 0.15, T.relato - 0.1);
Tg('Sin confirmar', T.relato - 0.05, c[3] - 0.05);
Tg('Mirador', c[3] + 0.05, T.gente - 0.1);
Tg('Turistas', T.gente - 0.05, c[4] - 0.05);
Tg('Estudiantes', c[4] + 0.05, T.fisica - 0.05);
Tg('2004', T.fisica + 0.05, T.camaras - 0.1);
Tg('Cámaras', T.camaras - 0.05, T.contador - 0.1);
Tg('Contador', T.contador - 0.05, T.auto - 0.1);
Tg('Auto de prueba', T.auto - 0.05, c[5] - 0.05);
Tg('Lo más raro…', c[5] + 0.05, T.pasaban - 0.1);
Tg('Más autos', T.pasaban - 0.05, T.aparecian - 0.1);
Tg('Más luces', T.aparecian - 0.05, c[6] - 0.05);
Tg('¡Eran faros!', T.eran - 0.1, RCUT - 0.05);
Tg('Espejismo', RCUT + 0.05, c[7] - 0.05);
Tg('No convence', c[7] + 0.05, T.reportes - 0.1);
Tg('Hacia atrás', T.reportes - 0.05, T.apagan - 0.1);
Tg('¡Se apagan!', T.apagan - 0.05, c[8] - 0.05);
Tg('Quedan dudas', c[8] + 0.05, c[9] - 0.05);
Tg('Cae la noche…', c[9] + 0.05, T.luces9 - 0.1);
Tg('¿Faros o más?', T.faros9 - 0.1, END + 1);

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
sfx(T.dividen, 'tap', 0.3);
sfx(T.fueron, 'thud', 0.3); sfx(T.cenizas, 'tap', 0.4);
sfx(T.contador, 'tap', 0.4); sfx(T.auto, 'whoosh', 0.5);
sfx(T.eran, 'riser_to', 0.9); sfx(T.eran, 'boom', 0.55);
sfx(T.espejismo, 'tap', 0.3);
sfx(T.apagan, 'tap', 0.4);
sfx(T.faros9, 'boom', 0.4);

k.run(frame);
