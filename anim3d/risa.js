// Episodio (misterios, lote 4, variante "compartir"): la epidemia de risa de Tanganica (1962).
// Decorados lado a lado en x:
//   0 AULA (bancos, las alumnas de celeste)   20 FRENTE (pizarrón con el contador, calendario, maestros de granate)
//   40 ESCUELA por fuera (portón, cartel CERRADO/ABIERTO, lago y escuelitas en las lomas)
//   80 PUEBLO (chozas redondas, tablero con el contador de contagiados)   120 CONSULTORIO (médicos de blanco, mapa)
// Bandos por color: alumnas celeste, adultos de la escuela granate, médicos blanco, gente del pueblo colores varios.
//
// Lista de tomas (una cada 1,5-2,5 s) y qué suma cada eslabón:
//  0,0  AULA  3 alumnas en primera fila a carcajadas (cuadro 0 + cartel "¡NO PODÍAN PARAR!")
//  1,6  AULA  zoom de un tirón a la del medio: se tienta, "JA" al costado
//  c1   AULA  plano general: la risa salta banco por banco (eslabón: +5 alumnas)
//  banco AULA zoom a la fila de atrás riéndose
//  c2   AULA  primer plano: ríe y llora (lágrimas)
//  desm AULA  una se desmaya sobre el banco (eslabón: desmayo)
//  c3   FRENTE los dos maestros de brazos cruzados (burla: "¡Están jugando!")
//  jug  FRENTE zoom al maestro que señala el pizarrón
//  estu FRENTE zoom a la maestra, regla contra la mesa
//  c4   FRENTE pizarrón: el maestro escribe, siguen las clases
//  sem  FRENTE calendario que pasa de mes (ENE → FEB → MAR)
//  nov  FRENTE contador del pizarrón: 95 / 159 (eslabón: la cifra como objeto)
//  c5   FRENTE la maestra quieta entre dos alumnas que se ríen
//  maes FRENTE primer plano de la maestra, "?" al costado (eslabón: a los adultos no les agarra)
//  c6   ESCUELA el maestro cuelga el cartel CERRADO en el portón (eslabón: cierran)
//  cier ESCUELA zoom al cartel
//  mand ESCUELA las chicas se van con valijas (eslabón: a casa)
//  c7   PUEBLO llega una alumna con su valija
//  cont PUEBLO la gente se tienta uno por uno
//  dosc PUEBLO tablero: 217 (eslabón: el contador del pueblo)
//  c8   ESCUELA cartel ABIERTO, vuelven a entrar
//  otra FRENTE pizarrón "+57", dos alumnas a carcajadas (eslabón)
//  c9   ESCUELA CERRADO otra vez
//  otra ESCUELA plano abierto: cruces rojas en las escuelitas de las lomas (eslabón: otras escuelas)
//  c10  CONSULTORIO médico con jeringa y una alumna (eslabón: análisis)
//  comi CONSULTORIO microscopio, bolsa de maíz y jarra de agua
//  c11  CONSULTORIO hojas que se sellan NORMAL (eslabón)
//  vene CONSULTORIO el médico se encoge de hombros
//  c12  CONSULTORIO mapa: 14 cruces que van apareciendo, "~1.000" y "18 MESES" escritos en el mapa
//  mil  CONSULTORIO zoom al mapa
//  c13  CONSULTORIO los dos médicos (impacto) / bost: zoom, el primero bosteza
//  c14  CONSULTORIO el segundo bosteza sin querer (analogía casera)
//  c15  AULA  pilas de libros, gotas de sudor / estr: zoom; ondas que pasan de cabeza en cabeza / cuer: plano medio
//  c16  CONSULTORIO médico con "?" (no se pudo probar del todo)
//  c17  ESCUELA plano abierto con el lago: cartel "TANGANICA · 1962" (anclaje)
//  c18  AULA  vuelve la primera imagen (loop): las tres se ríen, ahora tranquilas; cola: "MANDÁSELO A ALGUIEN…"
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('risa', { sky: [[0, '#4fa3e0'], [0.55, '#a9dcf3'], [1, '#fbe9c4']] });
const { scene, c, at, END, sfx, tag } = k;
const AX = 0, FX = 20, EX = 40, VX = 80, LX = 120;
const VOZ = k.timing.words[k.timing.words.length - 1].end + 0.12;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), hv = V(0, 0, 0);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };

// ---------------- tiempos ----------------
const T = {
  clase: at('clase'), parar: at('parar'),
  saltar: at('saltar', c[1]), banco: at('banco', c[1]),
  lloran: at('lloran', c[2]), desm: at('desmayarse', c[2]),
  adultos: at('adultos', c[3]), jugando: at('jugando', c[3]), estudiar: at('estudiar', c[3]),
  siguen: at('siguen', c[4]), semanas: at('semanas', c[4]), noventa: at('noventa', c[4]), ciento: at('ciento', c[4]),
  raro: at('raro', c[5]), maestros: at('maestros', c[5]),
  siete: at('siete', c[6]), cierran: at('cierran', c[6]), mandan: at('mandan', c[6]),
  viaja: at('viaja', c[7]), pueblo: at('pueblo', c[7]), contagian: at('contagian', c[7]), dosc: at('doscientas', c[7]),
  reabren: at('reabren', c[8]), otras8: at('otras', c[8]), cinc: at('cincuenta', c[8]), largan8: at('largan', c[8]),
  vuelven: at('vuelven', c[9]), otras9: at('otras', c[9]), cierran9: at('cierran', c[9]),
  medicos: at('medicos', c[10]), sangre: at('sangre', c[10]), comida: at('comida', c[10]), agua: at('agua', c[10]),
  normal: at('normal', c[11]), veneno: at('veneno', c[11]), infec: at('infeccion', c[11]),
  catorce: at('catorce', c[12]), mil: at('mil', c[12]), ano: at('ano', c[12]),
  expl: at('la', c[13]), bostezo: at('bostezo', c[13]),
  bosteza: at('bosteza', c[14]), lado: at('lado', c[14]),
  psico: at('psicogena', c[15]), estres: at('estres', c[15]), cuerpo: at('cuerpo', c[15]),
  probar: at('probar', c[16]),
  tang: at('tanganica', c[17]), tanz: at('tanzania', c[17]),
  nadie18: at('nadie', c[18]), risa18: at('risa', c[18]),
};

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
/** Pizarra o cartel que se redibuja (contador): devuelve { mesh, set(key, paint) }. */
function liveBoard(w, h, px = 512) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * h / w);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
  let last = null;
  return { mesh, set(key, paint) { if (key === last) return; last = key; paint(cv.getContext('2d'), cv.width, cv.height); t.needsUpdate = true; } };
}
/** "JA" que sube al costado de una cabeza (texto de la escena, chico). */
function jaMesh() {
  const t = canvasTex(256, 128, g => { g.font = '800 100px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 18; g.strokeStyle = '#1e1428'; g.strokeText('JA', 128, 70); g.fillStyle = '#ffd23a'; g.fillText('JA', 128, 70); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }));
  m.renderOrder = 10; m.visible = false; scene.add(m); return m;
}
const CELESTE = 0x6fb7e6, GRANATE = 0x8a2f3e, HAIR = 0x1b120c;
const SKINS = [0x8a5a3c, 0x6e4630, 0x9a6844, 0x7a4e34, 0xa0704a, 0x5e3c28, 0x8f5e40, 0x744a30];

// ---------------- personajes ----------------
function addSkirt(toon, color, y = 0.5, h = 0.3) {
  const sk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, h, 22, 1, true), flat(color, { side: THREE.DoubleSide })), 0.014);
  sk.position.y = y; toon.head.parent.add(sk); return sk;
}
function puffs2(toon, color) {
  for (const s of [-1, 1]) { const p = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), flat(color)), 0.016); p.position.set(s * 0.2, 0.2, -0.08); toon.head.add(p); }
}
function girl(i) {
  const t = makeToon({ shirt: CELESTE, skin: SKINS[i % SKINS.length], hair: HAIR, detail: ['collar'], trim: 0xffffff });
  addSkirt(t, 0x4f93c4); puffs2(t, HAIR); scene.add(t.root); return t;
}
const G = Array.from({ length: 8 }, (_, i) => girl(i));
const maestro = makeToon({ shirt: GRANATE, skin: 0x5e3c28, hair: HAIR, mustache: true, detail: ['collar', 'buttons'], trim: 0xf4f1e8 }); scene.add(maestro.root);
const maestra = makeToon({ shirt: GRANATE, skin: 0x7a5038, hair: HAIR, detail: ['collar', 'buttons'], trim: 0xf4f1e8 }); scene.add(maestra.root);
addSkirt(maestra, 0x5a1f2a, 0.46, 0.4);
{ const bun = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), flat(HAIR)), 0.016); bun.position.set(0, 0.3, -0.12); maestra.head.add(bun); }
// anteojos del maestro
{ const gl = new THREE.Group(); maestro.head.add(gl); gl.position.set(0, 0.02, 0.29);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 20), INK); r.position.x = s * 0.118; gl.add(r); }
  const br = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.014), INK); gl.add(br); }
const docA = makeToon({ shirt: 0xf4f6fb, skin: 0xf0c296, hair: 0x9aa0a8, detail: ['collar', 'buttons'], trim: 0xdfe6f0 }); scene.add(docA.root);
const docB = makeToon({ shirt: 0xf4f6fb, skin: 0x6e4630, hair: HAIR, mustache: true, detail: ['collar', 'buttons'], trim: 0xdfe6f0 }); scene.add(docB.root);
for (const d of [docA, docB]) { const coat = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.27, 0.42, 22, 1, true), flat(0xf4f6fb, { side: THREE.DoubleSide })), 0.014); coat.position.y = 0.52; d.head.parent.add(coat);
  const steth = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 6, 20, PI), INK); steth.rotation.z = PI; steth.position.set(0, 1.0, 0.18); d.head.parent.add(steth); }
const VCOL = [[0xe0822e, 0x6e4630], [0x3f9a5a, 0x8a5a3c], [0xd9b23a, 0x5e3c28], [0x8a5ab8, 0x9a6844], [0xc8443a, 0x7a4e34]];
const villagers = VCOL.map(([shirt, skin], i) => { const t = makeToon({ shirt, skin, hair: HAIR, detail: i % 2 ? ['belt'] : ['collar'], trim: 0xf0d78a, mustache: i === 1 || i === 4 }); if (i === 0 || i === 3) { addSkirt(t, i ? 0x5a3a8a : 0xb05a1e, 0.46, 0.4); puffs2(t, HAIR); } scene.add(t.root); return t; });

// objetos de mano
function suitcase() { const g = new THREE.Group(); block(g, 0x8a5a33, -0.16, 0.16, -0.3, -0.06, 0.06, -0.06, 0.012); block(g, 0x2b2118, -0.05, 0.05, -0.06, -0.02, 0.015, -0.015, 0.008); scene.add(g); return g; }
const cases = [suitcase(), suitcase(), suitcase()];
const ruler = new THREE.Group(); scene.add(ruler); block(ruler, 0xd9a441, -0.02, 0.02, -0.02, 0.5, 0.008, -0.008, 0.008);
const chalk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.08, 8), flat(0xffffff)), 0.006); scene.add(chalk);
const syringe = new THREE.Group(); scene.add(syringe);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 10), new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.8 })), 0.008); b.rotation.z = PI / 2; syringe.add(b);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.07, 10), basic(0xc8303a)); liq.rotation.z = PI / 2; liq.position.x = 0.04; syringe.add(liq);
  const n = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 6), basic(0x9aa0a8)); n.rotation.z = PI / 2; n.position.x = 0.12; syringe.add(n);
  const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6), flat(0xdfe3ea)), 0.005); p.rotation.z = PI / 2; p.position.x = -0.11; syringe.add(p); }

// =====================================================================================
// AULA (x = 0)
// =====================================================================================
surface(scene, tex.planks({ base: '#b07a48', line: '#7a5030' }, 8, 6), 16, 14, AX, 0.001, 0, true);
const wallPaint = (g, W, H) => { g.fillStyle = '#f3e2bd'; g.fillRect(0, 0, W, H); const r = rng(4); g.fillStyle = 'rgba(200,170,120,0.18)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.ellipse(r() * W, r() * H, 8 + r() * 30, 4 + r() * 12, 0, 0, 7); g.fill(); }
  g.fillStyle = '#5f9a6a'; g.fillRect(0, H * 0.86, W, H * 0.14); g.fillStyle = '#1e1428'; g.fillRect(0, H * 0.855, W, 6); };
picture(scene, 16, 7, AX, 3.5, -2.3, wallPaint, 1024);
windowPic(scene, 0.85, 1.05, AX - 2.0, 1.6, -2.28, { sky: '#9fd0ea', curtain: '#3f8f6b' });
const GA = [[-0.8, 0.65], [0, 0.65], [0.8, 0.65], [-0.4, -0.45], [0.4, -0.45], [-0.8, -1.5], [0, -1.5], [0.8, -1.5]];
const books = [];
for (const [x, z] of GA) {
  block(scene, 0x9a6638, AX + x - 0.3, AX + x + 0.3, 0.55, 0.61, z + 0.62, z + 0.22, 0.012);           // tapa
  block(scene, 0x7a4b2a, AX + x - 0.29, AX + x + 0.29, 0.0, 0.55, z + 0.62, z + 0.58, 0.012);         // frente
  const pile = new THREE.Group(); pile.position.set(AX + x + 0.12, 0.61, z + 0.42); scene.add(pile);
  ['#c8443a', '#3f6ea8', '#d9a441', '#3f8f6b', '#8a5ab8'].forEach((col, i) => block(pile, new THREE.Color(col).getHex(), -0.1 + (i % 2) * 0.01, 0.1, i * 0.05, i * 0.05 + 0.045, 0.07, -0.07, 0.008));
  pile.visible = false; books.push(pile);
}
// pizarrón chico en la pared lateral no: el pizarrón está en el FRENTE (x = 20). Ventilador de techo que gira.
const fan = new THREE.Group(); fan.position.set(AX, 3.3, -0.4); scene.add(fan);
{ block(fan, 0x2b2f3a, -0.015, 0.015, 0, 0.6, 0.015, -0.015, 0.004); for (let i = 0; i < 3; i++) { const b = new THREE.Group(); b.rotation.y = i * 2 * PI / 3; fan.add(b); block(b, 0x6a4a2a, 0.05, 0.55, -0.01, 0.01, 0.06, -0.06, 0.008); } }

// =====================================================================================
// PIZARRÓN, CALENDARIO Y MESA: en la misma aula, a la derecha de los bancos (así no hay cortes entre aula y frente)
// =====================================================================================
const BC = { x: AX + 2.5, y: 2.35, w: 2.3, h: 1.0 };
block(scene, 0x7a4b2a, BC.x - BC.w / 2 - 0.06, BC.x + BC.w / 2 + 0.06, BC.y - BC.h / 2 - 0.06, BC.y + BC.h / 2 + 0.06, -2.29, -2.27, 0.014);   // marco
const board = liveBoard(BC.w, BC.h, 1024); board.mesh.position.set(BC.x, BC.y, -2.26); scene.add(board.mesh);
block(scene, 0x9a6638, BC.x - BC.w / 2, BC.x + BC.w / 2, BC.y - BC.h / 2 - 0.1, BC.y - BC.h / 2 - 0.04, -2.12, -2.27, 0.01);   // bandeja de tizas
function drawBoard(g, W, H, big, small) {
  g.fillStyle = '#2f5a45'; g.fillRect(0, 0, W, H);
  const r = rng(12); g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 18; for (let i = 0; i < 10; i++) { g.beginPath(); const x = r() * W; g.moveTo(x, r() * H); g.lineTo(x + 140, r() * H); g.stroke(); }
  g.fillStyle = '#f4f1e8'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (small) { g.font = '600 60px Montserrat'; g.fillText(small, W / 2, H * 0.24); }
  if (big) { g.font = `800 ${big.length > 6 ? 150 : 180}px Montserrat`; g.fillText(big, W / 2, H * 0.62); }
}
const CALX = AX + 4.25, CALY = 2.15;
const cal = liveBoard(0.5, 0.62, 256); cal.mesh.position.set(CALX, CALY, -2.27); scene.add(cal.mesh);
function drawCal(g, W, H, month) { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.fillRect(8, 8, W - 16, H - 16); g.fillStyle = '#c8303a'; g.fillRect(8, 8, W - 16, 70);
  g.fillStyle = '#ffffff'; g.font = '800 44px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1962', W / 2, 44);
  g.fillStyle = '#1e1428'; g.font = '800 92px Montserrat'; g.fillText(month, W / 2, H * 0.52);
  g.fillStyle = '#9aa0a8'; for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) g.fillRect(28 + i * 34, H * 0.7 + j * 22, 20, 12); }
const calPage = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.5), basic(0xffffff)); calPage.geometry.translate(0, -0.25, 0); calPage.position.set(CALX, CALY + 0.25, -2.25); scene.add(calPage);
block(scene, 0x7a4b2a, AX + 3.6, AX + 4.6, 0.72, 0.8, 0.0, -0.7, 0.014);                             // mesa
block(scene, 0x5a3a20, AX + 3.65, AX + 4.55, 0, 0.72, -0.05, -0.09, 0.012);
['#c8443a', '#3f6ea8', '#d9a441'].forEach((col, i) => block(scene, new THREE.Color(col).getHex(), AX + 3.75, AX + 4.05, 0.8 + i * 0.05, 0.845 + i * 0.05, -0.2, -0.45, 0.008));

// =====================================================================================
// ESCUELA por fuera (x = 40): edificio, portón, cartel, lago, lomas con otras escuelas
// =====================================================================================
surface(scene, tex.grass({ base: '#8fb85a', blade: '#6f9a40', light: '#a8cc6a', seed: 4 }, 10, 8), 30, 30, EX, 0.001, 0, true);
{ const path = surface(scene, tex.cobble({ base: '#d9b98a', line: '#b89668', rows: 6, cols: 3 }, 1, 6), 1.0, 8, EX + 0.8, 0.003, 3, true); path.material.color.set(0xeeeeee); }
const lake = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), basic(0x4f9ed8)); lake.rotation.x = -PI / 2; lake.position.set(EX, 0.004, -12); scene.add(lake);
const lakeShine = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.06), basic(0xcfeaff)); m.rotation.x = -PI / 2; m.position.set(EX - 8 + i * 2.2, 0.006, -9 - (i % 3) * 1.6); scene.add(m); return m; });
hills(scene, EX, -17, [[-9, 5.5, 0x7fae6a], [-1, 4.2, 0x8fbf76], [7, 5.0, 0x7fae6a]]);
hills(scene, EX, -7.2, [[-5, 2.6, 0x9ac874], [5.5, 2.4, 0x9ac874]]);
k.cloud(EX - 3, 6.8, -14, 1.1); k.cloud(EX + 2.5, 7.8, -14, 0.9); k.cloud(EX + 6, 6.3, -14, 0.8);
k.birds([[EX, 5.6, 0], [EX, 6.2, 6]], -9);
function bananaPlant(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const tr = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.3, 10), flat(0x8a9a4a)), 0.014); tr.position.y = 0.65; g.add(tr);
  for (let i = 0; i < 6; i++) { const lf = new THREE.Group(); lf.position.y = 1.25; lf.rotation.y = i * PI / 3; g.add(lf);
    const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 8), flat(i % 2 ? 0x4f9a3a : 0x5fae48)), 0.016); m.scale.set(1, 0.08, 0.26); m.position.set(0.42, 0.12, 0); m.rotation.z = -0.4; lf.add(m); }
  return g;
}
const bananas = [[-4.2, -1.8, 1.1], [3.7, -0.6, 1.0], [-6.0, -3.6, 1.0], [9.6, -3.0, 0.9]].map(([x, z, s]) => bananaPlant(EX + x, z, s));
// el edificio
block(scene, 0xe8c98a, EX - 3.0, EX + 3.0, 0, 2.0, -1.3, -2.8, 0.02);
{ const roof = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 6.4, 3, 1), flat(0xa8442e)), 0.02); roof.rotation.z = PI / 2; roof.rotation.x = PI / 2 + PI / 6; roof.scale.set(1, 1, 0.55); roof.position.set(EX, 2.35, -2.05); scene.add(roof); }
for (const x of [-2.3, -1.2, 1.9]) { block(scene, 0x3f6ea8, EX + x - 0.32, EX + x + 0.32, 0.8, 1.55, -1.26, -1.3, 0.012); k.plane(scene, 0xcfeaf7, 0.5, 0.6, EX + x, 1.17, -1.25); }
block(scene, 0x6a3a22, EX + 0.45, EX + 1.15, 0, 1.6, -1.25, -1.3, 0.014);                               // puerta
const schoolSign = k.sign('ESCUELA', 1.1, 0.3, { bg: '#ffffff', fg: '#8a2f3e' }); schoolSign.position.set(EX + 0.9, 2.45, -0.85); scene.add(schoolSign);
// cerco y portón
for (let x = -3.4; x <= 3.4; x += 0.42) { if (x > 0.2 && x < 1.4) continue; block(scene, 0xf4f1e8, EX + x - 0.04, EX + x + 0.04, 0, 0.85, 0.24, 0.16, 0.01); }
block(scene, 0xf4f1e8, EX - 3.5, EX + 0.25, 0.55, 0.62, 0.22, 0.18, 0.008); block(scene, 0xf4f1e8, EX + 1.35, EX + 3.5, 0.55, 0.62, 0.22, 0.18, 0.008);
// cartel en un poste en el patio: "+57" al reabrir
const post = new THREE.Group(); post.position.set(EX - 0.5, 0, 0.4); scene.add(post);
block(post, 0x7a4b2a, -0.04, 0.04, 0, 1.3, 0.04, -0.04, 0.012); block(post, 0x7a4b2a, -0.31, 0.31, 1.27, 1.83, 0.0, -0.05, 0.012);
const postBoard = liveBoard(0.56, 0.48, 512); postBoard.mesh.position.set(0, 1.55, 0.01); post.add(postBoard.mesh); post.visible = false;const gate = new THREE.Group(); gate.position.set(EX + 0.3, 0, 0.2); scene.add(gate);
for (let i = 0; i < 5; i++) block(gate, 0x2b2f3a, 0.05 + i * 0.22, 0.09 + i * 0.22, 0, 1.0, 0.02, -0.02, 0.008);
block(gate, 0x2b2f3a, 0, 1.0, 0.85, 0.9, 0.02, -0.02, 0.008); block(gate, 0x2b2f3a, 0, 1.0, 0.2, 0.25, 0.02, -0.02, 0.008);
const signClosed = k.sign('CERRADO', 0.5, 0.2, { bg: '#c8303a', fg: '#ffffff' }); signClosed.position.set(0.36, 0.62, 0.04); gate.add(signClosed);
const signOpen = k.sign('ABIERTO', 0.5, 0.2, { bg: '#3f9a5a', fg: '#ffffff' }); signOpen.position.set(0.36, 0.62, 0.045); gate.add(signOpen);
// escuelitas en las lomas (otras escuelas)
const farSchools = [[4.3, -6.2], [5.7, -7.4], [7.0, -6.0], [8.3, -7.2]].map(([x, z]) => {
  const g = new THREE.Group(); g.position.set(EX + x, 0, z); scene.add(g);
  block(g, 0xe8c98a, -0.55, 0.55, 0, 0.55, 0.3, -0.3, 0.012);
  const rf = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.4, 4), flat(0xa8442e)), 0.012); rf.rotation.y = PI / 4; rf.scale.set(1, 1, 0.55); rf.position.y = 0.75; g.add(rf);
  const X = k.glyph('X', '#e0303a', 0.9); return { g, X };
});

// =====================================================================================
// PUEBLO (x = 80): chozas redondas, plantas de banana, tablero con el contador
// =====================================================================================
surface(scene, tex.grass({ base: '#a8b65a', blade: '#8a9a40', light: '#c2cc78', seed: 9 }, 10, 8), 30, 30, VX, 0.001, 0, true);
{ const yard = new THREE.Mesh(new THREE.CircleGeometry(4.2, 40), new THREE.MeshLambertMaterial({ color: 0xd9b07a })); yard.rotation.x = -PI / 2; yard.scale.y = 0.55; yard.position.set(VX, 0.003, -0.2); yard.receiveShadow = true; scene.add(yard); }
hills(scene, VX, -16, [[-8, 5.5, 0x7fae6a], [0, 4.5, 0x8fbf76], [8, 5.2, 0x7fae6a]]);
k.cloud(VX - 2.5, 6.9, -14, 1.0); k.cloud(VX + 3, 7.6, -14, 0.8);
k.birds([[VX, 5.8, 3]], -9);
function hut(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const w = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 1.1, 24), flat(0xc98a4a)), 0.02); w.position.y = 0.55; w.receiveShadow = true; w.castShadow = true; g.add(w);
  const r = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.1, 24), flat(0xd9b65a)), 0.02); r.position.y = 1.6; r.castShadow = true; g.add(r);
  for (let i = 0; i < 3; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25 - 0.32 * (i + 1) + 0.04, 0.015, 4, 30), INK); ring.rotation.x = PI / 2; ring.position.y = 1.05 + 0.29 * (i + 1); g.add(ring); }
  const d = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.8), basic(0x3a2418)); d.position.set(0, 0.4, 0.955); g.add(d);
  return g;
}
hut(VX - 2.9, -2.6); hut(VX, -3.4, 1.1); hut(VX + 2.9, -2.4); hut(VX + 5.6, -4.4, 0.9); hut(VX - 5.6, -4.0, 0.9);
[[-4.4, -1.0, 1.0], [4.4, -1.0, 1.1], [1.6, -5.4, 1.0]].forEach(([x, z, s]) => bananaPlant(VX + x, z, s));
// tablero con el contador del pueblo
const vBoard = liveBoard(0.95, 0.62, 512); vBoard.mesh.position.set(VX + 2.25, 1.95, -0.55); scene.add(vBoard.mesh);
block(scene, 0x7a4b2a, VX + 1.72, VX + 2.78, 1.6, 2.3, -0.58, -0.62, 0.014); block(scene, 0x7a4b2a, VX + 2.21, VX + 2.29, 0, 1.6, -0.56, -0.64, 0.012);
function drawCount(g, W, H, n) { g.fillStyle = '#f4ead0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
  g.fillStyle = '#c8303a'; g.font = '800 170px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), W / 2, H * 0.52); }
const fireP = new THREE.Group(); fireP.position.set(VX - 1.9, 0, 0.6); scene.add(fireP);
{ for (let a = 0; a < 2 * PI - 0.01; a += PI / 4) { const st = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.06, 0), flat(0x8a8aa0)), 0.008); st.position.set(0.22 * Math.cos(a), 0.04, 0.22 * Math.sin(a)); fireP.add(st); }
  const pot = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12, 0, 2 * PI, 0.6, 2.2), flat(0x2b2f3a)), 0.014); pot.position.y = 0.28; fireP.add(pot); }
const steam = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false })); m.userData.k = i / 4; scene.add(m); return m; });
const chicken = new THREE.Group(); scene.add(chicken);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), flat(0xf4f1e8)), 0.012); b.scale.set(1.3, 1, 1); b.position.y = 0.16; chicken.add(b);
  const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0xf4f1e8)), 0.01); h.position.set(0.13, 0.27, 0); chicken.add(h);
  const cm = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), basic(0xc8303a)); cm.position.set(0.13, 0.34, 0); chicken.add(cm);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.05, 6), basic(0xe0a030)); bk.rotation.z = -PI / 2; bk.position.set(0.2, 0.27, 0); chicken.add(bk);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 4), basic(0xe0a030)); l.position.set(0, 0.05, s * 0.04); chicken.add(l); } }

// =====================================================================================
// CONSULTORIO (x = 120): mesa con microscopio, tubos, maíz, jarra, hojas NORMAL, mapa en la pared
// =====================================================================================
surface(scene, tex.tiles({ base: '#cfd8e2', line: '#9aa8b8', n: 4, seed: 7 }, 10, 8), 30, 30, LX, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#e6eef2', line: '#b8c6d0', n: 5, seed: 3 }, 14, 5), 30, 10, LX, 5, -1.8);
k.plane(scene, 0x1e1428, 30, 0.06, LX, 0.03, -1.79); k.plane(scene, 0x7fa8b8, 30, 0.9, LX, 0.45, -1.785);
windowPic(scene, 0.85, 1.05, LX + 2.8, 2.0, -1.78, { sky: '#9fd0ea', curtain: '#d9a441' });
block(scene, 0xdfe3ea, LX + 0.3, LX + 2.3, 0.78, 0.84, -0.3, -1.1, 0.014);                              // mesa
for (const x of [0.38, 2.22]) block(scene, 0x8a95ab, LX + x - 0.03, LX + x + 0.03, 0, 0.78, -0.35, -0.41, 0.008);
// microscopio
const micro = new THREE.Group(); micro.position.set(LX + 1.75, 0.84, -0.7); scene.add(micro);
{ block(micro, 0x2b2f3a, -0.14, 0.14, 0, 0.05, 0.12, -0.12, 0.01); block(micro, 0x2b2f3a, -0.03, 0.03, 0.05, 0.42, -0.06, -0.12, 0.008); block(micro, 0xdfe3ea, -0.1, 0.1, 0.16, 0.19, 0.1, -0.06, 0.008);
  const tb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.26, 12), flat(0x3a4466)), 0.008); tb.position.set(0, 0.36, -0.02); tb.rotation.x = 0.35; micro.add(tb); }
// tubos con sangre
const tubes = [];
{ const rack = new THREE.Group(); rack.position.set(LX + 0.25, 0.84, -0.95); scene.add(rack); block(rack, 0x8a95ab, -0.22, 0.22, 0, 0.08, 0.06, -0.06, 0.008);
  for (let i = 0; i < 4; i++) { const x = -0.15 + i * 0.1; const tb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 10), new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.6 })), 0.006); tb.position.set(x, 0.14, 0); rack.add(tb);
    const lq = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.1, 10), basic(0xc8303a)); lq.position.set(x, 0.09, 0); rack.add(lq); tubes.push(lq); } }
// jarra de agua
const jug = new THREE.Group(); jug.position.set(LX + 2.05, 0.84, -0.6); scene.add(jug);
{ const j = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.26, 14), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.7 })), 0.01); j.position.y = 0.13; jug.add(j);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.16, 14), basic(0x6ab0ff)); w.position.y = 0.09; jug.add(w); }
// bolsa de maíz
const sack = new THREE.Group(); sack.position.set(LX + 2.75, 0, -0.55); scene.add(sack);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.62, 16), flat(0xd9c49a)), 0.016); b.position.y = 0.31; sack.add(b);
  const top = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), flat(0xf0c64a)), 0.014); top.scale.y = 0.4; top.position.y = 0.62; sack.add(top);
  const lb = k.sign('MAÍZ', 0.36, 0.16, { bg: '#ffffff', fg: '#8a5a33' }); lb.position.set(0, 0.34, 0.29); sack.add(lb); }
// hojas de análisis que se sellan NORMAL
const papers = [0, 1, 2].map(i => { const g = new THREE.Group(); g.position.set(LX + 0.45 + i * 0.32, 0.845, -0.55); g.rotation.x = -PI / 2 + 0.5; scene.add(g);
  g.add(picture(g, 0.3, 0.38, 0, 0, 0, (gg, W, H) => { gg.fillStyle = '#ffffff'; gg.fillRect(0, 0, W, H); gg.strokeStyle = '#1e1428'; gg.lineWidth = 8; gg.strokeRect(4, 4, W - 8, H - 8); gg.fillStyle = '#9aa0a8'; for (let j = 0; j < 7; j++) gg.fillRect(24, 30 + j * 26, W - 48 - (j % 3) * 30, 9); }));
  const st = k.sign('NORMAL', 0.27, 0.1, { bg: '#e8f6ea', fg: '#2f8a45' }); st.position.set(0, -0.1, 0.004); g.add(st); g.userData.st = st; return g; });
const stamp = new THREE.Group(); scene.add(stamp);
block(stamp, 0x2f8a45, -0.05, 0.05, 0, 0.06, 0.05, -0.05, 0.01); block(stamp, 0x2b2f3a, -0.02, 0.02, 0.06, 0.18, 0.02, -0.02, 0.008);
// mapa en la pared: el lago, las 14 escuelas que se van tachando, "~1.000" y "18 MESES"
const MAP = { x: LX - 1.5, y: 2.35, w: 1.5, h: 1.2 };
const map = liveBoard(MAP.w, MAP.h, 768); map.mesh.position.set(MAP.x, MAP.y, -1.77); scene.add(map.mesh);
block(scene, 0x7a4b2a, MAP.x - MAP.w / 2 - 0.05, MAP.x + MAP.w / 2 + 0.05, MAP.y - MAP.h / 2 - 0.05, MAP.y + MAP.h / 2 + 0.05, -1.79, -1.785, 0.01);
const SCH = (() => { const r = rng(31), list = []; while (list.length < 14) { const x = 0.12 + r() * 0.5, y = 0.2 + r() * 0.5; if (Math.hypot(x - 0.72, y - 0.45) > 0.22) list.push([x, y]); } return list; })();
function drawMap(g, W, H, n, lbl) {
  g.fillStyle = '#efe2bf'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#4f9ed8'; g.beginPath(); g.ellipse(W * 0.78, H * 0.45, W * 0.2, H * 0.32, 0.2, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.stroke();
  g.strokeStyle = 'rgba(30,20,40,0.35)'; g.setLineDash([14, 10]); g.lineWidth = 5; g.beginPath(); g.moveTo(0, H * 0.14); g.lineTo(W * 0.62, H * 0.12); g.stroke(); g.setLineDash([]);
  SCH.forEach(([x, y], i) => { const X = x * W, Y = y * H; g.fillStyle = '#8a2f3e'; g.fillRect(X - 12, Y - 12, 24, 24);
    if (i < n) { g.strokeStyle = '#e0303a'; g.lineWidth = 9; g.beginPath(); g.moveTo(X - 18, Y - 18); g.lineTo(X + 18, Y + 18); g.moveTo(X + 18, Y - 18); g.lineTo(X - 18, Y + 18); g.stroke(); } });
  g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (lbl > 0) { g.font = '800 56px Montserrat'; g.fillText('~1.000 PERSONAS', W * 0.38, H * 0.86); }
  if (lbl > 1) { g.font = '800 54px Montserrat'; g.fillStyle = '#c8303a'; g.fillText('18 MESES', W * 0.78, H * 0.1); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
}
// camilla/banquito para la alumna del análisis
block(scene, 0x8a95ab, LX - 0.75, LX - 0.25, 0.38, 0.44, 0.55, 0.05, 0.012); block(scene, 0x6a7896, LX - 0.52, LX - 0.48, 0, 0.38, 0.32, 0.28, 0.008);

// ---------------- partículas ----------------
const JA = Array.from({ length: 12 }, () => jaMesh());
const tears = Array.from({ length: 10 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), flat(0x7cc4f0)), 0.006); m.visible = false; scene.add(m); return m; });
const sweat = Array.from({ length: 8 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x7cc4f0)), 0.006); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const rings = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 6, 30), new THREE.MeshBasicMaterial({ color: 0xff9a3a, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const qMark = k.glyph('?', '#ffd23a', 0.45), qMark2 = k.glyph('?', '#ffd23a', 0.36), bang = k.glyph('!', '#ffd23a', 0.45), bang2 = k.glyph('!', '#ffd23a', 0.4);
const zz = k.glyph('~', '#cfe8ff', 0.3);
const puffA = k.puffs(5), puffB = k.puffs(5);

// =====================================================================================
// POSES
// =====================================================================================
const H = Array.from({ length: 8 }, () => V(0, 0, 0)), HM = V(0, 0, 0), HF = V(0, 0, 0), HA = V(0, 0, 0), HB = V(0, 0, 0), HV = villagers.map(() => V(0, 0, 0));
const laughing = [];             // [vector cabeza, intensidad, semilla] de este cuadro, para los "JA" y lágrimas
/** Risa: se sacude, se tira para atrás y se agarra la panza. */
function laughP(p, t, kk, L, y0 = 0.82) {
  if (L <= 0) return p;
  p.squash = (p.squash || 1) * (1 + 0.05 * L * Math.sin(t * 22 + kk));
  p.tilt = (p.tilt || 0) + 0.16 * L * Math.sin(t * 8.5 + kk);
  p.lean = (p.lean || 0) - 0.14 * L + 0.09 * L * Math.sin(t * 11 + kk);
  p.handL = V(p.x - 0.13, y0 + 0.03 * Math.sin(t * 20 + kk), (p.z || 0) + 0.27); p.wL = L;
  p.handR = V(p.x + 0.13, y0 + 0.03 * Math.sin(t * 20 + kk + 1), (p.z || 0) + 0.27); p.wR = L;
  p.mood = 'happy'; p.mood2 = null; p.mix = 0; p.look = V(p.x + 0.15 * Math.sin(kk), 1.6, 9);
  return p;
}
/** Sentada en su banco. */
function seated(x, z, t, kk) { return { x, z, face: 0, crouch: 1, y: -0.02, squash: breathe(t, kk), look: V(x, 1.15, 9), mood: 'neutral' }; }
function hideAll() { G.forEach(g => g.root.visible = false); }

function poseGirls(t) {
  laughing.length = 0;
  G.forEach(g => g.root.visible = false);
  cases.forEach(cs => cs.visible = false);
  const place = (i, p, L, kk) => { const g = G[i]; g.root.visible = true; g.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); g.head.getWorldPosition(H[i]); if (L > 0.3) laughing.push([H[i], L, kk]); };
  const inAula = t < c[6] || t >= c[15];
  if (inAula) {
    GA.forEach(([x, z], i) => {
      const kk = i * 1.37 + 0.4;
      let p = seated(AX + x, z, t, kk), L = 0;
      if (t < c[3]) {
        const start = i < 3 ? -1 : T.saltar + [0, 0, 0, 0.15, 0.4, 0.95, 0.65, 1.2][i] + 0.1;
        L = prog(t, start, start + 0.3);
        if (i === 0 && t > T.desm - 0.1) {                           // se desmaya sobre el banco
          const f = prog(t, T.desm - 0.1, T.desm + 0.35);
          laughP(p, t, kk, L * (1 - f));
          p.lean = lerp(p.lean || 0, 0.42, f); p.tilt = 0.45 * f; p.blink = f; p.mood = 'worried'; p.mood2 = null; p.mix = 0;
          p.handL = V(AX + x - 0.18, 0.66, z + 0.4); p.handR = V(AX + x + 0.18, 0.66, z + 0.4); p.wL = p.wR = f; L = 0;
        } else laughP(p, t, kk, L);
      } else if (t < c[6]) {                                        // sigue la clase: algunas se siguen riendo
        const laughs = [2, 4, 7].includes(i);
        L = laughs ? (t >= c[5] ? 0.95 : 0.55) : 0;
        if (L) laughP(p, t, kk, L); else { p.mood = 'worried'; p.look = V(AX + 2.4, 1.5, -0.8); }
      } else if (t < c[16]) {                                       // estrés: pilas de libros, sudor; después se sacuden
        p = { ...p, ...moodAt(t, [[0, 'worried'], [T.cuerpo + 0.1 + i * 0.05, 'surprised']]), look: V(AX + x, 0.7, z + 1) };
        p.y = hop(t, T.cuerpo + 0.1 + i * 0.05, 0.08, 0.3);
        p.handL = V(AX + x - 0.2, 0.68, z + 0.35); p.handR = V(AX + x + 0.2, 0.68, z + 0.35); p.wL = p.wR = 1;
        p.tilt = 0.03 * Math.sin(t * 30 + i);
      } else if (t < c[18]) {                                       // ya tranquilas
        p.mood = t < c[17] ? 'neutral' : 'happy'; p.look = t < c[17] ? V(AX + 1.7, 1.45, -0.2) : V(AX + x, 1.25, 9);
      } else {                                                      // final: las tres de adelante se ríen; el resto sonríe
        L = i < 3 ? 0.75 : 0;
        if (L) laughP(p, t, kk, L); else { p.mood = 'happy'; p.look = V(AX + GA[1][0], 1.1, 0.65); }
      }
      place(i, p, L, kk);
    });
    return;
  }
  // ESCUELA: se van con valijas (c6) y vuelven a entrar (c8)
  if ((t >= c[6] && t < c[7]) || (t >= c[8] && t < c[9])) {
    [0, 1, 2].forEach(i => {
      const kk = i * 1.1;
      let p;
      if (t < c[7]) {
        const t0 = T.mandan - 0.1, x1 = EX + 4.4 + 0.8 * i, z = 0.9 + 0.12 * i;
        if (t < t0) p = { x: EX + 1.6 + 0.8 * i, z, face: 0.2 * (i - 1), squash: breathe(t, kk), look: V(EX, 1.4, 9), mood: 'neutral' };
        else p = { ...go(t, t0, t0 + 2.2, EX + 1.6 + 0.8 * i, x1, 0.4), z };
        const L = 0.7; p = laughP(p, t, kk, L, 0.9); p.handR = null; p.wR = 0;
        if (t >= t0) { p.face = PI / 2 - 0.4; p.walk = 1; }
        place(i, p, L, kk);
        G[i].hand(1, hv); cases[i].visible = true; cases[i].position.copy(hv); cases[i].rotation.set(0, p.face || 0, 0);
      } else {                                                      // vuelven a entrar y se tientan otra vez
        const t0 = c[8] + 0.05 + i * 0.2, x1 = EX + 0.25 + 0.95 * i, z = 0.9 + 0.2 * i;
        p = { ...go(t, t0, t0 + 1.5, EX + 3.6 + 0.6 * i, x1, 0.4), z, mood: 'happy' };
        if (t > t0 + 1.5) { p.face = -0.2; p.look = V(x1, 1.4, 9); }
        const L = prog(t, T.cinc - 0.3 + 0.2 * i, T.cinc + 0.1 + 0.2 * i);
        if (L > 0) laughP(p, t, kk, L, 0.9);
        p.handR = null; p.wR = 0;
        place(i, p, L, kk);
        G[i].hand(1, hv); cases[i].visible = true; cases[i].position.copy(hv); cases[i].rotation.set(0, p.face || 0, 0);
      }
    });
    return;
  }
  // PUEBLO: llega una alumna con la valija
  if (t >= c[7] && t < c[8]) {
    const kk = 0.7, arrive = c[7] + 0.9;
    const p = t < arrive ? { ...go(t, c[7] - 0.6, arrive, VX - 3.6, VX - 1.0, 0.42), z: 0.7 } : { x: VX - 1.0, z: 0.7, face: 0.4, squash: settle(t, arrive) * breathe(t, kk), look: V(VX, 1.4, 9) };
    const L = 0.8; laughP(p, t, kk, L, 0.9); p.handR = null; p.wR = 0; if (t < arrive) { p.face = PI / 2; p.walk = 1; }
    place(0, p, L, kk);
    G[0].hand(1, hv); cases[0].visible = true; cases[0].position.copy(hv); cases[0].rotation.set(0, p.face || 0, 0);
    return;
  }
  // CONSULTORIO: la alumna del análisis (c10)
  if (t >= c[10] && t < c[11]) {
    const x = LX - 0.5, z = 0.3, kk = 3;
    const p = { x, z, face: 0.35, crouch: 0.85, y: 0.18, squash: breathe(t, kk), look: t < T.sangre ? V(x + 0.4, 1.4, 4) : V(x + 0.2, 1.4, 9),
      handR: V(x + 0.32, 1.0, z + 0.25), wR: win(t, T.sangre - 0.3, T.comida, 0.2), ...moodAt(t, [[0, 'neutral'], [T.sangre, 'worried'], [T.comida + 0.2, 'neutral'], [T.normal, 'happy']]) };
    place(1, p, 0, kk);
  }
}

const MXA = AX + 2.05, MZA = -0.6, FXA = AX + 2.95, BOARDX = AX + 2.5;
function poseTeachers(t) {
  maestro.root.visible = maestra.root.visible = false; ruler.visible = chalk.visible = false;
  if (t < c[6]) {                                                   // AULA: a la derecha de los bancos, delante del pizarrón
    let p;
    if (t < c[3]) p = { x: MXA, z: MZA, face: -0.2, squash: breathe(t), look: V(AX, 1.2, 0.6), mood: 'sly',
      handL: V(MXA + 0.12, 0.93, MZA + 0.3), wL: 1, handR: V(MXA - 0.12, 0.95, MZA + 0.3), wR: 1 };
    else if (t < c[4]) {
      const point = win(t, T.jugando - 0.15, c[4], 0.15);
      p = { x: MXA, z: MZA, face: 0.1, squash: breathe(t), y: hop(t, T.jugando - 0.1, 0.1), look: V(MXA + 0.1, 1.45, 9),
        handL: V(MXA + 0.12, 0.93, MZA + 0.3), wL: 1 - point, handR: point > 0.01 ? V(MXA + 0.35, 1.95, MZA - 0.3) : V(MXA - 0.12, 0.95, MZA + 0.3), wR: 1,
        ...moodAt(t, [[0, 'sly'], [T.jugando - 0.1, 'angry']]) };
    } else {                                                        // camina al pizarrón y escribe; después se da vuelta
      const x = BOARDX, z = -1.95, arr = c[4] + 0.6, writing = t >= arr && t < T.noventa + 0.6;
      if (t < arr) p = { ...go(t, c[4], arr, MXA, x, 0.4), z: lerp(MZA, z, prog(t, c[4], arr)) };
      else p = { x, z, face: writing ? PI - 0.25 : 0.15, squash: breathe(t), look: writing ? V(x - 0.15, 2.0, -2.3) : V(x, 1.45, 9),
        handR: writing ? V(x - 0.15 + 0.1 * Math.sin(t * 9), 1.9 + 0.05 * Math.sin(t * 13), -2.15) : V(x + 0.45, 1.85, z + 0.1), wR: 1,
        ...moodAt(t, [[0, 'neutral'], [T.noventa + 0.6, 'surprised'], [c[5] + 0.6, 'worried']]) };
    }
    maestro.root.visible = true; maestro.pose(alive({ blink: blinkAt(t, 0.3), ...p }, t, 1)); maestro.head.getWorldPosition(HM);
    if (t >= c[4] + 0.6 && t < T.noventa + 0.6) { maestro.hand(1, hv); chalk.visible = true; chalk.position.copy(hv); chalk.rotation.z = 0.8; }
    // maestra
    const slap = T.estudiar - 0.05;
    let q;
    if (t < c[4]) {
      const lift = t >= c[3] ? win(t, slap - 0.5, slap + 0.5, 0.15) : 0, down = t > slap ? 1 : 0;
      q = { x: FXA, z: MZA, face: -0.2, squash: settle(t, slap, 0.1) * breathe(t, 2), look: t < c[3] ? V(AX, 1.2, 0.6) : V(FXA, 1.45, 9),
        handL: V(FXA - 0.12, 0.95, MZA + 0.3), wL: 1, handR: V(FXA + 0.35, lerp(1.55, 0.95, down), MZA + 0.35), wR: lift,
        ...moodAt(t, [[0, 'neutral'], [c[3], 'angry']]) };
    } else if (t < c[5]) {                                          // mira el calendario
      const x = AX + 3.95, z = -1.45;
      q = t < c[4] + 0.7 ? { ...go(t, c[4], c[4] + 0.7, FXA, x, 0.4), z: lerp(MZA, z, prog(t, c[4], c[4] + 0.7)) }
        : { x, z, face: -0.1, squash: breathe(t, 2), look: t < T.ciento ? V(CALX, CALY, -2.27) : V(x, 1.45, 9), handL: V(x - 0.1, 1.25, z + 0.35), wL: 0.8,
          ...moodAt(t, [[0, 'neutral'], [T.semanas + 0.9, 'worried']]) };
    } else {                                                        // quieta entre las que se ríen
      const x = AX + 1.6, z = -0.55;
      q = t < c[5] + 0.7 ? { ...go(t, c[5], c[5] + 0.7, AX + 3.95, x, 0.5), z: lerp(-1.45, z, prog(t, c[5], c[5] + 0.7)) }
        : { x, z, face: -0.05, squash: breathe(t, 2), look: t < T.maestros ? V(AX + 0.4, 1.2, -0.4) : V(x, 1.5, 9),
          handL: V(x - 0.15, 1.25, z + 0.3), wL: win(t, T.raro, c[6], 0.25), tilt: 0.12 * win(t, T.raro, c[6], 0.25),
          ...moodAt(t, [[0, 'neutral'], [T.raro, 'surprised'], [T.maestros + 0.3, 'neutral']]) };
    }
    maestra.root.visible = true; maestra.pose(alive({ blink: blinkAt(t, 1.2), ...q }, t, 2)); maestra.head.getWorldPosition(HF);
    if (t >= c[3] && t < c[4]) { maestra.hand(1, hv); ruler.visible = true; ruler.position.copy(hv); ruler.rotation.set(0, 0, -0.5); }
    return;
  }
  if (t >= c[15]) {                                                 // AULA, final: la maestra
    const x0 = AX + 1.7, z0 = -0.2, x1 = AX + 1.2, z1 = -1.0;
    const shrug = t >= c[16] && t < c[17] ? win(t, c[16] + 0.1, c[17], 0.2) : 0;
    let q;
    if (t < c[16] + 1.2) q = { x: x0, z: z0, face: -0.15, squash: breathe(t, 2), look: t < c[16] ? V(AX, 1.1, 0) : V(x0, 1.5, 9),
      handL: shrug ? V(x0 - 0.4, 1.35, z0 + 0.2) : null, wL: shrug, handR: shrug ? V(x0 + 0.4, 1.35, z0 + 0.2) : null, wR: shrug,
      ...moodAt(t, [[0, 'worried'], [c[16] + 0.1, 'neutral']]) };
    else if (t < c[17]) q = { ...go(t, c[16] + 1.2, c[17] - 0.05, x0, x1, 0.4), z: lerp(z0, z1, prog(t, c[16] + 1.2, c[17] - 0.05)) };
    else q = { x: x1, z: z1, face: -0.2, squash: breathe(t, 2), look: V(AX, 1.2, 0.6), mood: 'happy', handL: talk(t, x1, z1, -1, 2), wL: 0.5 };
    maestra.root.visible = true; maestra.pose(alive({ blink: blinkAt(t, 1.2), ...q }, t, 2)); maestra.head.getWorldPosition(HF);
    return;
  }
  if ((t >= c[6] && t < c[7]) || (t >= c[8] && t < c[10])) {     // ESCUELA: cuelga los carteles, muestra el +57, mira las otras escuelas
    let p;
    const hang = (t >= c[6] && t < c[7]) ? T.cierran - 0.25 : (t >= c[9] ? T.vuelven - 0.2 : c[8] + 0.05);
    const NB = EX - 1.08;
    if (t >= c[8] && t < c[9] && t >= c[8] + 0.7) {                 // al lado del cartel del +57
      p = t < T.otras8 - 0.25 ? { ...go(t, c[8] + 0.7, T.otras8 - 0.25, EX + 0.1, NB, 0.45), z: 0.95 }
        : { x: NB, z: 0.8, face: 0.35, squash: breathe(t), look: V(NB + 0.3, 1.45, 9), handR: V(NB + 0.5, 1.55, 0.5), wR: win(t, T.otras8 - 0.2, c[9], 0.2),
          ...moodAt(t, [[0, 'neutral'], [T.cinc, 'surprised']]) };
    } else if (t >= c[9] && t >= T.otras9 - 0.9) {                  // corre a mirar las otras escuelas
      p = t < T.otras9 + 0.4 ? { ...go(t, T.otras9 - 0.9, T.otras9 + 0.4, EX + 0.1, EX + 4.7, 0.7), z: lerp(0.75, 3.0, prog(t, T.otras9 - 0.9, T.otras9 + 0.4)) }
        : { x: EX + 4.7, z: 3.0, face: 0.1, squash: settle(t, T.otras9 + 0.4) * breathe(t), look: V(EX + 4.6, 1.5, 9), ...moodAt(t, [[0, 'surprised'], [T.otras9 + 1.2, 'worried']]),
          handL: V(EX + 5.1, 1.6, 2.8), wL: win(t, T.otras9 + 0.6, c[10], 0.2) };
    } else {
      const x = EX + 0.1, z = 0.75;
      p = { x, z, face: t < hang + 0.6 ? 0.6 : 0.3, squash: settle(t, hang + 0.25, 0.1) * breathe(t), look: t < hang + 0.6 ? V(EX + 0.7, 0.9, 2.2) : V(x, 1.45, 9),
        handR: V(EX + 0.55, 0.75, 0.35), wR: win(t, hang - 0.2, hang + 0.6, 0.15),
        ...moodAt(t, [[0, 'neutral'], [hang + 0.6, t >= c[9] ? 'worried' : 'neutral']]) };
    }
    maestro.root.visible = true; maestro.pose(alive({ blink: blinkAt(t, 0.3), ...p }, t, 1)); maestro.head.getWorldPosition(HM);
  }
}

function poseVillagers(t) {
  const on = t >= c[7] && t < c[8];
  villagers.forEach(v => v.root.visible = on);
  if (!on) return;
  const VP = [[VX - 0.1, 0.35], [VX + 0.8, 0.0], [VX + 1.55, 0.5], [VX + 0.45, -0.95], [VX - 2.6, -0.6]];
  villagers.forEach((v, i) => {
    const [x, z] = VP[i], kk = 4 + i * 1.3, t0 = T.contagian - 0.3 + [0, 0.25, 0.5, 0.75, 1.0][i];
    const p = { x, z, face: -0.25, squash: breathe(t, kk), look: V(VX - 1.0, 1.4, 0.7), ...moodAt(t, [[0, 'neutral'], [c[7] + 1.4, 'surprised']]) };
    const L = prog(t, t0, t0 + 0.3); laughP(p, t, kk, L, 0.88);
    v.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); v.head.getWorldPosition(HV[i]); if (L > 0.3) laughing.push([HV[i], L, kk]);
  });
}

function poseDoctors(t) {
  docA.root.visible = docB.root.visible = false; syringe.visible = stamp.visible = false;
  if (t < c[10] || t >= c[15]) return;
  let pa, pb;
  if (t < c[12]) {                                                  // análisis
    const behind = t >= c[11], xa = behind ? LX + 0.8 : LX + 0.15, za = behind ? -1.4 : 0.45;
    const stamping = t >= c[11] && t < T.veneno - 0.1, shrug = t >= T.veneno - 0.1 ? win(t, T.veneno - 0.1, c[12] + 0.1, 0.2) : 0;
    let handR = V(xa - 0.3, 1.02, za + 0.2), wR = win(t, c[10], T.comida, 0.2);
    if (stamping) { const s = Math.floor(((t - c[11]) / ((T.veneno - 0.1 - c[11]) / 3))); const px = papers[Math.min(s, 2)].position, ph = ((t - c[11]) % ((T.veneno - 0.1 - c[11]) / 3)) / ((T.veneno - 0.1 - c[11]) / 3);
      handR = V(px.x, 0.95 + 0.2 * Math.abs(Math.cos(ph * PI)), px.z - 0.05); wR = 1; }
    pa = { x: xa, z: za, face: behind ? 0 : -0.4, squash: breathe(t, 5), y: hop(t, T.normal, 0.08), look: stamping ? V(LX + 0.77, 0.85, -0.55) : V(xa, 1.45, 9), lean: stamping ? 0.15 : 0,
      handR, wR, handL: shrug ? V(xa - 0.4, 1.35, za + 0.2) : null, wL: shrug,
      ...moodAt(t, [[0, 'neutral'], [T.normal, 'surprised'], [T.veneno, 'worried']]) };
    if (shrug) { pa.handR = V(xa + 0.4, 1.35, za + 0.2); pa.wR = shrug; }
    const xb = LX + 1.45, zb = -1.4, looking = t >= T.comida - 0.3 && t < c[11];
    pb = { x: xb, z: zb, face: 0, squash: breathe(t, 6), look: looking ? V(LX + 1.75, 1.05, -0.7) : V(xb, 1.45, 9), crouch: looking ? 0.25 : 0, lean: looking ? 0.25 : 0,
      handR: V(xb + 0.3, 1.0 + 0.05 * Math.sin(t * 4), zb + 0.2), wR: looking ? 0 : 0.5, ...moodAt(t, [[0, 'neutral'], [T.normal, 'surprised']]) };
  } else if (t < c[13]) {                                           // el mapa
    const xa = LX - 0.2;
    pa = { x: MAP.x + 0.3, z: 0.6, face: 0.1, squash: breathe(t, 5), look: V(MAP.x + 0.2, 1.6, 9), handL: V(MAP.x - 0.05, 1.85, 0.2), wL: win(t, c[12] + 0.2, c[13], 0.25), ...moodAt(t, [[0, 'neutral'], [T.mil, 'worried']]) };
    pb = { x: LX + 1.45, z: -1.4, face: -0.3, squash: breathe(t, 6), look: V(MAP.x, MAP.y, -1.7), mood: 'worried' };
  } else {                                                          // los bostezos (c13-c15) y la duda final (c16)
    const xa = LX + 0.1, xb = LX + 0.9, z = 0.35;
    const ya = t < c[16] ? win(t, T.bostezo - 0.2, T.bostezo + 1.6, 0.3) : 0, yb = t < c[16] ? win(t, T.lado - 0.35, T.lado + 1.4, 0.3) : 0;
    const shrug = t >= c[16] ? win(t, c[16] + 0.1, c[17], 0.2) : 0;
    const yawn = (x, y) => y > 0.01 ? { mood: 'surprised', mood2: null, mix: 0, blink: y, handL: V(x - 0.25, 1.95, z), wL: y, handR: V(x + 0.25, 1.95, z), wR: y, squash: 1 + 0.08 * y, lean: -0.15 * y } : {};
    pa = { x: xa, z, face: 0.2, squash: breathe(t, 5), look: t < c[14] ? V(xa, 1.5, 9) : V(xb, 1.45, 0.4), ...moodAt(t, [[0, 'neutral'], [c[16], 'worried']]),
      handL: shrug ? V(xa - 0.4, 1.35, z + 0.2) : talk(t, xa, z, -1, 1), wL: shrug || 0.5, handR: shrug ? V(xa + 0.4, 1.35, z + 0.2) : null, wR: shrug };
    Object.assign(pa, yawn(xa, ya));
    pb = { x: xb, z, face: -0.25, squash: breathe(t, 6), look: t < T.bosteza ? V(xb, 1.5, 9) : V(xb - 0.6, 1.5, 9), ...moodAt(t, [[0, 'neutral'], [T.bosteza + 0.2, 'happy'], [T.lado - 0.4, 'neutral']]) };
    Object.assign(pb, yawn(xb, yb));
    if (t >= c[16]) { pb.look = V(xb, 1.5, 9); }
  }
  docA.root.visible = docB.root.visible = true;
  docA.pose(alive({ blink: blinkAt(t, 0.8), ...pa }, t, 5)); docB.pose(alive({ blink: blinkAt(t, 1.6), ...pb }, t, 6));
  docA.head.getWorldPosition(HA); docB.head.getWorldPosition(HB);
  if (t >= c[10] && t < c[11]) { docA.hand(1, hv); syringe.visible = win(t, c[10] + 0.1, T.comida, 0.15) > 0.01; syringe.position.copy(hv); syringe.rotation.set(0, 0.3, 0.2); }
  if (t >= c[11] && t < T.veneno - 0.1) { docA.hand(1, hv); stamp.visible = true; stamp.position.copy(hv).add(tmp.set(0, -0.12, 0)); }
}

// =====================================================================================
// CUADRO
// =====================================================================================
function frame(t) {
  poseGirls(t); poseTeachers(t); poseVillagers(t); poseDoctors(t);
  fan.rotation.y = t * 4;
  // pizarrón y calendario
  if (t < c[4]) board.set('a', (g, W, H2) => drawBoard(g, W, H2, null, null));
  else if (t < c[5]) { const n = Math.round(lerp(3, 95, prog(t, T.semanas - 0.2, T.ciento + 0.2))); board.set('n' + n, (g, W, H2) => drawBoard(g, W, H2, `${n} / 159`, 'ALUMNAS')); }
  else board.set('blank', (g, W, H2) => drawBoard(g, W, H2, null, null));
  { const s2 = t >= c[8] && t < c[9] ? popIn(t, T.otras8 - 0.45, c[9] - 0.05) : 0; S(post, s2);
    const n = Math.round(lerp(0, 57, prog(t, T.cinc - 0.3, T.cinc + 0.7))); postBoard.set('m' + n, (g, W, H2) => drawCount(g, W, H2, '+' + n)); }
  const mi = t < T.semanas ? 0 : t < T.semanas + 0.9 ? 1 : 2, mon = ['ENE', 'FEB', 'MAR'][mi];
  cal.set(mon, (g, W, H2) => drawCal(g, W, H2, mon));
  { const flips = [T.semanas, T.semanas + 0.9]; let a = 0; for (const f of flips) { const u = lin(t, f - 0.25, f + 0.1); if (u > 0 && u < 1) a = u; } calPage.visible = a > 0; calPage.rotation.x = -a * 2.6; }
  // carteles del portón
  const closed = (t >= T.cierran - 0.05 && t < c[8] + 0.2) || t >= T.vuelven + 0.05, opened = t >= c[8] + 0.2 && t < T.vuelven + 0.05;
  signClosed.visible = closed; signOpen.visible = opened;
  { const sw = settle(t, closed ? (t >= c[9] ? T.vuelven + 0.05 : T.cierran - 0.05) : c[8] + 0.2, 0.25); signClosed.rotation.z = signOpen.rotation.z = 0.15 * (1 - sw) * 3; }
  schoolSign.visible = !((t >= c[6] && t < c[7]) || (t >= T.otras8 - 0.25 && t < c[10]));
  gate.rotation.y = t >= c[8] + 0.2 && t < c[9] - 0.1 ? -1.1 * prog(t, c[8] + 0.2, c[8] + 0.6) : 0;
  farSchools.forEach((s, i) => { const kx = t >= c[9] && t < c[10] ? popIn(t, T.otras9 + i * 0.25, c[10]) : 0;
    k.glyphAt(s.X, s.g.position, 0, 1.25, kx, 0.1 * Math.sin(t * 3 + i)); });
  lakeShine.forEach((m, i) => { m.position.x = EX - 8 + ((i * 2.2 + t * 0.4) % 17.6); });
  bananas.forEach((b, i) => { b.rotation.z = 0.03 * Math.sin(t * 1.4 + i); });
  // pueblo
  { const n = Math.round(lerp(0, 217, prog(t, T.contagian - 0.2, T.dosc + 0.9))); vBoard.set(n, (g, W, H2) => drawCount(g, W, H2, n)); }
  steam.forEach(m => { const u = (t * 0.5 + m.userData.k) % 1; m.position.set(VX - 1.9 + 0.1 * Math.sin(t + m.userData.k * 6), 0.5 + 1.0 * u, 0.6); m.scale.setScalar(0.6 + 1.6 * u); m.material.opacity = 0.5 * (1 - u); });
  { const u = (t * 0.25) % 1, cx = VX + 3.6 - 2.4 * Math.sin(u * 2 * PI); chicken.position.set(cx, 0.02 * Math.abs(Math.sin(t * 14)), 1.0 + 0.4 * Math.cos(u * 2 * PI)); chicken.rotation.y = Math.cos(u * 2 * PI) > 0 ? PI : 0; chicken.children[1].position.y = 0.27 + 0.02 * Math.sin(t * 12); }
  // consultorio
  papers.forEach((p, i) => { const tS = c[11] + (i + 0.5) * (T.veneno - 0.1 - c[11]) / 3; const s = t >= c[11] && t < c[13] ? back(lin(t, tS, tS + 0.2)) : t >= c[13] ? 1 : 0; S(p.userData.st, s); });
  tubes.forEach((m, i) => { m.scale.y = t >= T.sangre ? 0.6 + 0.4 * prog(t, T.sangre + i * 0.15, T.sangre + 0.3 + i * 0.15) : 0.6; });
  { const n = t < c[12] ? 0 : Math.floor(14 * prog(t, c[12] + 0.1, T.mil - 0.1)) + (t >= T.mil - 0.1 ? 0 : 0), lbl = t < T.mil - 0.15 ? 0 : t < T.ano - 0.15 ? 1 : 2;
    const nn = t >= T.mil - 0.1 ? 14 : n; map.set(nn + '_' + lbl, (g, W, H2) => drawMap(g, W, H2, nn, lbl)); }
  micro.rotation.y = 0.15 * Math.sin(t * 0.8);
  // libros del estrés (aula)
  books.forEach((b, i) => { const s = t >= c[15] && t < c[16] ? back(lin(t, c[15] + 0.2 + i * 0.12, c[15] + 0.5 + i * 0.12)) : 0; S(b, s); b.scale.y = Math.max(s, 0.001) * (1 + 0.35 * prog(t, T.estres, T.cuerpo)); });
  // ondas que pasan de cabeza en cabeza (el estrés se contagia)
  rings.forEach((m, j) => { const order = [1, 0, 2, 4, 3], t0 = T.estres + 0.05 + j * 0.28, u = lin(t, t0, t0 + 0.6);
    m.visible = t >= c[15] && t < c[16] && u > 0 && u < 1; if (!m.visible) return;
    m.position.copy(H[order[j]]); m.position.z += 0.1; m.rotation.x = 0; m.scale.setScalar(0.9 + 1.0 * u); m.material.opacity = 0.9 * (1 - u); });
  // "JA" al costado de las cabezas que se ríen
  JA.forEach(m => m.visible = false);
  laughing.slice(0, JA.length).forEach(([h, L, kk], i) => { const u = ((t * 0.9 + kk * 0.37) % 1), side = (i % 2 ? 1 : -1);
    const m = JA[i]; m.visible = true; m.position.set(h.x + side * (0.42 + 0.08 * u), h.y + 0.05 + 0.35 * u, h.z + 0.3); m.scale.setScalar(Math.max(0.001, L * back(u * 4) * (1 - prog(u, 0.7, 1)))); m.rotation.z = side * 0.2; });
  // lágrimas (ríen y lloran a la vez): las dos del medio adelante
  tears.forEach((m, j) => { const who = [1, 2, 0][j % 3], on = t >= T.lloran - 0.2 && t < c[3] && laughing.some(l => l[0] === H[who]);
    m.visible = on; if (!on) return; const u = (t * 1.3 + j * 0.37) % 1, s = j % 2 ? 1 : -1;
    m.position.set(H[who].x + s * (0.17 + 0.05 * u), H[who].y + 0.02 - 0.45 * u * u, H[who].z + 0.28); m.scale.setScalar(1 - 0.5 * u); });
  // sudor (estrés)
  sweat.forEach((m, j) => { const on = t >= c[15] + 0.4 && t < c[16]; m.visible = on; if (!on) return; const who = j % 5, u = (t * 1.6 + j * 0.31) % 1, s = j % 2 ? 1 : -1;
    m.position.set(H[who].x + s * (0.3 + 0.2 * u), H[who].y + 0.25 + 0.25 * u - 0.6 * u * u, H[who].z + 0.25); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  // signos
  k.glyphAt(qMark, HF, 0.45, 0.25, (t >= c[5] && t < c[6] ? popIn(t, T.raro, c[6]) : 0) + (t >= c[16] && t < c[17] ? popIn(t, c[16] + 0.1, c[17]) : 0), 0.12 * Math.sin(t * 6));
  k.glyphAt(qMark2, HA, 0.45, 0.25, t >= T.veneno && t < c[12] ? popIn(t, T.veneno, c[12]) : 0, 0.12 * Math.sin(t * 6));
  k.glyphAt(bang, HM, 0.38, 0.32, t >= c[3] && t < c[4] ? popIn(t, T.jugando - 0.1, T.estudiar + 0.5) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(bang2, H[0], -0.42, 0.25, t >= c[2] && t < c[3] ? popIn(t, T.desm + 0.1, c[3]) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(zz, HB, 0.42, 0.2, 0, 0);
  puffA(t, T.mandan - 0.1, EX + 0.8, 0.9, 1); puffB(t, c[7] + 1.3, VX - 1.0, 0.7, -1);
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const Y0 = 1.0;
k.shots([
  // AULA (todo en un mismo lugar: zooms, sin cortes)
  { t: 0, pos: [AX, 1.3, 6.7], look: [AX, Y0, 0.2] },
  { t: T.parar - 0.55, pos: [AX + 0.4, 1.25, 4.65], look: [AX + 0.4, 1.05, 0.4] },
  { t: c[1], pos: [AX, 2.3, 7.6], look: [AX, 0.9, -0.6] },
  { t: T.banco - 0.1, pos: [AX + 0.1, 1.55, 3.4], look: [AX + 0.1, 1.05, -1.4] },
  { t: c[2], pos: [AX + 0.4, 1.25, 4.65], look: [AX + 0.4, 1.05, 0.4] },
  { t: T.desm - 0.35, pos: [AX - 0.4, 1.7, 4.8], look: [AX - 0.4, 0.95, 0.5] },
  { t: c[3], pos: [AX + 2.5, 1.55, 3.7], look: [AX + 2.5, 1.45, -0.6] },
  { t: T.jugando - 0.15, pos: [AX + 2.05, 1.5, 2.4], look: [AX + 2.05, 1.4, -0.6] },
  { t: T.estudiar - 0.15, pos: [AX + 2.95, 1.45, 2.4], look: [AX + 2.95, 1.4, -0.6] },
  { t: c[4], pos: [AX + 2.5, 1.95, 3.6], look: [AX + 2.5, 1.95, -2.3] },
  { t: T.semanas - 0.35, pos: [AX + 4.15, 1.9, 1.6], look: [AX + 4.15, 1.9, -2.3] },
  { t: T.noventa - 0.15, pos: [AX + 2.5, 2.2, 2.1], look: [AX + 2.5, 2.25, -2.3] },
  { t: c[5], pos: [AX + 1.25, 1.45, 3.4], look: [AX + 1.25, 1.25, -0.5] },
  { t: T.maestros - 0.2, pos: [AX + 1.6, 1.6, 1.7], look: [AX + 1.6, 1.5, -0.55] },
  // ESCUELA: cierran y se van
  { t: c[6], pos: [EX + 0.25, 1.55, 6.2], look: [EX + 0.25, 1.3, -0.5], cut: true },
  { t: T.cierran - 0.1, pos: [EX + 0.3, 1.2, 3.8], look: [EX + 0.3, 1.0, 0.2] },
  { t: T.mandan - 0.15, pos: [EX + 2.8, 1.7, 8.4], look: [EX + 2.8, 1.1, 0.5] },
  { t: c[7] - 0.05, pos: [EX + 4.4, 1.6, 8.0], look: [EX + 4.4, 1.1, 0.8], glide: true },
  // PUEBLO
  { t: c[7], pos: [VX - 0.8, 1.9, 7.4], look: [VX - 0.8, 1.2, -0.5], cut: true },
  { t: T.contagian - 0.15, pos: [VX + 0.5, 1.5, 3.9], look: [VX + 0.5, 1.2, 0.1] },
  { t: T.dosc - 0.2, pos: [VX + 1.95, 1.65, 3.6], look: [VX + 2.0, 1.6, -0.4] },
  // ESCUELA: reabren, +57, cierran otra vez, otras escuelas
  { t: c[8], pos: [EX + 0.55, 1.5, 6.6], look: [EX + 0.55, 1.15, 0], cut: true },
  { t: T.otras8 - 0.2, pos: [EX - 0.4, 1.45, 6.6], look: [EX - 0.4, 1.3, 0.4] },
  { t: c[9], pos: [EX + 0.3, 1.2, 3.8], look: [EX + 0.3, 1.0, 0.2] },
  { t: T.otras9 + 0.3, pos: [EX + 4.4, 2.1, 7.0], look: [EX + 5.4, 1.1, -6.5], glide: true },
  // CONSULTORIO
  { t: c[10], pos: [LX - 0.2, 1.45, 4.3], look: [LX - 0.2, 1.15, 0.3], cut: true },
  { t: T.comida - 0.15, pos: [LX + 1.45, 1.55, 2.7], look: [LX + 1.5, 1.15, -0.8] },
  { t: c[11], pos: [LX + 0.95, 1.5, 2.6], look: [LX + 0.95, 1.05, -0.8] },
  { t: T.veneno - 0.15, pos: [LX + 0.8, 1.55, 2.2], look: [LX + 0.8, 1.4, -1.4] },
  { t: c[12], pos: [MAP.x + 0.1, 2.0, 3.9], look: [MAP.x + 0.1, 2.0, -1.77] },
  { t: T.mil - 0.2, pos: [MAP.x + 0.05, 2.1, 3.3], look: [MAP.x + 0.05, 2.1, -1.77] },
  { t: c[13], pos: [LX + 0.5, 1.5, 4.9], look: [LX + 0.5, 1.3, 0.2] },
  { t: T.bostezo - 0.3, pos: [LX + 0.1, 1.6, 2.6], look: [LX + 0.1, 1.55, 0.35] },
  { t: c[14], pos: [LX + 0.5, 1.55, 4.6], look: [LX + 0.5, 1.4, 0.3] },
  { t: T.lado - 0.35, pos: [LX + 0.9, 1.6, 2.6], look: [LX + 0.9, 1.55, 0.35] },
  // AULA: el estrés, la maestra, el anclaje y vuelve la primera imagen
  { t: c[15], pos: [AX, 2.2, 6.6], look: [AX, 0.9, -0.5], cut: true },
  { t: T.estres - 0.15, pos: [AX - 0.4, 1.4, 4.65], look: [AX - 0.4, 1.0, 0.4] },
  { t: T.cuerpo - 0.15, pos: [AX, 1.7, 5.0], look: [AX, 1.0, -0.3] },
  { t: c[16], pos: [AX + 1.7, 1.5, 3.3], look: [AX + 1.7, 1.35, -0.2] },
  { t: c[17], pos: [AX, 1.9, 7.6], look: [AX, 1.4, -0.5] },
  { t: T.tanz - 0.1, pos: [AX - 0.3, 1.7, 6.6], look: [AX - 0.3, 1.3, -0.5], glide: true },
  { t: c[18], pos: [AX, 1.3, 6.7], look: [AX, Y0, 0.2] },
  { t: T.risa18 - 0.3, pos: [AX - 0.4, 1.25, 4.65], look: [AX - 0.4, 1.05, 0.4] },
  { t: VOZ, pos: [AX, 1.3, 6.2], look: [AX, 1.05, 0.2], glide: true },
  { t: END + 0.5, pos: [AX, 1.3, 6.6], look: [AX, 1.05, 0.2], glide: true },
], { move: 0.45 });
k.follow(t => t < c[3] ? H[1] : t < c[6] ? HF : t < c[7] ? H[0] : t < c[8] ? HV[0] : t < c[10] ? HM : t < c[15] ? HA : H[1]);

// =====================================================================================
// CARTELES: 3 grandes (gancho, anclaje, compartir); el resto, chicos con flecha o pintados en la escena
// =====================================================================================
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: '¡NO PODÍAN\nPARAR!', big: true, off: [540, 300], from: -0.5, to: c[1] - 0.05 }), 92);
multi(tag({ text: 'TANGANICA · 1962', big: true, off: [540, 330], from: c[17] + 0.05, to: c[18] - 0.05 }), 80);
multi(tag({ text: 'MANDÁSELO A ALGUIEN\nQUE TE CONTAGIA\nLA RISA', big: true, off: [540, 330], from: VOZ + 0.05, to: END + 1 }), 68);
tag({ text: 'Maestros', at: () => HM, off: [-60, -300], from: c[3] + 0.2, to: T.jugando - 0.2 });
tag({ text: 'Médicos', at: () => HA, off: [-120, -300], from: c[10] + 0.25, to: T.comida - 0.2 });
tag({ text: 'Estrés', at: () => books[1].getWorldPosition(tmp2).setY(0.95), off: [200, -380], from: T.estres - 0.1, to: T.cuerpo - 0.2 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.45);
sfx(T.desm - 0.05, 'thud', 0.6);
sfx(T.estudiar - 0.05, 'thud', 0.8);
sfx(T.noventa - 0.4, 'riser_to', 0.8); sfx(T.noventa - 0.05, 'boom', 0.4);
sfx(T.semanas - 0.25, 'tap', 0.5); sfx(T.semanas + 0.65, 'tap', 0.5);
sfx(T.cierran - 0.05, 'clang', 0.55); sfx(T.vuelven + 0.05, 'clang', 0.55); sfx(c[8] + 0.2, 'clang', 0.4);
sfx(T.mandan - 0.1, 'puff', 0.5);
sfx(T.dosc - 0.1, 'pop', 0.6);
for (let i = 0; i < 4; i++) sfx(T.otras9 + i * 0.25, 'pop', 0.45);
sfx(T.sangre - 0.1, 'tap', 0.6);
for (let i = 0; i < 3; i++) sfx(c[11] + (i + 0.5) * (T.veneno - 0.1 - c[11]) / 3, 'thud', 0.45);
sfx(T.expl, 'riser_to', 1); sfx(T.expl, 'boom', 0.5);
sfx(T.psico - 0.1, 'hiss', 0.3);
sfx(c[17], 'whoosh', 0.4);
sfx(VOZ + 0.05, 'pop', 0.6);

k.run(frame);
