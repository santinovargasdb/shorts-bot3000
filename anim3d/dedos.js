// Episodio (En 60 Segundos): por qué se arrugan los dedos en el agua.
// Cinco decorados lado a lado en x: BAÑO (0), DEDO por dentro (40), CONSULTORIO (80), CALLE bajo la lluvia (120) y LABORATORIO (160).
// Los dedos "de dibujo" (burbuja con un dedo que se arruga) y todo lo chico se crea con tamaños ABSOLUTOS.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, moodAt, alive, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic, lamp } from '/lib/decor.js';

const k = await setup('dedos');
const { scene, c, at, END, sfx, tag, BIG } = k;
const BX = 0, DX = 40, CX = 80, RX = 120, LX = 160;
const T = { a: V(0, 0, 0), b: V(0, 0, 0), head: V(0, 0, 0), kh: V(0, 0, 0), ph: V(0, 0, 0), dh: V(0, 0, 0), h: V(0, 0, 0), h2: V(0, 0, 0) };
const disc = (parent, r, color, x, y, z, ry = r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), color.isMaterial ? color : basic(color)); m.scale.set(r, ry, 1); m.position.set(x, y, z); parent.add(m); return m; };
const rr = (hw, hh, r, n = 5) => { const pts = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, PI * 1.5]]) for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * PI / 2; pts.push([sx * (hw - r) + Math.cos(a) * r, sy * (hh - r) + Math.sin(a) * r]); } return pts; };
const easeIO = u => u * u * (3 - 2 * u);

// ---------- tiempos ----------
const arruT = at('arrugan', 0);
const aguaT = at('agua', c[1]), pielT = at('piel', c[1]), rarezaT = at('rareza', c[1]);
const medT = at('medicos', c[2]), nervT = at('nervio', c[2]), danT = at('danado', c[2]), dedosT = at('dedos', c[2]), arrugabaT = at('arrugaban', c[2]);
const vozT = at('las', c[3]) - 0.02, snT = at('sistema', c[3]);
const achT = at('achican', c[4]), vasT = at('vasos', c[4]), plieT = at('pliega', c[4]);
const raroT = at('raro', c[5]), paraT = at('para', c[5]);
const hipT = at('hipotesis', c[6]), ranT = at('ranuras', c[6]), neuT = at('neumatico', c[6]), agarT = at('agarrar', c[6]);
const expT = at('experimento', c[7]), canT = at('canicas', c[7]), rapT = at('rapido', c[7]);
const otroT = at('otro', c[8]), mejT = at('mejora', c[8]), sigueT = at('sigue', c[8]);
const sinT = at('sin', c[9]), saleT = at('sale', c[9]), pasasT = at('pasas', c[9]);

// =====================================================================================
// DEDO DE DIBUJO (burbuja con un dedo que se arruga)  y  DEDO GIGANTE por dentro
// =====================================================================================
function makeFinger({ hw = 0.18, hh = 0.5, bubble = true, wrinkles = 8 } = {}) {
  const root = new THREE.Group(); scene.add(root);
  if (bubble) { disc(root, 0.66, INK, 0, 0, 0); disc(root, 0.62, 0xcfeaf7, 0, 0, 0.005); }
  const body = k.poly(root, rr(hw, hh, hw * 0.95), 0xf2b78f, 0.03 * (hh / 0.5) ** 0.5); body.position.z = 0.02;
  const nail = k.poly(root, rr(hw * 0.55, hh * 0.13, hw * 0.3), 0xf9dccb, 0.014); nail.position.set(0, hh * 0.68, 0.03);
  const wr = [];
  for (let i = 0; i < wrinkles; i++) {
    const y = lerp(-hh * 0.45, hh * 0.45, i / (wrinkles - 1)) - (i % 2) * 0.0, g = new THREE.Group(); g.position.set(0, y, 0.04); root.add(g);
    const pts = []; for (let j = 0; j <= 6; j++) pts.push([lerp(-hw * 0.82, hw * 0.82, j / 6), (j % 2 ? 1 : -1) * hh * 0.035 * (i % 2 ? 1 : -1)]);
    k.stroke(g, pts, 0.014 * (hh / 0.5) ** 0.7, false, 0.0); g.visible = false; wr.push(g);
  }
  return { root, wr, hh, set(w) { wr.forEach((g, i) => { const u = clamp01(w * (wrinkles + 2) - i); g.visible = u > 0.01; g.scale.set(Math.max(u, 0.001), 1, 1); }); } };
}

// =====================================================================================
// BAÑO (x = 0)
// =====================================================================================
surface(scene, tex.tiles({ base: '#d6eef5', line: '#b4d8e4', n: 6 }, 14, 4), 34, 10, BX, 5, -2.2);
surface(scene, tex.tiles({ base: '#8fb8c9', line: '#7aa5b6', n: 3 }, 14, 10), 34, 24, BX, 0.001, 0, true);
k.plane(scene, 0x4f9ab0, 34, 1.0, BX, 0.5, -2.19); k.plane(scene, INK, 34, 0.06, BX, 1.02, -2.18);
windowPic(scene, 1.5, 1.4, BX - 2.3, 2.9, -2.17, { curtain: '#e0a030' });
block(scene, 0x7a4b2a, BX + 0.5, BX + 2.3, 2.45, 2.55, -1.8, -2.15, 0.014);                                   // estante con frascos
[[0.8, 0xe0a030], [1.15, 0x3f8f6b], [1.5, 0xc8443a], [1.85, 0x3b82c4]].forEach(([x, col]) => { block(scene, col, BX + x - 0.12, BX + x + 0.12, 2.55, 2.9, -1.95, -2.1, 0.012); block(scene, 0xe9e4d6, BX + x - 0.08, BX + x + 0.08, 2.9, 2.98, -1.98, -2.07, 0.01); });
block(scene, 0xe0a030, BX - 3.4, BX - 3.0, 1.2, 2.4, -2.05, -2.15, 0.014); block(scene, 0x7a4b2a, BX - 3.55, BX - 2.85, 2.4, 2.46, -2.0, -2.17, 0.012);   // toalla
lamp(scene, BX + 2.7, -1.5);
k.plane(scene, 0xe0a030, 2.2, 0.9, BX, 0.004, 1.6, true);                                                       // alfombrita
// bañera: cuatro paredes + el agua adentro
const TUB = 0xf4f6f9;
block(scene, TUB, BX - 1.7, BX + 1.7, 0, 0.75, -0.5, -0.65, 0.018); block(scene, TUB, BX - 1.7, BX + 1.7, 0, 0.75, 0.55, 0.4, 0.018); block(scene, 0x4f9ab0, BX - 1.7, BX + 1.7, 0.28, 0.4, 0.58, 0.55, 0.01);
block(scene, TUB, BX - 1.7, BX - 1.55, 0, 0.75, 0.55, -0.65, 0.018); block(scene, TUB, BX + 1.55, BX + 1.7, 0, 0.75, 0.55, -0.65, 0.018);
for (const x of [-1.5, 1.5]) block(scene, 0xd9a441, BX + x - 0.07, BX + x + 0.07, 0, 0.0, 0.5, 0.36, 0.01);
const waterMat = new THREE.MeshBasicMaterial({ color: 0x8fd2f2 });
const water = k.plane(scene, waterMat, 3.1, 1.0, BX, 0.66, -0.05, true);
const waterRings = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.visible = false; scene.add(m); return m; });
const foam = Array.from({ length: 10 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), flat(0xffffff)), 0.012); m.userData = { x: -1.3 + (i * 0.29) % 2.6 + 0.05 * i, z: -0.35 + ((i * 37) % 10) * 0.08, ph: i * 1.3, s: 0.7 + 0.3 * ((i * 7) % 3) / 2 }; scene.add(m); return m; });
{ // grifo
  const pipe = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 12), flat(0xc9ced6)), 0.012); pipe.position.set(BX + 1.25, 1.1, -0.58); scene.add(pipe);
  const spout = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 12), flat(0xc9ced6)), 0.012); spout.rotation.z = PI / 2; spout.position.set(BX + 1.06, 1.42, -0.58); scene.add(spout);
  for (const x of [1.0, 1.5]) { const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), flat(0xc8443a)), 0.012); h.position.set(BX + x, 1.0, -0.62); scene.add(h); }
}
const drip = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.008); scene.add(drip);
const duck = new THREE.Group(); scene.add(duck);
{ const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), flat(0xffd23a)), 0.014); b.scale.set(1.25, 0.9, 1); duck.add(b);
  const h = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), flat(0xffd23a)), 0.012); h.position.set(0.14, 0.17, 0); duck.add(h);
  const bk = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.07), flat(0xf08a24)), 0.008); bk.position.set(0.24, 0.16, 0); duck.add(bk);
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ color: 0x1e1428 })); e.position.set(0.19, 0.21, 0.07); duck.add(e); }
const steamB = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(m); return m; });
const dropsB = Array.from({ length: 8 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x7cc4f0)), 0.007); m.visible = false; scene.add(m); return m; });

const kid = makeToon({ shirt: 0x4aa8e8, hair: 0x6b4a2a, detail: ['collar'] }); scene.add(kid.root);
const fBath = makeFinger({ bubble: true }); fBath.root.scale.setScalar(0.001);
const xMark = k.glyph('X', '#e24a3b', 0.5), qB = k.glyph('?', '#ffd23a', 0.55), qB2 = k.glyph('?', '#ffd23a', 0.4), sparkB = [0, 1, 2].map(() => k.glyph('✦', '#fff1a8', 0.3));

// =====================================================================================
// DEDO POR DENTRO (x = 40)
// =====================================================================================
picture(scene, 18, 12, DX, 2.5, -1.6, (g, W, H) => {
  g.fillStyle = '#f7c9c0'; g.fillRect(0, 0, W, H);
  const r = n => Math.abs((Math.sin(n * 91.7) * 43758.5) % 1);
  for (let i = 0; i < 46; i++) { const x = r(i) * W, y = r(i + 50) * H, rad = 30 + r(i + 9) * 70; g.fillStyle = i % 2 ? '#f2b3ab' : '#ffddd5'; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); g.strokeStyle = '#d98d86'; g.lineWidth = 6; g.stroke(); }
}, 1024);
const GS = 1.5, GY = 3.2;
const giant = makeFinger({ hw: 0.2, hh: 1.15, bubble: false, wrinkles: 9 }); giant.root.position.set(DX, GY, 0); giant.root.scale.setScalar(GS);
surface(scene, tex.tiles({ base: '#f3dcd6', line: '#e2bfb7', n: 3 }, 12, 8), 20, 14, DX, 0.001, 2, true);
{ const palm = k.poly(giant.root, rr(0.42, 0.5, 0.2), 0xf2b78f, 0.04); palm.position.set(0, -1.55, 0.015); }
// por dentro: dos vasos sanguíneos (rojos) y un nervio (amarillo)
const vessels = [-1, 1].map(s => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.5, 12), flat(0xd63c3c)), 0.01); m.position.set(s * 0.1, -0.3, 0.03); giant.root.add(m); return m; });
const nerve = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3.0, 10), flat(0xffd23a)), 0.008); nerve.position.set(0, -0.45, 0.03); giant.root.add(nerve);
const pulses = Array.from({ length: 5 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), flat(0xfff6b0)), 0.01); m.visible = false; m.position.z = 0.08; giant.root.add(m); return m; });
const flowDots = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc4c4 })); m.visible = false; giant.root.add(m); return m; });
const bang = k.glyph('!', '#ffd23a', 0.7);
const waterDots = Array.from({ length: 6 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flat(0x7cc4f0)), 0.008); m.visible = false; scene.add(m); return m; });

// =====================================================================================
// CONSULTORIO (x = 80)
// =====================================================================================
surface(scene, tex.stripes({ base: '#dff1e6', line: '#c7e4d2' }, 20, 5.5), 34, 12, CX, 5, -2.2);
surface(scene, tex.tiles({ base: '#e9efe9', line: '#cdd9cd', n: 3 }, 14, 10), 34, 24, CX, 0.001, 0, true);
k.plane(scene, 0x5aa88f, 34, 1.0, CX, 0.5, -2.19); k.plane(scene, INK, 34, 0.06, CX, 1.02, -2.18);
windowPic(scene, 1.3, 1.5, CX - 2.0, 2.8, -2.17);
picture(scene, 1.3, 1.7, CX + 1.8, 2.7, -2.15, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#e24a3b'; g.fillRect(W * 0.42, H * 0.12, W * 0.16, H * 0.5); g.fillRect(W * 0.2, H * 0.3, W * 0.6, H * 0.14); g.lineWidth = 16; g.strokeStyle = '#1e1428'; g.strokeRect(0, 0, W, H); });
const clock = new THREE.Group(); clock.position.set(CX - 0.6, 3.4, -2.1); scene.add(clock); disc(clock, 0.3, INK, 0, 0, 0); disc(clock, 0.27, 0xffffff, 0, 0, 0.01);
const clockHand = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.22), INK); clockHand.geometry.translate(0, 0.11, 0); clockHand.position.z = 0.02; clock.add(clockHand);
block(scene, 0x7a4b2a, CX - 3.2, CX - 2.5, 0, 1.6, -1.6, -2.1, 0.016); block(scene, 0x9a6638, CX - 3.3, CX - 2.4, 1.6, 1.68, -1.5, -2.15, 0.014);   // armario
block(scene, 0x7a4b2a, CX - 1.4, CX + 1.5, 0.0, 0.78, 0.55, -0.15, 0.018); block(scene, 0x9a6638, CX - 1.5, CX + 1.6, 0.78, 0.86, 0.62, -0.22, 0.016);   // mesa
const basins = [-0.8, 0.1].map(x => { const g = new THREE.Group(); g.position.set(CX + x, 0.86, 0.22); scene.add(g);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.16, 20), flat(0xf4f6f9)), 0.014); b.position.y = 0.08; g.add(b);
  const w = new THREE.Mesh(new THREE.CircleGeometry(0.26, 20), new THREE.MeshBasicMaterial({ color: 0x8fd2f2 })); w.rotation.x = -PI / 2; w.position.y = 0.15; g.add(w); return g; });
const patient = makeToon({ shirt: 0x8a6bbf, hair: 0x23262d, mustache: true, detail: ['buttons'] }); scene.add(patient.root);
const doctor = makeToon({ shirt: 0xf4f1e8, hair: 0x9aa0a8, mustache: true, detail: ['collar', 'buttons', 'badge'], trim: 0x3b82c4 }); scene.add(doctor.root);
const fL = makeFinger({ bubble: true }), fR = makeFinger({ bubble: true }); fL.root.scale.setScalar(0.001); fR.root.scale.setScalar(0.001);
const bandage = new THREE.Group(); scene.add(bandage); k.plane(bandage, 0xffffff, 0.3, 0.12, 0, 0, 0); k.plane(bandage, 0xe24a3b, 0.06, 0.12, 0, 0, 0.002); k.plane(bandage, 0xe24a3b, 0.3, 0.04, 0, 0, 0.002);
const qC = k.glyph('?', '#ffd23a', 0.5), okC = k.glyph('✓', '#59c36a', 0.55), noC = k.glyph('✕', '#e24a3b', 0.5);

// =====================================================================================
// CALLE bajo la lluvia (x = 120)
// =====================================================================================
k.plane(scene, 0x6a7a99, 44, 18, RX, 8, -3.2);
for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x7d8cab : 0x5d6c8a })); m.scale.set(1.8 + (i % 3) * 0.5, 0.8, 1); m.position.set(RX - 7 + i * 2.8, 6.2 + (i % 2) * 0.8, -3.1); scene.add(m); }
surface(scene, tex.tiles({ base: '#454b59', line: '#3a404d', n: 3 }, 14, 10), 44, 30, RX, 0.001, 0, true);
for (let i = -6; i < 7; i++) k.plane(scene, 0xcfd6e6, 0.5, 0.08, RX + i * 1.3, 0.004, 1.2, true);                // rayas de la calle
{ const p = disc(scene, 1.6, 0x7ea0c8, RX + 0.2, 0.006, 0.6, 0.5); p.rotation.x = -PI / 2; p.scale.set(1.6, 0.5, 1); p.position.set(RX + 0.2, 0.006, 1.0); }
lamp(scene, RX - 3.2, -1.6); lamp(scene, RX + 3.4, -1.8);
const rain = Array.from({ length: 46 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.34), new THREE.MeshBasicMaterial({ color: 0xdbe9ff, transparent: true, opacity: 0.7 })); m.userData = { x: -4 + ((i * 53) % 80) / 10, z: -0.6 + ((i * 29) % 40) / 12, sp: 5 + (i % 5) * 0.7, ph: (i * 0.137) % 1 }; scene.add(m); return m; });
const TS = 0.85;
const tireG = new THREE.Group(); tireG.position.set(RX + 0.6, TS, 0); tireG.rotation.y = -0.6; scene.add(tireG);
const tireSpin = new THREE.Group(); tireG.add(tireSpin);
{ const body = outlined(new THREE.Mesh(new THREE.CylinderGeometry(TS, TS, 0.9, 40), flat(0x2a2d36)), 0.02); body.rotation.z = PI / 2; tireSpin.add(body);
  for (const x of [-0.27, 0, 0.27]) { const g = new THREE.Mesh(new THREE.TorusGeometry(TS + 0.002, 0.022, 6, 48), new THREE.MeshBasicMaterial({ color: 0x0c0d11 })); g.rotation.y = PI / 2; g.position.x = x; tireSpin.add(g); }
  for (let i = 0; i < 28; i++) for (const x of [-0.37, -0.14, 0.14, 0.37]) { const a = i / 28 * PI * 2 + (x > 0 ? 0 : 0.06); const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.11), new THREE.MeshBasicMaterial({ color: 0x0c0d11 })); l.position.set(x, Math.cos(a) * (TS + 0.01), Math.sin(a) * (TS + 0.01)); l.rotation.x = -a; tireSpin.add(l); }
  const rim = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 28), flat(0xc9ced6)), 0.014); rim.rotation.z = PI / 2; rim.position.x = 0.46; tireSpin.add(rim);
  const hubc = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 16), new THREE.MeshBasicMaterial({ color: 0x6a737d })); hubc.rotation.z = PI / 2; hubc.position.x = 0.49; tireSpin.add(hubc);
}
const fRoad = makeFinger({ hw: 0.2, hh: 0.6, bubble: false, wrinkles: 9 }); fRoad.root.position.set(RX - 1.25, 1.3, 0.3); fRoad.root.scale.setScalar(0.9); fRoad.set(1);
const fRoadBub = new THREE.Group(); fRoadBub.position.set(RX - 1.25, 1.3, 0.2); scene.add(fRoadBub); disc(fRoadBub, 0.78, INK, 0, 0, 0); disc(fRoadBub, 0.73, 0xcfeaf7, 0, 0, 0.005);
const roadDrops = Array.from({ length: 12 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), flat(0x7cc4f0)), 0.008); m.visible = false; scene.add(m); return m; });
const eqGlyph = k.glyph('=', '#ffd23a', 0.9);

// =====================================================================================
// LABORATORIO (x = 160)
// =====================================================================================
surface(scene, tex.stripes({ base: '#e7e1f4', line: '#d3c9ea' }, 20, 5.5), 34, 12, LX, 5, -2.2);
surface(scene, tex.planks({ base: '#c9a27a', line: '#9a7650' }, 10, 7), 34, 24, LX, 0.001, 0, true);
k.plane(scene, 0x7a68b8, 34, 1.0, LX, 0.5, -2.19); k.plane(scene, INK, 34, 0.06, LX, 1.02, -2.18);
windowPic(scene, 1.3, 1.5, LX - 2.2, 2.9, -2.17, { curtain: '#7a68b8' }); windowPic(scene, 1.1, 1.0, LX + 0.4, 3.5, -2.17);
const poster1 = k.sign('EXPERIMENTO', 1.7, 0.5, { bg: '#ffd23a' }); poster1.position.set(LX + 0.2, 6.5, -2.15); scene.add(poster1);
const poster2 = k.sign('OTRO ESTUDIO', 1.9, 0.5, { bg: '#9fd0ea' }); poster2.position.set(LX + 0.2, 6.5, -2.15); scene.add(poster2);
block(scene, 0x7a4b2a, LX + 1.8, LX + 3.0, 0, 1.4, -1.5, -2.1, 0.016); for (const [x, col] of [[2.1, 0xe0a030], [2.45, 0x3f8f6b], [2.8, 0xc8443a]]) { block(scene, col, LX + x - 0.1, LX + x + 0.1, 1.4, 1.72, -1.7, -1.9, 0.012); }
block(scene, 0x7a4b2a, LX - 1.5, LX + 1.6, 0, 0.78, 0.6, -0.15, 0.018); block(scene, 0x9a6638, LX - 1.6, LX + 1.7, 0.78, 0.86, 0.67, -0.22, 0.016);
block(scene, 0xf4f6f9, LX + 0.25, LX + 1.0, 0.86, 0.92, 0.5, -0.0, 0.012);
const trayW = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.4), new THREE.MeshBasicMaterial({ color: 0x8fd2f2 })); trayW.rotation.x = -PI / 2; trayW.position.set(LX + 0.625, 0.925, 0.25); scene.add(trayW);
const MC = [0xe24a3b, 0x3b82c4, 0x59c36a, 0xffd23a, 0xb98be8, 0xf08a24];
const marbles = Array.from({ length: 12 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), flat(MC[i % 6])), 0.01); m.userData.home = V(LX + 0.42 + 0.115 * (i % 6), 0.98, 0.16 + 0.16 * Math.floor(i / 6)); scene.add(m); return m; });
const CUP = V(LX - 0.62, 0.86, 0.3);
const CARRY = 1.05;
{ const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.22, 16), flat(0xdfe3ea)), 0.014); cup.position.set(CUP.x, 0.97, CUP.z); scene.add(cup); }
const kid2 = makeToon({ shirt: 0x4aa8e8, hair: 0x6b4a2a, detail: ['collar'] }); scene.add(kid2.root);
const sci = makeToon({ shirt: 0xf4f1e8, hair: 0xc98a3a, detail: ['collar', 'buttons'], trim: 0x7a68b8 }); scene.add(sci.root);
const watch = new THREE.Group(); scene.add(watch); disc(watch, 0.11, INK, 0, 0, 0); disc(watch, 0.095, 0xffffff, 0, 0, 0.01);
const watchHand = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.07), INK); watchHand.geometry.translate(0, 0.035, 0); watchHand.position.z = 0.02; watch.add(watchHand);
const okL = [0, 1, 2].map(() => k.glyph('✓', '#59c36a', 0.3)), qL = k.glyph('?', '#ffd23a', 0.5), sweatL = k.glyph('✦', '#fff1a8', 0.3);
const spL = [0, 1, 2, 3].map(() => k.glyph('✦', '#fff1a8', 0.3));
const puffL = k.puffs(4);

// ---------- poses ----------
const kidSpot = { x: BX - 0.05, z: -0.15 };
function poseKid(t) {
  kid.root.visible = t < c[2] || (t >= c[5] && t < c[6]) || t >= c[9]; if (!kid.root.visible) return;
  let p;
  const st = prog(t, c[9], saleT + 0.2);                         // se pone de pie al salir del agua
  const y0 = -0.3 + 0.3 * back(lin(t, c[9] + 0.1, saleT + 0.5)) * (t >= c[9] ? 1 : 0);
  if (t < c[1]) p = { x: kidSpot.x, z: kidSpot.z, y: -0.3, face: 0.15, handR: V(kidSpot.x + 0.55, 1.32 + 0.03 * Math.sin(t * 5), 0.15), wR: 1, handL: V(kidSpot.x - 0.7, 0.72, 0.25), wL: 1,
    look: V(kidSpot.x + 0.4, 1.4, 2.4), ...moodAt(t, [[0, 'happy'], [arruT + 0.4, 'surprised']]) };
  else if (t < c[2]) p = { x: kidSpot.x, z: kidSpot.z, y: -0.3, face: 0.15, handR: V(kidSpot.x + 0.55, 1.3, 0.15), wR: 1, handL: V(kidSpot.x - 0.7, 0.72, 0.25), wL: 1, look: V(kidSpot.x + 0.5, 1.4, 2.6), ...moodAt(t, [[c[1], 'surprised'], [pielT + 0.5, 'worried']]) };
  else if (t < c[6]) { kid.head.getWorldPosition(T.kh); p = { x: kidSpot.x, z: kidSpot.z, y: -0.3, face: 0.25, tilt: 0.12, handR: V(T.kh.x + 0.36 + 0.05 * Math.sin(t * 9), T.kh.y + 0.36, T.kh.z + 0.1), wR: 1, handL: V(kidSpot.x - 0.7, 0.72, 0.25), wL: 1, look: V(kidSpot.x + 0.3, 1.5, 2.6), ...moodAt(t, [[c[5], 'worried'], [paraT, 'surprised']]) }; }
  else p = { x: kidSpot.x, z: kidSpot.z, y: y0, face: 0.1, handR: V(kidSpot.x + 0.55, lerp(1.0, 1.38, prog(t, c[9] + 0.3, saleT + 0.4)) + 0.03 * Math.sin(t * 5), 0.15), wR: 1, handL: V(kidSpot.x - 0.55, lerp(1.0, 1.3, prog(t, c[9] + 0.3, saleT + 0.4)) + 0.03 * Math.sin(t * 5 + 1), 0.15), wL: 1, look: V(kidSpot.x + 0.3, 1.4, 2.6), ...moodAt(t, [[c[9], 'worried'], [saleT, 'neutral'], [pasasT - 0.2, 'happy']]) };
  kid.pose(alive({ blink: blinkAt(t, 0), squash: breathe(t), ...p }, t, 0.3)); kid.head.getWorldPosition(T.kh);
}
function poseBathProps(t) {
  const on = t < c[2] || (t >= c[5] && t < c[6]) || t >= c[9];
  // agua, espuma, patito, gotas del grifo, vapor
  foam.forEach(m => { const d = m.userData; m.visible = true; m.position.set(BX + d.x, 0.68 + 0.012 * Math.sin(t * 2 + d.ph), d.z); m.scale.setScalar(d.s * (1 + 0.1 * Math.sin(t * 3 + d.ph))); });
  duck.position.set(BX - 1.05, 0.74 + 0.025 * Math.sin(t * 2.2), 0.15); duck.rotation.y = 0.3 * Math.sin(t * 0.9); duck.rotation.z = 0.08 * Math.sin(t * 2.2 + 1);
  { const u = (t * 1.4) % 1; drip.position.set(BX + 0.86, lerp(1.34, 0.7, u * u), -0.58); drip.scale.setScalar(1 - 0.3 * u); }
  steamB.forEach((m, i) => { const u = ((t * 0.35 + i / 6) % 1); m.position.set(BX - 0.8 + i * 0.35 + 0.1 * Math.sin(u * 7 + i), 1.0 + 1.3 * u, -0.7); m.scale.setScalar(0.5 + 1.3 * u); m.material.opacity = 0.45 * (1 - u); });
  // anillos en el agua cuando la mano se mueve
  waterRings.forEach((m, i) => { const u = ((t * 0.7 + i / 3) % 1); m.visible = on && t < c[6] || on; m.position.set(BX - 0.7, 0.68, 0.2); m.scale.set(0.15 + 0.5 * u, 0.15 + 0.35 * u, 0.15 + 0.5 * u); m.material.opacity = 0.7 * (1 - u); });
}
function poseBathIcon(t) {
  // dedo de dibujo sobre la mano: se arruga de a poco en el primer tramo
  let s = 0;
  if (t < c[2]) s = popIn(t, 0.0, c[2]) * 1; else if (t >= c[9]) s = popIn(t, c[9] + 0.5, END + 1); else s = 0;
  if (t < 0.4) s = back(lin(t, 0.0, 0.35));
  const ix = kidSpot.x + 0.42, iy = 1.9;
  fBath.root.visible = s > 0.01; fBath.root.position.set(ix, iy, 0.5 + 0.0); fBath.root.scale.setScalar(Math.max(0.5 * s, 0.001)); fBath.root.rotation.z = 0.06 * Math.sin(t * 2.4);
  fBath.set(t < c[2] ? prog(t, 0.5, arruT + 1.5) : 1);
  // X sobre el dedo cuando "no es el agua"
  glyphMark(xMark, T.a.set(ix, iy, 0.5), 0, 0, popIn(t, aguaT + 0.5, rarezaT + 0.3), 0.1 * Math.sin(t * 7));
  // gotas que caen sobre el dedo y rebotan
  dropsB.forEach((m, i) => { const u = (t - (aguaT - 0.1 + i * 0.18)) / 0.7; m.visible = t < c[2] && u > 0 && u < 1; if (!m.visible) return; m.position.set(ix - 0.4 + 0.1 * i + 0.5 * u * (i % 2 ? 1 : -0.6), iy + 0.9 - 1.3 * u * u + 0.5 * Math.sin(PI * clamp01(u)) * 0, 0.6); m.scale.setScalar(1 - 0.4 * u); });
  glyphMark(qB, T.kh, 0.0, 0.62, popIn(t, c[5] + 0.45, paraT + 0.6, 0.3), 0.15 * Math.sin(t * 6));
  glyphMark(qB2, T.kh, 0.42, 0.78, popIn(t, raroT + 0.1, paraT + 0.6, 0.3), -0.2 * Math.sin(t * 6 + 1));
  sparkB.forEach((m, i) => { const kk = (t >= pasasT - 0.1 && t < END) ? popIn(t, pasasT - 0.1 + 0.12 * i, pasasT + 1.1 + 0.12 * i) * (0.6 + 0.4 * Math.sin(t * 9 + i)) : 0; glyphMark(m, T.a.set(ix, iy, 0.5), [-0.5, 0.52, 0.0][i], [0.3, 0.45, 0.7][i], kk, t * 1.5 + i); });
}
function glyphMark(m, pos, dx, dy, kk, spin = 0) { k.glyphAt(m, pos, dx, dy, kk, spin); }

function poseGiant(t) {
  const on = t >= c[3] && t < c[5]; giant.root.visible = on;
  [bang, ...waterDots].forEach(m => { m.visible = false; });
  pulses.forEach(m => { m.visible = false; }); flowDots.forEach(m => { m.visible = false; });
  if (!on) return;
  doctor.root.visible = true;
  doctor.pose(alive({ x: DX + 1.5, z: 0.2, face: -0.7, squash: breathe(t, 2), look: V(DX + 0.3, 2.4, 3), blink: blinkAt(t, 1.3), handR: V(DX + 1.0, 2.2 + 0.05 * Math.sin(t * 5), 0.4), wR: 1, handL: V(DX + 1.2, 1.05, 0.4), wL: 1, ...moodAt(t, [[c[3], 'surprised'], [achT, 'neutral'], [plieT, 'happy']]) }, t, 2.2));
  const shrink = prog(t, achT - 0.1, achT + 1.2);
  vessels.forEach(m => { m.scale.set(1 - 0.62 * shrink, 1, 1 - 0.62 * shrink); });
  giant.set(prog(t, plieT - 0.5, plieT + 0.9));
  // pulsos amarillos subiendo por el nervio (desde que se nombra el sistema nervioso)
  const p0 = vozT + 0.1;
  pulses.forEach((m, i) => { const u = ((t - p0) * 0.7 - i * 0.18); if (t < p0 || u > 1.0 || u < 0) { return; } m.visible = true; m.position.y = lerp(-1.85, 0.9, clamp01(u)); const sc = 1 + 0.3 * Math.sin(t * 20 + i); m.scale.setScalar(sc); });
  // glóbulos que circulan por los vasos: se frenan cuando se achican
  flowDots.forEach((m, i) => { const s = i % 2 ? 1 : -1, u = ((t * (0.5 - 0.3 * shrink) + i * 0.1) % 1); m.visible = t > c[4] - 0.4 || t < c[4]; m.visible = true; m.position.set(s * 0.1, lerp(-1.5, 0.9, u), 0.07); });
  bang.visible = false;
  glyphMark(bang, T.a.set(DX + 0.9, GY + 1.3, 0.3), 0, 0, popIn(t, vozT + 0.5, nervT + 0.5), 0.1 * Math.sin(t * 8));
  // gotitas de agua que no entran: rebotan sobre la piel
  waterDots.forEach((m, i) => { const u = ((t - c[3] + i * 0.31) % 1.6) / 1.6; m.visible = false; });
}

function poseConsult(t) {
  const on = t >= c[2] && t < c[3];
  patient.root.visible = on; doctor.root.visible = on; [fL, fR].forEach(f => { f.root.visible = on; });
  bandage.visible = false; qC.visible = false; okC.visible = false; noC.visible = false;
  if (!on) return;
  const bx = [CX - 0.8, CX + 0.1];
  const read = win(t, medT, medT + 2.2, 0.2);
  patient.pose(alive({ x: CX - 0.35, z: -0.55, face: 0, squash: breathe(t, 1), look: V(CX + 0.6, 1.35, 2.6), blink: blinkAt(t, 0.7), handL: V(bx[0], 0.9, 0.2), wL: 1, handR: V(bx[1], 0.9, 0.2), wR: 1,
    ...moodAt(t, [[c[2], 'neutral'], [dedosT, 'worried'], [arrugabaT, 'surprised']]) }, t, 1.1));
  doctor.pose(alive({ x: CX + 0.75, z: -0.6, face: -0.6, squash: breathe(t, 2), look: V(CX, 1.4, 2.6), blink: blinkAt(t, 1.3), handL: V(CX + 0.45, 1.25 + 0.05 * Math.sin(t * 4), 0.0), wL: 1, handR: V(CX + 0.5, 1.05, 0.1), wR: 1,
    ...moodAt(t, [[c[2], 'neutral'], [nervT + 0.2, 'worried'], [arrugabaT + 0.2, 'surprised']]) }, t, 2.2));
  patient.head.getWorldPosition(T.ph); doctor.head.getWorldPosition(T.dh);
  // vendaje en la mano sin nervio (izquierda en pantalla = x menor)
  bandage.position.set(bx[0], 1.0, 0.55); bandage.rotation.x = -0.9;
  // dedos de dibujo sobre cada palangana
  const ps = popIn(t, medT + 1.0, c[3]);
  const wrk = prog(t, dedosT, arrugabaT + 0.7);
  fL.root.position.set(CX - 0.95, 1.65, 0.55); fR.root.position.set(CX + 0.2, 1.65, 0.55);
  fL.root.scale.setScalar(Math.max(0.36 * ps, 0.001)); fR.root.scale.setScalar(Math.max(0.36 * ps, 0.001)); fL.set(0); fR.set(wrk);
  glyphMark(qC, fL.root.position, 0.0, -0.78, 0.6 * popIn(t, arrugabaT + 0.5, c[3] - 0.05), 0.12 * Math.sin(t * 7));
  glyphMark(okC, fR.root.position, 0.0, -0.78, 0.6 * popIn(t, arrugabaT + 0.2, c[3] - 0.05));
  clockHand.rotation.z = -t * 1.2;
}
function poseRoad(t) {
  const on = t >= c[6] && t < c[7];
  tireG.visible = on; fRoad.root.visible = on; fRoadBub.visible = on; eqGlyph.visible = false;
  rain.forEach(m => { m.visible = on; if (!on) return; const d = m.userData, u = (t * d.sp * 0.5 + d.ph) % 1; m.position.set(RX + d.x, lerp(7, 0.1, u), d.z - 0.2); m.rotation.z = 0.12; });
  roadDrops.forEach(m => { m.visible = false; });
  if (!on) return;
  const e = popIn(t, c[6] + 0.05, c[7]);
  tireSpin.rotation.x = -(t - c[6]) * 3.2;
  tireG.position.set(RX + 0.6, TS + 0.025 * Math.sin(t * 9), 0); tireG.scale.setScalar(Math.max(back(lin(t, c[6], c[6] + 0.4)), 0.001));
  fRoad.root.scale.setScalar(Math.max(0.9 * back(lin(t, c[6] + 0.1, c[6] + 0.5)), 0.001)); fRoadBub.scale.setScalar(Math.max(back(lin(t, c[6] + 0.1, c[6] + 0.5)), 0.001));
  fRoad.set(1);
  // gotas que caen sobre la goma y salen por los costados / bajan por las arrugas del dedo
  roadDrops.forEach((m, i) => {
    const u = ((t - c[6] + i * 0.23) % 1.4) / 1.4, s = i % 2 ? 1 : -1;
    if (i < 6) { m.visible = t > ranT - 0.6; if (!m.visible) return; const tx = RX + 0.6 + (i % 3 - 1) * 0.2; m.position.set(tx + s * Math.max(0, u - 0.4) * 0.9, lerp(3.6, 1.7, Math.min(u / 0.4, 1)) - Math.max(0, u - 0.4) * 1.8, 0.3); }
    else { m.visible = t > ranT - 0.6; if (!m.visible) return; m.position.set(RX - 1.25 + s * 0.1 * Math.sin(u * 9 + i), lerp(1.7, 0.9, u), 0.58); }
    m.scale.setScalar(1 - 0.3 * u);
  });
  glyphMark(eqGlyph, T.a.set(RX, 1.7, 0.6), 0, 0, popIn(t, neuT - 0.1, c[7] - 0.1), 0.06 * Math.sin(t * 6));
}
function poseLab(t) {
  const on = t >= c[7] && t < c[9];
  kid2.root.visible = on; sci.root.visible = on; watch.visible = on; poster1.visible = false; poster2.visible = false;
  marbles.forEach(m => { m.visible = on; });
  [qL, sweatL, ...okL, ...spL].forEach(m => { m.visible = false; });
  if (!on) { marbles.forEach(m => m.position.copy(m.userData.home)); return; }
  const per = 0.72, tt = t - (expT - 0.2), n = Math.max(0, Math.floor(tt / per)), ph = ((tt % per) + per) % per / per;
  // la mano del chico va de la bandeja a la taza; la canica sale con ella
  const idx = Math.min(n, 11), home = marbles[idx].userData.home;
  const move = ph < 0.2 ? easeIO(ph / 0.2) : ph < 0.65 ? 1 : 0;
  const carry = ph < 0.2 ? 0 : easeIO(clamp01((ph - 0.2) / 0.45));
  const from = ph < 0.2 ? T.h2.set(CUP.x, CARRY, CUP.z) : home;
  const ptA = ph < 0.2 ? from.clone().lerp(T.b.set(home.x, home.y + 0.12, home.z), move) : T.b.set(home.x, home.y + 0.12, home.z).lerp(T.h.set(CUP.x, CARRY, CUP.z), carry);
  ptA.y += ph >= 0.2 ? 0.1 * Math.sin(PI * carry) : 0;
  const pickPhase = tt > 0 && ph >= 0.15 && ph < 0.75, finished = tt >= 0;
  marbles.forEach((m, i) => { const h0 = m.userData.home; if (!finished) { m.position.copy(h0); return; } if (i < idx) { m.visible = false; return; } if (i > idx) { m.position.copy(h0); return; } if (ph < 0.2) m.position.copy(h0); else if (ph < 0.72) { m.position.set(ptA.x, ptA.y - 0.08, ptA.z + 0.03); } else m.visible = false; });
  kid2.pose(alive({ x: LX - 0.2, z: -0.55, face: 0, squash: breathe(t), look: V(LX + 0.6, 1.3, 2.8), blink: blinkAt(t, 0.4), handR: V(ptA.x, ptA.y, ptA.z), wR: 1, handL: V(LX - 0.4, 0.92, 0.2), wL: 1,
    ...moodAt(t, [[c[7], 'neutral'], [rapT - 0.4, 'happy'], [c[8], 'neutral']]) }, t, 0.8));
  const shrug = win(t, mejT - 0.5, mejT + 1.3, 0.3), watchOn = t < c[8] + 0.1;
  sci.pose(alive({ x: LX + 1.45, z: -0.55, face: -0.6, squash: breathe(t, 2), look: V(LX, 1.4, 2.6), blink: blinkAt(t, 1.3), handL: V(LX + 1.1, 1.25, 0.0), wL: 1,
    handR: shrug > 0.02 ? V(LX + 1.95, 1.6 + 0.08 * Math.sin(t * 9), 0.1) : V(LX + 1.15, 1.0, 0.1), wR: 1,
    ...moodAt(t, [[c[7], 'neutral'], [rapT, 'surprised'], [c[8], 'neutral'], [otroT + 0.5, 'worried'], [mejT, 'surprised']]) }, t, 2.2));
  sci.hand(0, watch.position); watch.position.y += 0.04; watch.position.z += 0.12; watchHand.rotation.z = -(t - expT) * 5.5; watch.rotation.z = 0;
  // canicas contadas: tildes que aparecen en cada carga
  okL.forEach((m, i) => { const q = n - i; if (q < 0) return; const e = ((tt - q * per)) ; if (!(tt > 0) || e < 0.1 || e > 0.9 || t >= c[8]) return; glyphMark(m, T.a.set(CUP.x - 0.05, 1.45, 0.3), 0, 0.2 * e, popIn(t, 0, 99) * 0.9 * (1 - prog(e, 0.6, 0.9)), 0); });
  sci.head.getWorldPosition(T.dh); kid2.head.getWorldPosition(T.kh);
  glyphMark(qL, T.dh, 0.0, 0.6, popIn(t, mejT - 0.3, sigueT + 1.2, 0.3), 0.12 * Math.sin(t * 6));
  spL.forEach((m, i) => { const kk = (t >= rapT - 0.1 && t < c[8]) ? popIn(t, rapT - 0.1 + 0.1 * i, rapT + 0.9 + 0.1 * i) * (0.6 + 0.4 * Math.sin(t * 9 + i)) : 0; glyphMark(m, T.a.set(LX + 0.05, 1.7, 0.4), [-0.45, 0.5, -0.2, 0.3][i], [0.1, 0.25, 0.55, -0.1][i], kk, t * 1.5 + i); });
}

// ---------- cámara ----------
k.shots([
  // f0: bañera, el chico muestra el dedo (cuadro 0 ya con todo)
  { t: 0, pos: [0.05, 1.65, 5.2], look: [0.05, 1.6, 0] },
  { t: 1.2, pos: [0.2, 1.8, 3.9], look: [0.2, 1.8, 0] },
  { t: 2.2, pos: [-0.2, 1.2, 6.0], look: [-0.2, 1.15, 0] },
  // f1: no es el agua
  { t: c[1], pos: [-0.1, 1.5, 4.8], look: [-0.1, 1.45, 0] },
  { t: c[1] + 1.4, pos: [0.15, 1.9, 4.2], look: [0.15, 1.85, 0] },
  { t: pielT, pos: [0.25, 1.6, 4.3], look: [0.25, 1.55, 0] },
  { t: rarezaT - 0.1, pos: [-0.6, 1.3, 5.8], look: [-0.6, 1.2, 0] },
  // f2: consultorio
  { t: c[2], pos: [CX - 0.05, 1.45, 6.2], look: [CX - 0.05, 1.25, 0], cut: true },
  { t: medT + 0.9, pos: [CX + 0.75, 1.5, 3.6], look: [CX + 0.75, 1.4, 0] },
  { t: nervT + 0.5, pos: [CX - 0.65, 1.5, 4.2], look: [CX - 0.65, 1.45, 0] },
  { t: dedosT, pos: [CX - 0.1, 1.6, 6.8], look: [CX - 0.1, 1.4, 0] },
  { t: arrugabaT, pos: [CX + 0.0, 1.55, 4.4], look: [CX + 0.0, 1.5, 0] },
  // f3: el dedo por dentro (plano abierto: mano, dedo entero y el médico señalando)
  { t: c[3], pos: [DX + 0.4, 2.7, 10.2], look: [DX + 0.4, 2.6, 0], cut: true },
  { t: vozT + 0.6, pos: [DX + 0.6, 1.9, 7.4], look: [DX + 0.6, 1.7, 0] },
  { t: snT, pos: [DX + 0.4, 2.7, 9.0], look: [DX + 0.4, 2.6, 0] },
  // f4: vasos que se achican, la piel se pliega
  { t: c[4], pos: [DX + 0.4, 2.8, 7.8], look: [DX + 0.4, 2.8, 0] },
  { t: achT, pos: [DX + 0.05, 3.1, 5.8], look: [DX + 0.05, 3.1, 0] },
  { t: plieT - 0.3, pos: [DX + 0.05, 4.1, 6.0], look: [DX + 0.05, 3.9, 0] },
  // f5: lo más raro
  { t: c[5], pos: [2.4, 1.5, 4.6], look: [-0.1, 1.3, 0], cut: true },
  { t: raroT + 0.5, pos: [0.0, 1.5, 3.4], look: [0.0, 1.45, 0] },
  { t: paraT, pos: [-0.6, 0.8, 3.8], look: [0.0, 1.5, 0] },
  { t: paraT + 1.3, pos: [0.1, 1.3, 6.4], look: [0.1, 1.2, 0] },
  // f6: neumático
  { t: c[6], pos: [RX - 0.3, 1.5, 9.5], look: [RX - 0.3, 1.4, 0], cut: true },
  { t: ranT - 0.5, pos: [RX + 0.6, 1.3, 5.4], look: [RX + 0.6, 1.3, 0] },
  { t: neuT - 0.2, pos: [RX + 0.9, 2.2, 4.8], look: [RX + 0.9, 1.7, 0] },
  { t: agarT - 0.4, pos: [RX - 1.25, 1.4, 4.9], look: [RX - 1.25, 1.35, 0] },
  // f7: experimento de las canicas
  { t: c[7], pos: [LX + 0.4, 1.5, 7.6], look: [LX + 0.4, 1.25, 0], cut: true },
  { t: canT - 0.4, pos: [LX - 0.1, 1.35, 4.4], look: [LX - 0.1, 1.25, 0] },
  { t: canT + 0.9, pos: [LX - 0.1, 1.9, 4.6], look: [LX - 0.1, 1.5, 0] },
  { t: rapT, pos: [LX + 1.4, 1.6, 3.8], look: [LX + 1.4, 1.5, 0] },
  // f8: otro estudio no encontró mejora
  { t: c[8], pos: [LX + 0.4, 1.5, 7.6], look: [LX + 0.4, 1.25, 0] },
  { t: otroT + 0.6, pos: [LX - 0.1, 1.4, 4.4], look: [LX - 0.1, 1.25, 0] },
  { t: mejT - 0.2, pos: [LX + 1.4, 1.6, 3.8], look: [LX + 1.4, 1.55, 0] },
  { t: sigueT, pos: [LX + 0.4, 1.4, 7.6], look: [LX + 0.4, 1.25, 0] },
  // f9: el chico sale del agua (cierra como arrancó)
  { t: c[9], pos: [-0.2, 1.3, 6.4], look: [-0.2, 1.1, 0], cut: true },
  { t: sinT + 0.7, pos: [0.0, 1.0, 4.2], look: [0.0, 1.0, 0] },
  { t: saleT + 0.2, pos: [0.05, 1.65, 5.2], look: [0.05, 1.6, 0] },
  { t: pasasT - 0.5, pos: [0.2, 1.8, 3.9], look: [0.2, 1.8, 0] },
  { t: pasasT + 0.9, pos: [0.1, 1.5, 5.4], look: [0.1, 1.4, 0] },
]);

// ---------- carteles ----------
tag({ text: '¿Por qué se arrugan?', big: true, off: BIG, from: -0.4, to: c[1] - 0.1 });
tag({ text: 'No es el agua', big: true, off: BIG, from: c[1] + 0.2, to: pielT + 0.6 });
tag({ text: '¡Una rareza!', big: true, off: BIG, from: rarezaT - 0.1, to: c[2] });
tag({ text: 'Médicos', at: () => T.dh, off: [0, -250], from: medT + 0.2, to: nervT + 0.1 });
tag({ text: 'Nervio dañado', at: () => T.a.set(CX - 0.95, 1.27, 0.55), off: [0, 0], from: nervT + 0.3, to: arrugabaT + 0.6 });
tag({ text: 'Nervio sano', at: () => T.b.set(CX + 0.2, 1.27, 0.55), off: [0, 0], from: nervT + 0.5, to: arrugabaT + 0.6 });
tag({ text: '¡Sin arrugas!', big: true, off: BIG, from: arrugabaT - 0.3, to: c[3] });
tag({ text: 'SISTEMA NERVIOSO', big: true, off: BIG, from: snT - 0.2, to: c[4] });
tag({ text: 'Nervio', at: () => T.a.set(DX, GY - 2.2, 0.3), off: [230, 0], from: vozT + 0.5, to: snT + 1.0 });
tag({ text: 'Vasos sanguíneos', at: () => T.a.set(DX - 0.25, GY + 0.0, 0.3), off: [-190, 60], from: vasT - 0.2, to: plieT - 0.5 });
tag({ text: 'Se achican', big: true, off: BIG, from: achT - 0.2, to: plieT - 0.5 });
tag({ text: 'La piel se pliega', big: true, off: BIG, from: plieT - 0.5, to: c[5] });
tag({ text: 'Lo más raro', big: true, off: BIG, from: c[5] + 0.1, to: paraT - 0.1 });
tag({ text: '¿Para qué sirve?', big: true, off: BIG, from: paraT - 0.1, to: c[6] });
tag({ text: 'Hipótesis', big: true, off: BIG, from: hipT - 0.1, to: ranT - 0.3 });
tag({ text: 'Como un neumático', big: true, off: BIG, from: ranT - 0.3, to: agarT - 0.4 });
tag({ text: 'Dedo arrugado', at: () => T.a.set(RX - 1.25, 2.1, 0.5), off: [0, 0], from: agarT - 0.3, to: c[7] });
tag({ text: 'Dedos arrugados', big: true, off: BIG, from: expT - 0.1, to: canT - 0.1 });
tag({ text: 'Canicas mojadas', big: true, off: BIG, from: canT - 0.1, to: rapT - 0.1 });
tag({ text: '¡Más rápido!', big: true, off: BIG, from: rapT - 0.1, to: c[8] });
tag({ text: 'Otro estudio', big: true, off: BIG, from: otroT - 0.1, to: mejT - 0.2 });
tag({ text: 'Sin mejora', big: true, off: BIG, from: mejT - 0.2, to: sigueT });
tag({ text: 'Solo hipótesis', big: true, off: BIG, from: sigueT, to: c[9] });
tag({ text: 'Se arrugan solos', big: true, off: BIG, from: c[9] + 0.2, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(aguaT + 0.4, 'splash', 0.4); sfx(aguaT + 0.55, 'tap', 0.5);
sfx(vozT, 'riser_to', 1); sfx(vozT, 'boom', 0.55);
sfx(achT, 'hiss', 0.4); sfx(plieT - 0.2, 'thud', 0.5); sfx(plieT + 0.1, 'puff', 0.35);
sfx(paraT, 'pop', 0.6); sfx(ranT, 'roll', 0.35); sfx(canT + 0.2, 'tap', 0.4); sfx(canT + 0.9, 'tap', 0.4); sfx(rapT, 'clang', 0.3);
sfx(mejT, 'pop', 0.7); sfx(saleT, 'splash', 0.6); sfx(saleT + 0.4, 'splash', 0.3);

k.follow(t => t < c[2] ? V(BX, 1.2, 0) : t < c[3] ? V(CX, 1.2, 0) : t < c[5] ? V(DX, 2, 0) : t < c[6] ? V(BX, 1.2, 0) : t < c[7] ? V(RX, 1.2, 0) : t < c[9] ? V(LX, 1.2, 0) : V(BX, 1.2, 0));
k.run(t => {
  poseKid(t); poseBathProps(t); poseBathIcon(t); poseConsult(t); poseGiant(t); poseRoad(t); poseLab(t);
  // gotitas que chorrean cuando se pone de pie y sale del agua
  const dr = t >= c[9] + 0.2;
  dropsB.forEach((m, i) => { if (!dr) return; const u = ((t - c[9] - 0.2 + i * 0.17) % 0.9) / 0.9; m.visible = true; m.position.set(kidSpot.x + (i % 2 ? 0.58 : -0.58) + 0.03 * i, 1.0 - 0.8 * u * u, 0.18); m.scale.setScalar(1 - 0.3 * u); });
});
