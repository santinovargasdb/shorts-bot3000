// Episodio (misterios): el Hombre de Somerton (Adelaida, 1948). Decorados lado a lado en x:
//   0 PLAYA (muro, casas, amanecer)   40 MORGUE (ropa sin etiquetas, autopsia)   80 DESPACHO (papelito + libro)
//   120 CÓDIGO (la contratapa en un atril, la teoría del espía)   160 LABORATORIO 2022 (ADN, máscara de yeso)
// Paleta de amanecer frío. El hombre muerto va "acostado" dentro de un grupo rotado (no se toca lib/).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, windowPic, lamp } from '/lib/decor.js';

const k = await setup('somerton', { sky: [[0, '#171c4a'], [0.45, '#4d4580'], [0.8, '#c98a86'], [1, '#f2c08a']], light: { ambient: 1.5, sun: 1.5 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xffe2c8);
const BX = 0, MX = 40, DX = 80, KX = 120, LX = 160;

// ---------------- tiempos ----------------
const T = {
  playa: at('playa'), nadie: at('nadie'), docs: at('documentos', c[2]), arranc: at('arrancaron', c[1]), etiq: at('etiquetas', c[1]), codigo1: at('codigo', c[1]), esconde: at('esconde', c[1]), nadieP: at('nadie', c[1]), raro: at('raro', c[5]),
  autopsia: at('autopsia', c[2]), veneno: at('veneno', c[2]), enven: at('envenenaron', c[2]),
  meses: at('meses', c[3]), bolsillo: at('bolsillo', c[3]), escond: at('escondido', c[3]), papelito: at('papelito', c[3]), dice: at('dice', c[3]), tamam: at('tamam', c[3]),
  persa: at('persa', c[4]), termin: at('terminado', c[4]), arranc2: at('arrancaron', c[4]), ultima: at('ultima', c[4]), libro: at('libro', c[4]), rub: at('rubaiyat', c[4]),
  policia: at('policia', c[5]), alguien: at('alguien', c[5]), encuentra: at('encuentra', c[5]), rota: at('rota', c[5]), encaja: at('encaja', c[5]), justo: at('justo', c[5]),
  contra: at('contratapa', c[6]), cinco: at('cinco', c[6]), mayus: at('mayusculas', c[6]), parece: at('parece', c[6]), nadie2: at('nadie', c[6]), desc: at('descifrarlo', c[6]),
  espia: at('espia', c[7]), guerra: at('guerra', c[7]), teoria: at('teoria', c[7]), nunca: at('nunca', c[7]),
  anio: at('veintidos', c[8]), invest: at('investigadores', c[8]), adn: at('adn', c[8]), pelo: at('pelo', c[8]), yeso: at('yeso', c[8]),
  dicen: at('dicen', c[9]), carl: at('carl', c[9]), webb: at('webb', c[9]), ing: at('ingeniero', c[9]), melb: at('melbourne', c[9]), pero: at('pero', c[9]), conf: at('confirmo', c[9]),
  hoy: at('hoy', c[10]), nadie3: at('nadie', c[10]), murio: at('murio', c[10]), cod2: at('codigo', c[10]),
};
function signFit(text, w, h, { bg = '#efe0b8', fg = '#3a2a1e' } = {}) {
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = Math.round(640 * h / w); const g = cv.getContext('2d');
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = bg; g.fillRect(10, 10, cv.width - 20, cv.height - 20);
  let size = cv.height * 0.5; g.font = `800 ${size}px Montserrat`; const mw = g.measureText(text).width; if (mw > cv.width - 70) { size *= (cv.width - 70) / mw; g.font = `800 ${size}px Montserrat`; }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cv.width / 2, cv.height / 2 + size * 0.04);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}
const POCKET = V(DX - 1.0, 1.2, 0.4);
const toCam = (x, y = 1.35) => V(x, y, 3.2);

// ---------------- piezas comunes ----------------
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { cv, t }; }
const glowTex = cvTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }).t;
function glowMesh(color, size, op = 0.6) { return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); }
function groundTex(draw, w, h, rx, ry) { const { t } = cvTex(512, 512, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const puffA = k.puffs(5), puffB = k.puffs(5), puffC = k.puffs(5);
const qMarks = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.42));
const bang = k.glyph('!', '#ffd23a', 0.5), okMark = k.glyph('✓', '#59c36a', 0.6), xMark = k.glyph('✗', '#ff4a4a', 0.6);
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.26));
const letters = 'WMITABOLQRG'.split('').map(ch => k.glyph(ch, '#e9dcc0', 0.3));

// ---------------- personajes ----------------
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
const manLy = mk({ shirt: 0x8a6a4a, hair: 0xc98a3a, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 });
const lying = new THREE.Group(); scene.add(lying); lying.add(manLy.root);
const wife = mk({ shirt: 0xd9507a, hair: 0x5a3a22, detail: ['collar', 'buttons'], trim: 0xf4f1e8 });
const husband = mk({ shirt: 0x3f6ea8, hair: 0x2b2118, hat: { type: 'bowler', color: 0x3a2a1e, band: 0x15171c }, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 });
const detective = mk({ shirt: 0x4a5a6a, hair: 0x2b2118, hat: { type: 'fedora', color: 0x6a6258, band: 0x23262d }, mustache: true, detail: ['collar', 'tie', 'badge', 'belt'], trim: 0xf4f1e8 });
const doctor = mk({ shirt: 0xf4f1e8, hair: 0x9aa0a8, detail: ['collar', 'buttons'], trim: 0xdfe3ea });
const civil = mk({ shirt: 0x5f7a5a, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x4a3222, band: 0x15171c }, detail: ['collar', 'buttons', 'belt'], trim: 0xf4f1e8 });
const cracker = mk({ shirt: 0x6a8fd0, hair: 0x23262d, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 });
const cracker2 = mk({ shirt: 0xb5654a, hair: 0x7a4a2a, detail: ['collar', 'buttons'], trim: 0xf4f1e8 });
const spy = mk({ shirt: 0x3a3f4d, hair: 0x15171c, hat: { type: 'fedora', color: 0x23262d, band: 0x6a6258 }, mustache: true, detail: ['collar', 'belt', 'buttons'], trim: 0x6a6258 });
const sci1 = mk({ shirt: 0xf4f1e8, hair: 0x6b4a2a, detail: ['collar', 'buttons'], trim: 0xdfe3ea });
const sci2 = mk({ shirt: 0x3f8f6b, hair: 0xe0b050, detail: ['collar', 'buttons'], trim: 0xf4f1e8 });
const cop = mk({ shirt: 0x2f4a8a, hair: 0x1b2440, hat: { type: 'kepi', color: 0x1b2440 }, detail: ['buttons', 'badge', 'belt'] });
const ALL = [wife, husband, detective, doctor, civil, cracker, cracker2, spy, sci1, sci2, cop];
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const hv = V(0, 0, 0), hv2 = V(0, 0, 0), tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const head = { dr: V(0, 0, 0), sp: V(0, 0, 0), ci: V(0, 0, 0), dt: V(0, 0, 0), s1: V(0, 0, 0), cp: V(0, 0, 0), cr: V(0, 0, 0), w: V(0, 0, 0) };

// =====================================================================================
// PLAYA (x = 0): muro, casas dormidas, farol, sol bajo
// =====================================================================================
surface(scene, groundTex((g, W) => { g.fillStyle = '#c9b48a'; g.fillRect(0, 0, W, W); for (let i = 0; i < 900; i++) { g.fillStyle = i % 3 ? '#b59c70' : '#dcc9a0'; g.fillRect(rnd() * W, rnd() * W, 3 + rnd() * 3, 2 + rnd() * 2); } for (let i = 0; i < 7; i++) { g.strokeStyle = '#b59c70'; g.lineWidth = 3; g.beginPath(); const y = rnd() * W; g.moveTo(0, y); g.bezierCurveTo(130, y - 14, 300, y + 16, W, y); g.stroke(); } }, 0, 0, 7, 5), 36, 24, BX + 2, 0.001, 0, true);
k.plane(scene, 0x2c2a52, 60, 6, BX, 3, -16);
{ const sun = new THREE.Mesh(new THREE.CircleGeometry(1.2, 30), basic(0xffe2a8)); sun.position.set(BX - 3.5, 2.4, -15); scene.add(sun); const gl = glowMesh(0xffb070, 9, 0.5); gl.position.set(BX - 3.5, 2.4, -14.9); scene.add(gl); }
for (const [x, s, y] of [[-2, 1.3, 7], [3.5, 1, 8.2], [-7, 1.1, 8], [8, 1.2, 7.4]]) k.cloud(BX + x, y, -12, s);
k.birds([[BX, 6.2, 0], [BX, 5.4, 6], [BX, 7, 10]]);
// casas y muro
facade(scene, BX - 6.2, BX - 3.6, 3.4, -7, { wall: '#d8b8a0', shutter: '#3f6ea8', seed: 11 }); facade(scene, BX - 3.6, BX - 1.4, 2.9, -7, { wall: '#e9d2a8', shutter: '#a8504a', awning: '#3f8f6b', seed: 12 });
facade(scene, BX - 1.4, BX + 1.8, 3.6, -7, { wall: '#c8b4d4', shutter: '#4f8f6b', seed: 13 }); facade(scene, BX + 1.8, BX + 4.4, 3.0, -7, { wall: '#e8c8a8', shutter: '#3f6ea8', awning: '#c8443a', seed: 14 }); facade(scene, BX + 4.4, BX + 7.2, 3.3, -7, { wall: '#d4d8b8', seed: 15 });
const wallTex = groundTex((g, W) => { g.fillStyle = '#b9ab8e'; g.fillRect(0, 0, W, W); g.strokeStyle = '#6f6350'; g.lineWidth = 5; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(0, j * 128); g.lineTo(W, j * 128); g.stroke(); for (let i = 0; i < 4; i++) { const x = i * 128 + (j % 2 ? 64 : 0); g.beginPath(); g.moveTo(x, j * 128); g.lineTo(x, j * 128 + 128); g.stroke(); } } for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(80,70,50,.18)'; g.fillRect(rnd() * W, rnd() * W, 6, 4); } }, 0, 0, 12, 1.2);
surface(scene, wallTex, 36, 1.3, BX + 2, 0.65, -2.45);
block(scene, 0x7d7058, BX - 16, BX + 20, 1.3, 1.42, -2.3, -2.7, 0.02);
for (let x = -6; x <= 8; x += 2.2) block(scene, 0x8a7c62, BX + x - 0.12, BX + x + 0.12, 0, 1.3, -2.3, -2.5, 0.014);
lamp(scene, BX + 2.6, -3.0); lamp(scene, BX - 3.8, -3.2);
k.tree(BX - 5.2, -4.2, { h: 3.2, leaf: 0x4a7a56 }); k.tree(BX + 6, -4.6, { h: 3, leaf: 0x56865a });
// hombre acostado contra el muro
const MAN_X = BX + 1.75, MAN_Z = -0.95;
lying.position.set(MAN_X, 0.27, MAN_Z); lying.rotation.set(0, -0.6, PI / 2 - 0.05);
const cig = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.11, 8), flat(0xf4f1e8)), 0.006); cig.rotation.z = 0.5; scene.add(cig);
const ember = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), basic(0xff7a22)); scene.add(ember);
// espuma / olas y granos de arena que vuelan (vida de fondo)
const gust = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.018, 8), new THREE.MeshBasicMaterial({ color: 0xe9d6a8, transparent: true, opacity: 0.8 })); m.userData.off = i / 10; scene.add(m); return m; });
const gulls = [0, 1].map(() => { const g = new THREE.Group(); scene.add(g); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.045), INK); w.geometry.translate(s * 0.14, 0, 0); g.add(w); } return g; });
const wet = k.plane(scene, new THREE.MeshBasicMaterial({ color: 0x6a5a48, transparent: true, opacity: 0.5, depthWrite: false }), 44, 7, BX + 2, 0.004, 8.2, true);
const foam = k.plane(scene, new THREE.MeshBasicMaterial({ color: 0xf4f1e8, transparent: true, opacity: 0.75, depthWrite: false }), 44, 0.22, BX + 2, 0.006, 5, true);
const foam2 = k.plane(scene, new THREE.MeshBasicMaterial({ color: 0xf4f1e8, transparent: true, opacity: 0.45, depthWrite: false }), 44, 0.12, BX + 2, 0.006, 6.2, true);
// huellas que llegan hasta el cuerpo, conchas, rocas y pasto de duna: nada de arena vacía
for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.16, 10), new THREE.MeshBasicMaterial({ color: 0x7a6540, transparent: true, opacity: 0.85 })); f.rotation.x = -PI / 2; f.scale.set(0.6, 1.4, 1); const u = i / 13; f.position.set(BX + lerp(7.4, 2.3, u) + (i % 2 ? 0.14 : -0.14), 0.012, lerp(3.2, -0.8, u)); f.rotation.z = -0.6; scene.add(f); }
for (const [x, z, s] of [[-2.6, 0.8, 0.2], [5.6, -0.8, 0.2], [7.2, 0.9, 0.16], [-4, 0.6, 0.22], [3.9, -0.9, 0.14]]) { const r = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), flat(0x8a8272)), 0.014); r.position.set(BX + x, s * 0.5, z); r.scale.y = 0.7; scene.add(r); }
for (const [x, z] of [[-2.2, -1.6], [4.0, -1.7], [6.6, -1.5], [-4.2, -1.5]]) for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.4 + 0.1 * (i % 3)), new THREE.MeshBasicMaterial({ color: 0x6a9a58, side: THREE.DoubleSide })); b.position.set(BX + x + (i - 2) * 0.06, 0.22, z); b.rotation.z = (i - 2) * 0.22; scene.add(b); }

// =====================================================================================
// MORGUE (x = 40): ropa sin etiquetas, mesa de autopsia
// =====================================================================================
surface(scene, tex.tiles({ base: '#8da6a0', line: '#5f7a74', n: 4 }, 8, 6), 30, 24, MX, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#b9d3cc', line: '#7f9c94', n: 6, seed: 3 }, 10, 3), 30, 10, MX, 5, -2.5);
block(scene, 0x4f6a64, MX - 15, MX + 15, 0, 0.35, -2.4, -2.6, 0.015);
windowPic(scene, 0.9, 1.3, MX - 2.6, 2.6, -2.45, { sky: '#e8a888', curtain: '#5f7a74' });
{ const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4), new THREE.MeshBasicMaterial({ color: 0xffd9b0, transparent: true, opacity: 0.13, depthWrite: false })); ray.position.set(MX - 1.9, 1.5, -1.2); ray.rotation.z = -0.55; scene.add(ray); }
// mesa de acero con el cuerpo tapado
const TB = MX - 0.35;
block(scene, 0xb8c0c8, TB - 0.85, TB + 0.85, 0.78, 0.86, 0.6, -0.5); for (const [x, z] of [[-0.75, 0.5], [0.75, 0.5], [-0.75, -0.4], [0.75, -0.4]]) block(scene, 0x8a929c, TB + x - 0.04, TB + x + 0.04, 0, 0.78, z + 0.04, z - 0.04, 0.012);
block(scene, 0xf4f1e8, TB - 0.7, TB + 0.7, 0.86, 1.02, 0.42, -0.32, 0.016);
{ const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), flat(0xf6d2ae)), 0.016); h.position.set(TB - 0.82, 1.1, 0.05); scene.add(h); const hr = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 8, 0, PI * 2, 0, 1.0), flat(0xc98a3a)), 0.014); hr.position.set(TB - 0.82, 1.12, 0.04); scene.add(hr);
  for (const f of [-0.06, 0.06]) block(scene, 0xf4f1e8, TB + 0.72, TB + 0.9, 0.9, 1.08, 0.2 + f * 2, 0.1 + f * 2, 0.012); }
const mLamp = new THREE.Group(); { const lg = mLamp; lg.position.set(TB, 2.9, 0.05); scene.add(lg); const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.24, 14, 1, true), flat(0xdfe3ea, { side: THREE.DoubleSide })), 0.014); cone.position.y = 0.2; lg.add(cone); block(lg, 0x4a525c, -0.01, 0.01, 0.3, 1.5, 0.01, -0.01, 0.006); const gl = glowMesh(0xfff0c8, 2.2, 0.45); gl.position.set(0, -0.3, 0.1); lg.add(gl); }
// pared de la morgue: reloj, cartel médico, estante con frascos, balanza
picture(scene, 0.6, 0.6, TB + 1.6, 3.4, -2.42, (g, W, H) => { g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(W / 2, H / 2, W * 0.46, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(W / 2, H * 0.2); g.moveTo(W / 2, H / 2); g.lineTo(W * 0.68, H * 0.58); g.stroke(); }, 160);
picture(scene, 0.9, 1.3, TB - 1.9, 2.5, -2.42, (g, W, H) => { g.fillStyle = '#efe6cf'; g.fillRect(0, 0, W, H); g.strokeStyle = '#6a5a44'; g.lineWidth = 6; g.beginPath(); g.arc(W / 2, H * 0.22, 26, 0, 7); g.moveTo(W / 2, H * 0.3); g.lineTo(W / 2, H * 0.62); g.moveTo(W * 0.3, H * 0.4); g.lineTo(W * 0.7, H * 0.4); g.moveTo(W / 2, H * 0.62); g.lineTo(W * 0.36, H * 0.86); g.moveTo(W / 2, H * 0.62); g.lineTo(W * 0.64, H * 0.86); g.stroke(); g.fillStyle = '#c8443a'; g.beginPath(); g.arc(W / 2, H * 0.46, 12, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 200);
block(scene, 0x7a5a3a, TB + 2.3, TB + 3.5, 2.0, 2.06, -2.2, -2.45, 0.012);
[0x6fd08a, 0xff9ad0, 0x6fd0ff, 0xffd23a].forEach((col, i) => { const j = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.24, 12), flat(col)), 0.012); j.position.set(TB + 2.55 + i * 0.3, 2.18, -2.32); scene.add(j); });
// mesa chica con lo que llevaba (corbata a rayas, peine, boleto)
const TBL = MX + 0.55;
// perchero con el saco (las etiquetas arrancadas)
const RACK = MX + 2.05;
block(scene, 0x6a4a2a, RACK - 0.03, RACK + 0.03, 0, 2.2, -0.35, -0.41, 0.012); block(scene, 0x6a4a2a, RACK - 0.55, RACK + 0.55, 2.15, 2.22, -0.33, -0.43, 0.012); block(scene, 0x4a3222, RACK - 0.3, RACK + 0.3, 0, 0.05, -0.1, -0.7, 0.012);
const jacket = picture(scene, 1.05, 1.15, RACK, 1.55, -0.3, (g, W, H) => {
  g.fillStyle = '#7a6a58'; g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); const P = [[0.3, 0.02], [0.7, 0.02], [0.98, 0.18], [0.98, 0.95], [0.8, 0.95], [0.78, 0.5], [0.78, 0.99], [0.22, 0.99], [0.22, 0.5], [0.2, 0.95], [0.02, 0.95], [0.02, 0.18]]; P.forEach(([x, y], i) => i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H)); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#6a5a48'; g.fillRect(W * 0.23, H * 0.4, W * 0.54, H * 0.58);
  g.fillStyle = '#4a4036'; g.beginPath(); g.moveTo(W * 0.3, 10); g.lineTo(W * 0.5, H * 0.4); g.lineTo(W * 0.7, 10); g.lineTo(W * 0.62, 10); g.lineTo(W * 0.5, H * 0.26); g.lineTo(W * 0.38, 10); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#5a4a38'; g.fillRect(W * 0.4, H * 0.28, W * 0.2, H * 0.1); g.strokeStyle = '#e9e1c8'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(W * (0.42 + i * 0.03), H * 0.28); g.lineTo(W * (0.43 + i * 0.03), H * 0.25); g.stroke(); } g.strokeStyle = '#ff4a4a'; g.lineWidth = 5; g.setLineDash([12, 8]); g.strokeRect(W * 0.38, H * 0.26, W * 0.24, H * 0.14); g.setLineDash([]);
  g.fillStyle = '#2a2420'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(W * 0.5, H * (0.55 + i * 0.12), 8, 0, 7); g.fill(); } }, 320);
const scraps = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.06), new THREE.MeshBasicMaterial({ color: 0xf4f1e8, side: THREE.DoubleSide })); m.visible = false; m.userData.off = i; scene.add(m); return m; });
const magn = new THREE.Group(); scene.add(magn);
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 24), INK); magn.add(ring); const lens = new THREE.Mesh(new THREE.CircleGeometry(0.105, 24), new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.45 })); lens.position.z = 0.002; magn.add(lens); block(magn, 0x6a4a2a, -0.015, 0.015, -0.3, -0.1, 0.015, -0.015, 0.008); magn.userData.ring = ring; }
const tube = new THREE.Group(); scene.add(tube);
{ const gl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 12), flat(0xcfeaf7)), 0.01); gl.position.y = 0.11; tube.add(gl); const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 12), basic(0x6fd08a)); liq.position.y = 0.07; tube.add(liq); }
const clip = new THREE.Group(); scene.add(clip);
{ block(clip, 0x6a4a2a, -0.12, 0.12, -0.16, 0.16, 0.012, -0.012, 0.01); const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.26), basic(0xf4f1e8)); pg.position.z = 0.014; clip.add(pg); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.008), INK); l.position.set(0, 0.08 - i * 0.045, 0.016); clip.add(l); } }

// =====================================================================================
// DESPACHO (x = 80): el papelito, el Rubaiyat y la contratapa rota
// =====================================================================================
surface(scene, tex.planks({ base: '#7a4b2a', line: '#4a2a14', n: 7, seed: 5 }, 8, 6), 30, 24, DX, 0.001, 0, true);
surface(scene, tex.planks({ base: '#5a3a24', line: '#3a2010', n: 8, seed: 9 }, 10, 2), 30, 10, DX, 5, -2.5);
block(scene, 0x2e1a10, DX - 15, DX + 15, 0, 1.0, -2.4, -2.6, 0.015);
{ const bl = picture(scene, 1.05, 1.4, DX - 3.0, 2.4, -2.4, (g, W, H) => { g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9a441'; for (let i = 0; i < 9; i++) g.fillRect(0, i * H / 9 + 5, W, 8); g.fillStyle = 'rgba(255,214,150,.18)'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); }, 200); }
{ const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 4.2), new THREE.MeshBasicMaterial({ color: 0xffe0a8, transparent: true, opacity: 0.12, depthWrite: false })); ray.position.set(DX - 2.4, 1.5, -1.3); ray.rotation.z = -0.5; scene.add(ray); }
picture(scene, 1.5, 1.1, DX + 2.5, 2.5, -2.4, (g, W, H) => { g.fillStyle = '#9a6a3a'; g.fillRect(0, 0, W, H); g.fillStyle = '#e9e1c8'; const sp = [[30, 30], [140, 24], [230, 36], [60, 130], [170, 120], [240, 140]]; for (const [x, y] of sp) { g.save(); g.translate(x, y); g.rotate((x % 7 - 3) * 0.04); g.fillRect(0, 0, 60, 46); g.fillStyle = '#6a6258'; g.fillRect(8, 8, 44, 24); g.fillStyle = '#e9e1c8'; g.restore(); }
  g.strokeStyle = '#d63c3c'; g.lineWidth = 4; g.beginPath(); g.moveTo(60, 56); g.lineTo(170, 100); g.lineTo(230, 60); g.stroke(); g.lineWidth = 14; g.strokeStyle = '#1e1428'; g.strokeRect(0, 0, W, H); }, 300);
// más pared: mapa de Adelaida, archivero, estante con libros, sombrero en el perchero
picture(scene, 1.3, 0.95, DX - 0.4, 2.45, -2.42, (g, W, H) => { g.fillStyle = '#d9c9a0'; g.fillRect(0, 0, W, H); g.fillStyle = '#9ac0e0'; g.fillRect(W * 0.55, 0, W * 0.45, H); g.strokeStyle = '#8a7a60'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, i * H / 6); g.lineTo(W * 0.56, i * H / 6); g.stroke(); } for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * W * 0.14, 0); g.lineTo(i * W * 0.14, H); g.stroke(); } g.fillStyle = '#d63c3c'; g.beginPath(); g.arc(W * 0.5, H * 0.55, 10, 0, 7); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 260);
block(scene, 0x6a6e76, DX - 4.2, DX - 3.3, 0, 1.4, -1.8, -2.35, 0.016); for (const y of [0.35, 0.7, 1.05]) block(scene, 0x4a4e56, DX - 4.1, DX - 3.4, y - 0.06, y + 0.06, -1.78, -1.82, 0.01);
block(scene, 0x4a3222, DX + 2.2, DX + 3.5, 1.5, 1.56, -2.1, -2.4, 0.012);
['#8f2433', '#3f6ea8', '#c9a24a', '#4f8f6b', '#e9dcc0'].forEach((col, i) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.3 + 0.04 * (i % 2)), new THREE.MeshBasicMaterial({ color: col })); b.position.set(DX + 2.35 + i * 0.16, 1.7, -2.38); scene.add(b); });
const lampD = new THREE.Group(); lampD.position.set(DX + 0.2, 2.9, 0.1); scene.add(lampD);
{ block(lampD, 0x23262d, -0.01, 0.01, 0.2, 1.4, 0.01, -0.01, 0.006); const cone = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.26, 14, 1, true), flat(0x2f6b4f, { side: THREE.DoubleSide })), 0.014); cone.position.y = 0.1; lampD.add(cone); const gl = glowMesh(0xffd48a, 2.6, 0.5); gl.position.set(0, -0.35, 0.1); lampD.add(gl); }
// pantalón con el bolsillo escondido
const pants = new THREE.Group(); scene.add(pants);
pants.add(picture(pants, 0.55, 1.05, 0, -0.52, 0, (g, W, H) => { g.fillStyle = '#6a4a2e'; g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.moveTo(8, 8); g.lineTo(W - 8, 8); g.lineTo(W - 8, H * 0.35); g.lineTo(W * 0.92, H - 8); g.lineTo(W * 0.56, H - 8); g.lineTo(W * 0.5, H * 0.42); g.lineTo(W * 0.44, H - 8); g.lineTo(W * 0.08, H - 8); g.lineTo(8, H * 0.35); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#4a3220'; g.fillRect(8, 8, W - 16, 22); g.fillStyle = '#8a6a44'; g.fillRect(W * 0.58, 38, 50, 44); g.strokeStyle = '#ffd23a'; g.lineWidth = 5; g.setLineDash([9, 6]); g.strokeRect(W * 0.58 - 4, 34, 58, 52); g.setLineDash([]); g.fillStyle = '#2a2420'; g.beginPath(); g.arc(W * 0.4, 20, 7, 0, 7); g.fill(); }, 220));
// el papelito: enrollado (cilindro) y desplegado (cartel)
const scrapRoll = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 10), flat(0xefe0b8)), 0.008); scene.add(scrapRoll);
const scrap = signFit('TAMÁM SHUD', 0.5, 0.2); scene.add(scrap);
// el libro: tapa y última página (con la esquina rota)
const book = new THREE.Group(); scene.add(book);
const cover = picture(book, 0.56, 0.78, 0, 0, 0, (g, W, H) => { g.fillStyle = '#6a1c2a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 7; g.strokeRect(14, 14, W - 28, H - 28); g.lineWidth = 3; g.strokeRect(26, 26, W - 52, H - 52);
  g.fillStyle = '#d9a441'; g.beginPath(); g.moveTo(W / 2, H * 0.18); g.bezierCurveTo(W * 0.8, H * 0.3, W * 0.8, H * 0.5, W / 2, H * 0.62); g.bezierCurveTo(W * 0.2, H * 0.5, W * 0.2, H * 0.3, W / 2, H * 0.18); g.fill(); g.fillStyle = '#6a1c2a'; g.beginPath(); g.arc(W / 2, H * 0.4, W * 0.1, 0, 7); g.fill();
  g.fillStyle = '#ffd23a'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.fillText('RUBAIYAT', W / 2, H * 0.78); g.font = '600 22px Montserrat'; g.fillText('OMAR KHAYYÁM', W / 2, H * 0.87); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(2, 2, W - 4, H - 4); }, 256);
const pageG = new THREE.Group(); book.add(pageG);
pageG.add(picture(pageG, 0.56, 0.78, 0, 0, 0, (g, W, H) => { g.fillStyle = '#efe0b8'; g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.moveTo(6, 6); g.lineTo(W - 6, 6); g.lineTo(W - 6, H * 0.62); g.lineTo(W * 0.8, H * 0.7); g.lineTo(W * 0.86, H * 0.78); g.lineTo(W * 0.66, H * 0.86); g.lineTo(W * 0.74, H - 6); g.lineTo(6, H - 6); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#6a5a44'; g.font = '800 22px Montserrat'; g.textAlign = 'center'; g.fillText('RUBAIYAT', W / 2, 44); g.fillStyle = '#8a7a60'; for (let i = 0; i < 11; i++) g.fillRect(W * 0.14, 70 + i * 24, W * (i % 4 === 3 ? 0.4 : 0.72), 7); }, 256));
const cornerGlow = glowMesh(0xffd23a, 0.5, 0.8); cornerGlow.position.set(0.2, -0.3, 0.02); pageG.add(cornerGlow);
const scrapFit = signFit('TAMÁM SHUD', 0.22, 0.09); scene.add(scrapFit);

// =====================================================================================
// CÓDIGO (x = 120): la contratapa en un atril + el espía
// =====================================================================================
surface(scene, tex.planks({ base: '#4a3a30', line: '#2a1e18', n: 7, seed: 3 }, 8, 6), 30, 24, KX, 0.001, 0, true);
picture(scene, 30, 10, KX, 5, -2.5, (g, W, H) => { g.fillStyle = '#24305a'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(160,190,255,.22)'; g.lineWidth = 1; for (let x = 0; x < W; x += 20) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 20) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }, 1400);
block(scene, 0x151a36, KX - 15, KX + 15, 0, 0.9, -2.4, -2.6, 0.015);
const EAS = KX + 0.2;
block(scene, 0x6a4a2a, EAS - 0.7, EAS - 0.64, 0, 1.4, -0.35, -0.41, 0.012); block(scene, 0x6a4a2a, EAS + 0.64, EAS + 0.7, 0, 1.4, -0.35, -0.41, 0.012); block(scene, 0x6a4a2a, EAS - 0.7, EAS + 0.7, 0.55, 0.62, -0.33, -0.43, 0.012);
const codeCv = cvTex(512, 700, () => {}); let codeK = -1;
const CODE = ['WRGOABABD', 'MLIAOI', 'WTBIMPANETP', 'MLIABOAIAQC', 'ITTMTSAMSTGAB'];
function drawCode(kk) {
  if (Math.abs(kk - codeK) < 0.004) return; codeK = kk; const g = codeCv.cv.getContext('2d'), W = 512, H = 700;
  g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, W, H); g.fillStyle = '#8a6a46'; for (let i = 0; i < 120; i++) g.fillRect((i * 97) % W, (i * 53) % H, 14, 3);
  g.strokeStyle = '#d9a441'; g.lineWidth = 6; g.strokeRect(22, 22, W - 44, H - 44); g.fillStyle = '#e9dcc0'; g.font = '600 24px Montserrat'; g.textAlign = 'center'; g.fillText('CONTRATAPA', W / 2, 78);
  g.font = 'italic 700 50px Georgia, serif'; g.textAlign = 'left'; g.fillStyle = '#f4f1e8';
  for (let i = 0; i < 5; i++) {
    const kk2 = Math.min(Math.max(kk - i, 0), 1); if (kk2 <= 0) continue; const y = 170 + i * 104, txt = CODE[i], n = Math.ceil(kk2 * txt.length), w = g.measureText(txt).width, x0 = W / 2 - w / 2;
    g.fillText(txt.slice(0, n), x0, y);
    if (i === 1 && kk2 >= 1) { g.strokeStyle = '#ff4a4a'; g.lineWidth = 7; g.beginPath(); g.moveTo(x0 - 8, y - 16); g.lineTo(x0 + w + 8, y - 16); g.stroke(); }
  }
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(2, 2, W - 4, H - 4); codeCv.t.needsUpdate = true;
}
drawCode(0);
const codeBook = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.366), new THREE.MeshBasicMaterial({ map: codeCv.t })); codeBook.position.set(EAS, 1.52, -0.28); scene.add(codeBook);
const codeGlow = glowMesh(0xffd48a, 2.6, 0.3); codeGlow.position.set(EAS, 1.5, -0.4); scene.add(codeGlow);
const curtainK = picture(scene, 0.85, 2.6, KX + 3.95, 1.3, -0.9, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 5; i++) gr.addColorStop(i / 5, i % 2 ? '#4a2a5a' : '#5f3a72'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 7; g.strokeRect(3, 3, W - 6, H - 6); }, 200);
windowPic(scene, 1.0, 1.4, KX + 2.0, 2.7, -2.45, { sky: '#1a2150', curtain: '#4a2a5a' });
{ const mn = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), basic(0xf6efcf)); mn.position.set(KX + 2.15, 2.95, -2.43); scene.add(mn); }
block(scene, 0x4a525c, KX - 3.4, KX - 2.9, 0, 1.1, -1.8, -2.35, 0.016); for (const y of [0.3, 0.7]) block(scene, 0x2e343c, KX - 3.35, KX - 2.95, y - 0.05, y + 0.05, -1.78, -1.82, 0.01);

// =====================================================================================
// LABORATORIO 2022 (x = 160)
// =====================================================================================
surface(scene, tex.tiles({ base: '#c9d2da', line: '#9aa5b0', n: 4, seed: 7 }, 8, 6), 30, 24, LX, 0.001, 0, true);
picture(scene, 30, 10, LX, 5, -2.5, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#dfe8f0'); gr.addColorStop(1, '#b9c8d6'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 0; x < W; x += 140) g.fillRect(x, 0, 3, H); }, 1400);
block(scene, 0x7a8896, LX - 15, LX + 15, 0, 0.3, -2.4, -2.6, 0.015);
windowPic(scene, 1.0, 1.3, LX - 3.1, 2.7, -2.45, { sky: '#9fd0ea', curtain: '#8aa0b8' });
// estante con frascos, afiche y tubo de luz
block(scene, 0x7a8896, LX - 1.9, LX + 2.2, 2.2, 2.27, -2.2, -2.45, 0.012);
[0x6fd08a, 0xff9ad0, 0x6fd0ff, 0xffd23a, 0xb98aff, 0x6fd08a, 0xff9ad0].forEach((col, i) => { const j = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.26 + 0.05 * (i % 3), 12), flat(col)), 0.012); j.position.set(LX - 1.6 + i * 0.52, 2.4, -2.33); scene.add(j); });
picture(scene, 1.3, 0.9, LX + 0.9, 3.2, -2.42, (g, W, H) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, W, H); g.fillStyle = '#6a8fd0'; for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) g.fillRect(14 + i * 26, 16 + j * 30, 20, 22); g.fillStyle = '#c8443a'; g.fillRect(14, 140, 110, 12); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 260);
{ const lg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.12), basic(0xffffff)); lg.position.set(LX, 4.2, -2.3); scene.add(lg); const gl = glowMesh(0xffffff, 3.2, 0.3); gl.position.set(LX, 3.7, -2.2); scene.add(gl); }
// mesada
block(scene, 0x8a95a2, LX - 2.2, LX + 2.2, 0, 0.88, -0.6, -1.5, 0.016); block(scene, 0xdfe6ee, LX - 2.3, LX + 2.3, 0.88, 0.95, -0.55, -1.55, 0.016);
// mascarilla de yeso
const MASK = V(LX - 0.85, 1.45, -1.0);
const maskG = new THREE.Group(); maskG.position.copy(MASK); scene.add(maskG);
block(maskG, 0x4a525c, -0.02, 0.02, -0.5, -0.1, 0.02, -0.02, 0.01); block(maskG, 0x4a525c, -0.22, 0.22, -0.52, -0.48, 0.16, -0.16, 0.01);
maskG.add(picture(maskG, 0.5, 0.66, 0, 0.18, 0, (g, W, H) => { g.fillStyle = '#e9e4d8'; g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.42, H * 0.46, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#a89f88'; g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.22, H * 0.38); g.quadraticCurveTo(W * 0.32, H * 0.34, W * 0.42, H * 0.38); g.moveTo(W * 0.58, H * 0.38); g.quadraticCurveTo(W * 0.68, H * 0.34, W * 0.78, H * 0.38); g.moveTo(W * 0.5, H * 0.4); g.lineTo(W * 0.46, H * 0.58); g.lineTo(W * 0.54, H * 0.6); g.moveTo(W * 0.38, H * 0.74); g.quadraticCurveTo(W / 2, H * 0.78, W * 0.62, H * 0.74); g.stroke(); g.strokeStyle = '#8a7a60'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(W * 0.34 + i * 14, H * 0.16); g.lineTo(W * 0.36 + i * 14, H * 0.24); g.stroke(); } }, 256));
const hair = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.007, 6, 14, 4.2), basic(0xc98a3a)); hair.position.set(0.1, 0.36, 0.02); maskG.add(hair);
const hairGlow = glowMesh(0xffd23a, 0.5, 0.7); hairGlow.position.set(0.1, 0.36, 0.03); maskG.add(hairGlow);
// pantalla con el ADN animado
const dnaCv = cvTex(256, 340, () => {});
function drawDna(t) { const g = dnaCv.cv.getContext('2d'), W = 256, H = 340; g.fillStyle = '#0d1b36'; g.fillRect(0, 0, W, H); for (let i = 0; i < 20; i++) { const y = 20 + i * 15, a = t * 2.4 + i * 0.5, x1 = W / 2 + Math.sin(a) * 70, x2 = W / 2 - Math.sin(a) * 70, z = Math.cos(a);
    g.strokeStyle = i % 2 ? '#6fd0ff' : '#ff9ad0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke(); g.fillStyle = z > 0 ? '#6fd0ff' : '#2a8ac0'; g.beginPath(); g.arc(x1, y, 7, 0, 7); g.fill(); g.fillStyle = z > 0 ? '#2a8ac0' : '#ff9ad0'; g.beginPath(); g.arc(x2, y, 7, 0, 7); g.fill(); }
  g.fillStyle = '#e9f4ff'; g.font = '800 28px Montserrat'; g.textAlign = 'center'; g.fillText('ADN', W / 2, 318); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(3, 3, W - 6, H - 6); dnaCv.t.needsUpdate = true; }
const MON = V(LX + 0.45, 1.62, -1.0);
block(scene, 0x4a525c, MON.x - 0.04, MON.x + 0.04, 0.95, 1.2, -0.95, -1.05, 0.01); block(scene, 0x4a525c, MON.x - 0.3, MON.x + 0.3, 1.2, 1.24, -0.9, -1.1, 0.01);
const monitor = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshBasicMaterial({ map: dnaCv.t })); monitor.position.set(MON.x, 1.64, -0.98); scene.add(monitor);
// árbol genealógico
const treeCv = cvTex(512, 380, () => {}); let treeN = -1;
const NODES = [[256, 50, 'A'], [120, 140, 'B'], [256, 140, 'C'], [392, 140, 'D'], [70, 240, 'E'], [170, 240, 'F'], [256, 240, 'G'], [350, 240, 'H'], [440, 240, 'I'], [256, 335, 'WEBB']];
function drawTree(n, p) {
  const key = n * 10 + Math.round(p * 5); if (key === treeN) return; treeN = key; const g = treeCv.cv.getContext('2d'), W = 512, H = 380;
  g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8a95a2'; g.lineWidth = 5;
  const E = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 6], [3, 7], [3, 8], [6, 9]];
  E.forEach(([a, b]) => { if (b <= n) { g.beginPath(); g.moveTo(NODES[a][0], NODES[a][1]); g.lineTo(NODES[b][0], NODES[b][1]); g.stroke(); } });
  NODES.forEach(([x, y, l], i) => { if (i > n) return; const last = i === 9; g.fillStyle = last ? '#ffd23a' : '#6a8fd0'; g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, last ? 34 : 22, 0, 7); g.fill(); g.stroke(); if (last) { g.fillStyle = '#1e1428'; g.font = '800 22px Montserrat'; g.textAlign = 'center'; g.fillText('WEBB', x, y + 8); g.textAlign = 'left'; g.font = '800 30px Montserrat'; g.fillStyle = '#1e1428'; g.fillText('Carl Webb', x + 48, y + 4); g.fillStyle = '#4a525c'; g.font = '600 22px Montserrat'; g.fillText('n. 1905', x + 48, y + 30); } });
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(2, 2, W - 4, H - 4); treeCv.t.needsUpdate = true;
}
drawTree(0, 0);
const treeBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.75), new THREE.MeshBasicMaterial({ map: treeCv.t })); treeBoard.position.set(LX + 4.4, 1.95, -2.35); scene.add(treeBoard);
const hum = new THREE.Group(); scene.add(hum);

// =====================================================================================
// CALLE (x = 200): el auto donde aparece el libro
// =====================================================================================
const SX = 200;
surface(scene, tex.cobble({ base: '#a89f8a', line: '#6f6656', seed: 21 }, 8, 6), 30, 24, SX, 0.001, 0, true);
block(scene, 0x9a9080, SX - 15, SX + 15, 0, 0.14, -2.3, -4.0, 0.014);
facade(scene, SX - 7.5, SX - 4.6, 3.5, -4.2, { wall: '#d8b8a0', shutter: '#3f6ea8', seed: 31 }); facade(scene, SX - 4.6, SX - 1.8, 3.1, -4.2, { wall: '#e9d2a8', shutter: '#a8504a', awning: '#3f8f6b', seed: 32 });
facade(scene, SX - 1.8, SX + 1.4, 3.7, -4.2, { wall: '#c8b4d4', shutter: '#4f8f6b', awning: '#c8443a', seed: 33 }); facade(scene, SX + 1.4, SX + 4.2, 3.2, -4.2, { wall: '#e8c8a8', shutter: '#3f6ea8', seed: 34 }); facade(scene, SX + 4.2, SX + 7.4, 3.4, -4.2, { wall: '#d4d8b8', seed: 35 });
lamp(scene, SX - 2.4, -2.7); k.tree(SX + 2.9, -3.1, { h: 3.0, leaf: 0x4a7a56 }); k.tree(SX - 4.4, -3.2, { h: 2.8, leaf: 0x56865a });
for (const [x, y, s] of [[-3, 6.4, 1.1], [2.5, 7.0, 1.2], [6, 6.2, 1]]) k.cloud(SX + x, y, -12, s);
k.birds([[SX, 4.6, 2], [SX, 5.2, 9]], -6);
const car = new THREE.Group(); car.position.set(SX + 0.2, 0, -0.78); scene.add(car);
block(car, 0x2f5a8a, -1.0, 1.0, 0.28, 0.8, 0.42, -0.42, 0.02);
block(car, 0x2f5a8a, -0.78, 0.42, 0.8, 1.24, 0.38, -0.38, 0.02);
block(car, 0x23262d, 0.98, 1.1, 0.3, 0.46, 0.34, -0.34, 0.012); block(car, 0x23262d, -1.1, -0.98, 0.3, 0.46, 0.34, -0.34, 0.012);
car.add(picture(car, 0.5, 0.34, 0.12, 1.02, 0.385, (g, W, H) => { g.fillStyle = '#9fc8e6'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(W * 0.15, 0, W * 0.12, H); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 160));
{ const hl = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), basic(0xfff1a8)); hl.position.set(0.96, 0.62, 0.43); car.add(hl); }
k.wheel(car, -0.62, 0.25, 0.44, 0.25); k.wheel(car, 0.62, 0.25, 0.44, 0.25);
const door = new THREE.Group(); door.position.set(-0.12, 0, 0.43); car.add(door);
block(door, 0x386aa0, -0.6, 0, 0.52, 1.2, 0.03, -0.01, 0.016);
door.add(picture(door, 0.42, 0.3, -0.3, 1.0, 0.035, (g, W, H) => { g.fillStyle = '#9fc8e6'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 140));
block(door, 0xd9a441, -0.5, -0.38, 0.74, 0.78, 0.05, 0.03, 0.006);
const seatGlow = glowMesh(0xffd23a, 0.9, 0.6); seatGlow.position.set(SX - 0.25, 0.85, -0.5); scene.add(seatGlow);

// ---------------- piezas nuevas ----------------
const T2 = { busca: at('busca', c[5]), pap2: at('papelito', c[5]), aparece: at('aparece', c[3]), hasta: at('hasta', c[10]), sabe: at('sabe', c[10]), como: at('como', c[10]), ni: at('ni', c[10]), invest: at('investigadores', c[8]) };
const qMarks2 = Array.from({ length: 3 }, () => k.glyph('?', '#ffd23a', 0.36));
const bang2 = k.glyph('!', '#ffd23a', 0.46);
const GL = [...qMarks, ...qMarks2, bang, bang2, okMark, xMark, ...sparks, ...letters];
const G = (m, pos, dx, dy, kk, spin = 0) => { if (kk > 0.01) k.glyphAt(m, pos, dx, dy, kk, spin); };
const ease = u => u * u * (3 - 2 * u);
// morgue: forros de bolsillo vacíos, burbujas del tubo
const linings = [-0.27, 0.27].map(dx => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.17), basic(0xf4f1e8)); m.geometry.translate(0, -0.085, 0); m.position.set(RACK + dx, 1.3, -0.27); scene.add(m); return m; });
const bubbles = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), basic(0xeaffef)); tube.add(m); m.userData.off = i / 4; return m; });
// despacho: almanaque que pierde hojas, libros del estante que se caen
const CAL = V(DX - 1.35, 2.25, -2.37);
picture(scene, 0.5, 0.62, CAL.x, CAL.y, CAL.z, (g, W, H) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8443a'; g.fillRect(0, 0, W, H * 0.22); g.fillStyle = '#8a7a60'; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) g.fillRect(14 + i * 40, H * 0.3 + j * 40, 28, 26); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 256);
const sheets = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xf4f1e8 : 0xe9e1c8, side: THREE.DoubleSide })); m.visible = false; scene.add(m); return m; });
const shelfBooks = [0x8f2433, 0x3f6ea8, 0xc9a24a, 0x4f8f6b].map((col, i) => { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.3, 0.22), flat(col)), 0.01); scene.add(m); m.userData.x = DX + 3.05 + i * 0.12; return m; });
// el papelito con la traducción del otro lado
const scrapG = new THREE.Group(); scene.add(scrapG); scene.remove(scrap); scrapG.add(scrap);
const scrapT = signFit('= TERMINADO', 0.5, 0.2, { bg: '#ffd23a' }); scrapT.rotation.y = PI; scrapT.position.z = -0.004; scrapG.add(scrapT);
// el libro: la tapa queda del otro lado de la última página (dar vuelta = rotation.y)
cover.rotation.y = PI; cover.position.z = -0.004;
const cornerPiece = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.24), basic(0xefe0b8)); cornerPiece.position.set(0.19, -0.27, 0.004); pageG.add(cornerPiece);
const flyCorner = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.24), new THREE.MeshBasicMaterial({ color: 0xefe0b8, side: THREE.DoubleSide })); scene.add(flyCorner);
// código: bollos de papel
const balls = Array.from({ length: 3 }, () => { const m = outlined(new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), flat(0xf4f1e8)), 0.01); scene.add(m); return m; });
// espía: camarita con flash
const spyCam = new THREE.Group(); scene.add(spyCam);
block(spyCam, 0x23262d, -0.09, 0.09, -0.055, 0.055, 0.03, -0.03, 0.008); { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12), flat(0x6a6258)), 0.008); l.rotation.x = PI / 2; l.position.z = 0.05; spyCam.add(l); }
const flash = glowMesh(0xffffff, 0.9, 0.9); flash.position.set(0.06, 0.05, 0.07); spyCam.add(flash);
// laboratorio: pinza, pelo suelto, engranaje
const tweez = new THREE.Group(); scene.add(tweez);
for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.2, 0.012), basic(0x9aa0a8)); b.position.set(s * 0.012, 0.1, 0); b.rotation.z = s * 0.08; tweez.add(b); }
const hairFree = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.007, 6, 14, 4.2), basic(0xc98a3a)); scene.add(hairFree);
const hairGlow2 = glowMesh(0xffd23a, 0.4, 0.7); scene.add(hairGlow2);
const gear = new THREE.Group(); scene.add(gear);
{ const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 20), flat(0xb9bec8)), 0.012); d.rotation.x = PI / 2; gear.add(d); for (let i = 0; i < 8; i++) { const tth = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.04), flat(0xb9bec8)), 0.01); const a = i / 8 * PI * 2; tth.position.set(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0); tth.rotation.z = a; gear.add(tth); } const h = new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), INK); h.position.z = 0.025; gear.add(h); }

// cabeza del muerto (para encuadrar)
manLy.pose({ x: 0, z: 0, face: 0, look: V(0, 1.3, 3), blink: 1, mood: 'neutral' }); lying.updateMatrixWorld(true);
const HEADP = V(0, 0, 0); manLy.head.getWorldPosition(HEADP);
const MANC = V((HEADP.x + MAN_X) / 2, 0.35, (HEADP.z + MAN_Z) / 2);

// ---------------- cuadro ----------------
const DOC = DX - 0.4, SCR = V(DX + 0.35, 1.55, 0.6), BOOKP = V(DX + 1.3, 1.5, 0.5), DETS = DX + 2.05, DETB = DX + 1.6, BOOK2 = V(DX + 0.85, 1.25, 0.62);
const CK = KX - 0.75, CK2 = KX + 1.1, SPX = KX + 2.3, S1X = LX - 0.15, S2X = LX + 1.0, CPX = LX + 2.25;
function frame(t) {
  ALL.forEach(a => { a.root.visible = false; });
  GL.forEach(m => { m.visible = false; });
  // ---- PLAYA ----
  const onBeach = t < c[1] || t >= c[10];
  lying.visible = onBeach; cig.visible = ember.visible = false;
  if (onBeach) { manLy.pose({ x: 0, z: 0, face: 0, look: V(0, 1.3, 3), blink: 1, mood: 'neutral' }); lying.updateMatrixWorld(true); manLy.head.getWorldPosition(head.dr); }
  if (t < c[1]) {
    const arrW = T.playa + 0.25, arrH = T.playa + 0.5;
    const wp = { ...go(t, T.playa - 1.4, arrW, BX + 5.8, BX + 3.0, 0.42), z: 0.35 };
    if (t > arrW - 0.3) { wp.face = lerp(-PI / 2, -0.45, prog(t, arrW, arrW + 0.35)); wp.look = t < T.nadie ? V(BX + 1.6, 0.9, 1.6) : toCam(BX + 3.0, 1.4); }
    const gasp = prog(t, T.nadie - 0.6, T.nadie - 0.3);
    show(wife, { ...wp, handR: V(BX + 2.95, 1.22, 0.62), wR: gasp, y: hop(t, arrW + 0.1, 0.12), ...moodAt(t, [[0, 'neutral'], [arrW + 0.1, 'surprised'], [T.nadie + 0.2, 'worried']]) }, t, 1);
    const hp = { ...go(t, T.playa - 1.5, arrH, BX + 6.6, BX + 4.05, 0.42), z: 0.3 };
    if (t > arrH) { hp.face = lerp(-PI / 2, -0.5, prog(t, arrH, arrH + 0.35)); hp.look = V(head.dr.x, 0.6, head.dr.z); }
    show(husband, { ...hp, handL: V(BX + 3.55, 1.15, 0.6), wL: win(t, arrH + 0.1, c[1], 0.2), ...moodAt(t, [[0, 'neutral'], [arrH, 'surprised']]) }, t, 2);
    wife.head.getWorldPosition(head.w);
    G(bang, head.w, 0.38, 0.2, popIn(t, arrW + 0.05, T.nadie - 0.15), 0.1 * Math.sin(t * 8));
    const q = popIn(t, 0.3, c[1] + 0.2); qMarks.forEach((m, i) => G(m, head.dr, [-0.32, 0, 0.32][i], [0.3, 0.45, 0.3][i] + 0.04 * Math.sin(t * 5 + i), q * 0.8, 0.12 * Math.sin(t * 4 + i)));
    puffA(t, arrW - 0.05, BX + 3.0 - 0.2, 0.35, 1); puffB(t, arrH - 0.05, BX + 4.05 - 0.2, 0.3, 1);
  }
  if (t >= c[10]) {
    const q = popIn(t, T2.sabe - 0.1, END + 3);
    qMarks.forEach((m, i) => G(m, head.dr, [-0.34, 0, 0.34][i], [0.28, 0.44, 0.28][i] + 0.05 * Math.sin(t * 5 + i), q * 0.8, 0.15 * Math.sin(t * 4 + i)));
    letters.forEach((m, i) => { const u = ((t - T2.ni) * 0.5 + i / letters.length) % 1; if (t < T2.ni - 0.2) return; G(m, MANC, (i - 5) * 0.2 + 0.1 * Math.sin(i * 2.1 + t), 0.15 + 0.9 * u, Math.sin(PI * u) * 0.85 * prog(t, T2.ni - 0.2, T2.ni + 0.3), 0.3 * Math.sin(t * 2 + i)); });
  }
  foam.position.z = 5.2 + 0.7 * Math.sin(t * 0.9); foam2.position.z = 6.5 + 0.8 * Math.sin(t * 0.9 - 0.8);
  gust.forEach((m, i) => { const u = (t * 0.5 + m.userData.off) % 1; m.visible = true; m.position.set(BX - 1.5 + 6.5 * u, 0.08 + 0.35 * Math.sin(u * 5 + i), -0.2 + 0.15 * i - 0.6); });
  gulls.forEach((g, i) => { const u = (t * 0.32 + i * 0.5) % 1; g.position.set(BX - 3 + 8 * u, 2.6 + i * 0.5 + 0.15 * Math.sin(t * 2 + i), -4.2 - i); g.scale.setScalar(1.3); const f = 0.5 * Math.sin(t * 9 + i); g.children[0].rotation.z = -f; g.children[1].rotation.z = f; });

  // ---- MORGUE (con un adelanto del código en medio) ----
  const flashK = t >= T.esconde - 0.1 && t < c[2];
  const inM = t >= c[1] && t < c[3] && !flashK;
  magn.visible = clip.visible = tube.visible = false; scraps.forEach(m => { m.visible = false; }); linings.forEach(m => { m.visible = false; });
  mLamp.rotation.z = 0.07 * Math.sin(t * 1.7);
  if (inM) {
    const DDX = MX + 0.95;
    if (t < T.autopsia - 0.1) {
      show(detective, { x: DDX, z: 0.55, face: 0.45, look: V(RACK - 0.2, 1.5, -0.3), y: hop(t, T.docs + 0.2, 0.12),
        handR: V(DDX + 0.42, 1.3 + 0.06 * Math.sin(t * 3), 0.45), wR: 1, handL: V(DDX - 0.25, 0.95, 0.6), wL: 0.3,
        ...moodAt(t, [[0, 'neutral'], [T.docs, 'worried']]) }, t, 3);
      detective.head.getWorldPosition(head.dt);
      magn.visible = true;
      const close = t < T.esconde || t >= T.docs + 0.25;
      if (close) { const u = (t - c[1]) * 2.2; magn.position.set(RACK - 0.27 + 0.54 * (0.5 + 0.5 * Math.sin(u)), 1.35 + 0.35 * (0.5 + 0.5 * Math.cos(u * 0.7)), 0.0); }
      else { detective.hand(1, hv); magn.position.copy(hv).add(tmp.set(0.02, 0.18, 0.1)); }
      magn.rotation.z = 0.2 * Math.sin(t * 3);
      linings.forEach((m, i) => { const s = popIn(t, T.docs - 0.1 + i * 0.15, T.autopsia); m.visible = s > 0.01; m.scale.set(1, Math.max(s, 0.01), 1); m.rotation.z = 0.15 * Math.sin(t * 6 + i); });
      G(xMark, tmp.set(RACK, 1.05, -0.1), 0, 0, popIn(t, T.docs + 0.3, T.autopsia - 0.1) * 0.7, -0.1);
      scraps.forEach((m, i) => { const u = (t - (T.arranc + 0.05 + i * 0.16)) / 1.3; m.visible = u > 0 && u < 1 && t < c[2]; if (!m.visible) return; m.position.set(RACK + 0.06 * (i - 2) + 0.4 * u * (i % 2 ? 1 : -1), 1.82 + 0.35 * u - 1.0 * u * u, 0.0 + 0.05 * i + 0.3 * u); m.rotation.set(u * 6, u * 4, u * 5); m.scale.setScalar(1.3); });
    }
    // autopsia
    const DX2 = TB + 0.62;
    if (t >= T.autopsia - 0.15) {
      show(doctor, { x: DX2, z: -0.95, face: 0.05, look: t < T.veneno ? V(DX2 + 0.3, 1.5, -0.5) : toCam(DX2, 1.5), handR: V(DX2 + 0.3, 1.5 + 0.03 * Math.sin(t * 3), -0.55), wR: 1, handL: V(DX2 - 0.3, 1.2, -0.6), wL: 1,
        y: hop(t, T.enven, 0.12), ...moodAt(t, [[0, 'neutral'], [T.veneno, 'worried'], [T.enven, 'surprised']]) }, t, 4);
      doctor.head.getWorldPosition(head.s1);
      doctor.hand(1, hv); tube.visible = true; tube.position.copy(hv).add(tmp.set(0.0, -0.05, 0.06)); tube.rotation.z = 0.2 * Math.sin(t * 5);
      bubbles.forEach((b, i) => { const u = (t * 1.3 + b.userData.off) % 1; b.position.set(0.012 * Math.sin(i * 2 + t * 6), 0.03 + 0.12 * u, 0.0); b.visible = t < T.veneno + 0.4; });
      clip.visible = true; doctor.hand(0, hv2); clip.position.copy(hv2).add(tmp.set(-0.02, 0.1, 0.1)); clip.rotation.z = 0.1;
      G(xMark, tmp.set(DX2 - 0.48, 1.8, -0.55), 0, 0, popIn(t, T.veneno + 0.05, T.enven - 0.15) * 0.5, -0.1);
      const q = popIn(t, T.enven + 0.1, c[3] + 0.2); qMarks.forEach((m, i) => G(m, head.s1, [-0.26, 0.26, 0][i], [0.24, 0.24, 0.42][i] + 0.04 * Math.sin(t * 5 + i), q * 0.65, 0.12 * Math.sin(t * 4 + i)));
    }
  }
  if (flashK) {
    const CKf = KX - 0.75;
    show(cracker, { x: CKf, z: 0.3, face: 0.35, look: t < T.nadieP ? V(EAS, 1.6, -0.3) : toCam(CKf, 1.4), handR: t < T.nadieP ? V(CKf + 0.45, 1.5, 0.2) : V(CKf + 0.12, 1.66 + 0.04 * Math.sin(t * 14), 0.25), wR: 1, handL: V(CKf - 0.25, 1.0, 0.25), wL: 0.5,
      y: hop(t, T.nadieP, 0.12), tilt: 0.15 * win(t, T.nadieP, c[2], 0.2), ...moodAt(t, [[0, 'neutral'], [T.nadieP, 'worried']]) }, t, 7);
    cracker.head.getWorldPosition(head.cr);
    const lq = popIn(t, T.nadieP + 0.1, c[2] + 0.2); qMarks.forEach((m, i) => G(m, head.cr, [-0.26, 0.26, 0][i], [0.24, 0.24, 0.42][i] + 0.04 * Math.sin(t * 5 + i), lq * 0.65, 0.12 * Math.sin(t * 4 + i)));
  }

  // ---- DESPACHO ----
  const inD = t >= c[3] && t < c[6] && !(t >= T.alguien && t < T.alguien + 1.75);
  pants.visible = scrapRoll.visible = scrapG.visible = book.visible = scrapFit.visible = false; cornerGlow.visible = false; flyCorner.visible = false;
  sheets.forEach(m => { m.visible = false; });
  shelfBooks.forEach((m, i) => { const t0 = T.policia + 0.15 + i * 0.28, u = prog(t, t0, t0 + 0.42), fall = t >= c[5] && t < c[6] ? u : 0; m.position.set(m.userData.x + 0.25 * fall, lerp(1.71, 0.11, fall * fall), lerp(-2.25, -1.55 + 0.12 * i, fall)); m.rotation.set(0, 0.4 * fall, lerp(0, PI / 2, fall)); m.visible = true; });
  if (inD) {
    // hojas del almanaque que vuelan ("meses después")
    sheets.forEach((m, i) => { const u = (t - (c[3] + 0.05 + i * 0.22)) / 0.9; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(CAL.x + 0.6 * u + 0.1 * i, CAL.y - 0.05 - 1.4 * u * u, CAL.z + 0.05 + 1.2 * u); m.rotation.set(-0.6 * u, u * 3, u * 2.5 * (i % 2 ? 1 : -1)); });
    if (t < c[5]) {
      // el empleado con el pantalón, el papelito y el libro
      const hasPants = t < T.dice + 0.4;
      show(doctor, { x: DOC, z: 0.25, face: 0.2, look: t < T.papelito ? V(DOC + 0.1, 0.95, 0.7) : t < c[4] ? V(SCR.x, SCR.y, SCR.z) : t < T.arranc2 - 0.2 ? toCam(DOC, 1.45) : V(BOOKP.x, BOOKP.y, BOOKP.z),
        handL: talk(t, DOC, 0.25, -1, 5), wL: 0.6, handR: hasPants ? V(DOC + 0.4, 1.0, 0.55) : V(DOC + 0.33, 1.18, 0.5), wR: hasPants ? 1 : 0.8,
        y: hop(t, T.papelito - 0.1, 0.12) + hop(t, T.libro, 0.1), ...moodAt(t, [[0, 'neutral'], [T.papelito - 0.1, 'surprised'], [T.persa, 'neutral'], [T.arranc2, 'worried'], [T.libro, 'surprised']]) }, t, 5);
      doctor.head.getWorldPosition(head.s1);
      const pp = 1 - prog(t, T.dice + 0.05, T.dice + 0.4);
      if (pp > 0.01) { pants.visible = true; pants.scale.setScalar(pp); pants.position.set(DOC + 0.47, 1.02 - 0.5 * (1 - pp), 0.58); pants.rotation.z = 0.04 * Math.sin(t * 2.4); }
      POCKET.set(DOC + 0.577, 0.87, 0.62);
      const rise = prog(t, T2.aparece, T.dice - 0.2), open = prog(t, T.dice - 0.1, T.dice + 0.3);
      if (t >= T2.aparece - 0.1) {
        scrapRoll.visible = open < 0.5; tmp.copy(POCKET).lerp(SCR, ease(rise)); tmp.y += 0.25 * Math.sin(rise * PI) + 0.03 * Math.sin(t * 4); scrapRoll.position.copy(tmp); scrapRoll.rotation.z = lerp(0.3, PI / 2, rise) + 0.3 * Math.sin(t * 5) * (1 - rise);
        scrapRoll.scale.setScalar(lerp(0.6, 1.2, prog(t, T2.aparece - 0.1, T2.aparece + 0.3)));
        scrapG.visible = open >= 0.5; scrapG.position.copy(SCR); scrapG.position.y += 0.03 * Math.sin(t * 2.2); scrapG.scale.setScalar(lerp(0.4, 1.2, back(open)));
        scrapG.rotation.set(0, PI * ease(prog(t, T.termin - 0.25, T.termin + 0.25)), 0.05 * Math.sin(t * 2));
        G(bang, head.s1, -0.4, 0.2, popIn(t, T.papelito - 0.05, T.dice), 0.1 * Math.sin(t * 7));
        sparks.forEach((m, i) => { if (t < T.tamam - 0.1 || t > c[4]) return; G(m, SCR, [-0.4, 0.4, -0.36, 0.38, 0, 0.12][i], [0.18, 0.18, -0.16, -0.14, 0.24, -0.24][i], popIn(t, T.tamam - 0.1, c[4]) * (0.5 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
      }
      if (t >= T.arranc2 - 0.2) {
        book.visible = true; book.position.copy(BOOKP); book.position.y += 0.03 * Math.sin(t * 2.3);
        book.scale.setScalar(Math.max(back(lin(t, T.arranc2 - 0.2, T.arranc2 + 0.1)), 0.001));
        const flip = ease(prog(t, T.libro - 0.1, T.libro + 0.35)); book.rotation.set(0, PI * flip + 0.15 * Math.sin(t * 1.4), 0.05 * Math.sin(t * 2.2));
        const rip = prog(t, T.ultima, T.ultima + 0.8);
        cornerPiece.visible = rip <= 0; cornerGlow.visible = rip > 0 && t < T.libro; cornerGlow.material.opacity = 0.5 + 0.3 * Math.sin(t * 12);
        if (rip > 0 && rip < 1) { flyCorner.visible = true; flyCorner.position.set(BOOKP.x + 0.19 - 0.9 * rip, BOOKP.y - 0.27 + 0.5 * Math.sin(rip * PI), BOOKP.z + 0.05 + 0.3 * rip); flyCorner.rotation.set(rip * 4, rip * 3, rip * 6); flyCorner.scale.setScalar(1 - 0.5 * rip); }
        sparks.forEach((m, i) => { if (t < T.rub - 0.15) return; G(m, BOOKP, [-0.42, 0.42, -0.4, 0.4, 0, 0.1][i], [0.32, 0.32, -0.3, -0.28, 0.5, -0.5][i], popIn(t, T.rub - 0.15, c[5] + 0.1) * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i); });
      }
    } else if (t < T.alguien) {
      // la policía busca el libro: lupa, libros que se caen
      show(detective, { x: DETS, z: 0.15, face: 0.2 * Math.sin(t * 2.2), look: t < T.policia - 0.1 || t >= T.busca + 0.8 ? toCam(DETS, 1.45) : V(DX + 3.0 + 0.6 * Math.sin(t * 3), 1.6, -1.8), handR: t > T.libro2 - 0.2 || t < T.policia - 0.1 ? V(DETS + 0.2, 1.02, 0.65) : V(DETS + 0.4, 1.35 + 0.08 * Math.sin(t * 5), 0.45), wR: 1, handL: talk(t, DETS, 0.15, -1, 2), wL: 0.6,
        y: hop(t, T.raro, 0.14), ...moodAt(t, [[0, 'sly'], [T.raro, 'surprised'], [T.busca, 'worried'], [T.libro2 || T.busca + 0.6, 'angry']]) }, t, 3);
      detective.head.getWorldPosition(head.dt);
      magn.visible = true; detective.hand(1, hv); magn.position.copy(hv).add(tmp.set(0.02, 0.18, 0.1)); magn.rotation.z = 0.25 * Math.sin(t * 4);
      shelfBooks.forEach((m, i) => { const t0 = T.policia + 0.15 + i * 0.28; puffC(t, t0 + 0.42, m.userData.x + 0.25, -1.55 + 0.12 * i, i % 2 ? 1 : -1, 0.1); });
      G(bang, head.dt, -0.32, 0.22, popIn(t, T.raro - 0.05, T.policia - 0.1) * 0.8, 0.1 * Math.sin(t * 7));
      const q = popIn(t, T.busca + 0.7, T.alguien + 0.2); qMarks.forEach((m, i) => G(m, head.dt, [-0.26, 0.26, 0][i], [0.24, 0.24, 0.42][i] + 0.04 * Math.sin(t * 5 + i), q * 0.7, 0.12 * Math.sin(t * 4 + i)));
    } else {
      // vuelve con el libro: la página rota y el papelito que encaja
      show(detective, { x: DETB, z: 0.2, face: -0.2, look: t < T.encaja + 0.4 ? V(BOOK2.x, BOOK2.y, BOOK2.z) : toCam(DETB, 1.45), handL: V(BOOK2.x + 0.12, 1.2, 0.58), wL: 1, handR: talk(t, DETB, 0.2, 1, 3), wR: 0.6,
        y: hop(t, T.justo, 0.16), ...moodAt(t, [[0, 'neutral'], [T.rota, 'surprised'], [T.justo, 'happy']]) }, t, 3);
      detective.head.getWorldPosition(head.dt);
      book.visible = true; book.position.copy(BOOK2); book.position.y += 0.02 * Math.sin(t * 2.4); book.rotation.set(0, 0.12 * Math.sin(t * 1.3), 0.05 * Math.sin(t * 2)); book.scale.setScalar(1);
      cornerPiece.visible = false; cornerGlow.visible = t >= T.rota - 0.1 && t < T.encaja + 0.3; cornerGlow.material.opacity = 0.5 + 0.3 * Math.sin(t * 12);
      const fit = prog(t, T.encaja - 0.35, T.encaja + 0.25);
      if (t >= T2.pap2 - 0.1) { scrapFit.visible = true; tmp.copy(book.position).add(tmp2.set(0.17, -0.31, 0.03)); scrapFit.position.set(BOOK2.x - 0.55, BOOK2.y + 0.25, 0.9).lerp(tmp, ease(fit)); scrapFit.position.y += 0.2 * Math.sin(PI * fit) + 0.03 * Math.sin(t * 4) * (1 - fit); scrapFit.scale.setScalar(lerp(1.6, 1, fit)); scrapFit.rotation.z = lerp(0.3, -0.45, fit) + 0.3 * Math.sin(fit * 9) * (1 - fit); }
      G(okMark, BOOK2, -0.12, -0.12, popIn(t, T.justo - 0.05, c[6] + 0.2) * 0.8, 0);
      sparks.forEach((m, i) => G(m, BOOK2, [-0.36, 0.36, -0.34, 0.34, 0.2, -0.2][i], [0.3, 0.3, -0.3, -0.26, -0.45, -0.45][i], popIn(t, T.justo - 0.05, c[6] + 0.2) * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i));
    }
  }
  // ---- CALLE: alguien encuentra el libro en su auto ----
  const inS = t >= T.alguien && t < T.alguien + 1.75;
  door.rotation.y = 1.1 * ease(prog(t, T.alguien + 0.1, T.alguien + 0.45)); seatGlow.visible = inS && t < T.encuentra + 0.5; seatGlow.material.opacity = 0.4 + 0.3 * Math.sin(t * 10);
  if (inS) {
    const CVX = SX - 0.95;
    show(civil, { x: CVX, z: 0.35, face: t < T.encuentra + 0.3 ? 0.7 : 0.2, look: t < T.encuentra + 0.3 ? V(SX - 0.25, 0.9, -0.5) : toCam(CVX, 1.45), handR: t < T.encuentra ? V(SX - 0.55, 1.0, 0.5) : V(CVX + 0.38, 1.38, 0.62), wR: 1, handL: talk(t, CVX, 0.35, -1, 6), wL: 0.5,
      y: hop(t, T.encuentra + 0.3, 0.16), ...moodAt(t, [[0, 'neutral'], [T.encuentra, 'surprised'], [T.encuentra + 0.5, 'happy']]) }, t, 6);
    civil.head.getWorldPosition(head.ci);
    const fly = prog(t, T.encuentra - 0.05, T.encuentra + 0.4);
    if (fly > 0) { book.visible = true; civil.hand(1, hv); tmp.set(SX - 0.25, 0.85, -0.45).lerp(tmp2.copy(hv).add(V(0.08, 0.12, 0.06)), ease(fly)); tmp.y += 0.45 * Math.sin(PI * fly); book.position.copy(tmp); book.rotation.set(0, PI + 0.15 * Math.sin(t * 2), (1 - fly) * 3); book.scale.setScalar(lerp(0.5, 0.9, fly)); }
    G(bang2, head.ci, -0.4, 0.2, popIn(t, T.encuentra, T.alguien + 1.75), 0.1 * Math.sin(t * 7));
    sparks.forEach((m, i) => G(m, book.position, [-0.36, 0.36, -0.34, 0.34, 0, 0.1][i], [0.32, 0.32, -0.3, -0.26, 0.48, -0.48][i], popIn(t, T.encuentra + 0.35, T.alguien + 1.75) * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i));
    puffA(t, T.alguien + 0.3, SX - 0.3, 0.3, 1);
  }

  // ---- CÓDIGO ----
  const inK = t >= c[6] && t < c[8];
  const reveal = inK ? lin(t, T.cinco - 0.4, T.mayus + 1.0) * 5.2 : t >= c[8] && t < c[9] ? 5 : 0;
  drawCode(inK ? Math.min(reveal, 5) : flashK ? 5 : 0);
  codeBook.visible = codeGlow.visible = inK || flashK; spyCam.visible = false;
  balls.forEach(b => { b.visible = false; });
  if (inK && t < c[7]) {
    const line = Math.min(4, Math.floor(Math.max(reveal, 0)));
    const throwing = [0, 1, 2].map(i => T.nadie2 + 0.05 + i * 0.45);
    const raise = throwing.some(tt => t > tt - 0.25 && t < tt + 0.05);
    show(cracker, { x: CK, z: 0.3, face: 0.35, look: t < T.parece ? V(EAS, 1.95 - 0.21 * line, -0.3) : toCam(CK, 1.4), handR: raise ? V(CK + 0.25, 1.55, 0.5) : t < T.parece ? V(CK + 0.45, 1.6 - 0.12 * line, 0.2) : V(CK + 0.12, 1.66, 0.25), wR: 1, handL: V(CK - 0.25, 1.0, 0.25), wL: 0.5,
      y: hop(t, T.parece, 0.12), tilt: 0.15 * win(t, T.nadie2, c[7], 0.2), ...moodAt(t, [[0, 'neutral'], [T.parece, 'surprised'], [T.nadie2, 'angry']]) }, t, 7);
    cracker.head.getWorldPosition(head.cr);
    balls.forEach((b, i) => { const u = (t - throwing[i]) / 0.65; if (u < 0) return; b.visible = true; const uu = Math.min(u, 1); b.position.set(CK + 0.3 - 0.75 * uu + 0.1 * i, Math.max(0.07, 1.5 + 0.7 * uu - 2.1 * uu * uu), 0.5 + 0.45 * uu); b.rotation.set(uu * 7, uu * 5, 0); });
    const lq = popIn(t, T.parece + 0.2, c[7]); qMarks.forEach((m, i) => G(m, head.cr, [-0.26, 0.26, 0][i], [0.24, 0.24, 0.42][i] + 0.04 * Math.sin(t * 5 + i), lq * 0.65, 0.12 * Math.sin(t * 4 + i)));
    if (t >= T.nadie2 - 0.7) {
      show(cracker2, { ...(t < T.nadie2 ? go(t, T.nadie2 - 0.7, T.nadie2, KX + 2.8, CK2, 0.45) : { x: CK2, face: -0.35, look: toCam(CK2, 1.45) }), z: 0.45, handR: t > T.nadie2 + 0.1 ? V(CK2 + 0.12, 1.7 + 0.04 * Math.sin(t * 14), 0.4) : undefined, wR: t > T.nadie2 + 0.1 ? 1 : 0,
        ...moodAt(t, [[0, 'neutral'], [T.nadie2, 'worried']]) }, t, 8);
      cracker2.head.getWorldPosition(head.cp);
      const q2 = popIn(t, T.nadie2 + 0.2, c[7]); qMarks2.forEach((m, i) => G(m, head.cp, [-0.26, 0.26, 0][i], [0.24, 0.24, 0.42][i] + 0.04 * Math.sin(t * 5 + i), q2 * 0.6, 0.12 * Math.sin(t * 4 + i)));
    }
  }
  // espía (teoría)
  if (t >= c[7] && t < c[8]) {
    const peek = prog(t, T.espia - 0.15, T.espia + 0.5);
    show(spy, { x: lerp(KX + 4.6, SPX, back(peek)), z: lerp(-0.4, 0.15, peek), face: lerp(-1.2, -0.2, peek), look: V(SPX - 1.6 * Math.sin(t * 1.8), 1.35, 2.8), lean: 0.12 * (1 - peek), y: hop(t, T.teoria, 0.12),
      handR: V(SPX + 0.17, 1.4, 0.55), wR: win(t, T.guerra - 0.3, T.teoria, 0.15), handL: V(SPX - 0.34, 0.98 + 0.25 * win(t, T.teoria, T.nunca, 0.15), 0.35), wL: 0.5,
      ...moodAt(t, [[0, 'sly'], [T.teoria, 'neutral'], [T.nunca, 'worried']]) }, t, 9);
    spy.head.getWorldPosition(head.sp);
    const cw = win(t, T.guerra - 0.3, T.teoria, 0.15);
    if (cw > 0.02) { spyCam.visible = true; spy.hand(1, hv); spyCam.position.copy(hv).add(tmp.set(0.0, 0.08, 0.08)); spyCam.scale.setScalar(cw); spyCam.rotation.z = 0.1 * Math.sin(t * 3); flash.material.opacity = Math.max(0, 1 - Math.abs(t - (T.guerra + 0.2)) * 8) + Math.max(0, 1 - Math.abs(t - (T.guerra + 0.65)) * 8); flash.material.opacity *= 0.55; flash.scale.setScalar(0.25 + 0.5 * flash.material.opacity); }
    const q = popIn(t, T.teoria, c[8]); qMarks.forEach((m, i) => G(m, head.sp, [-0.26, 0.26, 0][i], [0.24, 0.24, 0.42][i] + 0.04 * Math.sin(t * 5 + i), q * 0.65, 0.12 * Math.sin(t * 4 + i)));
    G(xMark, tmp.set(SPX + 0.38, 1.0, 0.45), 0, 0, popIn(t, T.nunca, c[8] + 0.1) * 0.6, -0.1);
  }
  curtainK.rotation.y = 0.05 * Math.sin(t * 1.1) + 0.25 * win(t, T.espia - 0.3, T.espia + 0.6, 0.2);

  // ---- LABORATORIO 2022 ----
  const inL = t >= c[8] && t < c[10];
  tweez.visible = hairFree.visible = hairGlow2.visible = gear.visible = false;
  if (inL) {
    drawDna(t);
    const grab = prog(t, T.pelo - 0.15, T.pelo + 0.3), pull = prog(t, T.pelo + 0.35, T.pegado ? T.pegado : T.pelo + 0.9);
    const inHand = t >= T.yeso - 0.6;
    show(sci1, { x: S1X, z: 0.2, face: 0.3, look: t < T.adn ? V(MASK.x, 1.5, -1.0) : t < T.yeso - 0.6 ? toCam(S1X, 1.45) : V(S1X + 0.35, 1.45, 0.6), handR: inHand ? V(S1X + 0.38, 1.45, 0.55) : talk(t, S1X, 0.2, 1, 4), wR: inHand ? 1 : 0.6, handL: talk(t, S1X, 0.2, -1, 4), wL: 0.6,
      y: hop(t, T2.invest, 0.12) + hop(t, T.melb, 0.12), ...moodAt(t, [[0, 'neutral'], [T.pelo, 'surprised'], [T.dicen, 'happy'], [T.pero, 'worried']]) }, t, 10);
    sci1.head.getWorldPosition(head.s1);
    show(sci2, { x: S2X, z: 0.2, face: -0.35, look: t < T.dicen ? V(MON.x, 1.6, -1.0) : toCam(S2X, 1.45), handR: talk(t, S2X, 0.2, 1, 5), wR: 0.6, handL: V(S2X - 0.38, 1.3, 0.4), wL: 0.5,
      y: hop(t, T2.invest + 0.1, 0.12) + hop(t, T.ing, 0.14) + hop(t, T.melb, 0.1), ...moodAt(t, [[0, 'neutral'], [T.carl, 'happy'], [T.pero, 'worried']]) }, t, 11);
    sci2.head.getWorldPosition(head.w);
    if (t >= T.pero - 0.3) {
      show(cop, { ...(t < T.pero + 0.5 ? go(t, T.pero - 0.3, T.pero + 0.5, LX + 5.0, CPX, 0.5) : { x: CPX, face: -0.3, look: toCam(CPX, 1.45), tilt: 0.16 * Math.sin((t - T.pero) * 7) * win(t, T.conf - 0.4, c[10], 0.2) }), z: 0.35,
        handL: t > T.pero + 0.5 ? V(CPX - 0.3, 1.25 + 0.08 * Math.sin(t * 9), 0.6) : undefined, wL: t > T.pero + 0.5 ? 1 : 0, ...moodAt(t, [[0, 'neutral'], [T.conf - 0.3, 'angry']]) }, t, 12);
      cop.head.getWorldPosition(head.cp);
      G(xMark, head.cp, 0.0, 0.42, popIn(t, T.conf - 0.1, c[10] + 0.1) * 0.6, -0.1);
    }
    // pinza que saca el pelo de la máscara
    hair.visible = grab <= 0.5;
    if (t >= T.pelo - 0.6 && t < c[9]) {
      tweez.visible = true; hairFree.visible = grab > 0.5; hairGlow2.visible = hairFree.visible;
      const hp0 = tmp.set(MASK.x + 0.1, MASK.y + 0.36, MASK.z + 0.04);
      if (!inHand) {
        const app = prog(t, T.pelo - 0.6, T.pelo - 0.1);
        tweez.position.set(lerp(MASK.x + 0.35, hp0.x, app) + 0.15 * pull, lerp(MASK.y + 0.75, hp0.y + 0.02, app) + 0.35 * pull, lerp(-0.7, hp0.z + 0.03, app) + 0.35 * pull); tweez.rotation.z = 0.5 - 0.2 * pull;
      } else { sci1.hand(1, hv); tweez.position.copy(hv).add(tmp2.set(0.0, 0.05, 0.05)); tweez.rotation.z = 0.3 + 0.1 * Math.sin(t * 4); }
      hairFree.position.copy(tweez.position).add(tmp2.set(0.0, -0.02, 0.01)); hairGlow2.position.copy(hairFree.position); hairGlow2.position.z += 0.01; hairGlow2.material.opacity = 0.4 + 0.3 * Math.sin(t * 8);
    }
    hairGlow.material.opacity = 0.35 + 0.4 * Math.sin(t * 5); hairGlow.visible = t >= T.adn && grab <= 0.5;
    maskG.rotation.y = 0.12 * Math.sin(t * 0.9);
    const n = Math.min(9, Math.floor(lin(t, T.dicen - 0.2, T.webb - 0.1) * 9.99)); drawTree(t >= T.dicen - 0.3 ? n : 0, 0);
    G(bang, head.s1, -0.4, 0.2, popIn(t, T.pelo + 0.2, T.yeso + 0.6), 0.1 * Math.sin(t * 7));
    sparks.forEach((m, i) => G(m, tmp.set(LX + 4.4, 1.95, -2.2), [-0.62, 0.62, -0.55, 0.55, 0.15, -0.15][i], [0.42, 0.42, -0.42, -0.42, 0.5, -0.5][i], popIn(t, T.webb - 0.1, T.ing + 0.2) * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i));
    const gk = popIn(t, T.ing - 0.05, T.pero - 0.2);
    if (gk > 0.02) { gear.visible = true; gear.position.set(head.w.x + 0.3, head.w.y + 0.38 + 0.03 * Math.sin(t * 4), head.w.z + 0.3); gear.scale.setScalar(gk * 0.75); gear.rotation.z = t * 3; }
  }
  treeBoard.visible = inL && t >= T.dicen - 0.6; monitor.visible = inL; maskG.visible = inL;
}
T.pegado = at('pegado', c[8]); T.melb = at('melbourne', c[9]); T.libro2 = at('libro', c[5]);
T.alguien = at('alguien', c[5]);

const H = HEADP, M = MANC;
k.shots([
  // playa: la imagen más fuerte desde el cuadro 0
  { t: 0, pos: [M.x - 0.45, 1.4, 4.4], look: [M.x - 0.3, 0.4, M.z] },
  { t: 1.25, pos: [M.x + 1.5, 0.95, M.z + 3.3], look: [M.x - 0.25, 0.45, M.z] },
  { t: T.playa + 0.45, pos: [BX + 3.55, 1.35, 5.6], look: [BX + 3.55, 1.05, 0] },
  { t: T.nadie - 0.2, pos: [BX + 3.05, 1.62, 2.9], look: [BX + 3.05, 1.55, 0.35] },
  // morgue: etiquetas arrancadas
  { t: c[1], pos: [RACK, 1.5, 2.8], look: [RACK, 1.45, -0.3], cut: true },
  { t: T.etiq - 0.1, pos: [RACK, 1.82, 1.9], look: [RACK, 1.78, -0.3] },
  // adelanto: el código
  { t: T.esconde - 0.1, pos: [EAS, 1.75, 2.9], look: [EAS, 1.72, -0.28], cut: true },
  { t: T.nadieP + 0.1, pos: [KX - 0.75, 1.6, 2.85], look: [KX - 0.75, 1.52, 0.3] },
  // morgue: documentos y autopsia
  { t: c[2], pos: [MX + 1.5, 1.6, 6.9], look: [MX + 1.5, 1.3, 0], cut: true },
  { t: T.docs + 0.25, pos: [RACK, 1.5, 2.8], look: [RACK, 1.45, -0.3] },
  { t: T.autopsia - 0.1, pos: [TB + 0.15, 2.05, 6.0], look: [TB + 0.15, 1.05, -0.2] },
  { t: T.veneno - 0.25, pos: [TB + 0.7, 1.68, 1.95], look: [TB + 0.7, 1.55, -0.8] },
  { t: T.enven - 0.6, pos: [TB + 0.1, 1.8, 4.6], look: [TB + 0.1, 1.2, -0.5] },
  { t: T.enven + 0.05, pos: [TB + 0.68, 1.7, 2.0], look: [TB + 0.68, 1.6, -0.95] },
  // despacho: pantalón, papelito, libro
  { t: c[3], pos: [DX - 0.6, 1.6, 5.9], look: [DX - 0.6, 1.4, 0], cut: true },
  { t: T.bolsillo - 0.1, pos: [DOC + 0.36, 1.25, 4.0], look: [DOC + 0.36, 1.15, 0.5] },
  { t: T2.aparece - 0.1, pos: [DOC + 0.577, 0.95, 1.85], look: [DOC + 0.577, 0.9, 0.62] },
  { t: T.papelito + 0.4, pos: [DX - 0.02, 1.5, 4.3], look: [DX - 0.02, 1.4, 0.5] },
  { t: T.dice - 0.1, pos: [SCR.x, 1.58, 2.9], look: [SCR.x, 1.55, 0.6] },
  { t: c[4], pos: [DX + 0.0, 1.58, 4.6], look: [DX + 0.0, 1.45, 0.4] },
  { t: T.termin - 0.35, pos: [SCR.x, 1.6, 2.8], look: [SCR.x, 1.55, 0.6] },
  { t: T.arranc2 - 0.15, pos: [BOOKP.x, 1.66, 2.75], look: [BOOKP.x, 1.64, 0.5] },
  { t: T.libro - 0.15, pos: [BOOKP.x - 0.45, 1.3, 2.6], look: [BOOKP.x, 1.5, 0.5] },
  { t: T.rub - 0.1, pos: [DX + 0.45, 1.6, 6.9], look: [DX + 0.45, 1.35, 0.4] },
  { t: c[5], pos: [DETS, 1.62, 2.8], look: [DETS, 1.55, 0.15] },
  { t: T.policia - 0.1, pos: [DX + 2.6, 1.6, 4.8], look: [DX + 2.6, 1.4, -0.6] },
  { t: T.libro2 - 0.1, pos: [DETS, 1.62, 2.7], look: [DETS, 1.55, 0.15] },
  // calle: el auto
  { t: T.alguien, pos: [SX + 0.15, 1.45, 8.5], look: [SX + 0.15, 0.95, -0.4], cut: true },
  { t: T.encuentra + 0.45, pos: [SX - 0.73, 1.55, 3.7], look: [SX - 0.73, 1.45, 0.4] },
  // despacho: encaja
  { t: T.alguien + 1.75, pos: [DX + 1.2, 1.55, 4.2], look: [DX + 1.2, 1.4, 0.4], cut: true },
  { t: T2.pap2 - 0.1, pos: [BOOK2.x - 0.1, 1.42, 2.85], look: [BOOK2.x - 0.1, 1.38, 0.62] },
  // código
  { t: c[6], pos: [KX - 0.25, 1.55, 6.6], look: [KX - 0.25, 1.3, 0], cut: true },
  { t: T.cinco - 0.15, pos: [EAS, 1.75, 2.9], look: [EAS, 1.72, -0.28] },
  { t: T.mayus - 0.1, pos: [EAS + 0.9, 1.4, 2.4], look: [EAS, 1.68, -0.28] },
  { t: T.parece - 0.1, pos: [CK - 0.1, 1.6, 2.75], look: [CK - 0.1, 1.52, 0.3] },
  { t: T.nadie2 - 0.15, pos: [KX + 0.15, 1.55, 7.4], look: [KX + 0.15, 1.3, 0] },
  { t: c[7], pos: [KX + 2.6, 1.55, 4.1], look: [KX + 2.6, 1.4, 0] },
  { t: T.guerra - 0.2, pos: [SPX + 0.08, 1.6, 2.75], look: [SPX + 0.08, 1.52, 0.15] },
  { t: T.teoria - 0.15, pos: [SPX - 0.1, 1.6, 4.3], look: [SPX - 0.1, 1.45, 0] },
  { t: T.nunca - 0.1, pos: [SPX + 0.05, 1.52, 3.1], look: [SPX + 0.05, 1.42, 0.1] },
  // laboratorio
  { t: c[8], pos: [LX + 0.12, 1.6, 8.1], look: [LX + 0.12, 1.35, 0], cut: true },
  { t: T2.invest - 0.15, pos: [LX - 0.32, 1.62, 2.75], look: [LX - 0.32, 1.55, 0.2] },
  { t: T.adn - 0.15, pos: [MON.x, 1.64, 1.25], look: [MON.x, 1.64, -0.98] },
  { t: T.pelo - 0.45, pos: [MASK.x + 0.08, 1.7, 1.0], look: [MASK.x + 0.08, 1.65, -1.0] },
  { t: T.yeso - 0.6, pos: [LX - 0.27, 1.6, 4.6], look: [LX - 0.27, 1.45, -0.3] },
  { t: c[9] - 0.05, pos: [LX + 4.4, 1.95, 1.1], look: [LX + 4.4, 1.95, -2.35] },
  { t: T.ing - 0.15, pos: [S2X, 1.62, 2.75], look: [S2X, 1.55, 0.2] },
  { t: T.melb - 0.1, pos: [LX + 0.42, 1.6, 6.5], look: [LX + 0.42, 1.4, 0.2] },
  { t: T.pero - 0.1, pos: [LX + 1.62, 1.58, 6.0], look: [LX + 1.62, 1.4, 0.2] },
  { t: T.conf - 0.4, pos: [CPX, 1.62, 2.85], look: [CPX, 1.55, 0.35] },
  // final: otra vez la playa
  { t: c[10], pos: [M.x - 0.3, 1.5, 5.0], look: [M.x - 0.3, 0.5, M.z], cut: true },
  { t: T2.sabe - 0.15, pos: [H.x - 0.25, 1.1, H.z + 3.0], look: [H.x - 0.35, 0.55, H.z] },
  { t: T2.como - 0.15, pos: [M.x + 1.4, 1.0, M.z + 2.6], look: [M.x, 0.45, M.z] },
  { t: T2.ni - 0.15, pos: [M.x - 0.1, 1.45, 4.6], look: [M.x + 0.05, 0.8, M.z] },
], { sway: 0.028, push: 0.085, move: 0.28 });
k.follow(() => head.dr);

// ---------------- carteles ----------------
tag({ text: 'Muerto en la playa', big: true, off: BIG, from: -0.4, to: T.nadie - 0.3 });
tag({ text: '¿Quién es?', big: true, off: BIG, from: T.nadie - 0.15, to: c[1] });
tag({ text: 'Sin etiquetas', big: true, off: BIG, from: T.etiq - 0.2, to: T.esconde - 0.15 });
tag({ text: 'Un código…', big: true, off: BIG, from: T.esconde, to: T.nadieP });
tag({ text: 'Nadie lo descifró', big: true, off: BIG, from: T.nadieP + 0.1, to: c[2] });
tag({ text: 'Sin documentos', big: true, off: BIG, from: T.docs - 0.1, to: T.autopsia - 0.15 });
tag({ text: 'Adelaida, 1948', big: true, off: BIG, from: T.autopsia - 0.1, to: T.veneno - 0.15 });
tag({ text: 'Sin veneno', big: true, off: BIG, from: T.veneno - 0.1, to: T.enven - 0.3 });
tag({ text: '¿Envenenado?', big: true, off: BIG, from: T.enven - 0.25, to: c[3] });
tag({ text: 'Meses después', big: true, off: BIG, from: c[3] + 0.05, to: T.bolsillo - 0.15 });
tag({ text: 'Bolsillo escondido', big: true, off: BIG, from: T.bolsillo, to: T.papelito - 0.1 });
tag({ text: 'Tamám Shud', big: true, off: BIG, from: T.tamam - 0.1, to: c[4] });
tag({ text: 'Persa: «terminado»', big: true, off: BIG, from: T.persa - 0.05, to: T.arranc2 - 0.2 });
tag({ text: 'Última página', big: true, off: BIG, from: T.ultima - 0.05, to: T.libro - 0.15 });
tag({ text: 'Libro de poemas', big: true, off: BIG, from: T.libro - 0.1, to: T.rub - 0.15 });
tag({ text: 'Rubaiyat', big: true, off: BIG, from: T.rub - 0.1, to: c[5] });
tag({ text: 'Lo más raro…', big: true, off: BIG, from: c[5] + 0.05, to: T.policia - 0.15 });
tag({ text: 'Buscan el libro', big: true, off: BIG, from: T.policia - 0.05, to: T.alguien - 0.1 });
tag({ text: '¡En un auto!', big: true, off: BIG, from: T.encuentra - 0.05, to: T.alguien + 1.7 });
tag({ text: 'Página rota', big: true, off: BIG, from: T.rota - 0.1, to: T2.pap2 - 0.1 });
tag({ text: '¡Encaja!', big: true, off: BIG, from: T.encaja, to: c[6] });
tag({ text: '5 líneas', big: true, off: BIG, from: T.cinco - 0.1, to: T.parece - 0.15 });
tag({ text: 'Sin descifrar', big: true, off: BIG, from: T.parece, to: c[7] - 0.1 });
tag({ text: 'Teoría: ¿espía?', big: true, off: BIG, from: T.espia, to: T.nunca - 0.1 });
tag({ text: 'Sin pruebas', big: true, off: BIG, from: T.nunca, to: c[8] });
tag({ text: '2022', big: true, off: BIG, from: T.anio - 0.1, to: T.adn - 0.15 });
tag({ text: 'ADN de un pelo', big: true, off: BIG, from: T.adn, to: c[9] - 0.1 });
tag({ text: 'Carl Webb', big: true, off: BIG, from: T.carl, to: T.ing - 0.1 });
tag({ text: 'Ingeniero', big: true, off: BIG, from: T.ing, to: T.melb - 0.1 });
tag({ text: 'De Melbourne', big: true, off: BIG, from: T.melb, to: T.pero - 0.1 });
tag({ text: 'Sin confirmar', big: true, off: BIG, from: T.pero + 0.1, to: c[10] });
tag({ text: 'Hasta hoy', big: true, off: BIG, from: T2.hasta - 0.1, to: T2.como - 0.2 });
tag({ text: '¿Cómo murió?', big: true, off: BIG, from: T2.como - 0.1, to: T2.ni - 0.2 });
tag({ text: '¿Y el código?', big: true, off: BIG, from: T2.ni, to: END + 1 });

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
sfx(T.playa + 1.0, 'pop', 0.6);
sfx(T.docs, 'tap', 0.6); sfx(T.arranc + 0.05, 'puff', 0.45);
sfx(T.veneno, 'tap', 0.6);
sfx(c[3] + 0.05, 'puff', 0.35);
sfx(T.tamam - 0.3, 'riser_to', 1); sfx(T.tamam - 0.3, 'boom', 0.5);
sfx(T.ultima + 0.05, 'puff', 0.45);
sfx(T.policia + 0.57, 'thud', 0.5); sfx(T.policia + 1.13, 'thud', 0.45);
sfx(T.alguien + 0.1, 'clang', 0.4);
sfx(T.encaja + 0.2, 'tap', 0.8); sfx(T.justo, 'boom', 0.45);
sfx(T.cinco, 'tap', 0.5); sfx(T.cinco + 0.5, 'tap', 0.5); sfx(T.cinco + 1.0, 'tap', 0.5); sfx(T.cinco + 1.5, 'tap', 0.5);
sfx(T.nadie2 + 0.6, 'thud', 0.35);
sfx(T.espia, 'whoosh', 0.6); sfx(T.guerra + 0.2, 'tap', 0.5);
sfx(T.dicen, 'riser_to', 1); sfx(T.carl - 0.2, 'boom', 0.5);
sfx(T.pero + 0.1, 'thud', 0.5);
sfx(T.nadie3, 'riser_to', 1); sfx(T.nadie3, 'boom', 0.55);

k.run(frame);
