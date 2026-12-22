// Prueba ANIMADA de 5 s del look "fondo 3D + personajes 2D" en el motor three.js: la calle de look2d_prueba.js (copiada
// tal cual, sin tocar ese archivo) y el obrero de adelante moviéndose igual que en la prueba de Blender
// (~/tools/blender_prueba/anim_prueba1.py, función posar(t)): camina hacia la cámara, frena y saluda. Polvo en cada
// pisada, bufanda que flamea (8 dibujos) y sombra de contacto que sigue a las botas. Sin voz, carteles ni sonido.
//   cuadros sueltos:  python -m anim3d.render look2d_camina stills 0.583 2.083 3.417 4.417
//   video (desde anim3d/):  node capture.mjs --page look2d_camina.html --out look2d_camina/video.mp4
import * as THREE from 'three';
import { crearEscenario, rad, PIEZAS } from '/lib/look2d.js';
import { efectos } from '/lib/look2d_kit.js';
import { rng } from '/lib/kit.js';

await Promise.all([document.fonts.load('800 100px Montserrat'), document.fonts.load('600 100px Montserrat')]);
const L = await crearEscenario();
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje2d } = L;
const azar = rng(11), entre = (a, b) => a + (b - a) * azar();

camera.position.set(0.3, -7.45, 2.2); camera.rotation.set(rad(83), 0, rad(6.5), 'ZYX');     // a la altura de los ojos (regla del horizonte)

const [adoquin, vereda, ladrillo, chapa, tablas, revoque0, revoque1, revoque2] = await Promise.all([
  L.pbr('cobblestone_01', 0.8), L.pbr('asphalt_02', 0.25, [1.05, 1.0, 0.95]), L.pbr('brick_wall_001', 0.3),
  L.pbr('corrugated_iron', 0.3, [0.75, 0.68, 0.62]), L.pbr('brown_planks_05', 0.4),
  L.pbr('beige_wall_001', 0.25, [1.0, 0.86, 0.66]), L.pbr('beige_wall_001', 0.25, [0.78, 0.86, 0.80]), L.pbr('beige_wall_001', 0.25, [1.0, 0.74, 0.62])]);
const revoque = [revoque0, revoque1, revoque2];
const marco = liso([0.10, 0.16, 0.14], 0.5), vidrio = liso([0.03, 0.04, 0.05], 0.06, [1.0, 0.62, 0.30], 0.25), hierro = liso([0.05, 0.05, 0.05], 0.4);
await Promise.all([L.cargarPiezas([...PIEZAS, ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => `bufanda_amarilla_viento_f${i}`)]), L.cargarObjetos(['Barrel_01', 'wooden_crate_01', 'old_military_crate', 'metal_trash_can', 'fire_hydrant',
  'hand_truck', 'modular_electricity_poles', 'industrial_wall_lamp', 'wooden_bucket_01'])]);

function ventana(x, y, z, w, h, cara = 1) {
  caja([0.12, w + 0.16, h + 0.16], [x, y, z], marco); caja([0.06, w, h], [x - cara * 0.04, y, z], vidrio);
  for (const k of [1, 2]) caja([0.08, 0.05, h], [x - cara * 0.06, y - w / 2 + k * w / 3, z], marco);
  caja([0.08, w, 0.05], [x - cara * 0.06, y, z], marco);
  caja([0.3, w + 0.3, 0.08], [x - cara * 0.12, y, z - h / 2 - 0.1], ladrillo);
}

// ---------------- calle ----------------
caja([7, 46, 0.2], [0, 6, -0.1], adoquin);
for (const x of [-4.4, 4.4]) caja([1.8, 46, 0.28], [x, 6, 0.04], vereda);
for (const x of [-3.48, 3.48]) caja([0.12, 46, 0.3], [x, 6, 0.04], vereda);

// fábrica a la derecha
caja([6, 30, 8], [8.3, 9, 4], ladrillo); caja([6.4, 30.4, 0.5], [8.3, 9, 8.2], ladrillo);
for (let i = 0; i < 8; i++) {
  caja([6.2, 3.9, 0.12], [8.3, -4.5 + i * 3.8, 9.4], chapa, [rad(-30), 0, 0]);
  caja([6.2, 0.1, 1.9], [8.3, -6.2 + i * 3.8, 9.3], vidrio);
  for (let j = 0; j < 2; j++) ventana(5.27, -4 + i * 3.6, 2.4 + j * 3.1, 1.7, 2.2, 1);
}
caja([0.2, 3.6, 4.0], [5.25, 19.5, 2.0], tablas);
caja([0.15, 9, 1.3], [5.22, 7, 7.0], liso([0.80, 0.70, 0.45], 0.8));
const letrero = texto('FABRICA SAN MARTIN', 0.59, '#b5231d'); letrero.position.set(5.13, 7, 7.0); letrero.rotation.z = rad(-90);
cil(1.0, 22, [10.5, 21, 11], ladrillo); cil(1.15, 0.6, [10.5, 21, 22], hierro);

// fondo de la calle: muro y portón con una segunda chimenea (cierra el horizonte)
caja([18, 1.0, 5.4], [0, 31, 2.7], revoque1); caja([18.4, 1.4, 0.45], [0, 31, 5.5], ladrillo);
caja([4.6, 0.2, 4.0], [0, 30.42, 2.0], tablas); caja([5.2, 0.3, 0.35], [0, 30.4, 4.2], hierro);
for (const x of [-6.2, 6.2]) caja([2.2, 0.1, 1.8], [x, 30.46, 3.2], vidrio);
cil(0.9, 19, [-4.5, 35, 9.5], ladrillo); cil(1.05, 0.6, [-4.5, 35, 19], hierro);

// casas a la izquierda, con macetas de flores bajo las ventanas
const FLOR = [[0.95, 0.15, 0.25], [0.98, 0.85, 0.15], [0.95, 0.45, 0.70]].map(c => toon(c, 0.85)), hojaVerde = toon([0.25, 0.55, 0.15], 0.75);
const bola = (mat, loc, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat); m.position.set(...loc); mundo.add(m); };
for (let i = 0; i < 6; i++) {
  const h = entre(4.6, 6.2), y = -8 + i * 6.2;
  caja([4, 6.0, h], [-7.3, y, h / 2], revoque[i % 3]); caja([4.4, 6.4, 0.25], [-7.3, y, h + 0.1], ladrillo); caja([4.2, 6.2, 0.6], [-7.3, y, 0.3], ladrillo);
  ventana(-5.27, y - 1.6, 2.8, 1.1, 1.5, -1); ventana(-5.27, y + 1.6, 2.8, 1.1, 1.5, -1);
  caja([0.15, 1.2, 2.3], [-5.25, y, 1.4], tablas); caja([0.5, 1.5, 0.15], [-5.1, y, 2.7], chapa);
  for (const dy of [-1.6, 1.6]) {
    caja([0.3, 1.0, 0.25], [-5.1, y + dy, 1.85], tablas);
    for (let k = 0; k < 6; k++) { bola(hojaVerde, [-5.0, y + dy - 0.4 + k * 0.16, 2.02], 0.09); bola(FLOR[Math.floor(azar() * 3)], [-4.95, y + dy - 0.35 + k * 0.16, 2.12], 0.06); }
  }
}

// objetos de Poly Haven
traer('Barrel_01', [3.0, 1.2, 0.18], 0.4); traer('Barrel_01', [3.15, 2.1, 0.18], 1.7); traer('Barrel_01', [2.4, 1.7, 0.18], 2.3);
traer('wooden_crate_01', [3.1, -0.4, 0.18], 0.2); traer('wooden_crate_01', [3.2, -0.4, 0.95], 0.6, 0.85); traer('old_military_crate', [2.6, 3.3, 0.18], 1.2);
traer('metal_trash_can', [-3.0, 0.4, 0.18], 0.3); traer('fire_hydrant', [-3.1, -2.6, 0.18], 1.1); traer('hand_truck', [2.4, -2.2, 0.18], 2.6);
for (const y of [-5, 9, 23]) traer('modular_electricity_poles', [-3.7, y, 0.18], rad(90));
for (const y of [-2, 6, 14]) traer('industrial_wall_lamp', [5.15, y, 5.0], rad(-90));
traer('wooden_bucket_01', [2.9, 4.2, 0.18], 0.3); traer('Barrel_01', [-3.0, 12.0, 0.18], 0.9);
traer('wooden_crate_01', [3.0, 8.0, 0.18], 0.7); traer('wooden_crate_01', [3.05, 8.9, 0.18], 1.9);
for (const dz of [0, 0.35, 0.7]) { cable([-3.7, -5, 8.4 + dz], [-3.7, 9, 8.4 + dz]); cable([-3.7, 9, 8.4 + dz], [-3.7, 23, 8.4 + dz]); }

// árboles de otoño: copas de bolas deformadas, a dos tonos
const HOJA = [[1.0, 0.55, 0.05], [0.95, 0.30, 0.06], [1.0, 0.78, 0.12], [0.55, 0.70, 0.15]].map(c => toon(c, 0.62)), tronco = toon([0.30, 0.20, 0.13], 0.6);
function arbol(x, y, alto = 5, paleta = HOJA) {
  cil(0.16, alto, [x, y, alto / 2], tronco, 10);
  for (let k = 0; k < 7; k++) {
    const g = new THREE.IcosahedronGeometry(entre(0.9, 1.4), 3), p = g.attributes.position, f = entre(0, 9);
    for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i);
      v.multiplyScalar(1 + 0.16 * Math.sin(v.x * 3.1 + f) * Math.cos(v.y * 2.7 + f * 1.7) + 0.10 * Math.sin(v.z * 4.3 + f * 0.6)); p.setXYZ(i, v.x, v.y, v.z); }
    g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(p.array), 3)); g.normalizeNormals();   // normales de bola: dos tonos lisos, sin facetas
    const m = new THREE.Mesh(g, paleta[Math.floor(azar() * paleta.length)]); m.castShadow = true;
    m.position.set(x + entre(-1, 1), y + entre(-1, 1), alto + entre(-0.4, 1.3)); mundo.add(m);
  }
}
arbol(-5.0, 4.5, 5.5, [HOJA[0], HOJA[1], HOJA[0]]);          // el de adelante, naranja: es el que más pesa en el cuadro
for (const [x, y, a] of [[-5.2, 16.5, 6.2], [-4.8, 27, 5.0], [12.5, 28, 7.0], [-9.5, 30, 6.5], [5.6, -6.0, 5.0], [-9.0, 10.5, 7.0],
  [13.0, 2.0, 8.0], [2.5, 40.0, 7.5], [-2.0, 42.0, 8.0], [7.0, 38.0, 6.5], [-6.5, 36.0, 7.0]]) arbol(x, y, a);

// pasto entre la vereda y las paredes: franja verde + hebras
const hebra = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.012, 0, 0, 0.012, 0, 0, 0, 0, 1], 3));
const pasto = new THREE.InstancedMesh(hebra, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 9000), o3 = new THREE.Object3D(), c3 = new THREE.Color();
for (let i = 0; i < 9000; i++) {
  o3.position.set((i % 2 ? 1 : -1) * 5.15 + entre(-0.17, 0.17), entre(-16, 28), 0.19);
  o3.rotation.set(entre(-0.35, 0.35), entre(-0.35, 0.35), entre(0, 6.28)); o3.scale.set(1, 1, entre(0.10, 0.30)); o3.updateMatrix();
  pasto.setMatrixAt(i, o3.matrix); pasto.setColorAt(i, c3.setRGB(entre(0.22, 0.40), entre(0.55, 0.80), entre(0.06, 0.14)));
}
mundo.add(pasto);
for (const x of [-5.15, 5.15]) caja([0.35, 44, 0.02], [x, 6, 0.19], toon([0.30, 0.62, 0.10], 0.6));

// banderines de lado a lado de la calle
const COLS = [[0.95, 0.20, 0.15], [0.98, 0.78, 0.10], [0.15, 0.45, 0.85], [0.98, 0.98, 0.95], [0.20, 0.65, 0.30]].map(c => plano(c));
const banderin = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.2, 0, 0, 0.2, 0, 0, 0, 0, -0.42], 3));
for (const [ya, yb, za, zb] of [[-1.0, 3.0, 6.2, 6.6], [7.0, 11.0, 6.4, 6.0], [15.0, 18.0, 6.5, 6.3]]) {
  const punto = cable([-4.6, ya, za], [5.2, yb, zb], 0.7);
  for (let i = 1; i < 15; i++) { const m = new THREE.Mesh(banderin, COLS[i % COLS.length]); m.position.copy(punto(i / 15)); m.castShadow = true; mundo.add(m); }
}
// pájaros (V negras) en el cielo
const negro = plano([0.01, 0.01, 0.012]);
for (let k = 0; k < 7; k++) {
  const g = new THREE.Group(); g.position.set(entre(-6, 6), entre(14, 30), entre(11, 17)); mundo.add(g);
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.07).rotateX(Math.PI / 2), negro); a.position.set(s * 0.17, 0, 0.07); a.rotation.y = -s * 0.4; g.add(a); }
}


// ---------------- personajes y plano medio (los de look2d_prueba.js, menos el obrero de adelante) ----------------
caja([0.07, 0.05, 1.5], [1.0, -0.52, 0.75], liso([0.42, 0.28, 0.16], 0.8)); caja([1.0, 0.04, 0.72], [1.0, -0.57, 1.15], toon([0.97, 0.95, 0.88], 0.9));
texto('HUELGA', 0.165, '#c22a22', { fuente: '600' }).position.set(1.0, -0.595, 1.15);
traer('wooden_crate_01', [1.0, -3.0, 0.0], 0.4); traer('Barrel_01', [1.55, -1.5, 0.0], 0.5);
personaje2d({ x: 0.47, y: 2.05, cara: 'feliz', ropa: 'mameluco', sombrero: 'casco', pose: 'jarras', ladeo: 4 });
personaje2d({ x: -2.3, y: 6.5, cara: 'enojado', ropa: 'verde', sombrero: 'gorra_gris', bufanda: 'roja', pose: 'senala', ladeo: -3 });
personaje2d({ x: 0.9, y: 11.0, cara: 'sorpresa', ropa: 'rojo', sombrero: 'gorra_azul', bufanda: 'blanca', ladeo: 6 });
personaje2d({ x: -1.2, y: 15.5, cara: 'serio', ropa: 'camisa', sombrero: null });

// ---------------- el obrero de adelante, armado con piezas que se mueven (igual que en anim_prueba1.py) ----------------
// No se usa L.personaje(): su posar() no gira las botas, cambia la bufanda 9 veces por segundo (acá son 16), achica la
// sombra de contacto con otra cuenta y dobla brazos y piernas con otra curva. Acá va todo con las cuentas de Blender.
const E = 0.85, LX = -0.45, RADIO = 0.026, NP = 16;
const CAM = camera.position.clone(), SD = L.SOMBRA_DIR;
const tinta = new THREE.MeshBasicMaterial({ color: 0x181420 });
const puntaGeo = new THREE.SphereGeometry(RADIO, 16, 8);
/** Brazo o pierna: tubo que se recalcula en cada cuadro, con una bolita en cada punta (aplastado, casi plano). */
function tubo(padre, capa) {
  const g = new THREE.Group(); g.position.y = capa; g.scale.y = 0.08; padre.add(g);
  const m = new THREE.Mesh(new THREE.BufferGeometry(), tinta); m.castShadow = true; g.add(m);
  const puntas = [0, 1].map(() => { const s = new THREE.Mesh(puntaGeo, tinta); s.castShadow = true; g.add(s); return s; });
  return { m, puntas };
}
/** La curva sale de p0, pasa por el codo p1 y llega a p2 (puntos x, z). */
function ponerTubo(tb, p0, p1, p2) {
  const cx = 2 * p1[0] - (p0[0] + p2[0]) / 2, cz = 2 * p1[1] - (p0[1] + p2[1]) / 2;
  const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(p0[0], 0, p0[1]), new THREE.Vector3(cx, 0, cz), new THREE.Vector3(p2[0], 0, p2[1]));
  tb.m.geometry.dispose(); tb.m.geometry = new THREE.TubeGeometry(curva, NP - 1, RADIO, 8);
  tb.puntas[0].position.set(p0[0], 0, p0[1]); tb.puntas[1].position.set(p2[0], 0, p2[1]);
}
const raiz = new THREE.Group(), cuerpo = new THREE.Group(), cab = new THREE.Group(); mundo.add(raiz); raiz.add(cuerpo); cuerpo.add(cab);
const piernas = [0, 1].map(() => tubo(raiz, 0.012));
const botas = [0, 1].map(() => L.carta('bota', raiz, [0, 0.10], [0.5, 0.3], -0.004));
const brazos = [0, 1].map(() => tubo(cuerpo, 0.010));
L.carta('cuerpo_azul', cuerpo, [0, 0.58], [0.5, 0.5], 0);
// la bufanda y la cara: un dibujo por cuadro, y en cada instante se ve uno solo
const bufandas = [0, 1, 2, 3, 4, 5, 6, 7].map(i => L.carta(`bufanda_amarilla_viento_f${i}`, cuerpo, [0.05, 1.10], [220 / 800, 0.85], -0.006));
cab.position.set(0, 0, 1.16);
const caras = { canchero: L.carta('cabeza_canchero', cab, [0, 0.48], [0.5, 0.5], -0.010), sonrisa: L.carta('cabeza_sonrisa', cab, [0, 0.48], [0.5, 0.5], -0.010) };
L.carta('gorra_marron', cab, [0, 0.48], [0.5, 1 - 300 / 560], -0.014);
const manos = [0, 1].map(() => L.carta('mano', cuerpo, [0, 0], [0.5, 0.5], -0.018));

// sombra de contacto bajo cada bota (la misma mancha que usa la librería para los demás personajes)
const contactoTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.72)'); gr.addColorStop(0.34, 'rgba(255,255,255,0.72)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv); })();
const contactoMat = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(0.035, 0.035, 0.07), map: contactoTex, transparent: true, depthWrite: false });
const discos = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), contactoMat); m.rotation.z = Math.atan2(-SD.x, SD.y); m.renderOrder = 2; mundo.add(m); return m; });

// ---------------- el movimiento: todo sale del tiempo t (segundos), con las constantes de Blender ----------------
const DUR = 5.0, T_W = 3.2, Y0 = 0.0, Y1 = -4.4, F = 1.25;     // camina T_W segundos de Y0 a Y1, a F ciclos por segundo
const DESF = [0.0, 0.5];                                         // la pierna derecha va medio ciclo después
const suave = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const mezcla = (p, q, g) => [p[0] + (q[0] - p[0]) * g, p[1] + (q[1] - p[1]) * g];
const yDe = t => { const u = Math.min(1, t / T_W); return Y0 + (Y1 - Y0) * (1 - (1 - u) ** 1.6); };
const angDe = y => Math.atan2(CAM.x - LX, -(CAM.y - y));
const faseDe = t => F * Math.min(t, T_W + 0.1);
const mod1 = x => x - Math.floor(x);
const PISADAS = [];                                              // [momento, pierna]: cuando la bota vuelve al piso
DESF.forEach((d, i) => { for (let k = 0; ; k++) { const tp = (k + 0.5 - d) / F; if (tp > T_W + 0.1) break; if (tp > 0) PISADAS.push([tp, i]); } });

// polvo: nubecitas chatas, beige claro, que crecen y se apagan en 0,6 s. Una figura de la librería (mira a la cámara) por
// pisada, con una mancha que se apaga pareja del centro al borde, como el degradé esférico de Blender.
const { lienzo, figura, ver } = efectos(L);
const polvoTex = lienzo(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const nubes = PISADAS.map(() => figura(polvoTex, [0.96 * 1.25, 0.90 * 1.25, 0.78 * 1.25]));

function posar(t) {
  const y = yDe(t), ang = angDe(y), w = 1 - suave(T_W - 0.35, T_W + 0.1, t), ph = faseDe(t), g = suave(3.4, 3.9, t);
  raiz.position.set(LX, y, -0.012); raiz.scale.setScalar(E); raiz.rotation.z = ang;
  const bob = 0.03 * w * Math.sin(2 * Math.PI * 2 * ph);
  cuerpo.position.set(0, 0, 0.95 + bob); cuerpo.rotation.y = rad(2 + 3 * w * Math.sin(2 * Math.PI * ph));
  [-1, 1].forEach((s, i) => {
    const p = mod1(ph + DESF[i]), ln = (p < 0.5 ? Math.sin(Math.PI * p / 0.5) : 0) * w;
    const pie = [s * 0.15 - s * 0.03 * ln, 0.16 + 0.20 * ln];
    ponerTubo(piernas[i], [s * 0.14, 1.02 + bob], [s * (0.16 + 0.10 * ln), 0.58 + 0.13 * ln], pie);
    botas[i].position.set(pie[0] + 0.01, -0.004, pie[1] - 0.06); botas[i].rotation.y = rad(s * 14 * ln);
    const lx = (pie[0] + 0.01) * E, kk = 1 - 0.75 * ln;
    discos[i].position.set(LX + Math.cos(ang) * lx + SD.x * 0.10, y + Math.sin(ang) * lx + SD.y * 0.10, 0.006);
    discos[i].scale.set(0.21 * E * kk, 0.27 * E * kk, 1);
  });
  const sw = 0.06 * w * Math.sin(2 * Math.PI * ph);
  const izq = [[-0.27, 1.02], [-0.46, 0.62 - sw], [-0.40, 0.24 - 1.5 * sw]];
  let der = [[0.27, 1.02], [0.46, 0.62 + sw], [0.40, 0.24 + 1.5 * sw]];
  const osc = t > 3.7 ? Math.sin(2 * Math.PI * 2.2 * (t - 3.9)) : 0;
  const sal = [[0.27, 1.02], [0.64 + 0.03 * osc, 1.10], [0.72 + 0.16 * osc, 1.58]];
  der = der.map((a, j) => mezcla(a, sal[j], g));
  [izq, der].forEach((pts, i) => { ponerTubo(brazos[i], pts[0], pts[1], pts[2]); manos[i].position.set(pts[2][0], -0.018, pts[2][1]); });
  cab.rotation.y = rad(-4 + 3 * w * Math.sin(2 * Math.PI * ph + 1) + 5 * g * Math.sin(2 * Math.PI * 1.1 * (t - 3.9)));
  caras.canchero.visible = t < 3.45; caras.sonrisa.visible = !caras.canchero.visible;
  const nb = Math.floor(t * 16) % 8; bufandas.forEach((b, i) => { b.visible = i === nb; });
  // polvo de las pisadas recientes
  PISADAS.forEach(([tp, i], n) => {
    const edad = t - tp, u = edad / 0.6; if (!(edad >= 0 && edad < 0.6)) { nubes[n].visible = false; return; }
    const yp = yDe(tp), ap = angDe(yp), lx = (i ? 0.15 : -0.15) * E, r = 0.26 + 0.50 * u;
    ver(nubes[n], true, LX + Math.cos(ap) * lx, yp + Math.sin(ap) * lx - 0.05, 0.10 + 0.16 * u, 2 * r * 1.5, 2 * r * 0.75, 0.5 * (1 - u) ** 1.2);     // 0.85 en Blender; acá se ve más fuerte y tapaba las botas
  });
  // el foco sigue al obrero (la distancia de la cámara a su pecho), como la cámara de Blender
  L.post.uniforms.uFoco.value = Math.hypot(CAM.x - LX, CAM.y - y, CAM.z - 1.5);
}

window.DURATION = DUR;
window.SFX = [];                 // sin sonidos; así capture.mjs crea la carpeta out/look2d_camina antes de escribir el video
window.renderFrame = t => { posar(t); L.render(); };
window.renderFrame(0); window.ready = true;
