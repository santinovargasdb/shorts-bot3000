// Episodio (misterios): la goleta Carroll A. Deering, hallada encallada y sin tripulación (Cabo Hatteras, 1921).
// Decorados lado a lado en x:  0 PLAYA (goleta encallada, fila de once, orilla)   40 CUBIERTA (goleta)
//   80 BUQUE FARO (guardián)   120 CAMAROTE/COCINA   160 OFICINA (investigadores)   200 BOTELLA (playa del pescador)
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic } from '/lib/decor.js';

const k = await setup('deering', { sky: [[0, '#6fb2e0'], [0.55, '#c4e4f2'], [1, '#f7efd6']], light: { ambient: 1.6, sun: 1.7 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
const SX = 0, DX = 40, LX = 80, RX = 120, OX = 160, BX = 200;

// ---------------- tiempos ----------------
const T = {
  nadie1: at('nadie', 0), once1: at('once', 0), esf: at('esfumaron', 0), nadie2: at('nadie', c[1]),
  antes: at('antes', c[2]), guarda: at('guardafaro', c[2]), mega: at('megafono', c[2]), anclas: at('anclas', c[2]),
  algo: at('algo', c[3]), ofic: at('oficial', c[3]), tripu: at('tripulacion', c[3]), popa: at('popa', c[3]),
  nadie3: at('nadie', c[4]), faltan: at('faltan', c[4]), botes: at('botes', c[4]), bitac: at('bitacora', c[4]), instr: at('instrumentos', c[4]),
  raro: at('raro', c[5]), cocina: at('cocina', c[5]), comida: at('comida', c[5]), sentar: at('sentarse', c[5]),
  once2: at('once', c[6]), jamas: at('jamas', c[6]), rastro: at('rastro', c[6]), uno: at('uno', c[6]),
  gob: at('gobierno', c[7]), pirat: at('piratas', c[7]), motin: at('motin', c[7]), huracan: at('huracan', c[7]), contra: at('contrabandistas', c[7]),
  botella: at('botella', c[8]), mensaje: at('mensaje', c[8]), capt: at('capturaron', c[8]), pesc: at('pescador', c[8]), falsif: at('falsificado', c[8]),
  nada: at('nada', c[9]), probar: at('probar', c[9]), caso: at('caso', c[9]), cerro: at('cerro', c[9]),
  barco: at('barco', c[10]), pregunta: at('pregunta', c[10]), fueron: at('fueron', c[10]),
};

// ---------------- piezas comunes ----------------
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function groundTex(draw, rx, ry) { const t = cvTex(512, 512, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
const G = k.glyphAt;
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
const toCam = (x, y = 1.3) => V(x, y, 3.2);
const qM = Array.from({ length: 4 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 4 }, () => k.glyph('!', '#ffd23a', 0.5));
const waves = Array.from({ length: 3 }, () => k.glyph(')', '#ffffff', 0.4));
const heads = { a: V(0, 0, 0), b: V(0, 0, 0), s: V(0, 0, 0), kp: V(0, 0, 0), i1: V(0, 0, 0), i2: V(0, 0, 0), i3: V(0, 0, 0), fi: V(0, 0, 0) };
const sandTex = () => groundTex((g, W) => { g.fillStyle = '#e8d6a6'; g.fillRect(0, 0, W, W); for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? '#d6c28c' : '#f3e6bd'; g.beginPath(); g.arc(rnd() * W, rnd() * W, 2 + rnd() * 4, 0, 7); g.fill(); } }, 8, 6);
const seaTex = () => groundTex((g, W) => { g.fillStyle = '#3b7fb5'; g.fillRect(0, 0, W, W); for (let i = 0; i < 70; i++) { g.strokeStyle = i % 2 ? '#5593c6' : '#2f6c9f'; g.lineWidth = 3 + rnd() * 3; g.beginPath(); const x = rnd() * W, y = rnd() * W; g.moveTo(x, y); g.bezierCurveTo(x + 30, y - 8, x + 70, y + 8, x + 100, y); g.stroke(); } }, 14, 10);
const seaBand = (x, z, y = 1.4, h = 3.0, w = 60) => k.plane(scene, new THREE.MeshBasicMaterial({ map: cvTex(8, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#dff0f6'); gr.addColorStop(0.12, '#6aa6cf'); gr.addColorStop(1, '#2f6c9f'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }) }), w, h, x, y, z);

// =====================================================================================
// PLAYA (x = 0): goleta encallada, fila de la tripulación, orilla con espuma
// =====================================================================================
surface(scene, sandTex(), 80, 14, SX + 8, 0.001, 3.0, true);
surface(scene, seaTex(), 80, 40, SX + 8, 0.0, -21.5, true);
for (const [x, y, s] of [[-5, 8, 1.8], [4, 9.5, 1.6], [10, 7.6, 1.4], [18, 9, 1.7], [-9, 6.8, 1.5]]) k.cloud(SX + x, y, -24, s * 2);
k.birds([[SX, 8.0, 0], [SX, 6.8, 6], [SX, 9.0, 10]], -12);
const foam = Array.from({ length: 26 }, () => { const w = 0.6 + rnd() * 1.2; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.1), new THREE.MeshBasicMaterial({ color: 0xf2f8fc, transparent: true, opacity: 0.85, depthWrite: false })); m.rotation.x = -PI / 2; m.userData = { x0: -6 + rnd() * 34, z: -3.4 - rnd() * 2.2, ph: rnd() * 6 }; scene.add(m); return m; });
const ship = new THREE.Group(); ship.position.set(SX, 0, -2.4); ship.scale.setScalar(0.52); ship.rotation.z = -0.05; scene.add(ship);
const sailsB = [];
{
  const HULL = 0x2f3a4f, WHITE = 0xece4cc, SAIL = 0xf0e8d0;
  k.poly(ship, [[-4.5, 1.7], [-4.3, 0.3], [-3.0, -0.35], [3.6, -0.35], [4.4, 0.5], [4.95, 1.8], [-4.5, 1.7]], HULL, 0.07);
  k.poly(ship, [[-4.5, 1.3], [4.75, 1.35], [4.95, 1.8], [-4.5, 1.7]], WHITE, 0.04).position.z = 0.02;
  const nm = k.sign('CARROLL A. DEERING', 3.4, 0.4, { bg: '#ece4cc' }); nm.position.set(0, 0.6, 0.04); ship.add(nm);
  block(ship, 0x8a6a44, 2.6, 4.2, 1.75, 2.6, 0.35, -0.35, 0.04); block(ship, 0x6a4a2a, 2.5, 4.3, 2.6, 2.75, 0.42, -0.42, 0.03);
  k.plane(ship, 0xcfeaf7, 0.34, 0.34, 3.0, 2.15, 0.36); k.plane(ship, 0xcfeaf7, 0.34, 0.34, 3.7, 2.15, 0.36);
  for (let i = 0; i < 5; i++) {
    const mx = -3.4 + i * 1.7, mh = 6.4 - (i % 2) * 0.4;
    block(ship, 0x5a3a22, mx - 0.07, mx + 0.07, 1.7, mh, 0.06, -0.06, 0.03);
    const g = new THREE.Group(); g.position.set(mx, 2.2, 0.1); ship.add(g);
    k.poly(g, [[0.1, 0], [0.1, 3.3 - (i % 2) * 0.3], [1.0, 3.5 - (i % 2) * 0.3], [1.62, 0.1]], SAIL, 0.05);
    k.stroke(g, [[0.1, 1.2], [1.6, 1.3]], 0.025, false, 0.012); k.stroke(g, [[0.1, 2.4], [1.58, 2.5]], 0.025, false, 0.012);
    sailsB.push(g);
    k.stroke(ship, [[mx, mh - 0.3], [mx + 1.65, 2.2]], 0.02, false, 0.03);
  }
  for (const [x, y, r] of [[-4.2, 0.35, 0.8], [-1.6, 0.05, 1.0], [1.4, -0.05, 0.9], [3.9, 0.3, 0.8]]) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 8, 0, PI * 2, 0, PI / 2), flat(0xdcc690)), 0.04); m.scale.set(1.6, 0.55, 0.6); m.position.set(x, -0.35, 0.6); ship.add(m); }
}
// banco escalonado para la fila de tripulantes
const CRX = SX + 0.3;
const stairs = [block(scene, 0x8a6a44, CRX - 1.4, CRX + 1.4, 0, 0.28, 0.9, 0.2, 0.02), block(scene, 0x8a6a44, CRX - 1.4, CRX + 1.4, 0, 0.56, 0.2, -0.6, 0.02)];

// =====================================================================================
// CUBIERTA (x = 40)
// =====================================================================================
surface(scene, tex.planks({ base: '#b8895a', line: '#7a5430', n: 8, seed: 5 }, 14, 4), 60, 12, DX + 6, 0.001, 2.4, true);
block(scene, 0x6a4a2a, DX - 14, DX + 26, 0, 1.0, -2.2, -2.55, 0.02);
for (let x = -14; x <= 26; x += 1.2) block(scene, 0x4a3222, DX + x - 0.07, DX + x + 0.07, 1.0, 1.5, -2.3, -2.45, 0.012);
block(scene, 0x4a3222, DX - 14, DX + 26, 1.46, 1.56, -2.25, -2.5, 0.015);
seaBand(DX + 6, -7.5, 1.5, 3.2, 80);
const sailDk = (x0, x1, y0, y1) => { const w = x1 - x0, h = y1 - y0; k.plane(scene, new THREE.MeshLambertMaterial({ map: cvTex(256, 256, (g, W) => { g.fillStyle = '#efe6cc'; g.fillRect(0, 0, W, W); g.strokeStyle = '#d8ccae'; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * W / 6); g.lineTo(W, i * W / 6); g.stroke(); } g.strokeStyle = '#bfb08c'; g.lineWidth = 8; g.strokeRect(0, 0, W, W); }) }), w, h, (x0 + x1) / 2, (y0 + y1) / 2, -3.6); };
sailDk(DX - 2.4, DX + 4.2, 1.9, 9); sailDk(DX + 4.4, DX + 11, 1.9, 9);
for (const mx of [DX - 3.0, DX + 11.4]) { block(scene, 0x5a3a22, mx - 0.24, mx + 0.24, 0, 9.5, -1.0, -1.5, 0.03); block(scene, 0x4a3222, mx - 0.4, mx + 0.4, 0, 0.35, -0.9, -1.6, 0.02); }
block(scene, 0x5a3a22, DX - 3.0, DX + 11.4, 1.72, 1.82, -1.0, -1.2, 0.02);
{ const bar = (x, z) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.8, 14), flat(0x8a5a30)), 0.02); m.position.set(DX + x, 0.4, z); scene.add(m); for (const y of [0.18, 0.62]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.352, 0.352, 0.05, 14), INK); r.position.set(DX + x, y, z); scene.add(r); } }; bar(-1.7, -1.5); bar(2.3, -1.7); bar(9.6, -1.4); }
{ const coil = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.1, 8, 18), flat(0xc8b080)), 0.012); coil.rotation.x = -PI / 2; coil.position.set(DX + 1.0, 0.1, -1.4); scene.add(coil); }
// pescantes vacíos (donde estaba el bote) con cabos sueltos
const DAV = DX + 5.6;
block(scene, 0x6a4a2a, DAV - 1.7, DAV + 1.7, 0, 0.18, 1.0, -0.2, 0.02);
const ropesD = [];
for (const x of [-1.5, 1.5]) {
  block(scene, 0x4a3222, DAV + x - 0.07, DAV + x + 0.07, 0.18, 2.5, -0.1, -0.3, 0.015); block(scene, 0x4a3222, DAV + x - 0.07, DAV + x + 0.55, 2.5, 2.6, -0.1, -0.3, 0.012);
  const g = new THREE.Group(); g.position.set(DAV + x + 0.5, 2.5, -0.2); scene.add(g); k.stroke(g, [[0, 0], [0, -1.7]], 0.05, false, 0);
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), basic(0x3a2a1e)); kn.position.y = -1.7; g.add(kn); ropesD.push(g);
}
const megaphone = new THREE.Group(); scene.add(megaphone);
{ const cone = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.06, 0.5, 14), flat(0xd9d2c0)), 0.014); cone.rotation.z = PI / 2; megaphone.add(cone); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 6, 16), INK); rim.rotation.y = PI / 2; rim.position.x = -0.25; megaphone.add(rim); }

// =====================================================================================
// BUQUE FARO (x = 80)
// =====================================================================================
surface(scene, tex.planks({ base: '#a8704a', line: '#6a3f26', n: 8, seed: 9 }, 14, 4), 60, 12, LX + 4, 0.001, 2.4, true);
block(scene, 0xb83a32, LX - 14, LX + 22, 0, 1.0, -2.2, -2.6, 0.02); block(scene, 0xf4f1e8, LX - 14, LX + 22, 1.0, 1.12, -2.18, -2.62, 0.015);
for (let x = -14; x <= 22; x += 1.5) block(scene, 0xf4f1e8, LX + x - 0.05, LX + x + 0.05, 1.12, 1.5, -2.3, -2.45, 0.01);
block(scene, 0xf4f1e8, LX - 14, LX + 22, 1.5, 1.58, -2.28, -2.47, 0.012);
seaBand(LX + 4, -8, 1.5, 3.2, 80);
const LMAST = LX - 2.0;
block(scene, 0xe9e2cf, LMAST - 0.22, LMAST + 0.22, 0, 5.4, -0.9, -1.4, 0.03);
{ const lan = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.45, 18, 14), flat(0xffe48a)), 0.025); lan.position.set(LMAST, 5.9, -1.15); scene.add(lan); block(scene, 0x23262d, LMAST - 0.5, LMAST + 0.5, 5.35, 5.5, -0.75, -1.55, 0.02); }
{ const ring = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.12, 8, 20), flat(0xf4f1e8)), 0.016); ring.position.set(LX + 2.6, 1.9, -2.15); scene.add(ring); }
block(scene, 0xf4f1e8, LX + 4.6, LX + 7.4, 0, 2.2, -0.6, -1.9, 0.03); block(scene, 0xb83a32, LX + 4.5, LX + 7.5, 2.2, 2.4, -0.5, -2.0, 0.025);
{ const nm = k.sign('CAPE LOOKOUT', 2.3, 0.4, { bg: '#f4f1e8' }); nm.position.set(LX + 6.0, 1.55, -0.595); scene.add(nm); }
{ const bk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 12), flat(0x8a929c)), 0.012); bk.position.set(LX + 1.8, 0.15, 0.2); scene.add(bk); }

// =====================================================================================
// CAMAROTE / COCINA (x = 120)
// =====================================================================================
surface(scene, tex.planks({ base: '#9a6a3c', line: '#5a3a1a', n: 8, seed: 12 }, 14, 5), 60, 12, RX + 4, 0.001, 1.6, true);
surface(scene, tex.planks({ base: '#6f4b2c', line: '#3e2810', n: 9, seed: 14 }, 16, 3), 60, 10, RX + 4, 5, -2.5);
block(scene, 0x3a2410, RX - 14, RX + 22, 0, 0.9, -2.45, -2.65, 0.015);
const INS = RX;
picture(scene, 1.9, 1.1, INS, 1.5, -2.42, (g, W, H) => {
  g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3a2410'; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12);
  g.strokeStyle = '#efe0b8'; g.lineWidth = 6; g.setLineDash([14, 10]); g.beginPath(); g.arc(W * 0.36, H * 0.5, 58, 0, 7); g.stroke(); g.strokeRect(W * 0.52, H * 0.18, 110, 90); g.beginPath(); g.moveTo(W * 0.55, H * 0.7); g.lineTo(W * 0.65, H * 0.88); g.lineTo(W * 0.75, H * 0.7); g.closePath(); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#2a1a0e'; for (const [x, y] of [[0.36, 0.1], [0.52, 0.12], [0.55, 0.64]]) { g.beginPath(); g.arc(W * x, H * y, 8, 0, 7); g.fill(); }
}, 280);
windowPic(scene, 0.9, 0.9, RX + 8.6, 1.85, -2.44, { sky: '#a8d6ee', curtain: '#6a3a3a' });
// estufa con la olla y la mesa servida
const STV = RX + 4.8;
block(scene, 0x2a2a30, STV - 0.8, STV + 0.8, 0, 1.0, -1.1, -2.1, 0.03); block(scene, 0x3a3a42, STV - 0.85, STV + 0.85, 1.0, 1.08, -1.05, -2.15, 0.02);
const pot = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.36, 16), flat(0x8a929c)), 0.016); pot.position.set(STV - 0.3, 1.26, -1.6); scene.add(pot);
{ const so = new THREE.Mesh(new THREE.CircleGeometry(0.27, 16), basic(0x8a8f3a)); so.rotation.x = -PI / 2; so.position.set(STV - 0.3, 1.45, -1.6); scene.add(so); }
const pan = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.09, 16), flat(0x4a4a52)), 0.014); pan.position.set(STV + 0.4, 1.14, -1.6); scene.add(pan);
{ const fd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), flat(0xc8803a)), 0.01); fd.scale.y = 0.7; fd.position.set(STV + 0.4, 1.22, -1.6); scene.add(fd); }
const steam = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); m.visible = false; scene.add(m); return m; });
for (const x of [-0.5, 0.5]) { const g = new THREE.Group(); g.position.set(STV + x, 1.8, -2.3); scene.add(g); const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.2, 12), flat(0x9aa0a8)), 0.012); g.add(l); }
const TB = RX + 3.0;
block(scene, 0x7a4b2a, TB - 1.2, TB + 1.2, 0.72, 0.82, 0.4, -0.7, 0.02); for (const [x, z] of [[-1.1, 0.3], [1.1, 0.3], [-1.1, -0.6], [1.1, -0.6]]) block(scene, 0x5a3a22, TB + x - 0.05, TB + x + 0.05, 0, 0.72, z + 0.05, z - 0.05, 0.012);
block(scene, 0xf4f1e8, TB - 1.25, TB + 1.25, 0.82, 0.85, 0.45, -0.75, 0.012);
for (const x of [-0.7, 0, 0.7]) { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.05, 16), flat(0xf4f1e8)), 0.012); p.position.set(TB + x, 0.9, -0.15); scene.add(p); const fd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), flat(0xc8803a)), 0.012); fd.scale.y = 0.6; fd.position.set(TB + x, 0.97, -0.15); scene.add(fd); const cup = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.1, 10), flat(0xcfeaf7)), 0.01); cup.position.set(TB + x + 0.3, 0.93, 0.12); scene.add(cup); }

// =====================================================================================
// OFICINA (x = 160)
// =====================================================================================
surface(scene, tex.planks({ base: '#c08a54', line: '#8f5f33', seed: 9, n: 8 }, 10, 5), 60, 12, OX + 4, 0.001, 1.6, true);
surface(scene, tex.stripes({ a: '#e9ddc0', b: '#e1d3b0', dot: '#d2c29a', n: 8 }, 24, 3), 60, 10, OX + 4, 5, -2.4);
block(scene, 0x6a4a2a, OX - 14, OX + 22, 0, 1.0, -2.35, -2.5, 0.015);
picture(scene, 1.4, 0.95, OX - 3.4, 2.0, -2.36, (g, W, H) => { for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#f4f1e8' : '#c8443a'; g.fillRect(0, i * H / 7, W, H / 7); } g.fillStyle = '#2f4a8a'; g.fillRect(0, 0, W * 0.45, H * 0.54); g.fillStyle = '#fff'; for (let a = 0; a < 4; a++) for (let b = 0; b < 5; b++) { g.beginPath(); g.arc(14 + b * 22, 14 + a * 22, 3.2, 0, 7); g.fill(); } g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 280);
const MP = OX - 0.1;
block(scene, 0x7a4b2a, MP - 1.1, MP + 1.1, 0.7, 0.8, 0.5, -0.4, 0.02); for (const [x, z] of [[-1.0, 0.4], [1.0, 0.4], [-1.0, -0.3], [1.0, -0.3]]) block(scene, 0x5a3a22, MP + x - 0.06, MP + x + 0.06, 0, 0.7, z + 0.06, z - 0.06, 0.012);
const mapM = picture(scene, 1.8, 0.95, MP + 0.2, 0.9, 0.0, (g, W, H) => {
  g.fillStyle = '#7fb6d8'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8d9a8'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.5, 0); g.bezierCurveTo(W * 0.42, H * 0.3, W * 0.62, H * 0.45, W * 0.55, H * 0.62); g.bezierCurveTo(W * 0.5, H * 0.8, W * 0.35, H * 0.85, W * 0.3, H); g.lineTo(0, H); g.closePath(); g.fill(); g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.stroke();
  g.strokeStyle = '#b44a3a'; g.lineWidth = 12; g.beginPath(); g.moveTo(W * 0.66, H * 0.5); g.lineTo(W * 0.8, H * 0.7); g.moveTo(W * 0.8, H * 0.5); g.lineTo(W * 0.66, H * 0.7); g.stroke();
  g.strokeStyle = '#1e1428'; g.lineWidth = 12; g.strokeRect(0, 0, W, H); }, 300);
mapM.rotation.x = -1.05;
const folder = k.sign('CASO', 0.7, 0.45, { bg: '#d9b46a' }); folder.rotation.x = -1.2; folder.position.set(MP - 0.65, 0.83, 0.25); scene.add(folder);
const cerrado = k.sign('CERRADO', 0.9, 0.34, { bg: '#e0453a', fg: '#ffffff' }); cerrado.rotation.x = -1.2; cerrado.visible = false; scene.add(cerrado);
// pizarra con el dibujo de cada hipótesis
const BD = OX + 2.4;
block(scene, 0x5a3a22, BD - 0.05, BD + 0.05, 0, 1.0, -0.9, -1.0, 0.012); block(scene, 0x5a3a22, BD - 0.75, BD + 0.75, 0.95, 2.15, -1.0, -1.1, 0.025);
k.plane(scene, 0xf4f1e8, 1.3, 1.1, BD, 1.55, -0.94);
const iconDraw = {
  pirat: (g, W, H) => { g.fillStyle = '#15171c'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(W / 2, H * 0.4, 56, 0, 7); g.fill(); g.fillRect(W / 2 - 30, H * 0.5, 60, 40); g.fillStyle = '#15171c'; for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * 22, H * 0.38, 13, 0, 7); g.fill(); } g.fillRect(W / 2 - 24, H * 0.55, 48, 6); g.strokeStyle = '#f4f1e8'; g.lineWidth = 14; g.beginPath(); g.moveTo(40, H - 36); g.lineTo(W - 40, H - 8); g.moveTo(W - 40, H - 36); g.lineTo(40, H - 8); g.stroke(); },
  motin: (g, W, H) => { g.fillStyle = '#e9d29a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f2b98a'; g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.roundRect(W * 0.28, H * 0.42, W * 0.44, H * 0.4, 18); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(W * 0.28 + i * W * 0.11, H * 0.16, W * 0.1, H * 0.34, 12); g.fill(); g.stroke(); } g.beginPath(); g.roundRect(W * 0.16, H * 0.5, W * 0.18, H * 0.12, 10); g.fill(); g.stroke(); g.strokeStyle = '#c8443a'; g.lineWidth = 9; g.beginPath(); g.moveTo(W * 0.1, H * 0.12); g.lineTo(W * 0.2, H * 0.22); g.moveTo(W * 0.9, H * 0.12); g.lineTo(W * 0.8, H * 0.22); g.stroke(); },
  hura: (g, W, H) => { g.fillStyle = '#5a6a86'; g.fillRect(0, 0, W, H); g.fillStyle = '#c9d2e0'; for (const [x, y, r] of [[0.3, 0.32, 46], [0.5, 0.26, 58], [0.7, 0.34, 46], [0.5, 0.4, 50]]) { g.beginPath(); g.arc(W * x, H * y, r, 0, 7); g.fill(); } g.fillStyle = '#ffd23a'; g.strokeStyle = '#1e1428'; g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.55, H * 0.45); g.lineTo(W * 0.4, H * 0.68); g.lineTo(W * 0.5, H * 0.68); g.lineTo(W * 0.4, H * 0.95); g.lineTo(W * 0.66, H * 0.6); g.lineTo(W * 0.55, H * 0.6); g.closePath(); g.fill(); g.stroke(); },
  contra: (g, W, H) => { g.fillStyle = '#d8c08c'; g.fillRect(0, 0, W, H); g.fillStyle = '#9a5f2e'; g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.beginPath(); g.ellipse(W / 2, H * 0.52, W * 0.27, H * 0.38, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#15171c'; g.fillRect(W * 0.24, H * 0.3, W * 0.52, 10); g.fillRect(W * 0.24, H * 0.7, W * 0.52, 10); g.fillStyle = '#f4f1e8'; g.fillRect(W * 0.36, H * 0.44, W * 0.28, H * 0.16); g.fillStyle = '#15171c'; g.font = '800 22px Montserrat'; g.textAlign = 'center'; g.fillText('RON', W / 2, H * 0.57); },
};
const icons = Object.entries(iconDraw).map(([n, f]) => { const m = picture(scene, 0.95, 0.85, BD, 1.55, -0.9, f, 200); m.visible = false; return [n, m]; });

// =====================================================================================
// BOTELLA (x = 200): la playa del pescador
// =====================================================================================
surface(scene, sandTex(), 80, 14, BX + 6, 0.001, 3.0, true);
surface(scene, seaTex(), 80, 40, BX + 6, 0.0, -21.5, true);
for (const [x, y, s] of [[-4, 8, 1.6], [5, 9.2, 1.7], [12, 7.4, 1.4]]) k.cloud(BX + x, y, -24, s * 2);
k.birds([[BX, 7.5, 3], [BX, 6.4, 9]], -12);
const foam2 = Array.from({ length: 14 }, () => { const w = 0.6 + rnd() * 1.2; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.1), new THREE.MeshBasicMaterial({ color: 0xf2f8fc, transparent: true, opacity: 0.85, depthWrite: false })); m.rotation.x = -PI / 2; m.userData = { x0: -6 + rnd() * 18, z: -3.2 - rnd() * 1.6, ph: rnd() * 6 }; scene.add(m); return m; });
{ const lg = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.6, 8), flat(0x8a6a44)), 0.014); lg.rotation.z = PI / 2 - 0.15; lg.position.set(BX - 2.6, 0.12, -1.4); scene.add(lg); }
for (const [x, z, s] of [[2.3, -1.6, 0.4], [3.1, -1.9, 0.3], [-3.6, -1.2, 0.5]]) { const r = outlined(new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), flat(0x8a8f99)), 0.02); r.position.set(BX + x, s * 0.6, z); scene.add(r); }
const BTX = BX + 0.4;
const bottle = new THREE.Group(); scene.add(bottle);
{ const prof = [[0.001, 0], [0.16, 0], [0.17, 0.05], [0.17, 0.34], [0.1, 0.46], [0.06, 0.52], [0.06, 0.62], [0.001, 0.62]].map(p => new THREE.Vector2(p[0], p[1])); const b = outlined(new THREE.Mesh(new THREE.LatheGeometry(prof, 16), flat(0x9ad6b0)), 0.014); bottle.add(b); const cork = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8), flat(0xb08a52)), 0.01); cork.position.y = 0.64; bottle.add(cork); }
const note = k.sign('CAPTURADO', 0.62, 0.42, { bg: '#efe0b8' }); note.visible = false; scene.add(note);

// ---------------- personajes ----------------
const wrap = (o) => { const t = makeToon(o); const w = new THREE.Group(); scene.add(w); w.add(t.root); return { t, w }; };
const showW = (wr, x, y, z, s, p, t, kk = 0) => { wr.w.visible = true; wr.w.position.set(x, y, z); wr.w.scale.setScalar(s); wr.w.updateMatrixWorld(true); wr.t.root.visible = true; wr.t.pose(alive({ blink: blinkAt(t, kk * 0.7), look: V(0, 1.2, 6), ...p, x: 0, z: 0 }, t, kk)); };
const sail = (shirt, hair, extra = {}) => ({ shirt, hair, detail: ['stripes', 'belt'], trim: 0xf4f1e8, ...extra });
const SAILS = [[0x3b82c4, 0x6b4a2a], [0xc8553d, 0xe0b050], [0xe0a030, 0x23262d], [0x5f7a5a, 0xe0b050], [0x8a6bbf, 0x6b4a2a], [0x2f6b4f, 0x9aa0a8], [0xb5654a, 0x2b2118], [0x3f6ea8, 0xe0b050], [0xd9507a, 0x23262d], [0x7a8a3a, 0x6b4a2a], [0x4a5a8a, 0xc98a3a]].map(([s, h], i) => wrap(sail(s, h, { mustache: i % 3 === 0, hat: i % 4 === 1 ? { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 } : null })));
const COP1 = mk({ shirt: 0x2f4a8a, hair: 0x6b4a2a, hat: { type: 'kepi', color: 0x1b2440 }, detail: ['buttons', 'badge', 'belt'] });
const COP2 = mk({ shirt: 0x3a6fa0, hair: 0x23262d, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['buttons', 'badge', 'belt'] });
const KEEP = mk({ shirt: 0x23405a, hair: 0x9aa0a8, hat: { type: 'boater', color: 0xe8d08a, band: 0x23405a }, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xf4f1e8 });
const INV1 = mk({ shirt: 0x4a4f5e, hair: 0x2b2118, hat: { type: 'fedora', color: 0x3a3f4d, band: 0x8f2433 }, detail: ['collar', 'tie', 'buttons'] });
const INV2 = mk({ shirt: 0x6a5a48, hair: 0x23262d, hat: { type: 'bowler', color: 0x2b2f3a, band: 0x15171c }, mustache: true, detail: ['collar', 'tie', 'buttons'] });
const INV3 = mk({ shirt: 0x3a4a62, hair: 0xc98a3a, detail: ['collar', 'tie', 'buttons'] });
const FISH = mk({ shirt: 0x8a6a3a, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xe8d08a, band: 0x8a5a30 }, mustache: true, detail: ['belt', 'collar'], trim: 0xf4f1e8 });
const toons = [COP1, COP2, KEEP, INV1, INV2, INV3, FISH];
const puffC = Array.from({ length: 14 }, () => k.puffs(4));

// ---------------- agenda ----------------
const vanish = Array.from({ length: 11 }, (_, i) => T.esf - 0.05 + 0.1 * i);
const ROWS = [[CRX - 0.9, 1.3, 0], [CRX - 0.3, 1.3, 0], [CRX + 0.3, 1.3, 0], [CRX + 0.9, 1.3, 0], [CRX - 0.6, 0.55, 0.28], [CRX, 0.55, 0.28], [CRX + 0.6, 0.55, 0.28], [CRX - 0.9, -0.2, 0.56], [CRX - 0.3, -0.2, 0.56], [CRX + 0.3, -0.2, 0.56], [CRX + 0.9, -0.2, 0.56]];
const S = {
  deck0: [0, 2.0], shout: [T.antes - 0.05, T.guarda - 0.1], keep1: [T.guarda - 0.1, c[3] + 2.65],
  milling: [c[3] + 2.65, c[4]], rescue: [c[4], T.bitac - 0.1], cab: [T.bitac - 0.1, c[6] - 0.05],
  shore: [c[6] - 0.05, c[7] - 0.05], office1: [c[7] - 0.05, c[8] - 0.05], bottle: [c[8] - 0.05, c[9] - 0.05], office2: [c[9] - 0.05, c[10] - 0.05], deckE: [c[10] - 0.05, END + 5],
};
const inS = (t, n) => t >= S[n][0] && t < S[n][1];
const MILL = [[DX + 3.0, 0.7], [DX + 3.8, -0.3], [DX + 4.6, 0.7]];
const crewGone = c[4] + 0.1;

function frame(t) {
  toons.forEach(x => { x.root.visible = false; }); SAILS.forEach(x => { x.w.visible = false; });
  qM.concat(bang, waves).forEach(m => { m.visible = false; });
  stairs.forEach(m => { m.visible = t >= T.once1 - 0.12 && t < vanish[10] + 0.15; });
  megaphone.visible = false; steam.forEach(m => { m.visible = false; }); note.visible = false; cerrado.visible = false;
  icons.forEach(([, m]) => { m.visible = false; });
  // ---- movimiento de fondo ----
  sailsB.forEach((g, i) => { g.rotation.z = 0.015 * Math.sin(t * 1.9 + i * 1.7); g.scale.x = 1 + 0.02 * Math.sin(t * 2.3 + i); });
  foam.forEach(m => { const d = m.userData; m.position.set(SX + d.x0, 0.02, d.z + 0.35 * Math.sin(t * 0.9 + d.ph)); m.material.opacity = 0.55 + 0.3 * Math.sin(t * 0.9 + d.ph); });
  foam2.forEach(m => { const d = m.userData; m.position.set(BX + d.x0, 0.02, d.z + 0.35 * Math.sin(t * 0.9 + d.ph)); m.material.opacity = 0.55 + 0.3 * Math.sin(t * 0.9 + d.ph); });
  ship.position.y = 0.02 * Math.sin(t * 1.1);
  ropesD.forEach((g, i) => { g.rotation.z = 0.12 * Math.sin(t * 1.8 + i * 2); });
  bottle.position.set(BTX, 0.12, 0.3); bottle.rotation.z = 1.35 + 0.03 * Math.sin(t * 1.5); bottle.rotation.y = 0.5;

  // ======== CUADRO 0: los dos guardacostas en la cubierta, mirando a todos lados ========
  if (inS(t, 'deck0')) {
    const lookA = V(DX - 0.55 + 2.4 * Math.sin(t * 2.6), 1.5 + 0.3 * Math.sin(t * 1.7), 3.2), lookB = V(DX + 0.55 + 2.4 * Math.sin(t * 2.1 + 2), 1.4 + 0.5 * Math.sin(t * 1.9), 3.2);
    COP1.root.visible = COP2.root.visible = true;
    COP1.pose(alive({ x: DX - 0.55, z: 0.3, face: 0.35, look: lookA, handR: talk(t, DX - 0.55, 0.3, 1, 1), wR: 0.5, handL: V(DX - 0.9, 1.1, 0.5), wL: 0.5, blink: blinkAt(t, 0.3), ...moodAt(t, [[0, 'surprised'], [1.2, 'worried'], [2.6, 'surprised']]) }, t, 1));
    COP2.pose(alive({ x: DX + 0.55, z: 0.3, face: -0.35, look: lookB, handL: V(DX + 0.9, 1.0 + 0.2 * Math.sin(t * 3), 0.5), wL: 0.7, blink: blinkAt(t, 1.1), ...moodAt(t, [[0, 'surprised'], [1.4, 'worried']]) }, t, 2));
    COP1.head.getWorldPosition(heads.a); COP2.head.getWorldPosition(heads.b);
    G(qM[0], heads.a, -0.62, 0.3, popIn(t, 0.7, S.deck0[1]) * 0.75, 0.1 * Math.sin(t * 6));
    G(bang[0], heads.b, 0.62, 0.3, popIn(t, 0.2, S.deck0[1]) * 0.75, 0.1 * Math.sin(t * 7));
  }
  // ======== PLAYA: la goleta vacía y la fila de once que se esfuma ========
  if (t >= 2.0 && t < T.once1 - 0.12) G(qM[1], V(SX + 0.3, 1.8, -1.6), 0, 0, popIn(t, 2.5, 3.9) * 1.4, 0.1 * Math.sin(t * 6));
  if (t >= T.once1 - 0.12 && t < S.shout[0]) {
    const appear = (i) => back(lin(t, T.once1 - 0.12 + i * 0.03, T.once1 + 0.2 + i * 0.03));
    SAILS.forEach((wr, i) => {
      const [x, z, y] = ROWS[i];
      if (t < vanish[i]) showW(wr, x, y, z, 0.9 * Math.max(appear(i), 0.01), { face: 0, mood: t < T.esf - 0.15 ? 'worried' : 'surprised', look: V(CRX, 1.0, 6) }, t, i + 3);
      puffC[i](t, vanish[i], x, z + 0.2, 1, y + 0.45);
    });
    if (t > vanish[10] + 0.2) G(qM[2], V(CRX, 1.3 + 0.07 * Math.sin(t * 5), 0.6), 0, 0, popIn(t, vanish[10] + 0.2, S.shout[0]) * 2.0, 0.1 * Math.sin(t * 6));
  }
  // ======== CUBIERTA: el grito ========
  if (inS(t, 'shout')) {
    const sx = DX + 0.2, u = prog(t, S.shout[0] + 0.15, S.shout[0] + 0.5), say = Math.max(0, Math.sin(t * 11));
    showW(SAILS[0], sx, 0, 0.5, 1.0, { face: -0.5, handR: V(sx - 0.55, 1.4 + 0.04 * say, 0.75), wR: u, handL: V(sx + 0.2, 1.0, 0.7), wL: 0.5, look: V(sx - 2, 1.4, 4.4), mood: say > 0.4 ? 'surprised' : 'effort', mood2: say > 0.4 ? 'effort' : 'surprised', mix: 1 }, t, 1);
    megaphone.visible = true; megaphone.position.set(sx - 0.55, 1.4 + 0.04 * say, 0.75); megaphone.rotation.set(0, 0.35, 0.1);
    showW(SAILS[1], DX + 1.0, 0, -1.2, 0.95, { face: -0.3, look: toCam(DX + 1, 1.4), handL: talk(t, 0, 0, -1, 2), wL: 0.7, ...moodAt(t, [[0, 'neutral'], [S.shout[0] + 0.8, 'worried']]) }, t, 2);
    SAILS[0].t.head.getWorldPosition(heads.s);
    for (let i = 0; i < 3; i++) G(waves[i], V(sx - 1.0 - 0.28 * i, 1.45 + 0.05 * i, 0.9), 0, 0, popIn(t, S.shout[0] + 0.4 + 0.18 * i, S.shout[1]) * (0.7 + 0.35 * i), 0);
    G(bang[0], heads.s, 0.55, 0.45, popIn(t, S.shout[0] + 0.3, S.shout[1]) * 0.8, 0.1 * Math.sin(t * 7));
  }
  // ======== BUQUE FARO: el guardián escucha ========
  if (inS(t, 'keep1')) {
    const ear = win(t, T.mega - 0.2, T.anclas + 0.9, 0.2), puz = prog(t, T.algo - 0.05, T.algo + 0.4), tilt = 0.12 * Math.sin(t * 4) * win(t, T.ofic - 0.2, T.ofic + 1.0, 0.2);
    KEEP.root.visible = true;
    KEEP.pose(alive({ x: LX, z: 0.3, face: 0.35, look: t < T.algo ? V(LX - 2.8, 1.5, 4.0) : toCam(LX, 1.5), lean: 0.12 * ear, tilt: tilt + 0.05, handR: V(LX + 0.34, 1.44, 0.34), wR: ear * (1 - puz), handL: puz > 0.3 ? V(LX - 0.28, 1.45, 0.35) : undefined, wL: puz, blink: blinkAt(t, 0.4), ...moodAt(t, [[0, 'neutral'], [T.mega - 0.1, 'surprised'], [T.algo, 'worried'], [T.ofic, 'neutral']]) }, t, 4));
    KEEP.head.getWorldPosition(heads.kp);
    G(bang[1], heads.kp, 0.62, 0.32, popIn(t, T.mega, T.algo - 0.1) * 0.8, 0.1 * Math.sin(t * 7));
    G(qM[0], heads.kp, -0.62, 0.32, popIn(t, T.algo + 0.25, T.ofic - 0.1) * 0.8, 0.1 * Math.sin(t * 6)); G(qM[1], heads.kp, -0.62, 0.32, popIn(t, T.ofic + 0.1, S.keep1[1]) * 0.8, 0.1 * Math.sin(t * 6 + 1));
  }
  // ======== CUBIERTA: la tripulación da vueltas; después llegan los guardacostas ========
  if (inS(t, 'milling') || inS(t, 'rescue')) {
    if (t < crewGone) {
      MILL.forEach(([bx, bz], i) => {
        const ph = i * 2.1, xx = bx + 0.2 * Math.sin(0.8 * t + ph), zz = bz + 0.2 * Math.sin(0.55 * t + ph * 1.3), d = Math.cos(0.8 * t + ph);
        showW(SAILS[3 + i], xx, 0, zz, 1.0, { face: d > 0 ? 0.9 : -0.9, walk: 1, phase: t * 1.1 + i * 0.3, look: toCam(xx, 1.4), ...moodAt(t, [[0, 'neutral'], [T.tripu + 0.3 + 0.12 * i, 'angry']]) }, t, 5 + i);
      });
    }
    MILL.forEach(([bx, bz], i) => { const tg = crewGone - 0.05 + 0.08 * i; puffC[11 + i](t, tg, bx, bz + 0.2, 1, 0.5); });
    if (t >= c[4] - 0.001) {
      COP1.root.visible = COP2.root.visible = true;
      const a1 = go(t, c[4] + 0.1, c[4] + 1.4, DAV - 1.9, DAV - 1.0, 0.46), a2 = go(t, c[4] + 0.15, c[4] + 1.5, DAV - 1.4, DAV + 0.2, 0.46);
      const arr1 = t > c[4] + 1.6, arr2 = t > T.faltan - 0.3;
      const p1 = a1, p2 = a2;
      COP1.pose(alive({ ...p1, z: 0.4, ...(arr1 || arr2 ? { face: 0.5, walk: 0, squash: breathe(t) } : {}), look: toCam(p1.x, 1.4), handR: arr2 ? V(DAV - 0.2, 1.2 + 0.1 * Math.sin(t * 6), 0.9) : undefined, wR: arr2 ? 1 : 0, blink: blinkAt(t, 0.3), ...moodAt(t, [[0, 'neutral'], [T.nadie3 - 0.1, 'surprised'], [T.botes, 'worried']]) }, t, 1));
      COP2.pose(alive({ ...p2, z: 0.6, ...(arr1 || arr2 ? { face: -0.35, walk: 0, squash: breathe(t, 2) } : {}), look: toCam(p2.x, 1.4), handL: arr2 ? V(DAV + 0.6, 1.2, 0.9) : undefined, wL: arr2 ? 1 : 0, blink: blinkAt(t, 1.1), ...moodAt(t, [[0, 'neutral'], [T.nadie3, 'surprised']]) }, t, 2));
      COP1.head.getWorldPosition(heads.a); COP2.head.getWorldPosition(heads.b);
      G(bang[2], heads.b, 0.62, 0.32, popIn(t, T.nadie3, T.botes - 0.1) * 0.8, 0.1 * Math.sin(t * 7)); G(qM[2], heads.a, -0.62, 0.32, popIn(t, T.botes + 0.1, S.rescue[1]) * 0.8, 0.1 * Math.sin(t * 6));
    }
  }
  // ======== CAMAROTE: faltan bitácora e instrumentos; después, la comida ========
  if (inS(t, 'cab')) {
    const t0 = c[5] - 0.9, zc = (z0) => lerp(z0, -1.0, prog(t, c[5] + 0.0, c[5] + 0.8));
    COP1.root.visible = COP2.root.visible = true;
    const w1 = go(t, t0, c[5] + 0.5, INS - 0.6, TB - 0.55, 0.46), w2 = go(t, t0 + 0.2, c[5] + 0.6, INS + 0.6, TB + 0.55, 0.46);
    const mv = t > t0, mv2 = t > t0 + 0.2, d1 = t > c[5] + 0.6;
    COP1.pose(alive({ y: hop(t, T.raro + 0.2, 0.12) + hop(t, T.comida + 0.3, 0.1), ...(mv ? { ...w1, z: zc(0.5) } : { x: INS - 0.6, z: 0.5, face: 0.4 }), ...(d1 ? { face: 0.35, walk: 0 } : {}), look: !mv ? V(INS, 1.5, 1.8) : toCam(TB, 1.4), handR: !mv ? V(INS - 0.3, 1.5, 0.6) : undefined, wR: !mv ? win(t, T.bitac - 0.1, t0, 0.2) : 0, blink: blinkAt(t, 0.3), ...moodAt(t, [[0, 'worried'], [T.instr, 'surprised'], [c[5] + 0.4, 'worried']]) }, t, 1));
    COP2.pose(alive({ y: hop(t, T.cocina, 0.12) + hop(t, T.sentar, 0.1), lean: 0.12 * Math.sin(t * 5) * win(t, T.comida, T.sentar + 1, 0.2), ...(mv2 ? { ...w2, z: zc(0.7) } : { x: INS + 0.6, z: 0.7, face: -0.4 }), ...(d1 ? { face: -0.35, walk: 0 } : {}), look: !mv2 ? V(INS, 1.5, 2.0) : toCam(TB, 1.4), handL: !mv2 ? talk(t, INS + 0.6, 0.7, -1, 3) : undefined, wL: !mv2 ? 0.8 : 0, blink: blinkAt(t, 1.1), ...moodAt(t, [[0, 'neutral'], [T.instr - 0.1, 'worried'], [T.raro, 'surprised'], [T.comida + 0.4, 'worried']]) }, t, 2));
    COP1.head.getWorldPosition(heads.a); COP2.head.getWorldPosition(heads.b);
    G(qM[0], heads.a, -0.62, 0.32, popIn(t, T.bitac + 0.2, t0) * 0.75, 0.1 * Math.sin(t * 6));
    G(bang[0], heads.b, 0.62, 0.32, popIn(t, T.raro + 0.4, T.comida) * 0.8, 0.1 * Math.sin(t * 7)); G(qM[1], heads.b, 0.62, 0.32, popIn(t, T.comida + 0.5, S.cab[1]) * 0.75, 0.1 * Math.sin(t * 6 + 1));
    steam.forEach((m, i) => { const u = ((t * 0.6 + i / 8) % 1), over = i < 4; m.visible = t > c[5] - 0.2; m.position.set((over ? STV - 0.3 : TB + (i - 5) * 0.7) + 0.06 * Math.sin(t * 3 + i), (over ? 1.55 : 1.0) + 0.4 * u, over ? -1.6 : -0.15); m.scale.setScalar(0.45 + 0.6 * u); m.material.opacity = 0.5 * (1 - u); });
  }
  // ======== ORILLA: no hay rastro ========
  if (inS(t, 'shore')) {
    const hx = SX + 16, sw = Math.sin(t * 1.6);
    COP1.root.visible = COP2.root.visible = true;
    COP1.pose(alive({ x: hx - 0.55, z: 0.4, face: 0.4, look: V(hx - 0.8 + 2.4 * sw, 1.5, 3.2), handR: V(hx - 0.3, 1.78, 0.62), wR: 1, handL: V(hx - 0.85, 1.05, 0.5), wL: 0.4, blink: blinkAt(t, 0.3), ...moodAt(t, [[0, 'surprised'], [T.jamas + 0.4, 'worried']]) }, t, 1));
    COP2.pose(alive({ x: hx + 0.55, z: 0.2, face: -0.45, look: V(hx + 0.8 + 2.4 * sw, 1.5, 3.2), handL: V(hx + 0.3, 1.78, 0.42), wL: 1, handR: V(hx + 0.85, 1.0, 0.4), wR: 0.4, blink: blinkAt(t, 1.1), ...moodAt(t, [[0, 'surprised'], [T.rastro, 'worried']]) }, t, 2));
    COP1.head.getWorldPosition(heads.a); COP2.head.getWorldPosition(heads.b);
    G(qM[0], heads.a, -0.62, 0.32, popIn(t, T.jamas, T.uno - 0.1) * 0.8, 0.1 * Math.sin(t * 6)); G(qM[1], heads.b, 0.62, 0.32, popIn(t, T.uno + 0.05, S.shore[1]) * 0.8, 0.1 * Math.sin(t * 6 + 1));
  }
  // ======== OFICINA: la investigación y el caso cerrado ========
  if (inS(t, 'office1') || inS(t, 'office2')) {
    const o1 = inS(t, 'office1'), pc = [T.pirat, T.motin, T.huracan, T.contra];
    const idx = o1 ? (t < T.pirat ? -1 : t < T.motin ? 0 : t < T.huracan ? 1 : t < T.contra ? 2 : 3) : -1;
    const shrug = prog(t, T.nada + 0.1, T.nada + 0.45);
    INV1.root.visible = INV2.root.visible = INV3.root.visible = true;
    INV1.pose(alive({ y: hop(t, T.gob + 0.3, 0.1) + hop(t, T.motin + 0.2, 0.1) + hop(t, T.contra + 0.2, 0.1), x: MP - 0.6, z: -0.9, face: 0.3, look: o1 ? V(MP, 0.9, 1.0) : toCam(MP - 0.6, 1.4), handR: V(MP - 0.3, 0.95, 0.1), wR: o1 ? 0.8 : 0.3, handL: o1 ? undefined : V(MP - 0.95, 1.25 + 0.2 * shrug, 0.4), wL: o1 ? 0 : shrug, lean: o1 ? 0.2 : 0, blink: blinkAt(t, 0.3), ...(o1 ? moodAt(t, [[0, 'neutral'], [T.pirat, 'worried']]) : moodAt(t, [[0, 'worried'], [T.nada + 0.3, 'neutral']])) }, t, 1));
    INV2.pose(alive({ y: hop(t, T.pirat, 0.1) + hop(t, T.motin, 0.1) + hop(t, T.huracan, 0.1) + hop(t, T.contra, 0.1) + hop(t, T.nada, 0.1), x: MP + 0.5, z: -0.9, face: -0.3, look: o1 ? V(MP + 1.6, 1.3, 1.0) : toCam(MP + 0.5, 1.4), handL: V(MP + 0.25, 0.98, 0.05), wL: 0.8, handR: o1 ? undefined : V(MP + 0.85, 1.2 + 0.2 * shrug, 0.4), wR: o1 ? 0 : shrug, blink: blinkAt(t, 0.8), ...(o1 ? moodAt(t, [[0, 'neutral'], [T.pirat, 'surprised']]) : moodAt(t, [[0, 'worried'], [T.nada + 0.3, 'neutral']])) }, t, 2));
    const pt = o1 ? 0.5 + 0.5 * Math.sin(t * 5) : 0;
    INV3.pose(alive({ x: BD - 1.0, z: -0.4, face: 0.55, look: toCam(BD - 1.0, 1.45), handR: V(BD - 0.55, 1.6 + 0.05 * pt, -0.3), wR: o1 ? 1 : 0.2, handL: talk(t, BD - 1.0, -0.4, -1, 5), wL: 0.7, blink: blinkAt(t, 1.4), ...(o1 ? moodAt(t, [[0, 'neutral'], [T.pirat - 0.1, 'effort']]) : moodAt(t, [[0, 'worried']])) }, t, 3));
    icons.forEach(([, m], i) => { if (i === idx) { m.visible = true; m.scale.setScalar(Math.max(back(lin(t, pc[i] - 0.05, pc[i] + 0.25)), 0.01)); } });
    INV1.head.getWorldPosition(heads.i1); INV2.head.getWorldPosition(heads.i2); INV3.head.getWorldPosition(heads.i3);
    if (o1) { G(qM[0], heads.i1, -0.62, 0.32, popIn(t, T.gob + 0.3, T.pirat) * 0.75, 0.1 * Math.sin(t * 6)); G(bang[0], heads.i3, -0.62, 0.32, popIn(t, T.huracan, T.contra - 0.1) * 0.6, 0.1 * Math.sin(t * 7)); }
    else { G(qM[1], heads.i1, -0.62, 0.32, popIn(t, T.nada + 0.3, T.caso - 0.1) * 0.8, 0.1 * Math.sin(t * 6)); G(qM[2], heads.i2, 0.62, 0.32, popIn(t, T.nada + 0.45, T.caso - 0.1) * 0.8, 0.1 * Math.sin(t * 6 + 1)); }
    if (!o1 && t >= T.cerro - 0.15) { cerrado.visible = true; cerrado.position.set(MP - 0.4, 0.86 + 0.5 * (1 - back(lin(t, T.cerro - 0.15, T.cerro + 0.15))), 0.3); }
  }
  // ======== BOTELLA ========
  if (inS(t, 'bottle')) {
    const FX = BTX - 0.6, wkT = go(t, S.bottle[0], S.bottle[0] + 1.3, FX - 3.2, FX, 0.46), found = t > S.bottle[0] + 1.35;
    const crouch = found ? win(t, T.botella + 0.3, T.mensaje - 0.4, 0.25) : 0, read = prog(t, T.mensaje - 0.3, T.mensaje + 0.2), lie = prog(t, T.pesc - 0.1, T.pesc + 0.3);
    FISH.root.visible = true;
    FISH.pose(alive({ ...(found ? { x: FX, face: 0.6 + 0.2 * lie, squash: breathe(t) } : wkT), z: 0.5, crouch: 0.55 * crouch, lean: 0.25 * crouch, look: found ? (read > 0.5 ? toCam(FX, 1.4) : V(BTX, 0.2, 0.6)) : V(BTX, 0.3, 2.0),
      handR: found ? (read > 0.05 ? V(FX + 0.3, 1.0, 0.95) : V(BTX - 0.35, 0.3 + 0.7 * (1 - crouch), 0.6)) : undefined, wR: found ? 1 : 0, handL: read > 0.05 ? V(FX + 0.65, 1.0, 0.95) : (lie > 0 ? V(FX - 0.45, 1.15, 0.5) : undefined), wL: read > 0.05 ? 1 : 0,
      blink: blinkAt(t, 0.7), ...moodAt(t, [[0, 'happy'], [T.mensaje - 0.1, 'surprised'], [T.capt, 'worried'], [T.pesc, 'sly']]) }, t, 1));
    FISH.head.getWorldPosition(heads.fi);
    if (read > 0.05 && t < T.pesc + 0.1) { note.visible = true; note.position.set(FX + 0.36, 1.0, 0.98); note.rotation.set(-0.2, -0.2, 0.03 * Math.sin(t * 3)); note.scale.setScalar(Math.max(read, 0.01) * 0.62); }
    G(bang[0], heads.fi, 0.62, 0.32, popIn(t, T.capt - 0.1, T.pesc - 0.1) * 0.8, 0.1 * Math.sin(t * 7));
    G(qM[0], heads.fi, 0.62, 0.32, popIn(t, T.pesc + 0.3, S.bottle[1]) * 0.0, 0);
  }
  // ======== FINAL: otra vez los dos guardacostas en la cubierta ========
  if (inS(t, 'deckE')) {
    const lookA = V(DX - 0.55 + 3.0 * Math.sin(t * 0.9), 1.5, 3.2), lookB = V(DX + 0.55 + 3.0 * Math.sin(t * 0.9 + 1), 1.5, 3.2);
    COP1.root.visible = COP2.root.visible = true;
    COP1.pose(alive({ x: DX - 0.55, z: 0.3, face: 0.35, look: lookA, handR: talk(t, DX - 0.55, 0.3, 1, 1), wR: 0.4, blink: blinkAt(t, 0.3), ...moodAt(t, [[0, 'worried'], [T.fueron, 'surprised']]) }, t, 1));
    COP2.pose(alive({ x: DX + 0.55, z: 0.3, face: -0.35, look: lookB, handL: V(DX + 0.9, 1.1 + 0.15 * Math.sin(t * 2), 0.5), wL: 0.5, blink: blinkAt(t, 1.1), ...moodAt(t, [[0, 'worried'], [T.fueron, 'surprised']]) }, t, 2));
    COP1.head.getWorldPosition(heads.a); COP2.head.getWorldPosition(heads.b);
    G(qM[0], heads.a, -0.62, 0.32, popIn(t, T.pregunta, END + 5) * 0.8, 0.1 * Math.sin(t * 6)); G(qM[1], heads.b, 0.62, 0.32, popIn(t, T.fueron, END + 5) * 0.8, 0.1 * Math.sin(t * 6 + 1));
  }
}

// ---------------- cámara ----------------
k.shots([
  // CUBIERTA: cuadro 0, los dos guardacostas mirando a todos lados (el barco vacío)
  { t: 0, pos: [DX, 1.45, 5.4], look: [DX, 1.25, 0] },
  { t: 1.35, pos: [DX - 0.4, 1.55, 3.4], look: [DX - 0.5, 1.5, 0] },
  // PLAYA: la goleta encallada, sin nadie; la fila de once se esfuma
  { t: 2.0, pos: [SX + 0.2, 2.0, 13.2], look: [SX + 0.2, 1.9, -2], cut: true },
  { t: 3.1, pos: [SX + 0.2, 1.8, 10.5], look: [SX + 0.2, 1.8, -2] },
  { t: T.once1 - 0.12, pos: [CRX, 1.3, 9.4], look: [CRX, 1.25, 0.4], glide: true },
  { t: T.esf + 0.1, pos: [CRX, 0.7, 8.6], look: [CRX, 1.5, 0.3] },
  { t: T.nadie2 - 0.2, pos: [SX + 0.4, 1.8, 12.5], look: [SX + 0.4, 1.7, -1.5] },
  // CUBIERTA: el grito
  { t: T.antes - 0.05, pos: [DX + 0.2, 1.5, 6.4], look: [DX + 0.2, 1.35, 0], cut: true },
  { t: T.antes + 0.6, pos: [DX + 0.0, 1.55, 4.4], look: [DX + 0.0, 1.5, 0.3] },
  // BUQUE FARO: el guardián escucha
  { t: T.guarda - 0.1, pos: [LX + 0.1, 1.45, 5.6], look: [LX + 0.1, 1.35, 0], cut: true },
  { t: T.mega - 0.25, pos: [LX + 0.05, 1.55, 3.6], look: [LX + 0.05, 1.5, 0] },
  { t: T.anclas + 0.2, pos: [LX - 0.3, 1.3, 5.0], look: [LX - 0.1, 1.55, 0] },
  { t: T.algo - 0.1, pos: [LX + 0.1, 1.5, 3.4], look: [LX + 0.1, 1.5, 0] },
  { t: T.ofic - 0.1, pos: [LX - 0.2, 1.3, 4.6], look: [LX, 1.55, 0] },
  // CUBIERTA: la tripulación da vueltas por la popa
  { t: c[3] + 2.65, pos: [DX + 3.8, 1.5, 7.9], look: [DX + 3.8, 1.3, 0], cut: true },
  { t: T.popa - 0.2, pos: [DX + 3.8, 1.4, 6.9], look: [DX + 3.8, 1.3, 0.2] },
  // los guardacostas suben: no hay nadie
  { t: c[4], pos: [DAV - 0.5, 1.7, 8.8], look: [DAV - 0.5, 1.35, 0] },
  { t: c[4] + 1.7, pos: [DAV - 0.4, 1.5, 5.8], look: [DAV - 0.4, 1.4, 0.4] },
  { t: T.faltan - 0.1, pos: [DAV - 0.4, 1.7, 7.2], look: [DAV - 0.4, 1.5, 0.2] },
  // CAMAROTE
  { t: T.bitac - 0.1, pos: [INS, 1.6, 6.4], look: [INS, 1.5, 0], cut: true },
  { t: T.instr - 0.2, pos: [INS, 1.5, 5.4], look: [INS, 1.45, 0] },
  { t: c[5] + 0.05, pos: [TB, 1.5, 5.8], look: [TB, 1.3, 0], glide: true },
  { t: T.raro - 0.2, pos: [TB, 1.5, 5.3], look: [TB, 1.4, -0.3] },
  { t: T.cocina - 0.1, pos: [STV - 0.9, 1.6, 5.0], look: [STV - 0.9, 1.3, -1.0] },
  { t: T.comida - 0.1, pos: [TB, 1.3, 4.6], look: [TB, 1.0, -0.1] },
  { t: T.comida + 0.5, pos: [TB + 0.5, 1.5, 5.2], look: [TB + 0.5, 1.3, -0.8] },
  { t: T.sentar - 0.15, pos: [TB, 1.55, 5.6], look: [TB, 1.3, 0.2] },
  // ORILLA: ni rastro
  { t: c[6] - 0.05, pos: [SX + 16.0, 1.55, 6.6], look: [SX + 16.0, 1.4, 0], cut: true },
  { t: T.jamas - 0.1, pos: [SX + 15.5, 1.65, 3.8], look: [SX + 15.5, 1.5, 0] },
  { t: T.rastro - 0.2, pos: [SX + 16.0, 1.9, 9.0], look: [SX + 16.0, 1.5, -2] },
  { t: T.uno - 0.1, pos: [SX + 16.6, 1.6, 3.8], look: [SX + 16.6, 1.5, 0] },
  // OFICINA
  { t: c[7] - 0.05, pos: [OX + 1.0, 1.6, 10.2], look: [OX + 1.0, 1.3, -0.5], cut: true },
  { t: T.gob + 0.2, pos: [MP, 1.5, 6.0], look: [MP, 1.3, -0.6] },
  { t: T.gob + 0.7, pos: [MP + 0.1, 1.4, 6.6], look: [MP + 0.1, 1.15, -0.4] },
  { t: T.pirat - 0.2, pos: [BD - 0.4, 1.55, 5.6], look: [BD - 0.4, 1.5, -0.5] },
  { t: T.motin - 0.15, pos: [BD - 0.4, 1.6, 4.9], look: [BD - 0.4, 1.55, -0.5] },
  { t: T.huracan - 0.15, pos: [BD - 0.4, 1.4, 5.8], look: [BD - 0.4, 1.5, -0.5] },
  { t: T.contra - 0.15, pos: [BD - 0.4, 1.0, 5.2], look: [BD - 0.4, 1.5, -0.5] },
  // BOTELLA
  { t: c[8] - 0.05, pos: [BX - 0.1, 1.5, 7.4], look: [BX - 0.1, 1.1, 0.4], cut: true },
  { t: T.botella + 0.35, pos: [BX - 0.1, 1.0, 5.0], look: [BX - 0.1, 0.7, 0.5] },
  { t: T.mensaje - 0.2, pos: [BX + 0.05, 1.45, 4.0], look: [BX + 0.05, 1.3, 0.8] },
  { t: T.capt - 0.1, pos: [BX + 0.05, 1.5, 5.0], look: [BX + 0.05, 1.35, 0.8] },
  { t: T.pesc - 0.1, pos: [BX - 0.1, 1.55, 4.0], look: [BX - 0.1, 1.45, 0.8] },
  // OFICINA: sin respuesta
  { t: c[9] - 0.05, pos: [MP, 1.55, 6.2], look: [MP, 1.4, -0.9], cut: true },
  { t: c[9] + 0.6, pos: [MP - 0.5, 1.45, 4.8], look: [MP - 0.5, 1.3, -0.6] },
  { t: T.probar - 0.1, pos: [MP, 1.5, 7.2], look: [MP, 1.3, -0.5] },
  { t: T.caso - 0.1, pos: [MP - 0.1, 1.2, 5.4], look: [MP - 0.1, 0.95, 0] },
  // CUBIERTA: cierra como abre
  { t: c[10] - 0.05, pos: [DX, 1.45, 5.4], look: [DX, 1.25, 0], cut: true },
  { t: T.barco - 0.1, pos: [DX, 1.45, 5.8], look: [DX, 1.3, 0] },
  { t: T.pregunta - 0.2, pos: [DX - 0.4, 1.5, 3.4], look: [DX - 0.4, 1.5, 0] },
], { sway: 0.04, push: 0.11, move: 0.28 });

// ---------------- carteles ----------------
const Tg = (text, from, to, big = true, extra = {}) => tag({ text, big, off: BIG, from, to, ...extra });
Tg('Cabo Hatteras, 1921', -0.5, 1.95);
Tg('Velas puestas', 2.05, T.nadie1 - 0.05);
Tg('¡Sin nadie a bordo!', T.nadie1, T.once1 - 0.15);
Tg('11 tripulantes', T.once1 - 0.1, T.nadie2 - 0.4);
Tg('¿Adónde?', T.nadie2 - 0.3, T.antes - 0.1);
Tg('Días antes…', T.antes - 0.05, T.guarda - 0.15);
Tg('Cape Lookout', T.guarda - 0.05, T.mega + 0.3);
Tg('¡Sin anclas!', T.mega + 0.45, T.algo - 0.1);
Tg('Algo no cuadra', T.algo - 0.05, T.ofic - 0.1);
Tg('Ningún oficial', T.ofic - 0.05, c[3] + 2.6);
Tg('Dan vueltas', c[3] + 2.7, c[4] - 0.1);
Tg('Barco vacío', c[4], T.faltan - 0.1);
Tg('Sin botes', T.faltan - 0.05, T.bitac - 0.15);
Tg('Sin bitácora', T.bitac - 0.1, T.instr - 0.15);
Tg('Sin instrumentos', T.instr - 0.1, c[5] - 0.05);
Tg('Lo más raro…', c[5] + 0.05, T.cocina - 0.1);
Tg('Comida preparada', T.cocina - 0.05, c[6] - 0.1);
Tg('Once desaparecidos', c[6] + 0.45, T.rastro - 0.15);
Tg('Ni rastro', T.rastro - 0.1, T.uno - 0.15);
Tg('Ni uno solo', T.uno - 0.1, c[7] - 0.05);
Tg('EE. UU. investiga', c[7] + 0.05, T.pirat - 0.1);
Tg('Piratas', T.pirat - 0.1, T.motin - 0.1);
Tg('Motín', T.motin - 0.05, T.huracan - 0.1);
Tg('Huracán', T.huracan - 0.05, T.contra - 0.1);
Tg('Contrabando', T.contra - 0.05, c[8] - 0.05);
Tg('Una botella', c[8] + 0.05, T.mensaje - 0.15);
Tg('El mensaje decía…', T.mensaje - 0.1, T.pesc - 0.15);
Tg('Lo admitió: falso', T.pesc - 0.1, c[9] - 0.05);
Tg('Sin pruebas', c[9] + 0.05, T.caso - 0.1);
Tg('Caso cerrado', T.caso - 0.05, c[10] - 0.05);
Tg('Hasta hoy…', c[10], T.pregunta - 0.15);
Tg('¿Adónde fueron?', T.pregunta - 0.1, END + 1);

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
for (let i = 0; i < 11; i++) sfx(vanish[i], 'puff', 0.35);
for (let i = 0; i < 3; i++) sfx(crewGone - 0.05 + 0.08 * i, 'puff', 0.3);
sfx(T.mega, 'thud', 0.35);
sfx(T.faltan, 'clang', 0.3);
sfx(T.cocina, 'hiss', 0.35);
sfx(c[6] + 0.45, 'riser_to', 1); sfx(c[6] + 0.45, 'boom', 0.55);
sfx(T.pirat, 'clang', 0.3); sfx(T.huracan, 'thud', 0.3);
sfx(T.falsif, 'pop', 0.5); sfx(T.cerro, 'thud', 0.5);
sfx(c[10], 'boom', 0.4);

k.run(frame);
