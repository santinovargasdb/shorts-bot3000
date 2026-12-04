// Episodio (Historia en 60 Segundos): el Gran Hedor de Londres (verano de 1858). Cinco decorados lado a lado en x:
// RÍO (0), SALA del Parlamento (40), CAÑOS al río (80), TÚNEL de las cloacas (120) y PLAZA con la bomba de agua (160).
// Tiempos de out/hedor/timing.json (python -m anim3d.narrar hedor). El olor son líneas verdes onduladas; todo caricaturesco.
// Todas las partículas con tamaño ABSOLUTO (geometría del tamaño real).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, painting, windowPic, lamp, hills } from '/lib/decor.js';
import { gradientTex } from '/lib/kit.js';

const SICK = [[0, '#a9c87a'], [0.55, '#d3e3a0'], [1, '#f1ecc0']], HOT = [[0, '#f0b45a'], [0.5, '#f7d58a'], [1, '#fdf0c8']], CLEAN = [[0, '#5fb0ea'], [0.55, '#bfe6f7'], [1, '#fdf3d6']];
const k = await setup('hedor', { sky: SICK });
const { scene, c, at, END, sfx, tag, BIG } = k;
const skies = { sick: gradientTex(SICK), hot: gradientTex(HOT), clean: gradientTex(CLEAN) };
const AX = 0, BX = 40, CX = 80, EX = 120, GX = 160;
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), PARLP = V(-2.0, 8.2, -15.5);
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const cvTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const disc = (parent, r, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), mat.isMaterial ? mat : basic(mat)); m.position.set(x, y, z); parent.add(m); return m; };

// ---------- tiempos (palabras) ----------
const cortT = at('cortinas', c[1]), empT = at('empapadas', c[1]), calT = at('cal', c[1]), nadaT = at('nada', c[1]);
const cloT = at('cloaca', c[2]), terT = at('terminaba', c[2]);
const calorT = at('calor', c[3]), aguaT = at('agua', c[3]), desT = at('desechos', c[3]), solT = at('sol', c[3]);
const parlT = at('parlamento', c[4]), mudT = at('mudarse', c[4]);
const raroT = at('raro', c[5]), planT = at('plan', c[5]), aproT = at('aprobo', c[5]), semT = at('semanas', c[5]);
const ingT = at('ingeniero', c[6]), tunT = at('tuneles', c[6]), abajoT = at('abajo', c[6]);
const creiaT = at('creian', c[7]), equivT = at('equivocaban', c[7]);
const vozT = at('lo', c[8]), aguaST = at('agua', c[8]), cloaT = at('cloacas', c[8]), colT = at('colera', c[8]);
const medT = at('medico', c[9]), culpT = at('culpable', c[9]), nadieT = at('nadie', c[9]);
const cienT = at('ciento', c[10]), todT = at('todavia', c[10]);
const olorT = at('olor', c[11]), salvT = at('salvando', c[11]);
const CB2 = mudT - 0.45, CE2 = cloaT - 0.35, CG2 = c[9];
const inA = t => t < c[1] || (t >= c[3] && t < CB2) || (t >= c[7] && t < c[8]) || t >= c[11];

// =====================================================================================
// piezas compartidas: agua, líneas de olor, pañuelo
// =====================================================================================
const waterTex = cvTex(256, 256, (g, W, H) => { g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.lineCap = 'round';
  for (let r = 0; r < 8; r++) { g.beginPath(); for (let x = 0; x <= W; x += 8) { const y = r * 32 + 16 + 6 * Math.sin(x / W * PI * 4 + r); if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); } });
waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping; waterTex.repeat.set(14, 4);
const waterTexC = waterTex.clone(); waterTexC.needsUpdate = true; waterTexC.repeat.set(14, 1);
const waters = [];
function makeWater(w, h, x, y, z, map) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color: 0x58b08c })); m.rotation.x = -PI / 2; m.position.set(x, y, z); scene.add(m); waters.push(m); return m; }

const stinkTex = cvTex(96, 256, (g, W, H) => { g.lineCap = 'round'; g.lineJoin = 'round'; const pts = []; for (let y = 16; y < H - 16; y += 4) pts.push([W / 2 + 20 * Math.sin(y / H * PI * 3.2), y]);
  for (const [lw, col] of [[26, '#1e1428'], [14, '#9be05a']]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); pts.forEach(([x, y], i) => { if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); } });
const stinks = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.75), new THREE.MeshBasicMaterial({ map: stinkTex, transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 3; scene.add(m); return m; });
const ZONES = [[0, c[1], AX], [c[1], c[2], BX], [c[2], c[3], CX], [c[3], c[4], AX], [c[4], CB2, AX], [CB2, c[6], BX], [c[7], equivT, AX]];

const kerch = Array.from({ length: 3 }, () => { const g = new THREE.Group(); block(g, 0xffffff, -0.1, 0.1, -0.075, 0.075, -0.012, 0.012, 0.012); g.rotation.z = 0.2; g.visible = false; scene.add(g); return g; });
const NOSE = (x, z, face, y = 1.27) => V(x + Math.sin(face) * 0.3, y, z + Math.cos(face) * 0.33);

// =====================================================================================
// RÍO (x = 0): muelle de piedra, Támesis verde, el Parlamento enfrente
// =====================================================================================
surface(scene, tex.cobble({ base: '#a39e8e', line: '#76705f' }, 12, 5), 44, 10.2, AX, 0.001, 4.0, true);
k.plane(scene, 0x7a7452, 44, 1.7, AX, 0.006, -1.95, true);                                  // barro de la orilla (se ve cuando baja el agua)
const waterA = makeWater(44, 16, AX, 0.012, -9.1, waterTex);
k.plane(scene, 0x7b8a5a, 60, 8, AX, 0.02, -19.5, true);                                    // la otra orilla
block(scene, 0x8e8a7c, AX - 22, AX + 22, 0, 0.16, -0.9, -1.12, 0.012);   // borde del muelle
const parl = picture(scene, 26, 9.75, AX + 4.8, 4.9, -15.5, (g, W, H) => {
  const INKc = '#1e1428', stone = '#dcc78c', stoneD = '#b69a5c', win = '#47587a';
  g.lineJoin = 'round'; g.strokeStyle = INKc; g.lineWidth = 6;
  g.fillStyle = stone; g.fillRect(W * 0.1, H * 0.52, W * 0.9, H * 0.48); g.strokeRect(W * 0.1, H * 0.52, W * 0.9, H * 0.48);
  for (let i = 0; i < 28; i++) { const x = W * 0.1 + i * (W * 0.9 / 28); g.fillStyle = stoneD; g.beginPath(); g.moveTo(x, H * 0.52); g.lineTo(x + W * 0.0161, H * 0.43); g.lineTo(x + W * 0.0322, H * 0.52); g.fill(); g.stroke(); }
  for (let row = 0; row < 2; row++) for (let i = 0; i < 24; i++) { const x = W * 0.33 + i * (W * 0.62 / 24), y = H * (0.6 + row * 0.2), ww = W * 0.014, hh = H * 0.1; g.fillStyle = win; g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x, y); g.arc(x + ww / 2, y, ww / 2, PI, 0); g.lineTo(x + ww, y + hh); g.closePath(); g.fill(); g.stroke(); }
  // torre del reloj (a la izquierda) y torre alta (a la derecha)
  const tower = (cx, w, top, spire) => { g.fillStyle = stone; g.fillRect(cx - w / 2, top, w, H - top); g.strokeRect(cx - w / 2, top, w, H - top); g.fillStyle = '#6b7b92'; g.beginPath(); g.moveTo(cx - w / 2 - 6, top); g.lineTo(cx, top - spire); g.lineTo(cx + w / 2 + 6, top); g.closePath(); g.fill(); g.stroke(); };
  tower(W * 0.24, W * 0.1, H * 0.2, H * 0.17); tower(W * 0.94, W * 0.09, H * 0.34, H * 0.1);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(W * 0.24, H * 0.34, W * 0.036, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(W * 0.24, H * 0.34); g.lineTo(W * 0.24, H * 0.3); g.moveTo(W * 0.24, H * 0.34); g.lineTo(W * 0.256, H * 0.35); g.stroke(); g.lineWidth = 6;
  for (let i = 0; i < 3; i++) { g.fillStyle = win; g.beginPath(); g.moveTo(W * 0.215 + i * W * 0.025, H * 0.52); g.lineTo(W * 0.215 + i * W * 0.025, H * 0.45); g.arc(W * 0.2275 + i * W * 0.025, H * 0.45, W * 0.0125, PI, 0); g.lineTo(W * 0.24 + i * W * 0.025, H * 0.52); g.closePath(); g.fill(); g.stroke(); }
}, 1536);
const barge = new THREE.Group(); barge.position.set(AX, 0.03, -9.0); scene.add(barge);
block(barge, 0x4a3b2a, -1.5, 1.5, 0, 0.45, 0.4, -0.4, 0.02); block(barge, 0x8a6a45, -0.7, 0.6, 0.45, 1.0, 0.3, -0.3, 0.02); block(barge, 0x2b2f3a, 0.8, 1.05, 0.45, 1.5, 0.12, -0.12, 0.016);
const bargeSmoke = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true })); m.visible = false; scene.add(m); return m; });
lamp(scene, AX + 3.9, -0.8);
k.cloud(AX - 9, 8.6, -19, 2.4); k.cloud(AX + 7, 9.4, -19, 1.8); k.cloud(AX + 14, 7.6, -19, 2);
{ const sunG = new THREE.Group(); sunG.position.set(AX + 5.5, 9.5, -18); scene.add(sunG); sunG.userData.s0 = 1;
  disc(sunG, 1.3, INK, 0, 0, -0.01); disc(sunG, 1.18, 0xffd23a, 0, 0, 0);
  for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.7), INK); const a = i / 12 * PI * 2; r.position.set(Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0); r.rotation.z = a - PI / 2; sunG.add(r); }
  k.sun = sunG; }
const sun = k.sun;
// termómetro
const thermo = new THREE.Group(); thermo.position.set(AX + 2.2, 0, 0.9); scene.add(thermo);
{ block(thermo, 0xffffff, -0.1, 0.1, 0.35, 2.15, -0.04, 0.04, 0.018);
  const bulb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), flat(0xe2392f)), 0.018); bulb.position.set(0, 0.3, 0); thermo.add(bulb);
  for (let i = 0; i < 8; i++) { const tk = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.022), INK); tk.position.set(0.16, 0.6 + i * 0.2, 0.05); thermo.add(tk); } }
const merc = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 0.1), basic(0xe2392f)); merc.position.z = 0.05; thermo.add(merc);
// barro y desechos que quedan al aire (cuando baja el agua)
const muds = [[-2.4, -1.5, 0.2], [-1.2, -2.1, 0.16], [-0.1, -1.6, 0.22], [1.0, -2.3, 0.18], [2.1, -1.7, 0.2], [3.0, -2.2, 0.15], [-3.2, -2.3, 0.17]].map(([x, z, r]) => {
  const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(0x6d7a4a)), 0.012); m.scale.set(1.3, 0.5, 1); m.position.set(AX + x, 0.04, z); m.userData.s0 = 1; scene.add(m); return m; });
const junk = new THREE.Group(); scene.add(junk); junk.userData.s0 = 1;
{ const boot = new THREE.Group(); boot.position.set(AX + 1.3, 0.08, -1.75); boot.rotation.y = 0.5; junk.add(boot);
  block(boot, 0x5a3b22, -0.18, 0.18, 0, 0.12, 0.09, -0.09, 0.012); block(boot, 0x5a3b22, -0.18, -0.02, 0.12, 0.42, 0.09, -0.09, 0.012);
  const bot = new THREE.Group(); bot.position.set(AX - 0.2, 0.11, -2.15); bot.rotation.z = 1.3; junk.add(bot);
  const bd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 12), flat(0x3f8f5a)), 0.012); bot.add(bd); const bn = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.16, 10), flat(0x3f8f5a)), 0.01); bn.position.y = 0.22; bot.add(bn);
  const bar = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 16), flat(0x8a5a33)), 0.014); bar.position.set(AX - 1.6, 0.2, -2.3); bar.rotation.z = 0.15; junk.add(bar);
  for (const y of [0.1, 0.3]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.012, 6, 20), INK); h.rotation.x = PI / 2; h.position.set(AX - 1.6, y, -2.3); h.rotation.z = 0.15; junk.add(h); }
  const fish = new THREE.Group(); fish.position.set(AX + 0.5, 0.05, -1.55); junk.add(fish);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.12), INK); r.rotation.x = -PI / 2; r.position.set(-0.08 + i * 0.06, 0, 0); fish.add(r); } const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.02), INK); sp.rotation.x = -PI / 2; fish.add(sp); }
const gauge = new THREE.Group(); gauge.position.set(AX - 2.4, 0, -1.2); scene.add(gauge); gauge.userData.s0 = 1;
block(gauge, 0x8a5a33, -0.05, 0.05, 0, 1.7, 0.04, -0.04, 0.014);
for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), basic(i % 2 ? 0xffffff : 0xe2392f)); b.position.set(0, 0.15 + i * 0.2, 0.055); gauge.add(b); }
const flies = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), INK); m.visible = false; scene.add(m); return m; });
const redX = k.glyph('X', '#e2483c', 0.9);
const wk1 = k.walker({ toon: { shirt: 0x6a8fd0, hair: 0xc98a3a, detail: ['collar'] }, cx: AX, z: -0.55, speed: 0.55, off: 3, dir: 1, pose: (t, px) => t < c[11] ? { handR: V(px + 0.32, 1.26, -0.5), wR: 1, mood: 'worried' } : { mood: 'happy' } });
const wk2 = k.walker({ toon: { shirt: 0xb5654a, hair: 0x23262d, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['buttons'] }, cx: AX, z: -0.75, speed: 0.7, off: 9, dir: -1, pose: (t, px) => t < c[11] ? { handL: V(px - 0.32, 1.26, -0.7), wL: 1, mood: 'worried' } : { mood: 'happy' } });

// =====================================================================================
// SALA del Parlamento (x = 40): ventanas con cortinas, bancos, mesa con el plan y el calendario
// =====================================================================================
surface(scene, tex.planks({ base: '#8f5c33', line: '#5f3b1f' }, 10, 7), 44, 26, BX, 0.001, 3, true);
surface(scene, tex.planks({ base: '#b88a52', line: '#7c5630', seed: 3 }, 20, 3), 44, 12, BX, 6, -2.2);
k.plane(scene, 0x6b3f25, 44, 0.9, BX, 0.45, -2.19); k.plane(scene, INK, 44, 0.06, BX, 0.92, -2.18);
const gothic = (px, W, H) => (g => { g.fillStyle = '#c9dd9a'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(W * 0.6, H * 0.45, W * 0.25, H * 0.04, 0, 0, 7); g.fill();
  g.strokeStyle = '#f4efe0'; g.lineWidth = 12; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H * 0.62); g.lineTo(W, H * 0.62); g.moveTo(0, H * 0.3); g.lineTo(W, H * 0.3); g.stroke();
  g.strokeStyle = '#1e1428'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16); });
const WINX = [BX - 1.1, BX + 1.2];
for (const wx of WINX) picture(scene, 1.5, 3.4, wx, 2.75, -2.16, (g, W, H) => gothic(0, W, H)(g), 256);
const drapes = []; const dripTex = cvTex(128, 256, (g, W, H) => { g.fillStyle = '#efe6c8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#cdbf92'; g.lineWidth = 5; for (let x = 12; x < W; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 5, H); g.stroke(); }
  g.fillStyle = '#ffffff'; for (const [x, y, r] of [[30, 60, 22], [80, 120, 28], [50, 190, 20], [100, 40, 16]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(2, 2, W - 4, H - 4); });
for (const wx of WINX) for (const s of [-1, 1]) {
  const geo = new THREE.PlaneGeometry(0.62, 2.9); geo.translate(0, -1.45, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: dripTex })); m.position.set(wx + s * 0.55, 4.35, -2.1); m.scale.y = 0.001; m.visible = false; scene.add(m); drapes.push({ m, wx, s }); }
block(scene, 0x2f6b4f, BX - 4.2, BX - 1.9, 0, 0.55, -1.0, -1.9, 0.02); block(scene, 0x5f3b1f, BX - 4.2, BX - 1.9, 0.55, 1.15, -1.8, -1.9, 0.016);
block(scene, 0x6b3a22, BX + 0.8, BX + 3.0, 0.76, 0.84, -0.9, -0.1, 0.018); block(scene, 0x5f3b1f, BX + 0.9, BX + 0.98, 0, 0.76, -0.8, -0.2, 0.012); block(scene, 0x5f3b1f, BX + 2.82, BX + 2.9, 0, 0.76, -0.8, -0.2, 0.012);
block(scene, 0x7a4b2a, BX - 0.1, BX + 0.5, 0, 0.5, -0.15, 0.45, 0.02);                      // banquito del ayudante
painting(scene, 0.8, 0.6, BX - 3.2, 2.8, -2.16, 1); painting(scene, 0.7, 0.85, BX + 3.0, 4.0, -2.16, 2);
const plan = k.sign('PLAN', 0.8, 0.52, { bg: '#bfe0f5' }); plan.position.set(BX + 1.2, 0.87, -0.5); plan.rotation.x = -PI / 2 + 0.55; scene.add(plan);
const seal = k.sign('APROBADO', 0.74, 0.22, { bg: '#fff7de', fg: '#2f8f4f' }); seal.position.set(0, -0.02, 0.01); seal.rotation.z = -0.12; plan.add(seal);
const stamper = new THREE.Group(); scene.add(stamper); block(stamper, 0xd63c3c, -0.07, 0.07, 0, 0.08, 0.06, -0.06, 0.012); block(stamper, 0x23262d, -0.03, 0.03, 0.08, 0.24, 0.03, -0.03, 0.012);
const calendar = picture(scene, 1.0, 1.25, BX + 2.75, 2.5, -2.15, (g, W, H) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, W, H); g.fillStyle = '#d63c3c'; g.fillRect(0, 0, W, H * 0.2); g.strokeStyle = '#1e1428'; g.lineWidth = 4;
  for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(i * W / 7, H * 0.28); g.lineTo(i * W / 7, H * 0.95); g.stroke(); } for (let j = 0; j < 5; j++) { g.beginPath(); g.moveTo(8, H * 0.28 + j * H * 0.134); g.lineTo(W - 8, H * 0.28 + j * H * 0.134); g.stroke(); }
  g.lineWidth = 10; g.strokeRect(2, 2, W - 4, H - 4); }, 256);
const pages = Array.from({ length: 5 }, (_, i) => { const g = new THREE.Group(); g.position.set(BX + 2.75, 3.12, -2.12 + i * 0.003); scene.add(g);
  const p = picture(g, 1.0, 1.25, 0, -0.625, 0, (c2, W, H) => { c2.fillStyle = '#fffdf2'; c2.fillRect(0, 0, W, H); c2.fillStyle = i % 2 ? '#d63c3c' : '#3b82c4'; c2.fillRect(0, 0, W, H * 0.2); c2.strokeStyle = '#1e1428'; c2.lineWidth = 4;
    for (let a = 1; a < 7; a++) { c2.beginPath(); c2.moveTo(a * W / 7, H * 0.28); c2.lineTo(a * W / 7, H * 0.95); c2.stroke(); } for (let j = 0; j < 5; j++) { c2.beginPath(); c2.moveTo(8, H * 0.28 + j * H * 0.134); c2.lineTo(W - 8, H * 0.28 + j * H * 0.134); c2.stroke(); } c2.lineWidth = 10; c2.strokeRect(2, 2, W - 4, H - 4); }, 256); return g; });
const bucket = new THREE.Group(); scene.add(bucket); block(bucket, 0x9aa3ae, -0.11, 0.11, -0.1, 0.12, 0.1, -0.1, 0.014); block(bucket, 0xf4f4f4, -0.1, 0.1, 0.1, 0.125, 0.09, -0.09, 0.004);
const splash = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xf4f4f4 })); m.visible = false; scene.add(m); return m; });
const cases = Array.from({ length: 2 }, () => { const g = new THREE.Group(); block(g, 0x8a5a33, -0.2, 0.2, -0.15, 0.15, 0.07, -0.07, 0.014); block(g, 0x23262d, -0.08, 0.08, 0.15, 0.19, 0.03, -0.03, 0.01); g.visible = false; scene.add(g); return g; });
const oxford = k.sign('OXFORD', 0.9, 0.3, { bg: '#fff7de' }); oxford.visible = false; scene.add(oxford);
const qMark = k.glyph('?', '#ffd23a', 0.55), bang = k.glyph('!', '#ffd23a', 0.55);

// =====================================================================================
// CAÑOS al río (x = 80): el muro del muelle con los desagües de las casas
// =====================================================================================
surface(scene, tex.bricks({ base: '#8e8a7c', mortar: '#5f5b50', rows: 8, cols: 6 }, 12, 2), 44, 2.4, CX, 1.2, -1.2);
k.plane(scene, 0x8e8a7c, 44, 2.0, CX, 2.45, -1.2, true);
facade(scene, CX - 7.5, CX - 4.2, 5.2, -2.5, { seed: 7 }); facade(scene, CX - 4.2, CX - 1.0, 4.8, -2.5, { wall: '#e9c3a8', shutter: '#3f6ea8', seed: 8 }); facade(scene, CX - 1.0, CX + 2.2, 5.4, -2.5, { wall: '#f3e2bd', shutter: '#a8504a', awning: '#3f8f6b', seed: 9 }); facade(scene, CX + 2.2, CX + 5.4, 4.9, -2.5, { wall: '#e3cfe6', shutter: '#4f8f6b', seed: 10 }); facade(scene, CX + 5.4, CX + 8.6, 5.0, -2.5, { seed: 11 });
const waterC = makeWater(44, 12, CX, 0.012, 5.0, waterTex);
const PIPES = [CX - 1.15, CX + 0.3, CX + 1.5];
const flow = [];
for (const px of PIPES) {
  block(scene, 0x4a505c, px - 0.08, px + 0.08, 1.0, 4.4, -1.1, -1.25, 0.016);
  const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.5, 16), flat(0x5b6270)), 0.018); p.rotation.x = PI / 2; p.position.set(px, 1.0, -0.95); scene.add(p);
  disc(scene, 0.2, INK, px, 1.0, -0.69);
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), basic(0x7a8f3a)); m.scale.y = 1.5; m.visible = false; scene.add(m); flow.push({ m, px, i }); }
}
block(scene, 0x7a4b2a, CX - 1.5, CX + 1.7, 0, 0.35, 0.0, 1.6, 0.018);                       // muelle de madera
for (const [x, z] of [[-1.5, 0.05], [1.7, 0.05], [-1.5, 1.55], [1.7, 1.55]]) block(scene, 0x5f3b1f, CX + x - 0.07, CX + x + 0.07, 0, 0.6, z - 0.07, z + 0.07, 0.012);

// =====================================================================================
// TÚNEL de las cloacas (x = 120)
// =====================================================================================
surface(scene, tex.bricks({ base: '#a0624a', mortar: '#6a3a2a', rows: 9, cols: 5 }, 12, 3.4), 44, 12, EX, 6, -2.2);
surface(scene, tex.cobble({ base: '#8f99a5', line: '#6c7682' }, 12, 4), 44, 26, EX, 0.001, 3, true);
picture(scene, 4.2, 3.4, EX + 0.2, 1.7, -2.15, (g, W, H) => { g.lineJoin = 'round'; g.fillStyle = '#d9b27a'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.42); g.arc(W / 2, H * 0.42, W / 2, PI, 0); g.lineTo(W, H); g.closePath(); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.stroke(); for (let i = 0; i < 17; i++) { const a = PI + i / 16 * PI; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * W * 0.36, H * 0.42 + Math.sin(a) * W * 0.36); g.lineTo(W / 2 + Math.cos(a) * W * 0.5, H * 0.42 + Math.sin(a) * W * 0.5); g.stroke(); }
  const gr = g.createLinearGradient(0, H * 0.1, 0, H); gr.addColorStop(0, '#1b2733'); gr.addColorStop(1, '#3a5566'); g.fillStyle = gr; g.beginPath(); g.moveTo(W * 0.14, H); g.lineTo(W * 0.14, H * 0.42); g.arc(W / 2, H * 0.42, W * 0.36, PI, 0); g.lineTo(W * 0.86, H); g.closePath(); g.fill(); g.stroke(); }, 384);
const chan = makeWater(44, 1.1, EX, 0.02, -1.55, waterTexC); chan.userData.tint = 0x4aa0b0;
const arrows = Array.from({ length: 7 }, () => { const g = new THREE.Group(); g.rotation.x = -PI / 2; g.position.set(EX, 0.04, -1.55); scene.add(g); k.poly(g, [[-0.28, 0.07], [0.1, 0.07], [0.1, 0.18], [0.38, 0], [0.1, -0.18], [0.1, -0.07], [-0.28, -0.07]], 0xf3ecd8, 0.02); return g; });
block(scene, 0xb2492f, EX - 2.9, EX - 2.2, 0, 0.5, 0.1, 0.9, 0.016); block(scene, 0xb2492f, EX - 2.8, EX - 2.3, 0.5, 0.78, 0.2, 0.8, 0.016);
{ const tb = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.8, 20), flat(0x8e98a4)), 0.02); tb.rotation.z = PI / 2; tb.position.set(EX + 3.3, 0.4, 0.5); scene.add(tb); }
{ const bl = new THREE.Group(); bl.position.set(EX - 1.9, 3.6, -0.6); scene.add(bl); const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.2, 6), INK); cord.position.y = 0.6; bl.add(cord); disc(bl, 0.12, 0xfff3c4, 0, -0.05, 0); disc(bl, 0.6, new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.2 }), 0, -0.05, -0.03); k.lampE = bl; }
const wallB = new THREE.Group(); scene.add(wallB);
const wallBricks = Array.from({ length: 12 }, (_, i) => { const g = new THREE.Group(); block(g, 0xc4553a, -0.17, 0.17, -0.075, 0.075, 0.07, -0.07, 0.012); g.position.set(EX - 0.1 + (i % 6) * 0.36 - (Math.floor(i / 6) % 2) * 0.18, 0.08 + Math.floor(i / 6) * 0.16, -0.4); g.visible = false; wallB.add(g); return g; });

// =====================================================================================
// PLAZA con la bomba de agua (x = 160)
// =====================================================================================
surface(scene, tex.cobble({ base: '#a39e8e', line: '#76705f' }, 12, 5), 44, 26, GX, 0.001, 3, true);
facade(scene, GX - 7, GX - 3.8, 4.0, -2.4, { seed: 12, wall: '#e9c3a8' }); facade(scene, GX - 3.8, GX - 0.6, 4.6, -2.4, { seed: 13 }); facade(scene, GX - 0.6, GX + 2.6, 4.2, -2.4, { wall: '#f3e2bd', shutter: '#a8504a', seed: 14 }); facade(scene, GX + 2.6, GX + 5.8, 4.8, -2.4, { wall: '#e3cfe6', shutter: '#3f6ea8', seed: 15 }); facade(scene, GX + 5.8, GX + 9, 4.1, -2.4, { seed: 16 });
lamp(scene, GX - 2.6, -1.4); lamp(scene, GX + 3.2, -1.5);
const pump = new THREE.Group(); pump.position.set(GX + 0.25, 0, 0.15); scene.add(pump);
block(pump, 0x4a505c, -0.22, 0.22, 0, 0.55, 0.2, -0.2, 0.018);
{ const col = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.1, 14), flat(0x3a3f4d)), 0.016); col.position.y = 1.1; pump.add(col);
  block(pump, 0x3a3f4d, -0.62, 0.0, 1.0, 1.16, 0.06, -0.06, 0.014); block(pump, 0x3a3f4d, -0.14, 0.14, 1.62, 1.72, 0.07, -0.07, 0.014); }
const handle = new THREE.Group(); handle.position.set(0, 1.5, 0); pump.add(handle); block(handle, 0x23262d, -0.1, 0.95, -0.04, 0.04, 0.05, -0.05, 0.012);
const drops = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), basic(0x7cc4f0)); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const jar = new THREE.Group(); jar.position.set(GX - 0.38, 0, 0.15); scene.add(jar);
{ const water = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.55, 20), basic(0x9ec86a)); water.position.y = 0.32; jar.add(water);
  const gl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.7, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xcfeaf7, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false })), 0.014); gl.position.y = 0.36; jar.add(gl);
  const lid = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 20), flat(0x8e98a4)), 0.012); lid.position.y = 0.04; jar.add(lid); }
function makeGerm(r) {
  const g = new THREE.Group(); scene.add(g);
  g.add(outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), flat(0x6fcf3a)), 0.012));
  for (const s of [-1, 1]) { disc(g, r * 0.3, 0xffffff, s * r * 0.36, r * 0.2, r * 0.94); disc(g, r * 0.15, INK, s * r * 0.36, r * 0.17, r * 0.96);
    const br = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.55, r * 0.11), INK); br.position.set(s * r * 0.36, r * 0.52, r * 0.93); br.rotation.z = -s * 0.4; g.add(br); }
  const m = new THREE.Mesh(new THREE.TorusGeometry(r * 0.2, r * 0.05, 6, 12, PI), INK); m.position.set(0, -r * 0.28, r * 0.95); g.add(m);
  return g;
}
const germsJ = Array.from({ length: 5 }, () => makeGerm(0.075));
const germsT = Array.from({ length: 5 }, () => makeGerm(0.2));

// ---------- personajes ----------
const v1 = makeToon({ shirt: 0xb5654a, hair: 0x23262d, hat: { type: 'bowler', color: 0x4a3222 }, mustache: true, detail: ['buttons'] });
const v2 = makeToon({ shirt: 0x6a8fd0, hair: 0xc98a3a, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['collar'] });
const v3 = makeToon({ shirt: 0x8a6bbf, hair: 0xe0b050, detail: ['collar', 'buttons'] });
const mp1 = makeToon({ shirt: 0x2f3a4a, hair: 0x9aa0a8, hat: { type: 'top', color: 0x23262d, band: 0x8f2433 }, mustache: true, detail: ['collar', 'tie', 'buttons'] });
const mp2 = makeToon({ shirt: 0x4a3a2f, hair: 0xc9703a, hat: { type: 'bowler', color: 0x2b2f3a }, detail: ['collar', 'tie', 'buttons'] });
const mp3 = makeToon({ shirt: 0x3a4f3a, hair: 0x6b4a2a, hat: { type: 'top', color: 0x5a3b22, band: 0xd9a441 }, detail: ['collar', 'tie'] });
const ayud = makeToon({ shirt: 0xe0a030, hair: 0x23262d, detail: ['apron'], trim: 0xf4f1e8 });
const ing = makeToon({ shirt: 0x2f6b4f, hair: 0x2b2118, hat: { type: 'top', color: 0x2b2f3a, band: 0x15171c }, mustache: true, detail: ['collar', 'tie', 'buttons'] });
const ob1 = makeToon({ shirt: 0xc8553d, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x7a5a3a }, detail: ['belt'] });
const ob2 = makeToon({ shirt: 0x3b82c4, hair: 0xe0b050, mustache: true, detail: ['apron', 'collar'], trim: 0xf4f1e8 });
const snow = makeToon({ shirt: 0x3a4f6b, hair: 0x6b4a2a, hat: { type: 'top', color: 0x3a3f4d, band: 0x15171c }, detail: ['collar', 'buttons'] });
const mod = makeToon({ shirt: 0xff8a2a, hair: 0x23262d, hat: { type: 'bowler', color: 0xffd23a, band: 0xe0a030 }, detail: ['stripes'] });
[v1, v2, v3, mp1, mp2, mp3, ayud, ing, ob1, ob2, snow, mod].forEach(t => scene.add(t.root));
const ALL = [v1, v2, v3, mp1, mp2, mp3, ayud, ing, ob1, ob2, snow, mod];
const head = { ing: V(0, 0, 0), snow: V(0, 0, 0), foc: V(0, 0, 0) };
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const plan2 = k.sign('PLANO', 0.62, 0.42, { bg: '#bfe0f5' }); plan2.visible = false; scene.add(plan2);

// ---------- poses ----------
const level = t => t >= c[11] ? -1.1 : -1.1 - 1.6 * prog(t, aguaT - 0.2, aguaT + 1.8);
function poseA(t) {
  if (!inA(t)) return;
  const calm = t >= c[11];
  if (t < c[1] || (t >= c[3] && t < c[4])) {
    const hot = t >= c[3], fan = hot ? Math.sin(t * 11) : 0;
    const ca = { v1: -0.8, v2: -0.05, v3: 0.8 };
    P(v1, { x: ca.v1, z: 0.5, face: 0.3, squash: breathe(t), y: hop(t, nadaT, 0.0), look: V(0.4, 1.4, 4), handR: NOSE(ca.v1, 0.5, 0.3), wR: 1, handL: hot ? V(ca.v1 - 0.35, 1.3 + 0.1 * fan, 0.7) : V(ca.v1 - 0.34, 0.95, 0.55), wL: 1,
      ...moodAt(t, [[0, 'worried'], [1.1, 'worried'], [c[3] + 0.4, 'worried']]) }, t, 0.6);
    P(v2, { x: ca.v2, z: 0.15, face: -0.05, squash: breathe(t, 1), y: hop(t, 1.3, 0.08), look: V(0, 1.4, 4), handR: NOSE(ca.v2, 0.15, -0.05), wR: 1, handL: V(ca.v2 - 0.13, 1.17, 0.5), wL: 1,
      ...moodAt(t, [[0, 'surprised'], [0.5, 'worried'], [2.0, 'worried']]) }, t, 1.2);
    const nv3 = t >= desT - 0.3 && t < c[4];
    P(v3, nv3 ? { x: -1.4, z: -1.3, face: 1.0, squash: breathe(t, 2), look: V(-2.2, 0.3, -2), handR: NOSE(-1.4, -1.3, 1.0), wR: 1, mood: 'worried' } : { x: ca.v3, z: 0.45, face: -0.3, squash: breathe(t, 2), look: V(-0.2, 1.4, 4), handR: NOSE(ca.v3, 0.45, -0.3), wR: 1, handL: V(ca.v3 + 0.34, hot ? 1.3 + 0.1 * Math.sin(t * 9 + 1) : 0.95, 0.65), wL: 1,
      ...moodAt(t, [[0, 'worried'], [0.7, 'worried'], [2.3, 'worried']]) }, t, 2.4);
    if (hot) { hide(mp1); }
  } else if (t < c[8]) {                                           // el doctor que cree en el miasma
    const dx = 0.0, point = back(lin(t, creiaT - 0.1, creiaT + 0.3)), shrug = win(t, equivT - 0.1, c[8], 0.2);
    P(mp1, { x: dx, z: 0.4, face: 0.1, squash: breathe(t), y: hop(t, equivT, 0.12), look: V(0.2, 1.5, 4), handR: shrug > 0.05 ? V(dx + 0.6, 1.05, 0.4) : V(dx + 0.65, 1.55 + 0.05 * Math.sin(t * 8) * point, 0.45), wR: Math.max(point, shrug), handL: shrug > 0.05 ? V(dx - 0.6, 1.05, 0.4) : V(dx - 0.2, 0.95, 0.4), wL: shrug,
      ...moodAt(t, [[0, 'sly'], [creiaT, 'happy'], [equivT - 0.1, 'worried']]) }, t, 3);
    P(v1, { x: -1.3, z: 0.3, face: 0.35, squash: breathe(t, 1), look: V(0, 1.4, 4), handR: NOSE(-1.3, 0.3, 0.35), wR: 1, ...moodAt(t, [[0, 'worried'], [equivT, 'surprised']]) }, t, 0);
    P(v2, { x: 1.15, z: 0.3, face: -0.35, squash: breathe(t, 2), look: V(0, 1.4, 4), handR: NOSE(1.15, 0.3, -0.35), wR: 1, ...moodAt(t, [[0, 'worried'], [equivT, 'surprised']]) }, t, 1);
  } else {                                                          // el olor se fue: final feliz (cuadro igual al primero)
    const wave = win(t, c[11] + 0.9, END + 1, 0.3);
    P(v1, { x: -0.8, z: 0.5, face: 0.3, squash: breathe(t), y: hop(t, olorT, 0.1), look: V(0.4, 1.4, 4), handR: V(-0.45, 1.5 + 0.1 * Math.sin(t * 9) * wave, 0.6), wR: 1, mood: 'happy' }, t, 0);
    P(v2, { x: -0.05, z: 0.15, face: -0.05, squash: breathe(t, 1), y: hop(t, olorT + 0.3, 0.1), look: V(0, 1.4, 4), handR: V(0.3, 1.5 + 0.1 * Math.sin(t * 9 + 1) * wave, 0.4), wR: 1, mood: 'happy' }, t, 1.2);
    P(mp1, { x: 0.8, z: 0.45, face: -0.3, squash: breathe(t, 2), y: hop(t, salvT, 0.14), look: V(-0.2, 1.4, 4), handR: V(0.5, 1.15, 0.9), wR: 0.8, handL: V(1.12, 1.3 + 0.12 * Math.sin(t * 8) * wave, 0.7), wL: 1, mood: 'happy' }, t, 2.4);
  }
}
const hide = (...a) => a.forEach(x => { x.root.visible = false; });
function poseB(t) {
  const f2 = t >= c[1] && t < c[2], f5 = t >= CB2 && t < c[6];
  if (!f2 && !f5) return;
  kerch.forEach(g => { g.visible = false; });
  if (f2) {
    const thr = [empT - 0.1, calT - 0.35].map(x => lin(t, x, x + 0.55)), raise = Math.max(prog(t, cortT - 0.5, empT - 0.1) * (1 - thr[0]), (thr[0] > 0.99 ? prog(t, thr[0] + 0, 1) : 0));
    // ayudante: sube el balde y lo tira contra la cortina
    const w0 = lin(t, empT - 0.1, empT + 0.5), w1 = lin(t, calT - 0.35, calT + 0.2);
    const up = prog(t, cortT - 0.4, empT - 0.1) * (1 - prog(t, empT + 0.45, empT + 0.8)) + prog(t, calT - 0.9, calT - 0.35) * (1 - prog(t, calT + 0.15, calT + 0.5));
    P(ayud, { x: BX + 0.25, y: 0.5, z: 0.15, face: 0.15, squash: breathe(t), look: V(BX + 1.1, 2.9, 3), handR: V(BX + 0.6, lerp(1.05, 2.15, Math.min(up, 1)), 0.5), wR: 1, handL: V(BX + 0.15, 1.05, 0.5), wL: 1,
      ...moodAt(t, [[c[1], 'worried'], [nadaT, 'worried']]) }, t, 4);
    ayud.hand(1, tmp); bucket.visible = true; bucket.position.copy(tmp).add(tmp2.set(0.0, 0.1, 0.05)); bucket.rotation.z = -0.9 * Math.max(Math.sin(PI * w0), Math.sin(PI * w1));
    const mood1 = moodAt(t, [[0, 'worried'], [nadaT - 0.2, 'worried']]);
    P(mp1, { x: BX - 1.2, z: 0.3, face: 0.25, squash: breathe(t, 1), tilt: 0.12 * Math.sin(t * 9) * win(t, nadaT - 0.1, c[2], 0.2), look: V(BX, 1.4, 4), handR: NOSE(BX - 1.2, 0.3, 0.25), wR: 1, ...mood1 }, t, 1);
    mp1.hand(1, tmp); kerch[0].visible = true; kerch[0].position.copy(tmp).add(tmp2.set(0, 0, 0.03));
    const des = win(t, nadaT - 0.1, c[2], 0.2);
    P(mp2, { x: BX - 0.6, z: 0.15, face: -0.05, squash: breathe(t, 2), y: hop(t, nadaT, 0.12), look: V(BX, 1.4, 4), handR: des > 0.05 ? V(BX - 0.35, 1.9, 0.4) : NOSE(BX - 0.6, 0.15, -0.05), wR: 1, handL: des > 0.05 ? V(BX - 1.05, 1.9, 0.4) : V(BX - 0.72, 1.17, 0.5), wL: des > 0.05 ? des : 1,
      ...moodAt(t, [[0, 'surprised'], [0.8, 'worried'], [nadaT, 'worried']]) }, t, 2);
    P(mp3, { x: BX + 1.0, z: 0.3, face: -0.3, squash: breathe(t, 3), look: V(BX + 0.3, 1.4, 4), handR: NOSE(BX + 1.0, 0.3, -0.3), wR: 1, ...moodAt(t, [[0, 'worried'], [nadaT + 0.1, 'worried']]) }, t, 3);
    mp3.hand(1, tmp); kerch[1].visible = true; kerch[1].position.copy(tmp).add(tmp2.set(0, 0, 0.03));
    // cortinas que se cuelgan y se mojan
    drapes.forEach(({ m, wx, s }, i) => { const t0 = (wx < BX ? cortT + 0.45 : cortT - 0.15) + (s > 0 ? 0.18 : 0); const k0 = back(lin(t, t0, t0 + 0.55)); m.visible = k0 > 0.01; m.scale.y = Math.max(k0, 0.001);
      const wet = wx < BX ? prog(t, calT - 0.25, calT + 0.4) : prog(t, empT, empT + 0.5); m.material.color.setRGB(1 - 0.35 * wet, 1 - 0.08 * wet, 1 - 0.3 * wet); });
    splash.forEach((m, i) => { const w = i < 5 ? w0 : w1, off = (i % 5) * 0.04, u = lin(w, 0.4 + off, 0.9 + off), tx = i < 5 ? BX + 1.2 : BX - 1.1;
      m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(lerp(BX + 0.6, tx + (i % 5 - 2) * 0.14, u), 2.2 + 0.7 * Math.sin(PI * u) + 0.3 * u, lerp(0.5, -1.95, u)); });
  } else {
    bucket.visible = false; drapes.forEach(({ m }) => { m.visible = true; m.scale.y = 1; m.material.color.setRGB(0.78, 0.95, 0.82); }); splash.forEach(m => { m.visible = false; });
    const stamp = win(t, aproT - 0.3, aproT + 0.7, 0.15), clap = win(t, semT + 0.15, c[6], 0.2), cs = t < c[5] ? 1 : 0;
    const s1 = aproT + 0.18, down = win(t, s1 - 0.1, s1 + 0.18, 0.09);
    const pull = prog(t, planT - 0.1, planT + 0.4);
    // mp1: maleta, mira a cámara
    P(mp1, { x: BX + 0.4, z: 0.35, face: 0.25, squash: breathe(t), y: hop(t, mudT + 0.1, 0.1) + hop(t, semT + 0.2, 0.18), look: V(BX + 1.6, 1.4, 4), handR: t < c[5] ? V(BX + 0.65, 0.55, 0.45) : (clap > 0.05 ? V(BX + 0.5, 1.1, 0.6) : V(BX + 0.6, 1.1, 0.5)), wR: 1,
      handL: clap > 0.05 ? V(BX + 0.3, 1.1 + 0.1 * Math.sin(t * 14), 0.6) : V(BX + 0.15, 0.95, 0.45), wL: clap > 0.05 ? clap : 0.7, ...moodAt(t, [[0, 'worried'], [mudT, 'sly'], [raroT, 'surprised'], [planT + 0.5, 'neutral'], [semT, 'happy']]) }, t, 1);
    // mp2: cartel de Oxford y después sella el plan
    const stampPos = tmp.set(BX + 1.45, 0.98 + 0.25 * (1 - down), -0.35);
    P(mp2, { x: BX + 1.95, z: 0.15, face: -0.2, squash: breathe(t, 2), y: hop(t, mudT, 0.1), look: V(BX + 1.6, 1.4, 4), handR: t < c[5] ? V(BX + 1.8, 0.85, 0.45) : stampPos, wR: 1, handL: t < c[5] ? V(BX + 2.2, 0.85, 0.4) : V(BX + 2.3, 0.95, 0.3), wL: 1,
      ...moodAt(t, [[0, 'neutral'], [mudT, 'worried'], [planT, 'sly'], [semT, 'happy']]) }, t, 2);
    stamper.visible = t >= c[5]; stamper.position.copy(stampPos).add(tmp2.set(0, -0.08, 0)); stamper.rotation.z = 0;
    // mp3: maleta, festeja
    P(mp3, { x: BX + 2.7, z: 0.3, face: -0.35, squash: breathe(t, 3), y: hop(t, semT + 0.3, 0.2), look: V(BX + 1.6, 1.4, 4), handR: t < c[5] ? V(BX + 2.4, 0.55, 0.45) : V(BX + 3.05, 1.9 + 0.05 * Math.sin(t * 9) * clap, 0.4), wR: 1, handL: V(BX + 2.4, 0.95, 0.4), wL: 0.7,
      ...moodAt(t, [[0, 'worried'], [raroT, 'surprised'], [semT, 'happy']]) }, t, 3);
    if (t < c[5] + 0.3) { mp1.hand(1, tmp); cases[0].visible = true; cases[0].position.copy(tmp).add(tmp2.set(0, -0.12, 0.02)); mp3.hand(1, tmp); cases[1].visible = true; cases[1].position.copy(tmp).add(tmp2.set(0, -0.12, 0.02));
      mp2.hand(0, tmp); oxford.visible = t < c[5]; oxford.position.copy(tmp).add(tmp2.set(0, 0.14, 0.06)); oxford.rotation.z = 0.08; } else { cases[0].visible = cases[1].visible = false; oxford.visible = false; }
    // plan, sello y calendario
    seal.visible = t > s1 + 0.1;
    plan.visible = true; plan.scale.setScalar(Math.max(back(lin(t, planT - 0.2, planT + 0.3)), 0.001));
    pages.forEach((g, i) => { const t0 = aproT - 0.2 + i * 0.3, u = lin(t, t0, t0 + 0.35); g.visible = u < 0.99 || false; g.rotation.x = -1.9 * u * u; g.position.z = -2.12 + i * 0.003 + 0.0; });
  }
}
function poseC(t) {
  if (t < c[2] || t >= c[3]) { flow.forEach(({ m }) => { m.visible = false; }); return; }
  const rise = win(t, c[2], c[3], 0.4), on = lin(t, c[2] - 0.2, c[2] + 0.4);
  P(v1, { x: CX - 0.4, y: 0.35, z: 0.7, face: 0.15, squash: breathe(t), look: V(CX, 1.4, 4), handR: NOSE(CX - 0.4, 0.7, 0.15), wR: 1, handL: V(CX - 0.75, 1.0, 0.8), wL: 1, ...moodAt(t, [[0, 'worried'], [cloT, 'worried'], [terT, 'worried']]) }, t, 0);
  P(v2, { x: CX + 0.9, y: 0.35, z: 0.8, face: -0.2, squash: breathe(t, 1), y2: 0, look: V(CX, 1.4, 4), handR: NOSE(CX + 0.9, 0.8, -0.2), wR: 1, handL: V(CX + 1.22, 1.0, 0.9), wL: 1, ...moodAt(t, [[0, 'surprised'], [cloT, 'worried'], [terT, 'worried']]) }, t, 1.7);
  flow.forEach(({ m, px, i }) => {
    const u = ((t * 0.9 + i / 9 + (px - CX) * 0.13) % 1 + 1) % 1, y = 1.0 - 0.95 * u * u * 1.02, z = -0.66 + 0.45 * u;
    m.visible = on > 0.01; m.position.set(px + 0.06 * Math.sin(i * 3 + t * 4), Math.max(y, 0.04), z); m.scale.set(1, 1.5 * (1 - 0.5 * u), 1);
  });
}
function poseE(t) {
  const f7 = t >= c[6] && t < c[7], f9 = t >= CE2 && t < c[9], f11 = t >= c[10] && t < c[11];
  if (!f7 && !f9 && !f11) { plan2.visible = false; wallBricks.forEach(g => { g.visible = false; }); return; }
  wallBricks.forEach((g, i) => { const t0 = f7 ? c[6] + 0.4 + i * 0.28 : -1; const on = f7 ? lin(t, t0, t0 + 0.25) : 0; g.visible = on > 0.01; g.scale.setScalar(Math.max(back(on), 0.001)); });
  if (f7) {
    const point = win(t, tunT - 0.2, abajoT - 0.1, 0.2), lay = Math.sin(t * 7);
    P(ing, { x: EX - 0.9, z: 0.3, face: 0.3, squash: breathe(t), y: hop(t, ingT + 0.1, 0.1) + hop(t, abajoT, 0.12), look: V(EX, 1.5, 4), handL: V(EX - 1.08, 1.0, 0.6), wL: 1, handR: point > 0.05 ? V(EX - 0.5, 1.1 + 0.05 * lay, 0.6) : V(EX - 0.72, 1.0, 0.6), wR: 1,
      ...moodAt(t, [[0, 'sly'], [tunT, 'happy'], [abajoT + 0.4, 'sly']]) }, t, 5);
    ing.head.getWorldPosition(head.ing);
    plan2.visible = true; ing.hand(0, tmp); plan2.position.copy(tmp).add(tmp2.set(0.2, 0.06, 0.14)); plan2.rotation.set(0, 0, -0.08); plan2.scale.setScalar(Math.max(back(lin(t, c[6] + 0.1, c[6] + 0.5)), 0.001));
    const hit = Math.abs(Math.sin(t * 6));
    P(ob1, { x: EX + 0.45, z: 0.45, face: -0.2, squash: breathe(t, 1), look: V(EX + 0.4, 1.0, 4), handR: V(EX + 0.2, 0.5 + 0.35 * hit, -0.1), wR: 1, handL: V(EX + 0.75, 0.95, 0.45), wL: 1, ...moodAt(t, [[0, 'worried'], [abajoT, 'happy']]) }, t, 2);
    P(ob2, { x: EX + 1.4, z: 0.3, face: -0.3, squash: breathe(t, 2), y: hop(t, tunT, 0.1), look: V(EX + 0.4, 1.4, 4), handR: V(EX + 1.1, 0.95, 0.5), wR: 1, handL: V(EX + 1.7, 0.95, 0.5), wL: 1, ...moodAt(t, [[0, 'neutral'], [tunT, 'happy']]) }, t, 3);
  } else if (f9) {
    plan2.visible = false;
    P(ing, { x: EX - 0.45, z: 0.6, face: 0.3, squash: breathe(t), y: hop(t, colT, 0.14), look: V(EX + 0.8, 1.5, 4), handR: V(EX + 0.05, 1.9 + 0.1 * Math.sin(t * 9), 0.6), wR: 1, handL: V(EX - 0.9, 1.9, 0.6), wL: 1, mood: 'happy' }, t, 5); ing.head.getWorldPosition(head.ing);
    P(ob1, { x: EX + 1.1, z: 0.5, face: -0.4, squash: breathe(t, 1), y: hop(t, colT + 0.2, 0.14), look: V(EX + 0.6, 1.4, 4), handR: V(EX + 1.45, 1.8 + 0.1 * Math.sin(t * 10), 0.6), wR: 1, mood: 'happy' }, t, 2);
  } else {
    plan2.visible = false;
    P(mod, { x: EX + 0.55, z: 0.4, face: 0.1, squash: breathe(t), y: hop(t, todT, 0.12), look: V(EX, 1.4, 4), handR: V(EX + 0.9, 1.55 + 0.05 * Math.sin(t * 7) * win(t, todT, c[11], 0.2), 0.6), wR: 1, handL: V(EX + 0.3, 0.95, 0.45), wL: 1, mood: 'happy' }, t, 4);
    P(ob2, { x: EX - 0.65, z: 0.3, face: 0.35, squash: breathe(t, 1), look: V(EX, 1.4, 4), handR: V(EX - 0.35, 1.05, 0.5), wR: 1, handL: V(EX - 0.95, 1.0, 0.45), wL: 1, ...moodAt(t, [[0, 'neutral'], [todT, 'happy']]) }, t, 2);
  }
}
function poseG(t) {
  const g1 = t >= c[8] && t < CE2, g2 = t >= CG2 && t < c[10];
  drops.forEach(m => { m.visible = false; });
  if (!g1 && !g2) return;
  const pumping = g1 && t >= vozT - 0.2 || (g2 && t < culpT);
  const ang = pumping ? 0.3 * Math.sin(t * 5) : 0.0; handle.rotation.z = ang;
  const hEnd = V(GX + 0.25 + 0.85 * Math.cos(ang), 1.5 + 0.85 * Math.sin(ang), 0.15);
  drops.forEach((m, i) => { const u = ((t * 1.6 + i / 6) % 1 + 1) % 1; m.visible = pumping; m.position.set(GX - 0.36, 1.12 - (g1 ? 0.42 : 1.05) * u, 0.15); });
  if (g1) {
    const peer = win(t, vozT, CE2, 0.3);
    P(ob2, { x: GX + 1.25, z: 0.15, face: -0.35, squash: breathe(t), look: V(GX - 0.3, 1.0, 3), handR: hEnd, wR: 1, handL: V(GX + 1.0, 1.0, 0.4), wL: 1, ...moodAt(t, [[0, 'neutral'], [vozT + 0.5, 'surprised']]) }, t, 6);
    P(v3, { x: GX - 1.1, z: 0.3, face: 0.55, squash: breathe(t, 1), lean: 0.12 * peer, look: V(GX - 0.38, 0.7, 1.0), handR: V(GX - 0.85, 1.0, 0.5), wR: 1, ...moodAt(t, [[0, 'neutral'], [vozT + 0.3, 'surprised'], [aguaST + 0.6, 'worried']]) }, t, 7);
  } else {
    const away = lin(t, nadieT - 0.4, c[10] - 0.3);
    const point = back(lin(t, c[9] + 0.2, c[9] + 0.6));
    P(snow, { x: GX - 0.75, z: 0.3, face: 0.35, squash: breathe(t), y: hop(t, culpT, 0.14), look: V(GX + 0.8, 1.4, 4), handR: V(GX - 0.0, 1.35 + 0.05 * Math.sin(t * 6) * point, 0.5), wR: Math.max(point, 0.3), handL: V(GX - 1.0, 1.05, 0.5), wL: 1, ...moodAt(t, [[0, 'neutral'], [medT, 'sly'], [culpT, 'neutral'], [nadieT, 'worried']]) }, t, 8);
    snow.head.getWorldPosition(head.snow);
    const w = (x0, x1) => go(t, nadieT - 0.4, c[10] - 0.1, x0, x1, 0.4);
    if (t < nadieT - 0.4) {
      P(v1, { x: GX + 0.85, z: 0.4, face: -0.4, squash: breathe(t, 1), look: V(GX, 1.4, 4), handL: V(GX + 0.65, 1.25 + 0.1 * Math.sin(t * 8), 0.5), wL: 0.8, ...moodAt(t, [[0, 'neutral'], [culpT, 'sly']]) }, t, 0);
      P(v2, { x: GX + 1.5, z: 0.3, face: -0.5, squash: breathe(t, 2), look: V(GX, 1.4, 4), handR: V(GX + 1.75, 1.05, 0.5), wR: 0.8, ...moodAt(t, [[0, 'neutral'], [culpT, 'sly']]) }, t, 1);
    } else {
      P(v1, { ...w(GX + 0.85, GX + 1.75), z: 0.4, mood: 'sly' }, t, 0); P(v2, { ...w(GX + 1.5, GX + 2.4), z: 0.3, mood: 'sly' }, t, 1);
    }
  }
}

// ---------- cámara ----------
const shots = [
  // río: arranque (0 .. c1)
  { t: 0, pos: [0.05, 2.4, 6.7], look: [0.05, 1.4, 0] },
  { t: 1.5, pos: [-0.45, 1.5, 4.3], look: [-0.45, 1.35, 0] },
  { t: 2.45, pos: [0.8, 1.4, 3.7], look: [0.8, 1.35, 0] },
  // sala: cortinas con cal
  { t: c[1], pos: [BX - 0.1, 1.75, 8.6], look: [BX - 0.1, 1.8, 0], cut: true },
  { t: cortT - 0.5, pos: [BX + 0.8, 2.5, 5.6], look: [BX + 0.8, 2.6, -2], },
  { t: empT - 0.3, pos: [BX + 0.6, 2.3, 4.4], look: [BX + 0.6, 2.2, 0] },
  { t: calT - 0.15, pos: [BX - 0.5, 2.0, 6.0], look: [BX - 0.5, 2.1, 0] },
  { t: nadaT - 0.35, pos: [BX - 1.02, 1.5, 3.8], look: [BX - 1.02, 1.35, 0] },
  // caños
  { t: c[2], pos: [CX + 0.25, 1.7, 8.8], look: [CX + 0.25, 1.5, -1], cut: true },
  { t: c[2] + 1.45, pos: [CX - 0.35, 1.3, 4.6], look: [CX - 0.35, 1.1, -1] },
  { t: terT - 0.2, pos: [CX - 0.4, 1.95, 3.6], look: [CX - 0.4, 1.8, 0.8] },
  // río: calor, agua baja, desechos
  { t: c[3], pos: [0.1, 2.3, 7.6], look: [0.1, 1.6, 0], cut: true },
  { t: calorT - 0.7, pos: [2.25, 1.3, 5.0], look: [2.25, 1.2, 0] },
  { t: aguaT - 0.15, pos: [0.0, 1.6, 6.2], look: [0.0, 1.45, 0] },
  { t: desT - 0.2, pos: [3.3, 0.6, -0.4], look: [-2.2, 0.15, -2.0] },
  { t: solT - 0.2, pos: [0.2, 0.8, 5.5], look: [0.5, 2.3, 0] },
  // el Parlamento y la idea de mudarse
  { t: c[4], pos: [-1.0, 2.6, 9.0], look: [-2.0, 5.0, -15.5] },
  { t: CB2, pos: [BX + 1.55, 1.7, 9.2], look: [BX + 1.55, 1.55, 0], cut: true },
  { t: mudT + 0.5, pos: [BX + 0.5, 1.5, 3.8], look: [BX + 0.5, 1.35, 0] },
  // plan aprobado en semanas
  { t: c[5], pos: [BX + 1.55, 1.8, 9.0], look: [BX + 1.55, 1.45, 0] },
  { t: planT - 0.15, pos: [BX + 1.5, 1.6, 4.2], look: [BX + 1.5, 1.0, -0.3] },
  { t: aproT + 0.35, pos: [BX + 2.4, 1.9, 5.4], look: [BX + 2.4, 2.2, -2] },
  { t: semT + 0.15, pos: [BX + 1.55, 1.7, 9.2], look: [BX + 1.55, 1.55, 0] },
  // túnel: el ingeniero y la red
  { t: c[6], pos: [EX + 0.2, 1.7, 9.2], look: [EX + 0.2, 1.5, 0], cut: true },
  { t: tunT - 0.55, pos: [EX - 0.9, 1.5, 3.7], look: [EX - 0.9, 1.4, 0] },
  { t: abajoT - 0.7, pos: [EX - 0.5, 1.0, 4.8], look: [EX - 0.5, 0.6, -1.4] },
  { t: abajoT + 0.2, pos: [EX + 3.2, 1.0, 4.8], look: [EX + 3.2, 0.6, -1.4], glide: true },
  // río: el miasma
  { t: c[7], pos: [0.05, 2.3, 7.6], look: [0.05, 1.5, 0], cut: true },
  { t: creiaT + 0.3, pos: [0.05, 1.55, 3.7], look: [0.05, 1.4, 0] },
  { t: equivT - 0.5, pos: [0.05, 1.0, 6.2], look: [0.05, 1.8, 0] },
  // plaza: el agua sucia / túnel: se lleva el cólera
  { t: c[8], pos: [GX - 0.4, 1.4, 6.4], look: [GX - 0.4, 1.0, 0], cut: true },
  { t: aguaST - 0.2, pos: [GX - 0.33, 0.95, 2.6], look: [GX - 0.33, 0.9, 0.1] },
  { t: CE2, pos: [EX + 0.5, 1.4, 6.6], look: [EX + 0.5, 0.9, -1], cut: true },
  { t: colT - 0.3, pos: [EX + 0.9, 1.2, 3.8], look: [EX + 0.9, 0.85, -1.4] },
  // plaza: el médico que nadie escucha
  { t: CG2, pos: [GX + 0.5, 1.6, 8.6], look: [GX + 0.5, 1.4, 0], cut: true },
  { t: medT - 0.1, pos: [GX - 0.45, 1.5, 4.2], look: [GX - 0.45, 1.4, 0.2] },
  { t: nadieT - 0.5, pos: [GX + 0.65, 1.6, 9.8], look: [GX + 0.65, 1.45, 0] },
  // túnel hoy
  { t: c[10], pos: [EX, 1.6, 6.4], look: [EX, 1.45, 0], cut: true },
  { t: todT - 0.3, pos: [EX + 0.1, 1.55, 3.9], look: [EX + 0.1, 1.5, 0] },
  // río limpio (el cuadro del principio)
  { t: c[11], pos: [0.05, 2.4, 6.7], look: [0.05, 1.4, 0], cut: true },
  { t: c[11] + 1.5, pos: [-0.45, 1.5, 4.3], look: [-0.45, 1.35, 0] },
  { t: salvT - 0.3, pos: [0.3, 2.4, 7.0], look: [0.3, 1.5, 0] },
];
k.shots(shots);

// ---------- carteles ----------
tag({ text: 'Londres, 1858', big: true, off: BIG, from: -0.4, to: 3.2 });
tag({ text: 'Cortinas con cal', big: true, off: BIG, from: cortT - 0.1, to: nadaT - 0.5 });
tag({ text: '¡Nada funcionó!', big: true, off: BIG, from: nadaT - 0.4, to: c[2] - 0.05 });
tag({ text: 'Todo al río', big: true, off: BIG, from: cloT - 0.1, to: c[3] - 0.1 });
tag({ text: 'Mucho calor', big: true, off: BIG, from: calorT - 0.15, to: aguaT - 0.1 });
tag({ text: 'Baja el río', big: true, off: BIG, from: aguaT - 0.1, to: desT - 0.15 });
tag({ text: 'Desechos al sol', big: true, off: BIG, from: desT - 0.1, to: c[4] - 0.1 });
tag({ text: 'Parlamento', at: () => PARLP, off: [200, -80], from: c[4] + 0.15, to: CB2 - 0.1 });
tag({ text: '¿Mudarse?', big: true, off: BIG, from: mudT - 0.15, to: c[5] - 0.1 });
tag({ text: '¡Algo raro!', big: true, off: BIG, from: raroT - 0.2, to: planT - 0.2 });
tag({ text: 'Plan de cloacas', big: true, off: BIG, from: planT - 0.2, to: semT - 0.5 });
tag({ text: 'En semanas', big: true, off: BIG, from: semT - 0.4, to: c[6] - 0.1 });
tag({ text: 'Joseph Bazalgette', at: () => head.ing, off: [-120, -300], from: ingT + 0.2, to: tunT - 0.5 });
tag({ text: 'Red de túneles', big: true, off: BIG, from: tunT - 0.2, to: abajoT - 0.3 });
tag({ text: 'Río abajo →', big: true, off: BIG, from: abajoT - 0.2, to: c[7] - 0.1 });
tag({ text: 'Teoría del miasma', big: true, off: BIG, from: creiaT - 0.3, to: equivT - 0.5 });
tag({ text: '¡Error!', big: true, off: BIG, from: equivT - 0.35, to: c[8] - 0.1 });
tag({ text: 'El agua sucia', big: true, off: BIG, from: vozT, to: CE2 - 0.1 });
tag({ text: 'Fin del cólera', big: true, off: BIG, from: colT - 0.35, to: c[9] - 0.1 });
tag({ text: 'John Snow', at: () => head.snow, off: [230, -330], from: medT - 0.1, to: culpT - 0.5 });
tag({ text: 'La culpa: el agua', big: true, off: BIG, from: culpT - 0.2, to: nadieT - 0.5 });
tag({ text: 'Nadie le creyó', big: true, off: BIG, from: nadieT - 0.4, to: c[10] - 0.1 });
tag({ text: '+150 años', big: true, off: BIG, from: cienT - 0.2, to: todT - 0.35 });
tag({ text: 'Todavía funciona', big: true, off: BIG, from: todT - 0.3, to: c[11] - 0.1 });
tag({ text: '¡Salvó a Londres!', big: true, off: BIG, from: salvT - 0.35, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(empT - 0.05, 'splash', 0.7); sfx(calT - 0.15, 'splash', 0.7);
sfx(c[2] + 1.5, 'splash', 0.5); sfx(c[3] + 0.1, 'riser', 0.3);
sfx(aproT + 0.18, 'thud', 0.9); sfx(semT - 0.02, 'riser_to', 0.6); sfx(semT, 'boom', 0.4);
sfx(tunT, 'pop', 0.5); sfx(equivT - 0.35, 'pop', 0.7); sfx(equivT - 0.3, 'hiss', 0.4);
sfx(vozT, 'riser_to', 1); sfx(vozT, 'boom', 0.6); sfx(colT, 'pop', 0.6);
sfx(nadieT, 'pop', 0.4); sfx(salvT, 'boom', 0.4);

// ---------- cuadro ----------
k.follow(head.foc);
k.run(t => {
  // cielo y agua
  const sk = t >= c[11] ? 'clean' : t >= c[3] ? 'hot' : 'sick'; if (scene.background !== skies[sk]) scene.background = skies[sk];
  const tint = t >= c[11] ? 0x4aa3df : 0x58b08c;
  waters.forEach(w => { w.material.color.set(w.userData.tint && t < c[11] ? w.userData.tint : (w.userData.tint ? 0x4aa3df : tint)); });
  waterTex.offset.x = t * 0.04; waterTexC.offset.x = -t * 0.12;
  const lv = level(t); waterA.position.z = lv - 5;
  ALL.forEach(tn => { tn.root.visible = false; }); { const hw = t >= c[3] && t < c[7]; wk1.root.visible = !hw; wk2.root.visible = !hw; }
  kerch.forEach(g => { g.visible = false; }); bucket.visible = false; cases.forEach(g => { g.visible = false; }); oxford.visible = false; stamper.visible = false;
  poseA(t); poseB(t); poseC(t); poseE(t); poseG(t);
  // olor: líneas verdes
  const z = ZONES.find(zz => t >= zz[0] && t < zz[1]);
  stinks.forEach((m, i) => { if (!z) { m.visible = false; return; }
    const u = ((t * 0.45 + i * 0.173) % 1 + 1) % 1, a = win(t, z[0], z[1], 0.3) * (1 - prog(u, 0.7, 1)) * prog(u, 0, 0.12);
    m.visible = a > 0.02; m.position.set(z[2] + ((i * 37) % 23 / 23 - 0.5) * 7.0 + 0.12 * Math.sin(t * 2 + i), 0.2 + 2.6 * u, (z[2] === BX ? -1.7 : -0.3) - 0.05 * (i % 4)); m.scale.setScalar(0.8 + 0.25 * (i % 3)); m.material.opacity = a; m.rotation.z = 0.12 * Math.sin(t * 3 + i); });
  // río: barcaza, sol, termómetro, barro, moscas, equis roja
  { const u = ((t * 0.3) % 15 + 15) % 15; barge.position.x = AX - 7.5 + u; barge.position.y = 0.03 + 0.02 * Math.sin(t * 1.6);
    bargeSmoke.forEach((m, i) => { const q = ((t * 0.7 + i / 4) % 1 + 1) % 1; m.visible = true; m.position.set(barge.position.x + 0.9 - 1.2 * q, 1.6 + 1.2 * q, -9.0); m.scale.setScalar(0.5 + 1.2 * q); m.material.opacity = 0.7 * (1 - q); }); }
  S(sun, t >= c[3] && t < c[4] + 3.5 ? popIn(t, c[3] + 0.1, c[4] + 3.5, 0.5) : 0); sun.rotation.z = t * 0.2; sun.scale.setScalar(Math.max(sun.scale.x, 0.001) * (1 + 0.03 * Math.sin(t * 3)));
  const hotT = t >= c[3] && t < CB2;
  S(thermo, hotT ? popIn(t, calorT - 0.8, c[4] - 0.2, 0.35) : (t >= c[7] && t < c[8] ? 0 : 0)); const mh = 0.4 + 1.35 * prog(t, calorT - 0.5, calorT + 1.0); merc.scale.y = mh; merc.position.y = 0.3 + mh / 2;
  const lowK = t >= c[3] && t < c[11] ? prog(t, aguaT + 0.3, aguaT + 1.6) : 0; junk.visible = lowK > 0.05 && t >= c[3] && t < c[11]; gauge.visible = t >= c[3] && t < c[11]; muds.forEach((m, i) => { m.visible = lowK > 0.02; m.scale.set(1.3 * lowK, 0.5 * lowK, lowK); }); thermo.rotation.y = 0;
  flies.forEach((m, i) => { const on = (t < c[1] && t > 0.4) || (t >= desT - 0.4 && t < c[4]); m.visible = on; if (!on) return; const a = t * (6 + i) + i * 1.7, r = 0.18 + 0.08 * (i % 3), cx = t < c[1] ? -0.05 : -0.6, cy = t < c[1] ? 1.85 : 0.62, cz = t < c[1] ? 0.35 : -1.75;
    m.position.set(cx + Math.cos(a) * r * 1.4, cy + Math.sin(a * 1.3) * r * 0.7, cz + Math.sin(a) * r * 0.5); });
  k.glyphAt(redX, tmp.set(0.0, 2.5, 0.3), 0, 0, equivT - 0.3 < t && t < c[8] ? popIn(t, equivT - 0.3, c[8] - 0.05) : 0, 0.1 * Math.sin(t * 8));
  // sala: signos
  k.glyphAt(qMark, tmp.set(BX + 0.55, 1.85, 0.35), 0, 0, t >= mudT && t < c[5] ? popIn(t, mudT + 0.2, c[5] - 0.05) : 0, 0.1 * Math.sin(t * 6));
  k.glyphAt(bang, tmp.set(BX + 2.5, 1.9, 0.3), 0, 0, t >= raroT && t < planT ? popIn(t, raroT + 0.1, planT) : 0, 0.1 * Math.sin(t * 8));
  // túnel: agua, flechas, bichitos que se van por la cloaca
  const flowOn = t >= c[6] && t < c[7] || t >= CE2 && t < c[9] || t >= c[10] && t < c[11];
  arrows.forEach((g, i) => { g.visible = flowOn; g.position.x = EX - 5 + (((t * 1.2 + i * 1.5) % 10.5) + 10.5) % 10.5; });
  germsT.forEach((g, i) => { const u = lin(t, CE2 + 0.15 + i * 0.12, CE2 + 3.0 + i * 0.12), on = t >= CE2 && t < c[9]; g.visible = on && u < 0.999; if (!g.visible) return;
    g.position.set(EX - 2.2 + 5.4 * u + 0.1 * i, 0.3 + 0.08 * Math.sin(t * 6 + i), -1.5 + 0.08 * (i % 2)); g.scale.setScalar(Math.max(1 - prog(u, 0.8, 1), 0.001)); g.rotation.z = 0.2 * Math.sin(t * 5 + i); });
  // plaza: bichitos en el frasco
  germsJ.forEach((g, i) => { const on = t >= c[8] && t < CE2; g.visible = on; if (!on) return; const a = t * (1.1 + i * 0.25) + i * 1.3; g.position.set(GX - 0.38 + 0.13 * Math.cos(a), 0.2 + 0.1 * i + 0.04 * Math.sin(a * 2), 0.15 + 0.1 * Math.sin(a) + 0.12); g.scale.setScalar(Math.max(back(lin(t, c[8] + 0.05 + i * 0.05, c[8] + 0.4 + i * 0.05)), 0.001)); });
  jar.visible = t >= c[8] && t < CE2;
  for (const m of ALL) if (m.root.visible) { m.head.getWorldPosition(head.foc); break; }
});
