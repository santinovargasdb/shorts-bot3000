// Episodio: Stanislav Petrov y la falsa alarma del 26-sept-1983. Decorados lado a lado en x:
// BÚNKER (0), SATÉLITE (80), SUPERIORES (120), CASA (160), PREMIO (200).
// El mapa de misiles es la pantalla grande del búnker. Tiempos de out/petrov/timing.json.
// Partículas con tamaños ABSOLUTOS (nada de setScalar sobre geometría de tamaño 1).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting, windowPic } from '/lib/decor.js';

const k = await setup('petrov');
const { scene, c, at, END, sfx, tag, BIG, glyph, glyphAt, sign, camera } = k;
const BX = 0, SX = 80, HX = 120, CX = 160, PX = 200;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const mat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, ...o });
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };

// ---------- lugares por tiempo ----------
const T_S1 = c[2], T_B2 = c[3], T_SAT = c[7], T_S2 = c[8], T_CASA = c[9], T_PREM = c[10], T_B3 = c[11];
const inB = t => t < T_S1 || (t >= T_B2 && t < T_SAT) || t >= T_B3;
const inS1 = t => t >= T_S1 && t < T_B2, inS2 = t => t >= T_S2 && t < T_CASA;
const inCasa = t => t >= T_CASA && t < T_PREM, inPrem = t => t >= T_PREM && t < T_B3;

// ---------- tiempos de palabras ----------
const T = {
  rojas: at('rojas', 0), misil: at('misil', 0),
  cuatro: at('cuatro', c[1]), decidir: at('decidir', c[1]),
  jefes: at('jefes', c[2]), nuc: at('nucleares', c[2]),
  nocierra: at('cierra', c[3]), solo: at('solo', c[3]),
  nuevo: at('nuevo', c[4]), radares: at('radares', c[4]),
  raro: at('raro', c[5]), falsa: at('falsa', c[5]), coraz: at('corazonada', c[5]),
  minutos: at('minutos', c[6]), ningun: at('ningun', c[6]),
  sol: at('sol', c[7]), nubes: at('nubes', c[7]), sats: at('satelites', c[7]), tomaron: at('tomaron', c[7]),
  elog: at('elogian', c[8]), regan: at('reganan', c[8]), anot: at('anotarlo', c[8]), premio: at('premio', c[8]),
  conoce: at('conoce', c[9]), quince: at('quince', c[9]), general: at('general', c[9]), memorias: at('memorias', c[9]),
  premios: at('premios', c[10]), aunque: at('aunque', c[10]), seguro: at('seguro', c[10]),
  cinco: at('cinco', c[11]), hombre: at('hombre', c[11]), dudo: at('dudo', c[11]), eso: at('eso', c[11]),
};
const VOICE8 = at('el', c[7] + 0.2);                         // la voz del "impacto" arranca después de ~0,45 s de silencio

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
const registro = sign('REGISTRO', 0.46, 0.32, { bg: '#f5f2e8' }); registro.position.set(HX + 0.45, 0.9, -0.05); registro.rotation.x = -PI / 2 + 0.25; scene.add(registro);
const boxG = new THREE.Group(); boxG.position.set(HX - 0.2, 0.86, -0.05); scene.add(boxG);
block(boxG, 0xb5834a, -0.22, 0.22, 0, 0.2, -0.16, 0.16, 0.016);
{ const lid = block(boxG, 0xc89a5e, -0.24, 0.24, 0, 0.04, -0.17, 0.17, 0.014); lid.position.set(0.0, 0.2, -0.17); lid.rotation.x = -1.1;
  const lb = sign('PREMIO', 0.34, 0.13, { bg: '#ffd23a' }); lb.position.set(0, 0.1, 0.165); boxG.add(lb); }

// =====================================================================================
// CASA (x = 160): cocina con ventana, calendario y la mesa
// =====================================================================================
surface(scene, tex.tiles({ base: '#f4e8cb', line: '#e9dbb7', n: 3 }, 8, 3), 30, 11, CX, 5.5, -2.2);
surface(scene, tex.planks({ base: '#b9783f', line: '#9a6230', seed: 2 }, 10, 7), 30, 20, CX, 0.001, 0, true);
block(scene, 0x8a5a33, CX - 15, CX + 15, 0, 0.3, -2.2, -2.08, 0.02);
windowPic(scene, 1.0, 1.25, CX + 1.65, 1.8, -2.16); windowPic(scene, 0.8, 1.0, CX - 1.75, 1.7, -2.16, { curtain: '#3f7f9a' });
block(scene, 0x9a6638, CX - 1.25, CX - 0.6, 1.75, 1.82, -2.12, -1.8, 0.016);
block(scene, 0x9a6638, CX + 0.6, CX + 1.2, 1.55, 1.62, -2.12, -1.8, 0.016);
for (const [x, y, col] of [[-1.1, 1.82, 0xd9a441], [-0.92, 1.82, 0x4f9a5a], [-0.74, 1.82, 0xc8553d], [0.75, 1.62, 0x3b82c4], [0.93, 1.62, 0xd9a441], [1.1, 1.62, 0x8a6bbf]]) { const jar = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 12), flat(col)), 0.01); jar.position.set(CX + x, y + 0.09, -1.95); scene.add(jar); }
painting(scene, 0.55, 0.7, CX - 1.0, 1.1, -2.16, 3);
block(scene, 0x7a4b2a, CX - 0.85, CX + 0.85, 0.66, 0.74, 0.4, 1.2, 0.02);
for (const [x, z] of [[-0.78, 0.46], [0.78, 0.46], [-0.78, 1.14], [0.78, 1.14]]) block(scene, 0x4a3222, CX + x - 0.03, CX + x + 0.03, 0, 0.66, z - 0.03, z + 0.03, 0.01);
{ const tp = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), flat(0x4a7ab5)), 0.014); tp.position.set(CX + 0.55, 0.86, 0.8); scene.add(tp);
  const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.08, 12), flat(0xf3f3ef)), 0.01); cup.position.set(CX - 0.5, 0.78, 0.9); scene.add(cup); }
const bookG = new THREE.Group(); bookG.position.set(CX - 0.05, 0.9, 0.82); bookG.rotation.x = -0.75; scene.add(bookG);
{ const bk = sign('MEMORIAS', 0.62, 0.42, { bg: '#8a2a3a', fg: '#ffd23a' }); bookG.add(bk); }

// =====================================================================================
// PREMIO (x = 200): escenario con cortina
// =====================================================================================
surface(scene, tex.stripes({ a: '#a23346', b: '#932a3c', dot: '#a23346', n: 8 }, 10, 3), 30, 11, PX, 5.5, -2.2);
surface(scene, tex.planks({ base: '#c08a54', line: '#8f5f33', seed: 9 }, 10, 7), 30, 20, PX, 0.001, 0, true);
block(scene, 0x6b4a2a, PX - 15, PX + 15, 0, 0.3, -2.2, -2.08, 0.02);
const trophy = new THREE.Group(); scene.add(trophy);
{ const b1 = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 14), flat(0x8a5a2a)), 0.01); trophy.add(b1);
  const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.14, 8), flat(0xf2c230)), 0.008); st.position.y = 0.09; trophy.add(st);
  const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.05, 0.14, 16), flat(0xf2c230)), 0.01); cup.position.y = 0.23; trophy.add(cup); }
for (const [x, z] of [[-1.7, -1.4], [1.7, -1.4]]) { const pl = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 4), flat(0x4f9a5a)), 0.012); pl.position.set(PX + x, 0.25, z); scene.add(pl); }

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
const petrovOld = makeToon({ shirt: 0x8a5a3a, hair: 0xdadada, mustache: true, detail: ['collar', 'buttons'] });
const presenter = makeToon({ shirt: 0x2b2f3a, hair: 0x4a3222, detail: ['collar', 'tie', 'buttons'] });
const claps = [
  makeToon({ shirt: 0x8a6bbf, hair: 0x23262d, detail: ['collar', 'tie'] }),
  makeToon({ shirt: 0x3b82c4, hair: 0xc98a3a, detail: ['collar'] }),
  makeToon({ shirt: 0xc8553d, hair: 0x6b4a2a, mustache: true, detail: ['collar', 'buttons'] }),
];
const ALL = [petrov, op1, op2, ...gens, petrovOld, presenter, ...claps];
ALL.forEach(a => scene.add(a.root));
const Hd = { p: V(0, 0, 0), o1: V(0, 0, 0), o2: V(0, 0, 0), g: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)], po: V(0, 0, 0), pr: V(0, 0, 0) };
const Pz = (toon, o, t, kk) => {
  toon.root.visible = true;
  if (o.handL === undefined && !o.walk) { o.handL = talk(t, o.x, o.z || 0, -1, kk); o.wL = 0.7; }
  if (o.handR === undefined && !o.walk) { o.handR = talk(t, o.x, o.z || 0, 1, kk + 1); o.wR = 0.7; }
  toon.pose(alive({ blink: blinkAt(t, 0.4 + kk * 0.7), ...o }, t, kk));
};

function poseAll(t) {
  ALL.forEach(a => { a.root.visible = false; });
  phone.visible = false; phoneS.visible = true;
  // ---------------- BÚNKER ----------------
  if (inB(t)) {
    const x = BX, z = 0.3;
    const act = t < T_S1 ? 'a' : t < c[4] ? 'b' : t < c[5] ? 'c' : t < c[6] ? 'd' : t < c[7] ? 'e' : 'f';
    let p = { x, z, face: 0.25, look: V(0, 1.45, 9), squash: breathe(t), phone: true };
    const phoneDown = t >= T.falsa - 0.4 && t < c[11];
    p.handR = V(0.4, 1.18, 0.42); p.wR = 1;
    if (act === 'a') {                                                    // alarma: duda con el teléfono en la mano
      p.handL = V(-0.2, 1.52, 0.32); p.wL = back(lin(t, 0.3, 0.8)); p.tilt = 0.08 * Math.sin(t * 3);
      p.y = hop(t, T.misil - 0.1, 0.14); p.squash *= settle(t, T.misil + 0.3, 0.1);
      p.look = t < T.rojas ? V(0.3, 1.8, 4) : V(0, 1.45, 9);
      Object.assign(p, moodAt(t, [[0, 'worried'], [T.misil - 0.1, 'surprised'], [c[1], 'worried']]));
      if (t >= c[1]) { p.y = hop(t, T.cuatro - 0.05, 0.14); p.handL = V(-0.18, 1.5, 0.35); p.wL = 1; p.lean = 0.04; }
      if (t >= T.decidir - 0.8) { p.handR = V(0.32, 1.12, 0.5); p.lean = 0.12 * win(t, T.decidir - 0.8, c[2], 0.3); p.look = V(0.4, 1.05, 3); }
    } else if (act === 'b') {                                             // algo no le cierra: se toca el mentón
      p.handL = V(0.0, 1.14, 0.4); p.wL = back(lin(t, c[3] + 0.1, c[3] + 0.5)); p.handR = V(0.4, 0.95, 0.3); p.wR = 0.8;
      p.tilt = 0.12 * Math.sin(t * 1.6) + 0.06; p.face = 0.35; p.look = V(-0.4, 1.7, 4);
      p.y = hop(t, T.solo - 0.1, 0.08);
      Object.assign(p, moodAt(t, [[c[3], 'worried'], [T.nocierra, 'sly']]));
    } else if (act === 'c') {                                             // sistema nuevo, radares: se encoge de hombros
      const sh = Math.sin((t - c[4]) * 4);
      p.handL = V(-0.52, 1.12 + 0.05 * sh, 0.4); p.wL = 1; p.handR = V(0.55, 1.12 + 0.05 * sh, 0.4); p.wR = 1; phoneDown && 0;
      p.tilt = 0.1 * Math.sin(t * 2); p.face = 0.2; p.look = V(0.4, 1.4, 4);
      Object.assign(p, moodAt(t, [[c[4], 'sly'], [T.radares + 0.5, 'worried']]));
    } else if (act === 'd') {                                             // decide: falsa alarma
      const putT = T.falsa + 0.15, hold = prog(t, putT, putT + 0.35);
      p.handR = phoneDown ? V(0.55, 1.0 - 0.15 * hold, 0.4) : V(0.4, 1.18, 0.42);
      p.handL = t < T.coraz - 0.3 ? V(-0.36, 1.45, 0.4) : V(-0.08, 0.98, 0.4); p.wL = 1; p.wR = 1 - 0.7 * hold;
      p.face = 0.1; p.look = V(0, 1.45, 9); p.y = hop(t, T.raro, 0.1) + hop(t, putT + 0.1, 0.06, 0.3);
      Object.assign(p, moodAt(t, [[c[5], 'worried'], [T.falsa - 0.1, 'sly']]));
    } else if (act === 'e') {                                             // espera: sudor, brazos cruzados
      p.handL = V(-0.14, 0.97, 0.38); p.wL = 1; p.handR = V(0.14, 0.97, 0.38); p.wR = 1; p.face = 0.15;
      p.look = V(0.2, 1.8, 4); p.lean = 0.04 * Math.sin(t * 3);
      Object.assign(p, moodAt(t, [[c[6], 'worried'], [T.ningun, 'neutral']]));
    } else {                                                              // final: duda, mano en el mentón, y alivio
      const rel = prog(t, T.dudo + 0.2, T.dudo + 0.6);
      p.handL = V(0.0, 1.14, 0.4); p.wL = 1 - rel * 0.5; p.handR = V(0.5, 0.95, 0.3); p.wR = 0.7; p.tilt = 0.05 + 0.04 * Math.sin(t * 2);
      p.face = 0.2; p.look = V(0, 1.45, 9); p.y = hop(t, T.dudo, 0.1) + hop(t, T.eso + 0.1, 0.06);
      Object.assign(p, moodAt(t, [[c[11], 'worried'], [T.dudo - 0.1, 'sly'], [T.eso + 0.2, 'happy']]));
    }
    const ph = phoneDown && t < c[11];
    petrov.root.visible = true; Pz(petrov, p, t, 0);
    petrov.head.getWorldPosition(Hd.p);
    if (!ph) { phone.visible = true; petrov.hand(1, tmp); phone.position.copy(tmp); phone.position.y += 0.03; phone.rotation.set(0, 0.4, -0.5 * (1 - 0.0)); }
    else { phone.visible = true; phone.position.set(BX + 0.55, 0.92, -0.45); phone.rotation.set(0, 0.2, 0); }
    // operadores detrás de la consola
    [[op1, -0.62, 1, 0, 'o1'], [op2, 0.62, 2, 1, 'o2']].forEach(([o, ox, kk, side]) => {
      const sd = side ? -1 : 1;                                          // hacia el centro
      let q = { x: ox, z: -1.0, face: 0.3 * sd, look: V(0, 1.45, 3.5), squash: breathe(t, kk) };
      const typing = () => { q.handL = V(ox - 0.2, 0.96, -0.5); q.handR = V(ox + 0.2, 0.96, -0.5); q.wL = 1; q.wR = 1; };
      if (t < c[1]) {                                                    // manos arriba, asustados
        q.handL = V(ox - 0.2, 1.6, -0.6); q.handR = V(ox + 0.2, 1.6, -0.6); q.wL = 1; q.wR = 1; q.y = hop(t, T.misil + 0.05 * kk, 0.14);
        Object.assign(q, moodAt(t, [[0, 'worried'], [T.misil, 'surprised']]));
      } else if (t < c[2]) {                                             // señalan la pantalla
        q.handR = V(ox * 0.4, 1.95, -1.0); q.wR = 1; q.handL = V(ox + sd * -0.3, 1.2, -0.5); q.wL = 0.8; q.look = V(ox * 0.3, 2.0, 3.0);
        q.tilt = 0.1 * Math.sin(t * 5 + kk); Object.assign(q, moodAt(t, [[c[1], 'worried'], [T.cuatro, 'surprised']]));
        q.y = hop(t, T.cuatro + 0.06 * kk, 0.12);
      } else if (t < c[4]) { typing(); q.look = V(0, 1.45, 3.5); q.mood = 'worried'; q.tilt = 0.05 * Math.sin(t * 2 + kk); }
      else if (t < c[5]) {
        typing(); q.mood = 'neutral';
        if (side === 1) { q.tilt = 0.18 * Math.sin((t - T.radares) * 6) * win(t, T.radares - 0.1, T.radares + 1.2, 0.2); q.mood = 'worried'; }
        if (side === 0) { q.handR = V(ox + 0.28, 1.12, -0.35); q.wR = back(lin(t, T.nuevo - 0.1, T.nuevo + 0.3)) * (1 - prog(t, T.radares, T.radares + 0.3)); q.mood = 'happy'; }
      } else if (t < c[6]) {                                             // se agarran la cabeza
        const hc = prog(t, T.raro, T.raro + 0.3);
        q.handL = V(ox - 0.2, 1.5, -0.55); q.handR = V(ox + 0.2, 1.5, -0.55); q.wL = hc; q.wR = hc; q.y = hop(t, T.raro + 0.04 * kk, 0.12);
        if (hc < 0.5) typing(); q.mood = hc > 0.5 ? 'surprised' : 'worried';
      } else if (t < c[7]) { typing(); q.mood = 'worried'; q.tilt = 0.06 * Math.sin(t * 3 + kk); }
      else {                                                             // final: alivio
        const rl = prog(t, T.dudo + 0.15, T.dudo + 0.45);
        typing(); if (rl > 0) { q.handL = V(ox - 0.34, 1.9, -0.6); q.handR = V(ox + 0.34, 1.9, -0.6); q.wL = rl; q.wR = rl; q.y = hop(t, T.dudo + 0.2 + 0.07 * kk, 0.16); }
        Object.assign(q, moodAt(t, [[c[11], 'worried'], [T.dudo + 0.1, 'happy']]));
      }
      Pz(o, q, t, kk + 2);
    });
    op1.head.getWorldPosition(Hd.o1); op2.head.getWorldPosition(Hd.o2);
  }
  if (t >= T_SAT && t < T_S2) {                                          // Petrov imaginado sobre las nubes, mira al satélite
    const x = SX - 0.55, pt = back(lin(t, T.sol - 0.2, T.sol + 0.2));
    const q = { x, z: 1.2, y: 0.5, face: 0.35, look: V(SX + 0.4, 2.8, 4), squash: breathe(t), handR: V(x + 0.42, 2.05, 1.4), wR: pt, handL: V(x - 0.32, 1.2, 1.4), wL: 0.5,
      y2: 0, ...moodAt(t, [[c[7], 'worried'], [T.tomaron - 0.2, 'surprised']]) };
    Pz(petrov, q, t, 0); petrov.head.getWorldPosition(Hd.p);
  }
  // ---------------- SUPERIORES, 1.ª vez: esperan la llamada ----------------
  if (inS1(t)) {
    const gx = [-0.55, 0, 0.55];
    gens.forEach((g, i) => {
      const x = HX + gx[i], z = -0.85, sd = i === 2 ? -1 : 1;
      let q = { x, z, face: [0.3, 0, -0.3][i], look: V(x, 1.45, 8), squash: breathe(t, i), mood: 'neutral' };
      q.handL = V(x - 0.22, 1.0, -0.3); q.handR = V(x + 0.22, 1.0, -0.3); q.wL = 0.8; q.wR = 0.8;
      if (t < T.jefes + 0.3) {                                           // esperan, miran el teléfono
        q.look = V(HX, 0.9, 2.8); q.tilt = 0.06 * Math.sin(t * 2 + i); q.y = hop(t, T_S1 + 0.1 * i, 0.08);
        if (i === 1) { q.handR = V(HX + 0.12, 1.02, -0.2); q.wR = 1; q.lean = 0.08 * Math.sin(t * 12) * win(t, T_S1 + 0.2, T.jefes, 0.2); }
      } else {                                                           // "armas nucleares": enojados, puños
        const up = back(lin(t, T.nuc - 0.5 + 0.08 * i, T.nuc - 0.1 + 0.08 * i));
        q.handR = V(x + sd * 0.3 - 0.0, 1.0 + 0.9 * up, -0.4); q.wR = up; q.handL = talk(t, x, -0.85, -1, i); q.wL = 0.8 * (1 - up) + 0.1;
        q.look = V(x, 1.5, 6); q.y = hop(t, T.nuc + 0.05 * i, 0.12);
        Object.assign(q, moodAt(t, [[T.jefes, 'neutral'], [T.nuc - 0.5, 'angry']]));
      }
      Pz(g, q, t, 6 + i); g.head.getWorldPosition(Hd.g[i]);
    });
  }
  // ---------------- SUPERIORES, 2.ª vez: elogio, regaño, sin premio ----------------
  if (inS2(t)) {
    const hs = prog(t, c[8] + 0.35, c[8] + 0.65), scold = t >= T.regan - 0.3;
    // Petrov
    { const x = HX + 0.4, z = 0.55;
      let q = { x, z, face: -0.3, look: V(x - 0.7, 1.4, 4), squash: breathe(t), y: hop(t, c[8] + 0.35, 0.1) };
      q.handL = talk(t, x, z, 1, 3); q.wL = 0.3;
      q.handR = V(HX - 0.02, 1.05, 0.55); q.wR = hs * (1 - prog(t, T.regan - 0.4, T.regan - 0.1));
      Object.assign(q, moodAt(t, [[c[8], 'happy'], [T.regan - 0.2, 'worried'], [T.premio, 'worried']]));
      if (t >= T.regan - 0.2) { q.look = V(x, 0.8, 3); q.tilt = 0.14; q.lean = 0.1; q.handR = V(x - 0.1, 0.95, 0.4); q.wR = 0.4; q.handL = V(x + 0.1, 0.95, 0.4); q.wL = 0.4; }
      if (t >= T.premio) { q.handL = V(x + 0.3, 1.05, 0.45); q.wL = 0.9; q.handR = V(x - 0.3, 1.05, 0.45); q.wR = 0.9; q.look = V(x - 0.6, 1.0, 3); }
      Pz(petrov, q, t, 0); petrov.head.getWorldPosition(Hd.p); }
    // general de adelante
    { const x = HX - 0.5, z = 0.55; const pt = back(lin(t, T.regan - 0.3, T.regan + 0.1));
      let q = { x, z, face: 0.45, look: V(x + 0.7, 1.45, 4), squash: breathe(t, 1), mood: 'happy' };
      q.handR = V(HX - 0.02, 1.05, 0.55); q.wR = hs * (1 - prog(t, T.regan - 0.4, T.regan - 0.1)); q.handL = talk(t, x, z, -1, 4); q.wL = 0.4;
      q.y = hop(t, c[8] + 0.35, 0.1);
      if (t >= T.regan - 0.3) { q.handR = V(x + 0.55, 1.35, 0.4); q.wR = pt; q.face = 0.7; q.look = V(x + 0.8, 1.4, 3); q.mood = 'angry'; q.lean = 0.12 * Math.sin(t * 7) * win(t, T.regan, T.premio, 0.2); }
      if (t >= T.premio) { q.mood = 'neutral'; q.handR = V(x + 0.3, 1.0, 0.4); q.wR = 0.6; }
      Pz(gens[1], q, t, 4); gens[1].head.getWorldPosition(Hd.g[1]); }
    [0, 2].forEach(i => { const x = HX + (i === 0 ? -1.0 : 1.0), z = -0.85;
      let q = { x, z, face: i === 0 ? 0.35 : -0.35, look: V(HX, 1.45, 4), squash: breathe(t, i), mood: t < T.regan - 0.2 ? 'happy' : 'angry', y: hop(t, c[8] + 0.35 + 0.1 * i, 0.1) };
      q.handL = V(x - 0.22, 1.0, -0.3); q.handR = V(x + 0.22, 1.0, -0.3); q.wL = 0.8; q.wR = 0.8;
      if (t < T.regan - 0.2) { q.handR = V(x + 0.3, 1.0 + 0.0, -0.3); q.wR = 1; q.handL = V(x - 0.3, 1.5 + 0.1 * Math.sin(t * 9), -0.3); q.wL = 1; }   // aplauden
      Pz(gens[i === 0 ? 0 : 2], q, t, 7 + i); });
  }
  // ---------------- CASA ----------------
  if (inCasa(t)) {
    const x = CX, z = 0.0, sur = prog(t, T.conoce - 0.2, T.conoce + 0.15);
    let q = { x, z, face: 0.2, look: V(x, 1.35, 7), squash: breathe(t, 2), tilt: 0.05 * Math.sin(t * 1.4), y: hop(t, T.conoce - 0.1, 0.1) };
    q.handL = V(x - 0.3, 0.95, 0.5); q.wL = 1; q.handR = V(x + 0.3, 1.0, 0.5); q.wR = 1;
    if (t >= T.conoce) { q.look = V(x, 0.95, 2.4); q.tilt = 0.1; }
    if (t >= T.memorias - 0.3) { q.handR = V(x + 0.25, 1.15, 0.5); q.wR = 1; q.look = V(x, 1.0, 2.5); }
    Object.assign(q, moodAt(t, [[T_CASA, 'neutral'], [T.conoce - 0.1, 'surprised'], [T.general + 0.8, 'happy']]));
    void sur;
    Pz(petrovOld, q, t, 5); petrovOld.head.getWorldPosition(Hd.po);
  }
  // ---------------- PREMIO ----------------
  if (inPrem(t)) {
    const giveT = T.premios + 0.35, take = prog(t, giveT, giveT + 0.5);
    // presentador
    { const x = PX - 0.7;
      let q = { x, z: 0.1, face: 0.55, look: V(PX - 0.2, 1.4, 3.5), squash: breathe(t, 3), mood: 'happy', y: hop(t, giveT, 0.1) };
      q.handR = V(x + 0.5, 1.15 + 0.1 * Math.sin(take * PI), 0.35); q.wR = 1; q.handL = talk(t, x, 0.1, -1, 2); q.wL = 0.5;
      Pz(presenter, q, t, 9); presenter.head.getWorldPosition(Hd.pr); }
    // Petrov viejo recibe el premio; después duda
    { const x = PX + 0.1, doubt = prog(t, T.seguro - 0.2, T.seguro + 0.3);
      let q = { x, z: 0.1, face: -0.15, look: V(x - 0.5, 1.4, 3.5), squash: breathe(t, 2), y: hop(t, giveT + 0.3, 0.12) };
      q.handL = V(x - 0.42, 0.98, 0.35); q.wL = take; q.handR = V(x + 0.3, 0.98, 0.4); q.wR = 0.4;
      q.tilt = 0.1 * Math.sin((t - T.seguro) * 5) * doubt;
      q.look = doubt > 0.3 ? V(x, 1.45, 8) : V(x - 0.5, 1.4, 3.5);
      Object.assign(q, moodAt(t, [[T_PREM, 'surprised'], [giveT, 'happy'], [T.aunque - 0.05, 'worried']]));
      if (doubt > 0) { q.handR = V(x + 0.05, 1.12, 0.4); q.wR = doubt; }
      Pz(petrovOld, q, t, 5); petrovOld.head.getWorldPosition(Hd.po); }
    claps.forEach((a, i) => {
      if (i === 2) return;
      const x = PX + [0.85, -1.15, 9][i], z = [0.0, -1.0, 0][i], cl = Math.sin(t * 10 + i * 1.3) * 0.06;
      let q = { x, z, face: [-0.35, -0.2, 0.2][i], look: V(PX, 1.4, 4), squash: breathe(t, i), mood: 'happy', y: hop(t, T_PREM + 0.1 * i, 0.12) + 0.01 * Math.sin(t * 9 + i) };
      q.handL = V(x - 0.07 + cl, 1.15, z + 0.38); q.handR = V(x + 0.07 - cl, 1.15, z + 0.38); q.wL = 1; q.wR = 1;
      Pz(a, q, t, 10 + i);
    });
    // trofeo: del presentador a la mano de Petrov
    presenter.hand(1, tmp); petrovOld.hand(0, tmp2);
    trophy.visible = t < T.aunque + 0.5; trophy.position.copy(tmp).lerp(tmp2, take); trophy.position.y -= 0.12; trophy.rotation.y = 0.2 * Math.sin(t * 2);
  } else trophy.visible = false;
}

// ---------- cámara ----------
const cam = k.shots([
  // F1: búnker, alarma
  { t: 0, pos: [0, 1.45, 4.8], look: [0, 1.4, 0] },
  { t: 1.35, pos: [0, 1.7, 3.8], look: [0, 1.6, -2] },
  { t: 2.45, pos: [-0.62, 1.0, 2.2], look: [-0.62, 1.55, -1] },
  { t: 3.35, pos: [0.1, 1.5, 2.8], look: [0.05, 1.45, 0.3] },
  // F2: cuatro más, decidir
  { t: c[1], pos: [0, 1.7, 3.4], look: [0, 1.6, -2] },
  { t: 5.45, pos: [0, 1.35, 3.8], look: [0, 1.4, 0] },
  { t: 6.3, pos: [0.62, 1.0, 2.2], look: [0.62, 1.55, -1] },
  { t: 7.2, pos: [-0.3, 0.9, 3.0], look: [0, 1.5, 0] },
  // F3: superiores esperan y se enojan (corte)
  { t: c[2], pos: [HX, 1.45, 4.8], look: [HX, 1.4, -0.3], cut: true },
  { t: 9.6, pos: [HX, 1.3, 3.3], look: [HX, 1.2, -0.6] },
  { t: 10.45, pos: [HX - 0.55, 1.4, 2.9], look: [HX - 0.55, 1.5, -0.8] },
  { t: 11.35, pos: [HX, 0.9, 3.9], look: [HX, 1.6, -0.8] },
  { t: 12.05, pos: [HX + 0.55, 1.1, 2.3], look: [HX + 0.55, 1.45, -0.8] },
  // F4: algo no cierra (corte a búnker)
  { t: c[3], pos: [0.1, 1.5, 2.6], look: [0.05, 1.45, 0.3], cut: true },
  { t: 13.85, pos: [0, 1.5, 4.7], look: [0, 1.4, 0] },
  { t: 14.9, pos: [0.7, 1.6, 3.3], look: [0.7, 1.5, -2] },
  { t: 15.85, pos: [-0.3, 1.3, 3.0], look: [0, 1.4, 0] },
  // F5: sistema nuevo, radares
  { t: c[4], pos: [-0.62, 1.3, 2.6], look: [-0.62, 1.2, -0.5] },
  { t: 18.6, pos: [0, 1.45, 4.9], look: [0, 1.4, 0] },
  { t: 19.25, pos: [2.35, 1.45, 2.4], look: [2.35, 1.35, -0.5] },
  { t: 20.2, pos: [0.5, 1.4, 3.5], look: [0.2, 1.4, 0] },
  // F6: lo más raro
  { t: c[5], pos: [0, 1.5, 3.4], look: [0, 1.45, 0.3] },
  { t: 22.1, pos: [0, 0.7, 4.2], look: [0, 1.7, 0] },
  { t: 23.0, pos: [0.1, 1.7, 3.4], look: [0, 1.7, 0.3] },
  { t: 23.9, pos: [-0.2, 1.55, 3.1], look: [0, 1.5, 0.3] },
  // F7: pasan los minutos
  { t: c[6], pos: [-2.2, 1.5, 3.0], look: [-2.2, 1.5, -1] },
  { t: 26.0, pos: [0, 1.45, 4.6], look: [0, 1.4, 0] },
  { t: 26.8, pos: [0, 1.7, 3.8], look: [0, 1.6, -2] },
  // F8: el sol (corte al satélite)
  { t: c[7], pos: [SX, 1.6, 9.0], look: [SX, 1.4, 0], cut: true },
  { t: 28.9, pos: [SX - 0.3, 1.5, 6.0], look: [SX - 0.3, 1.4, 0] },
  { t: 30.1, pos: [SX - 0.15, 1.3, 5.6], look: [SX - 0.15, 1.3, 0] },
  { t: 31.0, pos: [SX, 1.8, 6.0], look: [SX, 1.8, 0] },
  { t: 32.0, pos: [SX, 1.5, 8.2], look: [SX, 1.5, 0] },
  // F9: elogio, regaño, sin premio (corte a superiores)
  { t: c[8], pos: [HX, 1.5, 5.6], look: [HX, 1.5, 0], cut: true },
  { t: 34.1, pos: [HX - 0.5, 1.5, 3.2], look: [HX - 0.5, 1.5, 0.2] },
  { t: 35.2, pos: [HX + 0.3, 1.45, 1.6], look: [HX + 0.3, 0.9, -0.1] },
  { t: 36.4, pos: [HX + 0.4, 1.5, 2.7], look: [HX + 0.4, 1.45, 0.2] },
  { t: 37.3, pos: [HX - 0.2, 1.35, 2.3], look: [HX - 0.2, 1.0, -0.1] },
  // F10: años después, memorias (corte a casa)
  { t: c[9], pos: [CX, 1.5, 4.1], look: [CX, 1.5, 0.2], cut: true },
  { t: 39.9, pos: [CX, 1.5, 2.7], look: [CX, 1.5, 0.2] },
  { t: 40.9, pos: [CX + 0.3, 1.2, 2.0], look: [CX - 0.05, 1.0, 0.6] },
  { t: 41.8, pos: [CX - 0.4, 0.9, 3.6], look: [CX, 1.6, 0.2] },
  // F11: premios (corte)
  { t: c[10], pos: [PX - 0.1, 1.5, 6.4], look: [PX - 0.1, 1.5, 0], cut: true },
  { t: 43.9, pos: [PX - 0.3, 1.3, 4.6], look: [PX - 0.3, 1.2, 0.3] },
  { t: 45.0, pos: [PX + 0.1, 1.55, 2.9], look: [PX + 0.1, 1.5, 0.2] },
  { t: 46.0, pos: [PX + 0.1, 0.9, 4.4], look: [PX + 0.1, 1.6, 0] },
  // F12: cierre en el búnker (corte)
  { t: c[11], pos: [0, 1.7, 3.8], look: [0, 1.6, -2], cut: true },
  { t: 47.9, pos: [0.3, 1.5, 2.8], look: [0.05, 1.45, 0.3] },
  { t: 49.0, pos: [-0.62, 1.1, 2.4], look: [-0.62, 1.55, -1] },
  { t: 50.0, pos: [0, 1.35, 3.6], look: [0, 1.4, 0.3] },
  { t: 50.9, pos: [0, 1.45, 5.4], look: [0, 1.4, 0] },
]);

// ---------- carteles ----------
const big = (text, from, to, size) => { const o = tag({ text, big: true, off: [540, 260], from, to }); const px = size || Math.min(76, Math.floor(1000 / (text.length * 0.78))); o.el.style.fontSize = px + 'px'; return o; };
const pill = o => { Object.assign(o.el.style, { background: '#1e1428', padding: '6px 26px 10px', borderRadius: '16px' }); return o; };
big('URSS · 1983', -1.5, 1.4);
big('¡Un misil!', T.misil - 0.15, 4.2);
big('¡Cuatro más!', T.cuatro - 0.2, 6.4);
big('¿Qué hace?', T.decidir - 0.4, c[2] - 0.1);
big('Avisar a los jefes', T.jefes - 0.55, T.jefes + 1.4);
big('¿Contraataque?', T.nuc - 0.8, c[3] - 0.1);
big('Algo no cierra', T.nocierra - 0.3, T.nocierra + 1.2);
big('Solo 5 misiles', T.solo - 0.2, c[4] - 0.1);
big('Sistema nuevo', T.nuevo - 0.25, T.nuevo + 1.0);
big('Radares: nada', T.radares - 0.2, c[5] - 0.15);
big('Lo más raro', T.raro - 0.3, T.raro + 0.9);
big('¿Falsa alarma?', T.falsa - 0.2, c[6] - 0.1);
big('Esperando…', c[6] + 0.1, T.ningun - 0.3);
big('Ningún misil', T.ningun - 0.2, c[7] - 0.05);
pill(big('¡El sol!', T.sol - 0.2, T.nubes - 0.15));
pill(big('Nubes altas', T.nubes - 0.15, T.sats - 0.15));
pill(big('¡No eran misiles!', T.sats - 0.1, c[8] - 0.1));
big('Lo elogian', T.elog - 0.2, T.regan - 0.3);
big('Lo regañan', T.regan - 0.2, T.premio - 1.0);
big('Sin premio', T.premio - 0.35, c[9] - 0.1);
big('1998', c[9] + 0.15, T.quince + 1.5);
big('Memorias', T.memorias - 0.35, c[10] - 0.1);
big('Premios', T.premios - 0.35, T.seguro - 0.4);
big('Nunca estuvo seguro', T.seguro - 0.3, c[11] - 0.1);
big('5 puntos rojos', T.cinco - 0.2, T.hombre + 0.6);
big('Stanislav Petrov', T.hombre + 0.7, T.eso - 0.2);
big('Pudo evitar lo peor', T.eso - 0.1, END + 1);

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
[0.35, 0.8, 1.25].forEach(x => sfx(x, 'tap', 0.4));
MISS_T0.forEach((t0, i) => sfx(Math.max(t0, 0.05) + 0.1, 'pop', i ? 0.5 : 0.6));
sfx(T.falsa + 0.2, 'thud', 0.5);
sfx(VOICE8, 'riser_to', 1); sfx(VOICE8, 'boom', 0.6);
sfx(T.sats, 'tap', 0.5); sfx(T.elog + 0.1, 'pop', 0.6); sfx(T.premio, 'thud', 0.5);
sfx(T.premios + 0.35, 'pop', 0.6); sfx(T.memorias, 'pop', 0.5);

// ---------- cuadro ----------
k.follow(t => inB(t) ? Hd.p : inS1(t) ? Hd.g[1] : inS2(t) ? Hd.p : (inCasa(t) || inPrem(t)) ? Hd.po : SAT);
k.run(t => {
  poseAll(t);
  if (inB(t)) poseAll(t);
  cam(t);
  // los de atrás se ocultan si el empuje de cámara los cortaría contra el borde
  for (const toon of ALL) { if (!toon.root.visible) continue; for (const sd of [-1, 1]) { tmp.set(toon.root.position.x + sd * 0.36, 1.3, toon.root.position.z).project(camera); if (Math.abs(tmp.x) > 0.99) { toon.root.visible = false; break; } } }

  // pantalla: banner que respira suave, monitores, misiles
  bannerGlow.material.opacity = 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(t * 6.8));
  monB.forEach((m, i) => { m.material.map.offset.x = (t * 0.12 + i * 0.23) % 1; m.material.color.setScalar(0.88 + 0.12 * Math.sin(t * 2.1 + i * 1.3)); });
  const mOn = t < c[7] - 0.9 || t >= T_B3;
  missiles.forEach(({ m, t0, i }) => {
    const t1 = t >= T_B3 ? Math.max(T_B3 + 0.05 * i, t0) : t0;
    const u = t >= T_B3 ? (0.1 + 0.16 * i + (t - T_B3) * 0.012) % 1 : (((t - t1) * 0.11 + 0.0) % 1 + 1) % 1, on = mOn && inB(t) && t >= t1;
    m.visible = on; if (!on) return;
    const pa = arcPt(i, u), pb = arcPt(i, Math.min(u + 0.02, 1));
    const pulse = 1 + 0.12 * Math.sin(t * 5 + i), show = t >= T_B3 ? popIn(t, T_B3 + 0.05 * i, END + 5) : popIn(t, t0, c[7] - 0.4);
    m.position.set(pa[0], pa[1], -2.1); m.rotation.z = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]) - PI / 2; m.scale.setScalar(Math.max(show, 0.001) * pulse);
  });
  // reloj y radar
  const fast = t >= c[6] && t < c[7];
  clockB.min.rotation.z = -(t * (fast ? 5.5 : 0.35)); clockB.hour.rotation.z = -(t * (fast ? 0.45 : 0.03));
  clockS.min.rotation.z = -t * 0.8; clockS.hour.rotation.z = -t * 0.07;
  sweep.rotation.z = -t * 2.1;
  phoneS.position.x = HX + 0.0 + 0.012 * Math.sin(t * 40) * (inS1(t) && t < T.jefes + 0.3 ? 1 : 0);
  // sudor y signos
  sweat.forEach((m, i) => { const on = t >= c[6] && t < c[7] && inB(t), u = (t * 1.5 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return;
    m.position.set(Hd.p.x + s * (0.34 + 0.2 * u), Hd.p.y + 0.25 + 0.25 * u - 0.5 * u * u, 0.45); m.scale.set(1 - u * 0.6, 1.4 * (1 - u * 0.6), 1 - u * 0.6); });
  glyphAt(qMark, Hd.p, 0.5, 0.55, inB(t) && t >= 13.95 && t < 14.85 ? popIn(t, 13.95, 14.85) : 0, 0.1 * Math.sin(t * 6));
  glyphAt(bang, Hd.p, -0.62, 0.3, inB(t) && t >= T.misil && t < T.misil + 1.2 ? popIn(t, T.misil, T.misil + 1.2) : (inB(t) && t >= T.cuatro && t < T.cuatro + 1.0 ? popIn(t, T.cuatro, T.cuatro + 1.0) : 0), 0.1 * Math.sin(t * 8));
  glyphAt(okMark, Hd.p, 0.62, 0.3, inB(t) && t >= T.coraz + 0.3 && t < c[6] ? popIn(t, T.coraz + 0.3, c[6]) : 0, 0);
  glyphAt(xMark, boxG.position, 0.62, 0.35, inS2(t) && t >= T.premio + 0.3 ? popIn(t, T.premio + 0.3, c[9]) : 0, 0.1 * Math.sin(t * 7));
  // objetos del despacho y de la casa
  registro.visible = inS2(t); S(boxG, inS2(t) ? popIn(t, T.premio - 0.4, c[9] + 1) : 0);
  S(bookG, inCasa(t) ? popIn(t, T.memorias - 0.5, c[10] + 1) : 0);
  satClouds.forEach(([g, x0, y0], i) => { g.position.x = x0 + 0.5 * Math.sin(t * 0.6 + i * 1.9); g.position.y = y0 + 0.08 * Math.sin(t * 1.3 + i * 1.7); });
  // satélite: el sol, el rayo, el reflejo y el satélite que se confunde
  const k1 = sm(lin(t, T.sol - 0.1, T.sol + 0.9)), k2 = sm(lin(t, T.nubes + 0.1, T.nubes + 1.1));
  setBeam(ray1, SUN, CL, inSat(t) ? k1 : 0, -0.3); setBeam(ray2, CL, SAT, inSat(t) ? k2 : 0, -0.3);
  hitGlow.material.opacity = inSat(t) ? 0.35 * k1 * (0.7 + 0.3 * Math.sin(t * 3)) : 0;
  satG.position.set(SAT.x + 0.14 * Math.sin(t * 1.1), SAT.y + 0.1 * Math.sin(t * 1.7), SAT.z); satG.rotation.y = 0.3 * Math.sin(t * 0.7); S(satG, inSat(t) ? popIn(t, T.sats - 0.4, c[8] + 1) * 0.7 : 0);
  const conf = inSat(t) ? popIn(t, T.tomaron - 0.2, c[8]) : 0;
  satRing.material.opacity = 0.7 * conf * (0.6 + 0.4 * Math.sin(t * 4)); satRing.visible = conf > 0.01; satRing.position.set(satG.position.x, satG.position.y, SAT.z + 0.3);
  glyphAt(bang2, satG.position, 0.5, 0.55, conf, 0.1 * Math.sin(t * 8));
});
function inSat(t) { return t >= T_SAT && t < T_S2; }
