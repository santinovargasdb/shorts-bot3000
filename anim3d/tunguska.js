// Episodio (misterios): Tunguska, la explosión en el aire sobre Siberia (30-jun-1908) que derribó el bosque y no dejó cráter.
// Decorados lado a lado en x:  0 TAIGA (pastor, renos, bola de luz, bosque que cae)   40 EUROPA de noche (cielo brillante)
//   80 BOSQUE CAÍDO 1927 (expedición, pozo sin nada)   120 ABANICO (vista alta de los troncos + árboles pelados al centro)
//   160 DEBATE (pizarrón: asteroide o cometa).  El final vuelve a la TAIGA, igual que el cuadro 0 (loop).
//
// LISTA DE TOMAS (una cada 1,5-2 s, con su acción)
//  F1 (0-4,4)   0.0 general: pastor entero y centrado, mira la bola de luz que crece arriba a la izquierda (cartel desde 0)
//               0.9 contrapicado: la bola cruza, el pastor se tapa los ojos con la mano
//               2.3 primer plano de la cara del pastor, boca abierta
//               3.0 general desde más lejos: el bosque cercano se cae en abanico hacia la derecha, la gente se agacha
//  F2 (4,4-8,2) 4.4 dos pastores y renos (saltan) con "?"; 5.9 contrapicado del cielo: la bola se apaga, no cae nada;
//               7.0 primer plano pastor preocupado con "?"
//  F3 (8,2-14)  8.2 general alto: se cae el bosque lejano en cascada; 9.2 contrapicado con troncos cayendo; 10.6 los dos
//               pastores tapándose; 12.2 pastora sale volando y aterriza; 13.3 general del abanico
//  F4 (14-18,5) Europa: 14.0 calle general con tres vecinos mirando arriba; 15.5 medio de dos vecinos; 16.8 contrapicado
//               del cielo brillante; 17.8 primer plano de una vecina
//  F5 (18,5-21,7) 18.5 bosque caído 1927, pastor solo; 19.6 primer plano; 20.5 viaje a la derecha: llega la expedición
//  F6 (21,7-26) 21.7 medio de los tres científicos; 23.0 primer plano del jefe; 23.9 viaje; 24.9 contrapicado bajo, buscan
//  F7 (26-30,3) 26.0 medio mirando el suelo; 26.5 primer plano sorprendido; 27.4 general: terreno parejo y pozo con ✗;
//               28.6 contrapicado: se encogen de hombros; 29.4 detalle del pozo vacío
//  F8 (30,3-37,5) 30.3 vista alta del abanico; 31.8 acercamiento; 32.6 bajo, troncos; 34.1 el centro con los árboles pelados;
//               35.0 viaje más cerca; 36.0 el jefe toca un tronco pelado
//  F9 (37,5-42,8) 37.5 taiga: la roca entra; 39.1 contrapicado de la roca con cola; 40.4 la bola crece en el aire; 41.0 zoom;
//               41.9 general alto con la altura
//  F10 (42,8-49) debate: 42.8 general; 43.7 primer plano 1; 45.0 pizarrón (asteroide); 46.0 primer plano 2 (cometa);
//               46.9 general; 47.7 detalle ✗; 48.4 viaje
//  F11 (49-53,7) taiga igual que el cuadro 0, bosque caído: 49.0 general; 50.2 cara del pastor; 52.0 contrapicado a la bola.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, lamp, hills } from '/lib/decor.js';

const k = await setup('tunguska', { sky: [[0, '#4f6fb4'], [0.45, '#d99a9a'], [0.75, '#f6c98e'], [1, '#fbe3b0']], light: { ambient: 1.5, sun: 1.5 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const SX = 0, BX = 40, CX = 80, DX = 120, FX = 160;

// ---------------- tiempos ----------------
const T = {
  bola: at('bola', 0), fuego: at('fuego', 0), cielo: at('cielo', 0), bosque: at('bosque', 0), abajo: at('abajo', 0),
  raro: at('raro', c[1]), cayo: at('cayo', c[1]), nunca: at('nunca', c[1]),
  onda: at('onda', c[2]), mill: at('millones', c[2]), arb: at('arboles', c[2]), mas: at('mas', c[2] + 1), siente: at('siente', c[2]), cientos: at('cientos', c[2]),
  varias: at('varias', c[3]), noches: at('noches', c[3]), miles: at('miles', c[3]), europa: at('europa', c[3]), brill: at('brillando', c[3]),
  nadie: at('nadie', c[4]), mirar: at('mirar', c[4]), veinte: at('veinte', c[4]),
  ahi: at('ahi', c[5]), raro5: at('raro', c[5]), cient: at('cientifico', c[5]), llega: at('llega', c[5]), crat: at('crater', c[5]),
  vozImp: at('y', c[6]), crat7: at('crater', c[6]), pedazo: at('pedazo', c[6]),
  abanico: at('abanico', c[7]), caidos: at('caidos', c[7]), centro: at('centro', c[7]), parados: at('parados', c[7]), pelados: at('pelados', c[7]), ramas: at('ramas', c[7]),
  expl: at('explicacion', c[8]), roca: at('roca', c[8]), espacio: at('espacio', c[8]), estallo: at('estallo', c[8]), aire: at('aire', c[8]), km9: at('kilometros', c[8]),
  discute: at('discute', c[9]), aster: at('asteroide', c[9]), cometa: at('cometa', c[9]), teor: at('teorias', c[9]), locas: at('locas', c[9]), prueba: at('prueba', c[9]),
  hoy: at('hoy', c[10]), todoF: at('todo', c[10]), nadie2: at('nadie', c[10]), bola2: at('bola', c[10]), pastor: at('pastor', c[10]),
};
const inR = (t, a, b) => t >= a && t < b;

// ---------------- piezas comunes ----------------
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = cvTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, op = 0.5) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(m); return m; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const G = k.glyphAt;
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const toCam = (x, y = 1.3) => V(x, y, 3.2);
const qM = Array.from({ length: 5 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 3 }, () => k.glyph('!', '#ffd23a', 0.5));
const xM = Array.from({ length: 4 }, () => k.glyph('✗', '#ff4a4a', 0.6));
const heads = { pas: V(0, 0, 0), muj: V(0, 0, 0), kul: V(0, 0, 0), h1: V(0, 0, 0), h2: V(0, 0, 0), s1: V(0, 0, 0), s2: V(0, 0, 0), b1: V(0, 0, 0), b2: V(0, 0, 0), b3: V(0, 0, 0) };
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const smoothUp = (t, t0, d) => prog(t, t0, t0 + d);

// árbol pino que se puede caer: pivote en la base del tronco
function pine(x, z, h, col) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  block(g, 0x7a4f2c, -0.11, 0.11, 0, h, 0.11, -0.11, 0.02);
  for (let i = 0; i < 3; i++) { const cn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.66 - i * 0.14, h * 0.28, 12), flat(col)), 0.024); cn.position.y = h * 0.6 + i * h * 0.15; g.add(cn); }
  g.rotation.order = 'XYZ';
  return g;
}
// tronco caído con copa en la punta (para los decorados de después)
function fallenLog(x, z, ang, len, r = 0.12, col = 0x7a4f2c, leaf = 0x2f6f4a) {
  const g = new THREE.Group(); g.position.set(x, r, z); g.rotation.y = ang; scene.add(g);
  const cy = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.12, len, 10), flat(col)), 0.02); cy.rotation.z = PI / 2; cy.position.x = len / 2; g.add(cy);
  if (leaf) { const cn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.9, 10), flat(leaf)), 0.022); cn.rotation.z = -PI / 2; cn.position.x = len + 0.3; g.add(cn); }
  return g;
}

// =====================================================================================
// TAIGA (x = 0): pastores, renos, bosque, bola de luz
// =====================================================================================
{ const gr = surface(scene, tex.grass({ base: '#6e9a52', blade: '#4f7e3a', light: '#86b366' }, 14, 10), 38, 44, SX, 0, -8, true); }
hills(scene, SX, -26, [[-9, 9, 0x4f7a78], [2, 11, 0x5d8a7a], [12, 8, 0x4f7a78]]);
for (const [x, y, s] of [[-9, 8.5, 1.4], [-2, 10.5, 1.2], [8, 9.5, 1.5], [14, 8, 1.1]]) k.cloud(SX + x, y, -24, s * 2);
k.birds([[SX, 8.8, 0], [SX, 7.6, 7]], -12);
for (let x = -16; x <= 18; x += 2.2) pine(SX + x + (rnd() - 0.5), -19 - rnd() * 2, 3.6 + rnd(), 0x2f6a58);            // fondo lejano (no cae)
// bosque que cae: cerca (ola 1) y lejos (ola 2)
const forest = [];
for (let i = 0; i < 26; i++) { const x = -10 + i * 0.85 + (rnd() - 0.5) * 0.5, z = -3.2 - rnd() * 3.3; forest.push({ g: pine(SX + x, z, 3.1 + rnd() * 1.1, i % 3 ? 0x2f7a4f : 0x3a8a58), x: SX + x, z, wave: 1, jit: rnd() }); }
for (let i = 0; i < 40; i++) { const x = -12 + i * 0.62 + (rnd() - 0.5) * 0.5, z = -7.5 - rnd() * 6; forest.push({ g: pine(SX + x, z, 3.8 + rnd() * 1.3, i % 2 ? 0x2a6a48 : 0x347a52), x: SX + x, z, wave: 2, jit: rnd() }); }
const CTR = [SX - 17, -8];
forest.forEach(f => { f.d = Math.hypot(f.x - CTR[0], f.z - CTR[1]); f.dir = Math.atan2(-(f.z - CTR[1]), f.x - CTR[0]); });
function treeFall(f, tw) {
  const t0 = f.wave === 1 ? T.bosque - 0.1 + (f.d - 12) * 0.17 : T.onda + 0.1 + (f.d - 12) * 0.2;
  const u = clamp01((tw - t0 - f.jit * 0.12) / 0.7);
  const wob = u > 0 || tw < t0 ? 0 : 0;
  const a = u * u * (PI / 2 - 0.04);
  f.g.rotation.set(0, f.dir, -a - 0.05 * Math.sin(tw * 2 + f.jit * 9) * (1 - u) * 0.0, 'XYZ');
  f.g.position.y = 0.1 * u; f.t0 = t0;
  return u;
}
// chum (tienda de pastores) y fogata
const chum = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.3, 14), flat(0xd8c49a)), 0.03); chum.position.set(SX + 4.0, 1.15, -1.3); scene.add(chum);
for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 5), INK); p.position.set(SX + 4.0 + Math.sin(i) * 0.1, 2.4, -1.3 + Math.cos(i) * 0.1); p.rotation.z = Math.sin(i) * 0.3; scene.add(p); }
{ const door = new THREE.Mesh(new THREE.CircleGeometry(0.34, 12, 0, PI), basic(0x3a2a1e)); door.position.set(SX + 4.0, 0.0, -0.3); scene.add(door); }
// renos
function reindeer(col = 0xa27c58) {
  const g = new THREE.Group(); scene.add(g);
  const body = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), flat(col)), 0.022); body.scale.set(1.5, 0.78, 0.8); body.position.set(0, 0.78, 0); g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), basic(0xe9dcc0)); belly.scale.set(1.5, 0.5, 0.8); belly.position.set(0, 0.62, 0.12); g.add(belly);
  for (const [x, z] of [[-0.42, 0.14], [-0.42, -0.14], [0.42, 0.14], [0.42, -0.14]]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.62, 8), flat(0x7e5e42)), 0.014); l.position.set(x, 0.32, z); g.add(l); }
  const neck = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.5, 10), flat(col)), 0.018); neck.position.set(0.55, 1.08, 0); neck.rotation.z = -0.55; g.add(neck);
  const head = new THREE.Group(); head.position.set(0.78, 1.3, 0); g.add(head);
  head.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), flat(col)), 0.018));
  const snout = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), flat(0x7e5e42)), 0.012); snout.position.set(0.14, -0.05, 0); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), INK); nose.position.set(0.23, -0.04, 0); head.add(nose);
  for (const z of [-0.1, 0.1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), basic(0xffffff)); e.position.set(0.07, 0.04, z * 1.45); head.add(e); const pu = new THREE.Mesh(new THREE.CircleGeometry(0.018, 8), INK); pu.position.set(0.075, 0.04, z * 1.47 + Math.sign(z) * 0.002); head.add(pu); }
  for (const z of [-0.09, 0.09]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 5), flat(0xd8c49a)); a.position.set(-0.04, 0.3, z); a.rotation.z = 0.4; head.add(a); const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 5), flat(0xd8c49a)); b2.position.set(0.04, 0.44, z); b2.rotation.z = -0.5; head.add(b2); }
  return g;
}
const R1 = reindeer(), R2 = reindeer(0x8e6c4c), R3 = reindeer(0x967450), R4 = reindeer(0xa88a64);
const RUN1 = mk({ shirt: 0x8a6a3a, hair: 0x23262d, detail: ['belt'] }), RUN2 = mk({ shirt: 0x6a8a9a, hair: 0x4a3222, detail: ['belt', 'buttons'], trim: 0xf4f1e8 });
const fallPuffs = Array.from({ length: 6 }, () => k.puffs(4));
// bola de luz (siempre suave: núcleo + halo, nada de destellos)
const ballCore = new THREE.Mesh(new THREE.CircleGeometry(1, 36), basic(0xff8a2e)); scene.add(ballCore);
const ballIn = new THREE.Mesh(new THREE.CircleGeometry(1, 36), basic(0xffe58a)); scene.add(ballIn);
const ballHalo = glowMesh(0xffb040, 0.5), ballOuter = glowMesh(0xff6a2a, 0.28);
const ballTrail = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff7a2a : 0xffb040, transparent: true, depthWrite: false })); scene.add(m); return m; });
[ballHalo, ballOuter].forEach(m => { m.material.blending = THREE.NormalBlending; });
const ring = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 56), new THREE.MeshBasicMaterial({ color: 0xfff2c4, transparent: true, opacity: 0, depthWrite: false })); scene.add(ring);
const rock = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), flat(0x6c6f78)), 0.03); scene.add(rock);
const altLine = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 1), basic(0xffffff)); scene.add(altLine);
const altTick1 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.06), basic(0xffffff)), altTick2 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.06), basic(0xffffff)); scene.add(altTick1, altTick2);
const BP0 = V(SX - 1.4, 7.6, -13), BP1 = V(SX - 0.8, 6.6, -13);
function setBall(pos, r, haloK, op, trailK, dir = V(-1, 0.72, 0)) {
  const vis = r > 0.01 && op > 0.01;
  ballCore.visible = ballIn.visible = ballHalo.visible = ballOuter.visible = vis;
  ballCore.position.copy(pos); ballCore.scale.setScalar(Math.max(r, 0.001));
  ballIn.position.set(pos.x, pos.y, pos.z + 0.02); ballIn.scale.setScalar(Math.max(r * 0.62, 0.001));
  ballHalo.position.set(pos.x, pos.y, pos.z - 0.05); ballHalo.scale.setScalar(Math.max(r * 3.0 * haloK, 0.001)); ballHalo.material.opacity = 0.5 * op;
  ballOuter.position.set(pos.x, pos.y, pos.z - 0.1); ballOuter.scale.setScalar(Math.max(r * 4.6 * haloK, 0.001)); ballOuter.material.opacity = 0.3 * op;
  ballTrail.forEach((m, i) => { m.visible = vis && trailK > 0.02; if (!m.visible) return; const d = (i + 1) * 0.5 * trailK * (r > 0.6 ? 1.6 : 1); m.position.set(pos.x + dir.x * d, pos.y + dir.y * d, pos.z - 0.02); m.scale.setScalar(Math.max(r * (0.95 - i * 0.1), 0.01)); m.material.opacity = 0.85 * (1 - i / 8) * op; });
}

// pastores
const PAS = mk({ shirt: 0x7a4f2c, hair: 0x2b2118, detail: ['belt', 'collar'], trim: 0xe9dcc0 });
const MUJ = mk({ shirt: 0xb5654a, hair: 0x4a3222, detail: ['belt', 'buttons'], trim: 0xf4f1e8 });
const KUL = mk({ shirt: 0x4a5f46, hair: 0x2b2118, hat: { type: 'fedora', color: 0x5a4a3a, band: 0x2b2118 }, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xe9dcc0 });
const H1 = mk({ shirt: 0x5f6f8a, hair: 0xe0b050, detail: ['belt', 'collar'], trim: 0xe9dcc0 });
const H2 = mk({ shirt: 0x8a5f4a, hair: 0x23262d, hat: { type: 'bowler', color: 0x3a3226, band: 0x15171c }, detail: ['belt', 'buttons'], trim: 0xe9dcc0 });
const PX = SX - 0.5, MX = SX - 1.65;

// =====================================================================================
// EUROPA de noche (x = 40)
// =====================================================================================
k.plane(scene, new THREE.MeshBasicMaterial({ map: cvTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141a48'); gr.addColorStop(0.35, '#3d4488'); gr.addColorStop(0.7, '#d98f6a'); gr.addColorStop(0.88, '#f2c58a'); gr.addColorStop(1, '#f6d9a0'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) }), 34, 34, BX, 14, -16);
for (let i = 0; i < 50; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.05 + rnd() * 0.05, 6), basic(0xffffff)); s.position.set(BX - 14 + rnd() * 28, 13 + rnd() * 10, -15.9); scene.add(s); }
{ const gl = glowMesh(0xffd9a0, 0.5); gl.position.set(BX, 5.5, -15); gl.scale.set(40, 14, 1); }
surface(scene, tex.cobble({ base: '#5b6190', line: '#3a3f66', rows: 5, cols: 6 }, 14, 8), 38, 36, BX, 0, -6, true);
facade(scene, BX - 7.4, BX - 5.0, 4.2, -5.2, { wall: '#7c82b4', roof: '#3a4060', shutter: '#d9a441', awning: '#9a3a4a', seed: 21 });
facade(scene, BX - 5.0, BX - 2.6, 3.4, -5.2, { wall: '#9a8ab4', roof: '#3a4060', shutter: '#d9a441', awning: '#3f6e8a', seed: 22 });
facade(scene, BX - 2.6, BX + 0.2, 4.6, -5.2, { wall: '#8a90c0', roof: '#3a4060', shutter: '#e8c05a', awning: '#9a3a4a', seed: 23 });
facade(scene, BX + 0.2, BX + 2.8, 3.6, -5.2, { wall: '#b49ab4', roof: '#3a4060', shutter: '#d9a441', awning: '#3f6e8a', seed: 24 });
facade(scene, BX + 2.8, BX + 5.4, 4.4, -5.2, { wall: '#7c82b4', roof: '#3a4060', shutter: '#e8c05a', awning: '#9a3a4a', seed: 25 });
facade(scene, BX + 5.4, BX + 7.8, 3.8, -5.2, { wall: '#9a8ab4', roof: '#3a4060', shutter: '#d9a441', awning: '#3f6e8a', seed: 26 });
lamp(scene, BX - 2.3, -3.2); lamp(scene, BX + 2.5, -3.4); lamp(scene, BX + 5.6, -3.2); lamp(scene, BX - 5.4, -3.4);
const nightCloud = [0, 1, 2].forEach(i => k.cloud(BX - 6 + i * 6, 9 + i, -14, 1.6));
const B1 = mk({ shirt: 0x6a3a5a, hair: 0x2b2118, hat: { type: 'top', color: 0x23262d, band: 0x8f2433 }, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 });
const B2 = mk({ shirt: 0xd9507a, hair: 0x6b4a2a, detail: ['collar', 'buttons'], trim: 0xf4f1e8 });
const B3 = mk({ shirt: 0x3f6e8a, hair: 0x9aa0a8, hat: { type: 'bowler', color: 0x2b2f3a, band: 0x15171c }, detail: ['buttons', 'belt'], trim: 0xe9dcc0 });
k.walker({ toon: { shirt: 0x8a6bbf, hair: 0x23262d, detail: ['buttons'] }, cx: BX, z: -4.3, speed: 0.8, off: 3, dir: -1 });
k.walker({ toon: { shirt: 0xc8553d, hair: 0x6b4a2a, detail: ['collar'] }, cx: BX, z: -4.0, speed: 1.9, off: 1, dir: 1 });
k.walker({ toon: { shirt: 0x3f8a6e, hair: 0xe0b050, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['belt'] }, cx: BX, z: -4.6, speed: 1.7, off: 7, dir: -1 });

// =====================================================================================
// BOSQUE CAÍDO 1927 (x = 80)
// =====================================================================================
{ const gr = surface(scene, tex.grass({ base: '#8a9a5a', blade: '#6a7a42', light: '#a4b070', seed: 17 }, 14, 10), 38, 44, CX, 0, -8, true); }
hills(scene, CX, -24, [[-8, 9, 0x7f9a8a], [3, 11, 0x8fa898], [13, 8, 0x7f9a8a]]);
for (const [dx, z, w, h] of [[-2, -5.2, 3.0, 1.5], [5.5, -4.2, 2.4, 1.1], [10, -6.4, 3.4, 1.6], [-8, -6.0, 3.2, 1.4], [14, -3.8, 2.2, 1.0], [2.2, -9, 4, 1.8]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(1, 22), basic(0x7fa4b8)); p.rotation.x = -PI / 2; p.scale.set(w, h, 1); p.position.set(CX + dx, 0.012, z); scene.add(p); }
k.cloud(CX - 4, 9, -22, 3); k.cloud(CX + 6, 10.5, -22, 2.6); k.cloud(CX + 13, 8.5, -22, 2.4);
for (let i = 0; i < 30; i++) { const x = -11 + i * 0.95 + (rnd() - 0.5) * 0.7, z = -2.6 - rnd() * 6.5; fallenLog(CX + x, z, (rnd() - 0.5) * 0.6, 2.6 + rnd() * 1.6, 0.12 + rnd() * 0.05, 0x7a4f2c, i % 4 ? 0x3a6a48 : 0); }
for (let i = 0; i < 7; i++) { const x = -9 + i * 3.6 + rnd(), z = -10 - rnd() * 4; fallenLog(CX + x, z, (rnd() - 0.5) * 0.5, 3.6, 0.16, 0x7a4f2c, 0x2a5a42); }
const tent = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.5, 4), flat(0xd9c9a0)), 0.028); tent.rotation.y = PI / 4; tent.position.set(CX + 4.8, 0.75, -1.6); scene.add(tent);
const hole = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), basic(0x3a2a1e)); hole.rotation.x = -PI / 2; hole.scale.set(1.5, 0.9, 1); hole.position.set(CX + 1.1, 0.015, 2.5); scene.add(hole);
const mound = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), flat(0x8a6a44)), 0.02); mound.scale.set(1.4, 0.5, 1); mound.position.set(CX + 3.9, 0.1, 1.0); scene.add(mound);
const shovel = new THREE.Group(); scene.add(shovel);
{ block(shovel, 0x7a4f2c, -0.03, 0.03, 0, 1.2, 0.03, -0.03, 0.012); block(shovel, 0xa0a6b0, -0.1, 0.1, -0.24, 0, 0.03, -0.03, 0.014); }
const puffC = k.puffs(4);
const pole = new THREE.Group(); scene.add(pole);
for (let i = 0; i < 6; i++) block(pole, i % 2 ? 0xf4f1e8 : 0xc8443a, -0.03, 0.03, i * 0.33, (i + 1) * 0.33, 0.03, -0.03, 0.01);

// =====================================================================================
// ABANICO (x = 120): troncos en círculo hacia afuera, árboles pelados en el centro
// =====================================================================================
{ const gr = surface(scene, tex.grass({ base: '#8a9a5a', blade: '#6a7a42', light: '#a4b070', seed: 23 }, 14, 10), 38, 50, DX, 0, -6, true); }
hills(scene, DX, -30, [[-8, 9, 0x7f9a8a], [5, 11, 0x8fa898]]);
const DC = [DX, -2.2];
for (const [r, n, off] of [[1.9, 12, 0.2], [3.3, 17, 0.1], [4.8, 22, 0.35], [6.3, 26, 0.0], [7.8, 30, 0.2]]) {
  for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + off + (rnd() - 0.5) * 0.12; const len = 2.4 + rnd() * 1.3;
    const px = DC[0] + Math.cos(a) * r, pz = DC[1] + Math.sin(a) * r * 0.85;
    if (pz > 2.4 && Math.abs(px - DX) < 4) continue;                       // dejar lugar a la gente
    fallenLog(px, pz, -Math.atan2(Math.sin(a) * 0.85, Math.cos(a)), len, 0.1 + rnd() * 0.04, 0x7a4f2c, i % 3 ? 0x3a6a48 : 0x4a7a50); }
}
k.walker({ toon: { shirt: 0x6f8a5a, hair: 0x23262d, hat: { type: 'bowler', color: 0x3a3226, band: 0x15171c }, detail: ['belt'] }, cx: DX, z: -6.6, speed: 0.8, off: 1, dir: 1 });
k.walker({ toon: { shirt: 0x8a6f5a, hair: 0x4a3222, detail: ['belt', 'collar'] }, cx: DX, z: -7.4, speed: 0.6, off: 6, dir: -1 });
const poles = [];
for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i === 0 ? 0 : 0.5 + (i % 4) * 0.28; const h = 2.6 + rnd() * 1.1; const g = new THREE.Group(); g.position.set(DC[0] + Math.cos(a) * r, 0, DC[1] + Math.sin(a) * r * 0.8); scene.add(g);
  { const tr = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, h, 8), flat(i % 2 ? 0x5a3f2a : 0x4a3626)), 0.02); tr.position.set(0, h / 2, 0); g.add(tr); }
  for (let j = 0; j < 3; j++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 4), INK); st.position.set(0.09 * (j % 2 ? 1 : -1), h * (0.3 + j * 0.2), 0); st.rotation.z = (j % 2 ? 1 : -1) * 1.0; g.add(st); }
  poles.push(g); }
const burnt = new THREE.Mesh(new THREE.CircleGeometry(2.1, 24), basic(0x56503a)); burnt.rotation.x = -PI / 2; burnt.position.set(DC[0], 0.008, DC[1]); burnt.scale.y = 0.8; scene.add(burnt);

// =====================================================================================
// DEBATE (x = 160): pizarrón con el asteroide y el cometa
// =====================================================================================
surface(scene, tex.bricks({ base: '#b9a98a', mortar: '#8f8068', rows: 8, cols: 4 }, 12, 3.4), 44, 12, FX, 6, -2.4);
surface(scene, tex.planks({ base: '#a07c50', line: '#6a4a2a', seed: 31 }, 10, 7), 44, 30, FX, 0.001, 0, true);
block(scene, 0x5a3a22, FX - 2.4, FX + 2.4, 1.1, 3.9, -2.3, -2.4, 0.03);
block(scene, 0x24473a, FX - 2.25, FX + 2.25, 1.25, 3.75, -2.25, -2.28, 0.0);
picture(scene, 4.3, 2.4, FX, 2.5, -2.2, (g, W, H) => {
  g.strokeStyle = '#f4f1e8'; g.lineWidth = 7; g.lineCap = 'round'; g.setLineDash([]);
  g.beginPath(); g.moveTo(W / 2, 20); g.lineTo(W / 2, H - 20); g.stroke();
  // asteroide
  g.beginPath(); const cx = W * 0.25, cy = H * 0.5; for (let i = 0; i <= 9; i++) { const a = i / 9 * 6.283, r = 52 + (i % 3) * 9; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.stroke();
  g.beginPath(); g.arc(cx - 14, cy - 10, 9, 0, 7); g.stroke(); g.beginPath(); g.arc(cx + 18, cy + 16, 6, 0, 7); g.stroke();
  // cometa
  const kx = W * 0.62, ky = H * 0.38; g.beginPath(); g.arc(kx, ky, 26, 0, 7); g.stroke();
  for (const o of [-18, 0, 18]) { g.beginPath(); g.moveTo(kx + 24, ky + o * 0.6); g.lineTo(kx + 120, ky + 70 + o * 1.6); g.stroke(); }
}, 640);
const SC1 = mk({ shirt: 0x5f4a8a, hair: 0x2b2118, hat: { type: 'bowler', color: 0x23262d, band: 0x8f2433 }, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 });
const SC2 = mk({ shirt: 0x3f8a6e, hair: 0xe0b050, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['collar', 'buttons'], trim: 0xf4f1e8 });
const lbl1 = null;
const lantF = new THREE.Group(); lantF.position.set(FX + 3.3, 2.5, -1.9); scene.add(lantF);
{ const gl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.26, 10), flat(0xffe9a3)), 0.012); lantF.add(gl); const g2 = glowMesh(0xffd48a, 0.35); g2.position.z = 0.1; g2.scale.setScalar(1.4); lantF.add(g2); }

// =====================================================================================
// cuadro
// =====================================================================================
const S = { a1: [0, c[3]], b: [c[3], c[4]], c1: [c[4], c[7]], d: [c[7], c[8]], a2: [c[8], c[9]], f: [c[9], c[10]], a3: [c[10], END + 9] };
const inS = (t, n) => t >= S[n][0] && t < S[n][1];

function frame(t) {
  [PAS, MUJ, KUL, H1, H2, B1, B2, B3, SC1, SC2, RUN1, RUN2].forEach(x => { x.root.visible = false; });
  qM.concat(bang, xM).forEach(m => { m.visible = false; });
  shovel.visible = false; ring.material.opacity = 0; rock.visible = false;
  altLine.visible = altTick1.visible = altTick2.visible = false;
  setBall(V(0, 0, -13), 0, 1, 0, 0);

  const A = inS(t, 'a1') || inS(t, 'a2') || inS(t, 'a3');
  // ------------------ TAIGA ------------------
  const tw = inS(t, 'a2') ? t - (T.estallo - T.bosque) : t;           // en la explicación el bosque cae de nuevo (cuando estalla)
  let blast = 0;
  if (A) {
    forest.forEach(f => { f.fall = inS(t, 'a3') ? treeFall(f, 1e6) : (inS(t, 'a2') && t < T.estallo - 0.2 ? treeFall(f, -1e6) : treeFall(f, tw)); });
    // bola de luz
    if (inS(t, 'a1')) {
      const u = prog(t, 0, T.bosque), b1 = prog(t, T.bosque, T.bosque + 1.5), fade = prog(t, 5.6, 7.8);
      const pos = BP0.clone().lerp(BP1, u); const r = (0.7 + 0.45 * u + 0.2 * b1) * (1 - 0.9 * fade);
      setBall(pos, r, 1 + 0.9 * b1, 1 - fade, (1 - b1) * (1 - fade) * (0.4 + 0.6 * u)); blast = b1 * (1 - fade);
      if (t > T.bosque - 0.2) { const ru = lin(t, T.bosque, T.bosque + 2.4); ring.material.opacity = 0.55 * (1 - ru) * (t > T.bosque ? 1 : 0); ring.position.set(pos.x, pos.y, pos.z - 0.2); ring.scale.setScalar(0.5 + 4.2 * ru); }
    } else if (inS(t, 'a2')) {
      const eu = lin(t, c[8] + 0.2, T.estallo), bl = prog(t, T.estallo, T.estallo + 1.6);
      if (t < T.estallo) {
        const rp = V(SX - 6.5, 9.0, -13).lerp(BP1, eu);
        rock.visible = true; rock.position.copy(rp); rock.rotation.z = t * 3; rock.rotation.x = t * 2;
        setBall(rp, 0.5, 1, 0.9, 0.5 + 0.5 * eu, V(-1, 0.72, 0));
        ballCore.visible = false; ballIn.visible = false;
      } else {
        setBall(BP1, 0.6 + 0.8 * bl, 1 + 0.7 * bl, 1, 0);
        const ru = lin(t, T.estallo, T.estallo + 2.2); ring.material.opacity = 0.6 * (1 - ru); ring.position.set(BP1.x, BP1.y, BP1.z - 0.2); ring.scale.setScalar(0.5 + 4.6 * ru);
      }
    } else {
      const fi = prog(t, c[10], c[10] + 1.2);
      setBall(BP1, (1.1 + 0.06 * Math.sin(t * 1.4)) * fi, 1.3, fi, 0);
    }
  }
  const fallenNow = (id) => inS(t, 'a3') || (inS(t, 'a1') && forest.filter(f => f.wave === id).every(f => f.fall >= 1));
  // pastores en la taiga
  if (A) {
    const cov = inS(t, 'a1') ? Math.max(win(t, T.bosque - 0.25, T.bosque + 2.6, 0.3), win(t, T.onda - 0.1, c[3] - 0.1, 0.3)) : 0;
    const sky = V(SX - 2.5, 7, 2.6);                     // miran al cielo pero con la cara hacia cámara (3/4)
    const skyOn = inS(t, 'a1') ? 1 - prog(t, 5.6, 7.4) * (t < T.onda ? 1 : 1) : 1;
    // PASTOR
    const sh = inS(t, 'a1') ? back(lin(t, 0.35, 0.75)) * (1 - cov) : 0;
    const pm = inS(t, 'a1') ? moodAt(t, [[0, 'neutral'], [T.bola - 0.1, 'surprised'], [T.bosque - 0.2, 'worried'], [8.0, 'worried']])
      : inS(t, 'a2') ? moodAt(t, [[0, 'surprised'], [T.estallo, 'surprised']]) : moodAt(t, [[0, 'worried'], [T.nadie2 + 0.3, 'worried']]);
    const pl = inS(t, 'a1') && t < 7.0 ? (t < 5.6 ? sky : V(PX, 1.4, 3.2)) : (inS(t, 'a1') && t >= T.onda - 0.4 ? V(PX + 0.5, 1.4, 3.2) : sky);
    show(PAS, { x: PX, z: 2.0, face: 0.45 - 0.2 * (inS(t, 'a1') && t > 5.8 ? 1 : 0), look: pl, crouch: Math.max(0.5 * cov, inS(t, 'a1') && t > T.siente + 0.3 && t < c[3] ? 0.45 : 0), lean: 0.15 * cov, squash: settle(t, T.bosque + 0.1, 0.1) * breathe(t),
      handR: cov > 0.1 ? V(PX + 0.2, 1.58, 2.35) : V(PX + 0.26, 1.78, 2.3), wR: Math.max(sh, cov),
      handL: cov > 0.1 ? V(PX - 0.2, 1.58, 2.35) : V(PX - 0.4, 1.02, 2.3), wL: cov > 0.1 ? cov : 0.3, ...pm }, t, 1);
    PAS.head.getWorldPosition(heads.pas);
    // PASTORA (sale volando con la onda)
    const fly = inS(t, 'a1') ? lin(t, T.siente - 0.1, T.siente + 0.85) : 0;
    const air = inS(t, 'a1') && t > T.siente - 0.1 && t < T.siente + 0.85;
    const land = inS(t, 'a1') && t >= T.siente + 0.85;
    show(MUJ, { x: MX + 0.5 * (inS(t, 'a1') ? prog(t, T.siente - 0.1, T.siente + 0.85) : 0), z: 1.5, face: -0.4, y: air ? 0.9 * 4 * fly * (1 - fly) : 0, lean: air ? -0.6 : 0.25 * cov,
      crouch: land ? 0.55 : 0.5 * cov, squash: land ? settle(t, T.siente + 0.85, 0.16) : settle(t, T.bosque + 0.1, 0.1), look: pl,
      handR: cov > 0.1 || land ? V(MX + 0.25, 1.55, 1.9) : V(MX + 0.2, 1.1, 1.9), wR: Math.max(cov, land ? 0.9 : 0, air ? 1 : 0), handL: cov > 0.1 || land ? V(MX - 0.15, 1.55, 1.9) : V(MX - 0.4, 1.0, 1.9), wL: Math.max(cov, air ? 1 : 0),
      ...(inS(t, 'a1') ? moodAt(t, [[0, 'neutral'], [T.bola, 'surprised'], [T.bosque - 0.2, 'worried'], [T.siente, 'surprised'], [T.siente + 1.2, 'worried']]) : { mood: 'worried' }) }, t, 2);
    MUJ.head.getWorldPosition(heads.muj);
    // renos
    const jump = inS(t, 'a1') ? Math.max(hop(t, T.bosque + 0.15, 0.5, 0.6), hop(t, T.onda + 0.2, 0.45, 0.6), hop(t, T.siente, 0.4, 0.6)) : 0;
    R1.position.set(SX + 1.5, jump, 0.8); R1.rotation.y = -0.5 - 0.1 * Math.sin(t * 3); R1.scale.setScalar(1.05 + 0.01 * Math.sin(t * 2));
    R2.position.set(SX + 2.7, hop(t, T.bosque + 0.3, 0.4, 0.6) * (inS(t, 'a1') ? 1 : 0), 0.5); R2.rotation.y = -0.85; R2.scale.setScalar(0.95);
    const rr = lin(t, T.bosque + 0.2, T.bosque + 1.9), runA = inS(t, 'a1') && t > T.bosque + 0.2;
    R1.position.set(SX + 0.3 + 9 * rr, jump + (runA ? 0.18 * Math.abs(Math.sin(t * 9)) : 0), -0.6); R1.rotation.y = runA ? 0.15 : -0.5 - 0.1 * Math.sin(t * 3); R1.scale.setScalar(1.05);
    R2.position.set(SX + 1.2 + 9 * lin(t, T.bosque + 0.35, T.bosque + 2.0), (runA ? 0.18 * Math.abs(Math.sin(t * 9 + 1)) : 0), -0.8); R2.rotation.y = runA ? 0.1 : -0.85; R2.scale.setScalar(0.95);
    const rl = lin(t, c[2] + 0.1, c[2] + 1.9);
    // dos renos llegan corriendo de frente desde el bosque que cae y frenan al lado de los pastores
    const rl4 = lin(t, c[2] + 0.3, c[2] + 2.1);
    R3.position.set(SX + 0.55, 0.18 * Math.abs(Math.sin(t * 9)) * (rl < 1 ? 1 : 0), -6 + 9 * rl); R3.rotation.y = -PI / 2 + 0.15 * Math.sin(t * 2);
    R4.position.set(SX + 1.25, 0.18 * Math.abs(Math.sin(t * 9 + 2)) * (rl4 < 1 ? 1 : 0), -7 + 9.2 * rl4); R4.rotation.y = -PI / 2 - 0.2;
    R1.visible = R2.visible = inR(t, T.bosque - 0.3, c[1]);
    R3.visible = R4.visible = inR(t, c[2], c[2] + 2.3);
    if (inS(t, 'a1')) {
      if (inR(t, T.bosque + 0.1, T.bosque + 2.3)) show(RUN1, { ...go(t, T.bosque + 0.1, T.bosque + 2.2, 4.2, -3.8, 0.75), z: -0.7, mood: 'surprised' }, t, 12);
      const fl = forest.filter(f => f.t0 !== undefined);
      [3, 8, 13, 18, 23, 30].forEach((ix, n) => { const f = forest[ix]; if (f.t0 !== undefined) fallPuffs[n](t, f.t0 + 0.45, f.x, f.z + 0.3, 1, 0.1); });
    }
    // signos
    if (inS(t, 'a1')) {
      G(qM[0], heads.pas, 0.0, 0.52, popIn(t, T.nunca - 0.2, c[2] - 0.05) * 0.8, 0.12 * Math.sin(t * 6));
      G(qM[1], heads.muj, 0.0, 0.5, popIn(t, T.nunca, c[2] - 0.05) * 0.8, 0.1 * Math.sin(t * 5 + 1));
      G(bang[0], heads.pas, 0.0, 0.5, popIn(t, T.bola, T.bosque - 0.2) * 0.8, 0.1 * Math.sin(t * 7));
      G(bang[1], heads.muj, 0.0, 0.5, popIn(t, T.siente + 0.1, T.cientos + 0.6) * 0.8, 0.1 * Math.sin(t * 7));
    } else if (inS(t, 'a3')) {
      G(qM[0], heads.pas, 0.0, 0.52, popIn(t, T.nadie2 + 0.1, END + 5) * 0.8, 0.12 * Math.sin(t * 6));
      G(qM[1], heads.muj, 0.0, 0.5, popIn(t, T.pastor - 0.5, END + 5) * 0.8, 0.1 * Math.sin(t * 5 + 1));
    } else {
      G(bang[0], heads.pas, 0.0, 0.5, popIn(t, T.estallo, c[9] - 0.05) * 0.8, 0.1 * Math.sin(t * 7));
    }
    // polvo al caer los árboles cercanos
    if (inS(t, 'a1')) { for (const [tt, xx] of [[T.bosque + 0.3, -3.5], [T.bosque + 0.9, 0.5], [T.bosque + 1.6, 3.5]]) { /* los puffs se agregan abajo */ } }
  } else { R1.visible = R2.visible = R3.visible = R4.visible = false; }
  if (!A) { forest.forEach(f => { f.g.visible = true; }); }

  // ------------------ EUROPA ------------------
  if (inS(t, 'b')) {
    const up = (x) => V(x, 6.5, -4);
    show(B1, { x: BX - 1.9, z: 1.2, face: 0.35, look: up(BX - 2.2), handR: V(BX - 1.7, 1.7, 1.55), wR: back(lin(t, c[3] + 0.4, c[3] + 0.8)), ...moodAt(t, [[0, 'surprised'], [T.brill, 'happy']]) }, t, 3); B1.head.getWorldPosition(heads.b1);
    show(B2, { x: BX + 0.1, z: 1.4, face: 0.0, look: up(BX), handL: V(BX - 0.1, 1.62, 1.75), wL: back(lin(t, c[3] + 0.6, c[3] + 1.0)), ...moodAt(t, [[0, 'surprised'], [T.europa, 'happy']]) }, t, 4); B2.head.getWorldPosition(heads.b2);
    show(B3, { x: BX + 2.0, z: 1.1, face: -0.35, look: up(BX + 2.2), handR: V(BX + 1.8, 1.7, 1.45), wR: back(lin(t, c[3] + 0.3, c[3] + 0.7)), ...moodAt(t, [[0, 'neutral'], [T.miles, 'surprised']]) }, t, 5); B3.head.getWorldPosition(heads.b3);
    G(bang[0], heads.b2, 0.0, 0.5, popIn(t, T.europa, c[4] - 0.05) * 0.8, 0.1 * Math.sin(t * 7));
  }

  // ------------------ BOSQUE CAÍDO 1927 ------------------
  hole.visible = mound.visible = false; pole.visible = false;
  if (inS(t, 'c1')) {
    const arrive = [T.veinte - 0.5, T.veinte + 2.2];
    if (t < c[5]) {                           // pastor solo mirando al horizonte
      const look = t < T.veinte ? V(CX + 6 * prog(t, c[4], T.veinte) - 3, 1.5, 6.0) : V(CX + 3, 1.6, 6.0);
      show(PAS, { x: CX - 0.9, z: 1.7, face: lerp(-0.3, 0.6, prog(t, T.mirar, T.veinte)), look, squash: breathe(t), handR: V(CX - 0.7, 1.75, 2.0), wR: win(t, T.mirar - 0.1, T.veinte, 0.3), ...moodAt(t, [[0, 'neutral'], [T.nadie, 'worried'], [T.veinte, 'surprised']]) }, t, 1); PAS.head.getWorldPosition(heads.pas);
      G(qM[0], heads.pas, 0.0, 0.5, popIn(t, T.nadie + 0.2, 19.85) * 0.8, 0.12 * Math.sin(t * 6));
    }
    // expedición: entra caminando desde la derecha y se frena junto al pozo
    const KX = CX + 1.1, H1X = CX + 2.2, H2X = CX + 0.0;
    const SP = 2.8, e0 = T.veinte - 1.8, aH2 = e0 + 4.6 / SP, aK = e0 + 7.0 / SP, aH1 = e0 + 9.4 / SP, e1 = aH1;
    hole.visible = mound.visible = t >= aH1 + 0.3; hole.scale.set(1.5 * prog(t, aH1 + 0.3, aH1 + 0.9) + 0.01, 0.9 * prog(t, aH1 + 0.3, aH1 + 0.9) + 0.01, 1);
    const walk = (x1, off) => go(t, e0, e0 + off / SP, x1 + off, x1, 0.55);
    if (t >= e0) {
      const lk = t < T.raro5 ? 0 : 1;
      const pk = t >= aK ? { z: 1.0, face: 0.25, look: t < T.crat7 ? V(KX, 0.2, 2.6) : toCam(KX, 1.2), squash: breathe(t) } : { ...walk(KX, 7.0), z: 1.0 };
      if (t >= aK) { pk.x = KX; pk.handR = t >= T.crat - 0.1 ? V(KX + 0.4, 1.0, 1.4) : V(KX + 0.3, 1.8, 1.3); pk.wR = t >= T.cient ? 1 : 0; pk.crouch = 0.2 * win(t, T.crat - 0.2, T.crat7 + 0.5, 0.3); }
      const km = moodAt(t, [[0, 'neutral'], [T.ahi, 'surprised'], [T.cient + 0.4, 'neutral'], [T.crat7 - 0.2, 'surprised'], [T.pedazo, 'worried']]);
      show(KUL, { ...pk, ...km }, t, 6); KUL.head.getWorldPosition(heads.kul);
      const dig = t >= aH1 + 0.3 && t < T.pedazo - 0.2 ? Math.abs(Math.sin(t * 5)) : 0;
      const h1p = t >= aH1 + 0.3 ? { x: H1X, z: 1.3, face: -0.35, squash: breathe(t, 1), look: t < T.crat7 + 0.4 ? V(CX + 1.3, 0.2, 2.6) : toCam(H1X, 1.2), crouch: 0.2 * dig, handR: V(H1X - 0.4, 0.95 + 0.15 * dig, 1.85), wR: 1, handL: V(H1X - 0.4, 1.15 + 0.15 * dig, 1.85), wL: 1 } : { ...walk(H1X, 9.4), z: 1.3 };
      if (t >= T.pedazo - 0.1) { h1p.face = 0.3; h1p.handR = V(H1X + 0.35, 1.2 + 0.2 * win(t, T.pedazo, T.pedazo + 1.0, 0.2), 1.5); h1p.handL = V(H1X - 0.35, 1.2 + 0.2 * win(t, T.pedazo, T.pedazo + 1.0, 0.2), 1.5); h1p.look = toCam(H1X, 1.3); }
      show(H1, { ...h1p, ...moodAt(t, [[0, 'neutral'], [T.crat7, 'surprised'], [T.pedazo, 'worried']]) }, t, 7); H1.head.getWorldPosition(heads.h1);
      shovel.visible = t >= aH1 + 0.3 && t < T.pedazo - 0.1; if (shovel.visible) { shovel.position.set(H1X - 0.55, 0.02 + 0.25 * (1 - dig), 2.0); shovel.rotation.z = -0.25; }
      const h2p = t >= aH2 ? { x: H2X, z: 1.5, face: 0.25, squash: breathe(t, 2), look: t < T.crat7 ? V(CX + 1.2, 0.3, 2.8) : toCam(H2X, 1.3), handL: talk(t, H2X, 1.5, -1, 3), wL: t >= T.crat ? 0.7 : 0 } : { ...walk(H2X, 4.6), z: 1.5 };
      if (t >= T.pedazo - 0.1) { const sg = win(t, T.pedazo + 0.1, T.pedazo + 1.4, 0.2); h2p.handR = V(H2X + 0.4, 1.0 + 0.3 * sg, 1.85); h2p.handL = V(H2X - 0.4, 1.0 + 0.3 * sg, 1.85); h2p.wL = h2p.wR = 1; h2p.look = toCam(H2X, 1.3); }
      show(H2, { ...h2p, ...moodAt(t, [[0, 'neutral'], [T.crat7 + 0.2, 'surprised'], [T.pedazo, 'worried']]) }, t, 8); H2.head.getWorldPosition(heads.h2);
      if (inR(t, T.raro5 - 0.1, T.llega) || inR(t, T.vozImp + 0.05, T.crat7 - 0.15)) { H1.root.visible = H2.root.visible = shovel.visible = false; }
      pole.visible = t >= aH2; pole.position.set(H2X - 0.55, 0, 1.3); pole.rotation.z = 0.04 * Math.sin(t * 2);
      puffC(t, aH1 - 0.05, H1X, 1.3, 1); puffC(t, T.pedazo + 0.2, H2X, 1.5, -1);
      G(qM[2], heads.kul, 0.0, 0.52, popIn(t, T.cient + 0.5, T.crat7 - 0.3) * 0.8, 0.1 * Math.sin(t * 6));
      G(xM[0], hole.position, 0.0, 0.1, popIn(t, T.crat7 + 0.1, c[7] - 0.05) * 1.0, 0.08 * Math.sin(t * 5));
      G(xM[1], heads.kul, 0.0, 0.52, popIn(t, T.pedazo + 0.1, c[7] - 0.1) * 0.8, 0.1 * Math.sin(t * 6));
    }
  }

  // ------------------ ABANICO ------------------
  if (inS(t, 'd')) {
    const KXd = DX + 0.15, H1Xd = DX + 1.05, H2Xd = DX - 0.8;
    const touch = win(t, T.pelados - 0.35, c[8], 0.25);
    show(KUL, { x: KXd, z: lerp(3.0, 0.5, prog(t, c[7] + 0.9, T.centro + 0.7)), face: lerp(0.5, -0.5, prog(t, T.centro, T.parados)), look: t < T.centro ? V(DX, 1.4, 4) : (t < T.pelados - 0.4 ? V(DX - 0.8, 2.0, 3.0) : V(DX - 0.2, 1.9, -1.5)), walk: win(t, c[7] + 0.4, T.centro + 0.8, 0.2), phase: t * 1.8, stride: 0.34,
      handR: touch > 0.05 ? V(DX + 0.0, 1.6, -0.5) : V(KXd + 0.4, 1.0, 1.0), wR: Math.max(touch, 0.3), ...moodAt(t, [[0, 'neutral'], [T.centro, 'surprised'], [T.pelados, 'worried']]) }, t, 6); KUL.head.getWorldPosition(heads.kul);
    show(H1, { x: H1Xd, z: lerp(3.2, 1.0, prog(t, c[7] + 0.9, T.centro + 0.8)), face: -0.6, look: toCam(H1Xd, 1.3), walk: win(t, c[7] + 0.5, T.centro + 0.9, 0.2), phase: t * 1.8 + 1, stride: 0.34, handL: talk(t, H1Xd, 1.5, -1, 2), wL: 0.7, ...moodAt(t, [[0, 'neutral'], [T.centro, 'surprised']]) }, t, 7); H1.head.getWorldPosition(heads.h1);
    show(H2, { x: H2Xd, z: lerp(3.1, 1.2, prog(t, c[7] + 0.9, T.centro + 0.9)), face: 0.6, look: toCam(H2Xd, 1.3), walk: win(t, c[7] + 0.6, T.centro + 1.0, 0.2), phase: t * 1.8 + 2, stride: 0.34, handR: talk(t, H2Xd, 1.5, 1, 4), wR: 0.7, ...moodAt(t, [[0, 'neutral'], [T.centro, 'surprised']]) }, t, 8); H2.head.getWorldPosition(heads.h2);
    if (t >= T.parados - 0.1) { H1.root.visible = H2.root.visible = false; }
    G(qM[3], heads.kul, 0.0, 0.52, popIn(t, T.parados, c[8] - 0.05) * 0.8, 0.1 * Math.sin(t * 6));
  }

  // ------------------ DEBATE ------------------
  if (inS(t, 'f')) {
    const arg1 = Math.max(0, Math.sin(t * 7)), arg2 = Math.max(0, Math.sin(t * 7 + 2));
    const s1 = t >= T.cometa - 0.1 ? 0.0 : 1;
    show(SC1, { x: FX - 1.3, z: 0.3, face: 0.45, look: V(FX + 1.2, 1.4, 3.0), hop: 0, y: hop(t, T.discute + 0.1, 0.14, 0.4) + hop(t, T.aster, 0.12, 0.35), handR: V(FX - 0.6, 1.25 + 0.2 * arg1, 1.2), wR: 1, handL: V(FX - 2.0, 1.1, 1.1), wL: 0.5,
      ...moodAt(t, [[0, 'angry'], [T.discute, 'angry'], [T.teor, 'worried']]) }, t, 9); SC1.head.getWorldPosition(heads.s1);
    show(SC2, { x: FX + 1.3, z: 0.3, face: -0.45, look: V(FX - 1.2, 1.4, 3.0), y: hop(t, T.cometa + 0.05, 0.14, 0.4) + hop(t, T.locas, 0.12, 0.35), handL: V(FX + 0.6, 1.25 + 0.2 * arg2, 1.2), wL: 1, handR: V(FX + 2.0, 1.1, 1.1), wR: 0.5,
      ...moodAt(t, [[0, 'angry'], [T.cometa, 'angry'], [T.teor, 'worried']]) }, t, 10); SC2.head.getWorldPosition(heads.s2);
    const hide2 = inR(t, T.discute + 0.05, T.cometa - 0.15) || inR(t, T.locas - 0.1, END + 9), hide1 = inR(t, T.cometa - 0.15, T.teor - 0.15) || inR(t, T.prueba - 0.3, END + 9);
    if (hide1) SC1.root.visible = false; if (hide2) SC2.root.visible = false;
    G(qM[3], heads.s1, 0.0, 0.52, hide1 ? 0 : popIn(t, T.teor - 0.1, c[10] - 0.05) * 0.8, 0.1 * Math.sin(t * 6));
    G(qM[4], heads.s2, 0.0, 0.52, hide2 ? 0 : popIn(t, T.teor + 0.1, c[10] - 0.05) * 0.8, 0.1 * Math.sin(t * 6 + 1));
    G(xM[2], tmp.set(FX + 0.7, 2.9, -1.9), 0, 0, popIn(t, T.prueba - 0.2, c[10] - 0.05) * 1.6, 0.08 * Math.sin(t * 5));
  }
  lantF.rotation.z = 0.06 * Math.sin(t * 1.3);
}

// ---------------- cámara ----------------
// Cabeza de los muñecos: centro a y 1,36, radio 0,3. Primer plano = cámara a ~3 m de la cara (llena un tercio).
// Con fov 38 en vertical, el medio ancho visible es ~0,19 × distancia: los planos de dos personas van a ≥ 6 m.
// grupo apretado (expedición): primer plano más cerca, así no asoman brazos de los vecinos
const CU2 = (x, z, dx = 0) => ({ pos: [x + dx, 1.85, z + 2.7], look: [x, 1.55, z] });
// taiga: primer plano más picado (la bola de luz queda fuera de cuadro, nunca detrás de los carteles)
const CUt = (x, z, dx = 0) => ({ pos: [x + dx, 2.3, z + 3.3], look: [x, 1.5, z] });
// (un poco picado: así la bola de luz queda fuera de cuadro y nunca detrás de los carteles)
const CU = (x, z, dx = 0) => ({ pos: [x + dx, 1.95, z + 3.4], look: [x, 1.6, z] });          // primer plano de cara
const F0 = { pos: [-1.0, 0.8, 7.6], look: [-1.2, 2.6, -1] };                                 // cuadro 0 y final (loop)
const TWO = { pos: [-0.95, 3.2, 8.8], look: [-0.95, 0.9, 0] };                               // los dos pastores
const HIGH2 = { pos: [-1.1, 4.6, 6.8], look: [-1.1, 0.6, 1.5] };                             // picado de los dos pastores
const SKY = { pos: [-0.3, 0.35, 5.6], look: [-1.3, 3.6, -6] };                             // contrapicado: pastor + cielo
k.shots([
  // F1 TAIGA: los dos pastores grandes desde el cuadro 0, la bola cruza arriba
  { t: 0, ...F0 },
  { t: 1.05, ...CUt(PX, 2.0, -0.6) },                                                          // cara del pastor
  { t: 1.8, ...SKY },                                                                        // contrapicado: se tapa
  { t: 2.5, pos: [-0.2, 2.4, 12.6], look: [-0.2, 2.0, -3] },                               // general: el bosque cae, renos
  { t: 3.3, ...CUt(MX, 1.5, 0.3) },                                                          // cara de la pastora
  // F2
  { t: 4.38, ...TWO },
  { t: 5.25, ...HIGH2 },
  { t: 5.95, pos: [-2.2, 0.4, 5.4], look: [-0.6, 3.8, -6] },                                 // contrapicado: la bola se apaga
  { t: 6.75, ...CUt(PX, 2.0, -0.6) },
  { t: 7.45, ...CUt(MX, 1.5, 0.3) },
  // F3: la onda
  { t: 8.22, pos: [-0.5, 2.0, 11.4], look: [-0.5, 1.0, 0] },                                 // renos que cruzan, árboles detrás
  { t: 9.25, pos: [-0.6, 5.6, 15.0], look: [-0.6, 1.0, -7] },                                // picado: cascada de árboles
  { t: 10.1, ...CUt(PX, 2.0, -0.6) },                                                         // se tapa la cara
  { t: 10.9, pos: [0.2, 0.4, 5.2], look: [-1.6, 3.4, -5] },                                  // contrapicado: árboles cayendo
  { t: 11.75, pos: [-1.0, 1.7, 7.9], look: [-1.0, 1.4, 1.5] },                               // la pastora sale volando
  { t: 13.05, ...HIGH2 },                                                                    // picado: cae sentada
  // F4 EUROPA
  { t: c[3], pos: [BX, 2.0, 15.6], look: [BX, 2.0, 0], cut: true },
  { t: 14.75, ...CU(BX + 0.1, 1.4) },
  { t: 15.4, pos: [BX - 0.3, 0.5, 6.2], look: [BX + 0.3, 4.0, -8] },                         // contrapicado: el cielo brilla
  { t: 16.35, ...CU(BX - 1.9, 1.2, 0.2) },
  { t: 17.15, pos: [BX + 1.05, 3.2, 7.8], look: [BX + 1.05, 1.1, 1.2] },                     // picado de dos
  { t: 17.85, ...CU(BX + 2.0, 1.1, -0.2) },
  // F5 BOSQUE CAÍDO 1927
  { t: c[4], pos: [CX - 0.9, 2.0, 8.2], look: [CX - 0.9, 1.2, 0], cut: true },
  { t: 19.2, ...CU(CX - 0.9, 1.7, 0.2) },
  { t: 19.9, pos: [CX - 0.9, 0.35, 4.8], look: [CX - 0.9, 2.6, -3] },                        // contrapicado con troncos
  { t: 20.45, pos: [CX + 0.3, 1.6, 10.7], look: [CX + 0.3, 1.2, 1.5] },                      // llega la expedición
  { t: 21.15, pos: [CX + 0.3, 6.5, 10.5], look: [CX + 0.3, 0.5, 1.3] },                       // picado
  // F6
  { t: c[5], pos: [CX + 1.1, 1.5, 10.4], look: [CX + 1.1, 1.1, 1.2] },                        // los tres
  { t: 22.8, ...CU2(CX + 1.1, 1.0) },                                                    // Kulik (solo)
  { t: 23.45, pos: [CX + 1.3, 0.5, 3.5], look: [CX + 1.1, 1.8, 0.4] },                       // contrapicado de Kulik
  { t: 24.15, pos: [CX + 1.1, 2.8, 9.6], look: [CX + 1.1, 0.7, 1.6] },                       // general con el pozo
  { t: 24.85, pos: [CX + 2.45, 1.5, 4.6], look: [CX + 2.35, 1.0, 1.4] },                    // detalle: cavan
  { t: 25.4, ...CU2(CX, 1.5, 0.25) },
  // F7: no hay cráter
  { t: c[6], pos: [CX + 1.1, 6.5, 8.0], look: [CX + 1.1, 0, 1.2] },                          // picado amplio
  { t: 26.52, ...CU2(CX + 1.1, 1.0) },                                                   // Kulik sorprendido
  { t: 27.2, pos: [CX + 1.1, 1.5, 9.2], look: [CX + 1.1, 1.1, 1.2] },                        // los tres y el pozo con ✗
  { t: 27.85, ...CU2(CX, 1.5, 0.1) },                                                      // primer plano: ni un pedazo
  { t: 28.65, pos: [CX + 1.1, 0.4, 9.8], look: [CX + 1.1, 2.2, 0] },                         // contrapicado: se encogen
  { t: 29.4, ...CU2(CX + 2.2, 1.3, 0.1) },
  // F8 ABANICO
  { t: c[7], pos: [DX, 9.5, 10.5], look: [DX, 0, -2.2], cut: true },                         // vista alta
  { t: 31.3, pos: [DX + 0.1, 6.0, 9.6], look: [DX + 0.1, 0.5, 0] },                          // más cerca
  { t: 32.3, pos: [DX + 0.1, 1.6, 10.6], look: [DX + 0.1, 1.2, 1.5] },                       // caminan entre troncos
  { t: 33.3, ...CU2(DX + 0.15, 1.3) },                                                 // Kulik
  { t: 34.0, pos: [DX + 3.0, 0.5, -0.6], look: [DX, 2.6, -2.2] },                            // contrapicado de los pelados
  { t: 34.9, pos: [DX + 0.15, 1.9, 4.6], look: [DX + 0.1, 1.75, 0.0] },                      // Kulik en el centro
  { t: 35.7, pos: [DX + 1.2, 4.6, 3.6], look: [DX, 0.5, -1.6] },                             // picado
  { t: 36.45, pos: [DX - 0.8, 1.9, 3.8], look: [DX + 0.05, 1.75, 0.4] },                     // toca el tronco
  // F9 TAIGA: la explicación
  { t: c[8], pos: [-1.1, 0.8, 8.0], look: [-1.8, 3.4, -6], cut: true },
  { t: 38.3, ...CUt(PX, 2.0, -0.6) },
  { t: 39.05, pos: [0.1, 0.5, 9.5], look: [-2.7, 5.8, -13] },                                // la roca con cola
  { t: 39.95, pos: [-0.6, 2.4, 13.5], look: [-0.8, 3.6, -8] },                               // estalla en el aire
  { t: 40.65, ...CUt(MX, 1.5, 0.3) },                            // cara de la pastora (picado: la bola queda fuera)
  { t: 41.3, pos: [-0.6, 3.4, 15.0], look: [-0.8, 3.6, -8] },                                // general: la altura
  { t: 42.0, ...HIGH2 },
  // F10 DEBATE
  { t: c[9], pos: [FX, 1.9, 10.6], look: [FX, 2.0, 0], cut: true },
  { t: 43.68, ...CU(FX - 1.3, 0.3, 0.2) },                                                   // científico 1
  { t: 44.5, pos: [FX - 0.9, 3.0, 3.0], look: [FX - 0.9, 3.0, -2.2] },                       // pizarrón: asteroide
  { t: 45.32, ...CU(FX + 1.3, 0.3, -0.2) },                                                  // científico 2
  { t: 45.95, pos: [FX + 1.0, 0.8, 3.4], look: [FX + 1.3, 1.8, 0.3] },                      // contrapicado
  { t: 46.41, pos: [FX, 1.8, 10.6], look: [FX, 1.9, 0] },                                     // los dos con "?"
  { t: 47.07, ...CU(FX - 1.3, 0.3, 0.2) },
  { t: 47.6, pos: [FX - 1.0, 3.6, 3.4], look: [FX - 1.3, 1.1, 0.3] },                        // picado
  { t: 48.07, pos: [FX + 0.45, 2.75, 2.5], look: [FX + 0.45, 2.7, -2.2] },                   // pizarrón con ✗
  // F11 FINAL: igual que el cuadro 0
  { t: c[10], ...F0, cut: true },
  { t: 49.7, ...CUt(PX, 2.0, -0.6) },
  { t: 50.4, ...HIGH2 },
  { t: 51.3, ...CUt(MX, 1.5, 0.3) },
  { t: 51.95, pos: [-1.0, 0.4, 8.4], look: [-1.2, 3.8, -6] },                                // contrapicado a la bola, los dos
  { t: 52.75, ...CUt(PX, 2.0, -0.6) },
], { sway: 0.03, push: 0.09, move: 0.28 });

// ---------------- carteles ----------------
const Tg = (text, from, to, big = true, extra = {}) => tag({ text, big, off: BIG, from, to, ...extra });
const TgA = (text, from, to) => Tg(text, from, to, true, { off: [540, 215] });
TgA('Siberia, 1908', -0.4, T.bosque + 0.3);
TgA('¡Todo cae!', T.bosque + 0.4, c[1] - 0.05);
TgA('¿Qué cayó?', c[1] + 0.05, T.nunca - 0.15);
TgA('Nunca apareció', T.nunca - 0.1, c[2] - 0.05);
Tg('Árboles caídos', c[2] + 0.05, T.mas - 0.05);
Tg('+2.000 km²', T.mas, T.siente - 0.1);
Tg('A cientos de km', T.siente - 0.05, c[3] - 0.05);
Tg('Europa, de noche', c[3] + 0.05, c[4] - 0.05);
Tg('Nadie fue', c[4] + 0.05, T.veinte - 0.1);
Tg('1927', T.veinte - 0.05, c[5] - 0.05);
Tg('Busca el cráter', c[5] + 0.05, c[6] - 0.05);
Tg('¡Sin cráter!', T.vozImp + 0.05, T.pedazo - 0.2);
Tg('Ni un pedazo', T.pedazo - 0.15, c[7] - 0.05);
Tg('Caídos en abanico', c[7] + 0.05, T.centro - 0.1);
Tg('De pie, sin ramas', T.centro - 0.05, c[8] - 0.05);
TgA('Estalla en el aire', c[8] + 0.05, T.km9 - 0.3);
TgA('Unos 6 a 10 km', T.km9 - 0.25, c[9] - 0.05);
Tg('¿Asteroide o cometa?', c[9] + 0.05, T.teor - 0.15);
Tg('Sin pruebas', T.teor - 0.1, c[10] - 0.05);
TgA('Hasta hoy…', c[10], T.nadie2 + 0.3);
TgA('¿Qué fue?', T.nadie2 + 0.35, END + 1);
tag({ text: 'Leonid Kulik', at: () => heads.kul, off: [190, -170], from: 24.25, to: 24.8 });

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.45);
sfx(T.bosque - 0.3, 'riser', 0.6); sfx(T.bosque + 0.1, 'thud', 0.55); sfx(T.bosque + 0.8, 'thud', 0.45);
sfx(T.onda, 'thud', 0.45); sfx(T.onda + 1.3, 'thud', 0.4); sfx(T.siente, 'puff', 0.5);
sfx(T.vozImp, 'riser_to', 0.8); sfx(T.vozImp, 'boom', 0.55);
sfx(T.estallo - 0.3, 'riser_to', 0.7); sfx(T.estallo, 'boom', 0.5);
sfx(T.pedazo + 0.1, 'puff', 0.4); sfx(T.crat - 0.3, 'tap', 0.35);
sfx(T.centro - 0.05, 'clang', 0.35);
sfx(T.prueba - 0.3, 'tap', 0.4);
sfx(T.nadie2, 'boom', 0.4);

k.run(frame);
