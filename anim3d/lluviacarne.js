// Episodio (misterios, lote 5): la "lluvia de carne" de Kentucky (Bath County, 3-mar-1876). Una mujer hace jabón en
// su porche y del cielo despejado cae carne; la franja; el vecino que se burla (y le cae un trozo en el sombrero); el
// trozo del tamaño de una galleta; dos hombres lo prueban; ni una nube; las teorías (huevos de rana, la bacteria que se
// hincha, el cinturón de carne en el espacio); el microscopio (pulmón, músculo, cartílago); el médico mira arriba:
// buitres; el buitre que se asusta y devuelve el almuerzo; el globo que suelta arena; la bandada que lo imita; nadie
// los vio; el frasco del museo; vuelta al porche (loop). Decorados lado a lado en x:
//   0 GRANJA   40 GABINETE de los expertos   120 MUSEO   200 CIELO (la bandada, el globo, la granja chiquita abajo)
// Bandos por color: la mujer verde, el vecino marrón, los dos que prueban azules, los expertos cada uno con su color,
// el médico gris.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, hills, painting } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('lluviacarne', { light: { ambient: 1.7, sun: 2.0 } });
const { scene, c, at, END, sfx, tag } = k;
const GX = 0, LX = 40, MX = 120, SX = 200;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0), hv = V(0, 0, 0);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };
const P = (toon, p, t, kk) => toon.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk));

// ---------------- tiempos ----------------
const T = {
  jabon: at('jabon'), cielo0: at('cielo'), caer: at('caer'),
  minutos: at('minutos', c[1]), franja: at('franja', c[1]), noventa: at('noventa', c[1]),
  burla: at('burla', c[2]), carne2: at('carne', c[2]), pego: at('pego', c[2]), sol: at('sol', c[2]),
  pasto: at('pasto', c[3]), galleta: at('galleta', c[3]),
  valiente: at('valiente', c[4]), tonto: at('tonto', c[4]), probaron: at('probaron', c[4]),
  carnero: at('carnero', c[5]), venado: at('venado', c[5]),
  arriba6: at('arriba', c[6]), nube: at('nube', c[6]),
  huevos: at('huevos', c[7]), levantados: at('levantados', c[7]),
  bacteria: at('bacteria', c[8]), gelatina: at('gelatina', c[8]),
  llovido: at('llovido', c[9]),
  humorista: at('humorista', c[10]), broma: at('broma', c[10]), cinturon: at('cinturon', c[10]), espacio: at('espacio', c[10]),
  pasaron: at('pasaron', c[11]), micro: at('microscopio', c[11]),
  carne12: at('carne', c[12]), pulmon: at('pulmon', c[12]), musculo: at('musculo', c[12]), cartilago: at('cartilago', c[12]),
  miro: at('miro', c[13]), arriba13: at('arriba', c[13]), buitres: at('buitres', c[13]),
  buitre14: at('buitre', c[14]), asusta: at('asusta', c[14]), despegar: at('despegar', c[14]), devuelve: at('devuelve', c[14]),
  bolsas: at('bolsas', c[15]), subir: at('subir', c[15]),
  empieza: at('empieza', c[16]), toda: at('toda', c[16]), imita: at('imita', c[16]),
  bandada17: at('bandada', c[17]), explic: at('explicacion', c[17]),
  guarda: at('guarda', c[18]), frasco: at('frasco', c[18]), museo: at('museo', c[18]),
  pronostico: at('pronostico', c[19]), buitres19: at('buitres', c[19]),
};
const inGranja = t => t < c[7] || (t >= c[17] && t < c[18]) || t >= c[19];

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) { return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); }
function sun(x, y, z, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g); g.add(glowMesh(0xfff1b0, 9, 0.7)); const d = new THREE.Mesh(new THREE.CircleGeometry(1.1, 36), basic(0xffe680)); d.position.z = 0.01; g.add(d); const r = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.22, 36), INK); r.position.z = 0.02; g.add(r); return g; }
/** Palo entre dos puntos (cuchara de madera, tenedor, puntero, cuerdas). */
function stick(color, r = 0.02) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), color.isMaterial ? color : flat(color)); outlined(m, 0.008); scene.add(m); return m; }
function between(m, a, b) { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, Math.max(a.distanceTo(b), 0.01), 1); m.lookAt(b); m.rotateX(PI / 2); }
const lbl = (text, w, h, opts) => k.sign(text, w, h, opts);

// ---------------- el trozo de carne ----------------
const meatMat = flat(0xcf5a60), fatMat = flat(0xf6e2d2);
function chunk(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), meatMat), 0.01); m.scale.set(1.4, 0.7, 1.1); g.add(m);
  const f = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), fatMat); f.scale.set(1.9, 0.5, 0.8); f.position.set(0.02, 0.045, 0.03); g.add(f);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  scene.add(g); return g;
}

// =====================================================================================
// GRANJA (x = 0)
// =====================================================================================
surface(scene, tex.grass({ base: '#8fc25a', blade: '#6fa840', light: '#a8d872', seed: 4 }, 16, 14), 60, 50, GX, 0, -12, true);
hills(scene, GX, -30, [[-12, 9, 0x7fae5a], [10, 11, 0x76a454], [0, 7, 0x8cba62]]);
const SUNG = V(GX + 3, 26, -34); sun(SUNG.x, SUNG.y, SUNG.z, 1.2);
// casa de madera con porche
const PORCH_Y = 0.22;
{ const front = picture(scene, 4.0, 2.8, GX - 2.2, 1.4, -1.79, (g, W, H) => {
    g.fillStyle = '#d29a62'; g.fillRect(0, 0, W, H); const r = rng(3);
    for (let y = 0; y < H; y += 22) { g.fillStyle = r() < 0.5 ? '#c48a54' : '#dca86e'; g.fillRect(0, y, W, 18); g.fillStyle = '#9a6a3a'; g.fillRect(0, y + 18, W, 4); }
    const win1 = (x, y, w, h) => { g.fillStyle = '#9fd6f2'; g.fillRect(x, y, w, h); g.fillStyle = '#ffffff'; g.fillRect(x + w / 2 - 3, y, 6, h); g.fillRect(x, y + h / 2 - 3, w, 6); g.fillStyle = '#b8443a'; g.fillRect(x - 16, y, 14, h); g.fillRect(x + w + 2, y, 14, h); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(x, y, w, h); };
    win1(W * 0.12, H * 0.28, W * 0.18, H * 0.3); win1(W * 0.7, H * 0.28, W * 0.18, H * 0.3);
    g.fillStyle = '#6a3f22'; g.fillRect(W * 0.43, H * 0.34, W * 0.16, H * 0.66); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(W * 0.43, H * 0.34, W * 0.16, H * 0.66);
    g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(W * 0.565, H * 0.68, 7, 0, 7); g.fill();
    g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 512);
  block(scene, 0xc48a54, GX - 4.2, GX - 0.2, 0, 2.8, -1.81, -4.4, 0.02);
  const sh = new THREE.Shape([new THREE.Vector2(-2.35, 0), new THREE.Vector2(2.35, 0), new THREE.Vector2(0, 1.5)].map(v => v));
  const roofG = new THREE.ExtrudeGeometry(sh, { depth: 3.0, bevelEnabled: false });
  const roof = outlined(new THREE.Mesh(roofG, flat(0x9a3a2e)), 0.03); roof.position.set(GX - 2.2, 2.8, -4.6); scene.add(roof);
  block(scene, 0x9a6a3a, GX - 4.2, GX - 0.2, 0, PORCH_Y, 0.45, -1.8, 0.02);                     // piso del porche
  for (let i = 0; i < 8; i++) { const x = GX - 4.1 + i * 0.5; block(scene, 0x8a5a33, x, x + 0.46, PORCH_Y, PORCH_Y + 0.01, 0.44, -1.79, 0.004); }
  for (const x of [GX - 4.1, GX - 0.3]) block(scene, 0xe9dcc0, x - 0.06, x + 0.06, PORCH_Y, 2.45, 0.38, 0.26, 0.012);
  block(scene, 0x7a2e26, GX - 4.35, GX - 0.05, 2.45, 2.58, 0.6, -1.8, 0.02);                     // techo del porche
  block(scene, 0xe9dcc0, GX - 4.1, GX - 2.4, PORCH_Y + 0.62, PORCH_Y + 0.68, 0.35, 0.29, 0.01);  // baranda (solo a la izquierda)
  for (let i = 0; i < 7; i++) { const x = GX - 3.95 + i * 0.24; block(scene, 0xe9dcc0, x - 0.025, x + 0.025, PORCH_Y, PORCH_Y + 0.62, 0.34, 0.3, 0.006); }
  for (let i = 0; i < 2; i++) block(scene, 0x8a5a33, GX - 1.0, GX - 0.35, 0, 0.11 * (2 - i), 0.45 + 0.22 * i + 0.22, 0.45 + 0.22 * i, 0.01);
  // pala, barril y leña junto a la casa
  { const bar = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.7, 18), flat(0x8a5a33)), 0.016); bar.position.set(GX - 3.5, PORCH_Y + 0.35, -1.2); scene.add(bar);
    for (const y of [0.12, 0.58]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.018, 6, 24), INK); h.rotation.x = PI / 2; h.position.set(GX - 3.5, PORCH_Y + y, -1.2); scene.add(h); } }
  for (let i = 0; i < 5; i++) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 10), flat(0xa8743f)), 0.01); l.rotation.z = PI / 2; l.position.set(GX + 0.35, 0.07 + 0.13 * Math.floor(i / 3), -1.6 + 0.15 * (i % 3)); scene.add(l); }
}
// olla de jabón
const POT = V(GX - 0.95, PORCH_Y, -0.3);
const potG = new THREE.Group(); potG.position.copy(POT); scene.add(potG);
{ const pot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.42, 22), flat(0x2f2f3a)), 0.016); pot.position.y = 0.33; potG.add(pot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 26), flat(0x4a4a58)); rim.rotation.x = PI / 2; rim.position.y = 0.54; potG.add(rim);
  const soap = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), basic(0xf2e4b0)); soap.rotation.x = -PI / 2; soap.position.y = 0.52; potG.add(soap);
  for (const a of [0, 2.1, 4.2]) block(potG, 0x2f2f3a, Math.cos(a) * 0.2 - 0.025, Math.cos(a) * 0.2 + 0.025, 0, 0.14, Math.sin(a) * 0.2 + 0.025, Math.sin(a) * 0.2 - 0.025, 0.008); }
const soapBubbles = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), basic(0xfff8e0)); m.userData = { a: i * 0.9, r: 0.05 + (i % 3) * 0.07, k: i / 7 }; potG.add(m); return m; });
const steam = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); m.userData = { k: i / 6 }; potG.add(m); return m; });
const paddle = stick(0xb5793f, 0.022);
// cerca y tranquera (a la derecha)
for (let i = 0; i < 9; i++) { const x = GX + 5.2 + i * 0.55; block(scene, 0x8a5a33, x - 0.05, x + 0.05, 0, 1.05, 0.62, 0.52, 0.01); }
block(scene, 0x9a6a3a, GX + 5.15, GX + 9.6, 0.75, 0.83, 0.6, 0.54, 0.008); block(scene, 0x9a6a3a, GX + 5.15, GX + 9.6, 0.4, 0.48, 0.6, 0.54, 0.008);
{ const gate = new THREE.Group(); gate.position.set(GX + 3.9, 0, 0.57); scene.add(gate);
  block(gate, 0x7a4b2a, -0.07, 0.07, 0, 1.2, 0.07, -0.07, 0.012); block(gate, 0x7a4b2a, 1.23, 1.37, 0, 1.2, 0.07, -0.07, 0.012);
  for (const y of [0.3, 0.6, 0.9]) block(gate, 0xc9a46a, 0.07, 1.23, y, y + 0.08, 0.03, -0.03, 0.008);
  const d = block(gate, 0xc9a46a, 0.1, 1.2, 0.3, 0.36, 0.035, -0.035, 0.006); d.rotation.z = 0.24; }
for (const [x, z, h] of [[-6.5, -3, 2.8], [-7.6, -6.5, 3.2], [8.6, -4.0, 2.9], [10.5, -8, 3.3], [-5.2, -10, 3.0], [7.2, -12, 3.1], [-9, -14, 3.4], [12, -15, 3.2]]) k.tree(GX + x, z, { h, leaf: 0x4f9a3e });
// cinta métrica a lo largo de la franja (hacia el fondo) y el cartel "90 m"
const TAPE0 = V(GX + 2.1, 0, 3.0), TAPE_L = 26;
const tape = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1), basic(0xffd23a)); tape.rotation.x = -PI / 2; tape.geometry.translate(0, -0.5, 0); tape.position.set(TAPE0.x, 0.02, TAPE0.z); scene.add(tape);
const tapeMarks = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.03), INK); m.rotation.x = -PI / 2; m.position.set(TAPE0.x, 0.025, TAPE0.z - i - 0.5); scene.add(m); return m; });
const reel = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 18), flat(0xffd23a)), 0.012); reel.rotation.x = PI / 2; reel.position.set(TAPE0.x, 0.16, TAPE0.z + 0.1); scene.add(reel);
const stake = new THREE.Group(); stake.position.set(TAPE0.x + 0.45, 0, TAPE0.z - 0.5); scene.add(stake);
{ block(stake, 0x7a4b2a, -0.03, 0.03, 0, 0.85, 0.03, -0.03, 0.008);
  const s = picture(stake, 0.62, 0.36, 0, 0.98, 0.04, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffd23a'; g.fillRect(10, 10, W - 20, H - 20);
    g.fillStyle = '#1e1428'; g.font = '800 66px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('90 m', W * 0.6, H / 2 + 4);
    g.beginPath(); g.moveTo(W * 0.15, H * 0.2); g.lineTo(W * 0.25, H * 0.48); g.lineTo(W * 0.05, H * 0.48); g.closePath(); g.fill(); g.fillRect(W * 0.13, H * 0.45, W * 0.04, H * 0.35); }, 256); }
// galleta (para comparar el tamaño)
const COOKIE = V(GX + 2.28, 0.012, 1.92);
const cookie = new THREE.Group(); cookie.position.copy(COOKIE); scene.add(cookie);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.025, 20), flat(0xe0a85a)), 0.008); b.position.y = 0.0125; cookie.add(b);
  for (const [x, z] of [[0.03, 0.02], [-0.035, 0.01], [0.0, -0.04], [-0.01, 0.045], [0.045, -0.03]]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), basic(0x5a3220)); d.position.set(x, 0.026, z); cookie.add(d); } }
// tenedor
const fork = new THREE.Group(); scene.add(fork);
{ const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), flat(0xcfd3dc)); h.position.y = -0.11; fork.add(h);
  for (const x of [-0.02, 0, 0.02]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.06, 4), flat(0xcfd3dc)); p.position.set(x, 0.02, 0); fork.add(p); }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.01), flat(0xcfd3dc)); bar.position.y = -0.005; fork.add(bar); }

// la lluvia de trozos
const DROPS = [];
const addDrop = (x, y, z, tl, opts = {}) => { const g = chunk(opts.s || 1); const r = rng(Math.round(x * 97 + z * 13 + tl * 7)); const d = { g, x, y, z, tl, dur: opts.dur || 1.15, h: opts.h || 8, ry: r() * 6, sp: 4 + r() * 6, dx: (r() - 0.5) * 0.8, ...opts }; DROPS.push(d); return d; };
// los del cuadro 0 (ya en el aire), alrededor de la mujer
const dA = addDrop(GX - 2.1, PORCH_Y + 0.05, 0.05, 0.48, { h: 2.3, dur: 0.9, s: 1.5 });
addDrop(GX - 0.45, PORCH_Y + 0.05, 0.2, 0.75, { h: 2.0, dur: 1.0, s: 1.5 });
addDrop(GX - 2.6, PORCH_Y + 0.05, -0.6, 0.3, { h: 2.4, dur: 0.85, s: 1.4 });
{ const r = rng(31); for (let i = 0; i < 18; i++) addDrop(GX - 2.6 + r() * 4.2, 0.04, 0.8 + r() * 3.0, 2.2 + r() * 3.2, { h: 9 }); }
addDrop(GX - 0.25, 0.04, 1.25, 1.05, { h: 5, dur: 1.0 });
addDrop(GX - 3.1, PORCH_Y + 0.04, -0.2, 1.6, { h: 5, dur: 1.0 });
addDrop(GX + 0.4, 0.04, 0.6, 0.2, { h: 4, dur: 0.9 });
addDrop(GX - 1.6, 0.04, 1.7, 2.3); addDrop(GX - 0.7, 0.04, 2.3, 2.9); addDrop(GX + 0.9, 0.04, 1.9, 3.3); addDrop(GX - 2.6, 0.04, 1.2, 3.7);
addDrop(GX - 0.2, 0.04, 2.0, 4.1); addDrop(GX + 1.3, 0.04, 0.9, 4.4); addDrop(GX - 1.1, 0.04, 1.0, 4.7);
const dTaste = addDrop(COOKIE.x - 0.23, 0.04, COOKIE.z - 0.02, 2.0);
{ const r = rng(7);
  for (let i = 0; i < 70; i++) { const x = GX + 0.2 + r() * 5.4, z = 3.2 - r() * 24, tl = 2.0 + r() * 9.5;
    if (Math.abs(x - TAPE0.x) < 0.15 && z < TAPE0.z) continue; if (x > 3.3 && x < 5.8 && z > 0.2 && z < 2.2) continue;
    addDrop(x, 0.04, z, tl, { s: 1.15 }); } }
// el del sombrero del vecino: se pega a la cabeza
const dHat = { g: chunk(1.1) };
// el que vuelve a caer en el loop
const dLoop = addDrop(GX - 1.9, PORCH_Y + 0.04, 0.15, 66.6, { h: 4, dur: 0.95 });

// =====================================================================================
// GABINETE (x = 40)
// =====================================================================================
surface(scene, tex.planks({ base: '#a8703f', line: '#6f4524', seed: 5 }, 8, 6), 22, 14, LX, 0, -2, true);
surface(scene, tex.stripes({ a: '#e8d9b0', b: '#dcc89a', dot: '#c9ae74' }, 8, 3), 22, 7, LX, 3.5, -3.05);
block(scene, 0x7a4b2a, LX - 11, LX + 11, 0, 0.25, -2.95, -3.05, 0.01);
// pizarra y sus dibujos
const BOARD = V(LX, 2.55, -2.97);
picture(scene, 4.1, 2.0, BOARD.x, BOARD.y, BOARD.z, (g, W, H) => { g.fillStyle = '#2f4a3a'; g.fillRect(0, 0, W, H); const r = rng(2);
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r() * W, r() * H, 30 + r() * 60, 8 + r() * 12, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = '#8a5a33'; g.lineWidth = 26; g.strokeRect(13, 13, W - 26, H - 26); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); g.strokeRect(26, 26, W - 52, H - 52);
  g.fillStyle = '#f4f1e8'; g.fillRect(W * 0.1, H - 30, 40, 10); }, 1024);
const chalk = (g, W, H, label) => { g.strokeStyle = '#f4f1e8'; g.fillStyle = '#f4f1e8'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  g.font = '800 64px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, W / 2, H * 0.1); g.translate(0, H * 0.2); };
const drawFrog = picture(scene, 1.15, 1.25, BOARD.x - 1.3, BOARD.y + 0.05, BOARD.z + 0.02, (g, W, H) => {
  chalk(g, W, H, '¿RANAS?');
  for (const [x, y] of [[0.3, 0.38], [0.42, 0.3], [0.38, 0.47], [0.52, 0.42], [0.25, 0.52], [0.47, 0.56]]) { g.beginPath(); g.arc(W * x, H * y, 22, 0, 7); g.stroke(); g.beginPath(); g.arc(W * x, H * y, 6, 0, 7); g.fill(); }
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(W * 0.6, H * (0.2 + i * 0.14)); g.bezierCurveTo(W * 0.85, H * (0.15 + i * 0.14), W * 0.95, H * (0.32 + i * 0.14), W * 0.75, H * (0.33 + i * 0.14)); g.stroke(); } }, 512);
const drawJelly = picture(scene, 1.15, 1.25, BOARD.x + 0.02, BOARD.y + 0.05, BOARD.z + 0.02, (g, W, H) => {
  chalk(g, W, H, '¿BACTERIA?');
  g.beginPath(); g.moveTo(W * 0.2, H * 0.62); g.quadraticCurveTo(W * 0.22, H * 0.25, W * 0.5, H * 0.24); g.quadraticCurveTo(W * 0.78, H * 0.25, W * 0.8, H * 0.62); g.closePath(); g.stroke();
  for (const [x, y] of [[0.38, 0.42], [0.56, 0.36], [0.6, 0.52]]) { g.beginPath(); g.arc(W * x, H * y, 10, 0, 7); g.fill(); }
  for (const [x, y] of [[0.15, 0.12], [0.5, 0.06], [0.85, 0.12]]) { g.beginPath(); g.moveTo(W * x, H * y); g.quadraticCurveTo(W * x + 18, H * y + 30, W * x, H * y + 40); g.quadraticCurveTo(W * x - 18, H * y + 30, W * x, H * y); g.stroke(); } }, 512);
const crossX = picture(scene, 1.0, 1.0, BOARD.x + 0.02, BOARD.y - 0.07, BOARD.z + 0.04, (g, W, H) => { g.strokeStyle = '#e8443a'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * 0.15, H * 0.15); g.lineTo(W * 0.85, H * 0.85); g.moveTo(W * 0.85, H * 0.15); g.lineTo(W * 0.15, H * 0.85); g.stroke(); }, 256);
const drawSpace = picture(scene, 1.2, 1.25, BOARD.x + 1.33, BOARD.y + 0.05, BOARD.z + 0.02, (g, W, H) => {
  chalk(g, W, H, '¿ESPACIO?');
  g.beginPath(); g.arc(W * 0.5, H * 0.4, W * 0.17, 0, 7); g.stroke();
  g.beginPath(); g.ellipse(W * 0.5, H * 0.42, W * 0.38, H * 0.09, -0.2, 0, 7); g.stroke();
  g.fillStyle = '#ff9aa0'; for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; const x = W * 0.5 + Math.cos(a) * W * 0.38, y = H * 0.42 + Math.sin(a) * H * 0.09 - Math.cos(a) * 12; g.beginPath(); g.ellipse(x, y, 20, 12, a, 0, 7); g.fill(); g.strokeStyle = '#f4f1e8'; g.lineWidth = 4; g.stroke(); }
  g.fillStyle = '#f4f1e8'; for (const [x, y] of [[0.12, 0.12], [0.85, 0.15], [0.15, 0.65], [0.9, 0.6]]) { g.beginPath(); g.arc(W * x, H * y, 6, 0, 7); g.fill(); } }, 512);
// ventana con sol y paraguas seco
picture(scene, 1.1, 1.4, LX + 3.05, 1.95, -2.98, (g, W, H) => { g.fillStyle = '#7fc6ee'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffe680'; g.beginPath(); g.arc(W * 0.62, H * 0.3, 38, 0, 7); g.fill();
  g.strokeStyle = '#ffe680'; g.lineWidth = 8; for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; g.beginPath(); g.moveTo(W * 0.62 + Math.cos(a) * 50, H * 0.3 + Math.sin(a) * 50); g.lineTo(W * 0.62 + Math.cos(a) * 70, H * 0.3 + Math.sin(a) * 70); g.stroke(); }
  g.fillStyle = '#7fbf5a'; g.fillRect(0, H * 0.75, W, H * 0.25);
  g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); }, 256);
const umbrella = new THREE.Group(); umbrella.position.set(LX + 3.25, 0, -2.45); scene.add(umbrella);
{ const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.45, 16), flat(0x5a6a8a)), 0.012); st.position.y = 0.225; umbrella.add(st);
  const cn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.75, 10), flat(0x2b2f3a)), 0.01); cn.rotation.x = PI; cn.position.y = 0.72; umbrella.add(cn);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 12, PI), flat(0x8a5a33)); hd.position.set(0.06, 1.12, 0); umbrella.add(hd);
  block(umbrella, 0x2b2f3a, -0.01, 0.01, 1.08, 1.13, 0.01, -0.01, 0.004); }
// estantes con frascos (izquierda) y cuadro
block(scene, 0x7a4b2a, LX - 5.6, LX - 4.4, 0, 2.6, -2.5, -2.95, 0.016);
for (const y of [0.9, 1.6, 2.3]) { block(scene, 0x9a6a3a, LX - 5.6, LX - 4.4, y, y + 0.05, -2.45, -2.95, 0.008);
  for (let i = 0; i < 3; i++) { const j = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.26, 12), new THREE.MeshLambertMaterial({ color: [0xbfe6f2, 0xd9c4ff, 0xc8f0c0][i], transparent: true, opacity: 0.8 })), 0.008); j.position.set(LX - 5.35 + i * 0.36, y + 0.18, -2.7); scene.add(j); } }
painting(scene, 1.0, 0.8, LX - 3.4, 2.6, -2.98, 4);
// mesa y microscopio
const MIC = V(LX - 3.1, 0.92, -0.95);
block(scene, 0x8a5a33, LX - 3.75, LX - 2.45, 0.82, 0.92, -0.15, -1.15, 0.016);
for (const [x, z] of [[-3.68, -0.22], [-2.52, -0.22], [-3.68, -1.08], [-2.52, -1.08]]) block(scene, 0x6a3f22, LX + x - 0.04, LX + x + 0.04, 0, 0.82, z + 0.04, z - 0.04, 0.008);
const micro = new THREE.Group(); micro.position.copy(MIC); scene.add(micro);
{ const brass = flat(0xd9a441), blk = flat(0x2b2f3a);
  block(micro, 0x2b2f3a, -0.16, 0.16, 0, 0.05, 0.14, -0.14, 0.01);
  block(micro, 0x2b2f3a, -0.04, 0.04, 0.05, 0.38, -0.06, -0.14, 0.008);
  block(micro, 0xd9a441, -0.12, 0.12, 0.17, 0.2, 0.1, -0.06, 0.008);
  const tube = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.36, 14), brass), 0.008); tube.position.set(0, 0.42, 0.0); tube.rotation.x = -0.25; micro.add(tube);
  const ep = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 12), blk), 0.006); ep.position.set(0, 0.63, -0.05); ep.rotation.x = -0.25; micro.add(ep);
  const ob = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.08, 10), blk), 0.006); ob.position.set(0, 0.23, 0.04); micro.add(ob);
  const slide = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.008, 0.06), new THREE.MeshLambertMaterial({ color: 0xdff3ff })); slide.position.set(0, 0.205, 0.02); micro.add(slide);
  const sp = new THREE.Mesh(new THREE.CircleGeometry(0.015, 10), basic(0xcf5a60)); sp.rotation.x = -PI / 2; sp.position.set(0, 0.211, 0.02); micro.add(sp); }
const EYE = V(MIC.x, MIC.y + 0.66, MIC.z - 0.05);
// la burbuja de "lo que se ve en el microscopio"
const BUB = V(LX - 3.1, 3.0, -1.8);
const bubble = new THREE.Group(); bubble.position.copy(BUB); scene.add(bubble);
{ const disc = picture(bubble, 1.8, 1.8, 0, 0, 0, (g, W, H) => { g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 2, 0, 7); g.fill();
    g.fillStyle = '#b9bec8'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 14, 0, 7); g.fill(); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 34, 0, 7); g.fill();
    const gr = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2 - 40); gr.addColorStop(0, '#fff6ec'); gr.addColorStop(1, '#f2d6d0'); g.fillStyle = gr; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 40, 0, 7); g.fill(); }, 512);
  for (const [x, y, r] of [[-0.62, -1.02, 0.09], [-0.5, -1.25, 0.06], [-0.4, -1.42, 0.04]]) { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 16), basic(0xf4ecdf)); d.position.set(x, y, 0); bubble.add(d); const o = new THREE.Mesh(new THREE.CircleGeometry(r + 0.02, 16), INK); o.position.set(x, y, -0.002); bubble.add(o); } }
const tissue = (label, x, y, paint) => { const m = picture(bubble, 0.72, 0.66, x, y, 0.01, (g, W, H) => paint(g, W, H), 512); m.renderOrder = 2; m.material.depthWrite = false;
  m.userData.l = picture(bubble, 0.72, 0.14, x, y - 0.24, 0.02, (g, W, H) => { g.font = '800 58px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1e1428'; g.strokeText(label, W / 2, H / 2 + 3); g.fillStyle = '#ffffff'; g.fillText(label, W / 2, H / 2 + 3); }, 512);
  m.userData.l.renderOrder = 3; m.userData.l.material.depthWrite = false; return m; };
const tLung = tissue('PULMÓN', -0.38, 0.27, (g, W, H) => { const r = rng(5); g.fillStyle = '#f08a98'; g.beginPath(); g.ellipse(W / 2, H * 0.38, W * 0.4, H * 0.3, 0, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.stroke();
  for (let i = 0; i < 22; i++) { g.fillStyle = '#fff0f2'; g.beginPath(); g.arc(W / 2 + (r() - 0.5) * W * 0.62, H * 0.38 + (r() - 0.5) * H * 0.42, 9 + r() * 10, 0, 7); g.fill(); g.strokeStyle = '#c8506a'; g.lineWidth = 3; g.stroke(); } });
const tMuscle = tissue('MÚSCULO', 0.38, 0.27, (g, W, H) => { g.fillStyle = '#d2404a'; g.beginPath(); g.roundRect(W * 0.1, H * 0.12, W * 0.8, H * 0.52, 40); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.stroke();
  g.strokeStyle = '#ff8a90'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(W * 0.16, H * (0.2 + i * 0.075)); g.lineTo(W * 0.84, H * (0.2 + i * 0.075)); g.stroke(); }
  g.strokeStyle = '#8a1e2a'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(W * (0.18 + i * 0.047), H * 0.16); g.lineTo(W * (0.18 + i * 0.047), H * 0.6); g.stroke(); } });
const tCart = tissue('CARTÍLAGO', 0, -0.3, (g, W, H) => { const r = rng(9); g.fillStyle = '#dfe9f2'; g.beginPath(); g.ellipse(W / 2, H * 0.38, W * 0.38, H * 0.27, 0.2, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.stroke();
  for (let i = 0; i < 12; i++) { const x = W / 2 + (r() - 0.5) * W * 0.5, y = H * 0.38 + (r() - 0.5) * H * 0.32; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, 14, 10, 0, 0, 7); g.fill(); g.strokeStyle = '#7a9ab8'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#7a6ab0'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } });
// frasco con huevos de rana y la gelatina
const frogJar = new THREE.Group(); scene.add(frogJar);
{ const gl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 16), new THREE.MeshLambertMaterial({ color: 0xcfeaf4, transparent: true, opacity: 0.55 })), 0.008); frogJar.add(gl);
  const lid = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.04, 16), flat(0xd9a441)), 0.006); lid.position.y = 0.14; frogJar.add(lid);
  const r = rng(4); for (let i = 0; i < 14; i++) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), new THREE.MeshLambertMaterial({ color: 0xe8f0e0, transparent: true, opacity: 0.9 })); e.position.set((r() - 0.5) * 0.12, -0.08 + r() * 0.15, (r() - 0.5) * 0.12); frogJar.add(e);
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), INK); d.position.copy(e.position); d.position.z += 0.02; frogJar.add(d); } }
const jelly = new THREE.Group(); scene.add(jelly);
{ const plate = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.025, 20), flat(0xf4f1e8)), 0.008); jelly.add(plate);
  const j = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 12, 0, 2 * PI, 0, PI / 2), new THREE.MeshLambertMaterial({ color: 0x5fd07a, transparent: true, opacity: 0.85 })); j.position.y = 0.012; outlined(j, 0.008); jelly.add(j); jelly.userData.j = j;
  for (const [x, z] of [[0.03, 0.05], [-0.05, 0.02], [0.02, -0.04]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 5), basic(0xd8ffd8)); b.position.set(x, 0.07, z); j.add(b); } }
const pointer = stick(0x8a5a33, 0.014);

// =====================================================================================
// MUSEO (x = 120)
// =====================================================================================
surface(scene, tex.tiles({ base: '#e9dcc0', line: '#c4b08a', seed: 8, n: 4 }, 8, 6), 20, 14, MX, 0, -2, true);
surface(scene, tex.bricks({ base: '#cfc2a6', mortar: '#b3a588', rows: 10, cols: 5, seed: 6 }, 6, 2), 20, 7, MX, 3.5, -3.05);
for (const y of [1.35, 2.15]) { block(scene, 0x7a4b2a, MX - 3.2, MX + 3.2, y, y + 0.06, -2.55, -3.0, 0.01);
  const r = rng(Math.round(y * 10)); for (let i = 0; i < 9; i++) { const x = MX - 2.9 + i * 0.72 + r() * 0.1, h = 0.22 + r() * 0.18;
    const j = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1 + r() * 0.04, 0.1 + r() * 0.04, h, 12), new THREE.MeshLambertMaterial({ color: [0xf2e6a8, 0xcfeaf4, 0xe8d0f0, 0xd8f0c8][i % 4], transparent: true, opacity: 0.85 })), 0.008); j.position.set(x, y + 0.06 + h / 2, -2.78); scene.add(j);
    const cap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 12), flat(0x5a3a22)), 0.005); cap.position.set(x, y + 0.06 + h + 0.015, -2.78); scene.add(cap); } }
painting(scene, 1.0, 0.75, MX - 2.3, 3.2, -2.98, 7); painting(scene, 1.0, 0.75, MX + 2.3, 3.2, -2.98, 5);
const PED = V(MX, 0, -0.45);
block(scene, 0xe9e2d0, PED.x - 0.32, PED.x + 0.32, 0, 0.95, PED.z + 0.32, PED.z - 0.32, 0.016);
block(scene, 0xcfc4ac, PED.x - 0.38, PED.x + 0.38, 0, 0.08, PED.z + 0.38, PED.z - 0.38, 0.012);
block(scene, 0xcfc4ac, PED.x - 0.36, PED.x + 0.36, 0.9, 0.95, PED.z + 0.36, PED.z - 0.36, 0.012);
const JAR = V(PED.x, 0.95, PED.z);
const bigJar = new THREE.Group(); bigJar.position.copy(JAR); scene.add(bigJar);
{ const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.34, 20), new THREE.MeshLambertMaterial({ color: 0xf0e2a0, transparent: true, opacity: 0.55, depthWrite: false })); liq.position.y = 0.19; bigJar.add(liq);
  const gl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.44, 20), new THREE.MeshLambertMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.32, depthWrite: false })), 0.01); gl.position.y = 0.22; bigJar.add(gl);
  const lid = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 20), flat(0x3a3a48)), 0.008); lid.position.y = 0.465; bigJar.add(lid);
  const ch = chunk(1.3); scene.remove(ch); ch.position.set(0, 0.2, 0); ch.rotation.set(0.3, 0.6, 0.2); bigJar.add(ch); bigJar.userData.ch = ch;
  const l = lbl('OLYMPIA SPRINGS', 0.34, 0.09, { bg: '#f4ecd0' }); l.position.set(0, 0.07, 0.204); bigJar.add(l); }
const jarBubbles = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), basic(0xffffff)); m.userData = { k: i / 5, x: (i - 2) * 0.05 }; bigJar.add(m); return m; });
const rope1 = new THREE.Group(); scene.add(rope1);
for (const x of [-0.9, 0.9]) { block(scene, 0xd9a441, PED.x + x - 0.03, PED.x + x + 0.03, 0, 0.75, PED.z + 0.75, PED.z + 0.69, 0.006); }
{ const r = stick(0xb8443a, 0.02); between(r, V(PED.x - 0.9, 0.7, PED.z + 0.72), V(PED.x + 0.9, 0.7, PED.z + 0.72)); }

// =====================================================================================
// CIELO (x = 200): la bandada, el globo, la granja chiquita abajo
// =====================================================================================
surface(scene, tex.grass({ base: '#8fc25a', blade: '#6fa840', light: '#a8d872', seed: 9 }, 24, 24), 90, 90, SX, 0, -30, true);
hills(scene, SX, -70, [[-25, 18, 0x7fae5a], [20, 22, 0x76a454], [0, 14, 0x8cba62]]);
sun(SX + 5, 16, -60, 1.6);
{ const farm = new THREE.Group(); farm.position.set(SX + 0.5, 0, -14); scene.add(farm);
  block(farm, 0xc48a54, -1.2, 1.2, 0, 1.4, 0.8, -0.8, 0.03); block(farm, 0x9a3a2e, -1.35, 1.35, 1.4, 1.6, 0.95, -0.95, 0.03);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(4, 16), basic(0x7fb04e)); strip.rotation.x = -PI / 2; strip.position.set(2.8, 0.01, -2); farm.add(strip);
  const r = rng(12); for (let i = 0; i < 50; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.09, 6), basic(0xcf5a60)); d.rotation.x = -PI / 2; d.position.set(1.2 + r() * 3.2, 0.02, 4 - r() * 14); farm.add(d); }
  for (const [x, z] of [[-3, 1], [-4, -2], [6, 0], [7, -4]]) k.tree(SX + 0.5 + x, -14 + z, { h: 3.2, leaf: 0x4f9a3e }); }
// buitres (cabeza roja pelada, cuerpo negro, alas largas): de frente a la cámara, con las alas dibujadas
const WING_MAT = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, alphaTest: 0.1, map: canvasTex(512, 220, (g, W, H) => {
  // raíz a la izquierda, punta (los "dedos") a la derecha; borde de ataque arriba, plumas plateadas abajo
  const path = () => { g.beginPath(); g.moveTo(8, 40); g.quadraticCurveTo(200, 18, 380, 36); g.lineTo(500, 50);
    for (let i = 0; i < 5; i++) { const y = 62 + i * 26; g.lineTo(506 - i * 6, y); g.lineTo(440 - i * 8, y + 10); }
    g.lineTo(330, 196); g.quadraticCurveTo(160, 214, 8, 180); g.closePath(); };
  path(); g.fillStyle = '#b9b2bc'; g.fill();
  g.save(); path(); g.clip(); g.fillStyle = '#33262c'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 70); g.quadraticCurveTo(250, 140, 0, 120); g.fill();
  g.strokeStyle = '#8a8290'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(40 + i * 40, 130 + i * 2); g.lineTo(30 + i * 40, 200); g.stroke(); } g.restore();
  path(); g.strokeStyle = '#1e1428'; g.lineWidth = 9; g.lineJoin = 'round'; g.stroke(); }) });
function makeVulture(s = 0.75) {
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; g.scale.setScalar(s); scene.add(g);
  const dark = flat(0x3a2a30), wingM = flat(0x2e2226), tipM = flat(0x9a9098);
  const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.42, 6, 14), dark), 0.02); body.rotation.z = PI / 2; g.add(body);
  const ruff = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), flat(0x2a1e22)), 0.014); ruff.position.set(0.34, 0.05, 0); g.add(ruff);
  const head = new THREE.Group(); head.position.set(0.48, 0.1, 0); g.add(head);
  head.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), flat(0xd0574a)), 0.014));
  const beak = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 8), flat(0xf0e2c8)), 0.008); beak.rotation.z = -PI / 2 - 0.6; beak.position.set(0.11, -0.04, 0); head.add(beak);
  for (const sz of [-1, 1]) { const e = new THREE.Group(); e.position.set(0.085, 0.035, sz * 0.05); e.rotation.y = PI / 2 + sz * 0.35; head.add(e);
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.034, 12), basic(0xffffff)); e.add(w); const o = new THREE.Mesh(new THREE.CircleGeometry(0.043, 12), INK); o.position.z = -0.002; e.add(o);
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.016, 10), INK); p.position.set(0, -0.004, 0.002); e.add(p); e.userData.p = p; }
  const tail = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.22), wingM), 0.01); tail.position.set(-0.44, 0, 0); g.add(tail);
  const wings = [-1, 1].map(sz => { const piv = new THREE.Group(); piv.position.set(0.0, 0.04, sz * 0.13); g.add(piv);
    const geo = new THREE.PlaneGeometry(1.1, 0.46); geo.translate(0.55, 0, 0);
    const w = new THREE.Mesh(geo, WING_MAT); const ax = V(0, 0, sz), ay = V(1, 0, 0), az = V(0, 0, 0).crossVectors(ax, ay);
    w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax, ay, az)); piv.add(w);
    piv.userData.sz = sz; return piv; });
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return { g, wings, head };
}
const flapV = (v, t, sp = 7, amp = 0.35, k0 = 0) => v.wings.forEach(w => { w.rotation.x = -w.userData.sz * amp * Math.sin(t * sp + k0); });
const vults = Array.from({ length: 7 }, () => makeVulture(0.75));
const vLoop = makeVulture(0.8);
const bundles = Array.from({ length: 7 }, () => { const g = new THREE.Group(); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), flat(0xb0565a)), 0.01); b.scale.set(1.2, 0.8, 1); g.add(b);
  const b2 = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), flat(0xcf6a6a)), 0.008); b2.position.set(0.07, 0.03, 0.02); g.add(b2); g.visible = false; return g; });
const V0 = t => V(SX - 0.55 + 0.12 * (t - c[13]), 7.2 + 0.9 * prog(t, T.devuelve + 0.1, T.devuelve + 0.9) + 0.08 * Math.sin(t * 2), 1.2);
const DROPT = [T.devuelve + 0.05, ...Array.from({ length: 6 }, (_, i) => T.toda - 0.1 + i * 0.2)];
/** Posición de cada buitre (el 0 planea cerca de la cámara; los otros 6 dan vueltas atrás). */
function vultPos(i, t, out = V(0, 0, 0)) {
  if (i === 0) return out.copy(V0(t));
  const a = t * 0.32 + i * 2 * PI / 6, rise = 0.7 * prog(t, DROPT[i] + 0.05, DROPT[i] + 0.7);
  return out.set(SX + 0.4 + 2.7 * Math.cos(a), 7.6 + rise + 0.25 * Math.sin(t * 0.9 + i), -2.6 + 1.5 * Math.sin(a));
}
// el globo
const BAL = V(SX + 4.6, 5.2, -1.4);
const balloon = new THREE.Group(); balloon.position.copy(BAL); scene.add(balloon);
{ const stripes = canvasTex(256, 128, (g, W, H) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffd23a' : '#e8443a'; g.fillRect(i * W / 8, 0, W / 8 + 1, H); } });
  const env = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 20), flat(0xffffff, { map: stripes })), 0.03); env.scale.y = 1.15; env.position.y = 1.75; balloon.add(env);
  const neck = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.3, 16), flat(0xe8443a)), 0.012); neck.position.y = 0.72; balloon.add(neck);
  block(balloon, 0xa8743f, -0.28, 0.28, 0, 0.36, 0.24, -0.24, 0.016);
  for (const y of [0.1, 0.24]) block(balloon, 0x8a5a33, -0.29, 0.29, y, y + 0.03, 0.25, -0.25, 0.004);
  for (const [x, z] of [[-0.26, 0.22], [0.26, 0.22], [-0.26, -0.22], [0.26, -0.22]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.44, 5), INK); r.position.set(x, 0.58, z); balloon.add(r); } }
const bags = Array.from({ length: 4 }, (_, i) => { const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.17, 0.1), flat(0xc9a46a)), 0.01); scene.add(b);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.025, 0.105), INK); tie.position.y = 0.05; b.add(tie); b.userData = { ox: [-0.36, 0.36, -0.36, 0.36][i], oz: [0.12, 0.12, -0.1, -0.1][i], td: T.bolsas + 0.05 + i * 0.18 }; return b; });
const balRise = t => 1.3 * prog(t, T.bolsas + 0.3, T.subir + 0.6);

// =====================================================================================
// PERSONAJES
// =====================================================================================
const woman = makeToon({ shirt: 0x3f9a5a, skin: 0xf2c9a0, hair: 0x6a3a22, detail: ['apron', 'collar'], trim: 0xf4f1e8 }); scene.add(woman.root);
{ const bun = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), flat(0x6a3a22)), 0.012); bun.position.set(0, 0.24, -0.2); woman.head.add(bun); }
const neigh = makeToon({ shirt: 0x8a5a33, skin: 0xf0c296, hair: 0x3a2618, hat: { type: 'boater', color: 0xe8cf7a, band: 0x8a3a2a }, detail: ['belt', 'buttons'] }); scene.add(neigh.root);
const man1 = makeToon({ shirt: 0x3a6fc0, skin: 0xe8b88a, hair: 0x2b2118, mustache: true, hat: { type: 'fedora', color: 0x4a3a2a, band: 0x1e1428 }, detail: ['collar', 'belt'], trim: 0xf4f1e8 }); scene.add(man1.root);
const man2 = makeToon({ shirt: 0x2f5aa8, skin: 0xf2c9a0, hair: 0xb8562a, detail: ['stripes', 'belt'] }); scene.add(man2.root);
const chem = makeToon({ shirt: 0x7a4fb0, skin: 0xf0c296, hair: 0xb9bec8, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(chem.root);
const exp2 = makeToon({ shirt: 0x2f9a9a, skin: 0xb07a52, hair: 0x1b1410, detail: ['collar', 'tie'], trim: 0xffffff }); scene.add(exp2.root);
const humor = makeToon({ shirt: 0xc8443a, skin: 0xf2c9a0, hair: 0x2b2118, mustache: true, hat: { type: 'top', color: 0x1e1428, band: 0xc8443a }, detail: ['buttons', 'belt'] }); scene.add(humor.root);
const doc = makeToon({ shirt: 0x7a7f8a, skin: 0xe8b88a, hair: 0x4a3a2a, mustache: true, hat: { type: 'bowler', color: 0x2b2f3a }, detail: ['collar', 'tie'], trim: 0xffffff }); scene.add(doc.root);
const H = { w: V(0, 0, 0), n: V(0, 0, 0), m1: V(0, 0, 0), m2: V(0, 0, 0), ch: V(0, 0, 0), e2: V(0, 0, 0), hu: V(0, 0, 0), d: V(0, 0, 0) };
const CAM = V(0, 1.5, 9);

const WX = GX - 1.62, WZ = -0.42;
function poseWoman(t) {
  if (!inGranja(t)) { woman.root.visible = false; return; }
  woman.root.visible = true;
  const loop = t >= c[19];
  const stir = t < dA.tl + 0.02 || (loop && t < T.pronostico - 0.1);
  let p;
  if (stir) {
    const a = t * 4.2;
    tmp.set(POT.x + 0.13 * Math.cos(a), POT.y + 0.98, POT.z + 0.13 * Math.sin(a));
    p = { x: WX, y: PORCH_Y, z: WZ, face: 0.35, squash: breathe(t), handR: tmp.clone(), wR: 1, handL: tmp.clone().add(tmp2.set(-0.06, -0.14, 0.04)), wL: 1, lean: 0.06,
      look: loop ? (t < c[19] + 0.4 ? V(POT.x, 0.7, POT.z) : CAM) : V(POT.x + 1.2, 0.9, POT.z + 3), mood: loop ? 'happy' : 'neutral' };
  } else {
    const up = (t >= T.cielo0 - 0.1 && t < c[3]) || (t >= c[17] && t < c[18]) || t >= T.pronostico - 0.1;
    const visor = t < c[3] ? win(t, T.cielo0 - 0.1, c[3] + 0.3, 0.25) : t < c[18] ? win(t, c[17], c[18] + 0.3, 0.25) : win(t, T.pronostico - 0.1, END + 1, 0.25);
    const shake = t >= T.bandada17 - 0.2 && t < c[18] ? Math.sin((t - T.bandada17) * 14) * 0.35 * win(t, T.bandada17 - 0.2, T.explic + 0.4, 0.15) : 0;
    p = { x: WX, y: PORCH_Y + hop(t, dA.tl, 0.14), z: WZ, face: 0.25, squash: settle(t, dA.tl + 0.4, 0.14) * breathe(t),
      handR: V(WX + 0.2, PORCH_Y + 1.62, WZ + 0.22), wR: visor, handL: t < T.cielo0 ? V(WX - 0.42, PORCH_Y + 1.5, WZ + 0.1) : V(WX - 0.3, PORCH_Y + 0.95, WZ + 0.3), wL: t < T.cielo0 ? win(t, dA.tl, T.cielo0, 0.15) : 0.5,
      look: up ? V(WX + 0.5 + shake * 3, 7, WZ + 3) : V(dA.x, 0.3, dA.z), tilt: shake * 0.4,
      ...moodAt(t, loop ? [[0, 'happy'], [T.pronostico, 'sly']] : [[0, 'neutral'], [dA.tl, 'surprised'], [T.cielo0 + 0.6, 'worried'], [c[17], 'worried'], [T.bandada17, 'neutral']]) };
  }
  P(woman, p, t, 0.3); woman.head.getWorldPosition(H.w);
  if (stir) { woman.hand(1, hv); paddle.visible = true; between(paddle, tmp2.set(POT.x + 0.06 * Math.cos(t * 4.2), POT.y + 0.36, POT.z + 0.06 * Math.sin(t * 4.2)), tmp3.copy(hv).add(V(0, 0.2, 0))); }
  else { paddle.visible = true; between(paddle, tmp2.set(POT.x + 0.05, POT.y + 0.36, POT.z), tmp3.set(POT.x + 0.2, POT.y + 1.2, POT.z + 0.08)); }
}
const NX = GX + 4.75, NZ = 1.25;
function poseNeigh(t) {
  if (t >= c[18] && t < c[19]) {                                   // museo
    const X1 = MX + 0.78, Z1 = -0.05, t1 = c[18] + 1.0;
    let p;
    if (t < t1) p = { ...go(t, c[18] - 0.1, t1, MX + 2.6, X1, 0.46), z: Z1 };
    else { const bend = win(t, T.guarda - 0.1, T.museo - 0.05, 0.25);
      p = { x: X1, z: Z1, face: lerp(-0.25, -0.9, bend), squash: settle(t, t1, 0.1) * breathe(t, 2), lean: 0.1 * bend, crouch: 0.2 * bend, y: hop(t, T.museo, 0.15),
        look: bend > 0.5 ? V(JAR.x, JAR.y + 0.2, JAR.z) : CAM, handL: V(X1 - 0.12, 1.08, Z1 + 0.28), wL: bend, handR: t > T.museo ? V(X1 + 0.15, 1.62, Z1 + 0.1) : null, wR: t > T.museo ? win(t, T.museo, END, 0.15) : 0,
        ...moodAt(t, [[0, 'neutral'], [T.guarda, 'worried'], [T.museo, 'surprised']]) }; }
    neigh.root.visible = true; P(neigh, p, t, 2.1); neigh.head.getWorldPosition(H.n); return;
  }
  if (!inGranja(t)) { neigh.root.visible = false; return; }
  neigh.root.visible = true;
  const laugh = t >= T.burla - 0.2 && t < T.sol + 0.15;
  const p = { x: NX, z: NZ, face: -0.2, squash: settle(t, T.sol + 0.2, 0.16) * breathe(t, 2), y: hop(t, T.sol + 0.18, 0.12) + (laugh ? 0.03 * Math.abs(Math.sin(t * 12)) : 0),
    handR: laugh && t > T.carne2 ? V(NX + 0.32, 1.62, NZ + 0.05) : V(NX + 0.45, 0.95, NZ - 0.35), wR: laugh && t > T.carne2 ? 1 : 0.7,
    handL: laugh ? talk(t, NX, NZ, -1, 1) : V(NX - 0.3, 0.9, NZ + 0.2), wL: laugh ? 0.8 : 0.3,
    look: t >= c[17] && t < c[18] ? V(NX - 0.5, 8, NZ + 2) : CAM, lean: laugh ? -0.08 : 0,
    ...moodAt(t, [[0, 'neutral'], [T.burla - 0.2, 'happy'], [T.sol + 0.2, 'surprised'], [T.sol + 1.0, 'angry'], [c[17], 'worried'], [T.explic, 'sly']]) };
  P(neigh, p, t, 2.1); neigh.head.getWorldPosition(H.n);
}
const M1 = V(GX + 1.75, 0, 2.02), M2 = V(GX + 2.85, 0, 1.78);
function poseMen(t) {
  const on = inGranja(t) && t >= c[4] - 0.2 && !(t >= c[19]);
  man1.root.visible = man2.root.visible = on; fork.visible = false;
  if (!on) return;
  const t1 = c[4] + 1.1;
  let p1, p2;
  const sky = t >= c[6] && t < c[7], shrug = t >= c[17] && t < c[18];
  if (t < t1) { p1 = { ...go(t, c[4] - 0.2, t1, M1.x + 2.8, M1.x, 0.5), z: M1.z }; p2 = { ...go(t, c[4], t1 + 0.15, M2.x + 2.4, M2.x, 0.5), z: M2.z }; }
  else {
    const taste = prog(t, T.tonto + 0.25, T.probaron + 0.05), chew = t > T.probaron + 0.2 && t < c[6];
    const crouch = win(t, T.valiente - 0.1, T.tonto + 0.35, 0.3);
    tmp.set(lerp(M1.x + 0.3, M1.x + 0.2, taste), lerp(0.4, 1.1, taste), lerp(M1.z + 0.15, M1.z + 0.34, taste));
    const shrugK = shrug ? win(t, c[17] + 0.1, c[18] + 0.3, 0.25) : 0;
    p1 = { x: M1.x, z: M1.z, face: shrug ? 0 : 0.15, squash: settle(t, t1, 0.1) * breathe(t, 1), crouch: crouch * 0.9, lean: crouch * 0.1, y: hop(t, T.carnero, 0.1),
      handR: shrug ? V(M1.x + 0.42, 1.25, M1.z + 0.2) : t < c[6] ? tmp.clone() : null, wR: shrug ? shrugK : t < c[6] ? win(t, T.valiente - 0.1, c[6], 0.25) : 0,
      handL: shrug ? V(M1.x - 0.42, 1.25, M1.z + 0.2) : null, wL: shrugK,
      look: sky || shrug ? V(M1.x, 8, M1.z + 2) : crouch > 0.3 ? V(dTaste.x, 0, dTaste.z) : CAM,
      ...moodAt(t, [[0, 'neutral'], [T.tonto - 0.3, 'effort'], [T.probaron + 0.25, 'surprised'], [T.carnero - 0.1, 'happy'], [c[6], 'surprised'], [c[17], 'worried']]) };
    if (chew && t > T.carnero - 0.1 && t < c[6]) p1.mood2 = Math.sin(t * 16) > 0 ? 'happy' : 'neutral', p1.mix = 1;
    p2 = { x: M2.x, z: M2.z, face: shrug ? -0.05 : -0.2, squash: settle(t, t1 + 0.15, 0.1) * breathe(t, 4), y: hop(t, T.venado, 0.1),
      handL: shrug ? V(M2.x - 0.42, 1.25, M2.z + 0.2) : V(M2.x - 0.12, 1.5, M2.z + 0.22), wL: shrug ? win(t, c[17] + 0.15, c[18] + 0.3, 0.25) : win(t, T.tonto - 0.2, T.venado + 0.6, 0.2),
      handR: shrug ? V(M2.x + 0.42, 1.25, M2.z + 0.2) : talk(t, M2.x, M2.z, 1, 3), wR: shrug ? win(t, c[17] + 0.15, c[18] + 0.3, 0.25) : t > T.venado - 0.2 && t < c[6] ? 0.8 : 0,
      look: sky || shrug ? V(M2.x, 8, M2.z + 2) : t < T.venado - 0.2 ? V(M1.x, 1.2, M1.z) : CAM,
      ...moodAt(t, [[0, 'neutral'], [T.tonto - 0.2, 'worried'], [T.venado, 'sly'], [c[6], 'surprised'], [c[17], 'worried']]) };
  }
  P(man1, p1, t, 1.3); P(man2, p2, t, 4.4); man1.head.getWorldPosition(H.m1); man2.head.getWorldPosition(H.m2);
  if (t >= T.valiente && t < c[6]) { man1.hand(1, hv); fork.visible = true; fork.position.copy(hv).add(tmp2.set(0.0, 0.08, 0.04)); fork.rotation.set(0, 0, -0.3); }
}
function poseLab(t) {
  const on = t >= c[7] - 0.1 && t < c[17];
  for (const tn of [chem, exp2, humor, doc]) tn.root.visible = on;
  frogJar.visible = jelly.visible = pointer.visible = on;
  if (!on) return;
  // químico (violeta) con el frasco
  { const X = LX - 1.25, Z = -0.55, act = t >= c[7] && t < c[8];
    const p = { x: X, z: Z, face: act ? 0.1 : 0.35, squash: breathe(t, 1), y: hop(t, T.huevos - 0.05, 0.12),
      handR: V(X + 0.28, 1.12 + 0.06 * win(t, T.huevos - 0.2, c[8], 0.2), Z + 0.34), wR: 1, handL: act && t > T.levantados - 0.2 ? V(X - 0.5, 1.75, Z - 0.2) : talk(t, X, Z, -1, 2), wL: act ? 0.9 : 0.3,
      look: act ? (t > T.levantados - 0.2 && t < T.levantados + 0.6 ? V(X - 0.4, 2.6, BOARD.z) : CAM) : t >= c[8] && t < c[11] ? H.e2.clone() : CAM,
      ...moodAt(t, [[0, 'neutral'], [T.huevos - 0.1, 'happy'], [c[8], 'neutral'], [T.llovido, 'surprised'], [c[10], 'neutral'], [T.broma, 'happy'], [c[12], 'surprised']]) };
    P(chem, p, t, 0.7); chem.hand(1, hv); frogJar.position.copy(hv).add(tmp2.set(0.04, 0.05, 0.06)); chem.head.getWorldPosition(H.ch); }
  // experto 2 (verde agua) con la gelatina
  { const X = LX + 0.08, Z = -0.45, act = t >= c[8] && t < c[10];
    const toWin = t >= c[9] && t < c[10];
    const p = { x: X, z: Z, face: toWin ? 0.7 : act ? 0 : -0.1, squash: breathe(t, 3), y: hop(t, T.gelatina - 0.05, 0.12),
      handR: V(X + 0.2, 1.1, Z + 0.36), wR: 1, handL: V(X - 0.2, 1.1, Z + 0.36), wL: 1,
      look: toWin ? V(LX + 3.05, 1.9, -2.9) : act ? CAM : H.hu.clone(),
      ...moodAt(t, [[0, 'neutral'], [T.bacteria, 'sly'], [T.gelatina, 'happy'], [c[9] + 0.2, 'worried'], [T.llovido, 'surprised'], [c[10] + 0.3, 'neutral'], [T.broma, 'happy']]) };
    P(exp2, p, t, 2.2); exp2.hand(0, tmp); exp2.hand(1, tmp2); jelly.position.copy(tmp).add(tmp2).multiplyScalar(0.5).add(tmp3.set(0, 0.03, 0.04)); exp2.head.getWorldPosition(H.e2);
    const wob = 1 + 0.18 * Math.sin(t * 15) * (0.3 + win(t, T.gelatina - 0.3, c[9] + 0.3, 0.2)); jelly.userData.j.scale.set(1 / Math.sqrt(wob), wob, 1 / Math.sqrt(wob)); }
  // humorista (rojo, galera) con el puntero
  { const X = LX + 1.4, Z = -0.55, act = t >= c[10] && t < c[11], point = act && t > T.cinturon - 0.3;
    const p = { x: X, z: Z, face: act ? -0.05 : -0.3, squash: breathe(t, 5) * settle(t, c[10] + 0.1, 0.1), y: hop(t, T.broma - 0.05, 0.14) + (act && t > T.broma ? 0.025 * Math.abs(Math.sin(t * 13)) : 0),
      handR: point ? V(X + 0.42, 1.45, Z + 0.1) : V(X + 0.3, 1.05, Z + 0.3), wR: 1, handL: talk(t, X, Z, -1, 4), wL: act ? 0.8 : 0.3,
      look: point && t < T.espacio ? V(X, 2.7, BOARD.z) : act ? CAM : t >= c[11] ? V(LX - 3.1, 1.6, -0.6) : CAM,
      ...moodAt(t, [[0, 'neutral'], [T.humorista - 0.1, 'happy'], [c[11], 'neutral'], [c[12], 'surprised']]) };
    P(humor, p, t, 3.3); humor.hand(1, hv); humor.head.getWorldPosition(H.hu);
    between(pointer, hv, tmp2.copy(hv).add(point ? tmp3.set(0.1, 1.0, -0.6) : tmp3.set(0.05, 0.75, 0.05))); }
  // médico (gris) en el microscopio
  { const peek = t >= T.pasaron - 0.3 && t < c[13] + 0.3 ? win(t, T.pasaron - 0.3, c[13] + 0.3, 0.3) : 0;
    const X = LX - 3.1 - 0.62 * (1 - peek), Z = -1.55;
    const up = t >= T.miro - 0.15;
    const p = { x: X, z: Z, face: 0.15, squash: breathe(t, 6), lean: 0.32 * peek, crouch: 0.15 * peek, y: hop(t, T.arriba13, 0.12),
      handR: V(X + 0.28, 0.98, Z + 0.4), wR: peek, handL: up ? V(X - 0.12, 1.65, Z + 0.05) : V(X - 0.28, 0.98, Z + 0.4), wL: up ? win(t, T.miro - 0.15, END, 0.25) : peek,
      look: peek > 0.5 ? EYE.clone() : up ? V(X + 0.2, 6, Z + 1.5) : t >= c[12] ? BUB.clone() : CAM,
      ...moodAt(t, [[0, 'neutral'], [T.pasaron, 'sly'], [c[12] + 0.3, 'surprised'], [c[13], 'sly'], [T.arriba13, 'surprised']]) };
    P(doc, p, t, 5.5); doc.head.getWorldPosition(H.d); }
}

// =====================================================================================
// SIGNOS
// =====================================================================================
const gBangW = k.glyph('!', '#ffd23a', 0.45), gBangN = k.glyph('!', '#ffd23a', 0.45), gQ1 = k.glyph('?', '#ffd23a', 0.42), gQ2 = k.glyph('?', '#ffd23a', 0.42), gQW = k.glyph('?', '#ffd23a', 0.42), gQN = k.glyph('?', '#ffd23a', 0.42);
const gBangD = k.glyph('!', '#ffd23a', 0.45), gQE = k.glyph('?', '#ffd23a', 0.42), gBangV = k.glyph('!', '#ffd23a', 0.32), gBangN2 = k.glyph('!', '#ffd23a', 0.45);
const gJa = [k.glyph('JA', '#ffd23a', 0.36), k.glyph('JA', '#ffd23a', 0.36)];
const gSpark = Array.from({ length: 3 }, () => k.glyph('✦', '#fff1a8', 0.5));
const gVb = Array.from({ length: 6 }, () => k.glyph('!', '#ffd23a', 0.28));

// =====================================================================================
// CUADRO
// =====================================================================================
function frame(t) {
  poseWoman(t); poseNeigh(t); poseMen(t); poseLab(t);

  // trozos que caen
  for (const d of DROPS) {
    const ts = d.tl - d.dur;
    if (t < ts) { d.g.visible = false; continue; }
    d.g.visible = true;
    if (d === dTaste && t >= T.tonto - 0.2 && t < c[6]) { man1.hand(1, hv); const u = lin(t, T.tonto - 0.2, T.tonto + 0.15); d.g.position.set(lerp(d.x, hv.x, u), lerp(d.y, hv.y + 0.16, u), lerp(d.z, hv.z + 0.04, u)); if (t > T.probaron + 0.25) d.g.visible = false; continue; }
    if (d === dTaste && t >= c[6]) { d.g.visible = false; continue; }
    if (t < d.tl) { const u = lin(t, ts, d.tl); d.g.position.set(d.x + d.dx * (1 - u), d.y + d.h * (1 - u * u), d.z); d.g.rotation.set(t * d.sp, d.ry + t * d.sp * 0.7, 0); }
    else { d.g.position.set(d.x, d.y + hop(t, d.tl, 0.07, 0.25), d.z); d.g.rotation.set(0, d.ry, 0); }
  }
  // el del sombrero
  { const ts = T.sol + 0.18 - 0.75;
    dHat.g.visible = inGranja(t) && t >= ts && !(t >= c[19]);
    if (dHat.g.visible) { neigh.headTop(tmp); if (t < T.sol + 0.18) { const u = lin(t, ts, T.sol + 0.18); dHat.g.position.set(tmp.x, tmp.y - 0.03 + 4 * (1 - u * u), tmp.z); dHat.g.rotation.set(t * 6, t * 4, 0); }
      else { dHat.g.position.set(tmp.x + 0.03, tmp.y - 0.03, tmp.z); dHat.g.rotation.set(0.2, 0.4, 0.1); } } }
  // olla: burbujas y vapor
  soapBubbles.forEach(m => { const d = m.userData, u = (t * 1.6 + d.k) % 1; m.position.set(Math.cos(d.a + t) * d.r, 0.53, Math.sin(d.a + t) * d.r); m.scale.setScalar(0.3 + 0.9 * Math.sin(PI * u)); });
  steam.forEach(m => { const d = m.userData, u = (t * 0.55 + d.k) % 1; m.position.set(0.08 * Math.sin(t * 2 + d.k * 9), 0.6 + 0.9 * u, 0.05 * Math.cos(t + d.k * 5)); m.scale.setScalar(0.6 + 1.2 * u); m.material.opacity = 0.55 * (1 - u); });
  // cinta métrica y cartel
  { const u = prog(t, T.minutos - 0.3, T.noventa + 0.2); tape.scale.set(1, Math.max(TAPE_L * u, 0.01), 1); tapeMarks.forEach((m, i) => m.visible = i + 0.5 < TAPE_L * u); reel.rotation.y = -u * 30; reel.visible = t < c[2];
    S(stake, t < c[1] - 0.2 || t > c[2] ? 0 : back(lin(t, T.franja - 0.1, T.franja + 0.25))); }
  S(cookie, t < c[3] ? 0 : back(lin(t, T.galleta - 0.25, T.galleta + 0.05)));
  // gabinete: dibujos de la pizarra, la cruz, la burbuja del microscopio
  S(drawFrog, back(lin(t, T.huevos - 0.2, T.huevos + 0.1)));
  S(drawJelly, back(lin(t, T.bacteria - 0.2, T.bacteria + 0.1)));
  S(crossX, back(lin(t, T.llovido - 0.05, T.llovido + 0.2)));
  S(drawSpace, back(lin(t, T.cinturon - 0.25, T.cinturon + 0.05)));
  S(bubble, back(lin(t, c[12] - 0.05, c[12] + 0.3)) * (1 - prog(t, c[13] - 0.15, c[13] + 0.1)) * (1 + 0.015 * Math.sin(t * 3)));
  [tLung, tMuscle, tCart].forEach((m, i) => { S(m, back(lin(t, T.carne12 - 0.1 + 0.15 * i, T.carne12 + 0.2 + 0.15 * i))); });
  S(tLung.userData.l, back(lin(t, T.pulmon - 0.2, T.pulmon + 0.1))); S(tMuscle.userData.l, back(lin(t, T.musculo - 0.2, T.musculo + 0.1))); S(tCart.userData.l, back(lin(t, T.cartilago - 0.2, T.cartilago + 0.1)));
  tLung.rotation.z = 0.04 * Math.sin(t * 2); tMuscle.rotation.z = 0.04 * Math.sin(t * 2 + 1); tCart.rotation.z = 0.04 * Math.sin(t * 2 + 2);
  // museo
  jarBubbles.forEach(m => { const u = (t * 0.4 + m.userData.k) % 1; m.position.set(m.userData.x, 0.05 + 0.32 * u, 0.06); });
  bigJar.userData.ch.rotation.y = 0.6 + 0.15 * Math.sin(t * 0.8); bigJar.userData.ch.position.y = 0.2 + 0.015 * Math.sin(t * 1.3);
  // cielo: la bandada
  vults.forEach((v, i) => {
    const pos = vultPos(i, t);
    if (i === 0) v.g.rotation.set(0.08 * Math.sin(t * 1.5), -PI / 2 + 0.15 * Math.sin(t * 0.7), 0.55);
    else { const a = t * 0.32 + i * 2 * PI / 6; v.g.rotation.set(0.18 * Math.sin(t * 1.1 + i), -PI / 2 + 0.55 * Math.sin(a), 0.4); }
    v.g.position.copy(pos); v.g.visible = i === 0 || !(t >= c[15] && t < c[16]);
    const scared = i === 0 ? win(t, T.asusta - 0.1, T.devuelve + 0.9, 0.15) : win(t, DROPT[i] - 0.2, DROPT[i] + 0.6, 0.15);
    flapV(v, t, 7 + 9 * scared, 0.32 + 0.25 * scared, i);
    v.head.rotation.z = 0.1 * Math.sin(t * 3 + i) - (i === 0 ? 0.3 * win(t, T.devuelve - 0.05, T.devuelve + 0.4, 0.1) : 0);
    // bulto que cae
    const b = bundles[i], td = DROPT[i];
    b.visible = t >= td && t < td + 1.6;
    if (b.visible) { const u = t - td, p0 = vultPos(i, td, tmp2); b.position.set(p0.x + 0.3 * u, p0.y - 0.15 - 4.9 * u * u, p0.z + 0.1 * u); b.rotation.set(u * 5, u * 3, 0); }
  });
  // vLoop: cruza el cielo de la granja al final
  { const on = t >= T.pronostico - 0.3; vLoop.g.visible = on; if (on) { const u = lin(t, T.pronostico - 0.3, END + 0.4); vLoop.g.position.set(GX - 4.2 + 6.8 * u, 6.0 + 0.3 * Math.sin(t * 1.5), -5.6); vLoop.g.rotation.set(0.15, -0.8, 0.3); flapV(vLoop, t, 6, 0.35); } }
  // globo
  { balloon.position.set(BAL.x + 0.05 * Math.sin(t * 0.7), BAL.y + balRise(t) + 0.06 * Math.sin(t * 1.2), BAL.z); balloon.rotation.y = 0.1 * Math.sin(t * 0.5);
    bags.forEach(b => { const d = b.userData, u = Math.max(0, t - d.td);
      if (u <= 0) b.position.set(balloon.position.x + d.ox, balloon.position.y + 0.12 + 0.02 * Math.sin(t * 3 + d.ox), balloon.position.z + d.oz);
      else b.position.set(BAL.x + d.ox * 1.2, BAL.y + balRise(d.td) + 0.12 - 4.9 * u * u, BAL.z + d.oz);
      b.visible = u < 1.4; b.rotation.set(u * 3, 0, u * 2 * Math.sign(d.ox)); }); }

  // signos
  k.glyphAt(gBangW, H.w, -0.42, 0.22, inGranja(t) && t < c[1] ? popIn(t, dA.tl + 0.02, T.cielo0) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(gQW, H.w, 0.42, 0.24, t >= c[17] && t < c[18] ? popIn(t, T.bandada17 - 0.1, c[18] + 0.1) : 0, 0.12 * Math.sin(t * 5));
  gJa.forEach((m, i) => { const u = ((t - T.burla) * 1.3 + i * 0.5) % 1; k.glyphAt(m, H.n, 0.45 + 0.12 * i, 0.1 + 0.3 * u, t > T.burla && t < T.sol - 0.05 ? Math.sin(PI * u) : 0, 0.2 * (i ? 1 : -1)); });
  k.glyphAt(gBangN, H.n, -0.45, 0.25, inGranja(t) && t < c[3] ? popIn(t, T.sol + 0.2, c[3] - 0.05) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(gQN, H.n, -0.45, 0.25, t >= c[17] && t < c[18] ? popIn(t, T.explic - 0.3, c[18] + 0.1) : 0, 0.12 * Math.sin(t * 5));
  k.glyphAt(gBangN2, H.n, -0.42, 0.25, t >= c[18] && t < c[19] ? popIn(t, T.museo, c[19] + 0.1) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(gQ1, H.m1, 0.05, 0.5, t >= c[17] && t < c[18] ? popIn(t, c[17] + 0.2, c[18] + 0.1) : 0, 0.12 * Math.sin(t * 5));
  k.glyphAt(gQ2, H.m2, (t >= c[17] && t < c[18]) ? -0.05 : 0.42, (t >= c[17] && t < c[18]) ? 0.5 : 0.2, (t >= c[17] && t < c[18]) ? popIn(t, c[17] + 0.35, c[18] + 0.1) : (t >= c[4] && t < c[5]) ? popIn(t, T.tonto, c[5]) : 0, 0.12 * Math.sin(t * 5));
  k.glyphAt(gQE, H.e2, 0.42, 0.24, t >= c[9] && t < c[10] ? popIn(t, T.llovido - 0.3, c[10] + 0.1) : 0, 0.12 * Math.sin(t * 5));
  k.glyphAt(gBangD, H.d, 0.42, 0.24, t >= c[13] && t < T.buitres + 0.3 ? popIn(t, T.arriba13, T.buitres + 0.3) : t >= c[12] && t < c[13] ? popIn(t, c[12] + 0.3, c[13]) : 0, 0.1 * Math.sin(t * 8));
  { const v0 = vults[0], hp = v0.head.getWorldPosition(tmp3); k.glyphAt(gBangV, hp, 0.15, 0.32, t >= c[14] && t < c[15] ? popIn(t, T.asusta - 0.05, T.devuelve + 0.6) : 0, 0.1 * Math.sin(t * 8)); }
  gVb.forEach((m, i) => { const v = vults[i + 1]; k.glyphAt(m, v.g.position, 0.25, 0.38, t >= c[16] && t < c[17] ? popIn(t, DROPT[i + 1] - 0.2, DROPT[i + 1] + 0.7) : 0, 0.1 * Math.sin(t * 8 + i)); });
  // humorista: risas
  if (t >= c[10] && t < c[11]) gJa.forEach((m, i) => { const u = ((t - T.broma) * 1.3 + i * 0.5) % 1; k.glyphAt(m, H.hu, -0.45 - 0.12 * i, 0.2 + 0.3 * u, t > T.broma - 0.05 ? Math.sin(PI * u) : 0, 0.2 * (i ? 1 : -1)); });
  gSpark.forEach((m, i) => { const on = (t >= c[6] && t < c[7]) || t >= T.pronostico, a = t * 0.8 + i * 2.1; k.glyphAt(m, tmp.copy(SUNG).setZ(SUNG.z + 1), 2.6 * Math.cos(a), 2.6 * Math.sin(a), on ? (0.7 + 0.3 * Math.sin(t * 4 + i * 2)) * 4 : 0, t * 2 + i); });
}

// =====================================================================================
// CÁMARA (una toma cada ≤ 1,6 s; viajes cortos; 5 cortes: gabinete, cielo, granja, museo, granja)
// =====================================================================================
const Sh = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
k.shots([
  // GRANJA
  Sh(-1.0, [GX - 0.9, 2.0, 5.6], [GX - 1.45, 1.3, -0.4]),
  Sh(1.25, [GX - 1.55, 1.6, 3.5], [GX - 1.55, 1.3, -0.4], { glide: true }),
  Sh(2.4, [GX - 0.5, 1.7, 8.2], [GX - 0.9, 1.9, -0.5]),
  Sh(3.85, [GX - 0.3, 0.45, 4.6], [GX - 0.1, 0.25, 1.0]),
  Sh(c[1], [GX + 2.1, 4.6, 9.2], [GX + 2.1, 0.4, -8]),
  Sh(T.minutos, [GX + 2.6, 3.8, 7.6], [GX + 2.1, 0.3, -9]),
  Sh(T.franja - 0.05, [GX + 2.1, 2.8, 6.0], [GX + 2.1, 0.2, -11], { glide: true }),
  Sh(T.noventa - 0.1, [TAPE0.x + 0.45, 1.1, TAPE0.z + 1.9], [TAPE0.x + 0.45, 0.85, TAPE0.z - 0.5]),
  Sh(c[2], [NX, 1.55, 4.6], [NX, 1.25, 0.6]),
  Sh(T.carne2 - 0.05, [NX - 0.05, 1.55, 3.0], [NX, 1.45, 0.9]),
  Sh(T.pego - 0.1, [NX - 0.2, 1.95, 3.6], [NX, 1.75, 1.0]),
  Sh(c[3], [GX + 2.1, 1.4, 5.4], [GX + 2.0, 0.25, -0.5]),
  Sh(T.pasto - 0.25, [GX + 1.3, 0.4, 3.6], [GX + 2.0, 0.05, 1.0]),
  Sh(T.galleta - 0.35, [COOKIE.x - 0.12, 0.6, COOKIE.z + 1.0], [COOKIE.x - 0.12, 0.04, COOKIE.z - 0.02]),
  Sh(c[4], [GX + 2.4, 1.55, 6.6], [GX + 2.5, 1.0, 1.0]),
  Sh(T.valiente - 0.05, [M1.x + 0.2, 0.75, M1.z + 2.8], [M1.x + 0.05, 0.82, M1.z]),
  Sh(T.tonto - 0.2, [M2.x, 1.5, M2.z + 2.0], [M2.x, 1.3, M2.z]),
  Sh(T.probaron - 0.1, [M1.x + 0.1, 1.4, M1.z + 2.3], [M1.x + 0.1, 1.25, M1.z]),
  Sh(c[5], [GX + 2.3, 2.3, 7.2], [GX + 2.3, 1.05, 1.8]),
  Sh(21.75, [GX + 2.3, 1.0, 6.9], [GX + 2.3, 1.45, 1.8]),
  Sh(c[6], [GX + 2.3, 0.6, 5.9], [GX + 2.1, 2.9, -4]),
  Sh(T.nube - 0.3, [GX + 2.4, 1.0, 6.4], [SUNG.x, SUNG.y, SUNG.z], { glide: true }),
  Sh(c[7] - 0.02, [GX + 2.7, 4.5, 2.5], [SUNG.x + 0.5, SUNG.y - 1, SUNG.z], { glide: true }),
  // GABINETE
  Sh(c[7], [LX - 0.9, 1.75, 4.8], [LX - 0.8, 1.55, -1.5], { cut: true }),
  Sh(T.huevos - 0.1, [LX - 1.15, 1.3, 1.7], [LX - 1.18, 1.15, -0.3]),
  Sh(T.levantados - 0.1, [BOARD.x - 1.3, BOARD.y + 0.3, 0.35], [BOARD.x - 1.3, BOARD.y + 0.3, BOARD.z]),
  Sh(c[8], [LX + 0.2, 1.6, 3.7], [LX + 0.12, 1.3, -0.5]),
  Sh(T.bacteria - 0.1, [BOARD.x + 0.02, BOARD.y + 0.3, 0.35], [BOARD.x + 0.02, BOARD.y + 0.3, BOARD.z]),
  Sh(T.gelatina - 0.15, [LX + 0.15, 1.4, 1.9], [LX + 0.1, 1.25, -0.45]),
  Sh(c[9], [LX + 2.0, 1.6, 2.4], [LX + 2.6, 1.55, -2.9]),
  Sh(T.llovido - 0.15, [BOARD.x + 0.02, BOARD.y + 0.3, 0.5], [BOARD.x + 0.02, BOARD.y + 0.3, BOARD.z]),
  Sh(c[10], [LX + 1.4, 1.65, 3.7], [LX + 1.35, 1.4, -0.6]),
  Sh(T.broma - 0.1, [LX + 1.4, 1.6, 2.15], [LX + 1.4, 1.55, -0.5]),
  Sh(T.cinturon - 0.15, [BOARD.x + 1.33, BOARD.y + 0.3, 0.35], [BOARD.x + 1.33, BOARD.y + 0.3, BOARD.z]),
  Sh(T.espacio - 0.1, [LX + 0.05, 2.3, 7.6], [LX + 0.05, 2.1, -2.9]),
  Sh(c[11], [LX - 3.25, 1.7, 3.4], [LX - 3.4, 1.25, -1.1]),
  Sh(T.pasaron - 0.05, [LX - 2.3, 1.55, 2.2], [LX - 3.05, 1.35, -1.2]),
  Sh(T.micro - 0.1, [LX - 3.65, 1.5, 0.5], [LX - 3.1, 1.3, -1.3]),
  Sh(c[12], [BUB.x - 0.2, 1.9, 4.6], [BUB.x - 0.2, 1.95, -1.0]),
  Sh(T.carne12 - 0.1, [BUB.x - 0.5, 2.1, 2.9], [BUB.x, BUB.y - 0.05, BUB.z]),
  Sh(T.pulmon - 0.15, [BUB.x - 0.38, BUB.y + 0.24, 0.95], [BUB.x - 0.38, BUB.y + 0.24, BUB.z]),
  Sh(T.musculo - 0.15, [BUB.x + 0.38, BUB.y + 0.24, 0.95], [BUB.x + 0.38, BUB.y + 0.24, BUB.z]),
  Sh(T.cartilago - 0.2, [BUB.x + 0.1, BUB.y - 0.1, 2.6], [BUB.x, BUB.y - 0.05, BUB.z]),
  Sh(c[13], [LX - 3.55, 1.6, 1.0], [LX - 3.6, 1.45, -1.5]),
  Sh(T.miro - 0.2, [LX - 3.8, 1.0, 0.9], [LX - 3.65, 1.8, -1.5]),
  // CIELO
  Sh(T.buitres - 0.08, [SX + 0.4, 5.6, 8.4], [SX + 0.3, 7.5, -2.6], { cut: true }),
  Sh(T.buitre14 - 0.1, [SX - 0.15, 6.6, 6.2], [SX - 0.15, 7.25, 1.2]),
  Sh(T.asusta - 0.05, [SX - 0.05, 5.9, 3.1], [SX - 0.05, 7.3, 1.3]),
  Sh(T.despegar - 0.1, [SX + 1.1, 6.3, 5.4], [SX, 7.4, 1.2]),
  Sh(T.devuelve - 0.1, [SX - 0.1, 6.7, 6.4], [SX - 0.1, 6.8, 1.2]),
  Sh(c[15], [BAL.x, BAL.y + 1.3, 6.4], [BAL.x, BAL.y + 1.2, BAL.z]),
  Sh(T.bolsas - 0.15, [BAL.x, BAL.y + 0.2, 3.0], [BAL.x, BAL.y + 0.05, BAL.z]),
  Sh(T.subir - 0.1, [BAL.x + 0.3, BAL.y + 1.0, 6.8], [BAL.x, BAL.y + 2.2, BAL.z]),
  Sh(c[16], [SX + 0.4, 5.6, 9.0], [SX + 0.4, 7.6, -2.6]),
  Sh(T.toda - 0.1, [SX + 0.2, 6.2, 7.0], [SX + 0.4, 7.9, -2.6]),
  Sh(T.imita - 0.15, [SX + 0.8, 8.2, 7.4], [SX + 0.8, 3.5, -7]),
  // GRANJA: nadie los vio
  Sh(c[17], [GX + 2.3, 1.5, 7.2], [GX + 2.3, 1.3, 1.8], { cut: true }),
  Sh(T.bandada17 - 0.1, [WX + 0.05, 1.75, 2.3], [WX, 1.65, WZ]),
  Sh(T.explic - 0.1, [NX - 0.05, 1.6, 3.5], [NX, 1.55, NZ]),
  // MUSEO
  Sh(c[18], [MX + 0.3, 1.65, 4.6], [MX + 0.25, 1.25, -0.6], { cut: true }),
  Sh(T.guarda - 0.1, [JAR.x, JAR.y + 0.3, 0.95], [JAR.x, JAR.y + 0.18, JAR.z]),
  Sh(T.museo - 0.15, [MX + 0.55, 1.5, 2.4], [MX + 0.55, 1.3, -0.1]),
  // GRANJA (loop)
  Sh(c[19], [GX - 1.55, 1.6, 3.5], [GX - 1.55, 1.3, -0.4], { cut: true }),
  Sh(T.pronostico - 0.15, [GX - 0.6, 1.0, 6.5], [GX - 0.4, 8, -6]),
  Sh(END + 0.5, [GX - 0.6, 1.1, 6.0], [GX - 0.3, 8.6, -6.5], { glide: true }),
], { push: 0.09, sway: 0.02 });
k.follow(t => t < c[2] ? H.w : t < c[4] ? H.n : t < c[7] ? H.m1 : t < c[17] ? H.ch : t < c[18] ? H.m1 : t < c[19] ? H.n : H.w);

// =====================================================================================
// CARTELES (2 grandes, ninguno antes de 2,5 s)
// =====================================================================================
const big = (o, size = 84) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
big(tag({ text: 'LLOVIÓ\nCARNE', big: true, off: [540, 330], from: 2.6, to: c[1] - 0.1 }), 110);
tag({ text: '¿Carnero?', at: () => H.m1, off: [130, -300], from: T.carnero - 0.05, to: c[6] - 0.15 });
tag({ text: '¿Venado?', at: () => H.m2, off: [-120, -340], from: T.venado - 0.05, to: c[6] - 0.15 });
big(tag({ text: 'KENTUCKY, 1876', big: true, off: [540, 300], from: c[18] + 0.1, to: c[19] - 0.1 }), 96);

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0.0, 'hiss', 0.25);
sfx(dA.tl, 'thud', 0.6); sfx(1.05, 'thud', 0.45); sfx(1.6, 'thud', 0.4); sfx(3.9, 'thud', 0.4);
sfx(T.minutos, 'roll', 0.4);
sfx(T.sol + 0.18, 'thud', 0.7);
sfx(T.probaron - 0.05, 'tap', 0.6);
sfx(T.llovido + 0.05, 'tap', 0.6);
sfx(c[12] + 0.03, 'riser_to', 0.9); sfx(c[12] + 0.06, 'boom', 0.45);
sfx(T.buitres - 0.08, 'boom', 0.35);
sfx(T.devuelve + 0.05, 'puff', 0.5);
sfx(T.bolsas + 0.1, 'puff', 0.4);
sfx(T.toda, 'puff', 0.35);
sfx(c[18] + 0.15, 'thud', 0.35);

k.run(frame);
