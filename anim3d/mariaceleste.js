// Episodio (misterios): el Mary Celeste, el barco encontrado sin nadie (Atlántico, 1872).
// Decorados lado a lado en x:  0 MAR (barco, botes, ola)   40 CUBIERTA (+ fila de la tripulación en x=47)
//   80 CAMAROTE (cama con la espada, instrumentos que faltan, mesa del mito y escritor)   120 BODEGA (barriles)
// Los tres marineros que lo encuentran (F1, F2, F3) pasan por todos los lugares; la familia y la tripulación
// (10 personas) aparecen en fila, en el bote salvavidas y en la teoría de los vapores.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, windowPic } from '/lib/decor.js';

const k = await setup('mariaceleste', { sky: [[0, '#1b2650'], [0.45, '#6a6fa6'], [0.78, '#d99c88'], [1, '#f2c690']], light: { ambient: 1.5, sun: 1.5 } });
const { scene, c, at, END, sfx, tag, BIG } = k;
k.light.sun.color.set(0xffe6cc);
const SX = 0, DX = 40, CX = 80, HX = 120, CR = DX + 7.5;       // CR = fila de la tripulación

// ---------------- tiempos ----------------
const T = {
  oceano: at('oceano', 0), nadie: at('nadie', 0), bordo: at('bordo', 0),
  carga: at('carga', c[1]), diez: at('diez', c[1]), desap: at('desaparecieron', c[1]), nena: at('nena', c[1]), dos: at('dos', c[1]), anos: at('anos', c[1]),
  marin: at('marineros', c[2]), vueltas: at('vueltas', c[2]), deciden: at('deciden', c[2]), subir: at('subir', c[2]),
  adentro: at('adentro', c[3]), escot: at('escotillas', c[3]), abiertas: at('abiertas', c[3]), agua: at('agua', c[3]), pero4: at('pero', c[3]), pelea: at('pelea', c[3]),
  fuego: at('fuego', c[4]), sangre: at('sangre', c[4]), espada: at('espada', c[4]), cama: at('cama', c[4]),
  raro: at('raro', c[5]), bote: at('bote', c[5]), noesta: at('no', c[5] + 1.5), instr: at('instrumentos', c[5]),
  todo: at('todo', c[6]), fueron: at('fueron', c[6]), jamas: at('jamas', c[6]), verlos: at('verlos', c[6]),
  paso: at('paso', c[7]), teoria: at('teoria', c[7]), vapores: at('vapores', c[7]), alcohol: at('alcohol', c[7]), asust: at('asustaron', c[7]), miedo: at('miedo', c[7]), explo: at('explosion', c[7]),
  mare: at('maremoto', c[8]), pirat: at('piratas', c[8]), carga9: at('carga', c[8] + 0.5), probar: at('probar', c[8]),
  comida: at('comida', c[9]), mito: at('mito', c[9]), escr: at('escritores', c[9]), diarios: at('diarios', c[9]),
  hoy: at('hoy', c[10]), nadie2: at('nadie', c[10]), flot: at('flotando', c[10]), bordo2: at('bordo', c[10]),
};

// ---------------- piezas comunes ----------------
function cvTex(w, h, paint) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { cv, t }; }
const glowTex = cvTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }).t;
function glowMesh(color, size, op = 0.6) { return new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); }
function groundTex(draw, w, h, rx, ry) { const { t } = cvTex(512, 512, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
const G = k.glyphAt;
const mk = (o) => { const t = makeToon(o); scene.add(t.root); return t; };
const hv = V(0, 0, 0), tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
const toCam = (x, y = 1.3) => V(x, y, 3.2);
const qM = Array.from({ length: 4 }, () => k.glyph('?', '#ffd23a', 0.5));
const bang = Array.from({ length: 3 }, () => k.glyph('!', '#ffd23a', 0.5));
const okM = Array.from({ length: 2 }, () => k.glyph('✓', '#59c36a', 0.6));
const xM = Array.from({ length: 4 }, () => k.glyph('✗', '#ff4a4a', 0.6));
const sparks = Array.from({ length: 6 }, () => k.glyph('✦', '#fff1a8', 0.26));

// =====================================================================================
// MAR (x = 0): el barco, el agua, los botes
// =====================================================================================
const seaTex = groundTex((g, W) => {
  g.fillStyle = '#35639a'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 60; i++) { g.strokeStyle = i % 2 ? '#4a7db4' : '#2a5385'; g.lineWidth = 3 + rnd() * 3; g.beginPath(); const x = rnd() * W, y = rnd() * W; g.moveTo(x, y); g.bezierCurveTo(x + 30, y - 8, x + 70, y + 8, x + 100, y); g.stroke(); }
}, 0, 0, 14, 12);
surface(scene, seaTex, 60, 80, SX, 0.001, -20, true);
{ const sun = new THREE.Mesh(new THREE.CircleGeometry(1.8, 30), basic(0xffe2a8)); sun.position.set(SX - 7, 3.3, -29); scene.add(sun); const gl = glowMesh(0xffb070, 14, 0.5); gl.position.set(SX - 7, 3.3, -28.9); scene.add(gl); }
for (const [x, y, s] of [[-6, 9, 1.6], [4, 11, 1.4], [-1, 7.6, 1.2], [9, 8.2, 1.5], [-10, 7, 1.3]]) k.cloud(SX + x, y, -24, s * 2);
k.birds([[SX, 8.5, 0], [SX, 7.2, 6], [SX, 9.6, 10]], -12);
const foam = Array.from({ length: 22 }, (_, i) => { const w = 0.4 + rnd() * 0.9; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.06), new THREE.MeshBasicMaterial({ color: 0xe9f1fa, transparent: true, opacity: 0.7, depthWrite: false })); m.rotation.x = -PI / 2; m.userData = { x0: -9 + rnd() * 18, z: -3 + rnd() * 6.6, sp: 0.15 + rnd() * 0.2 }; scene.add(m); return m; });

// --- el barco (vista de costado, proa a la derecha) ---
const ship = new THREE.Group(); scene.add(ship);
const sails = [];
{
  const HULL = 0x6e4226, CREAM = 0xe9dcc0, SAIL = 0xe8dfc8;
  k.poly(ship, [[-2.3, 1.15], [-2.2, 0.25], [-1.5, -0.2], [1.7, -0.2], [2.6, 0.55], [2.95, 1.3], [2.3, 1.2], [0, 1.05]], HULL, 0.06);
  k.poly(ship, [[-2.3, 1.15], [0, 1.05], [2.3, 1.2], [2.95, 1.3], [2.95, 1.62], [2.3, 1.52], [0, 1.4], [-2.3, 1.5]], 0x8f5c34, 0.05);
  for (let x = -2.1; x < 2.8; x += 0.35) k.stroke(ship, [[x, 1.16 + (x + 2.3) * 0.02], [x, 1.46 + (x + 2.3) * 0.04]], 0.02, false, 0.012);
  k.poly(ship, [[-2.25, 0.72], [2.55, 0.78], [2.6, 0.92], [-2.26, 0.86]], CREAM, 0.03);
  const nm = k.sign('MARY CELESTE', 2.0, 0.3, { bg: '#e9dcc0' }); nm.position.set(-0.35, 0.36, 0.03); ship.add(nm);
  block(ship, 0x9a6a3a, -2.05, -0.95, 1.4, 2.35, 0.2, -0.4, 0.03); block(ship, 0x5a3a22, -2.12, -0.88, 2.35, 2.48, 0.28, -0.46, 0.025);
  k.plane(ship, 0xcfeaf7, 0.32, 0.3, -1.65, 1.95, 0.205); k.plane(ship, 0xcfeaf7, 0.32, 0.3, -1.25, 1.95, 0.205); k.plane(ship, INK, 0.3, 0.9, -1.0, 1.85, 0.206);
  block(ship, 0x5a3a22, 0.85, 1.1, 1.4, 6.1, 0.1, -0.15, 0.025); block(ship, 0x5a3a22, -0.95, -0.7, 1.4, 5.5, 0.1, -0.15, 0.025);
  for (const y of [2.7, 3.8, 4.9]) block(ship, 0x5a3a22, -0.05, 2.05, y, y + 0.08, 0.09, -0.12, 0.02);
  const sailMk = (pts, ox, oy) => { const g = new THREE.Group(); g.position.set(ox, oy, 0.13); ship.add(g); g.add(k.poly(g, pts.map(p => [p[0] - ox, p[1] - oy]), SAIL, 0.05)); g.userData = { ox, oy }; sails.push(g); return g; };
  sailMk([[0.05, 2.7], [1.95, 2.7], [1.9, 1.75], [1.6, 1.6], [1.35, 1.85], [1.0, 1.55], [0.6, 1.8], [0.1, 1.65]], 1.0, 2.7);
  sailMk([[0.15, 3.8], [1.85, 3.8], [1.8, 2.9], [1.4, 3.05], [1.0, 2.82], [0.6, 3.0], [0.2, 2.9]], 1.0, 3.8);
  sailMk([[0.3, 4.9], [1.7, 4.9], [1.65, 4.1], [1.25, 4.22], [0.9, 3.98], [0.35, 4.12]], 1.0, 4.9);
  sailMk([[-0.7, 1.7], [-0.7, 4.9], [-2.2, 1.85], [-2.15, 1.65], [-1.6, 1.8], [-1.25, 1.62]], -0.7, 4.9);
  sailMk([[2.15, 4.3], [3.45, 1.6], [3.0, 1.72], [2.7, 1.55], [2.15, 1.68]], 2.15, 4.3);
  k.stroke(ship, [[2.8, 1.35], [3.8, 1.8]], 0.08, false, 0.04);
  for (const l of [[[0.97, 6.1], [3.8, 1.8]], [[0.97, 6.1], [-2.25, 1.5]], [[-0.82, 5.5], [-2.3, 1.5]], [[0.97, 6.1], [-0.82, 5.5]]]) k.stroke(ship, l, 0.022, false, 0.03);
  const pen = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.55, -0.08), new THREE.Vector2(0, -0.18)])), basic(0xc8443a)); pen.position.set(0.97, 6.05, 0.05); ship.add(pen); ship.userData.pen = pen;
  // escalera de cuerda en el costado
  k.stroke(ship, [[0.1, 1.5], [0.1, 0.12]], 0.035, false, 0.05); k.stroke(ship, [[0.45, 1.5], [0.45, 0.12]], 0.035, false, 0.05);
  for (let y = 0.22; y < 1.5; y += 0.25) k.stroke(ship, [[0.1, y], [0.45, y]], 0.03, false, 0.05);
}

// --- bote (de costado) ---
function makeBoat(len, hullColor, trimColor) {
  const g = new THREE.Group(); scene.add(g); const h = len / 2;
  k.poly(g, [[-h, 0.55], [-h * 0.75, 0.02], [h * 0.75, 0.02], [h, 0.55], [h * 0.5, 0.45], [-h * 0.5, 0.45]], hullColor, 0.05);
  k.poly(g, [[-h * 0.97, 0.4], [h * 0.97, 0.4], [h, 0.55], [h * 0.5, 0.45], [-h * 0.5, 0.45], [-h, 0.55]], trimColor, 0.03).position.z = 0.02;
  const oar = new THREE.Group(); g.add(oar); oar.position.set(-0.2, 0.55, -0.12);
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.07), basic(0x8a6a44)); bl.position.x = 0.25; oar.add(bl); const bd = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.14), basic(0x6a4a2a)); bd.position.x = 0.95; oar.add(bd);
  g.userData = { oar, len };
  return g;
}
const boatA = makeBoat(2.5, 0x5a3a22, 0xd9c7a0);
const lifeB = makeBoat(3.0, 0xd8cdb0, 0x8f5c34);
const pirB = makeBoat(2.4, 0x23262d, 0x6a2a2a);
const flagPole = new THREE.Group(); pirB.add(flagPole); block(flagPole, 0x5a3a22, -0.03, 0.03, 0.4, 2.1, 0, -0.06, 0.012);
{ const f = picture(flagPole, 0.8, 0.55, 0.4, 1.8, 0.02, (g, W, H) => { g.fillStyle = '#15171c'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(W / 2, H * 0.42, 34, 0, 7); g.fill(); g.fillRect(W / 2 - 18, H * 0.55, 36, 26); g.fillStyle = '#15171c'; g.beginPath(); g.arc(W / 2 - 13, H * 0.4, 8, 0, 7); g.arc(W / 2 + 13, H * 0.4, 8, 0, 7); g.fill(); g.strokeStyle = '#f4f1e8'; g.lineWidth = 8; g.beginPath(); g.moveTo(40, H - 30); g.lineTo(W - 40, H - 10); g.moveTo(W - 40, H - 30); g.lineTo(40, H - 10); g.stroke(); g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H); }, 200); flagPole.userData.flag = f; }
// ola grande (maremoto)
const wave = new THREE.Group(); wave.position.set(SX + 0.8, 0, -2.6); scene.add(wave);
{ const sh = new THREE.Shape(); sh.moveTo(-5.5, 0); sh.bezierCurveTo(-3.5, 0.2, -2.5, 3.2, -0.2, 3.9); sh.bezierCurveTo(1.3, 4.5, 2.6, 3.7, 2.0, 2.8); sh.bezierCurveTo(2.8, 3.2, 3.2, 2.0, 3.4, 1.2); sh.lineTo(5.5, 0); sh.lineTo(-5.5, 0);
  wave.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), basic(0x2c5d96)));
  const cr = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s2 = new THREE.Shape(); s2.moveTo(-0.9, 3.45); s2.bezierCurveTo(0.2, 4.35, 2.2, 4.1, 2.45, 3.1); s2.bezierCurveTo(2.0, 3.55, 1.0, 3.4, 0.2, 3.1); s2.bezierCurveTo(-0.2, 3.0, -0.6, 3.1, -0.9, 3.45); return s2; })()), basic(0xeaf3fb)); cr.position.z = 0.01; wave.add(cr);
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.05), basic(0x4d86c0)); l.position.set(-2.2 + i * 0.9, 0.8 + (i % 3) * 0.7, 0.012); l.rotation.z = 0.35 - i * 0.05; wave.add(l); }
  wave.visible = false; }
const spray = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), basic(0xeaf3fb)); m.visible = false; scene.add(m); return m; });
const puffSea = k.puffs(4);

// =====================================================================================
// CUBIERTA (x = 40)
// =====================================================================================
surface(scene, tex.planks({ base: '#a07c50', line: '#6a4a2a', n: 8, seed: 4 }, 14, 6), 50, 16, DX + 5, 0.001, 0.2, true);
{ const patch = surface(scene, tex.planks({ base: '#c9a46c', line: '#8a6a3a', n: 5, seed: 6 }, 3, 1.2), 3.4, 1.4, DX + 3.9, 0.004, 0.55, true); }
block(scene, 0x7a4b2a, DX - 12, DX + 22, 0, 1.0, -2.3, -2.6, 0.02);                       // borda
for (let x = -12; x <= 22; x += 1.2) block(scene, 0x5a3a22, DX + x - 0.07, DX + x + 0.07, 1.0, 1.55, -2.35, -2.5, 0.012);
block(scene, 0x5a3a22, DX - 12, DX + 22, 1.5, 1.6, -2.3, -2.55, 0.015);
{ const sea = k.plane(scene, new THREE.MeshBasicMaterial({ map: groundTex((g, W) => { const gr = g.createLinearGradient(0, 0, 0, W); gr.addColorStop(0, '#9a9fc0'); gr.addColorStop(0.18, '#4a73a8'); gr.addColorStop(1, '#2d5a90'); g.fillStyle = gr; g.fillRect(0, 0, W, W); for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 4; const x = rnd() * W, y = 90 + rnd() * 400; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + rnd() * 50, y); g.stroke(); } }, 0, 0, 1, 1) }), 50, 5, DX + 5, 3.3, -6); }
k.plane(scene, new THREE.MeshBasicMaterial({ map: groundTex((g, W) => { const gr = g.createLinearGradient(0, W, 0, 0); gr.addColorStop(0, '#9a9fc0'); gr.addColorStop(0.35, '#6a6fa6'); gr.addColorStop(1, '#1b2650'); g.fillStyle = gr; g.fillRect(0, 0, W, W); }, 0, 0, 1, 1) }), 50, 9, DX + 5, 10.3, -6.01);
// mástil con vela rota, jarcias, camarote
const MAST = DX - 0.6;
block(scene, 0x5a3a22, MAST - 0.26, MAST + 0.26, 0, 9, -0.7, -1.2, 0.03);
block(scene, 0x4a3222, MAST - 0.42, MAST + 0.42, 0, 0.35, -0.55, -1.35, 0.02);
for (const [dx, y] of [[-0.9, 3.0], [0.9, 3.4]]) k.stroke(scene.add(new THREE.Group()) && scene, [[MAST + dx * 2.6, 0.3], [MAST + 0.05, 5.5]], 0.03, false, -1.5);
const sailD = new THREE.Group(); sailD.position.set(MAST, 6.2, -0.35); scene.add(sailD);
k.poly(sailD, [[-1.5, 0], [1.6, 0], [1.5, -2.0], [1.1, -1.75], [0.7, -2.15], [0.2, -1.8], [-0.3, -2.2], [-0.8, -1.85], [-1.4, -2.05]], 0xe8dfc8, 0.06);
block(scene, 0x5a3a22, MAST - 1.7, MAST + 1.8, 6.2, 6.3, -0.3, -0.45, 0.02);
block(scene, 0x9a6a3a, DX - 5.2, DX - 3.1, 0, 2.2, -0.4, -2.1, 0.03); block(scene, 0x5a3a22, DX - 5.35, DX - 2.95, 2.2, 2.35, -0.3, -2.2, 0.025);
k.plane(scene, INK, 0.8, 1.5, DX - 4.15, 0.75, -0.385); k.plane(scene, 0x3a2a1e, 0.74, 1.44, DX - 4.5, 0.75, -0.38);
k.plane(scene, 0xcfeaf7, 0.5, 0.45, DX - 3.4, 1.5, -0.385);
// escotilla abierta con su tapa apoyada
const HAT = DX + 1.5;
block(scene, 0x6a4a2a, HAT - 0.85, HAT + 0.85, 0, 0.3, 1.3, 0.2, 0.025); k.plane(scene, 0x120c18, 1.5, 0.95, HAT, 0.31, 0.75).rotation.x = -PI / 2;
const cover = block(scene, 0x8f6a3c, HAT + 0.95, HAT + 1.75, 0.02, 1.2, -0.3, -0.38, 0.02);
// el lugar donde estaba el bote: tacos y pescantes con cabos sueltos
const BOATX = DX + 4.0;
for (const x of [-1.45, 1.45]) { block(scene, 0x6a4a2a, BOATX + x - 0.22, BOATX + x + 0.22, 0, 0.3, 1.1, 0.0, 0.02); block(scene, 0x5a3a22, BOATX + x - 0.07, BOATX + x + 0.07, 0.3, 2.3, 0.15, 0.05, 0.015); block(scene, 0x5a3a22, BOATX + x - 0.07, BOATX + x + 0.4, 2.3, 2.4, 0.15, 0.05, 0.012); }
const ropes = [-1.45, 1.45].map(x => { const g = new THREE.Group(); g.position.set(BOATX + x + 0.4, 2.3, 0.1); scene.add(g); k.stroke(g, [[0, 0], [0, -1.9]], 0.05, false, 0); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), basic(0x3a2a1e)); kn.position.y = -1.9; g.add(kn); return g; });
// cosas de cubierta: barril, rollo de soga, balde, la sonda tirada, linterna
{ const bar = (x, z) => { const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.8, 14), flat(0x8a5a30)), 0.02); m.position.set(DX + x, 0.4, z); scene.add(m); for (const y of [0.18, 0.62]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.352, 0.352, 0.05, 14), INK); r.position.set(DX + x, y, z); scene.add(r); } }; bar(-2.4, 0.7); bar(7.2, -1.3); bar(10.5, -1.4); }
{ const coil = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.1, 8, 18), flat(0xc8b080)), 0.012); coil.rotation.x = -PI / 2; coil.position.set(DX + 3.3 - 6.2, 0.1, 1.0); scene.add(coil); }
{ const rod = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), flat(0x4a3222)), 0.008); rod.rotation.z = PI / 2 - 0.12; rod.position.set(HAT - 1.9, 0.05, 1.5); scene.add(rod); }
{ const bk = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 12), flat(0x8a929c)), 0.012); bk.position.set(DX + 0.9, 0.15, 1.7); scene.add(bk); }
const deckLamp = new THREE.Group(); deckLamp.position.set(DX + 2.2, 2.6, -2.0); scene.add(deckLamp);
{ k.stroke(deckLamp, [[0, 0], [0, 0.4]], 0.03, false, 0); const gl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.28, 10), flat(0xffe9a3)), 0.012); gl.position.y = -0.05; deckLamp.add(gl); const g2 = glowMesh(0xffd48a, 1.6, 0.4); g2.position.set(0, -0.05, 0.1); deckLamp.add(g2); }
// fila de la tripulación: escalón de madera y fondo con banderines
block(scene, 0x7a4b2a, CR - 2.2, CR + 2.2, 0, 0.28, 0.0, -1.0, 0.02); surface(scene, tex.planks({ base: "#8a5e36", line: "#4f3219", n: 3, seed: 21 }, 4, 1), 4.4, 0.28, CR, 0.14, 0.03);
for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.28, 0), new THREE.Vector2(0.14, -0.3)])), basic([0xc8443a, 0xe9dcc0, 0x3f6ea8][i % 3])); f.position.set(CR - 2.0 + i * 0.5, 2.6 - 0.12 * Math.sin(i * 0.8), -1.8); scene.add(f); }
k.stroke(scene, [[CR - 2.2, 2.6], [CR - 0.9, 2.45], [CR + 0.5, 2.6], [CR + 2.2, 2.45]], 0.02, false, -1.78);
const puffCrew = Array.from({ length: 10 }, () => k.puffs(4));

// =====================================================================================
// CAMAROTE (x = 80)
// =====================================================================================
surface(scene, tex.planks({ base: '#8a5e36', line: '#4f3219', n: 8, seed: 12 }, 14, 6), 50, 16, CX + 5, 0.001, 0.2, true);
surface(scene, tex.planks({ base: '#5f4026', line: '#3a2410', n: 9, seed: 14 }, 16, 3), 50, 10, CX + 5, 5, -2.5);
block(scene, 0x3a2410, CX - 15, CX + 25, 0, 0.9, -2.45, -2.65, 0.015);
{ const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.4), new THREE.MeshBasicMaterial({ color: 0xffe0a8, transparent: true, opacity: 0.12, depthWrite: false })); ray.position.set(CX - 1.2, 1.7, -1.5); ray.rotation.z = -0.5; scene.add(ray); }
windowPic(scene, 0.95, 0.95, CX - 2.8, 2.6, -2.44, { sky: '#e0a07c', curtain: '#6a3a3a' });
// cama del capitán (con la espada abajo)
const BED = CX - 0.9;
for (const x of [-1.3, 1.3]) for (const z of [-1.7, -0.45]) block(scene, 0x4a3222, BED + x - 0.06, BED + x + 0.06, 0, 0.45, z + 0.06, z - 0.06, 0.012);
block(scene, 0x6a4a2a, BED - 1.4, BED + 1.4, 0.45, 0.58, -0.4, -1.75, 0.02);
block(scene, 0xe9dcc0, BED - 1.35, BED + 1.35, 0.58, 0.82, -0.45, -1.7, 0.02);
block(scene, 0x3f6ea8, BED - 0.9, BED + 1.35, 0.82, 0.92, -0.42, -1.72, 0.025);
{ const pl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), flat(0xf4f1e8)), 0.014); pl.scale.set(1.3, 0.5, 0.9); pl.position.set(BED - 1.05, 0.9, -1.1); scene.add(pl); }
block(scene, 0x3a2410, BED - 1.45, BED - 1.32, 0.3, 1.7, -0.4, -1.8, 0.02);
const sword = new THREE.Group(); sword.position.set(BED + 0.1, 0.07, -0.95); sword.rotation.y = 0.1; scene.add(sword);
{ block(sword, 0x2a2420, -0.9, 0.55, -0.045, 0.045, 0.05, -0.05, 0.012); block(sword, 0xd9a441, 0.55, 0.62, -0.1, 0.1, 0.06, -0.06, 0.01); block(sword, 0xd9a441, 0.62, 0.85, -0.03, 0.03, 0.05, -0.05, 0.01); block(sword, 0xd9a441, -0.95, -0.9, -0.06, 0.06, 0.06, -0.06, 0.01); }
const swordGlow = glowMesh(0xffe08a, 1.5, 0.45); swordGlow.position.set(BED + 0.1, 0.25, -0.5); scene.add(swordGlow);
// pared de los instrumentos: contornos vacíos
const INS = CX + 3.1;
picture(scene, 1.9, 1.5, INS, 2.2, -2.42, (g, W, H) => {
  g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3a2410'; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12);
  g.strokeStyle = '#e9dcc0'; g.lineWidth = 6; g.setLineDash([14, 10]); g.beginPath(); g.arc(W * 0.3, H * 0.5, 62, 0, 7); g.stroke(); g.strokeRect(W * 0.52, H * 0.22, 120, 100); g.beginPath(); g.moveTo(W * 0.62, H * 0.68); g.lineTo(W * 0.8, H * 0.85); g.lineTo(W * 0.9, H * 0.68); g.closePath(); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#2a1a0e'; for (const [x, y] of [[0.3, 0.14], [0.52, 0.16], [0.62, 0.62]]) { g.beginPath(); g.arc(W * x, H * y, 9, 0, 7); g.fill(); }
}, 280);
// mesa de cartas y farol
block(scene, 0x5a3a22, CX + 4.6, CX + 6.2, 0.74, 0.82, 0.3, -1.3, 0.02); for (const [x, z] of [[4.7, 0.2], [6.1, 0.2], [4.7, -1.2], [6.1, -1.2]]) block(scene, 0x4a3222, CX + x - 0.05, CX + x + 0.05, 0, 0.74, z + 0.05, z - 0.05, 0.012);
const lantern = new THREE.Group(); lantern.position.set(CX + 0.9, 3.4, -0.6); scene.add(lantern);
{ k.stroke(lantern, [[0, 0], [0, 0.9]], 0.03, false, 0); const gl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.34, 10), flat(0xffe9a3)), 0.014); gl.position.y = -0.1; lantern.add(gl); const g2 = glowMesh(0xffd48a, 2.8, 0.45); g2.position.set(0, -0.1, 0.12); lantern.add(g2); }
// el mito: mesa con comida (sin nadie) y el escritor
const MT = CX + 9.0, WR = CX + 12.4;
block(scene, 0x6a4a2a, MT - 1.1, MT + 1.1, 0.78, 0.86, 0.35, -0.55, 0.02); for (const [x, z] of [[-1.0, 0.3], [1.0, 0.3], [-1.0, -0.5], [1.0, -0.5]]) block(scene, 0x4a3222, MT + x - 0.05, MT + x + 0.05, 0, 0.78, z + 0.05, z - 0.05, 0.012);
block(scene, 0xf4f1e8, MT - 1.15, MT + 1.15, 0.86, 0.89, 0.4, -0.6, 0.012);
for (const x of [-0.7, 0.7]) { const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.05, 16), flat(0xf4f1e8)), 0.012); p.position.set(MT + x, 0.93, -0.1); scene.add(p); const fd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), flat(0xc8803a)), 0.012); fd.scale.y = 0.6; fd.position.set(MT + x, 1.0, -0.1); scene.add(fd); }
{ const bw = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.22, 16), flat(0xdfe3ea)), 0.014); bw.position.set(MT, 1.0, -0.1); scene.add(bw); const sp = new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), basic(0xd9a45a)); sp.rotation.x = -PI / 2; sp.position.set(MT, 1.105, -0.1); scene.add(sp); }
const steam = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); m.visible = false; scene.add(m); return m; });
block(scene, 0x5a3a22, WR - 0.9, WR + 0.9, 0.78, 0.86, 0.35, -0.55, 0.02); for (const [x, z] of [[-0.8, 0.3], [0.8, 0.3], [-0.8, -0.5], [0.8, -0.5]]) block(scene, 0x4a3222, WR + x - 0.05, WR + x + 0.05, 0, 0.78, z + 0.05, z - 0.05, 0.012);
block(scene, 0x3a2410, WR + 0.55, WR + 0.7, 0.86, 1.1, 0.0, -0.3, 0.012);
const papers = Array.from({ length: 5 }, (_, i) => { const m = k.sign(['DIARIO', 'CUENTO', 'DIARIO', 'NOTICIA', 'CUENTO'][i], 0.5, 0.34, { bg: i % 2 ? '#f4f1e8' : '#efe0b8' }); m.visible = false; scene.add(m); return m; });
const mugDesk = k.sign('CUENTO', 0.42, 0.3, { bg: '#f4f1e8' }); mugDesk.rotation.x = -0.9; mugDesk.position.set(WR - 0.1, 0.93, 0.05); scene.add(mugDesk);

// =====================================================================================
// BODEGA (x = 120)
// =====================================================================================
surface(scene, tex.planks({ base: '#5a4028', line: '#2e1e0e', n: 8, seed: 16 }, 14, 6), 50, 16, HX + 5, 0.001, 0.2, true);
surface(scene, tex.planks({ base: '#4a3320', line: '#24160a', n: 9, seed: 18 }, 16, 3), 50, 10, HX + 5, 5, -2.5);
block(scene, 0x2a1a0e, HX - 15, HX + 25, 3.4, 3.7, -0.5, -2.6, 0.02);
for (let x = -12; x <= 22; x += 2.6) block(scene, 0x2e1e0e, HX + x - 0.14, HX + x + 0.14, 0, 3.4, -2.2, -2.55, 0.02);
const barrelGeo = new THREE.LatheGeometry([[0.001, 0], [0.34, 0], [0.42, 0.2], [0.46, 0.45], [0.42, 0.7], [0.34, 0.9], [0.001, 0.9]].map(p => new THREE.Vector2(p[0], p[1])), 16);
function barrel(x, y, z, col = 0x9a6a3c, label = false) {
  const m = outlined(new THREE.Mesh(barrelGeo, flat(col)), 0.02); m.position.set(x, y, z); scene.add(m);
  for (const [yy, r] of [[0.2, 0.425], [0.7, 0.425]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 16), INK); b.position.set(x, y + yy, z); scene.add(b); }
  if (label) { const s = k.sign('ALCOHOL', 0.5, 0.2, { bg: '#efe0b8' }); s.position.set(x, y + 0.45, z + 0.47); scene.add(s); }
}
for (let i = -6; i <= 12; i++) { barrel(HX + i * 0.9, 0, -1.7, i % 2 ? 0x9a6a3c : 0x8a5a30, i % 3 === 0); if (i > -4 && i < 10) barrel(HX + i * 0.9 + 0.45, 0.88, -1.75, i % 2 ? 0x8a5a30 : 0x9a6a3c); }
for (let i = -3; i <= 2; i++) barrel(HX + 7 + i * 0.95, 0, -0.55, 0x9a6a3c, i % 2 === 0);
for (let i = 0; i < 4; i++) barrel(HX - 3.6 + i * 0.95, 0, -0.5, 0x8a5a30, i % 2 === 1);
const water = k.plane(scene, new THREE.MeshBasicMaterial({ color: 0x3a74a8, transparent: true, opacity: 0.5, depthWrite: false }), 50, 3.2, HX + 5, 0.03, 1.5, true);
const ripples = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.04), new THREE.MeshBasicMaterial({ color: 0xd8ecfa, transparent: true, opacity: 0.6, depthWrite: false })); m.rotation.x = -PI / 2; m.userData = { x0: -3 + i * 1.3, z: 0.3 + (i % 4) * 0.7 }; scene.add(m); return m; });
const hLamp = new THREE.Group(); hLamp.position.set(HX + 0.8, 3.3, 0.5); scene.add(hLamp);
{ k.stroke(hLamp, [[0, 0], [0, 0.5]], 0.03, false, 0); const gl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 10), flat(0xffe9a3)), 0.012); gl.position.y = -0.05; hLamp.add(gl); const g2 = glowMesh(0xffd48a, 3.0, 0.4); g2.position.set(0, -0.05, 0.1); hLamp.add(g2); }
const vap = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xe2f05a : 0xa8e070, transparent: true, opacity: 0.8, depthWrite: false })); m.visible = false; scene.add(m); return m; });
const lampHeld = new THREE.Group(); scene.add(lampHeld);
{ const gl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 10), flat(0xffe9a3)), 0.01); lampHeld.add(gl); const g2 = glowMesh(0xffd48a, 1.2, 0.5); g2.position.z = 0.1; lampHeld.add(g2); }

// ---------------- personajes ----------------
const sail = (shirt, hair, extra = {}) => ({ shirt, hair, detail: ['stripes', 'belt'], trim: 0xf4f1e8, ...extra });
const F1 = mk(sail(0x2f4a8a, 0x6b4a2a, { mustache: true })), F2 = mk(sail(0x8a6bbf, 0x23262d)), F3 = mk(sail(0x3f8f6b, 0xe0b050));
const FIND = [F1, F2, F3];
const wrap = (o, s = 1) => { const t = makeToon(o); const w = new THREE.Group(); scene.add(w); w.add(t.root); return { t, w, s }; };
const CAPT = wrap({ shirt: 0x23262d, hair: 0x2b2118, hat: { type: 'bowler', color: 0x23262d, band: 0x8f2433 }, mustache: true, detail: ['collar', 'buttons', 'badge'], trim: 0xe9dcc0 });
const WIFE = wrap({ shirt: 0xd9507a, hair: 0x6b4a2a, detail: ['collar', 'buttons'], trim: 0xf4f1e8 });
const GIRL = wrap({ shirt: 0xf2a6c8, hair: 0xe0b050, detail: ['collar'], trim: 0xffffff });
const SAIL7 = [[0x3b82c4, 0x6b4a2a], [0xc8553d, 0x23262d], [0xe0a030, 0x9aa0a8], [0x5f7a5a, 0xe0b050], [0x8a6bbf, 0x6b4a2a], [0x2f6b4f, 0x23262d], [0xb5654a, 0x9aa0a8]].map(([s, h], i) => wrap(sail(s, h, { mustache: i % 3 === 0 })));
const CREW = [CAPT, WIFE, GIRL, ...SAIL7];
const WRT = mk({ shirt: 0x6a3a5a, hair: 0x2b2118, hat: { type: 'top', color: 0x23262d, band: 0x8f2433 }, mustache: true, detail: ['collar', 'tie', 'buttons'], trim: 0xf4f1e8 });
const PIR1 = mk({ shirt: 0x8f2433, hair: 0x15171c, hat: { type: 'bowler', color: 0x15171c, band: 0xc8443a }, mustache: true, detail: ['stripes', 'belt'], trim: 0xe9dcc0 });
const PIR2 = mk({ shirt: 0x23262d, hair: 0x6b4a2a, hat: { type: 'boater', color: 0x3a3f4d, band: 0x8f2433 }, detail: ['stripes', 'belt'], trim: 0xe9dcc0 });
const show = (toon, p, t, kk = 0) => { toon.root.visible = true; toon.pose(alive({ blink: blinkAt(t, kk * 0.7), ...p }, t, kk)); };
const showW = (wr, x, y, z, s, p, t, kk = 0) => { wr.w.visible = true; wr.w.position.set(x, y, z); wr.w.scale.setScalar(s); wr.t.root.visible = true; wr.t.pose(alive({ blink: blinkAt(t, kk * 0.7), look: V(0, 1.2 / s * s, 6), ...p, x: 0, z: 0 }, t, kk)); };
const heads = { f1: V(0, 0, 0), f2: V(0, 0, 0), f3: V(0, 0, 0), cap: V(0, 0, 0), gi: V(0, 0, 0), wr: V(0, 0, 0), p1: V(0, 0, 0) };

// ---------------- agenda: dónde está cada cosa en cada momento ----------------
const S = {
  sea1: [0, c[1]], hold1: [c[1], T.diez - 0.15], row: [T.diez - 0.15, c[2]], sea2: [c[2], c[3]],
  deck1: [c[3], T.agua - 0.25], hold2: [T.agua - 0.25, T.pero4 - 0.12], deck2: [T.pero4 - 0.12, c[4]], deck3: [c[4], T.espada - 0.15],
  cab1: [T.espada - 0.15, c[5]], deck4: [c[5], T.instr - 0.3], cab2: [T.instr - 0.3, c[6]], boat: [c[6], c[7]],
  holdT: [c[7], c[8]], seaW: [c[8], T.pirat - 0.15], seaP: [T.pirat - 0.15, T.carga9 - 0.12], hold3: [T.carga9 - 0.12, T.probar - 0.22], deck5: [T.probar - 0.22, c[9]],
  myth: [c[9], T.escr - 0.2], writer: [T.escr - 0.2, c[10]], sea3: [c[10], END + 5],
};
const inS = (t, n) => t >= S[n][0] && t < S[n][1];
const prM = (p) => ({ mood: p.mood, mood2: p.mood2, mix: p.mix });

// ---------------- cuadro ----------------
function frame(t) {
  [...FIND, WRT, PIR1, PIR2].forEach(x => { x.root.visible = false; }); CREW.forEach(x => { x.w.visible = false; });
  boatA.visible = lifeB.visible = pirB.visible = false; wave.visible = false; spray.forEach(m => { m.visible = false; });
  lampHeld.visible = false; steam.forEach(m => { m.visible = false; }); vap.forEach(m => { m.visible = false; }); papers.forEach(m => { m.visible = false; });
  qM.concat(bang, okM, xM).forEach(m => { m.visible = false; });
  const bob = 0.05 * Math.sin(t * 1.1 + 0.4);

  // ---- el barco: se balancea; con la ola se inclina ----
  const ws = inS(t, 'seaW') ? prog(t, S.seaW[0], S.seaW[0] + 1.2) : 0;
  ship.position.y = bob; ship.rotation.z = 0.02 * Math.sin(t * 0.8) - 0.2 * ws;
  sails.forEach((g, i) => { g.rotation.z = 0.012 * Math.sin(t * 1.9 + i * 1.7); g.scale.x = 1 + 0.015 * Math.sin(t * 2.3 + i); });
  ship.userData.pen.rotation.z = 0.25 * Math.sin(t * 5);
  foam.forEach((m, i) => { const d = m.userData; m.position.set(SX + ((d.x0 + t * d.sp * 3 + 9) % 18) - 9, 0.02, d.z); });
  sailD.rotation.z = 0.02 * Math.sin(t * 2.0); sailD.scale.x = 1 + 0.02 * Math.sin(t * 2.6);
  ropes.forEach((g, i) => { g.rotation.z = 0.12 * Math.sin(t * 1.8 + i * 2); });
  lantern.rotation.z = 0.08 * Math.sin(t * 1.3); hLamp.rotation.z = 0.08 * Math.sin(t * 1.1 + 1); deckLamp.rotation.z = 0.06 * Math.sin(t * 1.5);
  water.position.y = 0.03 + 0.004 * Math.sin(t * 2); ripples.forEach(m => { const d = m.userData; m.position.set(HX + ((d.x0 + t * 0.35 + 6) % 14) - 4, 0.045, d.z); });
  swordGlow.material.opacity = 0.3 + 0.2 * Math.sin(t * 5);

  // ---- botes ----
  const oarA = (boat, ph, amp = 0.28) => { boat.userData.oar.rotation.z = -(0.75 + amp * Math.sin(t * 3.4 + ph)); };
  const handleOf = (boat, ph, amp = 0.28) => { const a = 0.75 + amp * Math.sin(t * 3.4 + ph); const o = boat.userData.oar; return tmp2.set(boat.position.x + o.position.x - 0.5 * Math.cos(a), boat.position.y + o.position.y + 0.5 * Math.sin(a), boat.position.z + o.position.z).clone(); };

  // ======== MAR: bote de los marineros (A) ========
  const aBase = t < c[2] || t >= c[10];
  let boatApp = 0;
  if (inS(t, 'sea1') || inS(t, 'sea2') || inS(t, 'sea3')) {
    boatApp = inS(t, 'sea2') ? prog(t, c[2], T.deciden) : 0;
    const ax = inS(t, 'sea2') ? lerp(-1.65, 0.28, boatApp) : -1.65 + 0.06 * Math.sin(t * 0.7);
    const az = inS(t, 'sea2') ? lerp(2.4, 1.05, boatApp) : 2.4;
    const row = inS(t, 'sea2') ? 1 - 0.8 * prog(t, T.deciden - 0.2, T.deciden + 0.3) : 1;
    boatA.visible = true; boatA.position.set(ax, 0.03 + bob * 1.2, az); boatA.rotation.z = 0.02 * Math.sin(t * 1.3);
    oarA(boatA, 0, 0.28 * row); const hnd = handleOf(boatA, 0, 0.28 * row);
    const climb = inS(t, 'sea2') ? prog(t, T.deciden + 0.15, c[3] - 0.15) : 0;
    show(F2, { x: ax - 0.78, y: boatA.position.y + 0.22, z: az, face: 0.3, crouch: 0.35, look: V(ax + 1, 1.5, 6), handR: hnd, wR: 1, handL: tmp.set(hnd.x + 0.05, hnd.y - 0.05, hnd.z), wL: 1, ...moodAt(t, [[0, 'neutral'], [T.nadie - 0.1, 'worried']]) }, t, 2);
    show(F3, { x: ax + 0.78, y: boatA.position.y + 0.22, z: az, face: -0.3, crouch: 0.35, look: V(ax - 1, 1.5, 6), handL: tmp2.set(ax + 0.2, boatA.position.y + 0.5 + 0.1 * Math.sin(t * 3.4 + 0.5), az + 0.25), wL: 1, ...moodAt(t, [[0, 'neutral'], [T.nadie - 0.1, 'surprised']]) }, t, 3);
    const stand = { x: ax, y: boatA.position.y + 0.3 + 1.25 * climb, z: az - 0.45 - 0.5 * climb, face: lerp(0.25, 0.05, climb), look: climb > 0.05 ? V(ax, 2.4, 6) : V(ax + 3, 2.6, 4), handR: climb > 0.05 ? tmp.set(ax + 0.2, boatA.position.y + 0.9 + 1.25 * climb + 0.2 * Math.sin(t * 9), az - 0.3) : tmp.set(ax + 0.25, boatA.position.y + 1.62, az + 0.35), wR: 1,
      handL: climb > 0.05 ? tmp2.set(ax - 0.1, boatA.position.y + 0.8 + 1.25 * climb + 0.2 * Math.sin(t * 9 + 2), az - 0.3) : undefined, wL: climb > 0.05 ? 1 : 0, mix: 1, ...moodAt(t, [[0, 'surprised'], [T.nadie + 0.3, 'worried']]) };
    show(F1, stand, t, 1); F1.head.getWorldPosition(heads.f1);
    F2.head.getWorldPosition(heads.f2);
    const q = popIn(t, 0.8, T.nadie - 0.2) + popIn(t, T.nadie + 0.1, c[1]) + (t >= c[10] ? popIn(t, T.nadie2 - 0.3, END + 5) : 0);
    G(qM[0], heads.f1, 0.02, 0.5, Math.min(q, 1) * 0.8, 0.12 * Math.sin(t * 6));
    if (inS(t, 'sea1') && t > T.nadie) G(bang[0], heads.f2, 0.3, 0.45, popIn(t, T.nadie + 0.1, c[1]) * 0.8, 0.1 * Math.sin(t * 7));
  }

  // ======== MAR: bote salvavidas con la familia ========
  const lbT = inS(t, 'boat') || inS(t, 'seaW');
  if (lbT) {
    const u = inS(t, 'boat') ? lin(t, c[6] + 0.1, c[7]) : 0;
    const lx = inS(t, 'boat') ? lerp(-0.9, 8.5, u) : -0.9 + 0.04 * Math.sin(t * 2);
    const lz = inS(t, 'boat') ? 2.2 - 11 * clamp01((lx - 3.6) / 4.9) : 2.2;
    lifeB.visible = true; lifeB.position.set(lx, 0.03 + bob * 1.2, lz); lifeB.scale.setScalar(1); lifeB.rotation.z = 0.03 * Math.sin(t * 1.5);
    oarA(lifeB, 1, 0.3); const hnd = handleOf(lifeB, 1, 0.3);
    const sc = 0.88, by = lifeB.position.y + 0.2;
    const wv = inS(t, 'seaW'), fear = wv ? 'worried' : 'neutral';
    showW(SAIL7[0], lx - 1.0, by, lz, sc, { face: 0.35, crouch: 0.35, ...moodAt(t, [[0, 'neutral'], [c[7] - 1, 'neutral']]) }, t, 4);
    showW(SAIL7[1], lx + 0.95, by, lz, sc, { face: -0.35, crouch: 0.35, mood: wv ? 'surprised' : 'neutral' }, t, 5);
    showW(CAPT, lx - 0.38, by + 0.02, lz + 0.05, sc, { face: 0.3, crouch: 0.25, mood: wv ? 'surprised' : (t < T.jamas ? 'worried' : 'worried') }, t, 6);
    showW(WIFE, lx + 0.38, by + 0.02, lz + 0.05, sc, { face: -0.3, crouch: 0.25, mood: 'worried' }, t, 7);
    showW(GIRL, lx, by + 0.02, lz + 0.18, 0.55, { face: 0, crouch: 0.2, mood: wv ? 'surprised' : 'happy' }, t, 8);
    CAPT.t.head.getWorldPosition(heads.cap);
    G(bang[1], heads.cap, 0.0, 0.5, wv ? popIn(t, S.seaW[0] + 0.4, S.seaW[1]) * 0.8 : popIn(t, T.jamas, c[7] - 0.05) * 0.75, 0.1 * Math.sin(t * 7));
  }
  // ola grande
  if (inS(t, 'seaW')) {
    const w = back(lin(t, S.seaW[0], S.seaW[0] + 1.0));
    wave.visible = true; wave.scale.set(1.2, Math.max(1.45 * w, 0.02), 1); wave.position.x = SX + 2.4 - 0.25 * Math.sin(t * 1.2); wave.position.z = -2.4;
    spray.forEach((m, i) => { const u = (t * 0.9 + i / 12) % 1; m.visible = w > 0.5; m.position.set(SX - 0.6 + 2.8 * (i / 11) + 0.3 * Math.sin(t * 3 + i), 3.0 + 1.1 * Math.sin(PI * u) * (0.6 + 0.4 * ((i * 7) % 5) / 4), -2.2); m.scale.setScalar(0.6 + 0.8 * (1 - u)); });
  }
  // ======== MAR: piratas ========
  if (inS(t, 'seaP')) {
    const u = prog(t, S.seaP[0], S.seaP[0] + 0.6);
    const px = lerp(-1.9, -0.9, u), pz = 2.4;
    pirB.visible = true; pirB.position.set(px, 0.03 + bob * 1.2, pz); pirB.rotation.z = 0.025 * Math.sin(t * 1.4);
    pirB.userData.oar.rotation.z = -(0.75 + 0.25 * Math.sin(t * 3 + 2)); const hnd = handleOf(pirB, 2, 0.25);
    flagPole.userData.flag.rotation.y = 0.15 * Math.sin(t * 4);
    const shrug = prog(t, S.seaP[0] + 1.0, S.seaP[0] + 1.3);
    show(PIR1, { x: px - 0.3, y: pirB.position.y + 0.3, z: pz, face: 0.3, look: toCam(px - 0.3, 1.5), handR: tmp.set(px - 0.05, pirB.position.y + 1.05 + 0.15 * shrug, pz + 0.35), wR: 1, handL: tmp2.set(px - 0.55, pirB.position.y + 1.05 + 0.15 * shrug, pz + 0.35), wL: shrug, ...moodAt(t, [[0, 'sly'], [S.seaP[0] + 0.9, 'sly'], [S.seaP[0] + 1.2, 'surprised']]) }, t, 9);
    show(PIR2, { x: px + 0.55, y: pirB.position.y + 0.22, z: pz, face: -0.3, crouch: 0.35, look: toCam(px + 0.55, 1.4), handR: hnd.clone().add(tmp.set(0.0, 0, 0)), wR: 1, ...moodAt(t, [[0, 'sly'], [S.seaP[0] + 1.2, 'worried']]) }, t, 10);
    PIR1.head.getWorldPosition(heads.p1);
    G(qM[1], heads.p1, 0.0, 0.52, popIn(t, S.seaP[0] + 1.25, S.seaP[1]) * 0.8, 0.12 * Math.sin(t * 6));
  }

  // ======== CUBIERTA / BODEGA / CAMAROTE: los marineros ========
  const fp = (toon, p, kk) => show(toon, p, t, kk);
  if (inS(t, 'hold1')) {
    const lx = HX - 0.3, rx = HX + 0.5;
    fp(F1, { x: lx, z: 0.9, face: 0.45, look: V(HX + 0.5, 1.2, -0.5), handR: tmp.set(lx + 0.42, 1.28, 1.2), wR: 1, ...moodAt(t, [[0, 'neutral'], [c[1] + 0.9, 'surprised']]) }, 1);
    lampHeld.visible = true; lampHeld.position.set(lx + 0.42, 1.28, 1.25); F1.head.getWorldPosition(heads.f1);
    const knock = Math.max(0, Math.sin(t * 9)) * win(t, c[1] + 0.3, c[1] + 1.4, 0.2);
    fp(F2, { x: rx, z: 0.5, face: -0.5, look: toCam(rx, 1.4), handR: tmp2.set(rx - 0.42 + 0.06 * knock, 1.0, 0.1), wR: 1, handL: V(rx + 0.25, 0.95, 0.4), wL: 0.5, ...moodAt(t, [[0, 'neutral'], [c[1] + 1.2, 'happy']]) }, 2);
    sparks.forEach((m, i) => G(m, tmp.set(rx - 0.55, 1.1, 0.2), [-0.3, 0.3, 0.0, 0.35, -0.3][i % 5], [0.3, 0.3, 0.5, -0.1, -0.1][i % 5], i < 5 ? popIn(t, c[1] + 0.6, S.hold1[1]) * (0.6 + 0.4 * Math.sin(t * 9 + i)) : 0, t * 2 + i));
  }
  if (inS(t, 'row')) {
    // la tripulación en fila, mirando a cámara; desaparecen de a uno con un puf
    const xs = [CR - 0.62, CR + 0.62, CR];
    const vanish = [T.desap + 0.05, T.desap + 0.17, T.desap + 0.29, T.desap + 0.41, T.desap + 0.53, T.desap + 0.65, T.desap + 0.77, T.desap + 1.0, T.desap + 1.25, T.anos + 0.45];
    const order = [3, 4, 5, 6, 7, 8, 9, 0, 1, 2];      // marineros, capitán, esposa, nena (la última)
    const gone = (idx) => t >= vanish[order.indexOf(idx)];
    const appear = (i) => back(lin(t, S.row[0] + 0.0 + i * 0.03, S.row[0] + 0.3 + i * 0.03));
    const place = (wr, idx, x, y, z, s, mood) => { const n = order.indexOf(idx); if (!gone(idx)) showW(wr, x, y, z, s, { face: 0, y: hop(t, T.nena - 0.1 + 0.04 * idx, 0.06, 0.3), mood, ...(idx === 2 ? { handR: undefined } : {}) }, t, idx + 3); puffCrew[n](t, vanish[n], x, z + 0.2, 1, y + 0.4); };
    const early = t < T.desap;
    place(CAPT, 0, CR - 0.65, 0, 0.62, 0.62, early ? 'happy' : 'surprised'); place(WIFE, 1, CR + 0.65, 0, 0.62, 0.62, early ? 'happy' : 'surprised');
    place(GIRL, 2, CR, 0, 0.72, 0.4, early ? 'happy' : 'surprised');
    SAIL7.forEach((wr, i) => place(wr, 3 + i, CR - 1.35 + i * 0.45, 0.28, -0.4, 0.58, early ? 'happy' : 'surprised'));
    CAPT.t.head.getWorldPosition(heads.cap); GIRL.t.head.getWorldPosition(heads.gi);
    G(qM[2], heads.gi, 0.0, 0.3, popIn(t, T.anos + 0.4, c[2]) * 0.55, 0.12 * Math.sin(t * 6));
  }
  if (inS(t, 'deck1')) {
    const u = lin(t, c[3], c[3] + 1.0);
    const xs = [[DX - 2.0, HAT - 0.4], [DX - 2.9, DX + 2.0], [DX - 3.8, DX + 3.3]];
    const f = [F1, F2, F3];
    f.forEach((fm, i) => {
      const t0 = c[3] + i * 0.2, t1 = c[3] + 0.7 + i * 0.2, x0 = xs[i][0], x1 = xs[i][1];
      const base = t < t1 + 0.2 ? { ...go(t, t0, t1, x0, x1, 0.46), z: i === 0 ? -0.25 : 0.5 } : { x: x1, z: i === 0 ? -0.25 : 0.5, face: i === 0 ? 0.1 : 0.2, squash: breathe(t, i) };
      const arrived = t >= t1 + 0.2;
      const peer = i === 0 ? win(t, T.escot + 0.2, T.agua - 0.2, 0.2) : 0;
      let p = { ...base };
      if (arrived) { p.look = i === 0 ? V(HAT - 0.1, 0.2, 1.2) : toCam(x1, 1.4); p.lean = 0.18 * peer; p.crouch = 0.15 * peer; }
      Object.assign(p, moodAt(t, [[0, 'neutral'], [T.escot, 'surprised'], [T.agua - 0.1, 'worried']]));
      if (arrived && i === 1) { p.handR = V(x1 + 0.35, 1.7 + 0.05 * Math.sin(t * 6), 0.5); p.wR = 1; }
      if (arrived && i === 2) { p.handL = talk(t, x1, p.z, -1, 3); p.wL = 0.8; }
      fp(fm, p, i + 1);
    });
    F1.head.getWorldPosition(heads.f1); F2.head.getWorldPosition(heads.f2); F3.head.getWorldPosition(heads.f3);
    G(bang[0], heads.f2, 0.3, 0.5, popIn(t, T.escot, S.deck1[1]) * 0.8, 0.1 * Math.sin(t * 7));
  }
  if (inS(t, 'hold2')) {
    const w = (x0, x1) => ({ ...go(t, S.hold2[0], S.hold2[1] + 0.5, x0, x1, 0.3), z: 0.9, look: toCam(x1, 1.3) });
    const p1 = w(HX - 0.7, HX - 0.45); p1.handR = tmp.set(p1.x + 0.42, 1.3, p1.z + 0.35); p1.wR = 1;
    fp(F1, { ...p1, face: 0.5, ...moodAt(t, [[0, 'surprised'], [T.pero4 - 0.6, 'worried']]) }, 1);
    lampHeld.visible = true; lampHeld.position.set(p1.x + 0.42, 1.3, p1.z + 0.4);
    const p2 = w(HX + 0.75, HX + 0.5); p2.face = -0.5; p2.look = V(HX + 0.6, 0.1, 3);
    fp(F2, { ...p2, ...moodAt(t, [[0, 'worried'], [T.agua + 0.5, 'surprised']]) }, 2);
    F1.head.getWorldPosition(heads.f1); F2.head.getWorldPosition(heads.f2);
    G(bang[0], heads.f2, 0.0, 0.52, popIn(t, S.hold2[0] + 0.2, S.hold2[1]) * 0.8, 0.1 * Math.sin(t * 7));
  }
  if (inS(t, 'deck2')) {
    const sh = prog(t, T.pero4 + 0.2, T.pero4 + 0.6);
    fp(F1, { x: DX + 0.5, z: 0.5, face: 0.4, look: toCam(DX + 0.45, 1.5), handR: V(DX + 0.9, 1.2 + 0.2 * sh, 0.7), wR: 1, handL: V(DX + 0.05, 1.2 + 0.2 * sh, 0.7), wL: sh, ...moodAt(t, [[0, 'worried'], [T.pero4 + 0.2, 'neutral']]) }, 1);
    fp(F2, { x: DX + 1.5, z: 0.45, face: -0.3, look: toCam(DX + 1.5, 1.5), handR: V(DX + 1.95, 1.15, 0.7), wR: 1, handL: V(DX + 1.1, 1.15, 0.7), wL: 1, ...moodAt(t, [[0, 'worried'], [T.pelea, 'neutral']]) }, 2);
    fp(F3, { x: DX + 2.45, z: 0.5, face: -0.55, look: toCam(DX + 2.2, 1.5), handL: talk(t, DX + 2.55, 0.5, -1, 3), wL: 0.8, tilt: 0.15 * Math.sin(t * 5) * win(t, T.pelea - 0.4, c[4], 0.2), ...moodAt(t, [[0, 'worried'], [T.pelea - 0.3, 'neutral']]) }, 3);
    F1.head.getWorldPosition(heads.f1); F2.head.getWorldPosition(heads.f2); F3.head.getWorldPosition(heads.f3);
    xM.slice(0, 3).forEach((m, i) => G(m, [heads.f1, heads.f2, heads.f3][i], 0.0, 0.5 + 0.04 * Math.sin(t * 5 + i), popIn(t, T.pelea - 0.1 + i * 0.12, c[4] + 0.1) * 0.5, 0.1 * Math.sin(t * 4 + i)));
  }
  if (inS(t, 'deck3')) {
    const snif = win(t, c[4] + 0.1, T.sangre - 0.3, 0.2), kneel = prog(t, T.sangre - 0.3, T.sangre + 0.1);
    fp(F1, { x: DX - 1.3, z: 0.4, face: -0.7, look: V(DX - 3.5, 1.7, -0.3), lean: 0.2 * snif, tilt: 0.08 * Math.sin(t * 8) * snif, handR: talk(t, DX - 1.3, 0.4, 1, 1), wR: 0.7, ...moodAt(t, [[0, 'neutral'], [T.fuego, 'worried']]) }, 1);
    fp(F2, { x: DX - 0.3, z: 0.9, face: 0.2, crouch: 0.6 * kneel, lean: 0.25 * kneel, look: V(DX - 0.3, 0.1, 1.9), handR: V(DX, 0.5 - 0.2 * kneel, 1.2), wR: kneel, ...moodAt(t, [[0, 'neutral'], [T.sangre, 'worried']]) }, 2);
    fp(F3, { x: DX + 0.8, z: 0.5, face: -0.4, look: toCam(DX + 0.8, 1.5), tilt: 0.2 * Math.sin(t * 7) * win(t, T.sangre + 0.3, S.deck3[1], 0.15), handL: talk(t, DX + 0.8, 0.5, -1, 2), wL: 0.7, ...moodAt(t, [[0, 'neutral'], [T.sangre + 0.5, 'sly']]) }, 3);
    F1.head.getWorldPosition(heads.f1); F2.head.getWorldPosition(heads.f2);
    G(xM[0], heads.f1, 0.0, 0.55, popIn(t, T.fuego + 0.1, T.sangre - 0.15) * 0.55, 0.1 * Math.sin(t * 5));
    G(xM[1], heads.f2, 0.0, 0.55, popIn(t, T.sangre + 0.35, S.deck3[1]) * 0.55, 0.1 * Math.sin(t * 5));
  }
  if (inS(t, 'cab1')) {
    const stoop = prog(t, S.cab1[0] + 0.1, S.cab1[0] + 0.6);
    fp(F1, { x: BED - 1.0, z: 0.55, face: 0.3, crouch: 0.7 * stoop, lean: 0.3 * stoop, look: V(BED + 0.1, 0.1, -0.6), handR: V(BED - 0.25, 0.35, 0.35), wR: stoop, ...moodAt(t, [[0, 'neutral'], [T.espada, 'surprised'], [T.cama + 0.6, 'worried']]) }, 1);
    fp(F2, { x: BED + 1.35, z: 0.7, face: -0.5, look: V(BED + 0.1, 0.5, 0.5), handL: V(BED + 1.0, 1.3, 0.8), wL: win(t, T.espada, c[5], 0.2), y: hop(t, T.espada + 0.2, 0.14), ...moodAt(t, [[0, 'neutral'], [T.espada + 0.1, 'surprised']]) }, 2);
    F1.head.getWorldPosition(heads.f1); F2.head.getWorldPosition(heads.f2);
    G(bang[0], heads.f2, 0.25, 0.55, popIn(t, T.espada, c[5] - 0.05) * 0.75, 0.1 * Math.sin(t * 7));
    sparks.forEach((m, i) => G(m, tmp.set(BED + 0.55, 0.3, -0.5), [-0.5, 0.5, -0.3, 0.3, 0.0, 0.7][i], [0.25, 0.3, -0.05, -0.05, 0.4, 0.1][i], popIn(t, T.espada + 0.15, c[5]) * (0.6 + 0.4 * Math.sin(t * 9 + i * 1.6)), t * 2 + i));
  }
  if (inS(t, 'deck4')) {
    const bx = BOATX;
    const look = win(t, T.raro + 0.2, T.bote + 0.5, 0.2);
    fp(F1, { x: bx - 1.25, z: 0.9, face: 0.5, look: toCam(bx - 1.25, 1.5), handR: V(bx - 0.85, 1.75, 1.1), wR: 1, ...moodAt(t, [[0, 'neutral'], [T.bote, 'surprised'], [T.noesta + 0.4, 'worried']]), y: hop(t, T.bote, 0.12) }, 1);
    fp(F2, { x: bx + 1.25, z: 0.9, face: -0.5, look: toCam(bx + 1.25, 1.5), handL: V(bx + 0.75, 1.1, 1.2), wL: win(t, T.bote - 0.1, c[6] - 0.5, 0.2), handR: V(bx + 1.65, 1.0, 1.2), wR: 0.5, ...moodAt(t, [[0, 'neutral'], [T.bote, 'worried']]) }, 2);
    F1.head.getWorldPosition(heads.f1); F2.head.getWorldPosition(heads.f2); F3.head.getWorldPosition(heads.f3);
    G(qM[0], heads.f1, 0.0, 0.52, popIn(t, T.raro, T.bote) * 0.7, 0.1 * Math.sin(t * 6)); G(qM[1], heads.f2, 0.3, 0.5, popIn(t, T.bote + 0.4, c[6]) * 0.7, 0.1 * Math.sin(t * 6 + 1));
  }
  if (inS(t, 'cab2')) {
    fp(F1, { x: INS - 0.2, z: 0.6, face: 0.15, look: V(INS - 0.6, 2.0, 2.0), handR: V(INS + 0.3, 1.5, 0.9), wR: win(t, T.instr, c[6], 0.2), lean: 0.1, ...moodAt(t, [[0, 'neutral'], [T.instr - 0.1, 'surprised'], [c[6] - 1.1, 'worried']]) }, 1);
    fp(F2, { x: INS + 0.9, z: 0.5, face: -0.45, look: V(INS + 0.3, 1.9, 1.5), handL: talk(t, INS + 0.9, 0.5, -1, 4), wL: 0.8, ...moodAt(t, [[0, 'neutral'], [T.instr, 'worried']]) }, 2);
    F1.head.getWorldPosition(heads.f1); F2.head.getWorldPosition(heads.f2);
    qM.slice(0, 3).forEach((m, i) => G(m, tmp.set(INS + [-0.45, 0.05, 0.5][i], 2.2 + [0.1, 0.25, -0.05][i], -2.2), 0, 0.04 * Math.sin(t * 5 + i), popIn(t, T.instr + 0.1 + i * 0.12, c[6]) * 0.6, 0.12 * Math.sin(t * 4 + i)));
  }
  if (inS(t, 'holdT')) {
    // teoría: vapores del alcohol; la familia y la tripulación se asustan
    const vp = prog(t, T.vapores - 0.2, T.vapores + 0.6), run = prog(t, T.explo - 0.15, T.explo + 0.7);
    const sc = 1.0;
    const cx = HX - 0.15, sx = [HX - 1.1, HX + 0.95, HX + 1.95];
    const worry = (x) => moodAt(t, [[0, 'neutral'], [T.paso + 0.1, 'surprised'], [T.vapores + 0.5, 'worried'], [T.asust, 'surprised']]);
    showW(CAPT, lerp(cx, cx - 2.8, run), 0, 0.9, sc, { face: lerp(0.35, -PI / 2, run), walk: run > 0 ? 1 : 0, phase: run * 5, look: V(cx, 1.4, 5), handR: V(cx + 0.3, 1.5, 1.3), wR: 0.6 * (1 - run), ...worry(), y: hop(t, T.asust, 0.14) }, t, 4);
    SAIL7.slice(0, 3).forEach((wr, i) => showW(wr, lerp(sx[i], sx[i] - 3.6, run), 0, 0.8 + 0.1 * i, sc, { face: lerp(i % 2 ? -0.4 : 0.3, -PI / 2, run), walk: run > 0 ? 1 : 0, phase: run * 5 + i, look: V(sx[i], 1.4, 5), handL: talk(t, sx[i], 0.8, -1, i), wL: (1 - run) * 0.6, ...worry(), y: hop(t, T.asust + 0.08 * i, 0.12) }, t, 9 + i));
    CAPT.t.head.getWorldPosition(heads.cap); SAIL7[0].t.head.getWorldPosition(heads.f1);
    G(qM[0], heads.cap, 0.0, 0.52, popIn(t, T.paso, T.teoria + 0.3) * 0.7, 0.1 * Math.sin(t * 6));
    G(bang[0], heads.cap, -0.3, 0.5, popIn(t, T.miedo - 0.2, c[8]) * 0.8, 0.1 * Math.sin(t * 7)); G(bang[1], heads.f1, 0.3, 0.5, popIn(t, T.asust, c[8]) * 0.8, 0.1 * Math.sin(t * 7 + 1));
    // vapores: bolitas chicas que suben de los barriles
    vap.forEach((m, i) => { const u = ((t - T.vapores + 0.2) * 0.55 + i / 16) % 1; m.visible = vp > 0.02; const bx = HX - 3 + (i % 8) * 1.0; m.position.set(bx + 0.15 * Math.sin(t * 2 + i), 1.8 + 1.6 * u * vp, -1.5 + 0.7 * ((i * 5) % 4) / 3); m.scale.setScalar((0.8 + 0.9 * u) * vp); m.material.opacity = 0.8 * (1 - u * u) * vp; });
  }
  if (inS(t, 'hold3')) {
    const nod = Math.max(0, Math.sin(t * 8)) * win(t, S.hold3[0] + 0.5, S.hold3[1], 0.2);
    fp(F1, { x: HX + 4.3, z: 0.7, face: 0.15, look: V(HX + 4.7, 1.2, 3.0), handR: V(HX + 4.75 + 0.05 * nod, 1.0, 0.1), wR: 1, handL: V(HX + 4.05, 1.1, 0.4), wL: 0.5, ...moodAt(t, [[0, 'neutral'], [S.hold3[0] + 0.6, 'happy']]) }, 1);
    fp(F2, { x: HX + 5.4, z: 0.8, face: -0.5, look: toCam(HX + 5.4, 1.4), handL: talk(t, HX + 5.4, 0.8, -1, 2), wL: 0.8, ...moodAt(t, [[0, 'neutral'], [S.hold3[0] + 0.6, 'happy']]) }, 2);
    F1.head.getWorldPosition(heads.f1); F2.head.getWorldPosition(heads.f2);
    G(okM[0], heads.f1, 0.0, 0.52, popIn(t, T.carga9 + 0.3, S.hold3[1]) * 0.7, 0.1 * Math.sin(t * 6)); G(okM[1], heads.f2, 0.0, 0.52, popIn(t, T.carga9 + 0.5, S.hold3[1]) * 0.7, 0.1 * Math.sin(t * 6 + 1));
  }
  if (inS(t, 'deck5')) {
    const sh = prog(t, S.deck5[0] + 0.1, S.deck5[0] + 0.4);
    const xs = [DX + 6.85, DX + 7.7, DX + 8.55];
    fp(F1, { x: xs[0], z: 0.5, face: 0.45, look: toCam(xs[0], 1.5), handR: V(xs[0] + 0.55, 1.2 + 0.25 * sh, 0.75), wR: sh, handL: V(xs[0] - 0.4, 1.2 + 0.25 * sh, 0.75), wL: sh, ...moodAt(t, [[0, 'neutral'], [S.deck5[0] + 0.2, 'worried']]) }, 1);
    fp(F2, { x: xs[1], z: 0.45, face: 0.0, look: toCam(xs[1], 1.5), tilt: 0.14 * Math.sin(t * 5), handL: V(xs[1] - 0.35, 1.35, 0.7), wL: sh, handR: V(xs[1] + 0.35, 1.35, 0.7), wR: sh, ...moodAt(t, [[0, 'neutral'], [S.deck5[0] + 0.3, 'worried']]) }, 2);
    fp(F3, { x: xs[2], z: 0.5, face: -0.45, look: toCam(xs[2], 1.5), handL: V(xs[2] - 0.5, 1.2 + 0.25 * sh, 0.75), wL: sh, handR: V(xs[2] + 0.4, 1.2 + 0.25 * sh, 0.75), wR: sh, ...moodAt(t, [[0, 'neutral'], [S.deck5[0] + 0.1, 'surprised']]) }, 3);
    F1.head.getWorldPosition(heads.f1); F2.head.getWorldPosition(heads.f2); F3.head.getWorldPosition(heads.f3);
    qM.slice(0, 3).forEach((m, i) => G(m, [heads.f1, heads.f2, heads.f3][i], 0.0, 0.5 + 0.04 * Math.sin(t * 5 + i), popIn(t, S.deck5[0] + 0.25 + i * 0.1, c[9]) * 0.75, 0.12 * Math.sin(t * 4 + i)));
  }
  if (inS(t, 'myth') || inS(t, 'writer')) {
    // la mesa con comida humeante, tachada: es un mito
    steam.forEach((m, i) => { const u = ((t * 0.7 + i / 8) % 1); m.visible = inS(t, 'myth'); m.position.set(MT + (i % 2 ? 0.7 : -0.7) * (i < 4 ? 1 : 0) + (i >= 4 ? 0.1 * Math.sin(t * 3 + i) : 0.08 * Math.sin(t * 3 + i)), 1.15 + 0.7 * u, -0.1); m.scale.setScalar(0.7 + 1.4 * u); m.material.opacity = 0.6 * (1 - u); });
    G(xM[2], tmp.set(MT, 1.6, 0.1), 0, 0.2, popIn(t, T.mito, T.escr - 0.15) * 1.7, 0.1 * Math.sin(t * 6));
    // el escritor garabatea y los papeles vuelan
    const wt = t >= S.writer[0] - 0.9;
    if (wt) {
      const sc = 0, w = t < S.writer[0] ? prog(t, S.writer[0] - 0.9, S.writer[0] - 0.2) : 1;
      show(WRT, { x: WR - 0.15, y: 0.02, z: 0.9, crouch: 0.4, face: 0.1, look: toCam(WR - 0.15, 1.3), handR: V(WR - 0.1 + 0.1 * Math.sin(t * 14), 1.0 + 0.04 * Math.abs(Math.sin(t * 14)), 0.6), wR: 1, handL: V(WR - 0.5, 1.0, 0.6), wL: 0.5, ...moodAt(t, [[0, 'neutral'], [T.escr, 'sly'], [T.diarios, 'happy']]) }, t, 11);
      WRT.head.getWorldPosition(heads.wr);
      papers.forEach((m, i) => { const u = ((t - (T.diarios - 0.1 + i * 0.18)) / 1.3); m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(WR + 0.2 + (i - 2) * 0.42 + 0.25 * Math.sin(u * 5 + i), 1.1 + 1.8 * u, 0.4 + 0.1 * i); m.rotation.z = 0.5 * Math.sin(u * 6 + i); m.scale.setScalar(0.9); });
    }
  }
}

// ---------------- cámara ----------------
k.shots([
  // MAR: la imagen más fuerte desde el cuadro 0 (marineros en el bote, el barco vacío detrás)
  { t: 0, pos: [-1.2, 2.2, 10.2], look: [-1.2, 1.9, 1.5] },
  { t: 1.35, pos: [-1.65, 1.6, 7.6], look: [-1.65, 1.35, 2.4] },
  { t: 2.55, pos: [-0.9, 2.5, 13.5], look: [-0.9, 2.0, 1.0] },
  // bodega: carga intacta
  { t: c[1], pos: [HX + 0.2, 1.5, 6.4], look: [HX + 0.2, 1.3, 0], cut: true },
  { t: c[1] + 0.85, pos: [HX - 0.6, 1.3, 3.2], look: [HX - 0.6, 1.2, 0.6] },
  // fila de la tripulación
  { t: T.diez - 0.15, pos: [CR, 1.15, 8.0], look: [CR, 0.95, 0], cut: true },
  { t: T.desap - 0.1, pos: [CR, 1.15, 6.6], look: [CR, 0.9, 0] },
  { t: T.nena - 0.12, pos: [CR, 0.75, 2.9], look: [CR, 0.7, 0.6] },
  // mar: ven el barco, deciden subir
  { t: c[2], pos: [-1.3, 1.9, 8.2], look: [-1.3, 1.6, 2.0], cut: true },
  { t: T.vueltas - 0.15, pos: [0.8, 3.1, 14.5], look: [0.7, 2.7, 0] },
  { t: T.deciden - 0.15, pos: [0.3, 1.7, 5.4], look: [0.3, 1.1, 1.0], glide: false },
  // cubierta
  { t: c[3], pos: [DX - 0.9, 1.6, 8.6], look: [DX - 0.9, 1.4, 0.2], cut: true },
  { t: T.escot - 0.15, pos: [HAT, 1.5, 5.8], look: [HAT, 0.8, 0.9] },
  // bodega: agua
  { t: S.hold2[0], pos: [HX, 1.4, 6.6], look: [HX, 0.95, 0.9], cut: true },
  { t: T.agua + 0.35, pos: [HX, 1.1, 6.0], look: [HX, 0.8, 1.0] },
  // cubierta: sin señales de pelea
  { t: S.deck2[0], pos: [DX + 1.5, 1.6, 8.2], look: [DX + 1.5, 1.45, 0.4], cut: true },
  { t: T.pelea - 0.2, pos: [DX + 1.5, 1.5, 6.0], look: [DX + 1.5, 1.4, 0.5] },
  { t: S.deck3[0], pos: [DX - 0.25, 1.6, 9.6], look: [DX - 0.25, 1.4, 0.4] },
  { t: T.sangre - 0.1, pos: [DX - 0.3, 1.1, 5.6], look: [DX - 0.3, 0.7, 0.9] },
  // camarote: la espada
  { t: S.cab1[0], pos: [BED - 0.3, 1.5, 7.8], look: [BED - 0.3, 1.0, 0], cut: true },
  { t: T.espada + 0.1, pos: [BED - 0.5, 0.95, 5.4], look: [BED - 0.5, 0.55, -0.4] },
  { t: T.cama - 0.2, pos: [BED - 0.45, 0.85, 4.7], look: [BED - 0.45, 0.45, -0.5] },
  // cubierta: no está el bote
  { t: c[5], pos: [BOATX, 1.8, 11.6], look: [BOATX, 1.4, 0.6], cut: true },
  { t: T.bote - 0.05, pos: [BOATX, 1.7, 11.0], look: [BOATX, 1.1, 0.5] },
  { t: T.noesta + 0.35, pos: [BOATX, 1.7, 7.6], look: [BOATX, 1.2, 0.4] },
  // camarote: instrumentos
  { t: S.cab2[0], pos: [INS + 0.2, 1.8, 6.4], look: [INS + 0.2, 1.8, 0], cut: true },
  { t: T.instr + 0.35, pos: [INS + 0.35, 2.0, 3.6], look: [INS + 0.35, 1.9, -1.0] },
  // mar: el bote se va
  { t: c[6], pos: [-0.8, 1.8, 9.8], look: [-0.8, 1.3, 2.2], cut: true },
  { t: T.fueron - 0.1, pos: [2.3, 1.7, 9.8], look: [2.3, 1.3, 2.2], glide: true },
  { t: T.jamas - 0.15, pos: [4.6, 2.0, 12.5], look: [5.0, 1.2, 0.5], glide: true },
  // bodega: teoría de los vapores
  { t: c[7], pos: [HX + 0.1, 1.5, 7.4], look: [HX + 0.1, 1.2, 0.5], cut: true },
  { t: T.teoria - 0.1, pos: [HX - 0.2, 1.6, 6.6], look: [HX - 0.2, 1.2, 0.8] },
  { t: T.vapores - 0.1, pos: [HX + 0.4, 2.1, 8.8], look: [HX + 0.4, 1.8, -0.5] },
  { t: T.asust - 0.15, pos: [HX + 0.4, 1.6, 6.4], look: [HX + 0.4, 1.4, 0.8] },
  { t: T.miedo - 0.1, pos: [HX + 0.1, 1.6, 7.4], look: [HX + 0.1, 1.5, 0.6] },
  // mar: ola
  { t: c[8], pos: [0.7, 2.6, 11.5], look: [1.0, 2.3, 0.5], cut: true },
  // piratas
  { t: S.seaP[0], pos: [-1.5, 1.8, 8.6], look: [-1.5, 1.4, 2.2] },
  { t: S.seaP[0] + 1.0, pos: [-1.0, 1.7, 6.6], look: [-1.0, 1.4, 2.4] },
  // bodega: la carga seguía ahí
  { t: S.hold3[0], pos: [HX + 4.85, 1.5, 6.8], look: [HX + 4.85, 1.2, 0.2], cut: true },
  { t: S.hold3[0] + 0.7, pos: [HX + 4.85, 1.45, 6.2], look: [HX + 4.85, 1.25, 0.4] },
  // cubierta: nada se probó
  { t: S.deck5[0], pos: [DX + 7.7, 1.6, 7.2], look: [DX + 7.7, 1.4, 0.4], cut: true },
  { t: S.deck5[0] + 0.5, pos: [DX + 7.7, 1.5, 5.6], look: [DX + 7.7, 1.4, 0.5] },
  // el mito
  { t: c[9], pos: [MT, 1.5, 5.6], look: [MT, 1.1, 0], cut: true },
  { t: T.mito - 0.2, pos: [MT, 1.4, 4.0], look: [MT, 1.2, 0.2] },
  { t: S.writer[0] - 0.9, pos: [WR - 0.1, 1.5, 6.4], look: [WR - 0.1, 1.1, 0.6], cut: true },
  { t: T.diarios - 0.2, pos: [WR - 0.1, 1.5, 4.9], look: [WR - 0.1, 1.3, 0.7] },
  // final: otra vez el barco (cierra como abre)
  { t: c[10], pos: [-1.2, 2.2, 10.2], look: [-1.2, 1.9, 1.5], cut: true },
  { t: T.nadie2 - 0.15, pos: [-1.65, 1.6, 7.6], look: [-1.65, 1.35, 2.4] },
  { t: T.flot - 0.2, pos: [-0.9, 2.5, 13.5], look: [-0.9, 2.0, 1.0] },
  { t: T.bordo2 - 0.4, pos: [-1.0, 2.3, 11.0], look: [-1.0, 1.9, 1.0] },
], { sway: 0.02, push: 0.07, move: 0.28 });

// ---------------- carteles ----------------
const Tg = (text, from, to, big = true, extra = {}) => tag({ text, big, off: BIG, from, to, ...extra });
Tg('Atlántico, 1872', 0.0, T.nadie - 0.15);
Tg('¡Sin nadie a bordo!', T.nadie - 0.05, c[1] - 0.05);
Tg('Carga intacta', c[1] + 0.1, T.diez - 0.2);
Tg('Diez desaparecidos', T.diez - 0.1, T.nena - 0.2);
Tg('Una nena de 2 años', T.nena - 0.12, c[2] - 0.08);
Tg('A la deriva', c[2] + 0.05, T.deciden - 0.1);
Tg('Suben a bordo', T.deciden, c[3] - 0.1);
Tg('Escotillas abiertas', T.escot - 0.1, T.agua - 0.3);
Tg('Agua en la bodega', T.agua - 0.22, T.pero4 - 0.15);
Tg('Sin señales de pelea', T.pero4 - 0.05, c[4] - 0.05);
Tg('Sin fuego', c[4] + 0.05, T.sangre - 0.2);
Tg('Sin sangre', T.sangre - 0.15, T.espada - 0.2);
Tg('Una espada', T.espada - 0.1, T.cama - 0.1);
Tg('Bajo la cama', T.cama - 0.05, c[5] - 0.05);
Tg('Lo más raro…', c[5] + 0.05, T.bote - 0.1);
Tg('¡Sin bote!', T.bote - 0.05, T.instr - 0.35);
Tg('Faltan instrumentos', T.instr - 0.1, c[6] - 0.05);
Tg('Se fueron en el bote', c[6] + 0.45, T.jamas - 0.15);
Tg('Nunca más se supo', T.jamas - 0.1, c[7] - 0.05);
Tg('¿Qué pasó?', c[7] + 0.05, T.teoria - 0.2);
Tg('Teoría: vapores', T.teoria - 0.1, T.asust - 0.1);
Tg('¿Explosión?', T.miedo - 0.15, c[8] - 0.05);
Tg('Maremoto', c[8] + 0.1, T.pirat - 0.2);
Tg('Piratas', T.pirat - 0.1, T.carga9 - 0.2);
Tg('La carga seguía ahí', T.carga9 - 0.1, T.probar - 0.3);
Tg('Nada se probó', T.probar - 0.2, c[9] - 0.05);
Tg('Comida caliente', c[9] + 0.05, T.mito - 0.1);
Tg('¡Mito!', T.mito - 0.05, T.escr - 0.2);
Tg('Escritores y diarios', T.escr - 0.1, c[10] - 0.05);
Tg('Hasta hoy…', c[10] + 0.0, T.nadie2 + 0.3);
Tg('¿Qué les pasó?', T.nadie2 + 0.35, END + 1);

// ---------------- sonidos ----------------
sfx(0, 'boom', 0.5);
sfx(T.diez - 0.2, 'thud', 0.45);
for (let i = 0; i < 10; i++) sfx(T.desap + 0.05 + (i < 7 ? i * 0.12 : i === 7 ? 0.95 : i === 8 ? 1.2 : (T.anos + 0.4 - T.desap)), 'puff', 0.4);
sfx(T.escot, 'thud', 0.4); sfx(T.agua, 'splash', 0.45);
sfx(T.espada, 'clang', 0.4);
sfx(T.bote - 0.3, 'riser_to', 0.8); sfx(T.bote, 'boom', 0.4);
sfx(c[6] + 0.45 - 0.0, 'riser_to', 1); sfx(c[6] + 0.45, 'boom', 0.55);
sfx(T.vapores, 'hiss', 0.4); sfx(T.explo, 'thud', 0.4);
sfx(c[8] + 0.2, 'riser', 0.6); sfx(c[8] + 1.2, 'boom', 0.45);
sfx(T.mito - 0.05, 'clang', 0.5);
sfx(T.nadie2, 'boom', 0.45);

k.run(frame);
