// Episodio (misterios): el cifrado Dorabella (carta de Elgar a Dora Penny, 1897, 87 símbolos que nadie resolvió).
// Decorados lado a lado en x (un mismo "lugar" = se viaja con glide, sin corte):
//   CASA victoriana: SALON x=0 (Dora, aparador con cajón, reloj)  ·  ESTUDIO x=8 (Elgar, piano, escritorio con acertijos)
//   CARTA x=80 (la hoja con los 87 símbolos, fondo liso)
//   SALA moderna: LAB x=120 (descifradores con compu)  ·  CONCURSO x=128 (trofeo y jurado)  ·  TEORÍAS x=136 (tres pedestales)
// Los símbolos son ILUSTRATIVOS: misma forma (semicírculos girados, 87 en 3 renglones) pero no los del original.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, painting } from '/lib/decor.js';

const k = await setup('dorabella', { sky: [[0, '#1b2140'], [1, '#4a3a6a']], light: { ambient: 1.5, sun: 1.5 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xffe6cc);
const G = k.glyphAt;
const SX = 0, EX = 8, CX = 80, LX = 120, CoX = 128, TX = 136;

// ---------------- tiempos ----------------
const T = {
  garabatos: at('garabatos', 0), semi: at('semic', 0),
  cien: at('cien', c[1]), nadie: at('nadie', c[1]),
  compositor: at('compositor', c[2]), acertijos: at('acertijos', c[2]), codigos: at('codigos', c[2]),
  ochenta: at('ochenta', c[3]), tres: at('tres', c[3]), girados: at('girados', c[3]),
  nunca: at('nunca', c[4]), leerla: at('leerla', c[4]), cajon: at('cajon', c[4]), cuarenta: at('cuarenta', c[4]), publico: at('publico', c[4]), libro: at('libro', c[4]),
  raro: at('raro', c[5]), resuelto: at('resuelto', c[5]), imposible: at('imposible', c[5]),
  muchos: at('muchos', c[6]), encontro: at('encontro', c[6]), distinto: at('distinto', c[6]),
  concurso: at('concurso', c[7]), premio: at('premio', c[7]), ganó: at('gano', c[7]),
  mensaje: at('mensaje', c[8]), melodia: at('melodia', c[8]), dibujo: at('dibujo', c[8]),
  broma: at('broma', c[9]), dos: at('dos', c[9]),
  carta: at('carta', c[10]), abrir: at('abrir', c[10]),
};
const FLY = T.concurso - 0.65;                               // acá arranca la voz del "impacto"

// ---------------- utilidades de dibujo ----------------
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function rngS(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const plane = (color, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic(color)); m.position.set(x, y, z); scene.add(m); return m; };
const ink = '#2a1a0e';
/** Un símbolo Dorabella: 1 a 3 semicírculos apilados, mirando a una de 8 direcciones. */
function sym(g, cx, cy, r, o, n) {
  const a = o * PI / 4, dx = Math.cos(a), dy = Math.sin(a);
  g.beginPath();
  for (let j = 0; j < n; j++) {
    const off = (j - (n - 1) / 2) * r * 0.85, x = cx + dx * off, y = cy + dy * off;
    g.moveTo(x + Math.cos(a - PI / 2) * r, y + Math.sin(a - PI / 2) * r);
    g.arc(x, y, r, a - PI / 2, a + PI / 2);
  }
  g.stroke();
}
function symRow(g, W, H, count, seed, { pad = 0.04, dotAfter = -1 } = {}) {
  const r = rngS(seed), step = W * (1 - 2 * pad) / count, rad = step * 0.28;
  g.strokeStyle = ink; g.lineWidth = Math.max(4, step * 0.14); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < count; i++) sym(g, W * pad + step * (i + 0.5), H / 2, rad, Math.floor(r() * 8), 1 + Math.floor(r() * 3));
  if (dotAfter >= 0) { g.fillStyle = ink; g.beginPath(); g.arc(W * pad + step * (dotAfter + 1), H / 2 + rad * 0.9, step * 0.07, 0, 7); g.fill(); }
}
function parchment(g, W, H) {
  g.fillStyle = '#efe2bd'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(150,110,60,0.12)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc((i * 397) % W, (i * 211) % H, 40 + i * 9, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
}
/** Carta chica con garabatos grandes (la que Dora tiene en la mano). */
function smallLetter(seed, w = 0.36, h = 0.5) {
  const cv = cvTex(256, Math.round(256 * h / w), (g, W, H) => { parchment(g, W, H); for (let i = 0; i < 3; i++) { g.save(); g.translate(0, H * (0.12 + i * 0.28)); symRow(g, W, H * 0.26, 5, seed + i, { pad: 0.07 }); g.restore(); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: cv })); m.visible = false; scene.add(m); return m;
}
function staffPic(seed, w = 0.7, h = 0.5) {
  return picture(scene, w, h, 0, -50, 0, (g, W, H) => {
    g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
    const r = rngS(seed); g.lineWidth = 3;
    for (let s = 0; s < 2; s++) { const y0 = H * (0.2 + s * 0.4); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(W * 0.08, y0 + i * H * 0.04); g.lineTo(W * 0.92, y0 + i * H * 0.04); g.stroke(); }
      for (let n = 0; n < 7; n++) { const x = W * (0.16 + n * 0.11), y = y0 + H * 0.04 * Math.floor(r() * 5); g.fillStyle = '#1e1428'; g.beginPath(); g.ellipse(x, y, 12, 9, -0.3, 0, 7); g.fill(); g.lineWidth = 4; g.beginPath(); g.moveTo(x + 11, y); g.lineTo(x + 11, y - H * 0.14); g.stroke(); g.lineWidth = 3; } }
  }, 256);
}

// =====================================================================================
// CASA victoriana (x = -18 .. 26): pared lisa, zócalo de madera, piso de tablas
// =====================================================================================
surface(scene, tex.planks({ base: '#9a6a3c', line: '#6a4624', n: 7, seed: 5 }, 14, 6), 44, 16, 4, 0.001, 0.2, true);
plane(0xa8707e, 44, 12, 4, 5.4, -2.5);
block(scene, 0x5a3a2a, -18, 26, 0, 1.0, -2.45, -2.58, 0.02); block(scene, 0x3a2418, -18, 26, 1.0, 1.1, -2.42, -2.6, 0.015);
{ const rug = new THREE.Mesh(new THREE.CircleGeometry(2.0, 40), new THREE.MeshLambertMaterial({ color: 0x8a2f3f })); rug.rotation.x = -PI / 2; rug.scale.y = 0.55; rug.position.set(0.2, 0.004, 0.2); rug.receiveShadow = true; scene.add(rug);
  const rug2 = new THREE.Mesh(new THREE.CircleGeometry(1.55, 40), new THREE.MeshLambertMaterial({ color: 0xd9a441 })); rug2.rotation.x = -PI / 2; rug2.scale.y = 0.55; rug2.position.set(0.2, 0.006, 0.2); scene.add(rug2);
  const rug3 = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshLambertMaterial({ color: 0x8a2f3f })); rug3.rotation.x = -PI / 2; rug3.scale.y = 0.55; rug3.position.set(0.2, 0.008, 0.2); scene.add(rug3);
  const rugE = new THREE.Mesh(new THREE.CircleGeometry(2.1, 40), new THREE.MeshLambertMaterial({ color: 0x3f6a8a })); rugE.rotation.x = -PI / 2; rugE.scale.y = 0.55; rugE.position.set(EX + 0.2, 0.004, 0.3); rugE.receiveShadow = true; scene.add(rugE); }
windowPic(scene, 1.0, 1.4, -3.6, 2.7, -2.46, { sky: '#1b2650', curtain: '#6a2a3a' });
windowPic(scene, 1.0, 1.4, 13.2, 2.7, -2.46, { sky: '#1b2650', curtain: '#6a2a3a' });
painting(scene, 0.8, 0.6, 4.8, 2.3, -2.46, 2);
// sillón y mesita (salón)
block(scene, 0x6a2a3a, -2.4, -1.4, 0, 0.5, -1.7, -0.8, 0.02); block(scene, 0x6a2a3a, -2.4, -1.4, 0.5, 1.2, -1.75, -1.55, 0.02);
block(scene, 0x5a3a22, -1.15, -0.65, 0, 0.62, -1.5, -1.0, 0.016);
// aparador con cajón (salón)
block(scene, 0x6a4426, 1.15, 2.65, 0, 0.95, -1.5, -0.85, 0.02); block(scene, 0x4a2c14, 1.1, 2.7, 0.95, 1.0, -1.55, -0.8, 0.012);
for (const x of [1.3, 2.5]) block(scene, 0x4a2c14, x - 0.05, x + 0.05, 0, 0.1, -0.86, -0.9, 0.01);
const drawer = new THREE.Group(); drawer.position.set(1.9, 0.62, -0.84); scene.add(drawer);
block(drawer, 0x8a5a33, -0.55, 0.55, 0, 0.28, 0.02, -0.05, 0.014); block(drawer, 0xd9a441, -0.05, 0.05, 0.1, 0.18, 0.04, 0.02, 0.008);
block(drawer, 0x3a2412, -0.5, 0.5, 0.02, 0.24, -0.04, -0.6, 0.01);
{ const vase = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.28, 14), flat(0x3f6ea8)), 0.014); vase.position.set(2.35, 1.14, -1.15); scene.add(vase);
  for (const [dx, dy] of [[-0.06, 0.2], [0.05, 0.26], [0.0, 0.34]]) { const fl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0xd9505a)), 0.01); fl.position.set(2.35 + dx, 1.14 + dy, -1.15); scene.add(fl); } }
// reloj de pared del salón
const clockG = new THREE.Group(); clockG.position.set(1.9, 1.55, -2.44); scene.add(clockG);
{ const face = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24), flat(0xf4f1e8)), 0.016); face.rotation.x = PI / 2; clockG.add(face); }
const clockH = [0.14, 0.09].map(l => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.03, l), INK); m.geometry.translate(0, l / 2, 0); m.position.z = 0.04; clockG.add(m); return m; });

// ESTUDIO: piano, partituras, escritorio con acertijos
const piano = new THREE.Group(); scene.add(piano);
block(piano, 0x23262d, 5.3, 7.9, 0.62, 1.0, -1.6, -0.3, 0.02);
for (const x of [5.45, 7.75]) block(piano, 0x23262d, x - 0.05, x + 0.05, 0, 0.62, -0.4, -0.5, 0.012);
block(piano, 0xf4f1e8, 5.4, 7.8, 0.84, 0.92, -0.3, 0.05, 0.01);
for (let i = 0; i < 12; i++) block(piano, 0x15171c, 5.55 + i * 0.19, 5.62 + i * 0.19, 0.9, 0.95, -0.12, 0.0, 0.004);
{ const lid = block(piano, 0x23262d, 5.3, 7.9, 0, 0.04, -0.7, 0.0, 0.016); lid.position.set(6.6, 1.35, -1.6); lid.rotation.x = 0.9; }
const sheetPiano = staffPic(31, 0.7, 0.5); sheetPiano.position.set(6.6, 1.28, -0.9);
block(scene, 0x5a3a22, 5.2, 8.0, 0, 0.12, -0.6, -0.9, 0.01);                     // banco
const stool = block(scene, 0x6a2a3a, 7.0, 7.7, 0.35, 0.5, -0.05, 0.5, 0.012);
block(scene, 0x4a2c14, 7.1, 7.15, 0, 0.35, 0.0, 0.05, 0.008); block(scene, 0x4a2c14, 7.55, 7.6, 0, 0.35, 0.4, 0.45, 0.008);
// escritorio alto
block(scene, 0x6a4426, 8.85, 10.0, 0.7, 0.8, -0.95, -0.05, 0.02); block(scene, 0x4a2c14, 8.9, 9.95, 0, 0.7, -0.9, -0.1, 0.012);
for (let i = 0; i < 3; i++) { const p = plane(0xf4f1e8, 0.3, 0.22, 9.15 + i * 0.3, 0.84 + i * 0.002, -0.35 - i * 0.12); p.rotation.x = -PI / 2; }
// tarjetas de acertijos que flotan al costado de Elgar
function cardPic(kind, seed) {
  return picture(scene, 0.5, 0.5, 0, -50, 0, (g, W, H) => {
    g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
    if (kind === 'cross') { g.lineWidth = 5; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const f = (i * 7 + j * 3 + seed) % 5 === 0; g.fillStyle = f ? '#1e1428' : '#fff'; g.fillRect(W * (0.16 + i * 0.136), H * (0.16 + j * 0.136), W * 0.13, H * 0.13); g.strokeRect(W * (0.16 + i * 0.136), H * (0.16 + j * 0.136), W * 0.13, H * 0.13); } }
    if (kind === 'cipher') { g.save(); g.translate(0, H * 0.1); symRow(g, W, H * 0.3, 5, seed, { pad: 0.08 }); g.translate(0, H * 0.36); symRow(g, W, H * 0.3, 5, seed + 4, { pad: 0.08 }); g.restore(); }
    if (kind === 'riddle') { g.fillStyle = '#c8443a'; g.font = '800 ' + H * 0.7 + 'px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', W / 2, H * 0.54); }
  }, 192);
}
const cards = [['cross', 3], ['cipher', 9], ['riddle', 1], ['cross', 8]].map(([kd, sd]) => { const m = cardPic(kd, sd); m.visible = false; return m; });

// =====================================================================================
// CARTA (x = 80): hoja grande sobre fondo liso, tres renglones de 29 símbolos
// =====================================================================================
plane(0x2f4a52, 44, 12, CX + 4, 5.4, -1.5);
const LW = 1.05, LH = 0.58, LY = 1.25;
const paper = new THREE.Mesh(new THREE.PlaneGeometry(LW, LH), new THREE.MeshBasicMaterial({ map: cvTex(1830, 1000, (g, W, H) => { parchment(g, W, H); g.strokeStyle = 'rgba(120,90,50,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, 12); g.lineTo(W / 2, H - 12); g.stroke(); }) }));
paper.position.set(CX, LY, 0); scene.add(paper);
const rowsM = [0, 1, 2].map(i => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(LW, LH * 0.3), new THREE.MeshBasicMaterial({ map: cvTex(1830, 300, (g, W, H) => symRow(g, W, H, 29, 100 + i * 17, { pad: 0.035, dotAfter: i === 2 ? 4 : -1 })), transparent: true }));
  m.position.set(CX, LY + LH * (0.31 - i * 0.3), 0.005); scene.add(m); return m;
});
const shadowL = plane(0x1d3238, LW + 0.08, LH + 0.08, CX + 0.03, LY - 0.03, -0.01);

// =====================================================================================
// SALA moderna (x = 108 .. 152): pared lisa clara, piso de baldosas
// =====================================================================================
surface(scene, tex.tiles({ base: '#aeb8c4', line: '#8793a0', n: 3 }, 14, 8), 44, 16, 130, 0.001, 0.2, true);
plane(0xcfd9e3, 44, 12, 130, 5.4, -2.5);
block(scene, 0x7a8896, 108, 152, 0, 0.5, -2.45, -2.58, 0.02);
const deskL = [118.75, 120, 121.25];
deskL.forEach(x => { block(scene, 0xe9edf2, x - 0.3, x + 0.9, 0.7, 0.78, -0.4, -1.1, 0.014); block(scene, 0xc4ccd6, x - 0.26, x + 0.86, 0, 0.7, -0.42, -1.08, 0.01); });
const SOL = ['A', 'B', 'C'], solCol = ['#ff8a5c', '#59c3a0', '#7aa8ff'];
const mon = deskL.map((x, i) => {
  const g = new THREE.Group(); g.position.set(x + 0.48, 0.78, -0.75); scene.add(g);
  block(g, 0x23262d, -0.28, 0.28, 0.1, 0.58, 0.04, -0.04, 0.014); block(g, 0x23262d, -0.04, 0.04, 0, 0.1, 0.03, -0.03, 0.008);
  const scr = picture(g, 0.5, 0.4, 0, 0.35, 0.045, (cg, W, H) => { cg.fillStyle = '#10261c'; cg.fillRect(0, 0, W, H); cg.fillStyle = solCol[i]; cg.fillRect(W * 0.08, H * 0.12, W * 0.84, H * 0.18); cg.fillStyle = '#e8f4ec'; cg.font = '800 ' + H * 0.44 + 'px Montserrat'; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillText(SOL[i], W / 2, H * 0.62); }, 256);
  scr.visible = false; return { g, scr };
});
// concurso: trofeo, pedestal, mesa del jurado
block(scene, 0xe9edf2, CoX - 0.35, CoX + 0.35, 0, 0.95, 0.9, 0.2, 0.018); block(scene, 0xc4ccd6, CoX - 0.45, CoX + 0.45, 0.95, 1.02, 1.0, 0.1, 0.016);
const prizeSign = k.sign('PREMIO', 0.6, 0.2, { bg: '#ffd23a' }); prizeSign.position.set(CoX, 0.5, 0.905); scene.add(prizeSign);
const trophy = new THREE.Group(); trophy.position.set(CoX, 1.02, 0.55); scene.add(trophy);
{ const m = flat(0xffd23a), cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.09, 0.3, 20), m), 0.016); cup.position.y = 0.4; trophy.add(cup);
  const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 10), m), 0.012); st.position.y = 0.16; trophy.add(st);
  const bs = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.08, 18), m), 0.014); bs.position.y = 0.04; trophy.add(bs);
  for (const s of [-1, 1]) { const h = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 8, 14), m), 0.01); h.position.set(s * 0.22, 0.42, 0); h.rotation.z = s * 0.5; trophy.add(h); } }
block(scene, 0xc4ccd6, CoX - 2.6, CoX + 2.6, 0.7, 0.78, -0.9, -1.6, 0.016); block(scene, 0xe9edf2, CoX - 2.55, CoX + 2.55, 0, 0.7, -0.95, -1.55, 0.012);
// teorías: tres pedestales con mensaje, melodía y dibujo
const PEDX = [135.85, 136.7, 137.55];
PEDX.forEach(x => { block(scene, 0xe9edf2, x - 0.33, x + 0.33, 0, 0.95, -0.2, -0.8, 0.018); block(scene, 0xc4ccd6, x - 0.4, x + 0.4, 0.95, 1.02, -0.12, -0.88, 0.014); });
const itemMsg = picture(scene, 0.55, 0.55, 0, -50, 0, (g, W, H) => { g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); g.fillStyle = '#2a1a0e'; for (let i = 0; i < 5; i++) g.fillRect(W * 0.14, H * (0.2 + i * 0.14), W * (0.72 - (i % 3) * 0.12), H * 0.05); }, 256);
const itemMus = staffPic(7, 0.62, 0.5);
const itemDraw = picture(scene, 0.55, 0.55, 0, -50, 0, (g, W, H) => { g.fillStyle = '#9fd0ea'; g.fillRect(0, 0, W, H); g.fillStyle = '#6dbb58'; g.fillRect(0, H * 0.7, W, H * 0.3); g.fillStyle = '#d9505a'; g.fillRect(W * 0.3, H * 0.42, W * 0.4, H * 0.3); g.fillStyle = '#7a4b2a'; g.beginPath(); g.moveTo(W * 0.26, H * 0.44); g.lineTo(W * 0.5, H * 0.22); g.lineTo(W * 0.74, H * 0.44); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(W * 0.82, H * 0.18, W * 0.08, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); }, 256);
const items = [itemMsg, itemMus, itemDraw];
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0x23262d, detail: ['collar'] }, cx: 130, z: -1.9, speed: 0.6, off: 4, dir: 1, span: 16 });
k.walker({ toon: { shirt: 0xb5654a, hair: 0x2b2118, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['buttons'] }, cx: 4, z: -2.0, speed: 0.5, off: 7, dir: -1, span: 20 });

// ---------------- piezas sueltas ----------------
const qM = Array.from({ length: 4 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 4 }, () => k.glyph('!', '#ffd23a', 0.5));
const xM = Array.from({ length: 3 }, () => k.glyph('X', '#ff4a4a', 0.6));
const okM = [k.glyph('✓', '#59c36a', 0.7)];
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const letterH = smallLetter(11);                                   // la carta en la mano de Dora
const env = new THREE.Group(); scene.add(env);
block(env, 0xf4ecd2, -0.12, 0.12, -0.08, 0.08, 0.015, -0.015, 0.008);
{ const seal = new THREE.Mesh(new THREE.CircleGeometry(0.03, 14), basic(0xc8443a)); seal.position.set(0, 0, 0.02); env.add(seal); }
const book = new THREE.Group(); scene.add(book);
block(book, 0x8a2f3f, -0.15, 0.15, -0.2, 0.2, 0.04, -0.04, 0.012); block(book, 0xe9dcc0, -0.13, 0.15, -0.18, 0.18, 0.05, 0.035, 0.006);
{ const ttl = k.sign('1937', 0.18, 0.08, { bg: '#ffd23a' }); ttl.position.set(0, 0.08, 0.052); book.add(ttl); }
const magazine = k.sign('PALL MALL', 0.34, 0.44, { bg: '#f4ecd2' }); scene.add(magazine);
const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 6), INK); scene.add(pen);

// ---------------- personajes ----------------
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
const DORA = mk({ shirt: 0x7a4a8a, hair: 0x6b3f22, detail: ['collar', 'buttons'], trim: 0xf4f1e8 });
{ const skirt = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.4, 0.64, 22, 1, false), flat(0x7a4a8a)), 0.018); skirt.position.y = 0.4; DORA.root.add(skirt);
  const bun = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), flat(0x6b3f22)), 0.014); bun.position.set(0, 0.27, -0.2); DORA.head.add(bun);
  const bow = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0xf4f1e8)), 0.01); bow.position.set(0.12, 0.2, -0.16); DORA.head.add(bow); }
const ELGAR = mk({ shirt: 0x4a4a5c, hair: 0x2b2118, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 });
const R = [
  mk({ shirt: 0xf4f1e8, hair: 0x3a2a1a, detail: ['collar', 'badge'] }),
  mk({ shirt: 0x3b82c4, hair: 0xe0b050, detail: ['collar', 'buttons'] }),
  mk({ shirt: 0x4f7a5a, hair: 0x23262d, detail: ['collar', 'badge'] }),
];
const J = [
  mk({ shirt: 0x23262d, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }),
  mk({ shirt: 0x7a2f3a, hair: 0x15171c, detail: ['collar', 'buttons'], trim: 0xf4f1e8 }),
];
const ALL = [DORA, ELGAR, ...R, ...J];
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const hd = { dora: V(0, 0, 0), elg: V(0, 0, 0), r: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)], j: [V(0, 0, 0), V(0, 0, 0)] };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const toCam = (x, y = 1.3) => V(x, y, 3.2);

// ---------------- agenda ----------------
const inH = t => t < 12.3 || (t >= c[4] && t < c[6]) || t >= c[9];                 // casa (para saber qué prender)
const DRAWER_OPEN = 19.0, DRAWER_CLOSE = 19.5, LETTER_IN = 19.2;
const BOOKT = T.cuarenta + 0.9;

// ---------------- cuadro ----------------
function frame(t) {
  ALL.forEach(x => { x.root.visible = false; });
  qM.concat(bang, xM, okM).forEach(m => { m.visible = false; });
  sweat.forEach(m => { m.visible = false; }); cards.forEach(m => { m.visible = false; });
  letterH.visible = false; env.visible = false; book.visible = false; magazine.visible = false; pen.visible = false;
  mon.forEach(m => { m.scr.visible = false; });
  // vida de fondo
  const spin = t > 19.5 && t < 20.9 ? 14 : 0.3;
  clockH[0].rotation.z = -(t * 0.3 + (t > 19.5 ? Math.min(t - 19.5, 1.4) * 14 : 0)); clockH[1].rotation.z = -(t * 0.025 + (t > 19.5 ? Math.min(t - 19.5, 1.4) * 1.2 : 0));
  trophy.rotation.y = t * 1.2; trophy.position.y = 1.02 + 0.02 * Math.sin(t * 2.4);
  items.forEach((m, i) => { m.position.set(PEDX[i], 1.42 + 0.04 * Math.sin(t * 2 + i), -0.5); m.rotation.y = 0.18 * Math.sin(t * 1.3 + i * 2); });
  drawer.position.z = -0.84 + 0.38 * (back(lin(t, DRAWER_OPEN, DRAWER_OPEN + 0.3)) * (1 - prog(t, DRAWER_CLOSE, DRAWER_CLOSE + 0.2)));
  // la carta grande: los renglones aparecen uno a uno con rebote (87 = 3 x 29)
  rowsM.forEach((m, i) => { const kk = back(lin(t, c[3] + 0.15 + i * 0.45, c[3] + 0.55 + i * 0.45)); m.visible = t >= c[3] && t < c[4]; m.scale.set(1, Math.max(kk, 0.001), 1); });
  paper.visible = shadowL.visible = t >= c[3] - 0.1 && t < c[4];

  // ================= DORA =================
  if (t < 12.3 || (t >= c[4] && t < c[5]) || t >= c[9]) {
    let p, kk = 1;
    if (t < 12.3) {                                              // abre la carta, desconcertada
      const wave = Math.sin(t * 5) * win(t, 5.2, 7.9, 0.3);
      p = { x: 0, z: 0, face: 0.22, look: V(0.55, 1.25, 1.5), handL: V(-0.2, 0.95, 0.4), wL: 1, handR: V(0.46, 1.28 + 0.2 * prog(t, 4.95, 5.6) + 0.04 * wave, 0.36), wR: 1, squash: breathe(t), tilt: 0.12 * Math.sin(t * 1.7) + 0.06 * wave,
        ...moodAt(t, [[0, 'neutral'], [0.9, 'worried'], [T.garabatos, 'surprised'], [c[1], 'worried']]) };
      Dora_pos(p);
    } else if (t < c[4] + 1.0) {                                 // la mira, la da vuelta, nada
      p = { x: 0, z: 0, face: 0.2, look: V(0.5, 1.25, 1.5), handL: V(-0.2, 0.95, 0.4), wL: 1, handR: V(0.46, 1.25, 0.36), wR: 1, tilt: 0.2 * Math.sin(t * 7) * win(t, T.nunca, T.leerla + 0.8, 0.2), squash: breathe(t),
        ...moodAt(t, [[c[4], 'worried'], [T.leerla, 'angry']]) };
      Dora_pos(p);
    } else if (t < c[4] + 1.9) {                                 // camina al aparador
      const w = go(t, c[4] + 1.0, c[4] + 1.9, 0, 1.2);
      p = { ...w, z: -0.3, handL: V(w.x - 0.2, 0.9, 0.1), wL: 1, handR: V(w.x + 0.35, 0.72, 0.15), wR: 1, mood: 'worried' };
      Dora_pos(p);
    } else if (t < BOOKT - 0.5) {                                 // abre el cajón, guarda la carta, cierra
      const reach = win(t, DRAWER_OPEN - 0.3, DRAWER_CLOSE + 0.3, 0.25);
      p = { x: 1.2, z: -0.3, face: 0.55, look: V(1.9, 1.0, 0.7), handR: V(1.75, 0.82, -0.75), wR: reach, handL: V(1.0, 1.0, 0.1), wL: 1, squash: breathe(t) * settle(t, DRAWER_CLOSE + 0.1, 0.08), mood: 'worried' };
      if (t > DRAWER_CLOSE + 0.4) { p.face = 0.2; p.look = V(1.9, 1.6, 0.4); p.handR = V(1.0, 0.95, 0.1); p.wR = 0.5; }
      Dora_pos(p);
    } else {                                                     // vuelve con el libro, orgullosa
            const up = back(lin(t, BOOKT, BOOKT + 0.4));
      p = { x: lerp(1.2, 0.95, lin(t, BOOKT - 0.5, BOOKT)), z: -0.1, face: 0.1, look: toCam(0.95, 1.4), handL: V(0.74, 0.78 + 0.1 * up, 0.4), wL: 1, handR: V(1.16, 0.78 + 0.1 * up, 0.4), wR: 1, squash: breathe(t) * settle(t, BOOKT + 0.4, 0.1), y: hop(t, BOOKT + 0.3, 0.12),
        ...moodAt(t, [[0, 'worried'], [BOOKT + 0.2, 'happy']]) };
      Dora_pos(p);
    }
    function Dora_pos(p) {
      if (t >= c[9]) {                                           // final: con Elgar y otra vez sola con la carta
        const meet = t < c[10] - 0.7;
        const nx = lerp(-0.5, 0, lin(t, c[10] - 0.7, c[10] - 0.1));
        p = { x: nx, z: 0, face: meet ? 0.5 : 0.22, look: meet ? V(0.5, 1.4, 2.6) : V(0.5, 1.25, 1.5), handL: V(nx - 0.2, 0.95, 0.4), wL: 1, handR: V(nx + 0.46, 1.28, 0.36), wR: 1, squash: breathe(t), tilt: 0.12 * Math.sin(t * 1.7),
          ...moodAt(t, [[0, 'surprised'], [T.broma + 0.2, 'happy'], [c[10] - 0.7, 'worried']]) };
        if (meet) p.y = hop(t, T.broma + 1.0, 0.1);
      }
      show(DORA, p, t, 1); DORA.head.getWorldPosition(hd.dora);
      // props: carta en la mano, sobre
      const holdLetter = t < DRAWER_CLOSE - 0.2 || t >= c[9];
      if (holdLetter) {
        const lp = t >= LETTER_IN && t < DRAWER_CLOSE - 0.2 ? DORA.hand(1, tmp).lerp(tmp2.set(1.9, 0.78, -0.6), prog(t, LETTER_IN, DRAWER_CLOSE - 0.25)) : DORA.hand(1, tmp);
        letterH.visible = true; letterH.position.copy(lp); letterH.position.x += 0.12; letterH.position.y += 0.1; letterH.position.z = Math.max(lp.z, -0.6) + 0.06; letterH.rotation.z = -0.1 + 0.08 * Math.sin(t * 2.3);
        letterH.scale.setScalar(t >= LETTER_IN && t < DRAWER_CLOSE - 0.2 ? 1 - 0.55 * prog(t, LETTER_IN, DRAWER_CLOSE - 0.25) : 1);
      }
      if (t < 12.3) { env.visible = t < 12.3; DORA.hand(0, env.position); env.position.x -= 0.05; env.position.z += 0.05; env.rotation.z = 0.3; }
      if (t >= BOOKT && t < c[5] + 0.3) { book.visible = true; const mid = tmp.copy(DORA.hand(0, tmp)).lerp(DORA.hand(1, tmp2), 0.5); book.position.copy(mid); book.position.z += 0.1; book.rotation.z = 0.05 * Math.sin(t * 2); }
    }
    // signos y gotas, al costado de la cabeza
    if (t < c[1]) { G(qM[0], hd.dora, 0.55, 0.3, popIn(t, 1.9, T.garabatos + 0.6) * 0.85, 0.12 * Math.sin(t * 6)); G(bang[0], hd.dora, -0.55, 0.3, popIn(t, T.garabatos + 0.7, c[1] - 0.1) * 0.8, 0.1 * Math.sin(t * 7)); }
    if (t >= c[1] && t < c[2]) G(qM[0], hd.dora, 0.55, 0.3, popIn(t, T.nadie, c[2] - 0.1) * 0.9, 0.12 * Math.sin(t * 6));
    if (t >= c[4] && t < c[4] + 1.0) sweat.forEach((m, i) => { const u = (t * 1.6 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = true; m.position.set(hd.dora.x + s * (0.36 + 0.2 * u), hd.dora.y + 0.15 + 0.3 * u - 0.5 * u * u, 0.5); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
    if (t >= c[4] && t < c[4] + 1.0) G(xM[0], hd.dora, -0.55, 0.3, popIn(t, T.nunca, T.leerla + 0.9) * 0.9, 0.1 * Math.sin(t * 5));
    if (t >= BOOKT && t < c[5]) G(bang[1], hd.dora, 0.42, 0.3, popIn(t, BOOKT + 0.1, c[5] - 0.05) * 0.8, 0.1 * Math.sin(t * 6));
    if (t >= c[10]) G(qM[0], hd.dora, 0.55, 0.3, popIn(t, T.carta + 0.2, END + 5) * 0.85, 0.12 * Math.sin(t * 6));
  }

  // ================= ELGAR =================
  const eRoom = (t >= c[2] && t < c[3]) || (t >= c[5] && t < c[6]);
  if (eRoom || (t >= c[9] && t < c[10] + 1.2)) {
    let p;
    if (t >= c[9]) {                                             // risa cómplice en el salón; después se va
      const leave = lin(t, c[10], c[10] + 1.0);
      p = { x: lerp(0.85, 3.2, leave), z: 0, face: lerp(-0.5, PI / 2, prog(t, c[10] - 0.1, c[10] + 0.2)), walk: win(t, c[10] - 0.05, c[10] + 1.1, 0.15), phase: leave * 2, look: toCam(0.8, 1.45), squash: breathe(t, 2), y: hop(t, T.broma + 0.6, 0.12),
        handR: V(0.55, 1.1 + 0.12 * Math.sin(t * 7), 0.4), wR: win(t, T.broma + 0.2, c[10] - 0.3, 0.25), tilt: 0.1 * Math.sin(t * 3),
        ...moodAt(t, [[0, 'happy'], [T.broma + 0.9, 'sly']]) };
    } else if (t < c[3]) {                                       // 8.4-12.3: escribe acertijos
      const wr = Math.sin(t * 10);
      p = { x: EX + 0.5, z: 0.2, face: 0.3, look: toCam(EX + 0.6, 1.5), handR: V(EX + 1.05, 0.95 + 0.03 * Math.abs(wr), -0.15 + 0.06 * wr), wR: 1, handL: talk(t, EX + 0.5, 0.2, -1, 2), wL: 0.8, squash: breathe(t, 1) * settle(t, T.acertijos, 0.08), y: hop(t, T.acertijos, 0.1),
        ...moodAt(t, [[c[2], 'neutral'], [T.compositor, 'sly'], [T.acertijos + 0.1, 'happy']]) };
      pen.visible = true; ELGAR.hand(1, pen.position); pen.position.y += 0.03; pen.rotation.z = 0.5;
    } else {                                                     // 22.8-27.5: el código de la revista
      const wr = Math.sin(t * 10) * win(t, T.raro + 0.6, T.resuelto + 0.6, 0.2), cheer = prog(t, T.resuelto, T.resuelto + 0.35);
      p = { x: EX + 0.5, z: 0.2, face: 0.25, look: t < T.resuelto ? V(EX + 0.2, 1.2, 1.5) : toCam(EX + 0.5, 1.5), handL: V(EX + 0.1, 1.0 + 0.6 * cheer + 0.03 * wr, 0.4), wL: 1, handR: V(EX + 0.95, 0.8 + 0.5 * cheer, 0.5), wR: 1,
        squash: breathe(t, 1) * settle(t, T.resuelto, 0.1), y: hop(t, T.resuelto, 0.18), tilt: 0.1 * Math.sin(t * 2.2),
        ...moodAt(t, [[c[5], 'sly'], [T.raro + 0.4, 'worried'], [T.resuelto - 0.1, 'happy'], [T.imposible, 'sly']]) };
      magazine.visible = true; ELGAR.hand(1, magazine.position); magazine.position.x += 0.05; magazine.position.y += 0.2; magazine.position.z += 0.1; magazine.rotation.z = 0.08 * Math.sin(t * 3) - 0.3 * cheer;
    }
    show(ELGAR, p, t, 3); ELGAR.head.getWorldPosition(hd.elg);
    if (t >= c[9]) {
      // nada
    } else if (t < c[3]) {                                       // acertijos que flotan al costado
      const sk = popIn(t, T.acertijos - 0.1, c[3] - 0.15, 0.4);
      cards.forEach((m, i) => { m.visible = sk > 0.02; if (!m.visible) return; const s = i % 2 ? 1 : -1, a = t * 0.8 + i * 1.7;
        m.position.set(EX + 0.5 + s * (0.46 + 0.05 * Math.sin(a)), 0.62 + 0.55 * (i >> 1) + 0.08 * Math.sin(a * 1.3), 1.0 + 0.05 * i); m.rotation.z = 0.2 * Math.sin(a) * s; m.scale.setScalar(Math.max(sk, 0.001) * 0.62); });
      G(qM[1], hd.elg, 0.55, 0.3, popIn(t, T.compositor + 0.4, T.acertijos) * 0.7, 0.1 * Math.sin(t * 6));
    } else {
      G(okM[0], hd.elg, -0.5, 0.12, popIn(t, T.resuelto + 0.05, c[6] - 0.1) * 0.8, 0.06 * Math.sin(t * 5));
      G(qM[1], hd.elg, 0.5, 0.3, popIn(t, T.raro + 0.1, T.resuelto - 0.1) * 0.8, 0.1 * Math.sin(t * 6));
    }
  }

  // ================= LABORATORIO: descifradores =================
  if (t >= c[6] && t < c[7]) {
    R.forEach((toon, i) => {
      const x = deskL[i], type = Math.sin(t * 11 + i * 2), got = prog(t, T.encontro + 0.1 * i, T.encontro + 0.4 + 0.1 * i);
      show(toon, { x, z: 0.1, face: 0.2 - i * 0.2, look: toCam(x, 1.4), handL: V(x - 0.25, 0.92 + 0.04 * type, 0.4), wL: 1 - got, handR: V(x + 0.25, 0.92 - 0.04 * type, 0.4 + (i ? 0 : 0)), wR: 1, squash: breathe(t, i) * settle(t, T.encontro + 0.1 * i, 0.1), y: hop(t, T.encontro + 0.1 * i + 0.1, 0.12), tilt: 0.08 * Math.sin(t * 1.7 + i),
        ...moodAt(t, [[c[6], 'worried'], [T.encontro + 0.1 * i, 'happy']]) }, t, 4 + i);
      toon.head.getWorldPosition(hd.r[i]);
      if (got > 0.5) { /* ya tiene su solución */ }
      mon[i].scr.visible = t >= T.encontro + 0.05 + 0.3 * i;
      mon[i].g.scale.setScalar(1 + 0.12 * win(t, T.encontro + 0.05 + 0.3 * i, T.encontro + 0.55 + 0.3 * i, 0.1));
    });
    G(qM[2], hd.r[1], 0.5, 0.3, popIn(t, c[6] + 0.3, T.encontro) * 0.8, 0.1 * Math.sin(t * 6));
    G(bang[2], hd.r[0], -0.5, 0.3, popIn(t, T.encontro + 0.2, c[7] - 0.4) * 0.8, 0.1 * Math.sin(t * 7));
    G(bang[3], hd.r[2], 0.5, 0.3, popIn(t, T.encontro + 0.5, c[7] - 0.4) * 0.8, 0.1 * Math.sin(t * 8));
  }

  // ================= CONCURSO: el jurado =================
  if (t >= c[7] && t < c[8]) {
    J.forEach((toon, i) => {
      const x = CoX + (i ? 0.85 : -0.85), shake = Math.sin(t * 9) * win(t, T.ganó - 0.1, c[8] - 0.2, 0.25), s = i ? -1 : 1;
      show(toon, { x, z: -0.1, face: 0.55 * s, look: t < T.ganó - 0.1 ? V(CoX, 1.4, 0.8) : toCam(x - s * 0.5, 1.45), handL: V(x - 0.25 * s, 1.0, 0.4), wL: 0.8, handR: talk(t, x, -0.1, s, i), wR: 0.5, squash: breathe(t, i), tilt: 0.1 * Math.sin(t * 2 + i) + 0.2 * shake,
        ...moodAt(t, [[c[7], 'neutral'], [T.premio, 'surprised'], [T.ganó, 'worried'], [T.ganó + 0.6, 'angry']]) }, t, 7 + i);
      toon.head.getWorldPosition(hd.j[i]);
      G(xM[i], hd.j[i], -0.55 * s, 0.3, popIn(t, T.ganó + 0.15 + 0.2 * i, c[8] - 0.05) * 0.9, 0.1 * Math.sin(t * 5 + i));
    });
  }

  // ================= TEORÍAS: mensaje, melodía, dibujo =================
  if (t >= c[8] && t < c[9]) {
    const aim = t < T.melodia - 0.1 ? 0 : t < T.dibujo - 0.1 ? 1 : 2;
    show(R[1], { x: 135.0, z: 0.5, face: 0.85, look: V(PEDX[aim], 1.4, 1.2), handR: V(135.4 + 0.4 * aim, 1.3, 0.45), wR: 0.9 * win(t, c[8] + 0.2, c[9], 0.25), handL: talk(t, 135.0, 0.5, -1, 3), wL: 0.5, squash: breathe(t, 5) * settle(t, T.mensaje, 0.08), tilt: 0.08 * Math.sin(t * 2),
      ...moodAt(t, [[c[8], 'worried'], [T.melodia, 'surprised'], [T.dibujo, 'worried']]) }, t, 5);
    R[1].head.getWorldPosition(hd.r[1]);
    G(qM[3], hd.r[1], -0.55, 0.3, popIn(t, c[8] + 0.3, c[9] - 0.1) * 0.85, 0.1 * Math.sin(t * 6));
  }
}

// ---------------- cámara ----------------
const BASE = [
  // CASA / SALÓN: la joven con la carta (cuadro 0)
  { t: 0, pos: [0.0, 1.55, 4.7], look: [0, 1.3, 0] },
  { t: 1.7, pos: [0.22, 1.45, 3.7], look: [0.2, 1.3, 0] },
  { t: 3.3, pos: [0.22, 1.4, 2.9], look: [0.22, 1.3, 0.3] },
  { t: c[1] + 0.1, pos: [0.15, 0.6, 3.7], look: [0.15, 1.5, 0] },
  { t: 6.6, pos: [-0.4, 1.7, 6.2], look: [0, 1.35, 0] },
  { t: 7.9, pos: [2.2, 1.55, 6.0], look: [2.5, 1.4, 0] },
  // ESTUDIO (viaje de un tirón desde el salón): Elgar y los acertijos
  { t: c[2], pos: [8.3, 1.55, 6.4], look: [8.2, 1.4, 0], cut: true },
  { t: 9.9, pos: [8.5, 1.45, 3.5], look: [8.5, 1.35, 0] },
  { t: 11.4, pos: [8.9, 1.5, 3.4], look: [8.9, 1.2, 0.3] },
  // CARTA: los 87 símbolos
  { t: c[3], pos: [CX, LY, 2.8], look: [CX, LY, 0], cut: true },
  { t: 13.85, pos: [CX - 0.1, LY, 2.0], look: [CX - 0.1, LY, 0] },
  { t: 15.2, pos: [CX + 0.15, LY - 0.05, 2.2], look: [CX + 0.15, LY - 0.05, 0] },
  // SALÓN: la carta guardada
  { t: c[4], pos: [0.3, 1.5, 4.0], look: [0.3, 1.3, 0], cut: true },
  { t: 18.0, pos: [1.3, 1.4, 3.5], look: [1.3, 1.15, 0] },
  { t: 19.4, pos: [1.3, 0.5, 3.0], look: [1.3, 1.35, 0] },
  { t: 20.9, pos: [0.95, 1.5, 3.6], look: [0.95, 1.5, 0] },
  { t: 22.35, pos: [2.4, 1.5, 6.0], look: [2.8, 1.4, 0] },
  // ESTUDIO: el código imposible
  { t: c[5], pos: [8.3, 1.55, 6.6], look: [8.3, 1.45, 0], cut: true },
  { t: 24.4, pos: [8.75, 1.45, 3.6], look: [8.75, 1.35, 0] },
  { t: 26.0, pos: [8.35, 0.55, 3.4], look: [8.35, 1.5, 0] },
  // SALA: descifradores
  { t: c[6], pos: [120, 1.6, 9.6], look: [120, 1.4, 0], cut: true },
  { t: 29.0, pos: [120, 1.45, 3.7], look: [120, 1.35, 0] },
  { t: 30.5, pos: [120.25, 1.4, 3.5], look: [120.25, 1.25, 0] },
  { t: 31.65, pos: [122.5, 1.5, 6.5], look: [123, 1.4, 0] },
  // CONCURSO
  { t: c[7], pos: [128, 1.6, 8.2], look: [128, 1.4, 0], glide: true },
  { t: 33.7, pos: [128, 1.5, 7.4], look: [128, 1.3, 0] },
  { t: 35.1, pos: [130.5, 1.5, 6.0], look: [131, 1.4, 0] },
  // TEORÍAS
  { t: c[8], pos: [136.4, 1.7, 10.0], look: [136.4, 1.5, 0], glide: true },
  { t: 37.3, pos: [136.7, 1.55, 4.1], look: [136.7, 1.4, 0] },
  { t: 38.9, pos: [137.55, 1.55, 3.9], look: [137.55, 1.4, 0] },
  // SALÓN: la broma y la carta que sigue ahí
  { t: c[9], pos: [0.1, 1.55, 6.5], look: [0.1, 1.35, 0], cut: true },
  { t: 42.0, pos: [0.9, 1.45, 3.3], look: [0.85, 1.35, 0] },
  { t: c[10], pos: [0, 1.55, 4.7], look: [0, 1.3, 0] },
  { t: 44.9, pos: [0.22, 1.45, 3.7], look: [0.22, 1.3, 0] },
];
// Más cambios de imagen: entre tomas largas (>= 1,45 s) se mete una toma intermedia con otro encuadre (más cerca / más lejos, corrida al costado).
const SH = []; let alt = 0;
BASE.forEach((sh, i) => {
  SH.push(sh); const n = BASE[i + 1];
  if (n && !n.glide && !n.cut && n.t - sh.t >= 1.45) {
    const m = sh.t + (n.t - sh.t) * 0.5, closer = alt++ % 2 === 0;
    const f = closer ? 0.8 : 1.28, dx = closer ? 0.1 : 0.15;
    SH.push({ t: +m.toFixed(2), pos: [sh.pos[0] + dx, sh.pos[1] + (closer ? -0.05 : 0.1), sh.look[2] + (sh.pos[2] - sh.look[2]) * f], look: [sh.look[0] + dx * 0.6, sh.look[1], sh.look[2]] });
  } else if (n && !n.glide && n.cut && n.t - sh.t >= 1.45) {
    const m = sh.t + (n.t - sh.t) * 0.5;
    SH.push({ t: +m.toFixed(2), pos: [sh.pos[0] + 0.15, sh.pos[1], sh.look[2] + (sh.pos[2] - sh.look[2]) * 1.12], look: [sh.look[0] + 0.1, sh.look[1], sh.look[2]] });
  }
});
k.shots(SH, { sway: 0.03, push: 0.12, move: 0.3 });

// ---------------- carteles ----------------
const Tg = (text, from, to, extra = {}) => tag({ text, big: true, off: BIG, from, to, ...extra });
Tg('Inglaterra, 1897', -0.4, T.garabatos - 0.1);
Tg('¡Garabatos raros!', T.garabatos - 0.05, c[1] - 0.1);
Tg('Más de 100 años', c[1] + 0.05, T.nadie - 0.1);
Tg('Nadie sabe qué dice', T.nadie - 0.05, c[2] - 0.05);
tag({ text: 'Edward Elgar', at: () => hd.elg, off: [250, -300], from: T.compositor - 0.5, to: T.acertijos - 0.2 });
Tg('Acertijos y códigos', T.acertijos - 0.1, c[3] - 0.05);
Tg('87 símbolos', T.ochenta - 0.1, T.tres + 0.1);
Tg('3 renglones', T.tres + 0.15, T.girados - 0.15);
Tg('Semicírculos', T.girados - 0.1, T.girados + 1.0);
Tg('Nunca la leyó', c[4] + 0.05, T.cajon - 0.1);
Tg('Un cajón…', T.cajon - 0.05, T.cuarenta + 0.1);
Tg('40 años', T.cuarenta + 0.05, T.publico - 0.2);
Tg('Su libro, 1937', T.publico - 0.2, c[5] - 0.05);
Tg('¡Lo más raro!', c[5] + 0.05, T.raro + 1.0);
Tg('Código “imposible”', T.raro + 1.1, c[6] - 0.05);
Tg('Muchos probaron', c[6] + 0.1, T.encontro - 0.2);
Tg('¡Todos distintos!', T.encontro - 0.15, c[7] - 0.05);
Tg('Concurso, 2007', FLY + 0.1, T.ganó - 0.1);
Tg('¡Sin ganador!', T.ganó - 0.05, c[8] - 0.05);
Tg('Un mensaje', c[8] + 0.05, T.melodia - 0.2);
Tg('Una melodía', T.melodia - 0.15, T.dibujo - 0.2);
Tg('Un dibujo', T.dibujo - 0.15, c[9] - 0.05);
Tg('¿Una broma?', c[9] + 0.15, c[10] - 0.05);
Tg('¿Qué decía?', T.carta + 0.3, END + 1);

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
sfx(c[3] + 0.15, 'tap', 0.5); sfx(c[3] + 0.6, 'tap', 0.5); sfx(c[3] + 1.05, 'tap', 0.5);
sfx(DRAWER_CLOSE, 'thud', 0.5);
sfx(T.resuelto, 'pop', 0.7);
sfx(T.encontro + 0.05, 'tap', 0.5); sfx(T.encontro + 0.35, 'tap', 0.5); sfx(T.encontro + 0.65, 'tap', 0.5);
sfx(c[7] + 0.55, 'riser_to', 1); sfx(c[7] + 0.55, 'boom', 0.55);
sfx(T.ganó + 0.15, 'thud', 0.5);
sfx(c[10], 'boom', 0.35);

k.run(frame);
