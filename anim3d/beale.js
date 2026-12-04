// Episodio (misterios): los cifrados de Beale (folleto de 1885, tesoro enterrado, tres mensajes en números).
// Decorados lado a lado en x:  0 BOSQUE (cavadores, pozos)   -20 CLARO (Beale entierra la caja)   40 POSADA (caja y tres hojas)
//   80 ESTUDIO (la Declaración, hojas 1-2-3, el tesoro que describe el segundo)   120 BIBLIOTECA (investigador escéptico)
// Los números de las hojas son ILUSTRATIVOS (no son los del folleto). El tesoro del estudio es lo que "describe" el
// segundo mensaje según el folleto: nunca se afirma que exista.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, hills } from '/lib/decor.js';

const k = await setup('beale', { sky: [[0, '#171c3c'], [0.55, '#3b3464'], [1, '#7c5c7c']], light: { ambient: 1.45, sun: 1.5 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xffe6cc);
const G = k.glyphAt;
const BX = 0, CX = -20, PX = 40, SX = 80, LX = 120;

// ---------------- tiempos ----------------
const T = {
  oro: at('oro', c[1]), plata: at('plata', c[1]), jamas: at('jamas', c[1]), nadie1: at('nadie', c[1]),
  folleto: at('folleto', c[2]), enterro: at('enterro', c[2]), tres: at('tres', c[2]), nadie2: at('nadie', c[2]),
  decl: at('declaracion', c[3]), cada: at('cada', c[3]), numero: at('numero', c[3]), palabra: at('palabra', c[3]), primera: at('primera', c[3]), letra: at('letra', c[3]),
  segundo: at('segundo', c[4]), leer: at('leer', c[4]), descr: at('describia', c[4]), oro2: at('oro', c[4]), plata2: at('plata', c[4]), joyas: at('joyas', c[4]),
  raro: at('raro', c[5]), primero: at('primero', c[5]), nunca: at('nunca', c[5]), tercero: at('tercero', c[5]),
  rastro: at('rastro', c[6]), hombre: at('hombre', c[6]),
  estilo: at('estilo', c[7]), cartas: at('cartas', c[7]), propio: at('propio', c[7]),
  engano: at('engano', c[8]), cavando: at('cavando', c[8]), acaso: at('acaso', c[8]),
  hoja: at('hoja', c[9]), pozo: at('pozo', c[9]),
};
const FLY = c[4] + 0.45;                                   // arranca la voz del "impacto"
const T_POSADA = T.tres - 0.1;                             // del claro a la posada

// ---------------- utilidades de dibujo ----------------
const NUMS = [71, 194, 38, 1701, 89, 76, 11, 83, 1629, 48, 94, 63, 132, 16, 111, 95, 84, 341, 975, 14, 40, 64, 27, 81, 139, 213, 63, 90, 1120, 8, 15, 3, 126, 2018, 40, 74, 758, 485, 604, 230, 436, 664, 582, 150];
/** Hoja con números grandes (ilustrativos). label = número grande arriba (1, 2, 3) o null. */
function numPaper(label, seed, w = 0.7, h = 0.92) {
  return picture(scene, w, h, 0, -50, 0, (g, W, H) => {
    g.fillStyle = '#efe0b4'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(150,110,60,0.13)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(((seed * 37 + i * 91) % W), ((seed * 53 + i * 67) % H), 26 + i * 6, 0, 7); g.fill(); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12);
    g.fillStyle = '#2a1a0e'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const top = label ? H * 0.27 : H * 0.12, rowsN = label ? 6 : 8, rh = (H * 0.94 - top) / rowsN;
    g.font = `800 ${Math.floor(W * 0.115)}px Montserrat`;
    for (let r = 0; r < rowsN; r++) for (let q = 0; q < 3; q++) g.fillText(String(NUMS[(seed * 5 + r * 3 + q) % NUMS.length]), W * (0.2 + q * 0.3), top + rh * (r + 0.5));
    if (label) { g.fillStyle = '#c8443a'; g.fillRect(W * 0.3, H * 0.05, W * 0.4, H * 0.17); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(W * 0.3, H * 0.05, W * 0.4, H * 0.17);
      g.fillStyle = '#fff'; g.font = `800 ${Math.floor(H * 0.14)}px Montserrat`; g.fillText(String(label), W * 0.5, H * 0.138); }
  }, 384);
}
/** Hoja de texto (carta / folleto / registro): título y renglones. */
function textPaper(title, w, h, rowsN, seed, mark = false) {
  return picture(scene, w, h, 0, -50, 0, (g, W, H) => {
    g.fillStyle = '#f1e6c4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
    g.fillStyle = '#2a1a0e'; g.font = `800 ${Math.floor(W * 0.13)}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, W / 2, H * 0.12);
    for (let i = 0; i < rowsN; i++) { const y = H * 0.26 + i * (H * 0.66 / rowsN), len = 0.6 + 0.3 * (((seed * 7 + i * 13) % 10) / 10);
      g.fillStyle = mark && i === 2 ? '#c8443a' : '#5a4a3a'; g.fillRect(W * 0.1, y, W * 0.8 * len, H * 0.035); }
  }, 320);
}

// ---------------- decorado: BOSQUE (x = 0) y CLARO (x = -20) ----------------
const forestFloor = (cx) => { const g = surface(scene, tex.grass({ base: '#3c5a3e', blade: '#2c4630', light: '#4d7048' }, 14, 10), 44, 30, cx, 0.001, 0, true); return g; };
forestFloor(BX); forestFloor(CX);
for (const cx of [BX, CX]) {
  hills(scene, cx, -13, [[-5, 5.5, 0x2a3a5a], [3, 6.2, 0x253352], [9, 4.6, 0x2a3a5a]]);
  for (const [dx, z, h] of [[-7.5, -3.5, 3.0], [-5.2, -4.2, 3.6], [-3.1, -4.8, 3.2], [-1.0, -5.3, 3.8], [1.2, -4.9, 3.3], [3.4, -4.4, 3.7], [5.6, -3.9, 3.1], [7.6, -3.4, 3.5], [-6.3, -6.2, 3.0], [-2.1, -7, 3.4], [2.2, -6.8, 3.1], [6.2, -6.4, 3.3]])
    k.tree(cx + dx, z, { h, pine: true, leaf: [0x2f5a42, 0x274b3a, 0x346048][Math.abs(Math.round(dx * 3)) % 3] });
}
k.birds([[BX, 6.0, 0], [BX, 6.8, 7], [CX, 6.3, 3]], -9);

// pozo: boca oscura, borde de tierra y montoncito
function makePit(r = 0.4) {
  const g = new THREE.Group(); scene.add(g);
  const ring = new THREE.Mesh(new THREE.CircleGeometry(r * 1.32, 28), basic(0x6a4a2a)); ring.rotation.x = -PI / 2; ring.position.y = 0.006; ring.scale.y = 0.8; g.add(ring);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(r, 28), basic(0x1b110b)); hole.rotation.x = -PI / 2; hole.position.y = 0.012; hole.scale.y = 0.8; g.add(hole);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(r * 0.7, 24), basic(0x0e0805)); inner.rotation.x = -PI / 2; inner.position.y = 0.014; inner.scale.y = 0.8; g.add(inner);
  const mound = outlined(new THREE.Mesh(new THREE.SphereGeometry(r * 0.9, 14, 10), flat(0x7a5532)), 0.02); mound.scale.set(1, 0.42, 0.75); mound.position.set(-r * 1.35, 0.08, -r * 0.3); g.add(mound);
  return g;
}
const pits = { d1: makePit(0.4), d2: makePit(0.34), d3: makePit(0.34), d4: makePit(0.34), bea: makePit(0.34) };
pits.d1.position.set(0.85, 0, 1.3); pits.d2.position.set(-0.95, 0, -1.0); pits.d3.position.set(1.75, 0, -1.0); pits.d4.position.set(1.75, 0, 1.25); pits.bea.position.set(CX + 1.15, 0, 0.35);
pits.d4.visible = false;

function makePala() {
  const g = new THREE.Group(); scene.add(g);
  const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.0, 8), flat(0x9a6638)), 0.012); h.position.y = -0.35; g.add(h);
  const grip = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.04), flat(0x7a4b2a)), 0.01); grip.position.y = 0.15; g.add(grip);
  const bl = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.03), flat(0xb9bec8)), 0.012); bl.position.y = -0.98; g.add(bl);
  return g;
}
const palas = { d1: makePala(), d2: makePala(), d3: makePala(), bea: makePala(), d4: makePala() };
const dirt = Array.from({ length: 14 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), flat(0x7a5532)), 0.008); m.visible = false; scene.add(m); return m; });
function dirtFx(t, i0, n, px, pz, on) {
  for (let i = 0; i < n; i++) {
    const m = dirt[i0 + i], u = ((t * 2.2 + i / n + i0 * 0.13) % 1);
    m.visible = on; if (!on) continue;
    m.position.set(px + (i - (n - 1) / 2) * 0.12 + 0.35 * (u - 0.3), 0.15 + 1.05 * u - 1.35 * u * u + 0.05, pz + 0.1 * (i % 3));
  }
}
const sheetD1 = numPaper(null, 0, 0.7, 0.92); sheetD1.visible = false;
// imaginación: lingotes de oro y plata que flotan sobre el pozo
const ingots = [[0xffd23a, 0], [0xffd23a, 1], [0xd9dde6, 2], [0xd9dde6, 3]].map(([col, i]) => { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.17), flat(col)), 0.014); m.visible = false; scene.add(m); return m; });
const coinsF = Array.from({ length: 6 }, () => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.018, 14), flat(0xffd23a)), 0.012); m.visible = false; scene.add(m); return m; });

// cofre de hierro (para el claro y la posada)
function makeIronBox(s = 1) {
  const g = new THREE.Group(), inner = new THREE.Group(); inner.scale.setScalar(s); g.add(inner); scene.add(g);
  block(inner, 0x5a606c, -0.3, 0.3, 0, 0.32, 0.2, -0.2, 0.018);
  block(inner, 0x3a3f4a, -0.32, 0.32, 0.3, 0.38, 0.22, -0.22, 0.014);
  for (const x of [-0.2, 0.2]) block(inner, 0x3a3f4a, x - 0.03, x + 0.03, 0, 0.38, 0.215, -0.215, 0.01);
  block(inner, 0xd9a441, -0.05, 0.05, 0.2, 0.32, 0.225, 0.2, 0.01);
  return g;
}
const boxClaro = makeIronBox(1), boxPosada = makeIronBox(1.15);

// ---------------- POSADA (x = 40) ----------------
surface(scene, tex.planks({ base: '#6a4426', line: '#3a2414', n: 8, seed: 4 }, 14, 6), 44, 16, PX, 0.001, 0.2, true);
surface(scene, tex.planks({ base: '#5a3a22', line: '#2e1c10', n: 9, seed: 21 }, 16, 5), 44, 14, PX, 6.2, -2.5);
block(scene, 0x2a1a12, PX - 22, PX + 22, 0, 0.8, -2.45, -2.6, 0.02);
windowPic(scene, 1.0, 1.4, PX - 2.4, 3.1, -2.38, { sky: '#1b2650', curtain: '#7a2a3a' }); windowPic(scene, 1.0, 1.4, PX + 3.4, 3.1, -2.38, { sky: '#1b2650', curtain: '#7a2a3a' });
const posSign = k.sign('POSADA', 1.8, 0.42, { bg: '#7a4b2a', fg: '#ffd23a' }); posSign.position.set(PX + 0.4, 4.1, -2.3); scene.add(posSign);
// barriles al fondo
for (const [x, z] of [[-3.2, -1.5], [-2.6, -1.8], [3.6, -1.6]]) { const bar = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.8, 16), flat(0x8a5a33)), 0.02); bar.position.set(PX + x, 0.4, z); scene.add(bar);
  for (const y of [0.18, 0.62]) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.02, 6, 20), INK); band.rotation.x = PI / 2; band.position.set(PX + x, y, z); scene.add(band); } }
// mesa donde está la caja
block(scene, 0x7a4b2a, PX - 0.15, PX + 0.75, 0.72, 0.82, -0.05, -0.8, 0.02);
for (const [x, z] of [[-0.1, -0.12], [0.7, -0.12], [-0.1, -0.73], [0.7, -0.73]]) block(scene, 0x4a2d16, PX + x - 0.05, PX + x + 0.05, 0, 0.72, z + 0.05, z - 0.05, 0.012);
boxPosada.position.set(PX + 0.3, 0.82, -0.42);
const paperP = [1, 2, 3].map(n => { const m = numPaper(n, n * 3, 0.44, 0.58); m.visible = false; return m; });

// ---------------- ESTUDIO (x = 80) ----------------
surface(scene, tex.planks({ base: '#7a5a3a', line: '#4a3220', n: 7, seed: 3 }, 14, 6), 44, 16, SX, 0.001, 0.2, true);
surface(scene, tex.stripes({ a: '#4a3a5c', b: '#43345a', dot: '#5a4a70' }, 22, 5), 44, 14, SX, 6.2, -2.5);
block(scene, 0x2a1a12, SX - 22, SX + 22, 0, 0.75, -2.45, -2.6, 0.02);
windowPic(scene, 1.0, 1.4, SX - 3.1, 3.2, -2.38, { sky: '#1b2650', curtain: '#6a2a3a' }); windowPic(scene, 1.0, 1.4, SX + 4.0, 3.2, -2.38, { sky: '#1b2650', curtain: '#6a2a3a' });
function shelfPic(w, h, seed) {
  return picture(scene, w, h, 0, -50, 0, (g, W, H) => {
    let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    g.fillStyle = '#2a1a12'; g.fillRect(0, 0, W, H); const rn = 3, rh = H / rn;
    for (let ri = 0; ri < rn; ri++) { let x = 6; while (x < W - 14) { const bw = 12 + r() * 16, bh = rh * (0.62 + r() * 0.3); g.fillStyle = ['#8a3a3a', '#3f6ea8', '#c9a46c', '#4f7a5a', '#6a3a6a', '#a05a2a'][Math.floor(r() * 6)]; g.fillRect(x, (ri + 1) * rh - 8 - bh, bw, bh); g.strokeStyle = '#1e1428'; g.lineWidth = 2; g.strokeRect(x, (ri + 1) * rh - 8 - bh, bw, bh); x += bw + 2; }
      g.fillStyle = '#5a3a22'; g.fillRect(0, (ri + 1) * rh - 8, W, 8); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(0, 0, W, H);
  }, 512);
}
for (const [cx, xs] of [[SX, [-5.5, -1.6, 2.2, 5.5]], [LX, [-5.0, -3.0, -1.0, 1.0, 3.0, 5.0]]]) for (const x of xs) { const s = shelfPic(1.9, 3.2, Math.floor(x * 11) + 200 + cx); s.position.set(cx + x, 2.3, -2.4); }
// escritorio
block(scene, 0x5a3a22, SX - 1.35, SX + 2.3, 0.72, 0.82, 0.4, -0.85, 0.02);
for (const [x, z] of [[-1.25, 0.3], [2.2, 0.3], [-1.25, -0.75], [2.2, -0.75]]) block(scene, 0x3a2410, SX + x - 0.06, SX + x + 0.06, 0, 0.72, z + 0.06, z - 0.06, 0.012);
block(scene, 0x4a3222, SX - 1.3, SX + 2.25, 0.0, 0.72, 0.34, 0.3, 0.012);
// la Declaración (palabras numeradas)
const DWORDS = ['When', 'in', 'the', 'Course', 'of', 'human', 'events'];
const DECL = { w: 0.8, h: 1.03, x: SX - 0.2, y: 1.34 };
const declPic = picture(scene, DECL.w, DECL.h, DECL.x, DECL.y, 0.42, (g, W, H) => {
  g.fillStyle = '#efe0b4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
  g.fillStyle = '#2a1a0e'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = `800 ${Math.floor(W * 0.082)}px Montserrat`; g.fillText('DECLARATION', W / 2, H * 0.07);
  DWORDS.forEach((w, i) => { const y = H * (0.17 + i * 0.118); g.textAlign = 'right'; g.fillStyle = '#c8443a'; g.font = `800 ${Math.floor(W * 0.13)}px Montserrat`; g.fillText(String(i + 1), W * 0.27, y);
    g.textAlign = 'left'; g.fillStyle = '#2a1a0e'; g.font = `800 ${Math.floor(W * 0.13)}px Montserrat`; g.fillText(w, W * 0.33, y); });
}, 384);
const rowY = i => DECL.y + DECL.h / 2 - DECL.h * (0.17 + i * 0.118);
const hilite = DWORDS.map((_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.09), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.5, depthWrite: false })); m.position.set(DECL.x, rowY(i), 0.425); m.visible = false; scene.add(m); return m; });
const letters = ['W', 'I', 'T', 'C', 'O', 'H', 'E'].map(L => k.glyph(L, '#ffd23a', 0.2));
// hojas 1-2-3 colgadas de la pared
const pinned = [0.0, 0.8, 1.6].map((dx, i) => { const p = numPaper(i + 1, (i + 1) * 3 + 1, 0.62, 0.82); p.position.set(SX + dx, 2.9, -2.3); return p; });
const frames = pinned.map((p, i) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.98), new THREE.MeshBasicMaterial({ color: 0x59c36a, transparent: true, opacity: 0, depthWrite: false })); f.position.set(SX + [0.0, 0.8, 1.6][i], 2.9, -2.31); scene.add(f); return f; });
// el tesoro que describe el segundo mensaje: cofre abierto con oro, plata y joyas
const chest = new THREE.Group(); chest.position.set(SX + 1.6, 0.82, 0.1); scene.add(chest);
block(chest, 0x8a5a33, -0.32, 0.32, 0, 0.26, 0.22, -0.22, 0.018);
for (const x of [-0.2, 0.2]) block(chest, 0x3a3f4a, x - 0.03, x + 0.03, 0, 0.26, 0.225, -0.225, 0.01);
const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.26, -0.22); chest.add(lidPivot);
{ const lid = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.1, 0.46), flat(0x9a6638)), 0.016); lid.position.set(0, 0.05, 0.22); lidPivot.add(lid); }
const goldPile = new THREE.Group(), silverPile = new THREE.Group(), gemPile = new THREE.Group(); [goldPile, silverPile, gemPile].forEach(g => chest.add(g));
for (const [x, z, y] of [[-0.18, 0.05, 0.3], [-0.06, -0.02, 0.3], [-0.12, 0.0, 0.36]]) { const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.07, 0.1), flat(0xffd23a)), 0.01); b.position.set(x, y, z); b.rotation.y = x * 2; goldPile.add(b); }
for (const [x, z, y] of [[0.08, 0.06, 0.3], [0.2, 0.0, 0.3], [0.14, 0.03, 0.36]]) { const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.07, 0.1), flat(0xd9dde6)), 0.01); b.position.set(x, y, z); b.rotation.y = -x * 2; silverPile.add(b); }
[[0xe0405a, -0.1, 0.12], [0x3f8fd0, 0.02, 0.15], [0x59c36a, 0.14, 0.12], [0xb06ad9, -0.02, 0.06]].forEach(([col, x, z]) => { const gm = outlined(new THREE.Mesh(new THREE.OctahedronGeometry(0.06), flat(col)), 0.01); gm.position.set(x, 0.34, z); gemPile.add(gm); });
const coinsC = Array.from({ length: 10 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.016, 14), flat(0xffd23a)), 0.01); m.visible = false; scene.add(m); return m; });

// ---------------- BIBLIOTECA (x = 120) ----------------
surface(scene, tex.tiles({ base: '#d8cfc0', line: '#a89c88', n: 3 }, 14, 10), 44, 16, LX, 0.001, 0.2, true);
surface(scene, tex.planks({ base: '#6a4a32', line: '#3a2418', n: 8, seed: 31 }, 16, 5), 44, 14, LX, 6.2, -2.5);
windowPic(scene, 0.9, 1.5, LX - 4.0, 3.5, -2.38, { sky: '#1b2650', curtain: '#3a4a6a' });
const bsign = k.sign('BIBLIOTECA', 2.2, 0.42, { bg: '#e9dcc0' }); bsign.position.set(LX + 0.2, 4.5, -2.3); scene.add(bsign);
block(scene, 0x4a3a2c, LX - 0.9, LX + 1.6, 0.72, 0.82, 0.45, -0.7, 0.02);
for (const [x, z] of [[-0.62, 0.38], [1.52, 0.38], [-0.62, -0.62], [1.52, -0.62]]) block(scene, 0x2a1a12, LX + x - 0.06, LX + x + 0.06, 0, 0.72, z + 0.06, z - 0.06, 0.012);
const registro = picture(scene, 0.95, 0.62, LX - 0.4, 0.99, 0.12, (g, W, H) => {
  g.fillStyle = '#efe0b4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
  g.fillStyle = '#5a4a3a'; for (let i = 0; i < 8; i++) { g.fillRect(W * 0.08, H * (0.1 + i * 0.105), W * (0.35 + 0.1 * ((i * 7) % 4) / 4), H * 0.04); g.fillRect(W * 0.55, H * (0.1 + i * 0.105), W * (0.3 + 0.1 * ((i * 5) % 4) / 4), H * 0.04); }
  g.fillStyle = 'rgba(200,68,58,.35)'; g.fillRect(W * 0.04, H * 0.52, W * 0.92, H * 0.1);
}, 320);
registro.rotation.x = -0.95;
const lupa = new THREE.Group(); scene.add(lupa);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 8, 22), flat(0x9a6638)), 0.012); ring.position.y = 0.2; lupa.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.14, 22), new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.4, depthWrite: false })); glass.position.set(0, 0.2, 0.004); lupa.add(glass);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 8), flat(0x7a4b2a)), 0.01); hd.position.y = -0.04; lupa.add(hd); }
const docL = textPaper('CARTAS', 0.62, 0.8, 7, 3), docR = textPaper('FOLLETO', 0.62, 0.8, 7, 3);
docL.visible = docR.visible = false;
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0x23262d, detail: ['collar'] }, cx: LX, z: -1.5, speed: 0.55, off: 3, dir: 1, span: 12 });

// ---------------- signos y partículas ----------------
const qM = Array.from({ length: 4 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 3 }, () => k.glyph('!', '#ffd23a', 0.5));
const xM = Array.from({ length: 3 }, () => k.glyph('X', '#ff4a4a', 0.75));
const okM = k.glyph('✓', '#59c36a', 0.7);
const eqM = k.glyph('=', '#ffd23a', 0.6);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const puff = k.puffs(4);

// ---------------- personajes ----------------
const mk = o => { const t = makeToon(o); scene.add(t.root); return t; };
const D1 = mk({ shirt: 0x4f8a5a, hair: 0x3a2a1a, hat: { type: 'fedora', color: 0x7a5a3a, band: 0x2a1a10 }, mustache: true, detail: ['collar', 'buttons'] });
const D2 = mk({ shirt: 0xb5654a, hair: 0x23262d, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['buttons'] });
const D3 = mk({ shirt: 0x3b82c4, hair: 0xe0b050, detail: ['collar', 'belt'] });
const D4 = mk({ shirt: 0x8a6bbf, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xf0d78a, band: 0xc8443a }, detail: ['buttons'] });
const BEA = mk({ shirt: 0x8a6a44, hair: 0x2b2118, hat: { type: 'top', color: 0x3a3a48, band: 0xd9a441 }, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xe9dcc0 });
const POS = mk({ shirt: 0xe0a030, hair: 0xaaaaaa, mustache: true, detail: ['apron', 'collar'], trim: 0xf4f1e8 });
const AMI = mk({ shirt: 0x3b6fb4, hair: 0x4a3222, detail: ['collar', 'tie', 'buttons'] });
const SK = mk({ shirt: 0x9a8a6a, hair: 0x9a9aa0, mustache: true, detail: ['collar', 'buttons', 'tie'], trim: 0xe9dcc0 });
const ALL = [D1, D2, D3, D4, BEA, POS, AMI, SK];
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const hd = { d1: V(0, 0, 0), bea: V(0, 0, 0), pos: V(0, 0, 0), ami: V(0, 0, 0), sk: V(0, 0, 0), d2: V(0, 0, 0), d3: V(0, 0, 0), d4: V(0, 0, 0) };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), hl = V(0, 0, 0), hr = V(0, 0, 0);
const toCam = (x, y = 1.3) => V(x, y, 3.2);

// ---------------- agenda ----------------
const inForest = t => t < c[2] || t >= c[8];
const inClaro = t => t >= c[2] && t < T_POSADA;
const inPosada = t => t >= T_POSADA && t < c[3];
const inEstudio = t => t >= c[3] && t < c[6];
const inBiblio = t => t >= c[6] && t < c[8];
const D1X = 0.5, D1Z = 0.2;

/** Cavador: pala que sube y baja, tierra que vuela. Devuelve la pose de la mano derecha. */
function digPose(t, x, z, pit, pala, phase, dirIdx, nDirt, on = true, face = 0.35, side = 1, fwd = false) {
  const s = Math.sin(t * 5 + phase), hy = 1.12 + 0.26 * s, hx = fwd ? pit.x : x + side * 0.5, hz = z + 0.4;
  pala.visible = on; if (on) { pala.position.set(hx, hy, hz); if (fwd) pala.rotation.set(-0.45 - 0.1 * s, 0, 0); else pala.rotation.set(0, 0, side * 0.26 + 0.1 * s * side); }
  dirtFx(t, dirIdx, nDirt, pit.x, pit.z + 0.15, on);
  return V(hx, hy, hz);
}

// ---------------- cuadro ----------------
function frame(t) {
  ALL.forEach(x => { x.root.visible = false; });
  qM.concat(bang, xM, [okM, eqM], letters).forEach(m => { m.visible = false; });
  dirt.forEach(m => { m.visible = false; }); Object.values(palas).forEach(p => { p.visible = false; });
  sheetD1.visible = false; sweat.forEach(m => { m.visible = false; });
  ingots.forEach(m => { m.visible = false; }); coinsF.forEach(m => { m.visible = false; }); coinsC.forEach(m => { m.visible = false; });
  hilite.forEach(m => { m.visible = false; });
  const sheetsOn = (t >= FLY - 0.3 && t < c[6] && !(t >= T.nunca - 0.12 && t < T.tercero - 0.25)) ? 1 : 0;
  pinned.forEach(p => { p.visible = !!sheetsOn; });
  boxClaro.visible = inClaro(t); boxPosada.visible = inPosada(t);
  paperP.forEach(m => { m.visible = false; }); docL.visible = docR.visible = false; lupa.visible = false;
  pits.d4.visible = t >= T.pozo - 0.05; pits.d4.scale.setScalar(Math.max(back(lin(t, T.pozo - 0.05, T.pozo + 0.35)), 0.001));
  lidPivot.rotation.x = -1.75 * back(lin(t, T.descr - 0.1, T.descr + 0.5));
  goldPile.visible = t >= T.oro2 - 0.1; silverPile.visible = t >= T.plata2 - 0.1; gemPile.visible = t >= T.joyas - 0.1;
  goldPile.scale.setScalar(Math.max(back(lin(t, T.oro2 - 0.1, T.oro2 + 0.3)), 0.001)); silverPile.scale.setScalar(Math.max(back(lin(t, T.plata2 - 0.1, T.plata2 + 0.3)), 0.001)); gemPile.scale.setScalar(Math.max(back(lin(t, T.joyas - 0.1, T.joyas + 0.3)), 0.001));
  chest.visible = t >= T.descr - 0.3 && t < c[6] - 0.2; chest.scale.setScalar(Math.max(popIn(t, T.descr - 0.3, c[6] - 0.2, 0.4) * 0.85, 0.001));

  // ================= BOSQUE =================
  if (inForest(t)) {
    const ending = t >= c[8];
    const worried = ending ? (t > T.pozo ? 'happy' : 'worried') : 'worried';
    // D1: sostiene la hoja y cava
    const digging = !(t >= T.hoja - 0.2 && t < T.pozo - 0.25) ;
    const handR = digPose(t, D1X, D1Z, pits.d1.position, palas.d1, 0, 0, 4, digging, 0.35, 1, true);
    const stand = t >= T.hoja - 0.2 && t < T.pozo - 0.25;
    show(D1, { x: D1X, z: D1Z, face: 0.35, y: hop(t, T.pozo, 0.14), squash: settle(t, T.pozo + 0.3, 0.1) * breathe(t),
      look: t < T.nadie1 || t > c[8] ? toCam(D1X, 1.25) : V(D1X + 0.8, 1.0, 1.5),
      handL: V(D1X - 0.38, 1.24 + 0.02 * Math.sin(t * 3), D1Z + 0.4), wL: 1,
      handR: stand ? V(D1X + 0.45, 1.1, D1Z + 0.35) : handR, wR: 1,
      ...moodAt(t, [[0, 'worried'], [T.oro, 'surprised'], [T.jamas - 0.1, 'worried'], [c[8] + 0.1, 'neutral'], [T.acaso, 'happy'], [T.hoja, 'worried'], [T.pozo, 'surprised']]) }, t, 1);
    if (stand) { palas.d1.visible = true; palas.d1.position.set(D1X + 1.0, 0.95, D1Z + 0.9); palas.d1.rotation.set(0, 0, -0.18); }
    D1.head.getWorldPosition(hd.d1); D1.hand(0, hl);
    sheetD1.visible = true; sheetD1.position.set(hl.x - 0.22, hl.y + 0.2, hl.z + 0.03); sheetD1.rotation.z = 0.05 * Math.sin(t * 2.3);
    // D2 y D3: otros buscadores
    if (!ending) show(D2, { x: -1.6, z: -1.0, face: 0.45, lean: 0.1, look: toCam(-1.6, 1.3), handR: digPose(t, -1.6, -1.0, pits.d2.position, palas.d2, 1.7, 4, 3), wR: 1, handL: talk(t, -1.6, -1.0, -1, 2), wL: 0.5, ...moodAt(t, [[0, 'effort'], [T.nadie1, 'worried']]) }, t, 2);
    if (ending) palas.d2.visible = false;
    show(D3, { x: 2.4, z: -1.0, face: -0.4, lean: 0.1, look: toCam(2.4, 1.3), handR: digPose(t, 2.4, -1.0, pits.d3.position, palas.d3, 3.1, 7, 3, true, -0.4, -1), wR: 1, handL: talk(t, 2.4, -1.0, 1, 3), wL: 0.5, ...moodAt(t, [[0, 'effort'], [T.nadie1, 'worried'], [c[8], 'effort']]) }, t, 3);
    // D4: aparece cuando se abre el pozo nuevo (cierre)
    // imaginación: lingotes sobre el pozo (oro y plata)
    const ing = popIn(t, T.oro - 0.05, T.jamas + 0.1, 0.35) * (t < c[2] ? 1 : 0);
    ingots.forEach((m, i) => { const kk = i < 2 ? popIn(t, T.oro - 0.05, T.jamas + 0.1, 0.35) : popIn(t, T.plata - 0.05, T.jamas + 0.1, 0.35); m.visible = kk > 0.02 && t < c[2]; m.position.set(1.2 + (i % 2) * 0.34, 1.65 + 0.14 * Math.sin(t * 3 + i) + (i >> 1) * 0.0, 0.85 + (i >> 1) * 0.0 - (i < 2 ? 0 : 0)); m.position.y += i < 2 ? 0.0 : -0.0; m.scale.setScalar(Math.max(kk, 0.001)); m.rotation.set(0.6, 0.5 * Math.sin(t * 2 + i), 0); });
    ingots[0].position.set(0.95, 2.0, 0.9); ingots[1].position.set(1.33, 2.0, 0.9); ingots[2].position.set(0.95, 1.68, 0.9); ingots[3].position.set(1.33, 1.68, 0.9);
    coinsF.forEach((m, i) => { const kk = popIn(t, T.oro - 0.05, T.jamas + 0.1, 0.3); m.visible = kk > 0.02 && t < c[2]; m.position.set(0.9 + 0.2 * (i % 3) + 0.04 * Math.sin(t * 4 + i), 1.3 + 0.18 * (i >> 1) + 0.04 * Math.sin(t * 3 + i), 0.9); m.rotation.set(PI / 2, 0, t * 3 + i); m.scale.setScalar(Math.max(kk, 0.001)); });
    // signos
    G(qM[0], hd.d1, 0.62, 0.22, popIn(t, T.jamas - 0.2, c[2] - 0.05) * 0.85, 0.12 * Math.sin(t * 6));
    G(bang[0], hd.d1, 0.62, 0.22, popIn(t, T.oro - 0.1, T.plata + 0.2) * 0.85, 0.1 * Math.sin(t * 7));
    // cierre: el escéptico, los cavadores y el pozo nuevo
    if (ending) {
      show(SK, { x: -1.6, z: 1.0, face: 0.5, look: toCam(-1.6, 1.35), handL: V(-1.35, 1.05, 1.4), handR: V(-1.85, 1.05, 1.4), wL: 1, wR: 1, tilt: 0.08 * Math.sin(t * 1.2),
        ...moodAt(t, [[0, 'neutral'], [T.engano - 0.1, 'sly'], [T.cavando, 'neutral']]) }, t, 8);
      SK.head.getWorldPosition(hd.sk);
      G(qM[1], hd.sk, 0.55, 0.2, popIn(t, T.engano - 0.1, T.cavando - 0.1) * 0.85, 0.1 * Math.sin(t * 6));
    }
    sweat.forEach((m, i) => { const on = t > c[8] - 0.01 && t < T.cavando && false; m.visible = on; });
  }

  // ================= CLARO: Beale entierra la caja =================
  if (inClaro(t)) {
    const bx = CX + 0.0, dig = win(t, c[2], c[2] + 1.35, 0.25), putting = prog(t, c[2] + 1.3, c[2] + 1.75);
    const handR = digPose(t, bx, 0.35, pits.bea.position, palas.bea, 0.4, 0, 0, dig > 0.5);
    // dirt en pozo bea: usa partículas 11..13 si cava
    dirtFx(t, 11, 3, CX + 1.15, 0.5, dig > 0.5);
    boxClaro.position.set(lerp(CX + 1.45, CX + 1.15, putting), lerp(0, -0.12, prog(t, c[2] + 1.75, c[2] + 1.95)), lerp(0.85, 0.35, putting));
    show(BEA, { x: bx, z: 0.35, face: 0.3, lean: 0.1 + 0.1 * putting, look: toCam(bx, 1.3), squash: breathe(t),
      handR: dig > 0.5 ? handR : V(bx + 0.7, 0.55, 0.6), wR: 1, handL: dig > 0.5 ? V(bx + 0.45, 1.1, 0.5) : V(bx + 0.6, 0.5, 0.7), wL: 1,
      ...moodAt(t, [[c[2], 'effort'], [c[2] + 1.6, 'sly']]) }, t, 5);
    BEA.head.getWorldPosition(hd.bea);
    if (dig <= 0.5) { palas.bea.visible = true; palas.bea.position.set(CX - 0.7, 0.9, 0.5); palas.bea.rotation.set(0, 0, 0.12); }
  }

  // ================= POSADA: la caja y los tres mensajes =================
  if (inPosada(t)) {
    const u0 = T_POSADA;
    show(BEA, { x: PX - 0.85, z: 0.45, face: 0.55, look: toCam(PX - 0.5, 1.35), handR: V(PX - 0.4, 1.05, 0.25), wR: win(t, u0, c[3], 0.3), handL: talk(t, PX - 0.85, 0.45, -1, 5), wL: 0.5, y: hop(t, u0 + 0.9, 0.1), ...moodAt(t, [[0, 'sly'], [T.nadie2, 'neutral']]) }, t, 5);
    BEA.head.getWorldPosition(hd.bea);
    show(POS, { x: PX + 1.5, z: 0.45, face: -0.55, look: toCam(PX + 1.3, 1.35), handL: talk(t, PX + 1.5, 0.45, 1, 6), wL: 0.5, tilt: 0.14 * win(t, T.nadie2 - 0.3, c[3], 0.3), ...moodAt(t, [[0, 'neutral'], [T.tres + 0.3, 'surprised'], [T.nadie2, 'worried']]) }, t, 6);
    POS.head.getWorldPosition(hd.pos);
    boxPosada.position.y = 0.82 + 0.0; boxPosada.scale.setScalar(Math.max(popIn(t, u0 - 0.02, c[3] + 1, 0.3), 0.001));
    paperP.forEach((m, i) => { const tt = u0 + 0.35 + 0.35 * i, kk = back(lin(t, tt, tt + 0.4)); m.visible = kk > 0.02 && t < c[3]; m.scale.setScalar(Math.max(kk, 0.001));
      m.position.set(PX + 0.3 + (i - 1) * 0.46, 1.8 - 0.06 * Math.abs(i - 1) + 0.04 * Math.sin(t * 2.5 + i), -0.1 + 0.08 * (i === 1)); m.rotation.z = (1 - i) * 0.08; });
    G(qM[0], hd.pos, -0.6, 0.2, popIn(t, T.nadie2 - 0.1, c[3] - 0.05) * 0.85, 0.12 * Math.sin(t * 6));
  }

  // ================= ESTUDIO: la Declaración y el tesoro =================
  if (inEstudio(t)) {
    const writeK = win(t, c[3], c[4] - 0.1, 0.2) * Math.sin(t * 9);
    const eureka = t > T.letra - 0.1 && t < c[5] - 0.3;
    const AX = SX + 0.6, AZ = 0.95;
    const shrug = t >= c[5] + 1.2 ? 1 : 0;
    show(AMI, { x: AX, z: AZ, face: -0.35, lean: 0.08, look: t < T.cada ? V(DECL.x, 1.3, 1.6) : toCam(AX, 1.45),
      handL: V(DECL.x + 0.3 + 0.06 * writeK, 1.05 + 0.06 * Math.abs(writeK), 0.55), wL: t < c[4] ? 1 : 0.3,
      handR: talk(t, AX, AZ, 1, 6), wR: 0.6,
      y: hop(t, T.letra + 0.25, 0.14) + hop(t, FLY + 0.1, 0.12),
      ...moodAt(t, [[0, 'effort'], [T.letra + 0.2, 'surprised'], [FLY + 0.6, 'happy'], [c[5] + 0.1, 'worried'], [T.primero, 'angry'], [T.tercero - 0.2, 'worried']]) }, t, 7);
    AMI.head.getWorldPosition(hd.ami);
    // resaltado y primeras letras
    DWORDS.forEach((_, i) => { const tt = T.numero - 0.15 + i * 0.32; hilite[i].visible = t >= tt && t < c[4] + 0.2; letters[i].visible = false;
      const kk = popIn(t, tt + 0.12, T.letra + 0.3, 0.25); G(letters[i], tmp.set(DECL.x + 0.3, rowY(i), 0.4), 0, 0, kk * 0.8, 0); });
    G(bang[1], hd.ami, 0.6, 0.2, popIn(t, T.letra, FLY - 0.05) * 0.9, 0.1 * Math.sin(t * 7));
    // hojas colgadas: la 2 se ilumina, la 1 y la 3 quedan con X
    frames[1].material.opacity = 0.65 * popIn(t, FLY + 0.1, c[5] + 1.0, 0.4) * sheetsOn;
    frames.forEach((f, i) => { if (i !== 1) f.material.opacity = 0; });
    G(okM, tmp.set(SX + 0.8, 2.9, -2.1), 0, 0, popIn(t, FLY + 0.3, c[5] + 0.6, 0.35) * 1.1 * sheetsOn, 0.06 * Math.sin(t * 4));
    xM[0].visible = false; xM[1].visible = false;
    G(xM[0], tmp.set(SX + 0.0, 2.9, -2.1), 0, 0, popIn(t, T.primero + 0.1, c[6] - 0.1) * 0.9 * sheetsOn, 0.08 * Math.sin(t * 4));
    G(xM[1], tmp2.set(SX + 1.6, 2.9, -2.1), 0, 0, popIn(t, T.tercero + 0.05, c[6] - 0.1) * 0.9 * sheetsOn, 0.08 * Math.sin(t * 4 + 1));
    G(qM[2], hd.ami, 0.6, 0.2, popIn(t, T.nunca, T.tercero - 0.1) * 0.85, 0.12 * Math.sin(t * 6));
    // monedas que caen del cofre al abrirse
    coinsC.forEach((m, i) => { const u = t - (T.oro2 + 0.1 + i * 0.12); m.visible = u > 0 && u < 1.0; if (!m.visible) return; m.position.set(SX + 1.1 + 0.12 * (i % 4) + 0.05 * Math.sin(u * 5), 1.55 + 0.3 * (i % 3) - 1.0 * u * u, 0.4 + 0.03 * (i % 3)); m.rotation.set(PI / 2 + u * 4, 0, u * 3); m.scale.setScalar(1); });
  }

  // ================= BIBLIOTECA: el investigador escéptico =================
  if (inBiblio(t)) {
    const SKX = LX + 0.3, lookB = V(LX + 0.1, 1.0, 0.4), cmp = t >= c[7];
    const search = Math.sin(t * 2.6);
    show(SK, { x: SKX, z: -0.45, face: -0.1, lean: 0.12 * (1 - (cmp ? 1 : 0)), look: !cmp ? (t < T.hombre ? lookB : toCam(SKX, 1.45)) : (t < T.propio ? V(SKX + (Math.sin(t * 2) > 0 ? 0.8 : -0.8), 1.4, 0.8) : toCam(SKX, 1.45)),
      handL: cmp ? V(SKX - 0.5, 1.3, 0.55) : V(SKX - 0.35, 0.95, 0.4), wL: 1,
      handR: cmp ? V(SKX + 0.5, 1.3, 0.55) : V(LX - 0.4 + 0.12 * search, 1.18, 0.5), wR: 1,
      tilt: 0.1 * Math.sin(t * 1.6),
      ...moodAt(t, [[0, 'neutral'], [T.rastro, 'worried'], [T.hombre, 'surprised'], [c[7] + 0.2, 'sly'], [T.propio, 'angry']]) }, t, 8);
    SK.head.getWorldPosition(hd.sk);
    registro.visible = !cmp;
    lupa.visible = !cmp; SK.hand(1, hr); lupa.position.set(LX - 0.4 + 0.12 * search, 1.0, 0.5); lupa.rotation.z = -0.3;
    docL.visible = docR.visible = cmp;
    if (cmp) { SK.hand(0, hl); docL.position.set(hl.x - 0.25, hl.y + 0.2, hl.z + 0.04); docL.rotation.z = 0.05 * Math.sin(t * 3); SK.hand(1, hr); docR.position.set(hr.x + 0.25, hr.y + 0.2, hr.z + 0.04); docR.rotation.z = -0.05 * Math.sin(t * 3 + 1); }
    G(qM[1], hd.sk, 0.55, 0.2, popIn(t, T.rastro - 0.1, c[7] - 0.05) * 0.85, 0.12 * Math.sin(t * 6));
    G(eqM, hd.sk, 0.0, 0.0, 0, 0);
    G(eqM, tmp.set(SKX, 1.85, 0.6), 0, 0, popIn(t, T.cartas + 0.2, c[8] - 0.1) * 1.0, 0.05 * Math.sin(t * 4));
  } else registro.visible = false;
}

// ---------------- cámara ----------------
k.shots([
  // BOSQUE, arranque: el buscador con la hoja de números y el pozo recién cavado
  { t: 0, pos: [0.35, 1.9, 6.4], look: [0.35, 1.0, 0.5] },
  { t: 1.35, pos: [0.2, 1.5, 5.0], look: [0.2, 1.4, 0.5] },
  { t: 2.7, pos: [0.6, 0.45, 5.6], look: [0.6, 1.2, 0.4] },
  { t: 3.8, pos: [0.4, 2.4, 13.4], look: [0.4, 1.1, 0] },
  { t: c[1], pos: [2.4, 1.5, 4.8], look: [0.6, 1.35, 0.4] },
  { t: 6.0, pos: [0.5, 1.6, 4.8], look: [0.5, 1.5, 0.2] },
  { t: T.oro - 0.1, pos: [0.9, 1.7, 7.2], look: [0.9, 1.5, 0.5] },
  { t: 8.25, pos: [0.4, 2.4, 13.4], look: [0.4, 1.1, 0] },
  { t: T.jamas - 0.15, pos: [0.5, 1.45, 5.0], look: [0.5, 1.4, 0.2] },
  // CLARO: Beale entierra la caja
  { t: c[2], pos: [CX + 0.1, 1.55, 4.3], look: [CX + 0.1, 1.3, 0.35], cut: true },
  { t: c[2] + 1.25, pos: [CX + 1.2, 0.9, 4.4], look: [CX + 1.2, 0.6, 0.4] },
  // POSADA
  { t: T_POSADA, pos: [PX + 0.35, 1.6, 9.9], look: [PX + 0.35, 1.2, 0.4], cut: true },
  { t: T.tres + 0.35, pos: [PX + 0.3, 1.8, 4.3], look: [PX + 0.3, 1.5, -0.1] },
  { t: T.nadie2 - 0.15, pos: [PX + 1.3, 1.55, 4.4], look: [PX + 1.3, 1.45, 0.45] },
  // ESTUDIO
  { t: c[3], pos: [SX + 0.65, 1.7, 7.6], look: [SX + 0.65, 1.4, 0.4], cut: true },
  { t: T.decl + 0.1, pos: [SX + 0.15, 1.6, 5.4], look: [SX + 0.15, 1.55, 0.6] },
  { t: T.cada - 0.1, pos: [SX + 0.15, 1.6, 4.8], look: [SX + 0.15, 1.55, 0.6] },
  { t: T.letra + 0.3, pos: [SX + 0.6, 1.25, 5.0], look: [SX + 0.6, 1.2, 0.4] },
  { t: c[4], pos: [SX + 0.6, 1.25, 5.4], look: [SX + 0.6, 1.25, 0.4] },
  { t: FLY, pos: [SX + 0.8, 2.1, 6.4], look: [SX + 0.8, 2.1, -2.3] },
  { t: T.descr - 0.2, pos: [SX + 1.75, 2.1, 3.9], look: [SX + 1.75, 1.0, 0.1] },
  { t: T.oro2 - 0.1, pos: [SX + 1.75, 2.1, 3.1], look: [SX + 1.75, 1.0, 0.1] },
  { t: T.joyas - 0.1, pos: [SX + 0.6, 0.6, 5.6], look: [SX + 0.6, 1.5, 0.4] },
  { t: c[5], pos: [SX + 0.65, 2.0, 8.6], look: [SX + 0.65, 1.8, 0.4] },
  { t: T.primero - 0.1, pos: [SX + 0.0, 3.3, 1.4], look: [SX + 0.0, 3.3, -2.3] },
  { t: T.nunca - 0.1, pos: [SX + 0.6, 1.2, 5.0], look: [SX + 0.6, 1.15, 0.4] },
  { t: T.tercero - 0.2, pos: [SX + 1.6, 3.3, 1.4], look: [SX + 1.6, 3.3, -2.3] },
  // BIBLIOTECA
  { t: c[6], pos: [LX + 0.2, 1.6, 6.6], look: [LX + 0.2, 1.2, 0.2], cut: true },
  { t: T.rastro - 0.55, pos: [LX + 0.0, 1.3, 5.2], look: [LX + 0.0, 1.05, 0.4] },
  { t: T.rastro + 0.55, pos: [LX + 0.3, 0.6, 5.0], look: [LX + 0.3, 1.5, -0.3] },
  { t: c[7], pos: [LX + 0.3, 1.5, 5.8], look: [LX + 0.3, 1.3, 0.4] },
  { t: T.cartas + 0.6, pos: [LX + 0.3, 1.5, 5.6], look: [LX + 0.3, 1.45, -0.2] },
  { t: T.propio - 0.1, pos: [LX + 0.3, 1.9, 7.0], look: [LX + 0.3, 1.2, 0] },
  // BOSQUE, cierre
  { t: c[8], pos: [-0.5, 2.2, 9.6], look: [-0.5, 1.1, 0], cut: true },
  { t: T.engano - 0.2, pos: [-1.6, 1.5, 5.4], look: [-1.6, 1.4, 1.0] },
  { t: T.cavando - 0.1, pos: [2.1, 1.5, 5.2], look: [2.1, 1.1, -1.0] },
  { t: T.acaso - 0.25, pos: [0.5, 1.6, 5.2], look: [0.5, 1.4, 0.3] },
  // loop: vuelve al plano de arranque
  { t: c[9], pos: [0.35, 1.9, 6.4], look: [0.35, 1.0, 0.5] },
  { t: T.hoja + 0.2, pos: [0.2, 1.5, 5.0], look: [0.2, 1.4, 0.5] },
  { t: T.pozo - 0.3, pos: [1.3, 1.2, 6.6], look: [1.3, 0.5, 1.2] },
  { t: END - 1.6, pos: [0.35, 1.9, 6.4], look: [0.35, 1.0, 0.5] },
], { sway: 0.05, push: 0.14, move: 0.3 });

// ---------------- carteles ----------------
const Tg = (text, from, to, big = true, extra = {}) => tag({ text, big, off: BIG, from, to, ...extra });
Tg('Cifrados de Beale', -0.4, 4.6);
Tg('¿Un tesoro?', c[1] + 0.05, T.oro - 0.1);
Tg('Oro y plata', T.oro - 0.05, T.jamas - 0.05);
Tg('Nunca apareció', T.jamas - 0.05, c[2] - 0.4);
Tg('Folleto, 1885', c[2] - 0.2, T.tres - 0.15);
tag({ text: 'Thomas J. Beale', at: () => hd.bea, off: [250, -360], from: c[2] + 0.4, to: T_POSADA - 0.1 });
Tg('Tres mensajes', T.tres - 0.1, T.nadie2 - 0.1);
Tg('Nadie sabe leerlos', T.nadie2 - 0.05, c[3] - 0.05);
Tg('La clave', c[3] + 0.05, T.numero - 0.15);
Tg('Número = palabra', T.numero - 0.15, T.primera - 0.1);
Tg('¡Primera letra!', T.primera - 0.1, c[4] - 0.05);
Tg('¡Se descifró!', FLY + 0.05, T.descr - 0.05);
Tg('Oro, plata, joyas', T.descr, c[5] - 0.05);
Tg('Lo más raro…', c[5] + 0.05, T.primero - 0.1);
Tg('¿Dónde está?', T.primero - 0.05, T.nunca - 0.05);
Tg('Sin descifrar', T.nunca - 0.05, c[6] - 0.05);
Tg('¿Existió Beale?', c[6] + 0.05, c[7] - 0.05);
Tg('Mismo estilo', c[7] + 0.05, c[8] - 0.05);
Tg('¿Engaño?', c[8] + 0.05, T.cavando - 0.1);
Tg('Siguen cavando', T.cavando - 0.05, c[9] - 0.05);
Tg('¿Hay tesoro?', c[9] + 0.15, END + 1);

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
for (const tt of [0.5, 1.0, 1.5, 2.0, 2.5]) sfx(tt + 1.5, 'thud', 0.18);
sfx(T.oro, 'pop', 0.5); sfx(T.plata, 'pop', 0.5);
sfx(c[2] + 1.75, 'thud', 0.6);
sfx(T_POSADA + 0.35, 'pop', 0.5); sfx(T_POSADA + 0.7, 'pop', 0.5); sfx(T_POSADA + 1.05, 'pop', 0.5);
sfx(T.numero, 'tap', 0.5); sfx(T.numero + 0.5, 'tap', 0.5); sfx(T.numero + 1.0, 'tap', 0.5);
sfx(FLY, 'riser_to', 1); sfx(FLY, 'boom', 0.55);
sfx(T.descr, 'clang', 0.4); sfx(T.oro2 + 0.1, 'tap', 0.5);
sfx(T.primero + 0.1, 'thud', 0.4); sfx(T.tercero + 0.05, 'thud', 0.4);
sfx(T.rastro, 'tap', 0.4); sfx(T.cartas + 0.2, 'pop', 0.5);
sfx(T.pozo, 'thud', 0.5);

k.run(frame);
