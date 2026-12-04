// Episodio (misterios): el mapa de Vinland. Arranque (0-10 s): Yale presenta el mapa, sello FALSO, "el engaño estaba en la tinta"
// (la tinta se enciende), vistazo al debate; después flashback: años 50 con un manuscrito medieval, mapa "del siglo XV" con
// Vinlanda (América); en los 70 un químico encuentra titanio en la tinta; décadas
// de pelea; en 2021 Yale escanea todo el dibujo: titanio en todas las líneas, compuesto de los años 1920: FALSO.
// Pero los vikingos sí llegaron (casas de L'Anse aux Meadows, Terranova). Decorados lado a lado en x:
//   0 YALE 1965 (salón, prensa)   40 BIBLIOTECA (lámparas, el libro, el atril; debate en x = 37.75)
//   80 LABORATORIO (microscopio años 70 / escáner 2021)   120 MAR DEL NORTE de noche con auroras   160 TERRANOVA
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, draw, surface, picture, windowPic, painting } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('vinland', { sky: [[0, '#0a0f2e'], [0.45, '#1a2556'], [0.8, '#33407a'], [1, '#5a5a92']], light: { ambient: 1.55, sun: 1.45 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xe8e2ff);
const YX = 0, LX = 40, DX = 37.75, BX = 80, SX = 120, TX = 160;

// ---------------- tiempos ----------------
const T = {
  univ: at('universidad'), mapa: at('mapa'), vikingos: at('vikingos'), america: at('america'), colon: at('colon'), falso: at('falso'),
  raro1: at('raro', c[1]), engano: at('engano', c[1]), escondido: at('escondido', c[1]), tinta1: at('tinta', c[1]),
  decadas2: at('decadas', c[2]), expertos2: at('expertos', c[2]), autentico2: at('autentico', c[2]),
  empezo: at('empezo', c[3]), cincuenta: at('cincuenta', c[3]), mapa3: at('mapa', c[3]), parecia: at('parecia', c[3]), siglo: at('siglo', c[3]), isla: at('isla', c[3]), vinlanda: at('vinlanda', c[3]),
  voz8: at('es', c[8]),
  millonario: at('millonario', c[4]), compra: at('compra', c[4]), regala: at('regala', c[4]), presenta: at('presenta', c[4]), dia: at('dia', c[4]), colon4: at('colon', c[4]),
  setenta: at('setenta', c[5]), quimico: at('quimico', c[5]), algo: at('algo', c[5]), tinta: at('tinta', c[5]), titanio5: at('titanio', c[5]),
  desde6: at('desde', c[6]), pelean: at('pelean', c[6]), autentico: at('autentico', c[6]), otros: at('otros', c[6]), estafa: at('estafa', c[6]),
  veintiuno: at('veintiuno', c[7]), escanea: at('escanea', c[7]), linea: at('linea', c[7]), titanio7: at('titanio', c[7]), dibujo: at('dibujo', c[7]),
  compuesto: at('compuesto', c[8]), tintas: at('tintas', c[8]), desde: at('desde', c[8]), veinte: at('veinte', c[8]), falso8: at('falso', c[8]),
  ojo: at('ojo', c[9]), vikingos9: at('vikingos', c[9]), llegaron: at('llegaron', c[9]), terranova: at('terranova', c[9]), casas: at('casas', c[9]), mil: at('mil', c[9]),
  falso10: at('falso', c[10]), viaje: at('viaje', c[10]), falsifico: at('falsifico', c[10]), nadie: at('nadie', c[10]),
};

// ---------------- utilidades ----------------
function canvasTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function texRep(kind, opts, rx, ry) { const t = new THREE.CanvasTexture(draw[kind](opts)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const glowTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function glowMesh(color, size, op = 0.6) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); return m;
}
function texPlane(w, h, t, extra = {}) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, ...extra })); }
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), hv = V(0, 0, 0), hv2 = V(0, 0, 0);
const stars = [];
function starField(cx, list, z) { for (const [x, y, s] of list) { const st = k.glyph('✦', '#fff6d0', 0.3 * s); st.position.set(cx + x, y, z); st.visible = true; st.material.depthTest = true; st.renderOrder = 0; st.userData.tw = x * 3 + y; stars.push(st); } }
function moon(x, y, z, r) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const gl = glowMesh(0xaab6ff, r * 7, 0.5); gl.position.z = -0.05; g.add(gl);
  g.add(new THREE.Mesh(new THREE.CircleGeometry(r, 40), basic(0xf6efcf)));
  for (const [dx, dy, rr] of [[-0.3, 0.2, 0.18], [0.25, -0.15, 0.24], [0.1, 0.38, 0.1]]) { const cr = new THREE.Mesh(new THREE.CircleGeometry(r * rr, 20), basic(0xddd3ad)); cr.position.set(dx * r, dy * r, 0.01); g.add(cr); }
  return g;
}
const HAND = 'italic 700 %spx Georgia, "Times New Roman", serif';
const hand = s => HAND.replace('%s', s);

// =====================================================================================
// EL MAPA (objeto estrella): pergamino envejecido con Vinlanda, Groenlandia, Islandia, Europa y África
// =====================================================================================
const MW = 1024, MH = 710;
const LANDS = {
  vin: [[0.05, 0.24], [0.12, 0.17], [0.2, 0.19], [0.25, 0.27], [0.21, 0.33], [0.15, 0.345], [0.21, 0.39], [0.255, 0.46], [0.225, 0.54], [0.16, 0.61], [0.09, 0.585], [0.055, 0.5], [0.115, 0.45], [0.06, 0.4], [0.035, 0.32]],
  green: [[0.3, 0.1], [0.37, 0.055], [0.435, 0.1], [0.445, 0.2], [0.415, 0.3], [0.37, 0.4], [0.33, 0.36], [0.31, 0.26], [0.28, 0.18]],
  ice: [[0.47, 0.24], [0.51, 0.215], [0.545, 0.25], [0.525, 0.295], [0.48, 0.295]],
  scand: [[0.62, 0.46], [0.6, 0.34], [0.63, 0.2], [0.68, 0.1], [0.745, 0.06], [0.795, 0.1], [0.765, 0.2], [0.725, 0.3], [0.71, 0.4], [0.74, 0.43], [0.77, 0.35], [0.81, 0.3], [0.85, 0.35], [0.83, 0.46]],
  eur: [[0.6, 0.47], [0.67, 0.45], [0.73, 0.47], [0.8, 0.44], [0.9, 0.4], [0.985, 0.38], [0.985, 0.72], [0.9, 0.7], [0.82, 0.745], [0.77, 0.68], [0.72, 0.75], [0.66, 0.765], [0.6, 0.72], [0.605, 0.64], [0.64, 0.6], [0.6, 0.55]],
  brit: [[0.54, 0.4], [0.57, 0.38], [0.585, 0.45], [0.575, 0.53], [0.535, 0.52], [0.555, 0.46]],
  irl: [[0.5, 0.44], [0.525, 0.425], [0.535, 0.48], [0.505, 0.495]],
  afr: [[0.6, 0.85], [0.7, 0.81], [0.8, 0.83], [0.9, 0.8], [0.985, 0.82], [0.985, 0.975], [0.62, 0.975], [0.58, 0.92]],
};
function coast(g, pts0, W, H) {
  const r = rng(Math.round(pts0[0][0] * 1000 + pts0.length * 7)), pts = [];
  pts0.forEach((a, i) => { const b = pts0[(i + 1) % pts0.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; pts.push(a);
    for (let j = 1; j < 4; j++) { const f = j / 4, jit = (r() - 0.5) * 0.028; pts.push([a[0] + dx * f - dy / L * jit, a[1] + dy * f + dx / L * jit]); } });
  const P = pts.map(([u, v]) => [u * W, v * H]), n = P.length;
  g.beginPath(); const m0 = [(P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2]; g.moveTo(...m0);
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  g.closePath();
}
function scribbleLine(g, x0, x1, y, seed, lw = 3) { const r = rng(seed); g.lineWidth = lw; g.beginPath(); let x = x0; g.moveTo(x, y); while (x < x1) { x += 6 + r() * 9; g.lineTo(x, y + (r() - 0.5) * 7); } g.stroke(); }
function paintMap(g, W, H) {
  const r = rng(7);
  // pergamino con borde gastado
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#e8d3a2'; g.beginPath(); g.moveTo(14, 18);
  for (let i = 0; i <= 20; i++) g.lineTo(14 + i * (W - 28) / 20, 14 + r() * 10);
  for (let i = 0; i <= 14; i++) g.lineTo(W - 14 - r() * 10, 14 + i * (H - 28) / 14);
  for (let i = 20; i >= 0; i--) g.lineTo(14 + i * (W - 28) / 20, H - 14 - r() * 10);
  for (let i = 14; i >= 0; i--) g.lineTo(14 + r() * 10, 14 + i * (H - 28) / 14);
  g.fill();
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.62); gr.addColorStop(0, 'rgba(255,240,200,0.25)'); gr.addColorStop(1, 'rgba(110,70,30,0.55)'); g.fillStyle = gr; g.fillRect(14, 14, W - 28, H - 28);
  g.fillStyle = 'rgba(150,100,45,0.16)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(30 + r() * (W - 60), 30 + r() * (H - 60), 10 + r() * 40, 8 + r() * 26, r() * 3, 0, 7); g.fill(); }
  // mar: olitas de tinta
  g.strokeStyle = 'rgba(80,55,30,0.45)'; g.lineWidth = 2.5;
  for (let i = 0; i < 46; i++) { const x = 40 + r() * (W - 80), y = 40 + r() * (H - 80); g.beginPath(); g.arc(x, y, 7, PI * 1.1, PI * 1.9); g.arc(x + 13, y, 7, PI * 1.1, PI * 1.9); g.stroke(); }
  // tierras
  for (const [key, pts] of Object.entries(LANDS)) {
    coast(g, pts, W, H); g.fillStyle = key === 'vin' ? '#d6b46e' : '#d9bd80'; g.fill();
    g.strokeStyle = '#4a2e14'; g.lineWidth = 5; g.stroke();
    g.save(); coast(g, pts, W, H); g.clip(); g.strokeStyle = 'rgba(74,46,20,0.35)'; g.lineWidth = 2;
    for (let y = 0; y < H; y += 11) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + 30); g.stroke(); } g.restore();
  }
  // montañitas en Europa y Escandinavia, ríos
  g.strokeStyle = '#4a2e14'; g.lineWidth = 3;
  for (const [u, v] of [[0.7, 0.2], [0.73, 0.28], [0.85, 0.52], [0.92, 0.55], [0.78, 0.6], [0.68, 0.66], [0.17, 0.27], [0.15, 0.5], [0.38, 0.2]]) { const x = u * W, y = v * H; g.beginPath(); g.moveTo(x - 12, y + 8); g.lineTo(x, y - 9); g.lineTo(x + 12, y + 8); g.stroke(); }
  // nombres en letra antigua
  g.fillStyle = '#3a2410'; g.textAlign = 'center';
  g.font = hand(30); g.fillText('Vinlanda Insula', 0.15 * W, 0.68 * H);
  g.font = hand(24); g.fillText('Gronelada', 0.37 * W, 0.47 * H); g.fillText('Isolanda', 0.51 * W, 0.19 * H);
  g.font = hand(30); g.fillText('Europa', 0.86 * W, 0.6 * H); g.font = hand(26); g.fillText('Africa', 0.8 * W, 0.92 * H);
  // bloque de texto como el del mapa real (arriba a la izquierda) y otro abajo
  g.strokeStyle = 'rgba(58,36,16,0.85)'; for (let i = 0; i < 4; i++) scribbleLine(g, 0.05 * W, 0.23 * W - i * 8, 0.06 * H + i * 13, 30 + i, 2.5);
  for (let i = 0; i < 3; i++) scribbleLine(g, 0.3 * W, 0.5 * W - i * 10, 0.72 * H + i * 13, 50 + i, 2.5);
  // rosa de los vientos
  { const x = 0.42 * W, y = 0.85 * H, R = 44; g.fillStyle = '#8f2433'; g.strokeStyle = '#3a2410'; g.lineWidth = 3;
    for (let a = 0; a < 4; a++) { const ang = a * PI / 2; g.beginPath(); g.moveTo(x + Math.cos(ang) * R, y + Math.sin(ang) * R); g.lineTo(x + Math.cos(ang + 0.5) * 10, y + Math.sin(ang + 0.5) * 10); g.lineTo(x + Math.cos(ang - 0.5) * 10, y + Math.sin(ang - 0.5) * 10); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(x, y, 9, 0, 7); g.fillStyle = '#d9a441'; g.fill(); g.stroke(); }
  // barquito dibujado entre Groenlandia y Vinlanda
  { const x = 0.27 * W, y = 0.5 * H; g.fillStyle = '#6a3a1e'; g.beginPath(); g.moveTo(x - 30, y); g.quadraticCurveTo(x, y + 18, x + 30, y); g.lineTo(x + 24, y - 6); g.lineTo(x - 24, y - 6); g.closePath(); g.fill();
    g.fillStyle = '#b02a3a'; g.fillRect(x - 12, y - 34, 24, 24); g.fillStyle = '#e8d3a2'; g.fillRect(x - 4, y - 34, 8, 24); g.strokeStyle = '#3a2410'; g.lineWidth = 2; g.strokeRect(x - 12, y - 34, 24, 24); }
  // doblez del centro y agujeros de polilla
  g.strokeStyle = 'rgba(90,60,30,0.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(W / 2, 16); g.lineTo(W / 2 + 3, H - 16); g.stroke();
  g.fillStyle = '#2a1a10'; for (const [u, v, s] of [[0.49, 0.12, 6], [0.505, 0.6, 5], [0.48, 0.83, 7], [0.95, 0.3, 4]]) { g.beginPath(); g.ellipse(u * W, v * H, s, s * 0.8, 0, 0, 7); g.fill(); }
}
const mapTex = canvasTex(MW, MH, paintMap);
// las líneas "de titanio" (lo que muestra el escáner): mismo dibujo, en cian brillante
const paintTi = (g, W, H) => {
  g.clearRect(0, 0, W, H); g.shadowColor = '#7ff8ff'; g.shadowBlur = 18; g.strokeStyle = '#a8fbff'; g.lineWidth = 7;
  for (const pts of Object.values(LANDS)) { coast(g, pts, W, H); g.stroke(); }
  g.fillStyle = '#c8fdff'; g.textAlign = 'center'; g.font = hand(30); g.fillText('Vinlanda Insula', 0.15 * W, 0.68 * H); g.font = hand(24); g.fillText('Gronelada', 0.37 * W, 0.47 * H); g.font = hand(30); g.fillText('Europa', 0.86 * W, 0.6 * H);
  g.strokeStyle = '#a8fbff'; for (let i = 0; i < 4; i++) scribbleLine(g, 0.05 * W, 0.23 * W - i * 8, 0.06 * H + i * 13, 30 + i, 3);
};
const tiTex = canvasTex(MW, MH, paintTi), tiTexY = canvasTex(MW, MH, paintTi);
tiTex.wrapS = THREE.ClampToEdgeWrapping; tiTexY.wrapS = THREE.ClampToEdgeWrapping;
const MAP_W = 1.3, MAP_H = 0.9;
function mapMesh(s = 1) { const m = texPlane(MAP_W * s, MAP_H * s, mapTex); scene.add(m); return m; }
const mapUV = (m, u, v, out = V(0, 0, 0)) => { out.set((u - 0.5) * MAP_W, (0.5 - v) * MAP_H, 0.01); m.updateMatrixWorld(); return m.localToWorld(out); };

// sello FALSO
const stampTex = canvasTex(512, 220, (g, W, H) => {
  g.clearRect(0, 0, W, H); g.strokeStyle = '#e0262e'; g.lineWidth = 18; g.beginPath(); g.roundRect(14, 14, W - 28, H - 28, 22); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.roundRect(34, 34, W - 68, H - 68, 14); g.stroke();
  g.fillStyle = '#e0262e'; g.font = '800 136px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FALSO', W / 2, H / 2 + 6);
  const r = rng(3); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 160; i++) { g.beginPath(); g.arc(r() * W, r() * H, 1 + r() * 4, 0, 7); g.fill(); }
});
function stampMesh(w = 0.8) { const m = texPlane(w, w * 220 / 512, stampTex, { depthWrite: false }); m.renderOrder = 3; m.visible = false; scene.add(m); return m; }
function slam(m, t, t0, t1, base) { const on = t >= t0 && t < t1; m.visible = on; if (!on) return; const u = lin(t, t0, t0 + 0.16); m.scale.setScalar(base * (u < 1 ? lerp(2.6, 1, u * u) : settle(t, t0 + 0.16, 0.08))); m.material.opacity = Math.min(1, u * 2) * (1 - prog(t, t1 - 0.15, t1)); }

// átomo de titanio
function tiAtom(R = 0.32) {
  const g = new THREE.Group(); scene.add(g);
  const gl = glowMesh(0x6ff0ff, R * 6, 0.75); g.add(gl);
  const nuc = outlined(new THREE.Mesh(new THREE.SphereGeometry(R * 0.42, 24, 18), basic(0x9ff6ff)), 0.02); g.add(nuc);
  const lbl = k.glyph('Ti', '#ffffff', R * 0.9); lbl.visible = true; lbl.material.depthTest = true; lbl.renderOrder = 5; lbl.position.z = R * 0.43; g.add(lbl);
  const orbits = [], els = [];
  for (let i = 0; i < 3; i++) {
    const o = new THREE.Group(); o.rotation.set(1.1 * (i - 1), i * 1.05, 0.6 * i); g.add(o);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.035, 8, 60), basic(0xdffcff)); o.add(ring);
    const e = outlined(new THREE.Mesh(new THREE.SphereGeometry(R * 0.11, 12, 8), basic(0xffd23a)), 0.01); o.add(e); orbits.push(o); els.push(e);
  }
  g.userData = { orbits, els, gl, R }; g.visible = false; return g;
}
function poseAtom(a, t, s, x, y, z) {
  a.visible = s > 0.01; if (!a.visible) return; a.scale.setScalar(Math.max(s, 0.001)); a.position.set(x, y + 0.05 * Math.sin(t * 2.4), z);
  a.userData.els.forEach((e, i) => { const ang = t * (2.6 + i * 0.7) + i * 2; e.position.set(a.userData.R * Math.cos(ang), a.userData.R * Math.sin(ang), 0); });
  a.rotation.z = 0.15 * Math.sin(t * 1.3); a.userData.gl.material.opacity = 0.6 + 0.2 * Math.sin(t * 6);
}

// partículas
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(5);
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.42));
const bang = k.glyph('!', '#ffd23a', 0.55);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.24));
const tiSparks = Array.from({ length: 6 }, () => k.glyph('✦', '#a8fbff', 0.2));
const dollars = Array.from({ length: 3 }, () => k.glyph('$', '#7bd35a', 0.4));

// =====================================================================================
// PERSONAJES
// =====================================================================================
const curator = makeToon({ shirt: 0x2f3a5a, hair: 0xb8bcc6, mustache: true, detail: ['collar', 'tie', 'buttons'] }); scene.add(curator.root);
const million = makeToon({ shirt: 0x5a5a62, hair: 0x3a2a1e, hat: { type: 'fedora', color: 0x23262d, band: 0x8f2433 }, detail: ['collar', 'tie', 'buttons'] }); scene.add(million.root);
const librarian = makeToon({ shirt: 0x7a3a4a, hair: 0x9a9aac, detail: ['buttons', 'collar'], trim: 0xe9dcc0 }); scene.add(librarian.root);
const expA = makeToon({ shirt: 0x3f6ea8, hair: 0x6b4a2a, detail: ['collar', 'tie'] }); scene.add(expA.root);
const expB = makeToon({ shirt: 0x8a4a3a, hair: 0x23262d, mustache: true, detail: ['collar', 'buttons'], trim: 0xe9dcc0 }); scene.add(expB.root);
const chemist = makeToon({ shirt: 0xeef0f6, hair: 0x9a5a2a, mustache: true, detail: ['collar', 'buttons'], trim: 0x6a8ab0 }); scene.add(chemist.root);
const scient = makeToon({ shirt: 0xf4f4f8, hair: 0x2b1d14, detail: ['collar', 'tie'], trim: 0xffffff }); scene.add(scient.root);
// anteojos para la científica de 2021 (aros apoyados delante de los ojos, sin tocar la cara)
{ for (const s of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.011, 6, 22), INK); ring.position.set(s * 0.118, 0.01, 0.3); scient.head.add(ring); }
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 0.012), INK); br.position.set(0, 0.03, 0.31); scient.head.add(br); }
// vikingo: casco redondo con nasal y barba (sin cuernos: los vikingos reales no los usaban)
function viking(shirt, hair) {
  const v = makeToon({ shirt, hair, detail: ['belt'], trim: 0xd9c7a3 }); scene.add(v.root);
  const helm = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.318, 26, 12, 0, 2 * PI, 0, PI * 0.48), flat(0x9aa0ae)), 0.02); helm.position.y = 0.04; v.head.add(helm);
  const rim = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.025, 8, 30), flat(0x7a8090)), 0.008); rim.rotation.x = PI / 2; rim.position.y = 0.05; v.head.add(rim);
  const nose = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.03), flat(0x7a8090)), 0.008); nose.position.set(0, 0.02, 0.315); v.head.add(nose);
  const beard = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), flat(hair)), 0.016); beard.scale.set(1.15, 0.85, 0.7); beard.position.set(0, -0.37, 0.12); v.head.add(beard);
  return v;
}
const vikBow = viking(0x4f7a3a, 0xd08a3a), vikRow = viking(0x8a3a3a, 0x8a5a2a), vikLand = viking(0x4f7a3a, 0xd08a3a);

// periodistas con cámara de flash
function pressCam() {
  const g = new THREE.Group(); scene.add(g);
  block(g, 0x23262d, -0.09, 0.09, -0.06, 0.06, 0.05, -0.05, 0.008);
  const lens = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.08, 14), flat(0x3a3f4a)), 0.008); lens.rotation.x = PI / 2; lens.position.z = 0.08; g.add(lens);
  block(g, 0xb9bec8, 0.06, 0.09, 0.06, 0.18, 0.02, -0.02, 0.006);
  const refl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.03, 0.06, 18, 1, true), flat(0xdfe3ea, { side: THREE.DoubleSide })), 0.006); refl.rotation.x = PI / 2; refl.position.set(0.075, 0.2, 0.04); g.add(refl);
  const flash = glowMesh(0xffffff, 1.2, 0); flash.position.set(0.075, 0.2, 0.1); g.add(flash);
  return { g, flash };
}
const JOUR = [[0.0, 2.4, 0x3f6ea8, 0x6b6b6b], [0.4, 1.8, 0x8a6a4a, 0x3a2a1e], [0.75, 2.6, 0x5f7a5a, 0x23262d]].map(([x, z, shirt, hat], i) => {
  const t = makeToon({ shirt, hair: 0x3a2a1e, hat: { type: 'fedora', color: hat, band: 0x15171c }, detail: ['collar', 'tie'] }); scene.add(t.root);
  const card = k.sign('PRENSA', 0.16, 0.06, { bg: '#ffffff', fg: '#1e1428' }); card.position.set(0.14, 0.27, 0.2); card.rotation.y = 0.4; t.head.add(card);
  return { t, x, z, cam: pressCam(), i };
});
const FLASH = [0.1, 0.55, 1.0, 1.6, 2.3, 3.0, 3.75, T.falso, 5.3, 6.2, T.presenta - 0.05, T.presenta + 0.3, T.presenta + 0.6, T.dia, T.dia + 0.35, T.colon4 - 0.2, T.colon4 + 0.2];

// =====================================================================================
// YALE 1965 (x = 0): salón con paneles de madera, cortinas, el mapa en un atril bajo un foco
// =====================================================================================
surface(scene, tex.planks({ base: '#5a3a26', line: '#3a2416', n: 8 }, 12, 8), 44, 30, YX, 0.001, 0, true);
{ const t = canvasTex(256, 256, (g, W) => { g.fillStyle = '#4a2c1c'; g.fillRect(0, 0, W, W); g.strokeStyle = '#2e1a10'; g.lineWidth = 10; g.strokeRect(18, 18, W - 36, W - 36); g.strokeStyle = '#6a4430'; g.lineWidth = 4; g.strokeRect(34, 34, W - 68, W - 68);
    g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 12; i++) g.fillRect(40, 40 + i * 15, W - 80, 4); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 5); surface(scene, t, 30, 10, YX, 5, -3); }
k.plane(scene, 0xd9a441, 30, 0.06, YX, 1.0, -2.98);
// alfombra roja hacia el atril
k.plane(scene, new THREE.MeshLambertMaterial({ map: canvasTex(64, 256, (g, W, H) => { g.fillStyle = '#8f2433'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9a441'; g.fillRect(4, 0, 4, H); g.fillRect(W - 8, 0, 4, H); }) }), 1.6, 8, YX + 0.3, 0.004, 0, true).receiveShadow = true;
// cortinas
for (const x of [-3.4, 3.9]) picture(scene, 1.6, 4.6, YX + x, 2.3, -2.9, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, i % 2 ? '#7a1c2a' : '#a02838'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#d9a441'; g.fillRect(0, 0, W, H * 0.05); for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(i * W / 7, H * 0.06, 9, 0, PI); g.fill(); } g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); });
// cartel de la universidad y escudo
{ const s = k.sign('YALE UNIVERSITY', 2.0, 0.36, { bg: '#1b2a5a', fg: '#f4f1e8' }); s.position.set(YX + 0.3, 4.55, -2.95); scene.add(s); }
picture(scene, 0.7, 0.85, YX - 1.9, 4.45, -2.95, (g, W, H) => { g.fillStyle = '#1b2a5a'; g.beginPath(); g.moveTo(8, 8); g.lineTo(W - 8, 8); g.lineTo(W - 8, H * 0.55); g.quadraticCurveTo(W - 8, H - 8, W / 2, H - 4); g.quadraticCurveTo(8, H - 8, 8, H * 0.55); g.closePath(); g.fill();
  g.strokeStyle = '#d9a441'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#f4f1e8'; g.fillRect(W * 0.25, H * 0.28, W * 0.5, H * 0.34); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.beginPath(); g.moveTo(W / 2, H * 0.28); g.lineTo(W / 2, H * 0.62); g.stroke(); });
picture(scene, 0.7, 0.85, YX + 2.5, 4.45, -2.95, (g, W, H) => { g.fillStyle = '#3a2a4a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f6d2ae'; g.beginPath(); g.arc(W / 2, H * 0.42, W * 0.18, 0, 7); g.fill(); g.fillStyle = '#2f3a5a'; g.fillRect(W * 0.25, H * 0.62, W * 0.5, H * 0.38); g.strokeStyle = '#d9a441'; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18); });
// apliques de pared
const sconces = [];
for (const x of [-2.7, -0.9, 1.5, 3.2]) { const g = new THREE.Group(); g.position.set(YX + x, 2.35, -2.9); scene.add(g);
  block(g, 0xd9a441, -0.03, 0.03, -0.15, 0.0, 0.08, 0.0, 0.006);
  const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.16, 14), basic(0xffe3a0)), 0.01); sh.position.set(0, 0.06, 0.08); g.add(sh);
  const gl = glowMesh(0xffc070, 1.1, 0.55); gl.position.set(0, 0.08, 0.15); g.add(gl); sconces.push(gl); }
// atril con el mapa
const EAS = V(YX + 0.3, 1.55, -0.35);
{ const m = flat(0x6a3a1e); for (const [x0, rz] of [[-0.45, -0.12], [0.45, 0.12]]) { const leg = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 0.06), m), 0.012); leg.position.set(EAS.x + x0, 1.05, EAS.z - 0.05); leg.rotation.z = rz; scene.add(leg); }
  const back = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.0, 0.06), m), 0.012); back.position.set(EAS.x, 1.0, EAS.z - 0.45); back.rotation.x = -0.3; scene.add(back);
  block(scene, 0x6a3a1e, EAS.x - 0.75, EAS.x + 0.75, 1.0, 1.06, EAS.z + 0.08, EAS.z - 0.1, 0.01);
  block(scene, 0xd9a441, EAS.x - 0.72, EAS.x + 0.72, 1.06, 2.04, EAS.z - 0.02, EAS.z - 0.06, 0.012); }
const mapY = mapMesh(1); mapY.position.set(EAS.x, EAS.y, EAS.z);
// la tinta "de titanio" que se enciende sobre el mapa del atril (idx 1: "el engaño estaba escondido en la tinta")
const tiY = texPlane(MAP_W, MAP_H, tiTexY, { depthWrite: false, blending: THREE.AdditiveBlending }); tiY.position.z = 0.012; tiY.visible = false; mapY.add(tiY);
const tiY2 = texPlane(MAP_W, MAP_H, tiTexY, { depthWrite: false, blending: THREE.AdditiveBlending }); tiY2.position.z = 0.014; tiY2.visible = false; mapY.add(tiY2);
const stampY = stampMesh(0.85);
const spot = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.6, 30, 1, true), new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,244,200,0.0)'); gr.addColorStop(1, 'rgba(255,244,200,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
spot.position.set(EAS.x, 3.2, EAS.z + 0.2); scene.add(spot);
const spotL = new THREE.PointLight(0xfff0c8, 5, 6, 1.2); spotL.position.set(EAS.x, 2.6, 1.0); scene.add(spotL);
const flashL = new THREE.PointLight(0xffffff, 0, 9, 1.0); flashL.position.set(YX, 2.2, 2.2); scene.add(flashL);
{ const pl = new THREE.PointLight(0xffd9a8, 4, 6, 1.2); pl.position.set(YX - 0.8, 2.0, 2.0); scene.add(pl); }
// atril de discurso con micrófono
block(scene, 0x5a3420, YX - 1.95, YX - 1.45, 0, 1.05, 0.25, -0.15, 0.016);
block(scene, 0x7a4b2a, YX - 2.0, YX - 1.4, 1.05, 1.12, 0.3, -0.2, 0.012);
{ const mic = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), flat(0x23262d)), 0.006); mic.position.set(YX - 1.6, 1.27, 0.15); mic.rotation.x = 0.4; scene.add(mic);
  const mh = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), flat(0x3a3f4a)), 0.008); mh.position.set(YX - 1.6, 1.42, 0.21); scene.add(mh); }
// sillas del público al fondo de los costados
for (const [x, z] of [[-3.1, 0.6], [-3.1, 1.5], [3.4, 0.6], [3.4, 1.5]]) { block(scene, 0x8f2433, YX + x - 0.22, YX + x + 0.22, 0.42, 0.5, z + 0.2, z - 0.2, 0.01); block(scene, 0x8f2433, YX + x - 0.22, YX + x + 0.22, 0.5, 0.95, z - 0.16, z - 0.22, 0.01); for (const dx of [-0.18, 0.18]) block(scene, 0x23262d, YX + x + dx - 0.02, YX + x + dx + 0.02, 0, 0.42, z + 0.16, z - 0.16, 0.006); }

// =====================================================================================
// BIBLIOTECA (x = 40): estanterías, lámparas verdes, mesa con el libro, atril con el mapa; debate en x = 37.75
// =====================================================================================
surface(scene, tex.planks({ base: '#5e3e28', line: '#3a2416', n: 7 }, 12, 8), 44, 30, LX, 0.001, 0, true);
k.plane(scene, new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, (g, W) => { g.fillStyle = '#5a1c2e'; g.fillRect(0, 0, W, W); g.strokeStyle = '#d9a441'; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, W - 28); g.strokeStyle = '#7a2a3e'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(W / 2, W / 2, 20 + i * 16, 0, 7); g.stroke(); } }) }), 3.4, 2.6, LX - 0.3, 0.004, 0.6, true).receiveShadow = true;
function shelves(x, w, h, seed) {
  return picture(scene, w, h, x, h / 2, -2.0, (g, W, H) => {
    const r = rng(seed); g.fillStyle = '#3a2214'; g.fillRect(0, 0, W, H); const rows = 6, rh = H / rows;
    for (let j = 0; j < rows; j++) { let x0 = 14; const y1 = (j + 1) * rh - 10;
      while (x0 < W - 30) { const bw = 12 + r() * 16, bh = rh * (0.6 + r() * 0.3), col = ['#7a1c2a', '#2a4a7a', '#3f6a3a', '#8a5a2a', '#5a2a5a', '#2f2f3f', '#a0783a'][Math.floor(r() * 7)];
        if (r() < 0.08) { g.save(); g.translate(x0, y1); g.rotate(-0.3); g.fillStyle = col; g.fillRect(0, -bh, bw, bh); g.restore(); x0 += bw + 14; continue; }
        g.fillStyle = col; g.fillRect(x0, y1 - bh, bw, bh); g.fillStyle = 'rgba(217,164,65,0.8)'; g.fillRect(x0 + 2, y1 - bh * 0.8, bw - 4, 3); g.fillRect(x0 + 2, y1 - bh * 0.3, bw - 4, 3);
        g.strokeStyle = '#1e1428'; g.lineWidth = 2; g.strokeRect(x0, y1 - bh, bw, bh); x0 += bw + 1; }
      g.fillStyle = '#6a4430'; g.fillRect(0, y1, W, 10); g.fillStyle = '#2a160c'; g.fillRect(0, y1 + 10, W, 3); }
    g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(6, 6, W - 12, H - 12); g.fillStyle = '#6a4430'; g.fillRect(0, 0, W, 16);
  }, 512);
}
shelves(LX - 4.3, 2.6, 4.4, 1); shelves(LX - 1.6, 2.6, 4.4, 2); shelves(LX + 1.6, 2.6, 4.4, 3); shelves(LX + 4.3, 2.6, 4.4, 4);
surface(scene, tex.planks({ base: '#4a2c1c', line: '#2e1a10', n: 8 }, 30, 1), 30, 6, LX, 7.0, -2.05);
for (const x of [-5.6, -2.95, 0, 2.95, 5.6]) block(scene, 0x6a4430, LX + x - 0.12, LX + x + 0.12, 0, 4.6, -1.85, -2.05, 0.014);
// ventana alta con luna
// escalera de biblioteca
{ const g = new THREE.Group(); g.position.set(LX + 2.6, 0, -1.6); g.rotation.z = 0.18; scene.add(g);
  for (const x of [-0.22, 0.22]) block(g, 0x8a5a33, x - 0.03, x + 0.03, 0, 3.6, 0.03, -0.03, 0.01);
  for (let i = 0; i < 9; i++) block(g, 0x8a5a33, -0.22, 0.22, 0.3 + i * 0.36, 0.34 + i * 0.36, 0.025, -0.025, 0.006); }
// mesa con el libro y lámpara verde
block(scene, 0x5a3420, LX - 1.3, LX - 0.6, 0, 0.74, 0.8, 0.05, 0.016);
block(scene, 0x7a4b2a, LX - 1.35, LX - 0.55, 0.74, 0.8, 0.85, 0.0, 0.012);
const flames = [];
function bankerLamp(x, y, z, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const base = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 16), flat(0xd9a441)), 0.008); g.add(base);
  const rod = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), flat(0xd9a441)), 0.006); rod.position.y = 0.15; g.add(rod);
  const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 18, 1, false, 0, PI), flat(0x2f7a4a)), 0.01); sh.rotation.set(0, 0, PI / 2); sh.position.y = 0.32; g.add(sh);
  const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.03), basic(0xfff1c0)); bulb.position.set(0, 0.27, 0.06); bulb.rotation.x = -0.4; g.add(bulb);
  const gl = glowMesh(0xffd080, 1.0, 0.6); gl.position.set(0, 0.24, 0.1); g.add(gl);
  const pl = new THREE.PointLight(0xffc878, 3.5, 4, 1.3); pl.position.set(0, 0.2, 0.3); g.add(pl);
  flames.push({ gl, pl, base: 3.5, k: flames.length * 1.7 }); return g;
}
bankerLamp(LX - 1.2, 0.8, 0.2);
bankerLamp(DX + 1.0, 0.8, -0.25);
{ const pl = new THREE.PointLight(0xffd9a8, 4.5, 7, 1.2); pl.position.set(LX + 0.2, 2.2, 2.2); scene.add(pl);
  const pl2 = new THREE.PointLight(0xffd9a8, 4.5, 7, 1.2); pl2.position.set(DX, 2.2, 2.2); scene.add(pl2); }
// el libro medieval (tapa que se abre)
const BOOK = V(LX - 0.85, 0.8, 0.45);
const book = new THREE.Group(); book.position.copy(BOOK); book.rotation.y = 0.15; scene.add(book);
block(book, 0x6a2a1e, -0.24, 0.24, 0, 0.025, 0.17, -0.17, 0.008);
block(book, 0xf1e3bf, -0.22, 0.22, 0.025, 0.08, 0.155, -0.155, 0.006);
const lid = new THREE.Group(); lid.position.set(-0.24, 0.08, 0); book.add(lid);
{ block(lid, 0x6a2a1e, 0, 0.48, 0, 0.025, 0.17, -0.17, 0.008);
  const orn = picture(lid, 0.38, 0.26, 0.24, 0.026, 0, (g, W, H) => { g.fillStyle = '#6a2a1e'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 8; g.strokeRect(10, 10, W - 20, H - 20); g.beginPath(); g.moveTo(W / 2, 20); g.lineTo(W - 30, H / 2); g.lineTo(W / 2, H - 20); g.lineTo(30, H / 2); g.closePath(); g.stroke(); g.fillStyle = '#d9a441'; g.beginPath(); g.arc(W / 2, H / 2, 12, 0, 7); g.fill(); });
  orn.rotation.x = -PI / 2; }
const pageL = picture(book, 0.21, 0.29, -0.11, 0.082, 0, (g, W, H) => { g.fillStyle = '#f1e3bf'; g.fillRect(0, 0, W, H); g.fillStyle = '#8f2433'; g.font = '800 40px Georgia'; g.fillText('H', 20, 50); g.strokeStyle = '#3a2410'; for (let i = 0; i < 9; i++) scribbleLine(g, 20 + (i < 2 ? 34 : 0), W - 20, 32 + i * 22, 70 + i, 2); });
pageL.rotation.x = -PI / 2;
const pageR = picture(book, 0.21, 0.29, 0.11, 0.082, 0, (g, W, H) => { g.fillStyle = '#efe0b8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3a2410'; for (let i = 0; i < 10; i++) scribbleLine(g, 20, W - 20, 26 + i * 22, 90 + i, 2); });
pageR.rotation.x = -PI / 2;
// atril con el mapa
const LEAS = V(LX + 0.95, 1.5, -0.3);
{ const m = flat(0x5a3420); for (const [x0, rz] of [[-0.45, -0.12], [0.45, 0.12]]) { const leg = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.1, 0.06), m), 0.012); leg.position.set(LEAS.x + x0, 1.0, LEAS.z - 0.05); leg.rotation.z = rz; scene.add(leg); }
  block(scene, 0x5a3420, LEAS.x - 0.75, LEAS.x + 0.75, 0.96, 1.02, LEAS.z + 0.08, LEAS.z - 0.1, 0.01); }
const mapL = mapMesh(1);
const pointer = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 1, 8), flat(0x3a2418)); pointer.geometry.translate(0, 0.5, 0); outlined(pointer, 0.006); scene.add(pointer);
const lens = new THREE.Group(); scene.add(lens);
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 26), flat(0xd9a441)), 0.008); lens.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.3 })); lens.add(gl);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.16, 8), flat(0x5a3420)), 0.008); hd.position.set(0.11, -0.13, 0); hd.rotation.z = 0.7; lens.add(hd); }
const hiGlow = [glowMesh(0xffe08a, 0.5, 0), glowMesh(0xffe08a, 0.5, 0), glowMesh(0xffe08a, 0.6, 0)]; hiGlow.forEach(m => scene.add(m));
// debate: mapa chico, carteles y calendario
const mapD = mapMesh(0.5);
const signA = k.sign('¡AUTÉNTICO!', 1.0, 0.3, { bg: '#59c36a', fg: '#1e1428' }); scene.add(signA);
const signB = k.sign('¡ESTAFA!', 0.9, 0.3, { bg: '#ff5a4a', fg: '#ffffff' }); scene.add(signB);
const calCv = document.createElement('canvas'); calCv.width = 256; calCv.height = 300; const calTex = new THREE.CanvasTexture(calCv); calTex.colorSpace = THREE.SRGBColorSpace;
let calYear = -1;
function drawCal(y) { if (y === calYear) return; calYear = y; const g = calCv.getContext('2d'), W = 256, H = 300;
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f1e8'; g.fillRect(8, 8, W - 16, H - 16); g.fillStyle = '#b02a3a'; g.fillRect(8, 8, W - 16, 70);
  g.fillStyle = '#ffffff'; g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillText('AÑO', W / 2, 58); g.fillStyle = '#1e1428'; g.font = '800 86px Montserrat'; g.fillText(String(y), W / 2, 200);
  g.fillStyle = '#c9b48a'; for (let i = 0; i < 6; i++) g.fillRect(30 + i * 34, 240, 24, 24); calTex.needsUpdate = true; }
drawCal(1974);
const cal = texPlane(0.5, 0.58, calTex); cal.position.set(DX, 2.35, -1.9); scene.add(cal);
const calPage = texPlane(0.5, 0.58, calTex); calPage.position.set(DX, 2.35, -1.88); scene.add(calPage);
for (const [x, w] of [[DX - 1.3, 0.55], [DX + 1.3, 0.5]]) painting(scene, w, 0.42, x, 2.6, -1.95, Math.round(x));

// =====================================================================================
// LABORATORIO (x = 80): luz fría, azulejos, mesada con microscopio (años 70) y escáner con el mapa (2021)
// =====================================================================================
surface(scene, tex.tiles({ base: '#3e4a66', line: '#262e44', n: 4, seed: 7 }, 12, 9), 44, 30, BX, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#5a6a8e', line: '#3a4466', n: 5, seed: 3 }, 16, 5), 40, 12, BX, 6, -2.0);
k.plane(scene, 0x1e1428, 40, 0.06, BX, 0.03, -1.99);
// estantes con frascos
for (const sx of [-2.0, 3.6]) { picture(scene, 1.7, 1.1, BX + sx, 2.4, -1.97, (g, W, H) => { g.fillStyle = '#2a3350'; g.fillRect(0, 0, W, H); const r = rng(Math.round(sx * 10 + 40));
    for (let s = 0; s < 2; s++) { const y1 = (s + 1) * H / 2 - 12; g.fillStyle = '#8a95ab'; g.fillRect(0, y1, W, 10);
      for (let i = 0; i < 7; i++) { const x = 20 + i * 62, col = ['#59c36a', '#ff6a5a', '#6ab0ff', '#ffd23a', '#c88aff'][Math.floor(r() * 5)], h = 40 + r() * 40;
        g.fillStyle = 'rgba(220,240,255,0.5)'; g.fillRect(x, y1 - h, 34, h); g.fillStyle = col; g.fillRect(x + 3, y1 - h * 0.55, 28, h * 0.55 - 2); g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.strokeRect(x, y1 - h, 34, h); g.fillRect(x + 8, y1 - h - 10, 18, 10); } }
    g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); }); }
// tubos de luz en el techo
const tubesL = [];
for (const x of [-1.2, 1.5, 4.0]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.08), basic(0xe8f6ff)); m.position.set(BX + x, 3.9, -1.9); scene.add(m); const gl = glowMesh(0x9fd8ff, 2.0, 0.4); gl.position.set(BX + x, 3.9, -1.85); scene.add(gl); tubesL.push(gl); }
{ const pl = new THREE.PointLight(0x9fd0ff, 5, 7, 1.2); pl.position.set(BX - 0.3, 2.4, 2.0); scene.add(pl);
  const pl2 = new THREE.PointLight(0xb8e0ff, 5, 7, 1.2); pl2.position.set(BX + 1.8, 2.4, 2.0); scene.add(pl2); }
// mesada
block(scene, 0xdfe3ea, BX - 1.6, BX + 0.1, 0, 0.88, -0.2, -0.95, 0.016); block(scene, 0x5a6a8e, BX - 1.65, BX + 0.15, 0.88, 0.94, -0.15, -1.0, 0.012);
const MIC = V(BX - 0.4, 0.94, -0.55);
const microscope = new THREE.Group(); microscope.position.copy(MIC); microscope.rotation.y = -0.5; scene.add(microscope);
{ block(microscope, 0x2a3350, -0.17, 0.17, 0, 0.06, 0.14, -0.14, 0.012);
  const arm = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 10, 20, PI * 0.8), flat(0x2a3350)), 0.012); arm.position.set(0, 0.26, -0.08); arm.rotation.set(0, PI / 2, -0.3); microscope.add(arm);
  block(microscope, 0xb9bec8, -0.13, 0.13, 0.2, 0.23, 0.12, -0.08, 0.008);
  const tube = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.36, 14), flat(0xeef0f6)), 0.012); tube.position.set(0, 0.45, 0.04); tube.rotation.x = 0.45; microscope.add(tube);
  const eye = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 12), flat(0x23262d)), 0.008); eye.position.set(0, 0.63, 0.12); eye.rotation.x = 0.45; microscope.add(eye);
  const obj = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.1, 10), flat(0xd9a441)), 0.008); obj.position.set(0, 0.28, 0.0); microscope.add(obj);
  const lightUnder = glowMesh(0xbff4ff, 0.35, 0.7); lightUnder.position.set(0, 0.24, 0.13); microscope.add(lightUnder); }
const mapMic = texPlane(0.36, 0.25, mapTex); mapMic.rotation.x = -PI / 2; mapMic.position.set(BX - 1.05, 0.945, -0.5); mapMic.rotation.z = 0.2; scene.add(mapMic);
const flasks = [];
for (const [x, col] of [[-1.45, 0x59c36a], [-1.3, 0xff6a5a], [0.0, 0x6ab0ff]]) { const g = new THREE.Group(); g.position.set(BX + x, 0.94, -0.75); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.5 })), 0.008); b.position.y = 0.08; g.add(b);
  const lq = new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 10, 0, 2 * PI, PI / 2, PI / 2), basic(col)); lq.position.y = 0.08; g.add(lq);
  const nk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 10), new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.5 })), 0.006); nk.position.y = 0.2; g.add(nk);
  const bub = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 4), basic(0xffffff)); g.add(bub); flasks.push({ bub, k: x }); }
// escáner 2021 con el mapa en un marco vertical
const SCAN = V(BX + 1.55, 1.5, -0.85);
const scanRig = new THREE.Group(); scene.add(scanRig);
block(scanRig, 0x2a3350, SCAN.x - 0.85, SCAN.x + 0.85, 0.85, 0.95, SCAN.z + 0.15, SCAN.z - 0.15, 0.014);
block(scanRig, 0x2a3350, SCAN.x - 0.85, SCAN.x + 0.85, 2.05, 2.13, SCAN.z + 0.15, SCAN.z - 0.15, 0.014);
for (const x of [-0.85, 0.85]) block(scanRig, 0x3a4466, SCAN.x + x - 0.05, SCAN.x + x + 0.05, 0, 2.13, SCAN.z + 0.15, SCAN.z - 0.15, 0.014);
block(scanRig, 0x1e2436, SCAN.x - 0.72, SCAN.x + 0.72, 1.0, 2.0, SCAN.z - 0.04, SCAN.z - 0.08, 0.01);
const mapB = mapMesh(1); mapB.position.set(SCAN.x, SCAN.y, SCAN.z); scanRig.add(mapB);
const tiOver = texPlane(MAP_W, MAP_H, tiTex, { depthWrite: false, blending: THREE.AdditiveBlending }); tiOver.position.set(SCAN.x, SCAN.y, SCAN.z + 0.012); scanRig.add(tiOver);
const scanHead = new THREE.Group(); scanRig.add(scanHead);
{ block(scanHead, 0xdfe3ea, -0.05, 0.05, 0.95, 2.05, 0.28, 0.12, 0.012); const led = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 1.0), basic(0xff4a6a)); led.position.set(0, 1.5, 0.285); scanHead.add(led);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.0), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xff6a8a, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending })); beam.position.set(0, 1.5, 0.1); scanHead.add(beam); }
const stampB = stampMesh(0.85);
const monitor = picture(scene, 1.2, 0.8, BX + 3.4, 1.55, -1.5, (g, W, H) => { g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#0e2a3a'; g.fillRect(12, 12, W - 24, H - 24);
  g.strokeStyle = '#8fe0ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(30, H - 34); g.lineTo(W - 20, H - 34); g.moveTo(30, H - 34); g.lineTo(30, 24); g.stroke();
  g.strokeStyle = '#ffd23a'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, H - 40); const pk = W * 0.55;
  for (let x = 30; x < W - 20; x += 4) { const y = H - 40 - 10 * Math.abs(Math.sin(x * 0.13)) - 130 * Math.exp(-((x - pk) ** 2) / 60); g.lineTo(x, y); } g.stroke();
  g.fillStyle = '#8fe0ff'; g.font = '800 30px Montserrat'; g.textAlign = 'center'; g.fillText('Ti', pk, 40); });
block(scene, 0x2a3350, BX + 2.75, BX + 4.05, 0, 1.12, -1.3, -1.75, 0.014);
const atomS = tiAtom(0.3), atomB = tiAtom(0.36);

// =====================================================================================
// MAR DEL NORTE DE NOCHE (x = 120): olas, auroras, luna, estrellas y el barco vikingo con la vela a rayas
// =====================================================================================
const seaTex = canvasTex(256, 256, (g, W) => { g.fillStyle = '#12224a'; g.fillRect(0, 0, W, W); g.strokeStyle = '#2a4a8a'; g.lineWidth = 5; const r = rng(5);
  for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * W; g.beginPath(); g.arc(x, y, 14, PI * 1.15, PI * 1.85); g.stroke(); } });
seaTex.wrapS = seaTex.wrapT = THREE.RepeatWrapping; seaTex.repeat.set(14, 8);
k.plane(scene, new THREE.MeshLambertMaterial({ map: seaTex }), 60, 40, SX, 0.0, -6, true).receiveShadow = true;
moon(SX + 4.5, 7.8, -18, 0.9);
starField(SX, [[-4.5, 9.5, 0.8], [-2.2, 10.6, 0.6], [0.8, 11.2, 0.7], [3.4, 10.2, 0.5], [6.4, 9.1, 0.7], [-6.8, 8.4, 0.5], [1.8, 12.4, 0.5], [8.2, 11.8, 0.6], [-1.0, 8.6, 0.4], [5.0, 12.8, 0.5]], -18);
function auroraTex(c1, c2) { return canvasTex(256, 256, (g, W, H) => { const gr = g.createLinearGradient(0, H, 0, 0); gr.addColorStop(0, c1); gr.addColorStop(0.35, c2); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-out'; const r = rng(9); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.5})`; g.fillRect(r() * W, 0, 2 + r() * 6, H); } }); }
const auroras = [];
function aurora(cx, y, z, w, h, c1, c2, kk) {
  const geo = new THREE.PlaneGeometry(w, h, 64, 1), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: auroraTex(c1, c2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.85 }));
  m.position.set(cx, y, z); scene.add(m); auroras.push({ m, base: geo.attributes.position.array.slice(), kk }); return m;
}
aurora(SX, 6.2, -16, 34, 6, 'rgba(90,255,170,0.9)', 'rgba(60,220,160,0.5)', 0);
aurora(SX + 3, 7.4, -18, 36, 5, 'rgba(160,110,255,0.8)', 'rgba(120,90,255,0.35)', 2.1);
aurora(TX + 1, 6.6, -18, 34, 5.5, 'rgba(90,255,170,0.8)', 'rgba(60,220,160,0.4)', 4.2);
const waveArcs = [];
{ const r = rng(42); for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.22 + r() * 0.12, 0.022, 6, 16, PI * 0.8), basic(0x8fb6ff)); m.rotation.z = PI * 0.1; m.position.set(SX - 8 + r() * 16, 0.02, -6 + r() * 9); m.rotation.x = -0.3; scene.add(m); waveArcs.push({ m, k: r() * 6, x0: m.position.x }); } }
{ const pl = new THREE.PointLight(0xbfe8ff, 6, 9, 1.0); pl.position.set(SX, 3.0, 3.0); scene.add(pl); }
const seaLight = new THREE.PointLight(0x9ff0d0, 3, 14, 1.0); seaLight.position.set(SX, 4.5, -3); scene.add(seaLight);

function makeShip() {
  const g = new THREE.Group(); scene.add(g);
  const sh = new THREE.Shape(); const P = [[-1.8, 1.15], [-1.62, 0.78], [-1.25, 0.28], [-0.6, 0.05], [0.6, 0.05], [1.25, 0.28], [1.6, 0.72], [1.72, 1.02], [1.5, 0.76], [1.12, 0.5], [-1.12, 0.5], [-1.52, 0.8], [-1.66, 1.12]];
  sh.moveTo(...P[0]); for (let i = 1; i < P.length; i++) sh.lineTo(...P[i]); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: false, curveSegments: 4 }); geo.translate(0, 0, -0.4);
  const hull = outlined(new THREE.Mesh(geo, flat(0x8a5a33)), 0.03); g.add(hull);
  for (const [y, w] of [[0.2, 0.85], [0.33, 1.05]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(2 * w, 0.025), INK); s.position.set(0, y, 0.402); g.add(s); }
  for (let i = 0; i < 7; i++) { const x = -0.9 + i * 0.3, sd = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), flat(i % 2 ? 0xffd23a : 0xd63c3c)), 0.012); sd.position.set(x, 0.42, 0.41); g.add(sd);
    const boss = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), INK); boss.position.set(x, 0.42, 0.415); g.add(boss);
    const cross = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.02), INK); cross.position.set(x, 0.42, 0.413); g.add(cross); }
  // cabeza de dragón en la proa
  const dh = new THREE.Group(); dh.position.set(-1.78, 1.18, 0); g.add(dh);
  dh.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), flat(0xd9a441)), 0.014));
  const sn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 12), flat(0xd9a441)), 0.012); sn.rotation.z = PI / 2; sn.position.set(-0.15, -0.02, 0); dh.add(sn);
  for (const z of [-0.08, 0.08]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), basic(0xffffff)); e.position.set(-0.04, 0.05, z > 0 ? 0.125 : -0.125); if (z < 0) e.rotation.y = PI; dh.add(e); const p = new THREE.Mesh(new THREE.CircleGeometry(0.017, 10), INK); p.position.copy(e.position).add(V(-0.008, 0, z > 0 ? 0.002 : -0.002)); if (z < 0) p.rotation.y = PI; dh.add(p); }
  for (let i = 0; i < 3; i++) { const f = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 6), flat(0xb02a3a)), 0.008); f.position.set(0.05 + i * 0.06, 0.12 - i * 0.03, 0); f.rotation.z = -0.6; dh.add(f); }
  // popa enrollada
  const tail = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 16, PI * 1.5), flat(0x8a5a33)), 0.01); tail.position.set(1.72, 1.1, 0); g.add(tail);
  // mástil, verga y vela a rayas que se infla
  const mast = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.5, 10), flat(0x6a3a1e)), 0.012); mast.position.set(0, 1.7, -0.05); g.add(mast);
  const yard = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 10), flat(0x6a3a1e)), 0.01); yard.rotation.z = PI / 2; yard.position.set(0, 2.62, 0.0); g.add(yard);
  const sailTex = canvasTex(256, 256, (gg, W, H) => { for (let i = 0; i < 7; i++) { gg.fillStyle = i % 2 ? '#f4ead2' : '#c8303c'; gg.fillRect(i * W / 7, 0, W / 7 + 1, H); } gg.strokeStyle = '#1e1428'; gg.lineWidth = 10; gg.strokeRect(5, 5, W - 10, H - 10); });
  const sailGeo = new THREE.PlaneGeometry(1.95, 1.7, 14, 10); const sail = new THREE.Mesh(sailGeo, new THREE.MeshLambertMaterial({ map: sailTex, side: THREE.DoubleSide })); sail.position.set(0, 1.74, 0.02); sail.castShadow = true; g.add(sail);
  const sailBase = sailGeo.attributes.position.array.slice();
  for (const [x0, x1] of [[-1.05, -1.7], [1.05, 1.55]]) { const a = V(x0, 2.6, 0), b = V(x1, x0 < 0 ? 1.1 : 0.95, 0), d = b.clone().sub(a); const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, d.length(), 5), INK); rope.position.copy(a).addScaledVector(d, 0.5); rope.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(rope); }
  const oars = [];
  for (let i = 0; i < 4; i++) { const pv = new THREE.Group(); pv.position.set(-0.75 + i * 0.5, 0.5, 0.42); g.add(pv);
    const o = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 6), flat(0xc9a24a)), 0.006); o.position.y = -0.5; pv.add(o);
    const bl = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.015), flat(0xc9a24a)), 0.006); bl.position.y = -1.05; pv.add(bl); oars.push(pv); }
  return { g, sail, sailGeo, sailBase, oars };
}
const ship = makeShip(), ship2 = makeShip();
ship.g.add(vikBow.root); ship.g.add(vikRow.root);
const SH0 = SX + 2.4, SH1 = SX - 1.2;
const shipX = t => lerp(SH0, SH1, lin(t, c[9] - 0.3, T.terranova + 0.2));

// =====================================================================================
// TERRANOVA (x = 160): L'Anse aux Meadows, casas de turba con techo de pasto, humo, el mar y un barco amarrado
// =====================================================================================
surface(scene, tex.grass({ base: '#3e6a3c', blade: '#2c5030', light: '#5a8a4c', seed: 4 }, 14, 9), 44, 22, TX, 0.001, 2, true);
k.plane(scene, new THREE.MeshLambertMaterial({ map: seaTex }), 70, 30, TX, -0.01, -24, true);
k.plane(scene, new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(240,140,110,0)'); gr.addColorStop(0.7, 'rgba(240,150,120,0.55)'); gr.addColorStop(1, 'rgba(255,190,140,0.85)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false }), 70, 5, TX, 2.0, -30);
for (const [dx, r, col] of [[-9, 5, 0x2a3f4a], [10, 6, 0x24384a]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 40), basic(col)); h.scale.y = 0.35; h.position.set(TX + dx, 0, -26); scene.add(h); }
moon(TX - 5, 8.4, -28, 0.8);
starField(TX, [[-6, 10, 0.7], [-3, 11.5, 0.6], [2, 12, 0.5], [5.5, 10.6, 0.6], [8, 12.4, 0.5], [-8.5, 12, 0.5]], -27);
// costa: rocas
{ const r = rng(61); for (let i = 0; i < 16; i++) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.25 + r() * 0.35, 12, 8), flat(0x6a6a7a)), 0.016); m.scale.y = 0.55; m.position.set(TX - 9 + i * 1.2 + r() * 0.5, 0.05, -8.6 + r() * 0.8); scene.add(m); } }
const smokes = [];
function turfHouse(x, z, len, seed) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const wallM = flat(0x6a5a3a);
  block(g, wallM, -len / 2, len / 2, 0, 0.95, 0.95, -0.95, 0.02);
  for (const y of [0.25, 0.5, 0.75]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.025), basic(0x3e331e)); s.position.set(0, y, 0.955); g.add(s); }
  const sh = new THREE.Shape(); sh.moveTo(-1.25, 0); sh.lineTo(1.25, 0); sh.lineTo(0, 1.05); sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: len + 0.2, bevelEnabled: false }); rg.rotateY(PI / 2); rg.translate(-(len + 0.2) / 2, 0.92, 0);
  const roof = outlined(new THREE.Mesh(rg, flat(0x5f8a46)), 0.025); roof.castShadow = true; g.add(roof);
  const r = rng(seed); for (let i = 0; i < 14; i++) { const u = r(), side = r() < 0.5 ? -1 : 1, d = 0.2 + r() * 0.9; const tuft = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 6), flat(r() < 0.5 ? 0x7aa85a : 0x4f7a3e)), 0.008);
    tuft.position.set(-len / 2 + 0.1 + u * len, 0.92 + 1.05 * (1 - d / 1.25), side * d); tuft.rotation.x = side * 0.7; g.add(tuft); }
  const door = picture(g, 0.62, 0.82, len * 0.15, 0.41, 0.962, (gg, W, H) => { gg.fillStyle = '#2a1a10'; gg.fillRect(0, 0, W, H); gg.fillStyle = '#7a4b2a'; gg.fillRect(14, 14, W - 28, H - 14); gg.strokeStyle = '#3a2416'; gg.lineWidth = 6; for (let i = 1; i < 4; i++) { gg.beginPath(); gg.moveTo(14 + i * (W - 28) / 4, 14); gg.lineTo(14 + i * (W - 28) / 4, H); gg.stroke(); } gg.fillStyle = '#1e1428'; gg.beginPath(); gg.arc(W * 0.72, H * 0.55, 8, 0, 7); gg.fill(); });
  const gl = glowMesh(0xffa860, 1.0, 0.35); gl.position.set(len * 0.15, 0.5, 1.0); g.add(gl); flames.push({ gl, pl: null, base: 0, k: seed });
  const pool = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: 0xc8c8d8, transparent: true, depthWrite: false })); scene.add(m); return m; });
  smokes.push({ pool, x: x - len * 0.25, y: 1.95, z, k: seed });
  return g;
}
turfHouse(TX - 2.5, -2.1, 3.0, 1); turfHouse(TX + 1.2, -2.9, 3.8, 2); turfHouse(TX + 4.6, -1.8, 2.6, 3);
// cerco, leña, pescado secándose
for (let i = 0; i < 8; i++) block(scene, 0x6a4a32, TX - 5.2 + i * 0.45, TX - 5.14 + i * 0.45, 0, 0.7, -0.4, -0.46, 0.008);
block(scene, 0x6a4a32, TX - 5.2, TX - 1.9, 0.55, 0.6, -0.39, -0.47, 0.008);
{ const g = new THREE.Group(); g.position.set(TX + 3.2, 0, 0.0); scene.add(g); for (const x of [-0.5, 0.5]) block(g, 0x6a4a32, x - 0.03, x + 0.03, 0, 1.2, 0.03, -0.03, 0.008); block(g, 0x6a4a32, -0.55, 0.55, 1.12, 1.16, 0.03, -0.03, 0.008);
  for (let i = 0; i < 4; i++) { const f = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0xb9bec8)), 0.008); f.scale.set(0.6, 2.2, 0.5); f.position.set(-0.36 + i * 0.24, 0.95, 0); g.add(f); } }
{ const r = rng(77); for (let i = 0; i < 6; i++) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 10), flat(0x8a5a33)), 0.01); l.rotation.z = PI / 2; l.position.set(TX - 4.4 + (i % 3) * 0.02, 0.07 + Math.floor(i / 3) * 0.13, 0.4 + (i % 3) * 0.15); scene.add(l); } }
{ const post = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.3, 0.08), flat(0x6a4a32)), 0.01); post.position.set(TX - 1.6, 0.65, 0.2); scene.add(post);
  const s = k.sign("L'ANSE AUX MEADOWS", 1.2, 0.28, { bg: '#c9a46a', fg: '#2a1a10' }); s.position.set(TX - 1.6, 1.32, 0.25); scene.add(s); }
k.tree(TX - 7, -4, { pine: true, leaf: 0x2f5a4a, h: 2.6 }); k.tree(TX + 7.5, -3.8, { pine: true, leaf: 0x2f5a4a, h: 2.4 }); k.tree(TX - 5.6, -5, { pine: true, leaf: 0x2a5040, h: 2.2 });
k.birds([[TX, 5.5, 0], [TX, 6.2, 5]], -10);
{ const pl = new THREE.PointLight(0xffd0a8, 6, 8, 1.1); pl.position.set(TX - 0.5, 2.4, 2.4); scene.add(pl); const pl2 = new THREE.PointLight(0xbfe0ff, 3, 8, 1.1); pl2.position.set(TX + 1.5, 2.4, 2.4); scene.add(pl2); }
const mapT = mapMesh(0.75);
const stampT = stampMesh(0.6);
ship2.g.position.set(TX + 6.0, -0.12, -7.0); ship2.g.scale.setScalar(0.85);

// =====================================================================================
// POSES
// =====================================================================================
const head = { cu: V(0, 0, 0), mi: V(0, 0, 0), li: V(0, 0, 0), ea: V(0, 0, 0), eb: V(0, 0, 0), ch: V(0, 0, 0), sc: V(0, 0, 0), vb: V(0, 0, 0), vl: V(0, 0, 0) };
const CAM = (x, y = 1.45) => V(x + 0.15, y, 9);
const inYale = t => t < c[2] || (t >= c[4] && t < c[5]);
const CUX = YX - 0.8, MIX = YX + 1.9;
const MREG = { eur: [0.8, 0.58], green: [0.36, 0.24], vin: [0.14, 0.4] };

function poseYale(t) {
  const on = inYale(t); curator.root.visible = on; million.root.visible = on && t >= c[4];
  const jOn = on && (t < 1.3 || (t >= T.presenta - 0.15 && t < T.colon4 - 0.45)); JOUR.forEach(j => { j.t.root.visible = jOn; j.cam.g.visible = jOn; });
  if (!on) return;
  // curador
  let p;
  if (t < c[2]) p = { x: CUX, z: 0.1, face: 0.4, squash: settle(t, T.falso, 0.14) * breathe(t), y: hop(t, T.falso - 0.05, 0.14),
    look: t < T.mapa - 0.1 ? CAM(CUX) : t < T.vikingos ? V(EAS.x, EAS.y, EAS.z) : t < T.falso - 0.1 ? CAM(CUX) : V(EAS.x, EAS.y, EAS.z),
    handR: t > T.mapa - 0.2 && t < T.falso - 0.2 ? V(CUX + 0.5, 1.4 + 0.03 * Math.sin(t * 5), 0.25) : t > T.escondido - 0.1 ? V(CUX + 0.55, 1.55, 0.3) : talk(t, CUX, 0.1, 1, 1), wR: 0.9, handL: talk(t, CUX, 0.1, -1, 2), wL: 0.6,
    ...moodAt(t, [[0, 'happy'], [T.vikingos, 'happy'], [T.falso - 0.05, 'surprised'], [T.raro1 + 0.2, 'worried']]) };
  else p = { x: CUX, z: 0.1, face: t < T.presenta ? 0.6 : 0.4, squash: settle(t, T.regala + 0.8, 0.12) * breathe(t), y: hop(t, T.regala + 0.75, 0.12),
    look: t < T.regala ? head.mi : t < T.presenta ? V(EAS.x, EAS.y, EAS.z) : CAM(CUX),
    handR: t > T.presenta - 0.1 ? V(CUX + 0.5, 1.45 + 0.03 * Math.sin(t * 5), 0.25) : V(CUX + 0.3, 0.95, 0.35), wR: 0.9, handL: talk(t, CUX, 0.1, -1, 2), wL: t > T.presenta ? 0.7 : 0.3,
    ...moodAt(t, [[0, 'neutral'], [T.compra, 'surprised'], [T.regala + 0.6, 'happy']]) };
  curator.pose(alive({ blink: blinkAt(t, 0.3), ...p }, t, 1)); curator.head.getWorldPosition(head.cu);
  // millonario: entra con el mapa, lo compra y lo regala
  if (t >= c[4]) {
    const arrive = c[4] + 0.85; let q;
    if (t < arrive) q = go(t, c[4] - 0.25, arrive, YX + 3.6, MIX, 0.42);
    else q = { x: MIX, face: -0.35, squash: settle(t, arrive, 0.12) * breathe(t, 2), y: hop(t, T.compra - 0.05, 0.12) };
    const holding = t < T.regala + 0.05;
    Object.assign(q, { z: 0.15, look: t < arrive ? q.look : t < T.compra + 0.6 ? CAM(MIX) : t < T.presenta ? V(EAS.x, EAS.y, EAS.z) : CAM(MIX),
      handL: holding ? V(q.x - 0.22, 1.0, 0.45) : t < T.presenta ? V(MIX - 0.45, 1.25, 0.35) : talk(t, MIX, 0.15, -1, 3), wL: 1,
      handR: holding ? V(q.x + 0.18, 1.0, 0.45) : V(MIX + 0.3, 1.55 + 0.05 * Math.sin(t * 6), 0.2), wR: 1,
      ...moodAt(t, [[0, 'happy'], [T.compra, 'sly'], [T.regala, 'happy']]), blink: blinkAt(t, 1.2) });
    million.pose(alive(q, t, 3)); million.head.getWorldPosition(head.mi);
  }
  // periodistas
  JOUR.forEach(j => {
    const face = Math.atan2(EAS.x - j.x, EAS.z - j.z), fx = Math.sin(face), fz = Math.cos(face);
    const bob = 0.03 * Math.sin(t * 2.2 + j.i);
    tmp.set(j.x + fx * 0.32, 1.42 + bob, j.z + fz * 0.32);
    j.t.pose(alive({ x: j.x, z: j.z, face, lean: 0.12, crouch: j.i % 2 ? 0.25 : 0, look: V(EAS.x, 1.5, EAS.z), handL: tmp.clone().add(V(-fz * 0.08, -0.04, fx * 0.08)), handR: tmp.clone().add(V(fz * 0.08, -0.04, -fx * 0.08)), wL: 1, wR: 1, blink: blinkAt(t, j.i), mood: 'neutral' }, t, 6 + j.i));
    j.cam.g.position.copy(tmp).setY(tmp.y - (j.i % 2 ? 0.22 * 0.6 : 0) + 0.02); j.cam.g.rotation.y = face;
    let f = 0; FLASH.forEach((tf, n) => { if (n % JOUR.length === j.i && t >= tf) f = Math.max(f, Math.exp(-(t - tf) * 10)); });
    j.cam.flash.material.opacity = f; j.cam.flash.scale.setScalar(0.6 + f);
  });
  let fl = 0; FLASH.forEach(tf => { if (t >= tf) fl = Math.max(fl, Math.exp(-(t - tf) * 10)); }); flashL.intensity = 14 * fl;
}

function posePointer(on, handPos, target) {
  pointer.visible = on; if (!on) return;
  pointer.position.copy(handPos); tmp2.copy(target).sub(handPos); const d = tmp2.length(); pointer.scale.set(1, Math.max(d - 0.03, 0.05), 1); pointer.quaternion.setFromUnitVectors(V(0, 1, 0), tmp2.normalize());
}
function poseLibrary(t) {
  const on = t >= c[3] && t < c[4]; librarian.root.visible = on;
  const LBX = LX - 0.2;
  // el mapa: dentro del libro, sube, flota al atril
  const rise = prog(t, T.empezo + 0.2, T.cincuenta + 0.4), fly = prog(t, T.mapa3 - 0.25, T.mapa3 + 0.5);
  mapL.visible = on;
  if (mapL.visible) {
    const s0 = 0.3, sA = lerp(s0, 0.5, rise), sB = lerp(sA, 1, fly);
    tmp.set(BOOK.x, BOOK.y + 0.09 + 0.72 * rise + 0.03 * Math.sin(t * 2.5) * rise, BOOK.z - 0.1 * rise);
    tmp2.set(LEAS.x, LEAS.y, LEAS.z);
    mapL.position.copy(tmp).lerp(tmp2, fly); mapL.position.y += 0.35 * Math.sin(PI * fly);
    mapL.scale.setScalar(sB); mapL.rotation.set(lerp(-PI / 2, -0.15, rise) * (1 - fly), 0.15 * (1 - fly), 0.05 * Math.sin(t * 2) * (1 - fly));
  }
  const lo = prog(t, T.empezo - 0.1, T.empezo + 0.5); lid.rotation.z = PI * 0.97 * lo;
  if (!on) { pointer.visible = false; lens.visible = false; return; }
  let p, ptr = null;
  if (t < T.mapa3 + 0.6) p = { x: LBX, z: 0.3, face: -0.5, squash: settle(t, T.cincuenta + 0.3, 0.12) * breathe(t), y: hop(t, T.cincuenta + 0.1, 0.12),
    look: t < T.empezo ? CAM(LBX) : t < T.cincuenta + 0.4 ? V(BOOK.x, BOOK.y + 0.3, BOOK.z + 0.3) : mapL.position,
    handL: t < T.empezo + 0.5 ? V(BOOK.x + 0.2, 0.95, BOOK.z + 0.05) : V(LBX - 0.35, 1.4, 0.5), wL: win(t, c[3] + 0.3, T.mapa3 + 0.5, 0.3),
    handR: V(LBX + 0.2, 0.95, 0.5), wR: 0.4, ...moodAt(t, [[0, 'neutral'], [T.cincuenta, 'surprised'], [T.mapa3, 'happy']]) };
  else if (t < T.isla - 0.1) p = { x: LBX, z: 0.3, face: 0.35, squash: settle(t, T.siglo, 0.14) * breathe(t), y: hop(t, T.siglo - 0.05, 0.16),
    look: t < T.parecia ? CAM(LBX) : V(LEAS.x, LEAS.y, LEAS.z),
    handR: t < T.parecia ? V(LBX + 0.32, 1.38, 0.55) : V(LBX + 0.35, 1.55, 0.35), wR: 1, handL: talk(t, LBX, 0.3, -1, 1), wL: 0.7,
    ...moodAt(t, [[0, 'sly'], [T.siglo, 'surprised']]) };
  else {
    mapUV(mapL, ...MREG.vin, tmp);
    p = { x: LBX, z: 0.3, face: 0.55, squash: breathe(t), y: hop(t, T.vinlanda - 0.05, 0.14),
      look: t > T.vinlanda + 0.1 ? CAM(LBX) : tmp.clone(), handR: V(LBX + 0.4, 1.25, 0.4), wR: 1, handL: talk(t, LBX, 0.3, -1, 2), wL: 0.6,
      ...moodAt(t, [[0, 'neutral'], [T.isla, 'surprised'], [T.vinlanda + 0.1, 'happy']]) };
    ptr = tmp.clone();
  }
  librarian.pose(alive({ blink: blinkAt(t, 0.8), ...p }, t, 2)); librarian.head.getWorldPosition(head.li);
  librarian.hand(1, hv); posePointer(!!ptr, hv, ptr || hv);
  // lupa en "parecía del siglo quince"
  lens.visible = t >= T.parecia - 0.1 && t < T.isla - 0.1; if (lens.visible) { lens.position.copy(hv).add(V(0.02, 0.12, 0.04)); lens.rotation.z = 0.1 * Math.sin(t * 3); }
  // brillo en la isla que se nombra
  [['eur', 1e9, 1e9 + 1], ['green', 1e9, 1e9 + 1], ['vin', T.isla - 0.1, c[4] + 0.3]].forEach(([r, a, b], i) => {
    const m = hiGlow[i], kk = t >= a && t < b ? popIn(t, a, b) : 0; m.visible = kk > 0.01; if (!m.visible) return;
    mapUV(mapL, ...MREG[r], m.position); m.position.z += 0.02; m.scale.setScalar(kk * (1 + 0.15 * Math.sin(t * 7))); m.material.opacity = 0.7; });
}

// el debate aparece dos veces: de pasada en el arranque (idx 2) y completo en idx 6
const DW = [[c[2], c[3], T.autentico2, null, T.decadas2 - 0.2, c[3] - 0.3], [c[6], c[7], T.autentico, T.estafa, T.desde6 - 0.2, T.estafa + 0.3]];
const debateWin = t => DW.find(w => t >= w[0] && t < w[1]);
function poseDebate(t) {
  const dw = debateWin(t), on = !!dw; expA.root.visible = expB.root.visible = mapD.visible = on;
  signA.visible = signB.visible = false; if (!on) return;
  const [w0, w1, tA, tB] = dw, hasB = tB !== null, tO = hasB ? T.otros : w1 + 9, tE = hasB ? tB : w1 + 9;
  const tug = 0.09 * Math.sin((t - w0) * 3.4), mx = DX + tug, XA = DX - 0.62, XB = DX + 0.62;
  mapD.position.set(mx, 1.02, 0.5); mapD.rotation.set(-0.2, 0, 0.05 * Math.sin(t * 3.4));
  const eA = V(mx - 0.32, 1.02, 0.5), eB = V(mx + 0.32, 1.02, 0.5);
  expA.pose(alive({ x: XA, z: 0.3, face: 0.75, lean: -0.08 - 0.08 * Math.sin((t - w0) * 3.4), squash: breathe(t, 1), y: hop(t, tA - 0.05, 0.12),
    look: t < tA - 0.1 || t > tO ? head.eb : CAM(XA), handL: eA.clone().add(V(0, 0.04, 0)), handR: eA.clone().add(V(0, -0.05, 0)), wL: 1, wR: 1, blink: blinkAt(t, 0.2),
    ...moodAt(t, [[0, 'angry'], [tA - 0.1, 'happy'], [tO, 'angry']]) }, t, 4));
  expA.head.getWorldPosition(head.ea);
  expB.pose(alive({ x: XB, z: 0.3, face: -0.75, lean: -0.08 + 0.08 * Math.sin((t - w0) * 3.4), squash: breathe(t, 2), y: hop(t, tE - 0.05, 0.12),
    look: t < tE - 0.1 ? head.ea : CAM(XB), handL: eB.clone().add(V(0, -0.05, 0)), handR: eB.clone().add(V(0, 0.04, 0)), wL: 1, wR: 1, blink: blinkAt(t, 1.4),
    ...moodAt(t, [[0, 'angry'], [tE - 0.1, 'sly'], [tE + 0.6, 'angry']]) }, t, 5));
  expB.head.getWorldPosition(head.eb);
  const sa = popIn(t, tA - 0.1, w1), sb = hasB ? popIn(t, tB - 0.15, w1) : 0;
  signA.visible = sa > 0.01; signA.scale.setScalar(Math.max(sa, 0.001)); signA.position.set(hasB ? XA - 0.05 : XA + 0.3, 2.12 + 0.03 * Math.sin(t * 4), 0.3); signA.rotation.z = 0.06 * Math.sin(t * 3);
  signB.visible = sb > 0.01; signB.scale.setScalar(Math.max(sb, 0.001)); signB.position.set(XB + 0.05, 2.12 + 0.03 * Math.sin(t * 4 + 1), 0.3); signB.rotation.z = -0.06 * Math.sin(t * 3 + 1);
}

function poseLab(t) {
  const on5 = t >= c[5] && t < c[6], on7 = t >= c[7] && t < c[9];
  chemist.root.visible = on5; scient.root.visible = on7; scanRig.visible = t >= c[7]; monitor.visible = t >= c[7]; mapMic.visible = t < c[7];
  if (on5) {
    const CX = BX + 0.18, look = t < T.algo - 0.15;
    chemist.pose(alive({ x: CX, z: 0.1, face: look ? -0.6 : 0.15, lean: look ? 0.1 : 0, crouch: look ? 0.08 : 0, squash: settle(t, T.titanio5, 0.14) * breathe(t), y: hop(t, T.titanio5 - 0.05, 0.16),
      look: look ? V(MIC.x + 0.15, 1.5, MIC.z + 1.0) : t < T.titanio5 ? CAM(CX) : V(BX - 0.35, 2.1, -0.3),
      handL: look ? V(MIC.x + 0.12, 1.1, MIC.z + 0.15) : V(CX - 0.3, 1.2, 0.4), wL: 1, handR: t > T.titanio5 - 0.1 ? V(CX - 0.15, 1.75, 0.2) : V(CX + 0.25, 0.95, 0.35), wR: t > T.titanio5 - 0.1 ? 1 : 0.4, blink: blinkAt(t, 0.5),
      ...moodAt(t, [[0, 'neutral'], [T.algo - 0.15, 'surprised'], [T.titanio5 - 0.4, 'worried'], [T.titanio5, 'surprised']]) }, t, 7));
    chemist.head.getWorldPosition(head.ch);
  }
  // escáner
  const u = prog(t, T.escanea - 0.1, T.titanio7 - 0.05);
  scanHead.position.x = SCAN.x + lerp(-0.68, 0.68, u);
  if (t > T.titanio7) scanHead.position.x = SCAN.x + 0.68 + 0.12 * prog(t, T.titanio7, T.titanio7 + 0.4);
  const rev = t < T.titanio7 ? u : 1;
  tiOver.visible = on7 && rev > 0.01;
  if (tiOver.visible) { tiOver.scale.x = Math.max(rev, 0.001); tiOver.position.x = SCAN.x - MAP_W / 2 + MAP_W * rev / 2; tiTex.repeat.x = Math.max(rev, 0.001); tiTex.offset.x = 0;
    tiOver.material.opacity = t > T.titanio7 ? 0.75 + 0.25 * Math.sin(t * 8) : 0.9; }
  if (on7) {
    const SXc = BX + 2.7;
    scient.pose(alive({ x: SXc, z: 0.2, face: t < T.titanio7 - 0.1 ? -0.7 : t < c[8] ? -0.4 : 0.1, squash: settle(t, T.falso8 + 0.05, 0.16) * breathe(t, 3), y: hop(t, T.titanio7, 0.14) + hop(t, T.falso8, 0.16),
      look: t < T.titanio7 ? V(scanHead.position.x, 1.5, SCAN.z) : t < c[8] ? CAM(SXc) : t < T.tintas - 0.1 ? V(SCAN.x, 2.5, SCAN.z) : CAM(SXc),
      handL: t < T.titanio7 ? V(SXc - 0.3, 1.1, 0.5) : talk(t, SXc, 0.2, -1, 4), wL: 0.8, handR: t > T.falso8 - 0.1 ? V(SXc + 0.28, 1.6, 0.3) : V(SXc + 0.3, 1.0, 0.4), wR: t > T.falso8 - 0.1 ? 1 : 0.4, blink: blinkAt(t, 1.6),
      ...moodAt(t, [[0, 'neutral'], [T.titanio7, 'surprised'], [c[8] + 0.4, 'neutral'], [T.desde, 'worried'], [T.falso8 - 0.05, 'surprised']]) }, t, 8));
    scient.head.getWorldPosition(head.sc);
  }
}

function poseSea(t) {
  const on = t >= c[9] - 0.3 && t < T.terranova + 0.1; ship.g.visible = on;
  const x = shipX(t);
  ship.g.position.set(x, -0.12 + 0.06 * Math.sin(t * 1.7), 0); ship.g.rotation.set(0.03 * Math.sin(t * 1.3), 0, 0.05 * Math.sin(t * 1.7 + 0.6));
  ship2.g.rotation.z = 0.04 * Math.sin(t * 1.5); ship2.g.position.y = -0.12 + 0.05 * Math.sin(t * 1.5 + 1);
  for (const s of [ship, ship2]) {
    const arr = s.sailGeo.attributes.position.array, b = s.sailBase, amp = 0.28 + 0.05 * Math.sin(t * 2.3);
    for (let i = 0; i < arr.length; i += 3) { const uu = (b[i] + 0.975) / 1.95, vv = (b[i + 1] + 0.85) / 1.7; arr[i + 2] = b[i + 2] + amp * Math.sin(PI * uu) * Math.sin(PI * vv) * (0.8 + 0.2 * vv) + 0.03 * Math.sin(t * 6 + uu * 6); }
    s.sailGeo.attributes.position.needsUpdate = true; s.sailGeo.computeVertexNormals();
    s.oars.forEach((o, i) => { o.rotation.z = 0.35 * Math.sin(t * 3 + i * 0.3); o.rotation.x = -0.5 + 0.2 * Math.cos(t * 3 + i * 0.3); });
  }
  vikBow.root.visible = vikRow.root.visible = on; if (!on) return;
  ship.g.updateMatrixWorld(true);
  const W = (lx, ly, lz) => ship.g.localToWorld(V(lx, ly, lz));
  vikBow.pose(alive({ x: -1.2, y: 0.55, z: 0.12, face: -0.75, squash: settle(t, T.llegaron, 0.14) * breathe(t),
    look: t < T.vikingos9 - 0.2 ? W(-3, 1.9, 0.5) : W(-0.8, 1.8, 8), handR: W(-1.85, 2.15 + 0.05 * Math.sin(t * 5), 0.4), wR: 1, handL: t > T.llegaron - 0.1 ? W(-1.2, 2.25, 0.5) : W(-1.45, 1.2, 0.4), wL: 0.9,
    blink: blinkAt(t, 0.9), ...moodAt(t, [[0, 'neutral'], [T.vikingos9, 'happy']]) }, t, 9));
  vikBow.root.position.y += hop(t, T.llegaron - 0.05, 0.14);
  vikBow.head.getWorldPosition(head.vb);
  const row = Math.sin(t * 3);
  vikRow.pose(alive({ x: 0.6, y: 0.22, z: 0.28, face: 0.5, crouch: 0.8, lean: 0.15 * row, squash: breathe(t, 2), look: W(0.4, 1.4, 8),
    handL: W(0.45 + 0.12 * row, 0.9, 0.5), handR: W(0.75 + 0.12 * row, 0.9, 0.5), wL: 1, wR: 1, blink: blinkAt(t, 1.7), ...moodAt(t, [[0, 'effort'], [T.llegaron, 'happy']]) }, t, 10));
}

function poseLand(t) {
  const on = t >= T.terranova - 0.1; vikLand.root.visible = on; mapT.visible = false; stampT.visible = false; if (!on) return;
  const VX = TX - 0.55;
  const mk = popIn(t, T.falso10 - 0.35, END + 3);
  mapT.visible = mk > 0.01; mapT.scale.setScalar(Math.max(mk, 0.001)); mapT.position.set(TX + 0.65, 1.55 + 0.04 * Math.sin(t * 2), 0.3); mapT.rotation.set(0, -0.15, 0.04 * Math.sin(t * 1.6));
  slam(stampT, t, T.falso10 + 0.05, END + 3, 1); if (stampT.visible) { stampT.position.set(TX + 0.68, 1.55, 0.33); stampT.rotation.z = -0.22; }
  const shrug = t > T.falsifico - 0.1;
  vikLand.pose(alive({ x: VX, z: 0.4, face: t < T.casas ? 0.25 : t < T.mil - 0.2 ? -0.5 : t < c[10] ? 0.2 : t < T.viaje ? 0.6 : 0.15, squash: settle(t, T.falsifico, 0.14) * breathe(t), y: hop(t, T.terranova + 0.1, 0.14) + hop(t, T.viaje, 0.1),
    look: t < T.casas ? CAM(VX) : t < T.mil - 0.2 ? V(TX + 1.2, 1.2, -2) : t < c[10] + 0.3 ? CAM(VX) : t < T.viaje - 0.1 ? mapT.position : t < T.falsifico - 0.2 ? V(TX + 6, 1.2, -7) : CAM(VX),
    handR: shrug ? V(VX + 0.42, 1.25, 0.6) : t < T.casas ? V(VX + 0.3, 1.75 + 0.08 * Math.sin(t * 9), 0.45) : t < T.mil - 0.2 ? V(VX + 0.5, 1.35, 0.1) : t < T.viaje ? V(VX + 0.45, 1.4, 0.5) : V(VX + 0.5, 1.4, 0.2), wR: 1,
    handL: shrug ? V(VX - 0.42, 1.25, 0.6) : talk(t, VX, 0.4, -1, 5), wL: shrug ? 1 : 0.6, blink: blinkAt(t, 0.4),
    ...moodAt(t, [[0, 'happy'], [T.mil, 'neutral'], [T.falso10, 'sly'], [T.viaje, 'happy'], [T.falsifico - 0.05, 'worried']]) }, t, 11));
  vikLand.head.getWorldPosition(head.vl);
}

// =====================================================================================
// CUADRO
// =====================================================================================
function frame(t) {
  poseYale(t); poseLibrary(t); poseDebate(t); poseLab(t); poseSea(t); poseLand(t);
  // Yale: mapa en el atril (f0), en las manos del millonario y volando (f4)
  if (t < c[2]) { mapY.visible = true; mapY.position.copy(EAS); mapY.scale.setScalar(1); mapY.rotation.set(0, 0, 0);
    const u = prog(t, T.escondido - 0.15, T.tinta1 + 0.5); tiY.visible = u > 0.001; tiTexY.repeat.x = Math.max(u, 0.001); tiTexY.offset.x = 0;
    tiY.scale.x = Math.max(u, 0.001); tiY.position.x = -MAP_W / 2 + MAP_W * u / 2; tiY.material.opacity = 0.9 + 0.1 * Math.sin(t * 9);
    mapY.material.color.setScalar(1 - 0.8 * prog(t, T.engano - 0.1, T.escondido + 0.1));                                // el pergamino se oscurece para que la tinta brille
    tiY2.visible = tiY.visible; tiY2.scale.x = tiY.scale.x; tiY2.position.x = tiY.position.x; tiY2.material.opacity = 0.8; }
  else if (t >= c[4] && t < c[5]) {
    mapY.visible = true;
    if (t < T.regala + 0.05) { million.hand(0, hv); million.hand(1, hv2); mapY.position.copy(hv).add(hv2).multiplyScalar(0.5).add(V(0, -0.04, 0.05)); mapY.scale.setScalar(0.42); mapY.rotation.set(-0.2, -0.3, 0); }
    else { const u = prog(t, T.regala + 0.05, T.regala + 0.75); million.hand(0, hv); million.hand(1, hv2); tmp.copy(hv).add(hv2).multiplyScalar(0.5).add(V(0, -0.04, 0.05));
      mapY.position.copy(tmp).lerp(EAS, u); mapY.position.y += 0.5 * Math.sin(PI * u); mapY.scale.setScalar(lerp(0.42, 1, u)); mapY.rotation.set(-0.2 * (1 - u), -0.3 * (1 - u), 0.6 * Math.sin(PI * u)); }
  } else mapY.visible = false;
  if (t >= c[2]) { mapY.material.color.setScalar(1); tiY.visible = tiY2.visible = false; }
  slam(stampY, t, T.falso + 0.05, c[1] + 0.45, 1); if (stampY.visible) { stampY.position.set(EAS.x, EAS.y, EAS.z + 0.03); stampY.rotation.z = -0.2; }
  slam(stampB, t, T.falso8 + 0.05, c[9], 1); if (stampB.visible) { stampB.position.set(SCAN.x, SCAN.y, SCAN.z + 0.04); stampB.rotation.z = -0.2; }
  spot.material.opacity = t >= c[4] && t < T.presenta - 0.1 ? 0.25 : 0.85 + 0.1 * Math.sin(t * 3);
  spotL.intensity = t >= c[4] && t < T.presenta - 0.1 ? 1.5 : 5;
  sconces.forEach((s, i) => { s.material.opacity = 0.5 + 0.06 * Math.sin(t * 9 + i); });
  flames.forEach(f => { const fl = 0.9 + 0.08 * Math.sin(t * 13 + f.k) + 0.05 * Math.sin(t * 23 + f.k * 2); f.gl.material.opacity = (f.pl ? 0.5 : 0.3) * fl; if (f.pl) f.pl.intensity = f.base * fl; });
  stars.forEach(s => s.scale.setScalar(0.7 + 0.3 * Math.sin(t * 3 + s.userData.tw)));
  // calendario del debate
  const dwc = debateWin(t);
  if (dwc) { const c6 = dwc[0], yy = Math.round(lerp(1974, 2020, prog(t, dwc[4], dwc[5]))); drawCal(yy); calPage.visible = true; const fr = ((t - c6) * 3) % 1; calPage.rotation.x = -fr * 1.2; calPage.position.y = 2.35 + 0.2 * fr; calPage.material.opacity = 1 - fr; }
  else { calPage.visible = false; drawCal(1974); }
  // laboratorio
  tubesL.forEach((m, i) => { m.material.opacity = 0.35 + 0.05 * Math.sin(t * 11 + i); });
  flasks.forEach(f => { const u = (t * 0.9 + f.k) % 1; f.bub.position.set(0.02 * Math.sin(t * 5 + f.k), 0.06 + 0.2 * u, 0); f.bub.scale.setScalar(1 - 0.6 * u); });
  poseAtom(atomS, t, t >= c[5] && t < c[6] ? popIn(t, T.titanio5 - 0.1, c[6]) : 0, BX - 0.45, 2.15, -0.35);
  poseAtom(atomB, t, t >= c[8] && t < c[9] ? popIn(t, c[8] + 0.05, T.falso8 - 0.1) : 0, SCAN.x, 2.55, SCAN.z + 0.2);
  // mar
  waveArcs.forEach(w => { w.m.position.y = 0.03 + 0.04 * Math.sin(t * 2.5 + w.k); w.m.position.x = w.x0 + 0.25 * Math.sin(t * 0.8 + w.k); w.m.scale.setScalar(0.85 + 0.15 * Math.sin(t * 2 + w.k)); });
  seaTex.offset.set(t * 0.03, t * 0.012);
  auroras.forEach(a => { const arr = a.m.geometry.attributes.position.array, b = a.base;
    for (let i = 0; i < arr.length; i += 3) { const x = b[i]; arr[i + 2] = b[i + 2] + 2.2 * Math.sin(x * 0.25 + t * 0.7 + a.kk); arr[i + 1] = b[i + 1] + 0.5 * Math.sin(x * 0.4 - t * 0.9 + a.kk); }
    a.m.geometry.attributes.position.needsUpdate = true; a.m.material.opacity = 0.7 + 0.2 * Math.sin(t * 1.1 + a.kk); });
  seaLight.intensity = 3 + Math.sin(t * 1.1);
  // humo de las casas
  smokes.forEach(s => s.pool.forEach((m, i) => { const u = ((t * 0.35 + i / s.pool.length + s.k * 0.13) % 1); m.position.set(s.x + 0.4 * u + 0.08 * Math.sin(t * 2 + i), s.y + 1.6 * u, s.z); m.scale.setScalar(0.5 + 1.4 * u); m.material.opacity = 0.55 * (1 - u) * Math.min(1, u * 5); }));

  // signos
  k.glyphAt(bang, t < c[1] ? head.cu : t < c[9] ? head.sc : head.vl, 0.05, 0.62, (t < c[1] ? popIn(t, T.falso - 0.05, c[1]) : 0) + (t >= c[7] && t < c[8] ? popIn(t, T.titanio7, c[8]) : 0) + (t >= c[8] && t < c[9] ? popIn(t, T.falso8, c[9]) : 0), 0.1 * Math.sin(t * 8));
  const qAt = t < c[6] ? head.ch : head.vl;
  const qOn = (t >= c[5] && t < c[6] ? popIn(t, T.algo - 0.1, T.titanio5 - 0.1) : 0) + (t >= c[10] ? popIn(t, T.falsifico, END + 3) : 0);
  qMarks.forEach((m, i) => k.glyphAt(m, qAt, [-0.42, 0, 0.42][i], 0.45 + [0, 0.16, 0][i] + 0.04 * Math.sin(t * 5 + i), Math.max(qOn, 0), 0.15 * Math.sin(t * 4 + i)));
  sparks.forEach((m, i) => { const on = t >= c[3] && t < c[4] ? popIn(t, T.isla, c[4]) : 0;
    tmp.set(LEAS.x + [-0.75, 0.75, -0.7, 0.72, -0.2, 0.3][i], LEAS.y + [0.5, 0.45, -0.4, -0.38, 0.6, 0.62][i], LEAS.z + 0.1); k.glyphAt(m, tmp, 0, 0, on * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
  tiSparks.forEach((m, i) => { const on = t >= c[7] && t < c[9] ? popIn(t, T.titanio7, c[9]) : 0; const pts = [[0.1, 0.3], [0.24, 0.5], [0.36, 0.1], [0.62, 0.3], [0.8, 0.45], [0.9, 0.7]];
    tmp.set(SCAN.x + (pts[i][0] - 0.5) * MAP_W, SCAN.y + (0.5 - pts[i][1]) * MAP_H, SCAN.z - 0.2); k.glyphAt(m, tmp, 0, 0, on * (0.5 + 0.5 * Math.sin(t * 10 + i * 2)), t * 3 + i); });
  dollars.forEach((m, i) => { const on = t >= c[4] && t < c[5] ? popIn(t, T.compra - 0.05, T.regala) : 0, u = (t * 0.8 + i / 3) % 1; k.glyphAt(m, head.mi, [-0.35, 0, 0.35][i], 0.4 + 0.4 * u, on * Math.sin(PI * u), 0.2 * Math.sin(t * 4 + i)); });
  puffA(t, T.regala + 0.75, EAS.x, EAS.z + 0.3, 1, 1.0); puffB(t, c[9] - 0.2, shipX(t) - 1.7, 0.6, -1, 0.1); puffC(t, T.terranova + 0.35, TX - 0.55, 0.5, 1);
  // salpicadura continua en la proa
  if (t >= c[9] && t < T.terranova) puffB(t, c[9] + Math.floor((t - c[9]) / 0.6) * 0.6, shipX(t) - 1.7, 0.5, -1, 0.05);
}

// =====================================================================================
// CÁMARA
// =====================================================================================
const sxAt = t => shipX(t);
k.shots([
  { t: 0, pos: [YX - 0.1, 2.6, 9.3], look: [YX - 0.1, 1.4, 0] },                             // general: curador + mapa + 4 cámaras con flash
  { t: 1.35, pos: [CUX + 0.25, 1.5, 3.1], look: [CUX + 0.15, 1.42, 0.1] },                   // primer plano del curador
  { t: 2.6, pos: [EAS.x + 0.1, 1.62, 2.0], look: [EAS.x + 0.1, 1.55, EAS.z] },               // detalle del mapa
  { t: T.colon - 0.3, pos: [EAS.x - 1.0, 0.5, 2.9], look: [EAS.x, 1.75, EAS.z] },            // contrapicado
  { t: T.falso - 0.2, pos: [EAS.x, 1.58, 2.3], look: [EAS.x, 1.55, EAS.z] },                 // el sello FALSO
  { t: T.raro1 - 0.9, pos: [YX + 0.2, 1.7, 5.0], look: [YX - 0.45, 1.4, 0] },                // "no es lo más raro": curador preocupado
  { t: T.engano - 0.3, pos: [EAS.x, 1.55, 1.55], look: [EAS.x, 1.55, EAS.z] },               // la tinta se enciende
  { t: c[2], pos: [DX, 2.0, 5.4], look: [DX, 1.6, 0.2], cut: true },                         // debate (de pasada)
  { t: T.expertos2 - 0.1, pos: [DX - 0.35, 1.7, 3.8], look: [DX - 0.35, 1.6, 0.3] },
  { t: T.autentico2 - 0.3, pos: [DX, 1.8, 6.2], look: [DX, 1.55, 0.3] },
  { t: c[3], pos: [LX + 0.0, 1.75, 4.6], look: [LX - 0.1, 1.2, 0], cut: true },
  { t: T.cincuenta - 0.1, pos: [LX - 0.55, 1.55, 4.8], look: [LX - 0.55, 1.15, 0.4] },
  { t: T.mapa3 + 0.45, pos: [LX + 0.35, 1.7, 5.0], look: [LX + 0.35, 1.45, -0.2], glide: true },
  { t: T.siglo - 0.2, pos: [LEAS.x - 0.15, 1.55, 1.9], look: [LEAS.x - 0.15, 1.5, LEAS.z] },
  { t: T.isla - 0.2, pos: [LEAS.x - 0.47, 1.6, 1.5], look: [LEAS.x - 0.47, 1.58, LEAS.z] },
  { t: T.vinlanda - 0.1, pos: [LX + 0.55, 1.6, 3.3], look: [LX + 0.55, 1.45, -0.1] },
  { t: c[4], pos: [YX + 1.6, 1.65, 4.4], look: [YX + 1.6, 1.3, 0], cut: true },
  { t: T.compra - 0.15, pos: [MIX + 0.15, 1.5, 3.0], look: [MIX + 0.05, 1.4, 0.15] },
  { t: T.regala - 0.05, pos: [YX + 0.45, 1.75, 4.6], look: [YX + 0.45, 1.45, -0.2] },
  { t: T.presenta - 0.15, pos: [YX + 0.1, 2.25, 7.8], look: [YX + 0.0, 1.5, -0.4] },
  { t: T.colon4 - 0.45, pos: [CUX + 0.1, 1.45, 2.05], look: [CUX + 0.1, 1.38, 0.1] },
  { t: c[5], pos: [BX - 0.1, 1.75, 4.1], look: [BX - 0.1, 1.3, -0.2], cut: true },
  { t: T.quimico - 0.15, pos: [BX - 0.15, 1.45, 3.4], look: [BX - 0.15, 1.25, -0.1] },
  { t: T.algo - 0.15, pos: [BX + 0.18, 1.45, 1.95], look: [BX + 0.18, 1.38, 0.1] },
  { t: T.titanio5 - 0.25, pos: [BX + 0.05, 1.95, 4.4], look: [BX + 0.0, 1.75, -0.3] },
  { t: c[6], pos: [DX, 1.65, 4.1], look: [DX, 1.35, 0.2], cut: true },
  { t: T.desde6 - 0.1, pos: [DX, 2.2, 1.6], look: [DX, 2.25, -1.9] },
  { t: T.pelean + 0.2, pos: [DX, 1.5, 5.2], look: [DX, 1.3, 0.4] },
  { t: T.autentico - 0.2, pos: [DX - 0.45, 1.7, 4.2], look: [DX - 0.45, 1.65, 0.3] },
  { t: T.otros - 0.1, pos: [DX, 1.75, 4.8], look: [DX, 1.55, 0.3] },
  { t: T.estafa - 0.25, pos: [DX + 0.45, 1.7, 4.2], look: [DX + 0.45, 1.65, 0.3] },
  { t: c[7], pos: [BX + 2.0, 1.8, 6.4], look: [BX + 2.0, 1.45, -0.5], cut: true },
  { t: T.escanea - 0.15, pos: [SCAN.x - 0.45, 1.55, 1.5], look: [SCAN.x - 0.45, 1.5, SCAN.z] },
  { t: T.titanio7 - 0.2, pos: [SCAN.x + 0.45, 1.55, 1.5], look: [SCAN.x + 0.45, 1.5, SCAN.z], glide: true },
  { t: T.dibujo - 0.35, pos: [SCAN.x + 0.3, 1.65, 3.0], look: [SCAN.x + 0.3, 1.55, SCAN.z] },
  { t: c[8], pos: [SCAN.x, 2.35, 2.8], look: [SCAN.x, 2.45, SCAN.z] },
  { t: T.tintas - 0.1, pos: [BX + 2.7, 1.45, 2.05], look: [BX + 2.7, 1.38, 0.2] },
  { t: T.veinte - 0.5, pos: [SCAN.x + 0.55, 1.95, 6.0], look: [SCAN.x + 0.55, 1.8, -0.6] },
  { t: T.falso8 - 0.25, pos: [SCAN.x, 1.52, 2.15], look: [SCAN.x, 1.5, SCAN.z] },
  { t: c[9], pos: [SH0 - 0.1, 2.4, 7.8], look: [SH0 - 0.3, 1.6, 0], cut: true },
  { t: T.vikingos9 - 0.15, pos: [sxAt(T.vikingos9) - 1.0, 2.05, 2.6], look: [sxAt(T.vikingos9) - 1.15, 1.9, 0], glide: true },
  { t: T.llegaron - 0.15, pos: [sxAt(T.llegaron) + 0.2, 2.6, 5.6], look: [sxAt(T.llegaron) - 0.2, 2.3, -2], glide: false },
  { t: T.terranova - 0.05, pos: [TX + 0.2, 2.3, 8.2], look: [TX + 0.2, 1.4, -1.5], cut: true },
  { t: T.casas - 0.15, pos: [TX + 0.2, 1.55, 4.0], look: [TX + 0.2, 1.05, -2.0] },
  { t: T.mil - 0.3, pos: [TX - 0.45, 1.45, 2.2], look: [TX - 0.45, 1.4, 0.4] },
  { t: c[10], pos: [TX + 0.05, 1.6, 6.8], look: [TX + 0.05, 1.45, 0.3] },
  { t: T.viaje - 0.2, pos: [TX + 2.2, 2.0, 6.0], look: [TX + 3.4, 1.0, -4.0] },
  { t: T.falsifico - 0.25, pos: [TX - 0.4, 1.6, 3.4], look: [TX - 0.4, 1.5, 0.4] },
  { t: T.nadie - 0.2, pos: [TX + 0.2, 2.4, 7.2], look: [TX + 0.2, 1.6, -1] },
]);
k.follow(t => t < c[2] ? head.cu : t < c[3] ? head.ea : t < c[4] ? head.li : t < c[5] ? head.mi : t < c[6] ? head.ch : t < c[7] ? head.ea : t < c[9] ? head.sc : t < T.terranova ? head.vb : head.vl);

// =====================================================================================
// CARTELES
// =====================================================================================
const above = (v, dy) => () => tmp2.copy(v).setY(v.y + dy);
tag({ text: 'Yale, 1965', big: true, off: BIG, from: -0.5, to: 2.0 }).el.style.fontSize = '112px';   // visible desde el cuadro 0 (sin fundido de entrada)
tag({ text: '¿Antes que Colón?', big: true, off: BIG, from: 2.1, to: T.falso - 0.3 });
tag({ text: '¿Lo más raro?', big: true, off: BIG, from: T.raro1 - 0.5, to: T.engano - 0.05 });
tag({ text: 'El engaño', big: true, off: BIG, from: T.engano, to: T.escondido + 0.35 });
tag({ text: 'En la tinta', big: true, off: BIG, from: T.escondido + 0.4, to: c[2] - 0.1 });
tag({ text: 'Décadas', big: true, off: BIG, from: T.decadas2 - 0.05, to: T.autentico2 - 0.45 });
tag({ text: 'Años 50', big: true, off: BIG, from: T.cincuenta - 0.1, to: T.mapa3 - 0.1 });
tag({ text: 'Manuscrito medieval', at: () => tmp2.copy(BOOK).setY(BOOK.y + 0.1), off: [120, -330], from: T.empezo + 0.1, to: T.mapa3 + 0.1 });
tag({ text: '¿Siglo XV?', big: true, off: BIG, from: T.siglo - 0.1, to: T.isla - 0.2 });
tag({ text: 'Vinlanda', big: true, off: BIG, from: T.vinlanda - 0.1, to: c[4] + 0.3 });
tag({ text: '= parte de América', at: () => mapUV(mapL, ...MREG.vin, tmp2), off: [140, 330], from: T.isla, to: c[4] + 0.3 });
tag({ text: 'Un millonario', at: above(head.mi, 0.45), off: [-120, -200], from: T.millonario + 0.2, to: T.regala - 0.1 });
tag({ text: 'Regalo a Yale', big: true, off: BIG, from: T.regala, to: T.presenta - 0.1 });
tag({ text: 'Octubre de 1965', big: true, off: BIG, from: T.presenta, to: c[5] });
tag({ text: 'Años 70', big: true, off: BIG, from: c[5] + 0.1, to: T.quimico - 0.1 });
tag({ text: 'Un químico', at: above(head.ch, 0.4), off: [-150, -190], from: T.quimico, to: T.algo - 0.2 });
tag({ text: 'TITANIO', big: true, off: BIG, from: T.titanio5, to: c[6] });
tag({ text: 'Décadas de pelea', big: true, off: BIG, from: T.desde6 - 0.05, to: T.autentico - 0.25 });
tag({ text: '2021', big: true, off: BIG, from: c[7] + 0.1, to: T.escanea - 0.2 });
tag({ text: 'Escáner de rayos X', at: () => tmp2.set(scanHead.position.x, 2.05, SCAN.z + 0.2), off: [0, -230], from: T.escanea, to: T.titanio7 - 0.15 });
tag({ text: 'Titanio en todo', big: true, off: BIG, from: T.titanio7, to: c[8] });
tag({ text: 'Anatasa', at: () => tmp2.set(SCAN.x - 0.25, 2.3, SCAN.z), off: [-170, 260], from: T.compuesto, to: T.tintas - 0.1 });
tag({ text: 'Se usa desde 1920', big: true, off: BIG, from: T.desde - 0.1, to: T.falso8 - 0.2 });
tag({ text: '¡Sí llegaron!', big: true, off: BIG, from: T.llegaron, to: T.terranova - 0.05 });
tag({ text: 'Terranova, Canadá', big: true, off: BIG, from: T.terranova + 0.1, to: T.mil - 0.35 });
tag({ text: "L'Anse aux Meadows", at: () => tmp2.set(TX + 1.6, 1.9, -2.9), off: [-60, -280], from: T.casas, to: T.mil - 0.35 });
tag({ text: 'Unos 1.000 años', big: true, off: BIG, from: T.mil - 0.25, to: c[10] });
tag({ text: 'Mapa: FALSO', big: true, off: BIG, from: T.falso10, to: T.viaje - 0.25 });
tag({ text: 'Viaje: REAL', big: true, off: BIG, from: T.viaje - 0.15, to: T.falsifico - 0.25 });
tag({ text: '¿Quién fue?', big: true, off: BIG, from: T.falsifico, to: END + 1 });

// =====================================================================================
// SONIDOS
// =====================================================================================
sfx(0, 'boom', 0.5);
for (const tf of FLASH) sfx(tf, 'tap', 0.35);
sfx(T.falso, 'riser_to', 0.9); sfx(T.falso + 0.05, 'thud', 0.8); sfx(T.falso + 0.05, 'boom', 0.45);
sfx(T.escondido - 0.15, 'hiss', 0.3); sfx(T.empezo, 'tap', 0.5); sfx(T.cincuenta, 'whoosh', 0.5);
sfx(T.vinlanda - 0.1, 'riser_to', 0.8); sfx(T.vinlanda - 0.1, 'boom', 0.4);
sfx(T.regala + 0.05, 'whoosh', 0.7); sfx(T.regala + 0.75, 'thud', 0.5);
sfx(T.titanio5 - 0.1, 'riser_to', 0.9); sfx(T.titanio5 - 0.1, 'boom', 0.45);
sfx(T.escanea - 0.1, 'drill', 0.25);
sfx(T.titanio7, 'riser_to', 0.9); sfx(T.titanio7, 'boom', 0.45);
sfx(T.voz8, 'riser_to', 1); sfx(T.falso8 + 0.05, 'thud', 0.9); sfx(T.falso8 + 0.05, 'boom', 0.55);
sfx(c[9] + 0.1, 'splash', 0.5);
sfx(T.falso10 + 0.05, 'thud', 0.6);
sfx(T.nadie, 'riser_to', 1); sfx(T.nadie, 'boom', 0.6);

k.run(frame);
