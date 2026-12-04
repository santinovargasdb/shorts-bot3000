// Episodio (misterios): las líneas de Nazca. Dibujos gigantes en el desierto, hechos hace unos 2.000 años,
// que se hicieron famosos con los aviones; cómo se hicieron; María Reiche; las teorías; las 303 figuras de 2024.
// Decorados lado a lado en x:
//   0   DESIERTO visto desde el aire: colibrí, mono, araña y líneas; la llama; el avioncito de los años 30
//   100 OBRA, hace 2.000 años: estacas, cuerdas, piedras oscuras; el pico del colibrí que se está limpiando
//   180 MARÍA REICHE al atardecer: cinta métrica, escoba, la araña y su casita
//   260 NOCHE de teorías: la línea que apunta al sol, el ritual del agua, la procesión, el plato volador descartado
//   340 2024: dron, inteligencia artificial y figuras nuevas
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { surface, cloud } from '/lib/decor.js';
import { rng, gradientTex } from '/lib/kit.js';

const SKIES = {
  A: [[0, '#1d2350'], [0.45, '#4a4a8a'], [0.78, '#e08a6a'], [1, '#ffc77a']],
  N: [[0, '#221f50'], [0.5, '#6a4a86'], [0.8, '#f09060'], [1, '#ffd690']],
  R: [[0, '#2a1f52'], [0.5, '#8a4a7a'], [0.8, '#f07a4a'], [1, '#ffb860']],
  T: [[0, '#070a24'], [0.55, '#1c1f52'], [0.85, '#4a3570'], [1, '#b0587a']],
  D: [[0, '#3a5aa0'], [0.6, '#8ab0d8'], [1, '#ffe2b0']],
};
const k = await setup('nazca', { sky: SKIES.A, light: { ambient: 1.5, sun: 1.5 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const AX = 0, NX = 100, RX = 180, TX = 260, DX = 340;
const amb = scene.children.find(o => o.isAmbientLight);
const skyTex = Object.fromEntries(Object.entries(SKIES).map(([key, s]) => [key, gradientTex(s)]));

// ---------------- tiempos ----------------
const T = {
  colibri: at('colibri'), cien: at('cien'), solo: at('solo'), cielo: at('cielo'),
  mono: at('mono', c[1]), arana: at('arana', c[1]), lineas: at('lineas', c[1]), rectas: at('rectas', c[1]),
  quien: at('quien', c[2]), como3: at('como', c[2]), nadie3: at('nadie', c[2]), arriba3: at('arriba', c[2]),
  anos: at('anos', c[3]), aviones: at('aviones', c[3]), nazca1: at('nazca', c[3]), desde: at('desde', c[3]), aparecen: at('aparecen', c[3]), gigantes: at('gigantes', c[3]),
  pueblo: at('pueblo', c[4]), hace: at('hace', c[4]),
  estacas: at('estacas', c[5]), cuerdas: at('cuerdas', c[5]), sacan: at('sacan', c[5]), piedras: at('piedras', c[5]), oscuras: at('oscuras', c[5]), suelo: at('suelo', c[5]), claro: at('claro', c[5]),
  llueve: at('llueve', c[6]), viento: at('viento', c[6]), siguen: at('siguen', c[6]), raro: at('raro', c[6]),
  maria: at('maria', c[7]), medir: at('mide', c[7]), barre: at('barre', c[7]), escoba: at('escoba', c[7]), cuida: at('cuida', c[7]), cincuenta: at('cincuenta', c[7]),
  pero8: at('pero', c[8]), para: at('para', c[8]), nadie7: at('nadie', c[8]),
  calendario: at('calendario', c[9]), rituales: at('rituales', c[9]), agua: at('agua', c[9]), caminos: at('caminos', c[9]),
  extra: at('extraterrestres', c[10]), no9: at('no', c[10] + 0.5), grupo: at('grupo', c[10]), herramientas: at('herramientas', c[10]),
  drones: at('drones', c[11]), artificial: at('artificial', c[11]), aparecen10: at('aparecen', c[11]), tres: at('trescientas', c[11]), nuevas: at('nuevas', c[11]),
  voz11: at('en', c[11]), cuantas: at('cuantas', c[12]), escondidas: at('escondidas', c[12]),
};
// caminata de Reiche (entre "María Reiche" y "las barre")
const RW0 = c[7] + 0.25, RW1 = T.barre - 0.15;
// el avión vuela con su reloj propio: arranca al empezar la frase de los aviones
const PSH = c[3] - 4.744;

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) {
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
}
const flames = [];
function flame(parent, s = 1, { light = 0, glow = 1 } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const gl = glowMesh(0xffa050, 1.5 * s * glow, 0.55); gl.position.set(0, 0.08 * s, 0.03); g.add(gl);
  const fo = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.075 * s, 0.26 * s, 10), basic(0xff7a22)), 0.012 * s); fo.position.y = 0.13 * s; g.add(fo);
  const fi = new THREE.Mesh(new THREE.ConeGeometry(0.042 * s, 0.16 * s, 10), basic(0xffe48a)); fi.position.set(0, 0.1 * s, 0.035 * s); g.add(fi);
  let pl = null; if (light) { pl = new THREE.PointLight(0xffb060, light, 7, 1.3); pl.position.set(0, 0.5, 0.5); g.add(pl); }
  const f = { g, gl, fo, fi, pl, base: light, k: flames.length * 1.37 }; flames.push(f); return f;
}
function paper(w, h, paint, px = 512) { const t = canvasTex(px, Math.round(px * h / w), paint); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide })); }
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0), hv = V(0, 0, 0);
const YAX = V(0, 1, 0), XAX = V(1, 0, 0), ZAX = V(0, 0, 1);
/** Estira una malla de largo 1 (cilindro en Y, o caja en X) entre dos puntos del mundo. */
function between(m, a, b, axis = YAX) {
  tmp3.copy(b).sub(a); const d = tmp3.length() || 1e-4; m.position.copy(a).addScaledVector(tmp3, 0.5);
  m.scale.set(axis === XAX ? d : 1, axis === YAX ? d : 1, 1); m.quaternion.setFromUnitVectors(axis, tmp3.multiplyScalar(1 / d));
}
function pampa(seed, rx, ry, { base = '#a5653f', dark = ['#5a3322', '#6b3d27', '#4e2c1e'], light = '#c08456' } = {}) {
  const t = canvasTex(512, 512, (g, W) => { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, W, W);
    for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,50,30,0.16)' : 'rgba(210,150,100,0.14)'; g.beginPath(); g.ellipse(r() * W, r() * W, 20 + r() * 50, 10 + r() * 30, r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.82 ? dark[i % 3] : light; g.beginPath(); g.ellipse(r() * W, r() * W, 2 + r() * 5, 1.5 + r() * 3.5, r() * 3, 0, 7); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
function horizon(X, z, list) { for (const [dx, r, col, sy = 0.3] of list) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 48), basic(col)); h.scale.y = sy; h.position.set(X + dx, 0, z); scene.add(h); } }
function sunDisc(x, y, z, r, col = 0xffd27a, glowCol = 0xffa860) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const gl = glowMesh(glowCol, r * 7, 0.6); gl.position.z = -0.05; g.add(gl); g.add(new THREE.Mesh(new THREE.CircleGeometry(r, 40), basic(col))); return g;
}
const stars = [];
function starField(cx, list, z) { for (const [x, y, s] of list) { const st = k.glyph('✦', '#fff6d0', 0.35 * s); st.position.set(cx + x, y, z); st.visible = true; st.material.depthTest = true; st.renderOrder = 0; st.userData.tw = x * 3 + y; stars.push(st); } return stars; }
function randStars(cx, n, z, seed, y0 = 3, y1 = 14, w = 22) { const r = rng(seed); return starField(cx, Array.from({ length: n }, () => [(r() - 0.5) * w, y0 + r() * (y1 - y0), 0.5 + r() * 0.6]), z); }

// ---------------- figuras del suelo (se dibujan trazo a trazo) ----------------
const circ = (cx, cy, rx, ry = rx, n = 28, a0 = -PI / 2) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + i / n * 2 * PI; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const mir = s => s.map(([x, y]) => [100 - x, y]);
const strokeLen = s => { let L = 0; for (let i = 1; i < s.length; i++) L += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return L; };
const WING = [[43, 38], [8, 27], [9, 32], [15, 33], [10, 37], [17, 39], [12, 43], [20, 45], [16, 49], [43, 50]];
const BEAK = [[50, 3], [50, 24]];
const COLIBRI = [
  [[45, 62], [36, 84], [41, 82], [44, 90], [48, 84], [50, 92], [52, 84], [56, 90], [59, 82], [64, 84], [55, 62]],
  [[46, 31], [43, 40], [42, 52], [45, 62]], [[54, 31], [57, 40], [58, 52], [55, 62]],
  WING, mir(WING), circ(50, 28, 4.5),
];
// el mono de Nazca: brazos arriba (una mano de 4 dedos y otra de 5), piernas dobladas y la cola enorme en espiral
const spiralTail = (() => { const p = [[47, 50], [57, 46], [75, 48]]; for (let i = 0; i <= 110; i++) { const u = i / 110, a = -PI / 2 + u * 2.75 * 2 * PI, r = 19 * (1 - u) + 2; p.push([75 + r * Math.cos(a), 67 + r * Math.sin(a)]); } return p; })();
const MONO = [
  circ(38, 15, 6.5, 6),
  [[34, 21], [30, 33], [31, 45], [36, 53], [44, 53], [49, 45], [48, 33], [43, 21]],
  [[31, 30], [20, 26], [13, 16]], [[13, 16], [7, 11]], [[13, 16], [9, 7]], [[13, 16], [13.5, 5.5]], [[13, 16], [18, 8]],
  [[48, 31], [58, 27], [63, 18]], [[63, 18], [57, 12]], [[63, 18], [59.5, 8.5]], [[63, 18], [63.5, 6.5]], [[63, 18], [67.5, 8]], [[63, 18], [70, 12.5]],
  [[36, 53], [29, 62], [24, 63], [21, 71]], [[21, 71], [16, 73]], [[44, 53], [48, 62], [45, 70], [50, 74]], spiralTail,
];
const LEGS = [[[45, 34], [30, 24], [24, 6]], [[44, 38], [26, 34], [10, 24]], [[44, 42], [26, 48], [10, 58]], [[45, 46], [30, 60], [24, 80]]];
const ARANA = [circ(50, 60, 12, 15), circ(50, 38, 7, 7), ...LEGS, ...LEGS.map(mir), [[47, 31], [45, 26]], [[53, 31], [55, 26]]];
const LLAMA = [[[20, 60], [25, 40], [60, 38], [68, 30], [70, 12], [80, 10], [84, 16], [78, 19], [78, 42], [74, 60], [20, 60]], [[28, 60], [28, 86]], [[38, 60], [38, 86]], [[62, 60], [62, 86]], [[71, 60], [71, 86]], [[72, 12], [70, 4]], [[78, 10], [79, 3]]];
const ORCA = [circ(45, 55, 30, 13), [[42, 43], [48, 24], [56, 43]], [[16, 55], [5, 44], [9, 55], [5, 66], [16, 55]], circ(64, 51, 2.2, 2.2, 10), [[58, 66], [66, 80]], [[64, 78], [74, 93], [70, 78]]];
const HUMANO = [circ(50, 22, 12), circ(45, 20, 2.2, 2.2, 10), circ(55, 20, 2.2, 2.2, 10), [[46, 28], [54, 28]], [[40, 34], [38, 70], [62, 70], [60, 34], [40, 34]], [[40, 40], [22, 56]], [[60, 40], [78, 56]], [[44, 70], [42, 93]], [[56, 70], [58, 93]]];

function makeGeo(strokes, size, x, z, { px = 1024, lw = 9, col = '#f6e2b8', halo = 'rgba(60,30,20,0.55)', op = 1, y = 0.015 } = {}) {
  const cv = document.createElement('canvas'); cv.width = cv.height = px; const g = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const mat = new THREE.MeshLambertMaterial({ map: tx, transparent: true, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -2 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat); mesh.rotation.x = -PI / 2; mesh.position.set(x, y, z); mesh.receiveShadow = true; scene.add(mesh);
  const total = strokes.reduce((a, s) => a + strokeLen(s), 0), S = px / 100, tip = [50, 50];
  let last = -1;
  function draw(kk) {
    kk = Math.min(Math.max(kk, 0), 1); if (last >= 0 && Math.abs(kk - last) < 0.0015) return; last = kk;
    g.clearRect(0, 0, px, px); let budget = kk * total; const path = new Path2D();
    for (let i = 0; i < strokes.length && budget > 0; i++) {
      const s = strokes[i]; path.moveTo(s[0][0] * S, s[0][1] * S); tip[0] = s[0][0]; tip[1] = s[0][1];
      for (let j = 1; j < s.length && budget > 0; j++) {
        const a = s[j - 1], b = s[j], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-4, u = Math.min(1, budget / d); budget -= d;
        tip[0] = a[0] + (b[0] - a[0]) * u; tip[1] = a[1] + (b[1] - a[1]) * u; path.lineTo(tip[0] * S, tip[1] * S);
      }
    }
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = halo; g.lineWidth = (lw + 7) * px / 512; g.stroke(path);
    g.strokeStyle = col; g.lineWidth = lw * px / 512; g.stroke(path);
    tx.needsUpdate = true;
  }
  draw(0);
  return { mesh, mat, draw, x, z, size,
    tipW: (out = V(0, 0, 0)) => out.set(x + (tip[0] / 100 - 0.5) * size, 0.08, z + (tip[1] / 100 - 0.5) * size),
    pt: (u, v, out = V(0, 0, 0)) => out.set(x + (u / 100 - 0.5) * size, 0.05, z + (v / 100 - 0.5) * size) };
}
/** Raya recta del suelo que crece desde (x0,z0) hacia (x1,z1). */
function groundLine(x0, z0, x1, z1, w = 0.32, col = 0xf6e2b8, y = 0.02) {
  const g = new THREE.Group(); g.position.set(x0, y, z0); g.rotation.y = -Math.atan2(z1 - z0, x1 - x0); scene.add(g);
  const geo = new THREE.PlaneGeometry(1, w); geo.translate(0.5, 0, 0);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, w * 1.5).translate(0.5, 0, 0), new THREE.MeshLambertMaterial({ color: 0x5a3020, transparent: true, opacity: 0.45, depthWrite: false })); halo.rotation.x = -PI / 2; halo.position.y = -0.003; halo.receiveShadow = true; g.add(halo);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: col })); m.rotation.x = -PI / 2; m.receiveShadow = true; g.add(m);
  const L = Math.hypot(x1 - x0, z1 - z0);
  return { g, L, set(kk) { const s = Math.max(kk, 0.0001) * L; m.scale.x = halo.scale.x = s; g.visible = kk > 0.001; } };
}
const sparkle = k.glyph('✦', '#fff1a8', 0.5), sparkle2 = k.glyph('✦', '#fff1a8', 0.9);

// =====================================================================================
// DESIERTO DESDE EL AIRE (x = 0)
// =====================================================================================
surface(scene, pampa(1, 22, 22), 110, 110, AX, 0.001, -10, true);
for (const [x, z, rx, rz, col] of [[-22, -18, 9, 5, 0x8a4f33], [24, -24, 10, 6, 0x8f5536], [-30, 8, 7, 9, 0x94573a], [30, 6, 8, 7, 0x8a4f33], [4, -34, 14, 5, 0x83492f]]) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshLambertMaterial({ color: col, transparent: true, opacity: 0.6, depthWrite: false })); m.rotation.x = -PI / 2; m.scale.set(rx, rz, 1); m.position.set(AX + x, 0.004, z); m.receiveShadow = true; scene.add(m);
}
// cauce seco que serpentea
{ const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([AX - 45 + 90 * u, -22 + 4 * Math.sin(u * 9) + 3 * Math.sin(u * 23)]); }
  for (let i = 1; i < pts.length; i++) { const [x0, z0] = pts[i - 1], [x1, z1] = pts[i]; const l = groundLine(x0, z0, x1, z1, 0.9, 0xb98a62, 0.008); l.set(1); } }
const colibri = makeGeo([...COLIBRI, BEAK], 12, AX, -1);          // el pico va último (lo ve la llama desde la cola)
const mono = makeGeo(MONO, 13, AX - 14, -5, { lw: 10 });
const arana = makeGeo(ARANA, 9, AX + 12.5, -4);
const lines = [[-34, -26, 26, -10], [-26, 14, 20, -34], [-8, -44, 30, 4], [28, -32, 34, 12], [-42, -6, -20, 16], [6, -30, -34, -36], [-6, 9, 40, -4]].map(([x0, z0, x1, z1]) => groundLine(AX + x0, z0, AX + x1, z1));
const trap = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-1.5, 0], [1.5, 0], [5, -22], [-5, -22]].map(p => new THREE.Vector2(...p)))), new THREE.MeshLambertMaterial({ color: 0xe9cfa0, transparent: true, opacity: 0.85, depthWrite: false }));
trap.rotation.x = -PI / 2; trap.position.set(AX - 25, 0.012, -14); trap.rotation.z = 0.5; trap.receiveShadow = true; scene.add(trap);
// figuras escondidas (aparecen al final)
const hidden = [[LLAMA, -8.5, 7.5], [ORCA, 8.5, -11], [HUMANO, -8.5, -10], [LLAMA, 8.5, 7], [HUMANO, 0.5, -13], [ORCA, -9.5, -1.5], [HUMANO, 9.5, -2], [LLAMA, 1, 9.5]]
  .map(([s, x, z], i) => { const f = makeGeo(s, 3.4, AX + x, z, { px: 256, lw: 12, op: 0 }); f.mesh.visible = false; return f; });
const qHidden = Array.from({ length: 5 }, () => k.glyph('?', '#ffd23a', 2.2));
const qF = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 2.4));
// rocas y arbustos cerca de la llama (planos bajos)
{ const r = rng(5); for (let i = 0; i < 26; i++) { const s = 0.05 + r() * 0.12; const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), flat(r() < 0.5 ? 0x5a3322 : 0x6b3d27)), 0.01); m.position.set(AX + 1 + r() * 6, s * 0.6, 2.4 + r() * 4.5); m.rotation.set(r() * 3, r() * 3, 0); m.receiveShadow = true; scene.add(m); } }
const shrubs = [];
for (const [x, z] of [[5.6, 2.6], [-4.4, 5.2], [7.4, 6.0]]) { const g = new THREE.Group(); g.position.set(AX + x, 0, z); scene.add(g);
  for (const [dx, dy, r] of [[0, 0.22, 0.28], [-0.22, 0.14, 0.2], [0.24, 0.16, 0.22]]) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), flat(0x6f9a4a)), 0.016); b.position.set(dx, dy, 0); g.add(b); } shrubs.push(g); }
// llama de la apertura
function makeLlama() {
  const g = new THREE.Group(); scene.add(g); const wool = flat(0xf2e6cf);
  const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.5, 8, 16), wool), 0.02); body.rotation.z = PI / 2; body.position.y = 0.8; g.add(body);
  block(g, 0xc8443a, -0.24, 0.2, 1.0, 1.08, 0.24, -0.24, 0.01); block(g, 0xffd23a, -0.12, 0.08, 1.07, 1.1, 0.25, -0.25, 0.006); block(g, 0x3f6ea8, -0.24, 0.2, 0.9, 1.0, 0.255, 0.245, 0.004);
  const legs = [[-0.3, 0.12], [-0.3, -0.12], [0.3, 0.12], [0.3, -0.12]].map(([x, z]) => { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.62, 10), wool), 0.014); l.geometry.translate(0, -0.31, 0); l.position.set(x, 0.62, z); g.add(l); return l; });
  const neck = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.5, 6, 12), wool), 0.016); neck.position.set(0.38, 1.22, 0); neck.rotation.z = -0.15; g.add(neck);
  const hd = new THREE.Group(); hd.position.set(0.44, 1.56, 0); g.add(hd);
  const sk = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), wool), 0.016); sk.scale.set(1.2, 0.95, 0.95); hd.add(sk);
  const sn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), flat(0xe6d3b2)), 0.012); sn.scale.set(1.1, 0.85, 0.9); sn.position.set(0.17, -0.05, 0); hd.add(sn);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), INK); nose.position.set(0.27, -0.02, 0); hd.add(nose);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.05), INK); mouth.position.set(0.25, -0.11, 0); hd.add(mouth);
  const ears = [-1, 1].map(s => { const e = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.17, 8), wool), 0.01); e.position.set(-0.04, 0.17, s * 0.08); e.rotation.x = s * 0.25; hd.add(e); return e; });
  const eyes = [-1, 1].map(s => { const e = new THREE.Group(); const n = V(0.75, 0.12, s * 0.62).normalize(); e.quaternion.setFromUnitVectors(ZAX, n); e.position.set(0.14, 0.06, s * 0.08).addScaledVector(n, 0.012); e.scale.setScalar(0.8); hd.add(e);
    e.add(new THREE.Mesh(new THREE.CircleGeometry(0.052, 18), INK)); const w = new THREE.Mesh(new THREE.CircleGeometry(0.042, 18), basic(0xffffff)); w.position.z = 0.002; e.add(w);
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), INK); p.position.set(0.008, 0, 0.004); e.add(p); return e; });
  const tail = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), wool), 0.012); tail.position.set(-0.55, 0.88, 0); g.add(tail);
  return { g, hd, legs, ears, eyes, mouth, tail };
}
const llama = makeLlama(); llama.g.position.set(AX + 2.4, 0, 4.2);
// avioncito de los años 30 (ala baja, cabina abierta, escarapela peruana)
const PL = new THREE.Group(); PL.scale.setScalar(0.6); scene.add(PL);
const prop = new THREE.Group(), trail = [];
{ const red = flat(0xc8443a), cream = flat(0xf0e0b0), dark = flat(0x3a3f4d);
  const f = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 2.3, 8, 18), red), 0.022); f.rotation.z = PI / 2; PL.add(f);
  block(PL, cream, -1.2, 1.2, 0.05, 0.12, 0.37, 0.36, 0.006);
  const cowl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.37, 0.35, 20), dark), 0.016); cowl.rotation.z = PI / 2; cowl.position.x = 1.42; PL.add(cowl);
  block(PL, cream, 0.0, 1.1, -0.34, -0.26, 2.4, -2.4, 0.016);
  for (const zz of [-1.7, 1.7]) for (const [r, col, dy] of [[0.3, 0xd52b1e, 0], [0.2, 0xffffff, 0.001], [0.1, 0xd52b1e, 0.002]]) { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 24), basic(col)); d.rotation.x = -PI / 2; d.position.set(0.55, -0.255 + dy, zz); PL.add(d); }
  block(PL, red, -1.78, -1.38, 0.15, 0.95, 0.035, -0.035, 0.012);
  block(PL, cream, -1.85, -1.35, 0.02, 0.07, 0.95, -0.95, 0.012);
  const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.04, 8, 22), dark), 0.008); rim.rotation.x = PI / 2; rim.position.set(-0.45, 0.36, 0); PL.add(rim);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.22), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.45, side: THREE.DoubleSide })); ws.position.set(-0.1, 0.5, 0); ws.rotation.y = PI / 2; PL.add(ws);
  for (const zz of [-0.75, 0.75]) { block(PL, dark, 0.5, 0.58, -0.82, -0.34, zz + 0.03, zz - 0.03, 0.008);
    const w = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16), INK), 0.008); w.rotation.x = PI / 2; w.position.set(0.54, -0.86, zz); PL.add(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.09, 12), flat(0xd9a441)); hub.rotation.x = PI / 2; hub.position.set(0.54, -0.86, zz); PL.add(hub); }
  prop.position.set(1.64, 0, 0); PL.add(prop);
  const sp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 14), flat(0xd9a441)), 0.012); sp.rotation.z = -PI / 2; sp.position.x = 0.1; prop.add(sp);
  const blades = new THREE.Group(); prop.add(blades); prop.userData.blades = blades;
  block(blades, 0x7a4b2a, -0.03, 0.03, -0.75, 0.75, 0.06, -0.06, 0.01);
  const blur = new THREE.Mesh(new THREE.CircleGeometry(0.78, 30), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })); blur.rotation.y = PI / 2; blur.position.x = 0.02; prop.add(blur);
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); scene.add(m); trail.push(m); } }
const pilot = makeToon({ shirt: 0x7a4b2a, hair: 0x4a2c1a, detail: ['collar', 'buttons'], trim: 0xf4f1e8 }); PL.add(pilot.root);
{ const gog = new THREE.Group(); pilot.head.add(gog);
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.02, 6, 30), INK); strap.rotation.x = PI / 2; strap.position.y = 0.17; gog.add(strap);
  for (const s of [-1, 1]) { const n = V(s * 0.11, 0.17, 0); n.z = Math.sqrt(0.09 - n.x * n.x - n.y * n.y); n.normalize();
    const e = new THREE.Group(); e.quaternion.setFromUnitVectors(ZAX, n); e.position.copy(n).multiplyScalar(0.315); gog.add(e);
    e.add(outlined(new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.022, 8, 18), flat(0xb08a3a)), 0.006));
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), basic(0x9fd6ff)); gl.position.z = 0.005; e.add(gl); } }
const PK = [[4.6, -13], [6.0, -8.2], [7.2, -6.0], [9.6, -4.9], [10.4, -3.8], [12.5, 2], [16, 14]];
function planeX(t) { t -= PSH; if (t <= PK[0][0]) return PK[0][1]; for (let i = 1; i < PK.length; i++) if (t <= PK[i][0]) return lerp(PK[i - 1][1], PK[i][1], (t - PK[i - 1][0]) / (PK[i][0] - PK[i - 1][0])); return 14 + (t - 16) * 3; }
const PY = 5, PZ = -4.5;
const pilotHead = t => V(planeX(t) - 0.27, PY + 0.384, PZ);
// nubes a la altura del avión que pasan rápido (dan sensación de vuelo)
const wisps = [[-9, 5.6, -7.5, 1.2], [-3, 6.4, -8.2, 0.9], [4, 5.2, -7.2, 1.1], [-14, 4.6, -6.8, 0.8]].map(([x, y, z, s]) => { const g = cloud(scene, AX + x, y, z, s); g.children.forEach(ch => { ch.material = new THREE.MeshBasicMaterial({ color: 0xffe6d6, transparent: true, opacity: 0.85 }); }); g.userData = { x, y }; return g; });
k.birds([[AX, 3.2, 0], [AX, 3.8, 5], [AX + 4, 3.5, 9]], -2);

// =====================================================================================
// OBRA, HACE 2.000 AÑOS (x = 100)
// =====================================================================================
surface(scene, pampa(2, 18, 18), 56, 60, NX, 0.001, -6, true);
horizon(NX, -26, [[-16, 13, 0x5a3a5a], [2, 16, 0x6a4060], [18, 12, 0x5a3a5a], [-6, 9, 0x7a4a5a, 0.24], [10, 8, 0x80505a, 0.22]]);
const sunN = sunDisc(NX + 4, 1.2, -28, 1.6);
k.plane(scene, new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,170,110,0)'); gr.addColorStop(1, 'rgba(255,190,120,0.8)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false }), 70, 5, NX, 2.5, -27);
const ZC = 3.58;
const colibriN = makeGeo(COLIBRI, 14, NX, ZC); colibriN.draw(1);
const BEAK0 = ZC + (0.03 - 0.5) * 14, BEAK1 = ZC + (0.24 - 0.5) * 14;            // punta lejos (-3.0) y base (-0.06)
const beakStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: 0xf6e2b8 }));
beakStrip.rotation.x = -PI / 2; beakStrip.position.set(NX, 0.016, BEAK0); beakStrip.receiveShadow = true; scene.add(beakStrip);
beakStrip.rotation.z = PI;                                                     // crece hacia la cámara (+z)
const stakesN = [[NX - 0.3, BEAK0 - 0.1], [NX + 0.3, BEAK0 - 0.1], [NX - 0.3, BEAK1 + 0.12], [NX + 0.3, BEAK1 + 0.12]].map(([x, z]) => stake(x, z));
function stake(x, z, h = 0.42) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const s = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, h, 8), flat(0x9a6a3a)), 0.01); s.position.y = h / 2; g.add(s);
  const tp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 8), flat(0x6a4024)), 0.008); tp.position.y = h; g.add(tp); g.userData.h = h; return g; }
const cordMat = flat(0xefdcae);
function cord() { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), cordMat), 0.006); scene.add(m); return m; }
const cordL = cord(), cordR = cord();
const stakeTop = (s, out = V(0, 0, 0)) => out.set(s.position.x, s.position.y + s.userData.h - 0.04, s.position.z);
// piedras oscuras: las del pico (se van sacando), las de alrededor y el montoncito
const stoneGeo = new THREE.DodecahedronGeometry(1, 0), dummy = new THREE.Object3D();
function stoneSet(list, color) { const m = new THREE.InstancedMesh(stoneGeo, flat(color), list.length); m.castShadow = true; m.receiveShadow = true; scene.add(m);
  list.forEach((s, i) => { dummy.position.set(s[0], s[3] * 0.55, s[1]); dummy.rotation.set(s[2], s[2] * 2, 0); dummy.scale.setScalar(s[3]); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.userData.list = list; return m; }
function stoneShow(m, keep) { m.userData.list.forEach((s, i) => { dummy.position.set(s[0], s[3] * 0.55, s[1]); dummy.rotation.set(s[2], s[2] * 2, 0); dummy.scale.setScalar(keep(s, i) ? s[3] : 0.0001); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.instanceMatrix.needsUpdate = true; }
const r0 = rng(77);
const beakStones = stoneSet(Array.from({ length: 70 }, () => [NX + (r0() - 0.5) * 0.4, BEAK0 + r0() * (BEAK1 - BEAK0), r0() * 3, 0.03 + r0() * 0.04]), 0x4e2c1e);
const PILE = V(NX + 1.5, 0, -1.9), pileLook = V(NX + 1.5, 0, -1.1);
const around = []; for (let i = 0; i < 260; i++) { const x = (r0() - 0.5) * 9, z = -7 + r0() * 6.6; if (Math.abs(x) < 0.45 || Math.hypot(NX + x - PILE.x, z - PILE.z) < 0.5) continue; around.push([NX + x, z, r0() * 3, 0.03 + r0() * 0.05]); }
stoneSet(around, 0x5a3322);
const pileList = Array.from({ length: 70 }, (_, i) => { const u = i / 70, a = i * 2.4, r = 0.42 * (1 - u) + 0.05; return [PILE.x + r * Math.cos(a), PILE.z + r * Math.sin(a) * 0.8, a, 0.045 + 0.02 * ((i * 7) % 3), u * 0.32]; });
const pile = new THREE.InstancedMesh(stoneGeo, flat(0x4e2c1e), pileList.length); pile.castShadow = true; scene.add(pile); pile.frustumCulled = false;
function pileShow(frac) { pileList.forEach((s, i) => { dummy.position.set(s[0], s[4] + s[3] * 0.6, s[1]); dummy.rotation.set(s[2], s[2], 0); dummy.scale.setScalar(i / pileList.length < frac ? s[3] : 0.0001); dummy.updateMatrix(); pile.setMatrixAt(i, dummy.matrix); }); pile.instanceMatrix.needsUpdate = true; }
pileShow(0);
const flyStones =Array.from({ length: 3 }, () => { const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.06, 0), flat(0x4e2c1e)), 0.01); scene.add(m); return m; });
const hammer = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), flat(0x8a8a9a)), 0.012); scene.add(hammer);
// pueblo nazca
function nazcaToon(shirt, trim, band, feathers = false) {
  const t = makeToon({ shirt, hair: 0x1e1428, detail: ['collar', 'belt'], trim }); scene.add(t.root);
  const b = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.032, 8, 30), flat(band)), 0.008); b.rotation.x = PI / 2 - 0.12; b.position.y = 0.1; t.head.add(b);
  if (feathers) for (const [a, col] of [[-0.35, 0xffd23a], [0, 0xd63c3c], [0.35, 0x3f9bd8]]) { const f = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.22, 4, 8), flat(col)), 0.008); f.position.set(Math.sin(a) * 0.22, 0.33, -0.2); f.rotation.set(-0.5, 0, -a); t.head.add(f); }
  return t;
}
const w1 = nazcaToon(0xc0602f, 0xe9dcc0, 0xd63c3c), w2 = nazcaToon(0x7a8a4a, 0xd9a441, 0xffd23a), w3 = nazcaToon(0xd9b25a, 0x8f2433, 0x3f6ea8, true);
const model = paper(0.42, 0.42, (g, W, H) => { g.fillStyle = '#e9d6a6'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7a4b2a'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
  g.strokeStyle = '#8f2433'; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; for (const s of [...COLIBRI, BEAK]) { g.beginPath(); s.forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, 30 + x * (W - 60) / 100, 30 + y * (H - 60) / 100)); g.stroke(); } }); scene.add(model);
k.walker({ toon: { shirt: 0xb5654a, hair: 0x1e1428, detail: ['collar', 'belt'], trim: 0xe9dcc0 }, cx: NX, z: -6.5, speed: 0.6, off: 3, dir: 1, span: 16 });
k.walker({ toon: { shirt: 0x8a5a8a, hair: 0x1e1428, detail: ['belt'] }, cx: NX, z: -7.8, speed: 0.5, off: 9, dir: -1, span: 16 });
const cloudN = cloud(scene, NX - 9, 4.6, -6, 1.3); cloudN.children.forEach(ch => { ch.material = new THREE.MeshBasicMaterial({ color: 0xffe0cc }); });
k.birds([[NX, 5.5, 2], [NX, 6.2, 8]], -9);
for (const [x, z] of [[-6.5, -5], [7, -6], [-9, -9]]) k.tree(NX + x, z, { leaf: 0x6a7a3a, h: 2.0 });

// =====================================================================================
// MARÍA REICHE (x = 180), atardecer
// =====================================================================================
surface(scene, pampa(3, 18, 18), 56, 60, RX, 0.001, -6, true);
horizon(RX, -26, [[-14, 12, 0x5a3050], [4, 15, 0x6a3a58], [19, 12, 0x5a3050], [-2, 8, 0x7a4058, 0.24]]);
const sunR = sunDisc(RX - 5, 2.0, -28, 2.0, 0xffc060, 0xff8a40);
k.plane(scene, new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,140,80,0)'); gr.addColorStop(1, 'rgba(255,160,90,0.85)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false }), 70, 5, RX, 2.5, -27);
const aranaR = makeGeo(ARANA, 9, RX + 3.4, -5.2); aranaR.draw(1);
const lineR = groundLine(RX - 8, 0.62, RX + 8, 0.62, 0.42); lineR.set(1);
const lineR2 = groundLine(RX - 3, -9, RX + 1.5, 0.4, 0.3); lineR2.set(1);
// su casita de adobe
{ const hx = RX - 4.3, hz = -5.2;
  block(scene, 0xc9a27a, hx - 1.1, hx + 1.1, 0, 1.5, hz + 0.8, hz - 0.8, 0.02); block(scene, 0x8a6a4a, hx - 1.25, hx + 1.25, 1.5, 1.62, hz + 0.95, hz - 0.95, 0.02);
  block(scene, 0x5a3420, hx + 0.3, hx + 0.75, 0, 1.05, hz + 0.82, hz + 0.79, 0.012);
  picture3(hx - 0.45, 0.9, hz + 0.815, 0.5, 0.42, (g, W, H) => { g.fillStyle = '#ffd36a'; g.fillRect(0, 0, W, H); g.fillStyle = '#5a3420'; g.fillRect(W / 2 - 5, 0, 10, H); g.fillRect(0, H / 2 - 5, W, 10); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); });
  const hl = new THREE.PointLight(0xffc070, 3, 4, 1.4); hl.position.set(hx - 0.45, 1.0, hz + 1.3); scene.add(hl);
  for (let i = 0; i < 4; i++) { const v = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), flat(0x7a4b2a)), 0.01); v.rotation.x = PI / 2; v.position.set(hx - 0.9 + i * 0.5, 1.38, hz + 0.95); scene.add(v); } }
function picture3(x, y, z, w, h, paint) { const m = paper(w, h, paint, 256); m.position.set(x, y, z); scene.add(m); return m; }
for (const [x, z] of [[-8, -4], [6.5, -8], [-10, -10]]) k.tree(RX + x, z, { leaf: 0x5a6a3a, h: 2.1 });
k.birds([[RX, 5.8, 1], [RX, 6.4, 7]], -9);
const reiche = makeToon({ shirt: 0x8fb0d0, hair: 0x7a5a3a, hat: { type: 'boater', color: 0xf0d78a, band: 0x8f2433 }, detail: ['collar', 'buttons'], trim: 0xffffff }); scene.add(reiche.root);
const reicheHair = reiche.head.children[1].material;
const HAIR0 = new THREE.Color(0x7a5a3a), HAIR1 = new THREE.Color(0xeeeae4);
const reel = new THREE.Group(); scene.add(reel);
{ const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16), flat(0xd9a441)), 0.01); d.rotation.x = PI / 2; reel.add(d); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10), INK); hub.rotation.x = PI / 2; reel.add(hub); }
const tapeTex = canvasTex(512, 32, (g, W, H) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, W, H); g.fillStyle = '#1e1428'; for (let i = 0; i < 32; i++) g.fillRect(i * 16, 0, 3, i % 4 ? 10 : 20); });
tapeTex.wrapS = THREE.RepeatWrapping;
const tape = outlined(new THREE.Mesh(new THREE.BoxGeometry(1, 0.008, 0.06), new THREE.MeshBasicMaterial({ map: tapeTex })), 0.004); scene.add(tape);
const stakeR = stake(RX + 2.6, 0.62, 0.3);
const broom = new THREE.Group(); scene.add(broom);
const broomStick = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 8), flat(0x9a6a3a)), 0.008); scene.add(broomStick);
{ const b = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 12, 1, true), flat(0xe0b860, { side: THREE.DoubleSide })), 0.012); b.position.y = 0.0; broom.add(b);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 6, 14), basic(0xc8443a)); tie.rotation.x = PI / 2; tie.position.y = 0.12; broom.add(tie); }
const dustA = k.puffs(4), dustB = k.puffs(4);

// =====================================================================================
// NOCHE DE TEORÍAS (x = 260)
// =====================================================================================
surface(scene, pampa(4, 16, 30, { base: '#6a4a52', dark: ['#3a2630', '#46303a', '#2e1e28'], light: '#8a6a70' }), 56, 100, TX, 0.001, -32, true);
horizon(TX, -46, [[-15, 13, 0x1e1838], [15, 13, 0x1e1838], [-26, 10, 0x2a2048, 0.4], [26, 10, 0x2a2048, 0.4]]);
const sunT = sunDisc(TX, 2.6, -48, 2.2, 0xffb060, 0xff7040);
const lineT = groundLine(TX, 1.2, TX, -46, 0.5, 0xd8c0a0); lineT.set(1);
randStars(TX, 60, -40, 9, 4, 22, 46);
{ const m = new THREE.Group(); m.position.set(TX + 8, 13, -40); scene.add(m); const gl = glowMesh(0xaab6ff, 6, 0.5); gl.position.z = -0.05; m.add(gl); m.add(new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), basic(0xf6efcf))); }
const fire = new THREE.Group(); fire.position.set(TX + 2.4, 0, -0.8); scene.add(fire);
{ for (let i = 0; i < 5; i++) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 8), flat(0x6a4024)), 0.01); l.position.y = 0.06; l.rotation.set(PI / 2, 0, i * PI / 5); fire.add(l); }
  for (let i = 0; i < 7; i++) { const s = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), flat(0x5a5060)), 0.01); s.position.set(0.38 * Math.cos(i * 0.9), 0.05, 0.38 * Math.sin(i * 0.9)); fire.add(s); }
  const f1 = flame(fire, 2.2, { light: 9, glow: 1.5 }); f1.g.position.y = 0.05; const f2 = flame(fire, 1.5, {}); f2.g.position.set(0.12, 0.05, 0.05); }
const moonFill = new THREE.PointLight(0x9fb0ff, 5, 9, 1.2); moonFill.position.set(TX - 1, 2.8, 3); scene.add(moonFill);
const astro = nazcaToon(0x8a3a2a, 0xd9a441, 0xffd23a), priest = nazcaToon(0xe9dcc0, 0x8f2433, 0xd9a441, true);
const pa = nazcaToon(0xb5654a, 0xe9dcc0, 0xd63c3c), pb = nazcaToon(0x5a7a8a, 0xd9a441, 0xffd23a);
function vasija() { const g = new THREE.Group(); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 14), flat(0xc0602f)), 0.012); b.scale.set(1, 0.85, 1); g.add(b);
  const n = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.12, 12), flat(0xc0602f)), 0.008); n.position.y = 0.16; g.add(n);
  for (const [y, col] of [[0.02, 0xf3e3c2], [-0.06, 0x1e1428]]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.148 - Math.abs(y) * 0.3, 0.012, 6, 24), basic(col)); r.rotation.x = PI / 2; r.position.y = y; g.add(r); }
  return g; }
const pot = vasija();
const rainCloud = cloud(scene, TX + 1.65, 2.95, -0.3, 0.9); rainCloud.children.forEach(ch => { ch.material = new THREE.MeshBasicMaterial({ color: 0x9aa6d0 }); });
const drops = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.09, 4, 8), basic(0x8fd0ff)); m.userData.k = i; scene.add(m); return m; });
// el plato volador (el mito descartado)
const ufo = new THREE.Group(); scene.add(ufo);
const ufoLights = [];
{ const d = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.9, 28, 14), flat(0xb9bec8)), 0.02); d.scale.set(1, 0.22, 1); ufo.add(d);
  const dome = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.38, 22, 12, 0, 2 * PI, 0, PI / 2), new THREE.MeshBasicMaterial({ color: 0x9fe6ff, transparent: true, opacity: 0.7 })), 0.012); dome.position.y = 0.12; ufo.add(dome);
  for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), basic(0xffd23a)); l.position.set(0.82 * Math.cos(i * PI / 4), -0.02, 0.82 * Math.sin(i * PI / 4)); ufo.add(l); ufoLights.push(l); }
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1a8, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); beam.position.y = -1.65; ufo.add(beam); ufo.userData.beam = beam; }
const stakesT = [stake(TX - 0.9, -0.95), stake(TX + 0.9, -0.95)];
const cordT = cord();
const hammerT = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), flat(0x8a8a9a)), 0.012); scene.add(hammerT);

// =====================================================================================
// 2024 (x = 340): dron, IA y figuras nuevas
// =====================================================================================
surface(scene, pampa(5, 18, 18, { base: '#b87a4e' }), 56, 60, DX, 0.001, -6, true);
horizon(DX, -26, [[-14, 12, 0x9a6a7a], [4, 15, 0xa87a80], [19, 12, 0x9a6a7a]]);
for (const [x, y, z, s] of [[-4, 7, -14, 1.3], [5, 8.2, -15, 1.0], [10, 6.5, -13, 0.8]]) k.cloud(DX + x, y, z, s);
const DPOP = [T.aparecen10 - 0.1, T.aparecen10 + 0.45, T.aparecen10 + 1.0];
const droneX = t => t < T.artificial - 0.15 ? lerp(DX - 2.6, DX - 0.75, prog(t, c[11] + 0.3, T.drones + 0.2)) : lerp(DX - 0.75, DX + 3.4, lin(t, T.artificial - 0.15, c[12]));
const newFigs = [[LLAMA, droneX(DPOP[0]), -0.5], [ORCA, droneX(DPOP[1]), -2.6], [HUMANO, droneX(DPOP[2]), -0.9]].map(([s, x, z]) => { const f = makeGeo(s, 1.6, x, z, { px: 256, lw: 12, op: 0.32 }); f.draw(1); return f; });
const boxTex = canvasTex(256, 256, (g, W) => { g.strokeStyle = '#ffd23a'; g.lineWidth = 12; g.strokeRect(8, 8, W - 16, W - 16); g.fillStyle = '#ffd23a'; g.fillRect(8, 8, 92, 46); g.fillStyle = '#1e1428'; g.font = '800 38px Montserrat'; g.fillText('IA ✓', 16, 46); });
const boxes = newFigs.map(f => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: boxTex, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(f.x, 0.05, f.z); scene.add(m); return m; });
const table = new THREE.Group(); table.position.set(DX - 2.05, 0, 0.1); scene.add(table);
{ block(table, 0xdfe3ea, -0.45, 0.45, 0.7, 0.75, 0.3, -0.3, 0.012); for (const [x, z] of [[-0.4, 0.25], [0.4, 0.25], [-0.4, -0.25], [0.4, -0.25]]) block(table, 0x5a6070, x - 0.02, x + 0.02, 0, 0.7, z + 0.02, z - 0.02, 0.006);
  block(table, 0x3a3f4d, -0.25, 0.25, 0.75, 0.78, 0.2, -0.12, 0.006); }
const scrCv = document.createElement('canvas'); scrCv.width = 512; scrCv.height = 320; const scrTex = new THREE.CanvasTexture(scrCv); scrTex.colorSpace = THREE.SRGBColorSpace;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), new THREE.MeshBasicMaterial({ map: scrTex })); screen.position.set(DX - 2.05, 0.95, -0.12); screen.rotation.x = -0.25; scene.add(screen);
{ const back2 = block(scene, 0x3a3f4d, DX - 2.31, DX - 1.79, 0.78, 1.12, -0.13, -0.17, 0.006); back2.rotation.x = -0.25; }
let scrK = -1;
function drawScreen(n, t) { const key = n + Math.floor(t * 8) / 100; if (key === scrK) return; scrK = key; const g = scrCv.getContext('2d'), W = 512, H = 320;
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#a5653f'; g.fillRect(12, 12, W - 24, H - 24);
  const r = rng(3); for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.7 ? '#6b3d27' : '#c08456'; g.fillRect(12 + r() * (W - 30), 12 + r() * (H - 30), 4, 3); }
  const spots = [[110, 190], [270, 110], [400, 210]], figs = [LLAMA, ORCA, HUMANO];
  spots.forEach(([x, y], i) => { g.strokeStyle = i < n ? '#f6e2b8' : 'rgba(246,226,184,0.35)'; g.lineWidth = 4; g.lineJoin = 'round';
    for (const s of figs[i]) { g.beginPath(); s.forEach(([u, v], j) => (j ? g.lineTo : g.moveTo).call(g, x - 45 + u * 0.9, y - 45 + v * 0.9)); g.stroke(); }
    if (i < n) { g.strokeStyle = '#ffd23a'; g.lineWidth = 6; g.strokeRect(x - 52, y - 52, 104, 104); g.fillStyle = '#ffd23a'; g.fillRect(x - 52, y - 74, 56, 22); g.fillStyle = '#1e1428'; g.font = '800 18px Montserrat'; g.fillText('IA ✓', x - 48, y - 57); } });
  const sy = 20 + ((t * 120) % (H - 40)); g.fillStyle = 'rgba(143,224,255,0.5)'; g.fillRect(12, sy, W - 24, 4);
  scrTex.needsUpdate = true; }
const scientist = makeToon({ shirt: 0xc9b27a, hair: 0x6b4a2a, hat: { type: 'fedora', color: 0xd9c28a, band: 0x5a3420 }, detail: ['collar', 'buttons', 'belt'], trim: 0xf4f1e8 }); scene.add(scientist.root);
const remote = new THREE.Group(); scene.add(remote);
{ block(remote, 0x3a3f4d, -0.12, 0.12, -0.04, 0.04, 0.06, -0.06, 0.008); const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.18, 6), INK); ant.position.set(0.09, 0.12, 0); remote.add(ant);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), basic(0x59c36a)); led.position.set(0.09, 0.21, 0); remote.add(led); }
const drone = new THREE.Group(); scene.add(drone);
const rotors = [];
{ block(drone, 0x3a3f4d, -0.16, 0.16, -0.05, 0.05, 0.16, -0.16, 0.01);
  const cam = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0x23262d)), 0.008); cam.position.y = -0.09; drone.add(cam);
  for (const [x, z] of [[0.32, 0.32], [-0.32, 0.32], [0.32, -0.32], [-0.32, -0.32]]) {
    const arm = block(drone, 0x5a6070, -0.02, 0.02, -0.02, 0.02, 0.22, -0.22, 0.006); arm.position.set(x / 2, 0, z / 2); arm.rotation.y = Math.atan2(x, z);
    const r = new THREE.Group(); r.position.set(x, 0.05, z); drone.add(r);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })); disc.rotation.x = -PI / 2; r.add(disc);
    block(r, 0x23262d, -0.19, 0.19, -0.006, 0.006, 0.025, -0.025, 0.004); rotors.push(r);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), basic(z > 0 ? 0xff4a4a : 0x59c36a)); led.position.set(x, -0.03, z); drone.add(led); }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 4, 1, true), new THREE.MeshBasicMaterial({ color: 0x8fe0ff, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); cone.position.y = -1.15; cone.rotation.y = PI / 4; drone.add(cone); drone.userData.cone = cone; }
k.walker({ toon: { shirt: 0x3f6ea8, hair: 0x23262d, hat: { type: 'boater', color: 0xf0d78a, band: 0x8f2433 }, detail: ['collar'] }, cx: DX, z: -5.5, speed: 0.6, off: 10, dir: 1, span: 14 });
k.birds([[DX, 5.5, 3], [DX, 6.3, 9]], -9);

// partículas y signos
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.42));
const bang = k.glyph('!', '#ffd23a', 0.22), xMark = k.glyph('✗', '#ff4a4a', 2.2), xSmall = k.glyph('✗', '#ff4a4a', 0.6);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.9));
const sweat = k.glyph('💧', '#8fd0ff', 0.2);
const puffN = k.puffs(5), puffT = k.puffs(5), puffL = k.puffs(4);

// =====================================================================================
// POSES
// =====================================================================================
const head = { l: V(0, 0, 0), p: V(0, 0, 0), w1: V(0, 0, 0), w2: V(0, 0, 0), w3: V(0, 0, 0), r: V(0, 0, 0), a: V(0, 0, 0), pr: V(0, 0, 0), s: V(0, 0, 0) };
const camLook = (x, z = 0) => V(x + 0.2, 1.45, 9);
const hits = (t, list, d = 0.3) => { for (const h of list) if (t > h - d && t < h) return Math.sin(PI / 2 * (t - h + d) / d); return 0; };

function poseLlama(t) {
  const on = t < 0.95 || (t > T.solo - 0.3 && t < c[1] - 0.65); llama.g.visible = on; if (!on) return;
  const sur = T.colibri - 0.1;
  llama.g.rotation.y = -0.95 + 0.05 * Math.sin(t * 1.1);
  llama.g.position.y = hop(t, sur, 0.18, 0.45);
  llama.g.scale.set(1, settle(t, sur + 0.45, 0.12), 1);
  // la cabeza sigue al trazo que pasa y después mira a cámara
  llama.hd.rotation.set(0, t < sur ? 0.6 * Math.sin(t * 2.2) : t < T.solo ? -0.2 + 0.1 * Math.sin(t * 3) : 0.3 * Math.sin(t * 1.4), t < T.solo ? 0.15 : -0.35 * prog(t, T.solo, T.solo + 0.5));
  llama.ears.forEach((e, i) => { e.rotation.z = (t > sur && t < sur + 1 ? -0.5 : 0) + 0.15 * Math.sin(t * 5 + i * 2); });
  const big = t > sur && t < T.solo ? 1.35 : 1; llama.eyes.forEach(e => { e.scale.setScalar(big * (1 - 0.9 * blinkAt(t, 0.6))); });
  llama.mouth.scale.set(1, 1 + 2.5 * Math.max(0, Math.sin(t * 9)) * (t < sur ? 1 : 0), 1 + (t > sur && t < T.solo ? 0.6 : 0));
  llama.tail.position.y = 0.88 + 0.03 * Math.sin(t * 6);
  llama.legs.forEach((l, i) => { l.rotation.z = 0.04 * Math.sin(t * 2 + i); });
  llama.g.updateMatrixWorld(true); llama.hd.getWorldPosition(head.l);
}

function posePilot(t) {
  const on = t >= c[3] - 0.2 && t < c[4]; PL.visible = on; trail.forEach(m => { m.visible = false; }); if (!on) return;
  const px = planeX(t);
  PL.position.set(px, PY + 0.12 * Math.sin(t * 1.7), PZ); PL.rotation.set(0.1 * Math.sin(t * 1.25), 0, 0.04 * Math.sin(t * 1.9) - (t > 12 ? 0.1 : 0));
  PL.updateMatrixWorld(true);
  prop.userData.blades.rotation.x = t * 41;
  trail.forEach((m, i) => { const u = ((t * 1.6 + i / trail.length) % 1); m.visible = true; PL.localToWorld(m.position.set(-1.9 - 2.2 * u, 0.1 + 0.15 * u, 0.05 * Math.sin(i))); m.scale.setScalar(0.5 + 1.6 * u); m.material.opacity = 0.7 * (1 - u); });
  const look = t < T.anos ? V(px + 3, PY, PZ + 2) : t < T.nazca1 - 0.1 ? camLook(px - 0.2) : t < T.gigantes - 0.15 ? V(px + 1.2, 0, PZ + 4.5) : t < T.gigantes + 0.5 ? V(px + 0.4, PY + 0.4, PZ + 9) : V(px + 1.5, 0, PZ + 4);
  const point = t > T.gigantes - 0.1 && t < c[4];
  if (point) PL.localToWorld(hv.set(0.15, 0.55, 0.55));
  pilot.pose(alive({ x: -0.45, y: -0.37, crouch: 1.6, z: 0, face: PI / 2, squash: breathe(t), look, blink: blinkAt(t, 0.2),
    handL: point ? hv : null, wL: point ? win(t, T.gigantes - 0.1, c[4], 0.2) : 0, handR: null, wR: 0,
    y: -0.37 + hop(t, T.gigantes - 0.1, 0.12),
    ...moodAt(t, [[0, 'happy'], [T.nazca1 - 0.2, 'neutral'], [T.aparecen - 0.1, 'surprised'], [T.gigantes + 0.4, 'happy']]) }, t, 1));
  pilot.head.getWorldPosition(head.p);
}

// ----- obra -----
const CLR = T.claro - 0.35, upLook = (x, t) => t > T.claro - 0.6 && t < c[7] ? V(x, 6, 6.5) : camLook(x);
const zc = t => lerp(BEAK0, BEAK1, prog(t, T.sacan, CLR));
const PICK = 0.8;
function poseWorkers(t) {
  const on = t >= c[4] - 0.2 && t < c[7]; [w1, w2, w3].forEach(w => { w.root.visible = on; }); model.visible = hammer.visible = on; flyStones.forEach(s => { s.visible = false; }); cordL.visible = cordR.visible = on;
  if (!on) return;
  const leave = c[6] + 0.3;
  // W1: clava la estaca del fondo, después trae la cuerda hasta la estaca de adelante
  { let p;
    const h1 = T.estacas - 0.02, h2 = T.estacas + 0.36, walk0 = T.cuerdas, walk1 = T.cuerdas + 1.3, x = NX - 0.6, zW = BEAK0 - 0.38;
    if (t < walk0) { const r = hits(t, [h1, h2]);
      p = { x, z: zW, face: 0.3, crouch: 0.5, lean: 0.12, look: t < T.estacas - 0.6 ? camLook(x) : V(NX - 0.35, 0.35, BEAK0 + 0.5),
        handR: V(NX - 0.3, 0.52 + 0.28 * r, BEAK0 - 0.1), wR: t > T.estacas - 0.7 ? 1 : 0.4, handL: V(x - 0.2, 0.6, zW + 0.3), wL: 0.6,
        ...moodAt(t, [[0, 'neutral'], [T.estacas - 0.5, 'effort'], [h2 + 0.2, 'happy']]) };
    } else if (t < leave) { const u = prog(t, walk0, walk1), zz = lerp(zW, BEAK1 + 0.35, u);
      p = { x, z: zz, face: lerp(0.2, 0.5, u), walk: win(t, walk0, walk1 + 0.1, 0.12), phase: (zz - BEAK0) / 0.9, crouch: 0.1, look: u < 1 ? V(x + 0.25, 0.9, zz + 3) : upLook(x, t),
        handR: V(x + 0.3, 0.75, zz + 0.1), wR: 1, ...moodAt(t, [[0, 'neutral'], [walk1, 'happy'], [T.suelo, 'surprised'], [T.claro + 0.3, 'happy']]) };
    } else p = { ...go(t, leave, leave + 2.4, x, x - 6), mood: 'happy', z: BEAK1 + 0.35 };
    w1.pose(alive({ blink: blinkAt(t, 0.3), squash: breathe(t, 1), ...p }, t, 2)); w1.head.getWorldPosition(head.w1);
    if (t < walk0) { w1.hand(1, hammer.position); hammer.visible = true; } else hammer.visible = false;
    const sk = stakesN[0]; sk.position.y = t < h1 ? 0.14 : t < h2 ? 0.07 : 0;
  }
  // cuerdas
  stakeTop(stakesN[0], tmp); stakeTop(stakesN[2], tmp2);
  if (t < T.cuerdas) { cordL.visible = false; } else { cordL.visible = true; const u = prog(t, T.cuerdas, T.cuerdas + 1.3); if (u < 1) { w1.hand(1, hv); between(cordL, tmp, hv); } else between(cordL, tmp, tmp2); }
  stakeTop(stakesN[1], tmp); stakeTop(stakesN[3], tmp2); cordR.visible = true; between(cordR, tmp, tmp2);
  // W2: saca las piedras oscuras y las tira al montón
  { let p; const x = NX + 0.72;
    if (t < T.sacan - 0.2) p = { x, z: BEAK0 + 0.35, face: 0.25, look: t < T.estacas - 0.4 ? camLook(x) : head.w1, squash: breathe(t, 3), handL: talk(t, x, BEAK0 + 0.35, -1, 1), wL: t < T.estacas ? 0.7 : 0,
      ...moodAt(t, [[0, 'happy'], [c[5], 'neutral']]) };
    else if (t < leave) {
      const u = ((t - T.sacan) / PICK) % 1, bend = 0.5 - 0.5 * Math.cos(2 * PI * Math.min(u / 0.7, 1)), z = Math.min(zc(t) + 0.3, BEAK1 + 0.3), working = t < CLR;
      p = { x, z, face: -0.15, crouch: working ? 0.8 * bend : 0, lean: working ? 0.12 * bend : 0, squash: breathe(t, 3),
        look: working ? (u < 0.6 ? V(x - 0.15, 0.8, z + 3) : pileLook) : upLook(x, t),
        handR: working ? (u < 0.7 ? V(NX + 0.25, 0.08 + 0.9 * (1 - bend), z - 0.15) : V(x + 0.3, 1.2, z)) : V(x + 0.3, 1.4, z + 0.2), wR: 1,
        handL: V(x - 0.25, 0.75, z + 0.25), wL: 0.5, ...moodAt(t, [[0, 'effort'], [T.claro, 'surprised'], [T.claro + 0.5, 'happy']]) };
      // piedra que vuela al montón
      if (working && t >= T.sacan) { const n = Math.floor((t - T.sacan) / PICK), t0 = T.sacan + n * PICK + PICK * 0.7, uu = (t - t0) / 0.38;
        if (uu > 0 && uu < 1) { const s = flyStones[n % 3]; s.visible = true; const zz = Math.min(zc(t0) + 0.3, BEAK1 + 0.3); s.position.set(lerp(x + 0.3, PILE.x, uu), lerp(1.2, 0.35, uu) + 0.9 * Math.sin(PI * uu), lerp(zz, PILE.z, uu)); s.rotation.set(t * 9, t * 7, 0); }
        else if (u < 0.7 && u > 0.35) { const s = flyStones[(n + 1) % 3]; s.visible = true; w2.hand(1, s.position); } }
    } else p = { ...go(t, leave, leave + 2.4, x, x + 6), mood: 'happy', z: BEAK1 + 0.3 };
    w2.pose(alive({ blink: blinkAt(t, 1.1), ...p }, t, 4)); w2.head.getWorldPosition(head.w2);
  }
  // W3: el que tiene el dibujo a escala y dirige
  { let p; const x = NX - 1.5, z = -1.0;
    if (t < leave) p = { x, z, face: 0.45, squash: breathe(t, 5), y: hop(t, T.pueblo - 0.1, 0.12),
      look: t < T.estacas - 0.3 || (t > T.claro - 0.6 && t < leave) ? upLook(x, t) : t < T.sacan ? head.w1 : head.w2,
      handL: V(x - 0.02, 0.84, z + 0.4), wL: 1, handR: t > T.sacan && t < T.claro ? talk(t, x, z, 1, 2) : V(x + 0.36, 0.86, z + 0.36), wR: 1,
      ...moodAt(t, [[0, 'happy'], [T.hace, 'neutral'], [T.sacan, 'sly'], [T.claro, 'happy']]) };
    else p = { ...go(t, leave + 0.3, leave + 2.6, x, x - 6), mood: 'happy', z };
    w3.pose(alive({ blink: blinkAt(t, 0.8), ...p }, t, 6)); w3.head.getWorldPosition(head.w3);
    model.visible = t < leave + 0.2; w3.hand(0, tmp); w3.hand(1, tmp2); model.position.copy(tmp).lerp(tmp2, 0.5).add(tmp3.set(0, 0.04, 0.06)); model.rotation.set(-0.5, 0.35, 0.03 * Math.sin(t * 2));
  }
  // piedras del pico y el montón
  const front = zc(t); stoneShow(beakStones, s => s[1] > front - 0.02 || t < T.sacan);
  beakStrip.scale.y = Math.max(front - BEAK0, 0.0001); beakStrip.visible = t > T.sacan;
  pileShow(0.25 + 0.75 * prog(t, T.sacan, CLR));
}

// ----- María Reiche -----
const reX = t => t < RW0 ? RX + 2.05 : t < T.barre - 0.15 ? lerp(RX + 2.05, RX - 0.45, prog(t, RW0, RW1)) : lerp(RX - 0.45, RX + 0.35, prog(t, T.barre, c[8]));
function poseReiche(t) {
  const on = t >= c[7] - 0.2 && t < c[9]; reiche.root.visible = reel.visible = tape.visible = stakeR.visible = on; broom.visible = broomStick.visible = false; if (!on) return;
  const x = reX(t), z = 0.18, sweeping = t > T.barre - 0.15 && t < c[8] + 0.3, measuring = t < T.barre - 0.15;
  let p;
  if (measuring) {
    const walking = t > RW0 && t < RW1;
    p = { x, z, face: lerp(0.35, -0.55, win(t, RW0 - 0.05, RW1 + 0.05, 0.25)), walk: win(t, RW0, RW1 + 0.1, 0.12), phase: -(x - RX) / 0.6, stride: 0.3, look: walking ? V(x - 0.7, 1.1, 4) : camLook(x),
      handR: V(x + 0.3, 0.95, z + 0.35), wR: 1, handL: walking ? V(x + 0.38, 1.0, z + 0.3) : talk(t, x, z, -1, 2), wL: walking ? 0.6 : 0.8, squash: breathe(t, 2),
      ...moodAt(t, [[0, 'happy'], [T.medir - 0.3, 'neutral'], [RW1, 'happy']]) };
  } else if (sweeping) {
    const sw = Math.sin((t - T.barre) * 6.5), bx = x + 0.15 + 0.28 * sw;
    p = { x, z, face: 0.25 + 0.1 * sw, lean: 0.12, squash: breathe(t, 2), look: t < T.cuida - 0.2 ? V(bx, 0.75, 3) : camLook(x),
      handL: V(x + 0.08 + 0.08 * sw, 0.9, z + 0.34), wL: 1, handR: V(x + 0.12 + 0.16 * sw, 0.66, z + 0.42), wR: 1,
      ...moodAt(t, [[0, 'effort'], [T.cuida - 0.2, 'happy']]) };
    broomStick.visible = broom.visible = true;
    tmp.set(x + 0.08 + 0.08 * sw, 0.98, z + 0.32); tmp2.set(bx, 0.16, 0.62);
    between(broomStick, tmp, tmp2); broom.position.copy(tmp2).setY(0.13); broom.rotation.z = -0.5 * sw; broom.rotation.x = 0.3;
    if (t < c[8]) { const n = Math.floor((t - T.barre) / 0.48), t0 = T.barre + n * 0.48; (n % 2 ? dustA : dustB)(t, t0, bx, 0.62, sw > 0 ? 1 : -1, 0.05); }
  } else {
    p = { x, z, face: 0.3, squash: breathe(t, 2), look: t < T.nadie7 - 0.3 ? V(RX + 3.4, 0, -5.2) : camLook(x), tilt: 0.15,
      handR: V(x + 0.22, 1.72, z + 0.1), wR: win(t, c[8] + 0.3, END, 0.3), handL: V(x - 0.3, 0.9, z + 0.3), wL: 0.6,
      ...moodAt(t, [[0, 'happy'], [c[8] + 0.2, 'worried'], [T.nadie7, 'surprised'], [T.nadie7 + 0.5, 'worried']]) };
    broomStick.visible = broom.visible = true; tmp.set(x - 0.3, 0.95, z + 0.32); tmp2.set(x - 0.42, 0.16, z + 0.5); between(broomStick, tmp, tmp2); broom.position.copy(tmp2).setY(0.13); broom.rotation.set(0.2, 0, 0.15);
  }
  reiche.pose(alive({ blink: blinkAt(t, 0.9), ...p }, t, 3)); reiche.head.getWorldPosition(head.r);
  reicheHair.color.copy(HAIR0).lerp(HAIR1, prog(t, T.cuida - 0.1, T.cincuenta + 0.6));
  // cinta métrica: de la estaca a la mano (o tirada en el piso cuando barre)
  stakeTop(stakeR, tmp); tmp.y = 0.05;
  if (measuring) { reiche.hand(1, reel.position); reel.rotation.set(0, 0.3, t * (t > RW0 && t < RW1 ? 8 : 0)); between(tape, tmp, reel.position, XAX); tape.material.map.repeat.set(Math.max(tape.scale.x, 0.1) * 2, 1); }
  else { reel.position.set(RX - 0.35, 0.08, 0.66); reel.rotation.set(PI / 2, 0, 0); between(tape, tmp, reel.position, XAX); tape.material.map.repeat.set(tape.scale.x * 2, 1); }
}

// ----- noche -----
const procZ = t => lerp(-7.5, -1.55, prog(t, T.caminos - 0.35, c[10] + 0.5));
function poseNight(t) {
  const on = t >= c[9] - 0.2 && t < c[11]; [astro, priest, pa, pb].forEach(w => { w.root.visible = on; }); pot.visible = on; ufo.visible = false; hammerT.visible = false; cordT.visible = false; stakesT.forEach(s => { s.visible = false; });
  if (!on) return;
  // astrónomo: señala la línea que va al sol
  { const x = TX - 1.25, z = 0.6, pointing = t > T.calendario - 0.3 && t < T.rituales;
    astro.pose(alive({ x, z, face: 0.35, squash: breathe(t, 1), y: hop(t, T.calendario - 0.25, 0.12),
      look: t > c[10] && t < T.grupo ? V(TX - 0.6, 3.6, -0.2) : t > T.grupo ? V(TX - 0.3, 0.6, 0.2) : camLook(x),
      handR: pointing ? V(x + 0.45, 1.5, z - 0.3) : t > c[10] && t < T.grupo ? V(x + 0.3, 1.5, z + 0.2) : talk(t, x, z, 1, 1), wR: pointing ? 1 : 0.7, handL: t > T.extra && t < T.no9 ? V(x - 0.25, 1.48, z + 0.25) : null, wL: t > T.extra && t < T.no9 ? 1 : 0,
      blink: blinkAt(t, 0.4), ...moodAt(t, [[0, 'happy'], [T.rituales, 'neutral'], [c[10], 'surprised'], [T.grupo, 'happy']]) }, t, 2));
    astro.head.getWorldPosition(head.a); }
  // sacerdote: levanta la vasija para pedir agua
  { const x = TX + 1.35, z = 0.5, raise = prog(t, T.rituales - 0.15, T.rituales + 0.3) * (1 - prog(t, T.caminos + 0.4, T.caminos + 0.8));
    priest.pose(alive({ x, z, face: -0.35, squash: breathe(t, 4), look: raise > 0.5 ? V(x - 0.3, 2.6, z + 2.5) : t > c[10] && t < T.grupo ? V(TX + 0.6, 3.6, -0.3) : camLook(x - 0.4),
      handL: V(x + lerp(-0.16, 0.3, raise), lerp(0.8, 1.85, raise), z + 0.3), handR: V(x + lerp(0.16, 0.58, raise), lerp(0.8, 1.75, raise), z + 0.3), wL: 1, wR: 1,
      blink: blinkAt(t, 1.4), ...moodAt(t, [[0, 'neutral'], [T.rituales, 'happy'], [c[10], 'surprised'], [T.no9 + 0.2, 'happy']]) }, t, 5));
    priest.head.getWorldPosition(head.pr); priest.hand(0, tmp); priest.hand(1, tmp2); pot.position.copy(tmp).lerp(tmp2, 0.5).add(tmp3.set(0, 0.12, 0.05)); pot.rotation.z = 0.08 * Math.sin(t * 3); }
  // procesión por la línea; después clavan estacas y tiran la cuerda
  const staking = t > T.grupo - 0.2;
  [[pa, TX - 0.62, 0], [pb, TX + 0.62, 1]].forEach(([w, x, i]) => {
    let p;
    if (!staking) { const z = procZ(t) - i * 0.05, moving = t > T.caminos - 0.35 && t < c[10] + 0.55;
      p = { x, z, face: 0, walk: moving ? win(t, T.caminos - 0.35, c[10] + 0.6, 0.12) : 0, phase: (z + 7.5) / 0.9, look: t > c[10] ? V(x, 3.6, -0.9) : V(x, 1.4, 9), squash: breathe(t, 6 + i),
        handL: V(x - 0.12, 1.0, z + 0.3), handR: V(x + 0.12, 1.0, z + 0.3), wL: 0.8, wR: 0.8, ...moodAt(t, [[0, 'neutral'], [c[10] + 0.1, 'surprised'], [T.no9 + 0.2, 'neutral']]) };
    } else {
      const sx = i ? TX + 0.9 : TX - 0.9, r = i ? 0 : hits(t, [T.grupo + 0.3, T.grupo + 0.7, T.herramientas + 0.3]);
      p = { x, z: -1.55, face: i ? -0.45 : 0.45, crouch: 0.6, lean: 0.15, squash: breathe(t, 6 + i), look: i ? V(TX - 0.3, 0.55, 0.2) : V(sx + 0.2, 0.55, 0.1),
        handR: i ? V(x - 0.2, 0.6, -1.2) : V(sx + 0.05, 0.6 + 0.4 * r, -0.95), wR: 1, handL: V(x + (i ? -0.1 : 0.15), 0.55, -1.2), wL: 0.6,
        ...moodAt(t, [[0, 'effort'], [T.herramientas + 0.6, 'happy']]) };
    }
    w.pose(alive({ blink: blinkAt(t, 0.5 + i), ...p }, t, 7 + i));
  });
  if (staking) { stakesT.forEach((s, i) => { s.visible = true; s.scale.setScalar(Math.max(back(lin(t, T.grupo - 0.2, T.grupo + 0.1)), 0.001)); s.position.y = i ? 0 : (t < T.grupo + 0.3 ? 0.12 : t < T.grupo + 0.7 ? 0.06 : 0); });
    pa.hand(1, hammerT.position); hammerT.visible = true;
    const u = prog(t, T.herramientas, T.herramientas + 0.7); stakeTop(stakesT[0], tmp); stakeTop(stakesT[1], tmp2); if (u > 0) { cordT.visible = true; hv.copy(tmp).lerp(tmp2, u); between(cordT, tmp, hv); } }
  // plato volador
  if (t > T.extra - 0.15 && t < T.no9 + 1.2) { ufo.visible = true; const s = back(lin(t, T.extra - 0.15, T.extra + 0.25)), gone = prog(t, T.no9 + 0.25, T.no9 + 0.85);
    ufo.scale.setScalar(Math.max(s, 0.001)); ufo.position.set(lerp(TX, TX + 12, gone), 3.3 + 0.12 * Math.sin(t * 3) + 8 * gone * gone, -2.6 - 6 * gone); ufo.rotation.set(0.15 * Math.sin(t * 2), t * 2, -0.3 * gone);
    ufo.userData.beam.visible = gone < 0.05; ufo.userData.beam.material.opacity = 0.18 + 0.06 * Math.sin(t * 9);
    ufoLights.forEach((l, i) => { l.visible = Math.sin(t * 10 + i * 0.8) > -0.3; }); }
}

// ----- 2024 -----
function pose2024(t) {
  const on = t >= c[11] - 0.2 && t < c[12]; scientist.root.visible = drone.visible = remote.visible = on; if (!on) return;
  const x = DX - 0.95, z = 0.6, dx = droneX(t);
  drone.position.set(dx, 2.25 + 0.08 * Math.sin(t * 2.3), lerp(1.4, -1.35, prog(t, T.artificial - 0.2, T.aparecen10 - 0.3))); drone.rotation.set(0.06 * Math.sin(t * 1.7), 0, -0.12 + 0.04 * Math.sin(t * 2.1));
  rotors.forEach((r, i) => { r.rotation.y = t * (30 + i * 3); });
  drone.userData.cone.visible = t > T.artificial;
  const found = DPOP.filter(p => t > p).length;
  scientist.pose(alive({ x, z, face: 0.3, squash: settle(t, T.tres, 0.14) * breathe(t, 2), y: hop(t, T.tres - 0.05, 0.15),
    look: t < T.drones + 0.1 ? camLook(x) : t < T.artificial ? drone.position : t < T.aparecen10 ? V(DX - 2.05, 0.95, -0.1) : t < T.tres - 0.1 ? V(newFigs[Math.min(found, 2)].x, 0, newFigs[Math.min(found, 2)].z) : camLook(x),
    handL: V(x + 0.05, 1.0, z + 0.38), handR: t > T.tres ? V(x + 0.35, 1.6, z + 0.2) : V(x + 0.2, 1.0, z + 0.38), wL: 1, wR: 1,
    blink: blinkAt(t, 0.6), ...moodAt(t, [[0, 'happy'], [T.drones, 'neutral'], [DPOP[0], 'surprised'], [T.tres, 'happy']]) }, t, 3));
  scientist.head.getWorldPosition(head.s);
  scientist.hand(0, remote.position); remote.position.y += 0.02; remote.rotation.set(-0.5, 0.3, 0);
  if (t > T.tres) { remote.position.copy(scientist.hand(0, hv)); }
  newFigs.forEach((f, i) => { f.mat.opacity = lerp(0.32, 1, prog(t, DPOP[i], DPOP[i] + 0.3)); const s = t > DPOP[i] ? back(lin(t, DPOP[i], DPOP[i] + 0.3)) : 0; boxes[i].visible = s > 0.01; boxes[i].scale.setScalar(Math.max(s, 0.001)); });
  drawScreen(found, t);
}

// =====================================================================================
// CUADRO
// =====================================================================================
const SEC = t => t < c[4] ? 'A' : t < c[7] ? 'N' : t < c[9] ? 'R' : t < c[11] ? 'T' : t < c[12] ? 'D' : 'A';
const LIGHT = { A: [0xffd2a0, 1.5, 1.5], N: [0xffc890, 1.6, 1.45], R: [0xffb080, 1.5, 1.4], T: [0x8a96ff, 0.75, 1.05], D: [0xfff0d6, 1.8, 1.6] };
let counterTag = null;
function frame(t) {
  const sec = SEC(t); scene.background = skyTex[sec]; const [lc, li, la] = LIGHT[sec]; k.light.sun.color.set(lc); k.light.sun.intensity = li; amb.intensity = la;
  poseLlama(t); posePilot(t); poseWorkers(t); poseReiche(t); poseNight(t); pose2024(t);
  flames.forEach(f => { const fl = 0.86 + 0.1 * Math.sin(t * 17 + f.k) + 0.06 * Math.sin(t * 29 + f.k * 2);
    f.fo.scale.set(1, fl, 1); f.fi.scale.set(1, 0.9 + 0.2 * Math.sin(t * 23 + f.k), 1); f.g.rotation.z = 0.06 * Math.sin(t * 7 + f.k); f.gl.material.opacity = 0.45 + 0.15 * fl; if (f.pl) f.pl.intensity = f.base * fl; });
  stars.forEach(s => s.scale.setScalar((0.7 + 0.3 * Math.sin(t * 3 + s.userData.tw)) * (0.4 + 0.6 * prog(t, T.calendario + 0.5, T.calendario + 1.5))));
  // ---- aire: figuras que se dibujan ----
  colibri.draw(prog(t, -4.5, 3.7));
  mono.draw(prog(t, T.mono - 0.4, T.mono + 0.6)); arana.draw(prog(t, T.arana - 0.3, T.arana + 0.5));
  const glowC = 1 + 0.45 * win(t, T.aparecen - 0.1, c[4], 0.2) * (0.6 + 0.4 * Math.sin(t * 9)); colibri.mat.color.setScalar(glowC);
  lines.forEach((l, i) => l.set(t < c[12] ? prog(t, T.lineas - 0.1 + i * 0.14, T.rectas + 0.55 + i * 0.14) : 1));
  trap.visible = t > T.rectas || t > c[12]; trap.scale.setScalar(Math.max(back(lin(t, T.rectas + 0.2, T.rectas + 0.6)), 0.001));
  // chispa en la punta del trazo
  const drawing = t < 3.7 ? colibri : t > T.mono - 0.4 && t < T.mono + 0.6 ? mono : t > T.arana - 0.3 && t < T.arana + 0.5 ? arana : null;
  if (drawing && t > 0.02) { drawing.tipW(tmp); k.glyphAt(drawing === colibri && t < 2.6 ? sparkle : sparkle2, tmp, 0, 0.25, 0.8 + 0.3 * Math.sin(t * 20), t * 5); (drawing === colibri && t < 2.6 ? sparkle2 : sparkle).visible = false; }
  else { sparkle.visible = sparkle2.visible = false; }
  wisps.forEach((w, i) => { const u = ((t * 2.2 + i * 6) % 26); w.position.x = AX + 12 - u; w.position.y = w.userData.y; w.visible = t > c[3] - 0.2 && t < c[4]; });
  shrubs.forEach((s, i) => { s.rotation.z = 0.04 * Math.sin(t * 1.6 + i); });
  // figuras escondidas del final
  hidden.forEach((f, i) => { f.mesh.visible = t > c[12]; const u = prog(t, c[12] + 0.2 + i * 0.18, c[12] + 1.3 + i * 0.18); f.mat.opacity = 0.85 * Math.min(1, u * 3); f.draw(u); });
  qHidden.forEach((q, i) => { const f = hidden[i]; k.glyphAt(q, tmp.set(f.x, 1.2 + 0.2 * Math.sin(t * 3 + i), f.z), 0, 0, t > c[12] ? popIn(t, T.cuantas - 0.2 + i * 0.12, END + 3) : 0, 0.2 * Math.sin(t * 2 + i)); });
  qF.forEach((q, i) => k.glyphAt(q, tmp.set(AX + [0, -14, 12.5][i], 0.6, [-3.2, -5, -4][i]), 0, 0.4 * Math.sin(t * 3 + i), t >= T.como3 && t < c[3] ? popIn(t, T.como3 + 0.05 + i * 0.2, c[3]) : 0, 0.15 * Math.sin(t * 2 + i)));
  // ---- obra: el sol sube rápido (pasa el tiempo) ----
  sunN.position.y = lerp(0.9, 1.6, prog(t, c[4], c[6])) + 6 * prog(t, c[6], c[7]); sunN.position.x = NX + 4 - 3 * prog(t, c[6], c[7]);
  cloudN.position.x = NX - 9 + 18 * prog(t, c[6] - 0.2, c[7]) + 0.2 * t;
  // ---- Reiche: el sol baja ----
  sunR.position.y = lerp(2.4, 0.6, prog(t, c[7], c[9]));
  // ---- noche: el sol se pone justo al final de la línea; nube y lluvia ----
  sunT.position.y = lerp(2.8, -1.0, prog(t, T.calendario - 0.3, T.calendario + 1.6));
  const rc = t > T.agua - 0.15 && t < T.caminos ? popIn(t, T.agua - 0.15, T.caminos) : 0; rainCloud.visible = rc > 0.01; rainCloud.scale.setScalar(Math.max(rc, 0.001) * 0.9); rainCloud.position.x = TX + 1.65 + 0.1 * Math.sin(t * 2);
  drops.forEach((d, i) => { const u = (t * 1.6 + i / drops.length) % 1; d.visible = rc > 0.5 && t > T.agua - 0.2; d.position.set(TX + 1.65 + ((i * 37) % 14 - 7) * 0.08, 2.7 - 0.8 * u, -0.3 + ((i * 17) % 5 - 2) * 0.08); });
  // ---- signos ----
  k.glyphAt(bang, head.p, 0.3, 0.12, t >= T.aparecen - 0.2 && t < c[4] ? popIn(t, T.aparecen - 0.1, c[4]) : 0, 0.1 * Math.sin(t * 8));
  const qAt = t < c[1] ? tmp2.copy(head.l).add(tmp3.set(-0.15, 0.1, 0)) : t < c[9] ? head.r : head.a;
  const qOn = (t < c[1] ? popIn(t, T.solo, c[1]) : 0) + (t >= c[8] && t < c[9] ? popIn(t, T.para - 0.1, c[9]) : 0);
  const ql = t < c[1], qr = t > T.nadie7 - 0.15 && t < c[9];
  qMarks.forEach((m, i) => k.glyphAt(m, qAt, ql ? [-0.38, 0.4, 0][i] : [-0.42, 0, 0.42][i] * (qr ? 0.72 : 1), (ql ? [0.02, 0.12, 0][i] : (qr ? 0.4 : 0.5) + [0, 0.08, 0][i]) + 0.04 * Math.sin(t * 5 + i), Math.max(qOn, 0) * (ql ? (i < 2 ? 0.5 : 0) : qr ? 0.6 : 1), 0.15 * Math.sin(t * 4 + i)));
  k.glyphAt(xMark, ufo.position, 0, 0, t > T.no9 - 0.1 && t < T.no9 + 0.9 ? popIn(t, T.no9 - 0.1, T.no9 + 0.9) : 0, -0.1);
  sparks.forEach((m, i) => { let on = 0, base = tmp;
    if (t > T.claro - 0.2 && t < c[6]) { on = popIn(t, T.claro - 0.1, c[6]); base.set(NX + [-0.2, 0.2, 0, -0.15, 0.15, 0][i], 0.25, lerp(BEAK0, BEAK1, i / 5)); }
    else if (t > T.tres - 0.1 && t < c[12]) { on = 0.6 * popIn(t, T.tres - 0.1, c[12]); base.copy(head.s).add(tmp3.set([-0.45, 0.45, -0.38, 0.4, 0, 0.1][i], [0.4, 0.42, -0.1, -0.15, 0.62, 0.7][i], 0)); }
    else if (t > T.cuida && t < c[8]) { on = 0.45 * popIn(t, T.cincuenta - 0.2, c[8]); base.copy(head.r).add(tmp3.set([-0.25, 0.25, -0.18, 0.2, -0.27, 0.27][i], [-0.3, -0.28, -0.44, -0.42, -0.36, -0.34][i], 0)); }
    k.glyphAt(m, base, 0, 0, on * (0.4 + 0.25 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
  puffN(t, stakeTime(t), NX - 0.3, BEAK0 - 0.1, 1); puffT(t, T.grupo + 0.3, TX - 0.9, -0.95, 1); puffL(t, T.colibri - 0.1 + 0.45, llama.g.position.x, llama.g.position.z, -1);
  if (counterTag) { const n = Math.round(303 * prog(t, T.tres - 0.1, T.nuevas)); counterTag.el.textContent = `${n} figuras nuevas`; }
}
const stakeTime = t => t < T.estacas + 0.3 ? T.estacas - 0.02 : T.estacas + 0.36;

// =====================================================================================
// CÁMARA
// =====================================================================================
const pX = t => planeX(t), ph = t => pilotHead(t);
const mid = (a, b) => planeX((a + b) / 2);
const rx = t => reX(t);
k.shots([
  // cuadro 0: el colibrí gigante dibujándose visto desde el aire; zooms de un tirón; la llama lo mira; sube
  { t: 0, pos: [AX + 0.5, 18, 12.5], look: [AX, 0, -1.6] },
  { t: 0.9, pos: [AX - 3.2, 6.5, 3.2], look: [AX - 3.0, 0, -3.0] },
  { t: 1.75, pos: [AX + 2, 6, 0], look: [AX, 0, -4] },
  { t: T.solo - 0.15, pos: [AX + 3.6, 2.2, 10.2], look: [AX + 1.9, 0.9, 2.0] },
  { t: c[1] - 0.7, pos: [AX + 0.6, 21, 14.5], look: [AX, 0, -1.6] },
  // no está solo: mono, araña, líneas
  { t: c[1] + 0.55, pos: [AX + 4, 15, 10], look: [AX + 1, 0, -2] },
  { t: T.mono - 0.4, pos: [AX - 15.2, 18, 6.5], look: [AX - 15.2, 0, -6.3] },
  { t: T.arana - 0.3, pos: [AX + 12.5, 18, 8.5], look: [AX + 12.5, 0, -4.2] },
  { t: T.lineas - 0.1, pos: [AX + 2, 36, 22], look: [AX, 0, -7] },
  { t: T.rectas + 0.2, pos: [AX + 9, 3.2, 7], look: [AX - 8, 0, -14] },
  // ¿quién?, ¿cómo?
  { t: c[2], pos: [AX + 7, 9, 8], look: [AX + 1, 0, -3] },
  { t: T.como3 - 0.1, pos: [AX + 1, 26, 17], look: [AX, 0, -3] },
  { t: c[3] - 0.15, pos: [AX, 34, 24], look: [AX, 0, -2], glide: true },
  // el avioncito
  { t: c[3] + 0.05, pos: [AX - 7.5, 7.6, 3.5], look: [AX - 11.5, 5, -4.5] },
  { t: T.aviones - 0.1, pos: [pX(T.aviones - 0.1) + 1.4, 5.6, PZ + 3.4], look: [pX(T.aviones - 0.1) - 0.2, PY, PZ] },
  { t: T.nazca1 - 0.15, pos: [pX(T.nazca1 - 0.15) + 1.4, 5.6, PZ + 3.4], look: [pX(T.nazca1 - 0.15) - 0.2, PY, PZ], glide: true },
  { t: T.nazca1 - 0.1, pos: [pX(T.nazca1 - 0.1) + 0.5, PY + 0.75, PZ + 1.9], look: [pX(T.nazca1 - 0.1) - 0.27, PY + 0.4, PZ] },
  { t: T.desde - 0.15, pos: [pX(T.desde - 0.15) + 0.5, PY + 0.75, PZ + 1.9], look: [pX(T.desde - 0.15) - 0.27, PY + 0.4, PZ], glide: true },
  { t: T.desde - 0.1, pos: [AX - 2.2, 16, 10], look: [AX - 1.6, 0.5, -2.5] },
  { t: T.gigantes - 0.15, pos: [pX(T.gigantes - 0.15) + 0.5, PY + 0.7, PZ + 1.8], look: [pX(T.gigantes - 0.15) - 0.2, PY + 0.35, PZ] },
  { t: T.gigantes + 0.25, pos: [pX(T.gigantes + 0.25) + 0.5, PY + 0.7, PZ + 1.8], look: [pX(T.gigantes + 0.25) - 0.2, PY + 0.35, PZ], glide: true },
  { t: T.gigantes + 0.5, pos: [pX(T.gigantes + 0.5) + 0.5, PY + 0.7, PZ + 1.8], look: [pX(T.gigantes + 0.5) - 0.2, PY + 0.35, PZ], glide: true },
  { t: c[4] - 0.05, pos: [pX(c[4] - 0.05) + 0.5, PY + 0.7, PZ + 1.8], look: [pX(c[4] - 0.05) - 0.2, PY + 0.35, PZ], glide: true },
  // la obra, hace 2.000 años
  { t: c[4], pos: [NX - 0.4, 2.5, 8.2], look: [NX - 0.4, 0.9, -1.6], cut: true },
  { t: T.pueblo - 0.1, pos: [NX - 0.55, 1.5, 1.7], look: [NX - 1.55, 1.3, -1.0] },
  { t: T.hace - 0.1, pos: [NX - 0.45, 3.6, 7.4], look: [NX - 0.45, 0.4, -1.8] },
  { t: c[5], pos: [NX + 0.72, 1.45, 0.2], look: [NX + 0.72, 1.3, BEAK0 + 0.35] },
  { t: T.estacas - 0.15, pos: [NX - 0.4, 1.4, -0.3], look: [NX - 0.42, 0.75, -3.4] },
  { t: T.cuerdas - 0.1, pos: [NX - 0.55, 2.6, 7.6], look: [NX - 0.5, 0.85, -1.6] },
  { t: T.sacan - 0.15, pos: [NX + 0.75, 1.35, 2.2], look: [NX + 0.85, 0.65, -2.6] },
  { t: T.oscuras - 0.1, pos: [NX + 0.8, 1.5, 3.6], look: [NX + 0.9, 0.6, -1.2], glide: true },
  { t: T.claro - 0.55, pos: [NX - 0.3, 8.5, 6.5], look: [NX - 0.3, 0, -1.3] },
  { t: c[6], pos: [NX + 0.2, 7.5, 6.5], look: [NX, 0, 0.3] },
  { t: T.siguen - 0.15, pos: [NX, 26, 16.5], look: [NX, 0, 1.4], glide: true },
  { t: T.raro - 0.25, pos: [NX + 0.5, 13, 12], look: [NX, 0, -0.5], glide: true },
  // María Reiche
  { t: c[7], pos: [RX + 2.05, 1.44, 2.2], look: [RX + 2.05, 1.4, 0.18], cut: true },
  ...[RW0, (RW0 + RW1) / 2, RW1].map(tt => ({ t: tt, pos: [rx(tt) + 0.3, 1.55, 4.4], look: [rx(tt) + 0.3, 1.0, -0.2], glide: true })),
  { t: T.barre - 0.1, pos: [RX - 0.2, 1.3, 4.1], look: [RX - 0.15, 0.85, 0.3] },
  { t: T.cuida - 0.15, pos: [rx(T.cuida + 0.6), 1.46, 2.7], look: [rx(T.cuida + 0.6), 1.42, 0.18] },
  { t: c[8], pos: [RX + 1.0, 11, 8.0], look: [RX + 1.2, 0, -3.0] },
  { t: T.nadie7 - 0.1, pos: [RX + 0.35, 1.7, 2.6], look: [RX + 0.35, 1.65, 0.18] },
  // noche de teorías
  { t: c[9], pos: [TX - 1.25, 1.45, 3.4], look: [TX - 1.2, 1.3, 0.6], cut: true },
  { t: T.calendario - 0.1, pos: [TX - 0.75, 1.5, 6.0], look: [TX - 0.55, 1.2, -12] },
  { t: T.rituales - 0.2, pos: [TX + 1.2, 1.9, 3.9], look: [TX + 1.35, 1.8, 0.5] },
  { t: T.agua - 0.15, pos: [TX + 1.45, 2.4, 6.6], look: [TX + 1.45, 2.5, 0] },
  { t: T.caminos - 0.15, pos: [TX - 0.1, 1.7, 4.4], look: [TX - 0.1, 0.9, -3.5] },
  { t: c[10], pos: [TX, 2.1, 5.6], look: [TX, 2.6, -2.2] },
  { t: T.no9 - 0.05, pos: [TX - 0.05, 2.8, 10.5], look: [TX - 0.05, 2.4, -2.4] },
  { t: T.grupo + 0.05, pos: [TX, 1.25, 4.6], look: [TX, 0.8, -1.4] },
  { t: T.herramientas + 0.1, pos: [TX - 0.62, 1.1, 1.9], look: [TX - 0.62, 1.05, -1.55] },
  // 2024
  { t: c[11], pos: [DX - 0.95, 1.45, 3.4], look: [DX - 0.9, 1.3, 0.6], cut: true },
  { t: T.drones - 0.15, pos: [DX - 0.8, 1.7, 4.6], look: [DX - 0.88, 2.0, 0.6] },
  { t: T.artificial - 0.1, pos: [DX - 1.95, 1.5, 1.3], look: [DX - 2.05, 0.95, -0.12] },
  { t: T.aparecen10 - 0.25, pos: [DX + 1.1, 6.2, 3.8], look: [DX + 1.0, 0, -1.4] },
  { t: T.nuevas - 0.3, pos: [DX - 0.55, 2.4, 6.6], look: [DX - 0.35, 0.8, -1.0] },
  // final: todo el desierto, con figuras escondidas
  { t: c[12], pos: [AX, 46, 31], look: [AX, 0, -2], cut: true },
  { t: T.escondidas - 0.1, pos: [AX, 39, 26], look: [AX, 0, -2] },
]);
k.follow(t => t < c[1] ? llama.g.position : t < c[3] ? colibri.mesh.position : t < c[4] ? head.p : t < c[7] ? head.w2 : t < c[9] ? head.r : t < c[11] ? head.a : t < c[12] ? head.s : colibri.mesh.position);

// =====================================================================================
// CARTELES
// =====================================================================================
const atv = (v, dy) => () => tmp2.copy(v).setY(v.y + dy);
tag({ text: 'Nazca, Perú', big: true, off: BIG, from: -0.4, to: T.cien - 0.15 });
tag({ text: 'Casi 100 metros', big: true, off: BIG, from: T.cien - 0.05, to: T.solo - 0.1 });
tag({ text: 'Desde el cielo', big: true, off: BIG, from: T.cielo - 0.1, to: c[1] });
tag({ text: 'Años 30', big: true, off: BIG, from: c[3] + 0.1, to: T.aviones + 0.9 });
tag({ text: 'Piloto', at: atv(head.p, 0.16), off: [170, -150], from: T.nazca1, to: T.desde - 0.15 });
tag({ text: '¡Dibujos gigantes!', big: true, off: BIG, from: T.gigantes - 0.1, to: c[4] });
tag({ text: 'Colibrí', at: () => colibri.pt(50, 40, tmp2), off: [120, -260], from: c[1] + 0.1, to: T.mono - 0.15 });
tag({ text: 'Mono', at: () => mono.pt(38, 12, tmp2), off: [150, -220], from: T.mono, to: T.arana - 0.1 });
tag({ text: 'Araña', at: () => arana.pt(50, 50, tmp2), off: [-120, -300], from: T.arana + 0.05, to: T.lineas - 0.02 });
tag({ text: 'Líneas de km', big: true, off: BIG, from: T.lineas, to: c[2] });
tag({ text: '¿Quién?', big: true, off: BIG, from: c[2] + 0.05, to: T.como3 - 0.1 });
tag({ text: '¿Cómo?', big: true, off: BIG, from: T.como3 - 0.05, to: T.nadie3 - 0.05 });
tag({ text: 'Nadie podía verlos', big: true, off: BIG, from: T.nadie3, to: c[3] });
tag({ text: 'Pueblo nazca', at: atv(head.w3, 0.42), off: [150, -170], from: T.pueblo, to: T.hace - 0.15 });
tag({ text: 'Hace ~2.000 años', big: true, off: BIG, from: T.hace - 0.05, to: c[5] });
tag({ text: 'Estaca', at: () => stakeTop(stakesN[0], tmp2), off: [170, -240], from: T.estacas, to: T.cuerdas - 0.15 });
tag({ text: 'Cuerda', at: () => tmp2.set(NX - 0.3, 0.3, -1.2), off: [190, -300], from: T.cuerdas + 0.5, to: T.sacan - 0.15 });
tag({ text: 'Piedras oscuras', at: () => tmp2.copy(PILE).setY(0.3), off: [-160, -330], from: T.piedras, to: T.claro - 0.6 });
tag({ text: 'Suelo claro', big: true, off: BIG, from: T.claro - 0.45, to: c[6] });
tag({ text: 'Casi no llueve', big: true, off: BIG, from: T.llueve - 0.2, to: T.siguen - 0.15 });
tag({ text: 'Siguen ahí', big: true, off: BIG, from: T.siguen - 0.1, to: T.raro - 0.15 });
tag({ text: '¡Lo más raro falta!', big: true, off: BIG, from: T.raro - 0.1, to: c[7] });
tag({ text: 'María Reiche', at: atv(head.r, 0.5), off: [-170, -110], from: T.maria - 0.1, to: T.medir - 0.2 });
tag({ text: 'Cinta métrica', at: () => tmp2.set(rx(T.medir + 0.4) + 1.2, 0.1, 0.62), off: [80, -380], from: T.medir, to: T.barre - 0.2 });
tag({ text: 'Escoba', at: () => broom.position, off: [200, -300], from: T.escoba, to: T.cuida - 0.02 });
tag({ text: '+50 años', big: true, off: BIG, from: T.cincuenta - 0.15, to: c[8] });
tag({ text: '¿Para qué?', big: true, off: BIG, from: T.para - 0.1, to: T.nadie7 - 0.15 });
tag({ text: 'Nadie lo sabe', big: true, off: BIG, from: T.nadie7, to: c[9] });
tag({ text: '¿Calendario?', big: true, off: BIG, from: T.calendario - 0.1, to: T.rituales - 0.25 });
tag({ text: '¿Pedir agua?', big: true, off: BIG, from: T.rituales, to: T.caminos - 0.2 });
tag({ text: '¿Caminos?', big: true, off: BIG, from: T.caminos - 0.1, to: c[10] });
tag({ text: '¿Extraterrestres?', big: true, off: BIG, from: T.extra - 0.05, to: T.no9 - 0.1 });
tag({ text: 'Mito', big: true, off: BIG, from: T.no9 - 0.05, to: T.herramientas - 0.15 });
tag({ text: 'Estacas y cuerdas', big: true, off: BIG, from: T.herramientas - 0.1, to: c[11] });
tag({ text: '2024', big: true, off: BIG, from: c[11] + 0.1, to: T.drones - 0.15 });
tag({ text: 'Drones + IA', big: true, off: BIG, from: T.drones, to: T.aparecen10 - 0.3 });
counterTag = tag({ text: '0 figuras nuevas', big: true, off: BIG, from: T.tres - 0.15, to: c[12] });
tag({ text: '¿Cuántas más?', big: true, off: BIG, from: T.cuantas - 0.15, to: END + 1 });

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.5);
sfx(T.cielo - 0.1, 'riser_to', 0.9); sfx(T.cielo - 0.1, 'boom', 0.45);
sfx(T.colibri - 0.1, 'pop', 0.5);
sfx(T.gigantes - 0.15, 'riser_to', 0.9); sfx(T.gigantes - 0.15, 'boom', 0.45);
sfx(T.mono, 'tap', 0.5); sfx(T.arana, 'tap', 0.5); sfx(T.lineas, 'whoosh', 0.6);
sfx(T.estacas - 0.02, 'thud', 0.7); sfx(T.estacas + 0.36, 'thud', 0.7);
for (let i = 0; i < 3; i++) sfx(T.sacan + PICK * (i + 0.7) + 0.38, 'tap', 0.45);
sfx(T.claro - 0.1, 'riser_to', 0.8); sfx(T.claro - 0.1, 'boom', 0.35);
sfx(T.siguen - 0.15, 'riser_to', 0.9); sfx(T.siguen - 0.15, 'boom', 0.45);
sfx(T.medir, 'roll', 0.4); sfx(T.barre + 0.1, 'puff', 0.5);
sfx(T.pero8 - 0.02, 'riser_to', 0.9); sfx(T.pero8 - 0.02, 'boom', 0.4);
sfx(T.voz11 - 0.02, 'riser_to', 0.9); sfx(T.voz11 - 0.02, 'boom', 0.45);
sfx(T.raro - 0.05, 'boom', 0.5);
sfx(T.agua, 'splash', 0.4);
sfx(T.no9 - 0.1, 'boom', 0.55); sfx(T.no9 + 0.3, 'whoosh', 0.9);
sfx(T.grupo + 0.3, 'thud', 0.6); sfx(T.grupo + 0.7, 'thud', 0.6);
for (const p of DPOP) sfx(p, 'tap', 0.6);
sfx(T.tres - 0.1, 'riser_to', 0.9); sfx(T.tres - 0.1, 'boom', 0.5);
sfx(T.cuantas - 0.15, 'riser_to', 1); sfx(T.cuantas - 0.15, 'boom', 0.6);

k.run(frame);
