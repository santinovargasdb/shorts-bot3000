// Episodio (misterios): el manuscrito Voynich, el libro que nadie puede leer.
// Decorados lado a lado en x:  0 ESTUDIO (escritorio con el libro)   12 teorías (tres columnas, mismo estudio)
//   -12 trato del librero (mismo estudio)   40 CRIPTÓGRAFOS (dos pizarras)   80 LABORATORIO (carbono 14)   160 BIBLIOTECA (vitrina)
// Cuadro 0: el sabio sobre el libro gigante, hojas que pasan y renglones raros que suben de la página.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic } from '/lib/decor.js';

const k = await setup('voynich', { sky: [[0, '#1a1830'], [1, '#3a2f4a']], light: { ambient: 1.55, sun: 1.4 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xffe6cc);
const G = k.glyphAt;
const SX = 0, TX = 12, DX = -12, BX = 40, LX = 80, FX = 160;

// ---------------- tiempos ----------------
const T = {
  libro: at('libro', 0), plantas: at('plantas', c[1]), estrellas: at('estrellas', c[1]), figuras: at('figuras', c[1]),
  intentaron: at('intentaron', c[2]), guerra: at('guerra', c[2]), fracasaron: at('fracasaron', c[2]),
  midieron: at('midieron', c[3]), carbono: at('carbono', c[3]), pergamino: at('pergamino', c[3]), quince: at('quince', c[3]),
  descarta: at('descarta', c[4]), autor: at('autor', c[4]), fraile: at('fraile', c[4]),
  raro: at('raro', c[5]), garabato: at('garabato', c[5]),
  palabras: at('palabras', c[6]), repiten: at('repiten', c[6]), idiomas: at('idiomas', c[6]), decir: at('decir', c[6]),
  idioma: at('idioma', c[7]), perdido: at('perdido', c[7]), codigo: at('codigo', c[7]),
  engano: at('engano', c[8]), probar: at('probar', c[8]),
  librero: at('librero', c[9]), compro: at('compro', c[9]), hoy: at('hoy', c[9]), biblio: at('biblioteca', c[9]),
  nadie: at('nadie', c[10]),
};

// ---------------- utilidades de dibujo ----------------
function rngS(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = cvTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.5) { return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); }

/** Una "palabra" con letras raras (bucles, palitos, ganchos), como la escritura del manuscrito. Devuelve el ancho. */
function squig(g, x, y, s, rnd, col = '#3b2a1a') {
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.17); g.lineCap = 'round'; g.lineJoin = 'round';
  const n = 3 + Math.floor(rnd() * 4); let cx = x;
  for (let i = 0; i < n; i++) {
    const t = Math.floor(rnd() * 5), w = s * 0.55; g.beginPath();
    if (t === 0) g.arc(cx + w / 2, y, w / 2, 0, 7);
    else if (t === 1) { g.moveTo(cx + w / 2, y - s * 0.7); g.lineTo(cx + w / 2, y + s * 0.4); g.moveTo(cx + w / 2, y - s * 0.2); g.quadraticCurveTo(cx + w * 1.1, y - s * 0.5, cx + w * 0.9, y - s * 0.05); }
    else if (t === 2) { g.moveTo(cx, y + s * 0.3); g.quadraticCurveTo(cx + w * 0.5, y - s * 0.6, cx + w, y + s * 0.3); }
    else if (t === 3) { g.moveTo(cx, y - s * 0.3); g.bezierCurveTo(cx + w, y - s * 0.5, cx, y + s * 0.4, cx + w, y + s * 0.3); }
    else { g.moveTo(cx + w * 0.2, y - s * 0.6); g.lineTo(cx + w * 0.2, y + s * 0.4); g.moveTo(cx + w * 0.7, y - s * 0.6); g.lineTo(cx + w * 0.7, y + s * 0.4); g.moveTo(cx + w * 0.2, y - s * 0.1); g.lineTo(cx + w * 0.7, y - s * 0.1); }
    g.stroke(); cx += w * 1.1;
  }
  return cx - x;
}
function rows(g, x0, x1, y0, y1, s, rnd, col) { for (let y = y0; y < y1; y += s * 1.9) { let x = x0; while (x < x1 - s * 2.5) { x += squig(g, x, y, s, rnd, col) + s * 0.7; } } }
/** Página de pergamino: texto, planta, astros, baños o cosmos. */
const pagePaint = (kind, seed) => (g, W, H) => {
  const r = rngS(seed), INKC = '#3b2a1a';
  g.fillStyle = '#e8d8a8'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(150,110,60,0.14)'; g.beginPath(); g.arc(r() * W, r() * H, 20 + r() * 40, 0, 7); g.fill(); }
  g.strokeStyle = '#b89a60'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
  const sz = W / 26;
  g.lineWidth = Math.max(3, W / 60); g.lineJoin = 'round'; g.lineCap = 'round';
  if (kind === 'text') rows(g, W * 0.1, W * 0.92, H * 0.07, H * 0.95, sz, r, INKC);
  if (kind === 'plant') {
    const cx = W / 2 + (r() - 0.5) * 20, top = H * 0.16, base = H * 0.66;
    g.strokeStyle = INKC; g.fillStyle = '#d3a878';
    for (const dx of [-W * 0.16, 0, W * 0.15]) { g.beginPath(); g.ellipse(cx + dx, base + H * 0.05, W * 0.07, H * 0.05, 0, 0, 7); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(cx, base); g.quadraticCurveTo(cx + (r() - 0.5) * 80, (top + base) / 2, cx, top); g.stroke();
    const cols = ['#3f8f5a', '#7a5aa8', '#c84a4a', '#3f6ea8'];
    for (let i = 0; i < 6; i++) { const y = top + (base - top) * (0.2 + i * 0.13), s = i % 2 ? 1 : -1; g.fillStyle = cols[(i + Math.floor(r() * 3)) % 4]; g.beginPath(); g.ellipse(cx + s * W * 0.17, y, W * 0.15, H * 0.05, s * -0.5, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = r() > 0.5 ? '#c84a4a' : '#d9a441'; g.beginPath(); g.arc(cx, top - 4, W * 0.1, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#e8d8a8'; g.beginPath(); g.arc(cx, top - 4, W * 0.035, 0, 7); g.fill(); g.stroke();
    rows(g, W * 0.1, W * 0.92, H * 0.82, H * 0.97, sz, r, INKC);
  }
  if (kind === 'astro') {
    const cx = W / 2, cy = H * 0.4, R = W * 0.4;
    g.strokeStyle = INKC; g.fillStyle = '#3f6ea8'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#e8d8a8'; g.beginPath(); g.arc(cx, cy, R * 0.72, 0, 7); g.fill(); g.stroke();
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; g.fillStyle = '#d9a441'; g.beginPath(); g.arc(cx + Math.cos(a) * R * 0.86, cy + Math.sin(a) * R * 0.86, W * 0.022, 0, 7); g.fill(); }
    g.fillStyle = '#c84a4a'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, rr = i % 2 ? R * 0.2 : R * 0.6; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke();
    rows(g, W * 0.1, W * 0.92, H * 0.78, H * 0.97, sz, r, INKC);
  }
  if (kind === 'cosmo') {
    const cx = W / 2, cy = H * 0.42;
    ['#c84a4a', '#d9a441', '#3f8f5a', '#3f6ea8', '#e8d8a8'].forEach((col, i) => { g.fillStyle = col; g.strokeStyle = INKC; g.beginPath(); g.arc(cx, cy, W * (0.42 - i * 0.075), 0, 7); g.fill(); g.stroke(); });
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * W * 0.42, cy + Math.sin(a) * W * 0.42); g.stroke(); }
    rows(g, W * 0.1, W * 0.92, H * 0.82, H * 0.97, sz, r, INKC);
  }
  if (kind === 'bath') {
    g.strokeStyle = INKC;
    for (let i = 0; i < 3; i++) { const y = H * (0.08 + i * 0.28); g.fillStyle = '#5a9ad0'; g.beginPath(); g.roundRect ? g.roundRect(W * 0.14, y, W * 0.72, H * 0.2, 24) : g.rect(W * 0.14, y, W * 0.72, H * 0.2); g.fill(); g.stroke();
      for (let j = 0; j < 3; j++) { g.fillStyle = '#f2b8a0'; g.beginPath(); g.arc(W * (0.3 + j * 0.2), y + H * 0.08, W * 0.05, 0, 7); g.fill(); g.stroke(); } }
    g.strokeStyle = '#3f6ea8'; g.lineWidth = 10; g.beginPath(); g.moveTo(W * 0.5, H * 0.28); g.lineTo(W * 0.5, H * 0.36); g.moveTo(W * 0.5, H * 0.56); g.lineTo(W * 0.5, H * 0.64); g.stroke();
  }
};
/** Dibujito suelto sobre un óvalo de pergamino (para las figuras que flotan). */
function sticker(kind, seed, size = 0.62) {
  return picture(scene, size, size, 0, -50, 0, (g, W, H) => {
    g.save(); g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.47, H * 0.47, 0, 0, 7); g.clip(); pagePaint(kind, seed)(g, W, H); g.restore();
    g.strokeStyle = '#2a1a0e'; g.lineWidth = 9; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.47, H * 0.47, 0, 0, 7); g.stroke();
  }, 256);
}
function strip(seed) {
  return picture(scene, 0.42, 0.17, 0, -50, 0, (g, W, H) => {
    g.fillStyle = '#e8d8a8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#2a1a0e'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
    const r = rngS(seed); let x = 16; while (x < W - 70) x += squig(g, x, H / 2, H * 0.34, r) + 14;
  }, 256);
}

// =====================================================================================
// El libro: dos páginas, tapa, y una hoja que da la vuelta
// =====================================================================================
const KINDS = ['text', 'plant', 'astro', 'plant', 'bath', 'text', 'cosmo', 'plant', 'astro', 'text'];
const RT = KINDS.map((kd, i) => cvTex(256, 340, pagePaint(kd, 11 + i * 7)));
const LT = KINDS.map((kd, i) => cvTex(256, 340, pagePaint(KINDS[(i + 3) % KINDS.length], 41 + i * 5)));
function makeBook(s = 1) {
  const g = new THREE.Group(), inner = new THREE.Group(); inner.scale.setScalar(s); g.add(inner);
  block(inner, 0x6a3a22, -1.0, 1.0, -0.66, 0.66, 0.0, -0.12, 0.02);
  block(inner, 0xe9dcc0, -0.96, 0.96, -0.62, 0.62, 0.02, 0.0, 0.01);
  const mat = () => new THREE.MeshBasicMaterial({ map: RT[0] });
  const left = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.25), mat()), right = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.25), mat());
  left.position.set(-0.478, 0, 0.025); right.position.set(0.478, 0, 0.025); inner.add(left, right);
  const spine = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 1.25), INK); spine.position.set(0, 0, 0.03); inner.add(spine);
  const pivot = new THREE.Group(); pivot.position.set(0, 0, 0.04); inner.add(pivot);
  const ff = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.25), mat()), fb = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.25), mat());
  ff.position.x = 0.478; fb.position.x = 0.478; fb.rotation.y = PI; pivot.add(ff, fb);
  return { g, left, right, pivot, ff, fb };
}
function bookAnim(b, t, rate = 0.9, off = 0) {
  const x = t * rate + off, n = Math.floor(x), u = x - n, N = KINDS.length;
  b.ff.material.map = RT[n % N]; b.right.material.map = RT[(n + 1) % N]; b.fb.material.map = LT[n % N]; b.left.material.map = LT[(n + N - 1) % N];
  b.pivot.rotation.y = -PI * prog(u, 0.05, 0.62);
  b.pivot.position.z = 0.04 + 0.12 * Math.sin(PI * prog(u, 0.05, 0.62));
}

// =====================================================================================
// ESTUDIO (x = 0, 12, -12)
// =====================================================================================
function shelfPic(w, h, seed) {
  return picture(scene, w, h, 0, -50, 0, (g, W, H) => {
    const r = rngS(seed); g.fillStyle = '#2a1a12'; g.fillRect(0, 0, W, H);
    const rowsN = 3, rh = H / rowsN;
    for (let ri = 0; ri < rowsN; ri++) {
      let x = 6; while (x < W - 14) { const bw = 12 + r() * 16, bh = rh * (0.62 + r() * 0.3); g.fillStyle = ['#8a3a3a', '#3f6ea8', '#c9a46c', '#4f7a5a', '#6a3a6a', '#a05a2a'][Math.floor(r() * 6)]; g.fillRect(x, (ri + 1) * rh - 8 - bh, bw, bh); g.strokeStyle = '#1e1428'; g.lineWidth = 2; g.strokeRect(x, (ri + 1) * rh - 8 - bh, bw, bh); g.fillStyle = 'rgba(255,230,150,.6)'; g.fillRect(x + 2, (ri + 1) * rh - 8 - bh + bh * 0.2, bw - 4, 3); x += bw + 2; }
      g.fillStyle = '#5a3a22'; g.fillRect(0, (ri + 1) * rh - 8, W, 8);
    }
    g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(0, 0, W, H);
  }, 512);
}
surface(scene, tex.planks({ base: '#7a5a3a', line: '#4a3220', n: 7, seed: 3 }, 14, 6), 44, 16, SX, 0.001, 0.2, true);
{ const wall = surface(scene, tex.stripes({ a: '#4a3a5c', b: '#43345a' }, 22, 5), 44, 14, SX, 6.2, -2.5); }
block(scene, 0x2a1a12, -22, 22, 0, 0.75, -2.45, -2.6, 0.02);
for (const x of [-4.8, -2.6, -0.4, 1.8, 4.0, 10.0, 12.6, 15.2, -9.5, -12.5, -15.0]) { const s = shelfPic(2.0, 3.0, Math.floor(x * 7) + 90); s.position.set(x, 2.3, -2.4); }
windowPic(scene, 1.0, 1.4, -1.1, 3.2, -2.38, { sky: '#1b2650', curtain: '#6a2a3a' });
windowPic(scene, 1.0, 1.4, 13.8, 3.2, -2.38, { sky: '#1b2650', curtain: '#6a2a3a' });
{ const ray = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 4.4), new THREE.MeshBasicMaterial({ color: 0xbcd0ff, transparent: true, opacity: 0.07, depthWrite: false })); ray.position.set(-0.4, 1.9, -1.4); ray.rotation.z = -0.35; scene.add(ray); }
// escritorio y velas
block(scene, 0x5a3a22, -1.25, 1.25, 0.72, 0.82, 0.35, -0.85, 0.02);
for (const [x, z] of [[-1.15, 0.28], [1.15, 0.28], [-1.15, -0.78], [1.15, -0.78]]) block(scene, 0x3a2410, x - 0.06, x + 0.06, 0, 0.72, z + 0.06, z - 0.06, 0.012);
block(scene, 0x4a3222, -1.2, 1.2, 0.3, 0.72, 0.3, 0.26, 0.012);
const BOOK0 = makeBook(0.9); BOOK0.g.position.set(0, 0.96, 0.15); BOOK0.g.rotation.x = -1.2; scene.add(BOOK0.g);
const candles = [-1.05, 1.05].map(x => {
  const g = new THREE.Group(); g.position.set(x, 0.82, -0.3); scene.add(g);
  const cd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.34, 10), flat(0xf1e6c4)), 0.012); cd.position.y = 0.17; g.add(cd);
  const fl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 8), flat(0xffb43a)), 0.008); fl.position.y = 0.42; g.add(fl);
  const gl = glowMesh(0xffc070, 1.5, 0.45); gl.position.set(0, 0.45, 0.05); g.add(gl); g.userData = { fl, gl }; return g;
});
// columnas de las teorías (a la altura de la cabeza del sabio, en x = 12)
const PED = [TX - 1.35, TX, TX + 1.35];
PED.forEach(x => { block(scene, 0x4a3f66, x - 0.34, x + 0.34, 0, 1.95, -0.4, -1.0, 0.02); block(scene, 0x6a5f88, x - 0.42, x + 0.42, 1.95, 2.05, -0.3, -1.1, 0.02); });
const tablet = new THREE.Group(); tablet.position.set(PED[0], 2.5, -0.7); scene.add(tablet);
block(tablet, 0x8f8f98, -0.34, 0.34, -0.38, 0.38, 0.06, -0.06, 0.02);
picture(tablet, 0.56, 0.56, 0, 0, 0.065, (g, W, H) => { const r = rngS(5); rows(g, W * 0.1, W * 0.92, H * 0.14, H * 0.95, 20, r, '#2a2a30'); }, 256);
const lock = new THREE.Group(); lock.position.set(PED[1], 2.45, -0.7); scene.add(lock);
block(lock, 0xd9a441, -0.3, 0.3, -0.3, 0.12, 0.1, -0.1, 0.02);
{ const sh = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 16, PI), flat(0xb9bec8)), 0.012); sh.position.set(0, 0.12, 0); lock.add(sh);
  const kh = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), INK); kh.position.set(0, -0.08, 0.105); lock.add(kh); const ks = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.12), INK); ks.position.set(0, -0.16, 0.105); lock.add(ks); }
const hat = new THREE.Group(); hat.position.set(PED[2], 2.35, -0.7); scene.add(hat);
{ const band = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.12, 14), flat(0xf4f1e8)), 0.014); hat.add(band);
  const c1 = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 12), flat(0xc8443a)), 0.014); c1.position.set(-0.2, 0.3, 0); c1.rotation.z = 0.55; hat.add(c1);
  const c2 = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 12), flat(0x3f6ea8)), 0.014); c2.position.set(0.2, 0.3, 0); c2.rotation.z = -0.55; hat.add(c2);
  for (const [x, y] of [[-0.42, 0.55], [0.42, 0.55]]) { const bl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), flat(0xffd23a)), 0.01); bl.position.set(x, y, 0); hat.add(bl); } }
const pedGlow = PED.map(x => { const gl = glowMesh(0xbfa8ff, 2.4, 0.3); gl.position.set(x, 2.45, -0.5); scene.add(gl); return gl; });
// trato del librero (x = -12): lámpara de pared
{ const gl = glowMesh(0xffc070, 3.2, 0.3); gl.position.set(DX, 2.4, -2.3); scene.add(gl); block(scene, 0xd9a441, DX - 0.03, DX + 0.03, 2.2, 2.55, -2.2, -2.3, 0.01); }

// =====================================================================================
// CRIPTÓGRAFOS (x = 40)
// =====================================================================================
surface(scene, tex.planks({ base: '#5a5048', line: '#3a322c', n: 7, seed: 8 }, 14, 6), 44, 16, BX + 2, 0.001, 0.2, true);
surface(scene, tex.bricks({ base: '#7a8a92', mortar: '#566469', rows: 10, cols: 5 }, 12, 4), 44, 14, BX + 2, 6.2, -2.5);
block(scene, 0x3a4248, BX - 20, BX + 24, 0, 0.8, -2.45, -2.6, 0.02);
const B1 = BX - 1.6, B2 = BX + 2.6;
function board(x, y, w, h, paint) {
  block(scene, 0x6a4a2a, x - w / 2 - 0.1, x + w / 2 + 0.1, y - h / 2 - 0.1, y + h / 2 + 0.1, -2.38, -2.46, 0.02);
  return picture(scene, w, h, x, y, -2.33, paint, 512);
}
board(B1, 2.15, 2.4, 1.7, (g, W, H) => {
  g.fillStyle = '#23372f'; g.fillRect(0, 0, W, H); const r = rngS(77); rows(g, W * 0.06, W * 0.94, H * 0.1, H * 0.92, 20, r, '#e8e8e0');
  g.strokeStyle = '#ff6a6a'; g.lineWidth = 12; g.lineCap = 'round'; for (const [x, y] of [[0.78, 0.3], [0.3, 0.62], [0.7, 0.8]]) { g.beginPath(); g.moveTo(W * x - 22, H * y - 22); g.lineTo(W * x + 22, H * y + 22); g.moveTo(W * x + 22, H * y - 22); g.lineTo(W * x - 22, H * y + 22); g.stroke(); }
});
board(B2, 2.2, 2.8, 1.9, (g, W, H) => {
  g.fillStyle = '#23372f'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8e8e0'; g.font = '800 30px Montserrat'; g.textAlign = 'center';
  g.fillText('VOYNICH', W * 0.27, H * 0.12); g.fillText('IDIOMA REAL', W * 0.75, H * 0.12);
  g.strokeStyle = '#e8e8e0'; g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.5, H * 0.18); g.lineTo(W * 0.5, H * 0.95); g.moveTo(W * 0.06, H * 0.93); g.lineTo(W * 0.94, H * 0.93); g.stroke();
});
// barras que crecen: geometría de altura 1 con el pivote en la base, escala.y = altura real
const HEIGHTS = [1.0, 0.64, 0.48, 0.36, 0.28, 0.22, 0.18];
const barGeo = new THREE.BoxGeometry(0.15, 1, 0.05); barGeo.translate(0, 0.5, 0);
const mkBars = (cx, col, jit) => HEIGHTS.map((h, i) => { const m = outlined(new THREE.Mesh(barGeo, flat(col)), 0.012); m.userData = { h: h * 1.25 * (1 + jit * ((i * 5) % 3 - 1)), x: cx - 0.5 + i * 0.165 }; m.position.set(m.userData.x, 1.4, -2.28); m.scale.set(1, 0.001, 1); scene.add(m); return m; });
const barsL = mkBars(B2 - 0.6 + 0.0, 0xffe27a, 0), barsR = mkBars(B2 + 0.6 + 0.0, 0x7ad0ff, 0.04);
// reloj grande que gira
const clockG = new THREE.Group(); clockG.position.set(BX + 0.4, 3.75, -2.35); scene.add(clockG);
{ const face = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 24), flat(0xf4f1e8)), 0.018); face.rotation.x = PI / 2; clockG.add(face); }
const clockH = [0.3, 0.2].map((l, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, l), INK); m.geometry.translate(0, l / 2, 0); m.position.z = 0.05; clockG.add(m); return m; });
// escritorios con papeles
for (const x of [B1 - 0.5, B1 + 1.7]) { block(scene, 0x5a4a3a, x - 0.8, x + 0.8, 0.7, 0.78, 0.2, -0.7, 0.02); block(scene, 0x4a3a2a, x - 0.74, x + 0.74, 0, 0.7, 0.14, -0.64, 0.012); for (let i = 0; i < 3; i++) block(scene, 0xf4f1e8, x - 0.5 + i * 0.4, x - 0.2 + i * 0.4, 0.78, 0.84 + i * 0.03, 0.1, -0.3, 0.01); }
const wads = Array.from({ length: 8 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), flat(0xf4f1e8)), 0.01); m.visible = false; scene.add(m); return m; });
const sheets = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), new THREE.MeshBasicMaterial({ color: 0xf4f1e8, side: THREE.DoubleSide })); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// LABORATORIO (x = 80)
// =====================================================================================
surface(scene, tex.tiles({ base: '#c8d8d8', line: '#8fa8a8', n: 3 }, 14, 10), 44, 16, LX + 2, 0.001, 0.2, true);
surface(scene, tex.tiles({ base: '#a9bcc6', line: '#7f95a0', n: 3 }, 16, 6), 44, 14, LX + 2, 6.2, -2.5);
block(scene, 0x5a7a86, LX - 20, LX + 24, 0, 0.8, -2.45, -2.6, 0.02);
const MX = LX - 0.2;                                           // la máquina
block(scene, 0x6b7480, MX - 0.85, MX + 0.85, 0.35, 1.9, -0.6, -1.5, 0.025); block(scene, 0x4a525c, MX - 0.95, MX + 0.95, 0, 0.35, -0.5, -1.6, 0.025);
picture(scene, 0.9, 0.55, MX - 0.3, 1.45, -0.585, (g, W, H) => { g.fillStyle = '#10261c'; g.fillRect(0, 0, W, H); g.strokeStyle = '#59e08a'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 30; i++) { const x = i / 29 * W, y = H * (0.5 - 0.3 * Math.sin(i * 0.7) * Math.exp(-i / 18)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#59e08a'; g.font = '800 46px Montserrat'; g.fillText('C-14', 18, 52); g.strokeStyle = '#2a2a30'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 256);
const dial = new THREE.Group(); dial.position.set(MX + 0.5, 1.45, -0.58); scene.add(dial);
{ const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 20), flat(0xf4f1e8)), 0.014); d.rotation.x = PI / 2; dial.add(d); const nd = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.2), basic(0xc8443a)); nd.geometry.translate(0, 0.1, 0); nd.position.z = 0.03; dial.userData.needle = nd; dial.add(nd); }
for (let i = 0; i < 3; i++) { const bt = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), flat([0xc8443a, 0xffd23a, 0x59c36a][i])), 0.01); bt.position.set(MX - 0.5 + i * 0.2, 0.75, -0.58); scene.add(bt); dial.userData['b' + i] = bt; }
block(scene, 0x4a525c, MX - 0.55, MX + 0.05, 0.38, 0.5, -0.1, -0.6, 0.02);            // plataforma de la muestra
const sample = picture(scene, 0.5, 0.5, MX - 0.25, 0.8, -0.45, pagePaint('plant', 23), 256); sample.rotation.x = -0.5;
const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.6), new THREE.MeshBasicMaterial({ color: 0x9fffd0, transparent: true, opacity: 0.25, depthWrite: false })); beam.position.set(MX - 0.25, 1.25, -0.5); scene.add(beam);
const resSign = k.sign('1404–1438', 1.7, 0.5, { bg: '#ffd23a' }); resSign.position.set(MX + 0.2, 2.5, -0.2); scene.add(resSign); resSign.visible = false;
windowPic(scene, 1.0, 1.4, LX + 2.4, 3.5, -2.38, { sky: '#1b2650', curtain: '#3a4a6a' });
picture(scene, 1.2, 0.9, LX - 1.9, 3.3, -2.38, (g, W, H) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#2a2a30'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); g.fillStyle = '#c8443a'; for (let i = 0; i < 5; i++) g.fillRect(24 + i * 44, H - 30 - (i + 1) * 36, 30, (i + 1) * 36); g.strokeStyle = '#2a2a30'; g.lineWidth = 6; g.beginPath(); g.moveTo(16, 24); g.lineTo(16, H - 20); g.lineTo(W - 16, H - 20); g.stroke(); }, 256);
block(scene, 0x5a4a3a, LX - 0.8, LX + 3.4, 2.55, 2.62, -2.0, -2.4, 0.015);
for (let i = 0; i < 9; i++) { const fl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 10), flat([0x59c36a, 0x3f6ea8, 0xc8443a, 0xffd23a][i % 4])), 0.012); fl.position.set(LX - 0.6 + i * 0.4, 2.77, -2.2); scene.add(fl); }
for (const [x, col] of [[LX + 2.6, 0x59c36a], [LX + 3.0, 0x3f6ea8]]) { const fl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.26, 10), flat(col)), 0.012); fl.position.set(x, 1.0, -1.7); scene.add(fl); }
block(scene, 0x5a4a3a, LX + 2.2, LX + 3.5, 0.6, 0.7, -1.2, -2.1, 0.02); block(scene, 0x4a3a2a, LX + 2.25, LX + 3.45, 0, 0.6, -1.25, -2.05, 0.01);

// =====================================================================================
// BIBLIOTECA (x = 160)
// =====================================================================================
surface(scene, tex.tiles({ base: '#d8cfc0', line: '#a89c88', n: 3 }, 14, 10), 44, 16, FX + 2, 0.001, 0.2, true);
surface(scene, tex.planks({ base: '#6a4a32', line: '#3a2418', n: 8, seed: 31 }, 16, 5), 44, 14, FX + 2, 6.2, -2.5);
for (const x of [FX - 3.2, FX - 1.2, FX + 0.8, FX + 2.8, FX + 4.8]) { const s = shelfPic(1.9, 3.4, Math.floor(x) + 300); s.position.set(x, 2.35, -2.4); }
windowPic(scene, 0.9, 1.5, FX - 0.1, 3.5, -2.38, { sky: '#1b2650', curtain: '#3a4a6a' });
const bsign = k.sign('BEINECKE · YALE', 2.2, 0.42, { bg: '#e9dcc0' }); bsign.position.set(FX + 0.4, 4.65, -2.3); scene.add(bsign);
block(scene, 0x4a3a2c, FX - 0.62, FX + 0.62, 0, 1.0, -0.1, -1.0, 0.025); block(scene, 0x6a5a4a, FX - 0.7, FX + 0.7, 1.0, 1.08, 0.0, -1.1, 0.02);
const BOOK1 = makeBook(0.58); BOOK1.g.position.set(FX, 1.38, -0.5); BOOK1.g.rotation.x = -1.05; scene.add(BOOK1.g);
{ const glass = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.78, 1.0), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.13, depthWrite: false })); glass.position.set(FX, 1.5, -0.55); scene.add(glass);
  for (const [dx, dz] of [[-0.62, 0], [0.62, 0], [-0.62, -1.0], [0.62, -1.0]]) block(scene, 0x2a2420, FX + dx - 0.02, FX + dx + 0.02, 1.08, 1.89, dz - 0.02 + 0.0, dz + 0.02 - 0.0, 0.006);
  block(scene, 0x2a2420, FX - 0.64, FX + 0.64, 1.89, 1.93, 0.02, -1.02, 0.01); }
const bookGlow = glowMesh(0xffe2a0, 2.2, 0.35); bookGlow.position.set(FX, 1.5, -1.05); scene.add(bookGlow);
k.walker({ toon: { shirt: 0x6a8fd0, hair: 0x23262d, detail: ['collar'] }, cx: FX, z: -1.7, speed: 0.55, off: 3, dir: 1, span: 12 });
k.walker({ toon: { shirt: 0xb5654a, hair: 0xc98a3a, detail: ['buttons'] }, cx: FX, z: -2.0, speed: 0.45, off: 9, dir: -1, span: 12 });

// =====================================================================================
// piezas sueltas dinámicas
// =====================================================================================
const stickers = [['plant', 3], ['astro', 4], ['bath', 6], ['plant', 8], ['cosmo', 9], ['astro', 12]].map(([kd, sd]) => { const m = sticker(kd, sd); m.visible = false; return m; });
const strips = Array.from({ length: 14 }, (_, i) => { const m = strip(100 + i); m.visible = false; return m; });
const strips1 = Array.from({ length: 8 }, (_, i) => { const m = strip(200 + i); m.visible = false; return m; });
const qM = Array.from({ length: 4 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 3 }, () => k.glyph('!', '#ffd23a', 0.5));
const xM = Array.from({ length: 4 }, () => k.glyph('X', '#ff4a4a', 0.7));
const okM = Array.from({ length: 2 }, () => k.glyph('✓', '#59c36a', 0.7));
const cash = Array.from({ length: 3 }, () => k.glyph('$', '#59c36a', 0.3));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const dealBook = new THREE.Group(); scene.add(dealBook); block(dealBook, 0x6a3a22, -0.17, 0.17, -0.12, 0.12, 0.04, -0.04, 0.012); block(dealBook, 0xe9dcc0, -0.15, 0.17, -0.1, 0.1, 0.05, 0.03, 0.006);
const frBook = new THREE.Group(); scene.add(frBook); block(frBook, 0x3a4a6a, -0.2, 0.2, -0.14, 0.14, 0.05, -0.05, 0.012); block(frBook, 0xe9dcc0, -0.17, 0.2, -0.12, 0.12, 0.06, 0.04, 0.006);

// ---------------- personajes ----------------
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
const SCH = mk({ shirt: 0x7a2f3a, hair: 0xcfcfcf, mustache: true, detail: ['collar', 'buttons', 'tie'], trim: 0xe9dcc0 });
const C1 = mk({ shirt: 0x3b5f8a, hair: 0x3a2a1a, detail: ['collar', 'tie', 'buttons'] });
const C2 = mk({ shirt: 0xb08a4a, hair: 0x23262d, hat: { type: 'fedora', color: 0x4a4a55, band: 0x15171c }, detail: ['collar', 'buttons'] });
const C3 = mk({ shirt: 0x4f7a5a, hair: 0xe0b050, detail: ['collar', 'buttons', 'tie'] });
const SCI = mk({ shirt: 0xf4f1e8, hair: 0x6b4a2a, mustache: true, detail: ['collar', 'buttons'], trim: 0x9aa0a8 });
const FRI = mk({ shirt: 0x7a5a3a, hair: 0x8a8a8a, detail: ['belt'], trim: 0xe9dcc0 });
const SEL = mk({ shirt: 0x6a5a3a, hair: 0xaaaaaa, detail: ['buttons', 'belt'], mustache: true });
const BKS = mk({ shirt: 0x23262d, hair: 0x15171c, hat: { type: 'bowler', color: 0x23262d, band: 0x8f2433 }, mustache: true, detail: ['tie', 'buttons', 'collar'], trim: 0xf4f1e8 });
const ALL = [SCH, C1, C2, C3, SCI, FRI, SEL, BKS];
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const hd = { sch: V(0, 0, 0), c1: V(0, 0, 0), c2: V(0, 0, 0), c3: V(0, 0, 0), sci: V(0, 0, 0), fri: V(0, 0, 0), sel: V(0, 0, 0), bks: V(0, 0, 0) };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const toCam = (x, y = 1.3) => V(x, y, 3.2);

// ---------------- agenda ----------------
const Sx = { A: [-1, c[2]], B: [c[2], c[3]], C: [c[3], c[5]], B2: [c[5], c[7]], T: [c[7], c[9]], D: [c[9], T.hoy - 0.15], F: [T.hoy - 0.15, END + 5] };
const inS = (t, n) => t >= Sx[n][0] && t < Sx[n][1];
const FLY = c[6] + 0.45;                                       // la voz del "impacto" arranca acá
const friarIn = c[4] + 0.1, friarX = T.fraile + 0.6;

// ---------------- cuadro ----------------
function frame(t) {
  ALL.forEach(x => { x.root.visible = false; });
  stickers.forEach(m => { m.visible = false; }); strips.forEach(m => { m.visible = false; }); strips1.forEach(m => { m.visible = false; });
  qM.concat(bang, xM, okM, cash).forEach(m => { m.visible = false; });
  wads.forEach(m => { m.visible = false; }); sheets.forEach(m => { m.visible = false; }); sweat.forEach(m => { m.visible = false; });
  dealBook.visible = false; frBook.visible = false; resSign.visible = false;
  // vida de fondo
  candles.forEach((g, i) => { const f = 1 + 0.12 * Math.sin(t * 9 + i * 2) + 0.06 * Math.sin(t * 17 + i); g.userData.fl.scale.set(1, f, 1); g.userData.gl.material.opacity = 0.4 + 0.06 * Math.sin(t * 7 + i); });
  pedGlow.forEach((gl, i) => { gl.material.opacity = 0.26 + 0.06 * Math.sin(t * 2 + i); });
  bookGlow.material.opacity = 0.3 + 0.06 * Math.sin(t * 2.4);
  clockH[0].rotation.z = -t * 3.2; clockH[1].rotation.z = -t * 0.27;
  dial.userData.needle.rotation.z = -1.1 + 2.2 * (0.5 + 0.5 * Math.sin(t * 2.3)) + 0.05 * Math.sin(t * 11);
  [0, 1, 2].forEach(i => { dial.userData['b' + i].scale.setScalar(0.85 + 0.25 * Math.max(0, Math.sin(t * 4 + i * 2))); });
  beam.material.opacity = 0.2 + 0.08 * Math.sin(t * 6);
  bookAnim(BOOK0, t, 0.9); bookAnim(BOOK1, t, 0.55, 0.3);

  // ================= ESTUDIO: libro, plantas, estrellas =================
  if (inS(t, 'A')) {
    const stoop = 0.1 + 0.05 * Math.sin(t * 2), pz = -0.85;
    show(SCH, { x: 0, z: pz, face: 0, lean: stoop, look: V(0, 0.9, 3.2), handL: V(-0.42, 1.0, -0.1), wL: 1, handR: V(0.34, 1.72, pz + 0.4 + 0.05 * Math.sin(t * 5)), wR: win(t, -1, c[1] + 0.2, 0.2) > 0.5 ? 1 : 0.35,
      ...moodAt(t, [[0, 'worried'], [T.plantas, 'surprised'], [T.figuras, 'worried']]) }, t, 1);
    SCH.head.getWorldPosition(hd.sch);
    G(qM[0], hd.sch, 0.0, 0.62, popIn(t, T.figuras + 0.3, c[2]) * 0.85, 0.12 * Math.sin(t * 6));
    // renglones de letras raras que suben de la página
    strips.forEach((m, i) => {
      const u = ((t * 0.5 + i / 14) % 1), side = i % 2 ? 1 : -1;
      const on = t < c[2] - 0.2; m.visible = on && u > 0.03 && u < 0.97;
      if (!m.visible) return;
      m.position.set(side * (0.75 + 0.5 * ((i * 7) % 5) / 5) + 0.1 * Math.sin(t * 2 + i), 1.0 + 1.9 * u, 0.55 + 0.05 * (i % 3)); m.rotation.z = 0.35 * Math.sin(t * 1.6 + i) * side; m.material.opacity = Math.min(1, u * 8) * (1 - prog(u, 0.7, 0.97)); m.scale.setScalar(1);
    });
    // figuras que flotan (plantas, astros, baños): órbita alrededor de la cabeza, nunca delante de la cara
    const sk = popIn(t, c[1] + 0.05, c[2] - 0.15, 0.4);
    stickers.forEach((m, i) => {
      m.visible = sk > 0.02; if (!m.visible) return;
      const a = t * 0.9 + i / 6 * PI * 2;
      m.position.set(Math.cos(a) * 1.35, 1.4 + 0.75 * Math.sin(a), 0.7 + 0.1 * Math.sin(a * 2)); m.rotation.z = 0.25 * Math.sin(t * 1.5 + i); m.scale.setScalar(Math.max(sk, 0.001) * (0.72 + 0.06 * Math.sin(t * 3 + i)));
    });
  }

  // ================= CRIPTÓGRAFOS: fracasan =================
  if (inS(t, 'B')) {
    const w = prog(t, c[2], c[2] + 0.5), writing = Math.sin(t * 9) * win(t, c[2] + 0.3, T.fracasaron, 0.25);
    show(C1, { x: B1 + 1.0, z: -1.0, face: 0.2, lean: 0.12, look: V(B1 + 0.9, 1.9, -2.0), handR: V(B1 + 0.7 + 0.07 * writing, 1.75 + 0.07 * Math.abs(writing), -1.7), wR: 1, handL: talk(t, B1 + 1.0, -1.0, -1, 2), wL: 0.7, ...moodAt(t, [[0, 'worried'], [T.fracasaron - 0.2, 'angry']]) }, t, 2);
    show(C2, { x: B1 - 0.7, z: -0.7, face: 0.45, lean: 0.15, look: toCam(B1 - 0.6, 1.4), handL: V(B1 - 0.9, 1.75, -0.55), wL: 1, handR: V(B1 - 0.5, 1.75, -0.55), wR: 1, tilt: 0.1 * Math.sin(t * 3), ...moodAt(t, [[0, 'worried'], [T.fracasaron - 0.3, 'surprised']]) }, t, 3);
    show(C3, { x: B1 + 2.0, z: -0.6, face: -0.45, look: toCam(B1 + 2.0, 1.4), handR: V(B1 + 2.3, 1.2 + 0.4 * Math.max(0, Math.sin(t * 5)), -0.2), wR: 1, ...moodAt(t, [[0, 'worried'], [T.fracasaron, 'angry']]) }, t, 4);
    C1.head.getWorldPosition(hd.c1); C2.head.getWorldPosition(hd.c2); C3.head.getWorldPosition(hd.c3);
    // bolitas de papel arrugado que vuelan y hojas que caen
    wads.forEach((m, i) => { const u = (t - (c[2] + 0.7 + i * 0.32)) / 1.0; m.visible = u > 0 && u < 1.15 && t < c[3]; if (!m.visible) return; const x0 = B1 + 1.4 - (i % 3) * 1.3; m.position.set(x0 + (i % 2 ? 0.9 : -0.8) * u, 1.6 + 1.5 * u - 4.4 * u * u + 0.06, -0.15 - 0.15 * (i % 3)); m.position.y = Math.max(0.1, m.position.y); m.rotation.set(u * 8, u * 5, 0); });
    sheets.forEach((m, i) => { const u = ((t * 0.55 + i / 12) % 1); m.visible = t > c[2] + 0.2; if (!m.visible) return; m.position.set(B1 + 0.9 + 3.6 * (((i * 5) % 12) / 12 - 0.5) + 0.3 * Math.sin(t * 2 + i), 3.6 - 3.3 * u, -0.5 - 0.1 * (i % 3)); m.rotation.set(0.6 * Math.sin(t * 3 + i), t * 1.5 + i, 0.4 * Math.sin(t * 2 + i)); });
    sweat.forEach((m, i) => { const uu = (t * 1.6 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = t > c[2] + 0.5; m.position.set(hd.c1.x + s * (0.32 + 0.2 * uu), hd.c1.y + 0.2 + 0.3 * uu - 0.55 * uu * uu, -0.65); m.scale.set(1 - uu, 1.4 * (1 - uu), 1 - uu); });
    xM.slice(0, 2).forEach((m, i) => G(m, [hd.c1, hd.c3][i], 0.0, 0.55, popIn(t, T.fracasaron + i * 0.15, c[3] - 0.05) * 0.9, 0.1 * Math.sin(t * 5)));
    G(qM[1], hd.c2, 0.0, 0.6, popIn(t, T.intentaron, T.guerra + 0.4) * 0.8, 0.1 * Math.sin(t * 6));
    G(bang[0], hd.c3, 0.0, 0.6, popIn(t, T.guerra + 0.2, T.fracasaron) * 0.8, 0.1 * Math.sin(t * 7));
  }

  // ================= LABORATORIO: carbono 14 y el fraile =================
  if (inS(t, 'C')) {
    const read = prog(t, T.pergamino - 0.2, T.pergamino + 0.4), shake = Math.max(0, Math.sin(t * 8)) * win(t, T.descarta + 0.6, T.fraile + 2.2, 0.3);
    show(SCI, { x: LX + 1.25, z: -0.1, face: -0.35, look: toCam(LX + 1.3, 1.45), handL: V(LX + 0.9, 1.15, 0.3), wL: win(t, c[3] + 0.2, T.pergamino, 0.25), handR: tmp.set(LX + 1.75, 1.3 + 0.25 * read * (1 - prog(t, T.quince + 0.6, T.quince + 1.0)), 0.3), wR: read, y: hop(t, T.quince, 0.14), ...moodAt(t, [[0, 'neutral'], [T.carbono, 'worried'], [T.pergamino, 'surprised'], [T.quince + 0.8, 'happy'], [friarX + 1.0, 'neutral']]) }, t, 5);
    SCI.head.getWorldPosition(hd.sci);
    // la muestra sube a la máquina y sale el resultado
    const rs = 0; resSign.visible = false; resSign.scale.setScalar(Math.max(rs, 0.001)); resSign.position.set(MX + 0.2, 2.55 + 0.04 * Math.sin(t * 3), -0.2);
    G(qM[2], hd.sci, 0.0, 0.6, popIn(t, T.carbono + 0.5, T.pergamino - 0.1) * 0.8, 0.1 * Math.sin(t * 6));
    // el fraile entra con su libro y queda tachado
    if (t >= friarIn - 0.1) {
      const arrive = friarIn + 1.4, cx = LX + 2.75;
      let p;
      if (t < arrive + 0.1) p = { ...go(t, friarIn, arrive, LX + 6.0, cx, 0.46), z: -0.1, handR: V(LX + 5.0, 1.15, 0.3), wR: 0 };
      else if (t < friarX + 1.3) p = { x: cx, z: -0.1, face: -0.3, squash: breathe(t, 3), look: toCam(cx, 1.5), tilt: 0.12 * Math.sin((t - friarX) * 9) * win(t, friarX, friarX + 1.2, 0.2), ...moodAt(t, [[0, 'happy'], [friarX, 'surprised'], [friarX + 0.6, 'worried']]) };
      else p = { ...go(t, friarX + 1.3, friarX + 2.7, cx, LX + 7.0, 0.46), z: -0.1, mood: 'worried' };
      if (t >= arrive + 0.1 && t < friarX + 1.3) { p.handR = V(cx + 0.5, 1.12, 0.35); p.wR = 1; }
      show(FRI, p, t, 6); FRI.head.getWorldPosition(hd.fri);
      FRI.hand(1, tmp3); frBook.visible = t < friarX + 1.3 || true; frBook.position.copy(tmp3); frBook.position.z += 0.05; frBook.rotation.z = 0.2;
      G(xM[2], hd.fri, 0.0, 0.62, popIn(t, friarX, friarX + 1.6) * 0.9, 0.1 * Math.sin(t * 5));
    }
  }

  // ================= CRIPTÓGRAFOS: el patrón (pizarra del gráfico) =================
  if (inS(t, 'B2')) {
    const point = win(t, c[5] + 0.3, c[7], 0.3);
    show(C1, { x: B2 - 1.75, z: -1.0, face: 0.45, lean: 0.1, look: t < FLY ? toCam(B2 - 1.6, 1.45) : V(B2 - 0.6, 1.9, -2.0), handR: V(B2 - 1.25, 1.75 + 0.1 * Math.sin(t * 4), -1.8), wR: point, handL: talk(t, B2 - 1.75, -1.0, -1, 1), wL: 0.5, ...moodAt(t, [[0, 'neutral'], [T.raro, 'surprised'], [FLY + 1.0, 'happy']]), y: hop(t, T.garabato, 0.1) }, t, 2);
    show(C3, { x: B2 + 1.75, z: -0.9, face: -0.4, look: toCam(B2 + 1.6, 1.45), handL: talk(t, B2 + 1.75, -0.9, -1, 3), wL: 0.7, ...moodAt(t, [[0, 'neutral'], [FLY, 'surprised'], [T.decir, 'happy']]) }, t, 4);
    C1.head.getWorldPosition(hd.c1); C3.head.getWorldPosition(hd.c3);
    G(bang[0], hd.c1, 0.0, 0.62, popIn(t, T.raro, T.garabato + 0.3) * 0.85, 0.1 * Math.sin(t * 7));
    G(qM[1], hd.c3, 0.0, 0.62, popIn(t, FLY - 0.4, FLY + 1.2) * 0.8, 0.1 * Math.sin(t * 6));
    G(okM[0], hd.c3, 0.0, 0.66, popIn(t, T.decir - 0.1, c[7] - 0.05) * 1.1, 0.05 * Math.sin(t * 5));
  }
  barsL.forEach((m, i) => { const kk = back(lin(t, T.palabras - 0.3 + i * 0.14, T.palabras + 0.25 + i * 0.14)); m.visible = inS(t, 'B2'); m.scale.y = Math.max(0.001, m.userData.h * kk * 0.95); });
  barsR.forEach((m, i) => { const kk = back(lin(t, T.idiomas + 0.2 + i * 0.14, T.idiomas + 0.75 + i * 0.14)); m.visible = inS(t, 'B2'); m.scale.y = Math.max(0.001, m.userData.h * kk * 0.95); });

  // ================= TEORÍAS: idioma perdido, código, engaño =================
  if (inS(t, 'T')) {
    if (t < c[8] || t >= T.probar - 0.4) show(SCH, { x: TX, z: 1.5, face: 0.0, look: t < T.engano ? V(PED[Math.min(2, t < T.codigo - 0.1 ? 0 : 1)], 2.4, -0.7) : toCam(TX, 1.5), handR: V(TX + 0.4, 1.7, 1.8), wR: win(t, T.idioma, T.engano - 0.3, 0.3) * 0.6, handL: talk(t, TX, 1.5, -1, 1), wL: 0.5, ...moodAt(t, [[0, 'worried'], [T.engano + 0.3, 'sly'], [T.probar, 'worried']]) }, t, 1);
    SCH.head.getWorldPosition(hd.sch);
    G(qM[0], hd.sch, 0.0, 0.6, popIn(t, c[7] + 0.1, T.idioma - 0.1) * 0.85 + popIn(t, T.probar - 0.1, c[9] - 0.05) * 0.85, 0.1 * Math.sin(t * 6));
    xM.slice(0, 3).forEach((m, i) => G(m, tmp.set(PED[i], 2.5, -0.5), 0.0, 0.0, popIn(t, T.probar + 0.15 + i * 0.35, c[9] - 0.05) * 1.1, 0.08 * Math.sin(t * 4 + i)));
  }
  tablet.rotation.y = 0.35 * Math.sin(t * 1.3); lock.rotation.y = 0.35 * Math.sin(t * 1.1 + 1); hat.rotation.y = 0.4 * Math.sin(t * 1.5 + 2); hat.rotation.z = 0.06 * Math.sin(t * 2.2);
  tablet.position.y = 2.5 + 0.05 * Math.sin(t * 2); lock.position.y = 2.45 + 0.05 * Math.sin(t * 2 + 1); hat.position.y = 2.35 + 0.05 * Math.sin(t * 2 + 2);

  // ================= TRATO: el librero compra el manuscrito =================
  if (inS(t, 'D')) {
    const pay = prog(t, T.compro - 0.2, T.compro + 0.6), swap = prog(t, T.compro, T.compro + 0.6);
    show(SEL, { x: DX - 0.55, z: 0, face: 0.55, look: toCam(DX - 0.5, 1.45), handR: V(DX - 0.2, 1.15, 0.45), wR: 1, handL: talk(t, DX - 0.55, 0, -1, 2), wL: 0.5, ...moodAt(t, [[0, 'neutral'], [T.compro, 'happy']]), y: hop(t, T.compro + 0.5, 0.12) }, t, 7);
    show(BKS, { x: DX + 0.55, z: 0, face: -0.55, look: toCam(DX + 0.5, 1.45), handL: V(DX + 0.2, 1.15, 0.45), wL: 1, handR: talk(t, DX + 0.55, 0, 1, 3), wR: 0.5, ...moodAt(t, [[0, 'neutral'], [T.librero, 'surprised'], [T.compro, 'happy']]), y: hop(t, T.compro + 0.1, 0.14) }, t, 8);
    SEL.head.getWorldPosition(hd.sel); BKS.head.getWorldPosition(hd.bks);
    dealBook.visible = true; SEL.hand(1, tmp); BKS.hand(0, tmp2); dealBook.position.copy(tmp).lerp(tmp2, swap); dealBook.position.y += 0.05; dealBook.rotation.z = 0.15;
    cash.forEach((m, i) => { const u = lin(t, T.compro + 0.2 + i * 0.12, T.compro + 1.0 + i * 0.12); G(m, tmp.set(lerp(DX + 0.5, DX - 0.5, u), 1.4 + 0.25 * Math.sin(PI * u), 0.4), 0, 0, u > 0 && u < 1 ? back(u * 3) * (1 - prog(u, 0.75, 1)) : 0, 0.15 * Math.sin(t * 6 + i));
    });
  }

  // ================= BIBLIOTECA: el libro en su vitrina =================
  if (inS(t, 'F')) {
    const lookB = V(FX, 1.4, -0.5), shrug = Math.sin(t * 5) * win(t, T.nadie, END, 0.3);
    show(SCH, { x: FX + 1.5, z: 0.9, face: -0.4, lean: 0.1, look: t < T.nadie + 0.5 ? lookB : toCam(FX + 1.5, 1.5), handR: V(FX + 1.15, 1.35, 1.0), wR: win(t, c[10], T.nadie + 1.2, 0.3), handL: V(FX + 1.9, 1.0 + 0.1 * shrug, 1.1), wL: win(t, T.nadie + 0.8, END, 0.3), tilt: 0.1 * shrug, ...moodAt(t, [[0, 'neutral'], [c[10], 'worried'], [T.nadie + 0.7, 'surprised']]) }, t, 1);
    SCH.head.getWorldPosition(hd.sch);
    G(qM[0], hd.sch, 0.0, 0.62, popIn(t, T.nadie + 0.5, END + 5) * 0.85, 0.12 * Math.sin(t * 6));
    strips1.forEach((m, i) => {
      const u = ((t * 0.45 + i / 8) % 1), side = i % 2 ? 1 : -1; m.visible = t > c[10] - 0.3 && u > 0.03 && u < 0.97; if (!m.visible) return;
      m.position.set(FX + side * (0.5 + 0.3 * ((i * 3) % 4) / 4) + 0.08 * Math.sin(t * 2 + i), 1.8 + 0.9 * u, -0.1 + 0.05 * (i % 3)); m.rotation.z = 0.3 * Math.sin(t * 1.7 + i) * side; m.material.opacity = Math.min(1, u * 8) * (1 - prog(u, 0.6, 0.97)); m.scale.setScalar(0.75);
    });
  }
}

// ---------------- cámara ----------------
k.shots([
  // ESTUDIO: el libro gigante, hojas que pasan, letras que suben
  { t: 0, pos: [0.0, 2.0, 4.9], look: [0, 1.3, -0.2] },
  { t: 0.95, pos: [0.15, 0.7, 3.9], look: [0, 1.05, 0.1] },
  { t: 1.85, pos: [-0.3, 1.5, 3.6], look: [-0.3, 1.2, 0.1] },
  { t: c[1], pos: [0.0, 1.7, 6.4], look: [0, 1.45, 0.3] },
  { t: c[1] + 1.5, pos: [0.45, 1.4, 3.5], look: [0.45, 1.15, 0.1] },
  { t: c[1] + 2.8, pos: [0, 1.55, 4.4], look: [0, 1.45, -0.6] },
  // criptógrafos
  { t: c[2], pos: [B1 + 0.65, 1.6, 9.0], look: [B1 + 0.65, 1.45, -0.5], cut: true },
  { t: c[2] + 1.5, pos: [B1 + 1.0, 1.55, 5.0], look: [B1 + 0.9, 1.5, -1.2] },
  { t: c[2] + 2.9, pos: [B1 - 0.7, 0.65, 5.0], look: [B1 - 0.6, 1.0, -0.5] },
  { t: T.fracasaron - 0.3, pos: [B1 + 2.25, 1.6, 3.3], look: [B1 + 2.25, 1.55, -0.6] },
  // laboratorio
  { t: c[3], pos: [LX + 0.9, 1.6, 8.6], look: [LX + 0.9, 1.35, -0.5], cut: true },
  { t: c[3] + 1.4, pos: [MX + 0.95, 1.3, 5.4], look: [MX + 0.95, 1.3, -1.0] },
  { t: T.pergamino - 0.35, pos: [LX + 1.25, 1.6, 4.6], look: [LX + 1.25, 1.55, 0] },
  { t: T.quince + 0.3, pos: [MX + 0.1, 1.45, 3.8], look: [MX + 0.1, 1.1, -0.5] },
  { t: c[4], pos: [LX + 2.0, 1.6, 8.2], look: [LX + 2.0, 1.4, -0.2] },
  { t: T.autor - 0.1, pos: [LX + 1.95, 1.6, 7.6], look: [LX + 1.95, 1.45, 0] },
  { t: T.fraile + 0.3, pos: [LX + 2.75, 1.55, 4.4], look: [LX + 2.75, 1.5, 0] },
  { t: T.fraile + 1.5, pos: [LX + 1.95, 0.9, 7.2], look: [LX + 1.95, 1.3, 0] },
  // criptógrafos: la pizarra del patrón
  { t: c[5], pos: [B2 + 0.05, 1.7, 9.8], look: [B2 + 0.05, 1.6, -0.6], cut: true },
  { t: c[5] + 1.2, pos: [B2 - 1.75, 1.6, 4.6], look: [B2 - 1.75, 1.5, -1.0] },
  { t: T.garabato - 0.2, pos: [B2, 1.9, 5.4], look: [B2, 1.9, -2.3] },
  { t: FLY - 0.1, pos: [B2, 1.8, 7.0], look: [B2, 1.9, -2.0] },
  { t: T.idiomas - 0.4, pos: [B2 + 0.05, 1.8, 9.0], look: [B2 + 0.05, 1.8, -1.5] },
  { t: T.idiomas + 1.2, pos: [B2 - 0.6, 1.8, 4.6], look: [B2 - 0.6, 1.85, -2.2] },
  { t: T.decir - 0.5, pos: [B2 + 1.75, 1.6, 4.4], look: [B2 + 1.75, 1.5, -0.8] },
  // teorías
  { t: c[7], pos: [TX, 1.7, 9.0], look: [TX, 1.7, 0], cut: true },
  { t: T.idioma - 0.15, pos: [PED[0] + 0.2, 3.3, 4.2], look: [PED[0], 2.4, -0.7] },
  { t: T.codigo - 0.35, pos: [PED[1], 3.3, 4.2], look: [PED[1], 2.4, -0.7] },
  { t: T.codigo + 1.5, pos: [TX, 1.6, 4.2], look: [TX, 1.5, 0.9] },
  { t: c[8], pos: [PED[2] - 0.2, 3.9, 4.4], look: [PED[2], 2.5, -0.7] },
  { t: T.probar - 0.4, pos: [TX, 1.8, 9.2], look: [TX, 1.8, 0] },
  { t: T.probar + 1.2, pos: [TX, 0.6, 5.5], look: [TX, 1.6, 0.4] },
  // trato del librero
  { t: c[9], pos: [DX, 1.5, 6.0], look: [DX, 1.35, 0], cut: true },
  { t: T.compro - 0.35, pos: [DX, 1.35, 4.9], look: [DX, 1.2, 0.3] },
  // biblioteca
  { t: T.hoy - 0.15, pos: [FX + 0.7, 2.0, 10.5], look: [FX + 0.7, 1.5, -0.5], cut: true },
  { t: T.hoy + 1.5, pos: [FX, 0.9, 4.6], look: [FX, 1.4, -0.5] },
  { t: c[10], pos: [FX, 1.5, 3.2], look: [FX, 1.35, -0.5] },
  { t: c[10] + 1.5, pos: [FX + 0.4, 1.6, 6.2], look: [FX + 0.4, 1.5, 0.2] },
  { t: T.nadie + 0.1, pos: [FX + 1.3, 1.55, 4.4], look: [FX + 1.3, 1.55, 0.8] },
], { sway: 0.02, push: 0.07, move: 0.28 });

// ---------------- carteles ----------------
const Tg = (text, from, to, big = true, extra = {}) => tag({ text, big, off: BIG, from, to, ...extra });
Tg('Manuscrito Voynich', -0.4, c[1] - 0.1);
Tg('Plantas raras', c[1] + 0.05, T.estrellas - 0.1);
Tg('Astros y figuras', T.estrellas - 0.05, c[2] - 0.1);
Tg('Criptógrafos', c[2] + 0.1, T.intentaron + 1.2);
Tg('Fracasaron', T.fracasaron - 0.2, c[3] - 0.05);
Tg('Carbono 14', c[3] + 0.1, T.pergamino - 0.2);
Tg('Siglo XV', T.pergamino - 0.1, c[4] - 0.05);
tag({ text: 'Entre 1404 y 1438', at: () => hd.sci, off: [-60, -250], from: T.pergamino + 0.1, to: c[4] - 0.05 });
Tg('Autor descartado', c[4] + 0.1, T.fraile + 0.3);
tag({ text: 'Roger Bacon', at: () => hd.fri, off: [250, 150], from: T.fraile + 0.2, to: c[5] - 0.1 });
Tg('Lo más raro…', c[5] + 0.05, T.garabato - 0.25);
Tg('¡No es garabato!', T.garabato - 0.2, FLY - 0.1);
Tg('Mismo patrón', T.palabras + 0.1, T.decir - 0.2);
Tg('¡Parece decir algo!', T.decir - 0.15, c[7] - 0.05);
Tg('Idioma perdido', T.idioma - 0.1, T.codigo - 0.2);
Tg('Código', T.codigo - 0.1, T.codigo + 1.4);
Tg('¿Engaño?', T.engano - 0.1, T.probar - 0.1);
Tg('Sin pruebas', T.probar - 0.05, c[9] - 0.05);
Tg('Wilfrid Voynich, 1912', c[9] + 0.05, T.hoy - 0.15, true, { off: [540, 420] });
Tg('Biblioteca de Yale', T.hoy - 0.05, c[10] - 0.05);
Tg('Nadie lo puede leer', c[10] + 0.05, T.nadie + 0.8);
Tg('¿Qué dice?', T.nadie + 0.9, END + 1);

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
sfx(T.fracasaron, 'thud', 0.5);
sfx(T.pergamino - 0.0, 'riser_to', 0.8); sfx(T.quince - 0.1, 'clang', 0.4);
sfx(friarX, 'thud', 0.5);
sfx(FLY, 'riser_to', 1); sfx(FLY, 'boom', 0.55);
sfx(T.decir, 'pop', 0.6);
sfx(T.probar + 0.15, 'thud', 0.35);
sfx(T.compro + 0.3, 'tap', 0.6);
sfx(c[10], 'boom', 0.4);

k.run(frame);
