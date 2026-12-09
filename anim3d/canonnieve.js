// Episodio: cañonazos contra la montaña nevada (control de avalanchas). Canal En 60 Segundos, lote 5, variante control.
// Decorados lado a lado en x: MONTAÑA (0: el obús, los soldados verde oliva, la ruta con barrera, el camión del
// camionero de gorro rojo y la montaña pintada donde caen los disparos), 1910 (40: de noche y en sepia, la cuadrilla
// que palea las vías, la locomotora, la ladera de enfrente y la cruz del "58"), TÚNEL (80: el tren entra en la montaña
// y arriba queda la ruta), CORTE (120: la ladera cortada, capa sobre capa, la capa floja), CASAS (160: la analogía de la
// escoba y el techo).
// Tragedia real (Rogers Pass, 1910): sin cuerpos ni humor; la ola de nieve pasa sobre el lugar vacío y queda la cruz.
//
// LISTA DE TOMAS (una cada ~1,2-2,3 s; [E] = qué suma cada eslabón)
//  -1,0 (ya viajando en el cuadro 0) soldados y obús que ACABA de disparar: retroceso, fogonazo, humo; en la montaña
//       pinta el primer impacto. Sin cartel: solo subtítulo.
//   2,3 la cámara sube a la ladera: impacto y avalancha chica bajando
//   4,3 la ruta con la barrera "CERRADO" y el soldado al lado              [E] los que disparan cuidan la ruta
//   6,7 el camión frena (polvo de nieve); 7,6 primer plano del camionero que grita (!); 9,2 contraplano al obús
//  10,5 el soldado se da vuelta pícaro; 11,3 se abre a obús + montaña  (re-gancho: "eso quieren")
//  12,2 CORTE 1910 de noche: vías, cartel de madera "1910", viaje hasta la cuadrilla   [E] el pasado peligroso
//  15,3 la cuadrilla palea; 17,2 primer plano de un obrero; 18,6 la locomotora quitanieves
//  19,6 los obreros miran arriba (!); 20,6 la ladera de enfrente: baja la nube blanca   [E] la segunda avalancha
//  21,3 la ola de nieve pasa sobre el lugar (ya vacío) y apaga los faroles; 22,4 la cruz "58" y la pala
//  24,1 CORTE túnel: el tren entra en la montaña; 25,1 zoom a la boca; 26,0 arriba, la ruta con autos   [E] la ruta
//  27,7 CORTE corte de la ladera: aparecen capas; 29,8 más cerca; 31,6 la capa gris titila en rojo  [E] capa floja
//  33,0 la capa se suelta y todo baja; 34,7 los autitos de abajo (!)              [E] lo que pasaría
//  36,6 CORTE montaña: baja la barrera; 38,0 cargan y apuntan; 39,2 disparo         [E] cierran, apuntan, disparan
//  40,2 avalanchita en la ladera (cartel AVALANCHAS A PROPÓSITO); 41,8 la ruta vacía
//  43,0 CORTE casas: el hombre de bufanda amarilla barre el techo; 44,4 cerca; 45,4 la casa sin barrer se comba;
//  46,6 las dos casas: el techo de al lado se viene abajo                             [E] la analogía
//  47,6 CORTE corte: la explosión parte la capa floja; 49,7 la pila se achica; 51,1 los autos a salvo (✓)  [E] el porqué
//  52,0 CORTE montaña: barrera arriba, pasa el camión y saluda; 53,6 el obús con "1958" (cartel CANADÁ, DESDE 1958)
//  55,3 se abre; 56,6 vuelve el plano del cuadro 0 (loop) y el obús dispara otra vez
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, clamp01, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { picture, surface, hills, windowPic } from '/lib/decor.js';

const k = await setup('canonnieve', { sky: [[0, '#4f9fe0'], [0.6, '#bfe2f5'], [1, '#f4f7fb']] });
const { scene, c, at, END, sfx, tag } = k;
const NX = 40, TX = 80, CX = 120, HX = 160;
const v3 = () => new THREE.Vector3();
const T = { a: v3(), b: v3(), d: v3(), sa: v3(), sb: v3(), cm: v3(), w1: v3(), w2: v3(), w3: v3(), mn: v3(), mz: v3() };

// ---------- tiempos ----------
const nevT = at('nevada'), mateT = at('mate');
const disp1T = at('disparan', c[1]), cuidT = at('cuidan', c[1]);
const frenaT = at('frena', c[2]), gritaT = at('grita', c[2]), locosT = at('locos', c[2]), tirarT = at('tirar', c[2]);
const esoT = at('eso', c[3]);
const pasoT = at('paso', c[4]), matoT = at('mato', c[4]);
const cuadT = at('cuadrilla', c[5]), avT = at('avalancha', c[5]), viasT = at('vias', c[5]);
const laderaT = at('ladera', c[6]), bajoT = at('bajo', c[6]), mato6T = at('mato', c[6]), cincT = at('cincuenta', c[6]);
const tunelT = at('tunel', c[7]), mont7T = at('montana', c[7]);
const nieve8T = at('nieve', c[8]), juntT = at('juntando', c[8]), capaT = at('capa', c[8]), sobreT = at('sobre', c[8]), capa2T = at('capa', sobreT), algunaT = at('alguna', c[8]), flojaT = at('floja', c[8]);
const sueltaT = at('suelta', c[9]), llevaT = at('lleva', c[9]);
const cierranT = at('cierran', c[10]), apuntT = at('apuntan', c[10]), disp10T = at('disparan', c[10]);
const bajanT = at('bajan', c[11]), abajo11T = at('abajo', c[11]), nadieT = at('nadie', c[11]);
const techoT = at('techo', c[12]), escobaT = at('escoba', c[12]), antesT = at('antes', c[12]), enteroT = at('entero', c[12]);
const rompeT = at('rompe', c[13]), dejaT = at('deja', c[13]), grande13T = at('grande', c[13]);
const canadaT = at('canada', c[14]), milT = at('mil', c[14]), obusesT = at('obuses', c[14]);

// decorado activo
const onM = t => t < c[4] || (t >= c[10] && t < c[12]) || t >= c[14];
const on19 = t => t >= c[4] && t < c[7];
const onT = t => t >= c[7] && t < c[8];
const onC = t => (t >= c[8] && t < c[10]) || (t >= c[13] && t < c[14]);
const onH = t => t >= c[12] && t < c[13];

// =====================================================================================
// piezas reutilizables
// =====================================================================================
function canvasTex(w, h, paint, rx = 1, ry = 1) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paint(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const rnd = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
const snowTex = (base, dot, seed, rx, ry) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); const r = rnd(seed);
  for (let i = 0; i < 150; i++) { g.fillStyle = dot; g.beginPath(); g.ellipse(r() * W, r() * H, 5 + r() * 12, 2 + r() * 4, 0, 0, 7); g.fill(); } }, rx, ry);
/** Polígono pintado en un canvas, con coordenadas del mundo convertidas por X() e Y(). */
function P(g, pts, X, Y, fill, lw = 0, stroke = '#1e1428') {
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
/** Pinos pintados al pie de una ladera. */
function paintPines(g, X, Y, x0, x1, y0, seed, cols = ['#2f5d4a', '#3b6e55'], tip = '#f4f8fc') {
  const r = rnd(seed);
  for (let x = x0; x < x1; x += 0.7 + r() * 0.5) { const h = 1.4 + r() * 1.2, w = 0.45 + r() * 0.2, b = y0 - r() * 0.6;
    P(g, [[x - w, b], [x, b + h], [x + w, b]], X, Y, cols[Math.floor(r() * cols.length)], 3);
    P(g, [[x - w * 0.35, b + h * 0.68], [x, b + h], [x + w * 0.35, b + h * 0.68]], X, Y, tip); }
}
/** Barra entre dos puntos (cilindro con contorno). */
function beam(parent, a, b, r, color) {
  const d = new THREE.Vector3().subVectors(b, a), m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), flat(color)), 0.012);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); parent.add(m); return m;
}
/** Nube de humo o de nieve que sale de un punto y se abre. */
function makeBurst(n, color, r, opacity = 0.9) {
  const list = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
    m.visible = false; m.userData = { a: i / n * PI * 2 + 0.5 * Math.sin(i * 7.1), up: 0.4 + 0.6 * ((i * 37) % 10) / 10 }; scene.add(m); return m; });
  return (t, t0, p, { life = 1.4, size = 1, rise = 0.6, sx = 1, sy = 0.6, dz = 0.05 } = {}) => list.forEach(m => {
    const u = (t - t0) / life; m.visible = u > 0 && u < 1; if (!m.visible) return; const d = m.userData, e = 1 - (1 - u) ** 2.5;
    m.position.set(p.x + Math.cos(d.a) * sx * e * size, p.y + (Math.sin(d.a) * sy * d.up * e + rise * u) * size, p.z + dz * Math.sin(d.a * 3));
    m.scale.setScalar((0.5 + 1.5 * e) * size); m.material.opacity = opacity * (1 - u ** 1.7); });
}
/** Avalancha: bolas de nieve que bajan de A a B, se abren y quedan como montón. */
function makeSlide(n, r, color) {
  const list = Array.from({ length: n }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r * (0.7 + 0.5 * ((i * 53) % 10) / 10), 14, 10), flat(color)), r * 0.08);
    m.visible = false; m.userData = [Math.sin(i * 12.9898), Math.sin(i * 78.233), (i * 0.618) % 1]; scene.add(m); return m; });
  return (t, t0, dur, A, B, { spread = 1, hold = 3, on = true } = {}) => list.forEach((m, i) => {
    const d = m.userData, delay = d[2] * 0.35 * dur, u = lin(t, t0 + delay, t0 + delay + dur * 0.75);
    m.visible = on && t >= t0 + delay && t < t0 + dur + hold; if (!m.visible) return;
    const e = 1 - (1 - u) ** 2;
    m.position.lerpVectors(A, B, e); m.position.x += d[0] * spread * (0.25 + 0.75 * e); m.position.y += (0.3 + 0.4 * d[1]) * spread * Math.abs(Math.sin(t * 7 + i)) * (1 - e) + 0.15 * spread * d[1];
    m.position.z += 0.2 * d[1]; m.scale.setScalar(0.35 + 0.65 * Math.min(1, u * 2.5)); m.rotation.set(t * 3 + i, t * 2, 0); });
}
// copos de nieve (siempre algo se mueve)
const flakes = Array.from({ length: 70 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), basic(0xffffff)); m.userData = [(i * 0.37) % 1, (i * 0.713) % 1, (i * 0.291) % 1]; scene.add(m); return m; });
function poseFlakes(t, cx, color) {
  flakes.forEach((m, i) => { const d = m.userData, u = (d[1] + t * (0.11 + 0.06 * d[2])) % 1; m.material.color.setHex(color);
    m.position.set(cx + (d[0] - 0.5) * 10 + 0.25 * Math.sin(t * 1.3 + i), 4.6 - 4.8 * u, -2 + d[2] * 5.2); });
}
/** Personaje: escala de la pose más cómoda. */
const poseOf = (toon, p, t, kk) => toon.pose(alive({ blink: blinkAt(t, kk), squash: breathe(t, kk), ...p }, t, kk));

// =====================================================================================
// MONTAÑA (x = 0)
// =====================================================================================
surface(scene, snowTex('#f4f7fb', '#e3ebf5', 3, 16, 8), 76, 36, 0, 0.001, -6, true);
k.plane(scene, 0x5a5f69, 76, 1.3, 0, 0.004, 1.8, true);
for (const z of [1.17, 2.43]) k.plane(scene, 0xffffff, 76, 0.06, 0, 0.006, z, true);
for (let i = 0; i < 46; i++) k.plane(scene, 0xffd23a, 0.7, 0.08, -36 + i * 1.6, 0.006, 1.8, true);
// bordes de nieve de la ruta (montículos)
for (let i = 0; i < 26; i++) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), flat(0xffffff)), 0.02); m.scale.set(1.6, 0.42, 0.9); m.position.set(-20 + i * 1.55 + 0.3 * Math.sin(i * 3.1), 0.02, 2.95 + 0.08 * Math.sin(i * 2.3)); scene.add(m); }
// la montaña pintada (atrás)
const MB = { X0: -21, W: 42, Y0: 18, H: 21 };
picture(scene, MB.W, MB.H, 0, MB.Y0 - MB.H / 2, -26, (g, W, H) => {
  const X = x => (x * 0.5 - MB.X0) / MB.W * W, Y = y => (MB.Y0 - y * 0.5) / MB.H * H;
  g.fillStyle = '#eef3f9'; g.fillRect(0, Y(0.4), W, H);
  P(g, [[-42, 1], [-36, 10], [-30, 7], [-24, 13], [-18, 9], [-13, 12], [-8, 8], [8, 9], [14, 13], [20, 8], [26, 12], [32, 8], [38, 11], [42, 7], [42, 1]], X, Y, '#c9d9ea', 4, '#9fb3cc');
  P(g, [[-40, 0.5], [-33, 6], [-28, 9], [-24, 6.5], [-18, 0.5]], X, Y, '#eef4fa', 6);
  P(g, [[12, 0.5], [18, 7], [22, 10.5], [26, 8], [31, 5], [36, 0.5]], X, Y, '#eef4fa', 6);
  P(g, [[22, 10.5], [26, 8], [31, 5], [36, 0.5], [26, 0.5], [24, 6]], X, Y, '#d3e1ef');
  P(g, [[-22, 0.5], [-14, 8], [-9, 12.5], [-4, 15.5], [-1.5, 17.5], [1, 16.2], [4, 14], [8, 11], [12, 8], [17, 5], [24, 0.5]], X, Y, '#f6f9fd', 8);
  P(g, [[-1.5, 17.5], [1, 16.2], [4, 14], [8, 11], [12, 8], [17, 5], [24, 0.5], [5, 0.5], [2, 8], [0.4, 13]], X, Y, '#d6e3f0');
  for (const pts of [[[-10, 9], [-8.6, 10.8], [-7.4, 9.2]], [[-3.2, 12.6], [-2.2, 14.2], [-1.2, 12.8]], [[4.6, 8.8], [6, 10.4], [7, 8.8]], [[-14.6, 5], [-13.2, 6.8], [-12.2, 5.2]], [[10, 5.2], [11.2, 7], [12.4, 5.4]], [[-6.5, 6.5], [-5.6, 7.8], [-4.8, 6.6]], [[0.2, 15.2], [0.9, 16.2], [1.6, 15.1]]]) P(g, pts, X, Y, '#6e7c92', 4);
  paintPines(g, X, Y, -42, 42, 1.6, 7);
}, 1600);
hills(scene, 0, -15, [[-20, 6, 0xe4edf7], [-7, 7, 0xf2f7fc], [7, 6.5, 0xe4edf7], [21, 7, 0xf2f7fc]]);
for (const [x, y, s] of [[-14, 15, 1.4], [-4, 17, 1.1], [7, 15.5, 1.3], [16, 17.5, 1.2], [26, 15, 1.4]]) k.cloud(x, y, -24, s);
function snowyPine(x, z, h) { const g = k.tree(x, z, { pine: true, h, leaf: 0x2f6b4f }); const cap = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 12), flat(0xffffff)), 0.016); cap.position.y = h * 0.42 + 1.22; g.add(cap); return g; }
for (const [x, z, h] of [[-8.5, -4.5, 2.4], [-6.2, -6.5, 2.0], [-4.4, -5.2, 2.6], [4.2, -5.8, 2.2], [6.4, -4.6, 2.6], [8.8, -6.4, 2.0], [-11, -7, 2.3], [11.5, -5.5, 2.5], [2.2, -8, 2.0], [-2.0, -8.5, 2.2]]) snowyPine(x, z, h);
k.birds([[-2, 7.5, 0], [6, 8.2, 6]], -12);

// --- el obús ---
const CN = V(-1.3, 0, 0.3);
const cannon = new THREE.Group(); cannon.position.copy(CN); scene.add(cannon);
const OLIVE = 0x5d6b35, OLIVE_D = 0x46522a;
for (const z of [-0.55, 0.55]) {
  const w = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.14, 30), flat(0x2f3324)), 0.02); w.rotation.x = PI / 2; w.position.set(0, 0.45, z); cannon.add(w);
  const hub = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.2, 16), flat(0x8a9070)), 0.012); hub.rotation.x = PI / 2; hub.position.set(0, 0.45, z); cannon.add(hub);
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.02), basic(0x6b7350)); s.position.set(0, 0.45, z + Math.sign(z) * 0.075); s.rotation.z = i * PI / 6; cannon.add(s); }
}
block(cannon, OLIVE_D, -0.12, 0.12, 0.38, 0.52, 0.55, -0.55, 0.014);                     // eje
for (const z of [-0.22, 0.22]) beam(cannon, V(0.15, 0.48, z), V(1.75, 0.06, z * 1.7), 0.06, OLIVE);   // patas
block(cannon, OLIVE_D, 1.62, 1.92, 0, 0.12, 0.5, -0.5, 0.012);
block(cannon, OLIVE, -0.2, -0.12, 0.55, 1.28, 0.62, -0.62, 0.014);                       // escudo
const elev = new THREE.Group(); elev.position.set(0.05, 0.82, 0); elev.rotation.order = 'YZX'; cannon.add(elev);
const recoil = new THREE.Group(); elev.add(recoil);
{ const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.12, 2.1, 20), flat(OLIVE)), 0.016); b.rotation.z = PI / 2; b.position.x = -0.85; recoil.add(b);
  const mz = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 18), flat(OLIVE_D)), 0.014); mz.rotation.z = PI / 2; mz.position.x = -1.9; recoil.add(mz);
  block(recoil, OLIVE_D, 0.18, 0.55, -0.17, 0.17, 0.17, -0.17, 0.014);                     // cierre
  const rc = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 14), flat(OLIVE_D)), 0.012); rc.rotation.z = PI / 2; rc.position.set(-0.35, -0.17, 0); elev.add(rc); }
const muzzle = new THREE.Object3D(); muzzle.position.x = -2.05; recoil.add(muzzle);
const sign1958 = k.sign('1958', 0.56, 0.22, { bg: '#ffffff', fg: '#46522a' }); sign1958.position.set(-1.3, 0, 0.135); recoil.add(sign1958);
// manivela de puntería (la gira el soldado)
const crank = new THREE.Group(); crank.position.set(0.25, 0.7, 0.66); cannon.add(crank);
{ const wh = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 22), flat(0x2f3324)), 0.008); crank.add(wh); block(crank, 0x2f3324, -0.015, 0.015, 0, 0.13, 0.02, -0.02, 0.006); }
// fogonazo
const flash = new THREE.Group(); flash.position.x = -2.2; elev.add(flash);
{ const o = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.9, 14), flat(0xff8a1a)), 0.014); o.rotation.z = PI / 2; o.position.x = -0.35; flash.add(o);
  const y = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.55, 12), basic(0xffe46a)); y.rotation.z = PI / 2; y.position.set(-0.22, 0, 0.05); flash.add(y); }
const shell = outlined(new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.32, 6, 14), flat(0xd9a441)), 0.012); scene.add(shell);
const AIM = t => 0.62 + 0.12 * prog(t, apuntT, apuntT + 0.9) * (t < c[12] && t >= c[10] ? 1 : 0);
const YAW = -0.9;
// disparos: [cuándo sale, ladera donde pega (A), pie de la avalancha (B)]
const H2 = (x, y) => V(x * 0.5, y * 0.5, -25.7);
const HITS = [
  [-0.12, H2(-4.5, 10.5), H2(-6.2, 3.2)],
  [1.85, H2(1.5, 11.5), H2(2.6, 3.6)],
  [disp1T + 0.02, H2(-1.5, 8.8), H2(-2.6, 3.0)],
  [disp10T, H2(-4.5, 10.5), H2(-6.0, 3.6)],
  [disp10T + 0.9, H2(6, 9.5), H2(7.4, 3.4)],
  [END - 0.3, H2(1.5, 11.5), H2(2.6, 3.6)],
];
const FLIGHT = 0.85;
const hitFx = HITS.map(() => ({ smoke: makeBurst(8, 0x9aa0a8, 0.09, 0.85), boom: makeBurst(9, 0xffffff, 0.26, 0.95), slide: makeSlide(14, 0.42, 0xffffff) }));
const lastFire = t => HITS.reduce((m, h) => (t >= h[0] ? h[0] : m), -99);

// --- la barrera de la ruta ---
const BAR = V(1.35, 0, 2.75);
block(scene, 0x3a3f4a, BAR.x - 0.08, BAR.x + 0.08, 0, 1.05, BAR.z + 0.08, BAR.z - 0.08, 0.012);
const arm = new THREE.Group(); arm.position.set(BAR.x, 0.98, BAR.z); scene.add(arm);
for (let i = 0; i < 6; i++) block(arm, i % 2 ? 0xffffff : 0xd6302a, -0.045, 0.045, -0.045, 0.045, -i * 0.3, -i * 0.3 - 0.3, 0.008);
const cerrado = k.sign('CERRADO', 0.62, 0.22, { bg: '#ffd23a', fg: '#1e1428' }); cerrado.position.set(0, -0.2, -1.25); cerrado.rotation.y = 0.75; arm.add(cerrado);
block(arm, 0x2b2f3a, -0.01, 0.01, -0.09, 0, -1.25 + 0.01, -1.25 - 0.01, 0.004);
const BAR_OPEN = t => t < c[4] ? 0 : t < c[12] ? 1 - prog(t, cierranT - 0.1, cierranT + 0.6) : 1;

// --- el camión ---
const truck = new THREE.Group(); scene.add(truck);
const TRK_CAB = 0x2f6fb8;
block(truck, 0x2b2f3a, -1.45, 1.75, 0.32, 0.5, 0.5, -0.5, 0.014);
block(truck, TRK_CAB, -1.5, -1.0, 0.5, 1.1, 0.5, -0.5, 0.016);                               // capó
block(truck, TRK_CAB, -0.3, -0.18, 0.5, 2.45, 0.5, -0.5, 0.016);                              // pared de atrás de la cabina
block(truck, TRK_CAB, -1.1, -0.18, 2.35, 2.47, 0.52, -0.52, 0.016);                           // techo
block(truck, TRK_CAB, -1.1, -1.03, 1.0, 2.35, 0.5, 0.42, 0.012);                               // parante
block(truck, TRK_CAB, -1.0, -0.3, 0.5, 1.0, 0.5, 0.44, 0.014);                              // puerta (baja)
block(truck, 0x23476f, -1.0, -0.3, 0.5, 2.35, -0.44, -0.5, 0.012);                            // lado de atrás
block(truck, 0xe6e1d3, -0.1, 1.75, 0.5, 2.0, 0.52, -0.52, 0.018);                            // caja
k.plane(truck, 0xd6302a, 1.8, 0.14, 0.82, 1.2, 0.53);
{ const hl = new THREE.Mesh(new THREE.CircleGeometry(0.08, 14), basic(0xfff3c4)); hl.position.set(-1.51, 0.85, 0.32); hl.rotation.y = -PI / 2; truck.add(hl); }
const truckWheels = [];
for (const [x, z] of [[-1.05, 0.5], [1.2, 0.5], [-1.05, -0.5], [1.2, -0.5]]) { const w = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 22), flat(0x23262d)), 0.016); w.rotation.x = PI / 2; w.position.set(x, 0.3, z); truck.add(w);
  const hb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.2), basic(0xb9bec8)); hb.position.set(x, 0.3, z + Math.sign(z) * 0.01); truck.add(hb); truckWheels.push(hb); }
const TRK_STOP = 3.5;
function TRX(t) {
  if (t < c[4]) return lerp(13, TRK_STOP, 1 - (1 - lin(t, c[2] - 0.9, frenaT + 0.45)) ** 2.2);
  if (t >= c[14]) return TRK_STOP - 15 * lin(t, c[14] + 0.3, milT + 0.2) ** 1.6;
  return 99;
}
const truckPuff = k.puffs(6);
const camionero = makeToon({ shirt: 0x3b82c4, hair: 0x3a2a1a, hat: { type: 'kepi', color: 0xd6302a }, mustache: true, detail: ['collar'] }); scene.add(camionero.root);

// --- soldados (verde oliva) ---
const solA = makeToon({ shirt: OLIVE, hair: 0x2b2118, hat: { type: 'kepi', color: OLIVE_D }, detail: ['belt', 'buttons'], trim: 0xffffff }); scene.add(solA.root);
const solB = makeToon({ shirt: OLIVE, hair: 0x6b4a2a, hat: { type: 'kepi', color: OLIVE_D }, detail: ['belt', 'buttons'] }); scene.add(solB.root);

// =====================================================================================
// 1910 (x = 40): de noche, en sepia
// =====================================================================================
surface(scene, snowTex('#cdbd9c', '#bba988', 5, 12, 7), 44, 26, NX, 0.001, -4, true);
const NB = { X0: NX - 30, W: 60, Y0: 27, H: 32 };
const nightBack = picture(scene, NB.W, NB.H, NX, NB.Y0 - NB.H / 2, -18, (g, W, H) => {
  const X = x => (x + NX - NB.X0) / NB.W * W, Y = y => (NB.Y0 - y) / NB.H * H;          // x relativo a NX
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#221a2c'); gr.addColorStop(0.75, '#4e3f3a'); gr.addColorStop(1, '#5e4c3c'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const r = rnd(4); g.fillStyle = '#f0e2c0'; for (let i = 0; i < 120; i++) { g.beginPath(); g.arc(r() * W, r() * Y(8), 1 + r() * 2.2, 0, 7); g.fill(); }
  g.fillStyle = '#f3e6c4'; g.beginPath(); g.arc(X(-11), Y(19), W / 60 * 1.4, 0, 7); g.fill();
  P(g, [[-30, 0], [-24, 8], [-18, 5], [-12, 10.5], [-7, 6.5], [-3, 3], [0, 0]], X, Y, '#4a3c34', 6);
  for (const pts of [[[-26, 6], [-24, 8], [-22, 6.6]], [[-14, 8.6], [-12, 10.5], [-10, 8.8]]]) P(g, pts, X, Y, '#cbb894', 4);
  P(g, [[0, 0], [3, 2], [7, 8], [10, 13], [13, 16.5], [17, 14], [22, 10], [30, 7], [30, 0]], X, Y, '#d6c6a2', 7);
  P(g, [[13, 16.5], [17, 14], [22, 10], [30, 7], [30, 0], [16, 0], [14, 8]], X, Y, '#bfae8a');
  for (const pts of [[[6, 5], [7.2, 6.6], [8, 5.2]], [[11, 9], [12, 10.8], [13, 9.4]], [[16, 6], [17.2, 7.8], [18.2, 6.2]]]) P(g, pts, X, Y, '#6b5a4a', 4);
  g.fillStyle = '#bfae8e'; g.fillRect(0, Y(0.3), W, H);
  paintPines(g, X, Y, -30, 2, 1.2, 9, ['#3b3226', '#4a3e2e'], '#d8c7a4');
}, 1200);
// vías
for (const z of [0.3, 0.9]) block(scene, 0x6b5a48, NX - 13, NX + 13, 0.04, 0.1, z + 0.035, z - 0.035, 0.008);
for (let i = 0; i < 56; i++) block(scene, 0x5a4630, NX - 12.8 + i * 0.46, NX - 12.6 + i * 0.46, 0, 0.05, 1.05, 0.15, 0.006);
// el cartel de madera "1910"
block(scene, 0x7a5634, NX - 2.27, NX - 2.17, 0, 1.6, 2.25, 2.15, 0.01);
const s1910 = k.sign('1910', 0.72, 0.32, { bg: '#c8a070', fg: '#3a2414' }); s1910.position.set(NX - 2.22, 1.68, 2.27); scene.add(s1910);
// la locomotora quitanieves
const loco = new THREE.Group(); loco.position.set(NX - 3.4, 0, 0.6); scene.add(loco);
{ const LC = 0x3a2a22, BR = 0xb08a40;
  const boiler = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.9, 22), flat(LC)), 0.02); boiler.rotation.z = PI / 2; boiler.position.set(0.55, 0.95, 0); loco.add(boiler);
  for (const x of [0.0, 0.6, 1.2]) { const r = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.05, 22), flat(BR)), 0.008); r.rotation.z = PI / 2; r.position.set(x, 0.95, 0); loco.add(r); }
  block(loco, LC, -1.1, -0.3, 0.5, 1.95, 0.5, -0.5, 0.018); block(loco, 0x5a4230, -1.2, -0.2, 1.95, 2.05, 0.56, -0.56, 0.014);
  { const wdw = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.38), basic(0xffd27a)); wdw.position.set(-0.7, 1.5, 0.505); loco.add(wdw); }
  const ch = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.5, 14), flat(LC)), 0.014); ch.position.set(1.2, 1.55, 0); loco.add(ch);
  block(loco, 0x2b2118, -1.15, 1.65, 0.3, 0.55, 0.42, -0.42, 0.014);
  const plow = k.poly(loco, [[1.5, 0.05], [2.0, 0.05], [1.5, 0.6]], 0x6b2a1a, 0.03); plow.position.z = 0.43;
  const hl = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), basic(0xfff0b8)); hl.position.set(1.55, 1.2, 0.35); loco.add(hl);
  for (const x of [-0.75, 0.2, 0.95]) { const w = k.wheel(loco, x, 0.3, 0.44, 0.26); } }
const locoBeam = new THREE.Mesh(new THREE.CircleGeometry(0.45, 24), new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false })); locoBeam.position.set(NX - 1.3, 1.1, 1.05); locoBeam.scale.set(1.5, 0.7, 1); scene.add(locoBeam);
const locoSmoke = makeBurst(8, 0x8a7a6a, 0.12, 0.7);
// montón de nieve sobre las vías
const pile = new THREE.Group(); pile.position.set(NX + 1.25, 0, 0.6); pile.scale.set(0.6, 1, 0.8); scene.add(pile);
for (const [x, y, z, r] of [[-0.8, 0.1, 0, 0.55], [0, 0.2, -0.1, 0.75], [0.8, 0.1, 0.1, 0.6], [-0.3, 0.45, 0.1, 0.5], [0.45, 0.4, -0.2, 0.5], [0.1, 0.05, 0.45, 0.45], [1.3, 0.0, -0.2, 0.42]]) {
  const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), flat(0xeadfc6)), 0.02); m.scale.y = 0.62; m.position.set(x, y, z); pile.add(m); }
// faroles
const LANT = [V(NX - 1.5, 0, 1.95), V(NX + 2.1, 0, 2.05), V(NX + 4.3, 0, 0.1)];
const lanterns = LANT.map(p => { const g = new THREE.Group(); g.position.copy(p); scene.add(g);
  block(g, 0x3a2a22, -0.09, 0.09, 0, 0.04, 0.09, -0.09, 0.008); block(g, 0x3a2a22, -0.08, 0.08, 0.3, 0.34, 0.08, -0.08, 0.008);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.14), new THREE.MeshBasicMaterial({ color: 0xffd27a })); glass.position.y = 0.17; g.add(glass);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false })); glow.position.set(0, 0.18, 0.12); g.add(glow);
  return { g, glass, glow }; });
// la cuadrilla (sepia) con palas
const workers = [
  { t: makeToon({ shirt: 0x8a5a33, hair: 0x3a2a1a, hat: { type: 'fedora', color: 0x3a2a1a }, detail: ['belt'] }), x: NX + 0.5, z: 1.45, face: 0.5, k: 0 },
  { t: makeToon({ shirt: 0xa0703f, hair: 0x2b2118, hat: { type: 'bowler', color: 0x2b2118 }, mustache: true, detail: ['buttons'] }), x: NX + 2.05, z: 1.4, face: -0.5, k: 1.3 },
  { t: makeToon({ shirt: 0x6b4a2a, hair: 0x5a3a22, hat: { type: 'fedora', color: 0x4a3a2a }, detail: ['belt'] }), x: NX + 1.25, z: -0.5, face: 0.15, k: 2.1 },
];
workers.forEach(w => { scene.add(w.t.root);
  w.shovel = new THREE.Group(); scene.add(w.shovel);
  const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.0, 8), flat(0x7a5634)), 0.008); st.position.y = 0.5; w.shovel.add(st);
  const bl = block(w.shovel, 0x8a8f99, -0.12, 0.12, 0.98, 1.24, 0.02, -0.02, 0.008); });
// la ladera de enfrente: avalancha pintada + la ola que pasa
const nightSlide = makeSlide(16, 1.0, 0xe9dfca);
const wave = Array.from({ length: 24 }, (_, i) => { const r = 0.45 + 0.35 * ((i * 37) % 10) / 10; const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), flat(0xeee4cf)), 0.02); m.visible = false;
  m.userData = { r, z: -1.2 + 3.8 * ((i * 0.618) % 1), d: ((i * 0.37) % 1) * 1.6, y: ((i * 0.53) % 1) }; scene.add(m); return m; });
const WAVE0 = bajoT + 0.75, WAVE1 = WAVE0 + 1.0;
// la cruz del 58 y la pala clavada
const cross = new THREE.Group(); cross.position.set(NX + 0.9, 0, 1.25); scene.add(cross);
block(cross, 0x7a5634, -0.06, 0.06, 0, 1.55, 0.06, -0.06, 0.012); block(cross, 0x7a5634, -0.42, 0.42, 1.05, 1.17, 0.06, -0.06, 0.012);
const s58 = k.sign('58', 0.36, 0.26, { bg: '#c8a070', fg: '#3a2414' }); s58.position.set(0, 1.11, 0.075); cross.add(s58);
const lastShovel = new THREE.Group(); lastShovel.position.set(NX + 1.4, 0.05, 1.45); lastShovel.rotation.set(0.1, 0, -0.3); scene.add(lastShovel);
{ const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.0, 8), flat(0x7a5634)), 0.008); st.position.y = 0.55; lastShovel.add(st); block(lastShovel, 0x8a8f99, -0.12, 0.12, -0.05, 0.12, 0.02, -0.02, 0.008); }
const snowMound = new THREE.Group(); snowMound.position.set(NX + 0.8, 0, -0.5); scene.add(snowMound);
for (let i = 0; i < 9; i++) { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.7 + 0.2 * (i % 3), 16, 12), flat(0xeee4cf)), 0.02); m.scale.y = 0.35; m.position.set(-3.2 + i * 0.85, 0, -0.4 + 0.5 * Math.sin(i * 1.7)); snowMound.add(m); }

// =====================================================================================
// TÚNEL (x = 80)
// =====================================================================================
surface(scene, snowTex('#f4f7fb', '#e3ebf5', 7, 12, 7), 44, 24, TX, 0.001, -2, true);
for (const z of [-0.6, 0.0]) block(scene, 0x5d6772, TX - 14, TX + 3, 0.04, 0.1, z + 0.035, z - 0.035, 0.008);
for (let i = 0; i < 36; i++) block(scene, 0x6b5a48, TX - 13.8 + i * 0.46, TX - 13.6 + i * 0.46, 0, 0.05, 0.15, -0.75, 0.006);
block(scene, 0x8d93a3, TX + 2.6, TX + 16, 0, 3.0, 0.5, -3.5, 0.02);
const TB = { X0: TX + 2.4, W: 15, H: 10 };
picture(scene, TB.W, TB.H, TB.X0 + TB.W / 2, TB.H / 2, 0.52, (g, W, H) => {
  const X = x => (x - 2.4) / TB.W * W, Y = y => (TB.H - y) / TB.H * H;
  P(g, [[2.6, 0], [2.6, 3.0], [4, 4.2], [6, 6.2], [8, 8.2], [10, 9.6], [11.5, 9.0], [13.5, 7.4], [15.5, 6.0], [17.4, 5.2], [17.4, 0]], X, Y, '#8d93a3', 9);
  P(g, [[4, 4.2], [6, 6.2], [8, 8.2], [10, 9.6], [11.5, 9.0], [13.5, 7.4], [15.5, 6.0], [17.4, 5.2], [17.4, 3.9], [15, 4.4], [13, 5.0], [11, 5.7], [9, 5.5], [7, 4.6], [5.2, 3.6]], X, Y, '#f4f8fc');
  for (const pts of [[[4.5, 1.4], [5.4, 2.6], [6.2, 1.5]], [[9, 2.2], [10.2, 3.6], [11, 2.4]], [[13.4, 1.2], [14.4, 2.8], [15.4, 1.6]], [[7, 6.6], [8, 7.8], [8.8, 6.8]]]) P(g, pts, X, Y, '#6e7686', 4);
  g.lineCap = 'round'; g.lineJoin = 'round';
  const road = [[2.6, 3.0], [5, 4.0], [8, 5.0], [11, 5.35], [14, 4.8], [17.4, 4.3]];
  for (const [w, col] of [[30, '#1e1428'], [22, '#5a5f69']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); road.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); }
  g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.setLineDash([14, 12]); g.beginPath(); road.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); g.setLineDash([]);
  paintPines(g, X, Y, 3.2, 17, 1.0, 21);
}, 900);
picture(scene, 4.0, 3.0, TX + 2.585, 1.5, -1.5, (g, W, H) => {
  g.fillStyle = '#8d93a3'; g.fillRect(0, 0, W, H); const r = rnd(17);
  for (let i = 0; i < 30; i++) { g.fillStyle = r() < 0.5 ? '#7d8392' : '#a0a6b4'; g.beginPath(); g.ellipse(r() * W, r() * H, 10 + r() * 22, 6 + r() * 12, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#f4f8fc'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H * 0.12); for (let i = 8; i >= 0; i--) g.lineTo(W * i / 8, H * (0.1 + 0.06 * (i % 2))); g.fill();
  const cx = W * 0.8, aw = W * 0.17, ah = H * 0.48;                                   // la boca del túnel (z = -0,3)
  g.fillStyle = '#b5ab9a'; g.beginPath(); g.moveTo(cx - aw * 1.35, H); g.lineTo(cx - aw * 1.35, H - ah); g.arc(cx, H - ah, aw * 1.35, PI, 0); g.lineTo(cx + aw * 1.35, H); g.fill();
  g.strokeStyle = '#6e665a'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { const a = PI + i / 8 * PI; g.beginPath(); g.moveTo(cx + Math.cos(a) * aw, H - ah + Math.sin(a) * aw); g.lineTo(cx + Math.cos(a) * aw * 1.35, H - ah + Math.sin(a) * aw * 1.35); g.stroke(); }
  g.fillStyle = '#1e1428'; g.beginPath(); g.moveTo(cx - aw, H); g.lineTo(cx - aw, H - ah); g.arc(cx, H - ah, aw, PI, 0); g.lineTo(cx + aw, H); g.fill();
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
}, 512).rotation.y = -PI / 2;
for (const [x, y, s] of [[TX - 6, 8, 1.2], [TX + 1, 10, 1], [TX + 9, 12, 1.3], [TX + 16, 10.5, 1]]) k.cloud(x, y, -12, s);
for (const [x, z, h] of [[TX - 7, -3, 2.3], [TX - 4.5, -4.2, 2.0], [TX - 2.2, -2.8, 2.5], [TX - 9.5, -4, 2.2], [TX + 0.5, -5, 2.1]]) snowyPine(x, z, h);
hills(scene, TX, -12, [[-14, 6, 0xe4edf7], [-2, 7, 0xf2f7fc], [12, 6, 0xe4edf7]]);
// el tren
const train = new THREE.Group(); train.position.set(TX, 0, -0.3); scene.add(train);
{ const LC = 0x8a2a1a;
  const boiler = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.5, 20), flat(0x2b2f3a)), 0.018); boiler.rotation.z = PI / 2; boiler.position.set(0.35, 0.85, 0); train.add(boiler);
  block(train, LC, -1.0, -0.35, 0.45, 1.7, 0.42, -0.42, 0.016); block(train, 0x2b2f3a, -1.1, -0.25, 1.7, 1.8, 0.48, -0.48, 0.012);
  const ch = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.42, 12), flat(0x2b2f3a)), 0.012); ch.position.set(0.85, 1.38, 0); train.add(ch);
  block(train, 0x2b2118, -1.05, 1.15, 0.25, 0.48, 0.36, -0.36, 0.012);
  const fr = k.poly(train, [[1.1, 0.06], [1.6, 0.06], [1.1, 0.75]], 0xd6302a, 0.03); fr.position.z = 0.37;
  for (const x of [-0.7, 0.05, 0.75]) k.wheel(train, x, 0.26, 0.37, 0.22);
  for (const [x0, col] of [[-3.3, 0x3f7a4a], [-5.6, 0xb9783f]]) { block(train, col, x0, x0 + 2.1, 0.45, 1.6, 0.42, -0.42, 0.016); block(train, 0x2b2f3a, x0 - 0.05, x0 + 2.15, 1.6, 1.68, 0.46, -0.46, 0.012);
    for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.34), basic(0xfff0b8)); w.position.set(x0 + 0.4 + i * 0.65, 1.15, 0.425); train.add(w); }
    for (const x of [x0 + 0.4, x0 + 1.7]) k.wheel(train, x, 0.26, 0.37, 0.22);
    block(train, 0x2b2f3a, x0 + 2.1, x0 + 2.3, 0.5, 0.6, 0.06, -0.06, 0.006); } }
const trainSmoke = makeBurst(10, 0xd9dde3, 0.14, 0.8);
const TRAIN_X = t => lerp(TX - 2.6, TX + 6.5, lin(t, c[7] - 0.3, mont7T + 0.4));
// autos en la ruta de arriba
const ROAD = [[2.6, 3.0], [5, 4.0], [8, 5.0], [11, 5.35], [14, 4.8], [17.4, 4.3]].map(([x, y]) => V(TX + x, y, 0.62));
const roadCurve = new THREE.CatmullRomCurve3(ROAD);
function miniCar(color) { const g = new THREE.Group(); scene.add(g); block(g, color, -0.28, 0.28, 0.05, 0.22, 0.14, -0.14, 0.01); block(g, color, -0.14, 0.14, 0.22, 0.36, 0.13, -0.13, 0.01);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.09), basic(0x9fd0ea)); w.position.set(0, 0.29, 0.135); g.add(w);
  for (const x of [-0.17, 0.17]) { const wh = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), INK); wh.position.set(x, 0.06, 0.145); g.add(wh); } return g; }
const roadCars = [0xd6302a, 0xffd23a, 0x2f6fb8].map(miniCar);

// =====================================================================================
// CORTE DE LA LADERA (x = 120)
// =====================================================================================
surface(scene, snowTex('#f4f7fb', '#e3ebf5', 9, 12, 7), 44, 24, CX, 0.001, -2, true);
picture(scene, 36, 20, CX, 8, -9, (g, W, H) => {
  const X = x => (x + 18) / 36 * W, Y = y => (18 - y) / 20 * H;
  P(g, [[-18, -2], [-12, 7], [-7, 4.5], [-1, 10], [4, 6], [9, 9], [14, 5], [18, 7], [18, -2]], X, Y, '#e3edf7', 5, '#b9cde3');
  P(g, [[-18, -2], [-14, 2.5], [-8, 1], [-2, 4], [5, 1.5], [12, 3.5], [18, 1], [18, -2]], X, Y, '#f2f7fc', 4, '#c9d9ea');
  paintPines(g, X, Y, -18, 18, 0.2, 31);
}, 900);
for (const [x, y, s] of [[CX - 5, 8.5, 1.2], [CX + 3, 9.5, 1], [CX + 8, 7.5, 1.1]]) k.cloud(x, y, -8, s);
const SLOPE = -0.42;
const sl = new THREE.Group(); sl.position.set(CX - 0.3, 1.3, 0); sl.rotation.z = SLOPE; scene.add(sl);
block(sl, 0x7a6e66, -2.6, 2.6, -2.8, 0, 0.7, -0.7, 0.024);
{ const r = rnd(12); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.06 + r() * 0.08, 8), basic(0x5f554e)); m.position.set(-2.3 + r() * 4.6, -0.2 - r() * 1.6, 0.705); sl.add(m); } }
const weakMap = canvasTex(256, 64, (g, W, H) => { g.fillStyle = '#a3a6ae'; g.fillRect(0, 0, W, H); const r = rnd(3); for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? '#7d8089' : '#c4c7ce'; g.beginPath(); g.arc(r() * W, r() * H, 1.5 + r() * 3, 0, 7); g.fill(); } }, 4, 1);
const LAYERS = [[0.4, 0xf4f8fc], [0.32, 0xd9e6f4], [0.4, 0xf3eddf], [0.3, 'weak'], [0.44, 0xffffff], [0.4, 0xe3eef9]];
const POP = [c[8] + 0.05, nieve8T, juntT, capaT, sobreT, capa2T];
const NSEG = 6, SEGW = 5.0 / NSEG;
const layers = []; let ly = 0;
LAYERS.forEach(([th, col], i) => {
  const mat = () => col === 'weak' ? flat(0xffffff, { map: weakMap }) : flat(col);
  const g = new THREE.Group(); g.position.y = ly; sl.add(g);
  const whole = new THREE.Group(); g.add(whole);
  const wm = outlined(new THREE.Mesh(new THREE.BoxGeometry(5.0, th, 1.4), mat()), 0.016); wm.position.y = th / 2; whole.add(wm);
  const segs = Array.from({ length: NSEG }, (_, j) => { const s = new THREE.Group(); s.position.set(-2.5 + SEGW * (j + 0.5), 0, 0); g.add(s);
    const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(SEGW, th, 1.4), mat()), 0.014); m.position.y = th / 2; s.add(m); s.visible = false; return s; });
  layers.push({ g, whole, segs, th, y0: ly }); ly += th;
});
const TOP = ly;
const weakFrame = new THREE.Group(); weakFrame.position.set(0, layers[3].y0, 0.72); sl.add(weakFrame);
{ const th = layers[3].th, mr = new THREE.MeshBasicMaterial({ color: 0xe0302a, transparent: true });
  for (const [w, h, x, y] of [[5.1, 0.05, 0, th + 0.02], [5.1, 0.05, 0, -0.02], [0.05, th + 0.08, -2.55, th / 2], [0.05, th + 0.08, 2.55, th / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mr); m.position.set(x, y, 0); weakFrame.add(m); }
  weakFrame.userData.mat = mr; }
// la ruta y los autitos al pie de la ladera
k.plane(scene, 0x5a5f69, 5.0, 1.2, CX + 4.6, 0.004, 0.3, true);
for (let i = 0; i < 3; i++) k.plane(scene, 0xffd23a, 0.5, 0.06, CX + 2.9 + i * 1.3, 0.006, 0.3, true);
const lowCars = [[CX + 2.95, 0x2f6fb8], [CX + 4.15, 0xffd23a]].map(([x, col]) => { const g = miniCar(col); g.position.set(x, 0, 0.45); g.scale.setScalar(1.5); g.userData.x0 = x; return g; });
const cutBurst = makeBurst(10, 0xffffff, 0.22, 0.95), cutFlash = makeBurst(6, 0xffb040, 0.12, 0.9), cutSmoke = makeBurst(8, 0x9aa0a8, 0.14, 0.85);
const slidePuffs = makeBurst(10, 0xffffff, 0.2, 0.85), slidePuffs2 = makeBurst(8, 0xffffff, 0.2, 0.85);

// =====================================================================================
// CASAS (x = 160): la analogía de la escoba
// =====================================================================================
surface(scene, snowTex('#f4f7fb', '#e3ebf5', 13, 12, 7), 44, 24, HX, 0.001, -2, true);
hills(scene, HX, -11, [[-12, 6, 0xe4edf7], [-1, 7, 0xf2f7fc], [11, 6.5, 0xe4edf7]]);
for (const [x, y, s] of [[HX - 6, 8, 1.2], [HX + 1, 9.5, 1], [HX + 7, 8, 1.3]]) k.cloud(x, y, -12, s);
for (const [x, z, h] of [[HX - 6.5, -3.4, 2.4], [HX - 4.6, -4.6, 2.1], [HX + 4.8, -3.6, 2.5], [HX + 6.6, -4.8, 2.0], [HX - 0.2, -5.2, 2.2]]) snowyPine(x, z, h);
k.birds([[HX - 2, 5.5, 2], [HX + 4, 6.2, 8]], -9);
function makeHouse(x, wall, roofCol) {
  const h = { g: new THREE.Group() }; h.g.position.set(x, 0, -0.2); scene.add(h.g);
  block(h.g, wall, -1.0, 1.0, 0, 1.45, 0.7, -0.7, 0.02);
  block(h.g, 0x7a4b2a, 0.3, 0.75, 0, 1.0, 0.73, 0.69, 0.012);
  windowPic(h.g, 0.55, 0.5, -0.45, 0.85, 0.712, { sky: '#ffe9a3', curtain: '#a83246' });
  block(h.g, 0x8a8f99, 0.45, 0.7, 2.0, 2.65, 0.2, -0.05, 0.012);                          // chimenea
  h.ridge = new THREE.Group(); h.ridge.position.y = 2.25; h.g.add(h.ridge);
  h.panels = [-1, 1].map(sd => { const p = new THREE.Group(); p.rotation.z = -sd * 0.616; h.ridge.add(p);
    block(p, roofCol, sd < 0 ? -1.55 : 0, sd < 0 ? 0 : 1.55, -0.1, 0, 0.88, -0.88, 0.016);
    const snow = new THREE.Group(); p.add(snow); const sm = outlined(new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, 1.72), flat(0xffffff)), 0.02); sm.position.set(sd * 0.77, 0.5, 0); snow.add(sm);
    return { p, snow, sd }; });
  return h;
}
const houseA = makeHouse(HX - 1.9, 0xc8843a, 0x8f2433), houseB = makeHouse(HX + 1.3, 0x7a9ac0, 0x4a3a5a);
const sweeper = makeToon({ shirt: 0x3b82c4, hair: 0x6b4a2a, detail: ['belt', 'buttons'] }); scene.add(sweeper.root);
{ const sc = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 10, 24), flat(0xffd23a)), 0.012); sc.rotation.x = PI / 2; sc.position.y = -0.29; sweeper.head.add(sc);
  const tail = block(sweeper.head, 0xffd23a, 0.04, 0.14, -0.62, -0.3, 0.2, 0.12, 0.01); }
const broom = new THREE.Group(); scene.add(broom);
{ const st = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.9, 8), flat(0x9a6638)), 0.008); st.position.y = 0.95; broom.add(st);
  block(broom, 0xd9a441, -0.16, 0.16, 1.88, 2.06, 0.06, -0.06, 0.01); }
const chunks = Array.from({ length: 8 }, (_, i) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12 + 0.04 * (i % 3), 12, 8), flat(0xffffff)), 0.012); m.visible = false; scene.add(m); return m; });
const groundPile = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), flat(0xffffff)), 0.02); groundPile.scale.set(1.2, 0.3, 1); groundPile.position.set(HX - 3.1, 0, -0.45); scene.add(groundPile);
const collapsePuff = makeBurst(12, 0xffffff, 0.3, 0.95);

// ---------- signos ----------
const bangCam = k.glyph('!', '#ffd23a', 0.36), qCam = k.glyph('?', '#ffd23a', 0.36);
const bangW = [k.glyph('!', '#ffd23a', 0.32), k.glyph('!', '#ffd23a', 0.32), k.glyph('!', '#ffd23a', 0.32)];
const bangCars = [k.glyph('!', '#ffd23a', 0.4), k.glyph('!', '#ffd23a', 0.4)];
const okCars = [k.glyph('✓', '#59c36a', 0.42), k.glyph('✓', '#59c36a', 0.42)];
const bangSw = k.glyph('!', '#ffd23a', 0.38);
const sparkle = [k.glyph('✦', '#fff1a8', 0.3), k.glyph('✦', '#fff1a8', 0.24)];

// =====================================================================================
// posar todo
// =====================================================================================
function poseMontana(t) {
  const on = onM(t);
  [solA.root, solB.root, camionero.root, truck, shell].forEach(o => { o.visible = on; });
  if (!on) { flash.visible = false; return; }
  // obús: puntería, retroceso, fogonazo
  const lf = lastFire(t), dtf = t - lf;
  elev.rotation.set(0, YAW, -AIM(t));
  recoil.position.x = dtf >= 0 && dtf < 1.2 ? 0.38 * Math.exp(-5 * dtf) * Math.min(1, dtf * 25 + 0.6) : 0;
  const fk = dtf >= -0.02 && dtf < 0.32 ? 1 - dtf / 0.32 : 0; flash.visible = fk > 0.02; flash.scale.setScalar(Math.max(0.001, 0.4 + 0.9 * fk));
  sign1958.visible = t >= c[14] - 0.05;
  crank.rotation.z = t >= apuntT && t < c[11] ? -(t - apuntT) * 7 * (1 - prog(t, apuntT + 0.9, apuntT + 1.1)) : 0;
  // humo de cada disparo e impactos en la montaña
  muzzle.getWorldPosition(T.mz);
  HITS.forEach(([tf, A, B], i) => { const fx = hitFx[i];
    fx.smoke(t, tf, T.mz, { life: 1.6, size: 1, rise: 0.8, sx: 0.8, sy: 0.6 });
    fx.boom(t, tf + FLIGHT, A, { life: 1.5, size: 0.75, rise: 1.2, sx: 1.4, sy: 1.0 });
    fx.slide(t, tf + FLIGHT + 0.15, 2.8, A, B, { spread: 0.7, hold: 4 }); });
  // barrera
  arm.rotation.x = BAR_OPEN(t) * (PI / 2 - 0.05);
  cerrado.visible = BAR_OPEN(t) < 0.4;
  // camión
  const tx = TRX(t); truck.position.set(tx, 0, 1.8); truck.visible = tx < 30;
  const braking = t < c[4] ? settle(t, frenaT + 0.45, 0.06) : 1;
  truck.rotation.z = t < c[4] ? -0.03 * Math.exp(-5 * Math.max(0, t - frenaT - 0.4)) * Math.sin(Math.max(0, t - frenaT - 0.4) * 14) : 0;
  truckWheels.forEach(w => { w.rotation.z = -(tx - TRK_STOP) / 0.3; });
  truckPuff(t, frenaT + 0.15, tx - 1.0, 2.4, 1, 0.12);
  // camionero en la cabina
  const shout = t >= gritaT - 0.1 && t < c[3] + 0.6;
  const pc = { x: tx - 0.62, y: 0.38, z: 1.9, face: -0.3, crouch: 0.1, squash: braking,
    look: t < c[3] ? V(-1.5, 1.8, 3.5) : V(tx - 0.62, 1.6, 6), lean: shout ? 0.18 : 0,
    handL: V(tx - 0.95, 1.2 + 0.02 * Math.sin(t * 5), 2.1), wL: 1,
    handR: shout ? V(tx - 0.5, 1.95 + 0.07 * Math.sin(t * 16), 2.45) : t >= c[14] ? V(tx - 0.4, 1.85 + 0.05 * Math.sin(t * 10), 2.3) : V(tx - 0.8, 1.15, 2.1), wR: 1,
    ...(t >= c[14] ? { mood: 'happy' } : moodAt(t, [[0, 'neutral'], [frenaT, 'surprised'], [gritaT - 0.1, 'angry'], [c[3] + 0.3, 'surprised']])) };
  poseOf(camionero, pc, t, 0.6); camionero.head.getWorldPosition(T.cm);
  k.glyphAt(bangCam, T.cm, -0.42, 0.18, popIn(t, gritaT, c[3] + 0.1), 0.12 * Math.sin(t * 9));
  k.glyphAt(qCam, T.cm, -0.42, 0.18, t < c[4] ? popIn(t, c[3] + 0.2, c[4]) : 0, 0.12 * Math.sin(t * 6));
  // soldado A (junto al cierre)
  const ears = HITS.reduce((m, [tf]) => Math.max(m, win(t, tf - 0.25, tf + 0.85, 0.12)), 0);
  const SAx = -0.15, SAz = 1.0;
  const waving = t >= c[14] && t < milT - 0.2, cranking = t >= apuntT - 0.1 && t < disp10T - 0.3;
  let pa = { x: SAx, z: SAz, face: -0.2, look: V(-2.5, 2.6, 3), mood: 'neutral' };
  if (t < c[2]) pa = { ...pa, look: t < 1.4 ? V(-3, 3.2, 3) : t < c[1] ? V(-1.5, 3.4, 3) : V(SAx, 1.4, 5), ...moodAt(t, [[0, 'effort'], [0.75, 'happy'], [c[1], 'neutral']]) };
  else if (t < c[4]) pa = { ...pa, face: t < c[3] ? 0.6 : 0.05, look: t < c[3] - 0.1 ? V(TRX(t) - 0.6, 1.7, 1.8) : V(SAx + 0.2, 1.4, 5),
    tilt: t > esoT - 0.2 ? 0.12 * Math.sin((t - esoT) * 9) * (1 - prog(t, esoT + 0.6, esoT + 0.9)) : 0, ...moodAt(t, [[0, 'neutral'], [gritaT, 'neutral'], [c[3], 'sly']]) };
  else if (t < c[12]) pa = { ...pa, face: cranking ? 0.3 : 0.1, look: t < apuntT - 0.2 ? V(BAR.x, 1.0, BAR.z) : t < disp10T ? V(CN.x + 0.25, 0.8, CN.z + 1.5) : V(-2.5, 3.2, 3),
    crouch: cranking ? 0.25 : 0, ...moodAt(t, [[0, 'neutral'], [apuntT, 'effort'], [disp10T + 0.9, 'happy']]) };
  else pa = { ...pa, face: waving ? 0.5 : -0.2, look: waving ? V(TRX(t) - 0.6, 1.6, 1.8) : V(SAx, 1.4, 5), ...moodAt(t, [[0, 'happy'], [milT, 'neutral'], [END - 0.4, 'effort']]) };
  if (ears > 0.02) { pa.handL = V(SAx - 0.23, 1.47, SAz + 0.05); pa.handR = V(SAx + 0.23, 1.47, SAz + 0.05); pa.wL = pa.wR = ears; pa.lean = -0.1 * ears; pa.mood = 'effort'; pa.mood2 = 'effort'; pa.mix = 1; }
  else if (waving) { pa.handR = V(SAx + 0.3, 1.8 + 0.06 * Math.sin(t * 12), SAz + 0.15); pa.wR = 1; }
  else if (cranking) { const a = -(t - apuntT) * 7; pa.handR = V(CN.x + 0.25 + 0.13 * Math.cos(a), 0.7 + 0.13 * Math.sin(a), CN.z + 0.72); pa.wR = 1; }
  else { pa.handR = V(CN.x + 0.8, 1.0 + 0.02 * Math.sin(t * 4), CN.z + 0.25); pa.wR = 0.8; pa.handL = talk(t, SAx, SAz, -1); pa.wL = t >= c[1] && t < c[2] ? 0.8 : 0.3; }
  poseOf(solA, pa, t, 1.1); solA.head.getWorldPosition(T.sa);
  // soldado B (el que carga)
  const carry = t >= c[10] && t < apuntT + 0.35;
  const bx0 = -1.95, bx1 = -1.6, SBz = 1.45;
  let pb = t >= c[10] && t < c[12] ? { ...go(t, c[10] + 0.4, apuntT - 0.1, bx0, bx1), z: SBz } : { x: bx0, z: SBz, face: 0.25, look: V(-3, 3, 3) };
  if (t >= obusesT - 0.25) pb = { ...go(t, obusesT - 0.25, obusesT + 0.7, -3.6, bx0), z: SBz };
  solB.root.visible = on && !(t >= milT - 0.25 && t < obusesT - 0.25);
  if (!pb.walk || pb.walk < 0.05) { pb.face = t >= c[10] && t < c[12] && t > apuntT ? -0.6 : 0.25; pb.look = t < c[1] ? V(-3, 3.2, 3) : V(-2.5, 2.4, 3); }
  pb.mood = 'neutral';
  if (carry) { const hx = pb.x + 0.25; pb.handL = V(hx - 0.12, 1.0, SBz + 0.3); pb.handR = V(hx + 0.12, 1.0, SBz + 0.3); pb.wL = pb.wR = 1;
    shell.visible = true; shell.position.set(hx, 1.02, SBz + 0.33); shell.rotation.set(0, 0, PI / 2); pb.mood = 'effort'; }
  else shell.visible = false;
  if (ears > 0.02) { pb.handL = V(pb.x - 0.23, 1.47, SBz + 0.05); pb.handR = V(pb.x + 0.23, 1.47, SBz + 0.05); pb.wL = pb.wR = ears; pb.mood = 'effort'; }
  poseOf(solB, pb, t, 2.3);
}

function pose1910(t) {
  const on = on19(t); nightBack.visible = on;
  workers.forEach(w => { w.t.root.visible = on && t < WAVE0 - 0.05; w.shovel.visible = w.t.root.visible; });
  [cross, lastShovel, snowMound].forEach(o => { o.visible = false; });
  if (!on) { wave.forEach(m => { m.visible = false; }); return; }
  // montón que se achica mientras palean
  const dug = prog(t, c[5], bajoT); pile.scale.set(0.6 * (1 - 0.35 * dug), 1 - 0.45 * dug, 0.8); pile.visible = t < WAVE1;
  // faroles que titilan y se apagan con la ola
  lanterns.forEach((L, i) => { const cov = t > WAVE0 + 0.2 + (LANT[0].x + 6 - LANT[i].x) * 0.0 + 0.25 * (2 - i) ? 1 : 0; const fl = 0.85 + 0.15 * Math.sin(t * 11 + i * 2);
    L.glow.material.opacity = (0.25 * fl) * (1 - cov); L.glass.material.color.setHex(cov ? 0x6b5a48 : 0xffd27a); L.g.visible = !(cov && i !== 0); });
  locoBeam.material.opacity = 0.16 + 0.04 * Math.sin(t * 7); locoBeam.visible = t < WAVE0 + 0.6;
  locoSmoke(t, ((t * 1.2) % 1.0 < 0.5 ? Math.floor(t * 1.2) / 1.2 : Math.floor(t * 1.2) / 1.2 + 0.4), V(NX - 2.2, 1.85, 0.6), { life: 1.2, size: 1, rise: 0.9, sx: 0.5, sy: 0.3 });
  // obreros que palean y después miran arriba
  workers.forEach((w, i) => { if (!w.t.root.visible) return;
    const alarm = prog(t, laderaT - 0.1 + i * 0.12, laderaT + 0.25 + i * 0.12);
    const ph = t * 4.2 + w.k, dig = (1 - alarm) * (0.5 + 0.5 * Math.sin(ph));
    const dir = w.face > 0.3 ? 1 : w.face < -0.3 ? -1 : 0;
    const hL = V(w.x + dir * 0.05, 1.05 - 0.12 * dig + 0.25 * alarm, w.z + 0.3);
    const hR = V(w.x + dir * 0.4 + (dir === 0 ? 0.25 : 0), 0.62 + 0.3 * dig + 0.3 * alarm, w.z + 0.42 - (dir === 0 ? 0.1 : 0));
    const p = { x: w.x, z: w.z, face: lerp(w.face, w.face * 0.3, alarm), crouch: 0.22 * (1 - alarm), lean: 0.12 * dig, handL: hL, wL: 1, handR: hR, wR: 1,
      look: alarm > 0.5 ? V(NX + 8, 7, -12) : V(NX + 1.2, 0.3, 0.6),
      ...moodAt(t, [[0, 'effort'], [laderaT + i * 0.12, 'surprised']]) };
    poseOf(w.t, p, t, w.k); w.t.head.getWorldPosition(i === 0 ? T.w1 : i === 1 ? T.w2 : T.w3);
    // la pala: del puño de arriba hacia abajo, pasando por el otro
    T.d.subVectors(hR, hL).normalize(); w.shovel.position.copy(hL).addScaledVector(T.d, -0.12);
    w.shovel.quaternion.setFromUnitVectors(V(0, 1, 0), T.d);
    k.glyphAt(bangW[i], i === 0 ? T.w1 : i === 1 ? T.w2 : T.w3, (i === 1 ? -0.38 : 0.38), 0.2, popIn(t, laderaT + 0.1 + i * 0.12, WAVE0), 0.1 * Math.sin(t * 8 + i));
  });
  if (t >= WAVE0 - 0.05) bangW.forEach(m => { m.visible = false; });
  // la nube de la ladera de enfrente
  nightSlide(t, bajoT - 0.55, 1.7, V(NX + 10.5, 12.5, -17.4), V(NX + 4.6, 1.6, -17.4), { spread: 1.6, hold: 3 });
  // la ola: pasa de derecha a izquierda y se queda
  wave.forEach((m, i) => { const d = m.userData, u = lin(t, WAVE0 + d.d * 0.35, WAVE1 + d.d * 0.35); m.visible = t > WAVE0 + d.d * 0.35 && t < c[7];
    if (!m.visible) return; const e = 1 - (1 - u) ** 2;
    m.position.set(lerp(NX + 8, NX - 3.6 + d.d * 3.4, e), m.userData.r * 0.55 + (1 - e) * (0.4 + 0.5 * Math.abs(Math.sin(t * 6 + i))) + d.y * 0.3, d.z); m.rotation.set(t * 4 + i, t * 2, 0); m.scale.set(1, 0.85, 1); });
  // después: la cruz, la pala clavada y la nieve quieta
  const after = t >= WAVE1 + 0.2;
  cross.visible = lastShovel.visible = snowMound.visible = after;
  if (after) { const s = back(lin(t, WAVE1 + 0.2, WAVE1 + 0.6)); cross.scale.setScalar(Math.max(0.001, s)); lastShovel.scale.setScalar(Math.max(0.001, s)); }
}

function poseTunel(t) {
  const on = onT(t);
  train.visible = on; roadCars.forEach(g => { g.visible = on; });
  if (!on) return;
  const x = TRAIN_X(t); train.position.x = x;
  trainSmoke(t, Math.floor(t * 2.2) / 2.2, V(x + 0.85, 1.65, -0.3), { life: 1.0, size: 1, rise: 0.8, sx: 0.6, sy: 0.3 });
  roadCars.forEach((g, i) => { const u = ((t - c[7]) * 0.09 + i * 0.3) % 1; roadCurve.getPointAt(u, T.a); roadCurve.getTangentAt(u, T.b);
    g.position.set(T.a.x, T.a.y + 0.05, 0.62); g.rotation.z = Math.atan2(T.b.y, T.b.x); });
}

function poseCorte(t) {
  const on = onC(t);
  sl.visible = on; lowCars.forEach(g => { g.visible = on; });
  if (!on) { okCars.concat(bangCars).forEach(m => { m.visible = false; }); return; }
  const second = t >= c[13];
  // aparecen las capas (en la explicación ya están todas)
  layers.forEach((L, i) => { const s = second ? 1 : back(lin(t, POP[i] - 0.1, POP[i] + 0.25)); L.g.visible = s > 0.01; L.g.scale.set(1, Math.max(s, 0.001), 1); });
  // la capa floja titila en rojo
  const fr = second ? win(t, c[13], rompeT, 0.1) : win(t, algunaT - 0.1, sueltaT + 0.3, 0.15);
  weakFrame.visible = fr > 0.02; weakFrame.userData.mat.opacity = fr * (0.55 + 0.45 * Math.sin(t * 12));
  // estado de los pedazos
  const slideU = !second ? lin(t, sueltaT - 0.05, sueltaT + 1.7) : 0;
  const breakU = second ? prog(t, rompeT - 0.15, rompeT + 0.5) : 0;
  const smallU = second ? lin(t, rompeT + 0.1, dejaT + 1.0) : 0;
  layers.forEach((L, li) => {
    const moving = (!second && li >= 3 && slideU > 0) || (second && li >= 3 && breakU > 0);
    L.whole.visible = !moving; L.segs.forEach(s => { s.visible = moving; });
    if (!moving) return;
    L.segs.forEach((s, j) => {
      const bx = -2.5 + SEGW * (j + 0.5);
      if (!second) {                                       // se suelta sola y se lleva todo
        const e = slideU ** 1.8 * (1 + 0.1 * j), dx = 4.4 * e, off = bx + dx;
        const fall = Math.max(0, off - 2.5);
        s.position.set(off, -fall * 0.9 - 0.15 * fall * fall, 0.05 * Math.sin(j * 2.1 + li));
        s.rotation.z = -0.6 * fall - 0.15 * e * Math.sin(j + li); s.rotation.x = 0.2 * e * Math.sin(j * 3 + li);
        s.visible = fall < 2.6;
      } else {                                             // la explosión la rompe; baja poca nieve y se frena
        const near = j <= 2 ? 1 : 0.35;
        const dx = li === 3 ? 0.14 * breakU * (j - 2.5) : 1.1 * near * (1 - (1 - smallU) ** 2);
        s.position.set(bx + dx, li === 3 ? 0.04 * breakU * Math.sin(j * 4.1) : 0, 0.03 * Math.sin(j));
        s.rotation.z = li === 3 ? 0.18 * breakU * Math.sin(j * 2.3 + 1) : -0.08 * near * smallU;
        const shrink = li > 3 ? 1 - 0.55 * prog(t, rompeT + 0.2, dejaT + 0.9) * near : 1;
        s.scale.set(1, Math.max(0.001, shrink), 1);
      }
    });
  });
  // nieve que cae y se junta en la primera parte
  // explosión arriba de la capa floja (segunda parte)
  sl.localToWorld(T.a.set(-1.6, TOP + 0.1, 0.3));
  cutFlash(t, rompeT - 0.3, T.a, { life: 0.6, size: 1.4, rise: 0.3, sx: 0.6, sy: 0.6 });
  cutBurst(t, rompeT - 0.28, T.a, { life: 1.5, size: 1.2, rise: 0.8, sx: 1.1, sy: 0.8 });
  cutSmoke(t, rompeT - 0.25, T.a, { life: 1.8, size: 1, rise: 1.2, sx: 0.8, sy: 0.6 });
  sl.localToWorld(T.b.set(1.0, TOP + 0.1, 0.4)); slidePuffs(t, sueltaT + 0.4, T.b, { life: 1.4, size: 1.3, rise: 0.4, sx: 1.6, sy: 0.4 });
  sl.localToWorld(T.b.set(2.4, 0, 0.5)); slidePuffs2(t, sueltaT + 1.1, T.b, { life: 1.6, size: 1.6, rise: 0.6, sx: 1.4, sy: 0.6 });
  // autitos: en la primera parte los empuja la nieve; en la segunda quedan a salvo
  lowCars.forEach((g, i) => { const push = !second ? prog(t, sueltaT + 1.3 + i * 0.15, sueltaT + 2.1 + i * 0.15) : 0;
    g.position.set(g.userData.x0 + 0.9 * push, 0.12 * Math.abs(Math.sin(push * PI)), 0.45 + 0.4 * push * (i ? -1 : 1)); g.rotation.set(0, 0, -0.5 * push);
    g.getWorldPosition(T.d); T.d.y += 0.25;
    k.glyphAt(bangCars[i], T.d, 0.1, 0.55, !second ? popIn(t, sueltaT + 0.3 + i * 0.12, c[10]) : 0, 0.1 * Math.sin(t * 9 + i));
    k.glyphAt(okCars[i], T.d, 0.1, 0.55, second ? popIn(t, grande13T - 0.4 + i * 0.12, c[14]) : 0, 0.08 * Math.sin(t * 5 + i)); });
}

function poseCasas(t) {
  const on = onH(t);
  sweeper.root.visible = broom.visible = on; groundPile.visible = on;
  if (!on) { chunks.forEach(m => { m.visible = false; }); return; }
  // casa A: la barren y la nieve baja
  const sw = prog(t, c[12], antesT + 0.4);
  houseA.panels.forEach(P2 => { P2.snow.scale.y = Math.max(0.001, (P2.sd < 0 ? 0.32 - 0.25 * sw : 0.12)); });
  groundPile.scale.set(1.2 + 0.5 * sw, 0.3 + 0.25 * sw, 1);
  // casa B: se carga, se comba y se viene abajo
  const load = prog(t, c[12], enteroT - 0.1), col = prog(t, enteroT - 0.05, enteroT + 0.35);
  houseB.panels.forEach(P2 => { P2.snow.scale.y = 0.34 + 0.4 * load; P2.p.rotation.z = -P2.sd * (0.616 - 0.16 * load - 0.9 * col) + 0.02 * Math.sin(t * 25) * win(t, antesT, enteroT, 0.2) * P2.sd; });
  houseB.ridge.position.y = 2.25 - 0.1 * load - 0.85 * col;
  collapsePuff(t, enteroT + 0.15, V(houseB.g.position.x, 1.5, 0.5), { life: 1.5, size: 1.4, rise: 0.7, sx: 1.6, sy: 0.6 });
  // el hombre de la bufanda y la escoba
  const SX = HX - 3.55, SZ = 0.75, look2 = t > antesT - 0.2;
  const sweepA = Math.sin(t * 7), tip = V(HX - 2.8 + 0.35 * sweepA, 1.72 + 0.12 * sweepA, -0.05);
  const base = V(SX + 0.22, 0.95, SZ + 0.25);
  const hand1 = V(SX + 0.12, 0.9 + 0.04 * sweepA, SZ + 0.3), hand2 = new THREE.Vector3().lerpVectors(hand1, tip, 0.33);
  T.d.subVectors(tip, base).normalize(); broom.position.copy(base).addScaledVector(T.d, -0.1); broom.quaternion.setFromUnitVectors(V(0, 1, 0), T.d);
  broom.scale.setScalar(base.distanceTo(tip) / 1.95);
  const ps = { x: SX, z: SZ, face: look2 ? 0.55 : 0.75, handL: hand1, wL: 1, handR: hand2, wR: 1, lean: 0.06 * sweepA,
    look: look2 ? V(houseB.g.position.x, 1.8, 2) : V(HX - 2.8, 1.8, 1.5), y: hop(t, enteroT + 0.05, 0.12),
    ...moodAt(t, [[0, 'effort'], [escobaT, 'happy'], [antesT, 'worried'], [enteroT, 'surprised']]) };
  poseOf(sweeper, ps, t, 0.9); sweeper.head.getWorldPosition(T.mn);
  k.glyphAt(bangSw, T.mn, 0.4, 0.2, popIn(t, enteroT + 0.05, c[13] + 0.2), 0.1 * Math.sin(t * 8));
  // pedazos de nieve que caen del alero
  chunks.forEach((m, i) => { const u = ((t - c[12]) * 1.3 + i / chunks.length) % 1; m.visible = t < antesT + 0.6;
    m.position.set(HX - 3.05 + 0.25 * Math.sin(i * 2.7), 1.45 - 1.4 * u * u, 0.15 + 0.3 * Math.cos(i * 1.9)); m.rotation.set(t * 3 + i, 0, 0); });
}

// ---------- cámara ----------
const S = (t, pos, look, o = {}) => ({ t, pos, look, ...o });
const shots = [
  S(-1.0, [-0.95, 1.85, 10.2], [-1.05, 1.8, 0]),
  S(2.2, [-1.0, 1.55, 7.2], [-1.05, 1.45, 0], { glide: true }),
  S(2.3, [3.4, 2.2, 4.2], [0.4, 4.6, -26]),
  S(c[1] - 0.05, [3.9, 1.6, 7.2], [0.9, 1.15, 1.5]),
  S(cuidT - 0.25, [3.2, 1.5, 7.8], [0.7, 1.2, 1.4], { glide: true }),
  S(c[2] + 0.05, [5.0, 1.9, 9.2], [3.35, 1.3, 1.8]),
  S(gritaT - 0.15, [2.72, 1.85, 5.1], [2.68, 1.75, 1.8]),
  S(tirarT - 0.45, [1.45, 2.0, 11.9], [1.45, 1.55, 1.3]),
  S(c[3] + 0.05, [0.3, 1.5, 3.5], [0.05, 1.38, 1.0]),
  S(esoT - 0.1, [-0.5, 1.9, 7.4], [-0.85, 2.1, 0]),
  S(c[4], [NX + 1.1, 2.0, 8.2], [NX + 1.25, 1.5, 0], { cut: true }),
  S(pasoT + 0.6, [NX - 2.0, 1.7, 5.6], [NX - 2.1, 1.5, 1.2], { glide: true }),
  S(matoT - 0.2, [NX + 1.3, 1.5, 5.6], [NX + 1.3, 1.0, 0.6]),
  S(c[5] + 0.05, [NX + 1.25, 1.9, 7.0], [NX + 1.25, 1.1, 0.5]),
  S(avT - 0.15, [NX + 0.75, 1.5, 4.0], [NX + 0.65, 1.25, 1.4]),
  S(viasT - 0.3, [NX - 1.0, 1.7, 6.8], [NX - 2.6, 1.2, 0.6]),
  S(c[6] + 0.05, [NX + 1.27, 1.6, 7.6], [NX + 1.27, 1.4, 1.2]),
  S(bajoT - 0.35, [NX + 1.5, 1.9, 4.5], [NX + 7.5, 7.0, -17]),
  S(WAVE0 - 0.1, [NX + 1.0, 2.2, 8.0], [NX + 1.0, 0.9, 0]),
  S(WAVE1 + 0.15, [NX + 1.1, 1.3, 4.7], [NX + 1.05, 1.0, 1.1]),
  S(c[7], [TX + 1.6, 3.0, 14.5], [TX + 1.9, 2.8, 0], { cut: true }),
  S(tunelT - 0.05, [TX - 0.4, 1.4, 5.6], [TX + 2.2, 0.9, -0.3]),
  S(mont7T - 0.15, [TX + 6.5, 5.0, 9.5], [TX + 7.5, 4.6, 0]),
  S(c[8], [CX + 0.2, 2.4, 12.5], [CX + 0.2, 2.1, 0], { cut: true }),
  S(capaT - 0.1, [CX - 0.6, 2.8, 7.5], [CX - 0.6, 2.6, 0]),
  S(algunaT - 0.15, [CX - 1.2, 2.9, 4.8], [CX - 1.2, 2.75, 0]),
  S(c[9] + 0.05, [CX + 0.8, 2.2, 12], [CX + 0.9, 1.8, 0]),
  S(llevaT, [CX + 3.4, 1.0, 4.6], [CX + 3.5, 0.5, 0.4]),
  S(c[10], [4.2, 1.8, 7.4], [1.2, 1.1, 1.8], { cut: true }),
  S(apuntT - 0.15, [-0.95, 1.6, 7.0], [-1.0, 1.25, 0.6]),
  S(disp10T - 0.3, [-0.5, 1.9, 8.4], [-0.85, 2.3, 0]),
  S(c[11] + 0.05, [2.6, 1.6, 4.8], [-1.2, 4.6, -26]),
  S(abajo11T - 0.2, [3.4, 1.35, 8.2], [0.6, 2.0, 0]),
  S(c[12], [HX - 2.7, 1.6, 6.4], [HX - 2.7, 1.4, 0], { cut: true }),
  S(techoT - 0.1, [HX - 3.2, 1.6, 4.0], [HX - 3.1, 1.45, 0.4]),
  S(antesT - 0.15, [HX + 1.3, 1.9, 5.6], [HX + 1.3, 1.7, 0]),
  S(enteroT - 0.45, [HX + 0.6, 2.0, 8.6], [HX + 0.7, 1.5, 0]),
  S(c[13], [CX - 0.8, 3.6, 7.5], [CX - 0.8, 3.3, 0], { cut: true }),
  S(dejaT - 0.2, [CX + 0.2, 2.4, 12.5], [CX + 0.2, 2.1, 0]),
  S(grande13T - 0.45, [CX + 3.4, 1.0, 4.6], [CX + 3.5, 0.5, 0.4]),
  S(c[14], [1.7, 1.6, 7.6], [-0.1, 1.3, 1.4], { cut: true }),
  S(milT - 0.2, [-3.9, 2.0, 1.9], [-1.95, 1.65, -0.25]),
  S(obusesT - 0.25, [-0.5, 1.9, 7.0], [-0.85, 2.0, 0]),
  S(c[15], [-0.95, 1.85, 10.2], [-1.05, 1.8, 0]),
  S(END + 1.0, [-1.0, 1.55, 7.2], [-1.05, 1.45, 0], { glide: true }),
];
k.shots(shots);

// ---------- carteles (2 grandes, ninguno antes de 2,5 s) ----------
const multi = (o, size = 72) => { o.el.style.whiteSpace = 'pre'; o.el.style.textAlign = 'center'; o.el.style.lineHeight = '1.05'; o.el.style.fontSize = size + 'px'; return o; };
tag({ text: 'Ruta', at: () => T.a.set(2.3, 0.05, 1.8), off: [120, -260], from: cuidT, to: c[2] - 0.1 });
tag({ text: 'Capa floja', at: () => sl.localToWorld(T.b.set(-1.0, layers[3].y0 + 0.15, 0.7)), off: [60, -340], from: flojaT - 0.1, to: sueltaT + 0.3 });
multi(tag({ text: 'AVALANCHAS\nA PROPÓSITO', big: true, off: [540, 330], from: bajanT - 0.1, to: c[12] - 0.1 }), 76);
multi(tag({ text: 'CANADÁ,\nDESDE 1958', big: true, off: [540, 330], from: canadaT - 0.1, to: c[15] - 0.1 }), 84);

// ---------- sonidos ----------
sfx(0.02, 'roll', 0.3);
HITS.forEach(([tf]) => { if (tf > 0.05) sfx(tf, 'boom', 0.55); if (tf + FLIGHT > 0.05) sfx(tf + FLIGHT, 'thud', 0.35); if (tf + FLIGHT + 0.2 > 0.3) sfx(tf + FLIGHT + 0.2, 'roll', 0.35); });
sfx(frenaT, 'hiss', 0.55); sfx(frenaT + 0.4, 'thud', 0.4);
sfx(bajoT - 0.55, 'roll', 0.7); sfx(WAVE0, 'roll', 0.6); sfx(mato6T - 1.2, 'riser_to', 0.5);
sfx(c[7] + 0.2, 'roll', 0.45);
sfx(sueltaT, 'roll', 0.75); sfx(sueltaT + 1.3, 'thud', 0.6);
sfx(cierranT + 0.45, 'clang', 0.45); sfx(apuntT + 0.3, 'tap', 0.4);
sfx(techoT, 'puff', 0.4); sfx(enteroT - 0.6, 'riser_to', 0.5); sfx(enteroT + 0.1, 'thud', 0.8);
sfx(rompeT - 0.3, 'boom', 0.65); sfx(rompeT + 0.2, 'roll', 0.4);
sfx(c[14] + 0.3, 'roll', 0.4);

k.follow(t => onM(t) ? (t >= c[2] && t < c[3] ? T.cm : T.sa) : on19(t) ? V(NX + 1, 1.2, 0.6) : onT(t) ? V(TX + 2, 1, 0) : onC(t) ? V(CX, 1.5, 0) : T.mn);
k.run(t => {
  const cx = onM(t) ? 0 : on19(t) ? NX : onT(t) ? TX : onC(t) ? CX : HX;
  poseFlakes(t, cx, on19(t) ? 0xf0e2c0 : 0xffffff);
  poseMontana(t); pose1910(t); poseTunel(t); poseCorte(t); poseCasas(t);
});
