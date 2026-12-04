// Episodio (misterios): Göbekli Tepe. Una colina de Turquía esconde círculos de pilares en T de más de 11.000 años;
// un granjero halla piedras talladas (1986), el museo dice "simples piedras", Schmidt lo reconoce (1994), se excava;
// relieves de zorro, jabalí, serpientes y buitre; línea de tiempo (Stonehenge, pirámides, escritura, rueda, agricultura);
// flashback de cazadores-recolectores; ¿lo enterraron a propósito?; apenas se excavó una parte. Decorados en x:
//   0 CAMPO en la colina (atardecer)   40 MUSEO   80 EXCAVACIÓN (pozo con el círculo de pilares)
//   160 LÍNEA DE TIEMPO (un camino que se aleja hacia el pasado)   200 FLASHBACK (noche, fogatas, cazadores)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, draw, surface, picture, painting, windowPic, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('gobekli', { sky: [[0, '#101436'], [0.42, '#2c2a62'], [0.72, '#74446e'], [0.9, '#cf6e66'], [1, '#f0a062']], light: { ambient: 1.55, sun: 1.45 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xffd6b0);
const AX = 0, MX = 40, CX = 80, TX = 160, FX = 200;
const CZ = -1.2;                                   // centro del círculo excavado

// ---------------- tiempos ----------------
const T = {
  templo: at('templo'), once: at('once'), nadie: at('nadie'),
  gener: at('generaciones', c[1]), aran: at('aran', c[1]), abajo: at('abajo', c[1]),
  encuentra: at('encuentra', c[2]), talladas: at('talladas', c[2]), pero: at('pero', c[2]), simples: at('simples', c[2]),
  noventa: at('noventa', c[3]), arqueo: at('arqueologo', c[3]), schmidt: at('schmidt', c[3]), cuenta: at('cuenta', c[3]), enorme: at('enorme', c[3]),
  circulos: at('circulos', c[4]), pilares: at('pilares', c[4]), forma: at('forma', c[4]),
  zorros: at('zorros', c[5]), jabalies: at('jabalies', c[5]), serp: at('serpientes', c[5]), buitres: at('buitres', c[5]),
  imp6: at('y', c[6]), imp8: at('lo', c[8]),
  fecha: at('fecha', c[6]), seis: at('seis', c[6]), stone: at('stonehenge', c[6]), siete: at('siete', c[6]), piram: at('piramides', c[6]),
  escritura: at('escritura', c[7]), rueda: at('rueda', c[7]), agri: at('agricultura', c[7]),
  cazadores: at('cazadores', c[8]), herr: at('herramientas', c[8]), ruedas: at('ruedas', c[8]),
  enterr: at('enterraron', c[9]), proposito: at('proposito', c[9]), hoy: at('hoy', c[9]), dudan: at('dudan', c[9]),
  parte: at('parte', c[10]), templo2: at('templo', c[10]), reunion: at('reunion', c[10]), algo: at('algo', c[10]), nadie2: at('nadie', c[10]),
};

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
  let pl = null; if (light) { pl = new THREE.PointLight(0xffb060, light, 7, 1.2); pl.position.set(0, 0.4, 0.6); g.add(pl); }
  const f = { g, gl, fo, fi, pl, base: light, k: flames.length * 1.37, s }; flames.push(f); return f;
}
const stars = [];
function starField(cx, list, z) { for (const [x, y, s] of list) { const st = k.glyph('✦', '#fff6d0', 0.3 * s); st.position.set(cx + x, y, z); st.visible = true; st.material.depthTest = true; st.renderOrder = 0; st.userData.tw = x * 3 + y; stars.push(st); } }
function skyStars(cx, z, seed, n = 14) { const r = rng(seed), l = []; for (let i = 0; i < n; i++) l.push([(r() - 0.5) * 18, 6.2 + r() * 5, 0.4 + r() * 0.5]); starField(cx, l, z); }
function pointsCloud(n, color, size, op = 0.9) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: glowTex, transparent: true, opacity: op, depthWrite: false }));
  m.frustumCulled = false; scene.add(m); return m;
}
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
/** Varilla entre dos puntos (sogas, mangos, palos). */
const YA = V(0, 1, 0), vA = V(0, 0, 0);
function rod(parent, r, color) { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), color.isMaterial ? color : flat(color)), 0.008); parent.add(m); return m; }
function placeRod(m, a, b) { vA.copy(b).sub(a); const d = vA.length() || 1e-4; m.position.copy(a).addScaledVector(vA, 0.5); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(YA, vA.multiplyScalar(1 / d)); }
function sunDisc(x, y, z, r) { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); const gl = glowMesh(0xff9a50, r * 8, 0.55); gl.position.z = -0.05; g.add(gl); g.add(new THREE.Mesh(new THREE.CircleGeometry(r, 40), basic(0xffc07a))); return g; }
function moon(x, y, z, r) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const gl = glowMesh(0xaab6ff, r * 7, 0.5); gl.position.z = -0.05; g.add(gl);
  g.add(new THREE.Mesh(new THREE.CircleGeometry(r, 40), basic(0xf6efcf)));
  for (const [dx, dy, rr] of [[-0.3, 0.2, 0.18], [0.25, -0.15, 0.24], [0.1, 0.38, 0.1]]) { const cr = new THREE.Mesh(new THREE.CircleGeometry(r * rr, 20), basic(0xddd3ad)); cr.position.set(dx * r, dy * r, 0.01); g.add(cr); }
  return g;
}

// =====================================================================================
// PIEDRA TALLADA: textura de caliza y relieves (dibujados como talla: claro con borde hundido)
// =====================================================================================
const stoneTex = (seed, w, h) => canvasTex(256, Math.max(32, Math.round(256 * h / w)), (g, W, H) => {
  g.fillStyle = '#dcc9a0'; g.fillRect(0, 0, W, H); const r = rng(Math.round(seed * 7) + 1);
  for (let i = 0; i < 80; i++) { g.fillStyle = r() < 0.55 ? 'rgba(140,110,70,0.16)' : 'rgba(255,246,222,0.28)'; g.beginPath(); g.ellipse(r() * W, r() * H, 4 + r() * 18, 3 + r() * 9, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(100,80,52,0.45)'; g.lineWidth = 2;
  for (let i = 0; i < 4; i++) { g.beginPath(); let x = r() * W, y = r() * H * 0.5; g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (r() - 0.5) * 40; y += 10 + r() * 26; g.lineTo(x, y); } g.stroke(); }
});
const CF = '#f4e9c9', CS = '#5e4a2e';
function carve(g, path, lw = 9) {
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.save(); g.translate(5, 6); path(); g.strokeStyle = 'rgba(80,60,34,0.4)'; g.lineWidth = lw + 6; g.stroke(); g.restore();
  path(); g.fillStyle = CF; g.fill(); g.strokeStyle = CS; g.lineWidth = lw; g.stroke();
}
function carveLine(g, path, lw = 16) { g.lineJoin = 'round'; g.lineCap = 'round'; path(); g.strokeStyle = CS; g.lineWidth = lw; g.stroke(); path(); g.strokeStyle = CF; g.lineWidth = lw * 0.5; g.stroke(); }
const dot = (g, x, y, r) => { g.fillStyle = CS; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const RELIEF = {
  fox(g, W, H) {
    const P = (x, y) => [x * W, y * H];
    for (const [x0, x1] of [[0.34, 0.3], [0.42, 0.44], [0.58, 0.56], [0.64, 0.7]]) carveLine(g, () => { g.beginPath(); g.moveTo(...P(x0, 0.6)); g.lineTo(...P(x1, 0.9)); }, 16);
    carve(g, () => { g.beginPath(); g.moveTo(...P(0.3, 0.48)); g.quadraticCurveTo(...P(0.12, 0.18), ...P(0.03, 0.36)); g.quadraticCurveTo(...P(0.1, 0.62), ...P(0.3, 0.6)); g.closePath(); });
    carve(g, () => { g.beginPath(); g.ellipse(0.48 * W, 0.52 * H, 0.22 * W, 0.13 * H, 0, 0, 7); });
    carve(g, () => { g.beginPath(); g.moveTo(...P(0.64, 0.38)); g.lineTo(...P(0.7, 0.14)); g.lineTo(...P(0.78, 0.34)); g.lineTo(...P(0.97, 0.47)); g.lineTo(...P(0.74, 0.62)); g.lineTo(...P(0.62, 0.54)); g.closePath(); });
    dot(g, 0.78 * W, 0.42 * H, 0.025 * W);
    g.strokeStyle = CS; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo((0.82 + i * 0.035) * W, 0.53 * H); g.lineTo((0.835 + i * 0.035) * W, 0.58 * H); } g.stroke();
  },
  boar(g, W, H) {
    const P = (x, y) => [x * W, y * H];
    for (const x of [0.28, 0.38, 0.58, 0.68]) carveLine(g, () => { g.beginPath(); g.moveTo(...P(x, 0.62)); g.lineTo(...P(x, 0.9)); }, 18);
    carve(g, () => { g.beginPath(); g.moveTo(...P(0.18, 0.4)); for (let i = 0; i <= 10; i++) g.lineTo(...P(0.2 + i * 0.05, i % 2 ? 0.2 : 0.3)); g.lineTo(...P(0.74, 0.32)); g.lineTo(...P(0.74, 0.7)); g.quadraticCurveTo(...P(0.45, 0.82), ...P(0.18, 0.68)); g.quadraticCurveTo(...P(0.1, 0.55), ...P(0.18, 0.4)); g.closePath(); });
    carve(g, () => { g.beginPath(); g.moveTo(...P(0.7, 0.32)); g.lineTo(...P(0.92, 0.48)); g.lineTo(...P(0.95, 0.66)); g.lineTo(...P(0.72, 0.72)); g.closePath(); });
    carve(g, () => { g.beginPath(); g.moveTo(...P(0.72, 0.33)); g.lineTo(...P(0.76, 0.15)); g.lineTo(...P(0.82, 0.38)); g.closePath(); }, 7);
    g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(...P(0.88, 0.66)); g.quadraticCurveTo(...P(0.9, 0.5), ...P(0.82, 0.48)); g.stroke();
    g.strokeStyle = CS; g.lineWidth = 3; g.stroke();
    dot(g, 0.8 * W, 0.46 * H, 0.025 * W); dot(g, 0.94 * W, 0.6 * H, 0.015 * W);
    g.strokeStyle = CS; g.lineWidth = 7; g.beginPath(); g.arc(0.14 * W, 0.46 * H, 0.04 * W, 0, 5); g.stroke();
  },
  snake(g, W, H) {
    const path = () => { g.beginPath(); for (let i = 0; i <= 40; i++) { const y = 0.05 + i / 40 * 0.78; const x = 0.5 + 0.26 * Math.sin(y * 13); i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H); } };
    g.lineJoin = g.lineCap = 'round'; path(); g.strokeStyle = CS; g.lineWidth = W * 0.3; g.stroke(); path(); g.strokeStyle = CF; g.lineWidth = W * 0.18; g.stroke();
    const hx = 0.5 + 0.26 * Math.sin(0.83 * 13);
    carve(g, () => { g.beginPath(); g.ellipse(hx * W, 0.89 * H, 0.2 * W, 0.075 * H, 0, 0, 7); }, 7);
    dot(g, (hx - 0.08) * W, 0.88 * H, 0.04 * W); dot(g, (hx + 0.08) * W, 0.88 * H, 0.04 * W);
    g.strokeStyle = CS; g.lineWidth = 5; g.beginPath(); g.moveTo(hx * W, 0.95 * H); g.lineTo(hx * W, 0.99 * H); g.stroke();
  },
  vulture(g, W, H) {
    const P = (x, y) => [x * W, y * H];
    for (const s of [-1, 1]) carve(g, () => { g.beginPath(); g.moveTo(...P(0.5 + s * 0.05, 0.38)); g.lineTo(...P(0.5 + s * 0.44, 0.1)); g.lineTo(...P(0.5 + s * 0.47, 0.3));
      for (let i = 1; i <= 5; i++) { g.lineTo(...P(0.5 + s * (0.47 - i * 0.08), 0.42 + i * 0.05)); g.lineTo(...P(0.5 + s * (0.47 - i * 0.08 - 0.02), 0.36 + i * 0.05)); } g.lineTo(...P(0.5 + s * 0.05, 0.66)); g.closePath(); }, 7);
    for (const s of [-1, 1]) carveLine(g, () => { g.beginPath(); g.moveTo(...P(0.5 + s * 0.03, 0.75)); g.lineTo(...P(0.5 + s * 0.06, 0.95)); }, 12);
    carve(g, () => { g.beginPath(); g.ellipse(0.5 * W, 0.55 * H, 0.075 * W, 0.24 * H, 0, 0, 7); }, 7);
    carve(g, () => { g.beginPath(); g.arc(0.5 * W, 0.24 * H, 0.05 * W, 0, 7); }, 6);
    carve(g, () => { g.beginPath(); g.moveTo(...P(0.53, 0.2)); g.lineTo(...P(0.6, 0.26)); g.lineTo(...P(0.53, 0.3)); g.closePath(); }, 5);
    dot(g, 0.51 * W, 0.22 * H, 0.012 * W);
  },
  face(g, W, H) {
    carve(g, () => { g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.36, H * 0.4, 0, 0, 7); }, 8);
    dot(g, W * 0.37, H * 0.42, W * 0.06); dot(g, W * 0.63, H * 0.42, W * 0.06);
    carveLine(g, () => { g.beginPath(); g.moveTo(W / 2, H * 0.45); g.lineTo(W / 2, H * 0.62); }, 10);
    carveLine(g, () => { g.beginPath(); g.moveTo(W * 0.38, H * 0.74); g.lineTo(W * 0.62, H * 0.74); }, 10);
  },
  /** Brazos que bajan por los bordes, manos sobre el vientre, cinturón y piel de zorro (como los pilares centrales). */
  arms(g, W, H) {
    for (const s of [-1, 1]) carveLine(g, () => { g.beginPath(); g.moveTo(W / 2 + s * W * 0.44, H * 0.08); g.lineTo(W / 2 + s * W * 0.44, H * 0.5); g.quadraticCurveTo(W / 2 + s * W * 0.42, H * 0.62, W / 2 + s * W * 0.1, H * 0.64); }, 22);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) carveLine(g, () => { g.beginPath(); g.moveTo(W / 2 + s * W * (0.1 - i * 0.025), H * 0.64); g.lineTo(W / 2 + s * W * (0.08 - i * 0.025), H * 0.68); }, 8);
    carve(g, () => { g.beginPath(); g.rect(W * 0.04, H * 0.7, W * 0.92, H * 0.045); }, 6);
    carve(g, () => { g.beginPath(); g.moveTo(W * 0.4, H * 0.745); g.lineTo(W * 0.6, H * 0.745); g.lineTo(W * 0.53, H * 0.93); g.lineTo(W * 0.47, H * 0.93); g.closePath(); }, 6);
  },
};
const reliefTexCache = {};
function relief(parent, kind, w, h, x, y, z) {
  const px = 256, t = canvasTex(px, Math.round(px * h / w), (g, W, H) => RELIEF[kind](g, W, H));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false }));
  m.position.set(x, y, z); parent.add(m); return m;
}
/** Pilar en T: fuste + cabezal, de caliza. Origen en la base. Frente = +z. */
function tPillar(parent, { h = 2.5, w = 0.95, d = 0.34, topW = 1.5, topH = 0.55, topD = 0.5, seed = 1 } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const sh = outlined(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(0xffffff, { map: stoneTex(seed, w, h) })), 0.03); sh.position.y = h / 2; sh.receiveShadow = true; g.add(sh);
  const cp = outlined(new THREE.Mesh(new THREE.BoxGeometry(topW, topH, topD), flat(0xffffff, { map: stoneTex(seed + 7, topW, topH) })), 0.03); cp.position.y = h + topH / 2; cp.receiveShadow = true; g.add(cp);
  g.userData = { h, w, d, topW, topH, topD, top: h + topH, fz: d / 2 + 0.006, tz: topD / 2 + 0.006 };
  return g;
}

// partículas y signos
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(5), puffD = k.puffs(5), puffE = k.puffs(5);
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.42));
const bang = k.glyph('!', '#ffd23a', 0.55), xMark = k.glyph('✗', '#ff4a4a', 0.5);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.24));

// =====================================================================================
// CAMPO EN LA COLINA (x = 0): pasto seco al atardecer, surcos, el arado con el buey, cabezas de pilar que asoman
// =====================================================================================
const GRASS = { base: '#8f8446', blade: '#6f6634', light: '#b0a258' };
surface(scene, tex.grass({ ...GRASS, seed: 3 }, 14, 10), 44, 30, AX, 0.001, 0, true);
hills(scene, AX, -15, [[-9, 10, 0x433a5e], [4, 12, 0x3a3456], [14, 9, 0x4c4268]]);
hills(scene, AX, -11, [[-6, 6, 0x6a5650], [7, 7.5, 0x5e4c4a]]);
sunDisc(AX + 4.5, 1.6, -16, 0.9);
// aldea lejana con techos planos y ventanas encendidas
picture(scene, 7, 1.2, AX - 3.5, 0.6, -9.6, (g, W, H) => { const r = rng(5);
  for (let i = 0; i < 9; i++) { const x = i * W / 9 + r() * 8, w = W / 9 - 6, h = H * (0.45 + r() * 0.4); g.fillStyle = r() < 0.5 ? '#7a5e5a' : '#6a5254'; g.fillRect(x, H - h, w, h); g.fillStyle = '#4e3c44'; g.fillRect(x - 3, H - h - 6, w + 6, 8);
    g.fillStyle = r() < 0.7 ? '#ffd36a' : '#3a3050'; g.fillRect(x + w * 0.3, H - h * 0.65, w * 0.22, h * 0.25); }
  g.fillStyle = '#5a4650'; g.fillRect(W * 0.62, H * 0.05, 10, H * 0.95); g.beginPath(); g.arc(W * 0.62 + 5, H * 0.05, 9, 0, 7); g.fill(); });
k.tree(AX - 4.6, -3.4, { leaf: 0x5f6a3a, h: 2.0 }); k.tree(AX + 4.4, -4.2, { leaf: 0x56603a, h: 2.3 }); k.tree(AX + 6.8, -2.6, { leaf: 0x66703e, h: 1.8 });
for (const [x, y, s] of [[-3, 6.6, 1.0], [3.5, 7.6, 0.8]]) { const cl = k.cloud(AX + x, y, -11, s); cl.children.forEach(ch => ch.material = basic(0xb07a8e)); }
k.birds([[AX, 5.4, 0], [AX, 6.1, 7]], -9);
skyStars(AX, -13, 41, 10);
// surcos: dos ya arados y uno que crece detrás del arado
const furrowTex = canvasTex(64, 64, (g, W, H) => { g.fillStyle = '#6a4a2e'; g.fillRect(0, 0, W, H); g.fillStyle = '#8a6440'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 16 + 2, W, 7); });
furrowTex.wrapS = furrowTex.wrapT = THREE.RepeatWrapping;
for (const z of [-0.65, -1.35]) { const t = furrowTex.clone(); t.needsUpdate = true; t.repeat.set(30, 1); surface(scene, t, 14, 0.55, AX - 1, 0.004, z, true); }
const furrow = (() => { const g = new THREE.PlaneGeometry(1, 0.55); g.translate(0.5, 0, 0); const t = furrowTex.clone(); t.needsUpdate = true; t.repeat.set(10, 1);
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t })); m.rotation.x = -PI / 2; m.position.set(AX - 5, 0.005, 0.15); m.receiveShadow = true; scene.add(m); return m; })();
// piedras sueltas
{ const r = rng(8); for (let i = 0; i < 16; i++) { const s = 0.05 + r() * 0.07, x = AX - 5 + r() * 10, z = -2.6 + r() * 3.6; if (Math.abs(z - 0.15) < 0.4) continue;
  const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), flat(r() < 0.5 ? 0xb8a888 : 0x9a8a70)), 0.008); m.position.set(x, s * 0.6, z); m.rotation.set(r() * 3, r() * 3, 0); scene.add(m); } }
// primer plano del campo: matas secas y piedras (llenan la parte baja de los planos generales)
{ const r = rng(77);
  for (let i = 0; i < 34; i++) { const x = AX - 9 + r() * 14.5, z = 1.7 + r() * 2.0, h = 0.16 + r() * 0.2;
    const tf = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.06 + r() * 0.05, h, 5), flat(r() < 0.5 ? 0x7a7038 : 0x9a8a48)), 0.008); tf.position.set(x, h / 2, z); tf.rotation.z = (r() - 0.5) * 0.5; scene.add(tf); }
  for (let i = 0; i < 14; i++) { const sz = 0.07 + r() * 0.1, x = AX - 9 + r() * 14.5, z = 1.6 + r() * 2.2;
    const m = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), flat(r() < 0.5 ? 0xb8a888 : 0x9a8a70)), 0.01); m.position.set(x, sz * 0.6, z); m.rotation.set(r() * 3, r() * 3, 0); scene.add(m); } }
// cabezas de pilar que asoman del suelo
const tTops = [];
for (const [x, z, ry, s] of [[1.35, 0.1, 0.15, 1], [2.9, -1.6, -0.3, 0.85], [-1.7, -2.0, 0.4, 0.8]]) {
  const g = new THREE.Group(); g.position.set(AX + x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); scene.add(g);
  block(g, 0xffffff, -0.45, 0.45, -0.05, 0.16, 0.16, -0.16, 0.016).material = flat(0xffffff, { map: stoneTex(20 + x, 0.9, 0.2) });
  const gl = glowMesh(0xffd070, 1.4, 0); gl.position.set(0, 0.25, 0.25); g.add(gl); g.userData.gl = gl; tTops.push(g);
}
// fragmentos tallados alrededor (los que ve Schmidt)
for (const [x, z, ry] of [[0.85, 0.55, 0.4], [1.95, 0.6, -0.5], [1.6, 0.85, 1.1]]) { const b = block(scene, 0xffffff, AX + x - 0.09, AX + x + 0.09, 0, 0.07, z + 0.06, z - 0.06, 0.008); b.material = flat(0xd9c7a0); b.rotation.y = ry; }
// la piedra tallada que encuentra el granjero (con una cara)
const findStone = new THREE.Group(); scene.add(findStone);
{ const b = block(findStone, 0xffffff, -0.14, 0.14, -0.15, 0.15, 0.09, -0.09, 0.012); b.material = flat(0xffffff, { map: stoneTex(33, 0.28, 0.3) });
  relief(findStone, 'face', 0.24, 0.27, 0, 0, 0.095); }
// el buey y el arado
function makeOx() {
  const g = new THREE.Group(); scene.add(g); const m = flat(0x8a6446);
  const body = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.72, 6, 16), m), 0.02); body.rotation.z = PI / 2; body.position.y = 0.8; g.add(body);
  const legs = [];
  for (const [x, z] of [[0.38, 0.16], [0.38, -0.16], [-0.38, 0.16], [-0.38, -0.16]]) { const pv = new THREE.Group(); pv.position.set(x, 0.62, z); g.add(pv);
    const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.58, 8), m), 0.012); l.position.y = -0.29; pv.add(l);
    const hf = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), INK); hf.scale.y = 0.5; hf.position.y = -0.6; pv.add(hf); legs.push(pv); }
  const head = new THREE.Group(); head.position.set(0.74, 0.98, 0); g.add(head);
  const sk = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), m), 0.016); sk.scale.set(1.1, 1, 0.95); head.add(sk);
  const muz = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), flat(0xd9b48a)), 0.012); muz.position.set(0.17, -0.08, 0); head.add(muz);
  for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), INK); n.position.set(0.29, -0.07, s * 0.05); head.add(n);
    const hr = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 8), flat(0xefe2c0)), 0.008); hr.position.set(-0.02, 0.18, s * 0.14); hr.rotation.x = s * 0.9; head.add(hr);
    const ear = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), m), 0.008); ear.scale.set(0.6, 0.35, 1); ear.position.set(-0.06, 0.06, s * 0.21); head.add(ear);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), basic(0xffffff)); e.position.set(0.06, 0.06, s * 0.16); head.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), INK); p.position.set(0.085, 0.06, s * 0.195); head.add(p); }
  const tail = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), m), 0.006); tail.geometry.translate(0, -0.25, 0); tail.position.set(-0.68, 0.98, 0); g.add(tail);
  block(g, 0x5a3a22, 0.42, 0.54, 1.08, 1.16, 0.32, -0.32, 0.01);
  g.userData = { legs, head, tail }; return g;
}
const ox = makeOx();
const plough = new THREE.Group(); scene.add(plough);
{ const wd = 0x7a5232; placeRod(rod(plough, 0.03, wd), V(0.05, 0.12, 0), V(1.5, 1.08, -0.4)); placeRod(rod(plough, 0.028, wd), V(0.0, 0.1, 0), V(-0.42, 0.95, 0));
  placeRod(rod(plough, 0.022, wd), V(-0.42, 0.95, -0.14), V(-0.42, 0.95, 0.14));
  const bl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), flat(0x5a5e68)), 0.008); bl.rotation.z = -PI / 2 - 0.5; bl.position.set(0.1, 0.06, 0); plough.add(bl); }
const farmer = makeToon({ shirt: 0x6f6a3a, skin: 0xe8b88e, hair: 0x2b2118, mustache: true, detail: ['buttons', 'belt'], trim: 0xe8dcc0 }); scene.add(farmer.root);
{ const vest = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.34, 20, 1, true, PI * 0.25, PI * 1.5), flat(0x3a3442, { side: THREE.DoubleSide })), 0.01); vest.position.y = 0.9; farmer.root.add(vest); }
const capF = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.315, 20, 10, 0, 2 * PI, 0, 1.0), flat(0x4a4a52)), 0.016); capF.rotation.x = -0.15; farmer.head.add(capF);
{ const visor = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 8), flat(0x3a3a42)), 0.012); visor.scale.set(1, 0.12, 0.9); visor.position.set(0, 0.2, 0.2); farmer.head.add(visor); }
const schmidt = makeToon({ shirt: 0xc9b07a, skin: 0xf0c8a4, hair: 0xb8b8b8, hat: { type: 'fedora', color: 0x8a6a3e, band: 0x3a2a1a }, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xe9dcc0 }); scene.add(schmidt.root);
const lens = new THREE.Group(); scene.add(lens);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.017, 8, 26), flat(0x2b2f3a)), 0.008); lens.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.35 })); lens.add(gl);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.15, 8), flat(0x5a3420)), 0.008); hd.position.set(0.1, -0.12, 0); hd.rotation.z = 0.7; lens.add(hd); }

// =====================================================================================
// MUSEO (x = 40): estantes con vasijas, vitrina, escritorio con lámpara; el director dice "simples piedras"
// =====================================================================================
surface(scene, tex.planks({ base: '#7a5236', line: '#4a301e', n: 7 }, 10, 7), 44, 30, MX, 0.001, 0, true);
surface(scene, tex.stripes({ a: '#7a6a5a', b: '#726252', dot: '#665646' }, 18, 5), 40, 12, MX, 6, -1.8);
surface(scene, tex.planks({ base: '#5a3420', line: '#3a2010', n: 8 }, 40, 1), 40, 1.0, MX, 0.5, -1.79);
k.plane(scene, 0xd9a441, 40, 0.05, MX, 1.02, -1.78);
windowPic(scene, 0.9, 1.2, MX - 1.7, 2.3, -1.77, { sky: '#c86a5a', curtain: '#3f5a6a' });
painting(scene, 0.6, 0.45, MX + 0.15, 2.6, -1.77, 3);
// estante con vasijas
picture(scene, 1.4, 1.0, MX + 1.9, 2.15, -1.77, (g, W, H) => { g.fillStyle = '#4a2c1a'; g.fillRect(0, 0, W, H); g.fillStyle = '#2e1a10'; for (const y of [0.48, 0.95]) g.fillRect(8, H * y, W - 16, 10);
  const r = rng(12); for (let s = 0; s < 2; s++) for (let i = 0; i < 5; i++) { const x = 30 + i * 46, b = s * H * 0.47 + H * 0.47, h = 40 + r() * 30; g.fillStyle = ['#b0603a', '#c98a4a', '#8a5a3a', '#d9b07a'][Math.floor(r() * 4)];
    g.beginPath(); g.moveTo(x - 10, b); g.quadraticCurveTo(x - 24, b - h * 0.6, x - 7, b - h); g.lineTo(x + 7, b - h); g.quadraticCurveTo(x + 24, b - h * 0.6, x + 10, b); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.stroke(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); });
{ const s = k.sign('MUSEO', 0.8, 0.24, { bg: '#ffd23a', fg: '#3a2410' }); s.position.set(MX + 0.15, 3.15, -1.76); scene.add(s); }
// vitrina con vasija
block(scene, 0x5a3420, MX - 2.9, MX - 2.1, 0, 0.9, -0.9, -1.5);
{ const gl = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.6, 0.56), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.18 })); gl.position.set(MX - 2.5, 1.2, -1.2); scene.add(gl);
  const v = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), flat(0xb0603a)), 0.012); v.scale.y = 1.2; v.position.set(MX - 2.5, 1.12, -1.2); scene.add(v); }
// escritorio
block(scene, 0x6a3a1e, MX - 0.2, MX + 1.3, 0, 0.76, 0.55, -0.05); block(scene, 0x8a5a33, MX - 0.25, MX + 1.35, 0.76, 0.82, 0.6, -0.1);
for (let i = 0; i < 3; i++) block(scene, [0xe9dcc0, 0xd8c79f, 0xefe2c0][i], MX + 0.75, MX + 1.15, 0.82 + i * 0.02, 0.84 + i * 0.02, 0.45, 0.15, 0.005);
const deskLamp = new THREE.Group(); deskLamp.position.set(MX + 1.15, 0.82, 0.05); scene.add(deskLamp);
{ placeRod(rod(deskLamp, 0.015, 0x2b4a3a), V(0, 0, 0), V(-0.05, 0.38, 0)); const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.12, 14, 1, true), flat(0x2b6a4a, { side: THREE.DoubleSide })), 0.01); sh.position.set(-0.08, 0.4, 0.02); sh.rotation.z = 0.5; deskLamp.add(sh);
  const gl = glowMesh(0xffd080, 0.8, 0.5); gl.position.set(-0.12, 0.3, 0.1); deskLamp.add(gl); const pl = new THREE.PointLight(0xffd090, 4, 5, 1.2); pl.position.set(-0.5, 0.5, 0.7); deskLamp.add(pl); }
const director = makeToon({ shirt: 0x3a4a6a, skin: 0xe8b88e, hair: 0x9a9aa0, mustache: true, detail: ['tie', 'buttons'] }); scene.add(director.root);

// =====================================================================================
// EXCAVACIÓN (x = 80): pozo en la colina, muro de piedras, círculo de pilares en T, los dos centrales tallados
// =====================================================================================
surface(scene, tex.grass({ ...GRASS, seed: 9 }, 14, 10), 60, 44, CX, -0.002, -4, true);
{ const floor = new THREE.Mesh(new THREE.CircleGeometry(6.05, 48), new THREE.MeshLambertMaterial({ map: tex.cobble({ base: '#b89c70', line: '#8a6c48', rows: 8, cols: 6, seed: 17 }, 6, 6) }));
  floor.rotation.x = -PI / 2; floor.position.set(CX, 0.002, CZ); floor.receiveShadow = true; scene.add(floor); }
const MOUND = [[6.0, 0], [6.05, 0.5], [6.2, 1.0], [6.5, 1.2], [9, 1.02], [12, 0.66], [15, 0.26], [18, 0]];
const moundY = r => { if (r <= 6.5) return 1.2; for (let i = 4; i < MOUND.length; i++) if (r <= MOUND[i][0]) { const [r0, y0] = MOUND[i - 1], [r1, y1] = MOUND[i]; return lerp(y0, y1, (r - r0) / (r1 - r0)); } return 0; };
{ const wall = new THREE.LatheGeometry(MOUND.slice(0, 4).map(([r, y]) => new THREE.Vector2(r, y)), 64);
  const w = new THREE.Mesh(wall, new THREE.MeshLambertMaterial({ map: tex.bricks({ base: '#8a6a48', mortar: '#6a4e34', rows: 4, cols: 8, seed: 4 }, 10, 1), side: THREE.DoubleSide })); w.position.set(CX, 0, CZ); w.receiveShadow = true; scene.add(w);
  const top = new THREE.LatheGeometry(MOUND.slice(3).map(([r, y]) => new THREE.Vector2(r, y)), 64);
  const m = new THREE.Mesh(top, new THREE.MeshLambertMaterial({ map: tex.grass({ ...GRASS, seed: 12 }, 26, 3), side: THREE.DoubleSide })); m.position.set(CX, 0, CZ); m.receiveShadow = true; scene.add(m);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(6.48, 0.05, 6, 80), INK); rim.rotation.x = PI / 2; rim.position.set(CX, 1.2, CZ); scene.add(rim); }
hills(scene, CX, -22, [[-10, 11, 0x433a5e], [5, 13, 0x3a3456], [16, 9, 0x4c4268]]);
sunDisc(CX - 6, 1.8, -24, 1.0);
skyStars(CX, -20, 77, 18);
for (const [x, y, s] of [[-4, 8.6, 1.2], [5, 9.8, 0.9]]) { const cl = k.cloud(CX + x, y, -18, s); cl.children.forEach(ch => ch.material = basic(0x9a6a8a)); }
k.birds([[CX, 7.2, 2], [CX, 8.0, 9]], -14);
// muro bajo de piedras detrás de los pilares
{ const r = rng(55); for (let a = 150; a <= 390; a += 5.5) { const rr = 3.85 + (r() - 0.5) * 0.1, x = CX + rr * Math.cos(a * PI / 180), z = CZ - rr * Math.sin(a * PI / 180) * -1;
    if (z > CZ + 0.9) continue;
    const h = 0.55 + r() * 0.25; const b = block(scene, [0xb8a27a, 0xa89270, 0xc4ae86][Math.floor(r() * 3)], -0.2, 0.2, 0, h, 0.16, -0.16, 0.012); b.position.set(x, h / 2, z); b.rotation.y = -a * PI / 180 + PI / 2;
    const b2 = block(scene, [0xb8a27a, 0xa89270][Math.floor(r() * 2)], -0.18, 0.18, 0, 0.3, 0.14, -0.14, 0.012); b2.position.set(x, h + 0.15, z); b2.rotation.y = b.rotation.y + 0.2; } }
// pilares: dos centrales grandes + anillo
const HP = tPillar(scene, { h: 2.5, w: 0.95, d: 0.36, topW: 1.55, topH: 0.55, topD: 0.52, seed: 2 }); HP.position.set(CX - 0.75, 0, CZ);
const SP = tPillar(scene, { h: 2.35, w: 0.85, d: 0.34, topW: 1.4, topH: 0.5, topD: 0.5, seed: 5 }); SP.position.set(CX + 0.95, 0, CZ - 0.3);
const R = {};
R.fox = relief(HP, 'fox', 0.76, 0.48, 0, 2.08, HP.userData.fz + 0.002);
R.boar = relief(HP, 'boar', 0.76, 0.5, 0, 1.52, HP.userData.fz + 0.002);
relief(HP, 'arms', 0.93, 2.3, 0, 1.2, HP.userData.fz);
R.vulture = relief(HP, 'vulture', 1.3, 0.5, 0, 2.78, HP.userData.tz);
relief(SP, 'arms', 0.83, 2.15, 0, 1.12, SP.userData.fz);
R.snake = [-0.24, 0, 0.24].map((x, i) => relief(SP, 'snake', 0.24, 1.0, x, 1.72 - (i % 2) * 0.08, SP.userData.fz + 0.002 + i * 0.001));
for (const m of [R.fox, R.boar, R.vulture, ...R.snake]) { m.userData.y0 = m.position.y; }
const relGlow = [R.fox, R.boar, R.snake[1], R.vulture].map(m => { const gl = glowMesh(0xffe0a0, 1.2, 0); gl.position.copy(m.position); gl.position.z += 0.02; m.parent.add(gl); return gl; });
const ring = [];
{ const r = rng(61); let i = 0;
  for (const a of [168, 192, 216, 240, 264, 288, 312, 336, 360, 12]) {
    const R0 = 3.4, x = CX + R0 * Math.cos(a * PI / 180), z = CZ + R0 * Math.sin(a * PI / 180);
    const h = 1.75 + r() * 0.4, p = tPillar(scene, { h, w: 0.6, d: 0.3, topW: 1.0, topH: 0.38, topD: 0.42, seed: 70 + i });
    p.position.set(x, 0, z); p.rotation.y = Math.atan2(CX - x, CZ - z);
    if (i % 2 === 0) relief(p, i % 4 ? 'boar' : 'fox', 0.5, 0.32, 0, h * 0.7, p.userData.fz);
    else relief(p, 'snake', 0.2, 0.8, 0, h * 0.55, p.userData.fz);
    ring.push(p); i++;
  } }
const pillars = [HP, SP, ...ring];
// accesorios de la excavación
function workLamp(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  for (const a of [0, 2.1, 4.2]) placeRod(rod(g, 0.018, 0x2b2f3a), V(0, 1.6, 0), V(0.35 * Math.cos(a), 0, 0.35 * Math.sin(a)));
  const hd = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.14), flat(0x3a3f4d)), 0.01); hd.position.set(0, 1.7, 0); hd.rotation.y = x > CX ? -0.5 : 0.5; g.add(hd);
  const fc = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), basic(0xfff2c0)); fc.position.set(0, 0, 0.075); hd.add(fc);
  const gl = glowMesh(0xffe8b0, 1.6, 0.55); gl.position.set(0, 1.7, 0.2); g.add(gl);
  const pl = new THREE.PointLight(0xffe4b8, 6, 8, 1.1); pl.position.set(x > CX ? -0.8 : 0.8, 1.9, 1.0); g.add(pl);
  return g;
}
workLamp(CX - 3.9, 1.9); workLamp(CX + 3.9, 1.3);
function bucket(x, z, col = 0x3a6ab0) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.26, 14), flat(col)), 0.012); b.position.set(x, 0.13, z); scene.add(b);
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.13, 14), basic(0x7a5a3a)); d.rotation.x = -PI / 2; d.position.set(x, 0.25, z); scene.add(d); }
bucket(CX - 2.8, 2.6); bucket(CX - 2.45, 2.85, 0xb04a3a); bucket(CX + 3.1, 2.4, 0x4f8f6b);
// carretilla
{ const g = new THREE.Group(); g.position.set(CX + 3.3, 0, 3.1); g.rotation.y = -0.6; scene.add(g);
  block(g, 0x4f6f8f, -0.35, 0.35, 0.28, 0.55, 0.25, -0.25, 0.014);
  const w = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 16), flat(0x23262d)), 0.01); w.rotation.x = PI / 2; w.position.set(0.45, 0.15, 0); g.add(w);
  for (const s of [-1, 1]) placeRod(rod(g, 0.02, 0x7a5232), V(-0.35, 0.5, s * 0.18), V(-0.85, 0.62, s * 0.22));
  const dirt = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), flat(0x8a6a44)), 0.01); dirt.scale.set(1.2, 0.35, 0.85); dirt.position.y = 0.55; g.add(dirt); }
// cuadrícula de estacas y piolines
{ const pts = [[-3.0, 3.4], [-1.6, 3.4], [-0.2, 3.4], [-3.0, 2.3], [-1.6, 2.3]];
  for (const [x, z] of pts) { const s = block(scene, 0xd9a441, CX + x - 0.02, CX + x + 0.02, 0, 0.28, z + 0.02, z - 0.02, 0.006); }
  const lineM = basic(0xf4f1e8);
  for (const [a, b] of [[0, 1], [1, 2], [3, 4], [0, 3], [1, 4]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 4), lineM); scene.add(m); placeRod(m, V(CX + pts[a][0], 0.26, pts[a][1]), V(CX + pts[b][0], 0.26, pts[b][1])); } }
// escalera en la pared del fondo
{ const g = new THREE.Group(); g.position.set(CX + 2.6, 0, CZ - 5.8); g.rotation.x = 0.3; scene.add(g);
  for (const s of [-1, 1]) placeRod(rod(g, 0.025, 0x9a6a3a), V(s * 0.22, 0, 0), V(s * 0.22, 1.9, 0)); for (let i = 1; i < 7; i++) placeRod(rod(g, 0.018, 0x9a6a3a), V(-0.22, i * 0.27, 0), V(0.22, i * 0.27, 0)); }
// carpas en la loma
function tent(x, z, ry, col = 0xe8e2d0) { const y = moundY(Math.hypot(x - CX, z - CZ));
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
  const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.6, 3, 1), flat(col)), 0.02); m.rotation.z = PI / 2; m.rotation.x = PI / 6; m.position.y = 0.36; m.scale.set(1, 1, 0.75); g.add(m);
  return g; }
tent(CX - 6.8, CZ - 5.8, 0.4); tent(CX + 7.2, CZ - 5.2, -0.5, 0xd8c8a0); tent(CX - 9.5, CZ - 3.0, 1.0, 0x6a8aa8);
// anillos brillantes en la loma: los círculos que siguen enterrados
const buried = [[-8.2, -7.5, 1.7], [7.6, -7.0, 1.5], [1.2, -11.5, 1.9], [-11.5, -1.5, 1.4], [10.5, -2.0, 1.3]].map(([dx, dz, r]) => {
  const x = CX + dx, z = CZ + dz, y = moundY(Math.hypot(dx, dz)) + 0.06;
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.rotation.x = -PI / 2; m.position.set(x, y, z); scene.add(m);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); gl.rotation.x = -PI / 2; gl.position.set(x, y - 0.01, z); scene.add(gl);
  return { m, gl }; });
// gente: arqueóloga de hoy, ayudante, y gente que camina por la loma
const ana = makeToon({ shirt: 0x3f7f8a, skin: 0xf0c8a0, hair: 0x5a3420, hat: { type: 'boater', color: 0xe8d090, band: 0x8a3a2a }, detail: ['collar', 'belt'], trim: 0xf0e6d0 }); scene.add(ana.root);
const helper = makeToon({ shirt: 0xb8643a, skin: 0xd9a07a, hair: 0x2b2118, hat: { type: 'boater', color: 0xd8c080, band: 0x3a5a7a }, detail: ['apron'], trim: 0x6a5a4a }); scene.add(helper.root);
const brush = new THREE.Group(); scene.add(brush);
{ placeRod(rod(brush, 0.014, 0xc08a54), V(0, 0, 0), V(0, 0.18, 0)); const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.07, 8), flat(0xe8c060)), 0.006); b.position.y = -0.03; brush.add(b); }
const trowel = new THREE.Group(); scene.add(trowel);
{ placeRod(rod(trowel, 0.014, 0x7a5232), V(0, 0, 0), V(0, 0.12, 0)); const bl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 4), flat(0xb8bec8)), 0.006); bl.rotation.x = PI; bl.position.y = -0.07; bl.scale.z = 0.25; trowel.add(bl); }
const moundWalkers = [];
for (const [off, dir, col] of [[2, 1, 0x4f6f8f], [8, 1, 0x8a4a5a]]) {
  const zr = CZ - 7.0;
  moundWalkers.push(k.walker({ toon: { shirt: col, hair: 0x3a2a1e, hat: { type: 'boater', color: 0xe0d0a0, band: 0x3a3a3a }, detail: ['belt'] }, cx: CX, z: zr, speed: 0.55, off, dir, span: 12, pose: (t, px) => ({ y: moundY(Math.hypot(px - CX, zr - CZ)) }) }));
}

// =====================================================================================
// LÍNEA DE TIEMPO (x = 160): un camino que se aleja hacia el pasado (1 m = 500 años). Hoy en z = 4.
// =====================================================================================
const zAgo = y => 4 - y / 500;
surface(scene, tex.grass({ base: '#6e6a40', blade: '#5a5634', light: '#86804a', seed: 21 }, 14, 18), 30, 44, TX, 0.001, -8, true);
hills(scene, TX, -30, [[-9, 10, 0x433a5e], [4, 12, 0x3a3456], [13, 9, 0x4c4268]]);
skyStars(TX, -28, 91, 18);
sunDisc(TX + 5, 2.2, -32, 1.1);
{ const t = canvasTex(64, 256, (g, W, H) => { g.fillStyle = '#b08a5a'; g.fillRect(0, 0, W, H); g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, 6, H); g.fillRect(W - 6, 0, 6, H); g.fillStyle = '#f0d890'; g.fillRect(W / 2 - 2, 20, 4, 90); g.fillRect(W / 2 - 2, 150, 4, 90);
    const r = rng(3); g.fillStyle = 'rgba(80,50,20,0.25)'; for (let i = 0; i < 30; i++) g.fillRect(8 + r() * (W - 16), r() * H, 4, 3); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 14); const m = surface(scene, t, 1.7, 26, TX, 0.004, -8.6, true); }
const ticks = [];
for (let i = 0; i <= 12; i++) { const m = k.plane(scene, new THREE.MeshBasicMaterial({ color: 0x8a6a3a }), 1.75, 0.07, TX, 0.007, zAgo(i * 1000), true); m.userData.i = i; ticks.push(m); }
for (let i = 0; i <= 6; i++) { const z = zAgo(i * 2000); block(scene, 0x5a3a22, TX - 1.08, TX - 1.02, 0, 0.55, z + 0.03, z - 0.03, 0.006);
  const s = k.sign(i ? `HACE ${i * 2}.000` : 'HOY', 0.62, 0.2, { bg: i ? '#efe2c0' : '#ffd23a', fg: '#3a2410' }); s.position.set(TX - 1.05, 0.62, z + 0.04); scene.add(s); }
const tl = {};
tl.pyr = new THREE.Group(); tl.pyr.position.set(TX + 0.62, 0, zAgo(4560)); scene.add(tl.pyr);
for (const [x, z, r, h] of [[0, 0, 0.32, 0.42], [0.36, -0.32, 0.24, 0.32], [-0.3, -0.28, 0.16, 0.22]]) { const p = outlined(new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), flat(0xe0b870)), 0.012); p.rotation.y = PI / 4; p.position.set(x, h / 2, z); tl.pyr.add(p); }
tl.sth = new THREE.Group(); tl.sth.position.set(TX - 0.62, 0, zAgo(5000)); scene.add(tl.sth);
for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, x = 0.3 * Math.cos(a), z = 0.3 * Math.sin(a); const b = block(tl.sth, 0x9a9aaa, -0.045, 0.045, 0, 0.22, 0.03, -0.03, 0.006); b.position.set(x, 0.11, z); b.rotation.y = -a + PI / 2;
  if (i % 2 === 0) { const l = block(tl.sth, 0x8a8a9a, -0.12, 0.12, 0, 0.04, 0.03, -0.03, 0.006); l.position.set(0.3 * Math.cos(a + 0.39), 0.24, 0.3 * Math.sin(a + 0.39)); l.rotation.y = -(a + 0.39) + PI / 2; } }
tl.tab = new THREE.Group(); tl.tab.position.set(TX + 0.6, 0, zAgo(5200)); scene.add(tl.tab);
{ block(tl.tab, 0x5a3a22, -0.04, 0.04, 0, 0.12, 0.04, -0.04, 0.006);
  const b = block(tl.tab, 0xc98a5a, -0.14, 0.14, 0.12, 0.48, 0.03, -0.03, 0.008);
  picture(tl.tab, 0.25, 0.32, 0, 0.3, 0.033, (g, W, H) => { g.fillStyle = '#d9a070'; g.fillRect(0, 0, W, H); g.fillStyle = '#6a3a1e'; const r = rng(4);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { const x = 20 + i * 45 + r() * 6, y = 30 + j * 52; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22, y + 6); g.lineTo(x, y + 14); g.fill(); g.fillRect(x + 18, y + 5, 16, 4); } }); }
tl.whl = new THREE.Group(); tl.whl.position.set(TX - 0.6, 0.24, zAgo(5500)); tl.whl.rotation.y = 0.35; scene.add(tl.whl);
const wheelDisk = new THREE.Group(); tl.whl.add(wheelDisk);
{ const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 22), flat(0x9a6a3a)), 0.01); d.rotation.x = PI / 2; wheelDisk.add(d);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.035), basic(0x5a3a1e)); p.rotation.z = i * PI / 3; p.position.z = 0.028; wheelDisk.add(p); }
  const hub = new THREE.Mesh(new THREE.CircleGeometry(0.05, 14), basic(0x3a2414)); hub.position.z = 0.03; wheelDisk.add(hub); }
tl.wht = new THREE.Group(); tl.wht.position.set(TX + 0.42, 0, zAgo(10500)); scene.add(tl.wht);
{ const r = rng(6); for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.12, st = new THREE.Group(); st.rotation.z = a; st.position.x = (i - 4) * 0.03; tl.wht.add(st);
    placeRod(rod(st, 0.008, 0xd9b04a), V(0, 0, 0), V(0, 0.42 + r() * 0.08, 0));
    const hd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), flat(0xe8c060)), 0.006); hd.scale.set(0.7, 1.8, 0.7); hd.position.y = 0.5; st.add(hd); } }
tl.gob = new THREE.Group(); tl.gob.position.set(TX, 0, zAgo(11600)); scene.add(tl.gob);
{ const p = tPillar(tl.gob, { h: 1.0, w: 0.4, d: 0.16, topW: 0.66, topH: 0.24, topD: 0.24, seed: 88 }); relief(p, 'fox', 0.34, 0.22, 0, 0.75, p.userData.fz);
  for (const [x, z] of [[-0.75, -0.3], [0.75, -0.3], [-0.5, -0.7], [0.5, -0.7]]) { const q = tPillar(tl.gob, { h: 0.6, w: 0.24, d: 0.12, topW: 0.4, topH: 0.15, topD: 0.16, seed: 90 + x * 3 }); q.position.set(x, 0, z); q.rotation.y = Math.atan2(-x, -z); }
  const gl = glowMesh(0xffc060, 3.2, 0.5); gl.position.set(0, 0.8, -0.4); tl.gob.add(gl); tl.gob.userData.gl = gl;
  const pl = new THREE.PointLight(0xffc070, 5, 5, 1.2); pl.position.set(0, 1.2, 1.2); tl.gob.add(pl); }
const speed = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 1.2), new THREE.MeshBasicMaterial({ color: 0xfff1c0, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -PI / 2; scene.add(m); m.userData.i = i; return m; });

// =====================================================================================
// FLASHBACK (x = 200): noche, fogatas y carpas de piel; arrastran un pilar, otro lo talla, otros lo tapan
// =====================================================================================
surface(scene, tex.grass({ base: '#5e5a38', blade: '#4a472c', light: '#76703e', seed: 31 }, 14, 10), 44, 30, FX - 2, 0.001, 0, true);
hills(scene, FX - 2, -14, [[-9, 10, 0x2e2a4e], [4, 12, 0x28264a], [13, 9, 0x34305a]]);
hills(scene, FX - 2, -10, [[-6, 6, 0x3e3650], [6, 7, 0x3a3248]]);
moon(FX + 2.5, 7.4, -13, 0.7);
skyStars(FX - 2, -12.5, 123, 22);
function campfire(x, z, s = 2.6) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const r = rng(Math.round(x * 7)); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI, st = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), flat(0x7a7280)), 0.008); st.position.set(0.32 * Math.cos(a), 0.05, 0.32 * Math.sin(a)); st.rotation.set(r() * 3, r() * 3, 0); g.add(st); }
  for (const a of [0.4, -0.5, 1.6]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), flat(0x5a3a22)), 0.008); l.rotation.set(PI / 2, 0, a); l.rotation.order = 'YXZ'; l.rotation.y = a; l.position.y = 0.06; g.add(l); }
  const f = flame(g, s, { light: 7, glow: 1.3 }); f.g.position.y = 0.05;
  const em = Array.from({ length: 4 }, () => k.glyph('✦', '#ffb050', 0.12)); g.userData = { em }; embers.push(g); return g;
}
const embers = [];
campfire(FX - 3.0, -1.9); campfire(FX + 0.9, -2.8, 2.2); campfire(FX - 8.4, -2.4, 2.2);
function hideTent(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const c0 = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.7, 9), flat(0x9a6a3a)), 0.02); c0.position.y = 0.85; g.add(c0);
  for (const a of [0.3, 1.4, 2.6, 4.0, 5.2]) placeRod(rod(g, 0.02, 0x4a2e1a), V(0.05 * Math.cos(a), 1.55, 0.05 * Math.sin(a)), V(0.22 * Math.cos(a), 2.05, 0.22 * Math.sin(a)));
  const door = new THREE.Mesh(new THREE.CircleGeometry(0.3, 3), basic(0x2a1a10)); door.position.set(0, 0.28, 0.48); door.rotation.z = PI / 2 + PI / 6; door.scale.set(1.1, 1, 1); g.add(door);
  for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.CircleGeometry(0.06, 10), basic(0x6a4422)); const a = -0.6 + i * 0.4; sp.position.set(0.55 * Math.sin(a), 0.6 + (i % 2) * 0.35, 0.55 * Math.cos(a) - 0.05); sp.lookAt(sp.position.x * 3, sp.position.y, sp.position.z * 3 + 1); g.add(sp); }
  return g; }
hideTent(FX - 4.6, -3.8); hideTent(FX + 4.6, -4.0, 1.1); hideTent(FX - 9.4, -3.6, 0.9);
// pilar acostado sobre trineo (lo arrastran)
function lyingPillar(o) { const lay = new THREE.Group(); scene.add(lay); lay.rotation.x = -PI / 2; const p = tPillar(lay, o); p.rotation.z = PI / 2; lay.userData.p = p; return lay; }
const sled = new THREE.Group(); scene.add(sled);
for (const z of [-0.36, 0.36]) block(sled, 0x6a4422, -1.4, 1.15, 0, 0.1, z + 0.07, z - 0.07, 0.01);
for (const x of [-1.1, -0.3, 0.5]) block(sled, 0x7a5232, x - 0.08, x + 0.08, 0.1, 0.15, 0.5, -0.5, 0.008);
const dragP = lyingPillar({ h: 1.7, w: 0.7, d: 0.3, topW: 1.1, topH: 0.42, topD: 0.4, seed: 140 }); sled.add(dragP); dragP.position.set(1.0, 0.15 + 0.15, 0);
// pilar que están tallando (zorro que va apareciendo)
const carveP = lyingPillar({ h: 1.8, w: 0.85, d: 0.32, topW: 1.3, topH: 0.45, topD: 0.44, seed: 150 }); carveP.position.set(FX + 0.0, 0.22, -0.05);
for (const x of [-0.4, -1.6]) block(scene, 0x6a6270, FX + x - 0.15, FX + x + 0.15, 0, 0.08, 0.3, -0.4, 0.008);
const carveFox = relief(carveP.userData.p, 'fox', 0.7, 0.45, 0, 1.0, carveP.userData.p.userData.fz + 0.002); carveFox.rotation.z = -PI / 2; carveFox.scale.set(1.25, 1.25, 1);
carveFox.material.opacity = 0;
const chips = Array.from({ length: 6 }, () => { const m = outlined(new THREE.Mesh(new THREE.TetrahedronGeometry(0.03), flat(0xe8dcb8)), 0.006); scene.add(m); m.visible = false; return m; });
const hammer = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), flat(0x7a7a88)), 0.01); scene.add(hammer);
const chisel = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.16, 6), flat(0x5a5a68)), 0.006); scene.add(chisel);
// círculo que tapan con tierra
const buryG = new THREE.Group(); buryG.position.set(FX - 6.0, 0, -1.5); scene.add(buryG);
for (const [x, z, ry] of [[-0.7, -0.3, 0.6], [0.7, -0.35, -0.6], [0, -0.75, 0]]) { const p = tPillar(buryG, { h: 1.25, w: 0.42, d: 0.22, topW: 0.7, topH: 0.28, topD: 0.3, seed: 160 + x * 5 }); p.position.set(x, 0, z); p.rotation.y = ry; }
const dirtMound = outlined(new THREE.Mesh(new THREE.SphereGeometry(1.0, 24, 14, 0, 2 * PI, 0, PI / 2), flat(0x8a6a44)), 0.02); dirtMound.scale.set(1.5, 0.05, 1.0); dirtMound.position.set(0, 0, -0.35); buryG.add(dirtMound);
const dirtPts = pointsCloud(40, 0x9a7650, 0.09, 1);
const baskets = [0, 1].map(() => { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.16, 12), flat(0xb08a4a)), 0.01); scene.add(b);
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.15, 12), basic(0x7a5a3a)); d.rotation.x = -PI / 2; d.position.y = 0.075; b.add(d); return b; });
// cazadores-recolectores con pieles
function hunter(hair, shirt = 0x8a5a33, fur = 0xc99a62) {
  const h = makeToon({ shirt, skin: 0xd6a074, hair, detail: ['belt'] }); scene.add(h.root);
  const cape = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 10), flat(fur)), 0.014); cape.scale.set(1, 0.4, 1); cape.position.y = 1.07; h.root.add(cape);
  for (const [x, z] of [[0.12, 0.2], [-0.14, 0.18], [0.02, 0.25]]) { const sp = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), basic(0x6a4422)); sp.position.set(x, 1.1, z + 0.01); sp.lookAt(x * 4, 1.4, z * 4); h.root.add(sp); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 26), basic(0xb0402a)); band.rotation.x = PI / 2 - 0.15; band.position.y = 0.1; h.head.add(band);
  return h;
}
const h1 = hunter(0x2a1a10), h2 = hunter(0x3a2414, 0x7a4a2a, 0xb8875a), h3 = hunter(0x1e140c, 0x946238, 0xd8b080), h4 = hunter(0x2e1e12, 0x8a5a33, 0xa87a4a), h5 = hunter(0x3a2a18, 0x7a5230, 0xc99a62);
const ropes = [rod(scene, 0.014, 0xd9c08a), rod(scene, 0.014, 0xd9c08a)];
// "sin ruedas": una rueda tachada sobre el trineo
const noWheel = new THREE.Group(); scene.add(noWheel);
const noWheelDisk = new THREE.Group(); noWheel.add(noWheelDisk);
{ const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 26), flat(0x9a6a3a)), 0.016); d.rotation.x = PI / 2; noWheelDisk.add(d);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.05), basic(0x5a3a1e)); p.rotation.z = i * PI / 3; p.position.z = 0.04; noWheelDisk.add(p); }
  const hub = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), basic(0x3a2414)); hub.position.z = 0.045; noWheelDisk.add(hub); }
const wheelX = k.glyph('✗', '#ff4a4a', 1.0);

// =====================================================================================
// POSES
// =====================================================================================
const head = { a: V(0, 0, 0), f: V(0, 0, 0), d: V(0, 0, 0), s: V(0, 0, 0), h1: V(0, 0, 0), h3: V(0, 0, 0), h4: V(0, 0, 0) };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), hv = V(0, 0, 0), hw = V(0, 0, 0);
const camV = (x, z) => V(x + 0.2, 1.5, 9);
const PL0 = AX - 3.3, PL1 = AX + 1.15, PLOUGH_END = c[2] - 0.35;      // el arado choca con la cabeza de pilar
const ploughX = t => lerp(PL0, PL1, lin(t, c[1] - 0.3, PLOUGH_END));

function poseFarm(t) {
  const onA = t >= c[1] - 0.3 && t < T.pero, onM = t >= T.pero && t < c[3];
  ox.visible = plough.visible = onA; farmer.root.visible = onA || onM;
  furrow.visible = t < c[3] + 0.5 && t >= c[1] - 0.3;
  if (onA) {
    const px = ploughX(t), moving = t < PLOUGH_END;
    plough.position.set(px, 0, 0.15); ox.position.set(px + 1.05, 0, -0.25);
    furrow.scale.x = Math.max(px - (AX - 5), 0.01);
    const ph = (px - PL0) / 0.9 * 2 * PI, ud = ox.userData, wk = moving ? 1 : 0;
    ud.legs.forEach((l, i) => { l.rotation.z = 0.42 * Math.sin(ph + (i === 0 || i === 3 ? 0 : PI)) * wk; });
    ud.head.rotation.z = 0.06 * Math.sin(t * 2.2) - 0.1 * wk * Math.abs(Math.sin(ph)); ud.head.rotation.y = moving ? 0.25 : 0.25 + 0.2 * Math.sin(t * 0.9);
    ud.tail.rotation.x = 0.35 * Math.sin(t * 3.1); ox.position.y = 0.02 * Math.abs(Math.sin(ph)) * wk;
    const leave = T.encuentra - 0.35, pick = T.encuentra + 0.25, up = T.talladas - 0.15;
    if (t < leave) {
      const x = px - 0.78;
      farmer.pose(alive({ x, z: 0.15, face: PI / 2 - 0.55, walk: wk, phase: (px - PL0) / 0.92, lean: 0.2, squash: settle(t, PLOUGH_END, 0.15) * breathe(t), y: hop(t, PLOUGH_END, 0.1),
        handL: V(px - 0.42, 0.95, 0.04), handR: V(px - 0.42, 0.95, 0.27), wL: 1, wR: 1,
        look: t < T.abajo - 0.3 ? V(x + 2, 1.1, 2.5) : t < PLOUGH_END ? V(x + 0.8, 1.4, 9) : t < c[2] + 0.45 ? V(AX + 1.35, 0.1, 0.3) : V(x + 0.6, 1.5, 9), blink: blinkAt(t, 0.3),
        ...moodAt(t, [[0, 'neutral'], [T.abajo - 0.3, 'neutral'], [PLOUGH_END, 'surprised'], [PLOUGH_END + 0.6, 'worried']]) }, t, 1));
    } else {
      const x = lerp(PL1 - 0.78, AX + 0.45, prog(t, leave, leave + 0.45)), z = lerp(0.15, 0.25, prog(t, leave, leave + 0.45));
      const bend = win(t, pick - 0.45, up + 0.1, 0.3), holding = t > pick;
      farmer.pose(alive({ x, z, face: 0.35, walk: win(t, leave, leave + 0.5, 0.1), phase: (t - leave) * 2.2, crouch: 0.95 * bend, lean: 0.35 * bend, squash: breathe(t), y: hop(t, T.talladas, 0.14),
        handL: holding && t > up ? V(x + 0.12, 0.82, z + 0.5) : V(AX + 0.72, 0.18, 0.62), handR: holding && t > up ? V(x + 0.4, 0.82, z + 0.5) : V(AX + 0.86, 0.18, 0.62), wL: Math.max(bend, t > up ? 1 : 0), wR: Math.max(bend, t > up ? 1 : 0),
        look: t < up ? V(AX + 0.8, 0.1, 0.6) : t < T.talladas + 0.5 ? V(x + 0.2, 1.0, 0.8) : V(x + 0.3, 1.5, 9), blink: blinkAt(t, 0.3),
        ...moodAt(t, [[0, 'worried'], [up, 'surprised'], [T.talladas + 0.6, 'happy']]) }, t, 1));
    }
    farmer.head.getWorldPosition(head.f);
    if (t > pick && t > up) { farmer.hand(0, hv); farmer.hand(1, hw); findStone.position.copy(hv).lerp(hw, 0.5); findStone.position.y += 0.06; findStone.position.z += 0.04; findStone.rotation.set(0, 0.2, 0.03 * Math.sin(t * 3)); }
    else if (t > pick) { farmer.hand(0, hv); farmer.hand(1, hw); findStone.position.copy(hv).lerp(hw, 0.5); findStone.position.y += 0.05; findStone.rotation.set(0, 0.2, 0); }
    else { findStone.position.set(AX + 0.78, 0.13, 0.6); findStone.rotation.set(-0.25, 0.3, 0.1); }
    findStone.visible = true;
  } else if (onM) {
    const x = MX - 0.65, sh = T.simples - 0.2;
    farmer.pose(alive({ x, z: 0.45, face: 0.5, squash: breathe(t, 1), y: hop(t, T.simples + 0.15, 0.1),
      look: t < sh ? head.d : t < T.simples + 0.5 ? head.d : V(x + 0.3, 1.5, 9), handL: talk(t, x, 0.45, -1, 1), wL: t < sh ? 0.7 : 0.3,
      handR: t < sh ? V(x + 0.42, 1.0, 0.75) : V(x + 0.05, 1.18, 0.75), wR: t < sh ? 0.8 : 1, blink: blinkAt(t, 0.3),
      ...moodAt(t, [[0, 'happy'], [sh + 0.25, 'surprised'], [T.simples + 0.6, 'worried']]) }, t, 1));
    farmer.head.getWorldPosition(head.f);
    findStone.visible = true; findStone.position.set(MX + 0.2, 0.97, 0.3); findStone.rotation.set(0, 0.25, 0);
  }
  findStone.visible = onA || onM;
  // director
  director.root.visible = onM; if (onM) {
    const x = MX + 0.62, sh = T.simples - 0.2;
    director.pose(alive({ x, z: -0.5, face: -0.35, squash: breathe(t, 2), tilt: t > sh ? 0.12 * Math.sin((t - sh) * 7) * Math.exp(-(t - sh) * 1.5) : 0,
      look: t < T.pero + 0.6 ? head.f : t < sh ? V(MX + 0.2, 0.95, 0.3) : V(x - 0.2, 1.5, 9),
      handL: t < sh ? V(MX + 0.35, 1.0, 0.25) : V(x - 0.42, 1.28, -0.2), wL: t < sh ? win(t, T.pero + 0.5, sh, 0.25) : 1,
      handR: t < sh ? V(x + 0.3, 0.9, -0.2) : V(x + 0.42, 1.28, -0.2), wR: t < sh ? 0.5 : 1, blink: blinkAt(t, 0.9),
      ...moodAt(t, [[0, 'neutral'], [T.pero + 0.6, 'sly'], [sh, 'sly']]) }, t, 3));
    director.head.getWorldPosition(head.d);
  }
}

function poseSchmidt(t) {
  const onA = t >= c[3] && t < c[4], onC = t >= c[4] && t < c[6];
  schmidt.root.visible = onA || onC; lens.visible = onA;
  if (onA) {
    const stop = T.arqueo + 0.35, kneel = T.cuenta - 0.42, rise = T.enorme - 0.25, X1 = AX + 0.9;
    let p;
    if (t < stop) { p = go(t, c[3], stop, AX - 0.6, X1, 0.42); p.face = PI / 2 - 0.5; p.look = V(p.x + 1.2, 1.5, 9); }
    else {
      const bend = win(t, kneel, rise + 0.15, 0.3);
      p = { x: X1, z: 0.0, face: t < kneel ? 0.4 : 0.45, crouch: 0.95 * bend, lean: 0.15 * bend, squash: settle(t, rise, 0.16) * breathe(t), y: hop(t, rise, 0.2),
        look: t < kneel - 0.05 ? camV(X1) : t < rise ? V(AX + 1.3, 0.5, 0.7) : camV(X1),
        handR: t < rise ? V(X1 + 0.4, lerp(1.05, 0.35, bend), 0.3) : V(X1 + 0.38, 1.25, 0.3), wR: 1,
        handL: t < rise ? V(X1 + 0.1, 0.9, 0.35) : V(X1 - 0.38, 1.25, 0.3), wL: t < rise ? 0.4 : 1,
        ...moodAt(t, [[0, 'neutral'], [kneel, 'neutral'], [rise - 0.6, 'surprised'], [rise, 'surprised']]) };
    }
    schmidt.pose(alive({ blink: blinkAt(t, 0.6), ...p }, t, 6)); schmidt.hand(1, hv); lens.position.copy(hv).add(tmp.set(0.02, 0.1, 0.06)); lens.rotation.set(t < rise ? -0.9 : 0, 0, 0.2);
  } else if (onC) {
    const x = CX + 2.4, z = 1.35;
    schmidt.pose(alive({ x, z, face: -0.45, squash: breathe(t, 3), y: hop(t, T.circulos, 0.12),
      look: t < c[4] + 0.6 ? camV(x) : V(CX - 0.2, 1.6, CZ), handL: talk(t, x, z, -1, 2), wL: 0.7,
      handR: V(x - 0.3, 1.38 + 0.03 * Math.sin(t * 3), z + 0.2), wR: win(t, T.circulos - 0.3, c[6], 0.3),
      blink: blinkAt(t, 1.6), ...moodAt(t, [[0, 'happy'], [T.circulos, 'surprised'], [T.forma, 'happy']]) }, t, 6));
  }
  if (schmidt.root.visible) schmidt.head.getWorldPosition(head.s);
}

function poseC(t) {
  const onC = t < c[1] || (t >= c[4] && t < c[6]) || t >= T.hoy - 0.1;
  ana.root.visible = brush.visible = onC && !(t >= T.zorros + 0.15 && t < c[6]); helper.root.visible = trowel.visible = onC; if (!onC) return;
  let p;
  if (t < c[1]) {
    const x = CX + 0.15, z = 0.75;
    const point = t < T.nadie - 0.3;
    p = { x, z, face: point ? -0.3 : 0.1, squash: breathe(t), y: hop(t, T.nadie - 0.1, 0.12),
      look: camV(x),
      handR: V(x + 0.3, 1.05, z + 0.3), wR: 0.8, handL: point ? V(x - 0.48, 1.32 + 0.04 * Math.sin(t * 3), z + 0.2) : V(x - 0.02, 1.12, z + 0.33), wL: point ? win(t, 0.9, T.nadie - 0.3, 0.3) : win(t, T.nadie - 0.15, c[1] + 0.3, 0.2),
      ...moodAt(t, [[0, 'surprised'], [T.nadie, 'worried']]) };
  } else if (t < c[6]) {
    const x = CX + 0.12, z = -0.55, br = V(CX - 0.3 + 0.05 * Math.sin(t * 9), 1.0 + 0.06 * Math.sin(t * 4.4), CZ + 0.24);
    p = { x, z, face: -0.45, squash: breathe(t), handR: br, wR: 1, handL: V(x + 0.05, 0.85, z + 0.3), wL: 0.5,
      look: camV(x),
      y: hop(t, T.zorros, 0.08), ...moodAt(t, [[0, 'neutral'], [c[5], 'happy'], [T.serp, 'surprised'], [T.buitres, 'happy']]) };
  } else {
    const x = CX + 0.15, z = 0.75, shrug = t > T.nadie2 - 0.15, shake = t > T.hoy && t < T.dudan + 0.6;
    const point = t > T.templo2 - 0.2 && t < T.nadie2 - 0.15;
    p = { x, z, face: 0.1 + (shake ? 0.25 * Math.sin((t - T.hoy) * 9) : 0) + (point ? -0.3 : 0), squash: settle(t, T.nadie2, 0.12) * breathe(t), y: hop(t, T.nadie2 - 0.1, 0.12),
      look: camV(x),
      handL: shrug ? V(x - 0.42, 1.25, z + 0.25) : point ? V(x - 0.48, 1.32 + 0.04 * Math.sin(t * 3), z + 0.2) : talk(t, x, z, -1, 3), wL: shrug ? 1 : 0.8,
      handR: shrug ? V(x + 0.42, 1.25, z + 0.25) : V(x + 0.3, 1.05, z + 0.3), wR: 1,
      ...moodAt(t, [[0, 'worried'], [T.hoy + 0.1, 'sly'], [T.dudan + 0.4, 'worried'], [T.templo2, 'neutral'], [T.algo, 'surprised'], [T.nadie2, 'worried']]) };
  }
  ana.pose(alive({ blink: blinkAt(t, 0.2), ...p }, t, 8)); ana.head.getWorldPosition(head.a);
  ana.hand(1, hv); brush.position.copy(hv); brush.rotation.set(0.3, 0, t >= c[4] && t < c[6] ? 0.9 : -0.3);
  // ayudante agachado raspando con la cucharita
  const hx = CX - 2.25, hz = 1.1, scr = V(hx + 0.38 + 0.08 * Math.sin(t * 5), 0.1, hz + 0.32);
  helper.pose(alive({ x: hx, z: hz, face: 0.6, crouch: 1, lean: 0.3, squash: breathe(t, 5), handR: scr, wR: 1, handL: V(hx + 0.2, 0.45, hz + 0.35), wL: 0.6,
    look: (t > T.circulos && t < T.forma) || (t > T.nadie - 0.2 && t < c[1]) ? camV(hx) : V(hx + 0.4, 0.05, hz + 0.4), blink: blinkAt(t, 1.4),
    ...moodAt(t, [[0, 'neutral'], [T.circulos, 'surprised'], [T.forma, 'neutral']]) }, t, 9));
  helper.hand(1, hv); trowel.position.copy(hv); trowel.rotation.set(0.6, 0, 0.4);
}

function poseHunters(t) {
  const on = t >= c[8] && t < T.hoy;
  for (const h of [h1, h2, h3, h4, h5]) h.root.visible = on; sled.visible = carveP.visible = on; hammer.visible = chisel.visible = on;
  ropes.forEach(r => { r.visible = on; }); baskets.forEach(b => { b.visible = on; });
  if (!on) return;
  // arrastre
  const sx = FX + lerp(4.7, 3.7, lin(t, c[8], c[9] + 0.6)), ph = (4.7 - (sx - FX)) / 0.6;
  sled.position.set(sx, 0, 0); sled.rotation.z = 0.01 * Math.sin(t * 7);
  [[h1, -2.05, 0.38, 0], [h2, -2.75, -0.22, 0.5]].forEach(([h, dx, z, o], i) => {
    const x = sx + dx;
    h.pose(alive({ x, z, face: -PI / 2 + 0.6, walk: 1, phase: ph + o, stride: 0.26, lean: 0.42, squash: breathe(t, i),
      handL: V(x + 0.15, 1.15, z + 0.12), handR: V(x + 0.28, 1.05, z - 0.05), wL: 1, wR: 1,
      look: t > T.cazadores && t < T.herr ? V(x + 0.2, 1.4, 9) : V(x - 1, 1.2, 2.5), blink: blinkAt(t, i),
      ...moodAt(t, [[0, 'effort'], [T.cazadores, 'effort'], [T.herr, 'effort']]) }, t, 10 + i));
    h.hand(0, hv); placeRod(ropes[i], hv, tmp.set(sx - 1.35, 0.25, z > 0 ? 0.3 : -0.3));
  });
  h1.head.getWorldPosition(head.h1);
  // tallador
  const cx = FX - 0.95, cz = -0.85, strike = Math.abs(Math.sin(t * 8));
  const tip = V(cx + 0.05, 0.5, -0.25);
  h3.pose(alive({ x: cx, z: cz, face: 0.15, crouch: 1, lean: 0.35, squash: breathe(t, 3),
    handL: V(tip.x - 0.05, 0.6, tip.z), wL: 1, handR: V(cx + 0.3, 0.62 + 0.28 * strike, -0.32), wR: 1,
    look: t > T.herr && t < T.ruedas ? V(cx + 0.2, 1.4, 9) : tip, blink: blinkAt(t, 3),
    ...moodAt(t, [[0, 'effort'], [T.herr, 'happy'], [T.ruedas, 'effort']]) }, t, 12));
  h3.head.getWorldPosition(head.h3);
  h3.hand(1, hv); hammer.position.copy(hv); hammer.rotation.set(t * 3, t * 2, 0);
  h3.hand(0, hv); chisel.position.copy(hv).add(tmp.set(0.02, -0.08, 0.02)); chisel.rotation.set(PI, 0, 0.3);
  carveFox.material.opacity = 0.15 + 0.85 * prog(t, c[8] + 0.5, c[9]);
  const ci = Math.floor(t * 8 / PI);
  chips.forEach((m, i) => { const u = ((t * 8 / PI) % 1 + i * 0.17) % 1; m.visible = true; const a = i * 1.1 + ci; m.position.set(tip.x + Math.cos(a) * 0.4 * u, 0.48 + 0.5 * u - 0.9 * u * u, tip.z + 0.1 + Math.sin(a) * 0.2 * u); m.scale.setScalar(1 - u); m.rotation.set(t * 9 + i, t * 7, 0); });
  // tapando el círculo
  const bk = prog(t, c[9] + 0.2, T.hoy);
  dirtMound.scale.set(1.5, 0.05 + 0.95 * bk, 1.0 + 0.1 * bk);
  [[h4, FX - 6.85, 0.35, 0.6], [h5, FX - 5.15, 0.45, -0.6]].forEach(([h, x, z, face], i) => {
    const u = ((t * 1.1 + i * 0.5) % 1), lift = Math.sin(PI * Math.min(u / 0.6, 1));
    const hand = V(x + Math.sign(face) * (0.25 + 0.2 * lift), 0.85 + 0.5 * lift, z + 0.25);
    h.pose(alive({ x, z, face, squash: breathe(t, 4 + i), lean: 0.15 * lift, handL: hand, handR: hand.clone().add(tmp.set(0, 0, -0.25)), wL: 1, wR: 1,
      look: V(x + 0.2, 1.4, 9), blink: blinkAt(t, 2 + i),
      ...moodAt(t, [[0, 'effort'], [T.proposito - 0.2, 'sly']]) }, t, 14 + i));
    h.hand(0, hv); baskets[i].position.copy(hv).add(tmp.set(0, -0.02, -0.12)); baskets[i].rotation.z = Math.sign(face) * -0.9 * lift;
    if (i === 0) h4.head.getWorldPosition(head.h4);
  });
  const dp = dirtPts.geometry.attributes.position;
  for (let i = 0; i < 40; i++) { const side = i % 2, u = ((t * 1.1 + side * 0.5 + (i >> 1) * 0.011) % 1), v = Math.max(0, (u - 0.45) / 0.55), sx0 = side ? FX - 5.45 : FX - 6.55;
    const on2 = t > c[9] && v > 0; dp.setXYZ(i, on2 ? lerp(sx0, FX - 6 + (side ? 0.5 : -0.5), v) + ((i * 37) % 7 - 3) * 0.02 : 0, on2 ? 1.3 + 0.5 * v - 1.5 * v * v : -5, on2 ? 0.4 - 1.2 * v + ((i * 13) % 5 - 2) * 0.03 : 0); }
  dp.needsUpdate = true;
}

// =====================================================================================
// CUADRO
// =====================================================================================
const riseY = (t, i) => (t >= c[4] && t < c[6]) ? -(pillars[i].userData.top + 0.1) * (1 - back(lin(t, c[4] + 0.12 + 0.17 * i, c[4] + 0.72 + 0.17 * i))) : 0;
function frame(t) {
  poseFarm(t); poseSchmidt(t); poseC(t); poseHunters(t);
  { const close = !(t < 0.95 || (t >= c[10] && t < T.templo2 - 0.2));
    moundWalkers.forEach(w => { w.root.visible = !close; }); }
  flames.forEach(f => { const fl = 0.86 + 0.1 * Math.sin(t * 17 + f.k) + 0.06 * Math.sin(t * 29 + f.k * 2);
    if (f.fo) { f.fo.scale.set(1, fl, 1); f.fi.scale.set(1, 0.9 + 0.2 * Math.sin(t * 23 + f.k), 1); f.g.rotation.z = 0.06 * Math.sin(t * 7 + f.k); }
    f.gl.material.opacity = 0.45 + 0.15 * fl; if (f.pl) f.pl.intensity = f.base * fl; });
  stars.forEach(s => s.scale.setScalar(0.7 + 0.3 * Math.sin(t * 3 + s.userData.tw)));
  embers.forEach((g, j) => g.userData.em.forEach((m, i) => { const u = (t * 0.6 + i / 4 + j * 0.3) % 1; k.glyphAt(m, tmp.set(g.position.x + 0.15 * Math.sin(t * 2 + i * 2), 0.3 + 1.4 * u, g.position.z - 0.3), 0, 0, (1 - u) * 1.2, t * 3 + i); }));
  // campo: cabezas de pilar que brillan "abajo"
  tTops.forEach((g, i) => { g.userData.gl.material.opacity = (t >= c[1] && t < c[2] ? 0.55 * win(t, T.abajo - 0.3, c[2] + 0.2, 0.25) : 0) + (t >= c[3] && t < c[4] ? 0.5 * win(t, T.cuenta - 0.2, c[4], 0.3) : 0); g.userData.gl.material.opacity *= 0.8 + 0.2 * Math.sin(t * 6 + i); });
  // pilares que suben y relieves que se iluminan
  pillars.forEach((p, i) => { p.position.y = riseY(t, i); });
  const relOn = [[T.zorros, T.jabalies], [T.jabalies, T.serp], [T.serp, T.buitres], [T.buitres, c[6]]];
  [R.fox, R.boar, R.snake[1], R.vulture].forEach((m, i) => { const on = t >= c[5] - 0.1 && t < c[6] ? popIn(t, relOn[i][0] - 0.1, relOn[i][1] + 0.15) : 0;
    m.scale.setScalar(1 + 0.12 * on); relGlow[i].material.opacity = 0.45 * on * (0.8 + 0.2 * Math.sin(t * 8)); });
  R.snake.forEach((m, i) => { m.position.y = m.userData.y0 + (t >= c[5] && t < c[6] && t > T.serp - 0.1 && t < T.buitres ? 0.04 * Math.sin(t * 6 + i * 2) : 0); });
  buried.forEach(({ m, gl }, i) => { const on = t >= c[10] && t < T.templo2 - 0.2 ? popIn(t, T.parte - 0.5 + i * 0.12, T.templo2 - 0.2, 0.4) : 0; m.material.opacity = 0.85 * Math.min(on, 1) * (0.75 + 0.25 * Math.sin(t * 5 + i)); gl.material.opacity = 0.18 * Math.min(on, 1); m.scale.setScalar(0.9 + 0.1 * on); });
  // línea de tiempo
  ticks.forEach(m => { const i = m.userData.i, w0 = T.fecha + 0.07 * i, on = t >= c[6] && t < c[8] ? win(t, w0, w0 + 0.9, 0.2) : 0; m.material.color.setRGB(lerp(0.54, 1, on), lerp(0.42, 0.82, on), lerp(0.23, 0.23, on)); m.scale.set(1, 1 + 1.5 * on, 1); });
  const inD = t >= c[6] - 0.01 && t < c[8];
  S(tl.pyr, inD ? popIn(t, T.piram - 0.1, c[8] + 1) : 0); S(tl.sth, inD ? popIn(t, T.stone - 0.1, c[8] + 1) : 0); S(tl.tab, inD ? popIn(t, T.escritura - 0.1, c[8] + 1) : 0);
  S(tl.whl, inD ? popIn(t, T.rueda - 0.1, c[8] + 1) : 0); S(tl.wht, inD ? popIn(t, T.agri - 0.1, c[8] + 1) : 0);
  tl.pyr.rotation.y = 0.15 * Math.sin(t * 1.3); tl.sth.rotation.y = t * 0.4; wheelDisk.rotation.z = -t * 3; tl.tab.rotation.y = 0.2 * Math.sin(t * 1.7); tl.wht.children.forEach((s, i) => { s.rotation.z = (i - 4) * 0.12 + 0.08 * Math.sin(t * 2.4 + i); });
  tl.gob.userData.gl.material.opacity = 0.4 + 0.25 * win(t, T.fecha - 0.2, T.stone, 0.3) + 0.1 * Math.sin(t * 4); tl.gob.rotation.y = 0.12 * Math.sin(t * 0.9);
  const fast = t >= c[7] ? win(t, T.rueda + 0.2, c[8], 0.25) : 0;
  speed.forEach(m => { const i = m.userData.i, u = (t * 2.2 + i * 0.37) % 1; m.material.opacity = 0.6 * fast * Math.sin(PI * u); m.position.set(TX + (i % 2 ? 1 : -1) * (0.15 + 0.06 * (i % 7)), 0.02 + 0.6 * ((i * 0.31) % 1), lerp(-4, -16, u) - (i % 3) * 0.5); m.rotation.y = 0; });
  // signos
  k.glyphAt(bang, t < c[3] ? head.f : head.s, 0.05, 0.55, (t >= c[2] && t < T.pero ? popIn(t, T.talladas - 0.1, T.pero) : 0) + (t >= c[3] && t < c[4] ? popIn(t, T.enorme - 0.25, c[4]) : 0), 0.1 * Math.sin(t * 8));
  k.glyphAt(xMark, findStone.position, -0.05, 0.36, t >= T.pero && t < c[3] ? popIn(t, T.simples - 0.05, c[3]) : 0, -0.1);
  const qAt = t < c[1] ? head.a : t < c[2] ? tmp2.set(AX + 0.35, -0.15, 0.9) : head.a;
  const qOn = (t < c[1] ? popIn(t, T.nadie, c[1]) : 0) + (t >= c[1] && t < c[2] ? popIn(t, T.abajo - 0.1, c[2] + 0.1) : 0) + (t >= T.hoy && t < c[10] ? popIn(t, T.hoy + 0.1, c[10]) : 0) + (t >= c[10] ? popIn(t, T.nadie2 - 0.1, END + 2) : 0);
  const anaQ = t < c[1] || t >= T.hoy;
  qMarks.forEach((m, i) => k.glyphAt(m, qAt, anaQ ? [-0.46, 0.46, 0][i] : [-0.42, 0, 0.42][i] * 1.2, (anaQ ? 0.22 : 0.35 + [0, 0.25, 0][i]) + 0.04 * Math.sin(t * 5 + i), anaQ && i === 2 ? 0 : Math.max(qOn, 0) * (anaQ ? 1 : 1.6), 0.15 * Math.sin(t * 4 + i)));
  { const nw = t >= c[8] && t < c[9] + 0.1 ? popIn(t, T.ruedas - 0.1, c[9] + 0.1) : 0; S(noWheel, nw); noWheel.position.set(sled.position.x - 0.9, 1.8, 0.3); noWheelDisk.rotation.z = -t * 2;
    k.glyphAt(wheelX, noWheel.position, 0, 0, t >= c[8] && t < c[9] + 0.1 ? popIn(t, T.ruedas + 0.2, c[9] + 0.1) : 0, 0); }
  sparks.forEach((m, i) => { const on = (t >= c[3] && t < c[4] ? popIn(t, T.enorme - 0.2, c[4]) : 0), pos = head.s;
    const on2 = t >= c[4] && t < c[5] ? popIn(t, T.forma - 0.1, c[5]) : 0;
    if (on2 > 0.01) { k.glyphAt(m, tmp.set(CX - 0.75, 2.2, CZ), [-0.95, 0.95, -0.8, 0.8, 0, -0.5][i], [0.6, 0.4, -0.6, -0.3, 1.15, 1.0][i], on2 * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); return; }
    k.glyphAt(m, pos, [-0.45, 0.45, -0.38, 0.4, 0, -0.1][i], [0.4, 0.42, -0.1, -0.15, 0.62, 0.7][i], on * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
  // polvo
  puffA(t, PLOUGH_END - 0.05, AX + 1.2, 0.2, 1); puffB(t, c[4] + 0.15, CX - 0.75, CZ + 0.4, 1); puffC(t, c[4] + 0.35, CX + 0.95, CZ + 0.3, -1); puffD(t, T.cazadores, FX + 3.4, 0.2, 1);
  puffE(t, t < c[4] ? T.cuenta : T.zorros - 0.1, t < c[4] ? AX + 1.3 : CX - 0.4, t < c[4] ? 0.3 : CZ + 0.3, 1, t < c[4] ? 0.1 : 1.0);
}

// =====================================================================================
// CÁMARA
// =====================================================================================
k.shots([
  // arranque: contrapicado del pilar con cielo detrás del cartel, general, detalle desde abajo, primer plano
  { t: 0, pos: [CX + 0.9, 0.55, 4.3], look: [CX - 0.45, 2.6, CZ] },
  { t: 1.1, pos: [CX - 0.2, 1.7, CZ + 9.6], look: [CX - 0.2, 2.9, CZ] },
  { t: T.once - 0.12, pos: [CX - 0.9, 0.9, 3.0], look: [CX - 0.75, 2.6, CZ] },
  { t: T.nadie - 0.15, pos: [CX + 0.15, 1.2, 4.7], look: [CX + 0.15, 2.2, 0.75] },
  // campo
  { t: c[1], pos: [AX - 2.4, 2.2, 11.0], look: [AX - 2.4, 1.0, 0], cut: true },
  { t: T.gener - 0.2, pos: [AX - 1.45, 0.6, 8.6], look: [AX - 1.25, 0.9, 0] },
  { t: T.abajo - 0.45, pos: [AX + 1.2, 1.2, 8.4], look: [AX + 1.1, 0.9, 0], glide: true },
  { t: T.abajo - 0.1, pos: [AX + 0.2, 1.1, 4.4], look: [AX + 0.2, 1.1, 0.15] },
  { t: T.encuentra - 0.05, pos: [AX + 1.1, 0.85, 4.4], look: [AX + 0.6, 0.62, 0.45] },
  { t: T.talladas - 0.1, pos: [AX + 0.7, 1.35, 4.2], look: [AX + 0.6, 1.15, 0.3] },
  // museo
  { t: T.pero, pos: [MX - 0.05, 1.6, 6.6], look: [MX - 0.05, 1.2, 0], cut: true },
  { t: T.simples - 0.2, pos: [MX + 0.5, 1.5, 3.0], look: [MX + 0.45, 1.35, -0.5] },
  // la colina, 1994
  { t: c[3], pos: [AX - 0.5, 1.7, 5.4], look: [AX - 0.5, 1.15, 0], cut: true },
  { t: T.arqueo - 0.1, pos: [AX + 0.75, 1.6, 4.0], look: [AX + 0.8, 1.3, 0], glide: true },
  { t: T.cuenta - 0.45, pos: [AX + 1.55, 0.85, 4.4], look: [AX + 1.0, 0.85, 0.1] },
  { t: T.enorme - 0.25, pos: [AX + 0.9, 1.65, 3.6], look: [AX + 0.9, 1.62, 0.1] },
  // excavación
  { t: c[4], pos: [CX, 3.8, 8.8], look: [CX, 0.9, -1.5], cut: true },
  { t: T.circulos - 0.1, pos: [CX + 0.8, 2.3, 5.4], look: [CX + 0.3, 1.2, -2] },
  { t: T.forma - 0.2, pos: [CX - 0.2, 1.95, CZ + 6.8], look: [CX - 0.2, 1.9, CZ] },
  { t: c[5] - 0.05, pos: [CX - 1.7, 0.5, CZ + 3.0], look: [CX - 0.75, 2.6, CZ] },
  { t: T.zorros - 0.25, pos: [CX - 0.75, 2.05, CZ + 2.8], look: [CX - 0.75, 2.05, CZ] },
  { t: T.jabalies - 0.2, pos: [CX - 0.75, 1.6, CZ + 2.8], look: [CX - 0.75, 1.6, CZ] },
  { t: T.serp - 0.2, pos: [CX + 1.05, 1.7, CZ - 0.3 + 2.8], look: [CX + 0.95, 1.6, CZ - 0.3] },
  { t: T.buitres - 0.2, pos: [CX - 0.75, 2.0, CZ + 4.2], look: [CX - 0.75, 2.45, CZ] },
  // línea de tiempo
  { t: c[6], pos: [TX - 0.95, 1.5, 9.0], look: [TX - 0.45, 0.6, -8], cut: true },
  { t: T.fecha - 0.1, pos: [TX, 1.05, zAgo(11600) + 4.0], look: [TX, 0.7, zAgo(11600)] },
  { t: T.stone - 0.15, pos: [TX + 1.7, 1.05, zAgo(5000) + 1.25], look: [TX - 0.62, 0.25, zAgo(5000)] },
  { t: T.piram - 0.15, pos: [TX + 3.4, 1.2, zAgo(4560) + 1.0], look: [TX + 0.6, 0.25, zAgo(4560) - 0.2] },
  { t: c[7], pos: [TX - 0.5, 1.45, 2.4], look: [TX - 0.25, 0.45, -8] },
  { t: T.rueda + 0.25, pos: [TX - 0.1, 1.3, -1.5], look: [TX - 0.1, 0.45, -10], glide: true },
  { t: c[8] - 0.12, pos: [TX, 1.1, zAgo(11600) + 3.6], look: [TX, 0.75, zAgo(11600)], glide: true },
  // flashback
  { t: c[8], pos: [FX + 2.25, 2.4, 10.2], look: [FX + 2.25, 0.9, -0.5], cut: true },
  { t: T.cazadores + 0.3, pos: [FX + 1.6, 1.5, 5.6], look: [FX + 1.6, 1.1, 0] },
  { t: T.herr - 0.15, pos: [FX - 0.2, 1.4, 3.4], look: [FX - 0.55, 0.65, -0.5] },
  { t: T.ruedas - 0.25, pos: [FX + 1.85, 1.9, 9.4], look: [FX + 1.85, 1.0, 0.1] },
  { t: c[9], pos: [FX - 6, 2.8, 9.2], look: [FX - 6, 0.9, -1.2] },
  { t: T.proposito - 0.2, pos: [FX - 6.75, 1.5, 3.8], look: [FX - 6.6, 1.1, -0.6] },
  // excavación hoy
  { t: T.hoy - 0.1, pos: [CX + 0.15, 1.6, 4.45], look: [CX + 0.15, 1.5, 0.75], cut: true },
  { t: T.dudan - 0.2, pos: [CX + 0.05, 1.7, 4.4], look: [CX - 0.05, 1.45, 0] },
  { t: c[10], pos: [CX + 1.5, 10.5, 13.5], look: [CX, 0.6, -3.5] },
  { t: T.templo2 - 0.2, pos: [CX - 0.02, 1.8, 4.6], look: [CX - 0.08, 1.5, -0.3] },
  { t: T.reunion - 0.15, pos: [CX + 0.05, 1.6, 4.4], look: [CX + 0.1, 1.5, 0.75] },
  { t: T.algo - 0.15, pos: [CX + 0.15, 2.3, 4.9], look: [CX + 0.05, 1.5, -1] },
  { t: T.nadie2 - 0.15, pos: [CX + 0.15, 1.6, 4.4], look: [CX + 0.15, 1.5, 0.75] },
]);
k.follow(t => t < c[1] ? head.a : t < T.pero ? head.f : t < c[3] ? head.d : t < c[4] ? head.s : t < c[6] ? tmp.set(CX - 0.75, 2.0, CZ) : t < c[8] ? tmp.set(TX, 0.6, -6) : t < T.hoy ? head.h1 : head.a);

// =====================================================================================
// CARTELES
// =====================================================================================
const at3 = (v, dy) => () => tmp2.copy(v).setY(v.y + dy);
const atW = (o, dx, dy, dz = 0) => () => { o.getWorldPosition(tmp2); return tmp2.add(V(dx, dy, dz)); };
tag({ text: 'Göbekli Tepe, Turquía', big: true, off: BIG, from: -0.5, to: T.once - 0.15 });
tag({ text: '+11.000 años', big: true, off: BIG, from: T.once - 0.05, to: T.nadie - 0.1 });
tag({ text: '¿Para qué?', big: true, off: BIG, from: T.nadie + 0.1, to: c[1] });
tag({ text: 'Por generaciones', big: true, off: BIG, from: c[1] + 0.1, to: T.aran + 0.3 });
tag({ text: 'Granjero', at: at3(head.f, 0.45), off: [50, -190], from: T.aran + 0.4, to: T.abajo - 0.35 });
tag({ text: '¿Qué hay abajo?', big: true, off: BIG, from: T.abajo - 0.1, to: c[2] + 0.1 });
tag({ text: '1986', big: true, off: BIG, from: c[2] + 0.1, to: T.talladas - 0.1 });
tag({ text: 'Piedra tallada', at: () => tmp2.copy(findStone.position).setY(findStone.position.y + 0.15), off: [180, 300], from: T.talladas + 0.1, to: T.pero });
tag({ text: 'Museo', at: at3(head.d, 0.45), off: [60, -210], from: T.pero + 0.15, to: T.simples - 0.3 });
tag({ text: '¿Simples piedras?', big: true, off: BIG, from: T.simples - 0.1, to: c[3] });
tag({ text: '1994', big: true, off: BIG, from: c[3] + 0.02, to: T.arqueo + 0.2 });
tag({ text: 'Klaus Schmidt', at: at3(head.s, 0.48), off: [-40, -200], from: T.arqueo + 0.15, to: T.cuenta - 0.5 });
tag({ text: '¡Algo enorme!', big: true, off: BIG, from: T.enorme - 0.1, to: c[4] });
tag({ text: 'Círculos de piedra', big: true, off: BIG, from: T.circulos - 0.05, to: T.forma - 0.2 });
tag({ text: 'Pilares en T', big: true, off: BIG, from: T.forma - 0.1, to: c[5] });
tag({ text: 'Zorros', big: true, off: BIG, from: T.zorros - 0.05, to: T.jabalies - 0.1 });
tag({ text: 'Jabalíes', big: true, off: BIG, from: T.jabalies - 0.05, to: T.serp - 0.1 });
tag({ text: 'Serpientes', big: true, off: BIG, from: T.serp - 0.05, to: T.buitres - 0.1 });
tag({ text: 'Buitres', big: true, off: BIG, from: T.buitres - 0.05, to: c[6] });
tag({ text: '9500 a. C.', at: () => tmp2.set(TX, 1.45, zAgo(11600)), off: [0, -160], from: T.fecha, to: T.stone - 0.2 });
tag({ text: '¡La fecha!', big: true, off: BIG, from: c[6] + 0.1, to: T.seis - 0.15 });
tag({ text: '6.000 años antes', big: true, off: BIG, from: T.seis - 0.05, to: T.siete - 0.1 });
tag({ text: 'Stonehenge', at: () => tmp2.set(TX - 0.62, 0.4, zAgo(5000)), off: [0, -230], from: T.stone, to: T.piram - 0.2 });
tag({ text: '7.000 años antes', big: true, off: BIG, from: T.siete - 0.05, to: c[7] });
tag({ text: 'Pirámides', at: () => tmp2.set(TX + 0.62, 0.15, zAgo(4560)), off: [-150, 300], from: T.piram, to: c[7] });
tag({ text: 'Escritura', at: () => tmp2.set(TX + 0.6, 0.55, zAgo(5200)), off: [-130, -200], from: T.escritura, to: T.rueda - 0.1 });
tag({ text: 'Rueda', at: () => tmp2.set(TX - 0.6, 0.5, zAgo(5500)), off: [130, -200], from: T.rueda, to: T.rueda + 0.5 });
tag({ text: 'Agricultura', at: () => tmp2.set(TX + 0.42, 0.6, zAgo(10500)), off: [-170, -200], from: T.agri, to: T.agri + 0.6 });
tag({ text: 'Cazadores-recolectores', at: at3(head.h1, 0.45), off: [-90, -210], from: T.cazadores - 0.05, to: T.herr - 0.3 });
tag({ text: 'Herramientas de piedra', at: () => tmp2.set(FX - 0.6, 0.95, -0.32), off: [260, -380], from: T.herr + 0.25, to: T.ruedas - 0.3 });
tag({ text: 'Sin ruedas', big: true, off: BIG, from: T.ruedas - 0.1, to: c[9] });
tag({ text: '¿A propósito?', big: true, off: BIG, from: T.enterr - 0.1, to: T.hoy - 0.1 });
tag({ text: 'Hoy se discute', big: true, off: BIG, from: T.hoy + 0.1, to: c[10] });
tag({ text: 'Solo una pequeña parte', at: () => tmp2.set(CX + 0.1, 1.3, CZ + 0.2), off: [0, -60], from: T.parte - 0.4, to: T.parte + 0.35 });
tag({ text: 'Más círculos enterrados', at: () => tmp2.set(CX + 1.2, moundY(11.56) + 0.1, CZ - 11.5), off: [0, -110], from: T.parte + 0.1, to: T.templo2 - 0.2 });
tag({ text: '¿Templo?', big: true, off: BIG, from: T.templo2 - 0.05, to: T.reunion - 0.1 });
tag({ text: '¿Reunión?', big: true, off: BIG, from: T.reunion - 0.05, to: T.algo - 0.1 });
tag({ text: '¿Algo más?', big: true, off: BIG, from: T.algo - 0.05, to: T.nadie2 - 0.1 });
tag({ text: '¿Para qué?', big: true, off: BIG, from: T.nadie2, to: END + 1 });

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.5);
sfx(T.once - 0.1, 'riser_to', 0.9); sfx(T.once - 0.1, 'boom', 0.45);
sfx(PLOUGH_END, 'thud', 0.8); sfx(T.abajo - 0.2, 'riser_to', 0.6);
sfx(T.talladas - 0.1, 'riser_to', 0.8); sfx(T.talladas, 'pop', 0.5);
sfx(T.simples, 'tap', 0.6);
sfx(T.enorme - 0.25, 'riser_to', 1); sfx(T.enorme - 0.25, 'boom', 0.5);
for (let i = 0; i < 3; i++) sfx(c[4] + 0.72 + 0.34 * i, 'thud', 0.55);
sfx(T.imp6, 'riser_to', 0.9); sfx(T.seis - 0.05, 'boom', 0.5);
sfx(T.imp8, 'riser_to', 0.9); sfx(T.cazadores, 'boom', 0.45);
sfx(T.rueda + 0.25, 'whoosh', 0.9); sfx(T.rueda, 'roll', 0.4);
for (let i = 0; i < 4; i++) sfx(T.herr - 0.1 + i * 0.39, 'tap', 0.45);
sfx(c[9] + 0.4, 'puff', 0.6); sfx(T.proposito, 'thud', 0.5);
sfx(T.hoy - 0.1, 'riser_to', 0.8);
sfx(T.nadie2, 'riser_to', 1); sfx(T.nadie2, 'boom', 0.6);

k.run(frame);
