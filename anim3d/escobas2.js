// "Su única arma era una ESCOBA… y bajaron el alquiler" (historia, @lavozdelaburo, lote lvdl-1b, rehecho de 'escobas').
// Look fondo 3D + personajes 2D (lib/look2d.js). Coordenadas de Blender: x derecha, y hacia el fondo, z arriba.
// Época: primavera de 1907, Buenos Aires. Nada moderno: sin autos, semáforos, aires ni plástico; faroles a gas.
// Decorados, lado a lado en x:
//   PATIO (0): el patio del conventillo (puertas a los dos lados, galería de hierro arriba, piletón, sogas con ropa);
//              la grúa sube por encima de las azoteas y se ven los conventillos vecinos que se suman (banderas).
//   CALLE (60): la fachada con el zaguán; la policía con la orden de desalojo, las mujeres en la puerta; después la
//               gorra en el empedrado, el arresto con la valija y la familia con sus cosas junto al carro.
//   BOCA (120): calle de casas de chapa de colores; los chicos marchan con escobas, una madre atrás.
//   ALMACÉN (-60): la analogía del pan (la flecha del pizarrón sube y baja).
import * as THREE from 'three';
import { montar, rad, POSES, mezclar } from '/lib/look2d.js';
import { rng, lerp, prog, clamp01 } from '/lib/kit.js';
import { efectos, relleno, popIn, hop, settle, vivo, camina, ARRIBA, TAPA, ENCOGE } from '/lib/look2d_kit.js';
import { kitInterior } from '/lib/look2d_interior.js';
import { kitCiudad } from '/lib/look2d_ciudad.js';

const k = await montar('escobas2');
const { L, c, at, END, sfx, tag, BIG } = k;
const { mundo, camera, caja, cil, liso, toon, plano, texto, personaje, en } = L;
const azar = rng(19), entre = (a, b) => a + (b - a) * azar(), de = l => l[Math.floor(azar() * l.length)];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const CX = 60, BX = 120, AX = -60;

// ---------- tiempos ----------
const pagarT = at('pagar'), escoba0T = at('escoba', c[0] + 1);
const subeT = at('sube', c[1]), golpeT = at('golpe', c[1]);
const rieT = at('rie', c[2]), frenaT = at('frena', c[2]);
const ituT = at('ituzaingo', c[3]), acuerdoT = at('acuerdo', c[3]);
const treintaT = at('treinta', c[4]), nadieT = at('nadie', c[4]);
const ladoT = at('lado', c[5]), semanasT = at('semanas', c[5]), decenasT = at('decenas', c[5]);
const lleganT = at('llegan', c[6]), policiaT = at('policia', c[6]);
const esperanT = at('esperan', c[7]), cacerolasT = at('cacerolas', c[7]), aguaT = at('agua', c[7]), escobas7T = at('escobas', c[7]);
const chicosT = at('chicos', c[8]), barrerT = at('barrer', c[8]);
const panT = at('pan', c[9]), unoT = at('uno', c[9]), barrioT = at('barrio', c[9]), bajaPanT = at('baja', barrioT);
const disparaT = at('dispara', c[10]), muereT = at('muere', c[10]);
const arrestosT = at('arrestos', c[11]), echanT = at('echan', c[11]);
const familiasT = at('familias', c[12]);
const aflojaT = at('afloja', c[13]), bajaT = at('baja', c[13]), cervezaT = at('cerveza', c[13]);
const diariosT = at('diarios', c[14]), huelgaT = at('huelga', c[14]);
const frenabaT = at('frenaba', c[15]), milesT = at('miles', c[15]), bajaronT = at('bajaron', c[15]);

// ---------- materiales ----------
const [revoque, adoquin, tablas, chapa, ladrillo, piedra] = await Promise.all([
  L.pbr('beige_wall_001', 0.5), L.pbr('cobblestone_01', 1.0), L.pbr('brown_planks_05', 0.8), L.pbr('corrugated_iron', 0.7),
  L.pbr('brick_wall_001', 0.6), L.pbr('cobblestone_01', 1.4, [0.82, 0.80, 0.78])]);
const pintada = cl => { const m = revoque.clone(); m.color.setRGB(...cl); return m; };
const chapaDe = cl => { const m = chapa.clone(); m.color.setRGB(...cl); return m; };
const madera = liso([0.35, 0.20, 0.10], 0.6), marco = liso([0.12, 0.11, 0.11], 0.5), hierro = liso([0.07, 0.07, 0.08], 0.45);
const techoM = liso([0.55, 0.52, 0.48], 0.9), papel = plano([0.96, 0.95, 0.90]);
const vidrio = liso([0.05, 0.07, 0.10], 0.08, [0.45, 0.62, 0.85], 0.25), gasLuz = liso([1, 0.9, 0.6], 0.3, [1.0, 0.82, 0.45], 1.8);
const rojoT = toon([0.80, 0.12, 0.10], 0.6), blancoT = toon([0.95, 0.94, 0.90], 0.8), grisT = toon([0.55, 0.56, 0.57], 0.7);
const negroT = toon([0.08, 0.08, 0.09], 0.7), pajaT = toon([0.86, 0.68, 0.30], 0.7), palo = toon([0.55, 0.36, 0.18], 0.7);
const cemento = toon([0.66, 0.65, 0.62], 0.75), pizarraM = toon([0.12, 0.20, 0.16], 0.8), maderaT = toon([0.45, 0.28, 0.14], 0.7);
const PUERTAS = [[0.22, 0.38, 0.25], [0.45, 0.28, 0.15], [0.20, 0.32, 0.55], [0.55, 0.20, 0.15], [0.30, 0.45, 0.42]].map(x => toon(x, 0.7));
const ROPA = [[0.95, 0.95, 0.92], [0.85, 0.30, 0.25], [0.30, 0.45, 0.75], [0.95, 0.80, 0.35], [0.90, 0.90, 0.85], [0.55, 0.70, 0.45], [0.85, 0.60, 0.70]].map(x => toon(x, 0.8));
await L.cargarPiezas();
const R = await relleno(L, ['casa', 'negocio', 'taller'], 21);
const I = kitInterior(L, R), K = I.K, CI = kitCiudad(L, null, 7);
const { manoMundo } = efectos(L);
const rotulo = (txt, alto, color, x, y, z, ancho, familia = 'cartel') => { const t = texto(txt, alto, color, { ancho, familia }); t.position.set(x, y, z); return t; };
/** Farol a gas de 1900: columna de hierro, farol de vidrio que brilla y sombrerete. */
function farol(x, y, z0 = 0) {
  cil(0.06, 0.25, [x, y, z0 + 0.12], hierro, 10); cil(0.04, 3.3, [x, y, z0 + 1.8], hierro, 8);
  caja([0.36, 0.36, 0.06], [x, y, z0 + 3.45], hierro); caja([0.28, 0.28, 0.45], [x, y, z0 + 3.72], gasLuz);
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) caja([0.03, 0.03, 0.5], [x + dx * 0.15, y + dy * 0.15, z0 + 3.72], hierro);
  const s = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.25, 4), hierro); s.rotation.x = Math.PI / 2; s.rotation.y = Math.PI / 4; s.position.set(x, y, z0 + 4.07); L.mundo.add(s);
}
/** Flecha plana (mira a -y) de largo l: apunta hacia arriba; rotation.y = PI la da vuelta. */
function flecha(l, ancho, mat, padre) {
  const g = new THREE.Group(); padre.add(g);
  caja([ancho * 0.45, 0.02, l * 0.62], [0, 0, -l * 0.19], mat, [0, 0, 0], g);
  const s = new THREE.Shape(); s.moveTo(-ancho / 2, 0); s.lineTo(ancho / 2, 0); s.lineTo(0, l * 0.38); s.closePath();
  const p = new THREE.Mesh(new THREE.ShapeGeometry(s), mat); p.rotation.x = Math.PI / 2; p.position.set(0, -0.012, l * 0.12); g.add(p);
  return g;
}

// ============================== PATIO ==============================
const gPa = en(new THREE.Group()); mundo.add(gPa);
const AN = 5.2, FY = 17, ZG = 3.5, TZ = 7.0, XW = AN / 2;          // ancho, pared del fondo, galería, alto, pared lateral
I.baldosas(0, AN, -4, FY, 0.65, [0.72, 0.30, 0.20], [0.86, 0.80, 0.68]);
const paredPatio = [pintada([0.95, 0.80, 0.62]), pintada([0.80, 0.88, 0.95])];
for (const s of [-1, 1]) caja([0.3, FY + 4, TZ], [s * (XW + 0.15), (FY - 4) / 2, TZ / 2], paredPatio[s > 0 ? 1 : 0]);
caja([AN + 0.6, 0.3, TZ], [0, FY + 0.15, TZ / 2], pintada([0.92, 0.86, 0.70]));
for (const s of [-1, 1]) {
  caja([0.32, FY + 4, 0.5], [s * (XW + 0.15), (FY - 4) / 2, 0.25], toon([0.45, 0.40, 0.36], 0.8));      // zócalo
  caja([0.9, FY + 4, 0.16], [s * (XW - 0.45), (FY - 4) / 2, ZG], maderaT);                               // piso de la galería
  caja([0.06, FY + 4, 0.06], [s * (XW - 0.9), (FY - 4) / 2, ZG + 1.05], hierro);                          // pasamanos
  caja([0.05, FY + 4, 0.05], [s * (XW - 0.9), (FY - 4) / 2, ZG + 0.2], hierro);
  for (let y = -3.9; y < FY; y += 0.22) caja([0.025, 0.025, 0.85], [s * (XW - 0.9), y, ZG + 0.62], hierro);
  for (let y = -1.2; y < FY; y += 2.8) cil(0.045, ZG, [s * (XW - 0.88), y, ZG / 2], hierro, 8);          // columnitas
  // puertas de las piezas: abajo y en la galería, con la banderola de vidrio y el número
  for (let i = 0; i < 7; i++) {
    const y = -0.3 + i * 2.8, m = PUERTAS[(i * 2 + (s > 0 ? 1 : 0)) % PUERTAS.length];
    for (const z0 of [0, ZG + 0.08]) {
      caja([0.08, 1.35, 2.75], [s * (XW - 0.02), y, z0 + 1.38], marco); caja([0.06, 1.15, 2.2], [s * (XW - 0.06), y, z0 + 1.1], m);
      caja([0.05, 1.15, 0.42], [s * (XW - 0.06), y, z0 + 2.48], vidrio); caja([0.07, 0.04, 0.42], [s * (XW - 0.07), y, z0 + 2.48], marco);
      cil(0.04, 0.05, [s * (XW - 0.1), y + 0.4 * s, z0 + 1.05], grisT, 8);
    }
    caja([0.03, 0.22, 0.16], [s * (XW - 0.04), y + 0.85, 1.9], blancoT);
    const n = rotulo(String(i * 2 + (s > 0 ? 2 : 1)), 0.11, '#1e2a5a', s * (XW - 0.06), y + 0.85, 1.9, 0.18); n.rotation.z = s * rad(-90);
  }
  caja([0.9, FY + 4, 0.14], [s * (XW - 0.45), (FY - 4) / 2, TZ - 0.07], techoM);                       // alero arriba
}
// cornisa y azoteas (se ven cuando sube la grúa)
for (const s of [-1, 1]) { caja([4.6, FY + 4.4, 0.3], [s * (XW + 2.3), (FY - 4) / 2, TZ + 0.15], toon([0.70, 0.62, 0.55], 0.8)); caja([0.3, FY + 4.4, 0.6], [s * (XW + 0.15), (FY - 4) / 2, TZ + 0.3], toon([0.85, 0.80, 0.70], 0.8)); }
// el fondo: puerta de la letrina/cocina común, ventana, farol de pared, una parra
caja([1.5, 0.1, 2.7], [-1.2, FY - 0.03, 1.35], marco); caja([1.3, 0.08, 2.5], [-1.2, FY - 0.06, 1.25], PUERTAS[0]);
I.ventanaY(1.2, FY - 0.01, 1.9, 1.1, 1.3); I.ventanaY(-1.2, FY - 0.01, ZG + 1.6, 1.1, 1.3); I.ventanaY(1.2, FY - 0.01, ZG + 1.6, 1.1, 1.3);
caja([AN, 0.9, 0.16], [0, FY - 0.45, ZG], maderaT);
for (let x = -XW + 0.1; x < XW; x += 0.22) caja([0.025, 0.025, 0.85], [x, FY - 0.9, ZG + 0.62], hierro);
caja([AN, 0.06, 0.06], [0, FY - 0.9, ZG + 1.05], hierro);
const hojaV = [[0.25, 0.55, 0.15], [0.35, 0.62, 0.20], [0.20, 0.45, 0.12]].map(x => toon(x, 0.7));
cil(0.07, ZG, [2.2, FY - 0.3, ZG / 2], palo, 8);
for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(entre(0.25, 0.45), 1), de(hojaV)); b.position.set(entre(-2.4, 2.4), FY - entre(0.3, 1.0), ZG + entre(-0.1, 0.25)); b.castShadow = true; gPa.add(b); }
// piletón de lavar (cemento) con canilla, tabla y ropa en remojo, a la izquierda
caja([0.75, 2.6, 0.95], [-1.75, 9.0, 0.475], cemento); caja([0.55, 2.4, 0.04], [-1.75, 9.0, 0.93], toon([0.35, 0.55, 0.62], 0.5));
cil(0.03, 0.5, [-2.3, 8.2, 1.2], grisT, 8); caja([0.3, 0.04, 0.04], [-2.15, 8.2, 1.42], grisT);
caja([0.5, 0.6, 0.04], [-1.7, 9.6, 0.98], maderaT, [rad(-12), 0, 0]);
R.poner('wooden_bucket_01', [-1.85, 11.0, 0], 0.4); R.poner('Barrel_01', [2.0, 11.8, 0], 0.3); R.poner('wooden_crate_01', [1.95, 13.3, 0], 0.4);
R.poner('potted_plant_02', [-2.0, 1.2, 0], 0); R.poner('potted_plant_01', [2.1, 7.0, 0], 0); R.poner('potted_plant_02', [-2.05, 14.6, 0], 0);
R.poner('wooden_bucket_01', [2.1, 2.3, 0], 1.1);
farol(-1.9, 15.6, 0);
// sogas con ropa colgada de baranda a baranda
const sogaM = toon([0.85, 0.80, 0.65], 0.7);
for (const y of [4.6, 12.2, 14.8]) {
  const p = L.cable([-XW + 0.9, y, ZG + 1.05], [XW - 0.9, y + entre(-0.3, 0.3), ZG + 1.05], 0.25, 0.012, sogaM);
  for (let u = 0.12; u < 0.9; u += entre(0.14, 0.22)) { const q = p(u), w = entre(0.35, 0.6), h = entre(0.4, 0.75); caja([w, 0.02, h], [q.x, q.y, q.z - h / 2 - 0.02], de(ROPA), [0, 0, entre(-0.15, 0.15)]); }
}
R.suelo([-XW + 0.2, -3.5, XW - 0.2, FY - 0.5], { hojas: 0.4, papeles: 0.03, piedras: 0.5 });
// el pizarrón del casero, sobre un caballete: "ALQUILER" y la flecha
const pizarra = new THREE.Group(); pizarra.position.set(1.45, 5.7, 0); gPa.add(pizarra);
for (const s of [-1, 1]) caja([0.05, 0.05, 2.1], [s * 0.45, 0.1, 1.05], madera, [0, s * 0.07, 0], pizarra);
caja([1.15, 0.05, 0.95], [0, 0, 1.6], madera, [0, 0, 0], pizarra); caja([1.05, 0.06, 0.85], [0, -0.01, 1.6], pizarraM, [0, 0, 0], pizarra);
texto('ALQUILER', 0.16, '#f4f1e4', { padre: pizarra, ancho: 0.9, familia: 'mano' }).position.set(0, -0.05, 1.9);
const flechaP = flecha(0.5, 0.36, toon([0.92, 0.20, 0.15], 0.7), pizarra); flechaP.position.set(0, -0.05, 1.5);
const firmaP = caja([0.42, 0.02, 0.3], [0.28, -0.07, 1.42], papel, [0, 0, 0.1], pizarra);
// el cartel "NO PAGAMOS" (una sábana pintada) que se cuelga de la galería
const sabana = new THREE.Group(); sabana.position.set(0, 9.6, TZ - 0.9); gPa.add(sabana);
for (const s of [-1, 1]) L.cable([s * (XW - 0.9), 9.6, TZ - 0.85], [s * 1.45, 9.6, TZ - 0.9], 0.05, 0.012, toon([0.85, 0.80, 0.65], 0.7));
caja([2.9, 0.03, 0.95], [0, 0, -0.5], blancoT, [0, 0, 0], sabana);
texto('NO PAGAMOS', 0.36, '#b31d17', { padre: sabana, ancho: 2.6, familia: 'mano' }).position.set(0, -0.03, -0.5);
// el barril del festejo (aparece al final)
const barril = R.poner('Barrel_01', [-0.15, 6.3, 0], 0.2);
// la ciudad de conventillos (vista desde la grúa): manzanas con su patio y banderas que se suman
const banderas = [];
const BLOQ = [[-0.7, 0.6, 0.7], [0.95, 0.85, 0.75], [0.85, 0.75, 0.62], [0.78, 0.85, 0.92], [0.95, 0.78, 0.70]];
for (let fy = 0; fy < 6; fy++) for (let fx = -3; fx <= 3; fx++) {
  if (fy === 0 && Math.abs(fx) < 1) continue;
  const x = fx * 9.5 + entre(-0.6, 0.6), y = (fy === 0 ? 6 : FY + 6 + (fy - 1) * 10.5) + entre(-0.5, 0.5);
  if (fy === 0 && Math.abs(fx) === 1) continue;                                                       // los costados del propio patio
  const h = entre(6.5, 8.5), w = 8.2, d = 9;
  caja([w, d, h], [x, y, h / 2], pintada(de(BLOQ.slice(1))));
  caja([2.2, d - 1.4, 0.06], [x, y, h + 0.02], toon([0.20, 0.17, 0.15], 0.8));                         // el patio, oscuro
  for (const s of [-1, 1]) caja([w, 0.25, 0.5], [x, y + s * (d / 2 - 0.12), h + 0.25], toon([0.85, 0.80, 0.70], 0.8));
  if (azar() < 0.5) caja([0.7, 0.7, 1.2], [x + entre(-3, 3), y + entre(-3, 3), h + 0.6], ladrillo);        // chimenea
  const g = new THREE.Group(); g.position.set(x + entre(-2.5, 2.5), y + entre(-2, 2), h); gPa.add(g);
  cil(0.08, 4.2, [0, 0, 2.1], palo, 6, g);
  caja([2.6, 0.05, 1.6], [1.32, 0, 3.3], azar() < 0.4 ? blancoT : rojoT, [0, 0, 0], g);
  banderas.push({ g, d: Math.hypot(x, y - 4) });
}
banderas.sort((a, b) => a.d - b.d);

// ============================== CALLE ==============================
const gCa = en(new THREE.Group()); mundo.add(gCa);
const YP = 6.2, ZV = 0.15;
caja([40, 14, 0.2], [CX, -1, -0.1], adoquin); caja([40, YP - 2.8, 0.25], [CX, (YP + 2.8) / 2, 0.025], piedra);
caja([40, 0.18, 0.28], [CX, 2.85, 0.04], toon([0.55, 0.53, 0.50], 0.8));
const revoques = [[0.95, 0.82, 0.62], [0.80, 0.86, 0.95], [0.95, 0.76, 0.72], [0.86, 0.95, 0.80], [0.92, 0.90, 0.84]].map(pintada);
CI.fachada({ yp: YP, cara: 0, u0: CX - 18, u1: CX + 18, mats: revoques, alto: [8.5, 11], ancho: [6, 8], incendio: 0, propio: [[CX - 18, CX + 18]] });
const fCa = { xp: 0, yp: YP, cara: 0, z: ZV, mold: liso([0.92, 0.88, 0.80], 0.8) };
for (const u of [-6.8, -3.6, 3.6, 6.8, -10.2, 10.2]) CI.ventana(fCa, CX + u, ZV + 1.55 * K, 1.0 * K, 1.4 * K, { planta: true });
// el zaguán del conventillo: puerta doble alta con banderola, escalón y número
caja([2.5, 0.12, 3.75], [CX, YP - 0.06, ZV + 1.87], marco);
const hojas = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(CX + s * 1.08, YP - 0.14, ZV); gCa.add(g);
  caja([1.06, 0.07, 2.9], [-s * 0.53, 0, 1.45], PUERTAS[0], [0, 0, 0], g); caja([0.8, 0.08, 1.0], [-s * 0.53, -0.01, 2.0], toon([0.16, 0.28, 0.18], 0.7), [0, 0, 0], g);
  caja([0.8, 0.08, 0.9], [-s * 0.53, -0.01, 0.75], toon([0.16, 0.28, 0.18], 0.7), [0, 0, 0], g); return g; });
caja([2.15, 0.06, 0.6], [CX, YP - 0.12, ZV + 3.3], vidrio); caja([2.6, 0.5, 0.15], [CX, YP - 0.3, ZV + 0.08], cemento);
caja([0.6, 0.03, 0.26], [CX + 1.7, YP - 0.08, ZV + 2.5], blancoT); rotulo('279', 0.17, '#1e2a5a', CX + 1.7, YP - 0.1, ZV + 2.5, 0.5);
for (const x of [-8.8, 5.3, -14, 14]) farol(CX + x, 3.25, ZV);
R.poner('wooden_crate_02', [CX - 8.0, 5.4, ZV], 0.4); R.poner('Barrel_01', [CX + 8.5, 5.5, ZV], 0.2);
R.suelo([CX - 14, -6, CX + 14, 2.75], { hojas: 0.5, papeles: 0.05, piedras: 0.6 }); R.suelo([CX - 14, 2.95, CX + 14, YP - 0.3], { z: ZV, hojas: 1.0, papeles: 0.06, piedras: 0.3 });
// el carro (de la época: dos ruedas grandes y varas) con las cosas de una familia desalojada
const carro = new THREE.Group(); carro.position.set(CX + 6.2, 1.6, 0); gCa.add(carro);
caja([2.8, 1.5, 0.12], [0, 0, 1.0], maderaT, [0, 0, 0], carro);
for (const s of [-1, 1]) { caja([2.8, 0.08, 0.4], [0, s * 0.73, 1.25], maderaT, [0, 0, 0], carro); caja([2.4, 0.07, 0.07], [-2.4, s * 0.55, 0.95], palo, [0, rad(-6), 0], carro);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 22), negroT); r.rotation.x = Math.PI / 2; r.position.set(0.2, s * 0.85, 0.66); carro.add(r);
  for (let i = 0; i < 6; i++) caja([1.2, 0.04, 0.04], [0.2, s * 0.85, 0.66], palo, [0, i * Math.PI / 6, 0], carro); }
caja([2.2, 1.2, 0.3], [0.1, 0, 1.25], toon([0.90, 0.88, 0.80], 0.85), [0, 0, 0], carro);                  // colchón
for (let i = 0; i < 5; i++) caja([0.06, 1.2, 0.31], [-0.8 + i * 0.4, 0, 1.25], toon([0.35, 0.45, 0.70], 0.8), [0, 0, 0], carro);
caja([0.9, 0.6, 0.55], [0.6, 0.1, 1.68], toon([0.40, 0.24, 0.12], 0.7), [0, 0, 0], carro);                // baúl
// bultos en la vereda
const silla = I.silla(CX + 4.0, 5.3, rad(-20), maderaT);
R.poner('wooden_crate_01', [CX + 1.9, 5.6, ZV], 0.3); caja([0.8, 0.6, 0.5], [CX + 3.4, 5.6, ZV + 0.25], toon([0.62, 0.20, 0.15], 0.75));   // atado de ropa
const atado = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), toon([0.85, 0.80, 0.60], 0.8)); atado.position.set(CX + 3.4, 5.6, ZV + 0.75); atado.scale.z = 0.75; gCa.add(atado);
// la gorra en el empedrado
const gorra = new THREE.Group(); gorra.position.set(CX - 0.9, 1.6, 0.02); gorra.scale.setScalar(1.5); gCa.add(gorra);
cil(0.2, 0.08, [0, 0, 0.04], toon([0.18, 0.16, 0.15], 0.7), 18, gorra).rotation.x = 0; caja([0.22, 0.18, 0.02], [0, -0.22, 0.02], toon([0.15, 0.13, 0.12], 0.7), [0, 0, 0], gorra);

// ============================== LA BOCA ==============================
const gBo = en(new THREE.Group()); mundo.add(gBo);
const YB = 8.5;
caja([30, 22, 0.2], [BX, 4, -0.1], adoquin);
caja([30, 1.6, 0.3], [BX, YB - 0.8, 0.05], tablas);                                                       // vereda de tablas
const COLB = [[0.85, 0.20, 0.15], [0.15, 0.40, 0.75], [0.95, 0.75, 0.15], [0.20, 0.60, 0.35], [0.95, 0.95, 0.90], [0.85, 0.45, 0.20]];
function casaChapa(x, w, h, cl, cl2) {
  caja([w, 5, h], [x, YB + 2.5, h / 2], chapaDe(cl));
  const tc = caja([w + 0.5, 5.6, 0.12], [x, YB + 2.5, h + 0.5], chapaDe([0.6, 0.6, 0.62])); tc.rotation.x = rad(-12);
  caja([1.1, 0.08, 2.6], [x - w * 0.22, YB - 0.04, 1.6], toon(cl2, 0.7)); caja([1.25, 0.1, 2.75], [x - w * 0.22, YB - 0.02, 1.62], marco);
  caja([0.9, 0.08, 1.0], [x + w * 0.22, YB - 0.04, 2.0], vidrio); for (const s of [-1, 1]) caja([0.45, 0.08, 1.05], [x + w * 0.22 + s * 0.7, YB - 0.06, 2.0], toon(cl2, 0.7));
  if (h > 5) { caja([w * 0.8, 0.9, 0.12], [x, YB - 0.45, 3.35], maderaT); for (let u = -w * 0.4; u <= w * 0.4; u += 0.25) caja([0.04, 0.04, 0.9], [x + u, YB - 0.88, 3.85], toon(cl2, 0.7));
    caja([w * 0.8, 0.06, 0.06], [x, YB - 0.88, 4.3], toon(cl2, 0.7)); caja([0.9, 0.08, 1.3], [x, YB - 0.04, 4.4], vidrio); caja([1.05, 0.1, 1.45], [x, YB - 0.02, 4.4], marco); }
}
let xb = BX - 14;
for (let i = 0; xb < BX + 14; i++) { const w = entre(3.8, 5.2); casaChapa(xb + w / 2, w, i % 2 ? 6.2 : 4.6, COLB[i % COLB.length], COLB[(i + 3) % COLB.length]); xb += w + 0.15; }
for (const s of [-1, 1]) for (let y = -2; y < YB; y += 4.4) {                                               // casas de los costados (cara a la calle)
  const cl = COLB[Math.floor(entre(0, COLB.length))]; caja([5, 4.2, 5.4], [BX + s * 6.6, y + 2.2, 2.7], chapaDe(cl));
  caja([0.08, 1.0, 2.5], [BX + s * 4.08, y + 2.2, 1.45], toon(COLB[(Math.floor(y) + 9) % COLB.length], 0.7)); }
for (const x of [-9, -2, 6]) { cil(0.12, 14, [BX + x, YB + 12, 7], palo, 8); caja([4, 0.08, 0.08], [BX + x, YB + 12, 11], palo); }   // mástiles del Riachuelo
farol(BX - 3.3, 6.9, 0.2); farol(BX + 3.4, 6.9, 0.2);
R.poner('Barrel_01', [BX - 3.0, YB - 1.0, 0.2], 0.4); R.poner('wooden_crate_02', [BX + 2.8, YB - 1.0, 0.2], 0.3);
R.suelo([BX - 4, -4, BX + 4, YB - 1.6], { hojas: 0.6, papeles: 0.06, piedras: 1.0 });
for (const y of [3, 6.5]) { const p = L.cable([BX - 4.1, y, 4.2], [BX + 4.1, y + 0.4, 4.4], 0.4, 0.012, sogaM);
  for (let u = 0.15; u < 0.88; u += entre(0.16, 0.24)) { const q = p(u), h = entre(0.4, 0.7); caja([entre(0.35, 0.55), 0.02, h], [q.x, q.y, q.z - h / 2], de(ROPA)); } }

// ============================== ALMACÉN ==============================
const gAl = en(new THREE.Group()); mundo.add(gAl);
const FA = 5.6;
caja([8, 10, 0.2], [AX, 1, -0.1], tablas); I.cuarto(AX, 7.4, FA, 3.9, pintada([0.95, 0.88, 0.70]), tablas);
I.franja(AX, 7.4, FA, 1.2, toon([0.30, 0.42, 0.32], 0.75));
for (const z of [1.55, 2.3, 3.05]) { I.estante(AX - 1.6, FA - 0.2, z, 2.4, z > 2 ? 'frascos' : 'botellas'); I.estante(AX + 1.9, FA - 0.2, z, 2.0, 'frascos'); }
caja([4.4, 0.9, 1.2], [AX - 0.2, 3.9, 0.6], maderaT); caja([4.6, 1.0, 0.07], [AX - 0.2, 3.9, 1.23], madera);   // mostrador
for (let i = 0; i < 5; i++) caja([0.75, 0.03, 0.85], [AX - 1.95 + i * 0.88, 3.43, 0.6], toon([0.38, 0.23, 0.11], 0.7));
const canasta = cil(0.42, 0.22, [AX - 1.35, 3.8, 1.37], pajaT, 16);
for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), toon([0.88, 0.62, 0.30], 0.75)); p.scale.set(1.5, 0.8, 0.6); p.position.set(AX - 1.35 + entre(-0.22, 0.22), 3.8 + entre(-0.15, 0.15), 1.52 + (i > 3 ? 0.1 : 0)); p.rotation.z = entre(0, 3); gAl.add(p); }
R.poner('Barrel_01', [AX + 2.9, 4.6, 0], 0.2); R.poner('wooden_crate_01', [AX - 3.0, 4.8, 0], 0.3);
for (const [x, y] of [[AX + 2.6, 2.6], [AX - 3.0, 3.2]]) { const b = cil(0.32, 0.8, [x, y, 0.4], toon([0.85, 0.78, 0.60], 0.8), 12); b.scale.set(1, 0.85, 1); }   // bolsas de harina
R.sobre('negocio', [AX + 0.9, 3.9, 1.27], 1.6, 0, { prob: 0.8 });
// pizarrón "PAN" con la flecha
const piz = new THREE.Group(); piz.position.set(AX + 0.25, FA - 0.06, 3.15); gAl.add(piz);
caja([1.3, 0.05, 1.0], [0, 0, 0], madera, [0, 0, 0], piz); caja([1.2, 0.06, 0.9], [0, -0.01, 0], pizarraM, [0, 0, 0], piz);
texto('PAN', 0.26, '#f4f1e4', { padre: piz, ancho: 0.6, familia: 'mano' }).position.set(-0.28, -0.05, 0.05);
const flechaA = flecha(0.62, 0.42, toon([0.92, 0.20, 0.15], 0.7), piz); flechaA.position.set(0.32, -0.05, 0);
for (const x of [-1.2, 2.3]) { cil(0.015, 0.8, [AX + x, 3.0, 3.5], hierro, 6); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), gasLuz); b.position.set(AX + x, 3.0, 3.0); gAl.add(b);
  const p = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.22, 16, 1, true), toon([0.25, 0.35, 0.30], 0.7)); p.rotation.x = Math.PI / 2; p.position.set(AX + x, 3.0, 3.18); p.material.side = THREE.DoubleSide; gAl.add(p); }
for (let i = 0; i < 5; i++) { const sx = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.55, 10), toon([0.55, 0.18, 0.12], 0.7)); sx.position.set(AX - 2.9 + i * 0.22, 4.6, 3.2 - (i % 2) * 0.1); sx.rotation.x = Math.PI / 2; gAl.add(sx); }
cil(0.01, 0.3, [AX - 2.46, 4.6, 3.6], hierro, 4); caja([1.2, 0.03, 0.03], [AX - 2.46, 4.6, 3.5], hierro);
R.poner('wall_clock', [AX - 0.9, FA - 0.05, 3.3], 0, { centro: true });
I.luces(gAl, AX, 1.2, 2.7, 16, FA);
en(null);
CI.listo();

// ============================== personajes ==============================
const OBR = { manos: 'mano', calzado: 'bota' }, FIN = { manos: 'mano_clara', calzado: 'zapato' };
const M1 = personaje({ ...FIN, ropa: 'blusa_falda', sombrero: 'panuelo_rojo' });                    // la vecina de la escoba
const M2 = personaje({ ...FIN, ropa: 'blusa_falda_marron', sombrero: 'pelo_rodete_marron' });       // la de la cacerola
const M3 = personaje({ ...FIN, ropa: 'vestido_delantal', sombrero: 'pelo_rodete_gris' });           // la del balde
const H1 = personaje({ ...OBR, ropa: 'chaleco', sombrero: 'boina', extras: ['bigote'] });          // vecino del cartel
const H2 = personaje({ ...OBR, ropa: 'chaleco_marron', sombrero: 'gorra_marron' });                 // vecino (el arrestado)
const CA = personaje({ ...FIN, ropa: 'traje', sombrero: 'galera', extras: ['bigote'] });            // el casero
const P1 = personaje({ ...OBR, ropa: 'policia', sombrero: 'kepi', extras: ['bigote'] });            // vigilantes
const P2 = personaje({ ...OBR, ropa: 'policia', sombrero: 'kepi' });
const AL = personaje({ ...FIN, ropa: 'camisa', sombrero: 'pelo_gris', extras: ['bigote'] });        // el almacenero
const N1 = personaje({ ...OBR, ropa: 'chaleco', sombrero: 'boina', escala: 0.5 });                  // chicos
const N2 = personaje({ ...OBR, ropa: 'blusa_falda', sombrero: 'pelo_rodete_marron', escala: 0.5 });
const N3 = personaje({ ...OBR, ropa: 'camisa', sombrero: 'gorra_gris', escala: 0.5 });
const N4 = personaje({ ...OBR, ropa: 'chaleco_marron', sombrero: 'pelo_negro', escala: 0.5 });
const TODOS = [M1, M2, M3, H1, H2, CA, P1, P2, AL, N1, N2, N3, N4];

// poses (puntos del cuerpo: x, z)
const brazoD = d => [POSES.quieto[0], d], brazoI = i => [i, POSES.quieto[1]];
const E_ABAJO = brazoD([[0.27, 1.02], [0.48, 0.72], [0.52, 0.74]]);
const E_ARRIBA = brazoD([[0.27, 1.02], [0.62, 1.30], [0.60, 1.72]]);
const E_FESTEJO = [ARRIBA[0], [[0.27, 1.02], [0.62, 1.30], [0.60, 1.72]]];
const E_GUARDIA = [[[-0.27, 1.02], [-0.52, 0.80], [-0.46, 1.02]], [[0.27, 1.02], [0.52, 0.80], [0.46, 1.02]]];
const CACEROLA = u => [[[-0.27, 1.02], [-0.58, 1.0 + 0.06 * u], [-0.50, 1.30 + 0.12 * u]], [[0.27, 1.02], [0.55, 0.98], [0.42, 1.22 - 0.1 * u]]];
const BALDE = [[[-0.27, 1.02], [-0.46, 0.64], [-0.44, 0.42]], POSES.quieto[1]];
const PAPEL = brazoD([[0.27, 1.02], [0.56, 0.92], [0.74, 1.08]]);
const LIBRO = brazoI([[-0.27, 1.02], [-0.50, 0.80], [-0.42, 0.95]]);
const LEE = [[[-0.27, 1.02], [-0.48, 0.82], [-0.30, 1.02]], [[0.27, 1.02], [0.48, 0.82], [0.30, 1.02]]];
const BRINDIS = brazoD([[0.27, 1.02], [0.62, 1.18], [0.56, 1.50]]);
const ESCRIBE = brazoD([[0.27, 1.02], [0.58, 1.00], [0.80, 1.18]]);
const PT = p => typeof p === "string" ? POSES[p] : p;
const manoIzq = (P, p) => { const pts = PT(p); return mundo.worldToLocal(P.cuerpo.localToWorld(V(pts[0][2][0], -0.03, pts[0][2][1]))); };
const manoDer = (P, p) => manoMundo(P, PT(p));

// utilería que va en las manos
const utileria = [];
const util = g => { mundo.add(g); g.visible = false; utileria.push(g); return g; };
const escobas = Array.from({ length: 9 }, () => { const g = util(new THREE.Group());
  cil(0.03, 1.75, [0, 0, -0.42], palo, 8, g);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.11, 0.55, 12, 1).rotateX(Math.PI / 2), pajaT); h.scale.y = 0.4; h.position.z = -1.55; h.castShadow = true; g.add(h);
  caja([0.24, 0.1, 0.07], [0, 0, -1.3], rojoT, [0, 0, 0], g); return g; });
let nEsc = 0;
/** Escoba en la mano derecha de P. modo: 'abajo' (paja al piso), 'arriba' (paja arriba), 'guardia' (cruzada, de traba). */
function escoba(P, pose, modo, t, f = 0) {
  if (!P.raiz.visible || nEsc >= escobas.length) return; const g = escobas[nEsc++]; g.visible = true;
  const m = manoDer(P, pose); g.position.copy(m); const e = P.raiz.scale.x / 0.85; g.scale.setScalar(e);
  g.rotation.set(0, 0, P.raiz.rotation.z);
  if (modo === 'abajo') g.rotation.y = 0.12 + 0.05 * Math.sin(t * 2 + f);
  else if (modo === 'barre') g.rotation.y = 0.25 + 0.35 * Math.sin(t * 7 + f);
  else if (modo === 'arriba') g.rotation.y = Math.PI - 0.15 + 0.18 * Math.sin(t * 5 + f);
  else { const l = manoIzq(P, pose); g.position.lerp(l, 0.5); g.rotation.y = -Math.PI / 2 + 0.06 * Math.sin(t * 6 + f); g.position.x += 0.35 * e; }
}
const cacerola = util(new THREE.Group()); cil(0.16, 0.14, [0, 0, -0.07], grisT, 16, cacerola); caja([0.24, 0.03, 0.03], [0.2, 0, -0.02], negroT, [0, 0, 0], cacerola);
const cuchara = util(new THREE.Group()); caja([0.03, 0.03, 0.4], [0, 0, 0.12], palo, [0, 0, 0], cuchara);
const balde = util(new THREE.Group()); cil(0.17, 0.32, [0, 0, -0.22], maderaT, 14, balde); cil(0.15, 0.02, [0, 0, -0.07], toon([0.35, 0.60, 0.85], 0.5), 14, balde);
const cartel30 = util(new THREE.Group()); cil(0.025, 1.4, [0, 0, 0.4], palo, 8, cartel30); caja([0.95, 0.04, 0.58], [0, 0, 1.25], blancoT, [0, 0, 0], cartel30);
texto('-30 %', 0.34, '#b31d17', { padre: cartel30, ancho: 0.8, familia: 'mano' }).position.set(0, -0.03, 1.25);
const orden = util(new THREE.Group()); caja([0.5, 0.012, 0.66], [0, 0, 0.2], papel, [0, 0, 0], orden);
texto('DESALOJO', 0.08, '#1a1a1a', { padre: orden, ancho: 0.44 }).position.set(0, -0.01, 0.42);
for (const z of [0.3, 0.24, 0.18, 0.12, 0.06]) caja([0.38, 0.01, 0.012], [0, -0.01, z], plano([0.4, 0.4, 0.42]), [0, 0, 0], orden);
const valija = util(new THREE.Group()); caja([0.6, 0.2, 0.42], [0, 0, -0.26], toon([0.45, 0.26, 0.12], 0.7), [0, 0, 0], valija); caja([0.16, 0.04, 0.05], [0, 0, -0.03], negroT, [0, 0, 0], valija);
const libro = util(new THREE.Group()); caja([0.32, 0.07, 0.42], [0, 0, 0], toon([0.45, 0.10, 0.10], 0.7), [0, 0, 0], libro);
const jarras = [0, 1, 2].map(() => { const g = util(new THREE.Group()); cil(0.07, 0.2, [0, 0, 0.08], toon([0.95, 0.72, 0.15], 0.6), 10, g); cil(0.075, 0.05, [0, 0, 0.2], blancoT, 10, g); return g; });
const diario = util(new THREE.Group()); caja([0.95, 0.015, 0.66], [0, 0, 0], papel, [0, 0, 0], diario);
texto('LA HUELGA', 0.11, '#151515', { ancho: 0.85, padre: diario }).position.set(0, -0.012, 0.2);
texto('DE LAS ESCOBAS', 0.1, '#151515', { ancho: 0.85, padre: diario }).position.set(0, -0.012, 0.06);
for (const z of [-0.08, -0.14, -0.2, -0.26]) for (const x of [-0.23, 0.23]) caja([0.4, 0.01, 0.015], [x, -0.012, z], plano([0.4, 0.4, 0.42]), [0, 0, 0], diario);
const enMano = (g, P, pose, dz = 0, izq = false) => { if (!P.raiz.visible) return; const m = izq ? manoIzq(P, pose) : manoDer(P, pose); g.visible = true; g.position.set(m.x, m.y - 0.02, m.z + dz); g.rotation.set(0, 0, P.raiz.rotation.z); };

// ---------- cámara ----------
k.shots([
  // gancho: el patio, las vecinas con la escoba frente al casero
  { t: 0, pos: [1.0, -1.6, 2.05], look: [0.1, 4.2, 1.55], des: 0.35 },
  { t: c[1], pos: [-0.2, -3.2, 2.3], look: [0.3, 5.0, 1.8], des: 0.35, glide: true },
  { t: golpeT, pos: [1.5, 1.8, 2.15], look: [1.4, 5.7, 1.75], des: 0.45, glide: true },
  { t: c[3] - 0.1, pos: [1.45, 1.5, 2.1], look: [1.2, 4.6, 1.85], des: 0.4, glide: true },
  // el patio se pone de acuerdo
  { t: acuerdoT, pos: [0.0, -3.6, 2.5], look: [0.0, 4.8, 1.6], des: 0.35, glide: true },
  { t: nadieT - 0.2, pos: [-0.3, -1.9, 2.25], look: [-0.2, 4.4, 1.9], des: 0.35, glide: true },
  { t: c[5], pos: [0.0, -1.8, 2.4], look: [0.0, 7.0, 3.3], des: 0.35, glide: true },
  // la grúa sube por encima de las azoteas
  { t: decenasT, pos: [0.0, 1.0, 12.0], look: [0.0, 24.0, 2.0], des: 0.25, glide: true },
  { t: c[6] - 0.05, pos: [0.0, 3.0, 19.0], look: [0.0, 38.0, 2.0], des: 0.25, glide: true },
  // la calle: llega la policía; las mujeres en la puerta
  { t: c[6], pos: [CX - 1.3, -3.6, 2.2], look: [CX - 0.9, 5.0, 1.7], cut: true, des: 0.35 },
  { t: c[7], pos: [CX - 0.6, -2.4, 2.2], look: [CX - 0.4, 5.0, 1.75], des: 0.35, glide: true },
  { t: c[8] - 0.05, pos: [CX - 0.7, -2.3, 2.15], look: [CX - 0.5, 5.2, 1.85], des: 0.4, glide: true },
  // La Boca: los chicos marchan hacia la cámara
  { t: c[8], pos: [BX + 0.2, -0.6, 1.75], look: [BX, 6.0, 1.15], cut: true, des: 0.35 },
  { t: c[9] - 0.05, pos: [BX - 0.2, -2.4, 1.9], look: [BX, 4.0, 1.05], des: 0.35, glide: true },
  // el almacén
  { t: c[9], pos: [AX - 0.3, -2.5, 2.1], look: [AX - 0.1, 4.0, 1.75], cut: true, des: 0.35 },
  { t: barrioT, pos: [AX + 0.1, -1.9, 2.1], look: [AX + 0.2, 4.0, 1.85], des: 0.35, glide: true },
  { t: c[10] - 0.05, pos: [AX + 0.9, 0.6, 2.45], look: [AX + 0.9, FA, 2.55], des: 0.45, glide: true },
  // la calle otra vez: el disparo (fuera de cuadro), la gorra, el arresto, la familia
  { t: c[10], pos: [CX - 0.4, -2.8, 2.3], look: [CX - 0.3, 4.6, 1.6], cut: true, des: 0.35 },
  { t: muereT + 0.3, pos: [CX - 0.7, -2.7, 1.55], look: [CX - 0.7, 3.5, 1.1], des: 0.45, glide: true },
  { t: c[11] + 0.3, pos: [CX - 3.4, -2.0, 2.1], look: [CX - 3.8, 4.6, 1.6], des: 0.35, glide: true },
  { t: c[12] - 0.1, pos: [CX - 4.0, -2.2, 2.2], look: [CX - 4.4, 4.6, 1.6], des: 0.35, glide: true },
  { t: c[13] - 0.05, pos: [CX + 1.0, -2.6, 2.2], look: [CX + 1.2, 4.6, 1.55], des: 0.35, glide: true },
  // el patio: el casero afloja, la cerveza, el diario, las escobas arriba
  { t: c[13], pos: [0.5, -2.6, 2.25], look: [0.6, 4.8, 1.65], cut: true, des: 0.35 },
  { t: cervezaT, pos: [-0.1, -1.6, 2.2], look: [0.0, 4.6, 1.8], des: 0.35, glide: true },
  { t: c[15] - 0.1, pos: [-0.6, -0.4, 2.1], look: [-0.6, 3.6, 2.0], des: 0.45, glide: true },
  { t: END, pos: [0.0, -4.8, 3.3], look: [0.0, 5.0, 2.3], des: 0.3, glide: true },
]);

// ---------- carteles (grandes: 2) ----------
const grande = (text, from, to, size) => { const o = tag({ text, big: true, off: BIG, from, to }); if (size) o.el.style.fontSize = size + 'px'; return o; };
grande('Buenos Aires · 1907', Math.max(2.6, c[1]), c[2] - 0.1, 66);
grande('Decenas de miles', decenasT - 0.1, c[6] - 0.1, 70);
tag({ text: 'Casero', en: () => CA.punto(0, 1.95), off: [-150, -220], from: c[2] + 0.1, to: c[3] - 0.2 });
tag({ text: 'Ley de Residencia', en: () => H2.punto(0, 1.95), off: [140, -220], from: echanT - 0.3, to: c[12] - 0.2 });

// ---------- sonidos ----------
sfx(0.25, 'step', 0.3); sfx(escoba0T, 'pop', 0.35); sfx(golpeT, 'thud', 0.4); sfx(rieT, 'pop', 0.3); sfx(frenaT, 'tap', 0.3);
for (let i = 0; i < 3; i++) sfx(ituT + i * 0.35, 'step', 0.3); sfx(treintaT, 'pop', 0.4); sfx(nadieT, 'pop', 0.45);
sfx(c[5] + 0.2, 'riser', 0.3); for (let i = 0; i < 8; i++) sfx(ladoT + i * 0.45, 'pop', 0.2);
for (let i = 0; i < 4; i++) sfx(lleganT + i * 0.35, 'step', 0.35); sfx(policiaT + 0.2, 'tap', 0.4);
for (let i = 0; i < 5; i++) sfx(cacerolasT + i * 0.22, 'clang', 0.3); sfx(aguaT, 'splash', 0.4);
for (let i = 0; i < 6; i++) sfx(chicosT + i * 0.4, 'step', 0.25);
sfx(panT, 'tap', 0.3); sfx(unoT, 'step', 0.3); for (let i = 0; i < 3; i++) sfx(barrioT + i * 0.25, 'step', 0.3); sfx(bajaPanT, 'pop', 0.4);
sfx(disparaT, 'thud', 0.5); sfx(muereT + 0.2, 'riser_to', 0.0);
sfx(arrestosT, 'clang', 0.3); for (let i = 0; i < 3; i++) sfx(arrestosT + 0.3 + i * 0.4, 'step', 0.3);
sfx(familiasT, 'thud', 0.25); sfx(bajaT, 'pop', 0.4); sfx(cervezaT, 'pop', 0.4); sfx(diariosT, 'tap', 0.35);
sfx(milesT, 'pop', 0.45); sfx(bajaronT, 'pop', 0.4);

// ============================== línea de tiempo ==============================
const oculto = { visible: false };
/** Posa a P y devuelve la pose usada (para la utilería). */
const pon = (P, p, t, f) => { const q = vivo(p, t, f); P.posar(q); return q; };
function patio(t, on) {
  gPa.visible = on; if (!on) return;
  const final = t >= c[13];
  // pizarrón: la flecha crece al "sube de golpe"; al final se da vuelta
  const sube = prog(t, subeT - 0.2, golpeT + 0.3), da = final ? prog(t, bajaT - 0.2, bajaT + 0.4) : 0;
  flechaP.scale.setScalar(0.6 + 0.6 * sube * (1 + 0.15 * Math.exp(-5 * Math.max(0, t - golpeT)) * Math.sin(20 * (t - golpeT))));
  flechaP.rotation.y = Math.PI * da; flechaP.children.forEach(m => { m.material = da > 0.5 ? toon([0.95, 0.95, 0.9], 0.8) : m.material; });
  firmaP.visible = final && t > aflojaT;
  sabana.scale.set(1, 1, Math.max(0.001, popIn(t, nadieT - 0.1, 999, 0.35)));
  barril.visible = final;
  banderas.forEach((b, i) => { const t0 = ladoT + (c[6] - 0.6 - ladoT) * i / banderas.length; b.g.scale.setScalar(Math.max(0.001, popIn(t, t0, 999, 0.3))); });
  if (!final) {
    const reune = prog(t, ituT - 0.2, acuerdoT + 0.3);
    const g1 = t < c[3] ? (t < escoba0T - 0.2 ? 'barre' : t < c[1] + 0.8 ? 'arriba' : 'abajo') : t < c[4] ? 'abajo' : 'arriba';
    const p1 = pon(M1, { x: -1.0, y: 2.9, cara: t < c[2] ? 'serio' : t < c[3] ? 'enojado' : t > nadieT ? 'canchero' : 'serio', brazos: g1 === 'arriba' ? E_ARRIBA : E_ABAJO, alto: hop(t, escoba0T - 0.1, 0.1) }, t, 0);
    escoba(M1, p1.brazos, g1, t, 0);
    const g2 = t > nadieT || (t > escoba0T && t < c[1] + 0.8) ? 'arriba' : t < escoba0T - 0.2 ? 'barre' : 'abajo';
    const p2 = pon(M2, { x: -0.15, y: 3.5, cara: t < c[2] ? 'serio' : 'enojado', brazos: g2 === 'arriba' ? E_ARRIBA : E_ABAJO, alto: hop(t, escoba0T + 0.05, 0.08) }, t, 1.3);
    escoba(M2, p2.brazos, g2, t, 1);
    // el casero: libro en la mano, se ríe; cuando se juntan todos, retrocede junto al pizarrón
    const xc = lerp(0.85, 1.05, reune), yc = lerp(4.3, 4.9, reune);
    const pc = pon(CA, { x: xc, y: yc, cara: t > rieT - 0.15 && t < c[3] ? 'feliz' : t > c[4] ? 'sorpresa' : 'canchero',
      brazos: t > rieT - 0.15 && t < c[3] ? mezclar(LIBRO, POSES.jarras, 0.5 + 0.5 * Math.sin(t * 12)) : LIBRO, aplastar: t > rieT && t < c[3] ? 1 + 0.04 * Math.sin(t * 22) : settle(t, nadieT, 0.1) }, t, 2.2);
    enMano(libro, CA, pc.brazos, 0, true);
    // los vecinos salen de sus puertas
    if (t > ituT - 0.6) {
      const v = (P, x0, y0, x1, y1, d, f, extra) => { const u = prog(t, ituT - 0.4 + d, acuerdoT + d); const q = { x: lerp(x0, x1, u), y: lerp(y0, y1, u), cara: 'serio', ...extra };
        if (u > 0 && u < 1) Object.assign(q, camina(t, 0, 99, 0, (y1 - y0) * u * 1.6, q.y), { x: q.x, y: q.y }); return pon(P, q, t, f); };
      const ph1 = v(H1, -2.0, 5.3, -0.55, 4.6, 0, 3, t > treintaT - 0.2 ? { brazos: E_ARRIBA, cara: 'enojado' } : {});
      if (t > treintaT - 0.2) enMano(cartel30, H1, ph1.brazos, 0);
      v(H2, 2.0, 8.1, 0.25, 5.6, 0.25, 4, t > nadieT ? { brazos: POSES.jarras, cara: 'canchero' } : {});
      const pm3 = v(M3, -2.0, 8.1, 1.35, 3.2, 0.5, 5, { brazos: BALDE });
      enMano(balde, M3, pm3.brazos, 0, true);
      v(N1, 1.9, 2.4, 0.55, 2.4, 0.2, 6, { cara: 'sorpresa' });
    }
    return;
  }
  // final: el casero firma la rebaja, festejo con cerveza, el diario, las escobas arriba
  const remate = t >= c[15], fest = t > cervezaT - 0.3;
  const pc = pon(CA, { x: 1.05, y: 5.0, cara: t > bajaT ? 'triste' : 'neutro', brazos: t < bajaT + 0.3 ? ESCRIBE : ENCOGE, aplastar: settle(t, bajaT, 0.08) }, t, 2.2);
  void pc;
  const pM1 = pon(M1, { x: -1.15, y: 2.9, cara: remate ? 'feliz' : 'sonrisa', brazos: remate || fest ? E_FESTEJO : E_ABAJO, alto: remate ? hop(t, milesT, 0.14) : hop(t, bajaT + 0.1, 0.1) }, t, 0);
  escoba(M1, pM1.brazos, remate || fest ? 'arriba' : 'abajo', t, 0);
  const pM2 = pon(M2, { x: -0.25, y: 3.8, cara: 'feliz', brazos: remate ? E_ARRIBA : E_ABAJO, alto: remate ? hop(t, milesT + 0.15, 0.12) : 0 }, t, 1.3);
  escoba(M2, pM2.brazos, remate ? 'arriba' : 'abajo', t, 1);
  const pH1 = pon(H1, { x: -0.7, y: 2.3, cara: t > c[14] ? 'canchero' : 'feliz', brazos: t > diariosT - 0.2 && !remate ? LEE : fest ? BRINDIS : 'quieto' }, t, 3);
  if (t > diariosT - 0.2 && !remate) { const a = mundo.worldToLocal(H1.punto(0, 1.02)); diario.visible = true; diario.position.set(a.x, a.y - 0.2, a.z); diario.rotation.set(0, 0, H1.raiz.rotation.z); }
  else if (fest) enMano(jarras[0], H1, pH1.brazos, 0);
  const pH2 = pon(H2, { x: 0.45, y: 4.2, cara: 'feliz', brazos: fest ? BRINDIS : 'quieto', alto: hop(t, cervezaT, 0.1) }, t, 4);
  if (fest) enMano(jarras[1], H2, pH2.brazos, 0);
  const pM3 = pon(M3, { x: 1.4, y: 3.1, cara: 'sonrisa', brazos: remate ? E_ARRIBA : 'saludo' }, t, 5);
  if (remate) escoba(M3, pM3.brazos, 'arriba', t, 2);
  const pN1 = pon(N1, { x: -0.05, y: 2.2, cara: 'feliz', brazos: E_ARRIBA, alto: hop(t, milesT + 0.3, 0.12) }, t, 6); escoba(N1, pN1.brazos, 'arriba', t, 3);
  const pN2 = pon(N2, { x: -1.7, y: 4.4, cara: 'feliz', brazos: E_ARRIBA, alto: hop(t, cervezaT + 0.2, 0.1) }, t, 7); escoba(N2, pN2.brazos, 'arriba', t, 4);
}
function calle(t, on) {
  gCa.visible = on; if (!on) return;
  if (t < c[10]) {
    // llegan los vigilantes con la orden; las mujeres en la puerta
    const lleg = camina(t, c[6] - 0.2, policiaT + 0.4, CX - 3.2, CX - 1.55, 3.6), lleg2 = camina(t, c[6], policiaT + 0.6, CX - 3.6, CX - 2.25, 4.8);
    const pp = pon(P1, { ...lleg, cara: t > escobas7T ? 'sorpresa' : 'serio', brazos: lleg.piernas ? lleg.brazos : PAPEL, alto: (lleg.alto || 0) + ZV * 0 }, t, 0);
    if (!lleg.piernas) enMano(orden, P1, pp.brazos, 0);
    pon(P2, { ...lleg2, cara: t > escobas7T ? 'sorpresa' : 'enojado', brazos: lleg2.piernas ? lleg2.brazos : POSES.jarras, aplastar: settle(t, escobas7T, 0.1) }, t, 1);
    const sal = prog(t, esperanT - 0.3, cacerolasT);
    if (t > c[6] + 0.3) {
      const pm1 = pon(M1, { x: CX - 0.55, y: lerp(5.9, 5.2, sal), alto: ZV, cara: 'enojado', brazos: t > escobas7T ? E_ARRIBA : E_GUARDIA }, t, 0);
      escoba(M1, pm1.brazos, t > escobas7T ? 'arriba' : 'guardia', t, 0);
      if (t > esperanT - 0.3) {
        const u = Math.sin(t * 14), pm2 = pon(M2, { x: CX + 0.35, y: lerp(6.0, 5.4, sal), alto: ZV, cara: 'enojado', brazos: CACEROLA(u) }, t, 1.3);
        enMano(cacerola, M2, pm2.brazos, 0, true); enMano(cuchara, M2, pm2.brazos, 0);
        const pm3 = pon(M3, { x: CX + 1.25, y: lerp(6.0, 5.1, sal), alto: ZV, cara: 'serio', brazos: BALDE }, t, 5);
        enMano(balde, M3, pm3.brazos, 0, true);
      }
    }
    hojas.forEach((h, i) => { h.rotation.z = 0; void i; });
    gorra.visible = false;
    return;
  }
  // el disparo (no se muestra): la gorra en el empedrado, las mujeres de luto; el arresto; la familia en la vereda
  gorra.visible = t > muereT - 0.1;
  const pena = t > muereT;
  pon(M1, { x: CX - 0.4, y: 5.1, alto: ZV, cara: pena ? 'triste' : 'enojado', brazos: pena ? TAPA : E_GUARDIA }, t, 0);
  if (!pena) escoba(M1, E_GUARDIA, 'guardia', t, 0);
  pon(M2, { x: CX + 0.5, y: 5.4, alto: ZV, cara: pena ? 'triste' : 'enojado', brazos: pena ? 'quieto' : CACEROLA(Math.sin(t * 14)) }, t, 1.3);
  if (t < c[11]) pon(P2, { x: CX - 1.9, y: 4.0, alto: ZV, cara: pena ? 'serio' : 'enojado', brazos: pena ? 'quieto' : POSES.senala, aplastar: settle(t, disparaT, 0.15) }, t, 1);
  // arresto: un vigilante se lleva a un vecino con su valija
  const ar = camina(t, arrestosT, c[12] + 1.0, CX - 3.0, CX - 6.4, 4.4), ar2 = camina(t, arrestosT, c[12] + 1.0, CX - 2.2, CX - 5.6, 4.0);
  if (t > c[10] + 0.2) {
    const ph = pon(H2, { ...ar, alto: ZV, cara: 'triste', brazos: ar.piernas ? mezclar(ar.brazos, POSES.quieto, 0.5) : 'quieto' }, t, 4);
    enMano(valija, H2, ph.brazos, 0);
    pon(P1, { ...ar2, alto: ZV, cara: 'serio', brazos: ar2.piernas ? ar2.brazos : POSES.senala }, t, 0);
  }
  // la familia con sus cosas
  if (t > c[12] - 0.2) { pon(M3, { x: CX + 2.3, y: 4.6, alto: ZV, cara: 'triste', brazos: 'quieto' }, t, 5);
    pon(N3, { x: CX + 3.05, y: 4.3, alto: ZV, cara: 'triste', brazos: 'quieto' }, t, 6); }
}
function boca(t, on) {
  gBo.visible = on; if (!on) return;
  const yy = (y0, d) => lerp(y0, y0 - 3.2, prog(t, c[8] - 0.3 + d, c[9] + d));
  const chicos = [[N1, -0.75, 4.0, 0], [N2, 0.15, 4.4, 0.15], [N3, 0.95, 4.1, 0.3], [N4, -0.25, 5.4, 0.45]];
  chicos.forEach(([P, x, y0, d], i) => { const y = yy(y0, d), w = camina(t, 0, 99, 0, (y0 - y) * 1.8 + i, y);
    const q = pon(P, { ...w, x: BX + x, y, alto: 0.2 + (w.alto || 0), cara: t > barrerT ? 'canchero' : 'feliz', brazos: E_ARRIBA }, t, i);
    escoba(P, q.brazos, 'arriba', t, i); });
  const y = yy(6.6, 0.4), w = camina(t, 0, 99, 0, (6.6 - y) * 1.6, y);
  const pm = pon(M2, { ...w, x: BX + 0.75, y, alto: 0.2 + (w.alto || 0), cara: 'sonrisa', brazos: E_ABAJO }, t, 1.3);
  escoba(M2, pm.brazos, 'abajo', t, 5);
}
function almacen(t, on) {
  gAl.visible = on; if (!on) return;
  const baja = prog(t, bajaPanT - 0.1, bajaPanT + 0.4);
  flechaA.rotation.y = Math.PI * baja; flechaA.scale.setScalar(1 + 0.25 * Math.exp(-5 * Math.max(0, t - panT)) * (t > panT ? 1 : 0));
  pon(AL, { x: AX + 1.55, y: 4.75, cara: t > barrioT ? (t > bajaPanT ? 'triste' : 'sorpresa') : 'canchero', brazos: t > bajaPanT ? ENCOGE : POSES.jarras }, t, 2);
  const sale = (P, x0, y, x1, t0, f, extra = {}) => { const w = camina(t, t0, t0 + 1.1, AX + x0, AX + x1, y); return pon(P, { ...w, cara: 'serio', ...extra }, t, f); };
  sale(M3, -1.65, 2.5, -4.4, unoT - 0.1, 5, { cara: 'canchero' });
  sale(H1, -0.85, 2.7, -4.2, barrioT, 3);
  sale(M1, -0.05, 2.6, 4.0, barrioT + 0.1, 0);
  sale(N2, 0.65, 2.3, 4.3, barrioT + 0.2, 7);
}
const solBase = L.luz.position.clone().sub(L.luz.target.position), solCalle = V(-0.3, -0.55, 0.78).normalize().multiplyScalar(70);
k.run(t => {
  const x = camera.position.x, set = Math.round(x / 60) * 60;
  L.luz.position.copy(L.luz.target.position).add(set === CX || set === BX ? solCalle : solBase);
  TODOS.forEach(p => p.posar(oculto)); utileria.forEach(g => { g.visible = false; }); nEsc = 0;
  patio(t, set === 0); calle(t, set === CX); boca(t, set === BX); almacen(t, set === AX);
});
