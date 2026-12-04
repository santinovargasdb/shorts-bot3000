// Episodio: la compra de Alaska (1867). Decorados uno al lado del otro en x:
// OFICINA (0: Washington de noche, mapa en la pared, escritorio, reloj), NIEVE (30-82: fuerte ruso con auroras,
// jardín de osos polares, Klondike, playa de Nome y torres de petróleo, todo seguido para viajar sin corte)
// y CALLE (130: diarios, gente que se ríe y la heladera con forma de Alaska).
// Tiempos de out/alaska/timing.json (python -m anim3d.narrar alaska).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting, windowPic, facade, lamp, hills } from '/lib/decor.js';

const k = await setup('alaska');
const { scene, c, at, END, sfx, tag, BIG } = k;
const OX = 0, FX = 38, GX = 46, KX = 58, NMX = 68, PX = 78, SX = 130;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0), tmpB = V(0, 0, 0);
const UP = V(0, 1, 0);

// ---------- tiempos (palabras) ----------
const estT = c[1], morT = at('morian', 0), risaT = at('risa', 0);
const alaT = at('dos', c[1]), acreT0 = at('acre', c[1]), peroT = at('pero', c[1]), nieveT = at('nieve', c[1]), algoT = at('algo', c[1]), imagT = at('imagin', c[1]);
const rusT = at('rusia', c[2]), lejT = at('lejos', c[2]), plataT = at('plata', c[2]), venT = at('venta', c[2]);
const embT = at('embajador', c[3]), secT = at('secretario', c[3]), sewT = at('seward', c[3]);
const nocheT = at('noche', c[4]), firT = at('firman', c[4]), cuaT = at('cuatro', c[4]);
const precT = at('precio', c[5]), sieteT = at('siete', c[5]), dolT = at('dolares', c[5]), dosT = dolT + 0.6;
const burT = at('burlan', c[6]), llamT = at('llaman', c[6]), locT = at('locura', c[6]), helT = at('heladera', c[6]);
const diaT = at('diario', c[7]), jarT = at('jardin', c[7]), ososT = at('osos', c[7]);
const hastaT = at('hasta', c[8]), novT = at('mil', c[8]), oroT = at('oro', c[8]), kloT = at('klondike', c[8]), juT = at('justo', c[8]), milesT = at('miles', c[8]);
const nomeT = at('nome', c[9]), arenaT = at('arena', c[9]);
const yT = at('y', c[10]), sesT = at('mil', c[10]), petT = at('petroleo', c[10]), pruT = at('prudhoe', c[10]);
const llenaT = at('llena', c[11]);
const OPEN2 = c[11] + 0.45;                           // la heladera se abre llena de tesoros

// ---------- utilidades ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function placeBar(m, a, b) { tmpB.copy(b).sub(a); const L = tmpB.length() || 1e-4; m.position.copy(a).addScaledVector(tmpB, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UP, tmpB.multiplyScalar(1 / L)); }
function bar(parent, a, b, r, mat = INK) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), mat.isMaterial ? mat : flat(mat)); m.castShadow = true; placeBar(m, a, b); parent.add(m); return m; }
/** Ojo de dibujo (aro, blanco, pupila y brillo) apoyado sobre una esfera de radio r en la dirección dir. */
function eyeOn(parent, dir, r, size = 0.045) {
  const e = new THREE.Group(), p = dir.clone().normalize();
  const ring = new THREE.Mesh(new THREE.CircleGeometry(size, 20), INK); ring.scale.y = 1.15; e.add(ring);
  const wh = new THREE.Mesh(new THREE.CircleGeometry(size * 0.78, 20), basic(0xffffff)); wh.scale.y = 1.15; wh.position.z = 0.002; e.add(wh);
  const pu = new THREE.Mesh(new THREE.CircleGeometry(size * 0.42, 14), INK); pu.position.set(0, -size * 0.08, 0.004); e.add(pu);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(size * 0.15, 8), basic(0xffffff)); sh.position.set(size * 0.22, size * 0.25, 0.006); e.add(sh);
  e.quaternion.setFromUnitVectors(V(0, 0, 1), p); e.position.copy(p).multiplyScalar(r + 0.004); parent.add(e); return e;
}
const sph = (r, color, w = 0.014, seg = 16) => outlined(new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), flat(color)), w);
const drawUS = (g, W, H) => {
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#c8202f'; g.fillRect(0, i * H / 13, W, H / 13 + 1); }
  const cw = W * 0.42, ch = H * 7 / 13; g.fillStyle = '#26408f'; g.fillRect(0, 0, cw, ch);
  g.fillStyle = '#ffffff'; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(cw * (i + 0.5) / 6, ch * (j + 0.5) / 4, H * 0.025, 0, 7); g.fill(); }
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H);
};
const drawRU = (g, W, H) => { ['#ffffff', '#2f5fb8', '#d63c3c'].forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * H / 3, W, H / 3 + 1); }); g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); };
const drawUK = (g, W, H) => {
  g.fillStyle = '#1f3f8f'; g.fillRect(0, 0, W, H); g.lineCap = 'butt';
  g.strokeStyle = '#ffffff'; g.lineWidth = H * 0.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke();
  g.strokeStyle = '#c8202f'; g.lineWidth = H * 0.07; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(W / 2 - H * 0.17, 0, H * 0.34, H); g.fillRect(0, H / 2 - H * 0.17, W, H * 0.34);
  g.fillStyle = '#c8202f'; g.fillRect(W / 2 - H * 0.1, 0, H * 0.2, H); g.fillRect(0, H / 2 - H * 0.1, W, H * 0.2);
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H);
};
const flags = [];
function makeFlag(parent, draw, w, h, x, y, z, pole = 2.2) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  if (pole > 0) {
    const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, pole, 10), flat(0xe8e2d0)), 0.012); p.position.y = pole / 2; g.add(p);
    const knob = sph(0.06, 0xffd23a, 0.012); knob.position.y = pole + 0.04; g.add(knob);
  }
  const geo = new THREE.PlaneGeometry(w, h, 14, 2); geo.translate(w / 2 + 0.03, 0, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: cvTex(256, Math.round(256 * h / w), draw), side: THREE.DoubleSide }));
  m.position.y = pole > 0 ? pole - h / 2 - 0.05 : 0; g.add(m);
  const pos = geo.attributes.position, x0 = Float32Array.from({ length: pos.count }, (_, i) => pos.getX(i)), ph = flags.length * 1.7;
  flags.push(t => { for (let i = 0; i < pos.count; i++) { const u = x0[i] / w; pos.setZ(i, 0.1 * w * u * Math.sin(u * 7 - t * 7 + ph)); } pos.needsUpdate = true; });
  return g;
}
/** Palabra suelta con borde (JA, Z...) siempre por delante, más ancha que glyph. */
function word(text, color, size = 0.5) {
  const t = cvTex(512, 256, g => { g.font = '800 150px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#1e1428'; g.strokeText(text, 256, 138); g.fillStyle = color; g.fillText(text, 256, 138); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size * 2, size), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false })); m.renderOrder = 10; m.visible = false; scene.add(m); return m;
}
function waterTex(seed, rx, ry, base = '#3f9bd8', a = '#6fb9ee', b = '#e7f6ff') {
  const t = cvTex(256, 256, (g, W) => {
    g.fillStyle = base; g.fillRect(0, 0, W, W); g.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const x = (i * 97 + seed * 31) % W, y = (i * 53 + seed * 17) % W; g.strokeStyle = i % 3 ? a : b; g.lineWidth = i % 3 ? 7 : 5;
      for (const dx of [-W, 0, W]) { g.beginPath(); g.arc(x + dx, y, 16, 0.15 * PI, 0.85 * PI); g.stroke(); } }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
const waters = [];
const nugget = (r, color = 0xffc928) => { const m = outlined(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), flat(color)), 0.01); return m; };

// silueta de Alaska (u a la derecha, v arriba, en una caja 0..1): costa oeste, norte, frontera con Canadá,
// el "mango" del sudeste, la costa sur y la península con las Aleutianas
const AK = [[0.05, 0.62], [0.12, 0.78], [0.25, 0.92], [0.45, 0.98], [0.62, 0.97], [0.64, 0.45], [0.72, 0.38], [0.82, 0.28], [0.95, 0.12], [0.98, 0.05], [0.9, 0.06], [0.8, 0.18], [0.7, 0.26], [0.62, 0.34],
  [0.52, 0.36], [0.42, 0.32], [0.3, 0.26], [0.2, 0.2], [0.08, 0.1], [0.0, 0.06], [0.1, 0.18], [0.2, 0.3], [0.16, 0.4], [0.08, 0.46]];

// =====================================================================================
// OFICINA (x = 0): Washington de noche
// =====================================================================================
surface(scene, tex.stripes({ a: '#3d5a4c', b: '#35503f', dot: '#5f7f62', n: 6 }, 9, 3), 16, 8, OX, 4, -2.2);
surface(scene, tex.planks({ base: '#6b3a22', line: '#4a2414' }, 16, 1), 16, 1.0, OX, 0.5, -2.19); k.plane(scene, INK, 16, 0.07, OX, 1.02, -2.18);
surface(scene, tex.planks({ base: '#9a6038', line: '#6b3c20', n: 8 }, 6, 4), 16, 12, OX, 0.001, 3.8, true);
{ const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.6), new THREE.MeshLambertMaterial({ color: 0x7a2f3a })); rug.rotation.x = -PI / 2; rug.position.set(OX + 0.05, 0.004, 0.2); rug.receiveShadow = true; scene.add(rug);
  const rb = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.3), new THREE.MeshLambertMaterial({ color: 0x9a3f4a })); rb.rotation.x = -PI / 2; rb.position.set(OX + 0.05, 0.006, 0.2); rb.receiveShadow = true; scene.add(rb); }
// el mapa grande en la pared
const MAPW = 2.4, MAPH = 1.5, MAPX = OX + 0.05, MAPY = 2.6, AX0 = 0.12, AW = 0.28, AY0 = 0.52, AH = 0.4;
picture(scene, MAPW, MAPH, MAPX, MAPY, -2.17, (g, W, H) => {
  const P = ([u, v]) => [u * W, (1 - v) * H];
  const land = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => { const [x, y] = P(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 5; g.stroke(); };
  g.fillStyle = '#a9d6ec'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#8cc4e2'; g.lineWidth = 3; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc((i * 131) % W, (i * 89) % H, 12, 0.2 * PI, 0.8 * PI); g.stroke(); }
  land([[0, 0.55], [0.06, 0.6], [0.085, 0.72], [0.07, 0.85], [0.09, 1], [0, 1]], '#e7c3a8');                                  // Rusia (Chukotka)
  land([[0.3, 0.92], [0.3, 0.7], [0.36, 0.62], [0.4, 0.54], [0.42, 0.5], [0.96, 0.5], [0.96, 0.9], [0.8, 0.95], [0.66, 0.9], [0.52, 0.96], [0.4, 0.93]], '#efe2b0');   // Canadá
  land([[0.42, 0.5], [0.96, 0.5], [0.98, 0.32], [0.86, 0.12], [0.72, 0.18], [0.58, 0.08], [0.46, 0.2], [0.41, 0.36]], '#cfe3a6');  // EE.UU.
  g.fillStyle = '#8cc4e2'; g.beginPath(); g.ellipse(W * 0.75, H * 0.44, 30, 12, 0.2, 0, 7); g.fill();
  g.font = '800 34px Montserrat'; g.fillStyle = '#1e1428'; g.textAlign = 'center';
  g.fillText('CANADÁ', W * 0.66, H * 0.27); g.font = '600 22px Montserrat'; g.fillText('(británica)', W * 0.66, H * 0.33);
  g.font = '800 34px Montserrat'; g.fillText('EE.UU.', W * 0.7, H * 0.66);
  g.save(); g.translate(W * 0.035, H * 0.22); g.rotate(-PI / 2); g.font = '800 24px Montserrat'; g.fillText('RUSIA', 0, 8); g.restore();
  g.fillStyle = '#d63c3c'; g.beginPath(); g.arc(W * 0.88, H * 0.66, 9, 0, 7); g.fill(); g.font = '600 18px Montserrat'; g.fillStyle = '#1e1428'; g.fillText('Washington', W * 0.86, H * 0.72);
  // rosa de los vientos
  g.save(); g.translate(W * 0.2, H * 0.78); g.fillStyle = '#d9a441'; g.strokeStyle = '#1e1428'; g.lineWidth = 3;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, -36); g.lineTo(8, 0); g.lineTo(0, 8); g.lineTo(-8, 0); g.closePath(); g.fill(); g.stroke(); g.rotate(PI / 2); } g.restore();
  g.font = '800 20px Montserrat'; g.fillStyle = '#1e1428'; g.fillText('N', W * 0.2, H * 0.78 - 42);
  g.strokeStyle = '#d9a441'; g.lineWidth = 20; g.strokeRect(10, 10, W - 20, H - 20); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6); g.strokeRect(20, 20, W - 40, H - 40);
}, 512);
const akMap = new THREE.Group(); akMap.position.set(MAPX - MAPW / 2 + AX0 * MAPW, MAPY - MAPH / 2 + AY0 * MAPH, -2.15); scene.add(akMap);
const akPts = AK.map(([u, v]) => [u * AW * MAPW, v * AH * MAPH]);
const akMat = new THREE.MeshBasicMaterial({ color: 0xd65a4a });
const akMesh = k.poly(akMap, akPts, akMat, 0.022);
const AK_C = V(akMap.position.x + 0.32 * AW * MAPW, akMap.position.y + 0.68 * AH * MAPH, -2.1);
const RED = new THREE.Color(0xd65a4a), BLUE = new THREE.Color(0x4f7fe0);
const pinRU = makeFlag(scene, drawRU, 0.2, 0.13, AK_C.x - 0.05, AK_C.y - 0.08, -2.08, 0.26);
const pinUS = makeFlag(scene, drawUS, 0.2, 0.13, AK_C.x - 0.05, AK_C.y - 0.08, -2.06, 0.26);
windowPic(scene, 1.0, 1.4, OX - 2.35, 2.2, -2.17, { sky: '#1b2350', curtain: '#7a2f3a' });
picture(scene, 0.78, 1.18, OX - 2.35, 2.2, -2.16, (g, W, H) => {          // luna, estrellas y la cúpula del Capitolio en la ventana
  g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(W * 0.7, H * 0.2, 22, 0, 7); g.fill(); g.fillStyle = '#1b2350'; g.beginPath(); g.arc(W * 0.76, H * 0.17, 19, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc((i * 71) % W, (i * 37) % (H * 0.5), 2.5, 0, 7); g.fill(); }
  g.fillStyle = '#2c356b'; g.beginPath(); g.moveTo(W * 0.1, H); g.lineTo(W * 0.1, H * 0.82); g.lineTo(W * 0.32, H * 0.82); g.arc(W * 0.5, H * 0.82, W * 0.18, PI, 0); g.lineTo(W * 0.9, H * 0.82); g.lineTo(W * 0.9, H); g.fill();
  g.fillRect(W * 0.48, H * 0.58, W * 0.04, H * 0.08);
}, 256);
const clockG = new THREE.Group(); clockG.position.set(OX + 1.95, 3.05, -2.15); scene.add(clockG);
picture(clockG, 0.66, 0.66, 0, 0, 0, (g, W) => {
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, 7); g.fill(); g.fillStyle = '#d9a441'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 8, 0, 7); g.fill();
  g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 22, 0, 7); g.fill();
  g.fillStyle = '#1e1428'; g.font = '800 30px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i * PI / 6; g.fillText(String(i), W / 2 + Math.sin(a) * (W / 2 - 46), W / 2 - Math.cos(a) * (W / 2 - 46)); }
}, 256);
const hourH = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.15).translate(0, 0.07, 0), INK); hourH.position.z = 0.01; clockG.add(hourH);
const minH = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 0.23).translate(0, 0.11, 0), INK); minH.position.z = 0.012; clockG.add(minH);
{ const pin = new THREE.Mesh(new THREE.CircleGeometry(0.025, 12), basic(0xd63c3c)); pin.position.z = 0.015; clockG.add(pin); }
// biblioteca
block(scene, 0x6b3a22, OX + 2.55, OX + 3.6, 0, 2.3, -1.6, -2.15, 0.02);
for (let j = 0; j < 4; j++) { block(scene, 0x4a2414, OX + 2.6, OX + 3.55, 0.12 + j * 0.55, 0.16 + j * 0.55, -1.58, -2.1, 0.008);
  for (let i = 0; i < 7; i++) { const col = [0x8f2433, 0x2f4a8a, 0x3f7f4f, 0xd9a441, 0x6a3a7a][(i + j * 3) % 5], h = 0.32 + 0.08 * ((i * 7 + j) % 3); block(scene, col, OX + 2.64 + i * 0.13, OX + 2.74 + i * 0.13, 0.17 + j * 0.55, 0.17 + j * 0.55 + h, -1.62, -1.95, 0.008); } }
painting(scene, 0.6, 0.75, OX - 1.2, 2.25, -2.17, 3);
makeFlag(scene, drawRU, 0.6, 0.38, OX - 1.75, 0, -1.4, 2.3);
makeFlag(scene, drawUS, 0.62, 0.4, OX + 1.85, 0, -1.4, 2.3);
// escritorio con papeles, tintero, pluma y lámpara
const DX0 = OX - 0.45, DX1 = OX + 0.55;
block(scene, 0x6b3a22, DX0, DX1, 0, 0.74, 0.25, -0.45, 0.02); block(scene, 0x8a4f2e, DX0 - 0.05, DX1 + 0.05, 0.74, 0.8, 0.3, -0.5, 0.016);
picture(scene, 0.92, 0.5, OX + 0.05, 0.4, 0.252, (g, W, H) => { g.fillStyle = '#6b3a22'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 6; g.strokeRect(12, 12, W / 2 - 18, H - 24); g.strokeRect(W / 2 + 6, 12, W / 2 - 18, H - 24);
  g.fillStyle = '#d9a441'; g.beginPath(); g.arc(W / 4, H / 2, 7, 0, 7); g.arc(W * 3 / 4, H / 2, 7, 0, 7); g.fill(); }, 256);
const docA = k.sign('TRATADO', 0.34, 0.26, { bg: '#fbf3dc' }); docA.position.set(OX - 0.22, 0.805, 0.0); docA.rotation.x = -PI / 2 + 0.25; scene.add(docA);
const docB = k.sign('TRATADO', 0.34, 0.26, { bg: '#fbf3dc' }); docB.position.set(OX + 0.33, 0.805, 0.0); docB.rotation.x = -PI / 2 + 0.25; docB.rotation.z = -0.1; scene.add(docB);
const sigA = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.02).translate(0.11, 0, 0), INK); sigA.position.set(-0.11, -0.1, 0.002); docA.add(sigA);
const sigB = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.02).translate(0.11, 0, 0), INK); sigB.position.set(-0.11, -0.1, 0.002); docB.add(sigB);
const sealB = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), basic(0xd63c3c)); sealB.position.set(0.12, -0.07, 0.003); docB.add(sealB);
const stack = Array.from({ length: 5 }, (_, i) => { const p = block(scene, 0xfbf3dc, -0.13, 0.13, 0, 0.018, 0.1, -0.1, 0.006); p.position.set(OX + 0.05 + (i % 2 ? 0.02 : -0.02), 0.81 + i * 0.022, -0.28); p.rotation.y = 0.15 * Math.sin(i * 2.1); return p; });
{ const ink = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.07, 12), flat(0x23262d)), 0.01); ink.position.set(OX + 0.05, 0.84, 0.12); scene.add(ink); }
const quill = new THREE.Group(); scene.add(quill);
{ const f = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.28, 6), flat(0xffffff)), 0.008); f.position.y = 0.12; quill.add(f); }
const lampG = new THREE.Group(); lampG.position.set(OX - 0.33, 0.8, -0.32); scene.add(lampG);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.12, 14), flat(0xd9a441)), 0.01); b.position.y = 0.06; lampG.add(b);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffe9a3, transparent: true, opacity: 0.85 })); gl.scale.y = 1.4; gl.position.y = 0.24; lampG.add(gl); }
const flame = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), basic(0xffa83a)); flame.position.y = 0.23; lampG.add(flame);
const halo = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.18, depthWrite: false })); halo.position.set(0, 0.25, 0.1); lampG.add(halo);
// el cheque gigante (lo firma el Tesoro y se le paga al embajador ruso)
const CHECK = picture(scene, 1.3, 0.6, OX + 0.05, 1.62, -0.3, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#d8f0cf'; g.fillRect(8, 8, W - 16, H - 16);
  g.strokeStyle = '#9cc79a'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(W / 2, H * 1.6, 60 + i * 14, PI * 1.15, PI * 1.85); g.stroke(); }
  g.fillStyle = '#2f5a3a'; g.font = '800 26px Montserrat'; g.textAlign = 'left'; g.fillText('TESORO DE LOS EE.UU.', 26, 46);
  g.font = '600 20px Montserrat'; g.fillStyle = '#1e1428'; g.fillText('Páguese a: Eduard de Stoeckl', 26, 98);
  g.strokeStyle = '#1e1428'; g.lineWidth = 4; g.strokeRect(W - 300, 64, 274, 70); g.fillStyle = '#ffffff'; g.fillRect(W - 298, 66, 270, 66);
  g.fillStyle = '#1e1428'; g.font = '800 44px Montserrat'; g.textAlign = 'center'; g.fillText('$7.200.000', W - 163, 116);
  g.font = '600 18px Montserrat'; g.textAlign = 'left'; g.fillText('Siete millones doscientos mil dólares', 26, 172);
  g.beginPath(); g.moveTo(W - 280, 210); g.lineTo(W - 30, 210); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.moveTo(W - 270, 200); for (let i = 0; i < 9; i++) g.quadraticCurveTo(W - 255 + i * 24, 170 + (i % 2) * 40, W - 240 + i * 24, 196); g.stroke();
}, 640);
CHECK.material.side = THREE.DoubleSide;

// =====================================================================================
// NIEVE (x = 30..82): fuerte ruso de noche con auroras, jardín de osos, Klondike, Nome y petróleo
// =====================================================================================
surface(scene, tex.grass({ base: '#eaf2fa', blade: '#d3e2f0', light: '#ffffff', seed: 7 }, 26, 14), 80, 44, 56, 0.003, 2, true);
// cielo nocturno detrás del fuerte (se funde con el día hacia la derecha)
picture(scene, 40, 24, 34, 9, -32, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a1030'); gr.addColorStop(0.6, '#1d2c5e'); gr.addColorStop(1, '#3a4f86'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff'; for (let i = 0; i < 160; i++) { const x = (i * 197) % W, y = (i * 113) % (H * 0.75), r = 1 + (i % 3); g.globalAlpha = 0.5 + 0.5 * ((i * 7) % 5) / 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(W * 0.18, H * 0.16, 26, 0, 7); g.fill();
  g.globalCompositeOperation = 'destination-out'; const fd = g.createLinearGradient(W * 0.78, 0, W, 0); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = fd; g.fillRect(W * 0.78, 0, W * 0.22, H);
}, 1024);
const auroras = [[38, 8.6, -27, '#62ffb4', 0], [41, 10.2, -28, '#a98bff', 2], [33, 9.6, -27.5, '#7dffcf', 4]].map(([x, y, z, col, ph]) => {
  const geo = new THREE.PlaneGeometry(15, 3.6, 60, 1);
  const map = cvTex(512, 128, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.55, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-in'; const hz = g.createLinearGradient(0, 0, W, 0); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(0.2, 'rgba(0,0,0,1)'); hz.addColorStop(0.8, 'rgba(0,0,0,1)'); hz.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hz; g.fillRect(0, 0, W, H); });
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(x, y, z); scene.add(m);
  const pos = geo.attributes.position, x0 = Float32Array.from({ length: pos.count }, (_, i) => pos.getX(i)), y0 = Float32Array.from({ length: pos.count }, (_, i) => pos.getY(i));
  return t => { for (let i = 0; i < pos.count; i++) { const u = x0[i] / 15; pos.setY(i, y0[i] + 0.9 * Math.sin(u * 5 + t * 0.9 + ph) + 0.3 * Math.sin(u * 13 - t * 1.6)); pos.setZ(i, 1.2 * Math.sin(u * 4 + t * 0.6 + ph)); } pos.needsUpdate = true; };
});
// montañas nevadas
for (const [x, z, h, r] of [[24, -19, 7, 4.5], [30, -21, 9, 5.5], [36, -20, 6.5, 4], [42, -22, 10, 6], [49, -19, 7.5, 4.5], [55, -21, 9.5, 6], [61, -20, 6.5, 4.5], [67, -22, 8.5, 5.5], [74, -20, 7, 4.8], [81, -21, 9, 5.8], [88, -20, 6.5, 4.5]]) {
  const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), flat(0x8ea4c8)), 0.05); m.position.set(x, h / 2, z); scene.add(m);
  const cap = outlined(new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.42, 7), flat(0xffffff)), 0.03); cap.position.set(x, h * 0.79 + 0.02, z + 0.02); scene.add(cap);
}
const snowTree = (x, z, h, leaf = 0x2f6f55) => { const g = k.tree(x, z, { pine: true, h, leaf }); const cap = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.34, 12), flat(0xffffff)), 0.014); cap.position.y = h * 0.42 + 1.22; g.add(cap); return g; };
for (const [x, z, h] of [[33.5, -3.5, 2.6], [34.5, -5, 3], [35.6, -3.2, 2.2], [43.8, -4.6, 2.8], [44.8, -3.4, 2.3], [48.6, -3.8, 2.6], [49.6, -5.2, 3.1], [52.4, -3.0, 2.4], [55, -4.4, 2.9], [61.5, -4.2, 2.7], [62.8, -3.1, 2.2], [72.4, -4.4, 2.5], [84, -4, 2.6], [85.2, -2.8, 2.2]]) snowTree(x, z, h, (x * 3) % 2 > 1 ? 0x2f6f55 : 0x3a7f60);
k.cloud(KX - 2, 6.4, -14, 1.1); k.cloud(KX + 3, 7.6, -14, 0.9); k.cloud(NMX + 1, 6.8, -14, 1.2); k.cloud(PX - 2, 7.2, -14, 1); k.cloud(PX + 3, 6.2, -14, 0.9);
k.birds([[NMX, 3.6, 0], [NMX, 4.2, 5], [NMX, 3.2, 9]], -5);
// nieve que cae en la zona de noche
const flakes = Array.from({ length: 46 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.03 + 0.015 * (i % 3), 8), basic(0xffffff)); m.userData = { x: 33 + (i * 3.71) % 16, z: -2.5 + (i * 1.37) % 5, off: (i * 0.61) % 1, sp: 0.35 + 0.15 * (i % 4) }; scene.add(m); return m; });

// ---- fuerte ruso (x = 38) ----
for (let x = FX - 2.2; x <= FX + 1.6; x += 0.2) {
  const h = 1.25 + 0.08 * Math.sin(x * 9);
  const lg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, h, 8), flat(0x8a5a33)), 0.012); lg.position.set(x, h / 2, -2.0); scene.add(lg);
  const tip = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.2, 8), flat(0x8a5a33)), 0.01); tip.position.set(x, h + 0.1, -2.0); scene.add(tip);
}
block(scene, 0x9a6638, FX - 1.6, FX - 0.1, 0, 2.0, -2.4, -3.6, 0.02);
{ const roof = outlined(new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.8, 4), flat(0x4f6a8a)), 0.02); roof.rotation.y = PI / 4; roof.position.set(FX - 0.85, 2.4, -3.0); scene.add(roof);
  const sn = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.42, 4), flat(0xffffff)), 0.012); sn.rotation.y = PI / 4; sn.position.set(FX - 0.85, 2.62, -3.0); scene.add(sn);
  picture(scene, 0.4, 0.34, FX - 0.85, 1.6, -2.39, (g, W, H) => { g.fillStyle = '#ffe9a3'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); }); }
// iglesia con cúpula de cebolla
{ const ch = new THREE.Group(); ch.position.set(FX + 0.9, 0, -3.3); scene.add(ch);
  block(ch, 0xf3ecd8, -0.55, 0.55, 0, 1.6, 0.45, -0.45, 0.02);
  const drum = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 16), flat(0xf3ecd8)), 0.014); drum.position.y = 1.85; ch.add(drum);
  const onion = sph(0.36, 0x3f9a6a, 0.016, 20); onion.scale.y = 1.15; onion.position.y = 2.38; ch.add(onion);
  const sp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 12), flat(0x3f9a6a)), 0.012); sp.position.y = 2.85; ch.add(sp);
  block(ch, 0xd9a441, -0.015, 0.015, 3.0, 3.35, 0.015, -0.015, 0.006); block(ch, 0xd9a441, -0.09, 0.09, 3.2, 3.23, 0.015, -0.015, 0.006); }
makeFlag(scene, drawRU, 0.7, 0.44, FX + 1.9, 0, -1.6, 2.6);
// cartel SE VENDE clavado en la nieve
const forSale = new THREE.Group(); scene.add(forSale);
{ block(forSale, 0x8a5a33, -0.04, 0.04, 0, 1.05, 0.04, -0.04, 0.012); const sg = k.sign('¡SE VENDE!', 0.95, 0.42, { bg: '#ffe9a3', fg: '#c8302a' }); sg.position.set(0, 1.0, 0.05); forSale.add(sg); }
forSale.position.set(FX - 0.55, 0, 0.35);
// frontera con Canadá: montículo de nieve, cartel y bandera británica
const BANK_X = FX + 4.4;
{ const bank = sph(0.85, 0xf4f8fc, 0.022, 22); bank.scale.set(1.25, 0.55, 0.6); bank.position.set(BANK_X, 0.0, -0.3); scene.add(bank);
  block(scene, 0x8a5a33, BANK_X - 1.42, BANK_X - 1.36, 0, 1.2, -0.25, -0.31, 0.01);
  const cs = k.sign('CANADÁ', 0.7, 0.3, { bg: '#ffffff', fg: '#c8202f' }); cs.position.set(BANK_X - 1.39, 1.12, -0.22); scene.add(cs); }
const ukFlag = makeFlag(scene, drawUK, 0.5, 0.3, BANK_X + 0.9, 0, -0.9, 1.9);

// ---- jardín de osos polares (x = 46) ----
for (let i = 0; i <= 10; i++) { const x = GX - 1.5 + i * 0.3; block(scene, 0xffffff, x - 0.035, x + 0.035, 0, 0.55, -0.95, -1.01, 0.01); const tp = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 4), flat(0xffffff)), 0.008); tp.position.set(x, 0.59, -0.98); scene.add(tp); }
block(scene, 0xffffff, GX - 1.55, GX + 1.55, 0.3, 0.36, -0.97, -1.0, 0.008);
for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -0.7 + i * 0.4, x = GX + s * 1.6; block(scene, 0xffffff, x - 0.035, x + 0.035, 0, 0.5, z + 0.03, z - 0.03, 0.01); }
const flowers = [];
for (const [x, z, col] of [[-1.2, -0.6, 0xe8506a], [-0.75, -0.75, 0xffd23a], [-0.2, -0.7, 0x8a5ad6], [0.35, -0.75, 0xe8506a], [0.85, -0.65, 0xff8a3a], [1.25, -0.7, 0xffd23a], [-1.3, 0.2, 0xff8a3a], [1.3, 0.15, 0x8a5ad6], [-0.6, 0.55, 0xffd23a], [0.7, 0.6, 0xe8506a]]) {
  const g = new THREE.Group(); g.position.set(GX + x, 0, z); scene.add(g);
  bar(g, V(0, 0, 0), V(0, 0.36, 0), 0.012, 0x3f8f4a);
  const lf = sph(0.05, 0x4f9a4a, 0.008, 10); lf.scale.set(1.4, 0.5, 0.8); lf.position.set(0.05, 0.14, 0); g.add(lf);
  for (let p = 0; p < 5; p++) { const pt = sph(0.045, col, 0.008, 10); pt.position.set(0.06 * Math.cos(p * 1.256), 0.4 + 0.06 * Math.sin(p * 1.256), 0); g.add(pt); }
  const cn = sph(0.035, 0xfff3a8, 0.008, 10); cn.position.set(0, 0.4, 0.03); g.add(cn);
  flowers.push(g);
}
const gardenSign = new THREE.Group(); gardenSign.position.set(GX + 1.95, 0, 0.3); scene.add(gardenSign);
{ block(gardenSign, 0x8a5a33, -0.03, 0.03, 0, 0.9, 0.03, -0.03, 0.01); const s = k.sign('JARDÍN', 0.6, 0.26, { bg: '#d9f0c8', fg: '#2f6a3a' }); s.position.set(0, 0.88, 0.04); gardenSign.add(s); }

/** Oso polar sentado de frente, con brazos que saludan o riegan. */
function makeBear(col = 0xf6f7fa) {
  const root = new THREE.Group(); scene.add(root);
  const body = sph(0.42, col, 0.024, 24); body.scale.set(1, 1.12, 0.9); body.position.y = 0.46; root.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), flat(0xffffff)); belly.scale.set(0.9, 1.05, 0.5); belly.position.set(0, 0.42, 0.24); root.add(belly);
  const head = new THREE.Group(); head.position.y = 1.0; root.add(head);
  head.add(sph(0.27, col, 0.022, 24));
  const snout = sph(0.11, 0xeeeae0, 0.014); snout.scale.set(1.2, 0.85, 1); snout.position.set(0, -0.07, 0.23); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), INK); nose.scale.set(1.3, 0.9, 1); nose.position.set(0, -0.03, 0.34); head.add(nose);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 6, 14, PI), INK); mouth.rotation.z = PI; mouth.position.set(0, -0.11, 0.335); head.add(mouth);
  for (const s of [-1, 1]) { eyeOn(head, V(s * 0.38, 0.3, 0.87), 0.27, 0.042); const ear = sph(0.08, col, 0.014); ear.scale.z = 0.6; ear.position.set(s * 0.19, 0.2, -0.02); head.add(ear);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(0.045, 12), basic(0xf2b6c2)); inner.position.set(s * 0.19, 0.2, 0.03); head.add(inner); }
  const arms = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.33, 0.72, 0.08); root.add(g);
    const a = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.26, 4, 12), flat(col)), 0.014); a.position.y = -0.17; g.add(a);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), basic(0x9aa0aa)); paw.scale.z = 0.5; paw.position.set(0, -0.3, 0.07); g.add(paw); return g; });
  for (const s of [-1, 1]) { const f = sph(0.13, col, 0.016); f.scale.set(0.9, 0.6, 1.3); f.position.set(s * 0.22, 0.08, 0.3); root.add(f);
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), basic(0x9aa0aa)); pad.position.set(s * 0.22, 0.09, 0.47); root.add(pad); }
  return { root, head, arms,
    pose({ x, z, face = 0, t, aL = 0.2, aR = 0.2, sq = 1, tilt = 0, y = 0 }) {
      root.position.set(x, y, z); root.rotation.y = face; root.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      arms[0].rotation.z = -aL; arms[1].rotation.z = aR; head.rotation.set(0.06 * Math.sin(t * 2.2), 0.18 * Math.sin(t * 1.3), tilt + 0.06 * Math.sin(t * 2.7)); root.updateMatrixWorld(true);
    } };
}
const bear1 = makeBear(), bear2 = makeBear(0xeef1f6);
const can = new THREE.Group(); scene.add(can);                     // regadera
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 14), flat(0x3f8fd0)), 0.012); can.add(b);
  const sp = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.28, 8), flat(0x3f8fd0)), 0.008); sp.rotation.z = -1.0; sp.position.set(0.17, 0.06, 0); can.add(sp);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 14, PI), flat(0x2f6fa8)); hd.position.y = 0.11; can.add(hd); }
const drops = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), basic(0x7cc4f0)); m.scale.y = 1.6; scene.add(m); return m; });

/** Alce que camina de perfil (mira a +x), con astas palmeadas. */
function makeMoose() {
  const root = new THREE.Group(); scene.add(root);
  const BR = 0x6b4a2f, BD = 0x4f3420;
  const body = sph(0.5, BR, 0.026, 22); body.scale.set(1.45, 0.78, 0.66); body.position.y = 1.2; root.add(body);
  const hump = sph(0.3, BR, 0.02); hump.scale.set(1, 0.7, 0.7); hump.position.set(0.42, 1.48, 0); root.add(hump);
  const legs = [[0.48, 0.17], [0.48, -0.17], [-0.5, 0.17], [-0.5, -0.17]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 1.0, z); root.add(g);
    const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.98, 8), flat(BD)), 0.012); l.position.y = -0.49; g.add(l);
    const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.07, 8), INK); hf.position.y = -0.97; g.add(hf); return g; });
  const head = new THREE.Group(); head.position.set(0.82, 1.42, 0); root.add(head);
  const neck = sph(0.17, BR, 0.016); neck.scale.set(1.2, 1, 0.9); neck.position.set(-0.08, -0.04, 0); head.add(neck);
  const hd = sph(0.17, BR, 0.018); hd.scale.set(1.7, 0.95, 0.85); hd.position.set(0.2, -0.04, 0); head.add(hd);
  const muz = sph(0.13, 0x7a5638, 0.014); muz.scale.set(1.2, 1, 0.95); muz.position.set(0.42, -0.08, 0); head.add(muz);
  const nos = new THREE.Mesh(new THREE.CircleGeometry(0.02, 10), INK); nos.position.set(0.5, -0.05, 0.12); head.add(nos);
  const bell = sph(0.06, BD, 0.01); bell.scale.y = 1.6; bell.position.set(0.22, -0.26, 0); head.add(bell);
  eyeOn(head, V(0.3, 0.45, 0.85), 0.16, 0.038).position.add(V(0.16, 0, 0));
  for (const s of [-1, 1]) {
    const ear = sph(0.06, BR, 0.01); ear.scale.set(0.6, 1.4, 0.5); ear.position.set(0.02, 0.14, s * 0.13); head.add(ear);
    const ant = new THREE.Group(); ant.position.set(0.06, 0.16, s * 0.14); ant.rotation.x = s * -0.7; head.add(ant);
    const palm = sph(0.2, 0xe8d3a8, 0.014); palm.scale.set(0.9, 0.16, 0.55); palm.position.set(0, 0.14, s * 0.16); ant.add(palm);
    for (let i = 0; i < 4; i++) { const tine = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 6), flat(0xe8d3a8)), 0.008); tine.position.set(-0.15 + i * 0.1, 0.2, s * (0.3 + 0.02 * i)); tine.rotation.x = s * -0.4; ant.add(tine); }
  }
  const tail = sph(0.05, BD, 0.008); tail.position.set(-0.72, 1.32, 0); root.add(tail);
  return { root, head, pose({ x, z, phase, t, face = 0 }) {
    root.position.set(x, 0.02 * Math.abs(Math.sin(phase * PI * 2)), z); root.rotation.y = face;
    legs.forEach((g, i) => { g.rotation.z = (i === 0 || i === 3 ? 1 : -1) * 0.35 * Math.sin(phase * 2 * PI); });
    head.rotation.z = 0.08 * Math.sin(phase * 4 * PI) + 0.05; head.rotation.y = 0.15 * Math.sin(t * 0.8); root.updateMatrixWorld(true);
  } };
}
const moose = makeMoose(), moose2 = makeMoose();

// ---- Klondike (x = 58): río con oro y la frontera ----
const riverT = waterTex(3, 2, 10, '#4aa6dc', '#79c3ee', '#e7f6ff'); waters.push(riverT);
{ const rv = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 18), new THREE.MeshLambertMaterial({ map: riverT })); rv.rotation.x = -PI / 2; rv.position.set(KX + 1.3, 0.008, -5); rv.receiveShadow = true; scene.add(rv);
  for (const s of [-1, 1]) { const bk = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 18), basic(0xa7b4c4)); bk.rotation.x = -PI / 2; bk.position.set(KX + 1.3 + s * 0.68, 0.009, -5); scene.add(bk); } }
for (const [x, z, r] of [[KX + 0.55, -0.6, 0.16], [KX + 2.1, 0.4, 0.2], [KX + 0.4, -2.2, 0.22], [KX + 2.3, -1.6, 0.15], [KX - 0.6, 1.2, 0.12]]) { const rk = sph(r, 0x9aa3b0, 0.012, 12); rk.scale.y = 0.6; rk.position.set(x, r * 0.3, z); scene.add(rk); }
const border = new THREE.Group(); border.position.set(KX - 2.5, 0, -0.6); scene.add(border);
{ block(border, 0x8a5a33, -0.04, 0.04, 0, 1.3, 0.04, -0.04, 0.012);
  const a = k.sign('ALASKA', 0.62, 0.24, { bg: '#dbe8ff', fg: '#2f4a8a' }); a.position.set(-0.34, 1.18, 0.05); border.add(a);
  const b = k.sign('CANADÁ', 0.62, 0.24, { bg: '#ffe0e0', fg: '#c8202f' }); b.position.set(0.34, 0.9, 0.05); border.add(b); }
function makeTent(x, z, s = 1, color = 0xf3ecd8) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const geo = new THREE.CylinderGeometry(0.5, 0.5, 1.0, 3); geo.rotateX(-PI / 2); geo.translate(0, 0.25, 0);
  g.add(outlined(new THREE.Mesh(geo, flat(color)), 0.02));
  const door = k.poly(g, [[-0.16, 0], [0, 0.55], [0.16, 0]], 0x5a4a3a, 0.02); door.position.z = 0.505; return g;
}
makeTent(KX + 3.4, -3.3, 1.1); makeTent(KX + 4.4, -2.0, 0.95, 0xe6dcc0); makeTent(KX - 1.2, -2.6, 0.9);
/** Batea de buscador de oro. */
function makePan() {
  const g = new THREE.Group(); scene.add(g);
  g.add(outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.06, 22), flat(0x8a929e)), 0.012));
  const sand = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), flat(0xc9b07a)); sand.rotation.x = -PI / 2; sand.position.y = 0.032; g.add(sand);
  const nugs = [[0.05, 0.02], [-0.06, -0.04], [0.0, -0.08], [-0.02, 0.07]].map(([x, z], i) => { const n = nugget(0.028 + 0.008 * (i % 2)); n.position.set(x, 0.045, z); g.add(n); return n; });
  g.userData.nugs = nugs; return g;
}
const panK = makePan(), panN = makePan();
const bigNug = nugget(0.09); scene.add(bigNug);
// fila de buscadores que cruza (gente de fondo, con mochila)
const PROS = [{ shirt: 0xc8443a, hair: 0x6b4a2a, hat: { type: 'fedora', color: 0x7a5233 }, mustache: true, detail: ['buttons'] },
  { shirt: 0x3f6ea8, hair: 0x2b2118, hat: { type: 'fedora', color: 0x5a4a3a }, detail: ['belt'] },
  { shirt: 0x6a8f3a, hair: 0xc98a3a, hat: { type: 'boater', color: 0xd9b46a, band: 0x7a4b2a }, mustache: true },
  { shirt: 0xa8603a, hair: 0x23262d, hat: { type: 'fedora', color: 0x3a3f4d }, detail: ['buttons'] }];
const trek = [];
for (let i = 0; i < 6; i++) {
  const w = k.walker({ toon: PROS[i % 4], cx: KX + 1, z: -1.9 - (i % 2) * 0.35, speed: 0.75, off: 12.25 - i * 1.15, dir: 1, span: 16 });
  const pack = new THREE.Group(); w.root.add(pack); block(pack, 0x8a6a3a, -0.17, 0.17, 0.72, 1.2, -0.17, -0.42, 0.014); block(pack, 0x5a4a3a, -0.2, 0.2, 1.2, 1.32, -0.2, -0.4, 0.012);
  const roll = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.42, 10), flat(0xc8443a)), 0.01); roll.rotation.z = PI / 2; roll.position.set(0, 1.4, -0.3); pack.add(roll);
  trek.push(w);
}

// ---- Nome (x = 68): playa con oro en la arena ----
surface(scene, tex.grass({ base: '#ecd59b', blade: '#d6ba78', light: '#f6e8bd', seed: 4 }, 5, 3), 12, 6, NMX, 0.006, 1.2, true);
const seaT = waterTex(1, 6, 6); waters.push(seaT);
{ const sea = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 16), new THREE.MeshLambertMaterial({ map: seaT })); sea.rotation.x = -PI / 2; sea.position.set(NMX, 0.007, -9.8); sea.receiveShadow = true; scene.add(sea); }
const foam = k.plane(scene, 0xffffff, 12.4, 0.1, NMX, 0.009, -1.78, true);
const rocker = new THREE.Group(); rocker.position.set(NMX + 1.45, 0, -0.1); scene.add(rocker);
{ block(rocker, 0x9a6638, -0.32, 0.32, 0.12, 0.42, 0.22, -0.22, 0.014); block(rocker, 0x7a4b2a, -0.36, 0.36, 0.42, 0.48, 0.24, -0.24, 0.012);
  const rk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 20, 1, false, PI * 0.8, PI * 0.4), flat(0x7a4b2a)), 0.01); rk.rotation.x = PI / 2; rk.position.set(0, 0.55, 0.18); rocker.add(rk);
  const rk2 = rk.clone(); rk2.position.z = -0.18; rocker.add(rk2); }
makeTent(NMX + 3.2, -0.9, 1.0); makeTent(NMX + 4.2, -0.6, 0.85, 0xe6dcc0); makeTent(NMX - 3.4, -0.9, 0.95);
{ const ns = new THREE.Group(); ns.position.set(NMX - 2.2, 0, -0.4); scene.add(ns); block(ns, 0x8a5a33, -0.04, 0.04, 0, 1.1, 0.04, -0.04, 0.012); const s = k.sign('NOME', 0.6, 0.26, { bg: '#f3e2bd', fg: '#7a2f3e' }); s.position.set(0, 1.05, 0.05); ns.add(s); }
const sandNugs = [[-0.9, 0.9], [-0.3, 1.2], [0.2, 0.8], [-1.3, 0.4], [0.6, 1.3], [-0.6, 1.6]].map(([x, z], i) => { const n = nugget(0.045 + 0.01 * (i % 3)); n.position.set(NMX + x, 0.03, z); scene.add(n); return n; });

// ---- petróleo (x = 78): torres, cigüeña y oleoducto ----
const STEEL = 0x5a6070;
function makeDerrick(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const H = 3.4, b = 0.55, tp = 0.1, corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const at2 = (cx, cz, y) => { const w = lerp(b, tp, y / H); return V(cx * w, y, cz * w); };
  const steel = flat(STEEL);
  corners.forEach(([cx, cz]) => bar(g, at2(cx, cz, 0), at2(cx, cz, H), 0.035, steel));
  for (let j = 0; j < 5; j++) { const y0 = j * H / 5, y1 = (j + 1) * H / 5;
    for (let i = 0; i < 4; i++) { const [ax, az] = corners[i], [bx, bz] = corners[(i + 1) % 4]; bar(g, at2(ax, az, y1), at2(bx, bz, y1), 0.018, steel); bar(g, at2(ax, az, y0), at2(bx, bz, y1), 0.014, steel); } }
  block(g, 0x8a8f99, -0.75, 0.75, 0, 0.18, 0.75, -0.75, 0.014);
  block(g, 0xc8302a, -0.2, 0.2, H, H + 0.14, 0.2, -0.2, 0.012);
  const fl = makeFlag(g, drawUS, 0.34, 0.2, 0, H + 0.14, 0, 0.5);
  return g;
}
const derrick = makeDerrick(PX - 0.7, -1.3), derrick2 = makeDerrick(PX + 3.6, -4.2, 0.85), derrick3 = makeDerrick(PX - 4.2, -4.8, 0.8);
const DTOP = V(PX - 0.7, 3.55, -1.3);
function makePump(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  block(g, 0x5a6070, -0.9, 0.9, 0, 0.12, 0.3, -0.3, 0.014);
  bar(g, V(-0.1, 0.12, 0.22), V(0.05, 1.15, 0), 0.04, 0x3a3f4d); bar(g, V(-0.1, 0.12, -0.22), V(0.05, 1.15, 0), 0.04, 0x3a3f4d); bar(g, V(0.4, 0.12, 0), V(0.05, 1.15, 0), 0.04, 0x3a3f4d);
  const beam = new THREE.Group(); beam.position.set(0.05, 1.18, 0); g.add(beam);
  block(beam, 0xe0a020, -0.85, 0.75, -0.06, 0.06, 0.07, -0.07, 0.012);
  const headM = block(beam, 0xe0a020, 0.72, 0.98, -0.3, 0.12, 0.08, -0.08, 0.012);
  const crank = new THREE.Group(); crank.position.set(-0.62, 0.42, 0.2); g.add(crank);
  block(crank, 0x3a3f4d, -0.06, 0.06, -0.06, 0.35, 0.04, -0.04, 0.01); block(crank, 0xc8302a, -0.18, 0.18, 0.22, 0.42, 0.06, -0.06, 0.012);
  const pit = bar(g, V(0, 0, 0), V(0, 1, 0), 0.025, 0x3a3f4d);
  const rod = bar(g, V(0, 0, 0), V(0, 1, 0), 0.015, INK);
  block(g, 0x3a3f4d, 0.88, 1.08, 0, 0.3, 0.1, -0.1, 0.012);
  return { g, beam, crank, pit, rod, update(t) {
    const a = t * 2.4; crank.rotation.z = a; beam.rotation.z = 0.28 * Math.sin(a + PI / 2);
    beam.updateMatrixWorld(true); crank.updateMatrixWorld(true);
    const e = beam.localToWorld(V(-0.82, 0, 0.2)), pin = crank.localToWorld(V(0, 0.3, 0)); placeBar(pit, g.worldToLocal(pin.clone()), g.worldToLocal(e.clone()));
    const h = beam.localToWorld(V(0.98, -0.2, 0)); const hl = g.worldToLocal(h.clone()); placeBar(rod, hl, V(hl.x, 0.3, 0));
  } };
}
const pump = makePump(PX + 2.3, -0.25), pump2 = makePump(PX - 2.6, -2.4);
// oleoducto en zigzag sobre soportes
for (const [a, b] of [[[PX - 6, -3.4], [PX - 2.5, -3.0]], [[PX - 2.5, -3.0], [PX + 1, -3.5]], [[PX + 1, -3.5], [PX + 5, -3.0]], [[PX + 5, -3.0], [PX + 8, -3.4]]]) {
  const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1, 16), flat(0xc8ccd4)), 0.016); placeBar(p, V(a[0], 0.9, a[1]), V(b[0], 0.9, b[1])); scene.add(p);
  for (let u = 0; u <= 1; u += 0.34) { const x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u); block(scene, 0x7a7f8a, x - 0.04, x + 0.04, 0, 0.72, z + 0.04, z - 0.04, 0.01); block(scene, 0x7a7f8a, x - 0.25, x + 0.25, 0.68, 0.72, z + 0.06, z - 0.06, 0.008); }
}
const barrels = [[PX - 2.2, 0.4], [PX - 1.75, 0.55], [PX - 2.0, 0.0]].map(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.55, 16), flat(i % 2 ? 0x2f4a8a : 0xc8302a)), 0.014); b.position.y = 0.275; g.add(b);
  for (const y of [0.12, 0.43]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.202, 0.012, 6, 20), INK); r.rotation.x = PI / 2; r.position.y = y; g.add(r); } return g; });
const gush = Array.from({ length: 18 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11 + 0.03 * (i % 3), 10, 8), flat(0x1a1420)), 0.01); m.visible = false; m.userData.off = i / 18; scene.add(m); return m; });
const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 28), basic(0x1a1420)); puddle.rotation.x = -PI / 2; puddle.position.set(PX - 0.7, 0.012, -0.8); puddle.visible = false; scene.add(puddle);

// =====================================================================================
// CALLE (x = 130): diarios, la gente que se ríe y la heladera con forma de Alaska
// =====================================================================================
surface(scene, tex.cobble({}, 8, 4), 22, 14, SX, 0.002, 4, true);
k.plane(scene, 0xcfc2a6, 22, 1.2, SX, 0.004, -2.4, true);
facade(scene, SX - 7.5, SX - 2.2, 5.5, -3.05, { wall: '#e9c3a8', shutter: '#4f6a8a', awning: '#2f6a4a', seed: 2 });
facade(scene, SX - 2.2, SX + 2.6, 6.2, -3.05, { wall: '#f1dcb4', shutter: '#8f2433', awning: '#c8443a', seed: 5 });
facade(scene, SX + 2.6, SX + 7.8, 5.2, -3.05, { wall: '#dfe0c8', shutter: '#3f7f4f', awning: '#d9a441', seed: 8 });
lamp(scene, SX - 3.3, -1.7); lamp(scene, SX + 4.3, -1.7);
k.cloud(SX - 3, 7.4, -10, 1.2); k.cloud(SX + 2.5, 8.2, -10, 1); k.cloud(SX + 0.3, 9.2, -10, 0.8);
k.birds([[SX, 5.6, 1], [SX, 6.2, 7]], -6);
// quiosco de diarios
const kiosk = new THREE.Group(); kiosk.position.set(SX - 3.0, 0, -1.45); scene.add(kiosk);
block(kiosk, 0x2f6a4a, -0.75, 0.75, 0, 1.0, 0.4, -0.4, 0.02); block(kiosk, 0x2f6a4a, -0.8, -0.7, 1.0, 2.0, 0.4, -0.4, 0.014); block(kiosk, 0x2f6a4a, 0.7, 0.8, 1.0, 2.0, 0.4, -0.4, 0.014);
block(kiosk, 0xc8443a, -0.95, 0.95, 2.0, 2.2, 0.55, -0.5, 0.02);
for (let i = 0; i < 5; i++) block(kiosk, 0xf6f0e0, -0.6 + i * 0.25, -0.42 + i * 0.25, 1.0, 1.05 + 0.02 * (i % 2), 0.3, 0.0, 0.006);
const posterA = picture(kiosk, 1.3, 0.85, 0, 1.5, 0.0, (g, W, H) => { g.fillStyle = '#f6f0e0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
  g.fillStyle = '#1e1428'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.fillText('ÚLTIMAS NOTICIAS', W / 2, 52); g.fillStyle = '#c8302a'; g.font = '800 64px Montserrat'; g.fillText('¿ALASKA?', W / 2, 140); }, 384);
const PAPER = (lines, size) => cvTex(512, 360, (g, W, H) => {
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#f6f0e0'; g.fillRect(8, 8, W - 16, H - 16);
  g.fillStyle = '#1e1428'; g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillText('EL DIARIO', W / 2, 54); g.fillRect(24, 66, W - 48, 5);
  g.fillStyle = '#c8302a'; g.font = `800 ${size}px Montserrat`; lines.forEach((l, i) => g.fillText(l, W / 2, 66 + size * (i + 1.05)));
  g.fillStyle = '#9a9286'; for (let i = 0; i < 5; i++) { g.fillRect(30, 250 + i * 18, W / 2 - 50, 8); g.fillRect(W / 2 + 20, 250 + i * 18, W / 2 - 50, 8); }
});
const paperTex = [PAPER(['¿ALASKA?', '¡QUÉ LOCURA!'], 60), PAPER(['LA LOCURA', 'DE SEWARD'], 66), PAPER(['LA HELADERA', 'DE SEWARD'], 62)];
const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.44), new THREE.MeshBasicMaterial({ map: paperTex[0], side: THREE.DoubleSide })); scene.add(paper);

// ---- la heladera con forma de Alaska ----
const FW = 1.8, FH = 1.5, FX0 = SX + 1.45, FZ = -0.15, FLEG = 0.12;
const akShape = new THREE.Shape(AK.map(([u, v]) => new THREE.Vector2(u * FW, v * FH)));
const fridge = new THREE.Group(); fridge.position.set(FX0, FLEG, FZ); scene.add(fridge);
{ const bg = new THREE.ExtrudeGeometry(akShape, { depth: 0.5, bevelEnabled: false }); bg.translate(0, 0, -0.5);
  fridge.add(outlined(new THREE.Mesh(bg, flat(0xdcecf8)), 0.03));
  const inner = new THREE.ShapeGeometry(new THREE.Shape(AK.map(([u, v]) => new THREE.Vector2(0.06 + u * FW * 0.93, 0.05 + v * FH * 0.93))));
  const im = new THREE.Mesh(inner, basic(0x6fb6e6)); im.position.z = 0.004; fridge.add(im);
  for (const [x, z] of [[0.3, -0.1], [1.0, -0.1], [0.5, -0.4], [0.95, -0.4]]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, FLEG, 8), flat(0x8a8f99)), 0.008); l.position.set(x, -FLEG / 2, z); fridge.add(l); } }
const doorHinge = new THREE.Group(); doorHinge.position.set(FW * 0.98, 0, 0); fridge.add(doorHinge);
{ const dg = new THREE.ExtrudeGeometry(akShape, { depth: 0.08, bevelEnabled: false }); dg.translate(-FW * 0.98, 0, 0);
  doorHinge.add(outlined(new THREE.Mesh(dg, flat(0xf4fbff)), 0.026));
  const hd = block(doorHinge, 0xb9bec8, -FW * 0.98 + 1.0, -FW * 0.98 + 1.06, 0.62, 1.12, 0.14, 0.08, 0.01);
  const lab = k.sign('ALASKA', 0.62, 0.2, { bg: '#2f5fb8', fg: '#ffffff' }); lab.position.set(-FW * 0.98 + 0.62, 1.2, 0.085); doorHinge.add(lab);
  for (const [x, y, r] of [[0.25, 1.05, 0.06], [0.45, 0.6, 0.05], [0.85, 0.85, 0.045]]) { const fr = new THREE.Mesh(new THREE.CircleGeometry(r, 10), basic(0xffffff)); fr.position.set(-FW * 0.98 + x, y, 0.083); doorHinge.add(fr); } }
// adentro: carámbanos (la "heladera") y después los tesoros
const icicles = [0.3, 0.5, 0.7, 0.9].map((x, i) => { const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24 + 0.06 * (i % 2), 8), flat(0xeaf8ff)), 0.008); m.rotation.x = PI; m.position.set(x, FH * 0.86 - 0.1, 0.06); fridge.add(m); return m; });
const iceCubes = [[0.45, 0.75], [0.7, 0.72], [0.58, 0.95]].map(([x, y]) => { const m = block(fridge, 0xd8f2ff, -0.08, 0.08, -0.08, 0.08, 0.08, -0.08, 0.01); m.position.set(x, y, 0.1); return m; });
const treasure = new THREE.Group(); fridge.add(treasure);
const tNugs = [[0.3, 0.62], [0.42, 0.6], [0.55, 0.62], [0.36, 0.72], [0.5, 0.71], [0.44, 0.82], [0.7, 0.62], [0.82, 0.64]].map(([x, y], i) => { const n = nugget(0.07 + 0.015 * (i % 3)); n.position.set(x, y, 0.1); treasure.add(n); return n; });
const tBarrel = new THREE.Group(); tBarrel.position.set(1.0, 0.82, 0.12); treasure.add(tBarrel);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.34, 14), flat(0x1a1420)), 0.012); tBarrel.add(b); const lb = k.sign('PETRÓLEO', 0.22, 0.09, { bg: '#ffd23a' }); lb.position.set(0, 0, 0.135); tBarrel.add(lb); }
const glow = new THREE.Mesh(new THREE.CircleGeometry(0.75, 28), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.0, depthWrite: false })); glow.position.set(0.62, 0.92, 0.02); fridge.add(glow);

// ---------- personajes ----------
const seward = makeToon({ shirt: 0x2b2f3a, skin: 0xf6d2ae, hair: 0xd8d4cc, detail: ['collar', 'tie', 'buttons'], trim: 0xffffff }); scene.add(seward.root);
for (const s of [-1, 1]) { const sb = sph(0.07, 0xd8d4cc, 0.01); sb.scale.set(0.7, 1.3, 0.8); sb.position.set(s * 0.28, -0.06, 0.04); seward.head.add(sb); }   // patillas
const stoeckl = makeToon({ shirt: 0x23324f, skin: 0xf3cfa6, hair: 0x2b2118, mustache: true, detail: ['collar', 'buttons', 'badge', 'belt'], trim: 0xd9a441 }); scene.add(stoeckl.root);
const gob = makeToon({ shirt: 0x2f5a45, hair: 0x6b4a2a, mustache: true, detail: ['buttons', 'belt'] }); scene.add(gob.root);
{ const hat = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.24, 20), flat(0x6b4a2a)), 0.018); hat.position.y = 0.26; gob.head.add(hat);       // gorro de piel
  for (const s of [-1, 1]) { const f = sph(0.09, 0x6b4a2a, 0.012); f.scale.set(0.6, 1.3, 1); f.position.set(s * 0.28, 0.04, -0.02); gob.head.add(f); } }
const peeks = [makeToon({ shirt: 0x7a3f2a, hair: 0x2b2118, hat: { type: 'top', color: 0x1e1428, band: 0x8f2433 }, mustache: true, detail: ['collar', 'tie'] }),
  makeToon({ shirt: 0x6a3a7a, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xe8c56a, band: 0x8f2433 }, mustache: true, detail: ['collar', 'tie'] })];
peeks.forEach(x => scene.add(x.root));
const mound = new THREE.Group(); mound.visible = false; scene.add(mound);
{ const m = sph(0.75, 0xf4f8fc, 0.02, 22); m.scale.set(1.3, 0.55, 0.9); mound.add(m); }
const mNugs = [[0.0, 0.40, 0.3, 0.085], [0.45, 0.37, 0.15, 0.07], [-0.4, 0.34, 0.35, 0.075], [0.15, 0.27, 0.55, 0.06], [-0.55, 0.3, 0.0, 0.065]].map(([x, y, z, r]) => { const n = nugget(r); n.position.set(x, y, z); mound.add(n); return n; });
const mGlow = new THREE.Mesh(new THREE.CircleGeometry(1.15, 28), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0, depthWrite: false })); mGlow.visible = false; scene.add(mGlow);
const pockets = [-1, 1].map(s => { const m = block(gob.root, 0xffffff, -0.06, 0.06, -0.08, 0.04, 0.03, -0.03, 0.008); m.position.set(s * 0.22, 0.66, 0.1); m.visible = false; return m; });
const SOLDIER_UK = { shirt: 0xc8302a, hair: 0x6b4a2a, hat: { type: 'kepi', color: 0x1e1428 }, detail: ['buttons', 'belt'], trim: 0xffffff };
const reds = [makeToon({ ...SOLDIER_UK, mustache: true }), makeToon({ ...SOLDIER_UK, hair: 0x2b2118 })]; reds.forEach(r => scene.add(r.root));
const crit = [makeToon({ shirt: 0x7a3f2a, hair: 0x2b2118, hat: { type: 'top', color: 0x1e1428, band: 0x8f2433 }, mustache: true, detail: ['collar', 'tie'] }),
  makeToon({ shirt: 0x3f6ea8, hair: 0xc98a3a, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['collar', 'buttons'] }),
  makeToon({ shirt: 0x6a3a7a, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xe8c56a, band: 0x8f2433 }, mustache: true, detail: ['collar', 'tie'] })];
crit.forEach(x => scene.add(x.root));
k.walker({ toon: { shirt: 0x3f7f4f, hair: 0x2b2118, hat: { type: 'bowler', color: 0x23262d } }, cx: SX, z: -2.25, speed: 0.7, off: 2, dir: 1, span: 14 });
k.walker({ toon: { shirt: 0xd9a441, hair: 0x6b4a2a, hat: { type: 'fedora', color: 0x5a4a3a } }, cx: SX, z: -2.5, speed: 0.55, off: 7, dir: -1, span: 14 });
const pk = makeToon({ ...PROS[0], detail: ['buttons', 'belt'] }); scene.add(pk.root);
const pn1 = makeToon(PROS[2]), pn2 = makeToon(PROS[3]); scene.add(pn1.root, pn2.root);
const worker = makeToon({ shirt: 0xe07a2a, hair: 0x2b2118, hat: { type: 'kepi', color: 0xffd23a }, detail: ['belt', 'badge'] }); scene.add(worker.root);

// ---------- partículas ----------
const sparks = [0, 1, 2, 3, 4].map(() => k.glyph('✦', '#fff1a8', 0.28));
const jas = [0, 1, 2, 3, 4, 5].map(i => word(i % 2 ? '¡JA!' : 'JA', i % 3 ? '#ffd23a' : '#ff8a4a', 0.2));
const zz = [0, 1, 2].map(() => k.glyph('z', '#bfe6f7', 0.3));
const qP = k.glyph('?', '#ffd23a', 0.5), bangP = k.glyph('!', '#ffd23a', 0.5), qMark = k.glyph('?', '#ffd23a', 0.5), bang = k.glyph('!', '#ffd23a', 0.5), bang2 = k.glyph('!', '#ffd23a', 0.45), okMark = k.glyph('✓', '#59c36a', 0.45);
const cents = [0, 1, 2, 3].map(() => k.glyph('¢', '#ffd23a', 0.3));
const coins = [0, 1, 2, 3].map(() => k.glyph('$', '#59c36a', 0.28));
const sweat = [0, 1].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const moth = new THREE.Group(); scene.add(moth);
const mothW = [-1, 1].map(s => { const w = new THREE.Mesh(new THREE.CircleGeometry(0.07, 3), flat(0xb9ab8f)); w.geometry.translate(s * 0.06, 0, 0); moth.add(w); return w; });
{ const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.06, 4, 8), INK); moth.add(b); }
const vapor = k.puffs(5), vapor2 = k.puffs(5), signDust = k.puffs(4), panSplash = k.puffs(4), oilSplash = k.puffs(5), riseDust = k.puffs(4);
const speed = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.025), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.visible = false; scene.add(m); return m; });

// ---------- posar ----------
const head = { sew: V(0, 0, 0), sto: V(0, 0, 0), gob: V(0, 0, 0), red: V(0, 0, 0), c0: V(0, 0, 0), c1: V(0, 0, 0), c2: V(0, 0, 0), pA: V(0, 0, 0), pB: V(0, 0, 0), pk: V(0, 0, 0), pn: V(0, 0, 0), wk: V(0, 0, 0), b1: V(0, 0, 0), b2: V(0, 0, 0) };
const TV = V(0, 0, 0), above = v => () => TV.copy(v).setY(v.y + 0.4), toCam = v => V(v.x, v.y, 2.6);
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const inOffice = t => (t >= c[1] && t < peroT) || (t >= c[3] && t < c[6]);
const inStreet = t => t < c[1] || (t >= c[6] && t < c[7]) || t >= c[11];
const inSnow = t => (t >= peroT && t < c[3]) || (t >= c[7] && t < c[11]);

function poseOffice(t) {
  const on = inOffice(t);
  flame.scale.set(1 + 0.15 * Math.sin(t * 17), 1 + 0.25 * Math.sin(t * 23 + 1), 1); halo.material.opacity = 0.16 + 0.04 * Math.sin(t * 13);
  // Alaska en el mapa: roja (rusa) hasta que se firma; azul (de EE.UU.) en el gancho y después de la firma
  const blueK = t < peroT ? prog(t, alaT + 0.15, alaT + 0.5) : prog(t, firT + 0.4, firT + 0.8);
  akMat.color.copy(RED).lerp(BLUE, blueK);
  S(pinUS, back(lin(t, t < peroT ? alaT + 0.35 : firT + 0.6, (t < peroT ? alaT + 0.35 : firT + 0.6) + 0.3)));
  pinRU.visible = blueK < 0.6; pinRU.rotation.z = -1.4 * prog(t, t < peroT ? alaT + 0.1 : firT + 0.3, t < peroT ? alaT + 0.5 : firT + 0.7) ** 2;
  // reloj: de las nueve de la noche a las cuatro de la mañana durante la frase 5
  const H = t < c[4] ? 21 + (t - c[3]) * 0.02 : t < cuaT ? lerp(21, 28, prog(t, c[4] + 0.1, cuaT)) : 28 + (t - cuaT) * 0.02;
  hourH.rotation.z = -(H % 12) * PI / 6; minH.rotation.z = -((H % 1) * 60) * PI / 30;
  stack.forEach((p, i) => S(p, t >= c[4] ? back(lin(t, nocheT - 0.3 + i * 0.22, nocheT - 0.1 + i * 0.22)) : (t < c[3] ? 1 : 0.001)));
  sigA.scale.x = Math.max(0.001, t >= c[3] && t < c[4] ? 0.001 : prog(t, firT + 0.05, firT + 0.7)); sigA.visible = t >= firT;
  sigB.scale.x = Math.max(0.001, prog(t, firT + 0.55, firT + 1.1)); sigB.visible = t >= firT + 0.5;
  sealB.visible = t >= cuaT; sealB.scale.setScalar(back(lin(t, cuaT, cuaT + 0.25)));
  const chk = t >= sieteT - 0.25 && t < c[6] ? back(lin(t, sieteT - 0.25, sieteT + 0.1)) : 0;
  CHECK.visible = chk > 0.01; CHECK.scale.setScalar(Math.max(chk, 0.001)); CHECK.rotation.z = 0.04 * Math.sin(t * 2.4); CHECK.position.y = 1.65 + 0.03 * Math.sin(t * 3);
  if (!on) { hide(seward, stoeckl); quill.visible = false; return; }
  if (t < peroT) {
    // gancho: se dan la mano delante del escritorio
    const shake = 0.05 * Math.sin(t * 14) * win(t, estT, alaT + 0.6, 0.2), HP = V(OX + 0.05, 1.0 + shake, 0.98);
    P(seward, { x: OX - 0.45, z: 0.72, face: 0.55, look: t < estT + 0.7 ? toCam(head.sto) : t < alaT ? V(OX, 1.5, 4) : V(AK_C.x, AK_C.y, AK_C.z), squash: breathe(t), y: hop(t, estT, 0.08),
      ...moodAt(t, [[0, 'happy'], [alaT, 'surprised'], [alaT + 0.5, 'happy']]), handR: HP, wR: win(t, estT - 0.1, alaT + 0.9, 0.2), handL: talk(t, OX - 0.45, 0.72, -1), wL: 0.4 }, t, 0);
    P(stoeckl, { x: OX + 0.55, z: 0.72, face: -0.55, look: t < estT + 0.9 ? toCam(head.sew) : t < alaT ? V(OX + 0.6, 1.5, 4) : V(AK_C.x, AK_C.y, AK_C.z), squash: breathe(t, 1), y: hop(t, estT + 0.5, 0.06),
      ...moodAt(t, [[0, 'happy'], [alaT + 0.1, 'sly']]), handL: HP, wL: win(t, estT - 0.1, alaT + 0.9, 0.2) }, t, 1.3);
    quill.visible = false;
  } else {
    const sx = OX - 1.0, tx = OX + 1.1, z = -0.05;
    const work = t >= c[4] && t < c[5];
    const signA = win(t, firT - 0.1, firT + 0.8, 0.12), signB = win(t, firT + 0.45, firT + 1.2, 0.12);
    const ps = { x: sx, z, face: 0.45, squash: breathe(t), look: toCam(head.sto),
      ...moodAt(t, [[0, 'neutral'], [secT, 'sly'], [c[4], 'neutral'], [firT, 'effort'], [cuaT, 'surprised'], [cuaT + 0.6, 'happy'], [sieteT, 'happy'], [dosT, 'sly']]) };
    const pt = { x: tx, z, face: -0.45, squash: breathe(t, 1), look: toCam(head.sew),
      ...moodAt(t, [[0, 'neutral'], [embT, 'happy'], [secT, 'neutral'], [nocheT + 0.2, 'effort'], [firT + 0.45, 'neutral'], [cuaT, 'surprised'], [cuaT + 0.6, 'happy'], [sieteT, 'happy']]) };
    if (t < c[4]) {                                   // frase 4: el embajador negocia, Seward escucha y se frota las manos
      pt.handL = talk(t, tx, z, -1); pt.wL = 0.7; pt.handR = talk(t, tx, z, 1, 2); pt.wR = win(t, embT, secT, 0.2) * 0.6; pt.look = t < embT + 0.8 ? V(tx, 1.5, 4) : toCam(head.sew); pt.y = hop(t, embT, 0.08);
      if (t >= secT) { pt.look = V(sx, 1.5, 3); ps.look = V(sx + 0.4, 1.5, 4); const rub = 0.04 * Math.sin(t * 16); ps.handL = V(sx + 0.02 + rub, 1.0, z + 0.36); ps.handR = V(sx + 0.12 - rub, 1.0, z + 0.36); ps.wL = ps.wR = win(t, sewT - 0.2, c[4], 0.15); ps.y = hop(t, sewT, 0.08); }
    } else if (work) {                                // frase 5: trabajan toda la noche y firman a las 4
      const sh = 0.03 * Math.sin(t * 9);
      ps.handR = V(OX - 0.28 + sh, 0.9, 0.0); ps.wR = 0.9; ps.look = V(OX - 0.22, 0.8, 0.0); ps.face = 0.6;
      pt.handL = V(OX + 0.3 - sh, 0.9, 0.0); pt.wL = 0.9; pt.look = V(OX + 0.33, 0.8, 0.0); pt.face = -0.6; pt.tilt = 0.15 * win(t, nocheT, firT, 0.2);
      if (signA > 0.01) { ps.handR = V(OX - 0.3 + 0.18 * prog(t, firT + 0.05, firT + 0.7) + 0.02 * Math.sin(t * 30), 0.86 + 0.015 * Math.abs(Math.sin(t * 25)), -0.02); }
      if (signB > 0.01) { pt.handL = V(OX + 0.24 + 0.16 * prog(t, firT + 0.55, firT + 1.1) + 0.02 * Math.sin(t * 30), 0.86, -0.02); }
      if (t >= cuaT) { ps.look = pt.look = V(clockG.position.x, clockG.position.y, -2.0); ps.face = 0.3; pt.face = -0.15; ps.y = hop(t, cuaT + 0.05, 0.12); pt.y = hop(t, cuaT + 0.12, 0.12); ps.wR = pt.wL = 1 - prog(t, cuaT, cuaT + 0.3); pt.tilt = 0; }
    } else {                                          // frase 6: el cheque gigante
      const lookC = V(OX + 0.05, 1.65, 0.0);
      ps.look = t < dolT + 0.4 ? lookC : toCam(head.sto); pt.look = t < dosT ? lookC : V(tx, 1.5, 4); ps.face = 0.35; pt.face = -0.35;
      ps.handR = V(sx + 0.5, 1.45 + 0.03 * Math.sin(t * 6), z + 0.3); ps.wR = win(t, sieteT, dosT, 0.2);
      pt.handL = V(tx - 0.22, 1.72 + 0.05 * Math.sin(t * 9), z + 0.25); pt.handR = V(tx + 0.22, 1.72 + 0.05 * Math.sin(t * 9 + 1), z + 0.25); pt.wL = pt.wR = win(t, sieteT + 0.1, dosT - 0.2, 0.2);
      pt.y = hop(t, sieteT + 0.15, 0.18) + hop(t, sieteT + 0.6, 0.12); ps.y = hop(t, dosT + 0.1, 0.1);
      if (t >= dosT) { ps.handL = talk(t, sx, z, -1); ps.wL = 0.7; pt.handR = V(tx + 0.12, 0.95, z + 0.3); pt.wR = 0.6; }
    }
    P(seward, ps, t, 0); P(stoeckl, pt, t, 1.3);
    quill.visible = true;
    if (work && t >= firT - 0.15 && t < cuaT + 0.4) { seward.hand(1, quill.position); quill.rotation.set(0, 0, -0.5); }
    else { quill.position.set(OX + 0.12, 0.86, 0.1); quill.rotation.set(0, 0, -0.35); }
  }
  seward.head.getWorldPosition(head.sew); stoeckl.head.getWorldPosition(head.sto);
}

function poseSnow(t) {
  const on = inSnow(t);
  auroras.forEach(f => f(t));
  flakes.forEach(m => { const d = m.userData, u = (t * d.sp * 0.25 + d.off) % 1; m.position.set(d.x + 0.3 * Math.sin(t * 1.3 + d.off * 9), 4.2 - 4.2 * u, d.z); m.visible = on; });
  // alces que pasan
  const mu = (t * 0.45) % 14; moose.pose({ x: FX - 8 + mu, z: -4.8, phase: mu / 1.1, t });
  const mu2 = (t * 0.4 + 7) % 18; moose2.pose({ x: GX - 8 + mu2, z: -6.2, phase: mu2 / 1.1, t });
  trek.forEach(w => { w.root.visible = t >= juT - 0.2 && t < c[9] + 0.6; });
  // ---- gancho en la nieve: algo brilla bajo el montículo y dos críticos se asoman ----
  const MXp = FX + 0.2, MZp = 0.5;
  { const hk = on && t >= peroT && t < c[2], u = prog(t, peroT + 0.2, nieveT + 0.4), g2 = prog(t, algoT - 0.3, algoT + 0.7);
    mound.visible = hk; mound.position.set(MXp, 0, MZp); mound.scale.set(1, 1 + 0.05 * Math.sin(t * 7) * g2, 1);
    mGlow.visible = hk; mGlow.position.set(MXp, 0.55, MZp - 0.35); mGlow.material.opacity = (0.35 + 0.4 * g2) * u * (0.85 + 0.15 * Math.sin(t * 9)); mGlow.scale.setScalar(1.0 + 0.5 * g2);
    mNugs.forEach((n, i) => { n.visible = hk; n.rotation.y = t * 1.5 + i; n.scale.setScalar(Math.max(0.001, back(lin(t, nieveT + i * 0.12, nieveT + 0.3 + i * 0.12)))); });
    [[FX - 0.8, 0.5, peeks[0], 0, head.pA], [FX + 1.2, -0.5, peeks[1], 1, head.pB]].forEach(([x, face, tn, i, hv]) => {
      if (!hk) { tn.root.visible = false; return; }
      const z = 0.15;
      P(tn, { x, z, face, squash: breathe(t, i) * settle(t, algoT + i * 0.12, 0.1), look: t < algoT ? V(MXp, 0.5, MZp + 0.6) : toCam(V(x, 1.5, z)),
        ...moodAt(t, [[peroT, 'worried'], [algoT, 'surprised']]), y: hop(t, algoT + i * 0.12, 0.14), lean: 0.1 * g2,
        handL: V(x - 0.2, 1.22, z + 0.3), handR: V(x + 0.2, 1.22, z + 0.3), wL: g2, wR: g2 }, t, 14 + i);
      tn.head.getWorldPosition(hv);
    });
  }
  // ---- el gobernador ruso ----
  const gx = FX + 0.65, gz = 0.35;
  if (on && t >= c[2] && t < c[3]) {
    const p = { x: gx, z: gz, face: -0.2, squash: settle(t, venT + 0.1, 0.1) * breathe(t),
      look: t < lejT ? V(gx, 1.5, 4) : t < plataT ? V(gx - 3, 1.6, -6) : t < venT - 0.1 ? V(gx, 1.4, 4) : V(forSale.position.x, 1.0, 1.2),
      ...moodAt(t, [[c[2], 'neutral'], [lejT, 'worried'], [plataT, 'surprised'], [plataT + 0.5, 'worried'], [venT, 'happy']]) };
    if (t < lejT) { p.handL = talk(t, gx, gz, -1); p.wL = 0.6; p.handR = talk(t, gx, gz, 1); p.wR = 0.5; }
    else if (t < plataT) { p.handL = V(gx - 0.6, 1.45, gz + 0.15); p.wL = win(t, lejT - 0.05, plataT, 0.2); p.handR = talk(t, gx, gz, 1); p.wR = 0.4; p.lean = 0.06; }
    else if (t < venT - 0.1) { p.tilt = -0.12; p.handL = V(gx - 0.42, 0.85, gz + 0.25); p.handR = V(gx + 0.42, 0.85, gz + 0.25); p.wL = p.wR = prog(t, plataT, plataT + 0.25); p.y = hop(t, plataT, 0.08); }
    else { p.handL = V(gx - 0.55, 1.25, gz + 0.2); p.wL = prog(t, venT - 0.1, venT + 0.15); p.handR = talk(t, gx, gz, 1); p.wR = 0.5; }
    P(gob, p, t, 3); gob.head.getWorldPosition(head.gob);
    pockets.forEach(m => { m.visible = t >= plataT; m.scale.setScalar(back(lin(t, plataT, plataT + 0.25))); });
  } else hide(gob);
  // cartel SE VENDE que cae y se clava
  { const d = prog(t, venT - 0.2, venT + 0.15); forSale.visible = on && t >= c[2] && t < c[3] && t >= venT - 0.2; forSale.position.y = 2.6 * (1 - d) ** 2; forSale.rotation.z = 0.25 * (1 - d) + 0.03 * Math.sin(t * 3) * d; forSale.scale.set(1, settle(t, venT + 0.15, 0.18), 1);
    if (on && t >= c[2] && t < c[3]) signDust(t, venT + 0.15, forSale.position.x, 0.4, -1); if (on && t >= c[2] && t < c[3]) riseDust(t, venT + 0.15, forSale.position.x, 0.4, 1); }
  reds.forEach(r => { r.root.visible = false; }); ukFlag.visible = false;
  // polilla que sale del bolsillo vacío
  { const u = lin(t, plataT - 0.05, plataT + 1.3); moth.visible = on && t >= c[2] && t < c[3] && u > 0 && u < 1;
    if (moth.visible) { moth.position.set(gx + 0.25 + 0.4 * u + 0.08 * Math.sin(t * 9), 0.7 + 1.3 * u, gz + 0.35); mothW.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * 0.9 * Math.sin(t * 40); }); } }
  // ---- osos en el jardín ----
  { const water = 0.5 + 0.5 * Math.sin(t * 2), wave = Math.sin(t * 7);
    bear1.pose({ x: GX - 0.55, z: -0.2, face: 0.25, t, aL: 0.25, aR: 1.0 + 0.25 * water, sq: breathe(t, 1) * settle(t, jarT, 0.08), y: hop(t, ososT, 0.1) });
    bear2.pose({ x: GX + 0.65, z: 0.05, face: -0.25, t, aL: 2.2 + 0.4 * wave, aR: 0.3, sq: breathe(t, 2), y: hop(t, ososT + 0.15, 0.12) });
    bear1.arms[1].updateMatrixWorld(true); bear1.arms[1].localToWorld(can.position.set(0, -0.32, 0.12)); can.rotation.set(0, 0.25, -0.5 - 0.3 * water);
    drops.forEach((m, i) => { const u = (t * 1.6 + i / 5) % 1; m.position.set(can.position.x + 0.3 + 0.12 * u, can.position.y - 0.05 - 0.55 * u * u - 0.2 * u, can.position.z + 0.02 * i); m.visible = water > 0.3; });
    flowers.forEach((f, i) => { f.rotation.z = 0.08 * Math.sin(t * 2 + i); f.scale.setScalar(t >= c[7] ? back(lin(t, c[7] + 0.1 + i * 0.06, c[7] + 0.4 + i * 0.06)) : 1); });
    bear1.head.getWorldPosition(head.b1); bear2.head.getWorldPosition(head.b2); }
  // ---- Klondike: el buscador encuentra oro ----
  { const x = KX + 0.25, z = 0.35, found = t >= oroT - 0.05 && t < c[9];
    const p = { x, z, face: 0.25, crouch: found ? 0.9 * (1 - prog(t, oroT, oroT + 0.3)) : 0.9, squash: breathe(t, 4) * settle(t, oroT + 0.3, 0.12), look: found ? toCam(head.pk) : V(x + 0.2, 0.5, 0.8),
      ...moodAt(t, [[0, 'effort'], [oroT - 0.05, 'surprised'], [oroT + 0.45, 'happy']]), y: hop(t, oroT + 0.3, 0.2) };
    const sw = 0.08 * Math.sin(t * 6);
    if (!found) { p.handL = V(x - 0.18 + sw, 0.55, z + 0.38); p.handR = V(x + 0.22 + sw, 0.55, z + 0.38); p.wL = p.wR = 1; }
    else { p.handR = V(x + 0.3, 1.75 + 0.04 * Math.sin(t * 8), z + 0.3); p.wR = prog(t, oroT, oroT + 0.25); p.handL = V(x - 0.25, 0.85, z + 0.35); p.wL = 0.9; p.look = V(x + 0.3, 1.8, 2.6); }
    P(pk, p, t, 7); pk.head.getWorldPosition(head.pk);
    if (!found) { pk.hand(0, tmp); pk.hand(1, tmp2); panK.position.copy(tmp).lerp(tmp2, 0.5); panK.position.y -= 0.02; panK.rotation.set(0.25 + 0.1 * Math.sin(t * 6), 0, 0.1 * Math.cos(t * 6)); }
    else { pk.hand(0, panK.position); panK.position.x += 0.12; panK.rotation.set(0.5, 0, -0.6); }
    panK.userData.nugs.forEach(n => { n.visible = true; });
    bigNug.visible = found; if (found) { pk.hand(1, bigNug.position); bigNug.position.y += 0.08; bigNug.rotation.set(t * 2, t * 3, 0); bigNug.scale.setScalar(back(lin(t, oroT, oroT + 0.3))); }
    if (t > c[8] - 1 && t < oroT + 0.2) panSplash(t, oroT - 0.1, x + 0.2, z + 0.4, 1, 0.5);
  }
  // ---- Nome: dos buscadores en la playa ----
  { const sw = Math.sin(t * 5.5);
    const x1 = NMX - 0.7, z1 = 0.55;
    const p1 = { x: x1, z: z1, face: 0.2, crouch: 0.9, squash: breathe(t, 5), look: t < arenaT ? V(x1 + 0.2, 0.4, 1.0) : toCam(head.pn), ...moodAt(t, [[0, 'effort'], [nomeT, 'neutral'], [arenaT, 'happy']]),
      handL: V(x1 - 0.18 + 0.07 * sw, 0.55, z1 + 0.38), handR: V(x1 + 0.22 + 0.07 * sw, 0.55, z1 + 0.38), wL: 1, wR: 1, y: hop(t, arenaT + 0.2, 0.06) };
    P(pn1, p1, t, 8); pn1.head.getWorldPosition(head.pn);
    pn1.hand(0, tmp); pn1.hand(1, tmp2); panN.position.copy(tmp).lerp(tmp2, 0.5); panN.position.y -= 0.02; panN.rotation.set(0.3 + 0.1 * sw, 0, 0.1 * Math.cos(t * 5.5));
    const x2 = NMX + 0.85, z2 = 0.25, rock = Math.sin(t * 6);
    P(pn2, { x: x2, z: z2, face: 0.35, squash: breathe(t, 6), look: t < nomeT ? V(x2 + 0.6, 0.5, 0) : toCam(head.pn), ...moodAt(t, [[0, 'effort'], [nomeT + 0.3, 'happy']]),
      handR: V(x2 + 0.42 + 0.05 * rock, 0.62, z2 + 0.0), wR: 1, handL: V(x2 + 0.35 + 0.05 * rock, 0.6, z2 - 0.2), wL: 0.8 }, t, 9);
    rocker.rotation.z = 0.12 * rock;
    sandNugs.forEach((n, i) => { n.rotation.y = t + i; n.scale.setScalar(1 + 0.12 * Math.sin(t * 5 + i)); });
    foam.position.z = -1.78 + 0.06 * Math.sin(t * 1.3);
  }
  // ---- petróleo ----
  pump.update(t); pump2.update(t + 1.3);
  { const g0 = petT - 0.15, on2 = t >= g0;
    const H = on2 ? 3.2 * back(lin(t, g0, g0 + 0.5)) : 0;
    gush.forEach((m, i) => {
      m.visible = on2 && on; if (!m.visible) return;
      const u = (t * 0.9 + m.userData.off) % 1, a = m.userData.off * PI * 2 * 3;
      const up = u < 0.5 ? u / 0.5 : 1, fall = u < 0.5 ? 0 : (u - 0.5) / 0.5;
      m.position.set(DTOP.x + Math.cos(a) * (0.1 + 1.3 * fall), DTOP.y - 0.2 + H * Math.sin(up * PI / 2) - (H + 3.2) * fall * fall, DTOP.z + Math.sin(a) * (0.1 + 0.8 * fall));
      m.scale.setScalar((0.6 + 0.6 * u) * Math.min(1, H / 1.5 + 0.2));
    });
    puddle.visible = on2; puddle.scale.setScalar(Math.max(0.001, 1.3 * prog(t, g0 + 0.4, g0 + 2.5)));
    if (on && on2) oilSplash(t, g0 + 0.3, DTOP.x, -0.5, 1, 0.2);
    const wx = PX + 0.65, wz = 0.55;
    P(worker, { x: wx, z: wz, face: -0.35, squash: breathe(t, 7) * settle(t, petT + 0.2, 0.15), look: t < petT - 0.2 ? toCam(head.wk) : t < pruT ? V(DTOP.x, 3.5, -1.3) : V(wx, 1.5, 4),
      ...moodAt(t, [[0, 'neutral'], [sesT, 'happy'], [petT - 0.1, 'surprised'], [petT + 0.6, 'happy']]), y: hop(t, petT, 0.22) + hop(t, pruT, 0.12),
      handL: V(wx - 0.25, 1.75, wz + 0.2), handR: V(wx + 0.25, 1.75, wz + 0.2), wL: win(t, petT, pruT + 0.2, 0.2), wR: win(t, petT + 0.05, END + 1, 0.2) }, t, 10);
    worker.head.getWorldPosition(head.wk);
  }
}

function poseStreet(t) {
  const on = inStreet(t);
  const fin = t >= c[11];
  const cx = [SX - 1.45, SX - 0.35, SX + 0.75], cz = [0.25, 0.45, 0.2];
  posterA.visible = true;
  // heladera
  const fz = t < c[1] ? 1 : t >= c[6] ? back(lin(t, helT - 0.3, helT + 0.05)) : 0;
  S(fridge, fin ? 1 : fz); fridge.rotation.y = -0.12;
  const open1 = win(t, helT + 0.45, c[7] + 0.3, 0.2), open2 = prog(t, OPEN2, OPEN2 + 0.35);
  const ang = fin ? 2.55 * back(open2) : 2.55 * open1 * (1 + 0.03 * Math.sin(t * 8));
  doorHinge.rotation.y = ang;
  icicles.forEach((m, i) => { m.visible = !fin && open1 > 0.05; m.scale.y = 1 + 0.06 * Math.sin(t * 3 + i); });
  iceCubes.forEach(m => { m.visible = !fin && open1 > 0.05; });
  treasure.visible = fin && open2 > 0.02;
  tNugs.forEach((n, i) => { n.scale.setScalar(back(lin(t, OPEN2 + 0.1 + i * 0.05, OPEN2 + 0.35 + i * 0.05))); n.rotation.y = t * 1.5 + i; });
  tBarrel.scale.setScalar(back(lin(t, OPEN2 + 0.35, OPEN2 + 0.65))); tBarrel.rotation.z = 0.06 * Math.sin(t * 4);
  glow.material.opacity = fin ? 0.45 * prog(t, OPEN2, OPEN2 + 0.4) * (0.8 + 0.2 * Math.sin(t * 8)) : 0;
  if (on && t >= c[6] && !fin) { vapor(t, helT + 0.2, FX0 + 0.6, FZ + 0.2, -1, 0.9); vapor2(t, helT + 0.45, FX0 + 0.9, FZ + 0.25, 1, 1.1); }
  if (!on) { crit.forEach(x => { x.root.visible = false; }); paper.visible = false; if (!inOffice(t)) {} return; }
  // críticos
  const laughing = !fin;
  crit.forEach((tn, i) => {
    if (fin && i === 2) { tn.root.visible = false; return; }
    const x = cx[i], z = cz[i];
    const lt = burT, lau = laughing ? (t < c[1] ? 1 : win(t, lt - 0.4, lt + 3.2, 0.2)) : 0;
    const p = { x, z, face: [0.3, 0.05, -0.2][i], squash: breathe(t, i), look: toCam(V(x, 1.5, z)),
      ...(fin ? moodAt(t, [[0, 'neutral'], [OPEN2 + 0.1, 'surprised']]) : moodAt(t, t < c[1] ? [[0, 'happy']] : [[0, 'neutral'], [lt - 0.5, 'happy']])) };
    if (laughing) { const b = Math.abs(Math.sin(t * 9 + i)); p.y = 0.06 * b * lau; p.tilt = -0.18 * lau * Math.sin(t * 9 + i); p.lean = -0.1 * lau;
      p.handL = V(x - 0.14, 0.82 + 0.03 * b, z + 0.28); p.handR = V(x + 0.14, 0.82 + 0.03 * b, z + 0.28); p.wL = p.wR = lau; }
    if (i === 0 && !fin) { p.handL = V(x - 0.28, 0.95, z + 0.34); p.handR = V(x + 0.28, 0.95, z + 0.34); p.wL = p.wR = 1; p.look = t >= locT - 0.2 && t < c[7] ? V(x, 0.9, z + 0.5) : p.look; }
    if (i === 2 && ((t < c[1] && t >= 0.9) || t >= helT - 0.2) && !fin) { p.handR = V(x + 0.55, 1.25, z + 0.1); p.wR = 1; p.look = V(x + 1.3, 1.2, z + 2.2); p.face = 0.2; }
    if (fin) { p.look = V(FX0 + 0.7, 0.9, FZ); p.face = 0.5; p.handL = V(x - 0.22, 1.7, z + 0.2); p.handR = V(x + 0.22, 1.7, z + 0.2); p.wL = p.wR = prog(t, OPEN2, OPEN2 + 0.25); p.y = hop(t, OPEN2 + 0.1 + i * 0.1, 0.16); }
    P(tn, p, t, 11 + i * 1.7); tn.head.getWorldPosition(head['c' + i]);
  });
  paper.visible = !fin;
  if (paper.visible) { crit[0].hand(0, tmp); crit[0].hand(1, tmp2); paper.position.copy(tmp).lerp(tmp2, 0.5); paper.position.y -= 0.1; paper.position.z += 0.03; paper.rotation.set(-0.15, 0.3, 0.03 * Math.sin(t * 9));
    paper.material.map = t < c[1] ? paperTex[0] : t < helT ? paperTex[1] : paperTex[2]; }
  // Seward vuelve al final, al lado de la heladera llena de tesoros
  if (fin) {
    const x = SX + 0.65, z = 0.3;
    P(seward, { x, z, face: 0.25, squash: breathe(t) * settle(t, OPEN2 + 0.4, 0.12), look: t < llenaT ? V(FX0 + 0.7, 0.9, FZ) : toCam(head.sew), ...moodAt(t, [[0, 'sly'], [OPEN2, 'happy']]),
      handR: V(x + 0.6, 1.2, z + 0.1), wR: back(lin(t, c[11] + 0.1, c[11] + 0.4)), handL: talk(t, x, z, -1), wL: 0.5, y: hop(t, llenaT, 0.15) }, t, 0);
    seward.head.getWorldPosition(head.sew);
  }
}

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [SX - 0.95, 1.4, 6.5], look: [SX - 0.95, 1.3, 0.3] },
  { t: 1.05, pos: [SX + 1.8, 1.7, 9.0], look: [SX + 1.8, 1.0, -0.2] },
  { t: 2.1, pos: [SX - 0.4, 0.45, 2.7], look: [SX - 0.4, 1.9, 0.3] },
  { t: 2.95, pos: [SX - 1.4, 1.25, 3.9], look: [SX - 1.4, 1.2, 0.6] },
  { t: c[1], pos: [OX + 0.1, 1.7, 6.6], look: [OX + 0.1, 1.45, -0.3], cut: true },
  { t: alaT - 0.15, pos: [AK_C.x + 0.05, AK_C.y - 0.05, 0.3], look: [AK_C.x + 0.05, AK_C.y - 0.05, -2.15] },
  { t: peroT, pos: [FX + 0.2, 1.6, 8.1], look: [FX + 0.2, 0.8, 0.4], cut: true },
  { t: nieveT + 0.1, pos: [FX + 0.2, 0.45, 2.7], look: [FX + 0.2, 0.62, 0.6] },
  { t: algoT + 0.3, pos: [FX - 0.8, 0.5, 3.4], look: [FX - 0.8, 1.5, 0.2] },
  { t: c[2], pos: [FX + 0.3, 1.45, 4.8], look: [FX + 0.3, 1.3, 0.3] },
  { t: lejT - 0.05, pos: [FX + 1.5, 4.6, 13.5], look: [FX + 1.5, 2.2, -8] },
  { t: plataT - 0.1, pos: [FX + 0.75, 1.2, 4.5], look: [FX + 0.75, 1.3, 0.35] },
  { t: venT - 0.3, pos: [FX + 0.2, 1.7, 6.8], look: [FX + 0.2, 1.0, 0.4] },
  { t: c[3], pos: [OX + 0.05, 1.9, 8.4], look: [OX + 0.05, 1.45, -0.6], cut: true },
  { t: embT - 0.05, pos: [OX + 1.05, 1.55, 2.7], look: [OX + 1.05, 1.45, -0.05] },
  { t: secT - 0.1, pos: [OX - 0.9, 1.55, 2.7], look: [OX - 0.9, 1.45, -0.05] },
  { t: sewT + 0.3, pos: [OX - 0.4, 1.7, 4.2], look: [OX - 0.4, 1.35, -0.3], glide: true },
  { t: c[4], pos: [OX + 0.05, 2.3, 8.2], look: [OX + 0.05, 1.5, -1.2] },
  { t: nocheT + 0.1, pos: [OX + 0.6, 1.55, 2.6], look: [OX + 0.6, 1.25, -0.3] },
  { t: firT - 0.1, pos: [OX - 0.2, 1.45, 1.55], look: [OX - 0.1, 0.85, -0.05] },
  { t: cuaT - 0.1, pos: [clockG.position.x - 0.1, clockG.position.y - 0.1, 0.0], look: [clockG.position.x, clockG.position.y - 0.05, -2.15] },
  { t: c[5], pos: [OX + 0.05, 1.8, 8.0], look: [OX + 0.05, 1.45, -0.3] },
  { t: sieteT - 0.1, pos: [OX + 0.05, 1.7, 3.2], look: [OX + 0.05, 1.6, -0.3] },
  { t: dolT + 0.4, pos: [OX + 0.7, 1.6, 2.9], look: [OX + 0.8, 1.55, -0.2] },
  { t: c[6], pos: [SX - 0.35, 1.9, 8.6], look: [SX - 0.35, 1.25, -0.3], cut: true },
  { t: burT - 0.1, pos: [SX + 0.2, 1.6, 5.6], look: [SX + 0.2, 1.4, 0.4] },
  { t: llamT - 0.1, pos: [SX - 1.4, 1.3, 3.6], look: [SX - 1.4, 1.15, 0.4] },
  { t: helT - 0.15, pos: [SX + 2.2, 1.5, 7.2], look: [SX + 2.2, 0.9, -0.3] },
  { t: c[7], pos: [GX + 0.1, 1.85, 6.2], look: [GX + 0.1, 1.15, -0.5], cut: true },
  { t: jarT - 0.1, pos: [GX - 0.55, 1.1, 3.6], look: [GX - 0.55, 0.9, 0.0] },
  { t: ososT + 0.2, pos: [GX + 0.05, 1.5, 6.4], look: [GX + 0.05, 0.9, -0.2] },
  { t: c[8], pos: [KX + 0.3, 1.7, 7.2], look: [KX + 0.3, 1.0, -0.4], cut: true },
  { t: oroT - 0.15, pos: [KX + 0.3, 1.5, 3.6], look: [KX + 0.3, 1.45, 0.2], glide: true },
  { t: kloT + 0.25, pos: [KX + 0.6, 1.75, 3.2], look: [KX + 0.6, 1.6, 0.3] },
  { t: juT - 0.1, pos: [KX - 1.3, 2.2, 9.5], look: [KX - 1.2, 1.2, -1.5] },
  { t: milesT - 0.1, pos: [KX + 1.2, 2.2, 9.0], look: [KX + 1.2, 1.2, -2.0] },
  { t: c[9] - 0.5, pos: [KX + 1.6, 2.0, 7.6], look: [KX + 1.6, 1.2, -2.0] },
  { t: c[9] + 0.5, pos: [NMX + 0.25, 1.6, 5.2], look: [NMX + 0.25, 0.9, 0], glide: true },
  { t: nomeT + 0.3, pos: [NMX + 0.1, 1.2, 6.5], look: [NMX + 0.1, 0.8, 0.2] },
  { t: arenaT - 0.1, pos: [NMX - 0.55, 1.0, 2.9], look: [NMX - 0.55, 0.6, 0.5] },
  { t: c[10] + 0.4, pos: [PX + 0.3, 2.7, 9.2], look: [PX + 0.3, 2.0, -2], glide: true },
  { t: petT - 0.1, pos: [PX - 0.3, 2.6, 6.4], look: [PX - 0.4, 2.9, -1.3] },
  { t: pruT - 0.1, pos: [PX + 1.2, 1.6, 4.2], look: [PX + 1.3, 1.35, -0.3] },
  { t: c[11], pos: [SX + 1.75, 1.6, 8.6], look: [SX + 1.75, 1.0, -0.3], cut: true },
  { t: OPEN2 + 0.3, pos: [SX + 1.9, 1.3, 7.6], look: [SX + 1.9, 1.0, -0.3] },
  { t: llenaT - 0.1, pos: [SX + 1.75, 1.5, 8.4], look: [SX + 1.75, 1.0, -0.3] },
]);

// ---------- carteles ----------
const wp = (x, y, z) => () => tmp3.set(x, y, z);
const plate = tg => { Object.assign(tg.el.style, { background: '#1e1428', padding: '6px 26px 10px', borderRadius: '20px', border: '4px solid #ffd23a' }); return tg; };
const t0 = tag({ text: '¡Compraron Alaska!', big: true, off: [540, 330], from: -0.6, to: c[1] - 0.05 });
plate(t0);
tag({ text: 'Críticos', at: above(head.c1), off: [-190, -290], from: 1.1, to: c[1] - 0.1 });
plate(tag({ text: '2 centavos', big: true, off: [540, 330], from: alaT - 0.1, to: peroT }));
plate(tag({ text: 'por acre', big: true, off: [540, 425], from: acreT0 - 0.05, to: peroT }));
plate(tag({ text: 'Bajo la nieve…', big: true, off: [540, 330], from: peroT, to: c[2] - 0.05 }));
tag({ text: 'Alaska rusa', at: () => tmp3.set(FX + 0.3, 2.2, -1.8), off: [0, -250], from: rusT, to: lejT });
plate(tag({ text: '¡Lejísimos!', big: true, off: BIG, from: lejT, to: plataT - 0.1 }));
plate(tag({ text: '¡Sin plata!', big: true, off: BIG, from: plataT, to: c[3] }));
tag({ text: 'Washington, 1867', big: true, off: BIG, from: c[3] + 0.1, to: embT - 0.1 });
tag({ text: 'Eduard de Stoeckl', at: above(head.sto), off: [-60, -330], from: embT + 0.2, to: secT - 0.1 });
tag({ text: 'William Seward', at: above(head.sew), off: [60, -330], from: secT + 0.1, to: c[4] });
tag({ text: 'Toda la noche', big: true, off: BIG, from: nocheT - 0.2, to: firT - 0.1 });
tag({ text: '4:00 AM', big: true, off: [540, 1250], from: cuaT, to: c[5] });
tag({ text: '¡El precio!', big: true, off: BIG, from: precT - 0.1, to: sieteT });
tag({ text: '$7.200.000', big: true, off: BIG, from: sieteT + 0.1, to: c[6] - 0.1 });
tag({ text: 'La locura', big: true, off: [540, 330], from: locT, to: helT - 0.1 });
tag({ text: 'de Seward', big: true, off: [540, 425], from: locT + 0.25, to: helT - 0.1 });
tag({ text: 'La heladera', big: true, off: [540, 330], from: helT, to: c[7] });
tag({ text: 'de Seward', big: true, off: [540, 425], from: helT + 0.25, to: c[7] });
tag({ text: 'Jardín de', big: true, off: [540, 330], from: jarT, to: c[8] });
tag({ text: 'osos polares', big: true, off: [540, 425], from: ososT, to: c[8] });
tag({ text: '1896', big: true, off: BIG, from: novT, to: oroT - 0.1 });
tag({ text: '¡ORO!', big: true, off: BIG, from: oroT, to: juT - 0.1 });
tag({ text: 'Klondike (Canadá)', at: wp(KX + 1.3, 0.3, 0.8), off: [-230, 150], from: kloT, to: juT - 0.1 });
tag({ text: 'Frontera', at: () => tmp3.set(border.position.x, 1.45, border.position.z), off: [0, -230], from: juT, to: milesT });
tag({ text: '¡Miles!', big: true, off: BIG, from: milesT, to: c[9] });
tag({ text: 'Nome, Alaska', at: above(head.pn), off: [160, -320], from: nomeT - 0.1, to: arenaT - 0.1 });
tag({ text: 'Oro en la arena', big: true, off: BIG, from: arenaT, to: c[10] });
tag({ text: '1968', big: true, off: BIG, from: sesT - 0.1, to: petT - 0.1 });
tag({ text: '¡Petróleo!', big: true, off: BIG, from: petT, to: pruT - 0.1 });
tag({ text: 'Bahía de Prudhoe', at: above(head.wk), off: [-120, -320], from: pruT, to: c[11] });
tag({ text: 'Seward', at: above(head.sew), off: [-150, -300], from: c[11] + 0.2, to: llenaT - 0.1 });
tag({ text: 'Llena de', big: true, off: [540, 330], from: llenaT - 0.1, to: END + 1 });
tag({ text: 'tesoros', big: true, off: [540, 425], from: llenaT + 0.2, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.45);
sfx(alaT + 0.15, 'boom', 0.5);
sfx(venT + 0.15, 'thud', 0.8);
sfx(peroT + 0.1, 'puff', 0.4); sfx(algoT, 'boom', 0.4);
sfx(plataT, 'puff', 0.5);
sfx(firT + 0.05, 'tap', 0.6); sfx(cuaT, 'thud', 0.6);
sfx(sieteT, 'boom', 0.5);
sfx(helT + 0.15, 'hiss', 0.6);
sfx(hastaT, 'riser_to', 1); sfx(oroT, 'boom', 0.55);
sfx(oroT - 0.15, 'splash', 0.45);
sfx(yT, 'riser_to', 1); sfx(petT - 0.1, 'boom', 0.6);
sfx(OPEN2, 'riser_to', 1); sfx(OPEN2, 'boom', 0.5);

// ---------- cuadro ----------
k.follow(t => inOffice(t) ? (t >= alaT && t < peroT ? AK_C : head.sew) : inStreet(t) ? head.c1 : t < c[2] ? head.pA : t < c[3] ? head.gob : t < c[8] ? head.b1 : t < c[9] ? head.pk : t < c[10] ? head.pn : head.wk);
k.run(t => {
  poseOffice(t); poseSnow(t); poseStreet(t);
  if (inOffice(t)) poseOffice(t);
  if (inStreet(t)) poseStreet(t);
  if (inSnow(t)) poseSnow(t);
  for (const f of flags) f(t);
  waters.forEach((m, i) => { m.offset.set(t * 0.01 * (i + 1), t * (i ? 0.02 : -0.15)); });
  // partículas
  const sOn = inOffice(t) && t >= alaT + 0.2 && t < peroT;
  sparks.forEach((m, i) => {
    let s = 0, base = AK_C, dx = [-0.25, 0.25, -0.18, 0.2, 0][i], dy = [0.2, 0.15, -0.15, -0.2, 0.3][i];
    if (sOn) s = popIn(t, alaT + 0.25 + i * 0.05, peroT);
    else if (inSnow(t) && t >= peroT + 0.5 && t < c[2]) { base = tmp.set(FX + 0.2, 0.55, 1.0); dx *= 1.3; dy *= 1.8; s = (0.6 + 0.4 * Math.sin(t * 9 + i * 1.7)) * popIn(t, nieveT + 0.1 + i * 0.1, c[2]); }
    else if (inSnow(t) && t >= oroT && t < c[9]) { base = bigNug.position; s = popIn(t, oroT + 0.1 + i * 0.05, c[9]); dx *= 1.2; dy *= 1.2; }
    else if (inSnow(t) && t >= arenaT && t < c[10]) { base = sandNugs[i % 6].position; dx = 0.05; dy = 0.12; s = (0.5 + 0.5 * Math.sin(t * 8 + i * 2)) * popIn(t, arenaT + i * 0.08, c[10]); }
    else if (inStreet(t) && t >= OPEN2) { base = tmp.set(FX0 + 0.62, FLEG + 0.95, FZ + 0.2); dx *= 2.4; dy *= 2.2; s = (0.6 + 0.4 * Math.sin(t * 9 + i * 1.7)) * back(lin(t, OPEN2 + 0.2, OPEN2 + 0.5)); }
    k.glyphAt(m, base, dx, dy, s, t * 1.5 + i);
  });
  jas.forEach((m, i) => {
    let s = 0; const hd = head['c' + (i % 3)];
    if (inStreet(t) && t < c[11]) { const hk0 = t < c[1], lt = hk0 ? -0.2 : burT, u = ((t - lt + i * 0.37) % 1.1) / 1.1; s = hk0 || (t >= lt - 0.2 && t < lt + 3.4) ? back(u * 4) * (1 - prog(u, 0.7, 1)) : 0;
      k.glyphAt(m, hd, (i % 2 ? 0.35 : -0.35) * (1 + 0.4 * u), 0.45 + 0.35 * u, s, 0.25 * Math.sin(t * 5 + i)); }
    else m.visible = false;
  });
  zz.forEach((m, i) => { const u = ((t * 0.8 + i / 3) % 1); k.glyphAt(m, head.sto, 0.2 + 0.2 * u, 0.4 + 0.4 * u, inOffice(t) && t >= nocheT && t < firT + 0.3 ? 0.6 + 0.6 * u : 0, 0.3); });
  k.glyphAt(qMark, head.gob, 0.0, 0.62, inSnow(t) ? popIn(t, lejT + 0.3, plataT) : 0, 0.15 * Math.sin(t * 6));
  k.glyphAt(qP, head.pA, 0.0, 0.62, inSnow(t) ? popIn(t, peroT + 0.5, algoT) : 0, 0.15 * Math.sin(t * 6));
  k.glyphAt(bangP, head.pB, 0.0, 0.62, inSnow(t) ? popIn(t, algoT + 0.1, c[2]) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(bang, head.sew, -0.05, 0.62, inOffice(t) ? popIn(t, cuaT + 0.05, c[5]) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(bang2, head.wk, 0.05, 0.62, inSnow(t) ? popIn(t, petT, pruT) : 0, 0.1 * Math.sin(t * 8));
  k.glyphAt(okMark, head.sto, 0.05, 0.62, inOffice(t) ? popIn(t, firT + 1.1, cuaT) : 0, 0);
  cents.forEach((m, i) => { const u = lin(t, alaT + 0.1 + i * 0.18, alaT + 1.0 + i * 0.18); k.glyphAt(m, AK_C, -0.45 + i * 0.3, 0.45 - 0.7 * u, inOffice(t) && t < peroT && u > 0 && u < 1 ? back(u * 3) * (1 - prog(u, 0.7, 1)) : 0, 0.3 * Math.sin(t * 5 + i)); });
  coins.forEach((m, i) => { const u = ((t - sieteT) * 0.8 + i / 4) % 1; k.glyphAt(m, CHECK.position, -0.6 + i * 0.4, 0.6 - 1.0 * u, inOffice(t) && t >= sieteT + 0.2 && t < dosT ? 0.9 : 0, t * 2 + i); });
  sweat.forEach((m, i) => { const on2 = inSnow(t) && t > lejT + 0.2 && t >= c[2] && t < venT - 0.1, u = (t * 1.7 + i / 2) % 1, s = i ? 1 : -1; m.visible = on2; if (!on2) return; m.position.set(head.gob.x + s * (0.3 + 0.25 * u), head.gob.y + 0.22 + 0.3 * u - 0.6 * u * u, head.gob.z + 0.25); m.scale.set(1 - u, 1.4 * (1 - u), 1 - u); });
  const running = inStreet(t) && false;
  speed.forEach(m => { m.visible = running; });
});
