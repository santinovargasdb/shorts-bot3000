// Episodio (En 60 Segundos, serie "si-te-pasa", 2ª persona): qué pasa de verdad si te quedás encerrado en un ascensor.
// Tres decorados lado a lado en x: CABINA (0, "A"), POZO del ascensor (40, "B") y HALL con rescatistas (80, "L").
// Lista de tomas (una cada ~1,5-2 s, ver k.shots abajo):
//   0 cabina ancha (frena de golpe, luz parpadea, cartel ¡ENCERRADO!) · 1,25 cara · 2,2 display parpadea · 3,6 golpea la puerta
//   4,7 manos en la puerta · 5,6 "lo peor" · 6,5 pozo: la cabina frena · 7,4 lámpara · 8,7 cables "¿se cortó?"
//   10,4 cables · 12,3 "2 a 6" · 14,3 edificio alto · 15,9 un cable · 17,1 cabina · 18,3 carga · 19,9 ¿y si todos?
//   22 zapatas · 23,3 tensión · 24,3 CAE · 26,4 sigue la caída · 26,5 zapatas aprietan · 28 se clava
//   29,7 cabina: miedo al aire · 31 garganta · 33,4 mirá · 34,6 rejilla · 36,4 otra rejilla · 37,3 respira · 38,8 pensás
//   40 ya sé · 40,6 trampilla · 42,1 modo película · 43,3 X en la trampilla · 44,6 hall rescatistas · 45,9 puerta · 47,2 X puerta
//   48,3 display sin señal · 50,3 forzar · 51,4 manos · 52 lo único · 53,8 botón alarma · 55,4 espera
//   56,4 hall técnico+bomberos · 57,5 · 58,4 · 59,3 se abre · 60,4 cabina (loop) · 62,5 respirá · 63,4 pedí ayuda · 64,4 quieto
// Todas las partículas con tamaños ABSOLUTOS (nada de setScalar sobre geometría de tamaño 1 sin querer).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, painting, windowPic } from '/lib/decor.js';

const k = await setup('ascensor', { sky: [[0, '#46505e'], [1, '#7b8796']] });
const { scene, camera, c, at, END, sfx, tag, BIG } = k;
scene.add(camera);
const BX = 40, LX = 80;

// ---------- tiempos (todo sale de la voz) ----------
const K = {};
K.frena = at('frena', c[2]); K.luz = at('luz', c[2]); K.corto = at('corto', c[2]); K.pensas1 = at('pensas', c[2]);
K.cuelga = at('cuelga', c[3]); K.entre = at('entre', c[3]); K.cables = at('cables', c[3]); K.edif = at('edificios', c[3]);
K.cada = at('cada', c[4]); K.entera = at('entera', c[4]); K.carga = at('carga', c[4]); K.cuarto = at('cuarto', c[4]);
K.cortaran = at('cortaran', c[5]); K.todos = at('todos', c[5]); K.freno = at('freno', c[5]); K.emerg = at('emergencia', c[5]);
K.voz6 = at('si', c[6]); K.baja = at('baja', c[6]); K.aprietan = at('aprietan', c[6]); K.rieles = at('rieles', c[6]); K.clava = at('clava', c[6]);
K.miedo = at('miedo', c[7]); K.aire = at('aire', c[7]);
K.mira = at('mira', c[8]); K.herm = at('hermetica', c[8]); K.aber = at('aberturas', c[8]); K.noterm = at('termina', c[8]);
K.pensas = at('pensas', c[9]); K.ya = at('ya', c[9]); K.salgo = at('salgo', c[9]); K.tramp = at('trampilla', c[9]); K.pelis = at('peliculas', c[9]) - 0.5;
K.resc = at('rescatistas', c[10]); K.puertas = at('puertas', c[10]); K.abren = at('abren', c[10]); K.senal = at('senal', c[10]);
K.forz = at('forzarlas', c[11]); K.unico = at('unico', c[11]); K.aprietas = at('aprietas', c[11]); K.boton = at('boton', c[11]); K.alarma = at('alarma', c[11]); K.esperas = at('esperas', c[11]);
K.tecnico = at('tecnico', c[12]); K.bomb = at('bomberos', c[12]); K.sacarte = at('sacarte', c[12]);
K.voz13 = at('si', c[13]); K.frena13 = at('frena', c[13]); K.resp = at('respira', c[13]); K.pedi = at('pedi', c[13]); K.muev = at('muevas', c[13]);
// cambios de lugar
const S1 = K.frena - 0.2, S2 = K.luz - 0.35, S3 = K.pensas1 - 0.15, S4 = c[7] + 0.1, S5 = K.resc - 0.2, S6 = K.puertas - 0.3, S7 = c[12], S8 = c[13] + 0.4;
const SETS = [[0, 'A'], [S1, 'B'], [S2, 'A'], [S3, 'B'], [S4, 'A'], [S5, 'L'], [S6, 'A'], [S7, 'L'], [S8, 'A']];
const where = t => { let w = 'A'; for (const [s, n] of SETS) if (t >= s) w = n; return w; };
const FALL = K.voz6, CLAMP = K.aprietan;                  // la cabina cae desde FALL y los frenos aprietan en CLAMP
const P = { a: V(0, 0, 0), b: V(0, 0, 0), h: V(0, 0, 0), tech: V(0, 0, 0), fire: V(0, 0, 0), t1: V(0, 0, 0), t2: V(0, 0, 0) };
const easeIO = u => u * u * (3 - 2 * u);

// ---------- cabina (se usa dos veces: la de adentro "A" y la que cuelga en el pozo "B") ----------
const CW = 1.3, CH = 2.8, ZB = -1.2, ZF = 1.4;
const ALARM = V(0.98, 0.96, ZB + 0.06), BTN2 = V(0.98, 1.42, ZB + 0.06);
function buildCab(root, inside) {
  const R = {};
  picture(root, 2 * CW, CH, 0, CH / 2, ZB, (g, W, H) => {            // pared del fondo con las puertas
    const s = W / 2.6, X = x => (x + 1.3) * s, Y = y => H - y * s;
    g.fillStyle = '#d3dae3'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#a9b3bf'; g.lineWidth = 3; for (const x of [-1.05, -0.85, 0.75, 1.05]) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), H); g.stroke(); }
    g.fillStyle = '#6d7886'; g.fillRect(0, Y(0.14), W, 0.14 * s);
    g.fillStyle = '#1e1428'; g.fillRect(X(-0.54), Y(2.19), 1.08 * s, 2.19 * s);
    for (const [x0, w0] of [[-0.5, 0.49], [0.01, 0.49]]) {
      const gr = g.createLinearGradient(X(x0), 0, X(x0 + w0), 0); gr.addColorStop(0, '#aab4c0'); gr.addColorStop(0.5, '#cdd5de'); gr.addColorStop(1, '#a3adba');
      g.fillStyle = gr; g.fillRect(X(x0), Y(2.15), w0 * s, 2.15 * s);
      g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(X(x0) + i * w0 * s / 8, Y(2.1)); g.lineTo(X(x0) + i * w0 * s / 8, Y(0.1)); g.stroke(); }
    }
    g.fillStyle = '#1e1428'; g.fillRect(X(-0.012), Y(2.15), 0.024 * s, 2.15 * s);
    g.fillStyle = '#6d7886'; g.fillRect(0, Y(2.88), W, 0.1 * s);
  }, 512);
  const sideW = (x, ry) => picture(root, 2.6, CH, x, CH / 2, 0.1, (g, W, H) => {
    const s = W / 2.6; g.fillStyle = '#c4ced9'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#a2adba'; g.lineWidth = 3; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(i * W / 5, 0); g.lineTo(i * W / 5, H); g.stroke(); }
    g.fillStyle = '#6d7886'; g.fillRect(0, H - 0.14 * s, W, 0.14 * s);
    g.fillStyle = '#1e1428'; g.fillRect(0, H - 0.98 * s, W, 0.1 * s); g.fillStyle = '#9aa5b3'; g.fillRect(0, H - 0.96 * s, W, 0.06 * s);      // pasamanos
    for (const x of [0.25, 1.3, 2.35]) { g.fillStyle = '#1e1428'; g.fillRect(x * s - 5, H - 0.98 * s, 10, 0.12 * s); }
  }, 512).rotateY(ry);
  sideW(-CW, PI / 2); sideW(CW, -PI / 2);
  const floor = surface(root, tex.tiles({ base: '#8d97a4', line: '#677281', n: 4 }, 2, 2), 2.6, 2.6, 0, 0.003, 0.1, true);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ color: 0xaeb7c2, side: THREE.DoubleSide })); ceil.rotation.x = PI / 2; ceil.position.set(0, CH, 0.1); root.add(ceil);
  R.lampMat = new THREE.MeshBasicMaterial({ color: 0xfff6c8, side: THREE.DoubleSide });
  const lampM = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.45), R.lampMat); lampM.rotation.x = PI / 2; lampM.position.set(0, CH - 0.01, -0.45); root.add(lampM);
  R.hatch = block(root, 0x7e8896, -0.4, 0.4, CH - 0.06, CH, 1.0, 0.2, 0.012);                 // trampilla del techo
  block(root, 0x23262d, -0.1, 0.1, CH - 0.09, CH - 0.06, 0.64, 0.56, 0.01);
  R.display = k.sign('3', 0.3, 0.24, { bg: '#1e1428', fg: '#ffd23a' }); R.display.position.set(0, 2.64, ZB + 0.02); root.add(R.display);
  picture(root, 0.5, 1.2, 0.98, 1.25, ZB + 0.02, (g, W, H) => {            // botonera, intercomunicador y alarma
    g.fillStyle = '#1e1428'; g.beginPath(); g.roundRect(0, 0, W, H, 14); g.fill(); g.fillStyle = '#3b424d'; g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, 10); g.fill();
    g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, H * 0.14, W * 0.3, 0, 7); g.fill(); g.fillStyle = '#8d97a4'; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { g.beginPath(); g.arc(W / 2 + (b - 1) * 14, H * 0.14 + (a - 1) * 14, 4, 0, 7); g.fill(); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = W * (0.3 + 0.4 * j), y = H * (0.34 + i * 0.12); g.fillStyle = '#1e1428'; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.fillStyle = '#d9dee6'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); }
    g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, H * 0.84, 24, 0, 7); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(W / 2, H * 0.84, 19, 0, 7); g.fill();
    g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W / 2, H * 0.835, 8, PI, 0); g.fillRect(W / 2 - 8, H * 0.835, 16, 5); g.fill();
  }, 128);
  for (const x of [-1, 1]) picture(root, 0.42, 0.2, x * 0.95, 2.55, ZB + 0.02, (g, W, H) => {       // rejillas de ventilación
    g.fillStyle = '#1e1428'; g.fillRect(0, 0, W, H); g.fillStyle = '#6d7886'; g.fillRect(5, 5, W - 10, H - 10);
    g.fillStyle = '#1e1428'; for (let i = 0; i < 5; i++) g.fillRect(14, 12 + i * 12, W - 28, 6);
  }, 128);
  block(root, 0x5d6772, -1.45, 1.45, CH, CH + 0.18, ZF + 0.1, ZB - 0.1, 0.014);
  block(root, 0x5d6772, -1.45, 1.45, -0.2, 0, ZF + 0.1, ZB - 0.1, 0.014);
  if (inside) {
    block(root, 0x5d6772, -1.6, 1.6, CH, CH + 4, ZF + 0.25, ZF, 0.02);
    block(root, 0x4a525e, -1.6, 1.6, -3, 0, ZF + 0.25, ZF, 0.02);
  }
  return R;
}
const cabA = new THREE.Group(); scene.add(cabA);
const A = buildCab(cabA, true);
k.plane(scene, 0x5d6772, 16, 12, 0, 2, ZB - 0.3);                                  // por si algo asoma detrás de la cabina

// ---------- pozo (B) ----------
const BW = 9, BH = 26, BY0 = -5;
picture(scene, BW, BH, BX, BY0 + BH / 2, -1.9, (g, W, H) => {
  const s = W / BW, X = x => (x + BW / 2) * s, Y = y => H - (y - BY0) * s;
  const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#7e8a9a'); gr.addColorStop(0.5, '#9aa6b5'); gr.addColorStop(1, '#7e8a9a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(40,50,64,0.35)'; g.lineWidth = 2; for (let y = BY0; y < 21; y += 0.9) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); }
  for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(40,50,64,0.25)'; g.fillRect(((i * 97) % 1000) / 1000 * W, ((i * 53) % 1000) / 1000 * H, 6, 3); }
  [[0, '1'], [4.4, '2'], [8.8, '3'], [13.2, '4']].forEach(([y, n]) => {
    g.fillStyle = '#1e1428'; g.fillRect(X(-0.74), Y(y + 2.3), 1.48 * s, 2.3 * s); g.fillStyle = '#b3bcc8'; g.fillRect(X(-0.68), Y(y + 2.24), 1.36 * s, 2.24 * s);
    g.fillStyle = '#1e1428'; g.fillRect(X(-0.01), Y(y + 2.24), 0.02 * s, 2.24 * s);
    g.fillStyle = '#ffd23a'; g.font = `800 ${0.4 * s}px Montserrat`; g.textAlign = 'center'; g.fillText(n, X(0), Y(y + 2.5));
  });
}, 512);
for (const x of [-1.45, 1.45]) { block(scene, 0x7a8594, BX + x - 0.06, BX + x + 0.06, -4, 16, 0.2, -0.15, 0.012); for (let y = -3; y < 16; y += 3) block(scene, 0x5d6772, BX + x - 0.04, BX + x + 0.04, y, y + 0.12, -0.15, -1.9, 0.01); }
block(scene, 0x4a525e, BX - 4.5, BX + 4.5, 16.2, 20, 1.0, -1.9, 0.02);             // cuarto de máquinas
block(scene, 0x2f3540, BX - 3, BX + 3, 15.9, 16.2, 1.0, -1.9, 0.014);
block(scene, 0x4a525e, BX - 4.5, BX + 4.5, -5, -2.2, 1.0, -1.9, 0.02);              // fondo del pozo
const SHEAVE_Y = 15.5;
const sheave = k.wheel(scene, BX, SHEAVE_Y, -0.4, 0.55); const gov = k.wheel(scene, BX + 2.0, 14.6, -0.3, 0.32);
block(scene, 0x2f3540, BX + 1.82, BX + 2.18, 14.2, 15.5, -0.2, -0.45, 0.01);
const cabB = new THREE.Group(); cabB.position.set(BX, 6.6, 0); scene.add(cabB);
const B = buildCab(cabB, false);
// zapatas del freno de emergencia (grises hasta que aprietan)
const shoeMat = flat(0xd9a441);
const shoes = [-1, 1].map(s => { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.3), shoeMat), 0.014); m.position.set(s * 1.3, 0.1, 0.1); cabB.add(m); return m; });
// cables
const CAB_N = 6, cableMats = [], cables = [], topStubs = [], roofStubs = [];
for (let i = 0; i < CAB_N; i++) {
  const x = BX + (i - 2.5) * 0.3, mat = flat(0x9aa3b0); cableMats.push(mat);
  const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 8), mat), 0.012); m.position.x = x; scene.add(m); cables.push(m);
  const piv = new THREE.Group(); piv.position.set(x, SHEAVE_Y, 0); scene.add(piv); const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.0, 8), flat(0x9aa3b0)), 0.012); st.position.y = -0.5; piv.add(st); piv.visible = false; topStubs.push(piv);
  const rs = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.4, 8), flat(0x9aa3b0)), 0.012); rs.visible = false; scene.add(rs); roofStubs.push(rs);
}
const puff = k.puffs(5);

// ---------- hall (L) ----------
picture(scene, 12, 7, LX, 3.5, -1.15, (g, W, H) => {
  g.fillStyle = '#efe3c8'; g.fillRect(0, 0, W, H); g.fillStyle = '#cdbd9b'; g.fillRect(0, H * 0.86, W, H * 0.14);
  g.strokeStyle = '#d9cba8'; g.lineWidth = 3; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(i * W / 12, 0); g.lineTo(i * W / 12, H * 0.86); g.stroke(); }
}, 512);
surface(scene, tex.tiles({ base: '#c9ced6', line: '#9aa3b0', n: 4 }, 6, 4), 14, 8, LX, 0.002, 2.5, true);
block(scene, 0x7a8594, LX - 0.72, LX - 0.56, 0, 2.55, -0.4, -0.7, 0.014); block(scene, 0x7a8594, LX + 0.56, LX + 0.72, 0, 2.55, -0.4, -0.7, 0.014); block(scene, 0x7a8594, LX - 0.72, LX + 0.72, 2.4, 2.55, -0.4, -0.7, 0.014);
picture(scene, 1.3, 2.4, LX, 1.2, -1.1, (g, W, H) => { g.fillStyle = '#e9edf2'; g.fillRect(0, 0, W, H); g.fillStyle = '#c4ced9'; g.fillRect(0, H * 0.82, W, H * 0.18); g.strokeStyle = '#a2adba'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); }, 128);
const lobGrp = new THREE.Group(); lobGrp.position.x = LX; scene.add(lobGrp);
const lobDoors = [-1, 1].map(s => { const m = block(lobGrp, 0xb3bcc8, Math.min(0, s * 0.56), Math.max(0, s * 0.56), 0, 2.38, -0.5, -0.6, 0.012); m.userData.s = s; m.userData.x0 = m.position.x; return m; });
const lobSign = k.sign('2', 0.34, 0.28, { bg: '#1e1428', fg: '#ffd23a' }); lobSign.position.set(LX, 2.85, -0.68); scene.add(lobSign);
block(scene, 0x3b424d, LX + 0.95, LX + 1.15, 1.0, 1.35, -0.5, -0.6, 0.01); { const d = new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), basic(0xffd23a)); d.position.set(LX + 1.05, 1.17, -0.49); scene.add(d); }
painting(scene, 0.9, 0.7, LX - 2.3, 2.3, -1.13, 1); windowPic(scene, 1.0, 1.4, LX + 2.5, 2.3, -1.13);
for (const px of [LX - 3.2, LX + 3.4]) { const pot = new THREE.Group(); pot.position.set(px, 0, -0.5); scene.add(pot); block(pot, 0xb5654a, -0.2, 0.2, 0, 0.4, 0.2, -0.2, 0.016);
  for (const [dx, dy, r] of [[0, 0.8, 0.32], [-0.2, 0.6, 0.24], [0.2, 0.62, 0.24]]) { const lf = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(0x4f9a5a)), 0.02); lf.position.set(dx, dy, 0); pot.add(lf); } }
k.plane(scene, 0x5d6772, 30, 14, LX, 3, -1.4);

// ---------- cajas de carga (en la cabina B) ----------
const crates = new THREE.Group(); cabB.add(crates);
block(crates, 0xc08a54, -1.1, -0.55, 0, 0.55, -0.5, -1.0, 0.016); block(crates, 0xd9a65a, -1.05, -0.65, 0.55, 0.9, -0.55, -0.95, 0.014); block(crates, 0xc08a54, 0.6, 1.15, 0, 0.5, -0.45, -1.0, 0.016);
const extra = new THREE.Group(); cabB.add(extra); block(extra, 0x59a3d9, 0.65, 1.05, 0.5, 0.85, -0.55, -0.95, 0.014);

// ---------- aire, signos y chispas ----------
const air = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xdff3ff, transparent: true })); m.visible = false; scene.add(m); return m; });
const sparks = [0, 1, 2, 3, 4].map(() => k.glyph('✦', '#fff1a8', 0.4));
const bang = k.glyph('!', '#ffd23a', 0.6), bang2 = k.glyph('!', '#ffd23a', 0.6), qMark = k.glyph('?', '#ffd23a', 0.9);
const xHatch = k.glyph('X', '#e8443a', 0.6), xDoor = k.glyph('X', '#e8443a', 0.8), xForce = k.glyph('X', '#e8443a', 0.7), xSig = k.glyph('X', '#e8443a', 0.5);
const okAir = k.glyph('✓', '#59c36a', 0.7), okEnd = k.glyph('✓', '#59c36a', 0.8), dots = k.glyph('…', '#ffd23a', 0.6), ring = k.glyph('!', '#ffd23a', 0.45);
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const tearOverlay = (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 7), new THREE.MeshBasicMaterial({ color: 0x0a0c12, transparent: true, opacity: 0, depthTest: false, depthWrite: false })); m.renderOrder = 5; m.position.z = -1; camera.add(m); return m; })();

// ---------- personajes ----------
const you = makeToon({ shirt: 0x3b82c4, hair: 0x4a3222, detail: ['collar'] }); scene.add(you.root);
const tech = makeToon({ shirt: 0xf08a24, hair: 0x23262d, hat: { type: 'bowler', color: 0xf2c230, band: 0x15171c }, mustache: true, detail: ['belt', 'buttons'] }); scene.add(tech.root);
const fire = makeToon({ shirt: 0xc8443a, hair: 0x6b4a2a, hat: { type: 'kepi', color: 0xc8443a }, detail: ['badge', 'belt', 'buttons'], trim: 0xffd23a }); scene.add(fire.root);

// ---------- movimiento de la cabina ----------
const flick = t => { const rs = [[0, 1.5], [S2 - 0.1, S3 + 0.1], [S8 - 0.05, S8 + 1.9]]; for (const [a, b] of rs) if (t >= a && t < b) return Math.max(0, Math.sin(t * 7.5)) ** 2 * win(t, a, b, 0.3); return 0; };
const shakeA = t => { const d = t < S8 ? t : t - S8; return (t < 1.7 || (t >= S8 && t < S8 + 1.6)) ? 0.1 * Math.exp(-5 * d) * Math.cos(26 * d) : 0; };
function cabY(t) {
  if (t < FALL) {
    const u = prog(t, S1 - 0.8, S1 + 0.25), d = t - (S1 + 0.25);
    return 6.6 + 0.9 * (1 - easeIO(u)) + (d > 0 ? 0.12 * Math.exp(-7 * d) * Math.cos(22 * d) : 0) + (t > c[5] ? 0.012 * Math.sin(t * 55) : 0);
  }
  if (t < CLAMP) { const u = (t - FALL) / (CLAMP - FALL); return 6.6 - 4.9 * u * u; }
  const d = t - CLAMP; return 1.7 - 0.5 * (1 - Math.exp(-9 * d)) + 0.04 * Math.sin(38 * d) * Math.exp(-4 * d);
}

function poseCabins(t) {
  const fl = flick(t);
  A.lampMat.color.setRGB(lerp(1, 0.55, fl), lerp(0.96, 0.57, fl), lerp(0.78, 0.62, fl)); A.display.visible = true;
  tearOverlay.material.opacity = 0.2 * fl;
  cabA.position.y = shakeA(t);
  const y = cabY(t); cabB.position.set(BX + (t < FALL && t > c[5] ? 0.012 * Math.sin(t * 47) : 0) + (t > CLAMP ? 0.025 * Math.sin(50 * (t - CLAMP)) * Math.exp(-4 * (t - CLAMP)) : 0), y, 0);
  const roof = y + CH + 0.18, snap = t >= FALL;
  // carga: las cajas aparecen con rebote y se van cuando termina el tramo del pozo
  const cr = popIn(t, K.carga, S4 - 0.1), ex = popIn(t, K.cuarto, S4 - 0.1);
  crates.visible = cr > 0.01; crates.scale.setScalar(Math.max(cr, 0.001)); extra.visible = ex > 0.01; extra.scale.setScalar(Math.max(ex, 0.001));
  extra.position.y = ex > 0.01 ? 0 : 0;
  // cables: uno por uno se marcan, el dorado es "uno solo aguanta"
  cables.forEach((m, i) => {
    const sn = FALL + 0.05 * i, broke = t >= sn;
    m.visible = !broke; const len = SHEAVE_Y - roof; m.position.y = roof + len / 2; m.scale.y = Math.max(len, 0.01);
    const hi = win(t, K.cada - 0.1, K.carga, 0.25), pick = i === 2 ? 1 : 0;
    const cnt = win(t, K.cables + 0.1 + 0.18 * i, K.cables + 0.55 + 0.18 * i, 0.08);
    const red = win(t, K.cortaran, FALL - 0.1, 0.4);
    cableMats[i].color.set(red > 0.3 ? (Math.sin(t * 30 + i) > 0 ? 0xe8443a : 0x9aa3b0) : cnt > 0.5 ? 0xffd23a : (hi > 0.1 ? (pick ? 0xffd23a : 0x6a727e) : 0x9aa3b0));
    m.scale.x = m.scale.z = 1 + 0.22 * (hi > 0.1 && pick ? 1 : 0) + (red > 0.3 ? 0.3 * Math.sin(t * 40 + i) : 0);
    const u = t - sn, stub = topStubs[i], rs = roofStubs[i];
    stub.visible = broke && u < 1.6; stub.rotation.z = (i % 2 ? 1 : -1) * 1.3 * Math.exp(-2.2 * u) * Math.cos(11 * u);
    rs.visible = broke && u < 0.7; if (rs.visible) { rs.position.set(BX + (i - 2.5) * 0.3 + (i - 2.5) * 0.6 * u, roof + 0.2 + 2.2 * u - 6 * u * u, 0.3); rs.rotation.z = u * 9 * (i % 2 ? 1 : -1); }
  });
  const trav = (6.6 - y); sheave.rotation.z = trav / 0.55 * (t < FALL ? 0.3 : 1); gov.rotation.z = t < FALL ? 0 : -trav / 0.32;
  // zapatas: se ponen rojas cuando aprietan
  const cl = t >= CLAMP ? 1 : 0; shoeMat.color.set(cl ? 0xe8443a : 0xd9a441); shoes.forEach((s, i) => { s.position.x = (i ? 1 : -1) * (1.3 - 0.05 * cl); s.scale.set(1 + 0.2 * cl, 1, 1); });
  sparks.forEach((m, i) => { const kk = (t >= CLAMP && t < CLAMP + 1.9) ? popIn(t, CLAMP + 0.07 * i, CLAMP + 0.8 + 0.2 * i) : 0; P.a.set(BX + (i % 2 ? 1.3 : -1.3), y + 0.1, 0.4); k.glyphAt(m, P.a, (i % 2 ? 0.3 : -0.3) * (1 + 0.3 * i), 0.1 + 0.3 * (i >> 1), kk, t * 4 + i); });
  puff(t, CLAMP, BX - 1.3, 0.5, -1, y); puff(t, CLAMP + 0.05, BX + 1.3, 0.5, 1, y);
  // ventilación: puntitos de aire que entran por las rejillas
  air.forEach((m, i) => {
    const on = t >= K.herm - 0.1 && t < K.noterm + 0.8, u = (((t - i * 0.17) % 1.5) + 1.5) % 1.5 / 1.5, side = i % 2 ? 1 : -1;
    m.visible = on; if (!on) return;
    m.position.set(side * (0.95 - 0.55 * u) + 0.05 * Math.sin(t * 6 + i), 2.45 - 1.15 * u * u - 0.2 * u, 0.15 + 0.2 * u); m.material.opacity = 0.9 * (1 - u * u);
  });
}

// ---------- tú ----------
function poseYou(t) {
  const w = where(t);
  you.root.visible = !(w === 'L' && t < K.sacarte - 0.45); if (!you.root.visible) return;
  let x = 0, y = 0, z = 0.5, p = {};
  if (w === 'A') {
    y = shakeA(t);
    if (t < c[1]) {                                                    // pánico: se frenó de golpe
      p = { handL: V(-0.3, y + 1.25, 0.75), handR: V(0.3, y + 1.3, 0.75), wL: 0.9, wR: 0.9, look: V(0, 1.4, 3), squash: settle(t, 0.4, 0.1), ...moodAt(t, [[0, 'surprised'], [1.9, 'worried']]) };
    } else if (t < S4) {                                               // golpea la puerta
      const m0 = easeIO(prog(t, c[1] + 0.1, c[1] + 0.55)); z = lerp(0.5, -0.4, m0); x = lerp(0, -0.5, m0);
      p = { face: 0.9, handL: V(-0.38, 1.3 + 0.09 * Math.sin(t * 13), z - 0.72), handR: V(-0.3, 1.0 + 0.09 * Math.sin(t * 13 + 3), z - 0.72), wL: 1, wR: 1, look: V(0, 1.4, 2.6),
        squash: breathe(t), ...moodAt(t, [[0, 'effort'], [K.justo ? 0 : 5.5, 'angry']]) };
    } else if (t < c[8]) {                                             // se le va el aire
      p = { handL: V(-0.15, 1.1, 0.7), handR: V(0.12, 1.2, 0.72), wL: 0.9, wR: 1, look: V(0, 1.4, 3), squash: 1 + 0.025 * Math.sin(t * 14), tilt: 0.08, ...moodAt(t, [[S4, 'worried'], [K.aire - 0.1, 'surprised'], [K.aire + 0.8, 'worried']]) };
    } else if (t < K.pensas) {                                         // mira la cabina y respira
      const br = win(t, K.noterm - 0.4, K.noterm + 1.0, 0.3);
      p = { look: V(1.3 * Math.sin(t * 1.6), 1.9, 2.4), squash: 1 + 0.045 * br * Math.sin((t - K.noterm) * 5), handL: talk(t, 0, z, -1), wL: 0.5, ...moodAt(t, [[c[8], 'neutral'], [K.noterm - 0.2, 'happy']]) };
    } else if (t < K.salgo) {                                          // "ya sé"
      p = { handR: V(0.1, 1.22, 0.78), wR: 1, look: V(0.3, 2.7, 0.8), tilt: 0.14, y: 0, ...moodAt(t, [[K.pensas, 'neutral'], [K.ya, 'sly']]) };
    } else if (t < K.pelis) {                                          // señala la trampilla
      y += hop(t, K.tramp - 0.1, 0.12, 0.35);
      p = { handR: V(0.15, 2.1, 0.5), wR: back(lin(t, K.salgo, K.salgo + 0.3)), handL: V(-0.3, 1.0, 0.7), wL: 0.5, look: V(0, 3.0, 0.5), mood: 'happy' };
    } else if (t < c[10]) {                                            // "como en las películas": pose de héroe
      y += hop(t, K.pelis + 0.1, 0.35, 0.5);
      p = { handL: V(-0.35, y + 2.0, 0.5), handR: V(0.35, y + 2.0, 0.5), wL: 1, wR: 1, look: V(0, 2.8, 3), squash: settle(t, K.pelis + 0.6, 0.1), mood: 'happy' };
    } else if (t < S6) {                                               // se ve la X en la trampilla
      p = { handL: V(-0.3, 1.0, 0.7), handR: V(0.3, 1.0, 0.7), wL: 0.5, wR: 0.5, look: V(0, 1.6, 3), ...moodAt(t, [[c[10], 'surprised'], [c[10] + 0.7, 'worried']]) };
    } else if (t < K.forz) {                                           // empuja las puertas
      const m1 = easeIO(prog(t, S6, S6 + 0.35)); z = lerp(0.5, -0.4, m1); x = lerp(0, -0.5, m1);
      p = { face: 0.7, handL: V(-0.2, 1.3, z - 0.72), handR: V(-0.05, 1.2, z - 0.72), wL: 1, wR: 1, look: V(0, 1.5, 2.6), squash: breathe(t), ...moodAt(t, [[S6, 'worried'], [K.senal, 'angry']]) };
    } else if (t < K.unico - 0.1) {                                    // fuerza las puertas con las manos
      const pull = 0.5 + 0.12 * Math.sin((t - K.forz) * 14);
      z = -0.4; x = -0.5; p = { face: 0.7, handL: V(-0.15 - pull * 0.1, 1.3, z - 0.72), handR: V(-0.02 + pull * 0.1, 1.3, z - 0.72), wL: 1, wR: 1, lean: -0.1, look: V(0, 1.5, 2.6), mood: 'effort' };
    } else if (t < K.aprietas - 0.15) {                                // se calma: gira hacia la alarma
      const m = easeIO(prog(t, K.unico, K.unico + 0.7));
      x = lerp(-0.5, 0.5, m); z = lerp(-0.4, -0.1, m); p = { face: lerp(0.7, 0.55, m), look: V(0.3, 1.4, 2.8), squash: breathe(t), handL: talk(t, x, z, -1), wL: 0.7, ...moodAt(t, [[K.unico - 0.1, 'sly'], [K.unico + 0.5, 'neutral']]) };
    } else if (t < K.esperas) {                                        // aprieta el botón de alarma
      x = 0.5; z = -0.1; const prs = win(t, K.boton - 0.2, K.alarma + 0.5, 0.2), dip = 0.04 * Math.max(Math.sin((t - K.boton) * 10), 0) * prs;
      p = { face: 0.55, handR: V(ALARM.x, ALARM.y, ALARM.z + 0.06 - dip), wR: back(lin(t, K.aprietas - 0.1, K.aprietas + 0.25)), look: V(0.3, 1.4, 2.8), handL: V(0.3, 0.95, 0.3), wL: 0.4, mood: 'neutral', squash: breathe(t) };
    } else if (t < c[13] + 0.4) {                                      // espera
      const m = easeIO(prog(t, K.esperas, K.esperas + 0.6));
      x = lerp(0.5, 0, m); z = lerp(-0.1, 0.4, m);
      p = { face: lerp(0.55, 0.15, m), handL: V(x + 0.18, 0.98, z + 0.3), handR: V(x - 0.18, 0.98, z + 0.3), wL: 1, wR: 1, look: V(0.6 * Math.sin(t * 1.2), 2.4, 2.2), tilt: 0.1 * Math.sin(t * 1.5), squash: breathe(t), mood: 'sly' };
    } else {                                                           // vuelve a empezar: se frena, respira y pide ayuda
      const m = easeIO(prog(t, K.pedi - 0.4, K.pedi));
      x = lerp(0, 0.5, m); z = lerp(0.5, -0.1, m);
      const br = win(t, K.resp - 0.2, K.pedi - 0.4, 0.3);
      p = { face: 0.55 * m, look: V(0, 1.4, 3), squash: 1 + 0.045 * br * Math.sin((t - K.resp) * 5) + (t < K.resp ? 0 : 0), mood: 'neutral',
        ...moodAt(t, [[S8, 'surprised'], [K.frena13 + 1.1, 'worried'], [K.resp, 'happy']]) };
      if (t >= K.pedi) { const prs = win(t, K.pedi, K.pedi + 0.6, 0.2); p.handR = V(ALARM.x, ALARM.y, ALARM.z + 0.06 - 0.03 * Math.max(Math.sin((t - K.pedi) * 12), 0) * prs); p.wR = back(lin(t, K.pedi, K.pedi + 0.3)); p.look = V(0.3, 1.4, 2.8); }
      else { p.handL = V(-0.3, y + 1.0, 0.7); p.handR = V(0.3, y + 1.0, 0.7); p.wL = 0.6; p.wR = 0.6; }
      if (t >= K.muev) { p.handL = V(x - 0.3, 0.95, z + 0.2); p.wL = 0.7; p.mood = 'happy'; }
    }
    you.pose(alive({ x, y, z, blink: blinkAt(t, 0), ...p }, t, 0)); you.head.getWorldPosition(P.h);
  } else if (w === 'B') {
    const by = cabY(t); x = BX; y = by; z = 0.3;
    if (t < c[3]) {
      p = { handL: V(x - 0.3, y + 1.3, 0.8), handR: V(x + 0.3, y + 1.3, 0.8), wL: 0.8, wR: 0.8, look: V(x, y + 3, 3), squash: settle(t, S1 + 0.25, 0.14), ...moodAt(t, [[S1, 'surprised'], [S3, 'worried']]) };
    } else if (t < c[4]) {
      p = { handR: V(x + 0.2, y + 2.3, 0.7), wR: back(lin(t, K.cuelga, K.cuelga + 0.3)), handL: talk(t, x, z, -1), wL: 0.5, look: V(x, y + 4, 3), mood: 'surprised' };
    } else if (t < c[5]) {
      p = { handL: talk(t, x, z, -1), wL: 0.6, handR: talk(t, x, z, 1, 2), wR: 0.6, look: V(x + 0.5, y + 1.5, 3), ...moodAt(t, [[c[4], 'surprised'], [K.entera, 'neutral'], [K.cuarto, 'happy']]) };
    } else if (t < FALL) {
      p = { handL: V(x - 0.25, y + 1.3, 0.6), handR: V(x + 0.25, y + 1.3, 0.6), wL: 1, wR: 1, look: V(x, y + 3, 3), tilt: 0.1 * Math.sin(t * 20) * 0.3, ...moodAt(t, [[c[5], 'worried'], [K.cortaran, 'surprised']]) };
    } else if (t < CLAMP) {
      p = { handL: V(x - 0.4, y + 2.1, 0.6), handR: V(x + 0.4, y + 2.1, 0.6), wL: 1, wR: 1, look: V(x, y + 1.5, 3), mood: 'surprised', crouch: 0 };
    } else {
      const d = t - CLAMP;
      p = { handL: V(x - 0.3, y + 1.15, 0.7), handR: V(x + 0.3, y + 1.15, 0.7), wL: 0.9, wR: 0.9, look: V(x, y + 1.5, 3), squash: settle(t, CLAMP, 0.2), crouch: 0.4 * Math.exp(-5 * d), tilt: 0.06 * Math.sin(t * 9) * Math.exp(-2 * d), ...moodAt(t, [[CLAMP, 'surprised'], [K.clava, 'worried'], [K.clava + 0.5, 'happy']]) };
    }
    you.pose(alive({ x, y, z, blink: blinkAt(t, 0), ...p }, t, 0)); you.head.getWorldPosition(P.h);
  } else {                                                              // adentro de la cabina del hall, ya rescatado
    const up = back(lin(t, K.sacarte + 0.3, K.sacarte + 0.7));
    you.pose(alive({ x: LX, y: 0, z: -0.85, handL: V(LX - 0.4, 2.0 * up, -0.7), handR: V(LX + 0.4, 2.0 * up, -0.7), wL: up, wR: up, look: V(LX, 1.4, 3), mood: 'happy', blink: blinkAt(t, 0), squash: settle(t, K.sacarte + 0.1, 0.1) }, t, 0));
    you.head.getWorldPosition(P.h);
  }
}

// ---------- rescatistas ----------
function poseRescue(t) {
  const on = where(t) === 'L'; tech.root.visible = fire.root.visible = on; if (!on) return;
  const doorsOpen = easeIO(prog(t, K.sacarte - 0.05, K.sacarte + 0.7));
  let pt, pf;
  if (t < K.tecnico - 0.3) {                                         // llegan corriendo
    const tt = go(t, S5 - 0.1, S5 + 0.7, LX - 2.6, LX - 0.85, 0.72), ff = go(t, S5 - 0.1, S5 + 0.8, LX + 3.4, LX + 0.85, 0.72);
    pt = { ...tt, z: -0.2 + 0.0, mood: 'neutral' }; pf = { ...ff, z: 0.35, mood: 'neutral' };
    if (t > S5 + 0.75) { pt = { x: LX - 0.85, z: -0.2, face: 0.55, squash: breathe(t), look: V(LX, 1.4, 2.6), handR: V(LX - 0.62, 1.15, -0.62), wR: 0.5, mood: 'neutral' }; }
    if (t > S5 + 0.85) { pf = { x: LX + 0.85, z: -0.2, face: -0.55, squash: breathe(t, 2), look: V(LX, 1.4, 2.6), handL: V(LX + 0.7, 1.0, -0.4), wL: 0.5, mood: 'neutral' }; }
  } else {
    const grab = prog(t, K.sacarte - 0.3, K.sacarte - 0.05), aside = easeIO(prog(t, K.sacarte + 0.5, K.sacarte + 1.0));
    pt = { x: lerp(LX - 0.85, LX - 1.35, aside), z: -0.2, face: lerp(0.55, 0.3, aside), squash: breathe(t), look: V(LX, 1.4, 2.6), handR: grab > 0 ? V(LX - 0.06 - 0.5 * doorsOpen, 1.2, -0.62) : V(LX - 0.62, 1.15 + 0.02 * Math.sin(t * 12), -0.62), wR: 1,
      handL: talk(t, LX - 0.85, -0.2, -1), wL: 0.4, mood: t < K.sacarte ? 'neutral' : 'happy' };
    pf = { x: lerp(LX + 0.85, LX + 1.35, aside), z: -0.2, face: lerp(-0.55, -0.3, aside), squash: breathe(t, 2), look: V(LX, 1.4, 2.6), handL: grab > 0 ? V(LX + 0.06 + 0.5 * doorsOpen, 1.2, -0.62) : V(LX + 0.6, 1.05, -0.5), wL: 1,
      handR: V(LX + 0.95, 1.0, -0.1), wR: 0.5 * (1 - grab), mood: t < K.sacarte ? 'neutral' : 'happy' };
  }
  tech.pose(alive({ blink: blinkAt(t, 0.4), ...pt }, t, 3)); fire.pose(alive({ blink: blinkAt(t, 1.1), ...pf }, t, 5));
  tech.head.getWorldPosition(P.tech); fire.head.getWorldPosition(P.fire);
  lobDoors.forEach(d => { d.position.x = d.userData.x0 + d.userData.s * 0.5 * doorsOpen; });
}

// ---------- cámara ----------
k.shots([
  { t: 0, pos: [0, 1.55, 6.0], look: [0, 1.5, 0] },
  { t: 1.25, pos: [0.2, 1.5, 3.9], look: [0.2, 1.45, 0], glide: true },
  { t: 2.2, pos: [0, 2.0, 4.6], look: [0, 2.05, -1.2], glide: true },
  { t: 3.62, pos: [0, 1.5, 5.2], look: [0, 1.4, -0.4], glide: true },
  { t: 4.7, pos: [-0.35, 1.3, 3.4], look: [-0.35, 1.25, -0.8], glide: true },
  { t: 5.5, pos: [0, 1.6, 5.6], look: [0, 1.5, 0], glide: true },
  { t: S1, pos: [BX, 8.2, 13], look: [BX, 8.0, 0], cut: true },
  { t: S2, pos: [-0.3, 1.8, 4.2], look: [-0.3, 2.0, 0], cut: true },
  { t: S3, pos: [BX, 12.8, 9], look: [BX, 13.4, 0], cut: true },
  { t: c[3], pos: [BX, 11.0, 9], look: [BX, 11.4, 0], glide: true },
  { t: K.entre, pos: [BX, 13.0, 6.8], look: [BX, 13.3, 0], glide: true },
  { t: K.edif - 0.1, pos: [BX, 9.5, 19], look: [BX, 10.0, 0], glide: true },
  { t: c[4], pos: [BX, 12.0, 8], look: [BX, 12.4, 0], glide: true },
  { t: K.entera - 0.5, pos: [BX, 9.0, 8.5], look: [BX, 8.3, 0], glide: true },
  { t: K.carga - 0.15, pos: [BX, 8.4, 6.5], look: [BX, 8.0, 0], glide: true },
  { t: c[5], pos: [BX, 10.0, 11], look: [BX, 11.0, 0], glide: true },
  { t: K.freno - 0.1, pos: [BX - 1.3, 7.4, 5.2], look: [BX - 0.9, 6.8, 0], glide: true },
  { t: K.emerg + 0.3, pos: [BX, 8.0, 9.5], look: [BX, 8.0, 0], glide: true },
  { t: FALL, pos: [BX, 9.5, 13], look: [BX, 8.6, 0], glide: true },
  { t: FALL + 1.2, pos: [BX, 4.2, 10], look: [BX, 3.4, 0], glide: true },
  { t: CLAMP, pos: [BX - 0.4, 2.4, 6.2], look: [BX - 0.4, 1.9, 0], glide: true },
  { t: CLAMP + 1.5, pos: [BX, 2.9, 9.5], look: [BX, 2.2, 0], glide: true },
  { t: S4, pos: [0, 1.55, 4.0], look: [0, 1.5, 0], cut: true },
  { t: K.miedo, pos: [0.1, 1.6, 3.2], look: [0.1, 1.55, 0], glide: true },
  { t: c[8], pos: [0, 1.9, 5.2], look: [0, 2.0, 0], glide: true },
  { t: K.herm - 0.5, pos: [-0.2, 1.8, 5.0], look: [-0.3, 2.0, -1], glide: true },
  { t: K.aber + 0.5, pos: [0.2, 1.8, 5.0], look: [0.3, 2.0, -1], glide: true },
  { t: K.noterm - 0.5, pos: [0, 1.5, 4.4], look: [0, 1.5, 0], glide: true },
  { t: K.pensas - 0.1, pos: [0, 1.6, 5.5], look: [0, 1.5, 0], glide: true },
  { t: K.ya - 0.1, pos: [0.1, 1.5, 3.6], look: [0.1, 1.5, 0], glide: true },
  { t: K.salgo + 0.1, pos: [0, 1.2, 4.6], look: [0, 2.0, 0.3], glide: true },
  { t: K.pelis, pos: [0, 1.8, 5.0], look: [0, 2.0, 0], glide: true },
  { t: c[10], pos: [0, 1.8, 3.2], look: [0, 2.6, 0.3], glide: true },
  { t: S5, pos: [LX, 1.5, 8.4], look: [LX, 1.4, 0], cut: true },
  { t: S6, pos: [-0.25, 1.6, 3.6], look: [-0.25, 1.6, -1.2], cut: true },
  { t: K.abren - 0.2, pos: [-0.25, 1.8, 3.2], look: [-0.25, 1.8, -1.2], glide: true },
  { t: K.senal - 0.6, pos: [-0.2, 1.9, 3.7], look: [-0.2, 2.0, -1.2], glide: true },
  { t: K.forz, pos: [-0.2, 1.55, 5.2], look: [-0.2, 1.5, -0.3], glide: true },
  { t: K.forz + 1.1, pos: [-0.35, 1.5, 3.6], look: [-0.35, 1.4, -0.6], glide: true },
  { t: K.unico - 0.1, pos: [0.3, 1.5, 4.2], look: [0.3, 1.5, 0], glide: true },
  { t: K.aprietas - 0.1, pos: [0.72, 1.45, 3.6], look: [0.72, 1.3, -1], glide: true },
  { t: K.esperas - 0.1, pos: [0, 1.5, 5.8], look: [0, 1.5, 0], glide: true },
  { t: S7, pos: [LX, 1.5, 6.4], look: [LX, 1.4, 0], cut: true },
  { t: K.tecnico - 0.3, pos: [LX, 1.5, 6.9], look: [LX, 1.4, 0], glide: true },
  { t: K.bomb - 0.2, pos: [LX + 0.1, 1.4, 6.5], look: [LX + 0.1, 1.3, 0], glide: true },
  { t: K.sacarte - 0.2, pos: [LX, 1.4, 7.2], look: [LX, 1.3, 0], glide: true },
  { t: S8, pos: [0, 1.55, 6.0], look: [0, 1.5, 0], cut: true },
  { t: K.resp - 0.1, pos: [0.2, 1.5, 3.8], look: [0.2, 1.45, 0], glide: true },
  { t: K.pedi - 0.2, pos: [0.72, 1.45, 3.6], look: [0.72, 1.3, -1], glide: true },
  { t: K.muev - 0.2, pos: [0.1, 1.5, 5.0], look: [0.1, 1.5, 0], glide: true },
]);

// ---------- carteles ----------
const B3 = (text, from, to) => tag({ text, big: true, off: [540, 600], from, to });
const B2 = (text, from, to) => tag({ text, big: true, off: BIG, from, to });
B2('¡ENCERRADO!', 0.2, 2.05);
B2('¿Qué hacés?', 3.9, 5.3); B2('¡Lo peor!', 5.5, S1 + 0.1);
B2('Se frena', S1 + 0.3, S3 - 0.1);
B2('¿Se cortó el cable?', S3 + 0.2, c[3] - 0.1);
B2('Varios cables', K.cuelga, K.entre - 0.1); B2('2 a 6 cables', K.entre, K.edif - 0.1); B2('+ en edificios altos', K.edif, c[4] - 0.1);
B2('1 cable aguanta TODO', c[4] + 0.2, K.carga - 0.2); B2('+25% de carga', K.carga, c[5] - 0.1);
B2('¿Y si se cortan todos?', c[5] + 0.15, K.freno - 0.2); B2('Freno de emergencia', K.freno, FALL - 0.1);
tag({ text: '¡Cae!', big: true, off: [540, 330], from: FALL + 0.1, to: CLAMP - 0.15 });
tag({ text: 'Zapatas del freno', at: () => P.a.set(BX - 1.3, cabY(CLAMP + 0.5) + 0.2, 0.4), off: [-220, -260], from: CLAMP + 0.05, to: K.clava - 0.2 });
B2('¡Se clava!', K.clava, S4 - 0.05);
B3('¿Se acaba el aire?', K.aire - 0.9, c[8] - 0.1);
B2('Ventilación', K.herm + 0.4, K.noterm - 0.3); B3('El aire NO se acaba', K.noterm, K.pensas - 0.1);
B2('¡Ya sé!', K.ya, K.tramp - 0.1);
tag({ text: 'Trampilla', at: () => P.a.set(0, 2.8, 0.6), off: [-200, 230], from: K.tramp, to: K.pelis + 0.3 });
B2('¡Modo película!', K.pelis + 0.3, c[10] - 0.05);
B2('¡NO!', c[10] + 0.05, S5 - 0.05); B2('Solo rescatistas', K.resc, S6 - 0.1);
B3('Entre pisos no abre', K.puertas + 0.4, K.senal - 0.3); B3('Sin señal', K.senal - 0.1, K.forz - 0.15);
B2('¡No fuerces!', K.forz + 0.1, K.unico - 0.3); B2('Lo único que sirve', K.unico, K.aprietas + 0.5);
B2('ALARMA', K.alarma, K.esperas - 0.1);
tag({ text: 'Técnico', at: () => P.h.copy(P.tech).add(P.t1.set(0, 0.35, 0)), off: [-80, -330], from: K.tecnico, to: K.bomb - 0.1 });
tag({ text: 'Bomberos', at: () => P.h.copy(P.fire).add(P.t1.set(0, 0.35, 0)), off: [80, -330], from: K.bomb, to: K.sacarte });
B2('¡A salvo!', K.sacarte + 0.3, S8 - 0.1);
B3('Respirá', K.resp - 0.1, K.pedi - 0.15); B3('Pedí ayuda', K.pedi - 0.1, K.muev - 0.1); B3('No te muevas', K.muev - 0.05, END + 1);

// ---------- sonidos (pocos tipos: riser_to hasta cada revelación, boom en el golpe) ----------
sfx(0.04, 'thud', 0.9); sfx(0.08, 'hiss', 0.4); for (const tt of [0.2, 0.6, 1.0]) sfx(tt, 'tap', 0.35);
for (const tt of [4.2, 4.65, 5.1, 5.55]) sfx(tt, 'thud', 0.5);
sfx(5.4, 'riser_to', 0.6); sfx(5.5, 'boom', 0.45);
sfx(K.frena, 'thud', 0.8); sfx(K.frena + 0.05, 'hiss', 0.5); sfx(K.luz, 'tap', 0.5);
for (let i = 0; i < CAB_N; i++) sfx(K.cables + 0.1 + 0.18 * i, 'tap', 0.3);
sfx(K.cada + 0.05, 'clang', 0.4); sfx(K.carga, 'thud', 0.5); sfx(K.cuarto, 'thud', 0.4);
sfx(FALL, 'riser_to', 0.9); sfx(FALL, 'boom', 0.55); sfx(FALL + 0.05, 'thud', 0.6); sfx(FALL + 0.15, 'roll', 0.35);
sfx(CLAMP, 'clang', 0.9); sfx(CLAMP + 0.02, 'hiss', 0.6); sfx(CLAMP + 0.12, 'thud', 0.7); sfx(K.clava, 'thud', 0.5);
sfx(K.aire, 'pop', 0.5); sfx(K.aber, 'hiss', 0.35); sfx(K.noterm + 0.2, 'pop', 0.5);
sfx(K.ya, 'pop', 0.5); sfx(K.pelis + 0.1, 'whoosh', 0.6); sfx(c[10] + 0.1, 'boom', 0.5);
sfx(K.puertas, 'tap', 0.4); sfx(K.forz - 0.01, 'riser_to', 0.9); sfx(K.forz, 'boom', 0.55);
sfx(K.forz + 0.4, 'thud', 0.4); sfx(K.forz + 0.8, 'thud', 0.4);
sfx(K.boton, 'tap', 0.7); sfx(K.alarma, 'clang', 0.5);
sfx(K.tecnico, 'tap', 0.6); sfx(K.sacarte, 'clang', 0.6); sfx(K.sacarte + 0.05, 'whoosh', 0.5);
sfx(S8 + 0.05, 'thud', 0.8); sfx(K.pedi, 'tap', 0.6);

// ---------- cuadro ----------
const gl = (m, pos, dx, dy, kk, spin) => k.glyphAt(m, pos, dx, dy, kk, spin);
k.follow(t => { const w = where(t); return w === 'B' ? V(BX, 6, 0) : w === 'L' ? V(LX, 1.4, 0) : V(0, 1.4, 0); });
k.run(t => {
  poseCabins(t); poseYou(t); poseRescue(t);
  const w = where(t), by = cabY(t);
  // signos
  gl(bang, P.h, 0, 0.6, w === 'A' ? popIn(t, 0.1, 2.0) : 0, 0.1 * Math.sin(t * 9));
  gl(bang2, P.h, 0.4, 0.5, w === 'A' ? popIn(t, S8 + 0.15, S8 + 1.8) : 0, 0.1 * Math.sin(t * 9));
  gl(qMark, P.a.set(BX, by + CH + 0.9, 0.3), 0, 0, w === 'B' ? popIn(t, S3 + 0.2, c[3] - 0.05) : 0, 0.12 * Math.sin(t * 6));
  gl(xHatch, P.a.set(0, 2.1, 0.7), 0, 0, w === 'A' ? popIn(t, c[10] + 0.05, S5 + 0.1) : 0, 0.1 * Math.sin(t * 5));
  gl(xDoor, P.a.set(0, 1.45, ZB), 0, 0.2, w === 'A' ? popIn(t, K.abren - 0.1, K.senal - 0.4) : 0, 0.08 * Math.sin(t * 6));
  gl(xSig, P.a.set(0, 2.5, ZB), 0.38, 0.0, w === 'A' ? popIn(t, K.senal - 0.1, K.forz - 0.1) : 0, 0.1 * Math.sin(t * 7));
  gl(xForce, P.a.set(0.0, 1.5, -0.7), 0.0, 0.8, w === 'A' ? popIn(t, K.forz + 0.1, K.unico - 0.2) : 0, 0.1 * Math.sin(t * 7));
  gl(okAir, P.h, 0.45, 0.4, w === 'A' ? popIn(t, K.noterm + 0.3, K.pensas - 0.1) : 0, 0);
  gl(okEnd, P.h, -0.62, 0.05, w === 'A' ? popIn(t, K.muev - 0.1, END + 1) : 0, 0);
  gl(dots, P.h, 0.5, 0.35, w === 'A' && t >= K.esperas && t < S8 ? popIn(t, K.esperas + 0.1, S8) : 0, 0.1 * Math.sin(t * 4));
  gl(ring, P.a.set(ALARM.x + 0.28, ALARM.y + 0.3, ALARM.z), 0, 0, w === 'A' && ((t >= K.alarma && t < K.esperas + 0.7) || (t >= K.pedi + 0.2 && t < K.pedi + 1.2)) ? 0.9 + 0.2 * Math.sin(t * 40) : 0, 0.3 * Math.sin(t * 40));
  sweat.forEach((m, i) => { const on = (w === 'B' && t >= CLAMP && t < S4) || (w === 'A' && t >= S4 && t < c[8]), u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on; if (!on) return;
    m.position.set(P.h.x + s * (0.3 + 0.2 * u), P.h.y + 0.2 + 0.25 * u - 0.55 * u * u, P.h.z + 0.25); m.scale.set(1 - u * 0.8, 1.4 * (1 - u * 0.8), 1 - u * 0.8); });
});
