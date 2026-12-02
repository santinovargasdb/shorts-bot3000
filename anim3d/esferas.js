// Episodio (misterios): las esferas de piedra de Costa Rica. Años 30: la United Fruit abre la selva para bananas
// en el delta del Diquís y aparecen cientos de bolas de piedra; la más grande, más de 2,5 m y unas 16 t; las hizo
// un pueblo antiguo a golpes de piedra y arena; buscadores de oro las dinamitan (adentro, solo piedra); adornos de
// jardín y el Museo Nacional; UNESCO 2014; nadie sabe para qué servían. Decorados lado a lado en x:
//   0 SELVA / BANANAL (atardecer)   40 ALDEA antigua (flashback dorado)   80 SELVA DE NOCHE (dinamita, luciérnagas)
//   120 JARDÍN   160 MUSEO NACIONAL   200 FINCA 6 (UNESCO, la fila de esferas, la casa del jefe, el "?")
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('esferas', { sky: [[0, '#2a2152'], [0.42, '#7a3f74'], [0.76, '#e0705e'], [1, '#ffb25a']], light: { ambient: 1.45, sun: 1.7 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const AMB = scene.children.find(o => o.isAmbientLight);
const AX = 0, BX = 40, CX = 80, DX = 120, MX = 160, EX = 200;

// ---------------- tiempos ----------------
const T = {
  trab: at('trabajadores'), impos: at('imposible'), bolas: at('bolas'), perf: at('perfectas'),
  bananas: at('bananas', c[1]), delta: at('delta', c[1]), aparecen: at('aparecen', c[1]), cientos: at('cientos', c[1]),
  pocos: at('pocos', c[2]), grande: at('grande', c[2]), metros: at('metros', c[2]), pesa: at('pesa', c[2]), diec: at('dieciseis', c[2]),
  pueblo: at('pueblo', c[3]), siglos: at('siglos', c[3]), maquinas: at('maquinas', c[3]), golpeando: at('golpeando', c[3]), puliendo: at('puliendola', c[3]), arena: at('arena', c[3]),
  historia: at('historia', c[4]), oro: at('oro', c[4]),
  rumor: at('rumor', c[5]), tesoro: at('tesoro', c[5]), agujeros: at('agujeros', c[5]), vuelan: at('vuelan', c[5]), dinamita: at('dinamita', c[5]),
  nada: at('nada', c[6]), solo: at('solo', c[6]), adorno: at('adorno', c[7]),
  jardines: at('jardines', c[7]), partidas: at('partidas', c[7]), rearman: at('rearman', c[7]), museo: at('museo', c[7]),
  catorce: at('catorce', c[8]), unesco: at('unesco', c[8]), patrimonio: at('patrimonio', c[8]),
  fila: at('fila', c[9]), casas: at('casas', c[9]), jefes: at('jefes', c[9]), pero9: at('pero', c[9]), escritos: at('escritos', c[9]), leyendas: at('leyendas', c[9]),
  para: at('para', c[10]), nadie: at('nadie', c[10]),
};
const MUS = T.partidas - 0.45;          // corte al museo
const EXP = T.dinamita + 0.25;          // explosión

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
  let pl = null; if (light) { pl = new THREE.PointLight(0xffb060, light, 6, 1.3); pl.position.set(0, 0.25, 0.5); g.add(pl); }
  const f = { g, gl, fo, fi, pl, base: light, k: flames.length * 1.37, s }; flames.push(f); return f;
}
function pointsCloud(n, color, size, op = 0.9) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: glowTex, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.frustumCulled = false; scene.add(m); return m;
}
/** Telón de fondo con degradé (para los lugares que no usan el cielo del atardecer). */
function backdrop(x, stops, z = -13, w = 46, h = 30) {
  return k.plane(scene, new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); for (const [s, col] of stops) gr.addColorStop(s, col); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) }), w, h, x, h / 2 - 3, z);
}
function hillsAt(x, z, list) { for (const [dx, r, col, sy = 0.45] of list) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 40), basic(col)); h.scale.y = sy; h.position.set(x + dx, 0, z); scene.add(h); } }
const vtmp = V(0, 0, 0), tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), hv = V(0, 0, 0);

// ---------------- piedra ----------------
function stoneCanvas(seed, { base = '#8e8983', cracks = 0 } = {}) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d'), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 80; i++) { g.fillStyle = r() < 0.5 ? 'rgba(40,30,40,0.11)' : 'rgba(255,245,230,0.12)'; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 20 + r() * 90, 12 + r() * 50, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 6000; i++) { const v = r(); g.fillStyle = v < 0.38 ? '#4e4a48' : v < 0.72 ? '#c4beb4' : v < 0.9 ? '#6e6862' : '#ece6da'; const s = 1.2 + r() * 3.4; g.fillRect(r() * 1024, r() * 512, s, s); }
  for (let i = 0; i < 46; i++) { g.strokeStyle = 'rgba(30,20,40,0.32)'; g.lineWidth = 2.5; g.beginPath(); g.arc(r() * 1024, r() * 512, 3 + r() * 7, 0, 7); g.stroke(); }   // picaduras del martillado
  for (let ci = 0; ci < cracks; ci++) { g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); let x = 80 + ci * 330 + r() * 120, y = 0; g.moveTo(x, y); while (y < 512) { x += (r() - 0.5) * 80; y += 22 + r() * 30; g.lineTo(x, y); } g.stroke(); }
  return cv;
}
function stoneMat(seed, opts) { const t = new THREE.CanvasTexture(stoneCanvas(seed, opts)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return flat(0xffffff, { map: t }); }
const SM = [stoneMat(3), stoneMat(7, { base: '#857f7a' }), stoneMat(11, { base: '#9a948a' })];
const INNER = stoneMat(21, { base: '#a8a196' });
function stoneBall(r, mi = 0, parent = scene) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), SM[mi % 3]), Math.max(0.014, r * 0.022)); m.receiveShadow = true; parent.add(m); return m; }
/** Media esfera con su cara de corte (side +1 = mitad de x positiva). */
function halfBall(r, side, mat, faceMat = INNER) {
  const g = new THREE.Group();
  const shell = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28, side > 0 ? PI / 2 : -PI / 2, PI), mat), r * 0.022); g.add(shell);
  const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.995, 40), faceMat); face.rotation.y = side > 0 ? -PI / 2 : PI / 2; face.position.x = -side * 0.002; g.add(face);
  const rim = new THREE.Mesh(new THREE.RingGeometry(r * 0.97, r * 1.02, 48), INK); rim.rotation.y = face.rotation.y; rim.position.x = -side * 0.004; g.add(rim);
  return g;
}

// ---------------- vegetación ----------------
const plants = [];
function banana(x, z, s = 1, seed = 1, { fruit = false, dark = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); const r = rng(seed);
  const tone = c0 => new THREE.Color(c0).multiplyScalar(1 - dark).getHex();
  const trunk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 1.6, 10), flat(tone(0x7d8f3c))), 0.016); trunk.position.y = 0.8; g.add(trunk);
  const leaves = [];
  for (let i = 0; i < 7; i++) {
    const piv = new THREE.Group(); piv.position.y = 1.55; piv.rotation.y = i / 7 * 2 * PI + r() * 0.5; g.add(piv);
    const tl = new THREE.Group(); tl.rotation.z = i % 3 === 0 ? 0.55 + r() * 0.3 : -0.1 - r() * 0.45; piv.add(tl);
    const leaf = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 8), flat(tone(i % 2 ? 0x4f9a3a : 0x3c8432))), 0.014); leaf.scale.set(1.0, 0.1, 0.3); leaf.position.x = 0.5; tl.add(leaf);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.012, 0.014), flat(tone(0x9fc85a))); rib.position.set(0.5, 0.022, 0); tl.add(rib);
    leaves.push({ tl, z0: tl.rotation.z, k: r() * 6 });
  }
  if (fruit) {
    const b = new THREE.Group(); b.position.set(0.16, 1.25, 0.1); g.add(b);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), flat(0x5a6a2a)); stem.position.y = 0.05; b.add(stem);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + j * 0.5; const f = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.09, 4, 8), flat(j < 2 ? 0x9fc23a : 0xc9d84a)), 0.007); f.position.set(0.07 * Math.cos(a), 0.18 - j * 0.09, 0.07 * Math.sin(a)); f.rotation.set(0.5 * Math.sin(a), 0, -0.5 * Math.cos(a)); b.add(f); }
    const fl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), flat(0x8a2a5a)), 0.008); fl.scale.set(1, 1.7, 1); fl.position.y = -0.28; b.add(fl);
  }
  plants.push({ g, leaves, k: seed * 1.3 }); return g;
}
function bush(x, y, z, r, col = 0x3f7a34) { const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), flat(col)), 0.02); b.position.set(x, y, z); scene.add(b); return b; }
function jungleTree(x, z, h = 3.6, leaf = 0x2f6a3a) {
  const g = k.tree(x, z, { h, leaf });
  for (const [dx, dy, rr] of [[-0.6, 0.2, 0.42], [0.62, 0.3, 0.45], [0, 0.75, 0.42]]) { const cc = outlined(new THREE.Mesh(new THREE.SphereGeometry(rr, 14, 10), flat(leaf)), 0.02); cc.position.set(dx, h * 0.78 + dy, 0); g.add(cc); }
  for (const dx of [-0.45, 0.35]) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 5), flat(0x2f5a2a)); v.position.set(dx, h * 0.78 - 0.9, 0.3); g.add(v);
    for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), flat(0x4f9a3a)); l.scale.set(1, 0.4, 1); l.position.set(dx + (i % 2 ? 0.04 : -0.04), h * 0.78 - 0.4 - i * 0.3, 0.3); g.add(l); } }
  return g;
}
const thatchTex = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#b8903e'; g.fillRect(0, 0, W, H); const r = rng(5);
  for (let i = 0; i < 520; i++) { g.strokeStyle = r() < 0.5 ? '#8a6a2a' : '#d8b060'; g.lineWidth = 2 + r() * 2; const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + 14 + r() * 16); g.stroke(); }
  g.strokeStyle = '#6a4a1a'; g.lineWidth = 6; for (let y = 40; y < H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } });
thatchTex.wrapS = thatchTex.wrapT = THREE.RepeatWrapping; thatchTex.repeat.set(4, 1);
function hut(x, z, s = 1, wallCol = 0xc9a070) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const wall = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 1.1, 24), flat(wallCol)), 0.02); wall.position.y = 0.55; wall.receiveShadow = true; g.add(wall);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.04), flat(0x7a5030)); p.position.set(0.955 * Math.sin(a), 0.55, 0.955 * Math.cos(a)); p.rotation.y = a; g.add(p); }
  const roof = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.4, 24), flat(0xffffff, { map: thatchTex })), 0.025); roof.position.y = 1.8; roof.castShadow = true; g.add(roof);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.78), basic(0x2a1a14)); door.position.set(0, 0.39, 0.965); g.add(door);
  return g;
}
/** Luciérnagas: puntos que flotan y titilan alrededor de (cx, cz). */
const flies = [];
function fireflies(cx, cz, n, sx, sz, y0 = 0.3, y1 = 2.6) {
  for (let p = 0; p < 2; p++) { const m = pointsCloud(n, 0xd8ff6a, 0.1, 0.95); const seed = Array.from({ length: n }, (_, i) => { const r = rng(900 + i + p * 77 + cx); return [r(), r(), r(), r()]; }); flies.push({ m, seed, cx, cz, sx, sz, y0, y1, p, on: 1 }); }
}

// ---------------- partículas y signos ----------------
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.42));
const bangs = Array.from({ length: 2 }, () => k.glyph('!', '#ffd23a', 0.5));
const sparks = Array.from({ length: 7 }, () => k.glyph('✦', '#fff1a8', 0.3));
const xMark = k.glyph('✗', '#ff4a4a', 0.7);
const bigQ = k.glyph('?', '#ffd23a', 1.7);
const fuseSpark = k.glyph('✦', '#ffcf3a', 0.22);
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(5), puffD = k.puffs(5), puffE = k.puffs(6), puffF = k.puffs(5), puffG = k.puffs(5);
/** Pedacitos que salen volando (hojas, astillas de piedra): burst(t, t0, x, y, z, k). */
function bits(n, mk) {
  const pool = Array.from({ length: n }, (_, i) => { const m = mk(i); m.visible = false; scene.add(m); const r = rng(300 + i * 7 + n); return { m, d: V((r() - 0.5) * 2, 0.6 + r() * 1.2, 0.4 + r() * 0.8), s: r() }; });
  const fn = (t, t0, x, y, z, dur = 0.7, spd = 1) => { for (const p of pool) { const u = (t - t0) / dur; if (!(u > 0 && u < 1)) continue; p.m.visible = true;
    const tt = u * dur; p.m.position.set(x + p.d.x * tt * 1.6 * spd, y + p.d.y * tt * 2.2 * spd - 4.5 * tt * tt, z + p.d.z * tt * 1.2 * spd); p.m.rotation.set(tt * 9 + p.s * 5, tt * 7, tt * 11); p.m.scale.setScalar(1 - 0.5 * u); } };
  fn.hide = () => pool.forEach(p => { p.m.visible = false; }); return fn;
}
const leafMat = flat(0x5fae4d);
const mkLeaf = () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), leafMat), 0.008); m.scale.set(1.3, 0.25, 0.7); return m; };
const mkChip = () => outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.035, 0), SM[1]), 0.006);
const leaves1 = bits(6, mkLeaf), leaves2 = bits(6, mkLeaf), leavesBig = bits(16, mkLeaf), chips = bits(6, mkChip), rocks = bits(12, () => outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.07, 0), SM[0]), 0.01));
const allBits = [leaves1, leaves2, leavesBig, chips, rocks];
// gotas de sudor
const sweat = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), basic(0x9fd8ff)); m.scale.y = 1.5; m.visible = false; scene.add(m); return m; });

// =====================================================================================
// PERSONAJES
// =====================================================================================
const W1 = makeToon({ shirt: 0xe9dcc0, skin: 0xd6a07a, hair: 0x2b2118, hat: { type: 'boater', color: 0xe8c870, band: 0x8a4b2a }, detail: ['buttons', 'belt'] }); scene.add(W1.root);
const W2 = makeToon({ shirt: 0x6f8fb8, skin: 0xc08458, hair: 0x1e1410, hat: { type: 'fedora', color: 0xd9b060, band: 0x5a3a1a }, mustache: true, detail: ['collar', 'belt'], trim: 0xe9dcc0 }); scene.add(W2.root);
const driver = makeToon({ shirt: 0x9a6a42, skin: 0xe0b08a, hair: 0x4a3222, hat: { type: 'fedora', color: 0x6a5030 }, detail: ['buttons'] }); scene.add(driver.root);
const A1 = makeToon({ shirt: 0xd9c39a, skin: 0xb07850, hair: 0x1e1410, detail: ['stripes', 'belt'] }); scene.add(A1.root);
const A2 = makeToon({ shirt: 0xa0583a, skin: 0xa86e48, hair: 0x1e1410, detail: ['apron', 'collar'], trim: 0xe9d6a8 }); scene.add(A2.root);
for (const a of [A1, A2]) { const hb = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 28), flat(a === A1 ? 0xc83a2a : 0x2f7a8a)), 0.008); hb.rotation.x = PI / 2 - 0.2; hb.position.y = 0.1; a.head.add(hb); }
const H1 = makeToon({ shirt: 0x8a6a4a, skin: 0xe8bf98, hair: 0x3a2a1e, hat: { type: 'fedora', color: 0x4a3a2e, band: 0x1e1410 }, mustache: true, detail: ['buttons', 'belt'] }); scene.add(H1.root);
const H2 = makeToon({ shirt: 0x4f7a5f, skin: 0xf0c8a0, hair: 0x8a5a2a, hat: { type: 'bowler', color: 0x2b2f3a }, detail: ['collar', 'tie'], trim: 0xf3ead2 }); scene.add(H2.root);
const lady = makeToon({ shirt: 0xd8607a, skin: 0xe8b890, hair: 0x2b1a12, detail: ['apron', 'collar'], trim: 0xffffff }); scene.add(lady.root);
const visitor = makeToon({ shirt: 0xf0a030, skin: 0xd09a70, hair: 0x2b1a12, hat: { type: 'kepi', color: 0x3f6ea8 }, detail: ['stripes'] }); scene.add(visitor.root);
const ranger = makeToon({ shirt: 0x9a8a5a, skin: 0xc8946a, hair: 0x1e1410, hat: { type: 'fedora', color: 0x6a5a3a, band: 0x2f5a2a }, detail: ['badge', 'buttons', 'belt'] }); scene.add(ranger.root);
const chief = makeToon({ shirt: 0xb8402a, skin: 0xa86a42, hair: 0x1a120c, detail: ['stripes', 'belt'] }); scene.add(chief.root);
{ const crown = new THREE.Group(); crown.position.y = 0.2; chief.head.add(crown);
  crown.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.08, 24, 1, true), flat(0xe8b830, { side: THREE.DoubleSide })), 0.012));
  [0xd63c3c, 0x3fa85a, 0x3f6ea8, 0xffd23a, 0xd63c3c].forEach((col, i) => { const a = (i - 2) * 0.42; const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(col)), 0.01); f.scale.set(0.6, 2.4, 0.4); f.position.set(0.27 * Math.sin(a), 0.2, 0.27 * Math.cos(a) - 0.05); f.rotation.x = -0.25; crown.add(f); });
  const pend = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 20), flat(0xe8b830)), 0.01); pend.rotation.x = PI / 2; pend.position.set(0, 0.92, 0.2); chief.root.add(pend);
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.008, 6, 20), INK); cord.rotation.x = PI / 2 + 0.6; cord.position.set(0, 1.04, 0.05); chief.root.add(cord); }

// machetes
function machete() { const g = new THREE.Group(); scene.add(g);
  block(g, 0x3a2418, -0.018, 0.018, -0.03, 0.1, 0.014, -0.014, 0.006);
  const bl = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.008), flat(0xd0d6e0)), 0.008); bl.position.y = 0.32; g.add(bl);
  const tip = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.035, 12, 0, PI), flat(0xd0d6e0, { side: THREE.DoubleSide })), 0.006); tip.position.y = 0.54; g.add(tip);
  return g; }
const mac1 = machete(), mac2 = machete();
const tiny = stoneBall(0.06, 2);

// =====================================================================================
// SELVA / BANANAL (x = 0): atardecer, rayos de luz, el tractor, la esfera gigante entre el monte
// =====================================================================================
surface(scene, tex.grass({ base: '#4f7a35', blade: '#3a6028', light: '#6f9a48', seed: 4 }, 14, 10), 44, 30, AX, 0.001, 0, true);
const dirtTex = canvasTex(256, 256, (g, W) => { g.fillStyle = '#8a6a44'; g.fillRect(0, 0, W, W); const r = rng(8); for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? '#6f5232' : '#a4845a'; g.beginPath(); g.ellipse(r() * W, r() * W, 2 + r() * 6, 1 + r() * 3, 0, 0, 7); g.fill(); } });
dirtTex.wrapS = dirtTex.wrapT = THREE.RepeatWrapping; dirtTex.repeat.set(3, 2);
{ const d = surface(scene, dirtTex, 9, 4.2, AX - 1.2, 0.004, 0.4, true); }
hillsAt(AX, -14, [[-9, 8, 0x5a3a5e], [2, 10, 0x4a2f52], [12, 7, 0x5e3a5a]]);
for (let i = 0; i < 9; i++) jungleTree(AX - 9 + i * 2.3 + (i % 2) * 0.6, -11 - (i % 3) * 0.8, 3.8 + (i % 3) * 0.6, i % 2 ? 0x2f6a3a : 0x285a34);
for (let i = 0; i < 6; i++) jungleTree(AX - 8 + i * 3.1, -8.2 + (i % 2) * 0.5, 3.2 + (i % 2) * 0.5, 0x356f3c);
// bananal en filas
{ let s = 1; for (const z of [-2.9, -4.7, -6.5, -8.3]) for (let x = -7.5; x <= 8.5; x += 2.0) {
    const xx = x + ((s * 37) % 7) * 0.08 - 0.25 + (z === -4.7 || z === -8.3 ? 1.0 : 0);
    if (z === -2.9 && xx > -1.4 && xx < 2.8) { s++; continue; }
    banana(AX + xx, z, 1.05 + ((s * 13) % 5) * 0.06, s, { fruit: s % 3 === 0 }); s++; } }
const showBanana = banana(AX + 3.9, -2.4, 1.15, 99, { fruit: true });
// rayos de sol entre los árboles
const rayTex = canvasTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,220,150,0.0)'); gr.addColorStop(0.3, 'rgba(255,214,140,0.5)'); gr.addColorStop(1, 'rgba(255,214,140,0.0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
const rays = [[-3.5, 0.9], [-0.5, 1.4], [2.5, 1.0], [5.2, 1.2]].map(([x, w], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 10), new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })); m.position.set(AX + x, 4, -5 + i * 0.3); m.rotation.z = -0.45; scene.add(m); return m; });
const clA1 = k.cloud(AX - 4, 8.2, -12, 1.1), clA2 = k.cloud(AX + 4, 9.4, -12, 0.9);
for (const cl of [clA1, clA2]) cl.children.forEach(ch => ch.material.color.set(0xf0a08a));
k.birds([[AX, 6.8, 0], [AX, 7.4, 5], [AX, 6.3, 10]], -9);
k.walker({ toon: { shirt: 0xe0d0b0, skin: 0xc8946a, hair: 0x1e1410, hat: { type: 'boater', color: 0xe8c870 }, detail: ['belt'] }, cx: AX + 1, z: -3.75, speed: 0.55, off: 3, dir: 1, span: 14 });
k.walker({ toon: { shirt: 0xb05a3a, skin: 0xd09a70, hair: 0x2b1a12, hat: { type: 'fedora', color: 0xd9b060 }, detail: ['buttons'] }, cx: AX + 1, z: -5.6, speed: 0.5, off: 9, dir: -1, span: 14 });
// la esfera gigante
const GSX = AX + 0.6, GSZ = -1.2, GSR = 1.25;
const giant = stoneBall(GSR, 0); giant.position.set(GSX, GSR - 0.1, GSZ);
const shine = glowMesh(0xfff4dc, 1.0, 0.28); shine.position.set(GSX - 0.45, GSR + 0.45, GSZ + 1.05); scene.add(shine);
// el monte que la tapa (se desarma en "imposible")
const curtain = [[-0.4, 0.55, 0.35, 0.72], [0.55, 0.6, 0.55, 0.8], [1.5, 0.55, 0.35, 0.72], [0.0, 1.4, 0.15, 0.68], [1.15, 1.45, 0.15, 0.72], [0.6, 2.1, -0.15, 0.66], [-0.65, 1.2, -0.45, 0.52], [1.9, 1.2, -0.45, 0.52], [0.6, 1.25, 0.7, 0.55], [-0.15, 2.0, -0.6, 0.5], [1.35, 2.05, -0.6, 0.5]]
  .map(([x, y, z, r], i) => { const b = bush(AX + x, y, z, r, i % 3 === 0 ? 0x3f7a34 : i % 3 === 1 ? 0x4a8a3a : 0x356a2e); b.userData = { x: AX + x, y, z, i }; return b; });
const pushBush = bush(0, 0, 0, 0.5, 0x4a8a3a);
// esferas que "aparecen" en todo el bananal
const field = [];
{ const r = rng(55); for (let i = 0; i < 34; i++) { let x, z; do { x = -7.5 + r() * 16; z = -2.2 - r() * 9.5; } while ((x > -1.8 && x < 3.4 && z > -3.6) || Math.abs(((z + 2.9) % 1.8 + 1.8) % 1.8) < 0.5);
    const rr = 0.16 + r() * r() * 0.6, m = stoneBall(rr, i); m.position.set(AX + x, rr * 0.92, z); m.userData = { r: rr, t0: 0 }; field.push(m); }
  field.sort((a, b) => b.position.z - a.position.z); field.forEach((m, i) => { m.userData.t0 = T.aparecen - 0.1 + i * 0.035; }); }
// regla con la medida
const ruler = new THREE.Group(); ruler.position.set(GSX + GSR + 0.25, 0, GSZ + 0.3); scene.add(ruler);
{ block(ruler, 0xffd23a, -0.03, 0.03, 0, 2.5, 0.02, -0.02, 0.012);
  for (const y of [0.02, 2.48]) block(ruler, 0xffd23a, -0.16, 0.16, y - 0.025, y + 0.025, 0.02, -0.02, 0.012);
  for (let y = 0.25; y < 2.4; y += 0.25) block(ruler, 0x1e1428, 0.03, 0.1, y - 0.01, y + 0.01, 0.015, -0.015, 0.001); }
// tractor de época (oruga con pala)
function makeTractor() {
  const g = new THREE.Group(); scene.add(g); const Y = 0xd9a030, D = 0x2b2f3a, wheels = [];
  for (const z of [-0.42, 0.42]) {
    const tr = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.2, 6, 16), flat(D)), 0.02); tr.rotation.z = PI / 2; tr.position.set(0, 0.22, z); tr.scale.z = 0.7; g.add(tr);
    for (const x of [-0.6, -0.2, 0.2, 0.6]) { const w = new THREE.Group(); w.position.set(x, 0.22, z + Math.sign(z) * 0.16); g.add(w);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.15, 18), flat(0x8a8f9a, { side: THREE.DoubleSide })); w.add(disc);
      const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.26), basic(0x1e1428)); sp.position.z = Math.sign(z) * 0.005; w.add(sp); if (z < 0) w.rotation.y = PI; wheels.push(w); }
  }
  block(g, Y, -0.15, 0.78, 0.42, 0.98, 0.3, -0.3, 0.02);
  block(g, 0x1e1428, 0.78, 0.84, 0.48, 0.92, 0.24, -0.24, 0.008);
  for (let i = 0; i < 4; i++) block(g, 0xb9bec8, 0.84, 0.85, 0.54 + i * 0.1, 0.57 + i * 0.1, 0.2, -0.2, 0.002);
  block(g, Y, -0.75, -0.15, 0.42, 0.5, 0.36, -0.36, 0.015);
  block(g, 0x6a3a1e, -0.62, -0.3, 0.5, 0.6, 0.18, -0.18, 0.012); block(g, 0x6a3a1e, -0.66, -0.6, 0.5, 0.95, 0.18, -0.18, 0.012);
  const stack = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 10), flat(D)), 0.01); stack.position.set(0.45, 1.22, 0); g.add(stack);
  const cap = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.06, 10), flat(D)), 0.008); cap.position.set(0.45, 1.5, 0); g.add(cap);
  const steer = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 6, 18), flat(D)), 0.006); steer.position.set(-0.12, 1.0, 0); steer.rotation.set(0, PI / 2, 0.5); g.add(steer);
  block(g, D, -0.16, -0.1, 0.9, 1.0, 0.02, -0.02, 0.004);
  block(g, 0x9aa0aa, 1.02, 1.1, 0.05, 0.72, 0.68, -0.68, 0.02);
  for (const z of [-0.45, 0.45]) block(g, D, 0.6, 1.02, 0.3, 0.38, z + 0.04, z - 0.04, 0.008);
  return { g, wheels };
}
const tractor = makeTractor(); tractor.g.position.z = -0.65;
const TRX0 = AX - 5.6, TRX1 = AX - 3.75, TRT1 = 3.4;

// =====================================================================================
// ALDEA ANTIGUA (x = 40): flashback dorado; un artesano golpea una piedra, otra pule con arena
// =====================================================================================
backdrop(BX, [[0, '#f0a860'], [0.55, '#f6cf8a'], [1, '#fbe6b4']]);
{ const sun = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40), basic(0xfff3c8)); sun.position.set(BX + 3, 5.5, -12.9); scene.add(sun); const sg = glowMesh(0xffe0a0, 7, 0.6); sg.position.set(BX + 3, 5.5, -12.8); scene.add(sg); }
hillsAt(BX, -12.5, [[-8, 8, 0xc98a5a], [3, 9, 0xb87a52], [12, 7, 0xc48a60]]);
surface(scene, tex.grass({ base: '#a8a050', blade: '#8a8238', light: '#c8bc6a', seed: 9 }, 14, 10), 44, 30, BX, 0.001, 0, true);
{ const d = surface(scene, dirtTex, 7, 3.4, BX + 0.3, 0.004, 0.3, true); }
hut(BX - 2.7, -3.5, 1.0); hut(BX + 3.0, -3.9, 1.1, 0xc49064); hut(BX + 0.2, -6.6, 1.35, 0xd0a878);
for (const [x, z, s, f] of [[-4.6, -2.4, 1.2, 1], [4.9, -2.2, 1.1, 0], [-1.6, -8.5, 1.3, 1], [2.4, -8.8, 1.2, 0], [-6.2, -6, 1.3, 0], [6.4, -6.5, 1.3, 1]]) banana(BX + x, z, s, 200 + x * 10, { fruit: !!f });
for (let i = 0; i < 5; i++) jungleTree(BX - 8 + i * 4, -10.5 - (i % 2), 3.6, 0x5a7a3a);
// fogata
const fire = new THREE.Group(); fire.position.set(BX - 0.1, 0, -1.95); scene.add(fire);
{ for (let i = 0; i < 3; i++) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), flat(0x6a3a1e)), 0.008); l.rotation.set(PI / 2, i * 1.05, 0); l.rotation.order = 'YXZ'; l.position.y = 0.05; fire.add(l); }
  for (let i = 0; i < 7; i++) { const s = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.07, 0), SM[1]), 0.008); s.position.set(0.3 * Math.cos(i), 0.04, 0.3 * Math.sin(i)); fire.add(s); }
  const f = flame(fire, 1.6, { light: 3, glow: 1.4 }); f.g.position.y = 0.05; }
// las dos esferas en trabajo
const RSX = BX - 0.4, RSR = 0.42, PSX = BX + 1.0, PSR = 0.42;
const roughMat = stoneMat(5, { base: '#8a847c' }); roughMat.flatShading = true;
const rough = outlined(new THREE.Mesh(new THREE.IcosahedronGeometry(RSR, 1), roughMat), 0.012); rough.position.set(RSX, RSR, 0.2); scene.add(rough);
const polished = stoneBall(PSR, 2); polished.position.set(PSX, PSR, 0.2);
const pShine = glowMesh(0xffffff, 0.45, 0.0); pShine.position.set(PSX - 0.13, PSR + 0.16, 0.2 + PSR * 0.88); scene.add(pShine);
const hammer = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), SM[1]), 0.01); scene.add(hammer);
for (let i = 0; i < 6; i++) { const s = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.04 + (i % 3) * 0.015, 0), SM[i % 3]), 0.006); s.position.set(RSX - 0.55 + (i % 3) * 0.12, 0.03, 0.75 + (i % 2) * 0.12); scene.add(s); }
const sandPile = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 16), flat(0xe8cf8a)), 0.012); sandPile.position.set(PSX + 0.15, 0.08, 0.95); scene.add(sandPile);
const bowl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.1, 16, 1, true), flat(0xa0583a, { side: THREE.DoubleSide })), 0.01); bowl.position.set(PSX + 0.55, 0.05, 0.95); scene.add(bowl);
const sand = pointsCloud(24, 0xffe6a0, 0.04, 0.9); sand.material.blending = THREE.NormalBlending;
k.walker({ toon: { shirt: 0xc8a060, skin: 0xb07850, hair: 0x1e1410, detail: ['stripes'] }, cx: BX, z: -2.85, speed: 0.4, off: 1, dir: 1, span: 3.4 });

// =====================================================================================
// SELVA DE NOCHE (x = 80): luna, luciérnagas; los buscadores, el taladro, la dinamita y la esfera partida
// =====================================================================================
backdrop(CX, [[0, '#0b0e2c'], [0.6, '#1e2352'], [1, '#3a3270']]);
{ const g = new THREE.Group(); g.position.set(CX - 2.4, 6.6, -12.8); scene.add(g); const gl = glowMesh(0xaab6ff, 5, 0.55); gl.position.z = -0.05; g.add(gl);
  g.add(new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), basic(0xf6efcf)));
  for (const [dx, dy, rr] of [[-0.3, 0.2, 0.18], [0.25, -0.15, 0.24], [0.1, 0.38, 0.1]]) { const cr = new THREE.Mesh(new THREE.CircleGeometry(0.75 * rr, 20), basic(0xddd3ad)); cr.position.set(dx * 0.75, dy * 0.75, 0.01); g.add(cr); } }
const stars = [];
for (const [x, y, s] of [[-5, 9, 0.8], [-3, 10.5, 0.6], [-0.5, 8.6, 0.7], [1.8, 10, 0.5], [3.6, 8.4, 0.8], [5.5, 9.8, 0.6], [-6.5, 7.4, 0.5], [7, 7.8, 0.6], [0.6, 11.2, 0.5]]) { const st = k.glyph('✦', '#fff6d0', 0.3 * s); st.position.set(CX + x, y, -12.7); st.visible = true; st.material.depthTest = true; st.renderOrder = 0; st.userData.tw = x * 3 + y; stars.push(st); }
hillsAt(CX, -12.5, [[-8, 8, 0x1a2244], [3, 9, 0x161d3c], [12, 7, 0x1c2448]]);
surface(scene, tex.grass({ base: '#2f4a3a', blade: '#22382c', light: '#3f5e4a', seed: 6 }, 14, 10), 44, 30, CX, 0.001, 0, true);
{ const d = surface(scene, dirtTex, 7, 3.6, CX, 0.004, 0.0, true); d.material.color.set(0x8090a8); }
for (let i = 0; i < 8; i++) jungleTree(CX - 8 + i * 2.3, -6.5 - (i % 3) * 1.6, 3.6 + (i % 2) * 0.6, 0x1f4a3a);
for (const [x, z, s] of [[-3.6, -2.6, 1.2], [3.6, -2.8, 1.15], [-5.6, -4.2, 1.3], [5.4, -4.5, 1.25], [-1.4, -4.6, 1.2], [1.8, -5.0, 1.3]]) banana(CX + x, z, s, 400 + x * 10, { dark: 0.25 });
for (const [x, z, r] of [[-2.8, -1.4, 0.5], [2.9, -1.6, 0.55], [-2.3, -2.0, 0.4], [3.5, -1.2, 0.35]]) bush(CX + x, r * 0.7, z, r, 0x2a5a34);
fireflies(CX, -1, 26, 9, 5);
const SCX = CX + 0.5, SCY = 0.75, SCZ = -0.9, SCR = 0.8;
const nightBall = stoneBall(SCR, 1); nightBall.position.set(SCX, SCY, SCZ);
const halfL = halfBall(SCR, -1, SM[1]), halfR = halfBall(SCR, 1, SM[1]); scene.add(halfL, halfR);
const HN = V(0.962, 0.096, 0.24).normalize();
const holeAt = V(SCX, SCY, SCZ).addScaledVector(HN, SCR * 1.002);
const hole = new THREE.Mesh(new THREE.CircleGeometry(0.06, 18), basic(0x0a0612)); hole.position.copy(holeAt); hole.lookAt(tmp.copy(holeAt).add(HN)); scene.add(hole);
const dyn = new THREE.Group(); dyn.position.copy(holeAt); dyn.quaternion.setFromUnitVectors(V(0, 1, 0), HN); scene.add(dyn);
{ for (const [dx, dz] of [[0, 0], [0.065, 0.02], [-0.06, 0.03]]) { const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 10), flat(0xd63c2a)), 0.008); st.position.set(dx, 0.1, dz); dyn.add(st); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 18), INK); band.rotation.x = PI / 2; band.position.y = 0.16; dyn.add(band);
  const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 5), INK); fuse.position.set(0.02, 0.36, 0); fuse.rotation.z = -0.4; dyn.add(fuse); }
const drill = new THREE.Group(); scene.add(drill);
{ const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.004, 0.22, 6), flat(0xb9bec8)); bit.position.y = 0.11; drill.add(bit);
  const crank = new THREE.Group(); crank.position.y = 0.22; drill.add(crank); drill.userData.crank = crank;
  for (const [x0, x1, y0, y1] of [[-0.012, 0.012, 0, 0.08], [-0.012, 0.13, 0.08, 0.1], [0.11, 0.13, 0.1, 0.2], [-0.012, 0.13, 0.2, 0.22], [-0.012, 0.012, 0.22, 0.3]]) block(crank, 0x8a8f9a, x0, x1, y0, y1, 0.012, -0.012, 0.005);
  const knob = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7a4b2a)), 0.008); knob.position.y = 0.32; crank.add(knob); }
const lantern = new THREE.Group(); scene.add(lantern);
{ block(lantern, 0x2b2f3a, -0.06, 0.06, 0, 0.03, 0.06, -0.06, 0.008); block(lantern, 0x2b2f3a, -0.06, 0.06, 0.2, 0.23, 0.06, -0.06, 0.008);
  const gls = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.17, 0.1), basic(0xffd98a)), 0.01); gls.position.y = 0.115; lantern.add(gls);
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 14, PI), INK); hoop.position.y = 0.23; lantern.add(hoop);
  const f = flame(lantern, 0.4, { light: 1.8, glow: 2.6 }); f.g.position.y = 0.06; f.fo.visible = f.fi.visible = false; }
// globo de pensamiento (oro) y "rayos X" del tesoro
const bubble = new THREE.Group(); scene.add(bubble);
{ const p = picture(bubble, 0.78, 0.56, 0, 0, 0, (g, W, H) => {
    g.fillStyle = '#ffffff'; g.strokeStyle = '#1e1428'; g.lineWidth = 12;
    g.beginPath(); for (const [x, y, r] of [[0.3, 0.45, 0.2], [0.5, 0.32, 0.24], [0.72, 0.45, 0.2], [0.5, 0.62, 0.24], [0.28, 0.62, 0.16], [0.74, 0.64, 0.16]]) { g.moveTo(W * x + H * r, H * y); g.arc(W * x, H * y, H * r, 0, 7); } g.stroke(); g.fill();
    for (const [x, y] of [[0.36, 0.56], [0.5, 0.5], [0.64, 0.56], [0.43, 0.42], [0.57, 0.42]]) { g.fillStyle = '#e8b830'; g.beginPath(); g.ellipse(W * x, H * y, H * 0.085, H * 0.085, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = '#fff1a8'; g.beginPath(); g.arc(W * x - 6, H * y - 6, 5, 0, 7); g.fill(); }
    g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(W * 0.38, H * 0.33); g.lineTo(W * 0.62, H * 0.33); g.lineTo(W * 0.58, H * 0.24); g.lineTo(W * 0.42, H * 0.24); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke();
  }, 512);
  for (const [x, y, r] of [[-0.2, -0.36, 0.05], [-0.28, -0.46, 0.03]]) { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 16), basic(0xffffff)); d.position.set(x, y, 0); bubble.add(d); const o = new THREE.Mesh(new THREE.CircleGeometry(r + 0.012, 16), INK); o.position.set(x, y, -0.002); bubble.add(o); } }
const xray = picture(scene, 1.2, 1.2, SCX, SCY + 0.02, SCZ + SCR + 0.05, (g, W, H) => {
  g.fillStyle = 'rgba(20,16,50,0.82)'; g.beginPath(); g.arc(W / 2, H / 2, W * 0.42, 0, 7); g.fill();
  g.setLineDash([22, 14]); g.strokeStyle = '#ffd23a'; g.lineWidth = 10; g.stroke(); g.setLineDash([]);
  g.fillStyle = '#8a5a2a'; g.fillRect(W * 0.3, H * 0.48, W * 0.4, H * 0.2); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(W * 0.3, H * 0.48, W * 0.4, H * 0.2);
  g.fillStyle = '#6a3a1e'; g.beginPath(); g.moveTo(W * 0.3, H * 0.48); g.quadraticCurveTo(W * 0.5, H * 0.3, W * 0.7, H * 0.48); g.closePath(); g.fill(); g.stroke();
  for (const [x, y] of [[0.38, 0.45], [0.5, 0.42], [0.62, 0.45], [0.44, 0.39], [0.56, 0.39]]) { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(W * x, H * y, W * 0.04, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); }
  g.fillStyle = '#e8b830'; g.fillRect(W * 0.47, H * 0.53, W * 0.06, H * 0.07); g.strokeRect(W * 0.47, H * 0.53, W * 0.06, H * 0.07);
}, 512);
// explosión de caricatura: estrella, humo, pedazos, destello
const boomStar = new THREE.Group(); boomStar.position.set(SCX + 0.15, SCY + 0.2, SCZ + 1.0); scene.add(boomStar);
{ const star = (n, r0, r1) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * 2 * PI, r = i % 2 ? r0 : r1 * (0.85 + 0.15 * Math.sin(i * 2.3)); return [r * Math.cos(a), r * Math.sin(a)]; });
  k.poly(boomStar, star(12, 0.55, 1.15), 0xff7a2a, 0.05); const inner = k.poly(boomStar, star(10, 0.32, 0.72), 0xffd23a, 0.04); inner.position.z = 0.03;
  const w = k.sign('¡BUM!', 0.9, 0.3, { bg: '#ffffff', fg: '#d63c2a' }); w.position.z = 0.06; boomStar.add(w); }
const flash = glowMesh(0xfff0c0, 7, 0); flash.position.set(SCX, SCY + 0.3, SCZ + 0.6); scene.add(flash);
const flashL = new THREE.PointLight(0xffc070, 0, 9, 1.2); flashL.position.set(SCX, SCY + 0.6, SCZ + 1.5); scene.add(flashL);
const smoke = Array.from({ length: 14 }, (_, i) => { const r = rng(700 + i); const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), flat(i % 2 ? 0xc8c0b8 : 0xa8a098)), 0.02); m.visible = false; scene.add(m);
  m.userData = { d: V((r() - 0.5) * 2.2, 0.2 + r() * 1.3, (r() - 0.3) * 1.0), s: 0.7 + r() * 0.8, k: r() * 0.15 }; return m; });

// =====================================================================================
// JARDÍN (x = 120): una esfera de adorno sobre un pedestal
// =====================================================================================
backdrop(DX, [[0, '#6aa8dc'], [0.6, '#bfe0f0'], [1, '#fbe8c0']]);
k.cloud(DX - 2.5, 6.0, -12.5, 1.0); k.cloud(DX + 3, 7.0, -12.5, 0.8);
surface(scene, tex.grass({ base: '#6fb84a', blade: '#579a38', light: '#8fd062', seed: 12 }, 14, 10), 44, 30, DX, 0.001, 0, true);
surface(scene, tex.cobble({ base: '#cfc4ae', line: '#9a8f7a', rows: 4, cols: 3 }, 12, 1), 24, 1.2, DX, 0.003, -2.35, true);
picture(scene, 7.5, 3.6, DX + 0.2, 1.8, -3.4, (g, W, H) => {
  const r = rng(3), roofH = H * 0.24;
  g.fillStyle = '#9a3a2a'; g.beginPath(); g.moveTo(-4, roofH); g.lineTo(W * 0.06, 0); g.lineTo(W * 0.94, 0); g.lineTo(W + 4, roofH); g.fill();
  g.strokeStyle = '#6a2418'; g.lineWidth = 5; for (let x = 0; x < W; x += 22) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x - 4, roofH); g.stroke(); }
  g.fillStyle = '#f2c88a'; g.fillRect(0, roofH, W, H - roofH); g.fillStyle = 'rgba(0,0,0,0.05)'; for (let i = 0; i < 40; i++) g.fillRect(r() * W, roofH + r() * (H - roofH), 30, 7);
  g.fillStyle = '#3f8a8a'; g.fillRect(0, H - 22, W, 22);
  for (const x of [0.12, 0.3, 0.7, 0.88]) { const wx = W * x - 34, wy = roofH + 30; g.fillStyle = '#2a3a5a'; g.fillRect(wx, wy, 68, 100); g.fillStyle = '#ffe9a3'; g.fillRect(wx + 8, wy + 8, 52, 40);
    g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(wx, wy, 68, 100); for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(wx + i * 17, wy); g.lineTo(wx + i * 17, wy + 100); g.stroke(); }
    g.fillStyle = '#3f8a8a'; g.fillRect(wx - 16, wy, 14, 100); g.fillRect(wx + 70, wy, 14, 100); }
  g.fillStyle = '#7a4b2a'; g.fillRect(W * 0.5 - 40, H - 150, 80, 128); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(W * 0.5 - 40, H - 150, 80, 128);
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(0, roofH, W, H - roofH);
}, 512);
for (let x = -3.6; x <= 3.6; x += 0.24) block(scene, 0xf6f1e6, DX + x - 0.05, DX + x + 0.05, 0, 0.72, -1.55, -1.61, 0.008);
for (const y of [0.25, 0.55]) block(scene, 0xf6f1e6, DX - 3.7, DX + 3.7, y, y + 0.06, -1.62, -1.66, 0.008);
banana(DX - 3.0, -2.0, 1.3, 501, { fruit: true }); banana(DX + 3.2, -2.1, 1.4, 502);
const flowers = [];
for (const [x, z] of [[-1.7, 0.55], [-1.35, 0.85], [-2.1, 0.25], [1.4, -0.9], [1.8, -0.6], [-1.6, -0.9]]) { const b = bush(DX + x, 0.22, z, 0.28, 0x3f8a34);
  for (let i = 0; i < 4; i++) { const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat([0xe83a4a, 0xffd23a, 0xf07ab0][i % 3])), 0.008); f.position.set(DX + x + 0.2 * Math.cos(i * 1.7), 0.32 + 0.08 * (i % 2), z + 0.2 * Math.sin(i * 1.7) + 0.08); scene.add(f); flowers.push(f); } }
const ped = new THREE.Group(); ped.position.set(DX + 0.35, 0, -0.55); scene.add(ped);
{ const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.32, 18), flat(0xe6dccb)), 0.014); base.position.y = 0.16; ped.add(base);
  const top = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 18), flat(0xd8ccb8)), 0.012); top.position.y = 0.35; ped.add(top); }
const gardenBall = stoneBall(0.45, 2); gardenBall.position.set(DX + 0.35, 0.38 + 0.43, -0.55);
const can = new THREE.Group(); scene.add(can);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.2, 14), flat(0x5a9ad0)), 0.01); can.add(b);
  const sp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 0.28, 8), flat(0x5a9ad0)), 0.006); sp.position.set(-0.17, 0.04, 0); sp.rotation.z = 1.0; can.add(sp);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 14, PI), flat(0x3a6a9a)); hd.position.set(0.0, 0.1, 0); can.add(hd); }
const drops = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), basic(0xbfe0ff)); scene.add(m); return m; });
k.walker({ toon: { shirt: 0x3f6ea8, skin: 0xd09a70, hair: 0x2b1a12, hat: { type: 'boater', color: 0xf0d78a }, detail: ['collar'] }, cx: DX, z: -2.35, speed: 0.6, off: 2, dir: 1, span: 9 });

// =====================================================================================
// MUSEO NACIONAL (x = 160): la esfera partida que se rearma
// =====================================================================================
surface(scene, tex.tiles({ base: '#c9b48a', line: '#8a7650', n: 4, seed: 6 }, 14, 10), 44, 30, MX, 0.001, 0, true);
surface(scene, tex.stripes({ a: '#d8c8a8', b: '#cfbe9c', dot: '#c4b08a' }, 18, 5), 40, 12, MX, 6, -2.0);
k.plane(scene, 0x6a3a1e, 40, 0.22, MX, 0.11, -1.99);
{ const s = k.sign('MUSEO NACIONAL', 2.0, 0.36, { bg: '#f3ead2', fg: '#1e1428' }); s.position.set(MX + 0.1, 2.75, -1.97); scene.add(s); }
picture(scene, 0.8, 0.8, MX - 1.7, 1.9, -1.97, (g, W, H) => { g.fillStyle = '#2a2a3a'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8b830';
  g.beginPath(); g.ellipse(W / 2, H * 0.55, W * 0.26, H * 0.2, 0, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * W * 0.13, H * 0.36, W * 0.08, 0, 7); g.fill(); g.beginPath(); g.ellipse(W / 2 + s * W * 0.3, H * 0.75, W * 0.1, H * 0.05, s * 0.5, 0, 7); g.fill(); }
  g.fillStyle = '#1e1428'; for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * W * 0.13, H * 0.36, W * 0.035, 0, 7); g.fill(); }
  g.strokeStyle = '#d9a441'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16); });
picture(scene, 0.8, 0.8, MX + 1.9, 1.9, -1.97, (g, W, H) => { g.fillStyle = '#3a2a2a'; g.fillRect(0, 0, W, H); g.fillStyle = '#c87a4a';
  g.beginPath(); g.moveTo(W * 0.3, H * 0.8); g.quadraticCurveTo(W * 0.2, H * 0.35, W * 0.5, H * 0.25); g.quadraticCurveTo(W * 0.8, H * 0.35, W * 0.7, H * 0.8); g.closePath(); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(W * 0.3, H * (0.45 + i * 0.12)); g.lineTo(W * 0.7, H * (0.45 + i * 0.12)); g.stroke(); }
  g.strokeStyle = '#d9a441'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16); });
const spots = [];
for (const x of [-1.7, 0.1, 1.9]) { const cone = new THREE.Mesh(new THREE.ConeGeometry(0.6, 2.6, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); cone.position.set(MX + x, 2.2, -1.2); scene.add(cone); spots.push(cone);
  block(scene, 0x2b2f3a, MX + x - 0.08, MX + x + 0.08, 3.45, 3.6, -1.1, -1.3, 0.008); }
{ const pl = new THREE.PointLight(0xfff0c8, 5, 6, 1.2); pl.position.set(MX + 0.1, 2.6, 0.6); scene.add(pl); }
block(scene, 0x3a3450, MX - 0.75, MX + 0.95, 0, 0.25, -0.15, -1.45, 0.016);
block(scene, 0xd9a441, MX - 0.78, MX + 0.98, 0.25, 0.28, -0.12, -1.48, 0.008);
const MSX = MX + 0.1, MSY = 0.88, MSZ = -0.8, MSR = 0.6;
const crackMat = stoneMat(31, { base: '#8e8983', cracks: 3 });
const mHalfL = halfBall(MSR, -1, crackMat), mHalfR = halfBall(MSR, 1, crackMat); scene.add(mHalfL, mHalfR);
const seam = new THREE.Mesh(new THREE.TorusGeometry(MSR * 1.004, 0.012, 6, 40), INK); seam.rotation.y = PI / 2; seam.position.set(MSX, MSY, MSZ); scene.add(seam);
for (const x of [-0.75, 1.0]) { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 10), flat(0xd9a441)), 0.008); p.position.set(MX + x, 0.425, 0.4); scene.add(p);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.04, 14), flat(0xd9a441)), 0.008); b.position.set(MX + x, 0.02, 0.4); scene.add(b);
  const tp = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), flat(0xd9a441)), 0.008); tp.position.set(MX + x, 0.87, 0.4); scene.add(tp); }
{ const curve = new THREE.CatmullRomCurve3([V(MX - 0.75, 0.8, 0.4), V(MX + 0.125, 0.58, 0.42), V(MX + 1.0, 0.8, 0.4)]);
  const rope = outlined(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.022, 6), flat(0xb02a3a)), 0.008); scene.add(rope); }
{ const plq = k.sign('ESFERA DEL DIQUÍS', 0.7, 0.16, { bg: '#1e1428', fg: '#ffd23a' }); plq.position.set(MX + 0.1, 0.14, -0.13); scene.add(plq); }
k.walker({ toon: { shirt: 0x6a5a8a, skin: 0xe8bf98, hair: 0x6b4a2a, detail: ['collar'] }, cx: MX + 0.2, z: -1.75, speed: 0.35, off: 4, dir: -1, span: 6 });

// =====================================================================================
// FINCA 6 (x = 200): la fila de esferas, la casa del jefe, el cartel de la UNESCO y el "?"
// =====================================================================================
hillsAt(EX, -14, [[-9, 8, 0x4a2f52], [2, 10, 0x3e2848], [12, 7, 0x4a2f52]]);
surface(scene, tex.grass({ base: '#5a8a3a', blade: '#466e2c', light: '#78a64e', seed: 14 }, 14, 10), 44, 30, EX, 0.001, 0, true);
{ const d = surface(scene, dirtTex, 1.1, 6.0, EX + 0.6, 0.004, -2.0, true); }
for (let i = 0; i < 9; i++) jungleTree(EX - 9 + i * 2.3 + (i % 2) * 0.5, -9.5 - (i % 3) * 0.9, 3.8 + (i % 3) * 0.5, i % 2 ? 0x2f6a3a : 0x285a34);
for (const [x, z, s] of [[-3.4, -3.2, 1.3], [3.6, -3.4, 1.3], [-4.8, -5.8, 1.4], [4.6, -6.2, 1.4], [-2.2, -6.8, 1.3], [2.8, -7.3, 1.3]]) banana(EX + x, z, s, 600 + x * 10, { fruit: s > 1.35 });
const clE1 = k.cloud(EX - 3, 8.2, -12, 1.1), clE2 = k.cloud(EX + 3.6, 9.2, -12, 0.85);
for (const cl of [clE1, clE2]) cl.children.forEach(ch => ch.material.color.set(0xe8909a));
k.birds([[EX, 6.6, 2], [EX, 7.2, 8]], -9);
const house = hut(EX + 0.6, -5.4, 1.35, 0xc49064);
const row = [[-0.9, 0.55, 0.7], [-0.75, -0.75, 0.5], [-0.6, -1.85, 0.6], [-0.45, -2.9, 0.42], [-0.3, -3.8, 0.5]].map(([x, z, r], i) => { const m = stoneBall(r, i); m.position.set(EX + x, r * 0.94, z); return m; });
const BIGE = row[0].position;
const unesco = new THREE.Group(); unesco.position.set(EX + 1.75, 0, 0.3); scene.add(unesco);
{ for (const x of [-0.6, 0.6]) block(unesco, 0x6a4a32, x - 0.04, x + 0.04, 0, 1.15, 0.04, -0.04, 0.01);
  const p = picture(unesco, 1.5, 0.95, 0, 1.6, 0.05, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#2f6a8a'; g.fillRect(12, 12, W - 24, H - 24);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = '800 70px Montserrat'; g.fillText('UNESCO', W / 2, H * 0.3);
    g.font = '800 34px Montserrat'; g.fillText('PATRIMONIO', W / 2, H * 0.52); g.fillText('DE LA HUMANIDAD', W / 2, H * 0.67);
    g.fillStyle = '#ffd23a'; g.font = '800 58px Montserrat'; g.fillText('2014', W / 2, H * 0.89); }, 512); }
const confetti = Array.from({ length: 30 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.035), new THREE.MeshBasicMaterial({ color: [0xffd23a, 0xe83a4a, 0x3fa8e0, 0x59c36a, 0xf07ab0][i % 5], side: THREE.DoubleSide })); m.visible = false; scene.add(m); const r = rng(800 + i); m.userData = [r(), r(), r(), r()]; return m; });
const tablet = new THREE.Group(); tablet.position.set(EX + 1.3, 0, -3.45); scene.add(tablet);
{ const s = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.72, 0.09), SM[2]), 0.014); s.position.y = 0.36; tablet.add(s); }
fireflies(EX, -0.5, 26, 8, 6, 0.3, 3.0);
k.walker({ toon: { shirt: 0xe0605a, skin: 0xf0c8a0, hair: 0xc98a3a, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['collar'] }, cx: EX + 3.4, z: -1.7, speed: 0.4, off: 2, dir: 1, span: 2.6 });

// =====================================================================================
// POSES
// =====================================================================================
const head = { w1: V(0, 0, 0), w2: V(0, 0, 0), a1: V(0, 0, 0), a2: V(0, 0, 0), h1: V(0, 0, 0), h2: V(0, 0, 0), la: V(0, 0, 0), vi: V(0, 0, 0), ra: V(0, 0, 0), ch: V(0, 0, 0) };
const CAM = V(0, 1.4, 9);                                       // "mirar a cámara": un punto lejos hacia +z
const camAt = (x, y = 1.45) => V(x + 0.15, y, 9);
/** Machetazo: a = 1 arriba, 0 abajo; hit = tiempo desde el último golpe. */
function chop(t, k0, rate = 1.7) { const u = ((t * rate + k0) % 1 + 1) % 1; const a = u < 0.6 ? u / 0.6 : u < 0.72 ? 1 - (u - 0.6) / 0.12 : 0; return { a, hit: (u >= 0.72 ? u - 0.72 : u + 0.28) / rate }; }
const W1X0 = AX - 1.85, W1Z0 = 0.75, W2X0 = AX + 3.05, W2Z0 = 0.7;
const W1SX = AX - 0.98, W1SZ = -0.55;                         // al lado de la esfera
const CLEAR = T.impos - 0.25;

function poseA(t) {
  const on = t < c[3]; for (const o of [W1, W2, driver]) o.root.visible = on; mac1.visible = on && t < c[1] + 1.4; mac2.visible = on && t < c[2] - 0.8;
  if (!on) { tiny.visible = false; return; }
  // --- obrero 1 ---
  let p;
  if (t < CLEAR) {
    const ch = chop(t, 0.1), x = W1X0;
    p = { x, z: W1Z0, face: 0.95, look: t < 1.2 ? V(x + 0.8, 1.0, W1Z0 + 1.6) : V(x + 0.9, 1.1, W1Z0 + 1.2), handR: V(x + lerp(0.55, 0.14, ch.a), lerp(0.82, 1.78, ch.a), W1Z0 + lerp(0.42, 0.16, ch.a)), wR: 1,
      handL: V(x + 0.15, 0.95, W1Z0 + 0.3), wL: 0.5, lean: 0.1 + 0.12 * (1 - ch.a), mood: 'effort' };
    mac1.rotation.set(0, 0, lerp(-1.95, 0.5, ch.a)); leaves1(t, t - ch.hit, AX - 1.2, 0.9, W1Z0 - 0.1, 0.6);
  } else if (t < c[1] + 1.4) {
    const x = lerp(W1X0, W1X0 - 0.35, back(lin(t, CLEAR, CLEAR + 0.4)));
    p = { x, z: W1Z0, face: 0.6, y: hop(t, CLEAR + 0.05, 0.22), squash: settle(t, CLEAR + 0.45, 0.16), look: t < T.perf ? V(GSX, 1.4, GSZ) : t < c[1] + 0.2 ? camAt(x) : V(GSX, 1.6, GSZ),
      handR: V(x + 0.3, 1.55, W1Z0 + 0.3), wR: win(t, CLEAR, c[1], 0.2), handL: V(x - 0.3, 1.5, W1Z0 + 0.3), wL: win(t, CLEAR, c[1], 0.2),
      ...moodAt(t, [[0, 'effort'], [CLEAR, 'surprised'], [T.perf + 0.3, 'happy']]) };
    mac1.rotation.set(0, 0, -0.3);
  } else if (t < T.pesa - 0.1) {
    const wk = go(t, c[1] + 1.4, c[1] + 3.4, W1X0 - 0.35, W1SX, 0.42), z = lerp(W1Z0, W1SZ, lin(t, c[1] + 1.4, c[1] + 3.4));
    const arrived = t > c[1] + 3.4;
    p = arrived ? { x: W1SX, z: W1SZ, face: 0.45, look: t < T.grande ? V(GSX, 1.7, GSZ) : camAt(W1SX), handR: V(W1SX + 0.42, 1.25, W1SZ + 0.02), wR: 1, handL: talk(t, W1SX, W1SZ, -1, 1), wL: t > T.grande ? 0.7 : 0.3,
      squash: settle(t, c[1] + 3.4, 0.1) * breathe(t), ...moodAt(t, [[0, 'happy'], [T.grande, 'surprised'], [T.metros + 0.4, 'happy']]) }
      : { ...wk, z, mood: 'happy' };
    mac1.rotation.set(0, 0, -0.3);
  } else {
    const push = t < T.diec + 0.6, sh = push ? 0.02 * Math.sin(t * 40) : 0;
    p = { x: W1SX + sh, z: W1SZ, face: push ? 1.05 : 0.5, lean: push ? 0.38 : 0.05, crouch: push ? 0.25 : 0,
      look: push ? (t < T.diec - 0.2 ? V(GSX, 1.0, GSZ) : camAt(W1SX, 1.2)) : camAt(W1SX), handR: push ? V(W1SX + 0.45, 1.05, W1SZ - 0.12) : V(W1SX + 0.2, 1.62, W1SZ + 0.2), wR: 1,
      handL: push ? V(W1SX + 0.42, 1.3, W1SZ - 0.3) : V(W1SX - 0.25, 0.95, W1SZ + 0.25), wL: push ? 1 : 0.4,
      squash: push ? 1 : settle(t, T.diec + 0.6, 0.14), ...moodAt(t, [[0, 'happy'], [T.pesa, 'effort'], [T.diec + 0.6, 'worried']]) };
  }
  W1.pose(alive({ blink: blinkAt(t, 0), ...p }, t, 0)); W1.head.getWorldPosition(head.w1);
  W1.hand(1, hv); mac1.position.copy(hv);
  // --- obrero 2 ---
  if (t < CLEAR) {
    const ch = chop(t, 0.55, 1.6), x = W2X0;
    p = { x, z: W2Z0, face: -0.95, look: V(x - 0.9, 1.1, W2Z0 - 0.1), handR: V(x - lerp(0.55, 0.14, ch.a), lerp(0.82, 1.78, ch.a), W2Z0 + lerp(0.42, 0.16, ch.a)), wR: 1,
      handL: V(x - 0.15, 0.95, W2Z0 + 0.3), wL: 0.5, lean: 0.1 + 0.12 * (1 - ch.a), mood: 'effort' };
    mac2.rotation.set(0, 0, -lerp(-1.95, 0.5, ch.a)); leaves2(t, t - ch.hit, AX + 2.35, 0.9, W2Z0 - 0.1, 0.6);
  } else if (t < c[2] - 0.7) {
    const x = lerp(W2X0, W2X0 + 0.3, back(lin(t, CLEAR, CLEAR + 0.4))), point = win(t, T.aparecen - 0.2, c[2] - 0.8, 0.25);
    p = { x, z: W2Z0, face: -0.5, y: hop(t, CLEAR + 0.1, 0.2), squash: settle(t, CLEAR + 0.5, 0.16), look: t < c[1] ? V(GSX, 1.4, GSZ) : t < T.aparecen - 0.2 ? camAt(x) : V(AX + 1, 1.2, -6),
      handR: point > 0 ? V(x - 0.45, 1.5, W2Z0 - 0.2) : V(x - 0.3, 1.5, W2Z0 + 0.3), wR: Math.max(win(t, CLEAR, c[1], 0.2), point), handL: talk(t, x, W2Z0, 1, 2), wL: win(t, c[1], T.aparecen, 0.3) * 0.7,
      ...moodAt(t, [[0, 'effort'], [CLEAR, 'surprised'], [c[1] + 0.4, 'happy'], [T.aparecen, 'surprised']]) };
    mac2.rotation.set(0, 0, 0.3);
  } else {
    const x = W2X0 + 0.3, bend = win(t, c[2] - 0.75, c[2] - 0.2, 0.2), holding = t > c[2] - 0.4;
    p = { x, z: W2Z0, face: -0.3, crouch: 0.8 * bend, lean: 0.3 * bend, look: t < c[2] ? V(x - 0.3, 0.2, W2Z0 + 0.4) : t < T.grande - 0.1 ? V(x - 0.25, 1.4, W2Z0 + 0.5) : t < T.metros ? camAt(x) : V(GSX, 1.6, GSZ),
      handR: holding ? (t < T.grande ? V(x - 0.24, 1.32, W2Z0 + 0.38) : V(x - 0.3, 1.1, W2Z0 + 0.3)) : V(x - 0.3, 0.12, W2Z0 + 0.38), wR: Math.max(bend, holding ? 1 : 0),
      handL: talk(t, x, W2Z0, 1, 2), wL: t > T.grande ? 0.6 : 0.2, squash: breathe(t, 2),
      ...moodAt(t, [[0, 'happy'], [c[2], 'surprised'], [T.pocos + 0.4, 'happy'], [T.grande, 'surprised'], [T.diec, 'surprised']]) };
  }
  W2.pose(alive({ blink: blinkAt(t, 0.8), ...p }, t, 2)); W2.head.getWorldPosition(head.w2);
  W2.hand(1, hv); mac2.position.copy(hv);
  if (t > c[2] - 0.4) { tiny.position.copy(hv).add(tmp.set(0, 0.05, 0.04)); } else tiny.position.set(W2X0 - 0.0, 0.06, W2Z0 + 0.38);
  tiny.visible = true;
  // --- tractor y conductor ---
  const tx = lerp(TRX0, TRX1, lin(t, 0, TRT1)), moving = t < TRT1, idle = 0.012 * Math.sin(t * 38);
  tractor.g.position.set(tx, Math.abs(idle) + (moving ? 0.015 * Math.abs(Math.sin(t * 9)) : 0), -0.65); tractor.g.rotation.z = moving ? 0.015 * Math.sin(t * 7) : 0;
  tractor.wheels.forEach(w => { w.rotation.z = -(tx - TRX0) / 0.15 * (w.rotation.y ? -1 : 1); });
  tractor.g.updateMatrixWorld(true);
  const dx = tx - 0.45;
  const wave = win(t, 2.0, 3.3, 0.2);
  driver.pose(alive({ x: dx, y: 0.24 + Math.abs(idle) * 2, z: -0.65, face: 0.75, crouch: 1, look: t < 1.6 ? V(tx + 2, 1.4, 1) : camAt(dx, 1.6),
    handR: V(tx - 0.12, 1.02, -0.55), wR: 1, handL: wave > 0 ? V(dx + 0.15 + 0.06 * Math.sin(t * 12), 1.78, -0.4) : V(tx - 0.12, 1.02, -0.75), wL: 1,
    ...moodAt(t, [[0, 'happy'], [CLEAR, 'surprised'], [c[1] + 0.5, 'happy']]) }, t, 4));
  // humo del caño
  const sx = tx + 0.45, sy = 1.55;
  puffA(t, Math.floor(t / 1.0) * 1.0, sx, -0.65, -1, sy); puffB(t, Math.floor((t - 0.5) / 1.0) * 1.0 + 0.5, sx, -0.65, -1, sy);
  // arbusto que empuja la pala
  const bx = tx + 1.55, roll = t < TRT1 ? (tx - TRX0) / 0.5 : (TRX1 - TRX0) / 0.5 + 1.2 * back(lin(t, TRT1, TRT1 + 0.5));
  pushBush.position.set(bx + (t > TRT1 ? 0.35 * back(lin(t, TRT1, TRT1 + 0.5)) : 0), 0.48 - (t > TRT1 ? 0.15 * prog(t, TRT1, TRT1 + 0.5) : 0), -0.65); pushBush.rotation.z = -roll;
  pushBush.scale.set(1.1, t > TRT1 ? lerp(1, 0.7, prog(t, TRT1, TRT1 + 0.5)) : 1, 1);
}

function poseB(t) {
  const on = t >= c[3] && t < c[4]; A1.root.visible = A2.root.visible = hammer.visible = on; if (!on) return;
  // artesano que golpea
  const u = (((t - c[3]) * 2.3) % 1), a = u < 0.62 ? u / 0.62 : u < 0.74 ? 1 - (u - 0.62) / 0.12 : 0, hit = (u >= 0.74 ? u - 0.74 : u + 0.26) / 2.3;
  const x1 = RSX - 0.82, z1 = 0.35, S = V(RSX - 0.26, 0.74, 0.42);
  A1.pose(alive({ x: x1, z: z1, face: 0.95, crouch: 0.55, lean: 0.12 + 0.12 * (1 - a), squash: breathe(t),
    look: t < c[3] + 0.6 ? camAt(x1, 1.2) : t > T.maquinas - 0.1 && t < T.golpeando - 0.2 ? camAt(x1, 1.2) : S,
    handR: V(lerp(S.x, x1 + 0.3, a), lerp(S.y + 0.02, 1.32, a), lerp(S.z, z1 + 0.35, a)), wR: 1, handL: V(RSX - 0.38, 0.55, 0.55), wL: 0.8,
    blink: blinkAt(t, 0.4), ...moodAt(t, [[0, 'effort'], [T.maquinas - 0.1, 'happy'], [T.golpeando - 0.2, 'effort']]) }, t, 1));
  A1.head.getWorldPosition(head.a1); A1.hand(1, hammer.position); hammer.rotation.set(t * 3, t * 2, 0);
  chips(t, t - hit, S.x + 0.04, S.y, S.z, 0.5, 0.7);
  rough.rotation.y = 0.15 * Math.sin((t - c[3]) * 1.2);
  // artesana que pule con arena
  const x2 = PSX + 0.85, z2 = 0.32, P = V(PSX + 0.3, 0.5, 0.5), ang = (t - c[3]) * 6.5;
  A2.pose(alive({ x: x2, z: z2, face: -0.95, crouch: 0.55, lean: 0.18, squash: breathe(t, 2),
    look: t < T.siglos || (t > T.maquinas - 0.1 && t < T.golpeando + 0.2) || t > T.arena + 0.1 ? camAt(x2, 1.2) : P,
    handR: V(P.x + 0.06 * Math.cos(ang), P.y + 0.06 * Math.sin(ang), P.z + 0.02), wR: 1, handL: V(P.x + 0.05 * Math.cos(ang + 2.5), P.y + 0.12 + 0.05 * Math.sin(ang + 2.5), P.z - 0.12), wL: 1,
    blink: blinkAt(t, 1.2), ...moodAt(t, [[0, 'neutral'], [T.siglos, 'effort'], [T.maquinas - 0.1, 'happy'], [T.puliendo, 'effort'], [T.arena + 0.1, 'happy']]) }, t, 3));
  A2.head.getWorldPosition(head.a2);
  polished.rotation.y = -0.4 * (t - c[3]);
}

const H1X = CX - 1.35, H1Z = 0.5, H2X0 = CX - 0.55, H2Z0 = 0.75, H2XD = CX + 1.85, H2ZD = -0.35;
const RUN0 = T.vuelan - 0.25, H2XR = CX - 1.05, H2ZR = 0.75, H1XR = CX - 1.8, H1ZR = 0.65;
function poseC(t) {
  const on = t >= c[4] && t < c[7]; H1.root.visible = H2.root.visible = lantern.visible = on; drill.visible = on && t > T.agujeros - 0.3 && t < RUN0;
  if (!on) return;
  const duck = win(t, EXP - 0.45, EXP + 0.45, 0.15);
  // buscador del farol
  let p;
  const hx = t < RUN0 ? H1X : lerp(H1X, H1XR, back(lin(t, RUN0, RUN0 + 0.45)));
  const hz = t < RUN0 ? H1Z : lerp(H1Z, H1ZR, lin(t, RUN0, RUN0 + 0.45));
  p = { x: hx, z: hz, face: t < c[5] ? 0.35 : t < RUN0 ? 0.6 : 0.2, squash: settle(t, RUN0 + 0.45, 0.12) * breathe(t, 1), crouch: 0.6 * duck, y: hop(t, EXP + 0.55, 0.14),
    look: t < c[4] + 0.6 ? camAt(hx) : t < c[5] ? (t < T.oro - 0.2 ? head.h2 : camAt(hx)) : t < T.tesoro ? head.h2 : t < RUN0 ? V(SCX, 1.0, SCZ) : t < EXP + 0.5 ? camAt(hx, 1.2) : V(SCX, 0.8, SCZ),
    handL: duck > 0.1 ? V(hx - 0.22, 1.42 - 0.13 * duck, hz + 0.1) : V(hx - 0.32, 1.12 + 0.03 * Math.sin(t * 2), hz + 0.32), wL: 1,
    handR: duck > 0.1 ? V(hx + 0.22, 1.42 - 0.13 * duck, hz + 0.1) : t >= c[5] && t < T.tesoro ? V(hx + 0.18, 1.38, hz + 0.3) : talk(t, hx, hz, 1, 1), wR: t >= c[5] && t < T.tesoro ? 1 : 0.7,
    lean: t >= c[5] && t < T.tesoro ? 0.15 : 0,
    blink: blinkAt(t, 0.2), ...moodAt(t, [[0, 'sly'], [T.oro - 0.1, 'happy'], [c[5], 'sly'], [EXP - 0.45, 'effort'], [EXP + 0.4, 'surprised'], [T.nada, 'worried']]) };
  H1.pose(alive(p, t, 1)); H1.head.getWorldPosition(head.h1); H1.hand(0, lantern.position); lantern.position.y -= 0.24; lantern.rotation.z = 0.12 * Math.sin(t * 2.3);
  // el del taladro
  const W0 = T.tesoro + 0.45, W1t = T.agujeros - 0.15;
  let x2, z2, face2, extra = {};
  if (t < W0) { x2 = H2X0; z2 = H2Z0; face2 = -0.3; }
  else if (t < W1t) { const g = go(t, W0, W1t, H2X0, H2XD, 0.6); x2 = g.x; z2 = lerp(H2Z0, H2ZD, lin(t, W0, W1t)); face2 = g.face; extra = { walk: g.walk, phase: g.phase, stride: 0.6, lean: 0.25 }; }
  else if (t < RUN0) { x2 = H2XD; z2 = H2ZD; face2 = -1.0; }
  else { const g = go(t, RUN0, RUN0 + 0.55, H2XD, H2XR, 0.85); x2 = g.x; z2 = lerp(H2ZD, H2ZR, lin(t, RUN0, RUN0 + 0.55)); face2 = t < RUN0 + 0.55 ? g.face : 0.3; extra = { walk: g.walk, phase: g.phase, stride: 0.85, lean: t < RUN0 + 0.55 ? 0.3 : 0 }; }
  const drilling = t > T.agujeros - 0.15 && t < RUN0;
  const D0 = tmp2.copy(holeAt).addScaledVector(HN, 0.3);
  H2.pose(alive({ x: x2, z: z2, face: face2, ...extra, squash: settle(t, RUN0 + 0.55, 0.14) * breathe(t, 2), crouch: 0.6 * duck, y: hop(t, EXP + 0.6, 0.16),
    look: t < c[4] + 1.2 ? head.h1 : t < c[5] ? camAt(x2) : t < W0 ? head.h1 : drilling ? holeAt : t < RUN0 + 0.6 ? camAt(x2, 1.2) : t < T.solo - 0.1 ? V(SCX, 0.8, SCZ) : camAt(x2),
    handR: duck > 0.1 ? V(x2 + 0.22, 1.42 - 0.13 * duck, z2 + 0.1) : drilling ? V(D0.x + 0.06 * Math.cos(t * 16), D0.y + 0.3 + 0.06 * Math.sin(t * 16), D0.z) : t < W0 ? talk(t, x2, z2, 1, 2) : V(x2 + 0.3, 1.0, z2 + 0.3), wR: duck > 0.1 || drilling ? 1 : 0.6,
    handL: duck > 0.1 ? V(x2 - 0.22, 1.42 - 0.13 * duck, z2 + 0.1) : drilling ? D0 : t > T.nada && t < T.solo + 0.6 ? V(x2 - 0.12, 1.5, z2 + 0.3) : V(x2 - 0.3, 1.0, z2 + 0.3), wL: duck > 0.1 || drilling || (t > T.nada && t < T.solo + 0.6) ? 1 : 0.4,
    blink: blinkAt(t, 0.9), ...moodAt(t, [[0, 'neutral'], [T.historia, 'sly'], [T.oro - 0.1, 'happy'], [c[5], 'surprised'], [T.tesoro, 'sly'], [T.agujeros - 0.1, 'effort'], [RUN0, 'surprised'], [EXP - 0.45, 'effort'], [EXP + 0.4, 'surprised'], [T.nada, 'worried']]) }, t, 2));
  H2.head.getWorldPosition(head.h2);
  if (drill.visible) { drill.position.copy(holeAt).addScaledVector(HN, 0.01); drill.quaternion.setFromUnitVectors(V(0, 1, 0), HN); drill.userData.crank.rotation.y = t * 16; }
}

function poseD(t) {
  const on = t >= c[7] && t < MUS; lady.root.visible = can.visible = on; drops.forEach(d => { d.visible = on && t < T.jardines - 0.1; });
  if (!on) return;
  const x = DX - 0.8, z = 0.35, water = t < T.jardines - 0.1;
  lady.pose(alive({ x, z, face: water ? -0.7 : 0.35, squash: breathe(t, 3), y: hop(t, T.jardines - 0.05, 0.12),
    look: water ? V(DX - 1.7, 0.3, 0.6) : t < T.jardines + 0.6 ? gardenBall.position : camAt(x),
    handR: water ? V(x - 0.35, 0.95, z + 0.2) : V(x + 0.45, 1.25, z - 0.2), wR: 1, handL: water ? V(x - 0.2, 0.85, z + 0.3) : talk(t, x, z, -1, 3), wL: 0.8,
    blink: blinkAt(t, 0.5), ...moodAt(t, [[0, 'neutral'], [T.jardines - 0.1, 'happy']]) }, t, 3));
  lady.head.getWorldPosition(head.la);
  if (water) { lady.hand(1, can.position); can.position.y -= 0.05; can.rotation.z = 0.5;
    drops.forEach((d, i) => { const u = ((t * 1.6 + i / 8) % 1); d.position.set(can.position.x - 0.28 - 0.45 * u, can.position.y - 0.05 - 0.7 * u * u, can.position.z + 0.05 + 0.1 * Math.sin(i)); }); }
  else { lady.hand(0, can.position); can.position.y -= 0.12; can.rotation.z = 0; }
}

function poseM(t) {
  const on = t >= MUS && t < c[8]; visitor.root.visible = on; if (!on) return;
  const x = MX - 1.05, z = 0.75;
  visitor.pose(alive({ x, z, face: t < T.rearman + 0.4 ? 0.8 : 0.35, squash: breathe(t, 5), y: hop(t, T.rearman + 0.2, 0.14),
    look: t < T.rearman + 0.6 ? V(MSX, MSY, MSZ) : camAt(x), handL: t > T.rearman + 0.2 ? V(x - 0.3, 1.45, z + 0.25) : V(x - 0.25, 0.95, z + 0.3), wL: t > T.rearman + 0.2 ? 1 : 0.4,
    handR: t > T.museo ? V(x + 0.45, 1.25, z - 0.1) : V(x + 0.25, 0.95, z + 0.3), wR: t > T.museo ? 1 : 0.4,
    blink: blinkAt(t, 1.4), ...moodAt(t, [[0, 'neutral'], [T.rearman, 'surprised'], [T.museo + 0.2, 'happy']]) }, t, 5));
  visitor.head.getWorldPosition(head.vi);
}

const RAX = EX + 0.45, RAZ = 0.8, CHX = EX + 0.6, CHZ = -3.55;
function poseE(t) {
  const on = t >= c[8]; ranger.root.visible = on; const chOn = t >= T.casas - 0.15 && t < c[10] + 0.1; chief.root.visible = chOn; tablet.visible = false;
  if (!on) return;
  const clap = t > T.patrimonio - 0.1 && t < c[9] + 0.2, cl = 0.07 * Math.abs(Math.sin(t * 13));
  const final = t > c[10];
  ranger.pose(alive({ x: RAX, z: RAZ, face: t < T.unesco - 0.3 ? -0.3 : t < c[9] ? 0.3 : -0.2, squash: breathe(t, 6), y: hop(t, T.catorce, 0.12) + (clap ? hop(t, T.patrimonio, 0.1) : 0),
    look: t < T.unesco - 0.3 ? V(BIGE.x, 1.0, BIGE.z) : t < T.unesco + 0.4 ? V(unesco.position.x, 1.6, 0.3) : camAt(RAX),
    handR: clap ? V(RAX + 0.03 + cl, 1.15, RAZ + 0.35) : final ? V(RAX + 0.12, 1.75, RAZ + 0.05) : t > T.unesco - 0.2 && t < T.patrimonio ? V(RAX + 0.5, 1.45, RAZ - 0.2) : talk(t, RAX, RAZ, 1, 4), wR: 1,
    handL: clap ? V(RAX - 0.03 - cl, 1.15, RAZ + 0.35) : talk(t, RAX, RAZ, -1, 5), wL: clap ? 1 : 0.6,
    blink: blinkAt(t, 0.3), ...moodAt(t, [[0, 'happy'], [T.unesco, 'happy'], [c[9], 'neutral'], [T.pero9, 'worried'], [c[10], 'worried'], [T.nadie, 'surprised']]) }, t, 6));
  ranger.head.getWorldPosition(head.ra);
  if (chOn) {
    const shrug = t > T.escritos - 0.2 ? win(t, T.escritos - 0.2, c[10], 0.25) : 0;
    chief.pose(alive({ x: CHX, z: CHZ, face: 0.15, squash: settle(t, T.casas + 0.2, 0.2) * breathe(t, 7), y: hop(t, T.casas - 0.15, 0.35),
      look: t > T.pero9 - 0.2 && t < T.escritos ? V(tablet.position.x, 0.6, tablet.position.z) : camAt(CHX, 1.4),
      handR: shrug > 0 ? V(CHX + 0.42, 1.18 + 0.05 * Math.sin(t * 3), CHZ + 0.25) : t > T.fila ? talk(t, CHX, CHZ, 1, 6) : V(CHX + 0.25, 0.85, CHZ + 0.2), wR: shrug > 0 ? 1 : 0.6,
      handL: shrug > 0 ? V(CHX - 0.42, 1.18 + 0.05 * Math.sin(t * 3 + 1), CHZ + 0.25) : V(CHX - 0.25, 0.85, CHZ + 0.2), wL: shrug > 0 ? 1 : 0.4,
      tilt: 0.15 * shrug, blink: blinkAt(t, 1.7), ...moodAt(t, [[0, 'happy'], [T.pero9, 'neutral'], [T.escritos, 'worried']]) }, t, 7));
    chief.head.getWorldPosition(head.ch);
  }
}

// =====================================================================================
// CUADRO
// =====================================================================================
const SUN = k.light.sun;
const LOOKS = [ // [desde, color sol, intensidad, color ambiente, intensidad]
  [0, 0xffb27a, 1.7, 0xe9d0ff, 1.45], [c[3], 0xffd59a, 1.8, 0xffe6c8, 1.55], [c[4], 0x9aa8ff, 1.05, 0x8f9ad8, 1.3],
  [c[7], 0xfff0d6, 1.9, 0xe9e0ff, 1.6], [MUS, 0xfff4e0, 1.5, 0xf0e8ff, 1.6], [c[8], 0xffa070, 1.6, 0xe0c8ff, 1.45]];
const nightC = new THREE.Color(0x9aa8ff), tmpC = new THREE.Color();
function frame(t) {
  allBits.forEach(b => b.hide()); sweat.forEach(s => { s.visible = false; });
  poseA(t); poseB(t); poseC(t); poseD(t); poseM(t); poseE(t);
  // luz de cada lugar
  let L = LOOKS[0]; for (const l of LOOKS) if (t >= l[0]) L = l;
  SUN.color.set(L[1]); SUN.intensity = L[2]; AMB.color.set(L[3]); AMB.intensity = L[4];
  if (t > c[10] - 0.2) { const n = prog(t, c[10] - 0.2, c[10] + 0.8); SUN.color.lerp(nightC, n); SUN.intensity = lerp(1.6, 1.15, n); AMB.color.lerp(tmpC.set(0x9aa0e0), n); AMB.intensity = lerp(1.45, 1.3, n); }
  // vegetación que se mece, llamas, estrellas
  plants.forEach(p => { p.g.rotation.z = 0.025 * Math.sin(t * 1.3 + p.k); p.leaves.forEach(l => { l.tl.rotation.z = l.z0 + 0.06 * Math.sin(t * 1.8 + l.k); }); });
  flames.forEach(f => { const fl = 0.86 + 0.1 * Math.sin(t * 17 + f.k) + 0.06 * Math.sin(t * 29 + f.k * 2);
    if (f.fo) { f.fo.scale.set(1, fl, 1); f.fi.scale.set(1, 0.9 + 0.2 * Math.sin(t * 23 + f.k), 1); f.g.rotation.z = 0.06 * Math.sin(t * 7 + f.k); }
    f.gl.material.opacity = 0.45 + 0.15 * fl; if (f.pl) f.pl.intensity = f.base * fl; });
  stars.forEach(s => s.scale.setScalar(0.7 + 0.3 * Math.sin(t * 3 + s.userData.tw)));
  rays.forEach((r, i) => { r.material.opacity = 0.4 + 0.15 * Math.sin(t * 1.1 + i * 1.7); });
  flies.forEach(f => { const pos = f.m.geometry.attributes.position, on = f.cx === EX ? prog(t, c[10] - 0.3, c[10] + 0.7) : 1;
    f.m.visible = on > 0.01; f.m.material.opacity = on * (0.55 + 0.45 * Math.sin(t * 5 + f.p * 2.5));
    f.seed.forEach(([a, b, cc, d], i) => { pos.setXYZ(i, f.cx + (a - 0.5) * f.sx + 0.4 * Math.sin(t * (0.5 + d) + i), f.y0 + (f.y1 - f.y0) * b + 0.25 * Math.sin(t * (0.7 + cc) + i * 2), f.cz + (cc - 0.5) * f.sz + 0.3 * Math.cos(t * (0.6 + a) + i)); });
    pos.needsUpdate = true; });

  // ---------- selva: el monte que se cae, la esfera, el bananal ----------
  curtain.forEach(b => { const d = b.userData, t0 = CLEAR + d.i * 0.035, u = prog(t, t0, t0 + 0.35);
    const shake = t < CLEAR ? 0.03 * Math.sin(t * 23 + d.i) * (d.x < GSX ? 1 : 1) : 0;
    b.visible = u < 0.99; b.scale.setScalar(Math.max(1 - u, 0.001) * (1 + shake));
    b.position.set(d.x + (d.x - GSX) * 1.6 * u, d.y + 0.6 * u - 2.5 * u * u, d.z + 1.2 * u); });
  leavesBig(t, CLEAR, GSX, 1.2, 0.3, 0.9, 1.6);
  giant.rotation.y = 0.04 * Math.sin(t * 0.5);
  shine.material.opacity = t >= T.bolas - 0.2 && t < c[3] ? 0.3 + 0.12 * Math.sin(t * 3) : 0.12;
  field.forEach(m => { const s = back(lin(t, m.userData.t0, m.userData.t0 + 0.3)); m.visible = s > 0.01; m.scale.setScalar(Math.max(s, 0.001)); });
  { const rs = t < c[3] ? back(lin(t, T.metros - 0.35, T.metros + 0.05)) * (1 - prog(t, c[3] - 0.2, c[3])) : 0; ruler.visible = rs > 0.01; ruler.scale.set(1, Math.max(rs, 0.001), 1); }
  if (t > T.pesa && t < c[3]) sweat.forEach((s, i) => { const u = ((t - T.pesa) * 1.4 + i / 3) % 1; s.visible = true; s.position.set(head.w1.x + (i - 1) * 0.22 * (0.6 + u), head.w1.y + 0.3 - 0.25 * u * u + 0.1 * u, head.w1.z + 0.2); s.scale.setScalar(1 - 0.5 * u); });
  // ---------- aldea ----------
  pShine.material.opacity = t >= T.puliendo && t < c[4] ? 0.55 + 0.25 * Math.sin(t * 6) : 0;
  { const pos = sand.geometry.attributes.position; const on = t >= c[3] && t < c[4]; sand.visible = on;
    if (on) { A2.hand(1, hv); for (let i = 0; i < 24; i++) { const u = (t * 1.3 + i / 24) % 1; pos.setXYZ(i, hv.x + 0.05 * Math.sin(i * 2.1) - 0.05 * u, hv.y - 0.45 * u, hv.z + 0.04 * Math.cos(i * 1.3)); } pos.needsUpdate = true; } }
  puffC(t, Math.floor(t / 0.9) * 0.9, fire.position.x, fire.position.z, 0.3, 0.4); puffD(t, Math.floor((t - 0.45) / 0.9) * 0.9 + 0.45, fire.position.x, fire.position.z, -0.3, 0.45);
  // ---------- noche: globo, rayos X, agujero, dinamita, explosión ----------
  const bk = t >= c[4] && t < c[5] ? popIn(t, T.oro - 0.35, c[5] - 0.05) : 0; bubble.visible = bk > 0.01; bubble.scale.setScalar(Math.max(bk, 0.001));
  bubble.position.set(head.h2.x + 0.35, head.h2.y + 0.62 + 0.03 * Math.sin(t * 3), head.h2.z + 0.1);
  const xk = t >= c[5] && t < c[6] ? popIn(t, T.tesoro - 0.3, T.agujeros - 0.35) : 0; xray.visible = xk > 0.01; xray.scale.setScalar(Math.max(xk, 0.001)); xray.rotation.z = 0.04 * Math.sin(t * 2);
  const blown = t >= EXP;
  nightBall.visible = !blown; halfL.visible = halfR.visible = blown && t < c[7];
  const hk = t >= c[5] ? back(lin(t, T.agujeros + 0.25, T.agujeros + 0.5)) : 0; hole.visible = !blown && hk > 0.01; hole.scale.setScalar(Math.max(hk, 0.001));
  const dk = t >= c[5] ? back(lin(t, RUN0 - 0.35, RUN0 - 0.1)) : 0; dyn.visible = !blown && dk > 0.01; dyn.scale.setScalar(Math.max(dk, 0.001));
  k.glyphAt(fuseSpark, tmp.copy(holeAt).addScaledVector(HN, 0.5).add(vtmp.set(0.08, 0.03, 0)), 0, 0, dyn.visible ? 0.8 + 0.4 * Math.sin(t * 40) : 0, t * 10);
  if (blown) { const u = back(lin(t, EXP, EXP + 0.4)), w = 0.55 * u, spin = 0.6 * u;
    halfL.position.set(SCX - w, SCY, SCZ + 0.05 * u); halfL.rotation.set(0, -spin, 0.22 * u);
    halfR.position.set(SCX + w, SCY, SCZ + 0.05 * u); halfR.rotation.set(0, spin, -0.22 * u); }
  const bs = t >= EXP - 0.02 && t < EXP + 0.7 ? back(lin(t, EXP, EXP + 0.12)) * (1 - prog(t, EXP + 0.45, EXP + 0.7)) : 0;
  boomStar.visible = bs > 0.01; boomStar.scale.setScalar(Math.max(bs, 0.001) * (1 + 0.05 * Math.sin(t * 40))); boomStar.rotation.z = 0.1 * Math.sin(t * 20);
  const fk = t >= EXP ? Math.exp(-(t - EXP) * 5) : 0; flash.material.opacity = 0.9 * fk; flashL.intensity = 40 * fk;
  smoke.forEach(m => { const d = m.userData, u = (t - EXP - d.k) / 1.1; m.visible = u > 0 && u < 1 && t < c[7];
    if (m.visible) { m.position.set(SCX + d.d.x * (0.4 + 0.6 * u), SCY + 0.1 + d.d.y * (0.3 + 0.5 * u), SCZ + 0.4 + d.d.z * 0.6 * u); m.scale.setScalar(d.s * Math.min(u * 5, 1) * (1 - u * u)); } });
  rocks(t, EXP, SCX, SCY + 0.3, SCZ + 0.4, 0.9, 1.5);
  puffE(t, EXP + 0.05, SCX - 0.5, SCZ + 0.4, -1); puffF(t, EXP + 0.05, SCX + 0.5, SCZ + 0.4, 1);
  puffG(t, T.vuelan - 0.25, H2XD - 0.2, H2ZD, 1);
  // ---------- jardín y museo ----------
  gardenBall.rotation.y = 0.2 * Math.sin(t * 0.7);
  flowers.forEach((f, i) => { f.rotation.z = 0.2 * Math.sin(t * 2 + i); });
  { const u = t < MUS ? 0 : back(lin(t, T.rearman - 0.15, T.rearman + 0.3)), gap = lerp(0.42, 0, u), sp = lerp(0.55, 0, u);
    mHalfL.position.set(MSX - gap, MSY + 0.12 * (1 - u), MSZ); mHalfL.rotation.set(0, -sp, 0.25 * (1 - u));
    mHalfR.position.set(MSX + gap, MSY + 0.12 * (1 - u), MSZ); mHalfR.rotation.set(0, sp, -0.25 * (1 - u)); seam.visible = u > 0.95;
    const bob = 0.03 * Math.sin(t * 3) * (1 - u); mHalfL.position.y += bob; mHalfR.position.y -= bob; }
  spots.forEach((s, i) => { s.material.opacity = 0.1 + 0.03 * Math.sin(t * 1.5 + i); });
  // ---------- finca 6 ----------
  const uk = t >= c[8] ? back(lin(t, T.unesco - 0.25, T.unesco + 0.1)) : 0; unesco.scale.set(1, Math.max(uk, 0.001), 1); unesco.visible = uk > 0.01 || t < c[8];
  unesco.rotation.z = 0.02 * Math.sin(t * 1.4) * uk;
  confetti.forEach((m, i) => { const [a, b, cc, d] = m.userData, u = (t - T.patrimonio + 0.1 - a * 0.4) / 1.6; m.visible = t < c[9] + 0.3 && u > 0 && u < 1;
    if (m.visible) { m.position.set(RAX + 0.6 + (b - 0.5) * 3, 3.0 - 2.8 * u, RAZ - 0.5 + (cc - 0.5) * 1.5); m.rotation.set(t * 5 + i, t * 3 + d * 6, t * 4); } });
  const tk = t >= c[9] ? popIn(t, T.escritos - 0.4, c[10] + 0.1) : 0; tablet.visible = tk > 0.01; tablet.scale.setScalar(Math.max(tk, 0.001)); tablet.rotation.y = -0.4 + 0.05 * Math.sin(t * 2);
  k.glyphAt(xMark, tmp.set(tablet.position.x, 0.4, tablet.position.z + 0.1), 0, 0, t >= c[9] ? popIn(t, T.escritos - 0.1, c[10] + 0.1) : 0, -0.1);
  row.forEach((m, i) => { m.rotation.y = 0.1 * Math.sin(t * 0.6 + i); });
  if (t >= c[8]) { puffA(t, T.casas - 0.2, CHX - 0.2, CHZ + 0.2, -1); puffB(t, T.casas - 0.2, CHX + 0.2, CHZ + 0.2, 1); puffC(t, c[10] + 0.05, CHX, CHZ + 0.2, 1); }
  const qk = t >= c[10] ? back(lin(t, T.para - 0.1, T.para + 0.3)) : 0;
  k.glyphAt(bigQ, tmp.set(BIGE.x + 0.6, 2.55 + 0.06 * Math.sin(t * 3), BIGE.z), 0, 0, qk * (1 + 0.06 * Math.sin(t * 6)), 0.12 * Math.sin(t * 2.2));

  // ---------- signos sobre cabezas ----------
  const bang1 = (t < c[1] ? popIn(t, CLEAR, T.perf) : 0), bang2 = t >= c[4] && t < c[7] ? popIn(t, RUN0, EXP + 0.3) : 0;
  k.glyphAt(bangs[0], t < c[3] ? head.w1 : head.h2, 0.05, 0.62, Math.max(bang1, bang2), 0.1 * Math.sin(t * 8));
  k.glyphAt(bangs[1], t < c[3] ? head.w2 : head.h1, 0.05, 0.62, t < c[3] ? bang1 : bang2, -0.1 * Math.sin(t * 8));
  const qAt = t < c[7] ? head.h2 : t < c[10] ? head.ch : head.ra;
  const qOn = (t >= c[6] && t < c[7] ? popIn(t, T.nada, T.solo - 0.1) : 0) + (t >= c[9] && t < c[10] ? popIn(t, T.leyendas - 0.1, c[10]) : 0);
  qMarks.forEach((m, i) => k.glyphAt(m, qAt, [-0.42, 0, 0.42][i], 0.5 + [0, 0.16, 0][i] + 0.04 * Math.sin(t * 5 + i), qOn, 0.15 * Math.sin(t * 4 + i)));
  sparks.forEach((m, i) => { let on = 0, P = tmp, dx = 0, dy = 0;
    if (t < c[1]) { on = popIn(t, T.bolas - 0.1, c[1] + 0.3); P = tmp.set(GSX, GSR - 0.1, GSZ + 0.8); dx = [-1.3, 1.3, -0.9, 0.95, 0, -1.4, 1.4][i]; dy = [0.6, 0.7, 1.25, 1.2, 1.55, -0.3, -0.2][i]; }
    else if (t >= c[3] && t < c[4]) { on = popIn(t, T.arena - 0.2, c[4]); P = tmp.set(PSX, PSR, 0.3); dx = [-0.45, 0.45, -0.3, 0.32, 0, -0.5, 0.5][i]; dy = [0.25, 0.3, 0.6, 0.55, 0.7, -0.05, 0][i]; }
    else if (t >= c[8] && t < c[9]) { on = popIn(t, T.patrimonio - 0.2, c[9]); P = tmp.set(unesco.position.x, 1.6, unesco.position.z + 0.1); dx = [-0.9, 0.9, -0.7, 0.75, 0, -0.95, 0.95][i]; dy = [0.4, 0.45, 0.65, 0.6, 0.7, -0.3, -0.25][i]; }
    else if (t >= c[9] && t < c[10]) { on = popIn(t, T.casas - 0.2, T.casas + 1.2); P = tmp.copy(head.ch); dx = [-0.45, 0.45, -0.35, 0.4, 0, -0.5, 0.5][i]; dy = [0.4, 0.42, -0.1, -0.15, 0.62, -0.5, -0.45][i]; }
    k.glyphAt(m, P, dx, dy, on * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
}

// =====================================================================================
// CÁMARA
// =====================================================================================
k.shots([
  // selva
  { t: 0, pos: [AX - 1.9, 2.2, 7.4], look: [AX - 1.9, 1.1, -0.2] },
  { t: 1.3, pos: [AX - 2.5, 2.0, 6.3], look: [AX - 2.2, 1.2, 0], glide: true },
  { t: T.trab - 0.15, pos: [AX - 2.3, 1.7, 5.3], look: [AX - 1.7, 1.2, 0.5] },
  { t: CLEAR - 0.1, pos: [AX + 0.6, 2.2, 8.8], look: [AX + 0.6, 1.4, -0.8] },
  { t: T.bolas - 0.1, pos: [AX + 0.6, 1.9, 5.9], look: [AX + 0.6, 1.35, -1.2] },
  { t: T.perf + 0.1, pos: [AX - 2.0, 1.55, 2.7], look: [AX - 2.0, 1.4, 0.6] },
  { t: c[1], pos: [AX + 0.5, 4.2, 12], look: [AX + 0.5, 1.3, -3] },
  { t: T.bananas - 0.25, pos: [AX + 3.2, 1.8, 3.4], look: [AX + 3.9, 1.4, -2.4] },
  { t: T.delta - 0.2, pos: [AX + 0.5, 3.6, 10], look: [AX + 0.5, 1.2, -3] },
  { t: T.aparecen - 0.05, pos: [AX + 1, 6, 15], look: [AX + 1, 0.6, -5.5], glide: true },
  { t: T.pocos - 0.25, pos: [AX + 2.9, 1.6, 4.3], look: [AX + 2.9, 1.3, 0.7] },
  { t: T.grande - 0.2, pos: [AX + 0.95, 2.3, 10.2], look: [AX + 0.95, 1.3, -0.8] },
  { t: T.pesa - 0.15, pos: [AX - 0.55, 1.55, 3.3], look: [AX - 0.4, 1.2, -0.6] },
  { t: T.diec + 0.35, pos: [AX + 0.1, 1.9, 6.4], look: [AX + 0.1, 1.3, -1] },
  // aldea (flashback)
  { t: c[3], pos: [RSX - 0.3, 1.5, 4.6], look: [RSX - 0.3, 0.95, 0.3], cut: true },
  { t: T.pueblo + 0.35, pos: [BX + 0.3, 2.6, 8.8], look: [BX + 0.3, 1.3, -1.2] },
  { t: T.maquinas - 0.2, pos: [BX + 0.3, 1.6, 5.0], look: [BX + 0.3, 0.9, 0.2] },
  { t: T.golpeando - 0.15, pos: [RSX - 0.45, 1.3, 4.0], look: [RSX - 0.4, 0.85, 0.25] },
  { t: T.puliendo - 0.15, pos: [PSX + 0.2, 1.3, 4.2], look: [PSX + 0.2, 0.85, 0.3] },
  // noche
  { t: c[4], pos: [H1X + 0.1, 1.5, 3.8], look: [H1X + 0.1, 1.38, 0.5], cut: true },
  { t: c[4] + 0.7, pos: [CX + 0.1, 2.0, 7.0], look: [CX + 0.1, 1.2, -0.5] },
  { t: T.oro - 0.35, pos: [H2X0 + 0.15, 1.95, 3.3], look: [H2X0 + 0.15, 1.75, 0.6] },
  { t: c[5], pos: [CX - 0.95, 1.6, 6.4], look: [CX - 0.95, 1.35, 0.5] },
  { t: T.tesoro - 0.3, pos: [SCX, 1.4, 3.6], look: [SCX, 0.9, -0.6] },
  { t: T.agujeros - 0.2, pos: [SCX + 1.15, 1.35, 2.7], look: [SCX + 0.9, 0.95, -0.5] },
  { t: RUN0 - 0.05, pos: [CX - 0.25, 1.8, 7.4], look: [CX - 0.25, 1.0, -0.4] },
  { t: c[6], pos: [SCX - 0.8, 1.8, 9.4], look: [SCX - 0.8, 0.8, -0.9] },
  { t: T.solo - 0.15, pos: [H2XR - 0.1, 1.55, 4.0], look: [H2XR - 0.1, 1.35, 0.5] },
  // jardín
  { t: c[7], pos: [DX - 0.4, 1.6, 5.8], look: [DX - 0.4, 1.0, -0.4], cut: true },
  { t: T.jardines - 0.15, pos: [DX - 0.1, 1.45, 5.4], look: [DX - 0.1, 0.95, -0.2] },
  // museo
  { t: MUS, pos: [MX - 0.4, 1.7, 5.6], look: [MX - 0.4, 1.0, -0.8], cut: true },
  { t: T.rearman - 0.25, pos: [MSX, 1.3, 2.9], look: [MSX, 0.85, -0.8] },
  { t: T.museo, pos: [MX - 0.45, 1.7, 4.4], look: [MX - 0.45, 1.2, 0.2] },
  // finca 6
  { t: c[8], pos: [EX + 0.2, 2.6, 9.5], look: [EX + 0.2, 1.4, -2], cut: true },
  { t: T.unesco - 0.25, pos: [EX + 1.35, 1.8, 6.4], look: [EX + 1.35, 1.5, 0.2] },
  { t: T.patrimonio + 0.1, pos: [EX + 1.15, 1.7, 7.6], look: [EX + 1.15, 1.45, 0.6] },
  { t: c[9], pos: [EX - 1.0, 1.4, 5.8], look: [EX + 0.1, 1.0, -1.5] },
  { t: T.casas - 0.25, pos: [EX + 0.5, 4.4, 2.8], look: [EX + 0.5, 1.1, -3.6] },
  { t: T.pero9 - 0.1, pos: [EX + 0.95, 1.6, 0.9], look: [EX + 0.95, 1.3, -3.5] },
  { t: c[10], pos: [EX - 0.1, 1.9, 6.4], look: [EX - 0.1, 1.6, -0.4] },
  { t: T.nadie - 0.15, pos: [EX - 0.1, 1.9, 5.2], look: [EX - 0.1, 1.7, 0.3] },
]);
k.follow(t => t < c[3] ? (t < CLEAR ? head.w1 : t < c[1] ? giant.position : head.w1) : t < c[4] ? head.a1 : t < c[7] ? head.h2 : t < MUS ? head.la : t < c[8] ? head.vi : t < c[9] ? head.ra : t < c[10] ? head.ch : BIGE);

// =====================================================================================
// CARTELES
// =====================================================================================
const above = (v, dy) => () => tmp2.copy(v).setY(v.y + dy);
tag({ text: 'Años 30', big: true, off: BIG, from: 0.15, to: 1.5 });
tag({ text: 'Costa Rica', big: true, off: BIG, from: 1.55, to: CLEAR - 0.15 });
tag({ text: 'Tractor', at: () => tmp2.set(tractor.g.position.x + 0.2, 1.6, -0.65), off: [0, -90], from: 0.6, to: T.trab - 0.2 });
tag({ text: '¡Casi perfectas!', big: true, off: BIG, from: T.bolas, to: c[1] });
tag({ text: 'Bananeras', at: () => tmp2.set(AX + 4.1, 2.1, -2.3), off: [0, -120], from: T.bananas - 0.1, to: T.delta - 0.25 });
tag({ text: 'Delta del Diquís', big: true, off: BIG, from: T.delta, to: T.aparecen - 0.1 });
tag({ text: '¡Cientos!', big: true, off: BIG, from: T.aparecen + 0.2, to: c[2] });
tag({ text: 'Pocos centímetros', at: () => tiny.position, off: [-150, -170], from: T.pocos, to: T.grande - 0.25 });
tag({ text: '+2,5 m', at: () => tmp2.set(ruler.position.x, 2.6, ruler.position.z), off: [0, -60], from: T.metros, to: T.pesa - 0.2 });
tag({ text: '16 toneladas', big: true, off: BIG, from: T.diec - 0.1, to: c[3] });
tag({ text: 'Hace siglos', big: true, off: BIG, from: T.siglos - 0.15, to: T.maquinas - 0.15 });
tag({ text: 'Sin máquinas', big: true, off: BIG, from: T.maquinas - 0.1, to: T.golpeando - 0.2 });
tag({ text: 'Piedra contra piedra', at: () => hammer.position, off: [40, -220], from: T.golpeando, to: T.puliendo - 0.2 });
tag({ text: 'Arena', at: () => sandPile.position, off: [60, -80], from: T.arena - 0.1, to: c[4] });
tag({ text: '¿Oro?', big: true, off: BIG, from: T.oro - 0.1, to: c[5] });
tag({ text: '¿Tesoro adentro?', big: true, off: BIG, from: T.tesoro - 0.1, to: T.agujeros - 0.25 });
tag({ text: 'Dinamita', at: () => dyn.position, off: [-40, -170], from: RUN0 - 0.15, to: EXP - 0.05 });
tag({ text: '¡Nada!', big: true, off: BIG, from: T.nada - 0.05, to: T.solo - 0.1 });
tag({ text: 'Solo piedra', big: true, off: BIG, from: T.solo, to: c[7] });
tag({ text: 'Adorno de jardín', big: true, off: BIG, from: T.adorno - 0.1, to: MUS - 0.05 });
tag({ text: 'Rearmadas', big: true, off: BIG, from: T.rearman + 0.1, to: c[8] });
tag({ text: '2014', big: true, off: BIG, from: T.catorce - 0.1, to: T.unesco - 0.3 });
tag({ text: '¡Patrimonio!', big: true, off: BIG, from: T.patrimonio - 0.1, to: c[9] });
tag({ text: 'En fila', big: true, off: BIG, from: T.fila - 0.1, to: T.casas - 0.3 });
tag({ text: 'Casa del jefe', at: above(head.ch, 0.5), off: [0, -120], from: T.jefes - 0.1, to: T.pero9 - 0.2 });
tag({ text: 'Sin escritos', big: true, off: BIG, from: T.escritos - 0.1, to: T.leyendas - 0.1 });
tag({ text: 'Ni leyendas', big: true, off: BIG, from: T.leyendas, to: c[10] });
tag({ text: '¿Para qué?', big: true, off: BIG, from: T.para + 0.2, to: END + 1 });

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.45);
sfx(0.4, 'roll', 0.35);
sfx(CLEAR, 'thud', 0.6);
sfx(T.bolas - 0.15, 'riser_to', 0.9); sfx(T.bolas - 0.15, 'boom', 0.5);
for (const d of [0, 0.4, 0.8]) sfx(T.aparecen + d, 'pop', 0.35);
sfx(T.pesa + 0.1, 'thud', 0.4);
sfx(T.diec - 0.1, 'riser_to', 0.8); sfx(T.diec - 0.1, 'boom', 0.45);
for (let i = 0; i < 3; i++) sfx(T.golpeando + 0.1 + i * 0.43, 'tap', 0.45);
sfx(T.oro - 0.15, 'riser_to', 0.8); sfx(T.oro - 0.15, 'pop', 0.5);
sfx(T.agujeros - 0.1, 'drill', 0.5);
sfx(RUN0 - 0.3, 'hiss', 0.45);
sfx(EXP, 'riser_to', 0.9); sfx(EXP, 'boom', 0.9); sfx(EXP + 0.05, 'thud', 0.7);
sfx(T.solo - 0.1, 'thud', 0.35);
sfx(T.rearman + 0.1, 'clang', 0.55);
sfx(T.unesco - 0.25, 'riser_to', 0.8); sfx(T.unesco - 0.25, 'boom', 0.45);
sfx(T.casas - 0.15, 'puff', 0.5);
sfx(T.escritos - 0.4, 'thud', 0.4);
sfx(T.para - 0.1, 'riser_to', 1); sfx(T.para - 0.1, 'boom', 0.6);

k.run(frame);
