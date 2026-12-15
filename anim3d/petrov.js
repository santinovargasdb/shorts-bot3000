// Episodio: Stanislav Petrov y la falsa alarma del 26-sept-1983 (reescrito el 10-dic-2026 por retención, PAUTAS §10:
// la espera se estira y el "no llega ningún misil" cae en el último 15 %). Decorados lado a lado en x:
// BÚNKER (0), SATÉLITE (80), SUPERIORES (120). El mapa de misiles es la pantalla grande del búnker.
// Frases (c[i]): 0 alarma · 1 cuatro más + sirena · 2 jefes (despacho) · 3 algo no cierra · 4 treinta controles ·
// 5 sistema nuevo · 6 radares/horizonte · 7 decide: falsa alarma · 8 si se equivoca (despacho) · 9 pasa un minuto ·
// 10 otro minuto, nunca seguro · 11 cada minuto más cerca · 12 horizonte vacío · 13 no llega ningún misil ·
// 14 el sol (satélite) · 15 remate en el búnker. Partículas con tamaños ABSOLUTOS.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting, windowPic } from '/lib/decor.js';

const k = await setup('petrov');
const { scene, c, at, END, sfx, tag, BIG, glyph, glyphAt, sign, camera } = k;
const BX = 0, SX = 80, HX = 120;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tv = V(0, 0, 0);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const mat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, ...o });
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };

// ---------- lugares por tiempo ----------
const T_S1 = c[2], T_B2 = c[3], T_S1b = c[8], T_B3 = c[9], T_SAT = c[14], T_B4 = c[15];
const inS1 = t => (t >= T_S1 && t < T_B2) || (t >= T_S1b && t < T_B3);
const inSat = t => t >= T_SAT && t < T_B4;
const inB = t => !inS1(t) && !inSat(t);

// ---------- tiempos de palabras ----------
const T = {
  rojas: at('rojas', 0), misil: at('misil', 0),
  cuatro: at('cuatro', c[1]), sirena: at('sirena', c[1]), muerto: at('muerto', c[1]),
  orden: at('orden', c[2]), jefes: at('jefes', c[2]), nuc: at('nucleares', c[2]),
  nocierra: at('cierra', c[3]), solo: at('solo', c[3]),
  treinta: at('treinta', c[4]), rapido: at('rapido', c[4]),
  nuevo: at('nuevo', c[5]), confiar: at('confiarle', c[5]),
  radares: at('radares', c[6]), horiz: at('horizonte', c[6]), esperar: at('esperar', c[6]),
  decide: at('decide', c[7]), coraz: at('corazonada', c[7]), falsa: at('falsa', c[7]),
  equivoca: at('equivoca', c[8]), caigan: at('caigan', c[8]), tarde: at('tarde', c[8]),
  min1: at('minuto', c[9]), nada: at('nada', c[9]),
  min2: at('minuto', c[10]), anios: at('años', c[10]), nunca: at('nunca', c[10]), seguro: at('seguro', c[10]),
  min3: at('minuto', c[11]), cerca: at('cerca', c[11]),
  radar4: at('radar', c[12]), vacio: at('vacio', c[12]),
  hasta: at('hasta', c[13]), pasan: at('pasan', c[13]), llega: at('llega', c[13]), ningun: at('ningun', c[13]),
  sol: at('sol', c[14]), nubes: at('nubes', c[14]), sats: at('satelites', c[14]), tomaron: at('tomaron', c[14]),
  cinco: at('cinco', c[15]), luz: at('luz', c[15]),
};
const VOICE14 = at('el', c[14]);

// =====================================================================================
// =====================================================================================
// BÚNKER (x = 0): pared lisa clara, pantalla grande con el mapa, consolas, reloj y radar
// =====================================================================================
surface(scene, tex.tiles({ base: '#d2e3c9', line: '#c6dabd', n: 2 }, 8, 3), 30, 11, BX, 5.5, -2.2);
surface(scene, tex.tiles({ base: '#7d8c92', line: '#6a7a80', n: 4 }, 12, 8), 30, 20, BX, 0.001, 0, true);
block(scene, 0x5a6b65, BX - 15, BX + 15, 0, 0.28, -2.2, -2.08, 0.02);
const SW = 2.5, SH = 1.5, SCY = 1.7;                          // pantalla grande (ancho, alto, centro y)
picture(scene, SW, SH, BX, SCY, -2.14, (g, W, H) => {
  g.fillStyle = '#0d2a38'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(120,210,230,.28)'; g.lineWidth = 2;
  for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(i * W / 12, 0); g.lineTo(i * W / 12, H); g.stroke(); }
  for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(0, i * H / 8); g.lineTo(W, i * H / 8); g.stroke(); }
  g.fillStyle = '#2f8a63';
  g.beginPath(); g.ellipse(W * 0.24, H * 0.62, W * 0.15, H * 0.17, -0.2, 0, 7); g.fill();
  g.beginPath(); g.ellipse(W * 0.2, H * 0.5, W * 0.06, H * 0.09, 0.4, 0, 7); g.fill();
  g.fillStyle = '#4aa36f';
  g.beginPath(); g.ellipse(W * 0.72, H * 0.5, W * 0.21, H * 0.16, 0.1, 0, 7); g.fill();
  g.beginPath(); g.ellipse(W * 0.6, H * 0.62, W * 0.08, H * 0.07, 0.3, 0, 7); g.fill();
  g.fillStyle = '#e6f4f8'; g.font = `800 ${W * 0.045}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('EE. UU.', W * 0.24, H * 0.88); g.fillText('URSS', W * 0.72, H * 0.78);
  g.fillStyle = '#b92626'; g.fillRect(0, 0, W, H * 0.2);
  g.fillStyle = '#ffffff'; g.font = `800 ${H * 0.15}px Montserrat`; g.fillText('LANZAMIENTO', W / 2, H * 0.105);
  g.strokeStyle = '#1e1428'; g.lineWidth = 22; g.strokeRect(0, 0, W, H);
}, 1024);
const bannerGlow = new THREE.Mesh(new THREE.PlaneGeometry(SW - 0.04, SH * 0.2 - 0.02), mat(0xff6a5a, { transparent: true, opacity: 0.1 }));
bannerGlow.position.set(BX, SCY + SH * 0.4, -2.12); bannerGlow.material.depthWrite = false; scene.add(bannerGlow);
// consolas con monitores
block(scene, 0x56656b, BX - 3.4, BX + 3.4, 0, 0.8, -0.8, -0.3, 0.02);
block(scene, 0x7b8d94, BX - 3.4, BX + 3.4, 0.8, 0.86, -0.85, -0.25, 0.016);
const monTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
  g.fillStyle = '#0f3b34'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#5bf0b8'; g.lineWidth = 5; g.beginPath();
  for (let x = 0; x <= 128; x += 8) { const y = 52 + Math.sin(x * 0.16) * 20 + ((x * 7) % 13 - 6); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.fillStyle = '#2fbf8f'; for (let i = 0; i < 8; i++) g.fillRect(8 + i * 15, 118 - ((i * 37) % 40) - 10, 9, ((i * 37) % 40) + 10);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; })();
const monB = [];
for (const x of [-0.3, 0.3, -1.35, 1.35, -2.0, 2.0, -2.65, 2.65]) {
  block(scene, 0x1e2a30, BX + x - 0.22, BX + x + 0.22, 0.88, 1.3, -0.62, -0.56, 0.012);
  const mt = monTex.clone(); mt.needsUpdate = true; mt.wrapS = THREE.RepeatWrapping; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.28), new THREE.MeshBasicMaterial({ map: mt })); m.position.set(BX + x, 1.09, -0.545); scene.add(m); monB.push(m);
}
for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.025, 8), mat([0x4fb86a, 0xe6c04a, 0xd85040][i % 3])); d.position.set(BX - 2.9 + i * 0.45, 0.84, -0.27); d.rotation.x = -PI / 2 + 0.2; scene.add(d); }
function clockFace(x, y, z, r) {
  picture(scene, 2 * r, 2 * r, x, y, z, (g, W, H) => {
    g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, H / 2, W / 2, 0, 7); g.fill();
    g.fillStyle = '#f5f2e8'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 12, 0, 7); g.fill();
    g.strokeStyle = '#1e1428'; g.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i * PI / 6; g.beginPath(); g.moveTo(W / 2 + Math.sin(a) * W * 0.36, H / 2 - Math.cos(a) * H * 0.36); g.lineTo(W / 2 + Math.sin(a) * W * 0.44, H / 2 - Math.cos(a) * H * 0.44); g.stroke(); }
  }, 256);
  const mk = (len, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), mat(0x1e1428)); m.geometry.translate(0, len / 2 - 0.02, 0); m.position.set(x, y, z + 0.01); scene.add(m); return m; };
  const hub = new THREE.Mesh(new THREE.CircleGeometry(r * 0.09, 12), mat(0xd23a2a)); hub.position.set(x, y, z + 0.02); scene.add(hub);
  return { min: mk(r * 0.78, 0.035), hour: mk(r * 0.5, 0.05) };
}
const clockB = clockFace(BX - 2.2, 1.6, -2.1, 0.5);
// radar: círculo verde con barrido, sin blancos (no ve nada)
picture(scene, 1.15, 1.15, BX + 2.35, 1.4, -2.1, (g, W, H) => {
  g.fillStyle = '#12261c'; g.beginPath(); g.arc(W / 2, H / 2, W / 2, 0, 7); g.fill();
  g.strokeStyle = '#49c27a'; g.lineWidth = 4; for (const f of [0.42, 0.28, 0.14]) { g.beginPath(); g.arc(W / 2, H / 2, W * f, 0, 7); g.stroke(); }
  g.beginPath(); g.moveTo(W / 2, 8); g.lineTo(W / 2, H - 8); g.moveTo(8, H / 2); g.lineTo(W - 8, H / 2); g.stroke();
  g.strokeStyle = '#1e1428'; g.lineWidth = 18; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 9, 0, 7); g.stroke();
}, 256);
const sweep = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.5), mat(0x8dffb8)); sweep.geometry.translate(0, 0.25, 0); sweep.position.set(BX + 2.35, 1.4, -2.09); scene.add(sweep);
// teléfono rojo (en la mano o sobre la consola)
const phone = new THREE.Group(); scene.add(phone);
phone.scale.setScalar(0.75);
block(phone, 0xd23a2a, -0.1, 0.1, -0.05, 0.05, -0.07, 0.07, 0.014);
{ const hs = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.2, 4, 8), flat(0xb12a1e)), 0.01); hs.rotation.z = PI / 2; hs.position.set(0, 0.09, 0); phone.add(hs); }
// misiles en el mapa: conos chicos rojos con tamaño absoluto
const MISS_T0 = [T.misil - 1.6, T.cuatro - 0.6, T.cuatro - 0.35, T.cuatro - 0.1, T.cuatro + 0.15];
const missiles = MISS_T0.map((t0, i) => {
  const m = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 10), flat(0xff4a3a)), 0.012); m.visible = false; scene.add(m);
  return { m, t0, i };
});
const arcPt = (i, u) => {
  const x0 = -0.66 + 0.05 * i, y0 = SCY - 0.26 + 0.05 * (i % 3), x1 = 0.42 + 0.06 * i, y1 = SCY - 0.06 - 0.04 * (i % 2), ym = SCY + 0.3 - 0.04 * i;
  const x = lerp(x0, x1, u), y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * ym + u * u * y1;
  return [BX + x, y];
};
// signos
const qMark = glyph('?', '#ffd23a', 0.5), bang = glyph('!', '#ffd23a', 0.5), bang2 = glyph('!', '#ff6a4a', 0.5), xMark = glyph('✗', '#ff4a3a', 0.5), okMark = glyph('✓', '#59c36a', 0.55);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });

// =====================================================================================
// SATÉLITE (x = 80): sol, nubes altas, el reflejo y el satélite
// =====================================================================================
const earth = new THREE.Mesh(new THREE.CircleGeometry(14, 64), mat(0x3b86d4)); earth.position.set(SX, -13.55, -2.6); scene.add(earth);
{ const rim = new THREE.Mesh(new THREE.RingGeometry(14, 14.18, 64), INK); rim.position.set(SX, -13.55, -2.59); scene.add(rim); }
const satClouds = [];
for (const [x, y, z, s] of [[-3.2, 0.45, -1.8, 1.5], [-1.6, 0.7, -1.3, 1.3], [-0.2, 0.5, -1.1, 1.7], [1.4, 0.75, -1.5, 1.3], [2.9, 0.5, -1.7, 1.5], [0.6, 0.35, -0.5, 1.2], [-2.3, 0.3, -0.5, 1.1]]) { const g = k.cloud(SX + x, y, z, s); satClouds.push([g, SX + x, y]); }
for (const [x, y, z, sc] of [[-0.9, 0.2, 1.8, 0.9], [0.0, 0.15, 1.9, 1.0], [0.9, 0.2, 1.8, 0.9]]) { const g = k.cloud(SX + x, y, z, sc); satClouds.push([g, SX + x, y]); }
k.birds([[SX, 2.7, 0], [SX, 1.6, 7], [SX, 3.1, 11]]);
const SUN = V(SX - 1.0, 2.1, -3.0), CL = V(SX - 0.1, 1.0, -1.0), SAT = V(SX + 0.4, 2.1, -0.6);
{ const halo = new THREE.Mesh(new THREE.CircleGeometry(0.85, 36), mat(0xfff0a0, { transparent: true, opacity: 0.35 })); halo.position.set(SUN.x, SUN.y, SUN.z - 0.01); scene.add(halo);
  const sunM = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.5, 36), flat(0xffd23a)), 0.03); sunM.position.copy(SUN); scene.add(sunM); }
function beam(color, w) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, w), mat(color, { transparent: true, opacity: 0.95 })); m.visible = false; scene.add(m); return m; }
function setBeam(m, a, b, kk, z) { m.visible = kk > 0.01; if (!m.visible) return; const bx = lerp(a.x, b.x, kk), by = lerp(a.y, b.y, kk); const dx = bx - a.x, dy = by - a.y;
  m.position.set((a.x + bx) / 2, (a.y + by) / 2, z); m.scale.x = Math.max(Math.hypot(dx, dy), 0.001); m.rotation.z = Math.atan2(dy, dx); }
const ray1 = beam(0xffd23a, 0.07), ray2 = beam(0xff7a3a, 0.07);
const hitGlow = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), mat(0xfff0a0, { transparent: true, opacity: 0 })); hitGlow.position.set(CL.x, CL.y, CL.z + 0.4); scene.add(hitGlow);
const satG = new THREE.Group(); satG.position.copy(SAT); satG.scale.setScalar(0.7); scene.add(satG);
block(satG, 0xd9a441, -0.25, 0.25, -0.2, 0.2, -0.2, 0.2, 0.02);
for (const sd of [-1, 1]) {
  const x0 = sd * 0.28, x1 = sd * 0.85;
  block(satG, 0x2f5fbf, Math.min(x0, x1), Math.max(x0, x1), -0.16, 0.16, -0.015, 0.015, 0.014);
  for (let i = 1; i < 3; i++) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.32), mat(0xb9d4ff)); ln.position.set(sd * (0.28 + i * 0.19), 0, 0.02); satG.add(ln); }
}
{ const dish = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.12, 20, 1, true), flat(0xe6e9ee, { side: THREE.DoubleSide })), 0.012); dish.rotation.x = -PI / 2 * 0.0; dish.position.set(0, 0.34, 0); satG.add(dish);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), INK); st.position.set(0, 0.26, 0); satG.add(st);
  const eye = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), basic(0x1e1428)), 0.01); eye.position.set(0, 0, 0.21); satG.add(eye); }
const satRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.52, 36), mat(0xff6a4a, { transparent: true, opacity: 0, side: THREE.DoubleSide })); satRing.position.set(SAT.x, SAT.y, SAT.z + 0.3); scene.add(satRing);

// contador de controles en la esquina de la pantalla grande: 0/30 → 30/30 demasiado rápido (frase 4)
const ctrCv = document.createElement('canvas'); ctrCv.width = 512; ctrCv.height = 200;
const ctrTex = new THREE.CanvasTexture(ctrCv); ctrTex.colorSpace = THREE.SRGBColorSpace;
const ctr = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.28), new THREE.MeshBasicMaterial({ map: ctrTex }));
ctr.position.set(BX + 0.82, SCY + 0.27, -2.1); ctr.visible = false; scene.add(ctr);
let ctrLast = -1;
function drawCtr(n) {
  if (n === ctrLast) return; ctrLast = n;
  const g = ctrCv.getContext('2d'), W = 512, H = 200;
  g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#0f3b34'; g.fillRect(10, 10, W - 20, H - 20);
  g.fillStyle = '#5bf0b8'; g.font = '800 38px Montserrat'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('CONTROLES', 28, 52);
  g.textAlign = 'right'; g.fillStyle = n >= 30 ? '#ffd23a' : '#e6f4f8'; g.font = '800 56px Montserrat'; g.fillText(`${n}/30`, W - 26, 56);
  for (let i = 0; i < 30; i++) { g.fillStyle = i < n ? '#5bf0b8' : '#1d5a4c'; g.fillRect(28 + i * 15.3, 118, 11, 52); }
  ctrTex.needsUpdate = true;
}
drawCtr(0);

// =====================================================================================
// SUPERIORES (x = 120): despacho con teléfono y reloj
// =====================================================================================
surface(scene, tex.planks({ base: '#bf9363', line: '#b08556', n: 5 }, 8, 3), 30, 11, HX, 5.5, -2.2);
surface(scene, tex.planks({ base: '#8f6a45', line: '#775636', seed: 4 }, 10, 7), 30, 20, HX, 0.001, 0, true);
block(scene, 0x6b4a2a, HX - 15, HX + 15, 0, 0.3, -2.2, -2.08, 0.02);
block(scene, 0x7a4b2a, HX - 1.5, HX + 1.5, 0, 0.78, -0.55, 0.1, 0.02);
block(scene, 0x9a6638, HX - 1.58, HX + 1.58, 0.78, 0.86, -0.62, 0.16, 0.016);
{ const lampB = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 14), flat(0x2f6b4f)), 0.01); lampB.position.set(HX + 1.15, 0.88, -0.3); scene.add(lampB);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6), INK); arm.position.set(HX + 1.15, 1.08, -0.3); scene.add(arm);
  const shade = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 14, 1, true), flat(0x2f6b4f, { side: THREE.DoubleSide })), 0.01); shade.position.set(HX + 1.15, 1.3, -0.3); scene.add(shade);
  for (const [dx, dz, r] of [[-1.05, -0.2, 0.2], [-0.8, -0.05, -0.15], [-1.2, -0.05, 0.1]]) { const pp = sign('', 0.3, 0.22, { bg: '#f5f2e8' }); pp.position.set(HX + dx, 0.875, dz); pp.rotation.x = -PI / 2; pp.rotation.z = r; scene.add(pp); }
  const ink = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.09, 10), flat(0x23262d)), 0.008); ink.position.set(HX - 0.55, 0.9, -0.25); scene.add(ink); }
{ const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), new THREE.MeshLambertMaterial({ color: 0x9a2f3f })); rug.rotation.x = -PI / 2; rug.position.set(HX, 0.004, 1.9); rug.receiveShadow = true; scene.add(rug);
  const rug2 = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.8), new THREE.MeshLambertMaterial({ color: 0xb5404f })); rug2.rotation.x = -PI / 2; rug2.position.set(HX, 0.006, 1.9); rug2.receiveShadow = true; scene.add(rug2);
}
const phoneS = new THREE.Group(); phoneS.position.set(HX + 0.0, 0.93, -0.25); scene.add(phoneS);
block(phoneS, 0xd23a2a, -0.1, 0.1, -0.05, 0.05, -0.07, 0.07, 0.014); block(phoneS, 0xb12a1e, -0.13, 0.13, 0.05, 0.1, -0.04, 0.04, 0.012);
const clockS = clockFace(HX + 1.9, 1.85, -2.1, 0.42);
{ const flagG = new THREE.Group(); flagG.position.set(HX - 1.95, 1.95, -2.1); scene.add(flagG);
  const pole = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 1.2), INK); pole.position.set(-0.45, 0, 0); flagG.add(pole);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.65), INK); bg.position.set(0.05, 0.15, 0); flagG.add(bg);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.58), mat(0xc42a2a)); fl.position.set(0.05, 0.15, 0.004); flagG.add(fl);
  const st = new THREE.Mesh(new THREE.CircleGeometry(0.1, 5), mat(0xffd23a)); st.position.set(-0.22, 0.3, 0.008); flagG.add(st); }

// =====================================================================================
// PERSONAJES
// =====================================================================================
const petrov = makeToon({ shirt: 0x6b7a4a, hair: 0x3a2a1c, hat: { type: 'kepi', color: 0x4f5d38 }, mustache: true, detail: ['collar', 'buttons', 'badge', 'belt'] });
const op1 = makeToon({ shirt: 0xd2c08a, hair: 0x2b2118, detail: ['collar', 'buttons'] });
const op2 = makeToon({ shirt: 0x7fa3c4, hair: 0x8a5a2c, mustache: true, detail: ['collar'] });
const gens = [
  makeToon({ shirt: 0x4f5f78, hair: 0x2b2118, hat: { type: 'kepi', color: 0x2f3d52 }, mustache: true, detail: ['collar', 'buttons', 'badge', 'belt'] }),
  makeToon({ shirt: 0x6e6e72, hair: 0x9aa0a8, hat: { type: 'kepi', color: 0x37373b }, detail: ['collar', 'buttons', 'badge', 'belt'] }),
  makeToon({ shirt: 0x7a4a3a, hair: 0x23262d, hat: { type: 'kepi', color: 0x5a2f2f }, mustache: false, detail: ['collar', 'buttons', 'badge', 'belt'] }),
];
const ALL = [petrov, op1, op2, ...gens];
ALL.forEach(a => scene.add(a.root));
const Hd = { p: V(0, 0, 0), o1: V(0, 0, 0), o2: V(0, 0, 0), g: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)] };
const Pz = (toon, o, t, kk) => {
  toon.root.visible = true;
  if (o.handL === undefined && !o.walk) { o.handL = talk(t, o.x, o.z || 0, -1, kk); o.wL = 0.7; }
  if (o.handR === undefined && !o.walk) { o.handR = talk(t, o.x, o.z || 0, 1, kk + 1); o.wR = 0.7; }
  toon.pose(alive({ blink: blinkAt(t, 0.4 + kk * 0.7), ...o }, t, kk));
};
const CLOCK_B = V(BX - 2.2, 1.6, -2.1), RADAR = V(BX + 2.35, 1.4, -2.1);

function poseAll(t) {
  ALL.forEach(a => { a.root.visible = false; });
  phone.visible = false; phoneS.visible = true;
  // ---------------- BÚNKER ----------------
  if (inB(t)) {
    const x = BX, z = 0.3;
    const act = t < c[2] ? 'a' : t < c[4] ? 'b' : t < c[5] ? 'v' : t < c[6] ? 'c' : t < c[7] ? 'r' : t < c[8] ? 'd'
      : t < c[13] ? 'e' : t < c[14] ? 'f' : 'g';
    let p = { x, z, face: 0.25, look: V(0, 1.45, 9), squash: breathe(t) };
    const phoneDown = t >= T.falsa - 0.4;
    p.handR = V(0.4, 1.18, 0.42); p.wR = 1;
    if (act === 'a') {                                                    // alarma: duda con el teléfono en la mano
      p.handL = V(-0.2, 1.52, 0.32); p.wL = back(lin(t, 0.3, 0.8)); p.tilt = 0.08 * Math.sin(t * 3);
      p.y = hop(t, T.misil - 0.1, 0.14); p.squash *= settle(t, T.misil + 0.3, 0.1);
      p.look = t < T.rojas ? V(0.3, 1.8, 4) : V(0, 1.45, 9);
      Object.assign(p, moodAt(t, [[0, 'worried'], [T.misil - 0.1, 'surprised'], [c[1], 'worried'], [T.sirena, 'surprised'], [T.muerto, 'worried']]));
      if (t >= c[1]) { p.y = hop(t, T.cuatro - 0.05, 0.14) + hop(t, T.sirena, 0.1); p.handL = V(-0.18, 1.5, 0.35); p.wL = 1; p.lean = 0.04; }
      if (t >= T.muerto - 0.6) { p.handR = V(0.32, 1.12, 0.5); p.lean = 0.12 * win(t, T.muerto - 0.6, c[2], 0.3); p.look = V(0.4, 1.05, 3); }
    } else if (act === 'b') {                                             // algo no le cierra: se toca el mentón
      p.handL = V(0.0, 1.14, 0.4); p.wL = back(lin(t, c[3] + 0.1, c[3] + 0.5)); p.handR = V(0.4, 0.95, 0.3); p.wR = 0.8;
      p.tilt = 0.12 * Math.sin(t * 1.6) + 0.06; p.face = 0.35; p.look = V(-0.4, 1.7, 4);
      p.y = hop(t, T.solo - 0.1, 0.08);
      Object.assign(p, moodAt(t, [[c[3], 'worried'], [T.nocierra, 'sly']]));
    } else if (act === 'v') {                                             // treinta controles: mira el contador, desconfía
      p.handL = V(-0.1, 1.14, 0.42); p.wL = 1; p.handR = V(0.4, 1.0, 0.36); p.wR = 0.9;
      p.face = 0.45; p.look = V(0.9, 2.0, 2.5); p.tilt = 0.08 * Math.sin(t * 2.2);
      p.y = hop(t, T.rapido, 0.1);
      Object.assign(p, moodAt(t, [[c[4], 'worried'], [T.treinta + 0.4, 'surprised'], [T.rapido, 'sly']]));
    } else if (act === 'c') {                                             // sistema nuevo: se encoge de hombros
      const sh = Math.sin((t - c[5]) * 4);
      p.handL = V(-0.52, 1.12 + 0.05 * sh, 0.4); p.wL = 1; p.handR = V(0.55, 1.12 + 0.05 * sh, 0.4); p.wR = 1;
      p.tilt = 0.1 * Math.sin(t * 2); p.face = 0.2; p.look = V(0.4, 1.4, 4);
      Object.assign(p, moodAt(t, [[c[5], 'sly'], [T.confiar - 0.2, 'worried']]));
    } else if (act === 'r') {                                             // radares: mira el radar, brazos cruzados
      p.handL = V(-0.14, 0.97, 0.38); p.wL = 1; p.handR = V(0.14, 0.97, 0.38); p.wR = 1;
      p.face = 0.5; p.look = V(2.6, 1.4, 1.5); p.lean = 0.04 * Math.sin(t * 2.5);
      if (t >= T.esperar - 0.3) { p.face = 0.25; p.look = V(0, 1.45, 9); }
      Object.assign(p, moodAt(t, [[c[6], 'worried'], [T.horiz, 'sly'], [T.esperar - 0.2, 'worried']]));
    } else if (act === 'd') {                                             // decide: falsa alarma, deja el teléfono
      const putT = T.falsa + 0.15, hold = prog(t, putT, putT + 0.35);
      p.handR = phoneDown ? V(0.55, 1.0 - 0.15 * hold, 0.4) : V(0.4, 1.18, 0.42);
      p.handL = t < T.coraz - 0.3 ? V(-0.36, 1.45, 0.4) : V(-0.08, 0.98, 0.4); p.wL = 1; p.wR = 1 - 0.7 * hold;
      p.face = 0.1; p.look = V(0, 1.45, 9); p.y = hop(t, T.decide, 0.1) + hop(t, putT + 0.1, 0.06, 0.3);
      Object.assign(p, moodAt(t, [[c[7], 'worried'], [T.falsa - 0.1, 'sly']]));
    } else if (act === 'e') {                                             // la espera: sudor, reloj, radar, pantalla
      p.handL = V(-0.14, 0.97, 0.38); p.wL = 1; p.handR = V(0.14, 0.97, 0.38); p.wR = 1; p.face = 0.15;
      p.look = V(0.2, 1.8, 4); p.lean = 0.04 * Math.sin(t * 3); p.mood = 'worried';
      if (t < c[10]) { p.face = -0.35; p.look = V(-2.4, 1.6, 1.2); p.y = hop(t, T.min1, 0.06); }                       // mira el reloj
      else if (t < c[11]) { p.handL = V(0.0, 1.14, 0.4); p.handR = V(0.4, 0.95, 0.3); p.wR = 0.8; p.tilt = 0.1 * Math.sin(t * 1.8) + 0.06;
        p.look = V(0, 1.45, 9); Object.assign(p, moodAt(t, [[c[10], 'worried'], [T.nunca - 0.1, 'surprised'], [T.seguro + 0.3, 'worried']])); }
      else if (t < c[12]) { p.face = 0.3; p.look = V(0.3, 1.9, 3); p.y = hop(t, T.cerca - 0.1, 0.08); p.handL = V(-0.2, 1.45, 0.35); }
      else { p.face = 0.5; p.look = V(2.6, 1.4, 1.5); }
    } else if (act === 'f') {                                             // no llega ningún misil: alivio
      const rel = prog(t, T.ningun + 0.05, T.ningun + 0.4);
      p.handL = V(-0.14 - 0.45 * rel, 0.97 + 0.85 * rel, 0.38); p.handR = V(0.14 + 0.45 * rel, 0.97 + 0.85 * rel, 0.38); p.wL = 1; p.wR = 1;
      p.look = t < T.ningun ? V(0.3, 1.9, 3) : V(0, 1.45, 9); p.face = 0.2; p.y = hop(t, T.ningun + 0.05, 0.16);
      Object.assign(p, moodAt(t, [[c[13], 'worried'], [T.ningun, 'surprised'], [T.ningun + 0.5, 'happy']]));
    } else {                                                              // remate: mano en el mentón, sonrisa de costado
      p.handL = V(0.0, 1.14, 0.4); p.wL = 1; p.handR = V(0.5, 0.95, 0.3); p.wR = 0.7; p.tilt = 0.05 + 0.04 * Math.sin(t * 2);
      p.face = 0.2; p.look = V(0, 1.45, 9); p.y = hop(t, T.luz, 0.08);
      Object.assign(p, moodAt(t, [[c[15], 'happy'], [T.luz - 0.1, 'sly']]));
    }
    petrov.root.visible = true; Pz(petrov, p, t, 0);
    petrov.head.getWorldPosition(Hd.p);
    if (!phoneDown) { phone.visible = true; petrov.hand(1, tmp); phone.position.copy(tmp); phone.position.y += 0.03; phone.rotation.set(0, 0.4, -0.5); }
    else { phone.visible = true; phone.position.set(BX + 0.55, 0.92, -0.45); phone.rotation.set(0, 0.2, 0); }
    // operadores detrás de la consola
    [[op1, -0.62, 1, 0], [op2, 0.62, 2, 1]].forEach(([o, ox, kk, side]) => {
      const sd = side ? -1 : 1;                                          // hacia el centro
      let q = { x: ox, z: -1.0, face: 0.3 * sd, look: V(0, 1.45, 3.5), squash: breathe(t, kk) };
      const typing = (fast = 1) => { const tt = 0.03 * Math.sin(t * 14 * fast + kk); q.handL = V(ox - 0.2, 0.96 + tt, -0.5); q.handR = V(ox + 0.2, 0.96 - tt, -0.5); q.wL = 1; q.wR = 1; };
      if (t < c[1]) {                                                    // manos arriba, asustados
        q.handL = V(ox - 0.2, 1.6, -0.6); q.handR = V(ox + 0.2, 1.6, -0.6); q.wL = 1; q.wR = 1; q.y = hop(t, T.misil + 0.05 * kk, 0.14);
        Object.assign(q, moodAt(t, [[0, 'worried'], [T.misil, 'surprised']]));
      } else if (t < c[2]) {                                             // señalan la pantalla; la sirena: se tapan los oídos
        q.handR = V(ox * 0.4, 1.95, -1.0); q.wR = 1; q.handL = V(ox + sd * -0.3, 1.2, -0.5); q.wL = 0.8; q.look = V(ox * 0.3, 2.0, 3.0);
        if (t >= T.sirena) { q.handL = V(ox - 0.24, 1.5, -0.95); q.handR = V(ox + 0.24, 1.5, -0.95); q.wL = 1; q.wR = 1; q.look = V(ox, 1.45, 4); }
        q.tilt = 0.1 * Math.sin(t * 5 + kk); Object.assign(q, moodAt(t, [[c[1], 'worried'], [T.cuatro, 'surprised'], [T.sirena + 0.2, 'effort']]));
        q.y = hop(t, T.cuatro + 0.06 * kk, 0.12);
      } else if (t < c[4]) { typing(); q.look = V(0, 1.45, 3.5); q.mood = 'worried'; q.tilt = 0.05 * Math.sin(t * 2 + kk); }
      else if (t < c[5]) { typing(2.2); q.mood = t < T.rapido ? 'neutral' : 'surprised'; q.y = hop(t, T.rapido + 0.05 * kk, 0.1); q.look = V(0.8, 1.9, 2.5); }
      else if (t < c[6]) {
        typing(); q.mood = 'neutral';
        if (side === 0) { q.handR = V(ox + 0.28, 1.12, -0.35); q.wR = back(lin(t, T.nuevo - 0.1, T.nuevo + 0.3)) * (1 - prog(t, T.confiar, T.confiar + 0.3)); q.mood = 'happy'; }
      } else if (t < c[7]) {                                             // radar: el de la derecha niega con la cabeza
        typing(); q.mood = 'worried';
        if (side === 1) { q.tilt = 0.18 * Math.sin((t - T.radares) * 6) * win(t, T.radares - 0.1, T.horiz + 1.2, 0.2); q.look = V(2.4, 1.4, 2); }
      } else if (t < c[8]) {                                             // "falsa alarma": se agarran la cabeza
        const hc = prog(t, T.falsa - 0.2, T.falsa + 0.1);
        q.handL = V(ox - 0.2, 1.5, -0.55); q.handR = V(ox + 0.2, 1.5, -0.55); q.wL = hc; q.wR = hc; q.y = hop(t, T.falsa + 0.04 * kk, 0.12);
        if (hc < 0.5) typing(); q.mood = hc > 0.5 ? 'surprised' : 'worried';
      } else if (t < c[13] || t < T.ningun) {                            // la espera: tipean y miran
        typing(); q.mood = 'worried'; q.tilt = 0.06 * Math.sin(t * 3 + kk);
        if (t < c[10]) q.look = V(-2.4, 1.6, 1.5);
        else if (t >= c[12] && side === 1) q.look = V(2.4, 1.4, 2);
      } else {                                                           // alivio
        const rl = prog(t, T.ningun + 0.1, T.ningun + 0.4);
        typing(); if (rl > 0) { q.handL = V(ox - 0.34, 1.9, -0.6); q.handR = V(ox + 0.34, 1.9, -0.6); q.wL = rl; q.wR = rl; q.y = hop(t, T.ningun + 0.15 + 0.07 * kk, 0.16); }
        Object.assign(q, moodAt(t, [[c[13], 'worried'], [T.ningun + 0.1, 'happy']]));
        if (t >= c[15]) { typing(); q.mood = 'happy'; }
      }
      Pz(o, q, t, kk + 2);
    });
    op1.head.getWorldPosition(Hd.o1); op2.head.getWorldPosition(Hd.o2);
  }
  if (inSat(t)) {                                                        // Petrov imaginado sobre las nubes, mira al satélite
    const x = SX - 0.55, pt = back(lin(t, T.sol - 0.2, T.sol + 0.2));
    const q = { x, z: 1.2, y: 0.5, face: 0.35, look: V(SX + 0.4, 2.8, 4), squash: breathe(t), handR: V(x + 0.42, 2.05, 1.4), wR: pt, handL: V(x - 0.32, 1.2, 1.4), wL: 0.5,
      ...moodAt(t, [[c[14], 'worried'], [T.tomaron - 0.2, 'surprised']]) };
    Pz(petrov, q, t, 0); petrov.head.getWorldPosition(Hd.p);
  }
  // ---------------- SUPERIORES: 1.ª vez (la orden) y 2.ª vez (esperan junto al teléfono) ----------------
  if (inS1(t)) {
    const gx = [-0.55, 0, 0.55], second = t >= T_S1b;
    gens.forEach((g, i) => {
      const x = HX + gx[i], z = -0.85, sd = i === 2 ? -1 : 1;
      let q = { x, z, face: [0.3, 0, -0.3][i], look: V(x, 1.45, 8), squash: breathe(t, i), mood: 'neutral' };
      q.handL = V(x - 0.22, 1.0, -0.3); q.handR = V(x + 0.22, 1.0, -0.3); q.wL = 0.8; q.wR = 0.8;
      if (!second && t < T.jefes + 0.3) {                                // esperan, miran el teléfono
        q.look = V(HX, 0.9, 2.8); q.tilt = 0.06 * Math.sin(t * 2 + i); q.y = hop(t, T_S1 + 0.1 * i, 0.08);
        if (i === 1) { q.handR = V(HX + 0.12, 1.02, -0.2); q.wR = 1; }
      } else if (!second) {                                              // "armas nucleares": puños arriba
        const up = back(lin(t, T.nuc - 0.5 + 0.08 * i, T.nuc - 0.1 + 0.08 * i));
        q.handR = V(x + sd * 0.3, 1.0 + 0.9 * up, -0.4); q.wR = up; q.handL = talk(t, x, -0.85, -1, i); q.wL = 0.8 * (1 - up) + 0.1;
        q.look = V(x, 1.5, 6); q.y = hop(t, T.nuc + 0.05 * i, 0.12);
        Object.assign(q, moodAt(t, [[T.jefes, 'neutral'], [T.nuc - 0.5, 'angry']]));
      } else {                                                           // 2.ª vez: esperan, miran el teléfono y el reloj
        q.look = t < T.tarde - 0.3 ? V(HX, 0.9, 2.8) : V(HX + 1.9, 1.85, 1.5); q.tilt = 0.07 * Math.sin(t * 2.4 + i);
        q.mood = t < T.equivoca ? 'neutral' : 'worried'; q.y = hop(t, T_S1b + 0.1 * i, 0.08);
        if (i === 1) { q.handR = V(HX + 0.12, 1.02, -0.2); q.wR = 1; q.lean = 0.05 * Math.sin(t * 3); }
        if (i === 0) { q.handL = V(x + 0.02, 1.2, -0.45); q.wL = prog(t, T.caigan - 0.2, T.caigan + 0.2); }    // mano en el mentón
        if (i === 2) { q.handR = V(x + 0.1, 1.15, -0.4); q.wR = 1; q.face = -0.2; }
      }
      Pz(g, q, t, 6 + i); g.head.getWorldPosition(Hd.g[i]);
    });
  }
}

// ---------- cámara ----------
const cam = k.shots([
  // F1: búnker, alarma
  { t: 0, pos: [0, 1.45, 4.8], look: [0, 1.4, 0] },
  { t: 1.35, pos: [0, 1.7, 3.8], look: [0, 1.6, -2] },
  { t: 2.45, pos: [-0.62, 1.0, 2.2], look: [-0.62, 1.55, -1] },
  { t: 3.35, pos: [0.1, 1.5, 2.8], look: [0.05, 1.45, 0.3] },
  // F2: cuatro más, la sirena
  { t: c[1], pos: [0, 1.7, 3.4], look: [0, 1.6, -2] },
  { t: c[1] + 1.2, pos: [0, 1.35, 3.8], look: [0, 1.4, 0] },
  { t: T.sirena - 0.15, pos: [0.62, 1.0, 2.2], look: [0.62, 1.55, -1] },
  { t: T.muerto - 0.8, pos: [-0.3, 0.9, 3.0], look: [0, 1.5, 0] },
  // F3: la orden: avisar a los jefes (corte al despacho)
  { t: c[2], pos: [HX, 1.45, 4.8], look: [HX, 1.4, -0.3], cut: true },
  { t: c[2] + 1.2, pos: [HX, 1.3, 3.3], look: [HX, 1.2, -0.6] },
  { t: c[2] + 2.1, pos: [HX - 0.55, 1.4, 2.9], look: [HX - 0.55, 1.5, -0.8] },
  { t: c[2] + 3.0, pos: [HX, 0.9, 3.9], look: [HX, 1.6, -0.8] },
  { t: c[2] + 3.9, pos: [HX + 0.55, 1.1, 2.3], look: [HX + 0.55, 1.45, -0.8] },
  // F4: algo no cierra (corte a búnker)
  { t: c[3], pos: [0.1, 1.5, 2.6], look: [0.05, 1.45, 0.3], cut: true },
  { t: c[3] + 1.2, pos: [0, 1.5, 4.7], look: [0, 1.4, 0] },
  { t: c[3] + 2.3, pos: [0.0, 1.75, 3.0], look: [0.0, 1.65, -2] },
  { t: c[3] + 3.4, pos: [-0.3, 1.3, 3.0], look: [0, 1.4, 0] },
  // F5: treinta controles demasiado rápido
  { t: c[4], pos: [0.72, 1.95, 0.9], look: [0.82, 1.95, -2.1] },
  { t: T.rapido - 0.6, pos: [0.2, 1.45, 2.5], look: [0.1, 1.45, 0.3] },
  // F6: sistema nuevo
  { t: c[5], pos: [-0.62, 1.3, 2.6], look: [-0.62, 1.2, -0.5] },
  { t: c[5] + 1.3, pos: [0, 1.45, 4.9], look: [0, 1.4, 0] },
  { t: c[5] + 2.4, pos: [0.5, 1.4, 3.2], look: [0.2, 1.4, 0] },
  // F7: radares de tierra, el horizonte, hay que esperar
  { t: c[6], pos: [2.35, 1.45, 2.4], look: [2.35, 1.35, -0.5] },
  { t: c[6] + 1.6, pos: [1.2, 1.4, 4.2], look: [1.2, 1.35, -0.5] },
  { t: T.horiz - 0.3, pos: [2.3, 1.4, 0.9], look: [2.35, 1.4, -2.1] },
  { t: T.esperar - 0.4, pos: [-0.2, 1.55, 2.8], look: [0, 1.5, 0.3] },
  // F8: decide: falsa alarma
  { t: c[7], pos: [0, 1.5, 3.4], look: [0, 1.45, 0.3] },
  { t: c[7] + 1.15, pos: [0, 0.7, 4.2], look: [0, 1.7, 0] },
  { t: T.falsa - 0.3, pos: [0.1, 1.7, 3.2], look: [0, 1.7, 0.3] },
  // F9: si se equivoca (corte al despacho: esperan junto al teléfono)
  { t: c[8], pos: [HX, 1.5, 5.0], look: [HX, 1.35, -0.3], cut: true },
  { t: c[8] + 1.3, pos: [HX + 0.1, 1.3, 1.3], look: [HX, 0.98, -0.25] },
  { t: T.caigan - 0.2, pos: [HX - 0.4, 1.35, 2.6], look: [HX - 0.3, 1.45, -0.8] },
  { t: T.tarde - 0.35, pos: [HX + 1.7, 1.8, 0.5], look: [HX + 1.9, 1.82, -2.1] },
  // F10: pasa un minuto (corte a búnker: el reloj)
  { t: c[9], pos: [-2.2, 1.55, 0.7], look: [-2.2, 1.6, -2.1], cut: true },
  { t: c[9] + 1.0, pos: [-0.9, 1.5, 4.3], look: [-0.45, 1.45, 0] },
  { t: T.nada - 0.4, pos: [2.35, 1.42, 1.3], look: [2.35, 1.4, -2.1] },
  // F11: otro minuto; nunca estuvo seguro
  { t: c[10], pos: [-2.0, 1.5, 2.2], look: [-2.2, 1.55, -1.5] },
  { t: c[10] + 1.2, pos: [0.1, 1.5, 2.6], look: [0.05, 1.45, 0.3] },
  { t: T.nunca - 0.5, pos: [-0.2, 1.0, 3.2], look: [0, 1.55, 0] },
  // F12: cada minuto, más cerca (la pantalla)
  { t: c[11], pos: [0, 1.7, 3.2], look: [0, 1.65, -2] },
  { t: c[11] + 1.3, pos: [-0.95, 1.8, 0.8], look: [-0.1, 1.72, -2.1] },
  // F13: el radar sigue mirando un horizonte vacío
  { t: c[12], pos: [2.35, 1.42, 1.5], look: [2.35, 1.4, -2.1] },
  { t: c[12] + 1.3, pos: [0.9, 1.45, 3.4], look: [0.9, 1.35, -0.5] },
  // F14: no llega ningún misil
  { t: c[13], pos: [0, 1.5, 5.0], look: [0, 1.45, 0] },
  { t: T.pasan - 0.1, pos: [-0.95, 1.85, 1.1], look: [-0.1, 1.72, -2.1] },
  { t: T.ningun + 0.35, pos: [0, 1.35, 4.2], look: [0, 1.35, 0] },
  // F15: el sol (corte al satélite)
  { t: c[14], pos: [SX, 1.6, 9.0], look: [SX, 1.4, 0], cut: true },
  { t: c[14] + 1.3, pos: [SX - 0.3, 1.5, 6.0], look: [SX - 0.3, 1.4, 0] },
  { t: c[14] + 2.5, pos: [SX - 0.15, 1.3, 5.6], look: [SX - 0.15, 1.3, 0] },
  { t: c[14] + 3.4, pos: [SX, 1.8, 6.0], look: [SX, 1.8, 0] },
  { t: c[14] + 4.2, pos: [SX, 1.5, 8.2], look: [SX, 1.5, 0] },
  // F16: remate en el búnker (corte): los cinco "misiles" ahora son destellos de sol
  { t: c[15], pos: [-0.95, 1.85, 1.3], look: [-0.1, 1.72, -2.1], cut: true },
  { t: c[15] + 1.2, pos: [0.15, 1.5, 4.4], look: [0.05, 1.45, 0] },
]);

// ---------- carteles (máximo 4 grandes, PAUTAS §6; ninguno antes de 2,5 s, §9) ----------
const big = (text, from, to, size) => { const o = tag({ text, big: true, off: [540, 260], from, to }); const px = size || Math.min(76, Math.floor(1000 / (text.length * 0.78))); o.el.style.fontSize = px + 'px'; return o; };
const small = (text, at, off, from, to) => tag({ text, at, off, from, to });
big('¡5 misiles!', T.cuatro - 0.2, c[2] - 0.1);
big('Falsa alarma', T.falsa - 0.2, c[8] - 0.1);
big('Ningún misil', T.ningun - 0.15, c[14] - 0.05);
big('URSS · 1983', c[15] + 0.1, END + 1);
small('Los jefes', () => tv.copy(Hd.g[1]).setY(Hd.g[1].y + 0.3), [0, -170], c[2] + 0.4, c[2] + 2.0);
small('Oficial de guardia', () => tv.copy(Hd.p).setY(Hd.p.y + 0.3), [0, -190], c[3] + 0.3, c[3] + 2.2);
small('Demasiado rápido', () => tv.set(BX + 0.82, SCY + 0.14, -2.1), [-120, 300], T.rapido - 0.2, c[5] - 0.1);
small('Radar de tierra', () => tv.set(RADAR.x, RADAR.y + 0.5, RADAR.z), [0, -200], T.radares - 0.2, T.horiz - 0.4);
small('No ve más allá', () => tv.set(RADAR.x, RADAR.y + 0.5, RADAR.z), [-120, -230], T.horiz - 0.2, c[7] - 0.6);
small('Sin confirmar', () => tv.set(RADAR.x, RADAR.y + 0.5, RADAR.z), [-60, -240], T.nada - 0.2, c[10] - 0.1);
small('Nunca estuvo seguro', () => tv.copy(Hd.p).setY(Hd.p.y + 0.3), [0, -200], T.nunca - 0.2, c[11] - 0.1);
small('Sol', () => tv.set(SUN.x, SUN.y + 0.5, SUN.z), [120, -120], T.sol - 0.2, c[15] - 0.1);
small('Nubes altas', () => tv.set(CL.x, CL.y, CL.z), [-200, 160], T.nubes - 0.15, c[15] - 0.1);
small('Satélite', () => tv.set(SAT.x, SAT.y + 0.35, SAT.z), [140, -150], T.sats - 0.2, c[15] - 0.1);

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
[0.35, 0.8, 1.25].forEach(x => sfx(x, 'tap', 0.4));
MISS_T0.forEach((t0, i) => sfx(Math.max(t0, 0.05) + 0.1, 'pop', i ? 0.5 : 0.6));
sfx(T.rapido, 'tap', 0.5);
sfx(T.falsa + 0.2, 'thud', 0.5);
[T.min1, T.min2, T.min3].forEach(x => sfx(x, 'tap', 0.55));
sfx(T.ningun, 'riser_to', 1); sfx(T.ningun, 'boom', 0.6);
sfx(VOICE14, 'puff', 0.4); sfx(T.sats, 'tap', 0.5);

// ---------- cuadro ----------
k.follow(t => inB(t) ? Hd.p : inS1(t) ? Hd.g[1] : SAT);
k.run(t => {
  poseAll(t);
  if (inB(t)) poseAll(t);
  cam(t);
  // los de atrás se ocultan si el empuje de cámara los cortaría contra el borde
  if (petrov.root.visible) { tmp.set(petrov.root.position.x, 1.3, petrov.root.position.z).project(camera); if (Math.abs(tmp.x) > 0.72) petrov.root.visible = false; }
  for (const toon of ALL) { if (!toon.root.visible || toon === petrov) continue; for (const sd of [-1, 1]) { tmp.set(toon.root.position.x + sd * 0.36, 1.3, toon.root.position.z).project(camera); if (Math.abs(tmp.x) > 0.99) { toon.root.visible = false; break; } } }

  // pantalla: banner que respira (se apaga cuando no llega nada), monitores, contador, misiles
  const calm = prog(t, T.ningun, T.ningun + 0.6) * (t < c[15] ? 1 : 0.6);
  bannerGlow.material.opacity = (0.1 + 0.16 * (0.5 + 0.5 * Math.sin(t * 6.8))) * (1 - calm);
  monB.forEach((m, i) => { m.material.map.offset.x = (t * 0.12 + i * 0.23) % 1; m.material.color.setScalar(0.88 + 0.12 * Math.sin(t * 2.1 + i * 1.3)); });
  ctr.visible = inB(t) && t >= c[4] - 0.05; drawCtr(Math.round(30 * sm(lin(t, T.treinta - 0.1, T.rapido + 0.2))));
  const remate = t >= T_B4;
  missiles.forEach(({ m, t0, i }) => {
    let u, show;
    if (remate) { u = 0.2 + 0.14 * i + 0.03 * Math.sin(t * 1.5 + i); show = popIn(t, T.cinco - 0.1 + 0.08 * i, END + 5); }
    else { u = Math.max(0.04, 0.08 + 0.8 * sm(lin(t, t0, T.ningun)) - 0.19 * i) + 0.004 * Math.sin(t * 3 + i); show = popIn(t, t0, T.ningun + 0.45, 0.28); }
    const on = inB(t) && t >= t0 && show > 0.01;
    m.visible = on; if (!on) return;
    m.material.color.set(remate ? 0xffd23a : 0xff4a3a);
    const pa = arcPt(i, u), pb = arcPt(i, Math.min(u + 0.02, 1));
    const pulse = 1 + 0.12 * Math.sin(t * 5 + i) + (remate ? 0.2 * Math.sin(t * 7 + i) : 0);
    m.position.set(pa[0], pa[1], -2.1); m.rotation.z = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]) - PI / 2; m.scale.setScalar(Math.max(show, 0.001) * pulse);
  });
  // reloj (corre en la espera) y radar
  const fast = t >= c[9] && t < c[14];
  clockB.min.rotation.z = -(t * (fast ? 5.5 : 0.35)); clockB.hour.rotation.z = -(t * (fast ? 0.45 : 0.03));
  clockS.min.rotation.z = -t * (t >= T_S1b ? 4.0 : 0.8); clockS.hour.rotation.z = -t * 0.07;
  sweep.rotation.z = -t * 2.1;
  phoneS.position.x = HX + 0.012 * Math.sin(t * 40) * (inS1(t) && t < T.jefes + 0.3 ? 1 : 0);
  phoneS.position.y = 0.93 + 0.008 * Math.sin(t * 9) * (t >= T_S1b && inS1(t) ? 1 : 0);
  // sudor y signos
  sweat.forEach((m, i) => { const on = t >= c[9] && t < T.ningun && inB(t), u = (t * 1.5 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return;
    m.position.set(Hd.p.x + s * (0.34 + 0.2 * u), Hd.p.y + 0.25 + 0.25 * u - 0.5 * u * u, 0.45); m.scale.set(1 - u * 0.6, 1.4 * (1 - u * 0.6), 1 - u * 0.6); });
  glyphAt(qMark, Hd.p, 0.5, 0.55, inB(t) && t >= T.nocierra && t < T.solo + 0.6 ? popIn(t, T.nocierra, T.solo + 0.6) : (inB(t) && t >= T.nunca && t < c[11] ? popIn(t, T.nunca, c[11]) : 0), 0.1 * Math.sin(t * 6));
  glyphAt(bang, Hd.p, -0.62, 0.3, inB(t) && t >= T.misil && t < T.misil + 1.2 ? popIn(t, T.misil, T.misil + 1.2) : (inB(t) && t >= T.cuatro && t < T.cuatro + 1.0 ? popIn(t, T.cuatro, T.cuatro + 1.0) : 0), 0.1 * Math.sin(t * 8));
  glyphAt(okMark, Hd.p, 0.62, 0.3, inB(t) && t >= T.ningun + 0.3 && t < c[14] ? popIn(t, T.ningun + 0.3, c[14]) : 0, 0);
  glyphAt(xMark, RADAR, -0.55, 0.55, inB(t) && t >= T.nada && t < c[10] ? popIn(t, T.nada, c[10]) : 0, 0.1 * Math.sin(t * 7));
  satClouds.forEach(([g, x0, y0], i) => { g.position.x = x0 + 0.5 * Math.sin(t * 0.6 + i * 1.9); g.position.y = y0 + 0.08 * Math.sin(t * 1.3 + i * 1.7); });
  // satélite: el sol, el rayo, el reflejo y el satélite que se confunde
  const k1 = sm(lin(t, T.sol - 0.1, T.sol + 0.9)), k2 = sm(lin(t, T.nubes + 0.1, T.nubes + 1.1));
  setBeam(ray1, SUN, CL, inSat(t) ? k1 : 0, -0.3); setBeam(ray2, CL, SAT, inSat(t) ? k2 : 0, -0.3);
  hitGlow.material.opacity = inSat(t) ? 0.35 * k1 * (0.7 + 0.3 * Math.sin(t * 3)) : 0;
  satG.position.set(SAT.x + 0.14 * Math.sin(t * 1.1), SAT.y + 0.1 * Math.sin(t * 1.7), SAT.z); satG.rotation.y = 0.3 * Math.sin(t * 0.7); S(satG, inSat(t) ? popIn(t, T.sats - 0.4, c[15] + 1) * 0.7 : 0);
  const conf = inSat(t) ? popIn(t, T.tomaron - 0.2, c[15]) : 0;
  satRing.material.opacity = 0.7 * conf * (0.6 + 0.4 * Math.sin(t * 4)); satRing.visible = conf > 0.01; satRing.position.set(satG.position.x, satG.position.y, SAT.z + 0.3);
  glyphAt(bang2, satG.position, 0.5, 0.55, conf, 0.1 * Math.sin(t * 8));
});
