// "Un INCENDIO lo alcanzaba cuesta arriba… y lo único que podía salvarlo era prender otro fuego" (historia, lote l2d-2).
// Mann Gulch, Montana, 1949. Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y fondo, z arriba.
// Decorados, lado a lado en x:
//   LADERA (0): la pendiente de pasto seco que sube hacia la derecha (+x) hasta las rocas de la cima. El incendio sube
//               desde la izquierda; la cuadrilla corre hacia la derecha; el capataz (camisa roja, pañuelo blanco) se frena,
//               prende su fuego y se acuesta en la ceniza.
//   CAÑÓN (60): plano aéreo del cañón: el fuego en la ladera de enfrente, el viento lleva brasas y prende el pasto de este lado.
//   ROCAS (-60): la pared de roca de la cima con una grieta por donde pasan los dos que se salvan.
import * as THREE from 'three';
import { montar, rad, POSES, mezclar, piernasCaminando, brazosCaminando } from '/lib/look2d.js';
import { rng, lerp, prog, lin, clamp01 } from '/lib/kit.js';
import { efectos, back, popIn, hop, settle, vivo, ARRIBA, TAPA, ENCOGE, ACERCA, SENALA_IZQ } from '/lib/look2d_kit.js';

const k = await montar('manngulch', { sol: { rx: -50, rz: 14, energia: 7.0, color: [1.0, 0.80, 0.58] }, niebla: [[0.95, 0.78, 0.60], 0.0055] });
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, texto, personaje, en } = L;
const azar = rng(49), entre = (a, b) => a + (b - a) * azar();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const CX = 60, RX = -60;
const S = 0.36, TH = Math.atan(S), CT = Math.cos(TH);
const h = x => S * x;                                           // altura del suelo de la ladera

// ---------- tiempos ----------
const salvT = at('salvarlo'), otroT = at('otro', c[0] + 2);
const cruzT = at('cruzan', c[2]);
const rodT = at('rodillas', c[3]);
const ordT = at('ordena', c[4]), TOOLS = at('tirar', c[4]) + 0.15;
const masT = at('mas', c[5]);
const cimaT = at('cima', c[6]), llamT = at('llamas', c[6]);
const T_STOP = at('frena', c[7]) - 0.1, fosT = at('fosforo', c[7]), LUZ = at('prende', c[7]) + 0.1;
const sinT = at('sin', c[8]), gritaT = at('grita', c[8]), diabT = at('diablo', c[8]), voyT = at('voy', c[8]);
const RUN = c[9] + 0.05;
const pastoT = at('pasto', c[10]);
const comT = at('comio', c[11]);
const TIRA = at('tira', c[12]), cenT = at('ceniza', c[12]), panT = at('panuelo', c[12]);
const islaT = at('isla', c[13]), nadaT = at('nada', c[13]);
const paredT = at('pared', c[14]), PASA = at('encima', c[14]) - 0.25;
const treceT = at('trece', c[15]), SOLO = at('solo', c[15]) - 0.1, grietaT = at('grieta', c[15]);
const humoT = at('humo', c[16]), SIENTA = at('sienta', c[16]), vivoT = at('vivo', c[16]);
const salvoT = at('salvo', c[17]), suT = at('su', c[17] + 1.0);

// ---------- el capataz y la cuadrilla ----------
const V1 = 0.6, X0 = -8, YD = 1.2;
const XD = X0 + V1 * T_STOP;                                     // donde se frena
const xD = t => t < T_STOP ? X0 + V1 * t : XD;
const IC = { x: XD + 0.9, y: YD };                                // donde prende su fuego (semicírculo hacia arriba)
const XI = IC.x + 1.7;                                            // donde se acuesta
const rIsla = t => 5.2 * prog(t, LUZ, c[12] - 0.3);
const YS = [-1.7, 4.2, -2.3, 4.9, 3.9, -1.9, 5.6, 4.5, 6.2, 5.1, 4.0, 6.6, 5.4, 4.7, 6.0];   // franja de adelante (4) y de atrás (11)
const NCR = YS.length;
const DX = YS.map((_, i) => -(0.9 + i * 0.3));
const PAUSA = YS.map((_, i) => 0.3 + 0.07 * i);
const xCrew = (i, t) => {
  if (t < T_STOP) return xD(t) + DX[i];
  const xs = XD + DX[i] + V1 * Math.min(t - T_STOP, PAUSA[i]) * 0.8;
  const d = RUN + i * 0.07;
  return t < d ? xs : xs + 1.7 * (t - d) + 0.25 * Math.min(t - d, 1) ** 2;
};
// el frente del incendio (x), por tramos
const KF = [[-5, xD(0) - 8.6], [0, xD(0) - 8], [c[5], X0 + V1 * c[5] - 7.2], [c[7], X0 + V1 * c[7] - 6.0], [c[9], XD - 5.2],
  [c[13], XD - 3.4], [PASA + 1.0, XI + 0.8], [c[15], XI + 13], [END + 5, XI + 32]];
const xF = t => { for (let i = 0; i < KF.length - 1; i++) if (t < KF[i + 1][0]) return lerp(KF[i][1], KF[i + 1][1], lin(t, KF[i][0], KF[i + 1][0])); return KF[KF.length - 1][1]; };
const altoFuego = t => 3.4 + 1.5 * prog(t, c[4], c[6]) + 1.6 * prog(t, c[13], PASA) - 1.2 * prog(t, PASA + 1.2, c[15]);

// ---------- materiales ----------
const [tierra, tierraC, roca, tierraR] = await Promise.all([
  L.pbr('asphalt_02', 0.3, [1.7, 1.35, 0.78]), L.pbr('asphalt_02', 0.12, [1.6, 1.3, 0.75]), L.pbr('beige_wall_001', 0.4, [0.85, 0.80, 0.74]), L.pbr('asphalt_02', 0.3, [1.2, 1.05, 0.9])]);
const paja = toon([0.86, 0.66, 0.28], 0.7), pajaOsc = toon([0.66, 0.48, 0.20], 0.7);
const ceniza = toon([0.07, 0.065, 0.06], 0.85), cenizaGris = toon([0.22, 0.21, 0.20], 0.8);
const rocaT = toon([0.58, 0.55, 0.52], 0.68), rocaO = toon([0.44, 0.41, 0.39], 0.68);
const pinoV = toon([0.14, 0.32, 0.16], 0.65), pinoV2 = toon([0.20, 0.40, 0.18], 0.65), tronco = toon([0.32, 0.20, 0.12], 0.6);
const mango = toon([0.62, 0.42, 0.20], 0.7), fierro = toon([0.30, 0.31, 0.34], 0.7);
const cerro = [toon([0.52, 0.48, 0.30], 0.75), toon([0.42, 0.44, 0.28], 0.75), toon([0.36, 0.38, 0.30], 0.75)];
await L.cargarPiezas();

const { bolaTex, llamaTex, chispaTex, figura, ver, llamaEn, manoMundo } = efectos(L);
const bola = (mat, loc, r, padre) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat); m.position.set(...loc); m.castShadow = true; padre.add(m); return m; };
function pino(x, y, z, alto, padre) {
  cil(0.12, alto * 0.35, [x, y, z + alto * 0.17], tronco, 8, padre);
  for (let i = 0; i < 3; i++) { const r = alto * (0.30 - i * 0.07), hh = alto * (0.45 - i * 0.08), m = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 10).rotateX(Math.PI / 2), i % 2 ? pinoV2 : pinoV);
    m.position.set(x, y, z + alto * (0.38 + i * 0.2)); m.castShadow = true; padre.add(m); }
}
function piedra(x, y, z, r, mat, padre, f = 0) {
  const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position;
  for (let j = 0; j < p.count; j++) { const v = new THREE.Vector3().fromBufferAttribute(p, j); v.multiplyScalar(1 + 0.18 * Math.sin(v.x * 3.1 / r + f) * Math.cos(v.y * 2.3 / r + f)); v.z *= 0.75; p.setXYZ(j, v.x, v.y, v.z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; padre.add(m); return m;
}
const hebra = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.018, 0, 0, 0.018, 0, 0, 0.01, 0, 1], 3));
const pastoMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
const o3 = new THREE.Object3D(), c3 = new THREE.Color();

// ============================== LADERA ==============================
const gL = en(new THREE.Group()); mundo.add(gL);
caja([80 / CT, 46, 0.4], [-3, 9, h(-3) - 0.2 / CT], tierra, [0, -TH, 0]);
caja([30, 46, 0.4], [44, 9, h(34) - 2.0], tierra, [0, 0.18, 0]);                       // detrás de la cima, baja
const gInc = new THREE.Group(); gInc.rotation.y = -TH; gL.add(gInc);                     // capas pegadas al suelo inclinado (x local = x / cos)
// cerros del fondo
for (const [x, y, w, a, i] of [[-30, 60, 60, 16, 0], [10, 70, 70, 26, 1], [45, 55, 50, 30, 2], [-10, 95, 90, 34, 2], [60, 90, 60, 40, 1]]) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(w / 2, a, 7).rotateX(Math.PI / 2), cerro[i]); m.position.set(x, y, a / 2 - 2); m.scale.y = 0.55; m.castShadow = false; gL.add(m); }
// pinos sueltos, lejos del camino
for (let i = 0; i < 26; i++) { const x = entre(-34, 30), y = entre(10, 22); pino(x, y, h(x) - 0.1, entre(4, 7), gL); }
// las rocas de la cima (rimrock)
for (let i = 0; i < 22; i++) { const x = entre(27.5, 33.5), y = entre(-4, 14), r = entre(0.9, 2.0); piedra(x, y, h(x) + r * 0.45, r, i % 3 ? rocaT : rocaO, gL, i); }
// el pasto: franjas de 1 m en x (las que quedan detrás del fuego se apagan)
const XA = -26, XB = 34, NSF = XB - XA, POR = 340;
const enIsla = (x, y) => x > IC.x - 0.3 && ((x - IC.x) / 5.6) ** 2 + ((y - IC.y) / 3.0) ** 2 < 1;
const franjas = [];
const colorPaja = () => c3.setRGB(entre(0.75, 1.0), entre(0.52, 0.74), entre(0.16, 0.30));
for (let s = 0; s < NSF; s++) {
  const m = new THREE.InstancedMesh(hebra, pastoMat, POR); let n = 0;
  for (let i = 0; i < POR; i++) { const x = XA + s + azar(), y = entre(-4.5, 9.5); if (enIsla(x, y)) continue;
    o3.position.set(x, y, h(x) - 0.02); o3.rotation.set(entre(-0.3, 0.3), entre(-0.3, 0.3), entre(0, 6.28)); o3.scale.set(1, 1, entre(0.30, 0.62)); o3.updateMatrix();
    m.setMatrixAt(n, o3.matrix); m.setColorAt(n, colorPaja()); n++; }
  m.count = n; m.userData.x = XA + s; gL.add(m); franjas.push(m);
}
// el pasto de la isla: se apaga hebra por hebra cuando lo alcanza su fuego
const NIS = 2600, pastoIsla = new THREE.InstancedMesh(hebra, pastoMat, NIS), ISLA = [];
for (let i = 0; i < NIS; i++) { let x, y; do { x = IC.x - 0.3 + azar() * 6; y = IC.y + entre(-3, 3); } while (!enIsla(x, y));
  const s = entre(0.30, 0.62); ISLA.push({ x, y, s, r: Math.hypot((x - IC.x) / 1.0, (y - IC.y) / 0.5) });
  o3.position.set(x, y, h(x) - 0.02); o3.rotation.set(entre(-0.3, 0.3), entre(-0.3, 0.3), entre(0, 6.28)); o3.scale.set(1, 1, s); o3.updateMatrix(); pastoIsla.setMatrixAt(i, o3.matrix); pastoIsla.setColorAt(i, colorPaja()); }
gL.add(pastoIsla);
const matIsla = []; for (let i = 0; i < NIS; i++) { const mm = new THREE.Matrix4(); pastoIsla.getMatrixAt(i, mm); matIsla.push(mm); }
const CERO = new THREE.Matrix4().makeScale(0, 0, 0);
let islaR = -1;
// suelo quemado por el incendio grande (de la izquierda hasta el frente) y la isla de ceniza
const quemado = new THREE.Mesh(new THREE.PlaneGeometry(1, 46), ceniza); quemado.position.set(0, 9, 0.015); quemado.renderOrder = 1; gInc.add(quemado);
const isla = new THREE.Mesh(new THREE.CircleGeometry(1, 48, -Math.PI / 2, Math.PI), ceniza); isla.position.set(IC.x / CT, IC.y, 0.02); gInc.add(isla);
const islaBorde = new THREE.Mesh(new THREE.RingGeometry(0.93, 1.06, 48, 1, -Math.PI / 2, Math.PI), cenizaGris); islaBorde.position.set(IC.x / CT, IC.y, 0.022); gInc.add(islaBorde);
// el fuego grande: fila de llamas, brasas y humo
const NFL = 22, llamasF = Array.from({ length: NFL }, (_, i) => ({ m: figura(llamaTex, [1, 1, 1], gL), y: -4.5 + i * (14 / (NFL - 1)) + entre(-0.2, 0.2), f: entre(0, 9), k: entre(0.75, 1.2), dx: entre(-0.6, 0.4) }));
const llamas2 = Array.from({ length: 14 }, (_, i) => ({ m: figura(llamaTex, [1.2, 0.8, 0.6], gL), y: -3.8 + i * 1.0, f: entre(0, 9), k: entre(0.5, 0.8), dx: entre(-2.2, -1.0) }));
const brasas = Array.from({ length: 28 }, (_, i) => ({ m: figura(bolaTex, [3.0, 1.1, 0.15], gL), y: entre(-4, 9.5), dx: entre(-4, -0.4), f: entre(0, 9) }));
const humo = Array.from({ length: 22 }, (_, i) => ({ m: figura(bolaTex, [0.20, 0.17, 0.16], gL), f: i / 22, y: entre(-1, 12), r: entre(5, 9) }));
const humoAlto = Array.from({ length: 12 }, (_, i) => ({ m: figura(bolaTex, [0.26, 0.21, 0.19], gL), dx: -10 + i * 1.6, y: entre(8, 22), z: entre(10, 20), r: entre(10, 16), f: entre(0, 9) }));
const chispasV = Array.from({ length: 18 }, (_, i) => ({ m: figura(bolaTex, [3.2, 1.6, 0.3], gL), f: i / 18, y: entre(-3, 8), v: entre(0.8, 1.6) }));
// el fuego chico del capataz: llamitas en el borde del semicírculo
const NFC = 14, llamasC = Array.from({ length: NFC }, (_, i) => ({ m: figura(llamaTex, [1, 1, 1], gL), a: -Math.PI / 2 + Math.PI * (i + 0.5) / NFC, f: entre(0, 9) }));
const humoC = Array.from({ length: 6 }, (_, i) => ({ m: figura(bolaTex, [0.45, 0.42, 0.40], gL), f: i / 6 }));
const fosforo = figura(chispaTex, [1, 1, 1], gL), llamaFos = figura(llamaTex, [1, 1, 1], gL);
// herramientas (pulaski): mango + cabeza
const herramientas = Array.from({ length: NCR }, (_, i) => { const g = new THREE.Group(); gL.add(g);
  cil(0.028, 0.95, [0, 0, 0], mango, 8, g); caja([0.30, 0.06, 0.08], [0, 0, 0.46], fierro, [0, 0, 0], g); caja([0.05, 0.06, 0.16], [0.15, 0, 0.42], fierro, [0, 0, 0], g);
  g.userData = { lleva: i % 3 !== 2 }; g.visible = false; return g; });
const caida = herramientas.map(() => null);

// ============================== CAÑÓN (aéreo) ==============================
const gC = en(new THREE.Group()); mundo.add(gC);
const zCerca = y => 6 - 0.3 * y, zLejos = y => 1.2 + 0.45 * (y - 16);
caja([90, 40 / Math.cos(Math.atan(0.3)), 0.4], [CX, -2, zCerca(-2) - 0.2], tierraC, [-Math.atan(0.3), 0, 0]);
caja([90, 38 / Math.cos(Math.atan(0.45)), 0.4], [CX, 34, zLejos(34) - 0.2], tierraC, [Math.atan(0.45), 0, 0]);
caja([90, 3, 0.2], [CX, 16, 1.0], cenizaGris);                                            // el fondo del cañón (piedras)
for (let i = 0; i < 40; i++) { const x = CX + entre(-40, 40), y = azar() < 0.5 ? entre(-16, 6) : entre(30, 50); if (Math.abs(x - CX) < 9 && y > -8 && y < 6) continue; pino(x, y, (y < 16 ? zCerca(y) : zLejos(y)) - 0.1, entre(4, 7), gC); }
for (let i = 0; i < 30; i++) { const x = CX + entre(-30, 30), y = entre(14.5, 17.5); piedra(x, y, 1.2, entre(0.4, 1.0), i % 2 ? rocaT : rocaO, gC, i); }
for (const [x, y, w, a, i] of [[CX - 30, 95, 70, 30, 1], [CX + 20, 105, 80, 40, 2], [CX + 55, 90, 60, 34, 0]]) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(w / 2, a, 7).rotateX(Math.PI / 2), cerro[i]); m.position.set(x, y, a / 2 + 8); m.scale.y = 0.55; gC.add(m); }
// el pasto de este lado (manchas) y el fuego de enfrente
for (let i = 0; i < 70; i++) { const x = CX + entre(-26, 26), y = entre(-6, 14); const m = new THREE.Mesh(new THREE.CircleGeometry(entre(0.8, 2.0), 10), azar() < 0.5 ? paja : pajaOsc); m.position.set(x, y, zCerca(y) + 0.02); m.rotation.x = -Math.atan(0.3); gC.add(m); }
const fuegoLejos = Array.from({ length: 18 }, (_, i) => ({ m: figura(llamaTex, [1, 1, 1], gC), x: CX - 26 + i * 3 + entre(-1, 1), y: entre(22, 27), k: entre(4.0, 6.0), f: entre(0, 9) }));
const humoLejos = Array.from({ length: 14 }, (_, i) => ({ m: figura(bolaTex, [0.22, 0.19, 0.18], gC), x: CX - 24 + i * 3.6, f: i / 14, r: entre(5, 9) }));
const brasasC = Array.from({ length: 22 }, (_, i) => ({ m: figura(bolaTex, [3.2, 1.4, 0.2], gC), x: CX + entre(-14, 14), f: entre(0, 1), d: entre(0, 0.9) }));
const focos = Array.from({ length: 8 }, (_, i) => ({ m: figura(llamaTex, [1, 1, 1], gC), x: CX - 7 + i * 2.1 + entre(-0.5, 0.5), y: entre(9, 12), d: i * 0.18 + entre(0, 0.1), f: entre(0, 9) }));
const viento = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.07), plano([0.98, 0.95, 0.85])); m.material.transparent = true; m.rotation.x = Math.PI / 2; gC.add(m); return { m, x: CX - 14 + i * 5, y: 18 + (i % 3) * 1.5, z: 6 + (i % 2) * 1.5, f: i * 0.37 }; });

// ============================== ROCAS (la grieta) ==============================
const gR = en(new THREE.Group()); mundo.add(gR);
caja([40, 40, 0.4], [RX, 6, -0.2], tierraR);
for (const [x, w] of [[RX - 3.4, 5.2], [RX + 3.4, 5.2]]) { caja([w, 2.4, 5.2], [x, 7.2, 2.6], roca); caja([w + 0.3, 2.6, 0.3], [x, 7.2, 5.25], roca); }
for (let i = 0; i < 26; i++) { const x = RX + entre(-12, 12), y = entre(6, 9.5); if (Math.abs(x - RX) < 1.1) continue; piedra(x, y, entre(1.0, 4.6), entre(0.8, 1.7), i % 3 ? rocaT : rocaO, gR, i); }
for (let i = 0; i < 14; i++) { const x = RX + entre(-10, 10), y = entre(-2, 5); if (Math.abs(x - RX) < 1.6) continue; piedra(x, y, 0.2, entre(0.25, 0.6), rocaO, gR, i + 40); }
caja([0.95, 0.6, 5.0], [RX, 8.6, 2.5], toon([0.05, 0.04, 0.05], 0.9));                       // el fondo oscuro de la grieta
const resplandor = new THREE.Mesh(new THREE.PlaneGeometry(160, 60), plano([0.55, 0.26, 0.12])); resplandor.rotation.x = Math.PI / 2; resplandor.position.set(RX, 40, 10); gR.add(resplandor);
const humoR = Array.from({ length: 10 }, (_, i) => ({ m: figura(bolaTex, [0.24, 0.20, 0.19], gR), x: RX - 14 + i * 3.2, f: i / 10, r: entre(4, 7) }));
const llamasR = Array.from({ length: 10 }, (_, i) => ({ m: figura(llamaTex, [1, 1, 1], gR), x: RX - 13 + i * 2.9, k: entre(2.2, 3.4), f: entre(0, 9) }));
for (let i = 0; i < 8; i++) pino(RX + entre(-16, 16), entre(-6, -3), 0, entre(4, 6), gR);
en(null);

// ============================== personajes ==============================
const D = personaje({ ropa: 'rojo', sombrero: 'casco', bufanda: 'blanca', manos: 'mano', calzado: 'bota' });     // el capataz
D.raiz.rotation.order = 'ZYX';
const ROPAS = ['verde', 'gris', 'camisa', 'verde', 'mameluco'], GORROS = ['casco', 'gorra_gris', 'casco', 'gorra_marron', 'casco'];
const EXTRAS = [['bigote'], [], [], ['barba_bigote_negra'], [], ['bigote']];
const crew = YS.map((_, i) => personaje({ ropa: ROPAS[i % 5], sombrero: GORROS[(i * 2) % 5], extras: EXTRAS[i % 6], manos: 'mano', calzado: 'bota' }));
const GRITA = 0;                                                                      // el que grita (adelante, verde con bigote)

// ---------- cámara ----------
const cam = (x, y, z, lx, ly, lz) => ({ pos: [x, y, z], look: [lx, ly, lz] });
const sig = (t, x, y, dist, alt, lz, dx = 0, o = {}) => ({ t, ...cam(x + dx, y - dist, h(x + dx) + alt, x, y, h(x) + lz), ...o });
const xc0 = t => xCrew(0, t);
k.shots([
  { t: 0, ...cam(xD(0) + 3.2, YD - 2.6, h(xD(0) + 3.2) + 1.9, xF(0), 3, h(xF(0)) + 2.5), des: 0.3 },
  { t: 1.7, ...cam(xD(1.7) + 2.4, YD - 3.4, h(xD(1.7) + 2.4) + 2.0, xD(1.7) - 3, 2.5, h(xD(1.7) - 3) + 2.0), des: 0.35, glide: true },
  sig(salvT - 0.2, xD(salvT), YD, 2.9, 2.0, 1.75, 0.9),
  { t: otroT - 0.15, ...cam(xD(otroT) + 1.0, -7.8, h(xD(otroT)) + 2.6, xF(otroT) + 0.5, 3.0, h(xF(otroT)) + 2.4), des: 0.3 },
  { t: c[1], ...cam(xD(c[1]) - 3.0, -10.5, h(xD(c[1]) - 3) + 3.2, xD(c[1]) - 3.2, 2.5, h(xD(c[1]) - 3.2) + 1.6), des: 0.3 },
  { t: c[2] - 0.05, ...cam(xD(c[2]) - 1.6, -10.0, h(xD(c[2]) - 1.6) + 3.2, xD(c[2]) - 1.8, 2.5, h(xD(c[2]) - 1.8) + 1.6), des: 0.3, glide: true },
  { t: c[2], ...cam(CX + 3, -7, zCerca(-7) + 3.2, CX + 1, 20, 6.5), des: 0.3, cut: true },
  { t: cruzT - 0.2, ...cam(CX + 4.5, -4, zCerca(-4) + 2.8, CX + 3, 10, 3.6), des: 0.3, glide: true },
  { t: c[3], ...cam(xc0(c[3]) + 1.6, -6.6, h(xc0(c[3]) + 1.6) + 0.9, xc0(c[3]), -1.9, h(xc0(c[3])) + 0.95), foco: 4.6, des: 1.0, cut: true },
  { t: rodT + 0.1, ...cam(xc0(rodT + 0.1) + 1.0, -5.6, h(xc0(rodT) + 1) + 1.4, xc0(rodT + 0.1) - 0.8, -1.9, h(xc0(rodT) - 0.8) + 1.0), des: 0.6 },
  sig(c[4], xD(c[4]), YD, 3.3, 2.0, 1.6, 0.7),
  { t: TOOLS - 0.25, ...cam(xc0(TOOLS) - 0.3, -6.2, h(xc0(TOOLS)) + 1.9, xc0(TOOLS) - 0.7, -1.9, h(xc0(TOOLS) - 0.7) + 0.9), des: 0.45 },
  { t: c[5], ...cam(xD(c[5]) + 4.5, -6.5, h(xD(c[5]) + 4.5) + 2.2, xF(c[5]) + 1.0, 3.5, h(xF(c[5])) + 2.3), des: 0.3 },
  { t: masT + 0.2, ...cam(xF(masT) + 4.2, -3.4, h(xF(masT) + 4.2) + 1.6, xF(masT) + 0.3, 1.0, h(xF(masT)) + 1.7), des: 0.5 },
  { t: c[6], ...cam(xD(c[6]) - 5, -8, h(xD(c[6]) - 5) + 3.6, xD(c[6]) + 6, 3, h(xD(c[6]) + 6) + 0.6), des: 0.3 },
  { t: llamT - 0.15, ...cam(xD(llamT) - 1.5, -11, h(xD(llamT) - 1.5) + 4.5, xD(llamT) - 4.5, 3.5, h(xD(llamT) - 4.5) + 1.2), des: 0.3 },
  sig(c[7], XD, YD, 3.4, 2.0, 1.55, 1.0),
  { t: fosT - 0.2, ...cam(XD + 0.9, YD - 2.3, h(XD) + 1.6, XD + 0.3, YD, h(XD) + 1.3), foco: 2.3, des: 1.5 },
  { t: LUZ - 0.1, ...cam(IC.x + 0.9, YD - 2.4, h(IC.x) + 0.85, IC.x + 0.8, YD, h(IC.x) + 0.3), foco: 2.4, des: 1.6 },
  { t: c[8], ...cam(XD - 0.6, -6.4, h(XD) + 2.1, XD - 0.6, -0.3, h(XD) + 1.5), des: 0.35 },
  { t: gritaT - 0.25, ...cam(xCrew(GRITA, gritaT) + 0.5, YS[GRITA] - 2.5, h(xCrew(GRITA, gritaT)) + 1.95, xCrew(GRITA, gritaT), YS[GRITA], h(xCrew(GRITA, gritaT)) + 1.85) },
  sig(voyT + 0.1, XD, YD, 2.7, 1.95, 1.75, -0.8),
  { t: c[9], ...cam(XD + 0.5, -12, h(XD + 0.5) + 3.4, XD + 1.5, 3.0, h(XD + 1.5) + 1.3), des: 0.3 },
  { t: c[10] - 0.05, ...cam(XD + 3.5, -11, h(XD + 3.5) + 3.4, XD + 4.5, 3.5, h(XD + 4.5) + 1.3), des: 0.3, glide: true },
  { t: c[10], ...cam(xF(c[10]) + 2.6, -4.8, h(xF(c[10]) + 2.6) + 1.1, xF(c[10]) + 0.2, -1.4, h(xF(c[10])) + 0.8), des: 0.8 },
  { t: pastoT - 0.1, ...cam(xF(pastoT) + 1.6, -3.6, h(xF(pastoT) + 1.6) + 0.7, xF(pastoT) + 0.4, -2.0, h(xF(pastoT)) + 0.35), foco: 2.2, des: 1.5 },
  { t: c[11], ...cam(IC.x - 2.0, YD - 9.5, h(IC.x) + 7.5, IC.x + 1.6, YD + 0.8, h(IC.x)), des: 0.3 },
  { t: comT + 0.3, ...cam(IC.x + 1.0, YD - 8.5, h(IC.x) + 8.5, IC.x + 1.8, YD + 0.8, h(IC.x)), des: 0.3, glide: true },
  sig(c[12], XI - 0.6, YD, 3.8, 1.7, 1.0, 0.3, { des: 0.4 }),
  { t: cenT, ...cam(XI + 3.5, YD - 5, h(XI + 3.5) + 1.8, XI + 2, YD, h(XI + 2) + 0.5), des: 0.5 },
  { t: c[13], ...cam(XI - 3.5, YD - 12, h(XI) + 7.0, XI - 2.0, YD + 2.0, h(XI)), des: 0.3 },
  { t: nadaT, ...cam(XI - 1.5, YD - 10.5, h(XI) + 8.0, XI - 1.0, YD + 1.5, h(XI)), des: 0.3, glide: true },
  { t: c[14], ...cam(XI + 3.0, YD - 5.0, h(XI + 3) + 1.4, XI - 1.6, YD + 1.5, h(XI) + 1.7), des: 0.35 },
  { t: PASA + 0.9, ...cam(XI + 1.6, YD - 2.8, h(XI + 1.6) + 1.0, XI + 1.3, YD, h(XI + 1.3) + 0.4), foco: 2.8, des: 1.2 },
  { t: c[15], ...cam(XI + 5, -10, h(XI + 5) + 4.5, XI + 11, 4, h(XI + 11) + 2.0), des: 0.3 },
  { t: SOLO, ...cam(RX + 0.6, -3.5, 2.3, RX, 6, 2.0), des: 0.35, cut: true },
  { t: grietaT, ...cam(RX + 0.3, -1.6, 2.1, RX, 5, 1.8), des: 0.4 },
  { t: c[16], ...cam(XI + 1.8, YD - 6.5, h(XI + 1.8) + 2.4, XI - 0.4, YD, h(XI) + 0.9), des: 0.35, cut: true },
  { t: SIENTA - 0.1, ...cam(XI + 0.9, YD - 3.4, h(XI) + 1.5, XI - 0.4, YD, h(XI) + 1.0), des: 0.5 },
  { t: vivoT - 0.1, ...cam(XI - 0.2, YD - 2.0, h(XI) + 1.25, XI - 0.4, YD, h(XI) + 1.15) },
  { t: c[17], ...cam(XI - 0.2, YD - 2.3, h(XI) + 1.3, XI - 0.4, YD, h(XI) + 1.1) },
  { t: END, ...cam(XI - 1.5, YD - 9.5, h(XI) + 6.0, XI + 1.0, YD + 1.0, h(XI) + 0.3), des: 0.3, glide: true },
]);

// ---------- carteles (grandes: 3) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('¿OTRO FUEGO?', otroT, c[1] + 0.9, 86);
grande('SIN PASTO, NO HAY FUEGO', islaT - 0.1, c[14] - 0.1, 64);
grande('MONTANA · 1949', treceT - 0.4, SOLO - 0.05, 74);
tag({ text: 'Capataz', en: () => D.punto(0, 1.95), off: [190, -160], from: c[1] + 0.25, to: c[2] - 0.2 });
tag({ text: '15 hombres', en: () => crew[6].punto(0, 1.95), off: [-120, -230], from: c[1] + 0.8, to: c[2] - 0.2 });
tag({ text: 'Viento', en: [CX + 2, 19, 7.5], off: [0, -260], from: c[2] + 0.5, to: c[3] - 0.15 });
tag({ text: 'Cima · 200 m', en: [30, 5, h(30) + 2.4], off: [-300, -180], from: cimaT, to: llamT - 0.25 });
tag({ text: 'Fuego · 50 m', en: () => mundo.localToWorld(V(xF(llamT), 3, h(xF(llamT)) + 3.0)), off: [120, -260], from: llamT + 0.05, to: c[7] - 0.1 });
tag({ text: 'Fósforo', en: () => mundo.localToWorld(manoD.clone()), off: [180, -260], from: fosT + 0.1, to: LUZ - 0.15 });
tag({ text: 'Ceniza', en: [XI + 1.4, YD - 0.6, h(XI + 1.4) + 0.1], off: [230, 200], from: cenT + 0.1, to: c[13] - 0.15 });
tag({ text: 'Grieta', en: [RX, 7.0, 3.6], off: [210, -230], from: grietaT - 0.1, to: c[16] - 0.15 });

// ---------- sonidos ----------
for (let t = 0.1; t < c[15]; t += 2.6) sfx(t, 'hiss', 0.22);
sfx(cruzT, 'puff', 0.5); sfx(cruzT + 0.5, 'hiss', 0.4);
for (let i = 0; i < 6; i++) sfx(TOOLS + 0.25 + i * 0.12, i % 2 ? 'clang' : 'thud', 0.35);
sfx(masT, 'riser', 0.4);
sfx(fosT + 0.25, 'tap', 0.6); sfx(LUZ - 0.03, 'riser_to', 0.6); sfx(LUZ, 'puff', 0.8); sfx(LUZ + 0.3, 'hiss', 0.5);
sfx(RUN + 0.1, 'step', 0.4); sfx(RUN + 0.4, 'step', 0.4); sfx(RUN + 0.7, 'step', 0.4);
sfx(TIRA + 0.45, 'thud', 0.6);
sfx(PASA - 0.03, 'riser_to', 0.9); sfx(PASA, 'boom', 0.85); sfx(PASA + 0.2, 'hiss', 0.7); sfx(PASA + 1.2, 'roll', 0.4);
sfx(SOLO + 0.4, 'roll', 0.3); sfx(SIENTA, 'puff', 0.4); sfx(vivoT, 'tap', 0.4);
k.destello(LUZ, 0.25, '#ffd98a', 0.4);
k.destello(PASA, 0.7, '#ff9a3c', 0.85); k.sacudir(PASA, 0.16, 1.1);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
let manoD = new THREE.Vector3();
const COLC = V(0, 0, 0);
function corre(P, t, x, y, cara, f, extra = {}) {
  const fase = x / 0.55 + f;
  return P.posar({ x, y, alto: h(x) + 0.05 * Math.abs(Math.sin(fase * Math.PI)), cara, piernas: piernasCaminando(fase, 0.24), brazos: extra.brazos || brazosCaminando(fase, 0.22),
    inclina: -4 + 2 * Math.sin(fase * Math.PI * 2), ladeo: 3 * Math.sin(t * 3 + f), t });
}
const SENTADO = [-1, 1].map(s => [[s * 0.14, 1.02], [s * 0.46, 0.72], [s * 0.72, 0.62]]);

function ladera(t, on) {
  gL.visible = on;
  if (!on) { D.raiz.rotation.y = 0; return; }
  const x0 = xF(t), aF = altoFuego(t);
  // pasto y suelo quemado
  for (const m of franjas) m.visible = m.userData.x + 0.6 > x0;
  const ancho = (x0 + 40) / CT; quemado.scale.x = Math.max(ancho, 0.01); quemado.position.x = (-40 / CT) + ancho / 2;
  const r = rIsla(t), r2 = x0 > IC.x + 6 ? 99 : r;
  isla.visible = islaBorde.visible = r > 0.02; isla.scale.set(Math.max(r, 0.01), Math.max(r * 0.5, 0.01), 1); islaBorde.scale.copy(isla.scale);
  const rq = Math.round(r2 * 20) / 20;
  if (rq !== islaR) { islaR = rq; for (let i = 0; i < NIS; i++) pastoIsla.setMatrixAt(i, ISLA[i].r < r2 || ISLA[i].x < x0 ? CERO : matIsla[i]); pastoIsla.instanceMatrix.needsUpdate = true; }
  // el fuego grande
  llamasF.forEach(l => llamaEn(l.m, t, x0 + l.dx, l.y, h(x0 + l.dx) - 0.1, aF * l.k * (0.85 + 0.15 * Math.sin(t * 2 + l.f)), l.f));
  llamas2.forEach(l => llamaEn(l.m, t, x0 + l.dx, l.y, h(x0 + l.dx) - 0.1, aF * 0.6 * l.k, l.f));
  brasas.forEach(b => { const x = x0 + b.dx; ver(b.m, true, x, b.y, h(x) + 0.08, 0.3 + 0.12 * Math.sin(t * 5 + b.f), 0.18, 0.6 + 0.4 * Math.sin(t * 7 + b.f)); });
  humo.forEach((s, i) => { const u = (t * 0.09 + s.f) % 1, x = x0 - 1 + 7 * u; ver(s.m, true, x, s.y, h(x) + aF * 0.8 + 9 * u, s.r * (0.6 + 1.2 * u), s.r * (0.6 + 1.2 * u), 0.75 * (1 - u * u)); });
  humoAlto.forEach(s => { const x = x0 + s.dx + 1.5 * Math.sin(t * 0.2 + s.f); ver(s.m, t < c[16] + 1, x, s.y, h(x) + s.z + 0.6 * Math.sin(t * 0.3 + s.f), s.r, s.r, 0.72 * (1 - prog(t, c[15] + 1, c[16] + 1))); });
  chispasV.forEach(s => { const u = (t * 0.35 * s.v + s.f) % 1, x = x0 + 5 * u; ver(s.m, t < c[15] + 2, x, s.y, h(x) + 0.5 + 4 * u + 0.4 * Math.sin(u * 9), 0.1, 0.1, 1 - u); });
  // el fuego chico
  const enC = t > LUZ && t < c[13] + 1;
  llamasC.forEach((l, i) => { const rr = Math.max(r, 0.25), x = IC.x + Math.cos(l.a) * rr, y = IC.y + Math.sin(l.a) * rr * 0.5, vida = popIn(t, LUZ + i * 0.03, c[13] + 1, 0.3) * (1 - 0.6 * prog(t, c[12], c[13]));
    llamaEn(l.m, t, x, y, h(x) - 0.05, enC ? (0.55 + 0.5 * prog(t, LUZ, LUZ + 2)) * vida : 0, l.f); });
  humoC.forEach((s, i) => { const u = (t * 0.25 + s.f) % 1, x = IC.x + 1.5 + 2.5 * u; ver(s.m, enC, x, IC.y + 1.5, h(x) + 1 + 4 * u, 1.2 + 2 * u, 1.2 + 2 * u, 0.55 * (1 - u)); });

  // ---- el capataz ----
  D.raiz.rotation.y = 0;
  if (t < T_STOP) {
    const caraD = t > c[4] && t < TOOLS + 0.6 ? 'enojado' : t > c[6] && t < c[7] ? 'sorpresa' : 'serio';
    corre(D, t, xD(t), YD, caraD, 0.3, { brazos: t > ordT - 0.2 && t < TOOLS + 0.5 ? mezclar(POSES.saludo, SENALA_IZQ, 0.5 + 0.5 * Math.sin(t * 9)) : null });
  } else if (t < TIRA - 0.3) {
    let br = POSES.quieto, cara = 'serio';
    if (t < fosT + 0.4) br = mezclar(POSES.quieto, ACERCA, prog(t, T_STOP + 0.2, fosT));
    else if (t < c[8]) br = ACERCA;
    else if (t < RUN) { br = mezclar(POSES.abierto, POSES.senala, 0.5 + 0.5 * Math.sin(t * 7)); cara = t > diabT ? 'triste' : 'serio'; }
    else { br = mezclar(POSES.saludo, POSES.senala, 0.5 + 0.5 * Math.sin(t * 6)); cara = 'triste'; }
    D.posar(vivo({ x: XD, y: YD, alto: h(XD) + hop(t, LUZ, 0.06, 0.3), cara, brazos: br, aplastar: settle(t, T_STOP, 0.1) }, t, 0.3));
  } else if (t < TIRA + 0.4) {
    const u = lin(t, TIRA - 0.3, TIRA + 0.3), x = lerp(XD, XI, u), fase = (x - XD) / 0.5;
    D.posar({ x, y: YD, alto: h(x), cara: 'serio', piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), t });
  } else if (t < SIENTA - 0.2) {
    const u = prog(t, TIRA + 0.3, TIRA + 0.75), bajo = t > PASA - 0.3 && t < c[15];
    D.posar({ x: XI, y: YD, alto: h(XI) + 0.32 * u + 0.012 * Math.sin(t * 3), cara: bajo ? 'triste' : 'serio', brazos: mezclar(POSES.quieto, TAPA, u), piernas: 'quieto', t,
      ladeo: 2 * Math.sin(t * 2), aplastar: 1 });
    D.raiz.rotation.y = rad(84) * u - TH * u;
  } else {
    const u = prog(t, SIENTA - 0.2, SIENTA + 0.5);
    D.posar(vivo({ x: XI, y: YD, alto: h(XI) + lerp(0.32, -0.42, u), cara: t > vivoT ? 'neutro' : 'triste', brazos: mezclar(TAPA, POSES.jarras, u), piernas: u > 0.5 ? SENTADO : 'quieto' }, t, 0.3));
    D.raiz.rotation.y = (rad(84) - TH) * (1 - u);
  }
  D.raiz.updateMatrixWorld(true);
  if (t > fosT - 0.5 && t < c[8]) manoD = manoMundo(D, ACERCA);
  // fósforo
  const fos = t > fosT + 0.15 && t < LUZ + 0.15;
  ver(fosforo, fos && t < fosT + 0.4, manoD.x, manoD.y - 0.05, manoD.z, 0.16);
  llamaEn(llamaFos, t, manoD.x, manoD.y - 0.06, manoD.z, fos && t > fosT + 0.3 ? 0.14 : 0, 1);

  // ---- la cuadrilla ----
  const vivos = t < c[14] + 1.2;
  crew.forEach((P, i) => {
    const x = xCrew(i, t), y = YS[i];
    if (!vivos || x > 33 || x < x0 - 0.5) { P.posar(oculto); herramientas[i].visible = false; return; }
    const parado = t > T_STOP + PAUSA[i] && t < RUN + i * 0.07;
    let br = null;
    if (parado) {
      let cara = 'sorpresa'; br = mezclar(POSES.quieto, ENCOGE, 0.6 + 0.3 * Math.sin(t * 3 + i));
      if (i === GRITA && t > gritaT - 0.2) { cara = 'enojado'; br = mezclar(POSES.senala, POSES.saludo, 0.5 + 0.5 * Math.sin(t * 8)); }
      P.posar(vivo({ x, y, alto: h(x) + (i === GRITA && t > gritaT ? hop(t, gritaT, 0.08, 0.3) : 0), cara, brazos: br }, t, i));
    } else {
      const susto = t > c[5] && t < c[7] ? 'sorpresa' : t > RUN ? 'sorpresa' : 'serio';
      const fase = x / 0.55 + i * 0.37;
      br = brazosCaminando(fase, 0.22); corre(P, t, x, y, i === GRITA && t > RUN ? 'enojado' : susto, i * 0.37, { brazos: br });
    }
    // herramienta en la mano o tirada en el pasto
    const hm = herramientas[i];
    if (!hm.userData.lleva) { hm.visible = false; return; }
    const tt = TOOLS + i * 0.05;
    if (t < tt) { P.raiz.updateMatrixWorld(true); const p = manoMundo(P, br || POSES.quieto); hm.visible = true; hm.position.set(p.x, p.y - 0.06, p.z - 0.4); hm.rotation.set(0, 0.35, 0); caida[i] = null; }
    else { if (!caida[i]) caida[i] = { x: xCrew(i, tt) + 0.3, y: y - 0.05 };
      const u = lin(t, tt, tt + 0.35), q = caida[i]; hm.visible = q.x > x0 - 0.3;
      hm.position.set(q.x, q.y, lerp(h(q.x) + 0.6, h(q.x) + 0.05, u * u)); hm.rotation.set(0, lerp(0.35, Math.PI / 2 - TH, u), 0); }
  });
}

function canon(t, on) {
  gC.visible = on; if (!on) return;
  fuegoLejos.forEach(l => llamaEn(l.m, t, l.x, l.y, zLejos(l.y) - 0.1, l.k * (0.9 + 0.1 * Math.sin(t * 3 + l.f)), l.f));
  humoLejos.forEach((s, i) => { const u = (t * 0.12 + s.f) % 1; ver(s.m, true, s.x + 3 * u, 25 - 10 * u, zLejos(25) + 4 + 12 * u, s.r * (0.6 + u), s.r * (0.6 + u), 0.7 * (1 - u * u)); });
  brasasC.forEach(b => { const u = clamp01((t - cruzT + 0.8 - b.d) / 1.4) ; const v = (t * 0.6 + b.f) % 1, yy = lerp(25, 10, t > cruzT - 0.8 ? u : v * 0.3);
    ver(b.m, true, b.x + 2 * u, yy, zLejos(25) + 3 - 1.5 * u + 2 * Math.sin(u * Math.PI), 0.35, 0.35, 0.9); });
  focos.forEach(f => llamaEn(f.m, t, f.x, f.y, zCerca(f.y) - 0.05, 1.8 * back(lin(t, cruzT + f.d, cruzT + f.d + 0.5)), f.f));
  viento.forEach(w => { const u = (t * 0.5 + w.f) % 1; w.m.position.set(w.x + 8 * u, w.y - 6 * u, w.z); w.m.material.opacity = 0.75 * Math.sin(u * Math.PI); w.m.rotation.z = -0.6; });
  // la cuadrilla, chiquita, en la ladera de este lado
  const base = CX + 4 + 0.6 * (t - c[2]);
  [D, ...crew.slice(0, 9)].forEach((P, i) => { const x = base - i * 0.9, y = 3.2 + (i % 3) * 0.9, fase = x / 0.5 + i;
    P.raiz.rotation.y = 0; P.posar({ x, y, alto: zCerca(y), cara: t > cruzT + 0.3 ? 'sorpresa' : 'serio', piernas: piernasCaminando(fase), brazos: t > cruzT + 0.3 ? ARRIBA : brazosCaminando(fase), t }); });
}

function rocas(t, on) {
  gR.visible = on; if (!on) return;
  humoR.forEach(s => { const u = (t * 0.12 + s.f) % 1; ver(s.m, true, s.x, 14 - 2 * u, 5 + 9 * u, s.r * (0.7 + u), s.r * (0.7 + u), 0.8 * (1 - u * u)); });
  llamasR.forEach(l => llamaEn(l.m, t, l.x, 12.5, 0.5, l.k, l.f));
  resplandor.material.color.setRGB(0.58, 0.27 + 0.03 * Math.sin(t * 5), 0.12);
  [crew[1], crew[3]].forEach((P, j) => { const t0 = SOLO + 0.1 + j * 0.9, u = lin(t, t0, t0 + 2.2), y = lerp(7.6, 3.0 - j * 0.2, u), x = RX + (u > 0.75 ? (j ? -1 : 1) * 1.1 * prog(u, 0.75, 1) : 0);
    if (t < t0 - 0.2) { P.posar(oculto); return; }
    const fase = y / 0.5; P.raiz.rotation.y = 0;
    P.posar(u < 1 ? { x, y, cara: 'sorpresa', piernas: piernasCaminando(fase), brazos: brazosCaminando(fase), t } : vivo({ x, y, cara: 'triste', brazos: TAPA }, t, j)); });
  [D, ...crew.filter((_, i) => i !== 1 && i !== 3)].forEach(P => P.posar(oculto));
}

k.run(t => {
  const x = camera.position.x;
  const enL = Math.abs(x) < 40, enC = Math.abs(x - CX) < 25, enR = Math.abs(x - RX) < 25;
  if (!enL) { D.posar(oculto); crew.forEach(P => P.posar(oculto)); herramientas.forEach(m => { m.visible = false; }); }
  ladera(t, enL); canon(t, enC); rocas(t, enR);
});
