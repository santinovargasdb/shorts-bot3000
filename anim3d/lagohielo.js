// Episodio: los camiones que se hundían en hielo de sobra (Camino de la Vida, lago Ladoga, 1941-42).
// Canal Historia en 60 Segundos, lote 5, variante control.
// Decorados lado a lado en x:
//   LAGO (-6..45: el camión verde del cuadro 0 y su agujero; el puesto de la orilla en x≈9-12 con el oficial gris y el
//         chofer verde; la prueba con el trípode en x≈20; el cartel de velocidad, la fila de camiones y las garitas),
//   LABORATORIO (70: los físicos, el estudiante de bufanda roja y el aparato que dibuja),
//   CIUDAD (100: la fila con bolsas vacías; a la derecha, la pila de harina y el camión que se lleva gente),
//   CORTE (140: el lago cortado de costado, el camión, el hielo que se dobla y la ola de abajo),
//   PLAZA (180: la analogía del columpio).
// Contexto de hambruna real: sin cuerpos ni humor sobre los civiles; los camiones que se hunden van sin gente visible.
// Bandos: oficial y autoridad de gris; chofer de verde; físicos de marrón y azul; controlador de azul con banderín rojo.
//
// LISTA DE TOMAS (una cada ~1-2,5 s; [E] = qué suma cada eslabón)
//  -1,2 (ya viajando en el cuadro 0) camión verde con bolsas de harina cruzando el lago; la grieta corre adelante.
//       Sin cartel: solo subtítulo.
//   2,0 zoom al frente: el hielo se abre y la trompa se hunde; 3,75 el borde del hielo, GRUESO (cartel desde 3,0 s)
//   5,1 CORTE ciudad: viaje por la fila de gente con bolsas vacías; 7,3 cara de una mujer que espera
//   8,4 CORTE orilla: el oficial gris le grita al chofer (!); 9,5 primer plano del oficial; 10,4 el chofer
//  11,4 el chofer perfora el hielo; 12,6 el testigo de hielo y la regla: pasa de sobra la raya MÍN ✓   [E] el hielo alcanza
//  13,4 atrás pasa un camión cargado
//  14,7 CORTE laboratorio: los físicos; 15,6 de cerca; 16,7 la ventana con la ciudad sitiada            [E] llaman a los físicos
//  17,5 el estudiante arma el aparato; 18,4 engranajes; 19,8 la aguja dibuja                         [E] el aparato
//  20,8 CORTE lago: el trípode y los camiones con 10 y 20 en la puerta; 22,5 pasa el 10; 23,4 el 20  [E] la prueba
//  24,9 el papel: la raya casi recta; 25,9 el estudiante duda (?)                                    [E] no es el peso
//  27,5 pasa el 30, rápido; 28,7 la raya sube y baja; 30,4 cada vez más alto; 31,1 el estudiante (!) [E] el patrón raro
//  31,9 el 35 se acerca (riser + boom); 34,2 el hielo se ondula y se parte; 35,5 la trompa se va al agua   LA revelación
//  36,7 cartel de madera con el velocímetro y la zona tachada; 38,5 la fila de camiones con banderines  [E] reglas
//  39,9 el controlador de azul con su banderín; 41,4 viaje por el camino: una garita tras otra          [E] los puestos
//  44,3 CORTE corte del lago: el camión hunde un poco el hielo; 47,5 abajo nace la ola                  el porqué
//  49,8 el camión y la ola avanzan juntos; 52,1 la ola crece; 53,2 se parte el hielo
//  55,1 CORTE plaza: el columpio empujado a tiempo; 56,6 de cerca; 58,8 sube cada vez más              la analogía
//  59,9 CORTE ciudad: la pila de harina crece (356.000 t pintado); 61,2 llegan camiones; 62,7 la pila
//  64,1 la gente sube al camión para salir (cartel LAGO LADOGA 1941-1942)                              el anclaje
//  66,4 CORTE orilla: el oficial mira el papel del estudiante y se saca el gorro
//  67,5 vuelve el plano del cuadro 0 (loop): el mismo camión cruza despacio y el hielo aguanta
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, hills, lamp } from '/lib/decor.js';

const k = await setup('lagohielo', { sky: [[0, '#86acd0'], [0.6, '#cddfeb'], [1, '#f2f6f9']] });
const { scene, c, at, END, sfx, tag } = k;
const LX = 70, CX = 100, SX = 140, PX = 180;
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), d: v3(), ho: v3(), hc: v3(), hs: v3(), hk: v3(), hp1: v3(), hp2: v3(), hg: v3() };
const S0 = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };

// ---------- tiempos ----------
const hundT = at('hundian'), gruesoT = at('grueso');
const ciudadT = at('ciudad', c[1]), hambreT = at('hambre', c[1]);
const enojaT = at('enoja', c[2]), manejanT = at('manejan', c[2]), carganT = at('cargan', c[2]);
const midT = at('median', c[3]), aguantT = at('aguantaba', c[3]), camion3T = at('camion', c[3]);
const llamanT = at('llaman', c[4]), fisT = at('fisicos', c[4]), sitT = at('sitiada', c[4]);
const estT = at('estudiante', c[5]), aparT = at('aparato', c[5]), dibT = at('dibuja', c[5]), doblaT = at('dobla', c[5]);
const ponenT = at('ponen', c[6]), pasarT = at('pasar', c[6]), distT = at('distintas', c[6]);
const papelT = at('papel', c[7]), noesT = at('no', papelT), pesoT = at('peso', c[7]);
const vel8T = at('velocidad', c[8]), rayaT = at('raya', c[8]), subirT = at('subir', c[8]), cadaT = at('cada', c[8]), altoT = at('alto', c[8]);
const treintaT = at('treinta', c[9]), kmT = at('kilometros', c[9]), camion9T = at('camion', c[9]), fondoT = at('fondo', c[9]);
const reglasT = at('reglas', c[10]), distanciaT = at('distancia', c[10]);
const puestosT = at('puestos', c[11]), controlT = at('controladores', c[11]), vigilanT = at('vigilan', c[11]);
const hundeT = at('hunde', c[12]), abajoT = at('abajo', c[12]), ola12T = at('ola', abajoT);
const rapidoT = at('rapido', c[13]), empujaT = at('empuja', c[13]), creceT = at('crece', c[13]), romperT = at('romper', c[13]);
const columpioT = at('columpio', c[14]), empuja14T = at('empuja', c[14]), sube14T = at('sube', c[14]);
const invT = at('invierno', c[15]), toneladasT = at('toneladas', c[15]), salieronT = at('salieron', c[15]), personasT = at('personas', c[15]);
const pesoFT = at('peso', c[16]), eraT = at('era', pesoFT), velFT = at('velocidad', eraT);
const LOOP = eraT - 0.05;

// zonas
const onLake = t => t < c[1] || (t >= c[2] && t < c[4]) || (t >= c[6] && t < c[12]) || t >= c[16];
const onCity = t => (t >= c[1] && t < c[2]) || (t >= c[15] && t < c[16]);
const onLab = t => t >= c[4] && t < c[6];
const onSec = t => t >= c[12] && t < c[14];
const onPlaza = t => t >= c[14] && t < c[15];

// =====================================================================================
// piezas reutilizables
// =====================================================================================
function iceTex(rx, ry, seed = 7) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
  let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  g.fillStyle = '#e2eff7'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 46; i++) { g.fillStyle = r() < 0.5 ? '#d0e5f1' : '#f5f9fc'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 80, 8 + r() * 22, r() * 0.4, 0, 7); g.fill(); }
  g.strokeStyle = '#b4d2e3'; g.lineWidth = 2;
  for (let i = 0; i < 12; i++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Gorro de piel con orejeras (no tapa la cara). */
function ushanka(tn, color, fur) {
  const h = new THREE.Group(); h.position.y = 0.2; tn.head.add(h);
  const crown = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.315, 24, 12, 0, PI * 2, 0, PI / 2), flat(color)), 0.02); crown.scale.y = 0.8; crown.position.y = 0.03; h.add(crown);
  const band = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.12, 24), flat(fur)), 0.02); band.position.y = 0.02; h.add(band);
  for (const s of [-1, 1]) { const f = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.15), flat(fur)), 0.012); f.position.set(s * 0.3, -0.13, -0.13); h.add(f); }
  return h;
}
function scarf(tn, color) {
  const body = tn.root.children[0];
  const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 8, 20), flat(color)), 0.012); r.rotation.x = PI / 2; r.position.y = 1.11; body.add(r);
  const tail = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.04), flat(color)), 0.01); tail.position.set(0.08, 0.98, 0.2); tail.rotation.z = 0.12; body.add(tail);
}
function glasses(tn) {
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 22), INK); r.position.set(s * 0.118, 0.01, 0.305); tn.head.add(r); }
  const b = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.018), INK); b.position.set(0, 0.03, 0.31); tn.head.add(b);
}
/** Camión de caricatura mirando hacia +x: cabina, capó, caja con bolsas de harina, número en la puerta. */
function makeTruck({ color = 0x4f8a3a, num = null, sacks = true } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const body = new THREE.Group(); g.add(body);
  block(body, 0x2b2f3a, -1.55, 2.05, 0.32, 0.5, 0.45, -0.45, 0.014);
  block(body, color, 0.55, 1.45, 0.5, 1.5, 0.56, -0.56, 0.02);
  block(body, 0x2b3a2a, 0.5, 1.5, 1.5, 1.58, 0.6, -0.6, 0.014);
  block(body, color, 1.45, 2.1, 0.5, 1.08, 0.44, -0.44, 0.018);
  block(body, 0x2b2f3a, 2.1, 2.15, 0.55, 1.0, 0.36, -0.36, 0.01);
  for (const z of [0.5, -0.5]) block(body, color, 1.4, 2.08, 0.5, 0.64, z + 0.08, z - 0.08, 0.012);
  const glass = k.plane(body, 0x9cc8de, 0.56, 0.4, 1.02, 1.2, 0.565); k.stroke(body, [[0.74, 1.0], [1.3, 1.0], [1.3, 1.4], [0.74, 1.4]], 0.035, true, 0.566);
  const shine = k.plane(body, 0xdff2fb, 0.08, 0.36, 0.9, 1.2, 0.567); shine.rotation.z = -0.4;
  if (num) { const sg = k.sign(num, 0.46, 0.3, { bg: '#ffffff' }); sg.position.set(1.0, 0.76, 0.568); body.add(sg); }
  const lightM = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), basic(0xfff3c4)); lightM.rotation.y = PI / 2; lightM.position.set(2.16, 0.92, 0.28); body.add(lightM);
  block(body, 0x7a4b2a, -1.55, 0.5, 0.5, 0.6, 0.6, -0.6, 0.014);
  block(body, 0x9a6638, -1.55, 0.5, 0.6, 0.9, 0.6, 0.52, 0.012);
  block(body, 0x9a6638, -1.55, -1.47, 0.6, 0.9, 0.6, -0.6, 0.012);
  for (const x of [-1.1, -0.55, 0.0]) block(body, 0x7a4b2a, x - 0.02, x + 0.02, 0.6, 0.9, 0.62, 0.6, 0.006);
  if (sacks) {
    const sm = flat(0xf1e8d2);
    for (const [x, y, z] of [[-1.2, 0.78, 0.2], [-0.62, 0.78, 0.22], [-0.05, 0.78, 0.2], [-1.2, 0.78, -0.22], [-0.62, 0.78, -0.2], [-0.05, 0.78, -0.22], [-0.9, 1.04, 0.0], [-0.32, 1.04, 0.02]]) {
      const b = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.3, 4, 10), sm), 0.012); b.rotation.z = PI / 2; b.scale.set(1, 1, 1.15); b.position.set(x, y, z); body.add(b);
    }
  }
  const wheels = [-1.0, 1.62].map(x => k.wheel(body, x, 0.32, 0.575, 0.31));
  return { g, body, wheels, set(x, z, { dip = 0, sink = 0, roll = null } = {}) {
    g.position.set(x, -sink, z); body.rotation.z = -dip; body.position.y = 0;
    const rr = roll === null ? x : roll; wheels.forEach(w => { w.rotation.z = -rr / 0.31; });
  } };
}
/** Grietas en el hielo (planas en el piso), que se revelan con set(0..1). */
function makeCracks(cx, cz, n, len, seed = 3) {
  const g = new THREE.Group(); g.rotation.x = -PI / 2; g.position.set(cx, 0.006, cz); scene.add(g);
  const segs = []; let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < n; i++) {
    let a = i / n * PI * 2 + r() * 0.5, x = 0, y = 0; const m = 5;
    for (let j = 0; j < m; j++) {
      const l = len / m * (0.7 + r() * 0.6); a += (r() - 0.5) * 0.9;
      const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l * 0.6;
      const p = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(nx - x, ny - y) + 0.03, 0.035 - j * 0.004), INK);
      p.position.set((x + nx) / 2, (y + ny) / 2, 0); p.rotation.z = Math.atan2(ny - y, nx - x); g.add(p); segs.push([p, j / m]); x = nx; y = ny;
    }
  }
  return { g, set(kk) { segs.forEach(([p, f]) => { p.visible = kk > f + 0.02; }); } };
}
/** Agujero en el hielo con placas gruesas que se levantan. */
function makeHole(cx, cz, R) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  const water = new THREE.Mesh(new THREE.CircleGeometry(R, 32), basic(0x2a5a7e)); water.rotation.x = -PI / 2; water.position.y = 0.005; water.scale.set(1, 0.75, 1); g.add(water);
  const ring = new THREE.Mesh(new THREE.RingGeometry(R * 0.96, R * 1.05, 32), INK); ring.rotation.x = -PI / 2; ring.position.y = 0.006; ring.scale.set(1, 0.75, 1); g.add(ring);
  const ripple = new THREE.Mesh(new THREE.RingGeometry(R * 0.4, R * 0.48, 32), basic(0x5f95b8)); ripple.rotation.x = -PI / 2; ripple.position.y = 0.007; g.add(ripple);
  const slabs = [];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * PI * 2 + 0.3, pv = new THREE.Group(); pv.position.set(Math.cos(a) * R * 0.95, 0, Math.sin(a) * R * 0.72); pv.rotation.y = -a; g.add(pv);
    const sl = new THREE.Group(); pv.add(sl);
    block(sl, 0x8fc7e3, -0.55, 0.0, -0.42, 0.0, 0.32, -0.32, 0.016);
    block(sl, 0xf3f9fc, -0.55, 0.0, 0.0, 0.04, 0.32, -0.32, 0.01);
    slabs.push(sl);
  }
  return { g, set(t, kk) { g.visible = kk > 0.01; if (!g.visible) return; g.scale.setScalar(Math.max(kk, 0.001));
    slabs.forEach((sl, i) => { sl.rotation.z = -(0.45 + 0.15 * (i % 2)) * kk + 0.03 * Math.sin(t * 4 + i); sl.position.y = 0.02 * Math.sin(t * 3 + i); });
    ripple.scale.setScalar(1 + 0.6 * ((t * 0.8) % 1)); ripple.material.color.setHex(0x5f95b8); } };
}
/** Aparato que dibuja (caja, engranajes, papel y aguja). La raya se dibuja con segmentos. */
function makeRecorder(parent, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  block(g, 0x5d6772, -0.42, 0.42, 0, 0.56, 0.2, -0.2, 0.018);
  block(g, 0x3a3f4a, -0.46, 0.46, 0.56, 0.6, 0.22, -0.22, 0.012);
  const paper = picture(g, 0.62, 0.4, 0.08, 0.3, 0.205, (q, W, H) => { q.fillStyle = '#fffdf3'; q.fillRect(0, 0, W, H);
    q.strokeStyle = '#c9d7e6'; q.lineWidth = 2; for (let i = 1; i < 10; i++) { q.beginPath(); q.moveTo(i * W / 10, 0); q.lineTo(i * W / 10, H); q.stroke(); } for (let j = 1; j < 6; j++) { q.beginPath(); q.moveTo(0, j * H / 6); q.lineTo(W, j * H / 6); q.stroke(); }
    q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.strokeRect(4, 4, W - 8, H - 8); }, 256);
  // rodillos del papel
  for (const sx of [-0.25, 0.41]) { const rl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.44, 12), flat(0xb9bec8)), 0.008); rl.position.set(sx, 0.3, 0.215); g.add(rl); }
  // engranajes a la izquierda
  const gears = [[-0.34, 0.42, 0.075], [-0.34, 0.2, 0.06]].map(([gx, gy, r], i) => {
    const gg = new THREE.Group(); gg.position.set(gx, gy, 0.21); g.add(gg);
    gg.add(new THREE.Mesh(new THREE.CircleGeometry(r * 1.25, 20), INK));
    const d = new THREE.Mesh(new THREE.CircleGeometry(r, 20), basic(i ? 0xd9a441 : 0xc9ced6)); d.position.z = 0.002; gg.add(d);
    for (let j = 0; j < 8; j++) { const tt = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.35, r * 0.5), basic(i ? 0xd9a441 : 0xc9ced6)); const a = j / 8 * PI * 2; tt.position.set(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2, 0.001); tt.rotation.z = a + PI / 2; gg.add(tt); }
    const hb = new THREE.Mesh(new THREE.CircleGeometry(r * 0.25, 10), INK); hb.position.z = 0.004; gg.add(hb);
    return gg;
  });
  // la raya
  const N = 64, segs = Array.from({ length: N - 1 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.012), basic(0xd6302a)); m.position.z = 0.212; g.add(m); return m; });
  const pen = new THREE.Mesh(new THREE.CircleGeometry(0.018, 12), INK); pen.position.z = 0.214; g.add(pen);
  const arm = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.014), INK); arm.position.z = 0.213; g.add(arm);
  const pts = Array.from({ length: N }, () => [0, 0]);
  return { g, paper, gears,
    set(t, sig, spin = 1) {
      const X0 = -0.21, X1 = 0.37, Y0 = 0.3, A = 0.16;
      for (let i = 0; i < N; i++) { const tt = t - (N - 1 - i) * (2.6 / (N - 1)); pts[i][0] = lerp(X0, X1, i / (N - 1)); pts[i][1] = Y0 + A * Math.max(-1.1, Math.min(1.1, sig(tt))); }
      segs.forEach((m, i) => { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1]; m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.212); m.scale.x = Math.hypot(dx, dy) + 0.004; m.rotation.z = Math.atan2(dy, dx); });
      const p = pts[N - 1]; pen.position.set(p[0], p[1], 0.214);
      arm.position.set(p[0] + 0.1, (p[1] + 0.3) / 2 + 0.02, 0.213); arm.rotation.z = Math.atan2(0.3 + 0.04 - p[1], 0.2) * -0.6;
      gears[0].rotation.z = -t * 2.2 * spin; gears[1].rotation.z = t * 2.9 * spin;
    } };
}

// =====================================================================================
// LAGO (x ≈ -6..45)
// =====================================================================================
surface(scene, iceTex(18, 9), 90, 46, 18, 0.001, -8, true);
k.plane(scene, 0xcfe1ec, 90, 1.5, 18, 0.0025, 0.8, true);
k.plane(scene, 0xcfe1ec, 90, 1.5, 18, 0.0025, -0.5, true);
for (const z of [0.5, 1.1, -0.8, -0.2]) k.plane(scene, 0xa9c6d8, 90, 0.06, 18, 0.003, z, true);
hills(scene, 18, -34, [[-40, 9, 0xf4f7fa], [-20, 10, 0xe6edf3], [0, 9, 0xf4f7fa], [20, 11, 0xe6edf3], [40, 9, 0xf4f7fa], [60, 10, 0xe6edf3]]);
for (let i = 0; i < 18; i++) k.tree(-14 + i * 3.6, -22 - (i % 3) * 1.2, { h: 2.2 + (i % 2) * 0.5, pine: true, leaf: i % 2 ? 0x2f5d45 : 0x3a6b50 });
for (const [x, y, s] of [[-6, 6.5, 1.1], [3, 7.6, 0.9], [12, 6.8, 1], [22, 7.6, 1.2], [32, 8.4, 1], [42, 7.2, 1.1]]) k.cloud(x, y, -14, s);
// convoy lejano (vida de fondo)
const farTrucks = [0, 1, 2].map(i => { const tr = makeTruck({ color: 0x5a7a4a }); tr.g.scale.setScalar(0.5); return tr; });
// camión del cuadro 0 (y del loop)
const tr0 = makeTruck({ color: 0x4f8a3a });
const HOLE0 = V(3.05, 0, 0.8);
const hole0 = makeHole(HOLE0.x, HOLE0.z, 0.85), cracks0 = makeCracks(HOLE0.x, HOLE0.z, 7, 1.9, 5);
const splash0 = k.puffs(6);
// puesto de la orilla (x ≈ 6..12)
block(scene, 0x8a5a33, 6.4, 8.2, 0, 1.9, -1.5, -2.7, 0.02);
block(scene, 0x5d4632, 6.2, 8.4, 1.9, 2.05, -1.35, -2.85, 0.016);
block(scene, 0xf4f7fa, 6.2, 8.4, 2.05, 2.2, -1.35, -2.85, 0.016);
block(scene, 0x4a3222, 7.05, 7.6, 0, 1.4, -1.48, -1.5, 0.008);
{ const w = picture(scene, 0.45, 0.4, 6.75, 1.25, -1.48, (q, W, H) => { q.fillStyle = '#ffe9a3'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 14; q.strokeRect(7, 7, W - 14, H - 14); q.beginPath(); q.moveTo(W / 2, 0); q.lineTo(W / 2, H); q.stroke(); }); }
block(scene, 0x5d4632, 5.4, 5.48, 0, 2.8, -1.0, -1.08, 0.008);
const flagPole = k.poly(scene, [[5.48, 2.75], [6.15, 2.6], [5.48, 2.45]], 0xd6302a, 0.025); flagPole.position.z = -1.04;
for (const [x, z, s] of [[5.2, -3.2, 1.2], [8.8, -3.4, 1], [10.5, -3.6, 1.3], [12.6, -3.3, 0.9], [4.4, -2.4, 0.8]]) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.6 * s, 16, 10), flat(0xf4f7fa)), 0.02); m.scale.y = 0.45; m.position.set(x, 0, z); scene.add(m); }
// el agujero del chofer, el testigo de hielo y la regla
const DH = V(11.75, 0, 0.95);
const drillHole = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), basic(0x2a5a7e)); drillHole.rotation.x = -PI / 2; drillHole.position.set(DH.x, 0.006, DH.z); scene.add(drillHole);
const auger = new THREE.Group(); scene.add(auger);
{ const sh = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8), flat(0x9aa0a8)), 0.008); sh.position.y = 0.5; auger.add(sh);
  const hd = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), flat(0x7a4b2a)), 0.008); hd.rotation.z = PI / 2; hd.position.y = 1.0; auger.add(hd); }
const core = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.78, 16), flat(0xa9dcf0)), 0.014); scene.add(core);
const ruler = picture(scene, 0.16, 0.95, 0, 0, 0, (q, W, H) => { q.fillStyle = '#ffd23a'; q.fillRect(0, 0, W, H); q.fillStyle = '#1e1428';
  for (let i = 0; i < 20; i++) q.fillRect(0, i * H / 20, i % 5 ? W * 0.3 : W * 0.55, 4);
  q.fillStyle = '#d6302a'; q.fillRect(0, H * 0.8, W, 14); q.font = '800 30px Montserrat'; q.save(); q.translate(W * 0.72, H * 0.76); q.rotate(-PI / 2); q.fillText('MÍN', 0, 0); q.restore();
  q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.strokeRect(4, 4, W - 8, H - 8); }, 128);
// el trípode de la prueba (x ≈ 20)
const TP = V(20, 0, 1.3);
const tripod = new THREE.Group(); scene.add(tripod);
for (const [dx, dz] of [[-0.35, 0.25], [0.35, 0.25], [0, -0.35]]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8), flat(0x7a4b2a)), 0.008); l.position.set(TP.x + dx / 2, 0.47, TP.z + dz / 2); l.rotation.set(dz * 0.55, 0, -dx * 0.55); tripod.add(l); }
block(tripod, 0x3a3f4a, TP.x - 0.3, TP.x + 0.3, 0.9, 0.96, TP.z + 0.18, TP.z - 0.18, 0.01);
const rec = makeRecorder(tripod, TP.x, 0.96, TP.z);
const probe = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 8), flat(0xb9bec8)), 0.006); probe.position.set(TP.x, 0.47, TP.z); tripod.add(probe);
// camiones de la prueba
const tr10 = makeTruck({ color: 0x4f8a3a, num: '10' }), tr20 = makeTruck({ color: 0x5f7f3a, num: '20' }), tr30 = makeTruck({ color: 0x4a7a50, num: '30' }), tr35 = makeTruck({ color: 0x4f8a3a, num: '35' });
const trB = makeTruck({ color: 0x5a7a40 });
const HOLE35 = V(26.6, 0, -0.5);
const hole35 = makeHole(HOLE35.x, HOLE35.z, 0.85), cracks35 = makeCracks(HOLE35.x, HOLE35.z, 8, 2.0, 11);
const ripples = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.66, 40), new THREE.MeshBasicMaterial({ color: 0x7fa9c4, transparent: true })); m.rotation.x = -PI / 2; m.visible = false; scene.add(m); return m; });
const splash35 = k.puffs(6);
// reglas: cartel de velocidad, banderines, garitas
const speedSign = new THREE.Group(); speedSign.position.set(12.6, 0, 1.0); scene.add(speedSign);
block(speedSign, 0x7a4b2a, -0.04, 0.04, 0, 1.2, 0.04, -0.04, 0.008);
picture(speedSign, 0.9, 0.7, 0, 1.45, 0.05, (q, W, H) => {
  q.fillStyle = '#c89a5a'; q.fillRect(0, 0, W, H); q.strokeStyle = '#1e1428'; q.lineWidth = 12; q.strokeRect(6, 6, W - 12, H - 12);
  const cx = W / 2, cy = H * 0.66, R = H * 0.46;
  q.lineWidth = 26; q.strokeStyle = '#59c36a'; q.beginPath(); q.arc(cx, cy, R, PI, PI * 1.45); q.stroke();
  q.strokeStyle = '#d6302a'; q.beginPath(); q.arc(cx, cy, R, PI * 1.45, PI * 1.85); q.stroke();
  q.strokeStyle = '#ffd23a'; q.beginPath(); q.arc(cx, cy, R, PI * 1.85, PI * 2); q.stroke();
  q.strokeStyle = '#1e1428'; q.lineWidth = 9; q.beginPath(); q.moveTo(cx, cy); q.lineTo(cx - R * 0.55, cy - R * 0.55); q.stroke();
  q.lineWidth = 16; q.lineCap = 'round'; const a0 = PI * 1.52, a1 = PI * 1.78;
  q.beginPath(); q.moveTo(cx + Math.cos(a0) * R * 1.12, cy + Math.sin(a0) * R * 1.12 - 6); q.lineTo(cx + Math.cos(a1) * R * 0.75, cy + Math.sin(a1) * R * 0.75); q.moveTo(cx + Math.cos(a1) * R * 1.12, cy + Math.sin(a1) * R * 1.12); q.lineTo(cx + Math.cos(a0) * R * 0.75, cy + Math.sin(a0) * R * 0.75 + 6); q.stroke();
}, 256);
const flags = [];
for (let i = 0; i < 9; i++) { const f = new THREE.Group(); f.position.set(13.8 + i * 2.2, 0, -1.25); scene.add(f); block(f, 0x7a4b2a, -0.025, 0.025, 0, 0.9, 0.025, -0.025, 0.006);
  const fl = k.poly(f, [[0.025, 0.88], [0.4, 0.78], [0.025, 0.68]], 0xd6302a, 0.02); fl.position.z = 0.01; flags.push([f, fl]); }
const booths = [];
for (let i = 0; i < 9; i++) { const b = new THREE.Group(); b.position.set(16.2 + i * 3.4, 0, -2.6); scene.add(b);
  block(b, 0xf4f7fa, -0.4, 0.4, 0, 1.3, 0.35, -0.35, 0.016); block(b, 0x8a5a33, -0.48, 0.48, 1.3, 1.4, 0.42, -0.42, 0.012); block(b, 0x2b3a4a, -0.18, 0.18, 0, 0.85, 0.37, 0.35, 0.006);
  block(b, 0x7a4b2a, 0.35, 0.39, 1.4, 2.0, 0.02, -0.02, 0.006); const fl = k.poly(b, [[0.39, 1.98], [0.7, 1.88], [0.39, 1.78]], 0xd6302a, 0.02); fl.position.z = 0.0; booths.push([b, fl]); }
const ctrlFlag = new THREE.Group(); scene.add(ctrlFlag);
{ block(ctrlFlag, 0x7a4b2a, -0.015, 0.015, 0, 0.55, 0.015, -0.015, 0.005); const fl = k.poly(ctrlFlag, [[0.015, 0.55], [0.34, 0.45], [0.015, 0.35]], 0xd6302a, 0.018); fl.position.z = 0.02; }
// papel que el estudiante le da al oficial al final
const sheet = picture(scene, 0.42, 0.3, 0, 0, 0, (q, W, H) => { q.fillStyle = '#fffdf3'; q.fillRect(0, 0, W, H); q.strokeStyle = '#d6302a'; q.lineWidth = 6; q.beginPath();
  for (let i = 0; i <= 60; i++) { const x = 14 + i / 60 * (W - 28), a = (0.1 + 0.9 * i / 60) * H * 0.38; q.lineTo(x, H / 2 - a * Math.sin(i * 0.9)); } q.stroke(); q.strokeStyle = '#1e1428'; q.lineWidth = 8; q.strokeRect(4, 4, W - 8, H - 8); }, 256);

// personajes del lago
const officer = makeToon({ shirt: 0x6f7682, hair: 0x3a3f4a, mustache: true, detail: ['belt', 'buttons'] }); scene.add(officer.root);
const hatO = ushanka(officer, 0x4a4f5a, 0x9aa0a8);
const chofer = makeToon({ shirt: 0x4f8f3a, hair: 0x2b2118, detail: ['belt'] }); scene.add(chofer.root); ushanka(chofer, 0x5d4632, 0x8a6a4a);
const student = makeToon({ shirt: 0x2b4a7a, hair: 0x6b4a2a, detail: ['buttons'] }); scene.add(student.root); glasses(student); scarf(student, 0xd6302a);
const ctrl = makeToon({ shirt: 0x2f6fb8, hair: 0x6b4a2a, detail: ['belt'] }); scene.add(ctrl.root); ushanka(ctrl, 0x23314f, 0x8a8f99);

// =====================================================================================
// LABORATORIO (x = 70)
// =====================================================================================
surface(scene, tex.bricks({ base: '#9a8f86', mortar: '#7d736b', seed: 4 }, 3, 2), 9, 4.5, LX, 2.25, -1.5);
surface(scene, tex.planks({ base: '#8a6a4a', line: '#6a4a2a', seed: 3 }, 4, 2), 9, 5, LX, 0.001, 1, true);
const labWin = picture(scene, 1.3, 1.1, LX + 2.2, 1.9, -1.47, (q, W, H) => {
  const gr = q.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2b3a5a'); gr.addColorStop(1, '#5a6a8a'); q.fillStyle = gr; q.fillRect(0, 0, W, H);
  q.fillStyle = '#1e2436'; for (const [x, w, h] of [[0, 40, 90], [36, 50, 130], [82, 34, 80], [112, 60, 150], [168, 44, 100], [208, 48, 120]]) q.fillRect(x, H - h, w, h);
  q.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { q.beginPath(); q.arc((i * 61) % W, (i * 37) % H, 3, 0, 7); q.fill(); }
  q.strokeStyle = '#7a4b2a'; q.lineWidth = 16; q.strokeRect(8, 8, W - 16, H - 16); q.beginPath(); q.moveTo(W / 2, 0); q.lineTo(W / 2, H); q.moveTo(0, H / 2); q.lineTo(W, H / 2); q.stroke();
  q.strokeStyle = '#1e1428'; q.lineWidth = 6; q.strokeRect(2, 2, W - 4, H - 4); }, 256);
picture(scene, 1.6, 0.95, LX - 2.4, 1.9, -1.47, (q, W, H) => { q.fillStyle = '#2f4a3a'; q.fillRect(0, 0, W, H); q.strokeStyle = '#e8efe8'; q.lineWidth = 4;
  for (let r = 0; r < 3; r++) { q.beginPath(); for (let i = 0; i <= 50; i++) { const x = 20 + i * 4, y = 30 + r * 50 + Math.sin(i * 0.5 + r) * (6 + r * 6) * (i / 50); i ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke(); }
  q.strokeStyle = '#7a4b2a'; q.lineWidth = 14; q.strokeRect(7, 7, W - 14, H - 14); }, 256);
for (let i = 0; i < 6; i++) block(scene, [0x8f2433, 0x2f6fb8, 0xd9a441, 0x3f8f5a, 0x7a4a8a, 0xc8443a][i], LX + 3.3 + i * 0.12, LX + 3.4 + i * 0.12, 1.2, 1.55 + (i % 2) * 0.06, -1.3, -1.45, 0.006);
block(scene, 0x5d4632, LX + 3.2, LX + 4.1, 1.12, 1.2, -1.25, -1.5, 0.01);
block(scene, 0x7a4b2a, LX - 1.3, LX + 1.3, 0.76, 0.84, 0.55, -0.15, 0.016);
for (const dx of [-1.2, 1.2]) block(scene, 0x5d4632, LX + dx - 0.05, LX + dx + 0.05, 0, 0.76, 0.5, 0.4, 0.01);
const recLab = makeRecorder(scene, LX + 0.2, 0.84, 0.25);
const labLamp = new THREE.Group(); labLamp.position.set(LX - 0.45, 0.84, 0.42); scene.add(labLamp);
block(labLamp, 0x2b2f3a, -0.08, 0.08, 0, 0.04, 0.08, -0.08, 0.008); block(labLamp, 0x2b2f3a, -0.015, 0.015, 0, 0.4, 0.015, -0.015, 0.006);
{ const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.14, 14, 1, true), flat(0x3f8f5a, { side: THREE.DoubleSide })), 0.012); sh.position.y = 0.44; labLamp.add(sh); const bl = new THREE.Mesh(new THREE.CircleGeometry(0.08, 14), basic(0xfff3c4)); bl.position.set(0, 0.38, 0.05); labLamp.add(bl); }
const phys1 = makeToon({ shirt: 0x8a6a4a, hair: 0x9aa0a8, mustache: true, hat: { type: 'fedora', color: 0x3a3f4a }, detail: ['collar'] }); scene.add(phys1.root);
const phys2 = makeToon({ shirt: 0x5d6772, hair: 0x2b2118, detail: ['collar', 'tie'] }); scene.add(phys2.root); scarf(phys2, 0x8a8f99);

// =====================================================================================
// CIUDAD (x = 100)
// =====================================================================================
surface(scene, tex.tiles({ base: '#eef3f6', line: '#d3dbe2', n: 3, seed: 4 }, 10, 5), 34, 16, CX + 6, 0.0012, 3, true);
facade(scene, CX - 6, CX - 2.2, 4.4, -2.5, { wall: '#a9adb3', roof: '#5d6470', shutter: '#7d8590', awning: '#8a8f99', seed: 2 });
facade(scene, CX - 2.1, CX + 1.8, 5.2, -2.6, { wall: '#b7b0a3', roof: '#5d6470', shutter: '#6c7480', awning: '#7d8590', seed: 5 });
facade(scene, CX + 1.9, CX + 5.6, 4.6, -2.5, { wall: '#9fa6ad', roof: '#4f5662', shutter: '#7d8590', awning: '#8a8f99', seed: 8 });
facade(scene, CX + 5.7, CX + 9.5, 5.0, -2.6, { wall: '#aeb3b8', roof: '#5d6470', shutter: '#6c7480', awning: '#7d8590', seed: 11 });
for (const x of [CX - 5, CX - 3.2, CX + 0.6, CX + 3, CX + 7.2]) block(scene, 0x6c5a4a, x - 0.15, x + 0.15, 4.3, 5.6, -2.4, -2.7, 0.014);
const panSign = k.sign('PAN', 0.8, 0.32, { bg: '#f4f1e8' }); panSign.position.set(CX - 3.6, 1.35, -2.3); scene.add(panSign);
block(scene, 0x4a3222, CX - 4.0, CX - 3.2, 0, 1.15, -2.3, -2.4, 0.01);
for (let i = 0; i < 6; i++) lamp(scene, CX - 6 + i * 3.4, -1.9);
for (const [x, s] of [[CX - 5.5, 1], [CX + 1.5, 1.2], [CX + 9.2, 1]]) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.55 * s, 14, 10), flat(0xf4f7fa)), 0.02); m.scale.y = 0.4; m.position.set(x, 0, -1.6); scene.add(m); }
const queue = [0x7a6a5a, 0x6a5a7a, 0x5a6a6a, 0x8a7a5a, 0x6a6a7a].map((col, i) => { const tn = makeToon({ shirt: col, hair: [0x2b2118, 0x6b4a2a, 0x9aa0a8, 0x3a2a1a, 0x5d4632][i], detail: i % 2 ? ['belt'] : [] }); scene.add(tn.root); scarf(tn, [0x8a8f99, 0x9a6638, 0x5d6772, 0x7a4a5a, 0x6a7a5a][i]); return tn; });
const bags = queue.map(() => { const b = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.04), flat(0xd9cfb6)), 0.008); scene.add(b); return b; });
// la pila de harina (anclaje)
const PILE = V(CX + 4.6, 0, -1.2), pile = [];
for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) { const b = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.32, 4, 10), flat(0xf1e8d2)), 0.012); b.rotation.z = PI / 2; b.userData.p = V(PILE.x - 1.25 + r * 0.33 + i * 0.66, 0.18 + r * 0.32, PILE.z); scene.add(b); pile.push(b); }
const pileSign = new THREE.Group(); pileSign.position.set(PILE.x + 2.3, 0, PILE.z + 0.4); scene.add(pileSign);
block(pileSign, 0x7a4b2a, -0.03, 0.03, 0, 1.0, 0.03, -0.03, 0.006);
{ const s = k.sign('356.000 t', 1.0, 0.36, { bg: '#ffffff' }); s.position.set(0, 1.12, 0.04); pileSign.add(s); }
const trEv = makeTruck({ color: 0x5f7f3a, sacks: false });

// =====================================================================================
// CORTE (x = 140): el lago de costado
// =====================================================================================
hills(scene, SX, -8, [[-9, 6, 0xf4f7fa], [-2, 7, 0xe6edf3], [6, 6, 0xf4f7fa], [13, 7, 0xe6edf3]]);
for (let i = 0; i < 8; i++) k.tree(SX - 9 + i * 2.6, -6 - (i % 2) * 0.8, { h: 2, pine: true, leaf: 0x2f5d45 });
const SW = 22, SN = 220, ICE_H = 0.3;
const iceGeo = new THREE.PlaneGeometry(SW, ICE_H, SN, 1), waterGeo = new THREE.PlaneGeometry(SW, 3.1, SN, 1), bandGeo = new THREE.PlaneGeometry(SW, 0.26, SN, 1);
const topGeo = new THREE.PlaneGeometry(SW, 0.035, SN, 1), botGeo = new THREE.PlaneGeometry(SW, 0.035, SN, 1);
const iceM = new THREE.Mesh(iceGeo, basic(0xdff1f9)); iceM.position.set(SX, -ICE_H / 2, 0.02); scene.add(iceM);
const waterM = new THREE.Mesh(waterGeo, basic(0x2f6f9a)); waterM.position.set(SX, -ICE_H - 1.55, 0); scene.add(waterM);
const bandM = new THREE.Mesh(bandGeo, new THREE.MeshBasicMaterial({ color: 0x6fb6e0, transparent: true, opacity: 0 })); bandM.position.set(SX, -ICE_H - 0.13, 0.01); scene.add(bandM);
const topM = new THREE.Mesh(topGeo, INK); topM.position.set(SX, 0, 0.03); scene.add(topM);
const botM = new THREE.Mesh(botGeo, INK); botM.position.set(SX, -ICE_H, 0.03); scene.add(botM);
k.plane(scene, 0x7a6a4a, SW, 0.6, SX, -3.45, 0.01);
for (let i = 0; i < 12; i++) { const st = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12 + (i % 3) * 0.05, 10, 8), flat(0x8a8f99)), 0.01); st.scale.y = 0.6; st.position.set(SX - 10 + i * 1.8, -3.15, 0.05); scene.add(st); }
const weeds = Array.from({ length: 10 }, (_, i) => { const w = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.5, 4, 6), flat(0x3f7a5a)), 0.006); w.position.set(SX - 9.3 + i * 2.1, -2.85, 0.04); scene.add(w); return w; });
const keep = g => { const a = g.attributes.position; const x0 = new Float32Array(a.count), y0 = new Float32Array(a.count); for (let i = 0; i < a.count; i++) { x0[i] = a.getX(i); y0[i] = a.getY(i); } return { a, x0, y0 }; };
const GI = keep(iceGeo), GW = keep(waterGeo), GB = keep(bandGeo), GT = keep(topGeo), GBo = keep(botGeo);
const trS = makeTruck({ color: 0x4f8a3a }); trS.g.scale.setScalar(0.5);
const XS = t => SX - 3.2 + 0.62 * (t - c[12]);                         // dónde va el camión del corte
const PH = PI / 2 - 3.0 * 1.0;                                          // cresta 1 m adelante del camión
const secD = t => 0.11 * prog(t, hundeT - 0.3, hundeT + 0.5);
const secW = t => t < c[13] ? 0.05 * prog(t, abajoT - 0.2, ola12T + 0.2) : 0.05 + 0.27 * prog(t, rapidoT, romperT);
function dIce(x, t) {
  const xt = XS(t), u = x - xt;
  return -secD(t) * Math.exp(-((u / 0.7) ** 2)) + secW(t) * Math.sin(3.0 * u + PH - 0.6 * (t < c[13] ? (t - abajoT) : 0)) * Math.exp(-(((u - 0.3) / 1.7) ** 2)) * (u > -2.2 ? 1 : 0.4);
}
const crackS = new THREE.Group(); scene.add(crackS);
{ const pts = [[0, 0.02], [0.08, -0.06], [-0.05, -0.13], [0.07, -0.21], [-0.03, -0.32]]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.03, 0.035), INK); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.04); m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); crackS.add(m); } }
const chips = Array.from({ length: 6 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.05), flat(0xdff1f9)), 0.006); m.userData = { a: 0.6 + i * 0.35, sp: 0.8 + (i % 3) * 0.3 }; m.visible = false; scene.add(m); return m; });
const arrows = [0, 1, 2].map(() => k.glyph('>', '#ffffff', 0.2));

// =====================================================================================
// PLAZA (x = 180): el columpio
// =====================================================================================
surface(scene, tex.tiles({ base: '#eef3f6', line: '#d3dbe2', n: 3, seed: 9 }, 8, 4), 24, 14, PX, 0.001, -1, true);
hills(scene, PX, -12, [[-8, 6, 0xf4f7fa], [0, 7, 0xe6edf3], [8, 6, 0xf4f7fa]]);
for (let i = 0; i < 7; i++) k.tree(PX - 7 + i * 2.4, -4 - (i % 2) * 0.9, { h: 2.2, pine: i % 2 === 0, leaf: i % 2 ? 0x5f8a5a : 0x2f5d45 });
for (const [x, y, s] of [[-4, 6.5, 1], [3, 7.2, 1.1]]) k.cloud(PX + x, y, -10, s);
lamp(scene, PX + 2.6, -1.4);
block(scene, 0x8a5a33, PX + 1.6, PX + 3.0, 0.42, 0.5, -0.9, -1.3, 0.012); for (const dx of [1.7, 2.9]) block(scene, 0x5d4632, PX + dx - 0.04, PX + dx + 0.04, 0, 0.42, -0.95, -1.25, 0.008);
const PIV = V(PX, 2.55, -0.2), LEN = 1.75;
for (const z of [-0.85]) for (const sd of [-1, 1]) { const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.75, 10), flat(0xc8443a)), 0.012); l.position.set(PX + sd * 0.42, 1.3, z); l.rotation.z = sd * 0.32; scene.add(l); }
{ const bar = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 10), flat(0xc8443a)), 0.012); bar.rotation.x = PI / 2; bar.position.set(PX, 2.6, -0.2); scene.add(bar); }
const swing = new THREE.Group(); swing.position.copy(PIV); scene.add(swing);
for (const z of [-0.22, 0.22]) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, LEN, 6), INK); ch.position.set(0, -LEN / 2, z); swing.add(ch); }
block(swing, 0x7a4b2a, -0.25, 0.25, -LEN - 0.05, -LEN, 0.27, -0.27, 0.01);
const kidWrap = new THREE.Group(); kidWrap.position.set(0, -LEN, 0); kidWrap.scale.setScalar(0.72); swing.add(kidWrap);
const girl = makeToon({ shirt: 0xf2c230, hair: 0x6b4a2a, detail: ['buttons'] }); kidWrap.add(girl.root); scarf(girl, 0xd6302a);
const pusher = makeToon({ shirt: 0x7a4a8a, hair: 0x2b2118, detail: ['collar'] }); scene.add(pusher.root); ushanka(pusher, 0x3a2a4a, 0x9aa0a8);
const swingTh = t => (0.22 + 0.5 * prog(t, columpioT, sube14T + 0.4)) * Math.sin(2.45 * (t - c[14]) - 0.6);

// ---------- nieve que cae y signos ----------
const flakes = Array.from({ length: 70 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), basic(0xffffff)); scene.add(m); return m; });
const bangO = k.glyph('!', '#ffd23a', 0.36), bangS = k.glyph('!', '#ffd23a', 0.32), qS = k.glyph('?', '#ffd23a', 0.32), okM = k.glyph('✓', '#59c36a', 0.3), bangP = k.glyph('!', '#ffd23a', 0.3);
const dropS = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x7cc4f0)), 0.008); dropS.scale.y = 1.4; dropS.visible = false; scene.add(dropS);

// =====================================================================================
// señal del aparato
// =====================================================================================
const PASS10 = 22.75, PASS20 = 24.3;
function sigLake(tt) {
  let s = -0.3 * Math.exp(-(((tt - PASS10) / 0.35) ** 2)) - 0.35 * Math.exp(-(((tt - PASS20) / 0.3) ** 2));
  if (tt > 27.7) { const A = 0.12 + 0.9 * prog(tt, 28.4, 31.4); s += A * Math.sin(2 * PI * 1.6 * (tt - 27.7)); }
  return s + 0.02 * Math.sin(tt * 23);
}
const sigLab = tt => tt < dibT - 0.2 ? 0.02 * Math.sin(tt * 19) : 0.35 * Math.sin(tt * 5.5) * prog(tt, dibT - 0.2, doblaT + 0.3);

// =====================================================================================
// posar
// =====================================================================================
const X0 = t => t < 2.75 ? -3.2 + 1.5 * t : 0.925 + 0.45 * (1 - Math.exp(-(t - 2.75) * 2.5));
const XL = t => -3.6 + 1.0 * (t - LOOP + 0.8);
const X35 = t => t < 34.9 ? 17.4 + 2.2 * (t - c[9]) : 17.4 + 2.2 * (34.9 - c[9]) + 0.5 * (1 - Math.exp(-(t - 34.9) * 2.2));

function poseLake(t) {
  const on = onLake(t);
  [tr0, tr10, tr20, tr30, tr35, trB].forEach(tr => { tr.g.visible = false; });
  farTrucks.forEach(tr => { tr.g.visible = on && (t < c[2] || t >= LOOP); });
  hole0.set(t, 0); hole35.set(t, 0); cracks0.g.visible = false; cracks35.g.visible = false; ripples.forEach(m => { m.visible = false; });
  [officer, chofer, student, ctrl].forEach(tn => { tn.root.visible = false; });
  auger.visible = false; core.visible = false; ruler.visible = false; drillHole.visible = false; speedSign.visible = false; sheet.visible = false; ctrlFlag.visible = false;
  flags.forEach(([f]) => { f.visible = false; }); booths.forEach(([b]) => { b.visible = on && t >= c[10]; });
  if (!on) return;
  farTrucks.forEach((tr, i) => { const x = -14 + ((t * 0.9 + i * 6) % 30); tr.set(x, -9, {}); tr.g.position.y = 0; });
  // ---- cuadro 0: el camión que se hunde ----
  if (t < c[1]) {
    tr0.g.visible = true;
    const dip = 0.42 * prog(t, 2.7, 4.2), sink = 0.42 * prog(t, 2.75, 4.4);
    tr0.set(X0(t), 0.8, { dip, sink }); tr0.body.position.x = 0; tr0.g.rotation.z = 0;
    cracks0.g.visible = true; cracks0.set(prog(t, 0.6, 2.7));
    hole0.set(t, back(lin(t, 2.45, 2.95)));
    splash0(t, 2.8, HOLE0.x - 0.3, HOLE0.z + 0.4, 1, 0.1);
    if (t > 2.6) splash0(t, 3.3, HOLE0.x + 0.2, HOLE0.z + 0.5, -1, 0.1);
  }
  if (t >= LOOP) { tr0.g.visible = true; tr0.set(XL(t), 0.8, {}); }
  // ---- el puesto: oficial y chofer ----
  const puesto = (t >= c[2] && t < c[4]) || t >= c[16];
  if (puesto) {
    officer.root.visible = true;
    if (t < c[4]) {
      const shout = win(t, manejanT - 0.15, c[3], 0.15);
      officer.pose(alive({ x: 9.35, z: 0.2, face: 0.55, squash: breathe(t), y: hop(t, manejanT - 0.1, 0.06), blink: blinkAt(t, 0.3),
        look: t < manejanT - 0.3 ? V(10.9, 1.45, 0.5) : t < c[3] ? V(9.9, 1.5, 3.5) : V(11.6, 0.6, 1.0),
        handR: shout > 0.1 ? V(9.85 + 0.05 * Math.sin(t * 9), 1.35 + 0.05 * Math.sin(t * 11), 0.6) : talk(t, 9.35, 0.2, 1), wR: 1,
        handL: V(9.1, 0.75, 0.32), wL: 0.6,
        ...moodAt(t, [[0, 'neutral'], [enojaT - 0.2, 'angry'], [c[3] + 0.6, 'sly'], [aguantT, 'surprised']]) }, t, 0.3));
    } else {
      const hatK = prog(t, pesoFT - 0.35, pesoFT + 0.2);
      hatO.position.set(0.42 * hatK, 0.2 + 0.18 * hatK, 0.12 * hatK);
      hatO.rotation.x = 0; hatO.rotation.z = -0.7 * hatK;
      officer.head.localToWorld(T.b.set(0.5 * hatK, 0.15 + 0.1 * hatK, 0.2 * hatK));
      officer.pose(alive({ x: 9.4, z: 0.25, face: 0.45, squash: breathe(t), blink: blinkAt(t, 0.3), lean: 0.08,
        look: t < pesoFT - 0.4 ? V(9.75, 1.0, 0.7) : V(9.8, 1.5, 3.2),
        handL: T.a.set(9.75, 1.05, 0.62), wL: 1, handR: hatK > 0.05 ? T.b.clone() : V(9.6, 0.8, 0.5), wR: hatK > 0.05 ? 1 : 0.4,
        ...moodAt(t, [[0, 'surprised'], [pesoFT - 0.5, 'worried']]) }, t, 0.3));
      sheet.visible = true; sheet.position.set(9.78, 1.12, 0.68); sheet.rotation.set(-0.35, -0.2, 0.05 * Math.sin(t * 2));
    }
    officer.head.getWorldPosition(T.ho);
    if (t < c[16]) { hatO.position.set(0, 0.2, 0); hatO.rotation.set(0, 0, 0); }
  }
  if (t >= c[2] && t < c[4]) {
    chofer.root.visible = true;
    const drill = t >= c[3] + 0.05;
    let pc;
    if (!drill) pc = { x: 10.9, z: 0.3, face: -0.45, look: V(9.6, 1.5, 0.6), handL: V(10.55, 1.05 + 0.05 * Math.sin(t * 5), 0.65), handR: V(11.25, 1.05 + 0.05 * Math.sin(t * 5 + 1), 0.65), wL: win(t, carganT - 0.3, c[3], 0.2), wR: win(t, carganT - 0.3, c[3], 0.2), ...moodAt(t, [[0, 'worried'], [carganT, 'sly']]) };
    else {
      const turning = t < aguantT - 0.25, a = t * 7;
      pc = { x: 11.25, z: 0.45, face: 0.35, crouch: turning ? 0.2 : 0.05, look: turning ? V(DH.x, 0.4, DH.z) : V(11.6, 1.4, 3.5),
        handL: turning ? V(DH.x + 0.22 * Math.cos(a), 1.0, DH.z + 0.12 * Math.sin(a)) : V(11.0, 1.4, 0.7), wL: 1,
        handR: turning ? V(DH.x - 0.22 * Math.cos(a), 1.0, DH.z - 0.12 * Math.sin(a)) : V(DH.x + 0.05, 0.98, DH.z - 0.05), wR: 1,
        ...moodAt(t, [[0, 'effort'], [aguantT, 'happy']]) };
      drillHole.visible = true; drillHole.scale.setScalar(Math.max(0.3, prog(t, c[3], midT + 0.5)));
      auger.visible = turning; auger.position.set(DH.x, 0.02 - 0.12 * prog(t, c[3], aguantT - 0.3), DH.z); auger.rotation.y = a;
      const ck = popIn(t, aguantT - 0.3, c[4] + 1); core.visible = ck > 0.01; core.position.set(DH.x + 0.32, 0.39, DH.z + 0.05); core.scale.setScalar(Math.max(ck, 0.001));
      ruler.visible = ck > 0.01; ruler.position.set(DH.x + 0.52, 0.475, DH.z + 0.07); ruler.scale.setScalar(Math.max(ck, 0.001));
    }
    chofer.pose(alive({ blink: blinkAt(t, 1.1), squash: breathe(t, 1), ...pc }, t, 1.2)); chofer.head.getWorldPosition(T.hc);
    if (t > camion3T - 0.8) { trB.g.visible = true; trB.set(9.6 + 2.3 * (t - camion3T + 0.6), -2.3, {}); }
  }
  // ---- la prueba ----
  const test = t >= c[6] && t < c[10];
  if (test || t >= c[16]) {
    student.root.visible = true;
    if (test) {
      student.pose(alive({ x: 18.95, z: 1.45, face: 0.5, squash: breathe(t, 2), blink: blinkAt(t, 2),
        look: t < c[7] ? V(21, 1.0, -0.3) : t < altoT - 0.3 ? V(19.9, 1.25, 3.2) : V(19.4, 1.5, 4.5),
        handR: V(19.55, 1.1 + 0.03 * Math.sin(t * 4), 1.55), wR: t < altoT ? 0.8 : 0, y: hop(t, altoT - 0.1, 0.08),
        handL: t >= altoT - 0.2 && t < c[9] ? V(18.75, 1.55, 1.75) : null, wL: t >= altoT - 0.2 && t < c[9] ? 1 : 0,
        ...moodAt(t, [[0, 'neutral'], [noesT - 0.1, 'worried'], [rayaT, 'neutral'], [altoT - 0.2, 'surprised'], [c[9] + 0.5, 'worried'], [fondoT, 'surprised']]) }, t, 2.1));
    } else {
      student.pose(alive({ x: 10.45, z: 0.35, face: -0.5, squash: breathe(t, 2), blink: blinkAt(t, 2), look: V(9.8, 1.15, 0.7),
        handR: V(9.95, 1.15 + 0.02 * Math.sin(t * 6), 0.72), wR: 1, ...moodAt(t, [[0, 'neutral'], [pesoFT, 'happy']]) }, t, 2.1));
    }
    student.head.getWorldPosition(T.hs);
  }
  tripod.visible = t < c[10]; rec.set(t, test ? sigLake : () => 0, test ? 1 : 0.2);
  if (test) {
    if (t < c[8]) { tr10.g.visible = true; tr10.set(20 + 1.6 * (t - PASS10) - 1.0, -0.3, {}); tr20.g.visible = t > ponenT; tr20.set(20 + 2.3 * (t - PASS20) - 1.0, -0.3, {}); }
    if (t >= c[8] && t < c[9]) { tr30.g.visible = true; tr30.set(20 + 3.6 * (t - 28.4) - 1.0, -0.3, {}); }
    if (t >= c[9]) {
      tr35.g.visible = true;
      const dip = 0.45 * prog(t, 34.85, 36.4), sink = 0.45 * prog(t, 34.9, 36.6);
      tr35.set(X35(t), -0.5, { dip, sink });
      cracks35.g.visible = t > 33.6; cracks35.set(prog(t, 33.7, 35.0));
      hole35.set(t, back(lin(t, 34.7, 35.2)));
      splash35(t, 35.05, HOLE35.x - 0.3, HOLE35.z + 0.4, 1, 0.1); splash35(t, 35.4, HOLE35.x + 0.2, HOLE35.z + 0.5, -1, 0.1);
      ripples.forEach((m, i) => { const u = ((t - 32.9) * 0.9 + i / 3) % 1; m.visible = t > 32.9 && t < 35.3; if (!m.visible) return;
        m.position.set(X35(t) + 2.6 + 0.4 * i, 0.007, -0.5); m.scale.set(0.5 + 1.4 * u, 0.6 + 1.6 * u, 1); m.material.opacity = 0.9 * (1 - u); });
    }
  }
  // ---- reglas y garitas ----
  if (t >= c[10] && t < c[12]) {
    speedSign.visible = true; S0(speedSign, back(lin(t, c[10] - 0.1, c[10] + 0.3)));
    flags.forEach(([f, fl], i) => { const s = back(lin(t, distanciaT - 0.5 + i * 0.06, distanciaT - 0.2 + i * 0.06)); S0(f, s); fl.rotation.z = 0; fl.scale.x = 1 + 0.08 * Math.sin(t * 7 + i); });
    [tr10, tr20, tr30, trB].forEach((tr, i) => { tr.g.visible = t < c[11]; tr.set(14.9 + i * 4.4 + 0.8 * (t - c[10]), -0.5, {}); });
    ctrl.root.visible = true;
    const wave = Math.sin(t * 5);
    ctrl.pose(alive({ x: 16.2, z: 0.9, face: 0.35, squash: breathe(t, 3), blink: blinkAt(t, 3), look: t < vigilanT ? V(16.3, 1.45, 4) : V(17.5, 0.2, -0.5),
      handR: V(16.6 + 0.12 * wave, 1.55 + 0.1 * Math.cos(t * 5), 1.15), wR: 1, handL: V(15.95, 0.8, 1.2), wL: 0.5,
      ...moodAt(t, [[0, 'neutral'], [controlT, 'happy'], [vigilanT, 'neutral']]) }, t, 3.3));
    ctrl.hand(1, T.a); ctrlFlag.visible = true; ctrlFlag.position.copy(T.a).add(T.b.set(0, -0.15, 0.03)); ctrlFlag.rotation.z = -0.3 - 0.25 * wave;
    ctrl.head.getWorldPosition(T.hk);
    booths.forEach(([b, fl], i) => { S0(b, back(lin(t, puestosT - 0.3 + i * 0.18, puestosT + i * 0.18))); fl.scale.x = 1 + 0.1 * Math.sin(t * 6 + i); });
  }
}

function poseLab(t) {
  const on = onLab(t);
  [phys1, phys2].forEach(p => { p.root.visible = on; });
  if (!on) { recLab.set(t, () => 0, 0); return; }
  student.root.visible = true;
  recLab.set(t, sigLab, t > c[5] ? 1 : 0.2);
  phys1.pose(alive({ x: LX - 1.05, z: -0.55, face: 0.3, squash: breathe(t, 4), blink: blinkAt(t, 4), look: t < c[5] ? V(LX - 1.05, 1.45, 3) : V(LX + 0.2, 1.0, 0.3),
    handR: t < c[5] ? talk(t, LX - 1.05, -0.55, 1) : null, wR: t < c[5] ? 0.9 : 0, ...moodAt(t, [[0, 'neutral'], [fisT, 'surprised'], [sitT, 'worried'], [c[5] + 0.5, 'neutral']]) }, t, 4.1));
  phys2.pose(alive({ x: LX + 1.35, z: -0.55, face: -0.35, squash: breathe(t, 5), blink: blinkAt(t, 5), look: t < c[5] ? V(LX - 1.0, 1.45, 0) : V(LX + 0.2, 1.0, 0.3),
    handL: V(LX + 1.1, 0.95, -0.2), wL: 0.7, ...moodAt(t, [[0, 'worried'], [c[5], 'neutral'], [doblaT, 'surprised']]) }, t, 5.2));
  const work = t >= estT - 0.2;
  student.pose(alive({ x: LX + 0.15, z: -0.5, face: 0.05, squash: breathe(t, 2), blink: blinkAt(t, 2), crouch: work ? 0.08 : 0,
    look: work ? V(LX + 0.2, 1.05, 0.4) : V(LX + 0.15, 1.45, 3),
    handR: work ? V(LX - 0.15 + 0.03 * Math.sin(t * 6), 1.15 + 0.03 * Math.sin(t * 8), 0.38) : null, wR: work ? 1 : 0,
    handL: work ? V(LX + 0.45, 1.0 + 0.02 * Math.sin(t * 5), 0.42) : null, wL: work ? 1 : 0,
    ...moodAt(t, [[0, 'neutral'], [estT, 'effort'], [dibT, 'happy']]) }, t, 2.1));
  student.head.getWorldPosition(T.hs);
  phys1.head.getWorldPosition(T.hp1); phys2.head.getWorldPosition(T.hp2);
}

function poseCity(t) {
  const on = onCity(t);
  queue.forEach(q => { q.root.visible = false; }); bags.forEach(b => { b.visible = false; }); pile.forEach(b => { b.visible = false; }); pileSign.visible = false; trEv.g.visible = false;
  if (!on) return;
  if (t < c[2]) {
    queue.forEach((q, i) => { const x = CX - 2.9 + i * 0.85, z = -1.35 + 0.08 * (i % 2);
      q.root.visible = true;
      q.pose(alive({ x: x + 0.05 * Math.sin(t * 0.8 + i), z, face: -0.75 + 0.1 * (i % 2), squash: breathe(t, i), blink: blinkAt(t, i * 0.5),
        look: i === 3 ? V(x, 1.4, 3) : V(CX - 3.6, 1.3, -1.5), handR: V(x + 0.18, 0.78, z + 0.25), wR: 0.8, mood: 'worried' }, t, i * 1.3));
      q.hand(1, T.a); bags[i].visible = true; bags[i].position.set(T.a.x + 0.02, T.a.y - 0.12, T.a.z + 0.02); bags[i].rotation.z = 0.1 * Math.sin(t * 2 + i); });
  } else {
    pile.forEach((b, i) => { const s = back(lin(t, c[15] + 0.15 + i * 0.13, c[15] + 0.45 + i * 0.13)); S0(b, s); b.scale.z = Math.max(s, 0.001) * 1.15; b.position.copy(b.userData.p); });
    S0(pileSign, back(lin(t, toneladasT - 0.9, toneladasT - 0.6)));
    trB.g.visible = true; trB.set(Math.min(CX + 0.3, CX - 4.4 + 2.6 * (t - c[15] - 0.6)), -0.25, {});
    trEv.g.visible = true; trEv.set(CX + 11.2, -0.65, {});
    queue.forEach((q, i) => { const t0 = salieronT - 1.4 + i * 0.45, t1 = t0 + 1.2;
      if (t > t1 + 0.35 || t < t0 - 0.3) return; q.root.visible = true;
      const climb = prog(t, t1, t1 + 0.35);
      const p = go(t, t0, t1, CX + 7.4 - i * 0.25, CX + 9.35, 0.42);
      q.pose(alive({ ...p, z: -0.55, y: 0.6 * climb, face: t < t1 ? 1.0 : PI / 2, squash: breathe(t, i) * (1 - 0.6 * climb), blink: blinkAt(t, i), mood: i % 2 ? 'neutral' : 'worried', look: V(CX + 10, 1.3, 1.5) }, t, i));
    });
  }
  queue.forEach((q, i) => { if (q.root.visible) q.head.getWorldPosition(i === 3 ? T.d : T.a); });
}

function poseSection(t) {
  const on = onSec(t);
  [iceM, waterM, bandM, topM, botM, crackS].forEach(m => { m.visible = on; }); trS.g.visible = on;
  chips.forEach(m => { m.visible = false; }); arrows.forEach(m => { m.visible = false; });
  if (!on) return;
  const upd = (G, yOff) => { for (let i = 0; i < G.a.count; i++) { const isTop = G.y0[i] > 0; const yy = G.y0[i] + (yOff === 'top' ? (isTop ? dIce(SX + G.x0[i], t) : 0) : dIce(SX + G.x0[i], t)); G.a.setY(i, yy); } G.a.needsUpdate = true; };
  upd(GI); upd(GT); upd(GBo); upd(GW, 'top'); upd(GB);
  bandM.material.opacity = 0.9 * clamp01(secW(t) / 0.08);
  const xt = XS(t), d0 = dIce(xt, t), slope = (dIce(xt + 0.3, t) - dIce(xt - 0.3, t)) / 0.6;
  trS.set(xt, 0.2, { roll: xt * 2 }); trS.g.position.y = d0; trS.g.rotation.z = Math.atan(slope);
  // grieta en la cresta
  const xc = xt + 1.0, br = prog(t, romperT - 0.1, romperT + 0.25);
  crackS.visible = br > 0.02; crackS.position.set(xc, dIce(xc, t) + 0.0, 0.01); crackS.scale.set(1.2, br, 1);
  chips.forEach((m, i) => { const u = t - romperT; m.visible = u > 0 && u < 1.0; if (!m.visible) return; const d = m.userData;
    m.position.set(xc + Math.cos(d.a) * d.sp * u * 0.6, dIce(xc, t) + Math.sin(d.a) * d.sp * u - 1.5 * u * u, 0.1); m.rotation.set(u * 6, u * 4, 0); });
  // flechitas en la ola (empuja)
  arrows.forEach((m, i) => { const kk = t > c[13] ? win(t, empujaT - 0.3, romperT, 0.2) : win(t, ola12T - 0.3, c[13], 0.2); if (kk < 0.02) return;
    const x = xt + 0.3 + i * 0.45 + 0.15 * ((t * 1.5) % 1); k.glyphAt(m, T.a.set(x, -ICE_H - 0.28 + dIce(x, t) * 0.6, 0.0), 0, 0, kk, 0); });
  weeds.forEach((w, i) => { w.rotation.z = 0.25 * Math.sin(t * 1.6 + i); });
}

function posePlaza(t) {
  const on = onPlaza(t);
  swing.visible = on; pusher.root.visible = on;
  if (!on) return;
  const th = swingTh(t); swing.rotation.z = th; swing.updateMatrixWorld(true);
  const gL = swing.localToWorld(V(0, -LEN + 1.0, -0.21)), gR = swing.localToWorld(V(0, -LEN + 1.0, 0.21));
  girl.pose(alive({ x: 0, z: 0, face: 0.55, squash: 1, blink: blinkAt(t, 6), handL: gL, wL: 1, handR: gR, wR: 1,
    look: V(PX + 1.5, 2.2, 4), ...moodAt(t, [[0, 'happy'], [empuja14T, 'surprised'], [sube14T, 'happy']]) }, t, 6.1));
  // el que empuja: se acerca cuando el columpio vuelve
  const seatX = PIV.x + Math.sin(th) * LEN, back0 = th < -0.05;
  const push = clamp01(-th / 0.5);
  pusher.pose(alive({ x: PX - 1.45, z: -0.05, face: 0.75, squash: breathe(t, 7), blink: blinkAt(t, 7), lean: 0.15 * push,
    handR: V(Math.min(seatX - 0.35, PX - 0.95) + 0.0, 1.25, 0.15), wR: 0.4 + 0.6 * push, handL: V(Math.min(seatX - 0.35, PX - 0.95), 1.2, -0.25), wL: 0.4 + 0.6 * push,
    look: V(seatX, 1.2, 0), ...moodAt(t, [[0, 'neutral'], [empuja14T, 'happy']]) }, t, 7.2));
  girl.head.getWorldPosition(T.hg);
}

function poseFlakes(t) {
  const cx = onLab(t) || onSec(t) ? null : onCity(t) ? (t < c[2] ? CX : CX + 7) : onPlaza(t) ? PX
    : t < c[1] ? lerp(-3, 2, lin(t, -0.5, 4)) : t < c[4] ? 10.5 : t < c[10] ? (t < c[9] ? 21 : 25) : t < c[11] ? 15 : t < c[12] ? lerp(15, 36, lin(t, 41.4, 43.3)) : t >= LOOP ? -1.5 : 10;
  flakes.forEach((m, i) => { m.visible = cx !== null; if (!m.visible) return;
    const u = ((t * 0.45 + i * 0.137) % 3.4 + 3.4) % 3.4;
    m.position.set(cx - 4 + ((i * 7.31) % 8) + 0.25 * Math.sin(t * 1.2 + i), 3.2 - u, -2.5 + ((i * 3.7) % 5.5)); });
}

// ---------- cámara ----------
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const FOL = [];
const fs = (t, d, ld, o = {}) => { const s = S(t, [0, d[1], d[2]], [0, ld[1], ld[2]], o); FOL.push([s, d[0], ld[0]]); return s; };
const shots = [
  S(-1.2, [-3.6, 1.75, 8.6], [-2.6, 1.05, 0.8]),
  S(0.9, [-2.0, 1.7, 8.2], [-1.0, 1.0, 0.8], { glide: true }),
  S(2.0, [0.2, 1.6, 7.8], [1.3, 0.95, 0.8], { glide: true }),
  S(2.6, [1.0, 1.9, 6.4], [2.3, 0.5, 0.8]),
  S(3.75, [5.6, 1.6, 5.0], [2.7, 0.3, 0.7]),
  S(c[1], [CX - 4.2, 2.3, 8.2], [CX - 3.2, 1.6, -1.2], { cut: true }),
  S(6.6, [CX - 0.4, 1.7, 5.6], [CX - 0.8, 1.3, -1.3], { glide: true }),
  S(7.3, [CX - 0.25, 1.5, 2.2], [CX - 0.35, 1.38, -1.25]),
  S(c[2], [10.4, 1.5, 6.4], [10.3, 1.05, 0.2], { cut: true }),
  S(manejanT - 0.2, [9.4, 1.5, 2.9], [9.4, 1.4, 0.2]),
  S(carganT - 0.15, [10.85, 1.4, 3.0], [10.85, 1.3, 0.3]),
  S(c[3], [10.9, 1.25, 4.1], [11.45, 0.6, 0.7]),
  S(aguantT - 0.15, [12.0, 0.95, 3.6], [11.9, 0.55, 0.9]),
  S(camion3T - 0.3, [11.4, 1.8, 7.6], [12.4, 0.9, -1.2]),
  S(c[4], [LX, 1.7, 6.0], [LX, 1.2, 0], { cut: true }),
  S(fisT - 0.1, [LX - 0.95, 1.5, 2.6], [LX - 0.95, 1.4, -0.5]),
  S(sitT - 0.2, [LX + 1.8, 1.75, 3.4], [LX + 1.95, 1.65, -1.4]),
  S(c[5], [LX + 0.15, 1.45, 3.0], [LX + 0.15, 1.2, -0.3]),
  S(aparT - 0.1, [LX + 0.1, 1.2, 1.9], [LX + 0.1, 1.05, 0.25]),
  S(doblaT - 0.3, [LX + 0.2, 1.2, 2.1], [LX + 0.2, 1.12, 0.25]),
  S(c[6], [20.6, 1.9, 8.2], [21.0, 0.9, 0], { cut: true }),
  S(pasarT - 0.1, [20.6, 1.35, 5.4], [20.2, 0.85, -0.1]),
  S(distT - 0.1, [23.4, 1.5, 6.6], [22.9, 0.9, -0.3]),
  S(c[7], [TP.x + 0.08, 1.3, TP.z + 1.95], [TP.x + 0.08, 1.24, TP.z]),
  S(noesT - 0.25, [19.45, 1.5, 3.9], [19.15, 1.35, 1.4]),
  S(c[8], [21.3, 1.7, 7.8], [21.3, 0.9, -0.3]),
  S(rayaT - 0.1, [TP.x + 0.08, 1.3, TP.z + 1.8], [TP.x + 0.08, 1.24, TP.z]),
  S(cadaT - 0.15, [TP.x - 0.3, 1.45, TP.z + 2.6], [TP.x + 0.08, 1.24, TP.z]),
  S(altoT - 0.2, [19.5, 1.55, 3.6], [19.2, 1.4, 1.4]),
  S(c[9], [19.8, 1.8, 7.8], [20.8, 0.8, -0.4]),
  S(camion9T - 0.2, [23.6, 1.5, 6.2], [24.6, 0.6, -0.4]),
  S(fondoT - 0.6, [28.0, 0.9, 3.4], [26.6, 0.2, -0.4]),
  S(c[10], [12.6, 1.5, 3.6], [12.6, 1.42, 1.0]),
  S(distanciaT - 0.25, [18.0, 2.4, 7.5], [20.5, 0.8, -1.0]),
  S(c[11], [16.45, 1.55, 4.3], [16.25, 1.35, 0.9]),
  S(puestosT - 0.2, [15.6, 2.2, 4.2], [19.5, 1.0, -2.6]),
  S(vigilanT + 0.3, [36, 2.2, 4.0], [40, 1.0, -2.6], { glide: true }),
  fs(c[12], [0.4, 0.5, 4.8], [0.4, -0.05, 0], { cut: true }),
  fs(hundeT - 0.2, [0.1, 0.45, 4.4], [0.1, -0.1, 0]),
  fs(abajoT - 0.15, [0.7, 0.0, 4.6], [0.7, -0.35, 0]),
  fs(c[13], [0.9, 0.4, 6.6], [0.9, -0.2, 0]),
  fs(empujaT - 0.2, [0.8, 0.15, 5.0], [0.8, -0.2, 0]),
  fs(creceT - 0.25, [1.0, 0.25, 4.2], [1.0, -0.1, 0]),
  S(c[14], [PX + 0.6, 1.6, 6.4], [PX - 0.35, 1.25, 0], { cut: true }),
  S(columpioT + 0.85, [PX - 0.1, 1.45, 4.6], [PX - 0.5, 1.2, 0]),
  S(sube14T - 0.45, [PX + 1.0, 1.9, 7.2], [PX - 0.2, 1.5, 0]),
  S(c[15], [PILE.x + 0.6, 1.25, 4.8], [PILE.x + 0.6, 0.65, -1.0], { cut: true }),
  S(61.2, [CX + 1.2, 1.5, 5.4], [CX + 1.6, 0.9, -0.5]),
  S(toneladasT - 0.5, [PILE.x + 1.9, 1.4, 3.6], [PILE.x + 2.1, 1.0, -0.8]),
  S(salieronT - 0.3, [CX + 9.6, 1.7, 6.0], [CX + 9.8, 1.1, -0.6]),
  S(c[16], [9.85, 1.45, 3.3], [9.8, 1.3, 0.3], { cut: true }),
  S(LOOP, [-3.6, 1.75, 8.6], [-2.6, 1.05, 0.8]),
  S(END + 1.0, [-2.0, 1.65, 7.9], [-0.8, 1.0, 0.8], { glide: true }),
];
k.shots(shots);

// ---------- carteles (3 grandes, ninguno antes de 2,5 s) ----------
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
multi(tag({ text: 'HIELO GRUESO', big: true, off: [540, 330], from: 3.0, to: c[1] - 0.1 }), 92);
tag({ text: 'Oficial', at: () => T.ho, off: [-150, -280], from: enojaT, to: manejanT - 0.25 });
tag({ text: 'Físicos', at: () => T.hp1, off: [300, -620], from: fisT - 0.1, to: sitT - 0.25 });
multi(tag({ text: '35 KM/H', big: true, off: [540, 330], from: treintaT - 0.1, to: c[10] - 0.15 }), 110);
tag({ text: 'Hielo', at: () => T.b.set(XS(44.3) + 0.2, -0.15, 0.03), off: [-160, -360], from: c[12] + 0.2, to: hundeT - 0.3 });
tag({ text: 'Ola', at: () => T.d.set(XS(48.5) + 1.0, -ICE_H - 0.1, 0), off: [160, 300], from: ola12T - 0.1, to: c[13] - 0.1 });
multi(tag({ text: 'LAGO LADOGA\n1941-1942', big: true, off: [540, 330], from: invT - 0.2, to: c[16] - 0.1 }), 84);

// ---------- sonidos ----------
sfx(0.02, 'roll', 0.45);
sfx(1.0, 'thud', 0.35); sfx(2.55, 'thud', 0.6); sfx(2.85, 'splash', 0.7);
sfx(c[1] + 0.1, 'puff', 0.25);
sfx(manejanT, 'pop', 0.4);
sfx(c[3] + 0.15, 'drill', 0.55); sfx(aguantT, 'pop', 0.5); sfx(camion3T, 'roll', 0.45);
sfx(aparT, 'tap', 0.45); sfx(aparT + 0.35, 'tap', 0.4); sfx(dibT, 'tap', 0.35);
sfx(pasarT, 'roll', 0.45); sfx(c[8] + 0.2, 'roll', 0.55);
sfx(altoT - 0.1, 'pop', 0.45);
sfx(treintaT - 0.05, 'riser_to', 0.8); sfx(treintaT, 'boom', 0.45);
sfx(camion9T, 'roll', 0.5); sfx(34.75, 'thud', 0.7); sfx(35.05, 'splash', 0.8);
sfx(c[10] + 0.05, 'thud', 0.4); sfx(distanciaT, 'pop', 0.35);
sfx(c[12] + 0.2, 'roll', 0.35); sfx(hundeT, 'thud', 0.35); sfx(abajoT, 'splash', 0.35);
sfx(romperT - 0.45, 'riser_to', 0.6); sfx(romperT, 'thud', 0.75);
sfx(c[15] + 0.2, 'thud', 0.35); sfx(61.5, 'roll', 0.45);
sfx(pesoFT - 0.3, 'puff', 0.35);
sfx(LOOP + 0.05, 'roll', 0.4);

k.follow(t => onLake(t) ? (t < c[1] ? V(X0(t), 0.8, 0.8) : t < c[4] ? V(10.5, 1, 0.3) : t < c[10] ? V(21, 1, 0) : t < c[12] ? V(16, 1, -1.5) : t >= LOOP ? V(XL(t), 0.8, 0.8) : V(9.6, 1.2, 0.3))
  : onCity(t) ? V(t < c[2] ? CX - 1 : CX + 7, 1, -1) : onLab(t) ? V(LX, 1.1, 0) : onSec(t) ? V(XS(t), -0.2, 0) : V(PX, 1.3, 0));
k.run(t => {
  for (const [s, dx, ldx] of FOL) { const tt = Math.max(t, s.t); s.pos[0] = XS(tt) + dx; s.look[0] = XS(tt) + ldx; }
  poseLake(t); poseLab(t); poseCity(t); poseSection(t); posePlaza(t); poseFlakes(t);
  bangO.visible = false;
  if (t >= c[2] && t < c[4]) k.glyphAt(bangO, T.ho, 0.45, 0.15, popIn(t, manejanT - 0.1, c[3] + 0.3), 0.12 * Math.sin(t * 8));
  if (onLake(t) && t >= c[6] && t < c[10]) {
    k.glyphAt(qS, T.hs, 0.42, 0.2, popIn(t, noesT - 0.1, c[8]), 0.15 * Math.sin(t * 6));
    k.glyphAt(bangS, T.hs, 0.42, 0.2, popIn(t, altoT - 0.15, c[9] + 0.2), 0.1 * Math.sin(t * 8));
  } else { qS.visible = false; bangS.visible = false; }
  if (t >= c[3] && t < c[4]) k.glyphAt(okM, T.a.set(DH.x + 0.75, 0.95, DH.z + 0.1), 0, 0, popIn(t, aguantT + 0.1, c[4]), 0.1 * Math.sin(t * 5)); else okM.visible = false;
  if (t >= c[16] && t < LOOP) k.glyphAt(bangP, T.ho, 0.45, 0.15, popIn(t, c[16] + 0.15, pesoFT - 0.3), 0.1 * Math.sin(t * 8)); else bangP.visible = false;
  const sw = t >= c[2] && t < c[3] && t > carganT - 0.3; dropS.visible = sw; if (sw) { const u = (t * 1.4) % 1; dropS.position.set(T.hc.x - 0.3, T.hc.y + 0.15 - 0.3 * u, T.hc.z + 0.2); }
});
